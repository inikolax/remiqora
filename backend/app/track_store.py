"""Saving a finished take into the library: the audio (and the ABC plan and a YuE2 take's semantic tokens, if any)
under DATA_DIR/files/<model>/ plus one row in the tracks table. Shared by POST /api/tracks (the browser uploads a take) and the server-side generation
queue (app/gen_queue.py), which saves its takes itself instead of making an HTTP call to its own backend.
"""
from __future__ import annotations

import json
import logging
import re
import shutil
import uuid
import sqlite3
import time
from pathlib import Path
from typing import Any, BinaryIO, Optional, Union

from . import db

ALLOWED_AUDIO_EXT = {"wav", "mp3", "flac"}

log = logging.getLogger("track_store")


def _sanitize(text: str) -> str:
    text = re.sub(r"\W+", "_", (text or "")[:40], flags=re.UNICODE)
    return text.strip("_") or "track"


def _create_unique(target_dir: Path, base: str, ext: str, with_abc: bool):
    """Create the audio file (and reserve the .abc name) under a name no
    other track uses. Filenames only carry second resolution, so two saves in
    the same second with the same title used to land on one file, and
    deleting either track then removed the other's audio."""
    n = 0
    while True:
        stem = base if n == 0 else f"{base}_{n}"
        n += 1
        abc_path = target_dir / f"{stem}.abc" if with_abc else None
        if abc_path is not None and abc_path.exists():
            continue
        audio_path = target_dir / f"{stem}.{ext}"
        try:
            f = open(audio_path, "xb")
        except FileExistsError:
            continue
        return audio_path, abc_path, f


def store_track(
    *,
    model: str,
    title: str,
    lyrics: str,
    seed: Optional[int],
    duration_ms: Optional[float],
    wall_ms: Optional[float],
    params: dict[str, Any],
    audio: Union[bytes, BinaryIO],
    ext: str,
    abc: Optional[str] = None,
    semantic: Optional[list[int]] = None,
) -> sqlite3.Row:
    """Writes the files and inserts the row; returns the new track row. `audio` is the bytes or a readable file.
    An unknown extension is stored as .wav (what POST /api/tracks always did). Nothing is left behind on failure.
    `semantic` (a YuE2 take's semantic tokens) goes to <audio stem>.semantic.json; a failure to write it only means
    the track keeps no tokens."""
    ext = (ext or "").lower()
    if ext not in ALLOWED_AUDIO_EXT:
        ext = "wav"
    ts = time.strftime("%Y%m%dT%H%M%SZ", time.gmtime())
    base = f"{ts}_{_sanitize(title)}"
    target_dir = db.model_dir(model)
    audio_path, abc_path, f = _create_unique(target_dir, base, ext, bool(abc and abc.strip()))
    abc_written = False

    try:
        with f:
            if isinstance(audio, (bytes, bytearray, memoryview)):
                f.write(audio)
            else:
                shutil.copyfileobj(audio, f)

        if abc_path is not None:
            with open(abc_path, "x", encoding="utf-8") as af:
                abc_written = True
                af.write(abc)

        semantic_path = _write_semantic(audio_path, semantic) if semantic else None
        try:
            track_id = db.insert_track(
                model=model,
                title=title,
                lyrics=lyrics,
                seed=seed,
                duration_ms=duration_ms,
                wall_ms=wall_ms,
                params=params,
                audio_path=audio_path,
                abc_path=abc_path,
                semantic_path=semantic_path,
            )
        except Exception:
            if semantic_path is not None:
                semantic_path.unlink(missing_ok=True)
            raise
    except Exception:
        audio_path.unlink(missing_ok=True)
        if abc_written:
            abc_path.unlink(missing_ok=True)
        raise

    return db.get_track(track_id)


def _write_semantic(audio_path: Path, tokens: list[int]) -> Optional[Path]:
    """The tokens as a JSON array next to the audio; None when they cannot be written (the take is saved anyway)."""
    for name in (f"{audio_path.stem}.semantic.json", f"{audio_path.stem}_{uuid.uuid4().hex[:8]}.semantic.json"):
        path = audio_path.with_name(name)
        try:
            with open(path, "x", encoding="utf-8") as f:
                json.dump(tokens, f, separators=(",", ":"))
            return path
        except FileExistsError:
            continue  # a leftover of a deleted track waiting in pending_deletions: never write into it
        except OSError as exc:
            log.warning("semantic tokens of %s not saved: %s", audio_path.name, exc)
            path.unlink(missing_ok=True)
            return None
    return None


def read_semantic(path: Optional[str]) -> Optional[list[int]]:
    """A stored token file, or None when it is missing or not a list of codec indices."""
    if not path:
        return None
    try:
        data = json.loads(Path(path).read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return None
    return data if valid_semantic(data) else None


SEMANTIC_CODEBOOK = 32768


def valid_semantic(data: object) -> bool:
    """A non-empty flat list of ints in [0, 32768): what audio.cpp's YuE2 exports and accepts as semantic_prefix."""
    return (isinstance(data, list) and bool(data)
            and all(isinstance(x, int) and not isinstance(x, bool) and 0 <= x < SEMANTIC_CODEBOOK for x in data))
