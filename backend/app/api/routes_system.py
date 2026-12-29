"""The header's memory meters (app/sysinfo.py), which optional parts are installed (app/features.py) and whether there
is a newer version (app/updates.py)."""
from __future__ import annotations

import asyncio

from fastapi import APIRouter
from pydantic import BaseModel

from .. import features, speech, stems, sysinfo, updates
from ..sfx_cpu import sampler
from ..orchestrator.manager import manager

router = APIRouter(prefix="/api/system")


@router.get("/resources")
async def resources() -> dict:
    groups = manager.process_pids()
    demucs = stems.running_pids()
    if demucs:
        groups["demucs"] = demucs
    # the CPU sample server is Stable Audio too: its RAM counts there
    if sampler.pids():
        groups["stable_audio"] = [*groups.get("stable_audio", []), *sampler.pids()]
    if speech.server.pids():
        groups["speech"] = speech.server.pids()
    # The per-process counters take ~1.5 s on Windows: off the event loop.
    return await asyncio.to_thread(sysinfo.snapshot, groups)


@router.get("/features")
async def installed_features() -> dict:
    return await asyncio.to_thread(features.snapshot)


class UpdateSettings(BaseModel):
    enabled: bool


@router.get("/update")
async def update_state() -> dict:
    return await updates.check()


@router.post("/update/check")
async def check_update() -> dict:
    return await updates.check(force=True)


@router.put("/update")
async def put_update(body: UpdateSettings) -> dict:
    updates.set_enabled(body.enabled)
    return updates.state()
