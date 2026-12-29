'use strict';
// The source-install scripts pin the same things as the desktop installer: they are kept in step by hand
// ("bump them together"), so a bump that misses one of them fails here.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const manifest = require('../manifest.json');

const root = path.join(__dirname, '..', '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const am = manifest.aceMusic;

test('setup_models.ps1 installs ACE Music from the release, source, checksums and revision of the manifest', () => {
  const ps1 = read('setup_models.ps1');
  const win = am.assets['win32-x64'];
  for (const [what, value] of [['tag', am.tag], ['commit', am.commit], ['source sha256', am.source.sha256], ['source bytes', am.source.bytes],
    ['source url', am.source.url.replace(am.commit, '$amCommit')], ['zip sha256', win.sha256], ['zip bytes', win.bytes],
    ['zip url', win.url.replace(am.tag, '$amTag')], ['repo', am.hf.repo], ['revision', am.hf.revision], ['common bytes', am.common.bytes],
    ['environment bytes', am.env.approxBytes]]) {
    assert.ok(ps1.includes(String(value)), `${what}: ${value}`);
  }
  for (const [id, lm] of Object.entries(am.lms)) assert.match(ps1, new RegExp(`${id} = @\\{ Folder = '${lm.folder}'; Bytes = ${lm.bytes} \\}`), id);
  // the same Python as the manifest's environment, with the same extras
  assert.ok(ps1.includes(`'--python', '${am.env['win32-x64'].python}'`));
});

test('setup_linux.sh installs ACE Music from the release, source, checksums and revision of the manifest', () => {
  const sh = read('setup_linux.sh');
  const linux = am.assets['linux-x64'];
  for (const [name, value] of [['AM_TAG', am.tag], ['AM_COMMIT', am.commit], ['AM_SOURCE_BYTES', am.source.bytes], ['AM_SOURCE_SHA256', am.source.sha256],
    ['AM_BIN_BYTES', linux.bytes], ['AM_BIN_SHA256', linux.sha256], ['AM_REPO', am.hf.repo], ['AM_REVISION', am.hf.revision],
    ['AM_COMMON_BYTES', am.common.bytes], ['AM_ENV_BYTES', am.env.approxBytes]]) {
    assert.match(sh, new RegExp(`^${name}="?${String(value).replace(/[/.]/g, '\\$&')}"?$`, 'm'), name);
  }
  assert.ok(sh.includes(linux.url.replace(am.tag, '$AM_TAG')), 'the binary URL');
  assert.ok(sh.includes(am.source.url.replace(am.commit, '$AM_COMMIT')), 'the source URL');
  for (const [id, lm] of Object.entries(am.lms)) {
    assert.match(sh, new RegExp(`${id}\\) echo ${lm.folder} ;;`), `${id} folder`);
    assert.match(sh, new RegExp(`${id}\\) echo ${lm.bytes} ;;`), `${id} bytes`);
  }
  assert.ok(sh.includes(`--python ${am.env['linux-x64'].python}`));
});

test('setup_models.sh installs ACE Music on Apple silicon from the release, source, checksums, revision and MLX models of the manifest', () => {
  const sh = read('setup_models.sh');
  const mac = am.assets['darwin-arm64'];
  for (const [name, value] of [['AM_TAG', am.tag], ['AM_COMMIT', am.commit], ['AM_SOURCE_BYTES', am.source.bytes], ['AM_SOURCE_SHA256', am.source.sha256],
    ['AM_BIN_BYTES', mac.bytes], ['AM_BIN_SHA256', mac.sha256], ['AM_REPO', am.hf.repo], ['AM_REVISION', am.hf.revision],
    ['AM_COMMON_BYTES', am.common.bytes], ['AM_MLX_BYTES', am.mlx.bytes], ['AM_ENV_BYTES', am.env['darwin-arm64'].approxBytes],
    ['AM_PYTHON', am.env['darwin-arm64'].python], ['AM_EXTRA', am.env['darwin-arm64'].extras.join(' ')],
    ['AM_FOLDERS', [...am.common.folders, ...am.mlx.folders].join(' ')]]) {
    assert.match(sh, new RegExp(`^${name}="?${String(value).replace(/[/.]/g, '\\$&')}"?$`, 'm'), name);
  }
  assert.ok(sh.includes(mac.url.replace(am.tag, '$AM_TAG')), 'the binary URL');
  assert.ok(sh.includes(am.source.url.replace(am.commit, '$AM_COMMIT')), 'the source URL');
  assert.ok(am.offered.includes('darwin-arm64') && am.mlx.platforms.includes('darwin-arm64'));
});

test('the backend downloads ACE Music\'s weights at the manifest\'s revision', () => {
  const parts = read('backend/app/engine_parts.py');
  assert.match(parts, new RegExp(`ACE_MUSIC_REVISION = "${am.hf.revision}"`));
  assert.match(parts, new RegExp(`ACE_MUSIC_REPO = "${am.hf.repo}"`));
});

test('the backend checks the cover engine and its weights against the manifest\'s sha256', () => {
  const parts = read('backend/app/engine_parts.py');
  const files = [...Object.values(manifest.cover.assets).flatMap((a) => a.files), ...manifest.cover.models];
  assert.equal(files.length, 7);
  for (const f of files) assert.ok(parts.includes(`"${path.basename(new URL(f.url).pathname)}": "${f.sha256}"`), f.url);
});

test('the pinned list of ACE Music files is of the manifest\'s revision and sizes', () => {
  const pins = JSON.parse(read('backend/app/ace_music_files.json'));
  assert.deepEqual([pins.repo, pins.revision], [am.hf.repo, am.hf.revision]);
  const sizes = {};
  for (const f of pins.files) sizes[f.path.split('/')[0]] = (sizes[f.path.split('/')[0]] || 0) + f.bytes;
  assert.deepEqual(sizes, { ...am.common.parts, ...am.mlx.parts, ...Object.fromEntries(Object.values(am.lms).map((m) => [m.folder, m.bytes])) });
});

test('every script builds audio.cpp from the same commit', () => {
  const refs = {
    'setup_models.ps1': read('setup_models.ps1').match(/Initialize-Repo 'audio\.cpp' '[^']+' '([0-9a-f]+)'/)[1],
    'setup_linux.sh': read('setup_linux.sh').match(/AUDIOCPP_REF="\$\{AUDIOCPP_REF:-([0-9a-f]+)\}"/)[1],
    'setup_models.sh --from-source': read('setup_models.sh').match(/init_repo "audio\.cpp" "[^"]+" "([0-9a-f]+)"/)[1],
  };
  assert.equal(new Set(Object.values(refs)).size, 1, JSON.stringify(refs));
  // and the macOS prebuilt download is the release the desktop installer pins
  assert.match(read('setup_models.sh'), new RegExp(`AUDIOCPP_RELEASE_TAG="${manifest.engine.tag}"`));
});

test('the scripts install the audio.cpp of ACE Music\'s tools that the manifest pins', () => {
  const cpp = am.audiocpp;
  for (const [script, platform] of [['setup_models.ps1', 'win32-x64'], ['setup_models.sh', 'darwin-arm64']]) {
    const text = read(script);
    const asset = cpp.assets[platform];
    for (const value of [cpp.tag, cpp.commit, ...[asset, asset.runtime, cpp.vad].filter(Boolean).flatMap((f) => [f.bytes, f.sha256])]) assert.ok(text.includes(String(value)), `${script}: ${value}`);
  }
  // the CUDA libraries are the ones of the YuE2 engine: the same CUDA, so the installer can link them
  const runtime = path.basename(cpp.assets['win32-x64'].runtime.url).replace(cpp.tag, manifest.engine.tag);
  assert.ok(manifest.engine.assets['win32-x64'].files.some((f) => f.url.endsWith(runtime)));
});
