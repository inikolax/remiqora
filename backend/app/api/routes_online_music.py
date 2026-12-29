"""Songs made online with the user's own ACE Music API key (app/online_music.py). The key goes in and never comes out:
the bodies are read by hand, because FastAPI's own validation errors repeat the input."""
from __future__ import annotations

from typing import Any

from fastapi import APIRouter, Body, HTTPException

from .. import online_music
from ..error_codes import CodedError, CodedRoute

router = APIRouter(prefix="/api/online-music", tags=["online-music"], route_class=CodedRoute)


def _http(exc: Exception) -> HTTPException:
    if isinstance(exc, KeyError):
        return HTTPException(status_code=404, detail="online song not found")
    if getattr(exc, "code", None):
        return CodedError(409, str(exc), exc.code)
    return HTTPException(status_code=400 if isinstance(exc, ValueError) else 409, detail=str(exc))


_ERRORS = (ValueError, KeyError, online_music.Off, online_music.Conflict)


@router.get("")
def info() -> dict:
    return online_music.info()


@router.put("/settings")
async def settings(body: Any = Body(None)) -> dict:
    if not isinstance(body, dict) or not isinstance(body.get("enabled"), bool):
        raise HTTPException(status_code=400, detail="enabled must be true or false")
    await online_music.set_enabled(body["enabled"])
    return online_music.info()


@router.put("/key")
async def save_key(body: Any = Body(None)) -> dict:
    try:
        checked = await online_music.save_key(body.get("key") if isinstance(body, dict) else None)
    except ValueError as exc:
        raise _http(exc) from None
    return {"key_set": True, "checked": checked}


@router.delete("/key")
def delete_key() -> dict:
    online_music.delete_key()
    return {"key_set": online_music.key_set()}


@router.post("/songs")
async def start(body: Any = Body(None)) -> dict:
    try:
        return {"jobs": online_music.start(body)}
    except _ERRORS as exc:
        raise _http(exc) from exc


@router.get("/songs/{job_id}")
def song(job_id: str) -> dict:
    found = online_music.get(job_id)
    if found is None:
        raise HTTPException(status_code=404, detail="online song not found")
    return found


@router.post("/songs/{job_id}/stop")
async def stop(job_id: str) -> dict:
    try:
        return await online_music.stop(job_id)
    except _ERRORS as exc:
        raise _http(exc) from exc


@router.post("/songs/{job_id}/resume")
async def resume(job_id: str) -> dict:
    try:
        return online_music.resume(job_id)
    except _ERRORS as exc:
        raise _http(exc) from exc


@router.delete("/songs/{job_id}")
async def forget(job_id: str) -> dict:
    try:
        online_music.forget(job_id)
    except _ERRORS as exc:
        raise _http(exc) from exc
    return {"ok": True}
