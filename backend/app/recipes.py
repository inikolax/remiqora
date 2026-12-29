"""The recipe of a song: a small JSON file with the settings a track was made with, to give away, and the reading of one
somebody else gave. Only the settings named in _SETTINGS go in and come out, each checked: a path, an id of this library
or anything new in a take's params stays out of a file until it is added there. What the song took from other tracks or
files (a singer, a sound, a cover, a LoRA) is named in `references`; whoever opens the file chooses their own.

{"format": "remiqora-recipe", "version": 1, "engine", "title", "lyrics", "seed", "duration", "settings": {...},
 "notes": {"abc", "given"} | null, "references": [{"kind", "title", ...}], "made_with": {...}}

`settings` has the names a take's params have (what "reuse settings" reads). `notes.given`: the song was sung to these
notes; else the engine wrote them.
"""
from __future__ import annotations

import json
import math
import re
from pathlib import Path
from typing import Any, Callable, Mapping, Optional

from . import db, gen_queue

FORMAT = "remiqora-recipe"
VERSION = 1
SUFFIX = ".remiqora.json"
MAX_BYTES = 1024 * 1024
MAX_TITLE = 300
MAX_TEXT = 20_000
MAX_ABC = 100_000
MAX_REFERENCES = 10
MAX_IGNORED = 50

Check = Callable[[Any], Any]


# ---------------------------------------------------------------- the checks: the value, or ValueError with the reason

def _text(limit: int) -> Check:
    def check(raw: Any) -> str:
        if not isinstance(raw, str):
            raise ValueError("must be text")
        if len(raw) > limit:
            raise ValueError(f"must fit {limit} characters")
        # control characters but the tab and the line break, and halves of broken characters
        return re.sub(r"[\x00-\x08\x0b-\x1f\x7f\ud800-\udfff]", "", raw.replace("\r\n", "\n").replace("\r", "\n"))
    return check


def _line(limit: int) -> Check:
    def check(raw: Any) -> str:
        return " ".join(_text(limit)(raw).split())
    return check


def _num(low: float, high: float, whole: bool = False) -> Check:
    def check(raw: Any) -> float:
        if (isinstance(raw, bool) or not isinstance(raw, (int, float)) or not low <= raw <= high
                or not math.isfinite(raw) or (whole and raw != int(raw))):
            raise ValueError(f"must be a {'whole ' if whole else ''}number from {low:g} to {high:g}")
        return int(raw) if whole else raw
    return check


def _int(low: int, high: int) -> Check:
    return _num(low, high, True)


def _bool(raw: Any) -> bool:
    if not isinstance(raw, bool):
        raise ValueError("must be true or false")
    return raw


def _one_of(*values: str) -> Check:
    def check(raw: Any) -> str:
        if not isinstance(raw, str) or raw not in values:
            raise ValueError(f"must be one of {', '.join(values)}")
        return raw
    return check


def _word(raw: Any) -> str:
    """A name of a model, a language, a key or a time signature: nothing a path could be made of."""
    if isinstance(raw, int) and not isinstance(raw, bool) and 0 <= raw < 1000:
        raw = str(raw)  # a time signature may be kept as a number
    if not isinstance(raw, str) or not re.fullmatch(r"(?:[\w#\u266d\u266f+\- ]|\.(?!\.)|/(?=\d)){0,80}", raw):
        raise ValueError("must be a short name")
    return raw


def _words(raw: Any) -> list[str]:
    if not isinstance(raw, list) or len(raw) > 32:
        raise ValueError("must be a list of up to 32 names")
    return [_word(x) for x in raw]


def _ranges(raw: Any) -> list[list[float]]:
    if not isinstance(raw, list) or len(raw) > 100 or not all(isinstance(r, list) and len(r) == 2 for r in raw):
        raise ValueError("must be a list of [start, end]")
    return [[_num(0, 3600)(x) for x in r] for r in raw]


def _object(fields: dict[str, Check]) -> Check:
    """An object of these fields; one that is missing or null is left out, one that is not known refused."""
    def check(raw: Any) -> dict[str, Any]:
        if not isinstance(raw, dict):
            raise ValueError("must be an object")
        out = {}
        for key, value in raw.items():
            if key not in fields:
                raise ValueError(f"has an unknown field {_shown(key)}")
            if value is not None:
                try:
                    out[key] = fields[key](value)
                except ValueError as exc:
                    raise ValueError(f"{key} {exc}") from exc
        return out
    return check


def _shown(key: Any) -> str:
    return repr(str(key)[:40])


# ---------------------------------------------------------------- the settings of each engine

_LONG = _text(MAX_TEXT)
_SECONDS = _num(-1, 3600)  # -1: the engine picks the length
_AM_STAGE = _object({"temperature": _num(0, 5), "top_k": _int(0, 10_000), "top_p": _num(0, 1), "penalty": _num(0, 10),
                     "window": _int(0, 10_000)})


def _yue2_sampling(stage: str) -> dict[str, Check]:
    return {f"{stage}_{k}": c for k, c in {
        "temperature": _num(0, 5), "top_p": _num(0, 1), "top_k": _int(0, 100_000), "repetition_penalty": _num(0, 10),
        "penalty_window": _int(0, 100_000), "min_tokens": _int(0, 100_000), "max_tokens": _int(0, 100_000)}.items()}


# The words, the seed and the notes are the recipe's own; how many takes were made and the id of anything stay out.
_SETTINGS: dict[str, dict[str, Check]] = {
    "yue2": {
        "style": _LONG, "cot": _one_of("off", "melody", "full"), "precision": _one_of(*gen_queue.YUE2_PRECISIONS),
        "cfg_scale": _num(0, 100), "num_inference_steps": _int(1, 1000), "instrumental": _bool, "length_from_notes": _bool,
        **_yue2_sampling("semantic"), **_yue2_sampling("abc"),
    },
    "ace_step": {
        "prompt": _LONG, "sample_mode": _bool, "sample_query": _LONG, "model": _word, "bpm": _num(0, 1000),
        "key_scale": _word, "keyscale": _word, "time_signature": _word, "timesignature": _word, "vocal_language": _word,
        "audio_duration": _SECONDS, "inference_steps": _int(1, 1000), "guidance_scale": _num(0, 100),
        "audio_format": _one_of("mp3", "wav", "flac"),
        "task_type": _one_of("text2music", "cover", "repaint", "extract", "lego", "complete"),
        "audio_cover_strength": _num(0, 1), "cover_noise_strength": _num(0, 1), "repainting_start": _num(-1, 3600),
        "repainting_end": _num(-1, 3600), "track_name": _word, "track_classes": _words,
        "chunk_mask_mode": _one_of("explicit", "auto"), "repaint_mode": _one_of("conservative", "balanced", "aggressive"),
        "repaint_strength": _num(0, 1), "repaint_wav_crossfade_sec": _num(0, 60), "repaint_latent_crossfade_frames": _int(0, 10_000),
        "shift": _num(0, 100), "infer_method": _one_of("ode", "sde"), "use_adg": _bool, "cfg_interval_start": _num(0, 1),
        "cfg_interval_end": _num(0, 1), "use_tiled_decode": _bool, "thinking": _bool, "lm_temperature": _num(0, 5),
        "lm_cfg_scale": _num(0, 100), "lm_top_k": _int(0, 100_000), "lm_top_p": _num(0, 1), "lm_negative_prompt": _LONG,
        "use_cot_caption": _bool, "use_cot_language": _bool,
    },
    "stable_audio": {
        "kind": _one_of("music", "sfx"), "task": _one_of("text", "a2a", "inpaint"),
        "model": _one_of("medium", "small-music", "small-sfx", "medium-base", "small-music-base", "small-sfx-base"),
        "prompt": _LONG, "caption": _LONG, "negative_prompt": _LONG, "auto_tags": _bool, "duration": _num(0, 3600),
        "steps": _int(1, 1000), "cfg_scale": _num(0, 100), "sampler_type": _one_of("pingpong", "euler", "rk4", "dpmpp"),
        "apg_scale": _num(0, 100), "cfg_interval_min": _num(0, 1), "cfg_interval_max": _num(0, 1), "scale_phi": _num(0, 1),
        "cfg_norm_threshold": _num(0, 1000), "duration_padding": _num(0, 600), "trim_silence": _bool, "chunked_decode": _bool,
        "ref_mode": _one_of("cover", "repaint", "continue"), "ref_duration": _num(0, 3600), "closeness": _num(0, 100),
        "custom_sec": _num(0, 3600), "extend_sec": _num(0, 3600), "mask": _ranges,
    },
    "ace_music": {
        "caption": _LONG, "duration": _SECONDS, "bpm": _num(0, 1000), "keyscale": _word, "timesignature": _word,
        "sampling": _object({"plan": _AM_STAGE, "abc": _AM_STAGE, "music": _AM_STAGE}),
        "sampler": _one_of("euler", "euler50", "euler16", "ab3", "midpoint"), "steps": _int(1, 100), "cfg_scale": _num(0, 100),
        "streaming": _bool, "lock_caption": _bool, "plan_caption": _LONG, "language": _word, "hissyfilter": _num(0, 1),
        "abc": _bool, "score_octaves": _int(-2, 2), "score_semitones": _int(-12, 12), "score_bpm": _num(30, 300),
        "score_speed": _num(0.5, 2), "score_chords": _bool,
    },
}
ENGINES = tuple(_SETTINGS)

_AT = _num(0, 36_000)
# what a song took from elsewhere: kind -> its fields besides the title
_REFERENCES: dict[str, dict[str, Check]] = {
    "singer": {"start": _AT, "end": _AT}, "style": {"start": _AT, "end": _AT, "slot": _bool, "turn": _bool},
    "cover": {}, "remix": {}, "retake": {}, "continue": {"seconds": _AT}, "audio": {},
    "dit_lora": {"scale": _num(0, 10)}, "lm_lora": {"scale": _num(0, 10)},
}
_MADE_WITH = _object({"engine_version": _word, "loop_depth": _word, "lm": _word, "flash_precision": _word})
_FIELDS = ("format", "version", "engine", "title", "lyrics", "seed", "duration", "settings", "notes", "references", "made_with")


# ---------------------------------------------------------------- writing one

def _kept(checks: dict[str, Check], values: Any) -> dict[str, Any]:
    """The known fields of `values` that pass their check: an odd one of an old take is left out, not refused."""
    out = {}
    for key, check in checks.items():
        value = values.get(key) if isinstance(values, dict) else None
        if value is not None and value != "":
            try:
                out[key] = check(value)
            except ValueError:
                pass
    return out


def _file_name(raw: Any) -> str:
    """A file's or a LoRA's name without the folders it may have come with."""
    return re.split(r"[\\/]", raw.rstrip("\\/"))[-1] if isinstance(raw, str) else ""


def _references(params: Mapping[str, Any]) -> list[dict[str, Any]]:
    out: list[dict[str, Any]] = []

    def add(kind: str, title: Any, values: Any = None) -> None:
        name = title if isinstance(title, str) else ""
        out.append({"kind": kind, "title": _line(10 ** 9)(name)[:MAX_TITLE], **_kept(_REFERENCES[kind], values)})

    def track(kind: str, track_id: Any, saved: Any, values: Any = None) -> None:
        row = db.get_track(track_id) if type(track_id) is int else None
        add(kind, row["title"] if row is not None else saved, values)

    for kind, key, title_key in (("singer", "voice", "voice_title"), ("style", "style_ref", "style_title")):
        if isinstance(ref := params.get(key), dict):
            track(kind, ref.get("track_id"), params.get(title_key), ref)
    for kind, key, title_key in (("cover", "cover_of", "cover_title"), ("remix", "remix_of", "remix_title"),
                                 ("retake", "retake_of", None), ("continue", "continues", None)):
        if params.get(key) is not None:
            track(kind, params[key], params.get(title_key), {"seconds": params.get("continue_seconds")})
    if params.get("ref_mode") or params.get("task_type") not in (None, "text2music"):
        ref_id = params.get("ref_track_id")
        if type(ref_id) is int and db.get_track(ref_id) is not None:
            track("audio", ref_id, None)
        else:
            add("audio", _file_name(params.get("ref_name")))
    for key in ("dit_lora", "lm_lora"):
        if isinstance(lora := params.get(key), dict):
            add(key, _file_name(lora.get("name") or lora.get("path")), lora)
    return out


def build(row: Mapping[str, Any]) -> dict[str, Any]:
    """The recipe of a library track. ValueError when no engine here made it."""
    engine = row["model"]
    if engine not in _SETTINGS:
        raise ValueError("this track was not made by a model, so it has no settings to export")
    params = json.loads(row["params_json"] or "{}")
    notes = None
    if row["abc_path"] and Path(row["abc_path"]).is_file():
        abc = Path(row["abc_path"]).read_text(encoding="utf-8", errors="replace")
        if abc.strip() and len(abc) <= MAX_ABC:
            given = params.get("by_notes") is True or (engine == "yue2" and bool(params.get("abc")))
            notes = {"abc": _text(MAX_ABC)(abc), "given": given}
    settings = _kept(_SETTINGS[engine], params)
    made_with = {**_kept({"engine_version": _word}, params),
                 **_kept(dict.fromkeys(("loop_depth", "lm", "flash_precision"), _word), params.get("engine_settings"))}
    return {
        "format": FORMAT, "version": VERSION, "engine": engine,
        "title": _line(10 ** 9)(row["title"] or "")[:MAX_TITLE],
        "lyrics": _text(10 ** 9)(row["lyrics"] or "")[:MAX_TEXT],
        "seed": row["seed"],
        "duration": round(row["duration_ms"] / 1000, 2) if row["duration_ms"] else None,
        "settings": settings, "notes": notes, "references": _references(params), "made_with": made_with,
    }


def export(row: Mapping[str, Any]) -> str:
    return json.dumps(build(row), ensure_ascii=False, indent=2) + "\n"


# ---------------------------------------------------------------- reading one

def _no_constant(name: str) -> None:
    raise ValueError(f"{name} is not a number")


def load(raw: bytes) -> dict[str, Any]:
    """A recipe file, checked: the same object without `format`, every field there, plus `ignored` (settings and fields
    this version does not know, left out). ValueError says what is wrong; nothing of the file is quoted but names."""
    if len(raw) > MAX_BYTES:
        raise ValueError(f"the file is larger than {MAX_BYTES // 1024} KB")
    try:
        data = json.loads(raw.decode("utf-8-sig"), parse_constant=_no_constant)
    except (ValueError, RecursionError) as exc:
        raise ValueError("this file is not a song recipe") from exc
    if not isinstance(data, dict) or data.get("format") != FORMAT:
        raise ValueError("this file is not a song recipe")
    version = data.get("version")
    if type(version) is not int or version < 1:
        raise ValueError("the recipe does not say its version")
    if version > VERSION:
        raise ValueError("the recipe was made by a newer Remiqora: update to open it")
    engine = data.get("engine")
    if not isinstance(engine, str) or engine not in _SETTINGS:
        raise ValueError(f"the recipe is for an engine this Remiqora does not have ({_shown(engine)})")
    ignored = [str(k)[:40] for k in data if k not in _FIELDS]

    def field(name: str, check: Check, default: Any) -> Any:
        if data.get(name) is None:
            return default
        try:
            return check(data[name])
        except ValueError as exc:
            raise ValueError(f"{name} {exc}") from exc

    def settings(raw_settings: Any) -> dict[str, Any]:
        if not isinstance(raw_settings, dict):
            raise ValueError("must be an object")
        known = _SETTINGS[engine]
        ignored.extend(f"settings.{str(k)[:40]}" for k in raw_settings if k not in known)
        return _object(known)({k: v for k, v in raw_settings.items() if k in known})

    def notes(raw_notes: Any) -> Optional[dict[str, Any]]:
        out = _object({"abc": _text(MAX_ABC), "given": _bool})(raw_notes)
        return {"abc": out["abc"], "given": out.get("given", False)} if out.get("abc", "").strip() else None

    def references(raw_refs: Any) -> list[dict[str, Any]]:
        if not isinstance(raw_refs, list) or len(raw_refs) > MAX_REFERENCES:
            raise ValueError(f"must be a list of up to {MAX_REFERENCES}")
        out = []
        for ref in raw_refs:
            kind = ref.get("kind") if isinstance(ref, dict) else None
            if not isinstance(kind, str) or kind not in _REFERENCES:
                raise ValueError(f"has an unknown kind {_shown(kind)}")
            values = _object({"kind": _word, "title": _line(MAX_TITLE), **_REFERENCES[kind]})(ref)
            out.append({**values, "title": values.get("title", "")})
        return out

    result = {
        "version": version, "engine": engine,
        "title": field("title", _line(MAX_TITLE), ""),
        "lyrics": field("lyrics", _LONG, ""),
        "seed": field("seed", _int(-1, 2 ** 63 - 1), None),
        "duration": field("duration", _num(0, 36_000), None),
        "settings": field("settings", settings, {}),
        "notes": field("notes", notes, None),
        "references": field("references", references, []),
        "made_with": field("made_with", _MADE_WITH, {}),
    }
    return {**result, "ignored": ignored[:MAX_IGNORED]}
