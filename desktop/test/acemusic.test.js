'use strict';
// ACE Music's environment step: on Windows vLLM comes from a community wheel; when that sync fails for good (not for
// the connection or the disk) the environment is made without it, and the models step then fetches the BF16 language
// model for Transformers instead of the vLLM-only ones. A later app version tries vLLM again.
const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const proc = require('../src/proc');
const download = require('../src/bootstrap/download');

const calls = [];
let failVllm = true;
// the offline sync that puts the environment without vLLM back fails too (a full disk, say)
let failOffline = false;
// what the failing vLLM sync prints: by default a wheel that does not fit this system, which no retry fixes
let vllmError = 'error: Distribution `vllm==0.33.0 @ registry+https://example.org/simple` can\'t be installed because it doesn\'t have a source distribution or wheel for the current platform';
const realRunCommand = proc.runCommand;
const realWithRetries = download.withRetries;
proc.runCommand = async (cmd, args) => {
  calls.push(args);
  if (failVllm && args.includes('vllm')) throw new Error(`uv sync exited with code 2\n${vllmError}`);
  if (failOffline && args.includes('--offline')) throw new Error('uv sync exited with code 2\nerror: not enough space on the disk. (os error 112)');
};
download.withRetries = (run, opts = {}) => realWithRetries(run, { ...opts, backoffMs: 1 });

const { buildComponents } = require('../src/bootstrap/components');
const { aceMusicNoVllmMarker } = require('../src/bootstrap/features');
const { layout, IS_WINDOWS } = require('../src/paths');
const manifest = require('../manifest.json');
const APP_VERSION = require('../package.json').version;

test.after(() => { proc.runCommand = realRunCommand; download.withRetries = realWithRetries; });

/** An install whose source is already patched with this patch, so the step goes straight to `uv sync`. */
function setup(lms = ['int4'], platform = 'win32-x64') {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'remiqora-acemusic-'));
  const L = layout(root, platform, manifest);
  const patch = path.join(root, 'ace-music.patch');
  fs.writeFileSync(patch, 'patch text');
  const src = path.join(L.aceMusic, 'src');
  fs.mkdirSync(src, { recursive: true });
  // the marker hashes the pinned commit with the patch
  fs.writeFileSync(path.join(src, '.remiqora-patched'), crypto.createHash('sha1').update(`${manifest.aceMusic.commit}\npatch text`).digest('hex').slice(0, 12));
  const selection = (picked) => ({ yue2: false, yue2Precisions: [], demucs: false, aceBase: false, aceXl: false, stableAudio: false, sa3Models: [], assistant: false, cover: false, aceMusic: true, aceMusicLms: picked });
  const build = (picked = lms) => Object.fromEntries(buildComponents({ L, manifest, platform, resources: { acePatch: 'x', aceMusicPatch: patch, backend: 'x' }, selection: selection(picked) }).map((c) => [c.id, c]));
  return { root, L, byId: build(), build };
}
const put = (L, rel) => { const f = path.join(L.aceMusic, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, ''); };
// the environment uv would have made: Python, and vLLM in it or not
const putPython = (L) => put(L, IS_WINDOWS ? 'src/.venv/Scripts/python.exe' : 'src/.venv/bin/python');
const putVllm = (L) => put(L, IS_WINDOWS ? 'src/.venv/Lib/site-packages/vllm/__init__.py' : 'src/.venv/lib/python3.13/site-packages/vllm/__init__.py');
const removeVllm = (L) => fs.rmSync(path.join(L.aceMusic, 'src', '.venv', IS_WINDOWS ? 'Lib' : 'lib'), { recursive: true, force: true });

test('uv sync takes the pinned lock with vLLM, on Python 3.13', async () => {
  const { root, byId } = setup();
  try {
    calls.length = 0;
    failVllm = false;
    await byId['ace-music-env'].install({ signal: new AbortController().signal }, () => {});
    assert.deepEqual(calls, [['sync', '--frozen', '--python', '3.13', '--extra', 'pytorch', '--extra', 'vllm']]);
  } finally { failVllm = true; fs.rmSync(root, { recursive: true, force: true }); }
});

test('when vLLM cannot be installed the environment is made without it, and BF16 is downloaded instead of INT4', async () => {
  const { root, L, byId } = setup();
  try {
    calls.length = 0;
    const notes = [];
    await byId['ace-music-env'].install({ signal: new AbortController().signal }, (r) => { if (r.note) notes.push(r.note); });
    putPython(L);
    const syncs = calls.map((a) => a.join(' '));
    assert.equal(syncs.filter((s) => s.includes('--extra vllm')).length, 3, 'three tries with vLLM');
    assert.equal(syncs.at(-1), 'sync --frozen --python 3.13 --extra pytorch');
    assert.ok(notes.some((n) => /vLLM could not be installed/.test(n)));
    // the marker: the commit and this app version, so this version does not try again, the next one does
    assert.equal(fs.readFileSync(aceMusicNoVllmMarker(L), 'utf8'), `${manifest.aceMusic.commit}\n${APP_VERSION}\n`);
    assert.equal(await byId['ace-music-env'].verify(), true);
    // no vLLM in the environment: the models step asks for lm/ (BF16), and not for the INT4 one picked, which cannot run
    calls.length = 0;
    await byId['ace-music-models'].install({ signal: new AbortController().signal }, () => {}).catch(() => {});
    const dl = calls.find((a) => a[0] === 'download');
    assert.ok(dl, 'hf download ran');
    assert.ok(dl.includes('lm/*') && !dl.includes('lm-int4/*') && dl.includes('config.json'));
    assert.equal(dl[dl.indexOf('--revision') + 1], manifest.aceMusic.hf.revision);
    assert.equal(byId['ace-music-models'].weight >= manifest.aceMusic.common.bytes, true);
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test('after an app update vLLM is tried again once, and the INT4 model comes when it installs', async () => {
  const { root, L, byId, build } = setup();
  try {
    putPython(L);
    fs.writeFileSync(aceMusicNoVllmMarker(L), `${manifest.aceMusic.commit}\n0.0.1\n`);
    assert.equal(await byId['ace-music-env'].verify(), false, 'made by another app version: try vLLM again');
    calls.length = 0;
    failVllm = false;
    await byId['ace-music-env'].install({ signal: new AbortController().signal }, () => {});
    putVllm(L);
    assert.deepEqual(calls, [['sync', '--frozen', '--python', '3.13', '--extra', 'pytorch', '--extra', 'vllm']]);
    assert.equal(fs.existsSync(aceMusicNoVllmMarker(L)), false);
    assert.equal(await byId['ace-music-env'].verify(), true);
    // with vLLM there, the models step wants the INT4 model picked
    for (const f of ['dit', 'decoder', 'lm']) put(L, `models/${f}/config.json`), put(L, `models/${f}/w.safetensors`);
    put(L, 'models/config.json');
    assert.equal(await build()['ace-music-models'].verify(), false);
    assert.equal(build()['ace-music-models'].weight, manifest.aceMusic.lms.int4.bytes, 'only what is missing');
  } finally { failVllm = true; fs.rmSync(root, { recursive: true, force: true }); }
});

for (const [why, text] of [['a lost connection', 'error: Failed to download `vllm==0.33.0`\n  Caused by: Request failed after 3 retries\n  Caused by: error sending request for url (https://example.org/vllm.whl)'],
  ['a full disk', 'error: Failed to install: vllm-0.33.0-cp313-cp313-win_amd64.whl\n  Caused by: There is not enough space on the disk. (os error 112)']]) {
  test(`${why} is not taken for "vLLM cannot be installed": the step fails and is retried later`, async () => {
    const { root, L, byId } = setup();
    vllmError = text;
    try {
      calls.length = 0;
      await assert.rejects(byId['ace-music-env'].install({ signal: new AbortController().signal }, () => {}));
      assert.ok(!calls.some((a) => a.join(' ') === 'sync --frozen --python 3.13 --extra pytorch'));
      assert.equal(fs.existsSync(aceMusicNoVllmMarker(L)), false);
    } finally {
      vllmError = 'error: no wheel for the current platform';
      fs.rmSync(root, { recursive: true, force: true });
    }
  });
}

test('BF16 alone picked: the environment is made without vLLM; picking INT4 later syncs again with it', async () => {
  const { root, L, byId, build } = setup(['bf16']);
  try {
    calls.length = 0;
    await byId['ace-music-env'].install({ signal: new AbortController().signal }, () => {});
    putPython(L);
    assert.deepEqual(calls, [['sync', '--frozen', '--python', '3.13', '--extra', 'pytorch']]);
    assert.equal(fs.existsSync(aceMusicNoVllmMarker(L)), false, 'not a fallback');
    assert.equal(await byId['ace-music-env'].verify(), true);
    const more = build(['int4', 'bf16']);
    assert.equal(await more['ace-music-env'].verify(), false, 'INT4 needs vLLM: the environment is synced again');
    assert.equal(more['ace-music-env'].version, byId['ace-music-env'].version, 'the same version: the app start is not held back');
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test('a vLLM environment that loses vLLM in a re-run gets the BF16 model in the same run', async () => {
  const { runSetup } = require('../src/bootstrap/run');
  const { root, L, build } = setup();
  try {
    // installed before: vLLM, INT4, everything recorded as done
    putPython(L);
    putVllm(L);
    for (const f of ['dit', 'decoder', 'lm-int4']) put(L, `models/${f}/config.json`), put(L, `models/${f}/w.safetensors`);
    put(L, 'models/config.json');
    const all = Object.values(build()).filter((c) => c.id.startsWith('ace-music'));
    const state = { schema: 1, components: Object.fromEntries(all.map((c) => [c.id, { version: c.version }])) };
    fs.writeFileSync(L.state, JSON.stringify(state));
    // this run's environment step finds the patch changed and loses vLLM on the way
    fs.writeFileSync(path.join(L.aceMusic, 'src', '.remiqora-patched'), 'old');
    // the service and its audio.cpp are in place: without this the test downloads the real archives
    const inPlace = { verify: async () => true, install: async () => { throw new Error('nothing to install here'); } };
    const steps = { 'ace-music-bin': inPlace, 'ace-music-audiocpp': inPlace, 'ace-music-env': { install: async () => { removeVllm(L); } } };
    const components = all.map((c) => ({ ...c, ...steps[c.id] }));
    calls.length = 0;
    await runSetup({ L, components }, () => {}).catch(() => {});
    const dl = calls.find((a) => a[0] === 'download');
    assert.ok(dl, 'the models step was run again, not passed over');
    assert.ok(dl.includes('lm/*'));
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test('a stopped install is not turned into one without vLLM', async () => {
  const { root, byId } = setup();
  try {
    calls.length = 0;
    const ac = new AbortController();
    ac.abort(new Error('paused'));
    await assert.rejects(byId['ace-music-env'].install({ signal: ac.signal }, () => {}));
    assert.ok(!calls.some((a) => a.join(' ') === 'sync --frozen --python 3.13 --extra pytorch'));
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

// An app update retries vLLM on an environment that runs without it. A lost connection (or a full disk) during that
// retry must not hold back an update that changes nothing else: the working environment is kept, the step finishes.
for (const [why, text] of [['a lost connection', 'error: Failed to download `vllm==0.33.0`\n  Caused by: Request failed after 3 retries\n  Caused by: error sending request for url (https://example.org/vllm.whl)'],
  ['a full disk', 'error: Failed to install: vllm-0.33.0-cp313-cp313-win_amd64.whl\n  Caused by: There is not enough space on the disk. (os error 112)']]) {
  test(`after an update, ${why} while retrying vLLM keeps the environment without it, and the step finishes`, async () => {
    const { root, L, byId } = setup();
    vllmError = text;
    try {
      // installed by an older app version without vLLM: Python, the BF16 model, the marker of that version
      putPython(L);
      for (const f of ['dit', 'decoder', 'lm']) put(L, `models/${f}/config.json`), put(L, `models/${f}/w.safetensors`);
      put(L, 'models/config.json');
      fs.writeFileSync(aceMusicNoVllmMarker(L), `${manifest.aceMusic.commit}\n0.0.1\n`);
      assert.equal(await byId['ace-music-env'].verify(), false, 'a new app version tries vLLM again');
      calls.length = 0;
      const notes = [];
      await byId['ace-music-env'].install({ signal: new AbortController().signal }, (r) => { if (r.note) notes.push(r.note); });
      const syncs = calls.map((a) => a.join(' '));
      assert.equal(syncs.filter((s) => s.includes('--extra vllm')).length, 3, 'three tries with vLLM');
      assert.equal(syncs.at(-1), 'sync --frozen --python 3.13 --extra pytorch --offline', 'the environment is put back from the cache');
      assert.ok(notes.some((n) => /keeps running its language model in Transformers/.test(n)));
      assert.equal(fs.readFileSync(aceMusicNoVllmMarker(L), 'utf8'), `${manifest.aceMusic.commit}\n${APP_VERSION}\n`, 'not tried again until the next version');
      assert.equal(await byId['ace-music-env'].verify(), true);
      // and the models step has what it needs already: nothing to download
      assert.equal(await byId['ace-music-models'].verify(), true);
    } finally {
      vllmError = 'error: no wheel for the current platform';
      fs.rmSync(root, { recursive: true, force: true });
    }
  });
}

test('after an update, a retry that fails on the network fails the step when the BF16 model is not whole', async () => {
  const { root, L, byId } = setup();
  vllmError = 'error: Request failed after 3 retries';
  try {
    putPython(L);
    fs.writeFileSync(aceMusicNoVllmMarker(L), `${manifest.aceMusic.commit}\n0.0.1\n`);
    calls.length = 0;
    await assert.rejects(byId['ace-music-env'].install({ signal: new AbortController().signal }, () => {}), /Request failed/);
    assert.ok(!calls.some((a) => a.includes('--offline')));
  } finally {
    vllmError = 'error: no wheel for the current platform';
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('after an update, when even the offline sync fails the original error stands', async () => {
  const { root, L, byId } = setup();
  vllmError = 'error: Request failed after 3 retries';
  failOffline = true;
  try {
    putPython(L);
    for (const f of ['dit', 'decoder', 'lm']) put(L, `models/${f}/config.json`), put(L, `models/${f}/w.safetensors`);
    fs.writeFileSync(aceMusicNoVllmMarker(L), `${manifest.aceMusic.commit}\n0.0.1\n`);
    await assert.rejects(byId['ace-music-env'].install({ signal: new AbortController().signal }, () => {}), /Request failed/);
    assert.equal(fs.readFileSync(aceMusicNoVllmMarker(L), 'utf8'), `${manifest.aceMusic.commit}\n0.0.1\n`, 'the marker is left for the next start');
  } finally {
    failOffline = false;
    vllmError = 'error: no wheel for the current platform';
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('Apple silicon: uv sync takes the pinned lock with the mlx extra alone, on Python 3.13, and fetches the MLX models', async () => {
  const { root, L, byId } = setup(['int4', 'fp8'], 'darwin-arm64');
  try {
    calls.length = 0;
    await byId['ace-music-env'].install({ signal: new AbortController().signal }, () => {});
    assert.deepEqual(calls, [['sync', '--frozen', '--python', '3.13', '--extra', 'mlx']]);
    putPython(L);
    assert.equal(fs.existsSync(aceMusicNoVllmMarker(L)), false, 'no vLLM, and no fallback either');
    assert.equal(await byId['ace-music-env'].verify(), true);
    calls.length = 0;
    await byId['ace-music-models'].install({ signal: new AbortController().signal }, () => {}).catch(() => {});
    const dl = calls.find((a) => a[0] === 'download');
    assert.ok(dl, 'hf download ran');
    const includes = dl.filter((a, i) => dl[i - 1] === '--include');
    assert.deepEqual(includes, ['config.json', 'dit/*', 'decoder/*', 'lm-mlx-4bit/*', 'drafter/*']);
    assert.equal(dl[dl.indexOf('--revision') + 1], manifest.aceMusic.hf.revision);
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test('ACE Music\'s audio.cpp: whole in its own folder, the CUDA libraries linked from the YuE2 engine or downloaded', { skip: !IS_WINDOWS }, async () => {
  const { execFileSync } = require('node:child_process');
  const { tarBinary } = require('../src/bootstrap/extract');
  const { createServer } = require('node:http');
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'remiqora-amcpp-'));
  const file = (rel, text) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); return f; };
  for (const rel of ['audiocpp_server.exe', 'ggml-cuda.dll', 'model_specs/htdemucs.json', 'tools/x.py']) file(`bin/${rel}`, rel);
  file('rt/cublas64_13.dll', 'blas');
  execFileSync(tarBinary(), ['-a', '-cf', path.join(root, 'bin.zip'), '-C', path.join(root, 'bin'), '.']);
  execFileSync(tarBinary(), ['-a', '-cf', path.join(root, 'rt.zip'), '-C', path.join(root, 'rt'), '.']);
  file('silero_vad_16k.safetensors', 'vad');
  const asked = [];
  const server = createServer((req, res) => { asked.push(req.url); res.end(fs.readFileSync(path.join(root, req.url))); });
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  const pin = (name) => { const b = fs.readFileSync(path.join(root, name)); return { url: `http://127.0.0.1:${server.address().port}/${name}`, bytes: b.length, sha256: crypto.createHash('sha256').update(b).digest('hex') }; };
  const small = { ...manifest, aceMusic: { ...manifest.aceMusic, audiocpp: { tag: 'v1', commit: 'abc', vad: pin('silero_vad_16k.safetensors'),
    assets: { 'win32-x64': { backend: 'cuda', ...pin('bin.zip'), runtime: { ...pin('rt.zip'), dlls: { 'cublas64_13.dll': 4 } } } } } } };
  const L = layout(path.join(root, 'app'), 'win32-x64', small);
  fs.mkdirSync(L.downloads, { recursive: true });
  const step = (yue2 = false) => buildComponents({ L, manifest: small, platform: 'win32-x64', resources: { acePatch: 'x', aceMusicPatch: 'x', backend: 'x' },
    selection: { yue2, yue2Precisions: ['q8_0'], aceMusic: true, aceMusicLms: ['int4'] } }).find((c) => c.id === 'ace-music-audiocpp');
  const dir = path.join(L.aceMusic, 'audiocpp');
  const has = (rel) => fs.existsSync(path.join(dir, rel));
  const { bytes, runtime } = small.aceMusic.audiocpp.assets['win32-x64'];
  try {
    assert.equal(await step().verify(), false);
    assert.equal(step().weight, bytes + 3 + runtime.bytes);
    assert.equal(step(true).weight, bytes + 3);
    await step().install({ L, manifest: small }, () => {});
    assert.equal(await step().verify(), true);
    for (const rel of ['audiocpp_server.exe', 'ggml-cuda.dll', 'cublas64_13.dll', 'model_specs/htdemucs.json', 'silero_vad/silero_vad_16k.safetensors']) assert.ok(has(rel), rel);
    assert.ok(!has('tools'));
    assert.deepEqual(JSON.parse(fs.readFileSync(path.join(dir, 'build.json'), 'utf8')), { revision: 'abc', backend: 'cuda' });
    assert.ok(asked.includes('/rt.zip'));
    // an antivirus took a library away: the step runs again, and now the YuE2 engine has it
    fs.rmSync(path.join(dir, 'cublas64_13.dll'));
    assert.equal(await step().verify(), false);
    fs.mkdirSync(L.yue2Bin, { recursive: true });
    fs.writeFileSync(path.join(L.yue2Bin, 'cublas64_13.dll'), 'blas');
    asked.length = 0;
    await step().install({ L, manifest: small }, () => {});
    assert.equal(await step().verify(), true);
    assert.ok(!asked.includes('/rt.zip'));
    assert.deepEqual(fs.readdirSync(L.downloads), []);
    // it stays when the YuE2 engine goes
    fs.rmSync(L.yue2, { recursive: true });
    assert.equal(await step().verify(), true);
  } finally {
    server.closeAllConnections();
    server.close();
    fs.rmSync(root, { recursive: true, force: true });
  }
});
