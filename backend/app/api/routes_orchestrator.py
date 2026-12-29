from __future__ import annotations

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from .. import ace_music_voice, features, yue2_memory
from ..config import ALLOW_CONCURRENT_MODELS, YUE2_INSTRUMENTAL_LORA_PATH, yue2_specs
from ..gen_queue import queue as gen_queue
from ..orchestrator.manager import manager
from ..orchestrator.process import StartCancelled

router = APIRouter(prefix="/api/orchestrator", tags=["orchestrator"])


class SwitchRequest(BaseModel):
    model: str


@router.get("/config")
def get_config():
    # not async: the card's memory may be read with nvidia-smi
    return {
        "yue2_specs": yue2_specs(),
        # the instrumental adapter: the page loads YuE2 with it the way the queue does (gen_queue.yue2_session_options)
        "yue2_instrumental": {
            "installed": features.has_yue2_instrumental(),
            "path": str(YUE2_INSTRUMENTAL_LORA_PATH).replace("\\", "/"),
        },
        # the options the queue adds on a small card: a page that loads YuE2 itself adds the same ones
        "yue2_memory": {"saving": yue2_memory.saving(), "session_options": yue2_memory.session_options()},
    }


@router.get("/status")
async def get_status():
    return manager.status_snapshot()


def _message(exc: BaseException) -> str:
    return str(exc) or exc.__class__.__name__


BUSY = "a take is being generated: cancel the take first"
# SheetSage2 has the GPU (gen_queue.gpu_borrow): a switch or a stop would end YuE2 in the middle of the transcription,
# also a switch to the engine of the cover job that asked for it.
BORROWED = "SheetSage2 is writing a score on the GPU: wait a few seconds, then try again"


@router.post("/switch")
async def switch(req: SwitchRequest):
    # A queue job is running (or starting its engine): switching would stop its engine. Asking for the job's own
    # engine changes nothing (while the queue is still starting it, switch_to waits for that start under the
    # manager's lock and returns), and with every engine on its own device nothing is stopped either.
    if gen_queue.gpu_borrowed():
        raise HTTPException(status_code=409, detail=ace_music_voice.busy_text() or BORROWED)
    busy = gen_queue.running_engine()
    if busy is not None and not ALLOW_CONCURRENT_MODELS and req.model != busy:
        raise HTTPException(status_code=409, detail=BUSY)
    # A part the user left out at install: say so instead of a failed start.
    if req.model == "yue2" and not features.has_yue2():
        raise HTTPException(status_code=409, detail="YuE2 is not installed")
    if req.model == "ace_step" and not features.has_ace_step():
        raise HTTPException(status_code=409, detail="ACE-Step is not installed")
    if req.model == "stable_audio" and not features.has_stable_audio():
        detail = "Stable Audio 3 weights are not downloaded" if features.has_stable_audio_env() else "Stable Audio 3 is not installed"
        raise HTTPException(status_code=409, detail=detail)
    if req.model == "ace_music" and not features.has_ace_music():
        raise HTTPException(status_code=409, detail="ACE Music V1 Flash is not installed")
    if req.model == "cover" and not features.has_cover():
        raise HTTPException(status_code=409, detail="the cover engine (sd-server + Z-Image-Turbo) is not installed")
    try:
        await manager.switch_to(req.model)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except StartCancelled as exc:
        raise HTTPException(status_code=409, detail=str(exc)) from exc
    except (RuntimeError, TimeoutError, OSError) as exc:
        # Startup failed (or the previous model could not be stopped: StopFailed); manager.status_snapshot()
        # already reflects the per-model error state/message for the UI to display. OSError: e.g. the engine's
        # executable is missing.
        raise HTTPException(status_code=502, detail=_message(exc)) from exc
    except Exception as exc:  # noqa: BLE001 - any other failure: a message, not a bare 500
        raise HTTPException(status_code=502, detail=_message(exc)) from exc
    return manager.status_snapshot()


@router.post("/stop")
async def stop():
    if gen_queue.gpu_borrowed():
        raise HTTPException(status_code=409, detail=ace_music_voice.busy_text() or BORROWED)
    if gen_queue.running_engine() is not None:
        raise HTTPException(status_code=409, detail=BUSY)
    try:
        await manager.stop_active()
    except Exception as exc:  # noqa: BLE001 - e.g. taskkill could not be run: a message, not a bare 500
        raise HTTPException(status_code=502, detail=_message(exc)) from exc
    return manager.status_snapshot()
