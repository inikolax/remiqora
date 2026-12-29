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

import json
import os
import re
import sys

from .config import (ACE_MUSIC_AUDIOCPP_SERVER, ACE_MUSIC_BIN, ACE_MUSIC_DIR, ACE_MUSIC_MLX, ACE_MUSIC_MODELS_DIR, ACE_MUSIC_PYTHON, ACE_STEP_DIR,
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
    from .config import ACE_MUSIC_DIR, ACE_MUSIC_PYTHON, ACE_MUSIC_VLLM_MARKER, IS_WINDOWS

    if ACE_MUSIC_VLLM_MARKER.is_file():
        return True
    if IS_WINDOWS:
        return False
    return any(any((venv / "lib").glob("python*/site-packages/vllm/__init__.py"))
               for venv in dict.fromkeys((ACE_MUSIC_DIR / "src" / ".venv", ACE_MUSIC_PYTHON.parent.parent)))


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


# "Singer by reference" (app/ace_music_voice.py): the first engine release its HTTP API was checked with.
ACE_MUSIC_VOICE_VERSION = (0, 4, 3)
# what the audio encoder loads (acemusic/backend/__init__.py ENCODER_FILES, engine.py encode_audio): its own files, and
# the full-precision language model, also when songs are written with lm-int4
_ACE_MUSIC_ENCODER_FILES = ("ms2/ms2_latent_encoder.safetensors", "tokenizer/flash-audiotok-lm-lora.safetensors",
                            "tokenizer/flash-audiotok-lm-projector.safetensors")
_ACE_MUSIC_ENCODER_LM = ("lm/model.safetensors", "lm/loop/weights.safetensors")
# ace_music_voice_reason in the snapshot -> the message of a request that needs it
ACE_MUSIC_VOICE_REASONS = {
    "not_installed": "ACE Music V1 Flash is not installed",
    "engine_too_old": "this version of ACE Music cannot take a singer from a track: it needs ACE Music "
                      + ".".join(map(str, ACE_MUSIC_VOICE_VERSION)) + " or newer",
    "backend_unsupported": "a singer from a track needs ACE Music's PyTorch or MLX audio backend",
    "encoder_missing": "ACE Music's audio encoder is not installed: a singer from a track needs it",
    "language_model_missing": "ACE Music's full-precision language model (lm) is not installed: the audio encoder "
                              "needs it for a singer from a track",
    "separator_missing": "ACE Music's vocal separation (audio.cpp with an HTDemucs model) is not installed: a singer "
                         "from a track needs it",
}


# The other things ACE Music does since that release, each with its own flag and reason in the snapshot
# (ace_music_<feature>, ace_music_<feature>_reason; ace_music_reason says what is missing). The feature -> what a message
# calls it.
ACE_MUSIC_FEATURES = {
    "style": "a style from a track",
    "remix": "a remix",
    "edit": "editing a part of a song",
    "variation": "rendering a song again",
    "encode": "editing a track ACE Music did not make",
    "hissyfilter": "the hiss filter",
    "dit_lora": "a LoRA for the audio model",
    # taken by every language model runtime and precision the app runs: merged into the weights as they load, the
    # packed ones (vLLM INT4 / FP8) packed again, beside the packed ones on MLX (acemusic/lora.py flash_weights)
    "lm_lora": "a LoRA for the language model",
    "plan": "editing the plan",
    "cover_options": "changing a cover's tempo, key or chords",
}
# hiss filter weights, installed with the audio encoder (acemusic/backend/__init__.py HISSYFILTER)
_ACE_MUSIC_HISSYFILTER = "hissyfilter/hissyfilter.safetensors"
_ACE_MUSIC_REASONS = {
    "not_installed": "ACE Music V1 Flash is not installed",
    "engine_too_old": "this version of ACE Music does not have {what}: it needs ACE Music "
                      + ".".join(map(str, ACE_MUSIC_VOICE_VERSION)) + " or newer",
    "backend_unsupported": "{what} needs ACE Music's PyTorch or MLX audio backend",
    "encoder_missing": "ACE Music's audio encoder is not installed: {what} needs it",
    "language_model_missing": "ACE Music's full-precision language model (lm) is not installed: the audio encoder "
                              "needs it for {what}",
    "filter_missing": "the hiss filter's weights are not installed (they come with ACE Music's audio encoder)",
}


# The engine's tools for finished songs (app/ace_music_studio.py): each needs audio.cpp and a model of one kind.
ACE_MUSIC_STUDIO = {"voice_change": "changing the voice of a song", "words": "the words of a song with their times",
                    "split": "another separation model"}
_ACE_MUSIC_STUDIO_REASONS = {
    "not_installed": _ACE_MUSIC_REASONS["not_installed"],
    "engine_too_old": _ACE_MUSIC_REASONS["engine_too_old"],
    "audiocpp_missing": "audio.cpp, which ACE Music runs its tools with, is not installed: {what} needs it",
    "separator_missing": "no model that separates the vocal is installed: {what} needs one ({model})",
    "model_missing": "{what} needs a model that is not installed: {model}",
}
# The models of those tools, best first: what they are for, their size and licence as the engine's own catalog has them
# (src/tools/audiocpp/catalog.json; `acemusic` downloads them by these names).
# * noncommercial: what is made with it may not be used commercially; unclear: its publisher states no licence.
#   Neither is offered by default.
# * stems: what it separates a track into, as a reader would name it; the engine names the files itself ("instrumental" is
#   its own word).
ACE_MUSIC_STUDIO_MODELS: dict[str, dict] = {
    "soulx-svc": {"kind": "svc", "bytes": 1_593_903_776, "license": "Apache-2.0"},
    "seed-vc": {"kind": "svc", "bytes": 3_120_809_440, "license": "GPL-3.0"},
    "qwen3-asr": {"kind": "asr", "bytes": 2_473_017_600 + 1_142_622_368, "license": "Apache-2.0"},
    "qwen3-asr-small": {"kind": "asr", "bytes": 1_151_279_968 + 1_142_622_368, "license": "Apache-2.0"},
    "htdemucs": {"kind": "sep", "bytes": 61_940_768, "license": "MIT", "stems": ["vocals", "drums", "bass", "other"]},
    "mel-roformer": {"kind": "sep", "bytes": 251_748_928, "license": "MIT", "stems": ["vocals", "instrumental"]},
    "bs-roformer": {"kind": "sep", "bytes": 172_533_760, "stems": ["vocals", "instrumental"],
                    "license": "Apache-2.0 as listed by the GGUF repository; the checkpoint's source is undocumented"},
    "htdemucs-6s": {"kind": "sep", "bytes": 42_477_600, "license": "MIT",
                    "stems": ["vocals", "drums", "bass", "guitar", "piano", "other"]},
    "bs-roformer-sw": {"kind": "sep", "bytes": 188_281_088, "license": "not stated by its publisher", "unclear": True,
                       "stems": ["vocals", "drums", "bass", "guitar", "piano", "other"]},
    "deformer": {"kind": "sep", "bytes": 610_025_568, "license": "CC-BY-NC-4.0", "noncommercial": True,
                 "stems": ["vocals", "drums", "bass", "acoustic guitar", "electric guitar", "piano", "keys", "strings",
                           "wind", "sitar", "pitched percussion", "effects"]},
}
_ACE_MUSIC_STUDIO_KIND = {"voice_change": "svc", "words": "asr", "split": "sep"}


def parse_version(text: object) -> tuple[int, ...]:
    """"0.4.3" as (0, 4, 3); () when it does not start with a version."""
    m = re.match(r"\s*(\d+)\.(\d+)(?:\.(\d+))?", str(text or ""))
    return tuple(int(x or 0) for x in m.groups()) if m else ()


def ace_music_version() -> tuple[int, ...]:
    """The installed engine's version, from its source next to the binary (they are installed together); () when it
    cannot be read. A running service says its own at /api/identity (ace_music_voice.check_engine)."""
    try:
        text = (ACE_MUSIC_DIR / "src" / "pyproject.toml").read_text(encoding="utf-8")
    except (OSError, UnicodeDecodeError):
        return ()
    m = re.search(r'(?m)^version\s*=\s*"([^"]+)"', text)
    return parse_version(m.group(1)) if m else ()


def _ace_music_audio_backend() -> str:
    cmd = MODELS["ace_music"].processes[0].cmd
    return cmd[cmd.index("--backend") + 1] if "--backend" in cmd else "pytorch"


def ace_music_audiocpp() -> Path | None:
    """The audio.cpp server the service runs its tools with: the one Remiqora hands it, one beside its binary, or a
    build it installed itself (audio_install.rs)."""
    name = ACE_MUSIC_AUDIOCPP_SERVER.name
    for path in (ACE_MUSIC_AUDIOCPP_SERVER, ACE_MUSIC_BIN.parent / "audiocpp" / name):
        if path.is_file():
            return path
    root = Path(os.getenv("HOME") or os.getenv("USERPROFILE") or Path.home()) / ".local/share/acemusic/audiocpp"
    return next(iter([*sorted(root.glob(f"*/{name}")), *sorted(root.glob(f".managed/*/*/{name}"))]), None)


def _ace_music_has_audiocpp() -> bool:
    return ace_music_audiocpp() is not None


def ace_music_audiocpp_backend() -> str:
    """What that audio.cpp was built for, by the build.json its build leaves beside it; a build without one counts as
    one for the processor, which every build can use."""
    server = ace_music_audiocpp()
    try:
        backend = json.loads((server.parent / "build.json").read_text(encoding="utf-8"))["backend"] if server else None
    except (OSError, ValueError, KeyError, TypeError):
        backend = None
    return backend if backend in ("cuda", "metal", "hip", "vulkan") else "cpu"


def ace_music_tools(kind: str) -> list[str]:
    """The audio.cpp models of one kind ("sep": separation, "asr": lyrics) whose weights are there, by the recipes
    MODELS/audio.cpp/<id>.json the service reads itself (daemon/audiocpp.rs)."""
    out = []
    for path in sorted((ACE_MUSIC_MODELS_DIR / "audio.cpp").glob("*.json")):
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
        except (OSError, ValueError):
            continue
        if not isinstance(data, dict) or data.get("kind") != kind:
            continue
        # a lyrics model reads its forced aligner too
        files = [data.get("path"), *([data.get("aligner")] if kind == "asr" else [])]
        if all(isinstance(f, str) and f and (path.parent / f).exists() for f in files):
            out.append(path.stem)
    return out


def _ace_music_encoder_reason() -> str | None:
    """Why the audio encoder cannot run here: a singer, a style and the editing of other tracks need it."""
    if not has_ace_music():
        return "not_installed"
    if ace_music_version() < ACE_MUSIC_VOICE_VERSION:
        return "engine_too_old"
    if _ace_music_audio_backend() not in ("pytorch", "mlx"):
        return "backend_unsupported"
    if not all((ACE_MUSIC_MODELS_DIR / "audio-encoder" / f).is_file() for f in _ACE_MUSIC_ENCODER_FILES):
        return "encoder_missing"
    if not all((ACE_MUSIC_MODELS_DIR / f).is_file() for f in _ACE_MUSIC_ENCODER_LM):
        return "language_model_missing"
    return None


def ace_music_voice_reason() -> str | None:
    """Why ACE Music cannot take the singer of a track (a key of ACE_MUSIC_VOICE_REASONS); None when it can."""
    reason = _ace_music_encoder_reason()
    if reason is None and (not ace_music_tools("sep") or not _ace_music_has_audiocpp()):
        return "separator_missing"
    return reason


def ace_music_reason(feature: str) -> str | None:
    """Why ACE Music cannot do this here (a key of _ACE_MUSIC_REASONS); None when it can. `feature`: a key of
    ACE_MUSIC_FEATURES."""
    if feature in ("style", "encode"):
        return _ace_music_encoder_reason()
    if not has_ace_music():
        return "not_installed"
    if ace_music_version() < ACE_MUSIC_VOICE_VERSION:
        return "engine_too_old"
    if feature in ("edit", "variation", "hissyfilter", "dit_lora") and _ace_music_audio_backend() not in ("pytorch", "mlx"):
        return "backend_unsupported"
    if feature == "hissyfilter" and not (ACE_MUSIC_MODELS_DIR / "audio-encoder" / _ACE_MUSIC_HISSYFILTER).is_file():
        return "filter_missing"
    return None


def ace_music_reason_text(feature: str, reason: str) -> str:
    """The message of a request that needs `feature` ("voice" or a key of ACE_MUSIC_FEATURES) and cannot have it."""
    if feature == "voice":
        return ACE_MUSIC_VOICE_REASONS[reason]
    return _ACE_MUSIC_REASONS[reason].format(what=ACE_MUSIC_FEATURES[feature])


def ace_music_studio_models(kind: str | None = None) -> list[dict]:
    """The models of the tools for finished songs, with whether each is installed. `default`: the one to offer first."""
    out: list[dict] = []
    for name, m in ACE_MUSIC_STUDIO_MODELS.items():
        if kind in (None, m["kind"]):
            first = all(o["kind"] != m["kind"] for o in out)
            out.append({"id": name, "stems": None, **m, "noncommercial": m.get("noncommercial", False),
                        "unclear": m.get("unclear", False), "installed": name in ace_music_tools(m["kind"]), "default": first})
    return out


def ace_music_studio_reason(feature: str) -> str | None:
    """Why ACE Music cannot do this to a finished song (a key of _ACE_MUSIC_STUDIO_REASONS); None when it can.
    `feature`: a key of ACE_MUSIC_STUDIO."""
    if not has_ace_music():
        return "not_installed"
    if ace_music_version() < ACE_MUSIC_VOICE_VERSION:
        return "engine_too_old"
    if not _ace_music_has_audiocpp():
        return "audiocpp_missing"
    if not any(m["installed"] for m in ace_music_studio_models(_ACE_MUSIC_STUDIO_KIND[feature])):
        return "model_missing"
    if not ace_music_tools("sep"):
        return "separator_missing"
    return None


def ace_music_studio_reason_text(feature: str, reason: str) -> str:
    kind = "sep" if reason == "separator_missing" else _ACE_MUSIC_STUDIO_KIND[feature]
    m = ace_music_studio_models(kind)[0]
    model = f"{m['id']}, {m['bytes'] / 1e9:.1f} GB, {m['license']}" if m["bytes"] > 5e8 else f"{m['id']}, {m['bytes'] / 1e6:.0f} MB, {m['license']}"
    return _ACE_MUSIC_STUDIO_REASONS[reason].format(what=ACE_MUSIC_STUDIO[feature], model=model)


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


def _ace_music_flags() -> dict:
    """ace_music_<feature> and ace_music_<feature>_reason of every ACE_MUSIC_FEATURES and ACE_MUSIC_STUDIO."""
    out: dict = {}
    for feature in ACE_MUSIC_FEATURES:
        reason = ace_music_reason(feature)
        out[f"ace_music_{feature}"], out[f"ace_music_{feature}_reason"] = reason is None, reason
    for feature in ACE_MUSIC_STUDIO:
        reason = ace_music_studio_reason(feature)
        out[f"ace_music_{feature}"], out[f"ace_music_{feature}_reason"] = reason is None, reason
    return out


def snapshot() -> dict:
    from . import online_music, speech, tagging  # import the orchestrator

    voice_reason = ace_music_voice_reason()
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
        # a singer by reference: whether it can be used, why not (ACE_MUSIC_VOICE_REASONS), and whether the words of
        # the clip can be recognised (else they must be typed)
        "ace_music_voice": voice_reason is None,
        "ace_music_voice_reason": voice_reason,
        "ace_music_voice_asr": voice_reason is None and bool(ace_music_tools("asr")),
        **_ace_music_flags(),
        # speech from text, and why not (speech.REASONS)
        **speech.flags(),
        # songs made online: switched on, and a key entered; nothing else of the key is told
        "online_music": online_music.enabled() and online_music.key_set(),
        # what a track can be converted to here (of tagging.FORMATS): the ffmpeg there is may lack an encoder, or there
        # is none
        "export_formats": tagging.export_formats(),
        # the system the backend runs on (sys.platform: win32, darwin, linux): on darwin ACE Music runs on MLX and its
        # Models page shows only what applies there
        "platform": sys.platform,
    }
