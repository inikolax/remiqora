'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const manifest = require('../manifest.json');
const { DEFAULT_SELECTION, detectInstalled, resolveSelection, weightPackages, featureSizes, excludedComponents, sa3Offered, sa3Defaults, coverOffered, coverBytes } = require('../src/bootstrap/features');
const { buildComponents, treeHash } = require('../src/bootstrap/components');
const { runChecks } = require('../src/bootstrap/checks');
const { layout, IS_WINDOWS } = require('../src/paths');

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'remiqora-features-'));
const nothing = { yue2: false, yue2Precisions: [], demucs: false, aceBase: false, aceXl: false, stableAudio: false, sa3Models: [], assistant: false, cover: false, aceMusic: false, aceMusicLms: [] };
const ids = (sel) => buildComponents({ L: layout(tmp(), 'win32-x64', manifest), manifest, platform: 'win32-x64', resources: { acePatch: 'x', backend: 'x' }, selection: sel }).map((c) => c.id);

test('a fresh install gets the defaults, an older one keeps everything', () => {
  assert.deepEqual(resolveSelection(null, nothing), { ...DEFAULT_SELECTION, yue2Precisions: ['q8_0'] });
  assert.deepEqual(resolveSelection(null, nothing, { legacyInstall: true }), { yue2: true, yue2Precisions: ['q8_0', 'q4_0'], demucs: true, aceBase: false, aceXl: false, stableAudio: false, sa3Models: [], assistant: false, cover: false, aceMusic: false, aceMusicLms: [] });
});

test('the selection never drops what is installed, and YuE2 always has a precision', () => {
  const installed = { yue2: true, yue2Precisions: ['q4_0'], demucs: true, aceBase: false, aceXl: false, stableAudio: true, sa3Models: [], assistant: false, cover: false, aceMusic: false, aceMusicLms: [] };
  const sel = resolveSelection({ yue2: false, yue2Precisions: [], demucs: false, aceBase: true }, installed);
  assert.deepEqual(sel, { yue2: true, yue2Precisions: ['q4_0'], demucs: true, aceBase: true, aceXl: false, stableAudio: true, sa3Models: [], assistant: false, cover: false, aceMusic: false, aceMusicLms: [] });
  assert.deepEqual(resolveSelection({ yue2: true, yue2Precisions: [] }, nothing).yue2Precisions, ['q8_0']);
});

test('weights follow the precisions; both keep the version older installs recorded', () => {
  assert.deepEqual(weightPackages(manifest, { yue2Precisions: ['q4_0'] }), ['yue2_main_q4_0', 'yue2_vae_f16', 'sheetsage2_orig', 'muscriptor_small_f32']);
  // the version string before the choice existed: changing it would make every update re-run the weights step
  assert.equal(weightPackages(manifest, { yue2Precisions: ['q8_0', 'q4_0'] }).join('+'), 'yue2_main_q8_0+yue2_main_q4_0+yue2_vae_f16+sheetsage2_orig+muscriptor_small_f32');
});

test('components left out with their feature', () => {
  assert.deepEqual(ids(undefined), ['uv', 'ffmpeg', 'engine', 'backend-env', 'ace-step', 'ace-models', 'ace-base-model', 'demucs', 'stable-audio', 'prompt-assistant', 'weights']);
  assert.deepEqual(ids(nothing), ['uv', 'ffmpeg', 'backend-env', 'ace-step', 'ace-models']);
  assert.deepEqual(ids({ ...nothing, demucs: true }), ['uv', 'ffmpeg', 'backend-env', 'ace-step', 'ace-models', 'demucs']);
  assert.deepEqual(ids({ ...nothing, aceXl: true }), ['uv', 'ffmpeg', 'backend-env', 'ace-step', 'ace-models', 'ace-xl-model']);
  assert.deepEqual(ids({ ...nothing, stableAudio: true }), ['uv', 'ffmpeg', 'backend-env', 'ace-step', 'ace-models', 'stable-audio']);
  assert.deepEqual(ids({ ...nothing, assistant: true }), ['uv', 'ffmpeg', 'backend-env', 'ace-step', 'ace-models', 'prompt-assistant']);
  assert.deepEqual(ids({ ...nothing, cover: true }), ['uv', 'ffmpeg', 'backend-env', 'ace-step', 'ace-models', 'cover-server', 'cover-models']);
  assert.deepEqual(ids({ ...nothing, aceMusic: true, aceMusicLms: ['int4'] }), ['uv', 'ffmpeg', 'backend-env', 'ace-step', 'ace-models', 'ace-music-bin', 'ace-music-audiocpp', 'ace-music-env', 'ace-music-models']);
  assert.deepEqual(excludedComponents({ yue2: true, demucs: false, aceBase: false, aceXl: false, stableAudio: false, assistant: false, cover: false }), ['demucs', 'ace-base-model', 'ace-xl-model', 'stable-audio', 'sa3-models', 'prompt-assistant', 'cover-server', 'cover-models', 'ace-music-bin', 'ace-music-audiocpp', 'ace-music-env', 'ace-music-models']);
  assert.ok(!excludedComponents({ ...nothing, cover: true }).includes('cover-server'));
});

test('sizes: YuE2 grows with each precision', () => {
  const one = featureSizes(manifest, 'win32-x64', { yue2Precisions: ['q8_0'] });
  const both = featureSizes(manifest, 'win32-x64', { yue2Precisions: ['q8_0', 'q4_0'] });
  assert.equal(both.yue2 - one.yue2, manifest.weights.precisions.q4_0.bytes);
  assert.equal(one.demucs, manifest.demucs.approxBytes);
  assert.equal(one.stableAudio, manifest.stableAudio.approxBytes);
});

test('what is installed is read from disk', () => {
  const L = layout(tmp(), 'win32-x64', manifest);
  assert.deepEqual(detectInstalled(L, manifest, 'win32-x64'), nothing);
  const put = (file) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, ''); };
  put(path.join(L.yue2Bin, IS_WINDOWS ? 'audiocpp_server.exe' : 'audiocpp_server'));
  put(path.join(L.yue2, 'models', 'Yue2-3B-GGUF', 'yue2-3b-q4_0.gguf'));
  fs.mkdirSync(path.join(L.demucs, '.venv'), { recursive: true });
  fs.mkdirSync(path.join(L.stableAudio, '.venv'), { recursive: true });
  assert.deepEqual(detectInstalled(L, manifest, 'win32-x64'), { yue2: true, yue2Precisions: ['q4_0'], demucs: true, aceBase: false, aceXl: false, stableAudio: true, sa3Models: [], assistant: false, cover: false, aceMusic: false, aceMusicLms: [] });
});

test('the Stable Audio 3 step follows its server sources', () => {
  const src = tmp();
  fs.writeFileSync(path.join(src, 'pyproject.toml'), '[project]\nname = "sa3-server"\n');
  fs.mkdirSync(path.join(src, 'sa3_server', '__pycache__'), { recursive: true });
  fs.writeFileSync(path.join(src, 'sa3_server', 'main.py'), 'print(1)\n');
  const before = treeHash(src, 'none');
  fs.writeFileSync(path.join(src, 'sa3_server', '__pycache__', 'main.pyc'), 'x');
  assert.equal(treeHash(src, 'none'), before, 'bytecode does not count');
  fs.writeFileSync(path.join(src, 'sa3_server', 'main.py'), 'print(2)\n');
  assert.notEqual(treeHash(src, 'none'), before, 'a changed server is copied again');
  assert.equal(treeHash(path.join(src, 'missing'), 'none'), 'none');
  const step = buildComponents({ L: layout(tmp(), 'win32-x64', manifest), manifest, platform: 'win32-x64', resources: { acePatch: 'x', backend: 'x', sa3Server: src }, selection: { ...nothing, stableAudio: true } })
    .find((c) => c.id === 'stable-audio');
  assert.equal(step.version, `stable-audio-${treeHash(src, 'none')}`);
});

test('the disk check asks for what the picked parts need', async () => {
  const dir = tmp();
  const online = async () => ({ status: 200 });
  const small = await runChecks({ platform: 'darwin-arm64', dataRoot: dir, manifest, requiredBytes: 1, fetchImpl: online });
  assert.equal(small.items.find((i) => i.id === 'disk').requiredBytes, 1);
  assert.equal(small.blocking, null);
  const huge = await runChecks({ platform: 'darwin-arm64', dataRoot: dir, manifest, requiredBytes: Number.MAX_SAFE_INTEGER, fetchImpl: online });
  assert.equal(huge.blocking.code, 'no-disk');
});

test('Stable Audio 3 checkpoints: picked with it, kept once on disk, medium only where CUDA runs', () => {
  assert.deepEqual(sa3Offered(manifest, 'win32-x64'), ['medium', 'small-music', 'small-sfx']);
  assert.deepEqual(sa3Offered(manifest, 'darwin-arm64'), ['small-music', 'small-sfx']);
  assert.deepEqual(sa3Defaults(manifest, 'win32-x64'), ['medium', 'small-sfx']);
  assert.deepEqual(sa3Defaults(manifest, 'darwin-arm64'), ['small-music', 'small-sfx']);
  // without Stable Audio itself the checkpoints are not picked, but the ones on disk stay
  assert.deepEqual(resolveSelection({ ...nothing, sa3Models: ['medium'] }, nothing).sa3Models, []);
  assert.deepEqual(resolveSelection({ ...nothing, stableAudio: true, sa3Models: ['small-sfx', 'medium'] }, nothing).sa3Models, ['medium', 'small-sfx']);
  assert.deepEqual(resolveSelection({ ...nothing, stableAudio: true, sa3Models: [] }, { ...nothing, stableAudio: true, sa3Models: ['small-music'] }).sa3Models, ['small-music']);
});

test('the checkpoints step follows the picked list, after the server', () => {
  assert.deepEqual(ids({ ...nothing, stableAudio: true, sa3Models: ['small-sfx'] }), ['uv', 'ffmpeg', 'backend-env', 'ace-step', 'ace-models', 'stable-audio', 'sa3-models']);
  const step = buildComponents({ L: layout(tmp(), 'win32-x64', manifest), manifest, platform: 'win32-x64', resources: { acePatch: 'x', backend: 'x' }, selection: { ...nothing, stableAudio: true, sa3Models: ['medium', 'small-sfx'] } })
    .find((c) => c.id === 'sa3-models');
  assert.equal(step.version, 'medium+small-sfx');
  assert.equal(step.weight, manifest.stableAudio.models.medium.bytes + manifest.stableAudio.models['small-sfx'].bytes);
  const sizes = featureSizes(manifest, 'win32-x64', { yue2Precisions: ['q8_0'], sa3Models: ['small-sfx'] });
  assert.equal(sizes.stableAudio, manifest.stableAudio.approxBytes + manifest.stableAudio.models['small-sfx'].bytes);
});

test('a checkpoint counts as installed only with its text encoder, in any snapshot', async () => {
  const L = layout(tmp(), 'win32-x64', manifest);
  const snap = path.join(L.hfHome, 'hub', 'models--stabilityai--stable-audio-3-small-sfx', 'snapshots', 'abc123');
  const put = (file) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, ''); };
  put(path.join(snap, 'model.safetensors'));
  assert.deepEqual(detectInstalled(L, manifest, 'win32-x64').sa3Models, [], 'the DiT alone is not enough');
  put(path.join(snap, 't5gemma-b-b-ul2', 'model.safetensors'));
  assert.deepEqual(detectInstalled(L, manifest, 'win32-x64').sa3Models, ['small-sfx']);
  const step = buildComponents({ L, manifest, platform: 'win32-x64', resources: { acePatch: 'x', backend: 'x' }, selection: { ...nothing, stableAudio: true, sa3Models: ['small-sfx'] } })
    .find((c) => c.id === 'sa3-models');
  assert.equal(await step.verify(), true);
});

test('bf16 is a choice only: installs from before the picker do not get it, and its weights follow the manifest', () => {
  const { PRECISIONS, LEGACY_PRECISIONS } = require('../src/bootstrap/features');
  assert.ok(PRECISIONS.includes('bf16'));
  assert.deepEqual(LEGACY_PRECISIONS, ['q8_0', 'q4_0']);
  assert.ok(weightPackages(manifest, { yue2Precisions: ['bf16'] }).includes('yue2_main_bf16'));
  const one = featureSizes(manifest, 'win32-x64', { yue2Precisions: ['q8_0'] });
  const withBf16 = featureSizes(manifest, 'win32-x64', { yue2Precisions: ['q8_0', 'bf16'] });
  assert.equal(withBf16.yue2 - one.yue2, manifest.weights.precisions.bf16.bytes);
});

test('album covers: off by default, kept by older installs only when on disk, widened by what is there', () => {
  assert.equal(DEFAULT_SELECTION.cover, false);
  assert.equal(resolveSelection(null, nothing).cover, false);
  // an install from before the choice is not handed a 10 GB download
  assert.equal(resolveSelection(null, nothing, { legacyInstall: true }).cover, false);
  assert.equal(resolveSelection(null, { ...nothing, cover: true }, { legacyInstall: true }).cover, true);
  // a pick saved before covers existed has no such key
  const old = { yue2: true, yue2Precisions: ['q8_0'], demucs: true, aceBase: false, aceXl: false, stableAudio: false, sa3Models: [], assistant: false };
  assert.equal(resolveSelection(old, nothing).cover, false);
  assert.equal(resolveSelection(old, { ...nothing, cover: true }).cover, true);
  assert.equal(resolveSelection({ ...old, cover: true }, nothing).cover, true);
});

test('album covers: sizes and steps follow the platform pinned in the manifest', () => {
  assert.ok(coverOffered(manifest, 'win32-x64'));
  assert.ok(coverOffered(manifest, 'darwin-arm64'));
  assert.ok(!coverOffered(manifest, 'darwin-x64'));
  const models = manifest.cover.models.reduce((a, m) => a + m.bytes, 0);
  for (const platform of ['win32-x64', 'darwin-arm64']) {
    const server = manifest.cover.assets[platform].files.reduce((a, f) => a + f.bytes, 0);
    assert.equal(featureSizes(manifest, platform, { yue2Precisions: ['q8_0'] }).cover, server + models);
    const steps = buildComponents({ L: layout(tmp(), platform, manifest), manifest, platform, resources: { acePatch: 'x', backend: 'x' }, selection: { ...nothing, cover: true } });
    assert.equal(steps.find((c) => c.id === 'cover-server').weight, server);
    assert.equal(steps.find((c) => c.id === 'cover-models').weight, models);
    assert.equal(steps.find((c) => c.id === 'cover-server').version, manifest.cover.release);
  }
  assert.equal(manifest.cover.assets['win32-x64'].files.length, 2, 'the CUDA build and its runtime');
  assert.equal(coverBytes(manifest, 'darwin-x64'), 0);
});

test('album covers: the files are the ones the backend pins and checks', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', '..', 'backend', 'app', 'engine_parts.py'), 'utf8');
  const num = (s) => Number(s.replace(/_/g, ''));
  assert.equal(src.match(/SDCPP_RELEASE = "([^"]+)"/)[1], manifest.cover.release);
  const zips = Object.fromEntries([...src.matchAll(/\("([^"]+\.zip)", ([\d_]+), [\d_]+\)/g)].map((m) => [m[1], num(m[2])]));
  for (const asset of Object.values(manifest.cover.assets)) {
    for (const f of asset.files) {
      const name = path.basename(new URL(f.url).pathname);
      assert.equal(zips[name], f.bytes, `${name} as in engine_parts.py`);
      assert.ok(f.url.includes(`/${manifest.cover.release}/`));
      assert.match(f.sha256, /^[0-9a-f]{64}$/);
    }
  }
  for (const m of manifest.cover.models) {
    const at = src.indexOf(`"${m.name}": (`);
    const row = at < 0 ? null : src.slice(at).match(/^"[^"]+": \(\s*"([^"]+)",\s*([\d_]+)/);
    assert.ok(row, `${m.name} is in COVER_FILES`);
    assert.equal(row[1], m.url);
    assert.equal(num(row[2]), m.bytes);
    assert.match(m.sha256, /^[0-9a-f]{64}$/);
  }
});

test('album covers count as installed with the server and every weight at its size', async () => {
  const L = layout(tmp(), 'win32-x64', manifest);
  // small stand-ins for the weights: the real ones are 9 GB
  const fake = { ...manifest, cover: { ...manifest.cover, models: [{ name: 'a.gguf', bytes: 3 }, { name: 'b.safetensors', bytes: 2 }] } };
  const put = (file, bytes) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, Buffer.alloc(bytes)); };
  assert.equal(detectInstalled(L, fake, 'win32-x64').cover, false);
  put(path.join(L.sdcpp, 'bin', IS_WINDOWS ? 'sd-server.exe' : 'sd-server'), 1);
  put(path.join(L.sdcpp, 'models', 'a.gguf'), 3);
  put(path.join(L.sdcpp, 'models', 'b.safetensors'), 1);
  assert.equal(detectInstalled(L, fake, 'win32-x64').cover, false, 'a weight cut short does not count');
  const step = () => buildComponents({ L, manifest: fake, platform: 'win32-x64', resources: { acePatch: 'x', backend: 'x' }, selection: { ...nothing, cover: true } });
  assert.equal(await step().find((c) => c.id === 'cover-models').verify(), false);
  put(path.join(L.sdcpp, 'models', 'b.safetensors'), 2);
  assert.equal(detectInstalled(L, fake, 'win32-x64').cover, true);
  assert.equal(await step().find((c) => c.id === 'cover-server').verify(), true);
  assert.equal(await step().find((c) => c.id === 'cover-models').verify(), true);
  // files already there are kept: nothing is downloaded
  const events = [];
  await step().find((c) => c.id === 'cover-models').install({ signal: undefined }, (e) => events.push(e));
  assert.equal(events.at(-1).done, 5);
});

// ---- ACE Music V1 Flash ----
const { aceMusicOffered, aceMusicMlx, aceMusicBytes, ACE_MUSIC_LMS, aceMusicNoVllmMarker, settledAceMusicLms } = require('../src/bootstrap/features');
const amComponents = (L, sel, platform = 'win32-x64') => Object.fromEntries(buildComponents({ L, manifest, platform, resources: { acePatch: 'x', aceMusicPatch: 'x', backend: 'x' }, selection: sel }).map((c) => [c.id, c]));
const putAm = (L, rel, text = '') => { const f = path.join(L.aceMusic, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); };
const putAmFolder = (L, folder) => { putAm(L, `models/${folder}/config.json`, '{}'); putAm(L, `models/${folder}/weights.safetensors`, 'x'); };
const putAmVllm = (L) => putAm(L, IS_WINDOWS ? 'src/.venv/Lib/site-packages/vllm/__init__.py' : 'src/.venv/lib/python3.13/site-packages/vllm/__init__.py');

test('ACE Music is offered on Windows and Apple silicon, unticked, with INT4 when it is picked', () => {
  assert.equal(aceMusicOffered(manifest, 'win32-x64'), true);
  assert.equal(aceMusicOffered(manifest, 'darwin-arm64'), true);
  assert.equal(aceMusicOffered(manifest, 'darwin-x64'), false);
  assert.equal(aceMusicOffered(manifest, 'linux-x64'), false);
  // MLX on Apple silicon only
  assert.equal(aceMusicMlx(manifest, 'darwin-arm64'), true);
  assert.equal(aceMusicMlx(manifest, 'win32-x64'), false);
  assert.equal(DEFAULT_SELECTION.aceMusic, false);
  assert.deepEqual(resolveSelection({ ...DEFAULT_SELECTION, aceMusic: true }, nothing).aceMusicLms, ['int4']);
  // the language models count only with ACE Music picked; the ones on disk always do
  assert.deepEqual(resolveSelection({ ...DEFAULT_SELECTION, aceMusic: false, aceMusicLms: ['fp8'] }, nothing).aceMusicLms, []);
  assert.deepEqual(resolveSelection({ ...DEFAULT_SELECTION, aceMusic: true, aceMusicLms: ['fp8', 'int4'] }, { ...nothing, aceMusicLms: ['bf16'] }).aceMusicLms, ['int4', 'bf16', 'fp8']);
  // a pick saved before ACE Music existed has no key: not picked
  assert.equal(resolveSelection({ yue2: true, yue2Precisions: ['q8_0'] }, nothing).aceMusic, false);
});

test('ACE Music sizes: the binary, source, environment and weights, plus each language model picked', () => {
  const am = manifest.aceMusic;
  const cpp = am.audiocpp.assets['win32-x64'];
  const base = am.assets['win32-x64'].bytes + cpp.bytes + am.audiocpp.vad.bytes + cpp.runtime.bytes + am.source.bytes + am.env.approxBytes + am.common.bytes;
  assert.equal(aceMusicBytes(manifest, 'win32-x64', ['int4']), base + am.lms.int4.bytes);
  assert.equal(aceMusicBytes(manifest, 'win32-x64', ['int4', 'bf16']), base + am.lms.int4.bytes + am.lms.bf16.bytes);
  assert.equal(aceMusicBytes(manifest, 'linux-x64', ['int4']), 0);
  // Apple silicon: its own binary and environment, and the fixed MLX language model with the draft model, whatever is picked
  const mac = am.assets['darwin-arm64'].bytes + am.audiocpp.assets['darwin-arm64'].bytes + am.audiocpp.vad.bytes + am.source.bytes + am.env['darwin-arm64'].approxBytes + am.common.bytes + am.mlx.bytes;
  assert.equal(aceMusicBytes(manifest, 'darwin-arm64', ['int4']), mac);
  assert.equal(aceMusicBytes(manifest, 'darwin-arm64', ['int4', 'bf16', 'fp8']), mac);
  assert.equal(am.mlx.bytes, Object.values(am.mlx.parts).reduce((a, b) => a + b, 0));
  assert.deepEqual(Object.keys(am.mlx.parts), am.mlx.folders);
  const sizes = featureSizes(manifest, 'win32-x64', { yue2Precisions: ['q8_0'], aceMusicLms: ['fp8'] });
  assert.equal(sizes.aceMusic, base + am.lms.fp8.bytes);
  // the YuE2 engine brings the same CUDA libraries
  assert.equal(featureSizes(manifest, 'win32-x64', { yue2: true, yue2Precisions: ['q8_0'], aceMusicLms: ['fp8'] }).aceMusic, base + am.lms.fp8.bytes - cpp.runtime.bytes);
  assert.deepEqual(Object.keys(sizes.aceMusicLms), ACE_MUSIC_LMS);
  // the pinned Windows build, as published with the release
  assert.equal(am.assets['win32-x64'].sha256, '3b2547638c6df93ab6d3fc51ce461adc59547f9fdfd3b10097b5ebdd902eb898');
  assert.match(am.source.url, new RegExp(am.commit));
  assert.match(am.hf.revision, /^[0-9a-f]{40}$/);
});

test('ACE Music on disk: the backend\'s test (binary, Python, config, dit, decoder and a language model it can run)', () => {
  const L = layout(tmp(), 'win32-x64', manifest);
  putAm(L, `bin/${IS_WINDOWS ? 'acemusic.exe' : 'acemusic'}`);
  putAm(L, IS_WINDOWS ? 'src/.venv/Scripts/python.exe' : 'src/.venv/bin/python');
  putAm(L, 'models/config.json', '{}');
  putAmFolder(L, 'dit');
  putAmFolder(L, 'decoder');
  assert.equal(detectInstalled(L, manifest, 'win32-x64').aceMusic, false, 'no language model yet');
  putAmFolder(L, 'lm-int4');
  assert.deepEqual(detectInstalled(L, manifest, 'win32-x64').aceMusicLms, ['int4']);
  // INT4 runs only in vLLM: without it (a fallback stopped half way) ACE Music is not installed, so the app opens
  assert.equal(detectInstalled(L, manifest, 'win32-x64').aceMusic, false, 'INT4 without vLLM cannot run');
  putAmVllm(L);
  assert.equal(detectInstalled(L, manifest, 'win32-x64').aceMusic, true);
  // a file Hugging Face's downloader has not finished makes the folder incomplete
  putAm(L, 'models/.cache/huggingface/download/lm-int4/abc.incomplete');
  assert.deepEqual(detectInstalled(L, manifest, 'win32-x64').aceMusicLms, []);
  assert.equal(detectInstalled(L, manifest, 'win32-x64').aceMusic, false);
  // BF16 runs in Transformers, without vLLM too
  const L2 = layout(tmp(), 'win32-x64', manifest);
  putAm(L2, `bin/${IS_WINDOWS ? 'acemusic.exe' : 'acemusic'}`);
  putAm(L2, IS_WINDOWS ? 'src/.venv/Scripts/python.exe' : 'src/.venv/bin/python');
  putAm(L2, 'models/config.json', '{}');
  for (const f of ['dit', 'decoder', 'lm']) putAmFolder(L2, f);
  assert.equal(detectInstalled(L2, manifest, 'win32-x64').aceMusic, true);
});

test('a half-finished ACE Music does not hold the app back: the start checks only what is installed', () => {
  const L = layout(tmp(), 'win32-x64', manifest);
  putAm(L, `bin/${IS_WINDOWS ? 'acemusic.exe' : 'acemusic'}`);
  putAm(L, IS_WINDOWS ? 'src/.venv/Scripts/python.exe' : 'src/.venv/bin/python');
  putAm(L, 'models/config.json', '{}');
  for (const f of ['dit', 'decoder', 'lm-int4']) putAmFolder(L, f);
  // what main.js's coreContext() picks: nothing but what is on disk
  const core = resolveSelection(nothing, detectInstalled(L, manifest, 'win32-x64'));
  assert.equal(core.aceMusic, false);
  assert.ok(!ids(core).includes('ace-music-env'));
});

test('ACE Music\'s language models once installed: the ones on disk, so one removed is not downloaded again', () => {
  const L = layout(tmp(), 'win32-x64', manifest);
  const installed = { ...nothing, aceMusic: true, aceMusicLms: ['bf16'] };
  // INT4 picked at the first run, removed later on the Models page: not asked for again
  assert.deepEqual(settledAceMusicLms(['int4', 'bf16'], installed, L), ['bf16']);
  // before ACE Music is installed (a first install stopped half way) the pick stays
  assert.deepEqual(settledAceMusicLms(['int4', 'fp8'], { ...nothing, aceMusicLms: [] }, L), ['int4', 'fp8']);
  // INT4 left out because vLLM could not be installed: it stays picked, to come with vLLM after an update
  putAm(L, 'src/.remiqora-no-vllm', 'x');
  assert.deepEqual(settledAceMusicLms(['int4'], installed, L), ['int4', 'bf16']);
  assert.equal(path.basename(aceMusicNoVllmMarker(L)), '.remiqora-no-vllm');
});

test('ACE Music models: the picked language models, and BF16 instead of the vLLM ones when the environment has no vLLM', async () => {
  const L = layout(tmp(), 'win32-x64', manifest);
  const sel = { ...nothing, aceMusic: true, aceMusicLms: ['int4'] };
  const models = amComponents(L, sel)['ace-music-models'];
  assert.equal(models.weight, manifest.aceMusic.common.bytes + manifest.aceMusic.lms.int4.bytes);
  putAm(L, 'models/config.json', '{}');
  for (const f of ['dit', 'decoder', 'lm-int4']) putAmFolder(L, f);
  // no environment yet: vLLM is what the sync tries first, so INT4 is what is needed
  assert.equal(await models.verify(), true);
  putAm(L, IS_WINDOWS ? 'src/.venv/Scripts/python.exe' : 'src/.venv/bin/python');
  assert.equal(await models.verify(), false, 'an environment without vLLM: the BF16 model is needed');
  assert.equal(amComponents(L, sel)['ace-music-models'].weight, manifest.aceMusic.lms.bf16.bytes, 'the weight is what is missing');
  putAmVllm(L);
  assert.equal(await models.verify(), true);
  // the version is the revision alone: other models picked, added or removed do not make the step look unfinished;
  // a model added later runs it again because it is not on disk
  const more = amComponents(L, { ...sel, aceMusicLms: ['int4', 'fp8'] })['ace-music-models'];
  assert.equal(more.version, models.version);
  assert.equal(more.version, manifest.aceMusic.hf.revision.slice(0, 7));
  assert.equal(await more.verify(), false);
  assert.equal(more.weight, manifest.aceMusic.lms.fp8.bytes);
});

test('ACE Music on Apple silicon: the MLX environment and the fixed language model with the draft model', async () => {
  const L = layout(tmp(), 'darwin-arm64', manifest);
  const am = manifest.aceMusic;
  const c = amComponents(L, { ...nothing, aceMusic: true, aceMusicLms: ['int4', 'fp8'] }, 'darwin-arm64');
  assert.equal(c['ace-music-env'].version, `${am.commit.slice(0, 7)}-mlx`);
  assert.equal(c['ace-music-env'].weight, am.source.bytes + am.env['darwin-arm64'].approxBytes);
  // the picks do not count: lm-mlx-4bit and drafter next to dit and decoder
  assert.equal(c['ace-music-models'].weight, am.common.bytes + am.mlx.bytes);
  assert.equal(c['ace-music-bin'].weight, am.assets['darwin-arm64'].bytes);
  putAm(L, 'models/config.json', '{}');
  for (const f of ['dit', 'decoder', 'lm-mlx-4bit']) putAmFolder(L, f);
  assert.equal(await c['ace-music-models'].verify(), false, 'the draft model is part of the step');
  assert.equal(amComponents(L, { ...nothing, aceMusic: true, aceMusicLms: ['int4'] }, 'darwin-arm64')['ace-music-models'].weight, am.mlx.parts.drafter);
  putAmFolder(L, 'drafter');
  assert.equal(await c['ace-music-models'].verify(), true);
  putAm(L, 'models/.cache/huggingface/download/drafter/x.incomplete');
  assert.equal(await c['ace-music-models'].verify(), false, 'a draft model cut short');
});

test('ACE Music on disk on Apple silicon: the 4-bit MLX model (or the BF16 one) and no vLLM', () => {
  const L = layout(tmp(), 'darwin-arm64', manifest);
  putAm(L, `bin/${IS_WINDOWS ? 'acemusic.exe' : 'acemusic'}`);
  putAm(L, IS_WINDOWS ? 'src/.venv/Scripts/python.exe' : 'src/.venv/bin/python');
  putAm(L, 'models/config.json', '{}');
  putAmFolder(L, 'dit');
  putAmFolder(L, 'decoder');
  assert.equal(detectInstalled(L, manifest, 'darwin-arm64').aceMusic, false, 'no language model yet');
  // the CUDA ones do not run on MLX
  putAmFolder(L, 'lm-int4');
  assert.equal(detectInstalled(L, manifest, 'darwin-arm64').aceMusic, false);
  putAmFolder(L, 'lm-mlx-4bit');
  const found = detectInstalled(L, manifest, 'darwin-arm64');
  assert.equal(found.aceMusic, true, 'without the draft model too: it only speeds the language model up');
  assert.deepEqual(found.aceMusicLms, [], 'nothing to pick on MLX');
  // the same folder on Windows is not an install there
  assert.equal(detectInstalled(L, manifest, 'win32-x64').aceMusic, false);
});

test('the engine step counts an install with v0.8 model specs left over as broken (duplicate package id)', async () => {
  const L = layout(tmp(), 'darwin-arm64', manifest);
  const step = buildComponents({ L, manifest, platform: 'darwin-arm64', resources: { acePatch: 'x', backend: 'x' }, selection: { ...nothing, yue2: true } })
    .find((c) => c.id === 'engine');
  fs.mkdirSync(L.yue2Bin, { recursive: true });
  fs.writeFileSync(path.join(L.yue2Bin, IS_WINDOWS ? 'audiocpp_server.exe' : 'audiocpp_server'), '');
  fs.mkdirSync(path.join(L.yue2, 'model_specs'), { recursive: true });
  fs.writeFileSync(path.join(L.yue2, 'model_specs', 'vieneu_v3_turbo.json'), '{}');
  assert.equal(await step.verify(), true);
  fs.writeFileSync(path.join(L.yue2, 'model_specs', 'vietneu_tts.json'), '{}');
  assert.equal(await step.verify(), false);
});
