'use strict';
// The steps that run uv against the network (issue #80: one stalled wheel ended the whole install).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const proc = require('../src/proc');
const download = require('../src/bootstrap/download');

// uv is replaced by a stand-in that loses the connection on the first try of every command.
const calls = [];
const seen = new Set();
const realRunCommand = proc.runCommand;
const realWithRetries = download.withRetries;
proc.runCommand = async (cmd, args, opts = {}) => {
  const key = `${opts.cwd || ''}|${args.join(' ')}`;
  calls.push({ args, env: opts.env });
  if (!seen.has(key)) {
    seen.add(key);
    throw new Error('error: Failed to download distribution due to network timeout.');
  }
};
download.withRetries = (run, opts = {}) => realWithRetries(run, { ...opts, backoffMs: 1 });

const { buildComponents } = require('../src/bootstrap/components');
const { layout, PLATFORM } = require('../src/paths');
const manifest = require('../manifest.json');

test.after(() => { proc.runCommand = realRunCommand; download.withRetries = realWithRetries; });

function setup() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'remiqora-uvretry-'));
  const L = layout(root, PLATFORM, manifest);
  const resources = { backend: path.join(root, 'no-backend'), acePatch: path.join(root, 'no-patch') };
  const byId = Object.fromEntries(buildComponents({ L, manifest, platform: PLATFORM, resources }).map((c) => [c.id, c]));
  return { root, L, byId };
}

async function install(component) {
  calls.length = 0;
  seen.clear();
  const notes = [];
  await component.install({ signal: new AbortController().signal }, (r) => { if (r.note) notes.push(r.note); });
  return notes;
}

test('uv sync for Demucs is tried again after a lost connection', async () => {
  const { root, byId } = setup();
  try {
    const notes = await install(byId.demucs);
    assert.strictEqual(calls.filter((c) => c.args.join(' ') === 'sync').length, 2);
    assert.ok(notes.some((n) => n.includes('trying again')));
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test('uv sync for ACE-Step is tried again after a lost connection', async () => {
  const { root, L, byId } = setup();
  try {
    // an install whose source is already unpacked and patched: only the environment is left to do
    fs.mkdirSync(L.aceStep, { recursive: true });
    fs.writeFileSync(path.join(L.aceStep, '.remiqora-patched'), 'nopatch');
    await install(byId['ace-step']);
    assert.strictEqual(calls.filter((c) => c.args.join(' ') === 'sync').length, 2);
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test('the backend environment steps are tried again after a lost connection', async () => {
  const { root, byId } = setup();
  try {
    await install(byId['backend-env']);
    assert.deepStrictEqual(calls.map((c) => c.args[0]), ['venv', 'venv', 'pip', 'pip']);
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test('uv gets a longer download timeout than its own 30 s, and a value set by the user wins', async () => {
  const { root, byId } = setup();
  const before = process.env.UV_HTTP_TIMEOUT;
  try {
    delete process.env.UV_HTTP_TIMEOUT;
    await install(byId.demucs);
    assert.ok(calls.every((c) => c.env.UV_HTTP_TIMEOUT === '300'));
    process.env.UV_HTTP_TIMEOUT = '900';
    await install(byId.demucs);
    assert.ok(calls.every((c) => c.env.UV_HTTP_TIMEOUT === '900'));
  } finally {
    if (before === undefined) delete process.env.UV_HTTP_TIMEOUT; else process.env.UV_HTTP_TIMEOUT = before;
    fs.rmSync(root, { recursive: true, force: true });
  }
});
