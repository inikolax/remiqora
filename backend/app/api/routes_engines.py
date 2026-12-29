"""The Models page: per engine its downloadable parts and its settings (app/engine_parts.py,
app/engine_settings.py), plus the CPU sample server's settings and life cycle (app/sfx_cpu.py).
Stable Audio 3's weights have their own routes (routes_sa3_weights.py)."""
from __future__ import annotations

import asyncio
import json
import os

import httpx
from fastapi import APIRouter, File, HTTPException, Request, Response, UploadFile
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

from .. import db, download_source, engine_parts, engine_settings, features, midi, sa3_weights, speech
from ..orchestrator.manager import manager
from ..orchestrator.state import ModelStatus
from ..sfx_cpu import BASE_URL as CPU_BASE_URL
from ..sfx_cpu import CPU_MODELS, Settings, sampler, save_settings
from .routes_proxy import _proxy_to

router = APIRouter(prefix="/api", tags=["engines"])

ENGINES = ("ace_step", "yue2", "stable_audio", "demucs", "cover", "ace_music", "speech")


def _engine(engine: str) -> dict:
    out: dict = {}
    if engine in engine_settings.DEFAULTS:
        choices = dict(engine_settings.CHOICES[engine])
        if engine == "ace_step":
            # only what is on disk can be picked
            choices = {k: tuple(v for v in vals if engine_settings.ace_checkpoint_ready(v)) for k, vals in choices.items()}
        elif engine == "stable_audio":
            installed = set(features.stable_audio_models())
            choices = {"preload": tuple(v for v in choices["preload"] if v == "" or v in installed)}
        out["settings"] = engine_settings.get(engine)
        out["choices"] = choices
        out["started"] = manager.started_settings.get(engine) if engine_settings.applies_to_running(engine) else None
    if engine in manager.state.models:
        out["status"] = manager.state.models[engine].status.value
    if engine in ("ace_step", "yue2", "cover", "speech"):
        out["ready"] = engine_parts.engine_ready(engine)
        out["parts"] = engine_parts.snapshot(engine)
        out["on_disk"] = engine_parts.engine_bytes(engine)
    elif engine == "demucs":
        out["ready"] = features.has_demucs()
        out["on_disk"] = _demucs_bytes()
    elif engine == "ace_music":
        # ready: the engine's environment is there, so its weights can be downloaded from the page (has_ace_music in
        # /system/features says whether it can generate)
        out["ready"] = engine_parts.engine_ready(engine)
        out["parts"] = engine_parts.snapshot(engine)
        out["on_disk"] = engine_parts.engine_bytes(engine)
        # the models of its tools for finished songs, in the shape of `parts` (GET /api/ace-music/studio says what each does)
        out["tools"] = engine_parts.snapshot(engine, tools=True)
        out["lms"] = features.ace_music_lms()
        # which choices of the `lm` setting can run here (vLLM needs its own environment)
        out["runtimes"] = features.ace_music_runtimes()
    elif engine == "stable_audio":
        out["ready"] = features.has_stable_audio_env()
        out["on_disk"] = sa3_weights.total_bytes()
    return out


def _demucs_bytes() -> int:
    """Demucs fetches its models from Hugging Face (adefossez/HTDemucs) into the same cache Stable Audio uses."""
    total = 0
    for folder in features._hf_hub_dir().glob("models--adefossez--*"):
        for root, _dirs, files in os.walk(folder):
            for f in files:
                try:
                    total += os.lstat(os.path.join(root, f)).st_size
                except OSError:
                    pass
    return total


def _snapshot() -> dict:
    return {"engines": {e: _engine(e) for e in ENGINES}, "downloading": engine_parts.active(),
            "download_source": download_source.describe()}


@router.get("/engines")
async def engines() -> dict:
    return await asyncio.to_thread(_snapshot)


@router.get("/engines/ace_music/examples")
async def ace_music_examples() -> dict:
    """ACE Music's own 200 example songs (caption + lyrics, 30 languages, 40 instrumentals), read from the engine's
    install, so they are offered as presets without copying them into Remiqora."""
    from ..config import ACE_MUSIC_DIR

    path = ACE_MUSIC_DIR / "src" / "acemusic" / "data" / "examples.json"
    if not path.is_file():
        raise HTTPException(404, "ACE Music examples are not installed")
    data = await asyncio.to_thread(lambda: json.loads(path.read_text(encoding="utf-8")))
    items = data if isinstance(data, list) else data.get("examples") or []
    keep = ("id", "language", "family", "style", "caption", "lyrics")
    return {"examples": [{k: e.get(k) for k in keep} for e in items if isinstance(e, dict) and e.get("caption")]}


_restoring: set[asyncio.Task] = set()


def _restore_engine(model_id: str) -> None:
    """Starts the engine that had the GPU before a transcription, in the background (a Create meanwhile starts its
    own engine through the queue; the manager runs one switch at a time)."""
    from ..gen_queue import queue

    async def run() -> None:
        # The task is created inside the route's `finally`, while gpu_borrow is still held: let the lock go and the
        # queue's waiting job start first, then leave the engine alone when a job runs or waits (it starts the engine
        # it needs, with its own overrides, and a switch here would only cost it extra starts).
        await asyncio.sleep(0)
        if queue.current is not None or db.next_queued_job() is not None:
            return
        # notes to MIDI (MuScriptor) runs in YuE2's server too: switching away would stop it half way
        if midi.busy():
            return
        try:
            await manager.switch_to(model_id)
        except Exception:  # noqa: BLE001 - best effort: the next Create starts the engine anyway
            pass

    task = asyncio.create_task(run())
    _restoring.add(task)
    task.add_done_callback(_restoring.discard)


@router.post("/engines/ace_music/transcribe")
async def ace_music_transcribe(file: UploadFile = File(...)) -> dict:
    """A song's melody, chords and sections as ABC for the notes editor (SheetSage2; the GPU goes to YuE2's server for
    it). Refused while a take is being generated: the GPU belongs to that take."""
    import shutil
    import tempfile
    import time
    from pathlib import Path

    from ..config import DATA_DIR
    from ..gen_queue import JobError, SheetSageTimeout, gpu_borrow, queue, sheetsage_transcribe
    from .routes_tracks import check_upload_size

    check_upload_size(file)
    if queue.current is not None or gpu_borrow.locked():
        raise HTTPException(409, "a take is being generated: wait for it, then try again")
    # the engine that had the GPU comes back once the score is written (SheetSage2 needs the GPU for a few seconds)
    previous = manager.state.active_model
    # the queue starts no job until it is given back (gen_queue.gpu_borrow)
    async with gpu_borrow:
        if queue.current is not None:
            # a job that was waiting for the lock started first
            raise HTTPException(409, "a take is being generated: wait for it, then try again")
        work =Path(tempfile.mkdtemp(prefix="transcribe-", dir=DATA_DIR))
        try:
            src = work / ("song" + (Path(file.filename or "").suffix or ".audio"))

            def copy() -> None:
                with src.open("wb") as out:
                    shutil.copyfileobj(file.file, out)

            await asyncio.to_thread(copy)
            started = time.monotonic()
            abc = await sheetsage_transcribe(src, work / "song.wav")
            return {"abc": abc, "seconds": round(time.monotonic() - started, 1), "restoring": previous}
        except SheetSageTimeout as exc:
            raise HTTPException(504, str(exc)) from exc
        except JobError as exc:
            text = str(exc)
            if "not installed" in text:
                raise HTTPException(409, text) from exc
            if "wrote no score" in text:
                raise HTTPException(422, text) from exc
            raise HTTPException(500, text) from exc
        finally:
            shutil.rmtree(work, ignore_errors=True)
            if previous and previous != "yue2":
                _restore_engine(previous)


@router.put("/engines/{engine}/settings")
async def put_settings(engine: str, body: dict) -> dict:
    if engine == "ace_music" and body.get("lm") and body["lm"] not in features.ace_music_runtimes():
        raise HTTPException(400, f"{body['lm']} is not installed here")
    try:
        engine_settings.save(engine, body)
    except KeyError as exc:
        raise HTTPException(404, f"no settings for {engine}") from exc
    except ValueError as exc:
        raise HTTPException(400, str(exc)) from exc
    return await asyncio.to_thread(_snapshot)


class DownloadSource(BaseModel):
    source: str


@router.put("/engines/download-source")
async def put_download_source(body: DownloadSource) -> dict:
    """Where downloads may come from: auto, official or mirror. Taken by the next download."""
    try:
        await asyncio.to_thread(download_source.save, body.source)
    except ValueError as exc:
        raise HTTPException(400, str(exc)) from exc
    return await asyncio.to_thread(_snapshot)


@router.post("/engines/parts/{part}/download")
async def download_part(part: str) -> dict:
    try:
        await engine_parts.start(part)
    except KeyError as exc:
        raise HTTPException(404, f"unknown part {part}") from exc
    except (RuntimeError, FileNotFoundError) as exc:
        raise HTTPException(409, str(exc)) from exc
    return await asyncio.to_thread(_snapshot)


@router.post("/engines/parts/{part}/verify")
async def verify_part(part: str) -> dict:
    """Reads the part's files and says whether they are whole (it can take a minute for the large ones)."""
    try:
        return await asyncio.to_thread(engine_parts.verify, part)
    except KeyError as exc:
        raise HTTPException(404, f"unknown part {part}") from exc
    except OSError as exc:
        raise HTTPException(500, f"could not read the files: {exc}") from exc


def _holds_files(engine: str) -> bool:
    """The engine runs, so its files are open."""
    if engine == "speech":  # its own small server, outside the manager
        return speech.server.running or speech.active() is not None
    return manager.state.models[engine].status != ModelStatus.STOPPED


async def _let_go(engine: str) -> None:
    """The speech server keeps the model open for a while after the last text: stopped here when it has nothing to do."""
    if engine == "speech" and speech.active() is None:
        await speech.server.stop()


@router.post("/engines/parts/{part}/reinstall")
async def reinstall_part(part: str) -> dict:
    p = engine_parts.PARTS.get(part)
    if p is None:
        raise HTTPException(404, f"unknown part {part}")
    await _let_go(p.engine)
    running = _holds_files(p.engine)
    try:
        await engine_parts.reinstall(part, running)
    except (RuntimeError, FileNotFoundError) as exc:
        raise HTTPException(409, str(exc)) from exc
    except OSError as exc:
        raise HTTPException(500, f"could not remove the old files: {exc}") from exc
    return await asyncio.to_thread(_snapshot)


@router.delete("/engines/parts/{part}")
async def delete_part(part: str) -> dict:
    p = engine_parts.PARTS.get(part)
    if p is None:
        raise HTTPException(404, f"unknown part {part}")
    await _let_go(p.engine)
    running = _holds_files(p.engine)
    try:
        await engine_parts.delete(part, running)
    except PermissionError as exc:
        raise HTTPException(409, str(exc)) from exc
    except RuntimeError as exc:
        raise HTTPException(409, str(exc)) from exc
    except OSError as exc:
        raise HTTPException(500, f"could not delete: {exc}") from exc
    return await asyncio.to_thread(_snapshot)


@router.post("/engines/parts/{part}/cancel")
async def cancel_part(part: str) -> dict:
    await engine_parts.cancel(part)
    return await asyncio.to_thread(_snapshot)


# ---- samples on the CPU ----
class CpuSettingsBody(BaseModel):
    enabled: bool = False
    route: str = Field("auto", pattern="^(auto|cpu)$")
    threads: int = Field(0, ge=0, le=512)
    model: str = "small-sfx"
    idle_minutes: int = Field(15, ge=0, le=24 * 60)


@router.get("/sfx-cpu")
async def sfx_cpu() -> dict:
    return await asyncio.to_thread(sampler.snapshot)


@router.put("/sfx-cpu")
async def put_sfx_cpu(body: CpuSettingsBody) -> dict:
    if body.model not in CPU_MODELS:
        raise HTTPException(400, f"model must be one of {CPU_MODELS}")
    save_settings(Settings(enabled=body.enabled, route=body.route, threads=body.threads,  # type: ignore[arg-type]
                           model=body.model, idle_minutes=body.idle_minutes))
    if not body.enabled:
        await sampler.stop()
    return await asyncio.to_thread(sampler.snapshot)


@router.post("/sfx-cpu/start")
async def start_sfx_cpu() -> dict:
    try:
        await sampler.ensure_running()
    except (PermissionError, FileNotFoundError) as exc:
        raise HTTPException(409, str(exc)) from exc
    except Exception as exc:  # noqa: BLE001 - the panel shows why it did not start
        raise HTTPException(500, str(exc)) from exc
    return await asyncio.to_thread(sampler.snapshot)


@router.post("/sfx-cpu/stop")
async def stop_sfx_cpu() -> dict:
    await sampler.stop()
    return await asyncio.to_thread(sampler.snapshot)


@router.api_route("/sa3cpu/{path:path}", methods=["GET", "POST"])
async def proxy_sfx_cpu(request: Request, path: str = "") -> Response:
    if sampler.status != "running":
        return JSONResponse({"error": "the CPU sample server is not running"}, status_code=503)
    sampler.touch()
    try:
        return await _proxy_to(CPU_BASE_URL, request, path)
    except httpx.HTTPError as exc:
        return JSONResponse({"error": f"upstream request failed: {exc}"}, status_code=502)
