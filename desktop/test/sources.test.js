'use strict';
// Mirrors for the steps that run other programs (uv, the Hugging Face tools), and the setting that allows them.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const proc = require('../src/proc');
const download = require('../src/bootstrap/download');

const realRunCommand = proc.runCommand;
const realWithRetries = download.withRetries;
const realCrawls = download.crawls;
let calls = [];
let answer = () => {};
let crawling = false;
proc.runCommand = async (cmd, args, opts = {}) => {
  const lock = opts.cwd && path.join(opts.cwd, 'uv.lock');
  calls.push({ cmd, args, env: opts.env, lock: lock && fs.existsSync(lock) ? fs.readFileSync(lock, 'utf8') : null });
  answer(calls.at(-1));
};
download.withRetries = (run, opts = {}) => realWithRetries(run, { ...opts, attempts: 1 });
download.crawls = async () => crawling;
test.after(() => { proc.runCommand = realRunCommand; download.withRetries = realWithRetries; download.crawls = realCrawls; });

const { buildComponents, mirroredLock } = require('../src/bootstrap/components');
const { readSource, writeSource, downloadOptions } = require('../src/bootstrap/source');
const { explain } = require('../src/bootstrap/run');
const { layout, PLATFORM } = require('../src/paths');
const manifest = require('../manifest.json');

const backend = path.join(__dirname, '..', '..', 'backend');
const HASH = `hash = "sha256:${'a'.repeat(64)}"`;
const LOCK = `{ url = "https://files.pythonhosted.org/packages/a/x.whl", ${HASH}, size = 1 },
source = { url = "https://github.com/a/b/releases/download/1/y.whl" }
{ url = "https://files.pythonhosted.org/packages/a/nohash.whl" },
`;
const LOST = 'error: error sending request for url (https://files.pythonhosted.org/packages/a/x.whl)';

function setup(source) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'remiqora-sources-'));
  const L = layout(root, PLATFORM, manifest);
  const resources = { backend, acePatch: path.join(root, 'no-patch') };
  fs.mkdirSync(L.aceStep, { recursive: true });
  fs.writeFileSync(path.join(L.aceStep, '.remiqora-patched'), 'nopatch');
  fs.writeFileSync(path.join(L.aceStep, 'uv.lock'), LOCK);
  const byId = Object.fromEntries(buildComponents({ L, manifest, platform: PLATFORM, resources }).map((c) => [c.id, c]));
  calls = [];
  return { root, L, byId, ctx: { L, signal: new AbortController().signal, downloads: downloadOptions(source, resources) } };
}

test('only lock entries with a sha256 go to a mirror', () => {
  const mirrors = download.loadMirrors(backend);
  const text = mirroredLock(LOCK, mirrors, ['https://files.pythonhosted.org/', 'https://github.com/']);
  assert.ok(text.includes(`url = "${mirrors['https://files.pythonhosted.org/'][0]}packages/a/x.whl", ${HASH}`));
  assert.ok(text.includes('"https://files.pythonhosted.org/packages/a/nohash.whl"'));
  assert.ok(text.includes('"https://github.com/a/b/releases/download/1/y.whl"'));
});

test('uv sync goes to a mirror after the official source is lost, and the lock is put back', async () => {
  const { root, L, byId, ctx } = setup('auto');
  try {
    answer = (c) => { if (c.lock.includes('"https://files.pythonhosted.org/packages/a/x.whl"')) throw new Error(LOST); };
    await byId['ace-step'].install(ctx, () => {});
    assert.equal(calls.length, 2);
    assert.deepEqual(calls[1].args, ['sync', '--frozen']);
    assert.match(calls[1].env.UV_PYTHON_INSTALL_MIRROR, /^https:\/\/gh-proxy\.com\/.*python-build-standalone/);
    assert.equal(fs.readFileSync(path.join(L.aceStep, 'uv.lock'), 'utf8'), LOCK);
    assert.ok(!fs.existsSync(path.join(L.aceStep, 'uv.lock.official')));
  } finally { answer = () => {}; fs.rmSync(root, { recursive: true, force: true }); }
});

test('"official only" never touches the lock, and a failure that is not the network is not retried on a mirror', async () => {
  for (const [source, error] of [['official', LOST], ['auto', 'error: the wheel does not fit this platform']]) {
    const { root, byId, ctx } = setup(source);
    try {
      answer = () => { throw new Error(error); };
      await assert.rejects(byId['ace-step'].install(ctx, () => {}));
      assert.ok(calls.every((c) => c.lock === LOCK && !c.env.UV_PYTHON_INSTALL_MIRROR), source);
      assert.equal(calls.length, 1);
    } finally { answer = () => {}; fs.rmSync(root, { recursive: true, force: true }); }
  }
});

test('new source keeps its own lock when a mirrored sync of the old one was interrupted', async () => {
  const { root, L, byId, ctx } = setup('auto');
  const tar = require('../src/bootstrap/extract');
  const patch = require('../src/bootstrap/patch');
  const real = [tar.extract, patch.applyGitPatch, download.downloadFile];
  const NEW = LOCK.replace('x.whl', 'new.whl');
  const file = require.resolve('../src/bootstrap/components');
  const cached = require.cache[file];
  try {
    tar.extract = async (_archive, dir) => { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, 'uv.lock'), NEW); };
    patch.applyGitPatch = async () => {};
    download.downloadFile = async () => path.join(root, 'archive');
    delete require.cache[file]; // it takes its helpers when it is loaded
    const { buildComponents: build } = require(file);
    const am = path.join(root, 'no-patch-am');
    for (const f of [path.join(root, 'no-patch'), am]) fs.writeFileSync(f, 'a new patch');
    const resources = { backend, acePatch: path.join(root, 'no-patch'), aceMusicPatch: am };
    const selection = { yue2: false, yue2Precisions: [], demucs: false, aceMusic: true, aceMusicLms: ['int4'] };
    const fresh = Object.fromEntries(build({ L, manifest, platform: PLATFORM, resources, selection }).map((c) => [c.id, c]));
    const dirs = { 'ace-step': L.aceStep, 'ace-music-env': path.join(L.aceMusic, 'src') };
    for (const [id, dir] of Object.entries(dirs)) {
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, 'uv.lock'), 'mirrored');
      fs.writeFileSync(path.join(dir, 'uv.lock.official'), LOCK);
      calls = [];
      await fresh[id].install(ctx, () => {}).catch((err) => { if (!calls.length) throw err; });
      assert.equal(calls[0].lock, NEW, id);
      assert.equal(fs.readFileSync(path.join(dir, 'uv.lock'), 'utf8'), NEW, id);
      assert.ok(!fs.existsSync(path.join(dir, 'uv.lock.official')), id);
    }
    // the same source: the lock set aside is the right one
    fs.writeFileSync(path.join(L.aceStep, 'uv.lock'), 'mirrored');
    fs.writeFileSync(path.join(L.aceStep, 'uv.lock.official'), NEW);
    calls = [];
    await fresh['ace-step'].install(ctx, () => {});
    assert.equal(calls[0].lock, NEW);
  } finally {
    [tar.extract, patch.applyGitPatch, download.downloadFile] = real;
    require.cache[file] = cached;
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('a crawling source: mirrors first, the official one last', async () => {
  const { root, byId, ctx } = setup('auto');
  try {
    crawling = true;
    answer = () => { throw new Error(LOST); };
    await assert.rejects(byId['ace-step'].install(ctx, () => {}));
    assert.equal(calls.length, 3);
    assert.ok(calls[0].lock !== LOCK && calls[1].lock !== LOCK && calls[2].lock === LOCK);
  } finally { crawling = false; answer = () => {}; fs.rmSync(root, { recursive: true, force: true }); }
});

test('YuE2 weights come through the resumable downloader, and its plain reason reaches the screen', async () => {
  const { root, L, byId, ctx } = setup('mirror');
  try {
    answer = () => { throw new Error('python.exe -I exited with code 1\ndownloading\nDOWNLOAD_ERROR: Could not download x.'); };
    await assert.rejects(byId.weights.install(ctx, () => {}), (err) => err.message === 'Could not download x.' && explain(err) === err.message);
    assert.equal(calls.length, 1, 'it has retried by itself');
    assert.equal(calls[0].cmd, L.backendPython);
    assert.deepEqual(calls[0].args.slice(1, 3), [path.join(backend, 'app', 'fetcher.py'), 'yue2']);
    assert.equal(calls[0].env.REMIQORA_DOWNLOAD_SOURCE, 'mirror');
  } finally { answer = () => {}; fs.rmSync(root, { recursive: true, force: true }); }
});

test('"official only" keeps ACE-Step\'s downloader off ModelScope', async () => {
  for (const [source, tool] of [['auto', 'acestep-download'], ['official', 'python']]) {
    const { root, byId, ctx } = setup(source);
    try {
      await byId['ace-models'].install(ctx, () => {});
      assert.equal(calls[0].args[3], tool);
    } finally { fs.rmSync(root, { recursive: true, force: true }); }
  }
});

test('the setting: the data folder\'s file, then what the screen saved, then auto', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'remiqora-source-'));
  try {
    const L = layout(root, PLATFORM, manifest);
    assert.equal(readSource(L, null), 'auto');
    assert.equal(readSource(L, 'mirror'), 'mirror');
    await writeSource(L, 'official');
    assert.equal(readSource(L, 'mirror'), 'official');
    await assert.rejects(writeSource(L, 'elsewhere'));
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test('explain names the host and what to do, and keeps the tool\'s own words', () => {
  const text = explain(new Error(LOST));
  assert.match(text, /^files\.pythonhosted\.org could not be reached.*press Retry/);
  assert.ok(text.endsWith(LOST));
  assert.match(explain(new Error('uv failed: No space left on device (os error 28)')), /^The disk is full/);
  assert.equal(explain(new Error('patch failed')), 'patch failed');
});
