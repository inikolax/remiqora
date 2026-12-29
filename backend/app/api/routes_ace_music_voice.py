"""What ACE Music prepares ahead of a take, from the form (app/ace_music_voice.py). The page starts a preparation, polls
it, and shows what came out; a take prepares what it needs by itself (POST /api/jobs) and finds what was prepared here.

* /voice: a singer by reference (request.voice), with the words it recognised for correction.
* /style: a style by reference (request.style).
* /edit: a track ACE Music did not make, encoded so that request.retake can edit it.
* /plan: the plan of a song without its music, to be read and changed before it is made.

A preparation: {id, status, progress, error, code (what kind of error: app/error_codes.py)} and
* voice: track_id, start, end, lyrics; style: track_id, start, end; edit: track_id - the passage as used once it is
  ready, what was asked before that;
* plan: seed, and plan (null until it is ready): {plan_caption, bpm, keyscale, timesignature, language, duration}.
status: starting, loading (the engine and its models), uploading, separating, recognising, encoding, planning, then
ready, error or cancelled."""
from __future__ import annotations

import asyncio
from typing import Any

from fastapi import APIRouter

from .. import ace_music_options, ace_music_voice, db
from ..error_codes import CodedError, CodedRoute, code_of

router = APIRouter(prefix="/api/ace-music", tags=["ace-music"], route_class=CodedRoute)


def _start(clean, body: dict[str, Any], kind: str) -> dict:
    """409: not possible on this install (the features' ace_music_<feature>_reason says why), or the GPU is busy."""
    try:
        request = clean(body)
    except ValueError as exc:
        raise CodedError(400, str(exc), code_of(exc, "bad_request")) from exc
    try:
        return ace_music_voice.start(request, kind).as_dict()
    except (ValueError, ace_music_voice.Busy) as exc:
        raise CodedError(409, str(exc), code_of(exc, "unavailable")) from exc


def _status(prep_id: str, kind: str) -> ace_music_voice.Preparation:
    prep = ace_music_voice.get(prep_id, kind)
    if prep is None:
        raise CodedError(404, "preparation not found", "job_not_found")
    return prep


async def _cancel(prep_id: str, kind: str) -> dict:
    prep = _status(prep_id, kind)
    await ace_music_voice.cancel(prep_id)
    return prep.as_dict()


async def _delete(what: str, forget, *args) -> dict:
    if busy := ace_music_voice.busy_text():
        raise CodedError(409, busy, "busy_preparing")
    if not await asyncio.to_thread(forget, *args):
        raise CodedError(404, f"{what} not found", "not_found")
    return {"deleted": True}


# ---------------------------------------------------------------- a singer

@router.post("/voice")
async def start_voice(body: dict[str, Any]) -> dict:
    """{track_id, start?, lyrics?}. ACE Music is started when it does not run."""
    return _start(ace_music_voice.clean_request, body, "voice")


@router.get("/voice/{prep_id}")
async def voice_status(prep_id: str) -> dict:
    return _status(prep_id, "voice").as_dict()


@router.post("/voice/{prep_id}/cancel")
async def cancel_voice(prep_id: str) -> dict:
    return await _cancel(prep_id, "voice")


@router.get("/voices")
async def list_voices() -> dict:
    """The singers prepared before, last used first."""
    return {"voices": db.list_voices()}


@router.delete("/voices/{voice_id}")
async def delete_voice(voice_id: int) -> dict:
    """Forgets a prepared singer. Takes made with it stay as they are."""
    return await _delete("singer", db.delete_voice, voice_id)


# ---------------------------------------------------------------- a style

@router.post("/style")
async def start_style(body: dict[str, Any]) -> dict:
    """{track_id, start?}: 20 s from there, else the loudest ones."""
    return _start(lambda raw: ace_music_voice.clean_request(raw, "style"), body, "style")


@router.get("/style/{prep_id}")
async def style_status(prep_id: str) -> dict:
    return _status(prep_id, "style").as_dict()


@router.post("/style/{prep_id}/cancel")
async def cancel_style(prep_id: str) -> dict:
    return await _cancel(prep_id, "style")


@router.get("/styles")
async def list_styles() -> dict:
    """The styles prepared before, last used first."""
    return {"styles": db.list_voices(kind="style")}


@router.delete("/styles/{style_id}")
async def delete_style(style_id: int) -> dict:
    """Forgets a prepared style. Takes made with it stay as they are."""
    return await _delete("style", db.delete_voice, style_id, "style")


# ---------------------------------------------------------------- a track to edit

@router.post("/edit")
async def start_edit(body: dict[str, Any]) -> dict:
    """{track_id}: any track ACE Music did not make itself (at most 10 minutes). 400 for its own takes: they need nothing."""
    def clean(raw: Any) -> dict[str, Any]:
        request = ace_music_voice.clean_request(raw, "edit")
        if ace_music_options.is_engine_song(db.get_track(request["track_id"])):
            raise ValueError("ACE Music made this track: it can be edited as it is")
        return request

    return _start(clean, body, "edit")


@router.get("/edit/{prep_id}")
async def edit_status(prep_id: str) -> dict:
    return _status(prep_id, "edit").as_dict()


@router.post("/edit/{prep_id}/cancel")
async def cancel_edit(prep_id: str) -> dict:
    """The upload stops at once; an encoding that began goes on in the engine to its end."""
    return await _cancel(prep_id, "edit")


@router.get("/edit-track/{track_id}")
async def edit_track(track_id: int) -> dict:
    """Whether a track can be edited: engine_song (as it is), prepared (its encoded copy is there), else it is encoded
    first. caption and lyrics are what the engine is told the track is."""
    track = db.get_track(track_id)
    if track is None or track["deleted_at"] is not None:
        raise CodedError(404, "track not found", "track_not_found")
    own = ace_music_options.is_engine_song(track)
    caption, lyrics = ace_music_voice.track_text(track)
    return {"track_id": track_id, "engine_song": own, "prepared": own or db.voice_song_encoded(track_id),
            "caption": caption, "lyrics": lyrics}


@router.delete("/edit-track/{track_id}")
async def forget_edit(track_id: int) -> dict:
    """Removes the encoded copy of a track (it is made again when needed). Takes made from it stay as they are."""
    return await _delete("prepared track", db.forget_encoded, track_id)


# ---------------------------------------------------------------- a plan

@router.post("/plan")
async def start_plan(body: dict[str, Any]) -> dict:
    """{caption, lyrics?, seed?, duration?, bpm?, keyscale?, timesignature?, language?}."""
    return _start(ace_music_voice.clean_plan_request, body, "plan")


@router.get("/plan/{prep_id}")
async def plan_status(prep_id: str) -> dict:
    return _status(prep_id, "plan").as_dict()


@router.post("/plan/{prep_id}/cancel")
async def cancel_plan(prep_id: str) -> dict:
    return await _cancel(prep_id, "plan")
