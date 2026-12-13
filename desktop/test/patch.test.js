'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { applyGitPatch } = require('../src/bootstrap/patch');

const tree = (files) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'remiqora-patch-'));
  for (const [name, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
    fs.writeFileSync(path.join(dir, name), text);
  }
  return dir;
};
const read = (dir, name) => fs.readFileSync(path.join(dir, name), 'utf8');

const PATCH = `diff --git a/pkg/mod.py b/pkg/mod.py
--- a/pkg/mod.py
+++ b/pkg/mod.py
@@ -1,3 +1,4 @@
 line one
-line two
+line two changed
+line two and a half
 line three
diff --git a/pkg/new.py b/pkg/new.py
new file mode 100644
--- /dev/null
+++ b/pkg/new.py
@@ -0,0 +1,2 @@
+created
+by patch
`;

test('modifies a file and creates a new one', async () => {
  const dir = tree({ 'pkg/mod.py': 'line one\nline two\nline three\n' });
  assert.equal(await applyGitPatch(PATCH, dir), 2);
  assert.equal(read(dir, 'pkg/mod.py'), 'line one\nline two changed\nline two and a half\nline three\n');
  assert.equal(read(dir, 'pkg/new.py'), 'created\nby patch\n');
});

test('accepts a patch that a Windows checkout turned into CRLF', async () => {
  const dir = tree({ 'pkg/mod.py': 'line one\nline two\nline three\n' });
  await applyGitPatch(PATCH.replace(/\n/g, '\r\n'), dir);
  assert.match(read(dir, 'pkg/mod.py'), /line two changed/);
});

test('keeps CRLF line endings of a target file', async () => {
  const dir = tree({ 'pkg/mod.py': 'line one\r\nline two\r\nline three\r\n' });
  await applyGitPatch(PATCH, dir);
  assert.equal(read(dir, 'pkg/mod.py'), 'line one\r\nline two changed\r\nline two and a half\r\nline three\r\n');
});

test('a patch that does not apply leaves the tree untouched', async () => {
  const dir = tree({ 'pkg/mod.py': 'completely different\ncontent here\nnothing matches\n' });
  await assert.rejects(applyGitPatch(PATCH, dir), /does not apply cleanly to pkg\/mod\.py/);
  assert.equal(read(dir, 'pkg/mod.py'), 'completely different\ncontent here\nnothing matches\n');
  assert.equal(fs.existsSync(path.join(dir, 'pkg/new.py')), false);
});

test('reports a missing target file', async () => {
  const dir = tree({});
  await assert.rejects(applyGitPatch(PATCH, dir), /patch target is missing: pkg\/mod\.py/);
});

// external/patches/ace-music.patch against ACE Music's v0.1.1 source. The upstream files are not kept here: point
// ACE_MUSIC_SRC at a git checkout of github.com/ACE-Music/ACE-Music-V1-Flash (any branch: the files are read from the
// tag), e.g. ACE_MUSIC_SRC=E:\AI\ACEMusic\src npm test. Without it the test is skipped.
test('the ACE Music patch applies to the v0.1.1 source', async (t) => {
  const checkout = process.env.ACE_MUSIC_SRC;
  if (!checkout || !fs.existsSync(path.join(checkout, '.git'))) return t.skip('ACE_MUSIC_SRC is not set to a git checkout of ACE-Music-V1-Flash');
  const { execFileSync } = require('node:child_process');
  const manifest = require('../manifest.json');
  const text = fs.readFileSync(path.join(__dirname, '..', '..', 'external', 'patches', 'ace-music.patch'), 'utf8');
  const files = [...text.matchAll(/^diff --git a\/(\S+) b\//gm)].map((m) => m[1]);
  assert.ok(files.length >= 4, 'the cache fix, PR #35 (contract, stages) and the caption lock');
  const tag = execFileSync('git', ['-C', checkout, 'rev-parse', `${manifest.aceMusic.tag}^{commit}`], { encoding: 'utf8' }).trim();
  assert.equal(tag, manifest.aceMusic.commit, 'the manifest pins the commit of its tag');
  const dir = tree(Object.fromEntries(files.map((f) => [f, execFileSync('git', ['-C', checkout, 'show', `${manifest.aceMusic.commit}:${f}`], { encoding: 'utf8', maxBuffer: 32 << 20 })])));
  assert.equal(await applyGitPatch(text, dir), files.length);
  assert.match(read(dir, 'acemusic/backend/pytorch/lm_transformers.py'), /past_key_values=cache/);
  assert.match(read(dir, 'acemusic/options.py'), /lock_caption/);
});
