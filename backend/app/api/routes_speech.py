"""Speech from text (app/speech.py): what it can do, start a text, follow it, stop it."""
from __future__ import annotations

import asyncio
from typing import Any

from fastapi import APIRouter, Body, HTTPException

from .. import speech

router = APIRouter(prefix="/api/speech", tags=["speech"])


def _job(job_id: str) -> speech.Job:
    job = speech.get(job_id)
    if job is None:
        raise HTTPException(status_code=404, detail="speech job not found")
    return job


@router.get("")
async def info() -> dict:
    return await asyncio.to_thread(speech.info)


@router.post("")
async def start(body: Any = Body(None)) -> dict:
    try:
        return speech.start(body).view()
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except (speech.Busy, FileNotFoundError) as exc:
        raise HTTPException(status_code=409, detail=str(exc)) from exc


@router.get("/jobs/{job_id}")
async def job(job_id: str) -> dict:
    return _job(job_id).view()


@router.post("/jobs/{job_id}/cancel")
async def cancel(job_id: str) -> dict:
    found = _job(job_id)
    speech.cancel(found)
    if found.task is not None and found.status != "saving":
        await asyncio.wait([found.task], timeout=15)
    return found.view()
