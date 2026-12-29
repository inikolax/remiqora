"""The LoRA files ACE Music can be started with: a folder of ours (DATA_DIR/loras/ace_music) that takes uploads, and
the files earlier takes were made with, wherever they are. A take is asked for one by its path (save.dit_lora,
save.lm_lora: app/ace_music_options.py).

A LoRA is a .safetensors file, or an adapter folder: adapter_model.safetensors with the adapter_config.json that holds
its strength (alpha), without which the engine plays it at another one. Only the header of a file is read here, never
its weights, and no other format is taken: a pickle (.bin, .pt) can run code when it is opened.
"""
from __future__ import annotations

import json
import os
import re
import shutil
import struct
import uuid
from pathlib import Path
from typing import Any, BinaryIO, Optional

from . import db, tagging
from .config import DATA_DIR

LORAS_DIR = DATA_DIR / "loras" / "ace_music"
MAX_BYTES = 2 * 1024 * 1024 * 1024
MAX_CONFIG_BYTES = 256 * 1024
# a header lists every tensor: a real adapter's is well under a megabyte
MAX_HEADER_BYTES = 16 * 1024 * 1024
MAX_NAME = 80

# the names the engine looks for in an adapter folder (acemusic/lora.py FILES); it reads the config beside the first
ADAPTER_FILES = ("adapter_model.safetensors", "pytorch_lora_weights.safetensors")
CONFIG_FILE = "adapter_config.json"
# a parameter of a job -> the part of the engine its LoRA is for, as `kind` in the list
KINDS = {"dit_lora": "dit", "lm_lora": "lm"}
_DTYPES = {"BF16": 2, "F16": 2, "F32": 4}
_PAIR = re.compile(r".+\.lora_(?:[AB](?:\.default)?(?:\.weight)?|(?:down|up)\.weight)|(?:layers/)?\d+/.+/[AB]")
# what the engine's config check refuses (acemusic/lora.py configure)
_UNSUPPORTED = ("use_dora", "alpha_pattern", "fan_in_fan_out", "modules_to_save")


def display_name(path: Path) -> str:
    """What a LoRA is called: its folder for an adapter's standard file name, else its own name."""
    if path.name in ADAPTER_FILES:
        return path.parent.name
    return path.stem if path.suffix == ".safetensors" else path.name


def weights_file(path: Path) -> Optional[Path]:
    """The weights at a path the engine would take, chosen as it does (acemusic/lora.py resolve); None: it refuses."""
    if path.is_dir():
        found = sorted(path.glob("*.safetensors"))
        found = [p for p in found if p.name in ADAPTER_FILES] or found
        return found[0] if len(found) == 1 else None
    return path if path.suffix == ".safetensors" and path.is_file() else None


def read_header(f: BinaryIO, size: int) -> tuple[dict[str, Any], int]:
    """The header of a safetensors file of `size` bytes, and how many bytes of weights follow it. ValueError when it is
    not one."""
    raw = f.read(8)
    length = struct.unpack("<Q", raw)[0] if len(raw) == 8 else 0
    if not 2 <= length <= min(MAX_HEADER_BYTES, size - 8):
        raise ValueError("this is not a .safetensors file")
    try:
        header = json.loads(f.read(length).decode("utf-8"))
    except (ValueError, RecursionError) as exc:
        raise ValueError("this is not a .safetensors file") from exc
    if not isinstance(header, dict):
        raise ValueError("this is not a .safetensors file")
    return header, size - 8 - length


def check_lora(header: dict[str, Any], data: int) -> None:
    """ValueError unless the header is of a LoRA the engine may take: pairs of matrices, all inside the file."""
    tensors = {k: v for k, v in header.items() if k != "__metadata__"}
    if not any(_PAIR.fullmatch(k) for k in tensors):
        raise ValueError("this file is not a LoRA: it has no lora_A / lora_B weights")
    for name, t in tensors.items():
        offsets = t.get("data_offsets") if isinstance(t, dict) else None
        if (not isinstance(offsets, list) or len(offsets) != 2 or not all(type(x) is int for x in offsets)
                or not 0 <= offsets[0] < offsets[1]):
            raise ValueError("the file is damaged")
        if offsets[1] > data:
            raise ValueError("the file is not complete")
        if t.get("dtype") not in _DTYPES:
            raise ValueError(f"the weights are of a type the engine does not take ({str(t.get('dtype'))[:20]})")


def kind_of(header: dict[str, Any]) -> Optional[str]:
    """"dit" (the audio model) or "lm" (the language model) where the file says it for certain, by what the engine
    refuses in the other place (acemusic/lora.py configure, _key, _target); None when either is possible."""
    meta = header.get("__metadata__")
    target = str(meta.get("target") or "").lower() if isinstance(meta, dict) else ""
    if target in KINDS.values():
        return target
    for key in header:
        name = key.removeprefix("base_model.model.").removeprefix("diffusion_model.")
        if re.search(r"\.lora_(down|up)\.weight$", key) or name.startswith(("transformer.", "model.transformer.")):
            return "dit"
        if name.startswith(("model.language_model.", "language_model.model.")) or re.fullmatch(r"(?:layers/)?\d+/.+/[AB]", key):
            return "lm"
    return None


def kind_at(path: Path) -> Optional[str]:
    """kind_of the LoRA at `path`; None also when it cannot be read (the engine will say why)."""
    try:
        file = weights_file(path)
        if file is None:
            return None
        with open(file, "rb") as f:
            return kind_of(read_header(f, file.stat().st_size)[0])
    except (OSError, ValueError):
        return None


def _entry(path: Path, source: str, kind: Optional[str] = None, scale: Optional[float] = None) -> Optional[dict[str, Any]]:
    """One line of the list; None when nothing the engine could load is there."""
    try:
        file = weights_file(path)
        if file is None:
            return None
        size = file.stat().st_size
    except OSError:
        return None
    return {"name": display_name(path), "path": str(path), "kind": kind_at(path) or kind, "size": size,
            "source": source, "last_scale": scale}


def _used() -> dict[str, tuple[str, Any]]:
    """path -> (kind, scale) of the LoRAs of the library's takes, the newest take first."""
    out: dict[str, tuple[str, Any]] = {}
    for row in db.list_tracks("ace_music"):
        if '_lora"' not in (row["params_json"] or ""):
            continue
        params = json.loads(row["params_json"])
        for key, kind in KINDS.items():
            lora = params.get(key)
            if isinstance(lora, dict) and isinstance(lora.get("path"), str) and lora["path"]:
                scale = lora.get("scale")
                out.setdefault(lora["path"], (kind, scale if isinstance(scale, (int, float)) else None))
    return out


def list_loras() -> list[dict[str, Any]]:
    """What the page offers: our folder by name ("folder"), then files used before from other places ("used", newest
    first). A file that is gone is left out."""
    used = _used()
    out = []
    if LORAS_DIR.is_dir():
        for path in sorted(LORAS_DIR.iterdir(), key=lambda p: p.name.lower()):
            if path.name.startswith("."):
                continue  # an upload being written
            if (entry := _entry(path, "folder", *used.pop(str(path), (None, None)))) is not None:
                out.append(entry)
    for path, (kind, scale) in used.items():
        if (entry := _entry(Path(path), "used", kind, scale)) is not None:
            out.append(entry)
    return out


def check_config(raw: bytes) -> None:
    """ValueError unless it is the config of an adapter the engine takes."""
    if len(raw) > MAX_CONFIG_BYTES:
        raise ValueError(f"{CONFIG_FILE} is larger than {MAX_CONFIG_BYTES // 1024} KB")
    try:
        config = json.loads(raw.decode("utf-8-sig"))
    except (ValueError, RecursionError) as exc:
        raise ValueError(f"{CONFIG_FILE} is not valid JSON") from exc
    if not isinstance(config, dict):
        raise ValueError(f"{CONFIG_FILE} must be an object")
    if config.get("peft_type", "LORA") != "LORA" or any(config.get(k) for k in _UNSUPPORTED):
        raise ValueError("only a plain LoRA is supported (no DoRA, no per-layer alpha)")


def add(filename: str, file: BinaryIO, size: int, config: Optional[bytes] = None, name: str = "") -> dict[str, Any]:
    """Checks an uploaded LoRA and puts it into our folder: a file, or a folder when it comes with its config. ValueError
    says what is wrong with it. The name is only ever used cleaned, so it cannot lead out of the folder."""
    base = re.split(r"[\\/]", filename or "")[-1]
    if not base.lower().endswith(".safetensors"):
        raise ValueError("choose a .safetensors file")
    if size > MAX_BYTES:
        raise ValueError(f"the file is larger than {MAX_BYTES // 1024 ** 3} GB")
    file.seek(0)
    check_lora(*read_header(file, size))
    if config:
        check_config(config)
    stem = tagging.safe_name(name or base[:-len(".safetensors")], "lora", MAX_NAME).lstrip(".") or "lora"
    LORAS_DIR.mkdir(parents=True, exist_ok=True)
    tmp = LORAS_DIR / f".{uuid.uuid4().hex}"
    try:
        target = tmp
        if config:
            tmp.mkdir()
            (tmp / CONFIG_FILE).write_bytes(config)
            target = tmp / ADAPTER_FILES[0]
        file.seek(0)
        with open(target, "xb") as out:
            shutil.copyfileobj(file, out, 1024 * 1024)
        path = _place(tmp, stem, "" if config else ".safetensors")
    except BaseException:
        _remove(tmp)
        raise
    entry = _entry(path, "folder")
    if entry is None:
        raise ValueError("the file could not be read back")
    return entry


def _place(tmp: Path, stem: str, ext: str) -> Path:
    """Renames the finished upload to a name nothing in the folder has, whichever of the two forms it takes."""
    n = 1
    while True:
        name = stem if n == 1 else f"{stem} ({n})"
        n += 1
        if (LORAS_DIR / name).exists() or (LORAS_DIR / f"{name}.safetensors").exists():
            continue
        os.rename(tmp, LORAS_DIR / f"{name}{ext}")
        return LORAS_DIR / f"{name}{ext}"


def _remove(path: Path) -> None:
    if path.is_dir() and not path.is_symlink():
        shutil.rmtree(path, ignore_errors=True)
    else:
        path.unlink(missing_ok=True)


def delete(path: str) -> bool:
    """Deletes a LoRA of our folder, named by its path in the list; False when it is not one of them. OSError when it is
    in use."""
    found = next((Path(e["path"]) for e in list_loras() if e["source"] == "folder" and e["path"] == path), None)
    if found is None:
        return False
    # renamed first: a file the engine still holds refuses that, before anything of the folder is gone
    gone = found.with_name(f".{uuid.uuid4().hex}")
    os.rename(found, gone)
    _remove(gone)
    return True


def sweep() -> None:
    """Startup: removes what an interrupted upload or deletion left."""
    if LORAS_DIR.is_dir():
        for path in LORAS_DIR.iterdir():
            if re.fullmatch(r"\.[0-9a-f]{32}", path.name):
                try:
                    _remove(path)
                except OSError:
                    pass
