"""Speech from text with Supertonic 3 (Supertone, through audio.cpp): a text becomes a track of the library.

31 languages, Russian among them, ten built-in voices, no cloning. The model is small (454 MB) and quick on a processor,
so it has a private audio.cpp server on the CPU: the engine that holds the GPU stays loaded, and speech can be made
while a song is. The server starts with the first text, stops after IDLE_MINUTES without one and with the backend.

The program is the audio.cpp we have for YuE2, or the one of ACE Music's tools. A build made from source for YuE2 alone
(setup_models.ps1, setup_linux.sh) lacks this model, so the binary is looked into before speech is offered.

The text is cut into pieces of up to CHUNK characters at the ends of sentences. Every piece is one request, which gives
the progress and the points where a stop takes hold: audio.cpp finishes the piece it is on.

The weights are under the BigScience Open RAIL-M licence: commercial use is allowed, the uses its attachment A lists are
not, and whoever passes on the speech model or offers it to others passes these conditions on. The page must link it.
"""
from __future__ import annotations

import asyncio
import io
import json
import logging
import math
import mmap
import random
import re
import time
import uuid
import wave
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, Literal, Optional

import httpx

from . import bg, db, track_store
from .config import ACE_MUSIC_AUDIOCPP_SERVER, DATA_DIR, MODELS, SPEECH_MODEL_PATH, SPEECH_PORT, ProcessSpec
from .orchestrator.process import ManagedProcess, StartCancelled

log = logging.getLogger("speech")

TRACK_MODEL = "speech"
MODEL_ID = "supertonic-3"
LICENSE = "BigScience Open RAIL-M"
LICENSE_URL = "https://huggingface.co/Supertone/supertonic-3/blob/main/LICENSE"
BASE_URL = f"http://127.0.0.1:{SPEECH_PORT}"

VOICES = ("F1", "F2", "F3", "F4", "F5", "M1", "M2", "M3", "M4", "M5")
LANGUAGES = ("en", "ko", "ja", "ar", "bg", "cs", "da", "de", "el", "es", "et", "fi", "fr", "hi", "hr", "hu", "id", "it", "lt",
             "lv", "nl", "pl", "pt", "ro", "ru", "sk", "sl", "sv", "tr", "uk", "vi")
MAX_TEXT = 20_000
CHUNK = 300        # what audio.cpp itself cuts a text into
CHUNK_CJK = 120    # Korean and Japanese
SPEEDS = (0.5, 2.0)
DEFAULT_SPEED = 1.05
STEPS = (1, 32)
DEFAULT_STEPS = 8
SENTENCE_GAP_S = 0.25
PARAGRAPH_GAP_S = 0.6
CHUNK_TIMEOUT_S = 300.0
IDLE_MINUTES = 10
IDLE_CHECK_SECONDS = 30.0
KEPT_JOBS = 20

REASONS = {
    "engine_missing": "Speech needs audio.cpp, which comes with YuE2, and it is not installed.",
    "engine_without_speech": "The audio.cpp of this install was built without the speech model.",
    "model_missing": "The speech model (Supertonic 3, 454 MB) is not downloaded.",
}

# a string only the code of the model has: the model's name alone is in every build, in the list of packages
_MARKER = b"supertonic.weight_type"
_looked: dict[tuple[str, int, int], bool] = {}

Status = Literal["queued", "starting", "running", "saving", "done", "failed", "cancelled"]
ACTIVE = ("queued", "starting", "running", "saving")


class Busy(RuntimeError):
    """Another text is being spoken."""


# ---------------------------------------------------------------- what is installed

def _speaks(server: Path) -> bool:
    """The build has the speech model; the answer is kept until the file changes."""
    try:
        stat = server.stat()
        key = (str(server), stat.st_mtime_ns, stat.st_size)
        if key not in _looked:
            with open(server, "rb") as f, mmap.mmap(f.fileno(), 0, access=mmap.ACCESS_READ) as data:
                _looked[key] = data.find(_MARKER) >= 0
        return _looked[key]
    except (OSError, ValueError):
        return False


def _servers() -> list[Path]:
    return [p for p in (Path(MODELS["yue2"].processes[0].cmd[0]), ACE_MUSIC_AUDIOCPP_SERVER) if p.is_file()]


def server_path() -> Optional[Path]:
    return next((p for p in _servers() if _speaks(p)), None)


def reason() -> Optional[str]:
    """Why no speech can be made here (a key of REASONS); None when it can."""
    if not _servers():
        return "engine_missing"
    if server_path() is None:
        return "engine_without_speech"
    return None if SPEECH_MODEL_PATH.is_file() else "model_missing"


def flags() -> dict[str, Any]:
    why = reason()
    return {"speech": why is None, "speech_reason": why}


# ---------------------------------------------------------------- the text

def split(text: str, limit: int = CHUNK) -> list[tuple[str, bool]]:
    """The pieces to speak, each with whether a paragraph ends after it. A sentence is cut only when it is longer than
    the limit: at a comma or a space where there is one."""
    out: list[tuple[str, bool]] = []
    for paragraph in re.split(r"\n\s*\n|\r?\n", text):
        # a sentence ends with its closing quotes and brackets; CJK marks need no space after them
        parts, at = [], 0
        for m in re.finditer(r"[.!?\u2026]+[\"'\u00bb\u201d)\]]*\s+|[\u3002\uff01\uff1f]+[\u300d\u300f]?", paragraph):
            parts.append(paragraph[at:m.end()])
            at = m.end()
        parts.append(paragraph[at:])
        piece, pieces = "", []
        for part in (" ".join(p.split()) for p in parts):
            while len(part) > limit:
                if piece:
                    pieces.append(piece)
                    piece = ""
                cut = max(part.rfind(mark, limit // 3, limit) for mark in (",", ";", ":", "\u3001"))
                cut = cut + 1 if cut > 0 else part.rfind(" ", limit // 3, limit)
                cut = cut if cut > 0 else limit
                pieces.append(part[:cut].strip())
                part = part[cut:].strip()
            if piece and len(piece) + 1 + len(part) > limit:
                pieces.append(piece)
                piece = part
            elif part:
                piece = f"{piece} {part}" if piece else part
        if piece:
            pieces.append(piece)
        # a piece of marks alone has nothing to say
        pieces = [p for p in pieces if re.search(r"\w", p)]
        out += [(p, i == len(pieces) - 1) for i, p in enumerate(pieces)]
    return out


def _number(raw: Any, name: str, low: float, high: float, default: float, whole: bool = False) -> float:
    if raw is None:
        return default
    if isinstance(raw, bool) or not isinstance(raw, (int, float)) or not math.isfinite(raw) or not low <= raw <= high \
            or (whole and raw != int(raw)):
        raise ValueError(f"{name} must be a {'whole ' if whole else ''}number from {low:g} to {high:g}")
    return int(raw) if whole else float(raw)


def validate(body: Any) -> dict[str, Any]:
    if not isinstance(body, dict):
        raise ValueError("the request must be an object")
    unknown = set(body) - {"text", "voice", "language", "speed", "steps", "seed", "title"}
    if unknown:
        raise ValueError(f"unknown field: {sorted(map(str, unknown))[0][:40]}")
    text = body.get("text")
    if not isinstance(text, str) or not text.strip():
        raise ValueError("text is empty")
    # control characters but the tab and the line break, and halves of broken characters
    text = re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f\ud800-\udfff]", "", text).strip()
    if len(text) > MAX_TEXT:
        raise ValueError(f"the text is longer than {MAX_TEXT} characters")
    voice, language, title = body.get("voice", "F1"), body.get("language", "en"), body.get("title")
    if voice not in VOICES:
        raise ValueError(f"voice must be one of {', '.join(VOICES)}")
    if language not in LANGUAGES:
        raise ValueError(f"language must be one of {', '.join(LANGUAGES)}")
    if title is not None and not isinstance(title, str):
        raise ValueError("title must be text")
    if not split(text):
        raise ValueError("the text has no words")
    return {
        "text": text, "voice": voice, "language": language,
        "speed": _number(body.get("speed"), "speed", *SPEEDS, DEFAULT_SPEED),
        "steps": _number(body.get("steps"), "steps", *STEPS, DEFAULT_STEPS, True),
        "seed": _number(body.get("seed"), "seed", 0, 2**32 - 1, random.randrange(2**31), True),
        "title": " ".join((title or "").split())[:300] or _title(text),
    }


def _title(text: str) -> str:
    line = " ".join(text.split("\n", 1)[0].split())
    return line if len(line) <= 60 else line[:60].rsplit(" ", 1)[0].rstrip(",;:-") + "\u2026"


# ---------------------------------------------------------------- the server

class Server:
    def __init__(self) -> None:
        self._proc: Optional[ManagedProcess] = None
        self._lock = asyncio.Lock()
        self._cancel: Optional[asyncio.Event] = None
        self._watcher: Optional[asyncio.Task] = None
        self.last_used = time.monotonic()

    @property
    def running(self) -> bool:
        return self._proc is not None and self._proc.is_running

    def pids(self) -> list[int]:
        return [self._proc.pid] if self._proc and self._proc.pid else []

    def exit_summary(self) -> Optional[str]:
        return self._proc.exit_summary() if self._proc is not None and not self._proc.is_running else None

    def _spec(self, server: Path) -> ProcessSpec:
        folder = DATA_DIR / "speech"
        folder.mkdir(parents=True, exist_ok=True)
        config = folder / "server.json"
        config.write_text(json.dumps({
            "host": "127.0.0.1", "port": SPEECH_PORT, "backend": "cpu", "lazy_load": False, "cors_origins": "",
            "models": [{"id": MODEL_ID, "family": "supertonic", "path": str(SPEECH_MODEL_PATH.absolute()).replace("\\", "/"),
                        "task": "tts", "mode": "offline"}],
        }), encoding="utf-8")
        yue2 = MODELS["yue2"].processes[0]
        return ProcessSpec(
            name="speech_server",
            cwd=server.parent,
            cmd=[str(server), "--config", str(config.absolute()), "--no-ui"],
            # a CUDA build does not start without its libraries, also when it only computes on the processor
            extra_path_dirs=[server.parent, *yue2.extra_path_dirs],
            env={**yue2.env, "CUDA_VISIBLE_DEVICES": ""},
            health_url=f"{BASE_URL}/health",
            startup_timeout=120.0,
        )

    async def ensure_running(self) -> None:
        self.last_used = time.monotonic()
        async with self._lock:
            if self.running:
                return
            server = await asyncio.to_thread(server_path)
            if server is None:
                raise FileNotFoundError(REASONS["engine_without_speech"])
            await self._stop_locked()
            self._cancel = asyncio.Event()
            proc = ManagedProcess(self._spec(server))
            try:
                proc.start()
                self._proc = proc
                await proc.wait_healthy(self._cancel)
            except BaseException:  # a cancelled task too: no process may be left behind
                self._proc = None
                await asyncio.shield(proc.stop())
                raise
            finally:
                self._cancel = None
        self.last_used = time.monotonic()
        if self._watcher is None or self._watcher.done():
            self._watcher = bg.spawn(self._watch_idle(), name="speech-idle")

    async def stop(self) -> None:
        if self._cancel is not None:
            self._cancel.set()
        async with self._lock:
            await self._stop_locked()

    async def _stop_locked(self) -> None:
        proc, self._proc = self._proc, None
        if proc is not None:
            await proc.stop()

    async def _watch_idle(self) -> None:
        while self._proc is not None:
            await asyncio.sleep(IDLE_CHECK_SECONDS)
            if active() is None and time.monotonic() - self.last_used > IDLE_MINUTES * 60:
                log.info("no speech for %d min: stopping its server", IDLE_MINUTES)
                await self.stop()

    async def shutdown(self) -> None:
        if self._watcher is not None:
            self._watcher.cancel()
            self._watcher = None
        await self.stop()


server = Server()


def _client() -> httpx.AsyncClient:
    return httpx.AsyncClient(base_url=BASE_URL, timeout=httpx.Timeout(CHUNK_TIMEOUT_S, connect=5.0), trust_env=False)


# ---------------------------------------------------------------- the jobs

@dataclass
class Job:
    id: str
    request: dict[str, Any]
    status: Status = "queued"
    done: int = 0
    total: int = 0
    error: Optional[str] = None
    track_id: Optional[int] = None
    created: float = field(default_factory=time.time)
    task: Optional[asyncio.Task] = None

    def view(self) -> dict[str, Any]:
        return {"id": self.id, "status": self.status, "progress": round(self.done / self.total, 3) if self.total else 0.0,
                "chunks_done": self.done, "chunks_total": self.total, "error": self.error, "track_id": self.track_id,
                "title": self.request["title"], "voice": self.request["voice"], "language": self.request["language"]}


_jobs: dict[str, Job] = {}


def get(job_id: str) -> Optional[Job]:
    return _jobs.get(job_id)


def active() -> Optional[Job]:
    return next((j for j in _jobs.values() if j.status in ACTIVE), None)


def start(body: Any) -> Job:
    """ValueError: a wrong request; FileNotFoundError: not installed; Busy: another text is being spoken."""
    request = validate(body)
    why = reason()
    if why is not None:
        raise FileNotFoundError(REASONS[why])
    if active() is not None:
        raise Busy("Another text is being spoken: wait for it or stop it")
    for old in list(_jobs)[:-KEPT_JOBS]:
        del _jobs[old]
    job = Job(uuid.uuid4().hex, request)
    _jobs[job.id] = job
    job.task = bg.spawn(_run(job), name=f"speech-{job.id}")
    return job


def cancel(job: Job) -> None:
    """Ends the job at once; the server finishes the piece it is on. While the track is being saved it is too late."""
    if job.status in ("queued", "starting", "running") and job.task is not None:
        job.status = "cancelled"  # a task that has not begun never gets to say it
        job.task.cancel()


async def _run(job: Job) -> None:
    began = time.monotonic()
    try:
        job.status = "starting"
        await server.ensure_running()
        job.status = "running"
        audio, seconds = await _speak(job)
        job.status = "saving"
        r = job.request
        row = await asyncio.shield(asyncio.to_thread(
            track_store.store_track, model=TRACK_MODEL, title=r["title"], lyrics=r["text"], seed=r["seed"],
            duration_ms=seconds * 1000, wall_ms=(time.monotonic() - began) * 1000,
            params={"genre": "Speech", "speech_model": MODEL_ID, "voice": r["voice"], "language": r["language"], "speed": r["speed"], "steps": r["steps"]},
            audio=audio, ext="wav"))
        job.track_id, job.status = row["id"], "done"
    except asyncio.CancelledError:
        job.status = "cancelled"
        raise
    except StartCancelled:
        job.status = "cancelled"
    except Exception as exc:  # noqa: BLE001 - whatever went wrong is shown to the user
        log.warning("speech %s failed: %s", job.id, type(exc).__name__)
        job.status, job.error = "failed", str(exc) or type(exc).__name__


async def _speak(job: Job) -> tuple[bytes, float]:
    r = job.request
    pieces = split(r["text"], CHUNK_CJK if r["language"] in ("ko", "ja") else CHUNK)
    job.total = len(pieces)
    pcm, rate = bytearray(), 0
    async with _client() as client:
        for i, (text, ends) in enumerate(pieces):
            data, this_rate = await _piece(client, r, text)
            if rate and this_rate != rate:
                raise RuntimeError("the speech engine changed its sample rate")
            rate = this_rate
            pcm += data
            if i < len(pieces) - 1:
                pcm += bytes(2 * round(rate * (PARAGRAPH_GAP_S if ends else SENTENCE_GAP_S)))
            job.done = i + 1
            server.last_used = time.monotonic()
    out = io.BytesIO()
    with wave.open(out, "wb") as w:
        w.setnchannels(1), w.setsampwidth(2), w.setframerate(rate)
        w.writeframes(bytes(pcm))
    return out.getvalue(), len(pcm) / 2 / rate


async def _piece(client: httpx.AsyncClient, r: dict[str, Any], text: str) -> tuple[bytes, int]:
    try:
        resp = await client.post("/v1/audio/speech", json={
            "model": MODEL_ID, "input": text, "voice": r["voice"], "language": r["language"], "speed": r["speed"],
            "seed": r["seed"], "num_inference_steps": r["steps"]})
    except httpx.HTTPError as exc:
        raise RuntimeError(server.exit_summary() or f"the speech engine did not answer ({type(exc).__name__})") from exc
    if resp.status_code != 200:
        raise RuntimeError(_refusal(resp))
    try:
        with wave.open(io.BytesIO(resp.content)) as w:
            if w.getnchannels() != 1 or w.getsampwidth() != 2:
                raise RuntimeError("the speech engine returned audio of another kind than expected")
            return w.readframes(w.getnframes()), w.getframerate()
    except (wave.Error, EOFError) as exc:
        raise RuntimeError("the speech engine returned no audio") from exc


def _refusal(resp: httpx.Response) -> str:
    try:
        error = resp.json()["error"]
        message = str(error.get("message") if isinstance(error, dict) else error)
    except (ValueError, KeyError, TypeError):
        message = f"error {resp.status_code}"
    unknown = re.search(r"no entry for codepoint (\d{1,7})", message)
    if unknown and int(unknown[1]) < 0x110000:
        return f"The voice cannot read the character \u201c{chr(int(unknown[1]))}\u201d: remove it from the text"
    return f"The speech engine refused the text: {message[:300]}"


def info() -> dict[str, Any]:
    current = active()
    return {**flags(), "reason_text": REASONS.get(reason() or ""), "model": MODEL_ID, "voices": list(VOICES),
            "languages": list(LANGUAGES), "max_text": MAX_TEXT, "speed": {"min": SPEEDS[0], "max": SPEEDS[1], "default": DEFAULT_SPEED},
            "steps": {"min": STEPS[0], "max": STEPS[1], "default": DEFAULT_STEPS},
            "license": {"name": LICENSE, "url": LICENSE_URL}, "job": current.view() if current else None}


async def shutdown() -> None:
    job = active()
    if job is not None and job.task is not None:
        cancel(job)  # a track being saved is waited for
        await asyncio.wait([job.task], timeout=10)
    await server.shutdown()
