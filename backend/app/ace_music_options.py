"""What an ACE Music job may ask for beyond a plain song since engine 0.4.3, checked before it is queued
(api/routes_jobs.py) and read by the queue (gen_queue._run_ace_music): a style by reference, a remix, a cover moved in
tempo or key, an edit of a finished song, an edited plan, the hiss filter and LoRAs for its two models.

Every ValueError here is shown to the user as it is. The limits are the engine's own (acemusic/options.py,
acemusic/retake.py), so a job does not wait in the queue to be refused by it.
"""
from __future__ import annotations

import json
import math
import re
from pathlib import Path
from typing import Any, Optional

from . import ace_music_loras, ace_music_voice, db, features

# caption and lyrics together (acemusic/options.py)
MAX_TEXT = 4096
MAX_PLAN_CAPTION = 2048
MAX_SONG_S = 600
# the engine works in steps of 80 ms: a shorter part is no part
STEP_S = 0.08
MAX_LORA_SCALE = 2.0

SCORE_OPTIONS = ("score_octaves", "score_semitones", "score_bpm", "score_speed", "score_chords")
# what makes request.retake an edit (0.4.3) and not the plain "keep the start, write the rest again"
_EDIT_KEYS = ("until", "length", "next_line", "rerender", "strength", "caption", "lyrics", "hissyfilter")
# the engine's keys of an edit, as sent to its retake route and kept in the take's params.retake
CUT_KEYS = ("seconds", "abc_prefix", "until", "length", "next_line", "rerender", "strength", "hissyfilter")
_PLACEHOLDERS = ("n/a", "none", "null")


def _number(raw: Any, name: str, low: float, high: float, whole: bool = False) -> float:
    kinds = (int,) if whole else (int, float)
    if isinstance(raw, bool) or not isinstance(raw, kinds) or not math.isfinite(raw) or not low <= raw <= high:
        raise ValueError(f"{name} must be a {'whole ' if whole else ''}number from {low:g} to {high:g}")
    return raw


def _need(feature: str) -> None:
    reason = features.ace_music_reason(feature)
    if reason:
        raise ValueError(features.ace_music_reason_text(feature, reason))


def _track(raw: Any, name: str) -> Any:
    if isinstance(raw, bool) or not isinstance(raw, int) or raw < 1:
        raise ValueError(f"{name} must be a track id")
    track = db.get_track(raw)
    if track is None or track["deleted_at"] is not None:
        raise ValueError(f"track {raw} does not exist")
    return track


# ---------------------------------------------------------------- the style

def clean_style(raw: Any) -> dict[str, Any]:
    """{track_id, start?, slot, turn}. slot: the clip in the prompt's own place for a reference; turn: as an earlier
    song of the conversation; both follow the style more, and leave out words of the lyrics more often."""
    out = ace_music_voice.clean_request(raw, "style")
    for key, default in (("slot", True), ("turn", False)):
        value = raw.get(key)
        if value is not None and not isinstance(value, bool):
            raise ValueError(f"{key} must be true or false")
        out[key] = default if value is None else value
    if not (out["slot"] or out["turn"]):
        raise ValueError("slot or turn must be on")
    return out


# ---------------------------------------------------------------- the plan

def check_plan(request: dict) -> None:
    caption, language = request.get("plan_caption"), request.get("language")
    if caption not in (None, ""):
        if not isinstance(caption, str):
            raise ValueError("plan_caption must be a string")
        if problem := plan_caption_problem(caption):
            raise ValueError(f"plan_caption {problem}")
    if language not in (None, "") and not (isinstance(language, str) and re.fullmatch(r"[a-z]{2,3}", language)):
        raise ValueError("language must be a code of two or three small letters, such as en")


def plan_caption_problem(text: str) -> Optional[str]:
    """Why the engine would refuse this description as the plan's own; None when it takes it."""
    joined = " ".join(text.split())
    if not joined or joined.lower() in _PLACEHOLDERS:
        return "must describe the song"
    if len(joined) > MAX_PLAN_CAPTION:
        return f"must fit {MAX_PLAN_CAPTION} characters"
    if re.search(r"</?think>|<\|[^|]*\|>", joined):
        return "holds a marker of the language model"
    return None


# ---------------------------------------------------------------- a score moved

def check_score_options(request: dict) -> None:
    for key, low, high, whole in (("score_octaves", -2, 2, True), ("score_semitones", -12, 12, True),
                                  ("score_bpm", 30, 300, False), ("score_speed", 0.5, 2, False)):
        if request.get(key) is not None:
            _number(request[key], key, low, high, whole)
    if request.get("score_chords") is not None and not isinstance(request["score_chords"], bool):
        raise ValueError("score_chords must be true or false")
    if request.get("score_bpm") is not None and request.get("score_speed") is not None:
        raise ValueError("give score_bpm or score_speed, not both")


# ---------------------------------------------------------------- an edit of a finished song

def is_edit(retake: dict) -> bool:
    return any(retake.get(k) is not None for k in _EDIT_KEYS)


def is_engine_song(track) -> bool:
    """The track is a song of the ACE Music service itself; any other has to be prepared for editing first. So does a take
    whose new part was turned down when it was saved (ace_music_level): the service holds it as loud as it was."""
    if track["model"] != "ace_music":
        return False
    params = json.loads(track["params_json"] or "{}")
    return bool(params.get("session_id")) and not params.get("level_db")


def clean_edit(raw: dict, track) -> dict[str, Any]:
    """The engine's keys of an edit of `track` (CUT_KEYS), with caption and lyrics when they are given. One of:
    {rerender: true, strength?}, {seconds, until, length?, next_line?} (length 0 cuts the part out; until == seconds
    inserts `length` seconds) or {seconds} with new words or style for the rest."""
    out: dict[str, Any] = {}
    for key in ("caption", "lyrics"):
        if raw.get(key) is not None:
            if not isinstance(raw[key], str):
                raise ValueError(f"{key} must be a string")
            out[key] = ace_music_voice.clean_text(raw[key])
    if out.get("caption") == "":
        raise ValueError("caption must describe the song")
    if len(out.get("caption", "")) + len(out.get("lyrics", "")) > MAX_TEXT:
        raise ValueError(f"caption and lyrics together must fit {MAX_TEXT} characters")
    if raw.get("hissyfilter") is not None:
        out["hissyfilter"] = _number(raw["hissyfilter"], "hissyfilter", 0, 1)
    if raw.get("rerender") not in (None, False, True):
        raise ValueError("rerender must be true or false")
    if raw.get("abc_prefix"):
        raise ValueError("a retake from a bar keeps the words, the style and the length: leave the other options out")
    if raw.get("rerender"):
        if any(raw.get(k) is not None for k in ("seconds", "until", "length", "next_line")):
            raise ValueError("rerender renders the whole song: leave seconds, until, length and next_line out")
        out["rerender"] = True
        if raw.get("strength") is not None:
            out["strength"] = _number(raw["strength"], "strength", 0, 1)
            if not out["strength"]:
                raise ValueError("strength must be above 0")
        return out
    if raw.get("strength") is not None:
        raise ValueError("strength needs rerender")
    song = (track["duration_ms"] or 0) / 1000
    end = song or MAX_SONG_S
    start = out["seconds"] = float(_number(raw.get("seconds"), "seconds", 0, MAX_SONG_S))
    if start >= end:
        raise ValueError("seconds must be inside the song")
    if raw.get("until") is None:
        if raw.get("length") is not None or raw.get("next_line") is not None:
            raise ValueError("length and next_line need until, the end of the part")
        if start < STEP_S:
            raise ValueError("seconds must be above 0: how much of the song is kept")
        return out
    until = out["until"] = float(_number(raw["until"], "until", 0, MAX_SONG_S))
    if until < start:
        raise ValueError("until must not be before seconds")
    if song and until > song + STEP_S:
        raise ValueError("until must be inside the song")
    length = until - start
    if raw.get("length") is not None:
        length = out["length"] = float(_number(raw["length"], "length", 0, MAX_SONG_S))
    if until - start < STEP_S and length < STEP_S:
        raise ValueError("choose a part of the song, or a length to insert")
    if start < STEP_S and length:
        raise ValueError("the opening of a song can only be cut: new music needs some music before it")
    if song and song - (until - start) + length > MAX_SONG_S:
        raise ValueError(f"the song would be longer than {MAX_SONG_S // 60} minutes")
    if song and song - (until - start) + length < STEP_S:
        raise ValueError("something of the song must remain")
    if raw.get("next_line") is not None:
        lines = len(out["lyrics"].splitlines()) if "lyrics" in out else 10_000
        out["next_line"] = _number(raw["next_line"], "next_line", 0, lines + 1, whole=True)
    return out


def edit_features(cut: dict) -> list[str]:
    """The features (features.ACE_MUSIC_FEATURES) an edit needs."""
    return (["variation"] if cut.get("rerender") else ["edit"]) + (["hissyfilter"] if cut.get("hissyfilter") else [])


# ---------------------------------------------------------------- LoRAs: one for each of its models

# save.<key>: the audio model's (how it sounds) and the language model's (what is written: the notes, the singing). The
# key is also what the engine is started with (engine_settings.processes_for) and what a take keeps in its params.
LORA_KEYS = ("dit_lora", "lm_lora")
_LORA_FOR = {"dit": "the audio model", "lm": "the language model"}


def clean_lora(raw: Any, key: str) -> dict[str, Any]:
    """{path, scale, name}: a .safetensors file, or an adapter folder that holds one."""
    if not isinstance(raw, dict) or not isinstance(raw.get("path"), str) or not raw["path"].strip():
        raise ValueError("must be null or an object with a path")
    path = Path(raw["path"].strip())
    if not path.is_absolute() or not (path.is_dir() or (path.is_file() and path.suffix == ".safetensors")):
        raise ValueError("path must be a .safetensors file or an adapter folder on this computer")
    kind = ace_music_loras.kind_at(path)
    if kind is not None and kind != ace_music_loras.KINDS[key]:
        raise ValueError(f"this LoRA is for {_LORA_FOR[kind]}")
    scale = 1.0 if raw.get("scale") is None else float(_number(raw["scale"], "scale", 0, MAX_LORA_SCALE))
    if not scale:
        raise ValueError("scale must be above 0")
    name = raw.get("name")
    return {"path": str(path), "scale": scale,
            "name": name if isinstance(name, str) and name else ace_music_loras.display_name(path)}


def lora_overrides(loras: dict[str, Any]) -> dict[str, str]:
    """The start overrides that load them ({key: {path, scale}}); {} for none."""
    out: dict[str, str] = {}
    for key in LORA_KEYS:
        lora = loras.get(key)
        if isinstance(lora, dict) and lora.get("path"):
            out |= {key: str(lora["path"]), f"{key}_scale": f"{float(lora.get('scale') or 1):g}"}
    return out


# ---------------------------------------------------------------- a whole job

def _at(where: str, check, *args):
    try:
        return check(*args)
    except ValueError as exc:
        raise ValueError(f"{where}: {exc}") from exc


def clean(request: dict, save: dict) -> None:
    """Checks (and tidies in place) what a job asks of ACE Music besides a singer. ValueError: "<key>: <why>"."""
    retake = request.get("retake") if isinstance(request.get("retake"), dict) else None
    cover = request.get("cover_of") is not None or save.get("cover_of") is not None

    if request.get("remix_of") is not None:
        def remix() -> None:
            _track(request["remix_of"], "it")
            if retake is not None or cover or request.get("score"):
                raise ValueError("a remix takes its notes from the track: leave retake, cover_of and score out")
            caption = request.get("caption")
            if not isinstance(caption, str) or not caption.strip():
                raise ValueError("describe the new style in caption")
            if request.get("plan_caption") in (None, "") and (problem := plan_caption_problem(caption)):
                raise ValueError(f"the new style {problem}")
            _need("remix")
        _at("request.remix_of", remix)

    if request.get("style") is not None:
        def style() -> None:
            request["style"] = clean_style(request["style"])
            if retake is not None:
                raise ValueError("a regenerated take keeps its own style: leave the style out")
            if request.get("music") is False:
                raise ValueError("a style from a track needs the music, not only the notes")
            _need("style")
        _at("request.style", style)

    if any(request.get(k) is not None for k in SCORE_OPTIONS):
        check_score_options(request)
        if retake is not None or not (cover or request.get("remix_of") is not None or request.get("score")):
            raise ValueError("score_ options need a cover, a remix or given notes")
        _need("cover_options")

    if request.get("hissyfilter") is not None:
        _number(request["hissyfilter"], "hissyfilter", 0, 1)
        if request["hissyfilter"]:
            _at("hissyfilter", _need, "hissyfilter")
        elif features.ace_music_reason("hissyfilter"):
            request.pop("hissyfilter")  # off is what an engine without the filter does

    if request.get("plan_caption") not in (None, "") or request.get("language") not in (None, ""):
        check_plan(request)
        _need("plan")

    if retake is not None:
        def edit() -> None:
            track = db.get_track(retake["track_id"]) if type(retake.get("track_id")) is int else None
            gone = track is None or track["deleted_at"] is not None
            if is_edit(retake):
                if gone:
                    raise ValueError("the track to edit does not exist")
                cut = clean_edit(retake, track)
                for feature in edit_features(cut):
                    _need(feature)
                request["retake"] = {"track_id": retake["track_id"], **cut}
            if not gone and not is_engine_song(track):
                if retake.get("abc_prefix"):
                    raise ValueError("only a take ACE Music made can be regenerated from a bar: give the time in seconds")
                ace_music_voice.clean_request({"track_id": retake["track_id"]}, "edit")
                _need("encode")
        _at("request.retake", edit)

    for key in LORA_KEYS:
        if save.get(key) is not None:
            def lora() -> None:
                save[key] = clean_lora(save[key], key)
                track = db.get_track(retake["track_id"]) if retake and type(retake.get("track_id")) is int else None
                if track is not None and is_engine_song(track):
                    raise ValueError("a regenerated take keeps the LoRA it was made with: leave it out")
                _need(key)
            _at(f"save.{key}", lora)
