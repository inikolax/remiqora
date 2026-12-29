'use strict';
// A backend that does not start says why on the screen (issue 61), without the user's name.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { BackendServer, hideUser, startHint } = require('../src/server');
const { layout, PLATFORM } = require('../src/paths');
const manifest = require('../manifest.json');

/** A server whose backend is a Node script instead of Python. */
function fake(t, code) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'remiqora-server-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }));
  const L = layout(root, PLATFORM, manifest);
  L.backendPython = process.execPath;
  const server = new BackendServer({ L, manifest, platform: PLATFORM, resources: { backend: root } });
  server.args = () => ['-e', code];
  return { L, server };
}

test('a backend that stops while starting: what to do, its last lines, no user name, and the log keeps it all', async (t) => {
  const { L, server } = fake(t, `
    for (let i = 0; i < 60; i++) console.error('line ' + i);
    console.error('  File "C:\\\\Users\\\\Ivan Petrov\\\\AppData\\\\Local\\\\Remiqora\\\\backend\\\\app\\\\main.py", line 3');
    console.error("ModuleNotFoundError: No module named 'fastapi'");
    process.exit(1);`);
  const exits = [];
  server.on('exit', (...a) => exits.push(a));
  await assert.rejects(server.start({ timeoutMs: 20000 }), (err) => {
    assert.match(err.message, /^The Remiqora server stopped while starting \(exit code 1\)\. A part of its Python environment is missing/);
    assert.match(err.message, /No module named 'fastapi'$/);
    assert.match(err.message, /C:\\Users\\<user>\\AppData/);
    assert.doesNotMatch(err.message, /Ivan|Petrov|line 40\b/);
    return true;
  });
  assert.deepEqual(exits, [[1, false]], 'told apart from a server that stops later');
  assert.match(fs.readFileSync(path.join(L.logs, 'backend-server.log'), 'utf8'), /Ivan Petrov/);
});

test('a missing Python is said instead of crashing the app', async (t) => {
  const { L, server } = fake(t, '');
  L.backendPython = path.join(L.root, 'gone', 'python.exe');
  await assert.rejects(server.start({ timeoutMs: 20000 }), /Its Python was not found.*backend-venv/);
});

test('hideUser covers Windows, macOS and Linux paths in every spelling', () => {
  for (const [text, want] of [
    ['C:\\Users\\ivan\\x', 'C:\\Users\\<user>\\x'], ["'C:\\\\Users\\\\ivan\\\\x'", "'C:\\\\Users\\\\<user>\\\\x'"], ['c:/users/Ivan P/x', 'c:/users/<user>/x'],
    ['/Users/ivan/Library', '/Users/<user>/Library'], ['/home/ivan', '/home/<user>'], ['D:\\Remiqora\\logs', 'D:\\Remiqora\\logs'],
  ]) assert.equal(hideUser(text), want);
});

test('startHint picks one sentence', () => {
  assert.match(startHint('OSError: [WinError 4551] An Application Control policy has blocked this file'), /Windows blocked/);
  assert.match(startHint('[Errno 10048] ... WinError 10048'), /port is taken/);
  assert.match(startHint('something else'), /Press Retry/);
});
