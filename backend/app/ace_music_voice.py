"""A singer by reference for ACE Music (engine 0.4.3 and newer): a new song is sung with the voice of a library track.

The engine takes `voice`, the id of a song of its own library a voice clip was prepared on (docs/API.md, POST
/api/sessions/{id}/reference). prepare() does that for a Remiqora track: uploads it, separates its vocal, reads its
words unless they are given, and has the clip (up to 20 s) encoded. The generation queue calls it before the takes
(gen_queue._run_ace_music); the form calls it ahead of time to show the words for correction
(api/routes_ace_music_voice.py, start()).

* The first time costs about a minute. The engine keeps the track's copy (db ace_music_voice_songs) and one clip on it,
  so another passage or corrected words only encode again, and a clip prepared before is used as it is once the engine
  confirms it still has it (db ace_music_voices).
* Every song gets its own copy of the clip when it is created: later clips of the same track do not change it.
* A preparation from the form holds gen_queue.gpu_borrow: the queue starts no job meanwhile and the engine is not
  switched away.

The same steps serve two more kinds of preparation, on the same copy of the track:
* "style": a clip of the whole sound (`style` of a song request); no separation and no words.
* "edit": a track ACE Music did not make is described and encoded once, and can then be regenerated, edited and
  rendered again like the engine's own songs (gen_queue._run_ace_music, request.retake).
A fourth, "plan" (start_plan()), has the engine write the plan of a song and no music, to be read and changed first.
The tools for finished songs (app/ace_music_studio.py) run as preparations too, through launch(): one GPU user at a time.
"""
from __future__ import annotations

import asyncio
import json
import logging
import math
import random
import re
import time
import uuid
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Awaitable, Callable, Optional
from urllib.parse import quote

import httpx

from . import bg, db, features, gen_queue, lyrics_timing, midi
from .config import ALLOW_CONCURRENT_MODELS, MODELS
from .error_codes import code_of, coded
from .gen_queue import JobError
from .orchestrator.manager import manager
from .orchestrator.process import StartCancelled
from .orchestrator.state import ModelStatus

log = logging.getLogger("ace_music_voice")

# A preparation step -> the stage its job shows while the queue does it
JOB_STAGES = {"uploading": "uploading singer", "separating": "separating singer",
              "recognising": "recognising words", "encoding": "encoding singer"}
# the same of every kind of preparation
STAGES = {"voice": JOB_STAGES, "style": {"uploading": "uploading style", "encoding": "encoding style"},
          "edit": {"uploading": "uploading track", "encoding": "encoding track"}}
# what a message calls the track
_WHAT = {"voice": "the track with the singer", "style": "the track with the style", "edit": "the track to edit"}
# the feature (features.ace_music_reason) a kind needs
_FEATURE = {"voice": "voice", "style": "style", "edit": "encode", "plan": "plan"}
MAX_LYRICS = 2000
# the longest upload the engine encodes to edit
MAX_EDIT_S = 600
# the engine's shortest clip (acemusic/reference.py SHORTEST)
MIN_CLIP_S = 3
# the engine's own limit of an upload
MAX_UPLOAD = 300_000_000

POLL_S = 1.0
ASK_S = 60
UPLOAD_S = 5 * 60
SEPARATE_S = 20 * 60
RECOGNISE_S = 20 * 60
ENCODE_S = 10 * 60
CANCEL_S = 5
# no answer about a running separation for this long (consecutive errors): give up
POLL_ERROR_S = 60

Report = Callable[[str, Optional[float]], None]

BUSY = "a take is being generated: the singer can be prepared when it is done"
PREPARING = "a singer is being prepared on the GPU: wait for it or cancel it, then try again"
# the same two for the other kinds
_BUSY = {"voice": BUSY, "style": "a take is being generated: the style can be prepared when it is done",
         "edit": "a take is being generated: the track can be prepared when it is done",
         "plan": "a take is being generated: the plan can be written when it is done"}
_PREPARING = {"voice": PREPARING, "style": "a style is being prepared on the GPU: wait for it or cancel it, then try again",
              "edit": "a track is being prepared for editing on the GPU: wait for it or cancel it, then try again",
              "plan": "a plan is being written on the GPU: wait for it or cancel it, then try again"}
# the tools for finished songs (app/ace_music_studio.py)
_BUSY.update({"voice_change": "a take is being generated: the voice can be changed when it is done",
              "words": "a take is being generated: the words can be recognised when it is done",
              "split": "a take is being generated: the track can be separated when it is done"})
_PREPARING.update({"voice_change": "the voice of a song is being changed: wait for it or cancel it, then try again",
                   "words": "the words of a song are being recognised: wait for it or cancel it, then try again",
                   "split": "a track is being separated by ACE Music: wait for it or cancel it, then try again"})
WORDS_NEEDED = "type the words sung in the clip: the model that recognises them is not installed"


class StepTimeout(JobError):
    """The engine did not finish a step of the preparation in time."""

    code = "timeout"


class Busy(Exception):
    """The GPU is taken now."""

    code = "busy_preparing"


# ---------------------------------------------------------------- the request

def clean_text(text: Any) -> str:
    return str(text or "").replace("\r\n", "\n").replace("\r", "\n").strip()


def clean_request(raw: Any, kind: str = "voice") -> dict[str, Any]:
    """{track_id, start?, lyrics?} as asked, checked; ValueError with the reason. Other keys (the `end` of a take's
    saved voice) are dropped: the engine finds the end itself. A style has no lyrics, a track to edit only its id."""
    if not isinstance(raw, dict):
        raise ValueError("must be an object with a track_id")
    track_id, start, lyrics = raw.get("track_id"), raw.get("start"), raw.get("lyrics")
    if isinstance(track_id, bool) or not isinstance(track_id, int) or track_id < 1:
        raise ValueError("track_id must be a track id")
    track = db.get_track(track_id)
    if track is None or track["deleted_at"] is not None:
        raise coded(ValueError(f"track {track_id} does not exist"), "track_not_found")
    out: dict[str, Any] = {"track_id": track_id}
    if kind == "edit":
        if (track["duration_ms"] or 0) > MAX_EDIT_S * 1000:
            raise coded(ValueError(f"ACE Music can edit a track of at most {MAX_EDIT_S // 60} minutes"), "track_too_long")
        return out
    if start is not None:
        if isinstance(start, bool) or not isinstance(start, (int, float)) or not math.isfinite(start) or start < 0:
            raise ValueError("start must be a number of seconds, 0 or more")
        if track["duration_ms"] and start > track["duration_ms"] / 1000 - MIN_CLIP_S:
            raise ValueError(f"start must be at least {MIN_CLIP_S} seconds before the end of the track")
        out["start"] = round(float(start), 2)
    if lyrics is not None and kind == "voice":
        if not isinstance(lyrics, str):
            raise ValueError("lyrics must be a string")
        if len(clean_text(lyrics)) > MAX_LYRICS:
            raise ValueError(f"lyrics must fit {MAX_LYRICS} characters: only the words sung in the clip")
        if clean_text(lyrics):
            out["lyrics"] = clean_text(lyrics)
    return out


# a line of section tags only, as the engine reads an instrumental (acemusic/lm/contract.py is_instrumental_lyric)
_TAGS_LINE = re.compile(r"(?:\[\d{1,2}:\d{2}\]\s*)*(?:\[[^\]]+\]\s*)+")


def check_song(request: dict, save: dict) -> None:
    """ValueError when the song itself cannot have a singer by reference."""
    if request.get("retake") is not None:
        raise ValueError("a regenerated take keeps its own singer: leave the singer out")
    if (request.get("cover_of") is not None or save.get("cover_of") is not None or request.get("score")
            or request.get("remix_of") is not None):
        raise ValueError("a singer from a track cannot be combined with a cover or given notes")
    if request.get("music") is False:
        raise ValueError("a singer from a track needs the music, not only the notes")
    lines = [line.strip() for line in str(request.get("lyrics") or "").splitlines()]
    if not any(line and not _TAGS_LINE.fullmatch(line) for line in lines):
        raise ValueError("a singer from a track needs lyrics to sing")


def check_available(with_words: bool, kind: str = "voice") -> None:
    """ValueError when this install cannot do it; `with_words`: the words of the clip are given or known."""
    if kind != "voice":
        reason = features.ace_music_reason(_FEATURE[kind])
        if reason:
            raise coded(ValueError(features.ace_music_reason_text(_FEATURE[kind], reason)), reason)
        return
    reason = features.ace_music_voice_reason()
    if reason:
        raise coded(ValueError(features.ACE_MUSIC_VOICE_REASONS[reason]), reason)
    if not with_words and not features.ace_music_tools("asr"):
        raise coded(ValueError(WORDS_NEEDED), "words_needed")


def known(request: dict, kind: str = "voice") -> Optional[Any]:
    """The clip prepared for this request before, if any (a db row)."""
    return db.find_voice(request["track_id"], request.get("start"), request.get("lyrics") or "", kind)


def _used(row, kind: str) -> dict[str, Any]:
    return {k: row[k] for k in ("track_id", "start", "end", *(("lyrics",) if kind == "voice" else ()))}


# ---------------------------------------------------------------- on the engine

async def _ask(method: str, url: str, bound: float, what: str, **kwargs: Any) -> Any:
    """One call of the service, with a bound; its JSON. Errors of the transport become JobErrors in plain words."""
    try:
        return (await asyncio.wait_for(gen_queue._call(method, url, **kwargs), bound)).json()
    except TimeoutError as exc:
        raise StepTimeout(f"ACE Music did not {what} within {max(1, round(bound / 60))} min") from exc
    except httpx.HTTPError as exc:
        raise coded(JobError(f"ACE Music did not answer (to {what}): {str(exc) or exc.__class__.__name__}"), "engine_no_answer") from exc
    except ValueError as exc:
        raise JobError(f"ACE Music returned an answer that is not JSON (to {what})") from exc


async def engine_version(base: str) -> tuple[int, ...]:
    """The version of the running service, () when it does not say one."""
    try:
        data = await _ask("GET", f"{base}/api/identity", ASK_S, "say its version")
    except StepTimeout:
        raise
    except JobError:
        data = {}
    return features.parse_version(data.get("version") if isinstance(data, dict) else None)


async def check_engine(base: str, feature: str = "voice") -> None:
    """The running service itself is new enough: an older one ignores `voice` and sings with any voice."""
    if await engine_version(base) < features.ACE_MUSIC_VOICE_VERSION:
        raise coded(JobError(features.ace_music_reason_text(feature, "engine_too_old")), "engine_too_old")


def _dict(value: Any) -> dict:
    return value if isinstance(value, dict) else {}


def _vocal(state: dict) -> Optional[dict]:
    """The separated vocal of a song, not a voice made from it (the engine's own rule, daemon/stems.rs voice())."""
    if state.get("status") != "complete":
        return None
    for stem in state.get("stems") or []:
        if str(_dict(stem).get("name") or "").startswith(("vocal", "singing", "lead")) and not stem.get("derived"):
            return stem
    return None


def _pick(models: Any, preferred: str) -> Optional[str]:
    """An installed audio.cpp model that can run: the preferred one, else one that is not slow."""
    usable = {name: m for name, m in _dict(models).items() if isinstance(m, dict) and m.get("available")}
    if preferred in usable:
        return preferred
    return next(iter(sorted(usable, key=lambda name: (bool(usable[name].get("slow")), name))), None)


async def _settled(base: str, song: str, report: Callable[[Optional[float]], None], bound: float, what: str) -> dict:
    """The state of the song's tracks once no task runs on them. Given up (a cancel, the bound), the task is cancelled
    on the engine too."""
    url = f"{base}/api/sessions/{song}/stems"
    deadline = time.monotonic() + bound
    last_ok = time.monotonic()
    try:
        while True:
            gen_queue._check_alive("ace_music")
            try:
                state = _dict(await _ask("GET", url, ASK_S, "report on the vocal"))
                last_ok = time.monotonic()
            except JobError:
                if time.monotonic() - last_ok > POLL_ERROR_S:
                    raise
                await asyncio.sleep(POLL_S)
                continue
            job = _dict(state.get("job"))
            task = state if state.get("status") == "running" else job if job.get("status") == "running" else None
            if task is None:
                return state
            if time.monotonic() > deadline:
                raise StepTimeout(f"ACE Music did not {what} within {max(1, round(bound / 60))} min")
            share = _dict(task.get("progress")).get("fraction")
            report(float(share) if isinstance(share, (int, float)) and not isinstance(share, bool) else None)
            await asyncio.sleep(POLL_S)
    except (asyncio.CancelledError, StepTimeout):
        try:
            await asyncio.wait_for(gen_queue._call("POST", f"{url}/cancel", json={}), CANCEL_S)
        except Exception as exc:  # noqa: BLE001 - the preparation ends either way
            log.warning("could not cancel the task on ACE Music's song %s: %s", song, exc)
        raise


async def _upload(base: str, track, what: str) -> str:
    path = Path(track["audio_path"] or "")
    if not path.is_file():
        raise coded(JobError(f"the audio file of {what} is missing"), "audio_missing")
    data = await asyncio.to_thread(path.read_bytes)
    if len(data) > MAX_UPLOAD:
        raise JobError(f"{what} is too large for ACE Music (300 MB at most)")
    name = quote(f"{track['title'] or 'track ' + str(track['id'])}{path.suffix}", safe="")
    made = _dict(await _ask("POST", f"{base}/api/library/upload", UPLOAD_S, "take the track", content=data,
                            headers={"X-Filename": name, "Content-Type": "application/octet-stream"}))
    if not made.get("id"):
        raise JobError(f"ACE Music did not take {what}")
    return str(made["id"])


def _same_clip(clip: Any, row, kind: str) -> bool:
    """The clip the engine holds on the song is the one this row describes (another passage replaces it)."""
    clip = _dict(clip)
    try:
        return (abs(float(clip["start"]) - row["start"]) < 0.01 and abs(float(clip["end"]) - row["end"]) < 0.01
                and (kind != "voice" or clip.get("lyrics") == row["lyrics"]))
    except (KeyError, TypeError, ValueError):
        return False


async def prepare(base: str, request: dict, report: Report, kind: str = "voice") -> dict[str, Any]:
    """Has the engine (running, its models loaded) hold the clip of `request` (clean_request) and returns {"song_id":
    the engine's song to pass as `voice` or `style`, <kind>: {track_id, start, end, lyrics} as used}. `report(step,
    share)` is called with a key of STAGES[kind]. JobError in plain words; a cancel is a CancelledError."""
    await check_engine(base, _FEATURE[kind])
    what = _WHAT[kind]
    track_id, start, lyrics = request["track_id"], request.get("start"), request.get("lyrics") or ""
    track = db.get_track(track_id)
    if track is None or track["deleted_at"] is not None:
        raise coded(JobError(f"{what} is gone"), "track_not_found")
    if kind == "edit":
        return await _prepare_edit(base, track, report)
    row, song = known(request, kind), db.get_voice_song(track_id)
    if song is not None:
        clips = await _find(f"{base}/api/sessions/{song}/reference", what)
        if clips is None:
            song = None
        elif row is not None and _same_clip(clips.get(kind), row, kind):
            db.touch_voice(row["id"])
            return {"song_id": song, kind: _used(row, kind)}
    if song is None:
        report("uploading", None)
        song = await _upload(base, track, what)
        # kept at once: a preparation cancelled later goes on from here
        db.set_voice_song(track_id, song)
    url = f"{base}/api/sessions/{song}"
    if kind == "voice":
        await _sung(base, song, track, lyrics, report)
    report("encoding", None)
    asked = {"kind": kind, **({"start": start} if start is not None else {}), **({"lyrics": lyrics} if lyrics else {})}
    # answers once the clip is encoded; the engine has no way to stop it, it takes seconds
    clip = _dict(_dict(await _ask("POST", f"{url}/reference", ENCODE_S, f"encode {what}", json=asked)).get(kind))
    try:
        used = {"track_id": track_id, "start": float(clip["start"]), "end": float(clip["end"]),
                **({"lyrics": str(clip["lyrics"])} if kind == "voice" else {})}
    except (KeyError, TypeError, ValueError) as exc:
        raise JobError(f"ACE Music did not say which passage of {what} it took") from exc
    db.save_voice(track_id, start, lyrics, used["start"], used["end"], used.get("lyrics", ""), kind)
    return {"song_id": song, kind: used}


async def _find(url: str, what: str) -> Optional[dict]:
    """What the engine says about a song of its library; None when it no longer has it (deleted there, or another
    library)."""
    try:
        return _dict((await asyncio.wait_for(gen_queue._call("GET", url), ASK_S)).json())
    except (JobError, ValueError):
        return None
    except (TimeoutError, httpx.HTTPError) as exc:
        raise coded(JobError(f"ACE Music did not answer about {what}: {str(exc) or exc.__class__.__name__}"), "engine_no_answer") from exc


def track_text(track) -> tuple[str, str]:
    """The description and the lyrics of any track of the library, as an engine that continues it needs them."""
    params = json.loads(track["params_json"] or "{}")
    caption = next((clean_text(params[k]) for k in ("caption", "style", "prompt")
                    if isinstance(params.get(k), str) and params[k].strip()), "")
    return caption or track["title"] or "song", clean_text(track["lyrics"])


async def _prepare_edit(base: str, track, report: Report) -> dict[str, Any]:
    """The engine's copy of the track, described and encoded, so that it can be edited there."""
    what, track_id = _WHAT["edit"], track["id"]
    song = db.get_voice_song(track_id)
    state = await _find(f"{base}/api/sessions/{song}", what) if song is not None else None
    if state is None:
        report("uploading", None)
        song, state = await _upload(base, track, what), {}
        db.set_voice_song(track_id, song)
    caption, lyrics = track_text(track)
    # every time: the track's words may have been corrected since
    await _ask("POST", f"{base}/api/sessions/{song}/song", ASK_S, "take the description of the track",
               json={"caption": caption, "lyrics": lyrics})
    if not _dict(state.get("song")).get("encoded"):
        report("encoding", None)
        # answers once it is encoded, without progress, and cannot be stopped
        await _ask("POST", f"{base}/api/sessions/{song}/encode", ENCODE_S, f"encode {what}", json={})
    db.set_voice_song_encoded(track_id, True)
    return {"song_id": song, "edit": {"track_id": track_id}}


def out_of_memory(why: Any) -> bool:
    return bool(re.search(r"out of memory|failed to allocate|OutOfMemory", str(why), re.I))


async def separated(base: str, song: str, report: Report, what: str, wanted: Optional[str] = None,
                    bound: Optional[float] = None) -> tuple[dict, dict]:
    """(the state of the song's tracks, its vocal), separated now unless it was before. `wanted`: only the tracks of this
    model will do (another separation replaces the ones the engine holds)."""
    bound = SEPARATE_S if bound is None else bound

    def separating(share: Optional[float]) -> None:
        report("separating", share)

    # a task an earlier, cancelled preparation left may still be ending
    state = await _settled(base, song, separating, bound, "separate the vocal")
    vocal = _vocal(state)
    if vocal is None or (wanted and state.get("model") != wanted):
        model = _pick(state.get("models"), wanted or "htdemucs")
        if model is None or (wanted and model != wanted):
            raise coded(JobError(f"ACE Music cannot run {wanted} here" if wanted else features.ACE_MUSIC_VOICE_REASONS["separator_missing"]),
                        "model_missing" if wanted else "separator_missing")
        separating(None)
        await _ask("POST", f"{base}/api/sessions/{song}/stems", ASK_S, "start separating the vocal", json={"model": model})
        state = await _settled(base, song, separating, bound, "separate the vocal")
        vocal = _vocal(state)
        # a failed attempt leaves the tracks of the one before
        if vocal is None or (wanted and state.get("model") != wanted):
            why = state.get("error") or _dict(state.get("last_attempt")).get("error") or state.get("status") or "no vocal"
            raise coded(JobError(f"ACE Music could not separate the vocal of {what}: {why}"),
                        "out_of_memory" if out_of_memory(why) else "separation_failed")
    return state, vocal


async def _sung(base: str, song: str, track, lyrics: str, report: Report) -> None:
    """Has the song's vocal separated, and its words recognised unless they are given."""
    from .ace_music_studio import song_language

    def recognising(share: Optional[float]) -> None:
        report("recognising", share)

    url = f"{base}/api/sessions/{song}"
    state, vocal = await separated(base, song, report, _WHAT["voice"])
    if lyrics:
        return
    # the engine often misjudges the language from the audio
    language = lyrics_timing.LANGUAGES.get(song_language(track) or "")
    heard = bool(vocal.get("lyrics"))
    if heard and language:
        # words it holds in another language are such a misjudgement of an earlier preparation: heard again
        kept = _dict(await _ask("GET", f"{url}/stems/{vocal['name']}/lyrics", ASK_S, "send the words"))
        heard = str(kept.get("language") or "").casefold() == language.casefold()
    if not heard:
        model = _pick(_dict(state.get("tools")).get("asr"), "qwen3-asr")
        if model is None:
            if vocal.get("lyrics"):
                return
            raise coded(JobError(WORDS_NEEDED), "words_needed")
        recognising(None)
        await _ask("POST", f"{url}/stems/{vocal['name']}/lyrics", ASK_S, "start recognising the words",
                   json={"model": model, **({"language": language} if language else {})})
        job = _dict((await _settled(base, song, recognising, RECOGNISE_S, "recognise the words")).get("job"))
        if job.get("status") != "complete":
            raise JobError(f"ACE Music could not recognise the words of the singer: "
                           f"{job.get('error') or job.get('status') or 'no answer'}. Type the words sung in the clip")


# ---------------------------------------------------------------- the plan of a song

# what a plan may be asked with, besides the caption and the lyrics
PLAN_FIELDS = ("duration", "bpm", "keyscale", "timesignature", "language")
PLAN_S = 10 * 60


def clean_plan_request(raw: Any) -> dict[str, Any]:
    """{caption, lyrics?, seed?, duration?, bpm?, keyscale?, timesignature?, language?}; ValueError with the reason.
    A field that is given stays as it is in the plan, the engine writes the others."""
    if not isinstance(raw, dict) or not isinstance(raw.get("caption"), str) or not raw["caption"].strip():
        raise ValueError("caption must describe the song")
    if raw.get("lyrics") is not None and not isinstance(raw["lyrics"], str):
        raise ValueError("lyrics must be a string")
    out: dict[str, Any] = {"caption": raw["caption"], "lyrics": raw.get("lyrics") or ""}
    if len(out["caption"]) + len(out["lyrics"]) > 4096:
        raise ValueError("caption and lyrics together must fit 4096 characters")
    seed = raw.get("seed")
    if seed is not None and (isinstance(seed, bool) or not isinstance(seed, int)):
        raise ValueError("seed must be a whole number")
    # drawn here, so that the song can be made with the seed of the plan
    out["seed"] = seed if seed is not None and seed >= 0 else random.randint(0, 2**31 - 2)
    for key in PLAN_FIELDS:
        if raw.get(key) in (None, ""):
            continue
        numeric = key in ("duration", "bpm")
        if isinstance(raw[key], bool) or not isinstance(raw[key], (int, float) if numeric else (str, int)):
            raise ValueError(f"{key} must be a {'number' if numeric else 'text'}")
        out[key] = raw[key]
    return out


def _plan_of(metadata: dict) -> dict[str, Any]:
    """The plan in the names and the shapes a job takes it back in; None where the engine left a field open."""
    def text(value: Any) -> Optional[str]:
        value = str(value).strip() if isinstance(value, (str, int, float)) and not isinstance(value, bool) else ""
        return value if value and value.lower() not in ("n/a", "none", "null") else None

    codes = re.findall(r"\b[a-z]{2,3}\b", (text(metadata.get("language")) or "").lower())
    return {"plan_caption": text(metadata.get("caption")), "bpm": gen_queue.number_of(metadata.get("bpm")),
            "keyscale": text(metadata.get("keyscale")), "timesignature": text(metadata.get("timesignature")),
            "language": codes[0] if codes else None, "duration": gen_queue.number_of(metadata.get("duration"))}


async def write_plan(base: str, request: dict, report: Report) -> dict[str, Any]:
    """Has the engine write the plan of a song and stop there. The song without audio it leaves in the engine's
    library is removed."""
    await check_engine(base, "plan")
    report("planning", None)
    made = _dict(await _ask("POST", f"{base}/api/sessions", ASK_S, "take the song", json={**request, "abc": False, "music": False}))
    song = made.get("id")
    if not song:
        raise JobError("ACE Music did not return a song id")
    url, since, metadata, error, last_ok = f"{base}/api/sessions/{song}", 0, None, None, time.monotonic()
    deadline = last_ok + PLAN_S
    try:
        while True:
            gen_queue._check_alive("ace_music")
            try:
                page = _dict(await _ask("GET", f"{url}/events", ASK_S, "report on the plan", params={"since": since}))
                last_ok = time.monotonic()
            except JobError:
                if time.monotonic() - last_ok > POLL_ERROR_S:
                    raise
                page = {}
            events = page.get("events") or []
            for event in events:
                since = max(since, int(event.get("seq") or 0))
                if event.get("event") == "metadata" and isinstance(event.get("metadata"), dict):
                    metadata = event["metadata"]
                elif event.get("event") == "error":
                    error = event.get("message") or error
            status = page.get("status")
            if status in ("complete", "failed", "stopped") and len(events) < gen_queue.ACE_MUSIC_EVENTS_PAGE:
                break
            if time.monotonic() > deadline:
                raise StepTimeout(f"ACE Music did not write the plan within {PLAN_S // 60} min")
            await asyncio.sleep(POLL_S)
    except (asyncio.CancelledError, JobError):
        try:
            await asyncio.wait_for(gen_queue._call("POST", f"{url}/stop", json={}), CANCEL_S)
        except Exception as exc:  # noqa: BLE001 - the plan is given up either way
            log.warning("could not stop ACE Music's song %s: %s", song, exc)
        raise
    finally:
        db.discard_ace_music_session(str(song))
    if status != "complete" or metadata is None:
        raise JobError(error or "ACE Music wrote no plan")
    return {"seed": request["seed"], "plan": _plan_of(metadata)}


# ---------------------------------------------------------------- from the form, ahead of a take

ENDED = ("ready", "error", "cancelled")


@dataclass
class Preparation:
    id: str
    request: dict[str, Any]
    # starting | loading | uploading | separating | recognising | encoding | planning | converting | mixing | saving |
    # ready | error | cancelled
    status: str = "starting"
    progress: Optional[float] = None
    error: Optional[str] = None
    # what kind of error it is (error_codes.CODES)
    code: Optional[str] = None
    # what was asked, as the engine did it: the clip as used, the plan
    result: Optional[dict[str, Any]] = None
    kind: str = "voice"
    task: Optional[asyncio.Task] = None
    # what to do on the engine instead of prepare(): (base, request, report) -> the result
    work: Optional[Callable[[str, dict, Report], Awaitable[dict[str, Any]]]] = None
    # when it ended (time.monotonic)
    ended: Optional[float] = None

    def __post_init__(self) -> None:
        self.report(self.status, self.progress)

    def report(self, status: str, progress: Optional[float] = None) -> None:
        self.status, self.progress = status, progress
        if status in ENDED and self.ended is None:
            self.ended = time.monotonic()

    def as_dict(self) -> dict[str, Any]:
        r = self.result or self.request
        keys = {"voice": ("track_id", "start", "end", "lyrics"), "style": ("track_id", "start", "end"),
                "edit": ("track_id",), "plan": ("seed", "plan"),
                "voice_change": ("track_id", "reference", "pitch_shift", "model", "separation_model", "new_track_id"),
                "words": ("track_id", "language"), "split": ("track_id", "model")}[self.kind]
        return {"id": self.id, "status": self.status, "progress": self.progress, "error": self.error, "code": self.code,
                **{k: r.get(k) for k in keys}}


# in memory only: after a backend restart the page asks again, and what is prepared is found in the database
_preparations: dict[str, Preparation] = {}
KEEP = 20


def get(prep_id: str, kind: str = "voice") -> Optional[Preparation]:
    prep = _preparations.get(prep_id)
    return prep if prep is not None and prep.kind == kind else None


def _active() -> Optional[Preparation]:
    return next((p for p in _preparations.values() if p.status not in ENDED), None)


def busy_text() -> Optional[str]:
    """What to answer to somebody who wants the GPU while a singer is prepared from the form; None when none is."""
    active = _active()
    return _PREPARING[active.kind] if active is not None else None


def _keep(prep: Preparation) -> Preparation:
    _preparations[prep.id] = prep
    for old in [p for p in _preparations.values() if p.status in ENDED and p is not prep][:max(0, len(_preparations) - KEEP)]:
        _preparations.pop(old.id, None)
    return prep


def start(request: dict[str, Any], kind: str = "voice") -> Preparation:
    """Prepares a singer, a style or a track to edit (clean_request) in the background, or writes a plan
    (clean_plan_request), starting ACE Music when it does not run, or returns the preparation of the same one going
    on. One prepared before is ready at once, without the engine: the take checks that the engine still has it.
    ValueError: it cannot be done here; Busy: not now."""
    row = known(request, kind) if kind in ("voice", "style") else None
    check_available(bool(request.get("lyrics")) or row is not None, kind)
    active = _active()
    if active is not None and active.kind == kind and active.request == request:
        return active
    if row is not None:
        db.touch_voice(row["id"])
        return _keep(Preparation(uuid.uuid4().hex, request, "ready", result=_used(row, kind), kind=kind))
    if kind == "edit" and db.voice_song_encoded(request["track_id"]):
        return _keep(Preparation(uuid.uuid4().hex, request, "ready", kind=kind))
    return launch(Preparation(uuid.uuid4().hex, request, kind=kind))


def launch(prep: Preparation) -> Preparation:
    """Runs a preparation in the background once the GPU is free for it; Busy when it is not."""
    kind, active = prep.kind, _active()
    if active is not None:
        raise Busy(_PREPARING[active.kind])
    if gen_queue.queue.current is not None or gen_queue.gpu_borrow.locked():
        raise coded(Busy(_BUSY[kind]), "busy_generating")
    # notes to MIDI runs in YuE2's server: starting ACE Music would stop it half way
    if midi.busy() and not ALLOW_CONCURRENT_MODELS:
        raise coded(Busy("notes are being written to MIDI: "
                         + _BUSY[kind].split(": ", 1)[1].replace("when it is done", "when that is done")), "busy_midi")
    _keep(prep)
    prep.task = bg.spawn(_run(prep), name=f"ace-music-{kind}-{prep.id}")
    prep.task.add_done_callback(lambda _task: _ended(prep))
    return prep


def _ended(prep: Preparation) -> None:
    # cancelled before its first step: _run never got to say so
    if prep.status not in ENDED:
        prep.report("cancelled")


async def _run(prep: Preparation) -> None:
    base = MODELS["ace_music"].proxy_target
    try:
        async with gen_queue.gpu_borrow:
            if gen_queue.queue.current is not None:
                raise coded(JobError(_BUSY[prep.kind]), "busy_generating")  # a job began first
            if manager.state.models["ace_music"].status != ModelStatus.RUNNING:
                try:
                    # shielded: a start cancelled half way would leave a process the manager does not know about
                    await asyncio.shield(manager.switch_to("ace_music"))
                except StartCancelled as exc:
                    raise coded(JobError("the engine start was cancelled"), "engine_start_failed") from exc
                except Exception as exc:  # noqa: BLE001 - the start failed; the manager has the reason
                    raise coded(JobError(manager.state.models["ace_music"].error_message or str(exc) or exc.__class__.__name__),
                                "engine_start_failed") from exc
            await gen_queue.ace_music_wait_ready(base, lambda: prep.report("loading"))
            if prep.work is not None:
                prep.result = await prep.work(base, prep.request, prep.report)
            elif prep.kind == "plan":
                prep.result = await write_plan(base, prep.request, prep.report)
            else:
                prep.result = (await prepare(base, prep.request, prep.report, prep.kind))[prep.kind]
        prep.report("ready")
    except asyncio.CancelledError:
        prep.report("cancelled")
        raise
    except Exception as exc:  # noqa: BLE001 - shown in the form
        if not isinstance(exc, JobError):
            log.exception("preparing the %s of track %s failed", prep.kind, prep.request.get("track_id"))
        prep.error = str(exc) or exc.__class__.__name__
        prep.code = code_of(exc, "engine_failed" if isinstance(exc, JobError) else "internal")
        prep.report("error")


async def cancel(prep_id: str) -> Optional[Preparation]:
    prep = _preparations.get(prep_id)
    if prep is not None and prep.task is not None and not prep.task.done():
        prep.task.cancel()
        await asyncio.wait([prep.task], timeout=CANCEL_S + 1)
    return prep


async def shutdown() -> None:
    """Backend shutdown: the preparation going on ends before the engines are stopped."""
    active = _active()
    if active is not None:
        await cancel(active.id)
