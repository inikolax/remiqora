'use strict';
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const net = require('node:net');
const path = require('node:path');
const readline = require('node:readline');
const { EventEmitter } = require('node:events');
const { spawnTree, killTree, cleanEnv } = require('./proc');
const { IS_WINDOWS } = require('./paths');
const { ffmpegExecutable } = require('./bootstrap/components');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function listenOnce(port) {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.once('error', reject);
    srv.listen(port, '127.0.0.1', () => {
      const bound = srv.address().port;
      srv.close(() => resolve(bound));
    });
  });
}

/**
 * A free local port. The UI runs at http://127.0.0.1:<port>, and the browser keeps localStorage (language,
 * saved presets, LoRA list) per origin, so the port has to be the same on every start: `preferred` is tried first.
 */
async function freePort(preferred) {
  if (preferred) {
    try { return await listenOnce(preferred); } catch { /* taken by something else: pick another */ }
  }
  return listenOnce(0);
}

/** Environment of the backend and, through it, of the model servers it starts. */
function backendEnv({ L, manifest, platform }) {
  const sep = path.delimiter;
  const ffmpegBin = path.dirname(ffmpegExecutable(L, manifest, platform));
  const pathParts = [L.uvDir, ffmpegBin, L.yue2Bin, process.env.PATH || ''];
  return cleanEnv({
    PATH: pathParts.filter(Boolean).join(sep),
    UV_CACHE_DIR: L.uvCache,
    UV_PYTHON_INSTALL_DIR: L.pythonDir,
    UV_PYTHON_PREFERENCE: 'only-managed',
    HF_HOME: L.hfHome,
    TORCH_HOME: L.torchHome,
    UV_NO_PROGRESS: '1',
    // uv's own 30 s is too short for a slow line (issue #80); the Models page runs uv through the backend.
    UV_HTTP_TIMEOUT: process.env.UV_HTTP_TIMEOUT || '300',
    PYTHONUTF8: '1',
    ACE_STEP_DIR: L.aceStep,
    YUE2_DIR: L.yue2,
    DEMUCS_DIR: L.demucs,
    STABLE_AUDIO_DIR: L.stableAudio,
    PROMPT_ASSISTANT_DIR: L.promptAssistant,
    SDCPP_DIR: L.sdcpp,
    ACE_MUSIC_DIR: L.aceMusic,
    FFMPEG_BIN_DIR: ffmpegBin,
    // The prebuilt engine keeps its CUDA runtime DLLs next to the executable.
    CUDA_BIN_DIR: L.yue2Bin,
    REMIQORA_VERSION: require('../package.json').version, // for its check for a newer one (backend/app/updates.py)
    REMIQORA_DATA_DIR: L.data,
    REMIQORA_LOG_DIR: L.logs,
  });
}

/** The user's name out of the paths of a text that may end up in a public report. */
function hideUser(text) {
  return String(text).replace(/((?:[A-Za-z]:)?(?:\\\\|[\\/])(?:Users|home)(?:\\\\|[\\/]))[^\\/\r\n"':*?<>|]+/gi, '$1<user>');
}

// What the last lines of a backend that did not start say, and one sentence on what to do. The first match wins.
const START_HINTS = [
  [/WinError 4551|Application Control policy/i, 'Windows blocked a file of Remiqora (Smart App Control or an antivirus): allow it there, then press Retry.'],
  [/No space left|not enough space|Errno 28|database or disk is full/i, 'The disk is full: free some space, then press Retry.'],
  [/WinError 10048|WinError 10013|Errno 98|Errno 48|address already in use/i, 'Its network port is taken by another program: restart the computer, then open Remiqora again.'],
  [/ModuleNotFoundError|ImportError|DLL load failed|No module named|init_fs_encoding/i, 'A part of its Python environment is missing or damaged: close Remiqora, delete the folder "backend-venv" in the data folder and open Remiqora again, it is downloaded anew.'],
  [/database disk image is malformed|file is not a database/i, 'The library database is damaged: do not delete anything, open the log and report the problem, so that your tracks can be saved.'],
  [/PermissionError|Access is denied|WinError 5\b|Errno 13|readonly database/i, 'It was not allowed to use a file: check that the antivirus does not block Remiqora and that the data folder can be written to, then press Retry.'],
  [/ENOENT/, 'Its Python was not found: close Remiqora, delete the folder "backend-venv" in the data folder and open Remiqora again, it is downloaded anew.'],
];
const startHint = (text) => (START_HINTS.find(([pattern]) => pattern.test(text)) || [null, 'Press Retry; if it stops again, open the log and attach it to a report.'])[1];

/** Owns the FastAPI backend process: start, wait until it answers, stop cleanly. */
class BackendServer extends EventEmitter {
  constructor(ctx) {
    super();
    this.ctx = ctx;
    this.child = null;
    this.url = null;
    this.port = null;
    this.tail = []; // its last lines, for the screen that says why it stopped
  }

  /** How the backend is run; the tests put something else here. */
  args(port) {
    return ['-m', 'uvicorn', 'app.main:app', '--host', '127.0.0.1', '--port', String(port)];
  }

  /** `what` happened, what to do about it, and the backend's last words; without the user's name. */
  explain(what) {
    const lines = this.tail.filter((l) => l.trim()).slice(-12).map((l) => (l.length > 300 ? `${l.slice(0, 300)}…` : l));
    const text = lines.join('\n');
    return hideUser([`${what} ${startHint(text)}`, text].filter(Boolean).join('\n\n'));
  }

  async start({ timeoutMs = 90000, preferredPort } = {}) {
    const { L, resources } = this.ctx;
    await fsp.mkdir(L.logs, { recursive: true });
    await fsp.mkdir(L.data, { recursive: true });
    const port = await freePort(preferredPort);
    this.port = port;
    const logStream = fs.createWriteStream(path.join(L.logs, 'backend-server.log'), { flags: 'a' });
    logStream.write(`\n--- start ${new Date().toISOString()} port ${port}\n`);

    const child = spawnTree(L.backendPython, this.args(port), {
      cwd: resources.backend,
      env: backendEnv(this.ctx),
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    this.child = child;
    child.stdout.pipe(logStream, { end: false });
    child.stderr.pipe(logStream, { end: false });
    this.tail = [];
    for (const stream of [child.stdout, child.stderr]) {
      readline.createInterface({ input: stream }).on('line', (line) => { this.tail.push(line); if (this.tail.length > 40) this.tail.shift(); });
    }
    let exitCode = null;
    // 'close', not 'exit': by then its last lines have been read
    const ended = (code) => {
      if (exitCode !== null) return;
      exitCode = code ?? -1;
      logStream.end();
      const wasUp = this.url !== null;
      this.url = null; // so that Retry starts it again
      this.emit('exit', exitCode, wasUp);
    };
    child.on('error', (err) => { this.tail.push(err.message); ended(-1); });
    child.on('close', ended);
    // a child of its own can hold the pipes open after it is gone
    child.on('exit', (code) => { setTimeout(ended, 2000, code).unref(); });

    const base = `http://127.0.0.1:${port}/`;
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
      if (exitCode !== null) throw new Error(this.explain(`The Remiqora server stopped while starting (exit code ${exitCode}).`));
      try {
        const res = await fetch(`${base}api/orchestrator/status`, { signal: AbortSignal.timeout(2000) });
        if (res.ok) { this.url = base; return base; }
      } catch { /* not up yet */ }
      await sleep(400);
    }
    await this.stop();
    throw new Error(this.explain(`The Remiqora server did not answer within ${Math.round(timeoutMs / 1000)} seconds.`));
  }

  /**
   * Stops the model servers through the backend first (otherwise a GPU process can outlive the app),
   * then ends the backend and everything left under it.
   */
  async stop() {
    const child = this.child;
    if (!child) return;
    if (this.url && child.exitCode === null) {
      try {
        await fetch(`${this.url}api/orchestrator/stop`, { method: 'POST', signal: AbortSignal.timeout(30000) });
      } catch { /* the backend may already be gone */ }
    }
    await killTree(child);
    for (let i = 0; i < 25 && child.exitCode === null; i++) await sleep(200);
    this.child = null;
    this.url = null;
  }
}

module.exports = { hideUser, startHint, BackendServer, backendEnv, freePort };
