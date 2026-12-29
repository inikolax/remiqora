"""The server-side generation queue: the takes made from the three Create forms (YuE2, ACE-Step, Stable Audio 3),
and album covers for tracks (engine "cover", made by POST /api/covers: one job per track, see app/covers.py; or one
job per song after a generation submitted with make_cover, for all its takes: enqueue_song_cover).

The page submits a job (POST /api/jobs) and only shows its state; the backend runs the jobs one at a time, oldest
first, calls the engine with exactly the body the form built, and saves every finished take into the library itself
(app/track_store.py). A page reload, a closed window or a second tab loses nothing.

* The worker starts the engine a job needs (manager.switch_to), which also moves the prompt assistant off the GPU.
  While a job runs, the orchestrator's switch/stop routes and the assistant's GPU start refuse (409).
* Cancel: a queued job just ends. A running ACE-Step, Stable Audio or cover job is cancelled on the engine and the poll
  reports the end. A running YuE2 job drops its HTTP call: audio.cpp has no cancel route, so the GPU work runs to its
  end and the next YuE2 job waits behind it.
* A backend restart (dev.bat --reload restarts on every backend edit; shutdown stops the engines) puts a job that was
  running back into the queue once; the second time it fails as "interrupted". A job that had already saved some
  takes is not run again (that would save them twice): it ends with what it saved (db.recover_jobs).
* Reference audio sent with a job lives in DATA_DIR/jobs/<id>/ until the job ends or is dismissed.
"""
from __future__ import annotations

import asyncio
import base64
import contextlib
import json
import math
import logging
import random
import re
import shutil
import time
import uuid
from pathlib import Path
from typing import Any, Callable, Optional

import httpx

from . import ace_step_plan, aproc, covers, db, engine_settings, features, song_title, track_store, yue2_memory
from .config import DATA_DIR, MODELS, YUE2_INSTRUMENTAL_LORA_PATH, yue2_specs
from .orchestrator.manager import manager
from .orchestrator.process import StartCancelled, StopFailed
from .orchestrator.state import ModelStatus

log = logging.getLogger("gen_queue")

# What POST /api/jobs takes; cover jobs come from POST /api/covers (routes_covers.py).
ENGINES = ("yue2", "ace_step", "stable_audio", "ace_music")
COVER_ENGINE = "cover"
YUE2_PRECISIONS = ("q8_0", "q4_0", "bf16")
JOBS_DIR = DATA_DIR / "jobs"

ACE_POLL_S = 2.0
# No stage at all this long after the submit: ACE-Step no longer knows the task (its job store does not survive a
# restart), not that it is still queued. Same rule the page used.
ACE_STALE_S = 5 * 60
SA3_POLL_S = 1.5
# The Stable Audio server drops ids it does not know from a query answer.
SA3_MISSING_S = 60
ACE_MUSIC_POLL_S = 1.0
# The service listens before its models are loaded (/api/info readiness "warming"); a first load reads ~11 GB.
ACE_MUSIC_READY_S = 15 * 60
ACE_MUSIC_SR = 48000
# A cancelled song the service still holds (waiting in its queue, or stopping): the take waits this long for it to
# end before it ends anyway (the next take may then be refused until the service lets the song go).
ACE_MUSIC_CANCEL_WAIT_S = 300
# GET /api/sessions/{id}/events returns at most this many events a call: a full page has more behind it.
ACE_MUSIC_EVENTS_PAGE = 256
# The service has not answered about a song for this long (consecutive errors): the take fails instead of waiting on.
ACE_MUSIC_EVENTS_ERROR_S = 60
# What a song request may carry to the service (docs/API.md POST /api/sessions); anything else stays out.
# streaming false renders the whole song at the end (the maintainers' advice against hiss and a weak voice);
# lock_caption keeps the style as written instead of the plan's rewrite (a local engine patch, upstream issue #38).
ACE_MUSIC_FIELDS = ("caption", "lyrics", "duration", "seed", "abc", "score", "bpm", "keyscale", "timesignature",
                    "sampling", "sampler", "steps", "cfg_scale", "streaming", "lock_caption",
                    # since 0.4.3 (app/ace_music_options.py): the plan's own description and language, the hiss filter,
                    # and how the given score is moved
                    "plan_caption", "language", "hissyfilter",
                    "score_octaves", "score_semitones", "score_bpm", "score_speed", "score_chords")
# From this version on the service takes `plan_caption`, and a `bpm` beside a score moves the score.
ACE_MUSIC_PLAN_VERSION = (0, 4, 0)
# Transcriptions (SheetSage2) of tracks that had no notes, kept for the next cover of the same track.
SCORES_DIR = db.SCORES_DIR  # removed with the track when it is deleted for good
COVER_POLL_S = 0.5
# sd-server answers 404/410 for a job it no longer knows (restarted, or past --completed-ttl-seconds).
COVER_MISSING_S = 30
# sd-server preloads nothing heavy before it listens (the weights load on the first request), so "ready" comes
# within seconds; this only bounds a server that hangs in "loading".
COVER_READY_S = 300

# "Continue the song" (YuE2): the source take's semantic tokens are forced as the start of the new one. 25 frames a
# second; the total stream is capped like the form's Length (SEMANTIC_MAX_TOKENS_CAP in yue2/GenerateForm.vue) and the
# continuation gets at least 10 s (250 frames) before the model may stop.
SEMANTIC_FPS = 25
SEMANTIC_TOTAL_CAP = 15000
CONTINUE_MIN_NEW = 250
CONTINUE_DEFAULT_S = 60
CONTINUE_MAX_S = 600

# Generation is one long request (YuE2) or a long poll; a read timeout would abandon a job that is fine.
_client = httpx.AsyncClient(timeout=None)

# SheetSage2 in audio.cpp: a song's transcription takes seconds to about a minute and the model loads in seconds,
# so these bounds are only for a server that hangs (the GPU borrow below would otherwise be held forever).
SHEETSAGE_LOAD_S = 300
SHEETSAGE_RUN_S = 600
SHEETSAGE_UNLOAD_S = 60

# SheetSage2 borrows the GPU (YuE2's audio.cpp server) for a transcription, for the notes editor
# (POST /api/engines/ace_music/transcribe) or a cover job (_ace_music_cover_score); a singer prepared from the form
# (ace_music_voice.py) holds it too, for ACE Music. While it is held the queue starts no job and the orchestrator's
# switch/stop refuse: either would stop the engine in the middle of that work.
gpu_borrow = asyncio.Lock()


class JobError(Exception):
    """The job failed; the message is shown on the take."""


class JobCancelled(Exception):
    """The engine reported the job as cancelled."""


class SheetSageTimeout(JobError):
    """YuE2's server did not answer a SheetSage2 call within its bound (SHEETSAGE_LOAD_S / SHEETSAGE_RUN_S)."""


# ---------------------------------------------------------------- helpers

def job_dir(job_id: int) -> Path:
    return JOBS_DIR / str(job_id)


def remove_ref(job_id: int) -> None:
    shutil.rmtree(job_dir(job_id), ignore_errors=True)


def save_ref(job_id: int, data: bytes, ext: str) -> Path:
    d = job_dir(job_id)
    d.mkdir(parents=True, exist_ok=True)
    path = d / f"ref.{ext}"
    path.write_bytes(data)
    return path


def _installed_error(engine: str) -> Optional[str]:
    if engine == "yue2" and not features.has_yue2():
        return "YuE2 is not installed"
    if engine == "ace_step" and not features.has_ace_step():
        return "ACE-Step is not installed"
    if engine == "stable_audio" and not features.has_stable_audio():
        return "Stable Audio 3 weights are not downloaded" if features.has_stable_audio_env() else "Stable Audio 3 is not installed"
    if engine == "cover" and not features.has_cover():
        return "the cover engine (sd-server + Z-Image-Turbo) is not installed"
    if engine == "ace_music" and not features.has_ace_music():
        return "ACE Music V1 Flash is not installed"
    return None


def _engine_stopped(engine: str) -> Optional[str]:
    rs = manager.state.models[engine]
    if rs.status == ModelStatus.RUNNING:
        return None
    return f"engine stopped ({rs.error_message})" if rs.error_message else "engine stopped"


def _check_alive(engine: str) -> None:
    msg = _engine_stopped(engine)
    if msg:
        raise JobError(msg)


def _error_text(resp: httpx.Response) -> str:
    """The same reading of an error body as the page's apiFetch (api/http.ts)."""
    try:
        data = resp.json()
    except ValueError:
        return resp.reason_phrase or f"HTTP {resp.status_code}"
    if isinstance(data, dict):
        if isinstance(data.get("error"), str):
            return data["error"]
        if isinstance(data.get("detail"), str):
            return data["detail"]
        if isinstance(data.get("error"), dict) and isinstance(data["error"].get("message"), str):
            return data["error"]["message"]
    return json.dumps(data, ensure_ascii=False)


async def _call(method: str, url: str, **kwargs: Any) -> httpx.Response:
    resp = await _client.request(method, url, **kwargs)
    if resp.status_code >= 400:
        raise JobError(_error_text(resp))
    return resp


def _ace_unwrap(payload: Any) -> Any:
    """ACE-Step wraps answers in {data, code, error}; failures may come inside a 200."""
    if isinstance(payload, dict) and "data" in payload and "code" in payload:
        code = payload.get("code")
        if isinstance(code, int) and code >= 400:
            raise JobError(payload.get("error") or f"ACE-Step error {code}")
        return payload["data"]
    return payload


def _form_value(value: Any) -> str:
    """What the page's FormData.append(key, String(value)) sent."""
    if isinstance(value, bool):
        return "true" if value else "false"
    if isinstance(value, float) and value.is_integer():
        return str(int(value))
    if isinstance(value, (dict, list)):
        return json.dumps(value, ensure_ascii=False, separators=(",", ":"))
    return str(value)


def _form_fields(request: dict) -> list:
    """Multipart fields of a request body. A list goes as one field per item: the engines collect repeated fields
    into a list, while one field holding a JSON string would reach them as a single text; an empty list sends nothing."""
    fields: list = []
    for k, v in request.items():
        if v is None:
            continue
        if isinstance(v, list):
            fields.extend((k, (None, _form_value(x))) for x in v)
        else:
            fields.append((k, (None, _form_value(v))))
    return fields


def _int_or_none(value: Any) -> Optional[int]:
    try:
        return int(str(value).strip())
    except (TypeError, ValueError):
        return None


def abc_from_result(result: dict) -> str:
    """Port of abcFromResult (frontend api/yue2.ts): the plan is the text, or an abc/score artifact in base64."""
    text = result.get("text")
    if isinstance(text, str) and text.strip():
        return text
    for artifact in result.get("artifacts") or []:
        if not isinstance(artifact, dict):
            continue
        meta = artifact.get("meta") or {}
        fmt = str(meta.get("format") or meta.get("extension") or artifact.get("id") or "")
        payload = artifact.get("payload")
        if re.search(r"abc|score", fmt, re.I) and isinstance(payload, str):
            try:
                raw = base64.b64decode("".join(payload.split()), validate=True)
            except ValueError:
                return payload
            try:
                return raw.decode("utf-8")
            except UnicodeDecodeError:
                return raw.decode("latin-1")
    return ""


def semantic_from_result(result: dict) -> Optional[list[int]]:
    """The `semantic` artifact of a YuE2 result (export_semantic=true): base64 of a JSON array of codec indices.
    None when it is missing or unreadable; that never fails the take, it only keeps no tokens."""
    for artifact in result.get("artifacts") or []:
        if not isinstance(artifact, dict):
            continue
        meta = artifact.get("meta") or {}
        if artifact.get("id") != "semantic" and "semantic" not in str(meta.get("format") or ""):
            continue
        payload = artifact.get("payload")
        if not isinstance(payload, str):
            return None
        try:
            tokens = json.loads(base64.b64decode("".join(payload.split()), validate=True).decode("utf-8"))
        except (ValueError, UnicodeDecodeError):
            return None
        return tokens if track_store.valid_semantic(tokens) else None
    return None


def continuation_options(options: dict, prefix: list[int], abc: Optional[str], extra_seconds: float) -> dict:
    """The engine options of a continuation: `options` as the form built them, with the source take's tokens forced
    as the start (semantic_prefix) and the token bounds counting the whole stream (prefix + the new part).

    * cot melody/full needs the score the prefix belongs to: the source's ABC; without one the take falls back to
      cot off. The planner's own sampling (abc_*) never applies (the score is given or there is none).
    * semantic_max_tokens = prefix + extra, at most SEMANTIC_TOTAL_CAP; semantic_min_tokens = min(prefix + 250, max).
    """
    n = len(prefix)
    if n >= SEMANTIC_TOTAL_CAP - CONTINUE_MIN_NEW:
        raise JobError(f"the song is too long to continue: {n / SEMANTIC_FPS:.0f} s of "
                       f"{(SEMANTIC_TOTAL_CAP - CONTINUE_MIN_NEW) / SEMANTIC_FPS:.0f} s at most")
    extra = max(1, round(float(extra_seconds) * SEMANTIC_FPS))
    opts = {k: v for k, v in options.items() if not k.startswith("abc_") and k not in ("abc", "abc_file", "semantic_prefix_file")}
    cot = str(opts.get("cot") or "off")
    if cot in ("melody", "full"):
        if abc and abc.strip():
            opts["abc"] = abc
        else:
            opts["cot"] = "off"
    opts["semantic_prefix"] = json.dumps(prefix, separators=(",", ":"))
    hi = min(n + extra, SEMANTIC_TOTAL_CAP)
    opts["semantic_max_tokens"] = hi
    opts["semantic_min_tokens"] = min(n + CONTINUE_MIN_NEW, hi)
    return opts


def yue2_session_options(precision: str, instrumental_lora: Optional[str] = None) -> dict[str, str]:
    """The session options YuE2 is loaded with: the precision's main model (q8_0 is the default) and, for an
    instrumental, the AR adapter merged at load. The page builds the same ones (api/yue2.ts), so a load from the
    form and one from the queue do not reload the model: a change of these options does (much slower first take)."""
    session = {} if precision == "q8_0" else {"yue2.model_gguf": f"yue2-3b-{precision}.gguf"}
    if instrumental_lora:
        session["yue2.ar_lora"] = instrumental_lora.replace("\\", "/")
        session["yue2.ar_lora_scale"] = "1.0"
    return session


# A section tag of an instrumental's structure: a bare name, optionally numbered ([Verse 2] -> [verse]) and timed.
_SECTION_TAG = re.compile(
    r"^\[\s*(intro|verse|pre[- ]?chorus|chorus|bridge|outro)(?:\s+\d+)?"
    r"(?:\s+(\d{1,2}:[0-5]\d)\s*-\s*(\d{1,2}:[0-5]\d))?\s*\]$", re.I)


def instrumental_structure(lyrics: str) -> str:
    """The lyrics of an instrumental: only the section tags, one per line, as the adapter knows them (bare lowercase
    names, optionally timed `[verse 0:15-0:45]`); words, notes and other tags are dropped. Nothing left:
    `[instrumental]`, and the model picks the form itself."""
    out = []
    for raw in (lyrics or "").splitlines():
        m = _SECTION_TAG.match(raw.strip())
        if not m:
            continue
        name = m.group(1).lower()
        name = "pre-chorus" if name.startswith("pre") else name
        out.append(f"[{name} {m.group(2)}-{m.group(3)}]" if m.group(2) else f"[{name}]")
    return "\n".join(out) or "[instrumental]"


# A style tag that asks for a voice: with one in the style the adapter still sings (measured: "female vocal" gave
# 10 s of voice in 40, the same style without it none).
_VOCAL_TAG = re.compile(r"vocal|voice|singer|singing|sung|вокал|голос|певец|певиц|поёт|поет", re.I)


def instrumental_style(style: str) -> str:
    """The style of an instrumental: the tags as given, without the ones that name a voice."""
    return ", ".join(tag for tag in (t.strip() for t in (style or "").split(",")) if tag and not _VOCAL_TAG.search(tag))


def _instrumental_lora() -> str:
    """The adapter's path for the engine, or a JobError when it is not downloaded."""
    if not features.has_yue2_instrumental():
        raise JobError("the instrumental adapter is not installed (Models page: YuE2 instrumental adapter)")
    return str(YUE2_INSTRUMENTAL_LORA_PATH).replace("\\", "/")


def _ace_dit_wanted(request: dict) -> Optional[str]:
    """The DiT an ACE-Step job asks for, when it is one Remiqora knows and it is downloaded."""
    wanted = request.get("model")
    if isinstance(wanted, str) and wanted in engine_settings.ACE_DITS and engine_settings.ace_checkpoint_ready(wanted):
        return wanted
    return None


def _ace_start_overrides(request: dict) -> Optional[dict[str, str]]:
    wanted = _ace_dit_wanted(request)
    return {"dit_model": wanted} if wanted else None


def _continue_source(track_id: Any) -> tuple[list[int], Optional[str], bool]:
    """The tokens and the stored score of the take a continuation starts from, and whether it is an instrumental."""
    row = db.get_track(int(track_id))
    if row is None:
        raise JobError(f"track {track_id} to continue does not exist")
    if row["model"] != "yue2":
        raise JobError(f"track {track_id} is not a YuE2 take and cannot be continued")
    tokens = track_store.read_semantic(row["semantic_path"])
    if tokens is None:
        raise JobError(f"track {track_id} has no semantic tokens kept, it cannot be continued")
    abc = None
    if row["abc_path"]:
        with contextlib.suppress(OSError, UnicodeDecodeError):
            abc = Path(row["abc_path"]).read_text(encoding="utf-8")
    try:
        params = json.loads(row["params_json"] or "{}")
    except (TypeError, ValueError):
        params = {}
    return tokens, abc, isinstance(params, dict) and params.get("instrumental") is True


def _text_error(exc: BaseException) -> str:
    return str(exc) or exc.__class__.__name__


async def sheetsage_transcribe(audio: Path, wav: Path) -> str:
    """The melody, chords and sections of a song as ABC: SheetSage2 in YuE2's audio.cpp server, which is started for
    it (the GPU belongs to one engine at a time; the caller holds gpu_borrow and makes sure no take is being
    generated)."""
    if not features.has_yue2():
        raise JobError("SheetSage2 (part of YuE2) is not installed")
    try:
        await asyncio.shield(manager.switch_to("yue2"))
    except StartCancelled as exc:
        raise JobError("the engine start was cancelled") from exc
    except StopFailed as exc:
        raise JobError(f"could not free the GPU for SheetSage2: {_text_error(exc)}") from exc
    except (RuntimeError, TimeoutError, OSError) as exc:
        raise JobError(f"YuE2 did not start for SheetSage2: "
                       f"{manager.state.models['yue2'].error_message or _text_error(exc)}") from exc
    await _to_wav(audio, wav)
    spec = yue2_specs()["sheetsage2"]
    ybase = MODELS["yue2"].proxy_target
    step = "load"
    try:
        await asyncio.wait_for(_call("POST", f"{ybase}/v1/models/load", json={
            "id": spec["id"], "path": spec["path"], "family": spec["family"], "task": spec["task"],
            "mode": spec["mode"], "load_options": {}, "session_options": {}}), SHEETSAGE_LOAD_S)
        step = "run"
        try:
            result = (await asyncio.wait_for(_call("POST", f"{ybase}/v1/tasks/run", json={
                "model": spec["id"], "request": {"audio": str(wav).replace("\\", "/"), "options": {}}}),
                SHEETSAGE_RUN_S)).json()
        finally:
            with contextlib.suppress(Exception):
                await asyncio.wait_for(_call("POST", f"{ybase}/v1/models/unload", json={"id": spec["id"]}),
                                       SHEETSAGE_UNLOAD_S)
    except TimeoutError as exc:
        # the caller's gpu_borrow is let go as this propagates: the queue and the switch routes are not held forever
        # by an audio.cpp call that never answers
        bound = SHEETSAGE_LOAD_S if step == "load" else SHEETSAGE_RUN_S
        what = "load SheetSage2" if step == "load" else "write the notes"
        raise SheetSageTimeout(f"YuE2's server did not {what} within {bound // 60} minutes; "
                       f"stop YuE2 on the Models page and try again") from exc
    except httpx.HTTPError as exc:
        raise JobError(f"SheetSage2 could not be reached in YuE2's server: {_text_error(exc)}") from exc
    except ValueError as exc:
        raise JobError("SheetSage2 returned an answer that is not JSON") from exc
    text = _clean_abc(_abc_of_result(result))
    if not text:
        raise JobError("SheetSage2 wrote no score for this song")
    return text


def _clean_abc(text: str) -> str:
    """An ABC score as the engines take it: the training layout's closing tag and stray blank ends removed."""
    text = (text or "").replace("</abc>", "").replace("<abc>", "").strip()
    return text + "\n" if text else ""


def _abc_of_result(result: Any) -> str:
    """The ABC text of an audio.cpp SheetSage2 result (api/yue2.ts abcFromResult)."""
    if not isinstance(result, dict):
        return ""
    if isinstance(result.get("text"), str) and result["text"].strip():
        return result["text"]
    for artifact in result.get("artifacts") or []:
        if not isinstance(artifact, dict):
            continue
        meta = artifact.get("meta") or {}
        fmt = str(meta.get("format") or meta.get("extension") or artifact.get("id") or "")
        payload = artifact.get("payload")
        if re.search(r"abc|score", fmt, re.I) and isinstance(payload, str):
            try:
                return base64.b64decode(payload).decode("utf-8")
            except ValueError:
                return payload
    return ""


async def _to_wav(src: Path, dst: Path) -> None:
    """Any library audio as a 44.1 kHz WAV for audio.cpp (it reads WAV only)."""
    from .api.routes_yue2_upload import get_ffmpeg_bin

    ffmpeg = get_ffmpeg_bin()
    if ffmpeg is None:
        raise JobError("ffmpeg was not found")
    dst.parent.mkdir(parents=True, exist_ok=True)
    proc = await aproc.create_subprocess_exec(ffmpeg, "-loglevel", "error", "-y", "-i", str(src), "-ar", "44100",
                                              str(dst), stdout=asyncio.subprocess.DEVNULL,
                                              stderr=asyncio.subprocess.PIPE, stream_stdout=False)
    _out, err = await proc.communicate()
    if proc.returncode != 0 or not dst.is_file():
        raise JobError(f"could not read the track's audio: {(err or b'').decode(errors='replace')[:200]}")


def number_of(value: Any) -> Optional[float]:
    """A finite number above 0 as the engine writes it in a plan (150, "150", "N/A"), else None."""
    try:
        number = float(value) if not isinstance(value, bool) else 0.0
    except (TypeError, ValueError):
        return None
    return number if math.isfinite(number) and number > 0 else None


def score_tempo(abc: str) -> Optional[float]:
    """The tempo of a score in quarter notes a minute, as the engine reads it to move it (acemusic/cover/transpose.py
    retime); None when it does not say one."""
    m = re.search(r"^Q:[ \t]*(\d+)/(\d+)[ \t]*=[ \t]*(\d+(?:\.\d+)?)[ \t]*$", abc or "", re.M)
    return number_of(float(m[3]) * 4 * int(m[1]) / int(m[2])) if m and int(m[2]) else None


def _ace_music_retake_source(retake: dict) -> dict:
    """What a retake keeps and where it comes from: an ACE Music take of the library and its engine song, or any other
    track ("upload": the engine's copy of it is prepared first, ace_music_voice.prepare). `cut` is what the service's
    retake route is asked, without the seed; `text` the new caption and lyrics in it."""
    from . import ace_music_options

    track_id = _int_or_none(retake.get("track_id"))
    src = db.get_track(track_id) if track_id is not None else None
    if src is None or src["deleted_at"] is not None:
        raise JobError("the take to regenerate from is gone")
    p = json.loads(src["params_json"] or "{}")
    session_id = p.get("session_id") if ace_music_options.is_engine_song(src) else None
    seconds = retake.get("seconds")
    prefix = retake.get("abc_prefix")
    voice = p.get("voice") if isinstance(p.get("voice"), dict) else None
    edit = ace_music_options.is_edit(retake)
    if edit:
        try:
            cut = ace_music_options.clean_edit(retake, src)
        except ValueError as exc:
            raise JobError(str(exc)) from exc
    elif isinstance(prefix, str) and prefix.strip():
        if not session_id and p.get("level_db") is not None:
            raise JobError("this take holds music at two levels and has no score to keep the opening of: give the time in seconds")
        if not session_id:
            raise JobError("only a take ACE Music made can be regenerated from a bar: give the time in seconds")
        if voice:
            raise JobError("a take with a singer from a track has no score to keep the opening of: "
                           "regenerate it from a time in seconds")
        # sent exactly as given: the engine keeps only a byte-exact opening of the take's own score that ends on a bar
        # line (acemusic/session.py fork_score), so a cut inside a line ("...|c2") must not get a line break added
        cut = {"abc_prefix": prefix}
    elif isinstance(seconds, (int, float)) and not isinstance(seconds, bool) and seconds > 0:
        cut = {"seconds": float(seconds)}
    else:
        raise JobError("say where to cut: seconds or the opening bars of the score")
    if session_id:
        caption, lyrics = p.get("caption") or src["title"] or "", src["lyrics"] or ""
    else:
        from .ace_music_voice import track_text

        caption, lyrics = track_text(src)
    # words or a style that did not change are not sent: with new ones the engine drops the score of the song
    text = {k: cut[k] for k, old in (("caption", caption), ("lyrics", lyrics)) if k in cut and cut[k] != old.strip()}
    cut = {**{k: v for k, v in cut.items() if k not in ("caption", "lyrics")}, **text}
    # the engine keeps the notes of the song as they were: they no longer fit it once its length changed
    moved = "length" in cut and abs(cut["length"] - (cut["until"] - cut["seconds"])) >= ace_music_options.STEP_S
    settings = p.get("engine_settings")
    # a take of the engine that is given back to it as a file (is_engine_song): what it was made with still holds
    made = bool(session_id) or (src["model"] == "ace_music" and bool(p.get("session_id")))
    if made and not session_id and p.get("hissyfilter") and not features.ace_music_reason("hissyfilter"):
        cut.setdefault("hissyfilter", p["hissyfilter"])
    # music the engine did not write is in it: the engine holds that at another level than what it writes (ace_music_level)
    foreign = not session_id or p.get("level_db") is not None
    return {"track_id": track_id, "session_id": session_id, "upload": not session_id, "edit": edit, "foreign": foreign,
            "audio": Path(src["audio_path"] or ""), "duration": (src["duration_ms"] or 0) / 1000,
            "caption": cut.get("caption", caption), "lyrics": cut.get("lyrics", lyrics), "title": src["title"],
            "has_score": bool(session_id and src["abc_path"]) and not text and not moved,
            "engine_settings": settings if session_id and isinstance(settings, dict) else None,
            "loras": {k: p[k] for k in ace_music_options.LORA_KEYS if made and isinstance(p.get(k), dict)},
            "hissyfilter": cut.get("hissyfilter", p.get("hissyfilter") if session_id else None),
            **({"voice": voice} if voice and made else {}),
            **({"style_ref": p["style_ref"]} if made and isinstance(p.get("style_ref"), dict) else {}),
            "cut": cut, **{k: v for k, v in cut.items() if k in ("seconds", "abc_prefix")}}


# ---- ACE Music's settings and a Retake
# The service resumes a version (Retake) only with the core loop depth and the LM precision it was made with
# (daemon check_model_settings): "Set the core loop depth to 2 before resuming this version", "Initialize the model at
# BF16 before resuming this version". A take keeps both in its params (engine_settings), and a retake starts the
# engine with them as overrides when the running one differs.
ACE_MUSIC_SETTING_KEYS = ("loop_depth", "lm")
# which `lm` choices run at a precision, the usual one first
# (mlx-int4 is Apple silicon's only one: a 4-bit take from either system resumes there on it, as far as the service lets)
_ACE_MUSIC_LMS_BY_PRECISION = {"BF16": ("transformers-bf16", "vllm-bf16"), "4-bit": ("vllm-int4", "mlx-int4"), "FP8": ("vllm-fp8",)}
_ACE_MUSIC_LM_NAMES = {"BF16": "Transformers BF16 or vLLM BF16", "4-bit": "vLLM INT4", "FP8": "vLLM FP8"}
_AM_DEPTH_ERROR = re.compile(r"Set the core loop depth to (\d+) before resuming this version")
_AM_PRECISION_ERROR = re.compile(r"Initialize the model at (\S+) before resuming this version")


def _ace_music_running_settings() -> dict[str, str]:
    """What the running ACE Music was started with: its saved settings then, with a retake's overrides on top."""
    return {**(manager.started_settings.get("ace_music") or {}), **(manager.started_overrides.get("ace_music") or {})}


def ace_music_take_settings(options: dict) -> dict[str, str]:
    """The engine settings a take is made with, kept in its params as engine_settings: loop_depth and lm as the engine
    was started, and the precision the service reports in the song's options (flash_precision)."""
    out = {k: v for k, v in _ace_music_running_settings().items() if k in ACE_MUSIC_SETTING_KEYS}
    depth = options.get("loop_depth")
    if isinstance(depth, int) and not isinstance(depth, bool):
        out["loop_depth"] = str(depth)
    precision = options.get("flash_precision")
    if isinstance(precision, str) and precision:
        out["flash_precision"] = precision
    elif out.get("lm"):
        out["flash_precision"] = engine_settings.lm_precision(out["lm"])
    return out


def ace_music_retake_needs(source: dict, current: dict[str, str], runtimes: list[str]) -> dict[str, str]:
    """The settings (loop_depth, lm) the source version must be resumed with. `source`: the take's engine_settings,
    or its song's options read from the service (loop_depth as a number, flash_precision). `current`: the settings
    the engine runs (or would start) with; an `lm` of the right precision is kept as it is."""
    depth = source.get("loop_depth")
    # the service's own rule: a version made before the depth could be chosen ran with two passes
    depth = str(depth) if depth not in (None, "") and not isinstance(depth, bool) else "2"
    if depth not in engine_settings.CHOICES["ace_music"]["loop_depth"]:
        raise JobError(f"this take was made with ACE Music's loop depth {depth}, which Remiqora cannot start it with")
    need = {"loop_depth": depth}
    precision = source.get("flash_precision")
    if not precision and source.get("lm"):
        precision = engine_settings.lm_precision(str(source["lm"]))
    if not precision:
        return need  # not known: the service answers for it
    running_lm = current.get("lm") or ""
    if running_lm and engine_settings.lm_precision(running_lm) == precision:
        need["lm"] = running_lm
        return need
    stored = source.get("lm")
    candidates = ([stored] if stored in engine_settings.CHOICES["ace_music"]["lm"]
                  and engine_settings.lm_precision(stored) == precision else [])
    candidates += [lm for lm in _ACE_MUSIC_LMS_BY_PRECISION.get(str(precision), ()) if lm not in candidates]
    pick = next((lm for lm in candidates if lm in runtimes), None)
    if pick is None:
        name = _ACE_MUSIC_LM_NAMES.get(str(precision), str(precision))
        raise JobError(f"this take was made with ACE Music's language model at {precision} ({name}), which cannot "
                       f"run here now: install it on the Models page to regenerate the take")
    need["lm"] = pick
    return need


def _ace_music_lora_need(loras: dict[str, Any]) -> dict[str, str]:
    """The start overrides of a take's LoRAs, saying "none" where none is wanted (ace_music_overrides)."""
    from .ace_music_options import LORA_KEYS, lora_overrides

    return {**dict.fromkeys(LORA_KEYS, ""), **lora_overrides(loras)}


def ace_music_overrides(need: dict[str, str], current: dict[str, str]) -> Optional[dict[str, str]]:
    """None when the engine as `current` already has what `need` asks for; else the start overrides for it (on top of
    the saved settings: {} when the saved ones are it)."""
    if all((current.get(k) or "") == v for k, v in need.items()):
        return None
    saved = engine_settings.get("ace_music")
    return {k: v for k, v in need.items() if (saved.get(k) or "") != v}


def ace_music_plain_error(text: str) -> str:
    """The service's refusals to resume a version made with other settings, as what to set back on the Models page."""
    m = _AM_DEPTH_ERROR.search(text)
    if m:
        return (f"this take was made with ACE Music's loop depth {m.group(1)}: set Loop depth back to {m.group(1)} "
                f"on the Models page to regenerate it")
    m = _AM_PRECISION_ERROR.search(text)
    if m:
        name = _ACE_MUSIC_LM_NAMES.get(m.group(1), m.group(1))
        return (f"this take was made with ACE Music's language model at {m.group(1)}: pick {name} on the Models page "
                f"to regenerate it")
    return text


async def ace_music_wait_ready(base: str, waiting: Callable[[], None], check: Callable[[], None] = lambda: None) -> None:
    """Waits until the service has its models loaded (readiness "ready"). `waiting` is called while it loads them,
    `check` before every question (it raises to give up)."""
    deadline = time.monotonic() + ACE_MUSIC_READY_S
    while True:
        _check_alive("ace_music")
        check()
        try:
            info = (await _call("GET", f"{base}/api/info")).json()
        except (httpx.HTTPError, JobError, ValueError):
            info = {}
        readiness = info.get("readiness") if isinstance(info, dict) else None
        if readiness == "ready":
            return
        if readiness == "failed":
            why = info.get("lora_error")
            raise JobError(f"ACE Music could not load the LoRA: {why}" if why
                           else "ACE Music could not load its models (see its service log)")
        if time.monotonic() > deadline:
            raise JobError("ACE Music did not finish loading its models")
        waiting()
        await asyncio.sleep(2.0)


def _store_sync(job_id: int, kwargs: dict[str, Any]) -> int:
    row = track_store.store_track(**kwargs)
    db.append_job_track(job_id, row["id"])
    return row["id"]


async def _store(job_id: int, **kwargs: Any) -> int:
    # The track and its link to the job are written together in the thread: a cancel or a shutdown that interrupts
    # the await cannot stop the thread, so a saved track is never left unlinked (recovery would make it again).
    return await asyncio.to_thread(_store_sync, job_id, kwargs)


# ---------------------------------------------------------------- the worker

class _Current:
    """The job the worker is on."""

    def __init__(self, row) -> None:
        self.id: int = row["id"]
        self.engine: str = row["engine"]
        self.task: Optional[asyncio.Task] = None
        self.cancel_requested = False
        self.engine_task_id: Optional[str] = None
        # engine | run | submitting | polling | saving: a cancel interrupts the task only where that is safe
        self.phase = "engine"


class GenQueue:
    def __init__(self) -> None:
        self._wake: Optional[asyncio.Event] = None
        self._worker: Optional[asyncio.Task] = None
        self._stopping = False
        self.current: Optional[_Current] = None
        # (LoRA path, adapter names) this queue last loaded on ACE-Step; see _apply_ace_lora
        self._ace_lora: Optional[tuple[str, frozenset]] = None

    # ---- lifecycle

    def start(self) -> None:
        if self._worker is not None:
            return
        self._stopping = False
        self._wake = asyncio.Event()
        recover()
        self._worker = asyncio.create_task(self._loop(), name="gen-queue")

    async def stop(self) -> None:
        """Before the engines are stopped: a running job stays 'running' in the database, so the next start puts it
        back into the queue (recover)."""
        self._stopping = True
        worker, self._worker = self._worker, None
        if worker is not None:
            worker.cancel()
            with contextlib.suppress(asyncio.CancelledError):
                await worker
        self.current = None

    def wake(self) -> None:
        if self._wake is not None:
            self._wake.set()

    def running_engine(self) -> Optional[str]:
        """The engine of the job being generated now (also while its engine starts), or None."""
        return self.current.engine if self.current is not None else None

    @staticmethod
    def gpu_borrowed() -> bool:
        """SheetSage2 has the GPU for a transcription now (gpu_borrow)."""
        return gpu_borrow.locked()

    async def _loop(self) -> None:
        while True:
            self._wake.clear()
            row = db.next_queued_job()
            if row is None:
                await self._wake.wait()
                continue
            try:
                await self._run_one(row)
            except asyncio.CancelledError:
                raise
            except Exception as exc:  # noqa: BLE001 - the worker must keep running
                log.exception("generation job %s: internal error", row["id"])
                with contextlib.suppress(Exception):
                    db.finish_job(row["id"], "failed", f"internal error: {_text_error(exc)}")
                    remove_ref(row["id"])
                self.current = None

    async def _run_one(self, row) -> None:
        # A transcription has the GPU: the job waits, still queued (a cancel ends it as such), until it is given back.
        # Nothing awaits between the release and self.current below, so the transcribe route cannot take it again.
        if gpu_borrow.locked():
            async with gpu_borrow:
                pass
        if not db.mark_job_running(row["id"]):
            return
        cur = self.current = _Current(row)
        cur.task = asyncio.create_task(self._execute(cur, db.get_job(cur.id)), name=f"gen-job-{cur.id}")
        status, error = "done", None
        try:
            # a runner returns a note for a take that is done but not complete (some audio missing)
            error = await cur.task
        except asyncio.CancelledError:
            if self._stopping:
                raise
            status = "cancelled"
        except JobCancelled:
            status = "cancelled"
        except JobError as exc:
            status, error = "failed", _text_error(exc)
        except Exception as exc:  # noqa: BLE001 - any failure is shown on the take
            log.exception("generation job %s failed", cur.id)
            status, error = "failed", _engine_stopped(cur.engine) or _text_error(exc)
        if status == "failed" and cur.cancel_requested:
            status, error = "cancelled", None
        db.finish_job(cur.id, status, error)
        remove_ref(cur.id)
        self.current = None
        log.info("generation job %s (%s): %s%s", cur.id, cur.engine, status, f" - {error}" if error else "")
        _song_cover_safely(cur.id)

    async def _execute(self, cur: _Current, row) -> Optional[str]:
        request = json.loads(row["request_json"] or "{}")
        save = json.loads(row["save_json"] or "{}")
        # ACE Music's runner starts its engine itself once the song's score is ready: a cover of a track without notes
        # first borrows the GPU for SheetSage2, which would stop an ACE Music started here only to start it again.
        # ACE-Step started for this job starts with the DiT the job asks for, not the saved one and a swap after
        if cur.engine != "ace_music":
            await self._ensure_engine(cur, _ace_start_overrides(request) if cur.engine == "ace_step" else None)
        self._check_cancel(cur)
        cur.phase = "run"
        return await _RUNNERS[cur.engine](self, cur, row, request, save)

    async def _ensure_engine(self, cur: _Current, overrides: Optional[dict[str, str]] = None) -> None:
        engine = cur.engine
        rs = manager.state.models[engine]
        if rs.status == ModelStatus.RUNNING:
            return
        missing = _installed_error(engine)
        if missing:
            raise JobError(missing)
        db.update_job(cur.id, stage="starting engine", progress=None)
        try:
            # Shielded: cancelling a start half way would leave a process the manager does not know about.
            # A shutdown cancels the start through manager.stop_all() instead.
            await asyncio.shield(manager.switch_to(engine, overrides))
        except StartCancelled as exc:
            raise JobError("the engine start was cancelled") from exc
        except asyncio.CancelledError:
            raise
        except Exception as exc:  # noqa: BLE001 - the start failed; the manager has the reason
            raise JobError(rs.error_message or _text_error(exc)) from exc

    @staticmethod
    def _check_cancel(cur: _Current) -> None:
        if cur.cancel_requested:
            raise JobCancelled()

    # ---- cancel

    async def cancel(self, job_id: int) -> Optional[Any]:
        """Returns the job row after the request, None when there is no such job."""
        row = db.get_job(job_id)
        if row is None:
            return None
        if row["status"] == "queued":
            if db.cancel_queued_job(job_id):
                remove_ref(job_id)
                # the last unfinished seed of a YuE2 song: the takes made so far still get their cover
                _song_cover_safely(job_id)
        elif row["status"] == "running":
            db.update_job(job_id, cancel_requested=1)
            cur = self.current
            if cur is not None and cur.id == job_id:
                cur.cancel_requested = True
                if cur.engine_task_id:
                    await self._engine_cancel(cur)
                elif cur.phase in ("engine", "run") and cur.task is not None:
                    cur.task.cancel()
                # submitting / saving: the runner sees the flag at its next step
            else:
                # Running in the database but not on the worker (cannot normally happen): end it.
                db.finish_job(job_id, "cancelled")
                remove_ref(job_id)
        return db.get_job(job_id)

    async def _engine_cancel(self, cur: _Current) -> None:
        try:
            if cur.engine == "ace_step":
                await _call("POST", f"{MODELS['ace_step'].proxy_target}/cancel_task", json={"task_id": cur.engine_task_id})
            elif cur.engine == "stable_audio":
                await _call("POST", f"{MODELS['stable_audio'].proxy_target}/v1/jobs/{cur.engine_task_id}/cancel", json={})
            elif cur.engine == COVER_ENGINE:
                await _call("POST", f"{MODELS[COVER_ENGINE].proxy_target}/sdcpp/v1/jobs/{cur.engine_task_id}/cancel", json={})
            elif cur.engine == "ace_music":
                # "stop" ends the song and keeps what was made; the runner sees the flag and saves nothing
                await _call("POST", f"{MODELS['ace_music'].proxy_target}/api/sessions/{cur.engine_task_id}/stop", json={})
        except Exception as exc:  # noqa: BLE001 - the poll reports the final state either way
            log.warning("cancel of %s task %s failed: %s", cur.engine, cur.engine_task_id, exc)

    # ---- runners

    async def _run_yue2(self, cur: _Current, row, request: dict, save: dict) -> None:
        """api/yue2.ts generateTrack: load with the precision's session options, then one long /v1/tasks/run."""
        base = MODELS["yue2"].proxy_target
        req = dict(request)
        precision = req.pop("precision", None) or "q8_0"
        if precision not in YUE2_PRECISIONS:
            raise JobError(f"unknown YuE2 precision '{precision}'")
        # "Continue the song": the backend's own fields, never sent to the engine
        continue_from = req.pop("continue_from", None)
        continue_seconds = req.pop("continue_seconds", None)
        # an instrumental: YuE2 loaded with the instrumental adapter (also the backend's own field)
        instrumental = req.pop("instrumental", None) is True
        options = dict(req.get("options") or {})
        params = dict(save.get("params") or {"precision": precision})
        source = _continue_source(continue_from) if continue_from is not None else None
        # a continuation of an instrumental is one too, whatever the request says
        instrumental = instrumental or (source is not None and source[2])
        lora = None
        lyrics_sent = None
        if instrumental:
            lora = _instrumental_lora()
            # the adapter is made for the full plan and writes it itself: a score from the form is a song's, and its
            # vocal line is sung (a continuation gets its take's own score below). Only section tags as the lyrics.
            options["cot"] = "full"
            options.pop("abc", None)
            options.pop("abc_file", None)
            if isinstance(options.get("style"), str):
                options["style"] = instrumental_style(options["style"]) or options["style"]
            req["lyrics"] = lyrics_sent = instrumental_structure(req.get("lyrics") or "")
            params.update(instrumental=True, cot="full", lyrics=lyrics_sent)
        if source is not None:
            tokens, source_abc, _ = source
            options = continuation_options(options, tokens, source_abc, continue_seconds or CONTINUE_DEFAULT_S)
            params["continues"] = int(continue_from)
            params["continue_seconds"] = continue_seconds or CONTINUE_DEFAULT_S
            params["cot"] = options.get("cot", "off")
        # every take keeps its tokens, so it can be continued later (the result carries a `semantic` artifact)
        options["export_semantic"] = "true"
        req["options"] = options
        spec = yue2_specs()["yue2"]
        # on a small card also the options that lower its peak (nvidia-smi may be asked, so not on the event loop)
        session = {**yue2_session_options(precision, lora), **await asyncio.to_thread(yue2_memory.session_options)}
        started = time.monotonic()
        db.update_job(cur.id, stage="loading model")
        await _call("POST", f"{base}/v1/models/load", json={
            "id": spec["id"],
            "path": spec["path"],
            "family": spec["family"],
            "task": spec["task"],
            "mode": spec["mode"],
            **({"model_spec_override": spec["model_spec_override"]} if spec.get("model_spec_override") else {}),
            "load_options": {},
            "session_options": session,
        })
        db.update_job(cur.id, stage="generating")
        result = (await _call("POST", f"{base}/v1/tasks/run", json={"model": spec["id"], "request": req})).json()
        if not isinstance(result, dict) or not isinstance(result.get("audio"), str):
            raise JobError("the server returned no audio")
        timing = result.get("timing") or {}
        wall_ms = timing.get("wall_ms")
        if wall_ms is None:
            wall_ms = (time.monotonic() - started) * 1000
        try:
            audio = base64.b64decode(result["audio"])
        except ValueError as exc:
            raise JobError("the server returned unreadable audio") from exc
        cur.phase = "saving"
        await _store(
            cur.id,
            model="yue2",
            title=save.get("title") or "",
            # an instrumental keeps the structure the engine was given
            lyrics=lyrics_sent if lyrics_sent is not None else save.get("lyrics", req.get("lyrics") or ""),
            seed=req.get("seed"),
            duration_ms=timing.get("audio_duration_ms"),
            wall_ms=wall_ms,
            params=params,
            audio=audio,
            ext="wav",
            # a continuation is given its source's score, which the engine does not echo back: kept with the new take
            # too, so it can be continued in the same melody again
            abc=abc_from_result(result) or (options.get("abc") if continue_from is not None else None) or None,
            semantic=semantic_from_result(result),
        )

    @staticmethod
    async def _ace_lora_status(base: str) -> Optional[dict]:
        """GET /v1/lora/status, or None when it cannot be read."""
        try:
            data = _ace_unwrap((await _call("GET", f"{base}/v1/lora/status")).json())
        except Exception:  # noqa: BLE001 - the caller then unloads to be safe
            return None
        return data if isinstance(data, dict) else None

    @staticmethod
    def _ace_lora_names(status: dict) -> frozenset:
        # `scales` holds the adapter names as loaded; `adapters` can be a synthetic "default" (LoKr)
        scales = status.get("scales")
        return frozenset(scales) if isinstance(scales, dict) else frozenset()

    async def _apply_ace_lora(self, base: str, lora: Optional[dict]) -> None:
        """Puts the job's LoRA on the engine, or none. ACE-Step answers "Adapter name already in use" to a second load
        of the same adapter and stacks a different one on top of the first, so the LoRA we loaded last stays (only
        its scale is set) and anything else is unloaded first. The status has no paths: which LoRA is on is
        remembered here, and checked against the adapter names the engine reports (an engine restart drops it)."""
        wanted = str(lora["path"]) if lora and lora.get("path") else None
        status = await self._ace_lora_status(base)
        loaded = status is None or bool(status.get("lora_loaded"))
        same = (wanted is not None and status is not None and loaded and self._ace_lora is not None
                and self._ace_lora == (wanted, self._ace_lora_names(status)))
        if not same:
            if loaded:
                self._ace_lora = None
                try:
                    _ace_unwrap((await _call("POST", f"{base}/v1/lora/unload", json={})).json())
                except Exception as exc:  # noqa: BLE001
                    if status is not None:  # it is on and stays on: the take would carry the wrong style
                        raise JobError(f"the LoRA on ACE-Step could not be unloaded: {_text_error(exc)}") from exc
            if wanted is None:
                return
            body_name = {"adapter_name": lora["name"]} if lora.get("name") else {}
            last: Optional[Exception] = None
            for candidate in (wanted, f"{wanted}/adapter", f"{wanted}/adapter/adapter"):
                try:
                    _ace_unwrap((await _call("POST", f"{base}/v1/lora/load", json={"lora_path": candidate, **body_name})).json())
                    last = None
                    break
                except Exception as exc:  # noqa: BLE001 - try the next nesting
                    last = exc
            if last is not None:
                raise JobError(f"the LoRA could not be loaded: {_text_error(last)}")
            after = await self._ace_lora_status(base)
            names = self._ace_lora_names(after) if after is not None else frozenset()
            self._ace_lora = (wanted, names) if names else None
        if lora.get("scale") is not None:
            try:
                scale = min(1.0, max(0.0, float(lora["scale"])))  # the engine takes 0..1 only
            except (TypeError, ValueError):
                scale = 1.0
            _ace_unwrap((await _call("POST", f"{base}/v1/lora/scale", json={"scale": scale})).json())

    @staticmethod
    async def _ace_primary_dit(base: str) -> Optional[str]:
        """The DiT ACE-Step holds now (GET /v1/models, the default one), or None when it cannot be read."""
        try:
            data = _ace_unwrap((await _call("GET", f"{base}/v1/models")).json())
        except Exception:  # noqa: BLE001 - unknown: the caller decides on the safe side
            return None
        models = data.get("models") if isinstance(data, dict) else None
        for m in models or []:
            if isinstance(m, dict) and m.get("is_default") and m.get("name"):
                return str(m["name"])
        return None

    async def _ensure_ace_dit(self, cur: _Current, base: str, request: dict) -> None:
        """An XL DiT asked for (or held) while ACE-Step holds another one: the engine starts again with it.
        ACE-Step swaps a requested model in place, but an XL swap leaves the old model's memory taken: two XL models
        do not fit on 16 GB, Windows spills the rest into shared memory and a diffusion step takes 90 s instead of 1
        (seen 2026-12-09, xl-base -> xl-sft). Swaps between the small DiTs stay in place: they fit, and the editor's
        AI parts switch between turbo and base often."""
        wanted = _ace_dit_wanted(request)
        saved = engine_settings.get("ace_step")["dit_model"]
        if wanted is None:
            # A job that names no DiT runs on the saved one. An earlier job may have started ACE-Step with its own
            # (an override, kept in manager.started_overrides): the XL rule below brings the saved one back by a
            # restart, a small DiT is swapped in place by naming it in the request.
            override = (manager.started_overrides.get("ace_step") or {}).get("dit_model")
            if not override or override == saved:
                return  # started with the saved DiT: ACE-Step answers for it as before
            if not (engine_settings.is_ace_xl(override) or engine_settings.is_ace_xl(saved)):
                if saved in engine_settings.ACE_DITS and engine_settings.ace_checkpoint_ready(saved):
                    request["model"] = saved
                return
            current = override
            log.info("generation job %s: ACE-Step restarts with the saved %s (started with %s for an earlier job)",
                     cur.id, saved, override)
        else:
            # what ACE-Step holds; when it cannot say, what the manager started it with
            current = await self._ace_primary_dit(base) or {
                **(manager.started_settings.get("ace_step") or {}),
                **(manager.started_overrides.get("ace_step") or {})}.get("dit_model")
            if current == wanted:
                return
            if not (engine_settings.is_ace_xl(wanted) or (current is not None and engine_settings.is_ace_xl(current))):
                return
            log.info("generation job %s: ACE-Step restarts with %s (holds %s)", cur.id, wanted, current or "unknown")
        db.update_job(cur.id, stage="loading model", progress=None)
        cur.phase = "engine"
        try:
            # shielded for the same reason as _ensure_engine: a start cancelled half way leaves unknown processes.
            # The saved DiT needs no override (the engine then runs on its saved settings again).
            overrides = {} if wanted is None or wanted == saved else {"dit_model": wanted}
            await asyncio.shield(manager.restart("ace_step", overrides))
        except StartCancelled as exc:
            raise JobError("the engine start was cancelled") from exc
        except asyncio.CancelledError:
            raise
        except Exception as exc:  # noqa: BLE001 - the restart failed; the manager has the reason
            raise JobError(manager.state.models["ace_step"].error_message or _text_error(exc)) from exc
        cur.phase = "run"
        # a restart drops the LoRA the engine had
        self._ace_lora = None
        self._check_cancel(cur)

    async def _run_ace(self, cur: _Current, row, request: dict, save: dict) -> None:
        """api/aceStep.ts releaseTask + the store's poll (query_result) and _persistJob."""
        base = MODELS["ace_step"].proxy_target
        await self._ensure_ace_dit(cur, base, request)
        request = {**request, **ace_step_plan.sampling_defaults(request)}
        # A job without a LoRA (no key: the Idea page) gets none either, not what an earlier job left on the engine.
        if (save.get("lora") or {}).get("path"):
            db.update_job(cur.id, stage="loading LoRA")
        await self._apply_ace_lora(base, save.get("lora"))
        self._check_cancel(cur)
        cur.phase = "submitting"
        ref = Path(row["ref_path"]) if row["ref_path"] else None
        if ref is not None and ref.is_file():
            # track_classes is a list: one field per class (see _form_fields)
            fields = _form_fields(request)
            fields.append(("ctx_audio", (ref.name, ref.read_bytes(), "application/octet-stream")))
            resp = await _call("POST", f"{base}/release_task", files=fields)
        else:
            resp = await _call("POST", f"{base}/release_task", json=request)
        data = _ace_unwrap(resp.json())
        task_id = data.get("task_id") if isinstance(data, dict) else None
        if not task_id:
            raise JobError("ACE-Step did not return a task id")
        cur.engine_task_id = str(task_id)
        db.update_job(cur.id, engine_task_id=cur.engine_task_id, stage="queued", progress=0.0)
        cur.phase = "polling"
        if cur.cancel_requested:
            await self._engine_cancel(cur)
        released = time.monotonic()
        while True:
            await asyncio.sleep(ACE_POLL_S)
            _check_alive("ace_step")
            try:
                entries = _ace_unwrap((await _call("POST", f"{base}/query_result", json={"task_id_list": [cur.engine_task_id]})).json())
            except (httpx.HTTPError, JobError, ValueError):
                continue  # the page ignored a failed poll too
            entry = next((e for e in entries or [] if isinstance(e, dict) and str(e.get("task_id")) == cur.engine_task_id), None)
            parsed: list = []
            if entry is not None:
                try:
                    parsed = json.loads(entry.get("result") or "[]")
                except (TypeError, ValueError):
                    parsed = []
            if not isinstance(parsed, list):
                parsed = []
            first = parsed[0] if parsed and isinstance(parsed[0], dict) else {}
            status = entry.get("status") if entry is not None else None
            if status == 1:
                break
            if status == 2:
                if first.get("error") == "Cancelled by user":
                    raise JobCancelled()
                raise JobError(first.get("error") or "unknown error")
            if not first.get("stage") and time.monotonic() - released > ACE_STALE_S:
                raise JobError("ACE-Step no longer knows this task (was it restarted?)")
            progress = first.get("progress")
            db.update_job(cur.id, stage=first.get("stage") or "queued", progress=float(progress) if isinstance(progress, (int, float)) else 0.0)
        # the engine task is over: a cancel from here on (downloading / saving) must not be sent to ACE-Step for it
        cur.engine_task_id = None

        takes = [p for p in parsed if isinstance(p, dict) and p.get("file")]
        files = [p["file"] for p in takes]
        if not files:
            raise JobError("the server returned no audio")
        # Every entry carries the batch's seeds as "s1,s2,...", in the order of the files.
        seeds = [_int_or_none(s) for s in str(takes[0].get("seed_value") or "").split(",")]
        duration = (first.get("metas") or {}).get("duration")
        ext = request.get("audio_format") or "mp3"
        titles = save.get("titles") or []
        cur.phase = "saving"
        db.update_job(cur.id, stage="saving", progress=1.0)
        for i, file in enumerate(files):
            url = f"{base}{file if str(file).startswith('/') else '/' + str(file)}"
            audio = (await _call("GET", url)).content
            title = (titles[i] if i < len(titles) and titles[i] else save.get("title")) or ""
            lyrics = save.get("lyrics", request.get("lyrics") or "")
            params = dict(save.get("params") or {"model": request.get("model"), "audio_format": ext})
            if request.get("sample_mode"):
                # "Describe the music": ACE-Step wrote the style (caption) and the lyrics itself. Keep them, so the
                # take can be reused and its cover is drawn from that English style, and name the take by its
                # hook rather than by the start of the user's description.
                gen_caption = str(takes[i].get("prompt") or "").strip()
                gen_lyrics = str(takes[i].get("lyrics") or "").strip()
                if gen_caption:
                    params["prompt"] = gen_caption
                if gen_lyrics:
                    params["lyrics"] = gen_lyrics
                    lyrics = gen_lyrics
                    title = song_title.hook_title(gen_lyrics) or title
                metas = takes[i].get("metas") or {}
                for key in ("bpm", "keyscale", "timesignature"):
                    if metas.get(key) not in (None, "", "N/A"):
                        params.setdefault(key, metas[key])
            await _store(
                cur.id,
                model="ace_step",
                title=title,
                lyrics=lyrics,
                seed=seeds[i] if i < len(seeds) else None,
                duration_ms=duration * 1000 if isinstance(duration, (int, float)) else None,
                wall_ms=None,
                params=params,
                audio=audio,
                ext=ext,
            )

    async def _run_sa3(self, cur: _Current, row, request: dict, save: dict) -> Optional[str]:
        """api/stableAudio.ts submitJob + the store's poll (/v1/jobs/query) and _persist.

        The server draws a whole batch from one seed (one noise tensor for [batch, ...]), so variant 2 and on could
        not be made again from the seed they would be saved with. A batch therefore runs as one engine job per
        variant with seeds seed, seed+1, ... (a random seed is drawn here first), and each take keeps its own seed.
        Each variant is saved as soon as it is done, so a cancel keeps the finished ones."""
        base = MODELS["stable_audio"].proxy_target
        takes = max(1, int(row["takes"] or 1))
        params = save.get("params") or {}
        titles = save.get("titles") or []
        prompts = save.get("prompts") or []
        if not (isinstance(prompts, list) and len(prompts) == takes):
            prompts = []
        req_prompt = request.get("prompt")
        ref = Path(row["ref_path"]) if row["ref_path"] else None
        ref_bytes = ref.read_bytes() if ref is not None and ref.is_file() else None
        base_seed = _int_or_none(request.get("seed"))
        if takes > 1 and (base_seed is None or base_seed < 0):
            base_seed = random.randint(0, 2**31 - 1 - takes)

        def own(value: Any, i: int) -> Any:
            # one text per variant -> the variant's own; one text for the whole batch stays as it is
            return [value[i]] if isinstance(value, list) and len(value) == takes else value

        missing = 0
        for i in range(takes):
            self._check_cancel(cur)
            if takes > 1:
                variant = {**request, "batch_size": 1, "seed": base_seed + i,
                           "prompt": own(req_prompt, i), "negative_prompt": own(request.get("negative_prompt"), i)}
            else:
                variant = request
            fields = _form_fields(variant)
            if ref_bytes is not None:
                fields.append(("audio", ("context.wav", ref_bytes, "audio/wav")))
            started = time.monotonic()
            st = await self._sa3_job(cur, base, fields, i, takes)
            wall_ms = round((time.monotonic() - started) * 1000)
            files = st.get("files") or []
            durations = st.get("durations") or []
            seed = st.get("seed") if isinstance(st.get("seed"), int) else _int_or_none(variant.get("seed"))
            file = files[0] if files else None
            if not file:
                missing += 1
                continue
            if prompts:
                text = prompts[i]
            elif isinstance(params.get("prompt"), str):
                text = params["prompt"]
            elif isinstance(req_prompt, list):
                text = req_prompt[i] if i < len(req_prompt) else ""
            else:
                text = req_prompt or ""
            duration = durations[0] if durations else None
            cur.phase = "saving"
            db.update_job(cur.id, stage="saving", progress=(i + 1) / takes)
            audio = (await _call("GET", f"{base}{file if str(file).startswith('/') else '/' + str(file)}")).content
            await _store(
                cur.id,
                model="stable_audio",
                title=(titles[i] if i < len(titles) and titles[i] else None) or save.get("title") or text,
                lyrics="",
                seed=seed,
                duration_ms=round(duration * 1000) if isinstance(duration, (int, float)) else None,
                wall_ms=wall_ms,
                params={**params, "prompt": text, "seed": seed, "index": i},
                audio=audio,
                ext="wav",
            )
        if missing == takes:
            raise JobError("the server returned no audio")
        return f"{missing} of {takes} takes came back without audio" if missing else None

    async def _sa3_job(self, cur: _Current, base: str, fields: list, index: int, count: int) -> dict:
        """Submits one Stable Audio job and polls it to its end; returns its final state. Progress is this
        variant's share of the whole batch."""
        cur.phase = "submitting"
        created = (await _call("POST", f"{base}/v1/jobs", files=fields)).json()
        task_id = created.get("job_id") if isinstance(created, dict) else None
        if not task_id:
            raise JobError("Stable Audio did not return a job id")
        cur.engine_task_id = str(task_id)
        db.update_job(cur.id, engine_task_id=cur.engine_task_id, stage="queued", progress=index / count)
        cur.phase = "polling"
        if cur.cancel_requested:
            await self._engine_cancel(cur)
        last_seen = time.monotonic()
        while True:
            await asyncio.sleep(SA3_POLL_S)
            _check_alive("stable_audio")
            try:
                states = (await _call("POST", f"{base}/v1/jobs/query", json={"ids": [cur.engine_task_id]})).json()
            except (httpx.HTTPError, JobError, ValueError):
                continue
            st = next((s for s in states or [] if isinstance(s, dict) and str(s.get("job_id")) == cur.engine_task_id), None)
            if st is None:
                if time.monotonic() - last_seen > SA3_MISSING_S:
                    raise JobError("Stable Audio no longer knows this job (was it restarted?)")
                continue
            last_seen = time.monotonic()
            status = st.get("status")
            if status in ("queued", "running"):
                progress = st.get("progress")
                share = (progress / 100) if isinstance(progress, (int, float)) else 0.0
                db.update_job(cur.id, stage=st.get("stage") or status, progress=(index + share) / count)
                continue
            if status == "cancelled":
                raise JobCancelled()
            if status != "done":
                raise JobError(st.get("error") or "the server returned no audio")
            # finished: a cancel from here on reaches the runner through its flag, not this engine job
            cur.engine_task_id = None
            return st

    async def _run_ace_music(self, cur: _Current, row, request: dict, save: dict) -> Optional[str]:
        """ACE Music V1 Flash: one service song per take, seeds seed, seed+1, ... (a random seed is drawn first), each
        saved as soon as it is complete, so a cancel keeps the finished ones.

        Besides a plain song the request may carry `score` (follow this ABC), `cover_of` (a library track: its score,
        or a SheetSage2 transcription of its audio, becomes the score) or `retake` ({track_id, seconds | abc_prefix}:
        keep the start of an ACE Music take and write the rest again). A take with a score keeps it as its notes.
        `voice` ({track_id, start?, lyrics?}) has that track's singer sing the song (app/ace_music_voice.py), `style`
        ({track_id, start?, slot, turn}) has it sound like that track, and `remix_of` is a cover whose style stays as
        described. A retake may also edit the song or render it again, and start from any track of the library
        (app/ace_music_options.py). `save.dit_lora` and `save.lm_lora` ({path, scale, name}) start the engine with that
        LoRA for its audio model and its language model."""
        from . import ace_music_level, ace_music_options, ace_music_voice  # here, not at the top: they use this module

        base = MODELS["ace_music"].proxy_target
        takes = max(1, int(row["takes"] or 1))
        params = dict(save.get("params") or {})
        titles = save.get("titles") or []
        body = {k: request[k] for k in ACE_MUSIC_FIELDS if request.get(k) not in (None, "")}
        retake = request.get("retake") if isinstance(request.get("retake"), dict) else None
        cover_of = _int_or_none(request.get("cover_of") if request.get("cover_of") is not None else save.get("cover_of"))
        remix_of = _int_or_none(request.get("remix_of"))
        source = None
        loras = {k: save[k] for k in ace_music_options.LORA_KEYS if isinstance(save.get(k), dict)}
        # the singer of the takes: what is asked, then what the engine made of it (kept in their params). Never the
        # engine's own song id: it names nothing outside this engine's library.
        voice = request.get("voice") if isinstance(request.get("voice"), dict) else None
        style = request.get("style") if isinstance(request.get("style"), dict) else None
        for key in ("voice", "style_ref", *ace_music_options.LORA_KEYS, "score_tempo"):
            params.pop(key, None)
        # the length of the track a cover follows: a score moved in tempo takes the song's length with it from there
        original: Optional[float] = None
        if voice is not None:
            try:
                ace_music_voice.check_song(request, save)
            except ValueError as exc:
                raise JobError(str(exc)) from exc
        if retake is not None:
            source = _ace_music_retake_source(retake)
            params.update(retake_of=source["track_id"])
            # the engine copies the clip with the version it starts from, and goes on from the music of a file: the singer stays
            for key in ("voice", "style_ref"):
                if source.get(key):
                    params[key] = source[key]
            # the service continues a song only with the LoRAs it was made with
            loras = {**source["loras"], **loras} if source["upload"] else source["loras"]
        else:
            if remix_of is not None or cover_of is not None:
                src = db.get_track(remix_of if remix_of is not None else cover_of)
                if src is None or src["deleted_at"] is not None:
                    raise JobError(f"the track to {'remix' if remix_of is not None else 'cover'} is gone")
                body["score"] = await self._ace_music_cover_score(cur, src)
                original = round((src["duration_ms"] or 0) / 1000, 2) or None
                body.setdefault("duration", original)
                if not body.get("duration"):
                    body.pop("duration", None)
                if not str(body.get("lyrics") or "").strip() and (src["lyrics"] or "").strip():
                    body["lyrics"] = src["lyrics"]
                params.update({"remix_of": remix_of} if remix_of is not None else {"cover_of": cover_of})
            if not str(body.get("caption") or "").strip():
                raise JobError("the style description is empty")
        if body.get("score"):
            body["score"] = _clean_abc(body["score"])
        base_seed = _int_or_none(request.get("seed"))
        if base_seed is None or base_seed < 0:
            base_seed = random.randint(0, 2**31 - 1 - takes)
        for lora in loras.values():
            if not Path(str(lora.get("path") or "")).exists():
                raise JobError(f"the LoRA {lora.get('name') or ''} is not at {lora.get('path')} any more".replace("  ", " "))
        params.update(loras)
        # what the takes are saved with: the settings as the form gave them, before they are put in the engine's words
        sent = {k: v for k, v in body.items() if k != "score"}
        tempo: Optional[float] = None  # of the score a cover moves, when it moves it
        if source is not None:
            sent.pop("hissyfilter", None)
            if source["hissyfilter"] is not None:
                sent["hissyfilter"] = source["hissyfilter"]
        await self._ace_music_engine(cur, base, source, loras)
        if source is not None:
            # an older service ignores what it does not know and would make another song than asked
            if source.get("voice"):
                await ace_music_voice.check_engine(base)
            if source["edit"]:
                await ace_music_voice.check_engine(base, ace_music_options.edit_features(source["cut"])[0])
        else:
            tempo = await self._ace_music_words(base, body, original, remix_of is not None)
        if source is not None and source["upload"]:
            def preparing(step: str, share: Optional[float]) -> None:
                db.update_job(cur.id, stage=ace_music_voice.STAGES["edit"][step], progress=share)

            source["session_id"] = (await ace_music_voice.prepare(base, {"track_id": source["track_id"]}, preparing, "edit"))["song_id"]
            self._check_cancel(cur)
        if voice is not None:
            def report(step: str, share: Optional[float]) -> None:
                db.update_job(cur.id, stage=ace_music_voice.JOB_STAGES[step], progress=share)

            singer = await ace_music_voice.prepare(base, voice, report)
            self._check_cancel(cur)
            body["voice"] = singer["song_id"]
            params["voice"] = singer["voice"]
        if style is not None:
            def styling(step: str, share: Optional[float]) -> None:
                db.update_job(cur.id, stage=ace_music_voice.STAGES["style"][step], progress=share)

            sound = await ace_music_voice.prepare(base, style, styling, "style")
            self._check_cancel(cur)
            slot, turn = style.get("slot") is not False, style.get("turn") is True
            body.update(style=sound["song_id"], style_slot=slot, style_turn=turn)
            # style_ref, not style: a take's `style` is the text it was described with, on every engine
            params["style_ref"] = {**sound["style"], "slot": slot, "turn": turn}
        # what the takes were made by, for a recipe given away (app/recipes.py)
        engine_version = ".".join(map(str, features.ace_music_version()))
        missing = 0
        for i in range(takes):
            self._check_cancel(cur)
            seed = base_seed + i
            started = time.monotonic()
            if source is not None:
                try:
                    st, metadata, samples = await self._ace_music_song(
                        cur, base, f"/api/sessions/{source['session_id']}/retake", {**source["cut"], "seed": seed}, i, takes, 0.0)
                except JobError as exc:
                    raise JobError(ace_music_plain_error(_text_error(exc))) from exc
            else:
                song = {**body, "seed": seed}
                st, metadata, samples = await self._ace_music_song(
                    cur, base, "/api/sessions", song, i, takes, float(song.get("duration") or 0))
            wall_ms = round((time.monotonic() - started) * 1000)
            options = st.get("options") or {}
            seed = options.get("seed", seed)
            if tempo is not None and original is not None:
                # the length the engine made of the original's, and how much faster it plays
                speed = body.get("score_speed")
                length = number_of(options.get("duration")) or (round(original / speed, 2) if speed else None)
                if length:
                    sent["duration"] = length
                    params["score_tempo"] = {"source_bpm": tempo, "speed": round(speed or original / length, 4)}
            cur.phase = "saving"
            db.update_job(cur.id, stage="saving", progress=(i + 1) / takes)
            try:
                audio = (await _call("GET", f"{base}/api/sessions/{st['id']}/flac")).content
            except JobError:
                missing += 1
                continue
            level: dict[str, float] = {}
            # all of a new render is the engine's own; a variation starts from the audio of the song
            if source is not None and source["foreign"] and not (
                    source["cut"].get("rerender") and source["cut"].get("strength") in (None, 1)):
                audio, level["level_db"] = await ace_music_level.fit(
                    audio, source["audio"], source["cut"], source["duration"], samples / ACE_MUSIC_SR if samples else 0)
            abc = None
            # a song with a singer by reference has no score to read (the engine keeps it to itself, as it covers the
            # clip too), and asking for one would have it transcribed
            if not params.get("voice") and (source["has_score"] if source is not None and (source["edit"] or source["upload"]) else
                    options.get("abc") or options.get("score") or body.get("abc") or body.get("score") or (
                    source is not None and source.get("has_score"))):
                with contextlib.suppress(Exception):
                    sc = (await _call("POST", f"{base}/api/sessions/{st['id']}/score", json={})).json()
                    abc = _clean_abc(sc.get("abc") or "") or None
            caption = source["caption"] if source is not None else body["caption"]
            lyrics = source["lyrics"] if source is not None else (body.get("lyrics") or "")
            await _store(
                cur.id,
                model="ace_music",
                title=(titles[i] if i < len(titles) and titles[i] else None) or save.get("title")
                or (source["title"] if source is not None else None) or caption,
                lyrics=lyrics,
                seed=seed if isinstance(seed, int) else None,
                duration_ms=round(samples / ACE_MUSIC_SR * 1000) if samples else None,
                wall_ms=wall_ms,
                params={**params, **sent, "caption": caption, "lyrics": lyrics, "seed": seed, "index": i,
                        "plan": metadata, "session_id": st["id"], "abc": bool(abc),
                        "engine_settings": ace_music_take_settings(options), **level,
                        **({"engine_version": engine_version} if engine_version else {}),
                        **({"retake": {k: v for k, v in source["cut"].items() if k in ace_music_options.CUT_KEYS}}
                           if source is not None else {})},
                audio=audio,
                ext="flac",
                abc=abc,
            )
        if missing == takes:
            raise JobError("the service returned no audio")
        return f"{missing} of {takes} takes came back without audio" if missing else None

    async def _ace_music_words(self, base: str, body: dict, original: Optional[float], remix: bool) -> Optional[float]:
        """Puts a new song's request in the words of the running service. JobError when it is too old for them.
        Returns the score's own tempo when the engine is to move it.

        * lock_caption (a patch of 0.1.1) became plan_caption: the model still writes its own plan first, with a tempo
          and key that fit its own description, then the given text takes the description's place and is followed.
        * The tempo of a cover: 0.4.3 moves the score to `bpm`, but not the length of the song. As score_speed with the
          length of the original both move. Not as score_bpm: that keeps the melody at the pace nearest to its own, so
          80 on a song at 120 plays it at 160 counted in half, faster and shorter."""
        from . import ace_music_options, ace_music_voice

        fresh = ("plan" if body.get("plan_caption") or body.get("language") else
                 "cover_options" if any(body.get(k) is not None for k in ace_music_options.SCORE_OPTIONS) else
                 "hissyfilter" if body.get("hissyfilter") else "remix" if remix else None)
        moved = any(body.get(k) is not None for k in ("score_bpm", "score_speed"))
        bpm = number_of(body.get("bpm")) if original is not None else None
        if fresh is None and bpm is None and "lock_caption" not in body:
            return None
        version = await ace_music_voice.engine_version(base)
        if fresh is not None and version < features.ACE_MUSIC_VOICE_VERSION:
            raise JobError(features.ace_music_reason_text(fresh, "engine_too_old"))
        if version >= ACE_MUSIC_PLAN_VERSION and (body.pop("lock_caption", None) is True or remix) and not body.get("plan_caption"):
            if problem := ace_music_options.plan_caption_problem(body["caption"]):
                raise JobError(f"a style kept as written {problem}")
            body["plan_caption"] = body["caption"]
        if remix:
            body["abc"] = True
        tempo = score_tempo(body.get("score") or "")
        if moved and tempo is None:
            raise JobError("the notes of this track do not say their tempo, so it cannot be changed")
        if bpm is not None and not moved and tempo is not None and version >= features.ACE_MUSIC_VOICE_VERSION and 30 <= bpm <= 300:
            speed = bpm / tempo
            # beyond what the engine plays literally: the nearest pace is all it can do
            body.update({"score_speed": speed} if 0.5 <= speed <= 2 else {"score_bpm": bpm})
            moved = True
        if not moved:
            return None
        if original is not None:
            body.pop("bpm", None)
            body["duration"] = original
        return tempo

    async def _ace_music_cover_score(self, cur: _Current, src) -> str:
        """The score a cover follows: the track's own notes, an earlier transcription of it, or SheetSage2 on its audio
        now (in YuE2's audio.cpp server, which takes the GPU for that minute; the ACE Music engine is started again
        after). The transcription is kept, so the next cover of the same track starts at once."""
        if src["abc_path"] and Path(src["abc_path"]).is_file():
            text = _clean_abc(Path(src["abc_path"]).read_text(encoding="utf-8"))
            if text:
                return text
        cached = SCORES_DIR / f"track_{src['id']}.abc"
        if cached.is_file():
            return cached.read_text(encoding="utf-8")
        if not features.has_yue2():
            raise JobError("this track has no notes, and SheetSage2 (part of YuE2) is not installed to write them")
        audio = Path(src["audio_path"] or "")
        if not audio.is_file():
            raise JobError("the track's audio file is missing")
        db.update_job(cur.id, stage="transcribing score", progress=None)
        async with gpu_borrow:
            text = await sheetsage_transcribe(audio, job_dir(cur.id) / "cover-source.wav")
        self._check_cancel(cur)
        SCORES_DIR.mkdir(parents=True, exist_ok=True)
        cached.write_text(text, encoding="utf-8")
        return text

    async def _ace_music_engine(self, cur: _Current, base: str, source: Optional[dict], loras: dict[str, Any]) -> None:
        """Starts ACE Music, with the settings the take needs, and waits for its models. A retake needs those its
        source version was made with (the service resumes a version only at that loop depth and precision); a new
        song (and an edit of a track ACE Music did not make) the saved ones, so an engine an earlier retake started
        with others is started again without them. `loras`: those of the take, which the engine reads only at its
        start too."""
        running = manager.state.models["ace_music"].status == ModelStatus.RUNNING
        need_lora = _ace_music_lora_need(loras)
        if source is None or source["upload"]:
            saved = engine_settings.get("ace_music")
            wanted = ace_music_overrides(need_lora, {}) or {}
            started = manager.started_overrides.get("ace_music") or {}
            if running and {k: v for k, v in started.items() if saved.get(k) != v} != wanted:
                log.info("generation job %s: ACE Music starts again with %s (it was started with %s)", cur.id,
                         wanted or "its saved settings", started)
                await self._ace_music_restart(cur, wanted)
            else:
                await self._ensure_engine(cur, wanted or None)
            await self._ace_music_ready(cur, base)
            return
        runtimes = features.ace_music_runtimes()
        known = source.get("engine_settings")
        if known:
            current = _ace_music_running_settings() if running else engine_settings.get("ace_music")
            overrides = ace_music_overrides({**ace_music_retake_needs(known, current, runtimes), **need_lora}, current)
            if overrides is not None and running:
                log.info("generation job %s: ACE Music starts again with %s for the retake", cur.id, overrides or "its saved settings")
                await self._ace_music_restart(cur, overrides)
            else:
                await self._ensure_engine(cur, overrides)
            await self._ace_music_ready(cur, base)
            return
        # a take made before its settings were kept: the service knows those of its version
        await self._ensure_engine(cur)
        await self._ace_music_ready(cur, base)
        current = _ace_music_running_settings()
        options = await self._ace_music_session_options(base, source["session_id"])
        if options is None or not current:
            return  # unknown: the service answers for it, in plain words (ace_music_plain_error)
        overrides = ace_music_overrides({**ace_music_retake_needs(options, current, runtimes), **need_lora}, current)
        if overrides is not None:
            log.info("generation job %s: ACE Music starts again with %s for the retake", cur.id, overrides or "its saved settings")
            await self._ace_music_restart(cur, overrides)
            await self._ace_music_ready(cur, base)

    @staticmethod
    async def _ace_music_session_options(base: str, session_id: str) -> Optional[dict]:
        """The options a song of the service was made with (GET /api/sessions/{id}), None when they cannot be read."""
        try:
            data = (await _call("GET", f"{base}/api/sessions/{session_id}")).json()
        except (httpx.HTTPError, JobError, ValueError):
            return None
        options = data.get("options") if isinstance(data, dict) else None
        return options if isinstance(options, dict) else None

    async def _ace_music_restart(self, cur: _Current, overrides: dict[str, str]) -> None:
        """ACE Music stops and starts again with `overrides` on top of its saved settings ({}: the saved ones)."""
        db.update_job(cur.id, stage="starting engine", progress=None)
        cur.phase = "engine"
        try:
            # shielded for the same reason as _ensure_engine: a start cancelled half way leaves unknown processes
            await asyncio.shield(manager.restart("ace_music", overrides))
        except StartCancelled as exc:
            raise JobError("the engine start was cancelled") from exc
        except asyncio.CancelledError:
            raise
        except Exception as exc:  # noqa: BLE001 - the restart failed; the manager has the reason
            raise JobError(manager.state.models["ace_music"].error_message or _text_error(exc)) from exc
        cur.phase = "run"
        self._check_cancel(cur)

    async def _ace_music_ready(self, cur: _Current, base: str) -> None:
        def waiting() -> None:
            db.update_job(cur.id, stage="loading models", progress=None)

        await ace_music_wait_ready(base, waiting, lambda: self._check_cancel(cur))

    async def _ace_music_song(self, cur: _Current, base: str, path: str, payload: dict, index: int, count: int,
                              planned: float) -> tuple[dict, dict, int]:
        """Starts one song (POST path) and follows its events to the end; returns its object, the plan and its length
        in samples. Progress: the music written and rendered against the planned length, this take's share."""
        cur.phase = "submitting"
        created = (await _call("POST", f"{base}{path}", json=payload)).json()
        sid = created.get("id") if isinstance(created, dict) else None
        if not sid:
            raise JobError("ACE Music did not return a song id")
        cur.engine_task_id = str(sid)
        db.update_job(cur.id, engine_task_id=cur.engine_task_id, stage="queued", progress=index / count)
        cur.phase = "polling"
        if cur.cancel_requested:
            await self._engine_cancel(cur)
        since, metadata, samples, error = 0, {}, 0, None
        stage, share = "queued", 0.0
        last_ok, more = time.monotonic(), False
        # a cancel: by when the service must have let the song go, and whether it needs the stop (again) once it runs
        cancel_deadline: Optional[float] = None
        stop_again = False
        while True:
            if not more:
                await asyncio.sleep(ACE_MUSIC_POLL_S)
            more = False
            _check_alive("ace_music")
            try:
                page = (await _call("GET", f"{base}/api/sessions/{sid}/events", params={"since": since})).json()
                if not isinstance(page, dict):
                    raise ValueError("not an object")
            except (httpx.HTTPError, JobError, ValueError) as exc:
                if cur.cancel_requested:
                    raise JobCancelled() from exc
                if time.monotonic() - last_ok > ACE_MUSIC_EVENTS_ERROR_S:
                    raise JobError(f"ACE Music stopped answering about the song: {_text_error(exc)}") from exc
                continue
            last_ok = time.monotonic()
            events = page.get("events") or []
            for ev in events:
                since = max(since, int(ev.get("seq") or 0))
                kind = ev.get("event")
                if kind == "metadata" and isinstance(ev.get("metadata"), dict):
                    metadata = ev["metadata"]
                    planned = number_of(metadata.get("duration")) or planned
                elif kind == "lm_progress":
                    stage = f"writing {ev.get('stage') or 'music'}"
                    if ev.get("stage") == "music" and planned:
                        share = max(share, min(0.9, float(ev.get("tokens") or 0) / 25 / planned * 0.9))
                elif kind in ("dit", "decoder"):
                    if planned:
                        share = max(share, min(0.99, float(ev.get("end") or 0) / 25 / planned))
                    if stage == "queued":
                        stage = "rendering"  # a song rendered again: no music is written first
                elif kind == "stage_handoff":
                    stage = "rendering"  # the language model is done, the sound follows
                elif kind == "warning":
                    # not the end of the song: the service went on (a stalled stage taken up again, a score left open)
                    log.warning("generation job %s: ACE Music song %s: %s", cur.id, sid, ev.get("message") or ev)
                elif kind == "status" and ev.get("samples"):
                    samples = int(ev["samples"])
                elif kind == "error":
                    error = ev.get("message") or error
            if len(events) >= ACE_MUSIC_EVENTS_PAGE:
                # a full page: read the rest at once, and act on the status only once it is all read
                more = True
                continue
            status = page.get("status")
            if cur.cancel_requested:
                # The service's stop only notes a song that is still waiting ("queued" covers its dispatching and
                # preparing too): the song stays in its queue and is made anyway, and while it runs the next take or
                # a retake is refused ("Pause the running version first"). So the take waits for it to start, stops
                # it again then, and ends once the service has let it go - or after ACE_MUSIC_CANCEL_WAIT_S.
                now = time.monotonic()
                if cancel_deadline is None:
                    cancel_deadline = now + ACE_MUSIC_CANCEL_WAIT_S
                    # the cancel route's stop may have reached the song just before it started: send it once more
                    stop_again = True
                if status in ("created", "queued"):
                    stop_again = True
                elif status in ("running", "pausing", "paused"):
                    if stop_again:
                        stop_again = False
                        await self._engine_cancel(cur)
                else:
                    raise JobCancelled()  # stopped, complete or failed: the service is done with it
                if now > cancel_deadline:
                    log.warning("generation job %s: ACE Music song %s still %s %d s after the cancel; the take ends "
                                "without it", cur.id, sid, status, ACE_MUSIC_CANCEL_WAIT_S)
                    raise JobCancelled()
                db.update_job(cur.id, stage="cancelling")
                continue
            if status in ("created", "queued", "running", "pausing", "paused"):
                shown = "paused" if status in ("pausing", "paused") else stage
                db.update_job(cur.id, stage=shown, progress=(index + share) / count)
                continue
            if status == "stopped" or cur.cancel_requested:
                raise JobCancelled()
            if status != "complete":
                raise JobError(error or "ACE Music failed to make the song")
            cur.engine_task_id = None
            db.update_job(cur.id, engine_task_id=None)
            return {**created, "id": sid}, metadata, samples

    async def pause(self, job_id: int, resume: bool) -> None:
        """Pause or resume the ACE Music song the job is on (its engine keeps the models loaded)."""
        cur = self.current
        if cur is None or cur.id != job_id or cur.engine != "ace_music" or not cur.engine_task_id:
            raise JobError("this take is not being generated by ACE Music now")
        action = "resume" if resume else "pause"
        await _call("POST", f"{MODELS['ace_music'].proxy_target}/api/sessions/{cur.engine_task_id}/{action}", json={})
        db.update_job(job_id, stage="writing music" if resume else "paused")

    async def _cover_ready(self, cur: _Current, base: str) -> None:
        """Waits for sd-server's model state "ready" (the orchestrator's health check takes any answer)."""
        loop = asyncio.get_running_loop()
        end = loop.time() + COVER_READY_S
        while True:
            _check_alive(COVER_ENGINE)
            try:
                st = (await _call("GET", f"{base}/sdcpp/v1/models/status")).json()
            except (httpx.HTTPError, JobError, ValueError):
                st = {}
            state = st.get("state") if isinstance(st, dict) else None
            if state == "ready":
                return
            if state == "error":
                err = st.get("error")
                raise JobError(f"the cover model did not load: {err.get('message') if isinstance(err, dict) else err or 'unknown error'}")
            if loop.time() > end:
                raise JobError("the cover model did not get ready in time")
            self._check_cancel(cur)
            await asyncio.sleep(COVER_POLL_S)

    async def _run_cover(self, cur: _Current, row, request: dict, save: dict) -> Optional[str]:
        """One cover: sd-server's async /sdcpp/v1/img_gen, polled to its end (cancellable on the engine), then the PNG
        is saved as the track's cover (covers.save_cover) and the track is linked to the job."""
        base = MODELS[COVER_ENGINE].proxy_target
        track_id = _int_or_none(request.get("track_id"))
        # a song's automatic cover (enqueue_song_cover) goes to all its takes: the ones still there without a cover
        extra: list[int] = []
        if request.get("source_batch_id"):
            ids = [i for i in (_int_or_none(x) for x in request.get("track_ids") or [track_id]) if i is not None]
            left = [i for i in dict.fromkeys(ids) if (t := db.get_track(i)) is not None and t["deleted_at"] is None
                    and covers.cover_path(t) is None]
            if not left:
                return "every take already has a cover or was deleted"
            track_id, extra = left[0], left[1:]
        if track_id is None or db.get_track(track_id) is None:
            raise JobError("the track no longer exists")
        db.update_job(cur.id, stage="loading model")
        await self._cover_ready(cur, base)
        self._check_cancel(cur)
        cur.phase = "submitting"
        seed = _int_or_none(request.get("seed"))
        body = {
            "prompt": request.get("prompt") or covers.build_prompt(db.get_track(track_id)),
            "negative_prompt": "",
            "width": int(request.get("width") or covers.SIZE),
            "height": int(request.get("height") or covers.SIZE),
            "seed": seed if seed is not None else -1,
            "batch_count": 1,
            "sample_params": {"sample_steps": int(request.get("steps") or covers.STEPS), "guidance": {"txt_cfg": 1.0}},
            "embed_image_metadata": False,
            "output_format": "png",
        }
        created = (await _call("POST", f"{base}/sdcpp/v1/img_gen", json=body)).json()
        task_id = created.get("id") if isinstance(created, dict) else None
        if not task_id:
            raise JobError("the cover engine did not return a job id")
        cur.engine_task_id = str(task_id)
        db.update_job(cur.id, engine_task_id=cur.engine_task_id, stage="queued", progress=0.0)
        cur.phase = "polling"
        if cur.cancel_requested:
            await self._engine_cancel(cur)
        last_seen = time.monotonic()
        while True:
            await asyncio.sleep(COVER_POLL_S)
            _check_alive(COVER_ENGINE)
            try:
                st = (await _call("GET", f"{base}/sdcpp/v1/jobs/{cur.engine_task_id}")).json()
            except (httpx.HTTPError, JobError, ValueError):
                if time.monotonic() - last_seen > COVER_MISSING_S:
                    raise JobError("the cover engine no longer knows this job (was it restarted?)")
                continue
            if not isinstance(st, dict):
                continue
            last_seen = time.monotonic()
            status = st.get("status")
            if status in ("queued", "generating"):
                prog = st.get("progress") if isinstance(st.get("progress"), dict) else {}
                stage = prog.get("stage") or status
                done, total = prog.get("completed"), prog.get("total")
                if stage == "sampling" and isinstance(done, (int, float)) and isinstance(total, (int, float)) and total > 0:
                    share = 0.05 + 0.85 * done / total
                elif stage in ("vae_decode", "encoding"):
                    share = 0.92
                else:
                    share = 0.02 if stage in ("preparing", "conditioning") else 0.0
                db.update_job(cur.id, stage=stage, progress=share)
                continue
            if status == "cancelled":
                raise JobCancelled()
            if status != "completed":
                err = st.get("error")
                raise JobError((err.get("message") if isinstance(err, dict) else err) or "the cover engine returned no image")
            break
        cur.engine_task_id = None
        images = ((st.get("result") or {}).get("images") or []) if isinstance(st.get("result"), dict) else []
        b64 = images[0].get("b64_json") if images and isinstance(images[0], dict) else None
        if not isinstance(b64, str):
            raise JobError("the cover engine returned no image")
        try:
            png = base64.b64decode(b64)
        except ValueError as exc:
            raise JobError("the cover engine returned an unreadable image") from exc
        cur.phase = "saving"
        db.update_job(cur.id, stage="saving", progress=1.0)
        # Every take gets the picture; one that was deleted meanwhile or whose file could not be written is skipped
        # (the others still get it). The job fails only when not one take was saved.
        saved_any = False
        problems: list[str] = []
        for tid in [track_id, *extra]:
            try:
                if not await asyncio.to_thread(covers.save_cover, tid, png):
                    problems.append(f"take {tid} was deleted while its cover was made")
                    continue
            except (ValueError, OSError) as exc:
                log.warning("cover job %s: the cover of take %s was not saved: %s", cur.id, tid, exc)
                problems.append(str(exc))
                continue
            # the description it was drawn from: Another cover and the description editor start from it
            db.set_track_cover_prompt(tid, body["prompt"])
            db.append_job_track(cur.id, tid)
            saved_any = True
        if not saved_any:
            if not extra and problems and problems[0].endswith("was deleted while its cover was made"):
                raise JobError("the track was deleted while its cover was made")
            raise JobError("; ".join(dict.fromkeys(problems)) or "the cover was not saved")


_RUNNERS = {
    "yue2": GenQueue._run_yue2,
    "ace_step": GenQueue._run_ace,
    "stable_audio": GenQueue._run_sa3,
    "ace_music": GenQueue._run_ace_music,
    COVER_ENGINE: GenQueue._run_cover,
}


def recover() -> None:
    """At start: jobs left running go back to the queue (or fail, see db.recover_jobs); reference audio of jobs that
    have ended or no longer exist is removed."""
    requeued, ended = db.recover_jobs()
    if requeued or ended:
        log.info("generation queue after restart: %d job(s) back in the queue, %d ended", requeued, len(ended))
    # A song job the restart ended (with its takes saved) would otherwise never get the cover it asked for: the
    # normal path queues it when the job finishes on the worker (_run_one), which did not happen for these.
    for job_id in ended:
        _song_cover_safely(job_id)
    if JOBS_DIR.is_dir():
        for d in JOBS_DIR.iterdir():
            row = db.get_job(int(d.name)) if d.name.isdigit() else None
            if row is None or row["status"] not in db.JOB_ACTIVE:
                shutil.rmtree(d, ignore_errors=True)


def _wants_cover(row) -> bool:
    if row["engine"] not in ENGINES:
        return False
    try:
        return json.loads(row["save_json"] or "{}").get("make_cover") is True
    except ValueError:
        return False


def _is_music(row) -> bool:
    """Stable Audio sound effects / samples (params.kind other than "music") get no cover; no kind means music."""
    if row["engine"] != "stable_audio":
        return True
    params = json.loads(row["save_json"] or "{}").get("params") or {}
    kind = params.get("kind") if isinstance(params, dict) else None
    return kind in (None, "", "music")


def enqueue_song_cover(job_id: int) -> Optional[int]:
    """After a generation job ends: when it asked for a cover (save.make_cover) and its song is complete (no job of
    its batch still queued or running: the YuE2 seeds of one submit are one song), queues ONE cover job for all the
    takes the batch's ended jobs saved (done, and cancelled / failed ones that stored takes first), at the end of the queue. Takes that already have a cover are left out. The
    cover job's request carries track_id (the take the prompt is built from), track_ids (all takes), source_job_id
    and source_batch_id. Returns the cover job's id, None when none was queued."""
    row = db.get_job(job_id)
    if row is None or not _wants_cover(row):
        return None
    batch = db.list_batch_jobs(row["batch_id"])
    if any(r["status"] in db.JOB_ACTIVE for r in batch):
        return None  # the last job of the song decides
    if db.cover_job_for_batch(row["batch_id"]) is not None:
        return None
    takes: list[int] = []
    source: Optional[int] = None
    for r in batch:
        # done, and also cancelled / failed jobs that saved takes before they ended (a YuE2 seed cancelled after its
        # take was stored, a restart that ended a job half way): their takes are in the library and get the cover
        if r["status"] not in ("done", "cancelled", "failed") or not _wants_cover(r) or not _is_music(r):
            continue
        for tid in json.loads(r["track_ids_json"] or "[]"):
            t = db.get_track(tid)
            if t is None or t["deleted_at"] is not None or covers.cover_path(t) is not None or tid in takes:
                continue
            takes.append(tid)
            source = source if source is not None else r["id"]
    if not takes:
        log.info("song job %s: no cover (no take without one)", job_id)
        return None
    if not covers.enabled():
        log.info("song job %s: no cover (covers are switched off)", job_id)
        return None
    if not features.has_cover():
        log.info("song job %s: no cover (the cover engine is not installed)", job_id)
        return None
    first = db.get_track(takes[0])
    request = {
        "track_id": takes[0],
        "track_ids": takes,
        # automatic, from the first take's style; the kept description of a take does not exist yet
        "prompt": covers.build_prompt(first, json.loads(first["params_json"] or "{}")),
        "width": covers.SIZE,
        "height": covers.SIZE,
        "steps": covers.STEPS,
        "seed": random.randint(0, 2**31 - 1),
        "source_job_id": source,
        "source_batch_id": row["batch_id"],
    }
    (cover_id,) = db.insert_jobs(COVER_ENGINE, uuid.uuid4().hex, [{"request": request, "save": {}, "takes": 1, "title": first["title"] or ""}])
    log.info("song job %s: cover job %s queued for take(s) %s", job_id, cover_id, takes)
    queue.wake()
    return cover_id


def _song_cover_safely(job_id: int) -> None:
    """enqueue_song_cover; a failure there never touches the song job."""
    try:
        enqueue_song_cover(job_id)
    except Exception:  # noqa: BLE001
        log.exception("song job %s: queuing its cover failed", job_id)


queue = GenQueue()
