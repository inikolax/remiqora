'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const { downloadFile, HashMismatchError } = require('../src/bootstrap/download');

const BODY = crypto.randomBytes(300_000);
const SHA = crypto.createHash('sha256').update(BODY).digest('hex');

/** A tiny server that can honour Range, ignore it, or drop the first connections. */
function serve({ ranges = true, failFirst = 0, slow = false } = {}) {
  const seen = [];
  let failures = failFirst;
  const server = http.createServer((req, res) => {
    seen.push(req.headers.range || null);
    if (failures > 0) { failures--; req.socket.destroy(); return; }
    const m = /bytes=(\d+)-/.exec(req.headers.range || '');
    if (ranges && m) {
      const start = Number(m[1]);
      if (start >= BODY.length) { res.writeHead(416); res.end(); return; }
      res.writeHead(206, { 'Content-Length': BODY.length - start, 'Content-Range': `bytes ${start}-${BODY.length - 1}/${BODY.length}` });
      res.end(BODY.subarray(start));
      return;
    }
    res.writeHead(200, { 'Content-Length': BODY.length });
    if (slow) { res.write(BODY.subarray(0, 100_000)); setTimeout(() => res.end(BODY.subarray(100_000)), 400); } else res.end(BODY);
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve({ server, seen, url: `http://127.0.0.1:${server.address().port}/f.bin` })));
}

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'remiqora-dl-'));

test('downloads a file and verifies its sha256', async (t) => {
  const { server, url } = await serve();
  t.after(() => { server.closeAllConnections(); server.close(); });
  const dest = path.join(tmp(), 'a.bin');
  const progress = [];
  await downloadFile({ url, dest, sha256: SHA, onProgress: (d, t) => progress.push([d, t]) });
  assert.ok(fs.readFileSync(dest).equals(BODY));
  assert.deepEqual(progress.at(-1), [BODY.length, BODY.length]);
  assert.equal(fs.existsSync(`${dest}.part`), false);
});

test('resumes a partial download with a Range request', async (t) => {
  const { server, url, seen } = await serve();
  t.after(() => { server.closeAllConnections(); server.close(); });
  const dest = path.join(tmp(), 'a.bin');
  fs.writeFileSync(`${dest}.part`, BODY.subarray(0, 120_000));
  await downloadFile({ url, dest, sha256: SHA });
  assert.ok(fs.readFileSync(dest).equals(BODY));
  assert.deepEqual(seen, ['bytes=120000-']);
});

test('starts over when the server ignores Range', async (t) => {
  const { server, url } = await serve({ ranges: false });
  t.after(() => { server.closeAllConnections(); server.close(); });
  const dest = path.join(tmp(), 'a.bin');
  fs.writeFileSync(`${dest}.part`, Buffer.from('stale stale stale'));
  await downloadFile({ url, dest, sha256: SHA });
  assert.ok(fs.readFileSync(dest).equals(BODY));
});

test('rejects a wrong hash and removes the partial file', async (t) => {
  const { server, url } = await serve();
  t.after(() => { server.closeAllConnections(); server.close(); });
  const dest = path.join(tmp(), 'a.bin');
  await assert.rejects(downloadFile({ url, dest, sha256: 'ab'.repeat(32) }), HashMismatchError);
  assert.equal(fs.existsSync(dest), false);
  assert.equal(fs.existsSync(`${dest}.part`), false);
});

test('retries after dropped connections', async (t) => {
  const { server, url, seen } = await serve({ failFirst: 2 });
  t.after(() => { server.closeAllConnections(); server.close(); });
  const dest = path.join(tmp(), 'a.bin');
  await downloadFile({ url, dest, sha256: SHA, backoffMs: 5 });
  assert.ok(fs.readFileSync(dest).equals(BODY));
  assert.equal(seen.length, 3);
});

test('gives up after the retry budget', async (t) => {
  const { server, url } = await serve({ failFirst: 99 });
  t.after(() => { server.closeAllConnections(); server.close(); });
  await assert.rejects(downloadFile({ url, dest: path.join(tmp(), 'a.bin'), sha256: SHA, retries: 1, backoffMs: 5 }));
});

test('an abort keeps the partial file and the next call resumes', async (t) => {
  const { server, url, seen } = await serve({ slow: true });
  t.after(() => { server.closeAllConnections(); server.close(); });
  const dest = path.join(tmp(), 'a.bin');
  const controller = new AbortController();
  const first = downloadFile({ url, dest, sha256: SHA, signal: controller.signal });
  setTimeout(() => controller.abort(new Error('paused')), 200);
  await assert.rejects(first, /paused/);
  assert.ok(fs.existsSync(`${dest}.part`));
  const kept = fs.statSync(`${dest}.part`).size;
  assert.ok(kept > 0 && kept < BODY.length);
  await downloadFile({ url, dest, sha256: SHA });
  assert.ok(fs.readFileSync(dest).equals(BODY));
  assert.equal(seen.at(-1), `bytes=${kept}-`);
});

test('leaves a finished file alone', async (t) => {
  const { server, url, seen } = await serve();
  t.after(() => { server.closeAllConnections(); server.close(); });
  const dest = path.join(tmp(), 'a.bin');
  fs.writeFileSync(dest, BODY);
  await downloadFile({ url, dest, sha256: SHA });
  assert.equal(seen.length, 0);
});

test('withRetries runs a failing step again and gives up after the last attempt', async () => {
  const { withRetries } = require('../src/bootstrap/download');
  let calls = 0;
  const retries = [];
  const value = await withRetries(async () => { calls++; if (calls < 3) throw new Error('Broken pipe'); return 'ok'; },
    { backoffMs: 1, onRetry: (n, of) => retries.push(`${n}/${of}`) });
  assert.equal(value, 'ok');
  assert.deepEqual(retries, ['2/3', '3/3']);

  calls = 0;
  await assert.rejects(withRetries(async () => { calls++; throw new Error('still down'); }, { backoffMs: 1 }), /still down/);
  assert.equal(calls, 3);
});

test('withRetries does not retry after an abort', async () => {
  const { withRetries } = require('../src/bootstrap/download');
  const ac = new AbortController();
  let calls = 0;
  await assert.rejects(withRetries(async () => { calls++; ac.abort(new Error('cancelled')); throw new Error('killed'); },
    { signal: ac.signal, backoffMs: 1 }), /cancelled/);
  assert.equal(calls, 1);
});

test('withRetries gives up at once on an error it is told not to retry', async () => {
  const { withRetries } = require('../src/bootstrap/download');
  let calls = 0;
  const refused = Object.assign(new Error('licence not accepted'), { code: 'access' });
  await assert.rejects(withRetries(async () => { calls++; throw refused; }, { backoffMs: 1, shouldRetry: (err) => err.code !== 'access' }), /licence/);
  assert.equal(calls, 1);
});

test('withRetries does not retry a permanent answer such as 404 and says it is not a connection problem', async () => {
  const { withRetries } = require('../src/bootstrap/download');
  let calls = 0;
  await assert.rejects(
    withRetries(async () => { calls++; throw new Error('huggingface_hub 404 Client Error: Repository Not Found'); }, { backoffMs: 1 }),
    /not a connection problem/);
  assert.equal(calls, 1);
});

test('downloadFile gives up at once on HTTP 404 instead of retrying', async () => {
  let calls = 0;
  const fetchImpl = async () => { calls++; return { ok: false, status: 404, headers: new Map() }; };
  await assert.rejects(downloadFile({ url: 'http://x/y', dest: path.join(tmp(), 'n.bin'), sha256: SHA, retries: 4, backoffMs: 1, fetchImpl }), /HTTP 404/);
  assert.equal(calls, 1);
});

// ---- slow sources, mirrors, replaced files (backend/tests/test_fetcher.py has the same cases for the Python side)
const { TUNING, crawls, loadMirrors, mirrorsOf } = require('../src/bootstrap/download');

/** A server of `body` that can be slow (bytes/s, for the first `slowFirst` requests), lie, or answer an error. */
function source({ body = BODY, etag = '"v1"', status = 200, rate = 0, slowFirst = Infinity, ranges = true } = {}) {
  const seen = [];
  const state = { status };
  const server = http.createServer((req, res) => {
    seen.push(req.headers);
    if (state.status !== 200) { res.writeHead(state.status, { 'Content-Length': 0 }); res.end(); return; }
    const m = /bytes=(\d+)-/.exec(req.headers.range || '');
    const fresh = !req.headers['if-range'] || req.headers['if-range'] === etag;
    const start = ranges && m && fresh ? Number(m[1]) : 0;
    const rest = body.subarray(start);
    res.writeHead(start ? 206 : 200, { 'Content-Length': rest.length, ETag: etag, ...(start ? { 'Content-Range': `bytes ${start}-${body.length - 1}/${body.length}` } : {}) });
    if (!rate || seen.length > slowFirst) { res.end(rest); return; }
    const step = Math.ceil(rate / 20);
    let at = 0;
    const timer = setInterval(() => { res.write(rest.subarray(at, at + step)); at += step; if (at >= rest.length) { clearInterval(timer); res.end(); } }, 50);
    res.on('close', () => clearInterval(timer));
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => {
    const base = `http://127.0.0.1:${server.address().port}/`;
    resolve({ seen, state, base, url: `${base}f.bin`, close: () => { server.closeAllConnections(); server.close(); } });
  }));
}
const BIG = crypto.randomBytes(3_000_000);
const BIG_SHA = crypto.createHash('sha256').update(BIG).digest('hex');
const DEAD = 'http://127.0.0.1:9/'; // nothing listens there

async function quick(t, tuning = {}) {
  const was = { ...TUNING };
  Object.assign(TUNING, { windowMs: 300, timeoutMs: 3000, ...tuning });
  t.after(() => Object.assign(TUNING, was));
}

test('a connection that crawls is left for another one, from where it was (issue 95)', async (t) => {
  await quick(t);
  const s = await source({ body: BIG, rate: 370_000, slowFirst: 1 });
  t.after(s.close);
  const dest = path.join(tmp(), 'a.bin');
  const began = Date.now();
  await downloadFile({ url: s.url, dest, sha256: BIG_SHA, bytes: BIG.length });
  assert.ok(Date.now() - began < 4000, 'about 8 s at the speed of the first connection');
  assert.ok(fs.readFileSync(dest).equals(BIG));
  assert.match(s.seen[1].range, /^bytes=[1-9]/);
});

test('a slow line everywhere is kept instead of going round for ever', async (t) => {
  await quick(t);
  const s = await source({ rate: 200_000 });
  const m = await source({ rate: 150_000 });
  t.after(s.close); t.after(m.close);
  const dest = path.join(tmp(), 'a.bin');
  await downloadFile({ url: s.url, dest, sha256: SHA, mirrors: { [s.base]: [m.base] } });
  assert.ok(fs.readFileSync(dest).equals(BODY));
  assert.ok(s.seen.length + m.seen.length <= 5, `${s.seen.length} + ${m.seen.length} requests`);
});

test('the system curl gives the same bytes and resumes', async (t) => {
  await quick(t);
  const s = await source();
  t.after(s.close);
  const dest = path.join(tmp(), 'a.bin');
  fs.writeFileSync(`${dest}.part`, BODY.subarray(0, 100_001));
  await downloadFile({ url: s.url, dest, sha256: SHA, fetchImpl: async () => { throw new Error('off'); } });
  assert.ok(fs.readFileSync(dest).equals(BODY));
  assert.equal(s.seen.at(-1).range, 'bytes=100001-');
});

test('a dead host gives way to a mirror; without a sha256 or with "official" it does not', async (t) => {
  await quick(t);
  const m = await source();
  t.after(m.close);
  const mirrors = { [DEAD]: [m.base] };
  const opts = { url: `${DEAD}f.bin`, mirrors, retries: 0, backoffMs: 1 };
  const dest = path.join(tmp(), 'a.bin');
  await assert.rejects(downloadFile({ ...opts, dest }), /127\.0\.0\.1:9: .*\nCheck the internet connection/s);
  await assert.rejects(downloadFile({ ...opts, dest, sha256: SHA, source: 'official' }), /Mirrors are switched off/);
  assert.equal(m.seen.length, 0);
  await downloadFile({ ...opts, dest, sha256: SHA });
  assert.ok(fs.readFileSync(dest).equals(BODY));
  assert.equal(m.seen[0].authorization, undefined);
});

test('a mirror that sends another file is thrown away and the next one is asked', async (t) => {
  await quick(t);
  const bad = await source({ body: Buffer.alloc(BODY.length, 'z') });
  const good = await source();
  t.after(bad.close); t.after(good.close);
  const dest = path.join(tmp(), 'a.bin');
  const opts = { url: `${DEAD}f.bin`, dest, sha256: SHA, bytes: BODY.length, retries: 0, backoffMs: 1 };
  await assert.rejects(downloadFile({ ...opts, mirrors: { [DEAD]: [bad.base] } }), /\(mirror\): sent a file that does not match/);
  assert.deepEqual(fs.readdirSync(path.dirname(dest)), []);
  await downloadFile({ ...opts, mirrors: { [DEAD]: [bad.base, good.base] } });
  assert.ok(fs.readFileSync(dest).equals(BODY));
});

test('a mirror that cannot continue a download does not cost what is there', async (t) => {
  await quick(t);
  const page = await source({ body: Buffer.from('<html>later</html>'), ranges: false });
  t.after(page.close);
  const dest = path.join(tmp(), 'a.bin');
  fs.writeFileSync(`${dest}.part`, BIG.subarray(0, 2_000_000));
  await assert.rejects(downloadFile({ url: `${DEAD}f.bin`, dest, sha256: BIG_SHA, bytes: BIG.length, mirrors: { [DEAD]: [page.base] }, retries: 0, backoffMs: 1 }),
    /the download continues from 2 MB/);
  assert.equal(fs.statSync(`${dest}.part`).size, 2_000_000);
});

test('a partial file is used only for the file and version it belongs to', async (t) => {
  await quick(t);
  const s = await source({ etag: '"v2"' });
  t.after(s.close);
  const start = (note) => {
    const dest = path.join(tmp(), 'a.bin');
    fs.writeFileSync(`${dest}.part`, Buffer.alloc(1000, 'x'));
    if (note) fs.writeFileSync(`${dest}.part.json`, JSON.stringify(note));
    return dest;
  };
  // another sha256 is wanted now: dropped without asking for a range
  let dest = start({ url: s.url, sha256: '0'.repeat(64), etag: '"v2"' });
  await downloadFile({ url: s.url, dest, sha256: SHA });
  assert.equal(s.seen.at(-1).range, undefined);
  // the source replaced the file: it sends the whole new one
  dest = start({ url: s.url, sha256: null, etag: '"v1"' });
  await downloadFile({ url: s.url, dest });
  assert.equal(s.seen.at(-1)['if-range'], '"v1"');
  assert.ok(fs.readFileSync(dest).equals(BODY));
  // no sha256 and no record of what it is: from the start
  dest = start(null);
  await downloadFile({ url: s.url, dest });
  assert.equal(s.seen.at(-1).range, undefined);
  assert.ok(fs.readFileSync(dest).equals(BODY));
  assert.deepEqual(fs.readdirSync(path.dirname(dest)), ['a.bin']);
});

test('another size at the source is said before anything is downloaded', async (t) => {
  await quick(t);
  const s = await source();
  t.after(s.close);
  await assert.rejects(downloadFile({ url: s.url, dest: path.join(tmp(), 'a.bin'), sha256: SHA, bytes: 5 }), /replaced at its source/);
  assert.equal(s.seen.length, 1);
});

test('progress is reported a few times a second, not on every chunk', async (t) => {
  const s = await source({ rate: 300_000 });
  t.after(s.close);
  let calls = 0;
  await downloadFile({ url: s.url, dest: path.join(tmp(), 'a.bin'), sha256: SHA, onProgress: () => { calls++; } });
  assert.ok(calls >= 3 && calls <= 9, `${calls} reports in about a second`);
});

test('crawls: dead or slow is true, an answer that a mirror would not better is false', async (t) => {
  const slow = await source({ rate: 60_000 });
  const missing = await source({ status: 404 });
  const fine = await source();
  for (const s of [slow, missing, fine]) t.after(s.close);
  assert.equal(await crawls(`${DEAD}x`), true);
  assert.equal(await crawls(slow.url, { ms: 500 }), true);
  assert.equal(await crawls(missing.url), false);
  assert.equal(await crawls(fine.url), false);
});

test('the mirror list is the backend\'s, https only, and maps every kind of address', () => {
  const mirrors = loadMirrors(path.join(__dirname, '..', '..', 'backend'));
  assert.ok(Object.keys(mirrors).length >= 4);
  for (const [base, others] of Object.entries(mirrors)) for (const u of [base, ...others]) assert.match(u, /^https:\/\/.+\/$/);
  assert.equal(mirrorsOf('https://huggingface.co/a/b/resolve/main/c', mirrors)[0], 'https://hf-mirror.com/a/b/resolve/main/c');
  assert.deepEqual(mirrorsOf('https://example.org/x', mirrors), []);
  assert.deepEqual(loadMirrors('/nowhere'), {});
});
