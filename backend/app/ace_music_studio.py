"""ACE Music's tools for finished songs (engine 0.4.3 and newer), for any track of the library:

* change_voice: the vocal is separated and sung again in the voice of another track; everything else stays as it was;
  the result is a new track.
* find_words: the words of the vocal with their times, laid onto the track's own lyrics (app/lyrics_timing.py).
* split: the track separated by another model than Demucs, kept beside the track's usual stems.

The engine runs them on its own copy of the track, the one a singer by reference uses (ace_music_voice, db
ace_music_voice_songs), with audio.cpp and one model a task. Without a GPU build of audio.cpp (the usual case on
Windows) they take minutes. They run as preparations (ace_music_voice.launch): one GPU user at a time, in memory only,
so a backend restart ends them.
"""
from __future__ import annotations

import asyncio
import contextlib
import hashlib
import json
import logging
import re
import shutil
import tempfile
import time
import uuid
from pathlib import Path
from typing import Any, Iterable, Optional

import httpx

from . import ace_music_voice as voice
from . import aproc, db, features, gen_queue, lyrics_timing, stems, track_store
from .ace_music_voice import Preparation, Report, _ask, _dict, _find, _pick, _settled
from .config import DATA_DIR
from .error_codes import coded
from .gen_queue import JobError

log = logging.getLogger("ace_music_studio")

# the engine reads a voice from at most this much of the reference: its loudest passage
REFERENCE_S = 30
MIN_REFERENCE_S = 3
MAX_SHIFT = 24
# the engine has no limit of its own: this one keeps the wait bounded
MAX_TRACK_S = 15 * 60
FETCH_S = 5 * 60
FFMPEG_S = 10 * 60
# the parts of a separation add up to the song this well (dB) when both have the same alignment
FITS_DB = 15.0

_NAME = re.compile(r"[a-z0-9][a-z0-9_-]{0,39}")
_WHAT = "the track"

# the working folders, one a task: whatever is here at a start was left by a forced close
WORK_DIR = DATA_DIR / "tmp" / "studio"


def _work(kind: str) -> str:
    WORK_DIR.mkdir(parents=True, exist_ok=True)
    return tempfile.mkdtemp(prefix=f"{kind}-", dir=WORK_DIR)


def sweep() -> int:
    """Startup: removes the working folders an interrupted task left; only those, and only in WORK_DIR."""
    removed = 0
    for path in WORK_DIR.iterdir() if WORK_DIR.is_dir() else ():
        if re.fullmatch(r"(?:voice-change|split|stems|level)-[a-z0-9_]{8}", path.name) and path.is_dir() and not path.is_symlink():
            shutil.rmtree(path, ignore_errors=True)
            removed += not path.exists()
    return removed


def bound(duration_ms: Optional[float]) -> float:
    """How long one task may take, in seconds: a processor needs many times the length of the song."""
    return min(6 * 3600, 30 * 60 + 40 * (duration_ms or 300_000) / 1000)


def audio_key(track) -> str:
    """Tells one audio file of a track from another: what was made of a file that changed is made again."""
    try:
        st = Path(track["audio_path"] or "").stat()
    except OSError:
        return ""
    return f"{st.st_size}:{st.st_mtime_ns}"


# ---------------------------------------------------------------- requests

def _track(raw: Any, name: str = "track_id"):
    if isinstance(raw, bool) or not isinstance(raw, int) or raw < 1:
        raise ValueError(f"{name} must be a track id")
    track = db.get_track(raw)
    if track is None or track["deleted_at"] is not None:
        raise coded(ValueError(f"track {raw} does not exist"), "track_not_found")
    if not Path(track["audio_path"] or "").is_file():
        raise coded(ValueError(f"the audio file of track {raw} is missing"), "audio_missing")
    if (track["duration_ms"] or 0) > MAX_TRACK_S * 1000:
        raise coded(ValueError(f"a track of at most {MAX_TRACK_S // 60} minutes can be taken"), "track_too_long")
    return track


def _seconds(raw: Any, name: str) -> float:
    if isinstance(raw, bool) or not isinstance(raw, (int, float)) or not 0 <= raw < 1e6:
        raise ValueError(f"{name} must be a number of seconds, 0 or more")
    return round(float(raw), 2)


def _model(raw: Any, kind: str, name: str = "model") -> Optional[str]:
    if raw is None:
        return None
    if features.ACE_MUSIC_STUDIO_MODELS.get(raw if isinstance(raw, str) else "", {}).get("kind") != kind:
        known = ", ".join(m for m, d in features.ACE_MUSIC_STUDIO_MODELS.items() if d["kind"] == kind)
        raise coded(ValueError(f"{name} must be one of: {known}"), "unknown_model")
    return raw


def _object(raw: Any) -> dict:
    if not isinstance(raw, dict):
        raise ValueError("must be an object with a track_id")
    return raw


def clean_voice_change(raw: Any) -> dict[str, Any]:
    raw = _object(raw)
    track = _track(raw.get("track_id"))
    ref = raw.get("reference")
    if not isinstance(ref, dict):
        raise ValueError("reference must be an object with the track_id of the track with the voice")
    source = _track(ref.get("track_id"), "reference.track_id")
    if source["id"] == track["id"]:
        raise coded(ValueError("the voice must come from another track"), "same_track")
    reference: dict[str, Any] = {"track_id": source["id"]}
    if ref.get("start") is None and ref.get("end") is not None:
        raise ValueError("reference.end needs reference.start")
    if ref.get("start") is not None:
        start = _seconds(ref["start"], "reference.start")
        end = _seconds(ref["end"], "reference.end") if ref.get("end") is not None else start + REFERENCE_S
        if source["duration_ms"]:
            end = min(end, round(source["duration_ms"] / 1000, 2))
        if end - start < MIN_REFERENCE_S:
            raise coded(ValueError(f"the passage with the voice must be at least {MIN_REFERENCE_S} seconds long"), "passage_too_short")
        if end - start > REFERENCE_S + 0.01:
            raise coded(ValueError(f"the passage with the voice can be at most {REFERENCE_S} seconds long"), "passage_too_long")
        reference.update(start=start, end=round(end, 2))
    shift = raw.get("pitch_shift", 0)
    if isinstance(shift, bool) or not isinstance(shift, (int, float)) or shift != int(shift) or abs(shift) > MAX_SHIFT:
        raise coded(ValueError(f"pitch_shift must be a whole number of semitones from -{MAX_SHIFT} to {MAX_SHIFT}"), "bad_pitch")
    title = raw.get("title")
    if title is not None and (not isinstance(title, str) or len(title) > 200):
        raise ValueError("title must be a text of at most 200 characters")
    return {"track_id": track["id"], "reference": reference, "pitch_shift": int(shift), "model": _model(raw.get("model"), "svc"),
            "separation_model": _model(raw.get("separation_model"), "sep", "separation_model"), "title": (title or "").strip() or None}


# what a saved language says when it says nothing
_NO_LANGUAGE = ("", "unknown", "auto", "none", "null")


def song_language(track) -> Optional[str]:
    """The language the track is sung in, for the recogniser: the one it was made with, else the one its lyrics' letters
    give away, else (a file from the computer has no lyrics) its title's.
    None: not known, or one the recogniser does not have (Kazakh, Ukrainian): a guess would be wrong then."""
    params = json.loads(track["params_json"] or "{}")
    for key in ("language", "vocal_language"):
        saved = str(params.get(key) or "").strip().casefold()
        if saved in _NO_LANGUAGE:
            continue
        code = {"tl": "fil"}.get(saved, re.split(r"[-_]", saved)[0])
        return next((c for c, name in lyrics_timing.LANGUAGES.items() if code == c or saved == name.casefold()), None)
    # the letters of the lyrics are a better judge of the language than the first seconds of a song
    return lyrics_timing.guess_language((track["lyrics"] or "").strip() or track["title"] or "")


def clean_words(raw: Any) -> dict[str, Any]:
    raw = _object(raw)
    track, language = _track(raw.get("track_id")), raw.get("language")
    if language is not None and (not isinstance(language, str) or language not in lyrics_timing.LANGUAGES):
        raise coded(ValueError("language must be one of: " + ", ".join(lyrics_timing.LANGUAGES)), "unknown_language")
    return {"track_id": track["id"], "language": language or song_language(track),
            "force": raw.get("force") is True}


def clean_split(raw: Any) -> dict[str, Any]:
    raw = _object(raw)
    model = _model(raw.get("model"), "sep")
    if model is None:
        raise ValueError("model must name the separation model")
    return {"track_id": _track(raw.get("track_id"))["id"], "model": model, "force": raw.get("force") is True}


def _check(feature: str, *models: Optional[str]) -> None:
    """ValueError when this install cannot do it, or lacks a model that was asked for by name."""
    reason = features.ace_music_studio_reason(feature)
    if reason:
        raise coded(ValueError(features.ace_music_studio_reason_text(feature, reason)), reason)
    for name in filter(None, models):
        m = features.ACE_MUSIC_STUDIO_MODELS[name]
        if name not in features.ace_music_tools(m["kind"]):
            raise coded(ValueError(f"{name} is not installed ({m['bytes'] / 1e6:.0f} MB, licence: {m['license']})"), "model_missing")


def _in_language(row, code: Optional[str]) -> bool:
    """The words kept were heard in this language (None: any will do)."""
    return code in (None, row["asked"]) or lyrics_timing.LANGUAGES[code].casefold() == (row["language"] or "").casefold()


_WORK: dict[str, Any] = {}


def start(request: dict[str, Any], kind: str) -> Preparation:
    """ValueError: it cannot be done here; Busy: not now. What was found before is ready at once, without the engine."""
    active = voice._active()
    if active is not None and active.kind == kind and active.request == request:
        return active
    if kind != "voice_change" and not request["force"]:
        track = db.get_track(request["track_id"])
        row = db.get_words(track["id"]) if kind == "words" else db.get_split(track["id"], request["model"])
        if row is not None and row["audio_key"] == audio_key(track) and (
                _row_files(row) if kind == "split" else _in_language(row, request["language"])):
            return voice._keep(Preparation(uuid.uuid4().hex, request, "ready", kind=kind))
    _check(kind, request.get("model"), request.get("separation_model"))
    return voice.launch(Preparation(uuid.uuid4().hex, request, kind=kind, work=_WORK[kind]))


# a kind of preparation -> its route
ROUTES = {"voice_change": "voice-change", "words": "words", "split": "split"}
RECENT_S = 10 * 60


def recent() -> list[dict[str, Any]]:
    """The tools at work now and those that ended in the last RECENT_S, the running one first, then the newest: a page
    that was opened again finds its work by this."""
    since = time.monotonic() - RECENT_S
    out = []
    for prep in reversed(list(voice._preparations.values())):
        if prep.kind in ROUTES and (prep.ended is None or prep.ended >= since):
            d = prep.as_dict()
            out.append({"kind": ROUTES[prep.kind], **{k: d[k] for k in ("id", "track_id", "status", "progress", "error", "code")},
                        **({"new_track_id": d["new_track_id"]} if prep.kind == "voice_change" else {})})
    return sorted(out, key=lambda job: job["status"] in voice.ENDED)


# ---------------------------------------------------------------- on the engine

async def _copy(base: str, track, report: Report, what: str) -> str:
    """The engine's song that is this track, uploaded when it has none (or one of an older file)."""
    song, key = db.get_voice_song(track["id"]), audio_key(track)
    if song is not None and db.voice_song_key(track["id"]) not in (None, key):
        log.info("the audio of track %s changed: a new copy for ACE Music", track["id"])
        song = None
    if song is not None and await _find(f"{base}/api/sessions/{song}/stems", what) is None:
        song = None
    if song is None:
        report("uploading", None)
        song = await voice._upload(base, track, what)
        # kept at once: a task cancelled later goes on from here
        db.set_voice_song(track["id"], song)
        db.set_voice_song_key(track["id"], key)
    return song


def _live(track_id: int, what: str):
    track = db.get_track(track_id)
    if track is None or track["deleted_at"] is not None:
        raise coded(JobError(f"{what} is gone"), "track_not_found")
    return track


async def _task(base: str, song: str, path: str, body: dict, report: Report, step: str, limit: float, what: str) -> dict:
    """Runs one task on a track of the song (POST stems/<path>) and returns its finished job."""
    report(step, None)
    await _ask("POST", f"{base}/api/sessions/{song}/stems/{path}", voice.ASK_S, f"start to {what}", json=body)
    job = _dict((await _settled(base, song, lambda share: report(step, share), limit, what)).get("job"))
    if job.get("status") != "complete":
        why = job.get("error") or job.get("status") or "no answer"
        raise coded(JobError(f"ACE Music could not {what}: {why}"), "out_of_memory" if voice.out_of_memory(why) else "engine_failed")
    return job


async def _fetch(base: str, song: str, name: str, dst: Path) -> Path:
    """One separated track as the engine keeps it (Opus)."""
    try:
        got = await asyncio.wait_for(gen_queue._call("GET", f"{base}/api/sessions/{song}/stems/{name}.opus"), FETCH_S)
    except TimeoutError as exc:
        raise voice.StepTimeout(f"ACE Music did not send the {name} within {FETCH_S // 60} min") from exc
    except httpx.HTTPError as exc:
        raise coded(JobError(f"ACE Music did not send the {name}: {str(exc) or exc.__class__.__name__}"), "engine_no_answer") from exc
    if not got.content:
        raise JobError(f"ACE Music sent an empty file for the {name}")
    await asyncio.to_thread(dst.write_bytes, got.content)
    return dst


def _scale(state: dict) -> float:
    """What the engine multiplied its tracks by to store them; dividing gives the level they have in the song."""
    scale = state.get("scale")
    return float(scale) if isinstance(scale, (int, float)) and not isinstance(scale, bool) and scale > 0 else 1.0


def _parts(state: dict) -> list[str]:
    """The separated tracks, without the ones made from them."""
    names = [str(_dict(s).get("name") or "") for s in state.get("stems") or [] if not _dict(s).get("derived")]
    return [n for n in names if _NAME.fullmatch(n)]


# ---------------------------------------------------------------- the audio (ffmpeg)

async def ffmpeg(*args: str) -> str:
    """What ffmpeg says; JobError when it fails. A cancel or the bound kills it."""
    from .api.routes_yue2_upload import get_ffmpeg_bin

    binary = get_ffmpeg_bin()
    if binary is None:
        raise coded(JobError("ffmpeg was not found"), "ffmpeg_missing")
    proc = await aproc.create_subprocess_exec(binary, "-hide_banner", "-nostats", "-nostdin", "-y", *args,
                                              stdout=asyncio.subprocess.DEVNULL, stderr=asyncio.subprocess.PIPE, stream_stdout=False)
    try:
        _out, err = await asyncio.wait_for(proc.communicate(), FFMPEG_S)
    except (asyncio.CancelledError, TimeoutError) as exc:
        if proc.returncode is None:
            proc.kill()
        if isinstance(exc, TimeoutError):
            raise coded(JobError(f"ffmpeg did not finish within {FFMPEG_S // 60} min"), "ffmpeg_failed") from exc
        raise
    text = (err or b"").decode(errors="replace")
    if proc.returncode != 0:
        raise coded(JobError(f"ffmpeg could not process the audio: {text.strip()[-300:]}"), "ffmpeg_failed")
    return text


_STEREO = "aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo"


def mix_graph(gains: list[float]) -> str:
    """The inputs of a command added up, each times its gain (below 0: taken away), as long as the first one."""
    chains = [f"[{i}:a:0]{_STEREO},aeval=val(0)*{g:.8f}|val(1)*{g:.8f}:c=same[a{i}]" for i, g in enumerate(gains)]
    return ";".join([*chains, "".join(f"[a{i}]" for i in range(len(gains))) + f"amix=inputs={len(gains)}:normalize=0:duration=first"])


async def _sum(parts: list[tuple[Path, float]], dst: Path) -> tuple[float, float]:
    """Writes the sum of (file, gain) as 32-bit float and returns its (loudness, peak) in dB."""
    inputs = [a for path, _ in parts for a in ("-i", str(path))]
    said = await ffmpeg(*inputs, "-filter_complex", mix_graph([g for _, g in parts]) + ",astats", "-c:a", "pcm_f32le", str(dst))

    def last(name: str) -> float:
        found = re.findall(rf"{name} level dB:\s*(-?[\d.]+|-?inf|nan)", said)
        return float(found[-1]) if found and found[-1] not in ("inf", "nan") else -200.0

    return max(last("RMS"), -200.0), max(last("Peak"), -200.0)


async def remix(original: Path, parts: dict[str, Path], vocal: str, sung: Path, scale: float, work: Path, dst: Path) -> str:
    """The song with another vocal, as a 24-bit FLAC. The old vocal is taken out of the original itself, so the rest
    stays exactly as it was ("original"). Where the engine's tracks do not line up with our file (an MP3 read with
    another start), the other separated tracks are added up instead ("stems")."""
    others = [(p, 1 / scale) for name, p in parts.items() if name != vocal]
    way = "original"
    if others:
        loud, _ = await _sum([(original, 1.0)], work / "a.wav")
        rest, _ = await _sum([(original, 1.0), *((p, -1 / scale) for p in parts.values())], work / "a.wav")
        if rest > loud - FITS_DB:
            way = "stems"
    base = [(original, 1.0), (parts[vocal], -1 / scale)] if way == "original" else others
    _, peak = await _sum([*base, (sung, 1 / scale)], work / "a.wav")
    # a louder voice may go over full scale: the whole song is turned down by that much, nothing is clipped
    gain = min(0.0, -0.1 - peak)
    await ffmpeg("-i", str(work / "a.wav"), "-af", f"volume={gain:.3f}dB", "-c:a", "flac", "-sample_fmt", "s32", str(dst))
    return way


# ---------------------------------------------------------------- the voice of a song

async def change_voice(base: str, request: dict, report: Report) -> dict[str, Any]:
    await voice.check_engine(base)
    began = time.monotonic()
    track = _live(request["track_id"], _WHAT)
    ref = request["reference"]
    source = _live(ref["track_id"], "the track with the voice")
    # the reference first: its separation is the shorter way to find out that it has no vocal
    source_song = await _copy(base, source, report, "the track with the voice")
    source_state, source_vocal = await voice.separated(base, source_song, report, "the track with the voice",
                                                       bound=bound(source["duration_ms"]))
    song = await _copy(base, track, report, _WHAT)
    state, vocal = await voice.separated(base, song, report, _WHAT, request["separation_model"], bound(track["duration_ms"]))
    model = _pick(_dict(state.get("tools")).get("svc"), request["model"] or "soulx-svc")
    if model is None or (request["model"] and model != request["model"]):
        raise coded(JobError(f"ACE Music cannot run {request['model'] or 'a model that changes voices'} here"), "model_missing")
    work = Path(await asyncio.to_thread(_work, "voice-change"))
    try:
        if "start" in ref:
            whole = await _fetch(base, source_song, source_vocal["name"], work / "reference.opus")
            await ffmpeg("-ss", str(ref["start"]), "-t", str(round(ref["end"] - ref["start"], 2)), "-i", str(whole),
                         "-af", f"{_STEREO},volume={1 / _scale(source_state):.8f}", "-c:a", "pcm_s16le", str(work / "reference.wav"))
            sent = _dict(await _ask("POST", f"{base}/api/sessions/{song}/stems/references", voice.UPLOAD_S, "take the voice",
                                    content=await asyncio.to_thread((work / "reference.wav").read_bytes),
                                    headers={"Content-Type": "application/octet-stream"}))
            if not sent.get("upload"):
                raise JobError("ACE Music did not take the voice")
            reference = {"upload": sent["upload"]}
        else:
            reference = {"song": source_song, "track": source_vocal["name"]}
        job = await _task(base, song, f"{vocal['name']}/convert",
                          {"model": model, "reference": reference, "pitch_shift": request["pitch_shift"]},
                          report, "converting", bound(track["duration_ms"]), "change the voice")
        sung = str(job.get("output") or "")
        if not _NAME.fullmatch(sung):
            raise JobError("ACE Music did not say where the new voice is")
        try:
            report("mixing", None)
            parts = {name: await _fetch(base, song, name, work / f"part-{name}.opus") for name in _parts(state)}
            made = await _fetch(base, song, sung, work / "sung.opus")
            way = await remix(Path(track["audio_path"]), parts, vocal["name"], made, _scale(state), work, work / "song.flac")
        finally:
            await _drop(base, song, sung)
        report("saving", None)
        used = {"source_track_id": track["id"], "source_title": track["title"], "source_model": track["model"],
                "reference": {**ref, "title": source["title"]}, "pitch_shift": request["pitch_shift"], "model": model,
                "license": job.get("license") or features.ACE_MUSIC_STUDIO_MODELS.get(model, {}).get("license"),
                "separation_model": state.get("model"), "accompaniment": way,
                "engine_version": ".".join(map(str, await voice.engine_version(base)))}
        row = await asyncio.to_thread(_store, track, source, request, used, work / "song.flac", (time.monotonic() - began) * 1000)
    finally:
        await asyncio.to_thread(shutil.rmtree, work, True)
    return {**request, "model": model, "separation_model": state.get("model"), "new_track_id": row["id"]}


async def _drop(base: str, song: str, name: str) -> None:
    """The engine's own copy of the new voice is not needed once it is fetched."""
    try:
        await asyncio.wait_for(gen_queue._call("POST", f"{base}/api/sessions/{song}/stems/{name}/delete", json={}), voice.CANCEL_S)
    except Exception as exc:  # noqa: BLE001 - only disk space
        log.warning("could not remove %s of ACE Music's song %s: %s", name, song, exc)


def _store(track, source, request: dict, used: dict, audio: Path, wall_ms: float):
    params = json.loads(track["params_json"] or "{}")
    # what describes the music still holds; what names the engine's take or how it was made does not
    kept = {k: params[k] for k in ("caption", "style", "prompt", "genre", "bpm", "key_scale", "keyscale", "language",
                                          "vocal_language") if params.get(k)}
    abc = None
    # the melody of the notes is the voice's: moved by other than octaves it is not theirs any more
    if track["abc_path"] and request["pitch_shift"] % 12 == 0:
        try:
            abc = Path(track["abc_path"]).read_text(encoding="utf-8")
        except (OSError, UnicodeDecodeError):
            log.warning("the notes of track %s could not be read", track["id"])
    with audio.open("rb") as f:
        return track_store.store_track(
            model="editor", title=request["title"] or f"{track['title'] or 'Track'} ({source['title'] or 'new voice'})",
            lyrics=track["lyrics"] or "", seed=None, duration_ms=track["duration_ms"], wall_ms=wall_ms,
            params={**kept, "voice_change": used}, audio=f, ext="flac", abc=abc)


# ---------------------------------------------------------------- the words of a song

async def find_words(base: str, request: dict, report: Report) -> dict[str, Any]:
    await voice.check_engine(base)
    track = _live(request["track_id"], _WHAT)
    key, limit = audio_key(track), bound(track["duration_ms"])
    song = await _copy(base, track, report, _WHAT)
    state, vocal = await voice.separated(base, song, report, _WHAT, bound=limit)
    language = lyrics_timing.LANGUAGES.get(request["language"] or "")
    url = f"{base}/api/sessions/{song}/stems/{vocal['name']}/lyrics"
    raw = _dict(await _ask("GET", url, voice.ASK_S, "send the words")) if vocal.get("lyrics") and not request["force"] else {}
    # recognised before for a singer by reference, maybe in a language the engine guessed wrong
    if not raw or (language and str(raw.get("language") or "").casefold() != language.casefold()):
        model = _pick(_dict(state.get("tools")).get("asr"), "qwen3-asr")
        if model is None:
            raise coded(JobError("ACE Music cannot run a model that recognises words here"), "model_missing")
        await _task(base, song, f"{vocal['name']}/lyrics", {"model": model, **({"language": language} if language else {})},
                    report, "recognising", limit, "recognise the words")
        raw = _dict(await _ask("GET", url, voice.ASK_S, "send the words"))
    report("saving", None)
    heard = await asyncio.to_thread(lyrics_timing.heard, raw)
    if audio_key(_live(track["id"], _WHAT)) != key:
        raise coded(JobError("the audio of the track changed meanwhile: try again"), "audio_changed")
    db.save_words(track["id"], key, request["language"], str(raw.get("language") or "") or None, str(raw.get("model") or "") or None, heard)
    # counted now, so that the next track list does not have to
    await asyncio.to_thread(tallies, [_live(track["id"], _WHAT)])
    return dict(request)


def words(track) -> Optional[dict[str, Any]]:
    """The words kept for a track, laid onto its lyrics as they are now; None when there are none, or of another file."""
    row = db.get_words(track["id"])
    if row is None or row["audio_key"] != audio_key(track):
        return None
    heard = json.loads(row["lines_json"])
    aligned = lyrics_timing.align(track["lyrics"] or "", heard) if (track["lyrics"] or "").strip() else None
    return {"language": row["language"], "model": row["model"], "created_at": row["created_at"], "heard": heard, "lyrics": aligned}


# part of what a tally was counted for: raise it when lyrics_timing.align judges lines in another way
_TALLY = "1"


def tallies(tracks: Iterable[Any]) -> dict[int, dict[str, Any]]:
    """{track id: {bad, total, language}} of the tracks whose words were recognised: how many of the sung lines of the
    lyrics were heard badly or not at all (every state but "matched" of lyrics_timing.align), and the language heard.
    total 0: there are no lyrics to compare with. One query for a whole list; the count is kept, and made again only for
    other lyrics."""
    kept = {r["track_id"]: r for r in db.list_words_tallies()}
    out: dict[int, dict[str, Any]] = {}
    stale: dict[int, tuple[Any, str]] = {}
    for track in tracks:
        row = kept.get(track["id"])
        if row is None or row["audio_key"] != audio_key(track):
            continue
        of = hashlib.sha256(f"{_TALLY}\n{track['lyrics'] or ''}".encode("utf-8", "replace")).hexdigest()[:16]
        if row["tally_of"] == of:
            out[track["id"]] = {"bad": row["bad"], "total": row["total"], "language": row["language"]}
        else:
            stale[track["id"]] = (track, of)
    counted = []
    for track_id, lines in (db.words_lines(list(stale)) if stale else {}).items():
        track, of = stale[track_id]
        aligned = lyrics_timing.align(track["lyrics"] or "", json.loads(lines))
        bad, total = aligned["sung"] - aligned["matched"], aligned["sung"]
        out[track_id] = {"bad": bad, "total": total, "language": kept[track_id]["language"]}
        counted.append((bad, total, of, track_id, kept[track_id]["created_at"]))
    if counted:
        db.save_words_tallies(counted)
    return out


# ---------------------------------------------------------------- another separation

def _row_files(row) -> dict[str, Path]:
    """The parts of a separation; {} when one of its files is gone."""
    files = {n: Path(p) for n, p in json.loads(row["files_json"]).items()}
    return files if all(p.is_file() for p in files.values()) else {}


async def split(base: str, request: dict, report: Report) -> dict[str, Any]:
    await voice.check_engine(base)
    track, model = _live(request["track_id"], _WHAT), request["model"]
    key, limit = audio_key(track), bound(track["duration_ms"])
    song = await _copy(base, track, report, _WHAT)
    state, _vocal = await voice.separated(base, song, report, _WHAT, model, limit)
    report("saving", None)
    # a folder of its own: on Windows the files of the one before cannot be replaced while somebody listens to them
    parent = db.splits_dir(track["model"], track["id"])
    final = parent / f"{model}.{uuid.uuid4().hex[:8]}"
    work = Path(await asyncio.to_thread(_work, "split"))
    try:
        (work / "out").mkdir()
        names = _parts(state)
        for name in names:
            got = await _fetch(base, song, name, work / f"{name}.opus")
            await ffmpeg("-i", str(got), "-af", f"{_STEREO},volume={1 / _scale(state):.8f}", "-c:a", "flac", "-sample_fmt", "s16",
                         str(work / "out" / f"{name}.flac"))

        def keep() -> None:
            parent.mkdir(parents=True, exist_ok=True)
            try:
                shutil.move(str(work / "out"), str(final))
                db.save_split(track["id"], model, key, state.get("license") or features.ACE_MUSIC_STUDIO_MODELS[model]["license"],
                              {name: str(final / f"{name}.flac") for name in names})
            except BaseException:
                shutil.rmtree(final, ignore_errors=True)
                raise
            _drop_folders(parent, model, final)

        await asyncio.to_thread(keep)
    finally:
        await asyncio.to_thread(shutil.rmtree, work, True)
    return dict(request)


def _drop_folders(parent: Path, model: str, keep: Optional[Path] = None) -> None:
    """Removes the folders of a model's earlier separations. What is still open stays until the next time."""
    for path in parent.iterdir() if parent.is_dir() else ():
        # model names have no dot, so "htdemucs" does not match a folder of "htdemucs-6s"
        if path != keep and re.fullmatch(rf"{re.escape(model)}(?:\.[0-9a-f]{{8}})?", path.name):
            shutil.rmtree(path, ignore_errors=True)


def fold(names: list[str]) -> Optional[dict[str, list[str]]]:
    """Which parts make up each of the four stems every page knows (stems.STEM_NAMES); None when they do not: a model
    that only takes the vocal out has no drums and no bass."""
    out: dict[str, list[str]] = {n: [] for n in stems.STEM_NAMES}
    for name in names:
        out["vocals" if name.startswith(("vocal", "singing", "lead")) else "drums" if name.startswith("drum")
            else "bass" if name.startswith("bass") else "other"].append(name)
    return out if all(out.values()) else None


def split_files(track) -> list[dict[str, Path]]:
    """The parts of each separation of the track's audio as it is now, newest first."""
    key = audio_key(track)
    return [files for row in db.list_splits(track["id"]) if row["audio_key"] == key and (files := _row_files(row))]


async def mix(parts: list[Path], dst: Path) -> None:
    """The parts added up as a 16-bit WAV; turned down as a whole when that goes over full scale."""
    raw = dst.with_name(dst.name + ".f32.wav")
    try:
        _, peak = await _sum([(p, 1.0) for p in parts], raw)
        await ffmpeg("-i", str(raw), "-af", f"volume={min(0.0, -0.1 - peak):.3f}dB", "-c:a", "pcm_s16le", str(dst))
    finally:
        raw.unlink(missing_ok=True)


def splits(track) -> list[dict[str, Any]]:
    out = []
    for row in db.list_splits(track["id"]):
        files = _row_files(row)
        if files and row["audio_key"] == audio_key(track):
            m = features.ACE_MUSIC_STUDIO_MODELS.get(row["model"], {})
            out.append({"model": row["model"], "license": row["license"], "noncommercial": m.get("noncommercial", False),
                        "unclear": m.get("unclear", False), "created_at": row["created_at"], "usable_as_stems": fold(list(files)) is not None,
                        "stems": {n: f"/api/ace-music/split-track/{track['id']}/{row['model']}/{n}" for n in files}})
    return out


# tracks whose stems are being replaced now
_folding: set[int] = set()


async def use_as_stems(track, model: str) -> dict[str, str]:
    """Makes a separation the track's stems, for the player, the Editor and MIDI: more parts are added up to the usual
    four. The stems there were are replaced. LookupError: no such separation; ValueError: it has not all four; Busy."""
    row = db.get_split(track["id"], model)
    files = _row_files(row) if row is not None and row["audio_key"] == audio_key(track) else {}
    if not files:
        raise coded(LookupError("separation not found"), "split_not_found")
    plan = fold(list(files))
    if plan is None:
        raise coded(ValueError(f"{model} gives no separate drums and bass: it cannot replace the four stems"), "not_four_stems")
    if stems.is_active(track["id"]) or track["id"] in _folding:
        raise voice.Busy("a separation of this track is in progress")
    _folding.add(track["id"])
    folder = db.stems_dir(track["model"], track["id"])
    work = Path(await asyncio.to_thread(_work, "stems"))
    try:
        for stem, names in plan.items():
            await ffmpeg(*(a for n in names for a in ("-i", str(files[n]))), "-filter_complex", mix_graph([1.0] * len(names)),
                         "-c:a", "pcm_s16le", str(work / f"{stem}.wav"))
        if stems.is_active(track["id"]):
            raise voice.Busy("a separation of this track is in progress")

        def keep() -> None:
            # a folder of their own: the stems there were stay whole until the new ones are the track's
            final = folder / f"split.{uuid.uuid4().hex[:8]}"
            try:
                final.mkdir(parents=True)
                for stem in plan:
                    shutil.move(str(work / f"{stem}.wav"), str(final / f"{stem}.wav"))
                db.update_track_stems(track["id"], {stem: str(final / f"{stem}.wav") for stem in plan})
            except BaseException as exc:
                shutil.rmtree(final, ignore_errors=True)
                if isinstance(exc, OSError):
                    raise JobError(f"The new stems could not be saved, the track keeps those it had: {exc}") from exc
                raise
            # what is still open (a player, the Editor) stays until the next time
            for path in folder.iterdir():
                if path == final:
                    continue
                if path.is_dir():
                    shutil.rmtree(path, ignore_errors=True)
                else:
                    with contextlib.suppress(OSError):
                        path.unlink()

        await asyncio.to_thread(keep)
        stems.forget(track["id"])
    finally:
        _folding.discard(track["id"])
        await asyncio.to_thread(shutil.rmtree, work, True)
    return {stem: f"/api/tracks/{track['id']}/stems/{stem}" for stem in plan}


def forget_split(track, model: str) -> bool:
    if db.get_split(track["id"], model) is None:
        return False
    db.drop_split(track["id"], model)
    _drop_folders(db.splits_dir(track["model"], track["id"]), model)
    return True


_WORK.update(voice_change=change_voice, words=find_words, split=split)
