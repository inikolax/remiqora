"""Per-engine settings the Models page changes without editing backend/.env.

Each value starts from the .env default (config.py) and is overridden by what the user saved (database, key
"engine.<id>"). Engine settings take effect on the engine's next start: processes_for() builds its command line
from them, and the manager remembers what each running engine was started with, so the page can say a restart
is pending.

- ace_step: the DiT the generation page uses (`ACESTEP_CONFIG_PATH`) and the language model (`--lm-model-path`);
  only checkpoints that are downloaded can be picked.
- stable_audio: the checkpoint warmed up right after the start (`--preload`), or none.
- ace_music: the language model's recurrent passes per token (`--loop-depth` 1, 2 or 3): 1 is faster, 2 the default,
  3 the best measured quality; and its runtime: transformers in BF16 (no vLLM needed) or vLLM in INT4 / FP8 / BF16
  (about four times faster; needs vLLM in the engine's environment and, for INT4 / FP8, the lm-int4 / lm-fp8 folders).
  Without a saved choice it is vLLM INT4 where that can run and Transformers BF16 otherwise (the installer leaves vLLM
  out when its Windows wheel cannot be installed, and fetches the BF16 model then); a saved choice that cannot run here
  any more gives way to that default the same way. The first start of ACE Music saves the choice it starts with
  (pin_ace_music_lm): from then on it changes only when the user picks another one, not because lm-int4 was
  downloaded later. A take keeps the runtime it was made with, and the service resumes a version (Retake) only at the
  precision it was made at. On Apple silicon the runtime is MLX and there is nothing to choose: the one `lm` value is
  mlx-int4 (`--lm-backend mlx --bits 4`, the folder lm-mlx-4bit or lm/ quantized as it loads), nothing is pinned.
- yue2: `memory` - auto, on or off: the options that lower its peak on a small card (app/yue2_memory.py), read at every
  take, not at the engine's start.
- demucs: the separation model (`demucs -n`): htdemucs, or htdemucs_ft (fine-tuned, better, about 4x slower).
"""
from __future__ import annotations

import dataclasses
import json
from . import db
from .config import (ACE_MUSIC_MLX, ACE_STEP_DIR, ACE_STEP_DIT_MODEL, ACE_STEP_LM_MODEL, MODELS,
                     STABLE_AUDIO_PRELOAD, ProcessSpec)

ACE_DITS = ("acestep-v15-turbo", "acestep-v15-sft", "acestep-v15-base", "acestep-v15-xl-turbo", "acestep-v15-xl-sft", "acestep-v15-xl-base")
ACE_LMS = ("acestep-5Hz-lm-0.6B", "acestep-5Hz-lm-1.7B", "acestep-5Hz-lm-4B")
SA3_PRELOADS = ("", "medium", "small-music", "small-sfx", "medium-base", "small-music-base", "small-sfx-base")
DEMUCS_MODELS = ("htdemucs", "htdemucs_ft")
# ACE Music's language-model runtimes, `<runtime>-<precision>`: PyTorch/vLLM on an NVIDIA card, MLX on Apple silicon
ACE_MUSIC_CUDA_LMS = ("transformers-bf16", "vllm-int4", "vllm-fp8", "vllm-bf16")
ACE_MUSIC_MLX_LMS = ("mlx-int4",)
# the width MLX loads each at (`--bits`)
_MLX_BITS = {"int4": "4", "int8": "8", "bf16": "16"}

DEFAULTS: dict[str, dict[str, str]] = {
    "ace_step": {"dit_model": ACE_STEP_DIT_MODEL, "lm_model": ACE_STEP_LM_MODEL},
    "stable_audio": {"preload": STABLE_AUDIO_PRELOAD},
    "demucs": {"model": "htdemucs"},
    "yue2": {"memory": "auto"},
    "ace_music": {"loop_depth": "2", "lm": ACE_MUSIC_MLX_LMS[0] if ACE_MUSIC_MLX else "transformers-bf16"},
}
CHOICES: dict[str, dict[str, tuple[str, ...]]] = {
    "ace_step": {"dit_model": ACE_DITS, "lm_model": ACE_LMS},
    "stable_audio": {"preload": SA3_PRELOADS},
    "demucs": {"model": DEMUCS_MODELS},
    "yue2": {"memory": ("auto", "on", "off")},
    "ace_music": {"loop_depth": ("1", "2", "3"), "lm": ACE_MUSIC_MLX_LMS if ACE_MUSIC_MLX else ACE_MUSIC_CUDA_LMS},
}


def ace_checkpoint_ready(name: str) -> bool:
    """A downloaded ACE-Step checkpoint: its folder holds a config and weights, and no partial download."""
    folder = ACE_STEP_DIR / "checkpoints" / name
    if not (folder / "config.json").is_file() or not any(folder.glob("*.safetensors")):
        return False
    return not any(folder.rglob("*.incomplete"))


def _stored(engine: str) -> dict[str, str]:
    """The defaults overridden by what the user saved (only known choices)."""
    values = dict(DEFAULTS[engine])
    try:
        saved = json.loads(db.get_setting(f"engine.{engine}", "") or "{}")
    except ValueError:
        saved = {}
    if isinstance(saved, dict):
        for key, allowed in CHOICES[engine].items():
            if saved.get(key) in allowed:
                values[key] = saved[key]
    return values


def ace_music_lm_default(runtimes: list[str]) -> str:
    """ACE Music's language model runtime when none is saved: vLLM INT4 (about four times faster) where it can run,
    else Transformers BF16, else the first one that can run (the static default when nothing is installed). On Apple
    silicon MLX at 4 bits, the only runtime there."""
    if ACE_MUSIC_MLX:
        return ACE_MUSIC_MLX_LMS[0]
    for choice in ("vllm-int4", "transformers-bf16"):
        if choice in runtimes:
            return choice
    return runtimes[0] if runtimes else DEFAULTS["ace_music"]["lm"]


def _saved(engine: str) -> dict:
    try:
        saved = json.loads(db.get_setting(f"engine.{engine}", "") or "{}")
    except ValueError:
        return {}
    return saved if isinstance(saved, dict) else {}


def get(engine: str) -> dict[str, str]:
    """The settings in effect. A saved ACE-Step checkpoint whose folder is gone (deleted by hand) gives way to the
    default: started with it, ACE-Step would download it again (up to ~20 GB) or fail. The saved choice is kept, so
    it is back in effect once the checkpoint is downloaded again. ACE Music's `lm` works the same way against what
    can run here (features.ace_music_runtimes), and without a saved choice it follows what is installed."""
    values = _stored(engine)
    if engine == "ace_step":
        for key, value in values.items():
            if value != DEFAULTS[engine][key] and not ace_checkpoint_ready(value):
                values[key] = DEFAULTS[engine][key]
    elif engine == "ace_music":
        from . import features  # here, not at the top: features is the lower module and must not depend on settings

        runtimes = features.ace_music_runtimes()
        saved = _saved(engine).get("lm")
        if saved not in CHOICES[engine]["lm"] or (runtimes and saved not in runtimes):
            values["lm"] = ace_music_lm_default(runtimes)
    return values


def pin_ace_music_lm() -> None:
    """Called when ACE Music starts: with no valid `lm` saved, the one it starts with (what get() resolves from what is
    installed) is saved, so downloading lm-int4 later does not switch the runtime of the next start by itself. The
    takes made until then could not be regenerated otherwise (the service resumes a version only at its precision)."""
    from . import features

    if ACE_MUSIC_MLX:
        return  # one runtime, nothing to keep: what is installed later cannot switch it
    saved = _saved("ace_music")
    if saved.get("lm") in CHOICES["ace_music"]["lm"]:
        return
    runtimes = features.ace_music_runtimes()
    if not runtimes:
        return  # nothing can run: nothing worth keeping
    saved = {key: value for key, value in saved.items() if value in CHOICES["ace_music"].get(key, ())}
    saved["lm"] = ace_music_lm_default(runtimes)
    db.set_setting("engine.ace_music", json.dumps(saved))


def lm_precision(lm: str) -> str:
    """The weight precision the service reports (/api/info flash_precision) for an `lm` choice."""
    return {"vllm-int4": "4-bit", "vllm-fp8": "FP8", "mlx-int4": "4-bit", "mlx-int8": "8-bit"}.get(lm, "BF16")


def save(engine: str, values: dict) -> dict[str, str]:
    if engine not in DEFAULTS:
        raise KeyError(engine)
    # what the user saved (known choices only) plus the new values, never the defaults: saving one key must not rewrite
    # another that only falls back for now, nor pin a default (ACE Music's `lm` follows what is installed while nothing
    # is saved for it, see get())
    current = {key: value for key, value in _saved(engine).items() if value in CHOICES[engine].get(key, ())}
    for key, value in values.items():
        allowed = CHOICES[engine].get(key)
        if allowed is None:
            raise ValueError(f"unknown setting '{key}'")
        if value not in allowed:
            raise ValueError(f"'{value}' is not a valid {key}")
        if engine == "ace_step" and not ace_checkpoint_ready(value):
            raise ValueError(f"'{value}' is not downloaded")
        current[key] = value
    db.set_setting(f"engine.{engine}", json.dumps(current))
    return get(engine)


def _replace_arg(cmd: list[str], flag: str, value: str) -> list[str]:
    out = list(cmd)
    if flag in out:
        i = out.index(flag)
        if i + 1 < len(out):
            out[i + 1] = value
    return out


def is_ace_xl(name: str) -> bool:
    """An ACE-Step XL DiT (4B, about 8 GB in bf16): two of them do not fit next to each other on a 16 GB card."""
    return name.startswith("acestep-v15-xl-")


def processes_for(model_id: str, overrides: dict[str, str] | None = None) -> list[ProcessSpec]:
    """The engine's processes with the saved settings applied, and `overrides` on top of them for this start only."""
    specs = list(MODELS[model_id].processes)
    if model_id == "ace_step":
        s = {**get("ace_step"), **(overrides or {})}
        specs = [dataclasses.replace(p, cmd=_replace_arg(p.cmd, "--lm-model-path", s["lm_model"]),
                                     env={**p.env, "ACESTEP_CONFIG_PATH": s["dit_model"]}) for p in specs]
    elif model_id == "stable_audio":
        s = {**get("stable_audio"), **(overrides or {})}
        specs = [dataclasses.replace(p, cmd=_replace_arg(p.cmd, "--preload", s["preload"])) for p in specs]
    elif model_id == "ace_music":
        s = {**get("ace_music"), **(overrides or {})}
        extra = ["--loop-depth", s["loop_depth"]]
        runtime, precision = s["lm"].split("-", 1)
        if runtime == "vllm":
            # no draft model (its 3 GB are not installed, and NVIDIA runs without it by default)
            extra += ["--precision", precision, "--draft-text", "0", "--draft-music", "0"]
        elif runtime == "mlx":
            # MLX takes its width from --bits (the service's --precision is for vLLM); the draft model in
            # models/drafter is used by default, and the service plans streamed or staged for the chip
            extra += ["--bits", _MLX_BITS[precision]]
        # LoRAs for the audio model and the language model: never a saved setting, only what a job starts the engine with
        for key, flag in (("dit_lora", "--dit-lora"), ("lm_lora", "--lora")):
            if s.get(key):
                extra += [flag, s[key], f"{flag}-scale", s.get(f"{key}_scale") or "1"]
        specs = [dataclasses.replace(p, cmd=[*_replace_arg(p.cmd, "--lm-backend", runtime), *extra]) for p in specs]
    return specs


def applies_to_running(engine: str) -> bool:
    """Whether the setting is read when the engine starts (Demucs reads it on every separation, YuE2 at every take)."""
    return engine in ("ace_step", "stable_audio", "ace_music")

