'use strict';
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const { downloadFile, withRetries, crawls, mirrorsOf } = require('./download');
const { extract, extractAtomic } = require('./extract');
const { applyGitPatch } = require('./patch');
const { runCommand, cleanEnv } = require('../proc');
const { IS_WINDOWS } = require('../paths');
const {
  LEGACY_PRECISIONS, ACE_MUSIC_LMS, ACE_MUSIC_DEFAULT_LMS, ACE_MUSIC_VLLM_LMS, weightPackages, excludedComponents, sa3ModelInstalled, sa3Bytes, coverModelInstalled, sdServerPath,
  aceMusicBin, aceMusicPython, aceMusicModels, aceMusicAudiocpp, aceMusicAudiocppBytes, aceMusicHasVllm, aceMusicNoVllmMarker, aceMusicFolderComplete, aceMusicMlx, aceMusicEnvBytes,
} = require('./features');
const APP_VERSION = require('../../package.json').version;

const exists = (p) => fsp.access(p).then(() => true, () => false);
const sum = (list) => list.reduce((a, b) => a + b, 0);
const sha1 = (text) => crypto.createHash('sha1').update(text).digest('hex').slice(0, 12);

/**
 * A line of a tool's output as the note under the progress bar, without advice that is not for the user:
 * huggingface_hub says on every file that the optional hf_xet package would download faster. The download
 * works without it, and on the setup screen the sentence reads like a failure.
 */
function quietNote(line) {
  const at = String(line).indexOf('Xet Storage is enabled');
  return (at < 0 ? String(line) : String(line).slice(0, at)).trim();
}
/**
 * True when a model folder downloaded by huggingface_hub is whole: it exists and no file is half-way.
 * An interrupted download leaves `<folder>/.cache/huggingface/download/*.incomplete`; the folder itself is
 * there from the first second, and ACE-Step's downloader takes any existing folder for a finished model.
 */
async function downloadComplete(folder) {
  if (!(await exists(folder))) return false;
  const partial = path.join(folder, '.cache', 'huggingface', 'download');
  const names = await fsp.readdir(partial).catch(() => []);
  return !names.some((name) => name.endsWith('.incomplete'));
}
const noteOf = (report) => (line) => { const note = quietNote(line); if (note) report({ note }); };

/**
 * Moves into `fresh` everything of `old` that `fresh` does not have, folder by folder: the Python
 * environment, the downloaded models, caches, trained LoRAs. Files both have stay as `fresh` has them.
 * Used when ACE-Step's source is unpacked again for a changed patch, so that nothing is downloaded twice.
 */
async function carryOver(old, fresh) {
  if (!(await exists(old))) return;
  for (const entry of await fsp.readdir(old, { withFileTypes: true })) {
    const from = path.join(old, entry.name);
    const to = path.join(fresh, entry.name);
    if (!(await exists(to))) await fsp.rename(from, to);
    else if (entry.isDirectory()) await carryOver(from, to);
  }
}

/** The official uv.lock an interrupted mirrored sync set aside, beside the lock it had changed (runUv). */
const keptLock = (dir) => path.join(dir, 'uv.lock.official');

/** New source has a lock of its own: the one set aside for the old source must not be put back over it. */
const forgetKeptLock = (dir) => fsp.rm(keptLock(dir), { force: true });

/**
 * A failure that making ACE Music's environment without vLLM would not get past: a lost connection (the next sync
 * downloads too) or a full disk. Matched on the error text, which ends with the last lines uv printed.
 */
const NETWORK_OR_DISK = /network timeout|timed out|error sending request|request failed after \d+ retries|connection (?:reset|refused|closed|aborted)|tcp connect error|dns error|failed to lookup address|could not resolve host|name resolution|network is unreachable|no route to host|error decoding response body|ECONNRESET|ECONNREFUSED|ETIMEDOUT|ENOTFOUND|EAI_AGAIN|ENETUNREACH|no space left on device|not enough space on the disk|os error (?:28|112)\b|ENOSPC/i;
const isNetworkOrDiskError = (err) => NETWORK_OR_DISK.test(`${(err && err.code) || ''} ${(err && err.message) || ''}`);

const DISK = /no space left on device|not enough space on the disk|os error (?:28|112)\b|ENOSPC/i;

/** Where this run may download from (bootstrap/source.js); without it (a bare test) the official sources only. */
const sourcesOf = (ctx) => ctx.downloads || { source: 'official', mirrors: {} };

/** True when `url` should be asked at a mirror first: the user prefers them, or the official source crawls from here. */
async function mirrorFirst(ctx, url) {
  const { source, mirrors, probed = new Map() } = sourcesOf(ctx);
  if (source === 'official' || !mirrorsOf(url, mirrors).length) return false;
  if (source === 'mirror') return true;
  const host = new URL(url).host;
  if (!probed.has(host)) probed.set(host, await crawls(url, { signal: ctx.signal }));
  return probed.get(host);
}

/**
 * A uv.lock with the files of the given sites (official addresses) taken from their `turn`-th mirror. Only entries that
 * carry a sha256 are changed: uv checks it, so a mirror cannot slip in another file.
 */
function mirroredLock(text, mirrors, sites, turn = 0) {
  return text.replace(/(url = ")(https:[^"]+)("[^\n]*hash = "sha256:[0-9a-f]{64}")/g, (whole, before, url, after) => {
    if (!sites.some((site) => url.startsWith(site))) return whole;
    const others = mirrorsOf(url, mirrors);
    return others.length ? `${before}${others[Math.min(turn, others.length - 1)]}${after}` : whole;
  });
}

// uv's managed Pythons; uv knows the sha256 of each and checks it, so a mirror can serve them
const PYTHON_BUILDS = 'https://github.com/astral-sh/python-build-standalone/releases/download';

// acestep-download goes to ModelScope by itself when Hugging Face (or google.com) does not answer. With "official only"
// the same command runs without that way (the same as in backend/app/engine_parts.py).
const ACE_OFFICIAL = `import sys, acestep.model_downloader as m
def refuse(*a, **k): raise RuntimeError('ModelScope is not asked: the download source is set to official only')
m._download_from_modelscope_internal = refuse
m._can_access_google = lambda *a, **k: True
sys.exit(m.main())
`;

/** Seconds uv waits on a stalled connection before it fails the download (its own default is 30). */
const UV_HTTP_TIMEOUT_S = '300';

/** Environment for uv: everything (Python, wheel cache) stays under the data root the user chose. */
function uvEnv(L) {
  // only-managed: never bind the venvs to a system Python that the user may later remove or upgrade.
  // UV_HTTP_TIMEOUT: uv gives up on a download that stalls for 30 s, which a slow line reaches on a 36 MB wheel
  // (issue #80); a value the user has set themselves wins.
  return cleanEnv({ UV_HTTP_TIMEOUT: process.env.UV_HTTP_TIMEOUT || UV_HTTP_TIMEOUT_S, UV_CACHE_DIR: L.uvCache, UV_PYTHON_INSTALL_DIR: L.pythonDir, UV_PYTHON_PREFERENCE: 'only-managed', HF_HOME: L.hfHome, TORCH_HOME: L.torchHome, UV_NO_PROGRESS: '1', NO_COLOR: '1', PYTHONUTF8: '1' });
}

async function dirSize(dir) {
  let total = 0;
  let entries;
  try { entries = await fsp.readdir(dir, { withFileTypes: true }); } catch { return 0; }
  for (const e of entries) {
    const p = path.join(dir, e.name);
    total += e.isDirectory() ? await dirSize(p) : (await fsp.stat(p).catch(() => ({ size: 0 }))).size;
  }
  return total;
}

/**
 * `uv sync` reports no byte counts, but everything it downloads lands in the wheel cache, so the growth of that
 * folder is an honest progress signal. Capped below 100% because the estimate can only be approximate.
 * A big cache takes a while to walk, so the next walk starts 3 s after the last one ended (never two at once), and a
 * walk still under way when the step ends reports nothing: a late "running" would undo the step's "done" on screen.
 */
async function withCacheGrowth(dir, total, report, task) {
  const baseline = await dirSize(dir);
  let stopped = false;
  let timer = null;
  const tick = async () => {
    const grown = Math.max(0, (await dirSize(dir)) - baseline);
    if (stopped) return;
    report({ done: Math.min(grown, total * 0.98), total });
    timer = setTimeout(tick, 3000);
  };
  timer = setTimeout(tick, 3000);
  try {
    return await task();
  } finally {
    stopped = true;
    clearTimeout(timer);
  }
}

/** Downloads one manifest file into the downloads cache and reports byte progress offset by `base`. */
function fetchTo(ctx, file, base, total, report) {
  return fetchFile(ctx, file, path.join(ctx.L.downloads, path.basename(new URL(file.url).pathname)), {
    onProgress: (done) => report({ done: base + done, total }),
  });
}

/** One pinned file ({ url, sha256, bytes }), from where the user lets it come; which source and how fast goes to the log. */
function fetchFile(ctx, file, dest, opts) {
  const { source, mirrors, chromiumFetch } = sourcesOf(ctx);
  const log = path.join(ctx.L.logs, 'setup.log');
  return downloadFile({
    url: file.url, dest, sha256: file.sha256, bytes: file.bytes, signal: ctx.signal, source, mirrors, chromiumFetch,
    onNote: (line) => { fsp.appendFile(log, `[download] ${line}\n`).catch(() => {}); },
    ...opts,
  });
}

/** Demucs is a throwaway uv project. torch has to come from the CUDA wheel index, or it silently falls back to CPU. */
function demucsProject(platform) {
  const head = `[project]
name = "demucs-runner"
version = "0.1.0"
requires-python = ">=3.11,<3.13"
dependencies = [
    "demucs>=4.0.1",
    "numpy>=1.26.4",
    "torch>=2.11.0",
]

[tool.uv]
package = false
`;
  if (platform.startsWith('darwin')) return head; // the plain PyPI wheel is MPS-capable on Apple Silicon
  return `${head}
[[tool.uv.index]]
name = "pytorch-cu128"
url = "https://download.pytorch.org/whl/cu128"
explicit = true

[tool.uv.sources]
torch = { index = "pytorch-cu128" }
`;
}

/** A short hash of every file under `dir` (paths and contents), or `fallback` when there is no such folder. */
function treeHash(dir, fallback) {
  if (!dir || !fs.existsSync(dir)) return fallback;
  const hash = crypto.createHash('sha1');
  (function walk(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      if (e.name === '__pycache__' || e.name === '.venv') continue;
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else hash.update(path.relative(dir, p).split(path.sep).join('/')).update('\0').update(fs.readFileSync(p));
    }
  })(dir);
  return hash.digest('hex').slice(0, 12);
}

/** First file called `name` anywhere under `dir` (archives differ: uv's zip is flat, its tarballs have a top folder). */
async function findFile(dir, name) {
  for (const entry of await fsp.readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isFile() && entry.name === name) return p;
    if (entry.isDirectory()) {
      const inner = await findFile(p, name);
      if (inner) return inner;
    }
  }
  return null;
}

/** Moves the contents of an extracted engine archive into place: tools/ and model_specs/ next to bin/, the rest into bin/. */
async function placeEngineFiles(extracted, L) {
  for (const name of await fsp.readdir(extracted)) {
    const src = path.join(extracted, name);
    const dst = ['tools', 'model_specs'].includes(name) ? path.join(L.yue2, name) : path.join(L.yue2Bin, name);
    await fsp.mkdir(path.dirname(dst), { recursive: true });
    await fsp.cp(src, dst, { recursive: true, force: true });
  }
}

/**
 * The ordered list of things the first run installs. Each component:
 *   id, weight (bytes, for the overall bar), version (a change re-runs it),
 *   verify(ctx) -> bool (sanity check on disk), install(ctx, report).
 * report({ done, total, note }): byte progress is optional, `note` is a human line (uv output, ...).
 * `selection` (bootstrap/features.js) leaves out the optional parts the user did not pick; without one, all of them.
 */
function buildComponents({ L, manifest, platform, resources, selection }) {
  const sel = selection || { yue2: true, yue2Precisions: [...LEGACY_PRECISIONS], demucs: true, aceBase: true, aceXl: false, stableAudio: true, assistant: true, cover: false, aceMusic: false };
  const engine = manifest.engine.assets[platform];
  const uvAsset = manifest.uv.assets[platform];
  const ffAsset = manifest.ffmpeg.assets[platform];
  const logFile = path.join(L.logs, 'setup.log');
  const retrying = (ctx, report, run) =>
    withRetries(run, { signal: ctx.signal, onRetry: (n, of) => report({ note: `connection lost, trying again (${n}/${of})` }) });
  /**
   * uv, tried again after a lost connection, and with mirrors when an official source cannot be reached or crawls: for
   * Python itself, and with `locked` for the packages of the project's uv.lock. Both are checked by uv against known
   * hashes. Packages of a project without a lock have none, so they come from the official source only.
   */
  const runUv = async (ctx, report, args, { cwd, locked = false } = {}) => {
    const { source, mirrors } = sourcesOf(ctx);
    const run = (list, env) => retrying(ctx, report, () => runCommand(L.uvBin, list, { cwd, env: { ...uvEnv(L), ...env }, onLine: noteOf(report), signal: ctx.signal, logFile }));
    const lock = cwd && path.join(cwd, 'uv.lock');
    const kept = cwd && keptLock(cwd);
    if (locked && (await exists(kept))) await fsp.rename(kept, lock); // the app was closed during a mirrored sync
    const text = locked ? await fsp.readFile(lock, 'utf8').catch(() => '') : '';
    // one file of every site the lock names says how the site answers from here
    const samples = Object.keys(mirrors).map((site) => {
      const at = text.indexOf(`url = "${site}`);
      return at < 0 ? null : { site, url: text.slice(at + 7, text.indexOf('"', at + 7)) };
    }).filter(Boolean);
    const slow = [];
    for (const { site, url } of samples) if (await mirrorFirst(ctx, url)) slow.push(site);
    const pythonSlow = args[0] !== 'pip' && await mirrorFirst(ctx, manifest.uv.assets[platform].url);

    const official = () => run(args, {});
    const mirrored = (sites, turn) => async () => {
      const builds = mirrorsOf(PYTHON_BUILDS, mirrors);
      const env = builds.length && (pythonSlow || !slow.length) ? { UV_PYTHON_INSTALL_MIRROR: builds[Math.min(turn, builds.length - 1)] } : {};
      report({ note: 'the official source does not answer well: using a mirror' });
      if (!text) return run(args, env);
      await fsp.copyFile(lock, kept);
      try {
        await fsp.writeFile(lock, mirroredLock(text, mirrors, sites, turn));
        return await run(args.includes('--frozen') ? args : [...args, '--frozen'], env);
      } finally { await fsp.rename(kept, lock); }
    };
    const all = samples.map((s) => s.site);
    let tries = [official];
    if (slow.length || pythonSlow) tries = [mirrored(slow, 0), mirrored(slow, 1), official];
    else if (source !== 'official' && all.length) tries = [official, mirrored(all, 0), mirrored(all, 1)];
    let failure = null;
    for (const attempt of tries) {
      try { return await attempt(); } catch (err) {
        if (ctx.signal?.aborted || DISK.test(err.message)) throw err;
        if (attempt === official) {
          failure = err;
          if (!isNetworkOrDiskError(err)) break; // not the network: a mirror would end the same way
        }
        failure = failure || err;
      }
    }
    throw failure;
  };

  /** backend/app/fetcher.py on the backend's Python: resumed and checked downloads for the engines' own weights. */
  const runFetcher = async (ctx, report, args, cwd) => {
    try {
      await runCommand(L.backendPython, ['-I', path.join(resources.backend, 'app', 'fetcher.py'), ...args],
        { cwd, env: { ...uvEnv(L), REMIQORA_DOWNLOAD_SOURCE: sourcesOf(ctx).source }, onLine: noteOf(report), signal: ctx.signal, logFile });
    } catch (err) {
      const told = /^DOWNLOAD_ERROR: (.*)$/m.exec(err.message || '');
      if (!told || ctx.signal?.aborted) throw err;
      throw Object.assign(new Error(told[1]), { plain: true }); // it has tried several times and says why in plain words
    }
  };

  /** ACE-Step's own model downloader. `--with hf_xet`: see aceModels. */
  const aceDownload = (ctx, report, extra) => {
    const tool = ctx.downloads && ctx.downloads.source === 'official' ? ['python', '-c', ACE_OFFICIAL] : ['acestep-download'];
    return retrying(ctx, report, () => runCommand(L.uvBin, ['run', '--with', 'hf_xet', ...tool, '--force', ...extra], { cwd: L.aceStep, env: uvEnv(L), onLine: noteOf(report), signal: ctx.signal, logFile }));
  };
  const patchHash = () => fsp.readFile(resources.acePatch, 'utf8').then(sha1).catch(() => 'nopatch');

  const uv = {
    id: 'uv',
    weight: uvAsset.bytes,
    version: manifest.uv.version,
    verify: () => exists(L.uvBin),
    async install(ctx, report) {
      const archive = await fetchTo(ctx, uvAsset, 0, uvAsset.bytes, report);
      const tmp = path.join(L.downloads, 'uv-extract');
      await fsp.rm(tmp, { recursive: true, force: true });
      await extract(archive, tmp);
      await fsp.mkdir(L.uvDir, { recursive: true });
      const found = await findFile(tmp, path.basename(uvAsset.bin));
      if (!found) throw new Error(`${path.basename(uvAsset.bin)} was not found inside the uv archive`);
      await fsp.copyFile(found, L.uvBin);
      if (!IS_WINDOWS) await fsp.chmod(L.uvBin, 0o755);
      await fsp.rm(tmp, { recursive: true, force: true });
      await fsp.rm(archive, { force: true });
    },
  };

  const ffmpeg = {
    id: 'ffmpeg',
    weight: ffAsset ? ffAsset.bytes : 0,
    version: (ffAsset && ffAsset.version) || manifest.ffmpeg.version,
    verify: () => exists(ffmpegExecutable(L, manifest, platform)),
    async install(ctx, report) {
      if (!ffAsset) throw new Error('No FFmpeg build is pinned for this system. Install ffmpeg yourself and put it on PATH.');
      const download = await fetchTo(ctx, ffAsset, 0, ffAsset.bytes, report);
      if (ffAsset.kind === 'binary') {
        // A single static executable (macOS): nothing to unpack, just put it where the backend looks for it.
        const dest = ffmpegExecutable(L, manifest, platform);
        await fsp.mkdir(path.dirname(dest), { recursive: true });
        await fsp.copyFile(download, dest);
        await fsp.chmod(dest, 0o755);
      } else {
        await extractAtomic(download, L.ffmpegDir);
      }
      await fsp.rm(download, { force: true });
    },
  };

  const engineStep = {
    id: 'engine',
    weight: sum(engine.files.map((f) => f.bytes)),
    version: manifest.engine.tag,
    // an install updated over v0.8.x before the fix below keeps v0.8's vietneu_tts.json, and the server will not start:
    // such an install counts as broken and the step runs again
    verify: async () => (await exists(path.join(L.yue2Bin, IS_WINDOWS ? 'audiocpp_server.exe' : 'audiocpp_server')))
      && !(await exists(path.join(L.yue2, 'model_specs', 'vietneu_tts.json'))),
    async install(ctx, report) {
      const total = sum(engine.files.map((f) => f.bytes));
      const staging = path.join(L.downloads, 'engine-staging');
      await fsp.rm(staging, { recursive: true, force: true });
      // tools/ and model_specs/ come whole from each release: an older release's leftovers there break the server
      // (v0.9.6 renamed vietneu_tts.json to vieneu_v3_turbo.json with the same package id: "duplicate package id")
      for (const name of ['tools', 'model_specs']) await fsp.rm(path.join(L.yue2, name), { recursive: true, force: true });
      let base = 0;
      for (const [i, file] of engine.files.entries()) {
        const archive = await fetchTo(ctx, file, base, total, report);
        base += file.bytes;
        const out = path.join(staging, String(i));
        await extract(archive, out);
        await placeEngineFiles(out, L);
        await fsp.rm(archive, { force: true });
      }
      if (!IS_WINDOWS) await fsp.chmod(path.join(L.yue2Bin, 'audiocpp_server'), 0o755);
      await fsp.rm(staging, { recursive: true, force: true });
    },
  };

  const backendEnv = {
    id: 'backend-env',
    weight: 60e6,
    // Re-run when a new app version changes the backend's requirements.
    version: `py3.12-${sha1(fs.existsSync(path.join(resources.backend, 'requirements.txt')) ? fs.readFileSync(path.join(resources.backend, 'requirements.txt'), 'utf8') : '')}`,
    verify: () => exists(L.backendPython),
    async install(ctx, report) {
      // Both download (Python itself, then the packages) and both pick up where a failed try stopped.
      await runUv(ctx, report, ['venv', '--python', '3.12', '--allow-existing', L.backendVenv]);
      await runUv(ctx, report, ['pip', 'install', '--python', L.backendPython, '-r', path.join(resources.backend, 'requirements.txt')]);
    },
  };

  const aceStep = {
    id: 'ace-step',
    weight: manifest.aceStep.approxBytes,
    version: manifest.aceStep.commit.slice(0, 7),
    // The marker holds the hash of the patch that was applied: a release with a changed patch applies it again.
    verify: async () => (await exists(path.join(L.aceStep, '.venv')))
      && (await fsp.readFile(path.join(L.aceStep, '.remiqora-patched'), 'utf8').then((t) => t.trim(), () => null)) === (await patchHash()),
    async install(ctx, report) {
      const marker = path.join(L.aceStep, '.remiqora-patched');
      const wanted = await patchHash();
      const patched = (await exists(marker)) && (await fsp.readFile(marker, 'utf8')).trim() === wanted;
      if (!patched) {
        // The source archive is a sliver of this component's weight; `uv sync` below is the bulk.
        const archive = await fetchTo(ctx, { url: manifest.aceStep.url, sha256: manifest.aceStep.sha256 }, 0, manifest.aceStep.approxBytes, report);
        const tmp = `${L.aceStep}.tmp`;
        // A re-patch that was cut short (closed app, a locked file) left the environment and the models
        // in the temporary folder: they go back before that folder is cleared.
        if (await exists(tmp)) {
          await fsp.mkdir(L.aceStep, { recursive: true });
          await carryOver(tmp, L.aceStep);
        }
        await fsp.rm(tmp, { recursive: true, force: true });
        await extract(archive, tmp, { stripComponents: 1 });
        await applyGitPatch(await fsp.readFile(resources.acePatch, 'utf8'), tmp);
        // An install being re-patched keeps its environment and models (several GB): only the source is replaced.
        await fsp.rm(marker, { force: true });
        await carryOver(L.aceStep, tmp);
        await forgetKeptLock(tmp);
        await fsp.writeFile(path.join(tmp, '.remiqora-patched'), wanted);
        await fsp.rm(L.aceStep, { recursive: true, force: true });
        await fsp.rename(tmp, L.aceStep);
        await fsp.rm(archive, { force: true });
      }
      await withCacheGrowth(L.uvCache, manifest.aceStep.approxBytes, report, () =>
        runUv(ctx, report, ['sync'], { cwd: L.aceStep, locked: true }));
    },
  };

  // ACE-Step downloads its models on the first generation; doing it here keeps the first "Generate" instant.
  // `--with hf_xet`: the model repositories are on Xet storage, and without that package huggingface_hub falls back to
  // plain HTTP, which was measured at 0.5 MB/s against 39 MB/s with it for the same file.
  // `--force`: these installs run only when a model is not whole, and the downloader skips any folder that
  // exists, also one an interrupted download left half-filled; with it the files already there are kept.
  const aceModels = {
    id: 'ace-models',
    weight: manifest.aceModels.approxBytes,
    version: 'ace-main-model-v1',
    verify: async () => {
      for (const folder of manifest.aceModels.requiredFolders) if (!(await downloadComplete(path.join(L.aceStep, 'checkpoints', folder)))) return false;
      return true;
    },
    async install(ctx, report) {
      const checkpoints = path.join(L.aceStep, 'checkpoints');
      await withCacheGrowth(checkpoints, manifest.aceModels.approxBytes, report, () =>
        aceDownload(ctx, report, []));
    },
  };

  // The editor's AI arranger adds parts with ACE-Step's lego task, which only the base DiT can do
  // (turbo cannot). The backend loads it on demand when such a request comes in.
  const aceBaseModel = {
    id: 'ace-base-model',
    weight: manifest.aceBaseModel.approxBytes,
    version: 'ace-base-model-v1',
    verify: async () => (await exists(path.join(L.aceStep, 'checkpoints', manifest.aceBaseModel.folder, 'model.safetensors')))
      && (await downloadComplete(path.join(L.aceStep, 'checkpoints', manifest.aceBaseModel.folder))),
    async install(ctx, report) {
      const checkpoints = path.join(L.aceStep, 'checkpoints');
      await withCacheGrowth(checkpoints, manifest.aceBaseModel.approxBytes, report, () =>
        aceDownload(ctx, report, ['--model', manifest.aceBaseModel.folder]));
    },
  };

  // The XL base model: an optional, bigger alternative for the arranger's parts (four weight shards, about 20 GB).
  const aceXlModel = {
    id: 'ace-xl-model',
    weight: manifest.aceXlModel.approxBytes,
    version: 'ace-xl-model-v1',
    verify: async () => (await exists(path.join(L.aceStep, 'checkpoints', manifest.aceXlModel.folder, manifest.aceXlModel.lastFile)))
      && (await downloadComplete(path.join(L.aceStep, 'checkpoints', manifest.aceXlModel.folder))),
    async install(ctx, report) {
      const checkpoints = path.join(L.aceStep, 'checkpoints');
      await withCacheGrowth(checkpoints, manifest.aceXlModel.approxBytes, report, () =>
        aceDownload(ctx, report, ['--model', manifest.aceXlModel.folder]));
    },
  };

  const demucs = {
    id: 'demucs',
    weight: manifest.demucs.approxBytes,
    version: `demucs-${sha1(demucsProject(platform))}`,
    verify: () => exists(path.join(L.demucs, '.venv')),
    async install(ctx, report) {
      await fsp.mkdir(L.demucs, { recursive: true });
      await fsp.writeFile(path.join(L.demucs, 'pyproject.toml'), demucsProject(platform));
      await withCacheGrowth(L.uvCache, manifest.demucs.approxBytes, report, () =>
        runUv(ctx, report, ['sync'], { cwd: L.demucs }));
      // Fetch the separation model now (about 80 MB), so the first "split into stems" does not stall on a download.
      const fetchModel = `from demucs.pretrained import get_model; get_model('${manifest.demucs.model}')`;
      await retrying(ctx, report, () => runCommand(L.uvBin, ['run', 'python', '-c', fetchModel], { cwd: L.demucs, env: uvEnv(L), onLine: noteOf(report), signal: ctx.signal, logFile }));
    },
  };

  /**
   * A uv project whose sources ship with the app (Stable Audio 3's server, the prompt assistant): copied under
   * engines/, then `uv sync`. The version is a hash of the sources, so an app update with changed sources copies them
   * again (and `uv sync` only fetches what changed). Their models are downloaded from the app, not here.
   */
  const bundledUvProject = ({ id, weight, src, dest, pkg, label }) => ({
    id,
    weight,
    version: `${id}-${treeHash(src, 'nosrc')}`,
    verify: () => exists(path.join(dest, '.venv')),
    async install(ctx, report) {
      if (!src || !(await exists(path.join(src, 'pyproject.toml')))) {
        throw new Error(`The ${label} sources are missing from this build of the app.`);
      }
      await fsp.mkdir(dest, { recursive: true });
      // the old sources go; the venv and the generated files stay
      await fsp.rm(path.join(dest, pkg), { recursive: true, force: true });
      await fsp.cp(src, dest, { recursive: true, force: true });
      await withCacheGrowth(L.uvCache, weight, report, () =>
        runUv(ctx, report, ['sync'], { cwd: dest }));
    },
  });
  // Stable Audio 3: its server here, the checkpoints in the next step.
  const stableAudio = bundledUvProject({ id: 'stable-audio', weight: manifest.stableAudio.approxBytes, src: resources.sa3Server, dest: L.stableAudio, pkg: 'sa3_server', label: 'Stable Audio 3 server' });

  // The Stable Audio 3 checkpoints picked on the first-run screen, which checked the token and saved it where
  // huggingface_hub looks (HF_HOME/token). sa3-server's own downloader fetches them, as the app's Models page does;
  // it prints JSON lines (progress {done, total}, error {code, message}). A refused token or licence is said as such
  // and not retried, a network error is.
  const sa3Picked = sel.stableAudio ? sel.sa3Models || [] : [];
  const sa3Python = path.join(L.stableAudio, '.venv', IS_WINDOWS ? 'Scripts' : 'bin', IS_WINDOWS ? 'python.exe' : 'python');
  const downloadSa3 = async (ctx, model, onBytes) => {
    let failure = null;
    try {
      // a token from the browser sign-in comes this way (it expires, so it is not saved); else the saved one is used
      const env = ctx.hfToken ? { ...uvEnv(L), HF_TOKEN: ctx.hfToken } : uvEnv(L);
      await runCommand(sa3Python, ['-m', 'sa3_server.download', model, '--json'], {
        cwd: L.stableAudio, env, signal: ctx.signal, logFile,
        onLine: (line) => {
          let ev;
          try { ev = JSON.parse(line); } catch { return; }
          if (ev.event === 'progress') onBytes(ev.done);
          if (ev.event === 'error') failure = ev;
        },
      });
    } catch (err) {
      if (!failure) throw err;
      const repo = manifest.stableAudio.models[model].repo;
      const why = {
        login: `Hugging Face did not accept the token for ${repo}. Make a token with the Read role at https://huggingface.co/settings/tokens and enter it on the first screen of the setup (restart the app to get there).`,
        access: `The licence of ${repo} is not accepted yet. Open https://huggingface.co/${repo} while signed in, press "Agree and access repository", then Retry.`,
      }[failure.code] || `${repo}: ${failure.message}`;
      const e = new Error(why);
      e.code = failure.code;
      throw e;
    }
  };
  const sa3Models = {
    id: 'sa3-models',
    weight: sa3Bytes(manifest, sa3Picked),
    // the picked list: adding a checkpoint later runs the step again, and it skips what is there
    version: sa3Picked.join('+'),
    verify: () => sa3Picked.every((m) => sa3ModelInstalled(L, manifest, m)),
    async install(ctx, report) {
      const total = sa3Bytes(manifest, sa3Picked);
      let base = 0;
      for (const model of sa3Picked) {
        const bytes = manifest.stableAudio.models[model].bytes;
        if (!sa3ModelInstalled(L, manifest, model)) {
          report({ note: manifest.stableAudio.models[model].repo, done: base, total });
          await withRetries(() => downloadSa3(ctx, model, (done) => report({ done: base + Math.min(done, bytes), total })), {
            signal: ctx.signal,
            shouldRetry: (err) => err.code !== 'login' && err.code !== 'access',
            onRetry: (n, of) => report({ note: `connection lost, trying again (${n}/${of})` }),
          });
        }
        base += bytes;
        report({ done: base, total });
      }
    },
  };
  // The prompt assistant: its language model comes from the Models page too.
  const promptAssistant = bundledUvProject({ id: 'prompt-assistant', weight: manifest.promptAssistant.approxBytes, src: resources.promptAssistant, dest: L.promptAssistant, pkg: 'prompt_assistant', label: 'prompt assistant' });

  // Album covers: stable-diffusion.cpp's prebuilt sd-server (its release zips, flat, unpacked into one bin/ folder;
  // on Windows the CUDA runtime zip too), then the Z-Image Turbo weights into models/. The same files and layout as
  // the app's Models page installs (backend/app/engine_parts.py), so the backend finds them under SDCPP_DIR.
  const coverAsset = manifest.cover && manifest.cover.assets[platform];
  const coverFiles = coverAsset ? coverAsset.files : [];
  const coverServer = {
    id: 'cover-server',
    weight: sum(coverFiles.map((f) => f.bytes)),
    version: (manifest.cover && manifest.cover.release) || 'none',
    verify: () => exists(sdServerPath(L)),
    async install(ctx, report) {
      if (!coverAsset) throw new Error('No album cover engine is pinned for this system.');
      const bin = path.join(L.sdcpp, 'bin');
      const total = sum(coverFiles.map((f) => f.bytes));
      await fsp.mkdir(bin, { recursive: true });
      let base = 0;
      for (const file of coverFiles) {
        const archive = await fetchTo(ctx, file, base, total, report);
        base += file.bytes;
        await extract(archive, bin);
        await fsp.rm(archive, { force: true });
      }
      if (!IS_WINDOWS) {
        for (const name of ['sd-server', 'sd-cli']) await fsp.chmod(path.join(bin, name), 0o755).catch(() => {});
      }
      if (!(await exists(sdServerPath(L)))) throw new Error(`${path.basename(sdServerPath(L))} was not found in the album cover engine's archive`);
    },
  };
  const coverWeights = (manifest.cover && manifest.cover.models) || [];
  const coverModels = {
    id: 'cover-models',
    weight: sum(coverWeights.map((m) => m.bytes)),
    version: coverWeights.map((m) => m.name).join('+'),
    verify: async () => coverWeights.every((m) => coverModelInstalled(L, m)),
    async install(ctx, report) {
      const total = sum(coverWeights.map((m) => m.bytes));
      let base = 0;
      for (const model of coverWeights) {
        // a file already there with its size (one the Models page fetched, say) is kept as it is
        if (!coverModelInstalled(L, model)) {
          report({ note: model.name, done: base, total });
          await fetchFile(ctx, model, path.join(L.sdcpp, 'models', model.name), {
            onProgress: (done) => report({ done: base + Math.min(done, model.bytes), total }),
          });
        }
        base += model.bytes;
        report({ done: base, total });
      }
    },
  };

  // ACE Music V1 Flash, in the layout the backend reads under ACE_MUSIC_DIR (backend/app/config.py): bin/ with the
  // prebuilt `acemusic` service, src/ with the source at the pinned commit, patched, and its uv environment, models/
  // with the weights from Hugging Face at the pinned revision. On Apple silicon (MLX) the environment is the mlx extra
  // and the language model is fixed (manifest "aceMusic.mlx"): the picks, vLLM and its fallback do not apply there.
  const am = manifest.aceMusic;
  const amAsset = am && am.assets[platform];
  const amEnv = am && am.env[platform];
  const amMlx = aceMusicMlx(manifest, platform);
  const amEnvBytes = am ? aceMusicEnvBytes(manifest, platform) : 0;
  const amSrc = path.join(L.aceMusic, 'src');
  // the marker holds a hash of the pinned commit and the patch: a new commit or a changed patch unpacks the source again
  const amPatchHash = () => fsp.readFile(resources.aceMusicPatch, 'utf8').then((text) => sha1(`${am.commit}\n${text}`)).catch(() => 'nopatch');
  // the language models picked; INT4 when none is (the selection always has one, this is for a bare buildComponents)
  const amLms = sel.aceMusic && sel.aceMusicLms && sel.aceMusicLms.length ? sel.aceMusicLms : ACE_MUSIC_DEFAULT_LMS;
  const amNoVllm = aceMusicNoVllmMarker(L);
  const amExtrasFile = path.join(amSrc, '.remiqora-extras');
  // The extras to sync: without vLLM when the BF16 language model is the only one picked (Transformers runs it), unless
  // vLLM was wanted before and could not be installed (the marker): then it is tried again. Otherwise the platform's.
  const amExtras = () => (amEnv && amEnv.fallbackExtras && amLms.length === 1 && amLms[0] === 'bf16' && !fs.existsSync(amNoVllm) ? amEnv.fallbackExtras : (amEnv ? amEnv.extras : []));
  // The extras the last sync asked for; an environment from before this record was always synced with all of them.
  const amSyncedExtras = () => { try { return fs.readFileSync(amExtrasFile, 'utf8').trim().split('+'); } catch { return amEnv ? amEnv.extras : []; } };
  // The environment is there and vLLM is not in it, where the platform's extras have it (the fallback ran, or the
  // pick was BF16 alone). An environment not made yet counts as one with vLLM: that is what the sync tries first.
  const amWithoutVllm = () => !!(amEnv && amEnv.extras.includes('vllm')) && fs.existsSync(aceMusicPython(L)) && !aceMusicHasVllm(L);
  // Without vLLM only Transformers can run the language model, and it needs the BF16 one: it is fetched then, picked
  // or not, and the vLLM-only ones picked are not (they come once vLLM is there).
  const amLmsNeeded = () => {
    if (!amWithoutVllm()) return amLms;
    const keep = new Set([...amLms.filter((m) => !ACE_MUSIC_VLLM_LMS.includes(m)), 'bf16']);
    return ACE_MUSIC_LMS.filter((m) => keep.has(m));
  };
  // vLLM could not be installed by another app version (or for another commit): this one tries again, once
  const amVllmRetryDue = () => {
    try { return fs.readFileSync(amNoVllm, 'utf8').trim() !== `${am.commit}\n${APP_VERSION}`; } catch { return false; }
  };

  const aceMusicBinStep = {
    id: 'ace-music-bin',
    weight: amAsset ? amAsset.bytes : 0,
    version: (am && am.tag) || 'none',
    verify: () => exists(aceMusicBin(L)),
    async install(ctx, report) {
      if (!amAsset) throw new Error('No ACE Music build is pinned for this system.');
      const archive = await fetchTo(ctx, amAsset, 0, amAsset.bytes, report);
      const tmp = path.join(L.downloads, 'acemusic-extract');
      await fsp.rm(tmp, { recursive: true, force: true });
      await extract(archive, tmp);
      const found = await findFile(tmp, amAsset.bin);
      if (!found) throw new Error(`${amAsset.bin} was not found inside the ACE Music archive`);
      await fsp.mkdir(path.dirname(aceMusicBin(L)), { recursive: true });
      await fsp.copyFile(found, aceMusicBin(L));
      if (!IS_WINDOWS) await fsp.chmod(aceMusicBin(L), 0o755);
      await fsp.rm(tmp, { recursive: true, force: true });
      await fsp.rm(archive, { force: true });
    },
  };

  // The audio.cpp build ACE Music's tools run in, whole in one folder of its own: the server and its libraries, the model
  // specs and Silero VAD where the service looks for them, and build.json, which tells the backend the device.
  const amCpp = am && am.audiocpp;
  const amCppAsset = amCpp && amCpp.assets[platform];
  const amCppServer = IS_WINDOWS ? 'audiocpp_server.exe' : 'audiocpp_server';
  const amCppDlls = Object.entries((amCppAsset && amCppAsset.runtime && amCppAsset.runtime.dlls) || {});
  const hasDlls = (dir) => amCppDlls.every(([name, bytes]) => { try { return fs.statSync(path.join(dir, name)).size === bytes; } catch { return false; } });
  const aceMusicAudiocppStep = {
    id: 'ace-music-audiocpp',
    weight: amCppAsset ? aceMusicAudiocppBytes(manifest, platform, sel.yue2 || hasDlls(L.yue2Bin)) : 0,
    version: (amCpp && amCpp.tag) || 'none',
    verify: async () => (await exists(path.join(aceMusicAudiocpp(L), amCppServer)))
      && (await exists(path.join(aceMusicAudiocpp(L), 'build.json')))
      && (await exists(path.join(aceMusicAudiocpp(L), 'silero_vad', path.basename(amCpp.vad.url))))
      && hasDlls(aceMusicAudiocpp(L)),
    async install(ctx, report) {
      if (!amCppAsset) throw new Error('No audio.cpp build for ACE Music is pinned for this system.');
      const shared = hasDlls(L.yue2Bin);
      const total = aceMusicAudiocppBytes(manifest, platform, shared);
      const dir = aceMusicAudiocpp(L);
      const tmp = `${dir}.tmp`;
      const archive = await fetchTo(ctx, amCppAsset, 0, total, report);
      const vad = await fetchTo(ctx, amCpp.vad, amCppAsset.bytes, total, report);
      const runtime = amCppDlls.length && !shared ? await fetchTo(ctx, amCppAsset.runtime, amCppAsset.bytes + amCpp.vad.bytes, total, report) : null;
      await fsp.rm(tmp, { recursive: true, force: true });
      await extract(archive, tmp);
      // its converters and test scripts are of no use here
      await fsp.rm(path.join(tmp, 'tools'), { recursive: true, force: true });
      if (runtime) await extract(runtime, tmp);
      // the YuE2 engine's CUDA libraries (0.8 GB) as hard links: no second copy on the disk, and they stay without YuE2
      else for (const [name] of amCppDlls) {
        const [from, to] = [path.join(L.yue2Bin, name), path.join(tmp, name)];
        await fsp.link(from, to).catch(() => fsp.copyFile(from, to));
      }
      await fsp.mkdir(path.join(tmp, 'silero_vad'), { recursive: true });
      await fsp.copyFile(vad, path.join(tmp, 'silero_vad', path.basename(vad)));
      if (!(await exists(path.join(tmp, amCppServer)))) throw new Error(`${amCppServer} was not found inside the audio.cpp archive`);
      if (!IS_WINDOWS) await fsp.chmod(path.join(tmp, amCppServer), 0o755);
      await fsp.writeFile(path.join(tmp, 'build.json'), JSON.stringify({ revision: amCpp.commit, backend: amCppAsset.backend }));
      await fsp.rm(dir, { recursive: true, force: true });
      await fsp.rename(tmp, dir);
      for (const file of [archive, vad, runtime].filter(Boolean)) await fsp.rm(file, { force: true });
    },
  };

  // The source, patched (the marker holds the hash of the commit and the patch: a changed one is applied again and the
  // environment is kept), then `uv sync --frozen` with the extras (amExtras; the ones asked for are recorded, so a pick
  // that later wants vLLM syncs again). On Windows the vLLM extra comes from a community wheel; if that sync fails for
  // a reason other than the connection or the disk, the environment is made without it, and a marker says so: the
  // next app version tries vLLM again.
  const aceMusicEnvStep = {
    id: 'ace-music-env',
    weight: am ? am.source.bytes + amEnvBytes : 0,
    version: am ? `${am.commit.slice(0, 7)}-${amEnv ? amEnv.extras.join('+') : 'none'}` : 'none',
    verify: async () => (await exists(aceMusicPython(L)))
      && (await fsp.readFile(path.join(amSrc, '.remiqora-patched'), 'utf8').then((t) => t.trim(), () => null)) === (await amPatchHash())
      && amExtras().every((x) => amSyncedExtras().includes(x))
      && !amVllmRetryDue(),
    async install(ctx, report) {
      if (!amEnv) throw new Error('ACE Music has no environment pinned for this system.');
      const marker = path.join(amSrc, '.remiqora-patched');
      const wanted = await amPatchHash();
      const patched = (await exists(marker)) && (await fsp.readFile(marker, 'utf8')).trim() === wanted;
      if (!patched) {
        // the source archive is a sliver of this step; `uv sync` below is the bulk, so the bar does not fill up on it
        const archive = await fetchTo(ctx, am.source, 0, am.source.bytes + amEnvBytes, report);
        const tmp = `${amSrc}.tmp`;
        if (await exists(tmp)) {
          await fsp.mkdir(amSrc, { recursive: true });
          await carryOver(tmp, amSrc);
        }
        await fsp.rm(tmp, { recursive: true, force: true });
        await extract(archive, tmp, { stripComponents: 1 });
        await applyGitPatch(await fsp.readFile(resources.aceMusicPatch, 'utf8'), tmp);
        await fsp.rm(marker, { force: true });
        await carryOver(amSrc, tmp);
        await forgetKeptLock(tmp);
        await fsp.writeFile(path.join(tmp, '.remiqora-patched'), wanted);
        await fsp.rm(amSrc, { recursive: true, force: true });
        await fsp.rename(tmp, amSrc);
        await fsp.rm(archive, { force: true });
      }
      const syncArgs = (extras) => ['sync', '--frozen', '--python', amEnv.python, ...extras.flatMap((x) => ['--extra', x])];
      const sync = (extras) => withCacheGrowth(L.uvCache, amEnvBytes, report, () =>
        runUv(ctx, report, syncArgs(extras), { cwd: amSrc, locked: true }));
      const extras = amExtras();
      // An app update trying vLLM again on an environment that already runs without it (Python there, no vLLM, the
      // BF16 language model whole): that environment is kept whatever the retry runs into, so an update that changes
      // nothing else still starts offline or on a full disk. Decided before the sync, which may touch the environment.
      const keepOnFailure = amVllmRetryDue() && fs.existsSync(aceMusicPython(L)) && !aceMusicHasVllm(L)
        && aceMusicFolderComplete(L, am.lms.bf16.folder);
      try {
        await sync(extras);
        await fsp.rm(amNoVllm, { force: true });
      } catch (err) {
        if (ctx.signal?.aborted || !amEnv.fallbackExtras || !extras.includes('vllm')) throw err;
        if (isNetworkOrDiskError(err)) {
          if (!keepOnFailure) throw err;
          // uv puts back from its cache, offline, whatever the failed sync changed; if even that fails, the error stands
          report({ note: 'vLLM could not be installed now; ACE Music keeps running its language model in Transformers (BF16)' });
          await runCommand(L.uvBin, [...syncArgs(amEnv.fallbackExtras), '--offline'],
            { cwd: amSrc, env: uvEnv(L), onLine: noteOf(report), signal: ctx.signal, logFile }).catch(() => { throw err; });
        } else {
          report({ note: 'vLLM could not be installed; ACE Music will run its language model in Transformers (BF16)' });
          await sync(amEnv.fallbackExtras);
        }
        await fsp.writeFile(amNoVllm, `${am.commit}\n${APP_VERSION}\n`);
      }
      await fsp.writeFile(amExtrasFile, extras.join('+'));
    },
  };

  // The weights: config.json, dit/, decoder/ and the language models picked, by the environment's own Hugging Face
  // CLI (hf_xet comes with it) at the pinned revision. `hf download` skips files that are complete and resumes the rest.
  const amHf = path.join(amSrc, '.venv', IS_WINDOWS ? 'Scripts' : 'bin', IS_WINDOWS ? 'hf.exe' : 'hf');
  // On MLX: the fixed language model and the draft model, whatever was picked.
  const amFolders = () => [...(am ? am.common.folders : []), ...(amMlx ? am.mlx.folders : amLmsNeeded().map((m) => am.lms[m].folder))];
  // What is still to download, in bytes: config.json when it is not there, and each folder needed that is not whole.
  const amFolderBytes = (f) => am.common.parts[f] ?? (am.mlx && am.mlx.parts[f]) ?? Object.values(am.lms).find((m) => m.folder === f).bytes;
  const amMissingBytes = () => {
    if (!am) return 0;
    const config = fs.existsSync(path.join(aceMusicModels(L), 'config.json')) ? 0 : am.common.parts['config.json'];
    return config + sum(amFolders().filter((f) => !aceMusicFolderComplete(L, f)).map(amFolderBytes));
  };
  const aceMusicModelsStep = {
    id: 'ace-music-models',
    // what is missing (the free space check counts it); with nothing missing the step is done, and shows its full size
    weight: am ? amMissingBytes() || am.common.parts['config.json'] + sum(amFolders().map(amFolderBytes)) : 0,
    // The revision only: the language models needed are checked on disk (verify), so a model added later runs the
    // step again, and one added or removed on the app's Models page does not make the step look unfinished.
    version: am ? am.hf.revision.slice(0, 7) : 'none',
    verify: async () => (await exists(path.join(aceMusicModels(L), 'config.json'))) && amFolders().every((f) => aceMusicFolderComplete(L, f)),
    async install(ctx, report) {
      const folders = amFolders();
      const include = [...am.common.files, ...folders.map((f) => `${f}/*`)].flatMap((p) => ['--include', p]);
      const total = amMissingBytes() || 1;
      await fsp.mkdir(aceMusicModels(L), { recursive: true });
      const usual = () => retrying(ctx, report, () => runCommand(amHf, ['download', am.hf.repo, '--revision', am.hf.revision, '--local-dir', aceMusicModels(L), ...include],
          { cwd: aceMusicModels(L), env: { ...uvEnv(L), HF_HUB_DISABLE_TELEMETRY: '1' }, onLine: noteOf(report), signal: ctx.signal, logFile }));
      // or file by file, each checked against the pinned list, so from a mirror too: when Hugging Face cannot be reached
      const checked = () => runFetcher(ctx, report, ['ace-music', '--out', aceMusicModels(L), ...am.common.files, ...folders], aceMusicModels(L));
      const probe = `https://huggingface.co/${am.hf.repo}/resolve/${am.hf.revision}/dit/tokenizer/tokenizer.json`;
      const ways = (await mirrorFirst(ctx, probe)) ? [checked, usual] : [usual];
      if (ways.length === 1 && sourcesOf(ctx).source !== 'official') ways.push(checked);
      await withCacheGrowth(aceMusicModels(L), total, report, async () => {
        for (const [i, way] of ways.entries()) {
          try { return await way(); } catch (err) { if (ctx.signal?.aborted || DISK.test(err.message) || i === ways.length - 1) throw err; }
        }
      });
      const missing = amFolders().filter((f) => !aceMusicFolderComplete(L, f));
      if (missing.length) throw new Error(`ACE Music: ${missing.join(', ')} did not download completely`);
    },
  };

  // The common weights plus the YuE2 precisions picked. The version is the package list, so adding a precision later
  // re-runs this step; the downloader skips packages that are already there.
  const packages = weightPackages(manifest, sel);
  const weightsBytes = manifest.weights.commonBytes + sel.yue2Precisions.reduce((a, p) => a + manifest.weights.precisions[p].bytes, 0);
  const weights = {
    id: 'weights',
    weight: weightsBytes,
    version: packages.join('+'),
    verify: async () => {
      for (const p of sel.yue2Precisions) if (!(await exists(path.join(L.yue2, 'models', 'Yue2-3B-GGUF', `yue2-3b-${p}.gguf`)))) return false;
      return exists(path.join(L.yue2, 'models'));
    },
    async install(ctx, report) {
      const total = weightsBytes;
      const modelsDir = path.join(L.yue2, 'models');
      // The downloader prints little; growth of the models folder is the honest progress signal.
      const timer = setInterval(async () => report({ done: Math.min(await dirSize(modelsDir), total), total }), 1500);
      try {
        for (const pkg of packages) {
          report({ note: pkg });
          // the engine's model manager with a download that can be continued (backend/app/fetcher.py)
          await withRetries(() => runFetcher(ctx, report, ['yue2', pkg], L.yue2), { signal: ctx.signal, shouldRetry: (err) => !err.plain,
            onRetry: (n, of) => report({ note: `connection lost, trying again (${n}/${of})` }) });
        }
      } finally {
        clearInterval(timer);
      }
    },
  };

  // Order matters: the backend venv provides the Python that runs the weights downloader.
  const left = new Set(excludedComponents(sel));
  return [uv, ffmpeg, engineStep, backendEnv, aceStep, aceModels, aceBaseModel, aceXlModel, demucs, stableAudio, sa3Models, promptAssistant, weights, coverServer, coverModels, aceMusicBinStep, aceMusicAudiocppStep, aceMusicEnvStep, aceMusicModelsStep].filter((c) => !left.has(c.id));
}

/** Path of ffmpeg: a pinned build under tools/ffmpeg where there is one, otherwise whatever the system has. */
function ffmpegExecutable(L, manifest, platform) {
  const asset = manifest.ffmpeg.assets[platform];
  const exe = platform.startsWith('win32') ? 'ffmpeg.exe' : 'ffmpeg';   // by the platform asked for, not by the host running the code
  if (asset && asset.kind === 'binary') return path.join(L.ffmpegDir, 'bin', exe);
  if (asset) return path.join(L.ffmpegDir, asset.binDir, exe);
  for (const dir of ['/opt/homebrew/bin', '/usr/local/bin', '/usr/bin']) {
    if (fs.existsSync(path.join(dir, 'ffmpeg'))) return path.join(dir, 'ffmpeg');
  }
  return path.join('/usr/local/bin', 'ffmpeg');
}

module.exports = { mirroredLock, isNetworkOrDiskError, buildComponents, ffmpegExecutable, demucsProject, dirSize, treeHash, carryOver, quietNote, downloadComplete };
