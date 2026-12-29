"""Downloadable parts of ACE-Step, YuE2, ACE Music and the cover engine for the Models page (Stable Audio 3 has its own, app/sa3_weights.py).

Each part is fetched by the engine's own tool, the way the installers do it: ACE-Step's `acestep-download`
(Hugging Face, ModelScope as its fallback) and audio.cpp's `tools/model_manager_v2.py install <package>`.
The cover engine (stable-diffusion.cpp's sd-server + Z-Image-Turbo) has no tool of its own: app/fetcher.py fetches the
pinned release zips and the three weight files (resumed, checked by SHA-256, from a mirror when the source cannot be
reached), and the backend's Python unpacks the zips. YuE2's optional instrumental adapter (one LoRA file) comes the same
way, and so do the files of audio.cpp's model manager, which cannot resume by itself. ACE Music's weights come from
Hugging Face at a pinned revision, through the `hf` command of the engine's own environment (the desktop installer
fetches them the same way), or through fetcher.py when Hugging Face cannot be reached or crawls. Whether mirrors may be
used is the user's choice (app/download_source.py).
None of them reports byte counts, so progress is the growth of the folder the part lands in against its known size.
One download at a time; stopping kills the tool, and the next run picks up what it left.

Optional parts can be deleted again (an ACE-Step checkpoint folder; a YuE2 precision through the model manager's
`uninstall`, which leaves the files other packages share), but not while their engine runs: it has the files open.
"""
from __future__ import annotations

import asyncio
import hashlib
import json
import os
import re
import shutil
import struct
import sys
import urllib.request
from dataclasses import dataclass, field
from pathlib import Path
from typing import Callable, Literal, Optional

from . import aproc, bg
from . import download_source, engine_settings, features, fetcher
from .config import (ACE_MUSIC_MLX, ACE_MUSIC_MODELS_DIR, ACE_MUSIC_PYTHON, ACE_STEP_DIR, COVER_DIFFUSION_MODEL, COVER_LLM_MODEL, COVER_VAE_MODEL, IS_MACOS, LOG_DIR,
                     MUSCRIPTOR_MODEL_PATH, SDCPP_DIR, SHEETSAGE_MODEL_PATH, UV_BIN, YUE2_DIR, SPEECH_MODEL_PATH, YUE2_INSTRUMENTAL_LORA_PATH,
                     YUE2_MODEL_PATH)

IS_WINDOWS = sys.platform == "win32"

Status = Literal["running", "done", "failed", "cancelled"]


@dataclass(frozen=True)
class Part:
    id: str
    engine: str
    # what it is, for grouping on the page: the main bundle, a DiT, a language model, a YuE2 precision, shared weights
    kind: str
    bytes: int
    # where it lands: the download's progress is the growth of all of them together
    folders: tuple[Path, ...]
    installed: Callable[[], bool]
    # called with overwrite=True for a re-download: files that are there are fetched again
    commands: Callable[..., list[tuple[list[str], Path]]]
    required: bool = False
    # (package id, folder with its .audiocpp-package-<id>.json) for the YuE2 parts: what "check" compares the files with
    packages: tuple[tuple[str, Path], ...] = ()
    # how it is removed: a folder to delete, or a YuE2 package to uninstall
    remove: Optional[Callable[[], list[str]]] = None
    # more places a download grows in before its files reach `folders` (Hugging Face's .incomplete files), for progress
    progress: tuple[Path, ...] = ()
    # another way to the same files, tried when `commands` fails, and first when `probe` (a file at the official source)
    # crawls or the user prefers mirrors; never with "official only"
    fallback: Optional[Callable[..., list[tuple[list[str], Path]]]] = None
    probe: str = ""
    # why it would be of no use here (a sentence), None when it is: asked before a download starts
    blocked: Optional[Callable[[], Optional[str]]] = None
    # (name, address) of a licence whose conditions the user must see: the page links it next to the download
    licence: Optional[tuple[str, str]] = None
    # bytes of another part this one needs and brings along while that is missing
    brings: Callable[[], int] = lambda: 0


# app/fetcher.py as a command: standard library only, so -I keeps the environment out of it
_FETCH = [sys.executable, "-I", str(Path(fetcher.__file__).resolve())]


def _fetch_file(url: str, out: Path, size: int, sha256: str) -> tuple[list[str], Path]:
    return [*_FETCH, "file", "--url", url, "--out", str(out), "--bytes", str(size), "--sha256", sha256], out.parent


# acestep-download goes to ModelScope by itself when Hugging Face (or google.com) does not answer. With "official only"
# the same command runs without that way.
_ACE_OFFICIAL = ("import sys, acestep.model_downloader as m\n"
                 "def refuse(*a, **k): raise RuntimeError('ModelScope is not asked: the download source is set to official only')\n"
                 "m._download_from_modelscope_internal = refuse\n"
                 "m._can_access_google = lambda *a, **k: True\n"
                 "sys.exit(m.main())\n")


def _ace(model: Optional[str]) -> Callable[..., list[tuple[list[str], Path]]]:
    # --force only skips acestep-download's "the folder exists" check (a stopped download leaves the folder),
    # its Hugging Face download still keeps the files that are complete; --skip-main leaves the core bundle alone.
    args = ["--model", model, "--force", "--skip-main"] if model else []

    def commands(overwrite: bool = False) -> list[tuple[list[str], Path]]:
        tool = ["python", "-c", _ACE_OFFICIAL] if download_source.get() == "official" else ["acestep-download"]
        return [([UV_BIN, "run", *tool, *args], ACE_STEP_DIR)]
    return commands


def _yue2(*packages: str) -> Callable[..., list[tuple[list[str], Path]]]:
    # The model manager, with its file download replaced by a resumable one (fetcher.py; the desktop app does the same).
    return lambda overwrite=False: [
        ([*_FETCH, "yue2", p, *(["--overwrite"] if overwrite else [])], YUE2_DIR)
        for p in packages]


def _ace_main_installed() -> bool:
    return all(engine_settings.ace_checkpoint_ready(n) for n in ("acestep-v15-turbo", "acestep-5Hz-lm-1.7B")) \
        and (ACE_STEP_DIR / "checkpoints" / "vae").is_dir()


def _yue2_common_installed() -> bool:
    return all(_is_file(p) for p in (YUE2_MODEL_PATH / "yue2-vae-f16.gguf", SHEETSAGE_MODEL_PATH, MUSCRIPTOR_MODEL_PATH))


def _is_file(path: Path) -> bool:
    try:
        return path.is_file()
    except OSError:
        return False


_CKPT = ACE_STEP_DIR / "checkpoints"
_ACE_SIZES = {
    "acestep-v15-sft": 4_790_000_000, "acestep-v15-base": 4_790_000_000,
    "acestep-v15-xl-turbo": 19_950_000_000, "acestep-v15-xl-sft": 19_950_000_000, "acestep-v15-xl-base": 19_950_000_000,
    "acestep-5Hz-lm-0.6B": 1_370_000_000, "acestep-5Hz-lm-4B": 8_430_000_000,
}

PARTS: dict[str, Part] = {}


def _add(p: Part) -> None:
    PARTS[p.id] = p


# ACE-Step: the main bundle (turbo DiT, the 1.7B language model, the VAE and the text encoder) and the extras.
_ACE_MAIN_FOLDERS = tuple(_CKPT / n for n in ("acestep-v15-turbo", "acestep-5Hz-lm-1.7B", "vae", "Qwen3-Embedding-0.6B"))
_add(Part("ace-main", "ace_step", "main", 10_090_000_000, _ACE_MAIN_FOLDERS, _ace_main_installed, _ace(None), required=True))
for _name, _size in _ACE_SIZES.items():
    _add(Part(_name, "ace_step", "lm" if "-lm-" in _name else "dit", _size, (_CKPT / _name,),
              (lambda n=_name: engine_settings.ace_checkpoint_ready(n)), _ace(_name), remove=(lambda n=_name: _rm_folder(_CKPT / n))))
# YuE2: the shared weights (VAE, SheetSage2, MuScriptor) and one main model per precision.
_add(Part("yue2-common", "yue2", "common", 3_390_000_000,
          (YUE2_MODEL_PATH / "yue2-vae-f16.gguf", SHEETSAGE_MODEL_PATH, MUSCRIPTOR_MODEL_PATH), _yue2_common_installed,
          _yue2("yue2_vae_f16", "sheetsage2_orig", "muscriptor_small_f32"), required=True,
          progress=(YUE2_DIR / "models" / ".remiqora-partial",),
          packages=(("yue2_vae_f16", YUE2_MODEL_PATH), ("sheetsage2_orig", SHEETSAGE_MODEL_PATH.parent),
                    ("muscriptor_small_f32", MUSCRIPTOR_MODEL_PATH.parent))))
for _p, _size in (("q8_0", 4_260_000_000), ("q4_0", 2_670_000_000), ("bf16", 7_260_000_000)):
    _add(Part(f"yue2-{_p}", "yue2", "precision", _size, (YUE2_MODEL_PATH / f"yue2-3b-{_p}.gguf",),
              (lambda p=_p: p in features.yue2_precisions()), _yue2(f"yue2_main_{_p}"),
              remove=(lambda p=_p: [f"yue2_main_{p}"]), progress=(YUE2_DIR / "models" / ".remiqora-partial",), packages=((f"yue2_main_{_p}", YUE2_MODEL_PATH),)))

# YuE2's instrumental adapter: an AR LoRA merged into the model at load (gen_queue), one file. (URL, size in bytes,
# Hugging Face repo, path in the repo, SHA-256.)
YUE2_INSTRUMENTAL_FILE = (
    "https://huggingface.co/Mothersuperior/YuE2-instrumental-cot-full-loras/resolve/main/ar_lora_inst_v3abc.bf16.safetensors",
    139_502_088, "Mothersuperior/YuE2-instrumental-cot-full-loras", "ar_lora_inst_v3abc.bf16.safetensors",
    "e408fd3148b75b1165f7ddbf63db575d83bb6402a0b5f876fcb767dbcb2c5414")


def yue2_instrumental_installed() -> bool:
    """The adapter is there whole: the known size (a file picked through YUE2_INSTRUMENTAL_LORA_PATH: any size)."""
    path = YUE2_INSTRUMENTAL_LORA_PATH
    try:
        return path.is_file() and (path.name != YUE2_INSTRUMENTAL_FILE[3] or path.stat().st_size == YUE2_INSTRUMENTAL_FILE[1])
    except OSError:
        return False


def _yue2_instrumental_commands(overwrite: bool = False) -> list[tuple[list[str], Path]]:
    """The adapter through fetcher.py: an unfinished download goes on, a file already right is left alone."""
    path = YUE2_INSTRUMENTAL_LORA_PATH
    if not overwrite and yue2_instrumental_installed():
        return []
    path.parent.mkdir(parents=True, exist_ok=True)
    url, size, _repo, _rel, sha = YUE2_INSTRUMENTAL_FILE
    return [_fetch_file(url, path, size, sha)]


def _rm_file(path: Path) -> list[str]:
    path.unlink(missing_ok=True)
    fetcher.discard(path)
    return []


_add(Part("yue2-instrumental", "yue2", "adapter", YUE2_INSTRUMENTAL_FILE[1], (YUE2_INSTRUMENTAL_LORA_PATH,),
          yue2_instrumental_installed, _yue2_instrumental_commands, remove=lambda: _rm_file(YUE2_INSTRUMENTAL_LORA_PATH),
          progress=(fetcher.partial(YUE2_INSTRUMENTAL_LORA_PATH),)))


# Speech (app/speech.py): Supertonic 3 for audio.cpp, one optional file. An "engine" of its own on the page, as it runs in
# a private server on the processor. The package supertonic_3_q8_0 of audio.cpp's catalog at a fixed revision.
SPEECH_FILE = (
    "https://huggingface.co/audio-cpp/audio.cpp-gguf/resolve/6cfb9fb92f11caa4c99665eff95f9ed44daad818/Supertonic-3-GGUF/supertonic-3-q8_0.gguf",
    454_076_228, "9edd05cf92feab49c6b29721d14c86566459dca7f4a6eeb99306372cdce03697")


def _speech_installed() -> bool:
    """The model is there whole: the known size (a file picked through SPEECH_MODEL_PATH: any size)."""
    path = SPEECH_MODEL_PATH
    return _is_file(path) and (path.name != SPEECH_FILE[0].rsplit("/", 1)[1] or _size(path) == SPEECH_FILE[1])


def _speech_commands(overwrite: bool = False) -> list[tuple[list[str], Path]]:
    if not overwrite and _speech_installed():
        return []
    SPEECH_MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)
    return [_fetch_file(SPEECH_FILE[0], SPEECH_MODEL_PATH, SPEECH_FILE[1], SPEECH_FILE[2])]


_add(Part("speech-supertonic", "speech", "main", SPEECH_FILE[1], (SPEECH_MODEL_PATH,), _speech_installed, _speech_commands,
          remove=lambda: _rm_file(SPEECH_MODEL_PATH), progress=(fetcher.partial(SPEECH_MODEL_PATH),),
          licence=("BigScience Open RAIL-M", "https://huggingface.co/Supertone/supertonic-3/blob/main/LICENSE")))


def _verify_speech(problems: list[dict], tally: dict) -> None:
    """The size and the SHA-256 against the pinned ones: the revision is fixed, so nothing has to be asked online."""
    path = SPEECH_MODEL_PATH
    url, want, sha = SPEECH_FILE
    tally["files"] += 1
    if not _is_file(path):
        problems.append({"file": path.name, "reason": "missing"})
        return
    size = _size(path)
    if path.name == url.rsplit("/", 1)[1]:  # else a file picked through SPEECH_MODEL_PATH: nothing to compare it with
        if size != want:
            problems.append({"file": path.name, "reason": f"{size} bytes instead of {want}"})
            return
        tally["hashed"] += 1
        if _sha256_file(path) != sha:
            problems.append({"file": path.name, "reason": "the SHA-256 differs from the expected one"})
            return
    tally["bytes"] += size


def _verify_yue2_instrumental(problems: list[dict], tally: dict) -> None:
    """The size, then the SHA-256 against Hugging Face's list, or against the known one offline."""
    path = YUE2_INSTRUMENTAL_LORA_PATH
    url, want, repo, rel, sha = YUE2_INSTRUMENTAL_FILE
    tally["files"] += 1
    if not _is_file(path):
        problems.append({"file": path.name, "reason": "missing"})
        return
    size = path.stat().st_size
    if path.name != rel:
        tally["bytes"] += size  # a file picked through YUE2_INSTRUMENTAL_LORA_PATH: nothing to compare it with
        return
    if size != want:
        problems.append({"file": path.name, "reason": f"{size} bytes instead of {want}"})
        return
    tally["bytes"] += size
    remote = _remote_files(repo)
    tally["online"] = remote is not None
    lfs = ((remote or {}).get(rel) or {}).get("lfs")
    if lfs and lfs.get("size") != size:
        tally["outdated"].append(rel)  # the repository holds another version now; ours matches the known size
        return
    tally["hashed"] += 1
    if _sha256_file(path) != (lfs["oid"] if lfs else sha):
        problems.append({"file": path.name, "reason": "the SHA-256 differs from Hugging Face's"})


# The cover engine. The release is pinned: sd.cpp's rolling master-N tags rename binaries and flags now and then.
SDCPP_RELEASE = "master-1106-532d2c1"
_SDCPP_URL = f"https://github.com/leejet/stable-diffusion.cpp/releases/download/{SDCPP_RELEASE}/"
if IS_WINDOWS:
    # the CUDA 12 build plus its runtime DLLs (cudart, cuBLAS), unpacked into one folder: (zip, size, unpacked size)
    _SDCPP_ZIPS = (("sd-master-532d2c1-bin-win-cuda12-x64.zip", 412_365_497, 510_919_799),
                   ("cudart-sd-bin-win-cu12-x64.zip", 563_452_046, 788_957_696))
elif IS_MACOS:
    _SDCPP_ZIPS = (("sd-master-532d2c1-bin-Darwin-macOS-26.7.2-arm64.zip", 38_331_254, 90_000_000),)
else:
    # no Linux CUDA build is published; Vulkan runs on NVIDIA too
    _SDCPP_ZIPS = (("sd-master-532d2c1-bin-Linux-Ubuntu-26.04-x86_64-vulkan.zip", 42_212_329, 100_000_000),)
# the release's own SHA-256 of each zip, the same as in desktop/manifest.json
_SDCPP_SHA256 = {
    "sd-master-532d2c1-bin-win-cuda12-x64.zip": "b087219145a382cc1b1e826318289e1f672b9bb6965977734ef0deb85fe2d03a",
    "cudart-sd-bin-win-cu12-x64.zip": "fe20366827d357c00797eebb58244dddab7fd9a348d70090c3871004c320f38d",
    "sd-master-532d2c1-bin-Darwin-macOS-26.7.2-arm64.zip": "8146d6ffc75f8ff8f64b62a80fffee8fb714ab65e368e202084135fa07cc6f36",
    "sd-master-532d2c1-bin-Linux-Ubuntu-26.04-x86_64-vulkan.zip": "ca30fe17f1735cdfb4c8561b75799070c25cc86a9e5438f4c0e1b163baae4e12",
}
_SDCPP_BIN_DIR = SDCPP_DIR / "bin"
_SDCPP_DL_DIR = SDCPP_DIR / "dl"
_SDCPP_MODELS_DIR = SDCPP_DIR / "models"
# file name -> (URL, size in bytes, Hugging Face repo, path in the repo)
COVER_FILES: dict[str, tuple[str, int, str, str]] = {
    "z_image_turbo-Q8_0.gguf": ("https://huggingface.co/leejet/Z-Image-Turbo-GGUF/resolve/main/z_image_turbo-Q8_0.gguf",
                                6_577_440_704, "leejet/Z-Image-Turbo-GGUF", "z_image_turbo-Q8_0.gguf"),
    "Qwen3-4B-Instruct-2507-Q4_K_M.gguf": (
        "https://huggingface.co/unsloth/Qwen3-4B-Instruct-2507-GGUF/resolve/main/Qwen3-4B-Instruct-2507-Q4_K_M.gguf",
        2_497_281_120, "unsloth/Qwen3-4B-Instruct-2507-GGUF", "Qwen3-4B-Instruct-2507-Q4_K_M.gguf"),
    "ae.safetensors": ("https://huggingface.co/Comfy-Org/z_image_turbo/resolve/main/split_files/vae/ae.safetensors",
                       335_304_388, "Comfy-Org/z_image_turbo", "split_files/vae/ae.safetensors"),
}
# the SHA-256 of each, the same as in desktop/manifest.json
COVER_SHA256 = {
    "z_image_turbo-Q8_0.gguf": "df1c5baa86d1398c979495a6072dbcee79444fdb884a2445582ba0769c44e9a1",
    "Qwen3-4B-Instruct-2507-Q4_K_M.gguf": "3605803b982cb64aead44f6c1b2ae36e3acdb41d8e46c8a94c6533bc4c67e597",
    "ae.safetensors": "afc8e28272cd15db3919bacdb6918ce9c1ed22e96cb12c4d5ed0fba823529e38",
}
_COVER_WANTED = (COVER_DIFFUSION_MODEL, COVER_LLM_MODEL, COVER_VAE_MODEL)


def _cover_file_ok(name: str) -> bool:
    path = _SDCPP_MODELS_DIR / name
    known = COVER_FILES.get(name)
    try:
        return path.is_file() and (known is None or path.stat().st_size == known[1])
    except OSError:
        return False


def _cover_models_installed() -> bool:
    return all(_cover_file_ok(n) for n in _COVER_WANTED)


def _cover_server_installed() -> bool:
    return features.has_cover_server()


def _cover_models_commands(overwrite: bool = False) -> list[tuple[list[str], Path]]:
    """Each weight file still missing; with overwrite all of them, and one whose SHA-256 is right is left alone."""
    _SDCPP_MODELS_DIR.mkdir(parents=True, exist_ok=True)
    out = []
    for name in _COVER_WANTED:
        if name not in COVER_FILES or (not overwrite and _cover_file_ok(name)):
            continue
        out.append(_fetch_file(COVER_FILES[name][0], _SDCPP_MODELS_DIR / name, COVER_FILES[name][1], COVER_SHA256[name]))
    return out


# run with the backend's Python (-I): unpack a zip into bin/, make the binaries executable, drop the zip
_UNZIP = ("import os, sys, zipfile\n"
          "zipfile.ZipFile(sys.argv[1]).extractall(sys.argv[2])\n"
          "for n in ('sd-server', 'sd-cli'):\n"
          "    p = os.path.join(sys.argv[2], n)\n"
          "    if os.path.isfile(p): os.chmod(p, 0o755)\n"
          "os.remove(sys.argv[1])\n")


def _cover_server_commands(overwrite: bool = False) -> list[tuple[list[str], Path]]:
    """Each release zip: fetched into dl/, unpacked into bin/."""
    _SDCPP_DL_DIR.mkdir(parents=True, exist_ok=True)
    _SDCPP_BIN_DIR.mkdir(parents=True, exist_ok=True)
    out = []
    for name, size, _unpacked in _SDCPP_ZIPS:
        out.append(_fetch_file(_SDCPP_URL + name, _SDCPP_DL_DIR / name, size, _SDCPP_SHA256[name]))
        out.append(([sys.executable, "-I", "-c", _UNZIP, str(_SDCPP_DL_DIR / name), str(_SDCPP_BIN_DIR)], _SDCPP_DL_DIR))
    return out


_add(Part("cover-server", "cover", "server", sum(z[1] + z[2] for z in _SDCPP_ZIPS), (_SDCPP_BIN_DIR, _SDCPP_DL_DIR),
          _cover_server_installed, _cover_server_commands, required=True))
_add(Part("cover-main", "cover", "main", sum(COVER_FILES[n][1] for n in _COVER_WANTED if n in COVER_FILES),
          tuple(_SDCPP_MODELS_DIR / n for n in _COVER_WANTED), _cover_models_installed, _cover_models_commands,
          required=True, progress=tuple(fetcher.partial(_SDCPP_MODELS_DIR / n) for n in _COVER_WANTED)))


def _verify_cover_models(problems: list[dict], tally: dict) -> None:
    """Sizes against the known ones, and the SHA-256 against Hugging Face's list when it can be read."""
    remotes: dict[str, Optional[dict]] = {}
    for name in _COVER_WANTED:
        path = _SDCPP_MODELS_DIR / name
        tally["files"] += 1
        if not _is_file(path):
            problems.append({"file": name, "reason": "missing"})
            continue
        size = path.stat().st_size
        known = COVER_FILES.get(name)
        if known is None:
            tally["bytes"] += size  # a file picked through COVER_*_MODEL: nothing to compare it with
            continue
        _url, want, repo, rel = known
        if size != want:
            problems.append({"file": name, "reason": f"{size} bytes instead of {want}"})
            continue
        tally["bytes"] += size
        if repo not in remotes:
            remotes[repo] = _remote_files(repo)
        tally["online"] = tally["online"] or remotes[repo] is not None
        lfs = ((remotes[repo] or {}).get(rel) or {}).get("lfs")
        if not lfs:
            continue
        tally["hashed"] += 1
        if _sha256_file(path) != lfs["oid"]:
            problems.append({"file": name, "reason": "the SHA-256 differs from Hugging Face's"})


def _rm_folder(path: Path) -> list[str]:
    shutil.rmtree(path, ignore_errors=False)
    return []


# ACE Music V1 Flash: the weights at the revision the desktop installer pins (desktop/manifest.json "aceMusic"; bump
# both together). `hf download --local-dir` keeps unfinished files under models/.cache/huggingface/download/<folder>.
ACE_MUSIC_REPO = "ACE-Music/ACE-Music-V1-Flash"
ACE_MUSIC_REVISION = "24af681c6be59f85cca8213a898de2e0b854ea04"
_AM = ACE_MUSIC_MODELS_DIR
_AM_HF = ACE_MUSIC_PYTHON.parent / ("hf.exe" if IS_WINDOWS else "hf")
_AM_CACHE = _AM / ".cache" / "huggingface" / "download"
_AM_MAIN_FOLDERS = ("dit", "decoder")
_AM_MAIN_BYTES = 1_304 + 5_898_865_865 + 724_342_072
# part id -> (folder, bytes): the language models; which `lm` settings load each folder
ACE_MUSIC_LM_PARTS = {"ace-music-lm-int4": ("lm-int4", 1_979_654_567), "ace-music-lm-bf16": ("lm", 3_931_408_909),
                      "ace-music-lm-fp8": ("lm-fp8", 2_561_005_174)}
# Apple silicon (MLX) instead: the language model MLX quantized to 4 bits ahead of time and the DSpark draft model, the
# folders upstream's own download fetches there (desktop/manifest.json "aceMusic.mlx"); the draft model only speeds the
# language model up, so it can be removed
ACE_MUSIC_MLX_PARTS = {"ace-music-lm-mlx-4bit": ("lm-mlx-4bit", 1_131_368_530), "ace-music-drafter": ("drafter", 3_112_622_683)}
_AM_LM_FOLDER = {"transformers-bf16": "lm", "vllm-bf16": "lm", "vllm-int4": "lm-int4", "vllm-fp8": "lm-fp8",
                 "mlx-int4": "lm-mlx-4bit"}


def _am_folder_ok(name: str) -> bool:
    """A model folder is whole: config.json and a .safetensors file, and no unfinished download of it."""
    folder = _AM / name
    try:
        if not (folder / "config.json").is_file() or not any(folder.glob("*.safetensors")):
            return False
        return not any((_AM_CACHE / name).rglob("*.incomplete"))
    except OSError:
        return False


def _am_main_installed() -> bool:
    return _is_file(_AM / "config.json") and all(_am_folder_ok(f) for f in _AM_MAIN_FOLDERS)


def _am_commands(files: tuple[str, ...], folders: tuple[str, ...]) -> Callable[..., list[tuple[list[str], Path]]]:
    def commands(overwrite: bool = False) -> list[tuple[list[str], Path]]:
        _AM.mkdir(parents=True, exist_ok=True)
        include = [a for p in (*files, *(f"{f}/*" for f in folders)) for a in ("--include", p)]
        return [([str(_AM_HF), "download", ACE_MUSIC_REPO, "--revision", ACE_MUSIC_REVISION, "--local-dir", str(_AM),
                  *include, *(["--force-download"] if overwrite else [])], _AM)]
    return commands


def _am_mirrored(*names: str) -> Callable[..., list[tuple[list[str], Path]]]:
    """The same files one by one, each checked against ace_music_files.json, so a mirror can serve them."""
    return lambda overwrite=False: [([*_FETCH, "ace-music", "--out", str(_AM), *names], _AM)]


# a few megabytes at the pinned revision: how well Hugging Face answers from here
_AM_PROBE = f"https://huggingface.co/{ACE_MUSIC_REPO}/resolve/{ACE_MUSIC_REVISION}/dit/tokenizer/tokenizer.json"


def _am_remove(folder: str) -> Callable[[], list[str]]:
    def remove() -> list[str]:
        if (_AM / folder).exists():
            shutil.rmtree(_AM / folder, ignore_errors=False)
        shutil.rmtree(_AM_CACHE / folder, ignore_errors=True)
        return []
    return remove


_add(Part("ace-music-main", "ace_music", "main", _AM_MAIN_BYTES, (_AM / "config.json", *(_AM / f for f in _AM_MAIN_FOLDERS)),
          _am_main_installed, _am_commands(("config.json",), _AM_MAIN_FOLDERS), required=True,
          progress=tuple(_AM_CACHE / f for f in _AM_MAIN_FOLDERS),
          fallback=_am_mirrored("config.json", *_AM_MAIN_FOLDERS), probe=_AM_PROBE))
for _id, (_folder, _size) in (ACE_MUSIC_MLX_PARTS if ACE_MUSIC_MLX else ACE_MUSIC_LM_PARTS).items():
    _add(Part(_id, "ace_music", "lm", _size, (_AM / _folder,), (lambda f=_folder: _am_folder_ok(f)),
              _am_commands((), (_folder,)), remove=_am_remove(_folder), progress=(_AM_CACHE / _folder,),
              fallback=_am_mirrored(_folder), probe=_AM_PROBE))


# The audio encoder: it listens to a song, for a singer, a sound and changes to songs of other engines, and holds the
# hiss filter. Three repositories of other authors, who ask for research, learning and personal use only, so it is a
# download of its own that the Models page explains, straight from them, with their licence texts beside the weights. It
# adapts the BF16 language model (lm/), which comes along when it is not there: on a Mac no other part has it.
ACE_MUSIC_ENCODER: list[dict] = json.loads((Path(__file__).parent / "ace_music_encoder.json").read_text(encoding="utf-8"))["repos"]
_AM_ENCODER = _AM / "audio-encoder"
_AM_ENCODER_LM = ACE_MUSIC_LM_PARTS["ace-music-lm-bf16"]


def _am_encoder_files() -> list[tuple[Path, dict]]:
    """[(file, its pin {url, size, sha256})], the licence texts of each repository before its weights."""
    return [(_AM_ENCODER / r["folder"] / f["path"],
             {"url": f"https://huggingface.co/{r['repo']}/resolve/{r['revision']}/{f['path']}", "size": f["bytes"], "sha256": f["sha256"]})
            for r in ACE_MUSIC_ENCODER for f in r["files"]]


def _am_encoder_installed() -> bool:
    return all(_is_file(path) and _size(path) == pin["size"] for path, pin in _am_encoder_files()
               if path.suffix == ".safetensors") and _am_folder_ok(_AM_ENCODER_LM[0])


def _am_encoder_commands(lm: Callable[..., list[tuple[list[str], Path]]]) -> Callable[..., list[tuple[list[str], Path]]]:
    def commands(overwrite: bool = False) -> list[tuple[list[str], Path]]:
        out = []
        for path, pin in _am_encoder_files():
            if overwrite or not _is_file(path) or _size(path) != pin["size"]:
                path.parent.mkdir(parents=True, exist_ok=True)
                out.append(_fetch_file(pin["url"], path, pin["size"], pin["sha256"]))
        return [*out, *([] if _am_folder_ok(_AM_ENCODER_LM[0]) else lm())]
    return commands


def _am_encoder_blocked() -> Optional[str]:
    reason = features.ace_music_reason("encode")
    return features.ace_music_reason_text("encode", reason) if reason in ("not_installed", "engine_too_old", "backend_unsupported") else None


_add(Part("ace-music-encoder", "ace_music", "encoder", sum(pin["size"] for _path, pin in _am_encoder_files()), (_AM_ENCODER,),
          _am_encoder_installed, _am_encoder_commands(_am_commands((), (_AM_ENCODER_LM[0],))),
          remove=lambda: _rm_folder(_AM_ENCODER) if _AM_ENCODER.exists() else [],
          progress=(_AM / _AM_ENCODER_LM[0], _AM_CACHE / _AM_ENCODER_LM[0]),
          fallback=_am_encoder_commands(_am_mirrored(_AM_ENCODER_LM[0])), probe=_AM_PROBE, blocked=_am_encoder_blocked,
          licence=("ACE Music v1 Flash Community License", f"https://huggingface.co/{ACE_MUSIC_REPO}/blob/{ACE_MUSIC_REVISION}/LICENSE"),
          brings=lambda: 0 if _am_folder_ok(_AM_ENCODER_LM[0]) else _AM_ENCODER_LM[1]))


# The models of ACE Music's tools for finished songs (app/ace_music_studio.py), run by audio.cpp: a voice change, the
# words, a separation. Pinned in ace_music_tools.json as the engine's own catalog has them; each is its weights (a words
# model also a forced aligner, which the two share) and a recipe the service reads (audio.cpp/<model>.json), written last.
ACE_MUSIC_TOOLS: dict[str, dict] = json.loads((Path(__file__).parent / "ace_music_tools.json").read_text(encoding="utf-8"))["models"]
_AM_TOOLS = _AM / "audio.cpp"
_AM_TOOL_FEATURE = {"svc": "voice_change", "asr": "words", "sep": "split"}
_LICENCE_URLS = {"MIT": "https://opensource.org/license/mit", "Apache-2.0": "https://www.apache.org/licenses/LICENSE-2.0",
                 "GPL-3.0": "https://www.gnu.org/licenses/gpl-3.0.html", "CC-BY-NC-4.0": "https://creativecommons.org/licenses/by-nc/4.0/"}


def ace_music_tool_part(model: str) -> str:
    return f"ace-music-{model}"


def _am_tool_files(model: str) -> list[tuple[Path, dict]]:
    """[(file, its pin {url, size, sha256})]: the weights, and the aligner of a words model."""
    item = ACE_MUSIC_TOOLS[model]
    return [(_AM_TOOLS / pin["url"].rsplit("/", 1)[1], pin) for pin in (item, item.get("aligner")) if pin]


def _am_tool_recipe(model: str) -> dict:
    """What the engine's own install.py writes."""
    item, (weights, *aligner) = ACE_MUSIC_TOOLS[model], [path.name for path, _pin in _am_tool_files(model)]
    return {"backend": features.ace_music_audiocpp_backend(), "path": weights, **item["recipe"], **({"aligner": aligner[0]} if aligner else {})}


# run with the backend's Python (-I): the recipe, once the files are there. One made by hand stays as it is, like in
# install.py; ours for another build of audio.cpp is written again.
_RECIPE = ("import json, os, sys\n"
           "path, new = sys.argv[1], json.loads(sys.argv[2])\n"
           "try:\n"
           "    with open(path, encoding='utf-8') as f: old = json.load(f)\n"
           "except (OSError, ValueError): old = None\n"
           "if isinstance(old, dict) and {**old, 'backend': 0} != {**new, 'backend': 0}:\n"
           "    print('keeping the recipe there is: ' + path)\n"
           "elif old != new:\n"
           "    with open(path + '.tmp', 'w', encoding='utf-8') as f: json.dump(new, f, indent=2)\n"
           "    os.replace(path + '.tmp', path)\n")


def _am_tool_commands(model: str) -> Callable[..., list[tuple[list[str], Path]]]:
    def commands(overwrite: bool = False) -> list[tuple[list[str], Path]]:
        _AM_TOOLS.mkdir(parents=True, exist_ok=True)
        out = [_fetch_file(pin["url"], path, pin["size"], pin["sha256"]) for path, pin in _am_tool_files(model)
               if overwrite or not _is_file(path) or _size(path) != pin["size"]]
        return [*out, ([sys.executable, "-I", "-c", _RECIPE, str(_AM_TOOLS / f"{model}.json"), json.dumps(_am_tool_recipe(model))], _AM_TOOLS)]
    return commands


def _am_tool_installed(model: str) -> bool:
    return model in features.ace_music_tools(ACE_MUSIC_TOOLS[model]["recipe"]["kind"])


def _am_tool_remove(model: str) -> list[str]:
    """The recipe first, then the files no other recipe reads."""
    (_AM_TOOLS / f"{model}.json").unlink(missing_ok=True)
    used: set[str] = set()
    for recipe in _AM_TOOLS.glob("*.json"):
        try:
            data = json.loads(recipe.read_text(encoding="utf-8"))
            used |= {str(data.get("path")), str(data.get("aligner"))}
        except (OSError, ValueError, AttributeError):
            continue
    for path, _pin in _am_tool_files(model):
        if path.name not in used:
            _rm_file(path)
    return []


def _am_tool_blocked(model: str) -> Optional[str]:
    """The tools need a newer engine or audio.cpp, which a download of the model does not bring."""
    feature = _AM_TOOL_FEATURE[ACE_MUSIC_TOOLS[model]["recipe"]["kind"]]
    reason = features.ace_music_studio_reason(feature)
    return features.ace_music_studio_reason_text(feature, reason) if reason in ("not_installed", "engine_too_old", "audiocpp_missing") else None


def _am_tool_licence(model: str) -> tuple[str, str]:
    """The licence, linked to its text; to the page of the weights where nobody states one."""
    name = features.ACE_MUSIC_STUDIO_MODELS[model]["license"]
    return name, _LICENCE_URLS.get(name) or ACE_MUSIC_TOOLS[model]["url"].split("/resolve/")[0]


for _id, _item in ACE_MUSIC_TOOLS.items():
    _files = _am_tool_files(_id)
    _add(Part(ace_music_tool_part(_id), "ace_music", _item["recipe"]["kind"], sum(pin["size"] for _path, pin in _files),
              tuple(path for path, _pin in _files), (lambda m=_id: _am_tool_installed(m)), _am_tool_commands(_id),
              remove=(lambda m=_id: _am_tool_remove(m)), progress=tuple(fetcher.partial(path) for path, _pin in _files),
              blocked=(lambda m=_id: _am_tool_blocked(m)), licence=_am_tool_licence(_id)))


def _verify_pinned(files: list[tuple[Path, dict]], problems: list[dict], tally: dict) -> None:
    """Size and SHA-256 against the pinned ones: the revisions are fixed, so nothing has to be asked online."""
    tally["online"] = True
    for path, pin in files:
        tally["files"] += 1
        if not _is_file(path):
            problems.append({"file": path.name, "reason": "missing"})
            continue
        if (size := _size(path)) != pin["size"]:
            problems.append({"file": path.name, "reason": f"{size} bytes instead of {pin['size']}"})
            continue
        tally["hashed"] += 1
        if _sha256_file(path) != pin["sha256"]:
            problems.append({"file": path.name, "reason": "the SHA-256 differs from the expected one"})
            continue
        tally["bytes"] += size


def _verify_ace_music_encoder(problems: list[dict], tally: dict) -> None:
    _verify_pinned(_am_encoder_files(), problems, tally)
    if not _am_folder_ok(_AM_ENCODER_LM[0]):
        problems.append({"file": f"{_AM_ENCODER_LM[0]}/", "reason": "missing"})


def _verify_ace_music_tool(model: str, problems: list[dict], tally: dict) -> None:
    _verify_pinned(_am_tool_files(model), problems, tally)
    if not problems and not _am_tool_installed(model):
        problems.append({"file": f"{model}.json", "reason": "missing or damaged: download the model again"})


def _verify_ace_music(part: Part, problems: list[dict], tally: dict) -> None:
    """Each file against Hugging Face's list at the pinned revision: the size, and the SHA-256 of the large ones.
    Offline: the safetensors files against their own headers, as for ACE-Step."""
    folders = [p.name for p in part.folders if p.name != "config.json"]
    for name in folders:
        if any((_AM_CACHE / name).rglob("*.incomplete")):
            problems.append({"file": f"{name}/", "reason": "an unfinished download"})
    remote = _remote_files(ACE_MUSIC_REPO, ACE_MUSIC_REVISION)
    tally["online"] = remote is not None
    if remote is None:
        for name in folders:
            folder = _AM / name
            if not folder.is_dir():
                problems.append({"file": name, "reason": "missing"})
                continue
            for path in folder.rglob("*.safetensors"):
                tally["files"] += 1
                try:
                    why = _safetensors_problem(path)
                except OSError as exc:
                    why = f"cannot be read: {exc.strerror or exc}"
                if why:
                    problems.append({"file": str(path.relative_to(_AM)).replace("\\", "/"), "reason": why})
                else:
                    tally["bytes"] += path.stat().st_size
        if any(p.name == "config.json" for p in part.folders) and not _is_file(_AM / "config.json"):
            problems.append({"file": "config.json", "reason": "missing"})
        return
    wanted = [rel for rel in remote if rel.split("/")[0] in folders or (rel == "config.json" and _AM / rel in part.folders)]
    for rel in sorted(wanted):
        path = _AM / rel
        tally["files"] += 1
        if not _is_file(path):
            problems.append({"file": rel, "reason": "missing"})
            continue
        size = path.stat().st_size
        want = remote[rel].get("size")
        if want is not None and size != want:
            problems.append({"file": rel, "reason": f"{size} bytes instead of {want}"})
            continue
        tally["bytes"] += size
        lfs = remote[rel].get("lfs")
        if lfs:
            tally["hashed"] += 1
            if _sha256_file(path) != lfs["oid"]:
                problems.append({"file": rel, "reason": "the SHA-256 differs from Hugging Face's"})


def _size(path: Path) -> int:
    """Bytes under a folder, or of one file; 0 where it is missing or unreadable."""
    try:
        if path.is_file():
            return path.stat().st_size
    except OSError:
        return 0
    return _dir_size(path)


def part_bytes(part: Part) -> int:
    return sum(_size(p) for p in part.folders)


def engine_bytes(engine: str) -> int:
    """What the engine's models take: ACE-Step's checkpoints folder, YuE2's models folder."""
    if engine == "ace_step":
        return _size(_CKPT)
    if engine == "yue2":
        models = YUE2_MODEL_PATH.parent
        # the speech model lies among YuE2's, and is counted as its own
        return _size(models) - (_size(SPEECH_MODEL_PATH) if SPEECH_MODEL_PATH.is_relative_to(models) else 0)
    if engine == "speech":
        return _size(SPEECH_MODEL_PATH)
    if engine == "cover":
        return _size(_SDCPP_MODELS_DIR) + _size(_SDCPP_BIN_DIR)
    if engine == "ace_music":
        return _size(_AM)
    return 0


async def delete(part_id: str, engine_running: bool) -> None:
    part = PARTS.get(part_id)
    if part is None:
        raise KeyError(part_id)
    if part.required or part.remove is None:
        raise PermissionError("the engine needs this part")
    if engine_running:
        raise RuntimeError("stop the engine first: it holds the files open")
    if active() == part_id:
        raise RuntimeError("it is downloading; stop the download first")
    if part.engine == "ace_step":
        used = set(engine_settings.get("ace_step").values())
        if part_id in used:
            raise PermissionError("it is the model ACE-Step starts with; pick another in the settings first")
    if part.engine == "yue2" and features.yue2_precisions() == [part_id.removeprefix("yue2-")]:
        raise PermissionError("it is the only YuE2 precision; YuE2 needs one")
    if part.engine == "ace_music":
        folder = part.folders[0].name
        if _AM_LM_FOLDER.get(engine_settings.get("ace_music")["lm"]) == folder:
            raise PermissionError("it is the language model ACE Music starts with; pick another in the settings first")
        if features.ace_music_lms() == [folder]:
            raise PermissionError("it is the only ACE Music language model; ACE Music needs one")
    packages = await asyncio.to_thread(part.remove)
    for pkg in packages:
        proc = await aproc.create_subprocess_exec(
            sys.executable, str(Path("tools") / "model_manager_v2.py"), "uninstall", pkg,
            cwd=str(YUE2_DIR), stdin=asyncio.subprocess.DEVNULL, stdout=asyncio.subprocess.PIPE, stderr=asyncio.subprocess.STDOUT,
            stream_stdout=False)
        out, _ = await proc.communicate()
        if proc.returncode != 0:
            raise RuntimeError(out.decode("utf-8", "replace").strip().splitlines()[-1] if out else f"uninstall exited with {proc.returncode}")
    _downloads.pop(part_id, None)


_SHA256 = re.compile(r"^[0-9a-f]{64}$")


def _sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for block in iter(lambda: f.read(8 * 1024 * 1024), b""):
            h.update(block)
    return h.hexdigest()


def _safetensors_problem(path: Path) -> Optional[str]:
    """None when the file's own header agrees with its size (a cut-off download does not), else why not."""
    size = path.stat().st_size
    with open(path, "rb") as f:
        head = f.read(8)
        if len(head) < 8:
            return "the file is shorter than a safetensors header"
        (n,) = struct.unpack("<Q", head)
        if n <= 0 or n > min(size - 8, 100 * 1024 * 1024):
            return "the safetensors header is damaged"
        try:
            meta = json.loads(f.read(n))
        except (ValueError, UnicodeDecodeError):
            return "the safetensors header is damaged"
    end = max((v["data_offsets"][1] for k, v in meta.items() if k != "__metadata__" and isinstance(v, dict)), default=0)
    if 8 + n + end != size:
        return f"the file is {size} bytes, its header expects {8 + n + end}"
    return None


def _remote_files(repo: str, revision: str = "main") -> Optional[dict[str, dict]]:
    """Hugging Face's own list of a repository's files with their SHA-256 (`lfs.oid`) and sizes; None offline."""
    url = f"https://huggingface.co/api/models/{repo}/tree/{revision}?recursive=1"
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "remiqora"}), timeout=15) as r:
            return {e["path"]: e for e in json.load(r) if e.get("type") == "file"}
    except Exception:  # noqa: BLE001 - no network, a rate limit, a changed API: the check then goes by size alone
        return None


def _check_manifest(manifest: Path, folder: Path, problems: list[dict], tally: dict) -> bool:
    """Compares the files a model-manager package recorded with what is on disk: the size, and the SHA-256 against
    Hugging Face's list for the large files. (The manager's own `etag` is not a SHA-256, so it is not used.)
    A file the repository has since replaced is reported as outdated, not damaged. False: no record."""
    try:
        record = json.loads(manifest.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return False
    remote = _remote_files(record["repo"]) if record.get("repo") else None
    tally["online"] = tally.get("online", False) or remote is not None
    for rel, info in (record.get("files") or {}).items():
        path = folder / rel
        if not path.is_file() and (folder.parent / rel).is_file():
            path = folder.parent / rel  # a package of a shared repository records its path from the models root
        tally["files"] += 1
        if not path.is_file():
            problems.append({"file": rel, "reason": "missing"})
            continue
        size = path.stat().st_size
        if info.get("size") is not None and size != info["size"]:
            problems.append({"file": rel, "reason": f"{size} bytes instead of {info['size']}"})
            continue
        tally["bytes"] += size
        lfs = ((remote or {}).get(rel) or {}).get("lfs")
        if not lfs:
            continue
        if lfs.get("size") != size:
            tally["outdated"].append(rel)  # the repository holds another version of it now; ours is whole by the record
            continue
        tally["hashed"] += 1
        if _sha256_file(path) != lfs["oid"]:
            problems.append({"file": rel, "reason": "the SHA-256 differs from Hugging Face's"})
    return True


def verify(part_id: str) -> dict:
    """Checks a part's files on disk (blocking: the route runs it in a thread). YuE2 parts: size and SHA-256 against
    what the model manager recorded and Hugging Face lists. ACE-Step checkpoints: Hugging Face's downloader keeps no checksums, so the
    safetensors files are checked against their own headers, which catches a download that stopped half-way."""
    part = PARTS.get(part_id)
    if part is None:
        raise KeyError(part_id)
    problems: list[dict] = []
    tally: dict = {"files": 0, "bytes": 0, "hashed": 0, "outdated": [], "online": False}
    if is_tool(part):
        _verify_ace_music_tool(next(m for m in ACE_MUSIC_TOOLS if ace_music_tool_part(m) == part_id), problems, tally)
    elif part_id == "ace-music-encoder":
        _verify_ace_music_encoder(problems, tally)
    elif part.engine == "ace_music":
        _verify_ace_music(part, problems, tally)
    elif part_id == "cover-main":
        _verify_cover_models(problems, tally)
    elif part_id == "yue2-instrumental":
        _verify_yue2_instrumental(problems, tally)
    elif part_id == "speech-supertonic":
        _verify_speech(problems, tally)
    elif part_id == "cover-server":
        tally["files"] += 1
        if features.has_cover_server():
            tally["bytes"] += _size(_SDCPP_BIN_DIR)
        else:
            problems.append({"file": "sd-server", "reason": "missing"})
    elif part.packages:
        for pkg, folder in part.packages:
            if not _check_manifest(folder / f".audiocpp-package-{pkg}.json", folder, problems, tally):
                for p in part.folders:  # installed by an older version: no record, so only that the files are there
                    tally["files"] += 1
                    if _is_file(p) and p.stat().st_size > 0:
                        tally["bytes"] += p.stat().st_size
                    else:
                        problems.append({"file": p.name, "reason": "missing or empty"})
                break
    else:
        for folder in part.folders:
            if not folder.is_dir():
                problems.append({"file": folder.name, "reason": "missing"})
                continue
            for root, _dirs, files in os.walk(folder):
                for name in files:
                    path = Path(root) / name
                    rel = str(path.relative_to(folder.parent)).replace("\\", "/")
                    if name.endswith((".incomplete", ".part", ".tmp")):
                        problems.append({"file": rel, "reason": "an unfinished download"})
                    elif name.endswith(".safetensors"):
                        tally["files"] += 1
                        try:
                            why = _safetensors_problem(path)
                        except OSError as exc:
                            why = f"cannot be read: {exc.strerror or exc}"
                        if why:
                            problems.append({"file": rel, "reason": why})
                        else:
                            tally["bytes"] += path.stat().st_size
    return {"part": part_id, "ok": not problems and tally["files"] > 0, "problems": problems,
            "files": tally["files"], "bytes": tally["bytes"], "hashed": tally["hashed"], "outdated": tally["outdated"],
            "method": "sha256" if tally["hashed"] else ("size" if part.engine == "cover" or part_id == "yue2-instrumental" else "structure"),
            "offline": (bool(part.packages) or part_id in ("cover-main", "yue2-instrumental") or part.engine == "ace_music")
                       and not tally["online"]}


async def reinstall(part_id: str, engine_running: bool) -> None:
    """Downloads a part again over what is there, required parts included: the files are replaced, not kept."""
    part = PARTS.get(part_id)
    if part is None:
        raise KeyError(part_id)
    if engine_running:
        raise RuntimeError("stop the engine first: it holds the files open")
    if active() is not None:
        raise RuntimeError(f"'{active()}' is downloading; one at a time")
    if not engine_ready(part.engine):
        raise FileNotFoundError(f"{part.engine} is not installed")
    if part.engine == "ace_step":
        # acestep-download keeps the files it finds complete, so a damaged one would stay: the folders go first
        for folder in part.folders:
            if folder.is_dir():
                await asyncio.to_thread(shutil.rmtree, folder, False)
    await start(part_id, overwrite=True)


def engine_ready(engine: str) -> bool:
    """The engine's own environment is there, so its tool can run."""
    if engine == "ace_step":
        return features.has_ace_step()
    if engine == "yue2":
        return (YUE2_DIR / "tools" / "model_manager_v2.py").is_file()
    if engine in ("cover", "speech"):
        return True  # the backend's own Python downloads it
    if engine == "ace_music":
        return _is_file(_AM_HF)
    return False


@dataclass
class Download:
    part: str
    status: Status = "running"
    done: int = 0
    total: int = 0
    error: Optional[str] = None
    proc: Optional[asyncio.subprocess.Process] = field(default=None, repr=False)
    cancel_requested: bool = False


_downloads: dict[str, Download] = {}


def active() -> Optional[str]:
    return next((d.part for d in _downloads.values() if d.status == "running"), None)


def _dir_size(path: Path) -> int:
    total = 0
    for root, _dirs, files in os.walk(path):
        for name in files:
            try:
                total += os.lstat(os.path.join(root, name)).st_size
            except OSError:
                pass
    return total


def is_tool(part: Part) -> bool:
    """A model of ACE Music's tools for finished songs, not a part of the engine: listed apart."""
    return part.kind in _AM_TOOL_FEATURE


def snapshot(engine: str, tools: bool = False) -> list[dict]:
    out = []
    for p in PARTS.values():
        if p.engine != engine or is_tool(p) != tools:
            continue
        d = _downloads.get(p.id)
        running = d is not None and d.status == "running"
        out.append({
            "id": p.id, "kind": p.kind, "bytes": p.bytes + p.brings(), "required": p.required, "deletable": p.remove is not None, "verifiable": True,
            "licence": None if p.licence is None else {"name": p.licence[0], "url": p.licence[1]},
            "installed": not running and p.installed(),
            "on_disk": part_bytes(p),
            "download": download_state(p.id),
        })
    return out


def download_state(part_id: str) -> Optional[dict]:
    d = _downloads.get(part_id)
    return None if d is None else {"status": d.status, "done": d.done, "total": d.total, "error": d.error}


async def start(part_id: str, overwrite: bool = False) -> None:
    part = PARTS.get(part_id)
    if part is None:
        raise KeyError(part_id)
    current = active()
    if current == part_id:
        return
    if current is not None:
        raise RuntimeError(f"'{current}' is downloading; one at a time")
    if not engine_ready(part.engine):
        raise FileNotFoundError(f"{part.engine} is not installed")
    if part.blocked is not None and (why := await asyncio.to_thread(part.blocked)):
        raise FileNotFoundError(why)
    if active() is not None:  # one that started during the check
        raise RuntimeError(f"'{active()}' is downloading; one at a time")
    d = Download(part=part_id, total=part.bytes + part.brings())
    _downloads[part_id] = d
    bg.spawn(_run(part, d, overwrite), name=f"part-download-{part_id}")


async def cancel(part_id: str) -> None:
    d = _downloads.get(part_id)
    if d is None or d.status != "running":
        return
    d.cancel_requested = True
    if d.proc is not None:
        await _kill_tree(d.proc)


async def _kill_tree(proc: asyncio.subprocess.Process) -> None:
    if IS_WINDOWS:
        killer = await aproc.create_subprocess_exec("taskkill", "/PID", str(proc.pid), "/T", "/F",
                                                      stdout=asyncio.subprocess.DEVNULL, stderr=asyncio.subprocess.DEVNULL)
        await killer.wait()
    else:
        try:
            proc.kill()
        except ProcessLookupError:
            pass


# what the engines' own tools print when the network is the reason
_NETWORK = re.compile(r"getaddrinfo|Name or service not known|Temporary failure in name|Failed to resolve|Max retries exceeded|"
                      r"Connection(?:Error|Reset|Refused| reset| refused| aborted)|ConnectTimeout|ReadTimeout|timed out|"
                      r"LocalEntryNotFound|WinError 100\d\d|error sending request|client error \(Connect\)|network is unreachable", re.I)
_DISK = re.compile(r"No space left|not enough space|os error (?:28|112)\b", re.I)


def _plain_error(part: Part, output: str, code: int, log_path: Path) -> str:
    """Why a download failed, in one or two sentences for the page; the tool's own output stays in the log."""
    told = [line for line in output.splitlines() if line.startswith(fetcher.ERROR_PREFIX)]
    if told:
        return told[-1][len(fetcher.ERROR_PREFIX):]
    if _DISK.search(output):
        return "The disk is full. Free some space and press Download again: it goes on from what is already there."
    if _NETWORK.search(output):
        extra = " Mirrors are switched off in the download source setting." if part.fallback and download_source.get() == "official" else ""
        return ("huggingface.co could not be reached, or the connection was lost. Check the internet connection, and the VPN, proxy or "
                f"firewall if you use one, then press Download again: the files that are complete are kept.{extra}")
    return f"the download exited with code {code}; see {log_path}"


async def _ways(part: Part, overwrite: bool) -> list[list[tuple[list[str], Path]]]:
    """The command lists to try one after another until one works."""
    usual = part.commands(overwrite)
    source = download_source.get()
    if part.fallback is None or source == "official":
        return [usual]
    other = part.fallback(overwrite)
    first = source == "mirror" or await asyncio.to_thread(fetcher.crawls, part.probe)
    return [other, usual] if first else [usual, other]


async def _run(part: Part, d: Download, overwrite: bool = False) -> None:
    LOG_DIR.mkdir(parents=True, exist_ok=True)
    log_path = LOG_DIR / "engine_downloads.log"
    # Not created here: acestep-download takes an existing folder for a finished download and skips it.
    # All of the part's folders count: ACE-Step's main bundle fills four of them one after another.
    def grown_bytes() -> int:
        return part_bytes(part) + sum(_size(p) for p in part.progress)

    baseline = await asyncio.to_thread(grown_bytes)
    stop = asyncio.Event()

    async def watch() -> None:
        while not stop.is_set():
            grown = max(0, await asyncio.to_thread(grown_bytes) - baseline)
            d.done = min(grown, int(d.total * 0.99))
            try:
                await asyncio.wait_for(stop.wait(), timeout=1.5)
            except asyncio.TimeoutError:
                pass

    watcher = asyncio.create_task(watch())
    env = {**os.environ, "PYTHONUTF8": "1", "PYTHONIOENCODING": "utf-8", "HF_HUB_DISABLE_SYMLINKS_WARNING": "1",
           fetcher.SOURCE_ENV: download_source.get()}
    code = 0
    began = _size(log_path)
    try:
        with open(log_path, "a", encoding="utf-8") as log:
            for commands in await _ways(part, overwrite):
                code = 0
                for cmd, cwd in commands:
                    if d.cancel_requested:
                        break
                    log.write(f"\n--- {part.id}: {' '.join(cmd)}\n")
                    log.flush()
                    try:
                        proc = await aproc.create_subprocess_exec(*cmd, cwd=str(cwd), env=env, stdin=asyncio.subprocess.DEVNULL,
                                                                    stdout=log, stderr=asyncio.subprocess.STDOUT)
                    except OSError as exc:
                        log.write(f"{exc}\n")
                        code = -1
                        break
                    d.proc = proc
                    if d.cancel_requested:
                        await _kill_tree(proc)
                    code = await proc.wait()
                    d.proc = None
                    if code != 0:
                        break
                if d.cancel_requested or (code == 0 and part.installed()):
                    break
    finally:
        stop.set()
        await watcher
    if d.cancel_requested:
        d.status = "cancelled"
    elif code == 0 and part.installed():
        d.status, d.done = "done", d.total
    else:
        d.status = "failed"
        with open(log_path, "rb") as f:
            f.seek(max(began, _size(log_path) - 200_000))
            output = f.read().decode("utf-8", "replace")
        d.error = d.error or _plain_error(part, output, code, log_path)
