"""What is installed: the parts of Remiqora a user may leave out (the desktop installer lets them pick).

Checked on disk on every call - cheap, and right after an install from the app or a manual one, without a restart:
- ace_step: ACE-Step's environment (always installed by the desktop app; its models may still be fetched on first use);
- yue2: the audio.cpp server and at least one YuE2 weight file, plus which precisions are there;
- yue2_instrumental: YuE2's instrumental adapter (an AR LoRA fetched from the Models page);
- demucs: the stem separation environment;
- ace_base: ACE-Step's base model, which the editor's AI arranger needs to add parts (turbo cannot);
- ace_xl: its XL base model (about 20 GB), an optional bigger alternative for those parts;
- cover: stable-diffusion.cpp's sd-server and the Z-Image-Turbo weights (album covers);
- ace_music: ACE Music V1 Flash's service binary, its Python environment and the model folders it loads
  (config.json, dit/, decoder/ and a language model folder it can run: lm/, or any lm*/ with vLLM; on Apple silicon
  lm-mlx-4bit/ or lm/, which MLX quantizes as it loads);
- stable_audio: the sa3-server environment plus at least one Stable Audio 3 checkpoint in the Hugging Face cache
  (the weights are gated, so they are fetched by the user, not by the installer).
"""
from __future__ import annotations

from pathlib import Path

import os
import sys

from .config import (ACE_MUSIC_BIN, ACE_MUSIC_MLX, ACE_MUSIC_MODELS_DIR, ACE_MUSIC_PYTHON, ACE_STEP_DIR,
                     COVER_DIFFUSION_MODEL, COVER_LLM_MODEL, COVER_VAE_MODEL, DEMUCS_DIR, MODELS, SDCPP_BIN,
                     SDCPP_DIR, STABLE_AUDIO_DIR, YUE2_MODEL_PATH)

ACE_BASE_MODEL = "acestep-v15-base"
ACE_XL_MODEL = "acestep-v15-xl-base"
YUE2_PRECISIONS = ("q8_0", "q4_0", "bf16")


def _yue2_server() -> Path:
    return Path(MODELS["yue2"].processes[0].cmd[0])


def yue2_precisions() -> list[str]:
    return [p for p in YUE2_PRECISIONS if (YUE2_MODEL_PATH / f"yue2-3b-{p}.gguf").is_file()]


def has_yue2() -> bool:
    return _yue2_server().is_file() and bool(yue2_precisions()) and (YUE2_MODEL_PATH / "yue2-vae-f16.gguf").is_file()


def has_yue2_instrumental() -> bool:
    """YuE2's instrumental adapter is downloaded whole (engine_parts "yue2-instrumental") and not downloading now."""
    from . import engine_parts  # imports this module

    return engine_parts.active() != "yue2-instrumental" and engine_parts.yue2_instrumental_installed()


def cover_model_files() -> list[Path]:
    """The three weight files the cover engine (sd-server + Z-Image-Turbo) starts with."""
    return [SDCPP_DIR / "models" / n for n in (COVER_DIFFUSION_MODEL, COVER_LLM_MODEL, COVER_VAE_MODEL)]


def has_cover_server() -> bool:
    return SDCPP_BIN.is_file()


def has_cover() -> bool:
    """sd-server and all three weight files are there."""
    return has_cover_server() and all(p.is_file() for p in cover_model_files())


def has_demucs() -> bool:
    return (DEMUCS_DIR / ".venv").is_dir()


def has_ace_base() -> bool:
    return (ACE_STEP_DIR / "checkpoints" / ACE_BASE_MODEL / "model.safetensors").is_file()


def has_ace_xl() -> bool:
    # four weight shards: the last one is there only once the download finished
    return (ACE_STEP_DIR / "checkpoints" / ACE_XL_MODEL / "model-00004-of-00004.safetensors").is_file()


def has_ace_step() -> bool:
    # Only the environment: a source install (setup_models) leaves the checkpoints to ACE-Step, which downloads them
    # on its first request, so requiring them here would refuse to start a perfectly good install.
    return (ACE_STEP_DIR / ".venv").is_dir()


ACE_MUSIC_LMS = ("lm", "lm-int8", "lm-int4", "lm-fp8", "lm-mxfp8", "lm-mlx-4bit")
# Apple silicon: the `lm` choice MLX runs (at 4 bits, from the folder MLX quantized ahead of time, or from lm/, which it
# quantizes as it loads: acemusic/backend/__init__.py mlx_language_model)
ACE_MUSIC_MLX_LM = "mlx-int4"


def ace_music_lms() -> list[str]:
    """Language model folders whose weights are there (a config.json and at least one .safetensors file)."""
    out = []
    for name in ACE_MUSIC_LMS:
        d = ACE_MUSIC_MODELS_DIR / name
        if (d / "config.json").is_file() and any(d.glob("*.safetensors")):
            out.append(name)
    return out


def ace_music_has_vllm() -> bool:
    """vLLM is in the engine's environment. Windows keeps it in .venv/Lib/site-packages; a POSIX venv under
    lib/python3.X/site-packages, looked for at every call (config.ACE_MUSIC_VLLM_MARKER is resolved at import, before
    an environment made later exists)."""
    from .config import ACE_MUSIC_DIR, ACE_MUSIC_VLLM_MARKER, IS_WINDOWS

    if ACE_MUSIC_VLLM_MARKER.is_file():
        return True
    if IS_WINDOWS:
        return False
    return any((ACE_MUSIC_DIR / "src" / ".venv" / "lib").glob("python*/site-packages/vllm/__init__.py"))


def ace_music_runtimes() -> list[str]:
    """The `lm` engine setting values usable here: transformers BF16 always (with lm/), vLLM when its environment is
    installed and the checkpoint of that precision is there. On Apple silicon MLX alone, with lm-mlx-4bit/ or lm/."""
    lms = ace_music_lms()
    if ACE_MUSIC_MLX:
        return [ACE_MUSIC_MLX_LM] if ("lm-mlx-4bit" in lms or "lm" in lms) else []
    out = ["transformers-bf16"] if "lm" in lms else []
    if ace_music_has_vllm():
        out += [f"vllm-{p}" for p, d in (("int4", "lm-int4"), ("fp8", "lm-fp8"), ("bf16", "lm")) if d in lms]
    return out


def has_ace_music() -> bool:
    """Installed and runnable: a language model this environment can run (lm/ in Transformers, or any with vLLM), so
    INT4 without vLLM (a half-finished install) is not ACE Music. The desktop installer checks the same."""
    m = ACE_MUSIC_MODELS_DIR
    return (ACE_MUSIC_BIN.is_file() and ACE_MUSIC_PYTHON.is_file() and (m / "config.json").is_file()
            and any((m / "dit").glob("*.safetensors")) and any((m / "decoder").glob("*.safetensors"))
            and bool(ace_music_runtimes()))


STABLE_AUDIO_MODELS = ("medium", "small-music", "small-sfx", "medium-base", "small-music-base", "small-sfx-base")


def _hf_hub_dir() -> Path:
    # Same resolution order as huggingface_hub: HF_HUB_CACHE > HF_HOME/hub > ~/.cache/huggingface/hub.
    if os.getenv("HF_HUB_CACHE"):
        return Path(os.environ["HF_HUB_CACHE"])
    if os.getenv("HF_HOME"):
        return Path(os.environ["HF_HOME"]) / "hub"
    return Path.home() / ".cache" / "huggingface" / "hub"


# Each checkpoint repo carries its own text encoder next to the DiT weights; both are needed to generate
# (sa3_server/specs.py REQUIRED_FILES).
STABLE_AUDIO_REQUIRED = ("model.safetensors", "t5gemma-b-b-ul2/model.safetensors")


def stable_audio_models() -> list[str]:
    """Checkpoints whose download finished: a snapshot folder holding the weights and the text encoder,
    and no download from the app still running for it."""
    from . import sa3_weights  # imports this module

    hub = _hf_hub_dir()
    downloading = sa3_weights.active()
    found = []
    for name in STABLE_AUDIO_MODELS:
        snaps = hub / f"models--stabilityai--stable-audio-3-{name}" / "snapshots"
        if name == downloading or not snaps.is_dir():
            continue
        if any(all((d / f).is_file() for f in STABLE_AUDIO_REQUIRED) for d in snaps.iterdir()):
            found.append(name)
    return found


def has_stable_audio_env() -> bool:
    return (STABLE_AUDIO_DIR / ".venv").is_dir()


def has_stable_audio() -> bool:
    return has_stable_audio_env() and bool(stable_audio_models())


def snapshot() -> dict:
    return {
        "ace_step": has_ace_step(),
        "yue2": has_yue2(),
        "yue2_precisions": yue2_precisions(),
        "yue2_instrumental": has_yue2_instrumental(),
        "demucs": has_demucs(),
        "ace_base": has_ace_base(),
        "ace_xl": has_ace_xl(),
        "stable_audio": has_stable_audio(),
        "stable_audio_env": has_stable_audio_env(),
        "stable_audio_models": stable_audio_models(),
        "cover": has_cover(),
        "ace_music": has_ace_music(),
        # the system the backend runs on (sys.platform: win32, darwin, linux): on darwin ACE Music runs on MLX and its
        # Models page shows only what applies there
        "platform": sys.platform,
    }
