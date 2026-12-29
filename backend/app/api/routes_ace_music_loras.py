"""The LoRAs ACE Music can use (app/ace_music_loras.py): the list for the form, an upload into our folder, a deletion
from it. A job names one by its path: save.dit_lora or save.lm_lora of POST /api/jobs."""
from __future__ import annotations

import asyncio
from typing import Optional

from fastapi import APIRouter, File, Form, HTTPException, Query, UploadFile

from .. import ace_music_loras
from ..ace_music_options import MAX_LORA_SCALE
from .routes_tracks import upload_size

router = APIRouter(prefix="/api/ace-music/loras", tags=["ace-music-loras"])


@router.get("")
async def list_loras():
    """{"folder", "max_bytes", "max_scale", "loras": [{"name", "path", "kind": "dit" | "lm" | null (either is possible),
    "size", "source": "folder" | "used", "last_scale"}]}"""
    return {"folder": str(ace_music_loras.LORAS_DIR), "max_bytes": ace_music_loras.MAX_BYTES, "max_scale": MAX_LORA_SCALE,
            "loras": await asyncio.to_thread(ace_music_loras.list_loras)}


@router.post("")
async def add_lora(file: UploadFile = File(...), config: Optional[UploadFile] = File(None), name: str = Form("")):
    """`file`: the .safetensors; `config`: its adapter_config.json, when there is one (it holds the LoRA's alpha)."""
    size = upload_size(file)
    if size > ace_music_loras.MAX_BYTES:
        raise HTTPException(status_code=413, detail=f"the file is larger than {ace_music_loras.MAX_BYTES // 1024 ** 3} GB")
    raw = await config.read(ace_music_loras.MAX_CONFIG_BYTES + 1) if config is not None else None
    try:
        return await asyncio.to_thread(ace_music_loras.add, file.filename or "", file.file, size, raw, name)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except OSError as exc:
        raise HTTPException(status_code=500, detail=f"could not store the LoRA: {exc.strerror or exc}") from exc


@router.delete("")
async def delete_lora(path: str = Query(..., max_length=4096)):
    """Deletes a file of our folder for good. A take made with it cannot be regenerated after that."""
    try:
        if not await asyncio.to_thread(ace_music_loras.delete, path):
            raise HTTPException(status_code=404, detail="no such LoRA in Remiqora's folder")
    except OSError as exc:
        raise HTTPException(status_code=409, detail="the LoRA is in use: stop ACE Music first") from exc
    return {"deleted": True}
