'use strict';
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const { spawn } = require('node:child_process');
const { pipeline } = require('node:stream/promises');
const { IS_WINDOWS } = require('../paths');

class HashMismatchError extends Error {
  constructor(file, expected, actual) {
    super(`${path.basename(file)} is not the file it should be and was thrown away. Press Retry; if it repeats, something on the way changes the file (a proxy, an antivirus) or it was replaced at its source.\nsha256 mismatch: expected ${expected}, got ${actual}`);
    this.name = 'HashMismatchError';
  }
}

const sleep = (ms, signal) =>
  new Promise((resolve, reject) => {
    const t = setTimeout(resolve, ms);
    signal?.addEventListener('abort', () => { clearTimeout(t); reject(signal.reason); }, { once: true });
  });

const PERMANENT_STATUSES = new Set([401, 403, 404, 410]);
// what Hugging Face's tools and Python's urllib print when the source answers "no", not "try later"
const PERMANENT_TEXT = /\bHTTP (?:401|403|404|410)\b|\b(?:401|403|404|410)\s+(?:Client Error|Not Found|Forbidden|Gone)|RepositoryNotFound|EntryNotFound|RevisionNotFound|Repository Not Found/i;

/** The source said "no" (not found, forbidden): asking again changes nothing, and it is not a lost connection. */
function isPermanentError(err) {
  if (!err) return false;
  if (PERMANENT_STATUSES.has(err.status)) return true;
  return PERMANENT_TEXT.test(String(err.message || ''));
}

/**
 * Runs `run` again when it fails, for downloaders that run as a child process: those stop at the
 * first dropped connection, and on a slow line one drop can end a 10 GB step (issue #39). They skip
 * what they already have, so a retry continues where the last try stopped. An abort is not retried,
 * and neither is a permanent answer such as 404: it is rethrown at once with a note that says so.
 */
async function withRetries(run, { signal, attempts = 3, backoffMs = 5000, onRetry = () => {}, shouldRetry = () => true } = {}) {
  for (let i = 1; ; i++) {
    signal?.throwIfAborted();
    try {
      return await run();
    } catch (err) {
      if (signal?.aborted) throw signal.reason ?? err;
      if (isPermanentError(err)) {
        if (!err.permanentNoted) {
          err.message = `The source refused the file, so trying again will not help (not a connection problem).\n${err.message}`;
          err.permanentNoted = true;
        }
        throw err;
      }
      if (i >= attempts || !shouldRetry(err)) throw err;
      onRetry(i + 1, attempts, err);
      await sleep(backoffMs * i, signal);
    }
  }
}

async function sha256File(file) {
  const hash = crypto.createHash('sha256');
  await pipeline(fs.createReadStream(file), hash);
  return hash.digest('hex');
}

async function sizeOrZero(file) {
  try { return (await fsp.stat(file)).size; } catch { return 0; }
}

// How a download behaves; an object, so that the tests can hurry it. The same rules and numbers as backend/app/fetcher.py.
const TUNING = {
  good: 1_000_000, // bytes/s: a connection this fast is kept without looking for a better one
  crawl: 256_000, // bytes/s: below this the official source counts as crawling, and a mirror is tried
  windowMs: 10_000, // a speed is measured over this long
  reviewMs: 300_000, // a slow connection we settled for is compared with the others again after this
  timeoutMs: 20_000, // without an answer or a byte
};
const PROGRESS_MS = 200; // the screen redraws on every report: a fast download sent thousands a second
const WRITE_BYTES = 1024 * 1024;

const SOURCES = ['auto', 'official', 'mirror'];
const hostOf = (url) => new URL(url).host;

/** The mirrors, from the one list the backend uses too: { official address: [addresses that serve the same paths] }. */
function loadMirrors(backendDir) {
  try {
    const list = JSON.parse(fs.readFileSync(path.join(backendDir, 'app', 'download_mirrors.json'), 'utf8'));
    return Object.fromEntries(Object.entries(list).filter(([k, v]) => !k.startsWith('_') && Array.isArray(v)));
  } catch { return {}; }
}

/** `url` on every mirror of its site. */
const mirrorsOf = (url, mirrors) => Object.entries(mirrors || {})
  .filter(([base]) => url.startsWith(base)).flatMap(([base, others]) => others.map((m) => m + url.slice(base.length)));

/** The system's own curl: on Windows the one it ships, not whatever PATH has. */
function curlPath() {
  const own = IS_WINDOWS ? path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'curl.exe') : '/usr/bin/curl';
  return fs.existsSync(own) ? own : null;
}

const broken = (text) => Object.assign(new Error(text), { kind: 'broken' });

/** What went wrong with a connection, in words. */
function reasonOf(err) {
  const cause = err.cause || err;
  const code = cause.code || (cause.errors && cause.errors[0] && cause.errors[0].code) || err.code || '';
  if (/ENOTFOUND|EAI_AGAIN/.test(code) || /ERR_NAME_NOT_RESOLVED/.test(err.message)) return 'its address was not found (DNS)';
  if (/ECONNREFUSED/.test(code) || /ERR_CONNECTION_REFUSED/.test(err.message)) return 'the connection was refused';
  if (/TIMEOUT|ETIMEDOUT/.test(code) || /TIMED_OUT/.test(err.message)) return 'no answer in time';
  if (/ECONNRESET|UND_ERR_SOCKET/.test(code)) return 'the connection was cut off';
  return String(cause.message || err.message || err);
}

/** Asks through a fetch(): Node's own, or Chromium's (Electron's net.fetch, which knows the system proxy). */
async function openFetch(fetchImpl, url, headers, signal) {
  let res;
  try {
    res = await fetchImpl(url, { headers, signal, redirect: 'follow' });
  } catch (err) { throw signal.aborted ? err : broken(reasonOf(err)); }
  const body = (async function* () {
    try { if (res.body) for await (const chunk of res.body) yield chunk; } catch (err) { throw signal.aborted ? err : broken(reasonOf(err)); }
  })();
  return { status: res.status, headers: res.headers, body, close: () => {} };
}

/** Asks through the system's curl: another program and another connection. Its output is every hop's headers, then the body. */
async function openCurl(url, headers, signal) {
  // -q: a user's .curlrc must not change what comes out
  const args = ['-q', '--location', '--silent', '--show-error', '--include', '--suppress-connect-headers', '--connect-timeout', String(Math.ceil(TUNING.timeoutMs / 1000))];
  for (const [k, v] of Object.entries(headers)) args.push('--header', `${k}: ${v}`);
  const child = spawn(curlPath(), [...args, '--url', url], { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
  const kill = () => child.kill();
  signal.addEventListener('abort', kill, { once: true });
  const close = () => { signal.removeEventListener('abort', kill); child.kill(); };
  let errText = '';
  child.stderr.on('data', (d) => { errText = (errText + d).slice(-2000); });
  const ended = new Promise((resolve) => { child.on('error', (err) => { errText = err.message; resolve(-1); }); child.on('close', (code) => resolve(code)); });
  const failed = async () => { const code = await ended; return code === 0 ? null : broken(errText.trim().split('\n').pop() || `curl ended with code ${code}`); };
  const chunks = child.stdout[Symbol.asyncIterator]();
  let head = Buffer.alloc(0);
  for (;;) {
    const end = head.indexOf('\r\n\r\n');
    if (end < 0) {
      const next = await chunks.next();
      if (next.done || head.length > 1e6) {
        if (signal.aborted) throw signal.reason;
        close();
        throw (await failed()) || broken('sent no answer');
      }
      head = Buffer.concat([head, next.value]);
      continue;
    }
    const lines = head.subarray(0, end).toString('latin1').split('\r\n');
    head = head.subarray(end + 4);
    const status = Number(lines[0].split(' ')[1]);
    const found = new Map(lines.slice(1).map((l) => [l.slice(0, l.indexOf(':')).trim().toLowerCase(), l.slice(l.indexOf(':') + 1).trim()]));
    if (status < 200 || (status >= 300 && status < 400 && found.has('location'))) continue; // another hop follows
    const body = (async function* () {
      if (head.length) yield head;
      for (;;) { const next = await chunks.next(); if (next.done) break; yield next.value; }
      if (signal.aborted) throw signal.reason;
      const err = await failed();
      if (err) throw err;
    })();
    return { status, headers: { get: (k) => found.get(k) ?? null }, body, close };
  }
}

/**
 * Downloads `url` to `dest`. Idempotent: an existing file with the right hash is left alone.
 *
 * - The bytes go to `dest.part`, with `dest.part.json` next to it saying what file they belong to (address, sha256, the
 *   ETag the source gave). An interrupted download goes on from there, also after a restart of the app; a partial file
 *   of another version is dropped. The file gets its name only once its sha256 matches.
 * - A connection that crawls is left for another one (issue 95: 0.4 MB/s in the app, 50 MB/s in curl on the same
 *   computer): Chromium's network, the system's curl, then a mirror. The fastest one measured is kept.
 * - A mirror is asked only when the sha256 is known, and never with `source: 'official'`. No request carries a token.
 *
 * @param {object} o
 * @param {string} o.url
 * @param {string} o.dest
 * @param {string} [o.sha256]           hex digest; omit only for sources verified another way (then: official source only)
 * @param {number} [o.bytes]            the size, when known: another file is noticed before it is downloaded
 * @param {(done:number,total:number)=>void} [o.onProgress]   at most five times a second
 * @param {(line:string)=>void} [o.onNote]    a line for the log: which source, how fast
 * @param {AbortSignal} [o.signal]      abort keeps the partial file so the next call resumes
 * @param {number} [o.retries]          rounds over all the sources after the first one
 * @param {'auto'|'official'|'mirror'} [o.source]
 * @param {object} [o.mirrors]          loadMirrors()
 * @param {typeof fetch} [o.chromiumFetch]   Electron's net.fetch
 */
async function downloadFile({ url, dest, sha256, bytes, onProgress = () => {}, onNote = () => {}, signal, retries = 2, fetchImpl = fetch, backoffMs = 1500,
  source = 'auto', mirrors = {}, chromiumFetch }) {
  await fsp.mkdir(path.dirname(dest), { recursive: true });
  const part = `${dest}.part`;
  const noteFile = `${part}.json`;
  const name = path.basename(dest);
  const discard = async () => { await fsp.rm(part, { force: true }); await fsp.rm(noteFile, { force: true }); };

  if (sha256 && (await sizeOrZero(dest)) > 0 && (await sha256File(dest)) === sha256) {
    const size = await sizeOrZero(dest);
    await discard();
    onProgress(size, size);
    return dest;
  }

  let note = await fsp.readFile(noteFile, 'utf8').then(JSON.parse).catch(() => null);
  const same = note && (sha256 && note.sha256 ? note.sha256 === sha256 : note.url === url);
  // with no note only the final hash can tell whether the partial file is ours, so without one either it is dropped
  if ((note && !same) || (!sha256 && !(note && note.etag)) || (bytes && (await sizeOrZero(part)) > bytes)) { await discard(); note = null; }
  note = { url, sha256: sha256 || null, etag: (note && note.etag) || null, mirrors: (note && note.mirrors) || [] };

  const direct = (impl) => (u, headers, s) => openFetch(impl, u, headers, s);
  const official = [{ url, official: true, open: direct(fetchImpl), via: '' }];
  if (chromiumFetch) official.push({ url, official: true, open: direct(chromiumFetch), via: " with Chromium's network" });
  if (curlPath()) official.push({ url, official: true, open: openCurl, via: ' with curl' });
  const others = sha256 && source !== 'official' ? mirrorsOf(url, mirrors).map((u) => ({ url: u, official: false, open: direct(fetchImpl), via: '' })) : [];
  const ways = source === 'mirror' ? [...others, ...official] : [...official, ...others];
  for (const w of ways) Object.assign(w, { host: hostOf(w.url), speed: null, dead: false, reason: '', status: 0 });

  let settledAt = 0;
  let startedOver = false;
  let replaced = false;
  let resumed = (await sizeOrZero(part)) > 0;
  let lastReport = 0;
  const report = (done, total, always) => {
    const now = Date.now();
    if (always || now - lastReport >= PROGRESS_MS) { lastReport = now; onProgress(done, total); }
  };
  const startOver = async () => { await discard(); note.etag = null; note.mirrors = []; resumed = false; };
  /** The next connection to measure, or the fastest one seen. */
  const afterSlow = () => {
    const best = Math.max(0, ...ways.map((w) => w.speed || 0));
    const untried = ways.find((w) => !w.dead && w.speed === null && (w.official || best < TUNING.crawl));
    if (untried) return untried;
    settledAt = Date.now();
    return ways.filter((w) => !w.dead).reduce((a, w) => ((w.speed || 0) > (a.speed || 0) ? w : a));
  };
  const giveUp = async () => {
    const kept = await sizeOrZero(part);
    const lines = [`Could not download ${name}.`];
    for (const w of ways) {
      const line = `${w.host}${w.official ? '' : ' (mirror)'}: ${w.reason}.`;
      if (w.reason && !lines.includes(line)) lines.push(line);
    }
    if (replaced) lines.push('The file was replaced at its source: update Remiqora or report it.');
    else {
      lines.push(`Check the internet connection, and the VPN, proxy or firewall if you use one, then press Retry${kept ? `: the download continues from ${Math.round(kept / 1e6)} MB` : ''}.`);
      if (sha256 && source === 'official') lines.push('Mirrors are switched off in the download source setting.');
    }
    const err = new Error(lines.join('\n'));
    err.status = ways.find((w) => w.official && w.status)?.status;
    err.plain = true;
    return err;
  };

  /** One request, appended to the partial file. Throws an Error with `kind`: broken, slow, refused or changed. */
  const attempt = async (way) => {
    let have = await sizeOrZero(part);
    if (bytes && have === bytes) return;
    const headers = { 'User-Agent': 'remiqora' };
    if (have > 0) {
      headers.Range = `bytes=${have}-`;
      if (way.official && note.etag) headers['If-Range'] = note.etag; // the whole file comes instead when it changed
    }
    // our own abort: silence for too long, or leaving a slow connection
    const own = new AbortController();
    const both = signal ? AbortSignal.any([signal, own.signal]) : own.signal;
    let watchdog;
    const alive = () => { clearTimeout(watchdog); watchdog = setTimeout(() => own.abort(broken('no answer in time')), TUNING.timeoutMs); };
    alive();
    let reply;
    let file;
    let waiting = [];
    let waitingBytes = 0;
    const flush = async () => {
      if (!waitingBytes) return;
      const block = Buffer.concat(waiting, waitingBytes);
      waiting = []; waitingBytes = 0;
      try { await file.appendFile(block); } catch (err) { throw Object.assign(err, { kind: 'disk' }); }
    };
    try {
      reply = await way.open(way.url, headers, both);
      const { status } = reply;
      if (status === 416 && have > 0) {
        if (sha256) return; // nothing after what we have: the hash decides
        throw Object.assign(new Error('the file there is shorter than what was downloaded'), { kind: 'changed' });
      }
      if (status !== 200 && status !== 206) throw Object.assign(new Error(`answered HTTP ${status}`), { kind: 'refused', status });
      if (status === 200 && have > 0) {
        if (!way.official) throw broken('cannot continue a download'); // a mirror must not cost us what we have
        have = 0; note.mirrors = []; resumed = false; // the file changed, or this server cannot continue one
      }
      const length = Number(reply.headers.get('content-length') || 0);
      let total = length;
      if (status === 206) {
        const span = /^bytes (\d+)-\d+\/(\d+|\*)$/.exec(reply.headers.get('content-range') || '');
        if (!span || Number(span[1]) !== have) throw broken('sent another part of the file');
        total = Number(span[2]) || have + length;
      }
      if (bytes && total && total !== bytes) throw Object.assign(new Error(`the file there has ${total} bytes instead of ${bytes}`), { kind: 'changed' });
      const etag = reply.headers.get('etag') || '';
      if (way.official) note.etag = etag && !etag.startsWith('W/') ? etag : null;
      else if (!note.mirrors.includes(way.host)) note.mirrors.push(way.host);
      try {
        await fsp.writeFile(noteFile, JSON.stringify(note));
        file = await fsp.open(part, have ? 'a' : 'w');
      } catch (err) { throw Object.assign(err, { kind: 'disk' }); }

      let got = 0;
      let base = 0;
      let since = Date.now();
      report(have, total, true);
      for await (const chunk of reply.body) {
        both.throwIfAborted();
        alive();
        got += chunk.length;
        waiting.push(chunk); waitingBytes += chunk.length;
        if (waitingBytes >= WRITE_BYTES) await flush();
        report(have + got, total);
        const now = Date.now();
        if (now - since < TUNING.windowMs) continue;
        const speed = ((got - base) * 1000) / (now - since);
        since = now; base = got;
        if (speed >= TUNING.good) { way.speed = speed; continue; }
        if (settledAt) {
          if (now - settledAt < TUNING.reviewMs) continue;
          settledAt = 0;
          for (const w of ways) w.speed = null;
        }
        way.speed = speed;
        onNote(`${way.host}${way.via}: ${(speed / 1e6).toFixed(2)} MB/s`);
        if (afterSlow() !== way) throw Object.assign(new Error('slow'), { kind: 'slow' });
      }
      both.throwIfAborted();
      if (total && have + got < total) throw broken('the connection was cut off');
    } catch (err) {
      if (own.signal.aborted && !(signal && signal.aborted)) throw own.signal.reason;
      throw err;
    } finally {
      clearTimeout(watchdog);
      try { if (file) await flush(); } finally {
        if (file) await file.close();
        own.abort(new Error('done')); // closes the connection when it is left half way
        if (reply) reply.close();
      }
    }
  };

  let way = ways[0];
  let round = 0;
  for (;;) {
    signal?.throwIfAborted();
    const before = await sizeOrZero(part);
    try {
      onNote(`${before ? `continuing (${Math.round(before / 1e6)} MB there)` : 'downloading'} ${name} from ${way.host}${way.via}`);
      await attempt(way);
      if (!sha256) break;
      const actual = await sha256File(part);
      if (actual === sha256) break;
      const blamed = ways.filter((w) => !w.official && note.mirrors.includes(w.host));
      for (const w of blamed) { w.dead = true; w.reason = 'sent a file that does not match the expected sha256, so it was thrown away'; }
      const again = blamed.length > 0 || (resumed && !startedOver);
      startedOver = true;
      await startOver();
      if (!again) throw new HashMismatchError(dest, sha256, actual);
      settledAt = 0;
      onNote(`${name} did not match its sha256: starting over`);
    } catch (err) {
      if (signal?.aborted) throw signal.reason ?? err;
      if (err.kind === 'slow') { way = afterSlow(); continue; }
      if (err.kind === 'disk') {
        throw Object.assign(new Error(`Could not write ${part}: ${err.message}. Check the free space and that the folder can be written to, then press Retry.`), { code: err.code });
      }
      if (!err.kind) throw err;
      way.reason = err.message;
      onNote(`${way.host}${way.via}: ${err.message}`);
      if (err.kind === 'changed') {
        way.dead = true;
        if (way.official) {
          replaced = true;
          for (const w of ways) w.dead = w.dead || w.official;
          if (!sha256) {
            await startOver();
            if (!startedOver) { startedOver = true; for (const w of ways) w.dead = false; continue; }
          }
        }
      } else if (err.kind === 'refused') {
        way.status = err.status;
        if (way.official && [401, 404, 410].includes(err.status)) {
          throw Object.assign(new Error(`HTTP ${err.status} for ${url}\n${way.host} does not have this file any more or does not give it out: update Remiqora or report it.`), { status: err.status });
        }
        way.dead = err.status < 500 && err.status !== 429;
      } else {
        if ((await sizeOrZero(part)) - before > 1_000_000) continue; // it was going well: the same source again
        if (ways.some((w) => w.speed)) way.speed = 0; // measured: worse than the ones that send something
      }
    }
    if (ways.some((w) => !w.dead && w.speed)) { way = afterSlow(); continue; }
    const alive = ways.filter((w) => !w.dead);
    const after = ways.slice(ways.indexOf(way) + 1).filter((w) => !w.dead);
    if (!alive.length) throw await giveUp();
    if (!after.length) {
      if (++round > retries) throw await giveUp();
      await sleep(backoffMs * 2 ** (round - 1), signal);
    }
    way = (after.length ? after : alive)[0];
  }

  await fsp.rename(part, dest);
  await fsp.rm(noteFile, { force: true });
  const size = await sizeOrZero(dest);
  report(size, size, true);
  return dest;
}

/** The official source cannot be reached from here or is very slow, by the first megabyte of `url`. */
async function crawls(url, { signal, fetchImpl = fetch, ms = 8000 } = {}) {
  const own = new AbortController();
  const both = signal ? AbortSignal.any([signal, own.signal]) : own.signal;
  const timer = setTimeout(() => own.abort(new Error('enough')), ms);
  const began = Date.now();
  let got = 0;
  try {
    const res = await fetchImpl(url, { headers: { Range: 'bytes=0-1048575' }, signal: both, redirect: 'follow' });
    if (!res.ok) return [403, 429, 451].includes(res.status) || res.status >= 500;
    for await (const chunk of res.body) { got += chunk.length; if (got >= 1e6) return false; }
    return false; // a small file, whole
  } catch (err) {
    if (signal?.aborted) throw signal.reason ?? err;
    return got === 0 || (got * 1000) / (Date.now() - began) < TUNING.crawl;
  } finally {
    clearTimeout(timer);
    own.abort(new Error('done'));
  }
}

module.exports = { downloadFile, withRetries, sha256File, isPermanentError, HashMismatchError, crawls, loadMirrors, mirrorsOf, SOURCES, TUNING };
