"""The recipe of a song (app/recipes.py): what is exported, and what a file from somebody else may bring in."""
from __future__ import annotations

import json
from urllib.parse import unquote

import pytest

import test_gen_queue  # noqa: F401  (must set REMIQORA_DATA_DIR before anything imports app)
from test_track_covers import client, fresh_db, make_track  # noqa: F401
from app import db, recipes
from app.track_store import store_track

ABC = "X:1\nM:4/4\nK:Am\nz16|\n"


def track(model: str, params: dict, title: str = "Моя песня", lyrics: str = "la\nla", abc: str | None = None) -> int:
    return store_track(model=model, title=title, lyrics=lyrics, seed=7, duration_ms=61234.5, wall_ms=None, params=params,
                       audio=b"RIFF fake wav", ext="wav", abc=abc)["id"]


def exported(client, tid: int) -> dict:  # noqa: F811
    r = client.get(f"/api/tracks/{tid}/recipe")
    assert r.status_code == 200, r.text
    return r.json()


def send(client, data) -> "object":  # noqa: F811
    raw = data if isinstance(data, bytes) else json.dumps(data).encode()
    return client.post("/api/tracks/recipe/import", files={"file": ("x.json", raw)})


def base(**fields) -> dict:
    return {"format": "remiqora-recipe", "version": 1, "engine": "ace_music", **fields}


def test_ace_music_round_trip(client):  # noqa: F811
    singer = make_track("Голос Анны")
    tid = track("ace_music", {
        "caption": "calm piano", "lyrics": "la\nla", "seed": 7, "index": 0, "bpm": 92, "keyscale": "B♭ major", "timesignature": "3",
        "sampling": {"music": {"temperature": 0.9, "top_k": None}}, "streaming": False, "by_notes": True, "steps": 500,
        "voice": {"track_id": singer, "start": 1.5, "end": 9.0, "lyrics": "words of the clip"}, "voice_title": "old name",
        "style_ref": {"track_id": 999, "start": 0, "end": 20, "slot": True, "turn": False}, "style_title": "Band",
        "cover_of": singer, "retake_of": 12345, "session_id": "a" * 32, "plan": {"caption": "x"}, "engine_version": "0.4.3",
        "dit_lora": {"path": r"C:\Users\anna\loras\warm.safetensors", "scale": 0.8, "name": r"C:\Users\anna\warm"},
        "lm_lora": {"path": "/home/anna/words.safetensors", "scale": 1}, "notes_from": {"kind": "take", "n": 3},
        "engine_settings": {"loop_depth": "2", "lm": "vllm-int4", "flash_precision": "4-bit"}, "something_new": "C:/x",
    }, abc=ABC)
    r = client.get(f"/api/tracks/{tid}/recipe")
    assert unquote(r.headers["content-disposition"]).endswith("Моя песня.remiqora.json")
    for secret in ("anna", "Users", "home", "a" * 32, "track_id", "12345", "words of the clip", "something_new", "\\\\"):
        assert secret not in r.text, secret
    data = r.json()
    assert data == {
        "format": "remiqora-recipe", "version": 1, "engine": "ace_music", "title": "Моя песня", "lyrics": "la\nla", "seed": 7,
        "duration": 61.23,
        "settings": {"caption": "calm piano", "bpm": 92, "keyscale": "B♭ major", "timesignature": "3",
                     "sampling": {"music": {"temperature": 0.9}}, "streaming": False},
        "notes": {"abc": ABC, "given": True},
        "references": [
            {"kind": "singer", "title": "Голос Анны", "start": 1.5, "end": 9.0},
            {"kind": "style", "title": "Band", "start": 0, "end": 20, "slot": True, "turn": False},
            {"kind": "cover", "title": "Голос Анны"}, {"kind": "retake", "title": ""},
            {"kind": "dit_lora", "title": "warm", "scale": 0.8}, {"kind": "lm_lora", "title": "words.safetensors", "scale": 1}],
        "made_with": {"engine_version": "0.4.3", "loop_depth": "2", "lm": "vllm-int4", "flash_precision": "4-bit"}}
    back = send(client, r.content).json()
    assert back == {**{k: v for k, v in data.items() if k != "format"}, "ignored": []}


def test_the_other_engines(client):  # noqa: F811
    src = make_track("Начало")
    cases = {
        "yue2": ({"style": "pop", "cot": "full", "precision": "q8_0", "semantic_top_k": 50, "abc": ABC, "lyrics": "x", "continues": src,
                  "continue_seconds": 60},
                 {"style": "pop", "cot": "full", "precision": "q8_0", "semantic_top_k": 50},
                 [{"kind": "continue", "title": "Начало", "seconds": 60}]),
        "ace_step": ({"prompt": "folk", "model": "acestep-v15-turbo", "batch_size": 2, "use_random_seed": True, "bpm": 100,
                      "task_type": "cover", "audio_cover_strength": 0.5},
                     {"prompt": "folk", "model": "acestep-v15-turbo", "bpm": 100, "task_type": "cover", "audio_cover_strength": 0.5},
                     [{"kind": "audio", "title": ""}]),
        "stable_audio": ({"kind": "sfx", "task": "a2a", "model": "medium", "prompt": "rain", "ref_mode": "cover", "closeness": 0.4,
                          "ref_name": r"C:\Users\anna\rain.wav", "ref_track_id": None, "prompts": ["a", "b"], "mask": [[1, 2.5]]},
                         {"kind": "sfx", "task": "a2a", "model": "medium", "prompt": "rain", "ref_mode": "cover", "closeness": 0.4,
                          "mask": [[1, 2.5]]},
                         [{"kind": "audio", "title": "rain.wav"}]),
    }
    assert set(cases) | {"ace_music"} == set(recipes.ENGINES)
    for engine, (params, settings, references) in cases.items():
        data = exported(client, track(engine, params, abc=ABC if engine == "yue2" else None))
        assert data["settings"] == settings and data["references"] == references, engine
        assert data["notes"] == ({"abc": ABC, "given": True} if engine == "yue2" else None)
        back = send(client, data)
        assert back.status_code == 200 and back.json()["settings"] == settings, back.text
    for model in ("upload", "editor"):
        assert client.get(f"/api/tracks/{make_track('x', model=model)}/recipe").status_code == 409
    assert client.get("/api/tracks/999/recipe").status_code == 404


def test_every_export_can_be_read_back(fresh_db):  # noqa: F811
    """Whatever an old take holds: the odd values stay out instead of making a file nobody can open."""
    odd = ["x" * 30_000, -5, 1e300, float("nan"), True, {}, [], ["a"], {"a": 1}, "../..", "C:\\x", None, ""]
    for engine, fields in recipes._SETTINGS.items():
        for value in odd:
            tid = track(engine, dict.fromkeys(fields, value) | {"voice": value, "cover_of": value, "dit_lora": value,
                                                               "engine_settings": value, "ref_name": value, "ref_mode": value},
                        title="т" * 1000 + "\x00\n", lyrics="s" * 30_000)
            assert recipes.load(recipes.export(db.get_track(tid)).encode())["ignored"] == []


def test_import_is_strict(client):  # noqa: F811
    huge = "9" * 5000
    for match, data in (
            ("not a song recipe", b""), ("not a song recipe", b"\xff\xfe"), ("not a song recipe", b"[" * 100_000), ("not a song recipe", []),
            ("not a song recipe", {"format": "x"}), ("not a song recipe", b'{"format": "remiqora-recipe", "seed": NaN}'),
            ("not a song recipe", ('{"seed": ' + huge + "}").encode()),
            ("does not say its version", base(version=True)), ("does not say its version", base(version="1")),
            ("newer Remiqora", base(version=2)), ("does not have ('suno')", base(engine="suno")), ("does not have", base(engine=["x"])),
            ("title must be text", base(title=5)), ("title must fit 300", base(title="x" * 301)), ("lyrics must fit", base(lyrics="x" * 20_001)),
            ("seed must be a whole number", base(seed=1.5)), ("seed", base(seed="1")), ("seed", base(seed=10 ** 30)),
            ("settings must be an object", base(settings=[1])), ("settings bpm must be a number", base(settings={"bpm": "fast"})),
            ("settings bpm", base(settings={"bpm": True})), ("settings keyscale must be a short name", base(settings={"keyscale": "../../x"})),
            ("settings sampling music top_k", base(settings={"sampling": {"music": {"top_k": 1.5}}})),
            ("unknown field 'path'", base(settings={"sampling": {"path": "x"}})), ("sampler must be one of", base(settings={"sampler": "x"})),
            ("notes abc must fit", base(notes={"abc": "x" * 100_001})), ("notes given must be true", base(notes={"abc": "x", "given": 1})),
            ("references must be a list", base(references={})), ("references must be a list", base(references=[{"kind": "cover"}] * 11)),
            ("unknown kind 'x'", base(references=[{"kind": "x"}])), ("unknown kind", base(references=[5])),
            ("unknown field 'track_id'", base(references=[{"kind": "singer", "track_id": 5}])),
            ("references start", base(references=[{"kind": "singer", "start": -1}])), ("made_with", base(made_with={"lm": "/etc/x"}))):
        r = send(client, data)
        assert r.status_code == 400 and match in r.json()["detail"], (match, r.text)
    assert send(client, b" " * (recipes.MAX_BYTES + 1)).status_code == 413


def test_import_leaves_out_what_it_does_not_know(client):  # noqa: F811
    r = send(client, base(settings={"caption": "a\x00b\r\nc", "future": 1, "dit_lora": {"path": "C:/x"}}, extra="x", title=" a \n b ",
                          notes={"abc": "  "}, references=[{"kind": "cover"}]))
    assert r.json() == {"version": 1, "engine": "ace_music", "title": "a b", "lyrics": "", "seed": None, "duration": None,
                        "settings": {"caption": "ab\nc"}, "notes": None, "references": [{"kind": "cover", "title": ""}], "made_with": {},
                        "ignored": ["extra", "settings.future", "settings.dit_lora"]}
    with pytest.raises(ValueError):
        recipes.load(b"{}")
