"""Songs made online by the ACE Music API (V1 and V1.1 Preview, https://acemusic.ai/api-docs/), with the user's own key.

The one part of Remiqora whose work is not done on this computer, so it is off until it is switched on, and:

* The description, the lyrics, the length and, when given, the notes are sent to https://api.acemusic.ai and nowhere
  else; nothing else of the library is. The address is fixed: no setting or environment variable changes it.
* The key is what the user entered here. It lives in DATA_DIR/keys.json, readable by this user alone where the system
  has such rights, like the Hugging Face token never in the database. It is sent to the API only (redirects are not
  followed, and the links of finished songs are fetched without it), and never logged or returned by a route.
* A song is ordered once and billed to that key. Its idempotency key and its exact body are on the disk before they are
  sent (DATA_DIR/online/<id>.json). An answer that got lost leaves the job "unconfirmed": nothing is sent again by
  itself. The user may ask again, which sends the same bytes under the same key, and the API answers with the same task;
  it keeps a key for 24 hours, so after KEY_LIFETIME_S this is refused. Tasks and idempotency keys belong to the API key
  that ordered the song, so a job keeps a salted hash of it and is neither sent nor asked about with another. Only questions about an ordered song, which cost
  nothing, are repeated and go on after a restart.
* "Stop" ends the waiting only: the song stays ordered and billed, and can be fetched later. A song that fails at the
  service is not billed; another try is a new order of the user's.

The API gives no price before or after a song, so there is no estimate: the page links the price list.

The protocol follows the engine's own client (acemusic/backend/acemusic_api.py, 0.4.3).
"""
from __future__ import annotations

import asyncio
import contextlib
import hashlib
import hmac
import io
import json
import logging
import math
import os
import re
import secrets
import threading
import time
import uuid
import wave
from pathlib import Path
from typing import Any, Optional
from urllib.parse import urlsplit

import httpx

from . import bg, track_store
from .config import DATA_DIR

log = logging.getLogger("online_music")

TRACK_MODEL = "ace_music_api"
BASE_URL = "https://api.acemusic.ai"
MODELS = {
    "acemusic1.1-preview": {"label": "ACE Music V1.1 Preview", "notes": True},
    "acemusic1.0": {"label": "ACE Music V1", "notes": False},
}
KEYS_URL = "https://acemusic.ai/developer/keys/"
PRICES_URL = "https://acemusic.ai/api-docs/pricing/"
TERMS_URL = "https://acemusic.ai/api-terms/"
NOTICE = ("Made online: the text of this song (and its notes, if given) leaves this computer for api.acemusic.ai, and the song "
          "is billed to your own ACE Music API key.")

# the switch is a small file, like the download source: the feature flags are read without the database
SWITCH_FILE = DATA_DIR / "online-music.json"
KEYS_FILE = DATA_DIR / "keys.json"
KEY_NAME = "acemusic"
JOBS_DIR = DATA_DIR / "online"

MIN_S, MAX_S = 30, 360
MAX_STYLE = 2000
MAX_LYRICS = 20_000
MAX_NOTES = 200_000
MAX_COUNT = 4
MAX_AUDIO = 512 * 2**20
KEY_LIFETIME_S = 23 * 3600
POLL_S = 5.0
SILENCE_S = 30 * 60  # without an answer for this long, the waiting ends (the song can be fetched later)
MAX_WAIT_S = 60.0

# sending: the order is on its way; unconfirmed: whether it arrived is not known; waiting: ordered, being made;
# stopped: ordered, nobody waits for it now
ACTIVE = ("sending", "waiting", "downloading", "saving")
RESUMABLE = ("unconfirmed", "stopped")
STATUSES = (*ACTIVE, *RESUMABLE, "done", "failed")

# stable codes beside the English text, for the page to translate: `code` of a job, and of a refused request
OTHER_KEY = "online_other_key"
KEY_UNKNOWN = "online_order_key_unknown"
EXPIRED = "online_order_expired"
NOT_SAVED = "online_order_not_saved"
FILE_UNAVAILABLE = "online_file_unavailable"
OTHER_KEY_TEXT = "Enter the key this song was ordered with"
KEY_UNKNOWN_TEXT = ("It is not known which key this song was ordered with: sending it again could be billed a second time. "
                    "Look at your tasks on acemusic.ai")


# Windows does not replace a file that a route is reading
_files = threading.Lock()


class Off(RuntimeError):
    """Online songs are switched off, or there is no key."""


class Conflict(RuntimeError):
    """Not in the state this job is in."""

    def __init__(self, message: str, code: Optional[str] = None) -> None:
        super().__init__(message)
        self.code = code


class Held(Exception):
    """The song waits for something the user can do; it is fetched later."""

    def __init__(self, message: str, code: str) -> None:
        super().__init__(message)
        self.code = code


class Refused(Exception):
    """An answer of the API that is not a success."""

    def __init__(self, status: int, message: str, wait: Optional[float] = None) -> None:
        super().__init__(message)
        self.status, self.wait = status, wait

    @property
    def passing(self) -> bool:
        return self.status == 429 or self.status >= 500


class NotSent(Exception):
    """No connection was made: nothing has left this computer."""


# ---------------------------------------------------------------- the switch and the key

def enabled() -> bool:
    data = _load(SWITCH_FILE)
    return isinstance(data, dict) and data.get("enabled") is True


async def set_enabled(on: bool) -> None:
    _write(SWITCH_FILE, {"enabled": on})
    if on:
        resume_all()
    else:
        for job_id in list(_tasks):
            job = _read(job_id)
            if job is not None and job["status"] in ("waiting", "downloading"):
                await stop(job_id)


def _load(path: Path) -> Any:
    try:
        with _files:
            text = path.read_text(encoding="utf-8")
        return json.loads(text)
    except (OSError, ValueError, RecursionError):
        return None


def _keys() -> dict[str, Any]:
    data = _load(KEYS_FILE)
    return data if isinstance(data, dict) else {}


def _key() -> str:
    key = _keys().get(KEY_NAME)
    return key if isinstance(key, str) else ""


def key_set() -> bool:
    return bool(_key())


def _write(path: Path, data: Any) -> None:
    """Replaces a file whole, on the disk before this returns, readable by this user alone from its first byte."""
    path.parent.mkdir(parents=True, exist_ok=True)
    part = path.with_name(f"{path.name}.{uuid.uuid4().hex[:8]}.part")
    fd = os.open(part, os.O_WRONLY | os.O_CREAT | os.O_EXCL | getattr(os, "O_BINARY", 0), 0o600)
    try:
        with os.fdopen(fd, "wb") as f:
            f.write(json.dumps(data, ensure_ascii=False).encode("utf-8"))
            f.flush()
            os.fsync(f.fileno())
        with _files:
            os.replace(part, path)
    except BaseException:
        part.unlink(missing_ok=True)
        raise


async def save_key(raw: Any) -> bool:
    """Keeps the key once the API has been asked whether it knows it, which costs nothing. Returns whether it answered:
    without an answer the key is kept unchecked. ValueError: not a key, or one the API does not accept."""
    key = raw.strip() if isinstance(raw, str) else ""
    if not re.fullmatch(r"[\x21-\x7e]{8,500}", key):
        raise ValueError("This is not an API key")
    checked = True
    try:
        async with _client(10) as client:
            await _call(client, "GET", "/v1/tasks?limit=1", key=key)
    except Refused as exc:
        if exc.status in (401, 403):
            raise ValueError("The ACE Music API does not accept this key") from None
        checked = False
    except (httpx.HTTPError, NotSent, ValueError):
        checked = False
    _write(KEYS_FILE, {**_keys(), KEY_NAME: key})
    return checked


def delete_key() -> None:
    keys = _keys()
    if keys.pop(KEY_NAME, None) is not None:
        _write(KEYS_FILE, keys)


# ---------------------------------------------------------------- the API

def _client(timeout: float = 30) -> httpx.AsyncClient:
    return httpx.AsyncClient(timeout=timeout, follow_redirects=False, headers={"User-Agent": "remiqora"})


async def _call(client: httpx.AsyncClient, method: str, path: str, *, body: Optional[bytes] = None,
                idempotency: Optional[str] = None, key: str) -> dict[str, Any]:
    headers = {"Authorization": f"Bearer {key}", "Accept": "application/json"}
    if body is not None:
        headers |= {"Content-Type": "application/json", "Idempotency-Key": idempotency or ""}
    try:
        resp = await client.request(method, BASE_URL + path, content=body, headers=headers)
    except (httpx.ConnectError, httpx.ConnectTimeout) as exc:
        raise NotSent("The ACE Music API could not be reached") from exc
    if resp.is_success:
        data = resp.json()
        if not isinstance(data, dict):
            raise ValueError("an answer of another kind than expected")
        return data
    try:
        error = resp.json()["error"]
        error = error if isinstance(error, dict) else {}
    except (ValueError, KeyError, TypeError):
        error = {}
    # some services repeat the key they refused
    message = str(error.get("message") or f"The ACE Music API answered with error {resp.status_code}").replace(key, "\u2026")[:500]
    if resp.status_code == 401 or error.get("code") in ("key_disabled", "key_revoked"):
        message = "The ACE Music API does not accept this key"
    elif resp.status_code == 402:
        message = "The ACE Music API balance is too low for this song. Top it up and try again"
    wait = error.get("retry_after_sec")
    raise Refused(resp.status_code, message,
                  float(wait) if isinstance(wait, (int, float)) and not isinstance(wait, bool) and 0 <= wait <= 3600 else None)


# ---------------------------------------------------------------- a request

def _sung(lyrics: str) -> bool:
    """Whether any line is to be sung: section tags alone make an instrumental."""
    return any(re.sub(r"\[[^\]]*\]", "", line).strip() for line in lyrics.splitlines())


def _text(body: dict[str, Any], name: str, limit: int) -> str:
    raw = body.get(name)
    if raw is None:
        return ""
    if not isinstance(raw, str):
        raise ValueError(f"{name} must be text")
    text = re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f\ud800-\udfff]", "", raw.replace("\r\n", "\n")).strip()
    if len(text) > limit:
        raise ValueError(f"{name} is longer than {limit} characters")
    return text


def validate(body: Any) -> dict[str, Any]:
    if not isinstance(body, dict):
        raise ValueError("the request must be an object")
    unknown = set(body) - {"model", "style", "lyrics", "instrumental", "duration", "notes", "title", "count", "confirm_billing"}
    if unknown:
        raise ValueError(f"unknown field: {sorted(map(str, unknown))[0][:40]}")
    if body.get("confirm_billing") is not True:
        raise ValueError("confirm_billing must be true: the text is sent to api.acemusic.ai and every song is billed to your key")
    model = body.get("model", next(iter(MODELS)))
    if not isinstance(model, str) or model not in MODELS:
        raise ValueError(f"model must be one of {', '.join(MODELS)}")
    style, lyrics, notes = _text(body, "style", MAX_STYLE), _text(body, "lyrics", MAX_LYRICS), _text(body, "notes", MAX_NOTES)
    if not style:
        raise ValueError("style is empty")
    instrumental = body.get("instrumental", False)
    if not isinstance(instrumental, bool):
        raise ValueError("instrumental must be true or false")
    if not instrumental and not _sung(lyrics):
        raise ValueError("the lyrics are empty: write them, or ask for an instrumental")
    duration, count = body.get("duration"), body.get("count", 1)
    if duration is not None and (isinstance(duration, bool) or not isinstance(duration, (int, float))
                                 or not math.isfinite(duration) or not MIN_S <= duration <= MAX_S):
        raise ValueError(f"duration must be from {MIN_S} to {MAX_S} seconds, or null")
    if isinstance(count, bool) or not isinstance(count, int) or not 1 <= count <= MAX_COUNT:
        raise ValueError(f"count must be from 1 to {MAX_COUNT}")
    if notes:
        if not MODELS[model]["notes"]:
            raise ValueError("Only ACE Music V1.1 Preview follows notes")
        if len(notes.encode()) > MAX_NOTES or not re.search(r"(?m)^K:", notes) \
                or not all(re.search(rf"(?m)^V: ?{v}\b", notes) for v in ("Vocal", "Ins")):
            raise ValueError("the notes must be ABC with a K: line and the voices Vocal and Ins")
    title = " ".join(_text(body, "title", 300).split())
    return {"model": model, "style": style, "lyrics": "" if instrumental else lyrics, "instrumental": instrumental,
            "duration": duration, "notes": notes, "count": count, "title": title or (style if len(style) <= 60 else style[:60].rstrip() + "\u2026")}


def order_body(request: dict[str, Any]) -> dict[str, Any]:
    params: dict[str, Any] = {"model": request["model"], "caption": request["style"], "formats": ["flac"]}
    if request["instrumental"]:
        params["instrumental"] = True
    else:
        params["lyrics"] = request["lyrics"]
    if request["duration"] is not None:
        params["duration_sec"] = request["duration"]
    if request["notes"]:
        params["abc"] = request["notes"]
    return {"capability": "song_generate", "params": params}


# ---------------------------------------------------------------- the jobs: a file each

_tasks: dict[str, asyncio.Task] = {}


def _path(job_id: str) -> Path:
    return JOBS_DIR / f"{job_id}.json"


_reported: set[str] = set()


def _whole(job: Any, job_id: str) -> bool:
    """A job file this code can work with: a damaged one is left alone."""
    if not isinstance(job, dict) or job.get("id") != job_id or job.get("status") not in STATUSES:
        return False
    r = job.get("request")
    return (isinstance(r, dict) and all(isinstance(r.get(k), str) for k in ("model", "style", "lyrics", "notes", "title"))
            and isinstance(r.get("instrumental"), bool) and _is_number(r.get("duration"), True)
            and all(isinstance(job.get(k), str) for k in ("idempotency_key", "body"))
            and all(job.get(k) is None or isinstance(job[k], str) for k in ("error", "task_id", "code", "key_salt", "key_hash"))
            and _is_number(job.get("created")) and isinstance(job.get("asked"), int) and isinstance(job.get("free"), bool)
            and (job.get("track_id") is None or isinstance(job["track_id"], int)) and isinstance(job.get("warnings"), list))


def _is_number(raw: Any, none: bool = False) -> bool:
    return raw is None and none or isinstance(raw, (int, float)) and not isinstance(raw, bool) and abs(raw) < 1e12


def _read(job_id: str) -> Optional[dict[str, Any]]:
    if not re.fullmatch(r"[0-9a-f]{32}", job_id) or not _path(job_id).is_file():
        return None
    job = _load(_path(job_id))
    if not _whole(job, job_id):
        if job_id not in _reported:
            _reported.add(job_id)
            log.warning("the file of the online song %s cannot be read: it is skipped, and kept", job_id)
        return None
    return job


def _hash(key: str, salt: str) -> str:
    return hashlib.sha256(f"{salt}:{key}".encode()).hexdigest()[:16]


def _ordered_with(job: dict[str, Any], key: str) -> Optional[bool]:
    """Whether the song was ordered with this key; None for a job that did not note it."""
    if not job.get("key_hash") or not job.get("key_salt"):
        return None
    return bool(key) and hmac.compare_digest(job["key_hash"], _hash(key, job["key_salt"]))


def _marks(key: str) -> dict[str, str]:
    salt = secrets.token_hex(8)
    return {"key_salt": salt, "key_hash": _hash(key, salt)}


def _job_key(job: dict[str, Any]) -> str:
    """The key to ask about this job with, read once: what was compared is what is sent."""
    key = _key()
    if not key or _ordered_with(job, key) is False:
        raise Held(OTHER_KEY_TEXT, OTHER_KEY)
    return key


def _save(job: dict[str, Any], **changes: Any) -> None:
    job.update(changes)
    _write(_path(job["id"]), job)


def _all() -> list[dict[str, Any]]:
    jobs = [j for p in JOBS_DIR.glob("*.json") if (j := _read(p.stem)) is not None]
    return sorted(jobs, key=lambda j: j["created"], reverse=True)


def _expired(job: dict[str, Any]) -> bool:
    return not job["task_id"] and time.time() - job["created"] > KEY_LIFETIME_S


def view(job: dict[str, Any]) -> dict[str, Any]:
    r = job["request"]
    # null: not known, the answer to the order was lost
    billed = (not job["free"] if job["task_id"] else
              None if job["status"] == "sending" or (job["status"] == "unconfirmed" and job["asked"]) else False)
    error, code = job["error"], job.get("code")
    if code == OTHER_KEY and _ordered_with(job, _key()):
        error = code = None  # the right key is back
    elif job["status"] == "unconfirmed" and not job.get("key_hash"):
        error, code = KEY_UNKNOWN_TEXT, KEY_UNKNOWN
    return {"id": job["id"], "status": job["status"], "error": error, "code": code, "track_id": job["track_id"], "created": job["created"],
            "model": r["model"], "title": r["title"], "billed": billed, "online": True, "sent_to": "api.acemusic.ai", "notice": NOTICE,
            "sent": ["style", *(["lyrics"] if r["lyrics"] else []), *(["duration"] if r["duration"] is not None else []),
                     *(["notes"] if r["notes"] else [])],
            "warnings": job["warnings"], "can_resume": job["status"] in RESUMABLE and not _expired(job) and code != KEY_UNKNOWN}


def get(job_id: str) -> Optional[dict[str, Any]]:
    job = _read(job_id)
    return view(job) if job else None


def info() -> dict[str, Any]:
    return {"enabled": enabled(), "key_set": key_set(), "notice": NOTICE, "estimate": None, "prices_url": PRICES_URL,
            "keys_url": KEYS_URL, "terms_url": TERMS_URL, "duration": {"min": MIN_S, "max": MAX_S}, "max_style": MAX_STYLE,
            "max_count": MAX_COUNT, "models": [{"id": k, **v} for k, v in MODELS.items()], "jobs": [view(j) for j in _all()]}


def _check_on() -> None:
    if not enabled():
        raise Off("Songs made online are switched off")
    if not key_set():
        raise Off("Enter an ACE Music API key first")


def _launch(job: dict[str, Any], send: bool) -> None:
    task = bg.spawn(_run(job, send), name=f"online-song-{job['id']}")
    _tasks[job["id"]] = task
    task.add_done_callback(lambda t: _tasks.pop(job["id"], None) if _tasks.get(job["id"]) is t else None)


def start(body: Any) -> list[dict[str, Any]]:
    """Orders the songs: one job, one task of the API and one bill each. ValueError: a wrong request; Off."""
    _check_on()
    request = validate(body)
    count = request.pop("count")
    key = _key()
    jobs = []
    for _ in range(count):
        # the exact bytes are kept: an idempotency key belongs to one body
        job = {"id": uuid.uuid4().hex, "created": time.time(), "status": "sending", "error": None, "task_id": None, "track_id": None,
               "free": False, "asked": 0, "code": None, **_marks(key), "warnings": [], "request": request, "idempotency_key": str(uuid.uuid4()),
               "body": json.dumps(order_body(request), ensure_ascii=False)}
        jobs.append(job)
        try:
            _save(job)
        except OSError as exc:
            # nothing was sent yet: no file may stay that looks like an order on its way
            for left in jobs:
                with contextlib.suppress(OSError):
                    _path(left["id"]).unlink(missing_ok=True)
            raise Conflict(f"Nothing was ordered: the order could not be written to the disk ({exc.strerror or exc})", NOT_SAVED) from exc
    for job in jobs:
        _launch(job, send=True)
    return [view(j) for j in jobs]


async def stop(job_id: str) -> dict[str, Any]:
    """Nobody waits for the song any more; it is ordered and billed all the same, and resume() fetches it."""
    job = _require(job_id)
    if job["status"] not in ("waiting", "downloading"):
        raise Conflict("Only a song that is being made can be stopped; one that is being sent or saved cannot")
    await _end(job_id)
    job = _require(job_id)
    if job["status"] in ("waiting", "downloading"):
        _save(job, status="stopped", error=None, code=None)
    return view(job)


async def _end(job_id: str) -> None:
    task = _tasks.get(job_id)
    if task is not None:
        task.cancel()
        await asyncio.wait([task], timeout=15)


def resume(job_id: str) -> dict[str, Any]:
    """Goes on with a stopped song (questions only), or asks again whether an unconfirmed order arrived: the same body
    under the same idempotency key, which the API answers with the task it already has."""
    _check_on()
    job = _require(job_id)
    if job["status"] not in RESUMABLE or job_id in _tasks:
        raise Conflict("This song does not wait to be fetched")
    if _expired(job):
        raise Conflict("The order is older than a day: sending it again could be billed a second time. Look at your tasks on acemusic.ai", EXPIRED)
    send = not job["task_id"]
    known = _ordered_with(job, _key())
    if known is False:
        raise Conflict(OTHER_KEY_TEXT, OTHER_KEY)
    if send and known is None:
        raise Conflict(KEY_UNKNOWN_TEXT, KEY_UNKNOWN)
    _save(job, status="sending" if send else "waiting", error=None, code=None)
    _launch(job, send)
    return view(job)


def forget(job_id: str) -> None:
    job = _require(job_id)
    if job["status"] in ACTIVE or job_id in _tasks:
        raise Conflict("Stop the song first")
    _path(job_id).unlink(missing_ok=True)


def _require(job_id: str) -> dict[str, Any]:
    job = _read(job_id)
    if job is None:
        raise KeyError(job_id)
    return job


def resume_all() -> None:
    """After a start of the backend, or when switched on: ordered songs are asked about again, orders are not sent again."""
    on = enabled() and key_set()
    for job in _all():
        if job["id"] in _tasks or job["status"] not in ACTIVE:
            continue
        try:
            if not job["task_id"]:
                _save(job, status="unconfirmed", error="Remiqora was closed while the order was being sent")
            elif on:
                _save(job, status="waiting")
                _launch(job, send=False)
            else:
                _save(job, status="stopped")
        except OSError as exc:  # a full disk, a locked file: the others go on, and this one at the next start
            log.warning("could not go on with the online song %s: %s", job["id"], type(exc).__name__)


async def shutdown() -> None:
    """The files keep their state: resume_all() goes on from it."""
    tasks = list(_tasks.values())
    for task in tasks:
        task.cancel()
    if tasks:
        await asyncio.wait(tasks, timeout=10)


# ---------------------------------------------------------------- one song

async def _run(job: dict[str, Any], send: bool) -> None:
    try:
        async with _client() as client:
            if send and not await _order(client, job):
                return
            result = await _finished(client, job)
        if result is None:
            return
        _save(job, status="downloading", warnings=[str(w)[:500] for w in (result.get("warnings") or [])[:20]])
        try:
            audio, ext = await _patiently(lambda: _download(result))
        except Refused as exc:
            # a link lives for a while only; the task gives a new one when the song is resumed
            raise Held(str(exc), FILE_UNAVAILABLE) from None
        _save(job, status="saving")
        await asyncio.shield(asyncio.to_thread(_store, job, audio, ext))
    except asyncio.CancelledError:
        raise
    except Held as exc:
        _save(job, status="stopped" if job["task_id"] else "unconfirmed", error=str(exc), code=exc.code)
    except Refused as exc:
        # an answer about the task. For a job that did not note its key, a 404 may only mean the key is another one
        gone = exc.status in (404, 410)
        if gone and _ordered_with(job, _key()) is not True:
            _save(job, status="stopped", error=OTHER_KEY_TEXT, code=OTHER_KEY)
        else:
            _save(job, status="failed" if gone else "stopped", error="The song is no longer kept by the ACE Music API" if gone else str(exc))
    except Exception as exc:  # noqa: BLE001 - the song is paid for: it can be fetched later
        log.warning("online song %s: %s", job["id"], type(exc).__name__)
        _save(job, status="stopped", error=str(exc)[:500] or type(exc).__name__)


async def _order(client: httpx.AsyncClient, job: dict[str, Any]) -> bool:
    """Sends the order, once. Whatever leaves it open whether it arrived makes the job unconfirmed."""
    unknown = "The answer to the order was lost, so it may have been made and billed. Ask again: the same order is not billed twice"
    # after the first time the earlier order may have arrived, whatever happens to this question
    first = job["asked"] == 0
    key = _job_key(job)
    _save(job, asked=job["asked"] + 1)
    try:
        reply = await _call(client, "POST", "/v1/tasks", body=job["body"].encode("utf-8"), idempotency=job["idempotency_key"], key=key)
        task_id = str(reply.get("task_id") or "")
        if not re.fullmatch(r"[\w.:-]{1,200}", task_id):
            raise ValueError("no task")
    except NotSent as exc:
        _save(job, **(dict(status="failed", error=f"{exc}: nothing was ordered") if first else dict(status="unconfirmed", error=str(exc))))
        return False
    except Refused as exc:
        if first and 400 <= exc.status < 500 and exc.status not in (408, 409):
            _save(job, status="failed", error=str(exc))
        else:
            _save(job, status="unconfirmed", error=unknown if first else str(exc))
        return False
    except (httpx.HTTPError, ValueError):
        _save(job, status="unconfirmed", error=unknown)
        return False
    _save(job, status="waiting", task_id=task_id)
    return True


async def _patiently(ask) -> Any:
    """Asks until there is an answer. Only for questions, which cost nothing."""
    pause, since = POLL_S, time.monotonic()
    while True:
        try:
            return await ask()
        except Refused as exc:
            if not exc.passing:
                raise
            problem, wait = str(exc), exc.wait or pause
        except (httpx.HTTPError, NotSent, json.JSONDecodeError) as exc:
            problem, wait = str(exc) or type(exc).__name__, pause
        if time.monotonic() - since > SILENCE_S:
            raise RuntimeError(f"The ACE Music API could not be reached: {problem}")
        await asyncio.sleep(wait)
        pause = min(MAX_WAIT_S, pause * 2)


async def _finished(client: httpx.AsyncClient, job: dict[str, Any]) -> Optional[dict[str, Any]]:
    """The result of the task, or None when the service could not make the song."""
    async def ask() -> tuple[str, dict[str, Any]]:
        key = _job_key(job)  # before every question: it may be changed while the song is made
        return key, await _call(client, "GET", f"/v1/tasks/{job['task_id']}", key=key)

    while True:
        key, state = await _patiently(ask)
        if not job.get("key_hash"):
            _save(job, **_marks(key))  # the API knows this task under this key, so it is the one that ordered it
        if state.get("status") == "succeeded":
            return state.get("result") or {}
        if state.get("status") == "failed":
            error = state.get("error")
            message = error.get("message") if isinstance(error, dict) else None
            _save(job, status="failed", free=True, error=str(message or "The ACE Music API could not make this song")[:500])
            return None
        await asyncio.sleep(POLL_S)


def _secure(url: Any) -> str:
    if not isinstance(url, str) or urlsplit(url).scheme != "https":
        raise ValueError("The ACE Music API returned an unusable link")
    return url


async def _download(result: dict[str, Any]) -> tuple[bytes, str]:
    """The finished song from its signed link. It needs no key, so none is sent."""
    try:
        song = result["songs"][0]
        url = song.get("flac_url") or song.get("wav_url") or song.get("audio_url")
    except (KeyError, IndexError, TypeError, AttributeError):
        url = None
    url = _secure(url)
    async with _client(60) as client:
        for _ in range(5):
            async with client.stream("GET", url) as resp:
                if resp.is_redirect:
                    url = _secure(str(resp.url.join(resp.headers.get("location", ""))))
                    continue
                if not resp.is_success:
                    raise Refused(resp.status_code, f"The song could not be downloaded: error {resp.status_code}")
                data = bytearray()
                async for piece in resp.aiter_bytes(2**18):
                    data += piece
                    if len(data) > MAX_AUDIO:
                        raise ValueError("The ACE Music API returned too much audio")
            audio = bytes(data)
            ext = ("flac" if audio[:4] == b"fLaC" else "wav" if audio[:4] == b"RIFF" else
                   "mp3" if audio[:3] == b"ID3" or (len(audio) > 1 and audio[0] == 0xFF and audio[1] & 0xE0 == 0xE0) else None)
            if ext is None:
                raise ValueError("The downloaded song could not be read")
            return audio, ext
    raise ValueError("The ACE Music API returned an unusable link")


def _duration_ms(audio: bytes, ext: str) -> Optional[float]:
    if ext == "flac" and len(audio) >= 26:
        # STREAMINFO is the first block: 20 bits of sample rate, 3 of channels, 5 of depth, 36 of samples
        packed = int.from_bytes(audio[18:26], "big")
        rate, samples = packed >> 44, packed & (2**36 - 1)
        return samples / rate * 1000 if rate and samples else None
    if ext == "wav":
        try:
            with wave.open(io.BytesIO(audio)) as w:
                return w.getnframes() / w.getframerate() * 1000
        except (wave.Error, EOFError, ZeroDivisionError):
            return None
    return None


def _store(job: dict[str, Any], audio: bytes, ext: str) -> None:
    """The track and the job's file change together, in one thread: a shutdown does not come between them."""
    r = job["request"]
    row = track_store.store_track(
        model=TRACK_MODEL, title=r["title"], lyrics=r["lyrics"], seed=None, duration_ms=_duration_ms(audio, ext),
        wall_ms=(time.time() - job["created"]) * 1000, audio=audio, ext=ext, abc=r["notes"] or None,
        params={"online": True, "api_model": r["model"], "style": r["style"], "instrumental": r["instrumental"],
                "duration": r["duration"], "api_task_id": job["task_id"]})
    _save(job, status="done", track_id=row["id"], error=None)
