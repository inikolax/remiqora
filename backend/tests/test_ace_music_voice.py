"""A singer by reference for ACE Music (app/ace_music_voice.py, routes_ace_music_voice.py, the queue's ace_music runner
and the feature flags). The service is the fake of test_backend_review_dec13.py with its 0.4.3 routes; no engine is
started and nothing real is touched."""
from __future__ import annotations

import asyncio
import json
from pathlib import Path

import test_gen_queue  # noqa: F401  (must set REMIQORA_DATA_DIR before anything imports app)
from test_backend_review_dec13 import am, finished, library, new_sid, run, session, submit, wait  # noqa: E402,F401
from test_track_covers import fresh_db, make_track  # noqa: E402,F401

import httpx  # noqa: E402
import pytest  # noqa: E402

from app import ace_music_voice, db, features, gen_queue  # noqa: E402
from app.api import routes_midi, routes_orchestrator  # noqa: E402,F401
from app.config import MODELS  # noqa: E402

SONG = {"caption": "calm piano", "lyrics": "[Verse]\nnew words"}


@pytest.fixture()
def svc(am, monkeypatch):  # noqa: F811
    fake, _engines, _restarts = am
    fake.version = "0.4.3"
    monkeypatch.setattr(ace_music_voice, "POLL_S", 0.01)
    monkeypatch.setattr(ace_music_voice, "_preparations", {})
    # a lock belongs to the event loop it was first waited for on, and every test runs its own
    monkeypatch.setattr(gen_queue, "gpu_borrow", asyncio.Lock())
    monkeypatch.setattr(features, "ace_music_voice_reason", lambda: None)
    monkeypatch.setattr(features, "ace_music_tools", lambda kind: ["qwen3-asr"] if kind == "asr" else ["htdemucs"])
    return fake


def long_track(title: str = "s") -> int:
    tid = make_track(title)
    db.get_db().execute("UPDATE tracks SET duration_ms = 60000 WHERE id = ?", (tid,))
    db.get_db().commit()
    return tid


async def post(c: httpx.AsyncClient, request: dict, takes: int = 1, save: dict | None = None) -> httpx.Response:
    spec = {"engine": "ace_music", "batch": [{"request": request, "takes": takes, "save": save or {"title": "t"}}]}
    return await c.post("/api/jobs", data={"spec": json.dumps(spec)})


async def make(c: httpx.AsyncClient, request: dict, takes: int = 1, save: dict | None = None) -> tuple[dict, list[dict]]:
    """The finished job and its takes' params."""
    r = await post(c, request, takes, save)
    assert r.status_code == 200, r.text
    jid = r.json()["jobs"][0]["id"]
    await wait(lambda: finished(jid), what="the job")
    job = db.get_job(jid)
    return job, [json.loads(db.get_track(t)["params_json"]) for t in json.loads(job["track_ids_json"])]


def sessions(svc) -> list[dict]:
    return [body for path, body in svc.posts if path == "/api/sessions"]


# ---------------------------------------------------------------- the takes

def test_every_take_carries_the_voice(svc, monkeypatch):
    stages: list[tuple] = []
    update = db.update_job

    def spy(job_id, **fields):
        if fields.get("stage"):
            stages.append((fields["stage"], fields.get("progress")))
        update(job_id, **fields)

    monkeypatch.setattr(db, "update_job", spy)
    svc.song_options = {**svc.song_options, "abc": True}  # what the engine reports with a voice

    async def body(c, q):
        singer = long_track("Группа крови")
        job, takes = await make(c, {**SONG, "voice": {"track_id": singer}}, takes=2,
                                save={"title": "t", "params": {"voice": {"track_id": 999}, "k": 1}})
        assert job["status"] == "done", job["error"]
        assert svc.calls == ["upload", "separate", "asr", "reference"]
        (engine_song,) = svc.library
        assert [s["voice"] for s in sessions(svc)] == [engine_song] * 2
        assert sessions(svc)[0]["seed"] + 1 == sessions(svc)[1]["seed"]
        assert svc.references == [(engine_song, {"kind": "voice"})]
        name, audio = svc.uploads[0]
        assert name.isascii() and name.endswith(".wav") and audio == b"RIFF fake wav"
        for p in takes:
            assert p["voice"] == {"track_id": singer, "start": 12.32, "end": 30.32, "lyrics": "recognised words"}
            assert engine_song not in json.dumps(p), "the engine's id names nothing outside its library"
            assert p["k"] == 1 and p["abc"] is False
        assert svc.scores == 0, "no score is asked for: it would be transcribed"
        names = [s for s, _ in stages]
        order = [names.index(s) for s in ("uploading singer", "separating singer", "recognising words", "encoding singer", "queued")]
        assert order == sorted(order)
        assert ("separating singer", 0.5) in stages

    run(body)


def test_typed_words_and_a_start_skip_the_recogniser(svc):
    async def body(c, q):
        singer = long_track("s")
        job, (p,) = await make(c, {**SONG, "voice": {"track_id": singer, "start": 0, "lyrics": " a\r\nb ", "end": 5}})
        assert job["status"] == "done", job["error"]
        assert "asr" not in svc.calls
        assert svc.references[0][1] == {"kind": "voice", "start": 0.0, "lyrics": "a\nb"}
        assert p["voice"] == {"track_id": singer, "start": 0.0, "end": 18.0, "lyrics": "a\nb"}

    run(body)


def test_a_prepared_singer_is_reused_and_a_lost_one_made_again(svc):
    async def body(c, q):
        singer = long_track("s")
        _, (first,) = await make(c, {**SONG, "voice": {"track_id": singer}})
        svc.calls.clear()
        # the same request, and the saved settings of the take ("reuse settings")
        for voice in ({"track_id": singer}, first["voice"]):
            job, (p,) = await make(c, {**SONG, "voice": voice})
            assert job["status"] == "done" and p["voice"] == first["voice"]
        assert svc.calls == ["check", "check"]

        # corrected words: the copy and its vocal stay, only the clip is encoded again
        svc.calls.clear()
        corrected = {**first["voice"], "lyrics": "corrected words"}
        _, (p,) = await make(c, {**SONG, "voice": corrected})
        assert svc.calls == ["check", "reference"] and p["voice"] == corrected
        # the engine keeps one clip a song: the first one is made again, with the words it was heard with
        svc.calls.clear()
        _, (p,) = await make(c, {**SONG, "voice": {"track_id": singer}})
        assert svc.calls == ["check", "reference"] and p["voice"] == first["voice"]

        # the engine's library lost the song
        svc.calls.clear()
        svc.library.clear()
        job, (p,) = await make(c, {**SONG, "voice": {"track_id": singer}})
        assert job["status"] == "done" and svc.calls == ["upload", "separate", "asr", "reference"]
        assert sessions(svc)[-1]["voice"] in svc.library

    run(body)


def test_cancel_during_the_preparation(svc):
    svc.stems_hold = True

    async def body(c, q):
        singer = long_track("s")
        jid = await submit(c, "ace_music", {**SONG, "voice": {"track_id": singer}})
        await wait(lambda: db.get_job(jid)["stage"] == "separating singer", what="the separation")
        await q.cancel(jid)
        await wait(lambda: finished(jid), what="the cancelled job")
        assert db.get_job(jid)["status"] == "cancelled"
        assert svc.calls == ["upload", "separate", "cancel"] and sessions(svc) == []
        # the next try goes on from the uploaded copy
        svc.stems_hold = False
        svc.calls.clear()
        job, _ = await make(c, {**SONG, "voice": {"track_id": singer}})
        assert job["status"] == "done" and svc.calls == ["check", "separate", "asr", "reference"]

    run(body)


def test_a_separation_that_never_ends_is_given_up(svc, monkeypatch):
    svc.stems_hold = True
    monkeypatch.setattr(ace_music_voice, "SEPARATE_S", 0.05)

    async def body(c, q):
        job, _ = await make(c, {**SONG, "voice": {"track_id": make_track("s")}})
        assert job["status"] == "failed" and "did not separate the vocal within" in job["error"]
        assert svc.calls[-1] == "cancel"

    run(body)


def test_an_old_engine_says_so(svc, monkeypatch):
    async def body(c, q):
        singer = long_track("s")
        # the running service is older than the installed files say: the job fails instead of singing with any voice
        svc.version = "0.1.1"
        job, _ = await make(c, {**SONG, "voice": {"track_id": singer}})
        assert job["status"] == "failed" and "0.4.3 or newer" in job["error"] and sessions(svc) == []
        # known beforehand: refused at once
        monkeypatch.setattr(features, "ace_music_voice_reason", lambda: "engine_too_old")
        r = await post(c, {**SONG, "voice": {"track_id": singer}})
        assert r.status_code == 400 and "0.4.3 or newer" in r.json()["detail"]
        r = await c.post("/api/ace-music/voice", json={"track_id": singer})
        assert r.status_code == 409 and "0.4.3 or newer" in r.json()["detail"]
        # songs without a singer are made as before
        job, _ = await make(c, SONG)
        assert job["status"] == "done" and "voice" not in sessions(svc)[0]

    run(body)


def test_validation(svc, monkeypatch):
    async def body(c, q):
        singer, trashed = long_track("s"), make_track("gone")
        db.trash_track(trashed)
        ok = {"track_id": singer}

        async def refused(match: str, request: dict, save: dict | None = None) -> None:
            r = await post(c, request, save=save)
            assert r.status_code == 400 and match in r.json()["detail"], r.text

        await refused("must be an object", {**SONG, "voice": 5})
        for bad in ({}, {"track_id": True}, {"track_id": "1"}, {"track_id": 0}):
            await refused("must be a track id", {**SONG, "voice": bad})
        await refused("does not exist", {**SONG, "voice": {"track_id": 12345}})
        await refused("does not exist", {**SONG, "voice": {"track_id": trashed}})
        for bad in (-1, "3", True):
            await refused("start must be a number", {**SONG, "voice": {**ok, "start": bad}})
        await refused("before the end", {**SONG, "voice": {**ok, "start": 58}})
        await refused("lyrics must be a string", {**SONG, "voice": {**ok, "lyrics": ["a"]}})
        await refused("must fit", {**SONG, "voice": {**ok, "lyrics": "x" * 2001}})
        await refused("cover or given notes", {**SONG, "voice": ok, "cover_of": singer})
        await refused("cover or given notes", {**SONG, "voice": ok}, {"title": "t", "cover_of": singer})
        await refused("cover or given notes", {**SONG, "voice": ok, "score": "X:1\nK:C\nC|"})
        await refused("keeps its own singer", {"voice": ok, "retake": {"track_id": singer, "seconds": 5}})
        for words in (None, " ", "[Instrumental]", "[Intro]\n\n[Verse] [soft]"):
            await refused("needs lyrics", {"caption": "x", "lyrics": words, "voice": ok})
        # nobody to read the words: they have to be typed
        monkeypatch.setattr(features, "ace_music_tools", lambda kind: [] if kind == "asr" else ["htdemucs"])
        await refused("type the words", {**SONG, "voice": ok})
        assert (await post(c, {**SONG, "voice": {**ok, "lyrics": "words"}})).status_code == 200

    run(body)


def test_retake_keeps_the_singer(svc):
    async def body(c, q):
        singer = long_track("s")
        job, (p,) = await make(c, {**SONG, "voice": {"track_id": singer}})
        take = json.loads(job["track_ids_json"])[0]
        svc.calls.clear()
        job, (again,) = await make(c, {"retake": {"track_id": take, "seconds": 5}})
        assert job["status"] == "done", job["error"]
        assert again["voice"] == p["voice"] and again["retake_of"] == take
        assert svc.calls == [] and svc.scores == 0, "the engine copies the clip itself"
        job, _ = await make(c, {"retake": {"track_id": take, "abc_prefix": "X:1\nK:C\n"}})
        assert job["status"] == "failed" and "time in seconds" in job["error"]

    run(body)


# ---------------------------------------------------------------- from the form

async def settled(c: httpx.AsyncClient, prep: dict) -> dict:
    for _ in range(500):
        prep = (await c.get(f"/api/ace-music/voice/{prep['id']}")).json()
        if prep["status"] in ace_music_voice.ENDED:
            return prep
        await asyncio.sleep(0.01)
    raise AssertionError(prep)


def test_prepare_from_the_form(svc):
    async def body(c, q):
        singer = long_track("Singer")
        r = await c.post("/api/ace-music/voice", json={"track_id": singer})
        assert r.status_code == 200, r.text
        prep = r.json()
        assert prep == {"id": prep["id"], "status": "starting", "progress": None, "error": None, "code": None,
                        "track_id": singer, "start": None, "end": None, "lyrics": None}
        done = await settled(c, prep)
        assert done == {**prep, "status": "ready", "start": 12.32, "end": 30.32, "lyrics": "recognised words"}
        assert not gen_queue.gpu_borrow.locked() and ace_music_voice.busy_text() is None

        # again: at once, without asking the engine; the take finds it
        svc.calls.clear()
        r = await c.post("/api/ace-music/voice", json={"track_id": singer})
        assert r.json()["status"] == "ready" and svc.calls == []
        await make(c, {**SONG, "voice": {"track_id": singer, "start": 12.32, "lyrics": "recognised words"}})
        assert svc.calls == ["check"]

        # corrected words replace the passage in the list
        r = await c.post("/api/ace-music/voice", json={"track_id": singer, "start": 12.32, "lyrics": "better words"})
        assert (await settled(c, r.json()))["lyrics"] == "better words"
        (listed,) = (await c.get("/api/ace-music/voices")).json()["voices"]
        assert (listed["track_id"], listed["title"], listed["lyrics"]) == (singer, "Singer", "better words")
        assert (await c.delete(f"/api/ace-music/voices/{listed['id']}")).status_code == 200
        assert (await c.get("/api/ace-music/voices")).json() == {"voices": []}
        assert db.get_voice_song(singer) is None
        assert (await c.delete(f"/api/ace-music/voices/{listed['id']}")).status_code == 404
        assert (await c.get("/api/ace-music/voice/nope")).status_code == 404
        assert (await c.post("/api/ace-music/voice", json={"track_id": 999})).status_code == 400

    run(body)


def test_the_queue_waits_for_the_form_and_the_form_for_the_queue(svc):
    svc.stems_hold = True

    async def body(c, q):
        singer, other = long_track("s"), long_track("o")
        prep = (await c.post("/api/ace-music/voice", json={"track_id": singer})).json()
        await wait(lambda: ace_music_voice.get(prep["id"]).status == "separating", what="the separation")
        assert (await c.post("/api/ace-music/voice", json={"track_id": singer})).json()["id"] == prep["id"]
        r = await c.post("/api/ace-music/voice", json={"track_id": other})
        assert r.status_code == 409 and "being prepared" in r.json()["detail"]
        with pytest.raises(routes_orchestrator.HTTPException) as refused:
            await routes_orchestrator.stop()
        assert refused.value.detail == ace_music_voice.PREPARING
        jid = await submit(c, "ace_music", SONG)
        await asyncio.sleep(0.05)
        assert db.get_job(jid)["status"] == "queued"
        r = await c.post(f"/api/ace-music/voice/{prep['id']}/cancel")
        assert r.json()["status"] == "cancelled" and svc.calls[-1] == "cancel"
        await wait(lambda: finished(jid), what="the waiting job")
        assert db.get_job(jid)["status"] == "done"

        svc.finish = False
        jid = await submit(c, "ace_music", SONG)
        await wait(lambda: q.current is not None and q.current.engine_task_id, what="the song submitted")
        r = await c.post("/api/ace-music/voice", json={"track_id": singer})
        assert r.status_code == 409 and "a take is being generated" in r.json()["detail"]
        await q.cancel(jid)
        await wait(lambda: finished(jid), what="the cancelled job")

    run(body)


def test_a_failed_preparation_says_why(svc):
    svc.heard = ""

    async def body(c, q):
        prep = (await c.post("/api/ace-music/voice", json={"track_id": make_track("s")})).json()
        done = await settled(c, prep)
        assert done["status"] == "error" and "Give the words sung from" in done["error"]
        assert (await c.get("/api/ace-music/voices")).json() == {"voices": []}

    run(body)


# ---------------------------------------------------------------- the engine's copy of a purged track

def test_the_engines_copy_goes_with_the_track(fresh_db, library):  # noqa: F811
    copy, other = session(library), session(library)
    singer, keep = make_track("s"), make_track("k")
    db.set_voice_song(singer, copy.name)
    db.save_voice(singer, None, "", 1.0, 9.0, "words")
    db.set_voice_song(keep, other.name)
    db.save_voice(keep, None, "", 1.0, 9.0, "words")
    db.trash_track(singer)
    assert copy.is_dir() and [v["track_id"] for v in db.list_voices()] == [keep]
    assert db.delete_track(singer) and not copy.exists() and other.is_dir()
    assert db.get_voice_song(singer) is None and db.find_voice(singer, None, "") is None
    assert db.delete_voice(db.list_voices()[0]["id"]) and not other.exists()


# ---------------------------------------------------------------- feature flags

@pytest.fixture()
def install(tmp_path, monkeypatch):
    """An ACE Music 0.4.3 install with everything a singer by reference needs."""
    models = tmp_path / "models"

    def put(path: Path, text: str = "x") -> None:
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text, encoding="utf-8")

    put(tmp_path / "src" / "pyproject.toml", '[project]\nname = "acemusic"\nversion = "0.4.3"\n')
    for f in ("ms2/ms2_latent_encoder.safetensors", "tokenizer/flash-audiotok-lm-lora.safetensors",
              "tokenizer/flash-audiotok-lm-projector.safetensors"):
        put(models / "audio-encoder" / f)
    put(models / "lm" / "model.safetensors")
    put(models / "lm" / "loop" / "weights.safetensors")
    put(models / "audio.cpp" / "htdemucs.json", json.dumps({"kind": "sep", "path": "htdemucs.gguf"}))
    put(models / "audio.cpp" / "htdemucs.gguf")
    put(models / "audio.cpp" / "qwen3-asr.json", json.dumps({"kind": "asr", "path": "asr.gguf", "aligner": "aligner.gguf"}))
    put(models / "audio.cpp" / "asr.gguf")
    put(models / "audio.cpp" / "aligner.gguf")
    put(tmp_path / "audiocpp_server")
    monkeypatch.setattr(features, "has_ace_music", lambda: True)
    monkeypatch.setattr(features, "ACE_MUSIC_DIR", tmp_path)
    monkeypatch.setattr(features, "ACE_MUSIC_BIN", tmp_path / "bin" / "acemusic")
    monkeypatch.setattr(features, "ACE_MUSIC_MODELS_DIR", models)
    monkeypatch.setattr(features, "ACE_MUSIC_AUDIOCPP_SERVER", tmp_path / "audiocpp_server")
    for name in ("HOME", "USERPROFILE"):
        monkeypatch.setenv(name, str(tmp_path / "home"))
    return tmp_path


def flags() -> tuple:
    s = features.snapshot()
    return s["ace_music_voice"], s["ace_music_voice_reason"], s["ace_music_voice_asr"]


def test_feature_flags(fresh_db, install, monkeypatch):  # noqa: F811
    assert flags() == (True, None, True)
    models = install / "models"
    (models / "audio.cpp" / "aligner.gguf").unlink()
    assert flags() == (True, None, False), "without its aligner the recogniser cannot run: the words are typed"
    (models / "audio.cpp" / "htdemucs.gguf").unlink()
    assert flags() == (False, "separator_missing", False)
    (models / "audio.cpp" / "htdemucs.gguf").write_text("x")
    (install / "audiocpp_server").unlink()
    assert flags()[1] == "separator_missing", "the models without the server that runs them"
    built = install / "home" / ".local" / "share" / "acemusic" / "audiocpp" / "b1" / "audiocpp_server"
    built.parent.mkdir(parents=True)
    built.write_text("x")
    assert flags()[0], "a build the engine installed itself"
    (models / "lm" / "loop" / "weights.safetensors").unlink()
    assert flags()[1] == "language_model_missing"
    (models / "audio-encoder" / "ms2" / "ms2_latent_encoder.safetensors").unlink()
    assert flags()[1] == "encoder_missing"
    monkeypatch.setattr(features, "_ace_music_audio_backend", lambda: "cpp")
    assert flags()[1] == "backend_unsupported"
    for version in ("0.1.1", "0.4.2", "nonsense"):
        (install / "src" / "pyproject.toml").write_text(f'version = "{version}"\n')
        assert flags() == (False, "engine_too_old", False)
    (install / "src" / "pyproject.toml").unlink()
    assert flags()[1] == "engine_too_old"
    monkeypatch.setattr(features, "has_ace_music", lambda: False)
    assert flags()[1] == "not_installed"
    assert all(r in features.ACE_MUSIC_VOICE_REASONS for r in ("not_installed", "engine_too_old", "backend_unsupported",
                                                              "encoder_missing", "language_model_missing", "separator_missing"))
    assert features.parse_version("0.10.0") > features.parse_version("0.4.3") > features.parse_version("0.4")
    assert MODELS["ace_music"].proxy_target


@pytest.mark.parametrize("title, language", [("Снег - Два города", "Russian"), ("sneg-dva-goroda", None)])
def test_a_song_without_lyrics_is_heard_in_the_language_of_its_title(svc, title, language):
    async def body(c, q):
        singer = long_track(title)
        db.get_db().execute("UPDATE tracks SET lyrics = '', title = ? WHERE id = ?", (title, singer))
        db.get_db().commit()
        job, _takes = await make(c, {**SONG, "voice": {"track_id": singer}})
        assert job["status"] == "done", job["error"]
        assert svc.asr_asked.get("language") == language

    run(body)


def test_words_heard_in_another_language_before_are_heard_again(svc):
    async def body(c, q):
        singer = long_track("sneg")
        db.get_db().execute("UPDATE tracks SET lyrics = '', title = 'sneg' WHERE id = ?", (singer,))
        db.get_db().commit()
        await make(c, {**SONG, "voice": {"track_id": singer, "start": 10}})
        assert svc.heard_in == "English"
        db.get_db().execute("UPDATE tracks SET title = 'Снег' WHERE id = ?", (singer,))
        db.get_db().commit()
        await make(c, {**SONG, "voice": {"track_id": singer, "start": 20}})
        assert svc.heard_in == "Russian" and svc.calls.count("asr") == 2 and svc.calls.count("separate") == 1
        await make(c, {**SONG, "voice": {"track_id": singer, "start": 30}})
        assert svc.calls.count("asr") == 2

    run(body)


def test_the_words_are_recognised_in_the_language_of_the_song(svc):
    async def body(c, q):
        singer = long_track("Singer")
        db.get_db().execute("UPDATE tracks SET lyrics = ? WHERE id = ?", ("[Verse]\nСнег летит на пальто, и город спит", singer))
        db.get_db().commit()
        job, _takes = await make(c, {**SONG, "voice": {"track_id": singer}})
        assert job["status"] == "done", job["error"]
        assert svc.asr_asked == {"model": "qwen3-asr", "language": "Russian"}

    run(body)
