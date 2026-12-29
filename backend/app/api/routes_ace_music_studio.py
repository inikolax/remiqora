"""ACE Music's tools for finished songs (app/ace_music_studio.py), for any track of the library. Each is started, polled
and cancelled like the preparations of routes_ace_music_voice.py, answers {id, status, progress, error, ...what was
asked}, and shares the GPU with them. An error has a `code` beside its text, in the job and in a refusal
({detail, code}): app/error_codes.py. GET /active finds the work again after the page was reloaded.

status: starting, loading, uploading, separating, then recognising | converting, mixing, saving; ready, error or
cancelled. progress is 0 to 1 within the step, or null."""
from __future__ import annotations

import asyncio
from typing import Any, Literal
from urllib.parse import quote

from fastapi import APIRouter, Response
from fastapi.responses import FileResponse

from .. import ace_music_studio as studio
from .. import ace_music_voice, db, engine_parts, features, lyrics_timing, tagging
from ..error_codes import CodedError, CodedRoute, code_of
from .routes_ace_music_voice import _cancel, _status

router = APIRouter(prefix="/api/ace-music", tags=["ace-music"], route_class=CodedRoute)


def _start(clean, body: dict[str, Any], kind: str) -> dict:
    """409: not possible on this install (the features' ace_music_<kind>_reason says why), or the GPU is busy."""
    try:
        request = clean(body)
    except ValueError as exc:
        raise CodedError(400, str(exc), code_of(exc, "bad_request")) from exc
    try:
        return studio.start(request, kind).as_dict()
    except (ValueError, ace_music_voice.Busy) as exc:
        raise CodedError(409, str(exc), code_of(exc, "unavailable")) from exc


def _track(track_id: int):
    track = db.get_track(track_id)
    if track is None or track["deleted_at"] is not None:
        raise CodedError(404, "track not found", "track_not_found")
    return track


@router.get("/studio")
async def studio_models() -> dict:
    """The models of these tools: {id, kind (svc, asr, sep), bytes, license, noncommercial, unclear, stems, installed,
    default, part, download}, and for each tool that cannot be used the reason in words. `part`: what POST
    /api/engines/parts/{part}/download (and /cancel) takes; `download`: {status, done, total, error} or null."""
    def look() -> dict:
        reasons = {f: features.ace_music_studio_reason(f) for f in features.ACE_MUSIC_STUDIO}
        models = [{**m, "part": (part := engine_parts.ace_music_tool_part(m["id"])), "download": engine_parts.download_state(part)}
                  for m in features.ace_music_studio_models()]
        return {"models": models, "languages": lyrics_timing.LANGUAGES,
                "missing": {f: features.ace_music_studio_reason_text(f, r) for f, r in reasons.items() if r}}

    return await asyncio.to_thread(look)


@router.get("/active")
async def active_jobs() -> dict:
    """{jobs: [{kind (voice-change, words, split: the route it is polled at), id, track_id, status, progress, error, code,
    new_track_id (of a voice change)}]}: running now or ended in the last 10 minutes."""
    return {"jobs": studio.recent()}


# ---------------------------------------------------------------- the voice of a song

@router.post("/voice-change")
async def start_voice_change(body: dict[str, Any]) -> dict:
    """{track_id, reference: {track_id, start?, end?}, pitch_shift?, model?, separation_model?, title?}. new_track_id is
    set once it is ready."""
    return _start(studio.clean_voice_change, body, "voice_change")


@router.get("/voice-change/{prep_id}")
async def voice_change_status(prep_id: str) -> dict:
    return _status(prep_id, "voice_change").as_dict()


@router.post("/voice-change/{prep_id}/cancel")
async def cancel_voice_change(prep_id: str) -> dict:
    return await _cancel(prep_id, "voice_change")


# ---------------------------------------------------------------- the words of a song

@router.post("/words")
async def start_words(body: dict[str, Any]) -> dict:
    """{track_id, language? (a code of /studio's languages), force?}. Ready at once when they were found before."""
    return _start(studio.clean_words, body, "words")


@router.get("/words/{prep_id}")
async def words_status(prep_id: str) -> dict:
    return _status(prep_id, "words").as_dict()


@router.post("/words/{prep_id}/cancel")
async def cancel_words(prep_id: str) -> dict:
    return await _cancel(prep_id, "words")


async def _words(track_id: int) -> tuple[Any, dict]:
    track = _track(track_id)
    found = await asyncio.to_thread(studio.words, track)
    if found is None:
        raise CodedError(404, "the words of this track have not been recognised yet", "words_not_checked")
    return track, found


@router.get("/words-track/{track_id}")
async def track_words(track_id: int) -> dict:
    """{language, model, created_at, heard: [{start, end, text, words: [{word, start, end}]}], lyrics: null or {fits, sung,
    matched, lines: [{line, text, sung, start, end, score, state}]}}: the words heard, and the track's own lyrics with
    their times (lyrics_timing.align). 404 until they were recognised, and again when the audio changed."""
    return (await _words(track_id))[1]


@router.get("/words-track/{track_id}/file")
async def words_file(track_id: int, format: Literal["lrc", "srt"] = "lrc", source: Literal["auto", "lyrics", "heard"] = "auto") -> Response:
    """Subtitles to download. auto: the track's own lyrics when half of their lines were found, else the words heard."""
    track, found = await _words(track_id)
    rows = lyrics_timing.timed_lines(found["heard"], found["lyrics"], source)
    if not rows:
        raise CodedError(409, "no line has a time" + (" in the lyrics" if source == "lyrics" else ""), "no_times")
    text = lyrics_timing.to_srt(rows) if format == "srt" else lyrics_timing.to_lrc(rows, track["title"] or "")
    name = tagging.download_name({"title": track["title"] or f"track {track_id}"}, format)
    return Response(text, media_type="text/plain; charset=utf-8", headers={
        "Content-Disposition": f"attachment; filename*=UTF-8''{quote(name, safe='')}"})


# ---------------------------------------------------------------- another separation

@router.post("/split")
async def start_split(body: dict[str, Any]) -> dict:
    """{track_id, model, force?}. The track's own stems stay as they are."""
    return _start(studio.clean_split, body, "split")


@router.get("/split/{prep_id}")
async def split_status(prep_id: str) -> dict:
    return _status(prep_id, "split").as_dict()


@router.post("/split/{prep_id}/cancel")
async def cancel_split(prep_id: str) -> dict:
    return await _cancel(prep_id, "split")


@router.get("/split-track/{track_id}")
async def track_splits(track_id: int) -> dict:
    """{splits: [{model, license, noncommercial, unclear, created_at, usable_as_stems, stems: {name: url}}]}, newest first."""
    return {"splits": await asyncio.to_thread(studio.splits, _track(track_id))}


@router.get("/split-track/{track_id}/{model}/{stem}")
async def split_file(track_id: int, model: str, stem: str) -> FileResponse:
    _track(track_id)
    row = db.get_split(track_id, model)
    path = studio._row_files(row).get(stem) if row is not None else None
    if path is None:
        raise CodedError(404, "stem file not found", "stem_not_found")
    return FileResponse(path)


@router.post("/split-track/{track_id}/{model}/use")
async def use_split(track_id: int, model: str) -> dict:
    """Replaces the track's four stems with this separation. 409 when it has no separate drums and bass."""
    try:
        return {"stems": await studio.use_as_stems(_track(track_id), model)}
    except LookupError as exc:
        raise CodedError(404, str(exc), "split_not_found") from exc
    except (ValueError, ace_music_voice.Busy) as exc:
        raise CodedError(409, str(exc), code_of(exc, "unavailable")) from exc
    except studio.JobError as exc:
        raise CodedError(500, str(exc), code_of(exc, "internal")) from exc


@router.delete("/split-track/{track_id}/{model}")
async def delete_split(track_id: int, model: str) -> dict:
    if not await asyncio.to_thread(studio.forget_split, _track(track_id), model):
        raise CodedError(404, "separation not found", "split_not_found")
    return {"deleted": True}
