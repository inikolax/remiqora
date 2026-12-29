"""What the pages for ACE Music's tools need beside the tools themselves: the work found again after a reload, the words
and the source in the track lists, parts of any separation as downloads, the check before an export, error codes, and
the models as downloads. The engine is the fake of test_ace_music_studio.py; nothing is downloaded."""
from __future__ import annotations

import asyncio
import json
import re
import sys
from pathlib import Path

import test_gen_queue  # noqa: F401  (must set REMIQORA_DATA_DIR before anything imports app)
from test_ace_music_studio import (BASS, DRUMS, OTHER, VOCAL, WORDS, engine, finish, needs_ffmpeg, read_audio, song,  # noqa: E402,F401
                                   write_wav)
from test_ace_music_voice import svc  # noqa: E402,F401
from test_backend_review_dec13 import am, run, wait  # noqa: E402,F401
from test_track_covers import client, fresh_db, make_track  # noqa: E402,F401
from test_track_export import downloads, left, unpack  # noqa: E402,F401

import pytest  # noqa: E402

from app import ace_music_studio as studio  # noqa: E402
from app import ace_music_voice, db, engine_parts, error_codes, features, lyrics_timing, tagging, track_export  # noqa: E402
from app.api import routes_ace_music_studio  # noqa: E402


# ---------------------------------------------------------------- the work going on

@needs_ffmpeg
def test_the_work_is_found_again(engine, tmp_path, monkeypatch):  # noqa: F811
    async def body(c, q):
        track, singer = song("one", tmp_path), song("two", tmp_path)
        assert (await c.get("/api/ace-music/active")).json() == {"jobs": []}
        done = await finish(c, "voice-change", {"track_id": track, "reference": {"track_id": singer}})
        engine.hold = True
        r = (await c.post("/api/ace-music/words", json={"track_id": track})).json()
        prep = ace_music_voice._preparations[r["id"]]
        await wait(lambda: prep.status == "recognising", what="the words")
        jobs = (await c.get("/api/ace-music/active")).json()["jobs"]
        assert [(j["kind"], j["status"]) for j in jobs] == [("words", "recognising"), ("voice-change", "ready")]
        assert jobs[1]["new_track_id"] == done["new_track_id"] and jobs[1]["track_id"] == track and "new_track_id" not in jobs[0]
        # a second one is refused, with a code
        r = await c.post("/api/ace-music/split", json={"track_id": track, "model": "htdemucs"})
        assert r.status_code == 409 and r.json()["code"] == "busy_preparing" and "being recognised" in r.json()["detail"]
        await c.post(f"/api/ace-music/words/{prep.id}/cancel")
        assert [j["status"] for j in (await c.get("/api/ace-music/active")).json()["jobs"]] == ["cancelled", "ready"]
        for p in ace_music_voice._preparations.values():
            p.ended -= studio.RECENT_S + 1
        assert (await c.get("/api/ace-music/active")).json() == {"jobs": []}
        # the song with the new voice names the one it was made from
        rows = {t["id"]: t for t in (await c.get("/api/tracks")).json()["data"]}
        assert rows[done["new_track_id"]]["source_track_id"] == track and rows[done["new_track_id"]]["model"] == "editor"
        assert rows[track]["source_track_id"] is None

    run(body)


def test_codes_of_errors(engine, tmp_path, monkeypatch):  # noqa: F811
    async def body(c, q):
        track, singer = song("one", tmp_path), song("two", tmp_path)
        ref = {"track_id": singer}

        async def refused(path: str, status: int, code: str, body: dict) -> None:
            r = await c.post(f"/api/ace-music/{path}", json=body)
            assert (r.status_code, r.json()["code"]) == (status, code) and isinstance(r.json()["detail"], str), r.text

        await refused("words", 400, "bad_request", {})
        await refused("words", 400, "track_not_found", {"track_id": 999})
        await refused("words", 400, "unknown_language", {"track_id": track, "language": "xx"})
        await refused("split", 400, "unknown_model", {"track_id": track, "model": "x"})
        await refused("split", 409, "model_missing", {"track_id": track, "model": "deformer"})
        await refused("voice-change", 400, "same_track", {"track_id": track, "reference": {"track_id": track}})
        await refused("voice-change", 400, "passage_too_short", {"track_id": track, "reference": {**ref, "start": 2}})
        await refused("voice-change", 400, "bad_pitch", {"track_id": track, "reference": ref, "pitch_shift": 40})
        r = await c.get(f"/api/ace-music/words-track/{track}")
        assert r.status_code == 404 and r.json()["code"] == "words_not_checked"
        for said, code in (("CUDA out of memory", "out_of_memory"), ("bad tensor", "engine_failed")):
            engine.fail = said
            done = await finish(c, "words", {"track_id": track, "force": True})
            assert (done["status"], done["code"]) == ("error", code) and said in done["error"]
        monkeypatch.setattr(features, "ace_music_studio_reason", lambda feature: "audiocpp_missing")
        await refused("words", 409, "audiocpp_missing", {"track_id": track})
        assert {*features._ACE_MUSIC_STUDIO_REASONS, *features._ACE_MUSIC_REASONS, *features.ACE_MUSIC_VOICE_REASONS} <= error_codes.CODES

    run(body)


# ---------------------------------------------------------------- the words in the lists

def checked(tid: int, lines: list[dict] | None = None) -> None:
    db.save_words(tid, studio.audio_key(db.get_track(tid)), "ru", "Russian", "qwen3-asr", lyrics_timing.heard(WORDS) if lines is None else lines)


def test_words_in_the_track_lists(client, tmp_path, monkeypatch):  # noqa: F811
    lyrics = "[Verse]\nСнег летит на пальто\nСовсем другая строка"
    one, two, three, none = (song(t, tmp_path, lyrics=x) for t, x in (("one", lyrics), ("two", ""), ("three", "Чужие слова"), ("none", lyrics)))
    for tid in (one, two, three):
        checked(tid)
    want = {one: {"bad": 1, "total": 2, "language": "Russian"}, two: {"bad": 0, "total": 0, "language": "Russian"},
            three: {"bad": 1, "total": 1, "language": "Russian"}, none: None}

    def listed() -> dict:
        return {t["id"]: t["words"] for t in client.get("/api/tracks").json()["data"]}

    assert listed() == want
    # kept: the next list neither lays the words on again nor asks for each row
    asked: list[str] = []
    monkeypatch.setattr(lyrics_timing, "align", lambda *a: pytest.fail("counted again"))
    db.get_db().set_trace_callback(asked.append)
    assert listed() == want
    db.get_db().set_trace_callback(None)
    assert sum("track_words" in q for q in asked) == 1
    monkeypatch.undo()


def test_words_are_counted_again_for_other_lyrics_and_dropped_with_the_audio(client, tmp_path):  # noqa: F811
    tid = song("one", tmp_path)
    checked(tid)
    assert client.put(f"/api/tracks/{tid}", json={"title": "x"}).json()["words"] == {"bad": 0, "total": 1, "language": "Russian"}
    db.get_db().execute("UPDATE tracks SET lyrics = ? WHERE id = ?", ("Снег летит на пальто\nЕщё строка", tid))
    assert client.get("/api/tracks").json()["data"][0]["words"]["bad"] == 1
    checked(tid, [])
    assert client.get("/api/tracks").json()["data"][0]["words"] == {"bad": 2, "total": 2, "language": "Russian"}
    with open(db.get_track(tid)["audio_path"], "ab") as f:
        f.write(b"\0\0")
    assert client.get("/api/tracks").json()["data"][0]["words"] is None


def test_the_language_the_song_was_made_in(client, tmp_path):  # noqa: F811
    for params, lyrics, code in (({"language": "en"}, "привет", "en"), ({"vocal_language": "Russian"}, "hello", "ru"), ({"language": "pt-BR"}, "", "pt"),
                                 ({"vocal_language": "unknown"}, "привет", "ru"), ({"language": "kk"}, "балам", None), ({}, "привет", "ru"), ({}, "hello", None)):
        tid = song("s", tmp_path, lyrics=lyrics, params=params)
        assert studio.clean_words({"track_id": tid})["language"] == code, params
        assert studio.clean_words({"track_id": tid, "language": "de"})["language"] == "de"


# ---------------------------------------------------------------- parts as downloads

def split_of(tid: int, model: str, **parts: Path) -> None:
    db.save_split(tid, model, studio.audio_key(db.get_track(tid)), "MIT", {n: str(p) for n, p in parts.items()})


@needs_ffmpeg
def test_any_part_is_a_download(client, tmp_path, downloads):  # noqa: F811
    tid = song("one", tmp_path)
    files = {}
    for name, tones in {"vocals": [VOCAL], "drums": [DRUMS], "bass": [BASS], "other": [OTHER], "guitar": [OTHER], "own": [BASS]}.items():
        files[name] = tmp_path / "p" / f"{name}.wav"
        write_wav(files[name], *tones)
    url = f"/api/tracks/{tid}/download"
    r = client.get(url, params={"stem": "instrumental"})
    assert r.status_code == 404 and r.json()["code"] == "no_stem"
    db.update_track_stems(tid, {n: str(files[n]) for n in ("vocals", "drums", "bass", "other")})
    # added up from the track's own stems
    r = client.get(url, params={"stem": "instrumental", "format": "flac"})
    assert r.status_code == 200 and r.content[:4] == b"fLaC" and "one%20%28instrumental%29.flac" in r.headers["content-disposition"]
    (tmp_path / "i.flac").write_bytes(r.content)
    got, want = read_audio(tmp_path / "i.flac"), [sum(v) for v in zip(DRUMS, BASS, OTHER)]
    assert max(abs(got[2 * i] - want[i]) for i in range(0, len(want), 7)) < 0.001
    assert client.get(url, params={"stem": "instrumental"}).content[:4] == b"RIFF"
    # a separation adds its parts; the track's own stem of the same name stands
    split_of(tid, "htdemucs-6s", vocals=files["own"], guitar=files["guitar"])
    assert track_export.all_stems(db.get_track(tid))["vocals"] == files["vocals"]
    for fmt in tagging.export_formats():
        assert client.get(url, params={"stem": "guitar", "format": fmt}).status_code == 200, fmt
    names = set(unpack(client.get("/api/tracks/export.zip", params={"ids": tid, "stems": "true"}).content))
    assert names == {"one.wav", *(f"one ({n}).wav" for n in ("vocals", "drums", "bass", "other", "guitar", "instrumental"))}
    # an instrumental that is there is taken as it is
    split_of(tid, "mel-roformer", vocals=files["own"], instrumental=files["own"])
    assert track_export.all_stems(db.get_track(tid))["instrumental"] == files["own"]
    files_ = unpack(client.get("/api/tracks/export.zip", params={"ids": tid, "stems": "vocals,instrumental,piano", "format": "mp3"}).content)
    assert set(files_) == {"one.mp3", "one (vocals).mp3", "one (instrumental).mp3", "NOT EXPORTED.txt"}
    assert "one (piano): the track has no such part" in files_["NOT EXPORTED.txt"].decode("utf-8-sig")
    assert left(downloads) == []


def test_the_check_before_an_export(client, tmp_path, monkeypatch):  # noqa: F811
    good, lost, bare = song("good", tmp_path), make_track("lost"), make_track("bare")
    wav = Path(db.get_track(good)["audio_path"])
    db.update_track_stems(good, {n: str(wav) for n in ("vocals", "drums", "bass", "other")})
    Path(db.get_track(lost)["audio_path"]).unlink()
    monkeypatch.setattr(tagging, "write_tagged_copy", lambda *a, **k: pytest.fail("encoded"))
    monkeypatch.setattr(studio, "mix", lambda *a, **k: pytest.fail("mixed"))
    monkeypatch.setattr(tagging, "get_ffmpeg_bin", lambda: "ffmpeg")
    monkeypatch.setattr(tagging, "_ffmpeg_encoders", lambda exe: frozenset({"libmp3lame"}))

    def check(**body) -> tuple[list, list]:
        r = client.post("/api/tracks/export/check", json=body)
        assert r.status_code == 200, r.text
        return r.json()["ok"], [(p["id"], p["code"], p["stem"]) for p in r.json()["problems"]]

    ids = [good, lost, bare, 999]
    gone = [(lost, "audio_missing", None), (999, "track_not_found", None)]
    assert check(ids=ids, format="mp3", stems=False) == ([good, bare], gone)
    ok, problems = check(ids=ids, stems=True)
    assert ok == [good, bare] and sorted(problems, key=str) == sorted([*gone, (bare, "no_stems", None)], key=str)
    assert check(ids=[good, bare], stems=["vocals", "instrumental"]) == ([good, bare], [(bare, "no_stem", "vocals"), (bare, "no_stem", "instrumental")])
    assert check(ids=[good], format="ogg") == ([], [(good, "no_encoder", None)]) and check(ids=[good], format="wav") == ([good], [])
    (problem,) = client.post("/api/tracks/export/check", json={"ids": [lost]}).json()["problems"]
    assert problem["title"] == "lost" and problem["reason"] == "its audio file is missing"
    for bad in ({}, {"ids": []}, {"ids": ["1"]}, {"ids": list(range(1, 202))}, {"ids": [good], "format": "exe"}, {"ids": [good], "stems": 5}):
        assert client.post("/api/tracks/export/check", json=bad).status_code == 400, bad


# ---------------------------------------------------------------- the models

@pytest.fixture()
def tools(tmp_path, monkeypatch) -> Path:
    """An engine without tool models, and downloads that only write files of the right size."""
    models = tmp_path / "models"
    monkeypatch.setattr(engine_parts, "_AM_TOOLS", models / "audio.cpp")
    monkeypatch.setattr(features, "ACE_MUSIC_MODELS_DIR", models)
    monkeypatch.setattr(engine_parts, "LOG_DIR", tmp_path / "logs")
    small = {m: {**item, "size": 7, **({"aligner": {**item["aligner"], "size": 5}} if "aligner" in item else {})}
             for m, item in engine_parts.ACE_MUSIC_TOOLS.items()}
    monkeypatch.setattr(engine_parts, "ACE_MUSIC_TOOLS", small)
    write = "import sys; open(sys.argv[1], 'wb').write(b'x' * int(sys.argv[2]))"
    monkeypatch.setattr(engine_parts, "_fetch_file", lambda url, out, size, sha: ([sys.executable, "-c", write, str(out), str(size)], out.parent))
    return models / "audio.cpp"


def fetch(model: str, overwrite: bool = False) -> engine_parts.Download:
    part = engine_parts.PARTS[engine_parts.ace_music_tool_part(model)]
    d = engine_parts.Download(part=part.id, total=part.bytes)
    asyncio.run(engine_parts._run(part, d, overwrite))
    return d


def test_the_pins_agree_with_what_the_page_is_told():
    assert set(engine_parts.ACE_MUSIC_TOOLS) == set(features.ACE_MUSIC_STUDIO_MODELS)
    for name, m in features.ACE_MUSIC_STUDIO_MODELS.items():
        item = engine_parts.ACE_MUSIC_TOOLS[name]
        part = engine_parts.PARTS[engine_parts.ace_music_tool_part(name)]
        assert part.bytes == m["bytes"] == item["size"] + item.get("aligner", {}).get("size", 0) and part.kind == m["kind"] == item["recipe"]["kind"]
        assert part.licence[0] == m["license"] and part.licence[1].startswith("https://")
        for pin in filter(None, (item, item.get("aligner"))):
            assert len(pin["sha256"]) == 64 and "/resolve/main/" not in pin["url"] and pin["url"].startswith("https://huggingface.co/audio-cpp/")
    # apart from the engine's own parts, which the Models page lists by name
    assert not any(p["kind"] in ("svc", "asr", "sep") for p in engine_parts.snapshot("ace_music"))
    assert {p["id"] for p in engine_parts.snapshot("ace_music", tools=True)} == {f"ace-music-{m}" for m in features.ACE_MUSIC_STUDIO_MODELS}


def test_a_model_is_fetched_and_given_its_recipe(tools, tmp_path, monkeypatch):
    server = tmp_path / "audiocpp" / "audiocpp_server.exe"
    monkeypatch.setattr(features, "ACE_MUSIC_AUDIOCPP_SERVER", server)
    server.parent.mkdir()
    server.write_bytes(b"x")
    assert features.ace_music_audiocpp_backend() == "cpu"  # no build.json
    assert fetch("qwen3-asr").status == "done" and features.ace_music_tools("asr") == ["qwen3-asr"]
    recipe = tools / "qwen3-asr.json"
    assert json.loads(recipe.read_text(encoding="utf-8")) == {
        "backend": "cpu", "path": "qwen3-asr-1.7b-q8_0.gguf", "family": "qwen3_asr", "kind": "asr",
        "license": "Apache-2.0 (Qwen3-ASR and Qwen3-ForcedAligner)", "aligner": "qwen3-forced-aligner-0.6b-q8_0.gguf"}
    # another build of audio.cpp: nothing is fetched again, the recipe follows
    (server.parent / "build.json").write_text('{"backend": "cuda"}', encoding="utf-8")
    monkeypatch.setattr(engine_parts, "_fetch_file", lambda *a: pytest.fail("fetched again"))
    assert fetch("qwen3-asr").status == "done" and json.loads(recipe.read_text(encoding="utf-8"))["backend"] == "cuda"
    # a recipe made by hand stays
    recipe.write_text(json.dumps({**json.loads(recipe.read_text(encoding="utf-8")), "session_options": {"a": 1}}), encoding="utf-8")
    before = recipe.read_bytes()
    fetch("qwen3-asr")
    assert recipe.read_bytes() == before


def test_a_shared_aligner_goes_with_the_last_model(tools, monkeypatch):
    fetch("qwen3-asr"), fetch("qwen3-asr-small")
    aligner = tools / "qwen3-forced-aligner-0.6b-q8_0.gguf"
    engine_parts._am_tool_remove("qwen3-asr")
    assert aligner.is_file() and features.ace_music_tools("asr") == ["qwen3-asr-small"]
    engine_parts._am_tool_remove("qwen3-asr-small")
    assert list(tools.iterdir()) == []


def test_a_model_is_checked(tools):
    part = engine_parts.ace_music_tool_part("htdemucs")
    assert [p["reason"] for p in engine_parts.verify(part)["problems"]] == ["missing"]
    fetch("htdemucs")
    got = engine_parts.verify(part)
    assert not got["ok"] and "SHA-256" in got["problems"][0]["reason"] and not got["offline"]


def test_no_download_that_could_not_be_used(monkeypatch):
    monkeypatch.setattr(engine_parts, "engine_ready", lambda engine: True)
    monkeypatch.setattr(engine_parts, "_downloads", {})
    monkeypatch.setattr(features, "ace_music_studio_reason", lambda feature: "audiocpp_missing")
    with pytest.raises(FileNotFoundError, match="audio.cpp"):
        asyncio.run(engine_parts.start("ace-music-soulx-svc"))
    assert engine_parts.active() is None
    models = asyncio.run(routes_ace_music_studio.studio_models())["models"]
    assert models[0]["part"] == "ace-music-soulx-svc" and models[0]["download"] is None


# ---------------------------------------------------------------- the audio encoder

@pytest.fixture()
def encoder(tools, monkeypatch) -> Path:
    """No encoder and no BF16 language model; the language model's download only writes its folder."""
    models = tools.parent
    monkeypatch.setattr(engine_parts, "_AM", models)
    monkeypatch.setattr(engine_parts, "_AM_CACHE", models / ".cache")
    monkeypatch.setattr(engine_parts, "_AM_ENCODER", models / "audio-encoder")
    monkeypatch.setattr(engine_parts, "ACE_MUSIC_ENCODER",
                        [{**r, "files": [{**f, "bytes": 7} for f in r["files"]]} for r in engine_parts.ACE_MUSIC_ENCODER])
    return models


def lm_there(models: Path) -> None:
    (models / "lm").mkdir(parents=True, exist_ok=True)
    (models / "lm" / "config.json").write_text("{}")
    (models / "lm" / "model.safetensors").write_bytes(b"x")


def test_the_encoder_is_pinned_and_says_its_licence():
    part = engine_parts.PARTS["ace-music-encoder"]
    files = engine_parts._am_encoder_files()
    assert part.bytes == sum(pin["size"] for _path, pin in files) and not part.required and part.licence[0].startswith("ACE Music v1 Flash")
    assert all(re.fullmatch(r"https://huggingface\.co/[\w.-]+/[\w.-]+/resolve/[0-9a-f]{40}/[\w.-]+", pin["url"]) and len(pin["sha256"]) == 64
               for _path, pin in files)
    names = {str(path.relative_to(engine_parts._AM_ENCODER)).replace("\\", "/") for path, _pin in files}
    assert {*features._ACE_MUSIC_ENCODER_FILES, features._ACE_MUSIC_HISSYFILTER} <= names
    assert all({f"{r['folder']}/LICENSE", f"{r['folder']}/NOTICE"} <= names for r in engine_parts.ACE_MUSIC_ENCODER)


def test_the_encoder_brings_the_language_model_only_while_it_is_missing(encoder):
    part = engine_parts.PARTS["ace-music-encoder"]
    row = lambda: next(p for p in engine_parts.snapshot("ace_music") if p["id"] == part.id)  # noqa: E731
    assert row()["bytes"] == part.bytes + engine_parts.ACE_MUSIC_LM_PARTS["ace-music-lm-bf16"][1] and not row()["installed"]
    assert any("lm/*" in cmd for cmd, _cwd in part.commands())
    assert any(cmd[-1] == "lm" for cmd, _cwd in part.fallback())
    lm_there(encoder)
    assert row()["bytes"] == part.bytes and not any("lm/*" in cmd for cmd, _cwd in part.commands(overwrite=True))
    assert len(part.commands()) == len(engine_parts._am_encoder_files())


def test_the_encoder_is_fetched_checked_and_removed(encoder, monkeypatch):
    monkeypatch.setattr(engine_parts.fetcher, "crawls", lambda *_a: False)
    lm_there(encoder)
    part = engine_parts.PARTS["ace-music-encoder"]
    d = engine_parts.Download(part=part.id, total=part.bytes)
    asyncio.run(engine_parts._run(part, d))
    assert d.status == "done" and part.installed() and part.commands() == []
    # the files here are stand-ins: the check sees that
    assert {p["reason"] for p in engine_parts.verify(part.id)["problems"]} == {"the SHA-256 differs from the expected one"}
    part.remove()
    assert not part.installed() and not (encoder / "audio-encoder").exists() and (encoder / "lm" / "config.json").is_file()
