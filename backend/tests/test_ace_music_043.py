"""What ACE Music does since 0.4.3 besides a singer (app/ace_music_options.py, ace_music_voice.py, the queue's ace_music
runner, the flags): a style by reference, a remix, edits, any track edited, the plan, the hiss filter, the audio LoRA and
covers moved in tempo. The service is the fake of test_backend_review_dec13.py; no engine is started."""
from __future__ import annotations

import json
import sqlite3

import test_gen_queue  # noqa: F401  (must set REMIQORA_DATA_DIR before anything imports app)
from test_ace_music_voice import SONG, install, long_track, make, post, sessions, svc  # noqa: E402,F401
from test_backend_review_dec13 import am, library, run, session  # noqa: E402,F401
from test_track_covers import fresh_db, make_track  # noqa: E402,F401

import asyncio  # noqa: E402

import pytest  # noqa: E402

from app import ace_music_options, ace_music_voice, covers, db, engine_settings, features, gen_queue  # noqa: E402

ABC = "X:1\nM:4/4\nL:1/16\nQ:1/4=120\nK:Am\nz16|\n"


@pytest.fixture()
def eng(svc, monkeypatch):  # noqa: F811
    """The 0.4.3 service on an install that has everything."""
    monkeypatch.setattr(features, "ace_music_reason", lambda feature: None)
    return svc


def track(model: str = "yue2", params: dict | None = None, lyrics: str = "old words", abc: str | None = None, seconds: float = 60) -> int:
    from app.track_store import store_track

    return store_track(model=model, title="s", lyrics=lyrics, seed=None, duration_ms=seconds * 1000, wall_ms=None,
                       params=params or {}, audio=b"RIFF fake wav", ext="wav", abc=abc)["id"]


def spy_stages(monkeypatch) -> list[str]:
    stages: list[str] = []
    update = db.update_job

    def spy(job_id, **fields):
        if fields.get("stage"):
            stages.append(fields["stage"])
        update(job_id, **fields)

    monkeypatch.setattr(db, "update_job", spy)
    return stages


async def refused(c, match: str, request: dict, save: dict | None = None) -> None:
    r = await post(c, request, save=save)
    assert r.status_code == 400 and match in r.json()["detail"], r.text


async def settled(c, kind: str, prep: dict) -> dict:
    for _ in range(500):
        prep = (await c.get(f"/api/ace-music/{kind}/{prep['id']}")).json()
        if prep["status"] in ace_music_voice.ENDED:
            return prep
        await asyncio.sleep(0.01)
    raise AssertionError(prep)


def retakes(fake) -> list[dict]:
    return [{k: v for k, v in body.items() if k != "seed"} for path, body in fake.posts if path.endswith("/retake")]


# ---------------------------------------------------------------- the style

def test_style_alone_and_with_a_singer(eng, monkeypatch):
    stages = spy_stages(monkeypatch)

    async def body(c, q):
        band, singer = long_track("band"), long_track("singer")
        job, (p,) = await make(c, {**SONG, "style": {"track_id": band}})
        assert job["status"] == "done", job["error"]
        assert eng.calls == ["upload", "reference"], "no separation and no words"
        (copy,) = eng.library
        sent = sessions(eng)[0]
        assert (sent["style"], sent["style_slot"], sent["style_turn"]) == (copy, True, False)
        assert p["style_ref"] == {"track_id": band, "start": 40.0, "end": 60.0, "slot": True, "turn": False}
        assert "style" not in p and copy not in json.dumps(p)
        assert [s for s in stages if "style" in s] == ["uploading style", "encoding style"]
        assert "calm piano" in covers.build_prompt(db.get_track(json.loads(job["track_ids_json"])[0]), p)

        # reuse settings, both ways of giving the clip, and both references in one song
        eng.calls.clear()
        job, (p2,) = await make(c, {**SONG, "voice": {"track_id": singer}, "style": {**p["style_ref"], "turn": True}})
        assert job["status"] == "done", job["error"]
        assert eng.calls == ["upload", "separate", "asr", "reference", "check"]
        sent = sessions(eng)[1]
        assert sent["style"] == copy != sent["voice"] and sent["style_turn"] is True
        assert p2["style_ref"] == {**p["style_ref"], "turn": True} and p2["voice"]["track_id"] == singer

        # one track gives both: one copy of it
        eng.calls.clear()
        await make(c, {**SONG, "voice": {"track_id": band}, "style": {"track_id": band}})
        assert "upload" not in eng.calls and sessions(eng)[2]["voice"] == sessions(eng)[2]["style"] == copy

        # a retake keeps it
        take = json.loads(job["track_ids_json"])[0]
        _, (again,) = await make(c, {"retake": {"track_id": take, "seconds": 0.5}})
        assert again["style_ref"] == p2["style_ref"]

    run(body)


def test_style_validation(eng, monkeypatch):
    async def body(c, q):
        band = long_track("band")
        ok = {"track_id": band}
        await refused(c, "request.style: slot must be true or false", {**SONG, "style": {**ok, "slot": 1}})
        await refused(c, "slot or turn must be on", {**SONG, "style": {**ok, "slot": False}})
        await refused(c, "before the end", {**SONG, "style": {**ok, "start": 58}})
        await refused(c, "keeps its own style", {"style": ok, "retake": {"track_id": band, "seconds": 5}})
        await refused(c, "needs the music", {**SONG, "style": ok, "music": False})
        monkeypatch.setattr(features, "ace_music_reason", lambda feature: "encoder_missing")
        await refused(c, "audio encoder is not installed", {**SONG, "style": ok})
        r = await c.post("/api/ace-music/style", json=ok)
        assert r.status_code == 409 and "a style from a track needs it" in r.json()["detail"]

    run(body)


def test_style_from_the_form(eng):
    async def body(c, q):
        band = long_track("Band")
        prep = (await c.post("/api/ace-music/style", json={"track_id": band, "start": 5})).json()
        assert prep == {"id": prep["id"], "status": "starting", "progress": None, "error": None, "code": None,
                        "track_id": band, "start": 5.0, "end": None}
        assert (await settled(c, "style", prep))["end"] == 25.0
        assert (await c.get(f"/api/ace-music/voice/{prep['id']}")).status_code == 404
        (listed,) = (await c.get("/api/ace-music/styles")).json()["styles"]
        assert listed["title"] == "Band" and "lyrics" not in listed
        assert (await c.get("/api/ace-music/voices")).json() == {"voices": []}
        assert (await c.delete(f"/api/ace-music/voices/{listed['id']}")).status_code == 404
        # the copy stays while a singer is on it
        db.save_voice(band, None, "", 1.0, 9.0, "words")
        assert (await c.delete(f"/api/ace-music/styles/{listed['id']}")).status_code == 200
        assert db.get_voice_song(band) is not None
        assert db.delete_voice(db.list_voices()[0]["id"]) and db.get_voice_song(band) is None

    run(body)


# ---------------------------------------------------------------- remix, covers

def test_remix(eng):
    async def body(c, q):
        src = track(abc=ABC)
        style = " ".join(["techno"] * 3)
        job, (p,) = await make(c, {"caption": style, "remix_of": src, "bpm": 150, "score_chords": False})
        assert job["status"] == "done", job["error"]
        sent = sessions(eng)[0]
        assert sent["plan_caption"] == sent["caption"] == style and sent["score"] == ABC and sent["abc"] is True
        assert sent["lyrics"] == "old words"
        assert (sent["score_speed"], sent["duration"], sent["score_chords"]) == (1.25, 60.0, False)
        assert not {"bpm", "score_bpm"} & set(sent)
        assert p["remix_of"] == src and p["bpm"] == 150 and p["score_chords"] is False
        assert not {"plan_caption", "score_bpm", "cover_of"} & set(p), "saved as the form gave it"

        await refused(c, "takes its notes from the track", {"caption": "x", "remix_of": src, "cover_of": src})
        await refused(c, "describe the new style", {"remix_of": src})
        await refused(c, "must fit 2048", {"caption": "x" * 2049, "remix_of": src})
        await refused(c, "does not exist", {"caption": "x", "remix_of": 999})
        await refused(c, "cover or given notes", {**SONG, "remix_of": src, "voice": {"track_id": src}})
        eng.version = "0.1.1"
        job, _ = await make(c, {"caption": "x", "remix_of": src})
        assert job["status"] == "failed" and "a remix: it needs ACE Music 0.4.3" in job["error"]

    run(body)


def test_a_cover_follows_the_entered_tempo(eng):
    async def body(c, q):
        src, silent = track(abc=ABC), track(abc=ABC.replace("Q:1/4=120\n", ""))
        _, (p,) = await make(c, {**SONG, "cover_of": src, "bpm": 90, "duration": 30, "score_octaves": -1})
        sent = sessions(eng)[-1]
        assert (sent["score_speed"], sent["duration"], sent["score_octaves"]) == (0.75, 60.0, -1) and "bpm" not in sent
        assert p["bpm"] == 90 and p["score_octaves"] == -1 and "score_bpm" not in p
        await make(c, {**SONG, "cover_of": src, "score_speed": 1.5})
        assert sessions(eng)[-1]["score_speed"] == 1.5 and sessions(eng)[-1]["duration"] == 60.0
        # notes without a tempo cannot be moved: the plan's tempo only
        await make(c, {**SONG, "cover_of": silent, "bpm": 90})
        assert sessions(eng)[-1]["bpm"] == 90 and "score_bpm" not in sessions(eng)[-1]
        job, _ = await make(c, {**SONG, "cover_of": silent, "score_bpm": 90})
        assert job["status"] == "failed" and "do not say their tempo" in job["error"]
        # the pinned engine: as before
        eng.version = "0.1.1"
        await make(c, {**SONG, "cover_of": src, "bpm": 90})
        assert sessions(eng)[-1]["bpm"] == 90 and "score_bpm" not in sessions(eng)[-1]

        cover = {**SONG, "cover_of": src}
        await refused(c, "score_octaves must be a whole number from -2 to 2", {**cover, "score_octaves": 3})
        await refused(c, "score_semitones", {**cover, "score_semitones": 1.5})
        await refused(c, "score_bpm must be a number from 30 to 300", {**cover, "score_bpm": 10})
        await refused(c, "not both", {**cover, "score_bpm": 100, "score_speed": 1})
        await refused(c, "score_chords must be true or false", {**cover, "score_chords": 1})
        await refused(c, "need a cover", {**SONG, "score_octaves": 1})

    run(body)


def test_a_slower_tempo_makes_the_song_longer(eng):
    """score_bpm 80 on a score at 120 has the engine play it at 160, counted in half (the pace nearest to 120): the
    song came out shorter. An entered bpm is that tempo, so it goes as a speed."""
    async def body(c, q):
        src = track(abc=ABC, seconds=89.6)
        for key in ("remix_of", "cover_of"):
            for asked, speed, length in (({"bpm": 80}, 80 / 120, 134.4), ({"bpm": 160}, 160 / 120, 67.2),
                                         ({"score_speed": 0.5}, 0.5, 179.2)):
                job, (p,) = await make(c, {**SONG, key: src, **asked})
                assert job["status"] == "done", job["error"]
                sent = sessions(eng)[-1]
                assert sent["score_speed"] == pytest.approx(speed) and sent["duration"] == 89.6
                assert not {"bpm", "score_bpm"} & set(sent)
                assert p["duration"] == length and p["score_tempo"] == {"source_bpm": 120.0, "speed": round(speed, 4)}
                assert {k: p[k] for k in asked} == asked
        # a tempo in other notes than quarters
        await make(c, {**SONG, "cover_of": track(abc=ABC.replace("1/4=120", "3/8=60")), "bpm": 45})
        assert sessions(eng)[-1]["score_speed"] == 0.5
        # further than the engine plays it literally: its nearest pace
        await make(c, {**SONG, "cover_of": src, "bpm": 250})
        assert sessions(eng)[-1]["score_bpm"] == 250 and "score_speed" not in sessions(eng)[-1]

    run(body)


# ---------------------------------------------------------------- edits

def test_edits_of_an_engine_song(eng):
    async def body(c, q):
        take = track("ace_music", {"session_id": "a" * 32, "caption": "calm piano", "hissyfilter": 0.3}, "one\ntwo", ABC)
        edits = [
            ({"seconds": 10, "until": 20}, {"seconds": 10.0, "until": 20.0}, True),
            ({"seconds": 10, "until": 20, "length": 0}, {"seconds": 10.0, "until": 20.0, "length": 0.0}, False),
            ({"seconds": 10, "until": 10, "length": 8}, {"seconds": 10.0, "until": 10.0, "length": 8.0}, False),
            ({"seconds": 10, "until": 20, "lyrics": "one\nnew", "next_line": 3},
             {"seconds": 10.0, "until": 20.0, "lyrics": "one\nnew", "next_line": 3}, False),
            ({"rerender": True, "strength": 0.4, "lyrics": "one\ntwo"}, {"rerender": True, "strength": 0.4}, True),
            ({"rerender": True, "hissyfilter": 0.8}, {"rerender": True, "hissyfilter": 0.8}, True),
            ({"seconds": 10, "caption": "rock"}, {"seconds": 10.0, "caption": "rock"}, False),
        ]
        for asked, sent, score in edits:
            eng.posts.clear()
            eng.scores = 0
            job, (p,) = await make(c, {"caption": "ignored", "lyrics": "ignored", "retake": {"track_id": take, **asked}})
            assert job["status"] == "done", job["error"]
            assert retakes(eng) == [sent]
            assert eng.posts[0][0] == f"/api/sessions/{'a' * 32}/retake"
            assert p["retake"] == {k: v for k, v in sent.items() if k not in ("caption", "lyrics")}
            assert p["retake_of"] == take and p["session_id"] != "a" * 32
            assert p["lyrics"] == sent.get("lyrics", "one\ntwo") and p["caption"] == sent.get("caption", "calm piano")
            assert p["hissyfilter"] == sent.get("hissyfilter", 0.3)
            assert eng.scores == int(score), asked
        assert db.get_track(take)["deleted_at"] is None

        for match, bad in (
                ("must not be before", {"seconds": 20, "until": 10}), ("inside the song", {"seconds": 20, "until": 70}),
                ("inside the song", {"seconds": 61, "until": 61, "length": 5}),
                ("choose a part", {"seconds": 20, "until": 20}), ("can only be cut", {"seconds": 0, "until": 5}),
                ("longer than 10 minutes", {"seconds": 20, "until": 20, "length": 560}),
                ("must remain", {"seconds": 0, "until": 60, "length": 0}), ("need until", {"seconds": 5, "length": 5}),
                ("strength needs", {"seconds": 5, "strength": 0.5}), ("above 0", {"rerender": True, "strength": 0}),
                ("whole song", {"rerender": True, "seconds": 5}), ("next_line", {"seconds": 5, "until": 9, "next_line": -1}),
                ("describe the song", {"seconds": 5, "caption": " "}), ("from a bar", {"abc_prefix": "X:1\n", "lyrics": "x"}),
                ("4096", {"seconds": 5, "lyrics": "x" * 5000}), ("hissyfilter", {"rerender": True, "hissyfilter": 2})):
            await refused(c, match, {"retake": {"track_id": take, **bad}})
        eng.version = "0.1.1"
        job, _ = await make(c, {"retake": {"track_id": take, "rerender": True}})
        assert job["status"] == "failed" and "rendering a song again: it needs" in job["error"]

    run(body)


def test_any_track_is_encoded_and_edited(eng, monkeypatch):
    stages = spy_stages(monkeypatch)

    async def body(c, q):
        src = track("yue2", {"style": "warm folk", "session_id": "not-the-engine's"}, "old words", ABC)
        assert (await c.get(f"/api/ace-music/edit-track/{src}")).json() == {
            "track_id": src, "engine_song": False, "prepared": False, "caption": "warm folk", "lyrics": "old words"}
        job, (p,) = await make(c, {"retake": {"track_id": src, "seconds": 5, "until": 9}})
        assert job["status"] == "done", job["error"]
        (copy,) = eng.library
        assert eng.calls == ["upload", "encode"] and eng.described == [(copy, {"caption": "warm folk", "lyrics": "old words"})]
        assert eng.posts[0][0] == f"/api/sessions/{copy}/retake" and eng.scores == 0
        assert [s for s in stages if "track" in s] == ["uploading track", "encoding track"]
        assert p["caption"] == "warm folk" and p["retake_of"] == src and copy not in json.dumps(p)
        # the new take is a song of the engine: it needs no copy
        eng.calls.clear()
        await make(c, {"retake": {"track_id": json.loads(job["track_ids_json"])[0], "rerender": True, "strength": 0.5}})
        assert eng.calls == []
        # continued and rendered again from the copy
        for cut in ({"seconds": 50}, {"rerender": True}):
            job, _ = await make(c, {"retake": {"track_id": src, **cut}})
            assert job["status"] == "done" and eng.calls == ["look"], job["error"]
            eng.calls.clear()
        # the engine lost it
        eng.library.clear()
        await make(c, {"retake": {"track_id": src, "seconds": 50}})
        assert eng.calls == ["upload", "encode"]
        await refused(c, "regenerated from a bar", {"retake": {"track_id": src, "abc_prefix": ABC}})
        await refused(c, "at most 10 minutes", {"retake": {"track_id": track(seconds=700), "seconds": 5}})
        monkeypatch.setattr(features, "ace_music_reason", lambda f: "encoder_missing" if f == "encode" else None)
        await refused(c, "editing a track ACE Music did not make needs it", {"retake": {"track_id": src, "seconds": 5}})

    run(body)


def test_prepare_a_track_to_edit(eng):
    async def body(c, q):
        src, own = track(), track("ace_music", {"session_id": "a" * 32})
        prep = (await c.post("/api/ace-music/edit", json={"track_id": src})).json()
        assert prep == {"id": prep["id"], "status": "starting", "progress": None, "error": None, "code": None, "track_id": src}
        assert (await settled(c, "edit", prep))["status"] == "ready"
        assert (await c.post("/api/ace-music/edit", json={"track_id": src})).json()["status"] == "ready"
        assert (await c.post("/api/ace-music/edit", json={"track_id": own})).status_code == 400
        assert (await c.get(f"/api/ace-music/edit-track/{src}")).json()["prepared"] is True
        assert (await c.get(f"/api/ace-music/edit-track/{own}")).json()["engine_song"] is True
        # its copy outlives the last singer on it, and goes on request
        db.save_voice(src, None, "", 1.0, 9.0, "words")
        assert db.delete_voice(db.list_voices()[0]["id"]) and db.get_voice_song(src) is not None
        assert (await c.delete(f"/api/ace-music/edit-track/{src}")).status_code == 200
        assert db.get_voice_song(src) is None
        assert (await c.delete(f"/api/ace-music/edit-track/{src}")).status_code == 404

    run(body)


# ---------------------------------------------------------------- the filter, the LoRA, the plan

def test_hissyfilter(eng, monkeypatch):
    async def body(c, q):
        _, (p,) = await make(c, {**SONG, "hissyfilter": 0.6})
        assert sessions(eng)[0]["hissyfilter"] == 0.6 == p["hissyfilter"]
        await refused(c, "from 0 to 1", {**SONG, "hissyfilter": 1.5})
        monkeypatch.setattr(features, "ace_music_reason", lambda feature: "filter_missing")
        await refused(c, "weights are not installed", {**SONG, "hissyfilter": 0.6})
        await make(c, {**SONG, "hissyfilter": 0})
        assert "hissyfilter" not in sessions(eng)[1]

    run(body)


def test_dit_lora_starts_the_engine_with_it(eng, am, tmp_path):  # noqa: F811
    _svc, _engines, restarts = am
    path = tmp_path / "warm.safetensors"
    path.write_text("x")
    lora = {"path": str(path), "scale": 0.8}
    with_it = {"dit_lora": str(path), "dit_lora_scale": "0.8"}

    async def body(c, q):
        await make(c, SONG)
        job, (p,) = await make(c, SONG, save={"title": "t", "dit_lora": lora})
        assert job["status"] == "done", job["error"]
        assert restarts == [("ace_music", with_it)] and p["dit_lora"] == {**lora, "name": "warm"}
        assert "dit_lora" not in p["engine_settings"]
        take = json.loads(job["track_ids_json"])[0]
        await make(c, SONG, save={"title": "t", "dit_lora": lora})
        assert len(restarts) == 1, "it runs with it already"
        _, (plain,) = await make(c, SONG)
        assert restarts[1:] == [("ace_music", {})] and "dit_lora" not in plain
        # a retake runs with the LoRA of its take, whatever runs now
        _, (again,) = await make(c, {"retake": {"track_id": take, "seconds": 0.5}})
        assert restarts[2:] == [("ace_music", with_it)] and again["dit_lora"] == p["dit_lora"]
        await refused(c, "keeps the LoRA", {"retake": {"track_id": take, "seconds": 0.5}}, {"title": "t", "dit_lora": lora})
        for bad in (5, {}, {"path": "x.safetensors"}, {**lora, "scale": 0}, {**lora, "scale": 3}):
            await refused(c, "save.dit_lora", SONG, {"title": "t", "dit_lora": bad})
        path.unlink()
        job, _ = await make(c, {"retake": {"track_id": take, "seconds": 0.5}})
        assert job["status"] == "failed" and "any more" in job["error"]

    run(body)
    (spec, *_) = engine_settings.processes_for("ace_music", with_it)
    assert spec.cmd[-4:] == ["--dit-lora", str(path), "--dit-lora-scale", "0.8"]
    assert "--dit-lora" not in engine_settings.processes_for("ace_music")[0].cmd
    assert set(engine_settings.get("ace_music")) == {"loop_depth", "lm"}


def test_the_plan_first(eng, monkeypatch):
    gone: list[str] = []
    monkeypatch.setattr(db, "discard_ace_music_session", gone.append)
    eng.events = [{"seq": 2, "event": "metadata", "metadata": {
        "caption": "A calm piano", "bpm": 92, "keyscale": "N/A", "timesignature": "3/4", "language": "en, ko", "duration": "120"}}]

    async def body(c, q):
        prep = (await c.post("/api/ace-music/plan", json={**SONG, "bpm": 92})).json()
        assert prep["plan"] is None and isinstance(prep["seed"], int)
        done = await settled(c, "plan", prep)
        assert done["status"] == "ready", done
        assert done["plan"] == {"plan_caption": "A calm piano", "bpm": 92.0, "keyscale": None, "timesignature": "3/4",
                                "language": "en", "duration": 120.0}
        assert sessions(eng)[0] == {**SONG, "seed": done["seed"], "bpm": 92, "abc": False, "music": False}
        assert len(gone) == 1
        # the edited plan goes with the song
        plan = {k: v for k, v in done["plan"].items() if v is not None}
        job, (p,) = await make(c, {**SONG, **plan, "plan_caption": "A loud piano", "seed": done["seed"]})
        assert job["status"] == "done", job["error"]
        sent = sessions(eng)[1]
        assert (sent["caption"], sent["plan_caption"], sent["language"]) == ("calm piano", "A loud piano", "en")
        assert p["plan_caption"] == "A loud piano" and p["timesignature"] == "3/4"
        for bad in ({}, {"caption": " "}, {"caption": "x", "seed": "1"}, {"caption": "x", "bpm": "fast"}):
            assert (await c.post("/api/ace-music/plan", json=bad)).status_code == 400
        await refused(c, "plan_caption must describe", {**SONG, "plan_caption": "N/A"})
        await refused(c, "marker", {**SONG, "plan_caption": "x </think>"})
        await refused(c, "language must be", {**SONG, "language": "English"})

    run(body)


def test_cancel_a_plan(eng, monkeypatch):
    eng.finish = False

    async def body(c, q):
        prep = (await c.post("/api/ace-music/plan", json=SONG)).json()
        for _ in range(500):
            if "running" in eng.status.values():
                break
            await asyncio.sleep(0.01)
        r = await c.post("/api/ace-music/plan", json={"caption": "other"})
        assert r.status_code == 409 and "a plan is being written" in r.json()["detail"]
        r = await c.post(f"/api/ace-music/plan/{prep['id']}/cancel")
        assert r.json()["status"] == "cancelled" and list(eng.status.values()) == ["stopped"]

    run(body)


def test_lock_caption_on_either_engine(eng):
    async def body(c, q):
        _, (p,) = await make(c, {**SONG, "lock_caption": True})
        assert sessions(eng)[0]["plan_caption"] == SONG["caption"] and "lock_caption" not in sessions(eng)[0]
        assert p["lock_caption"] is True and "plan_caption" not in p
        job, _ = await make(c, {"caption": "x" * 2100, "lock_caption": True})
        assert job["status"] == "failed" and "must fit 2048" in job["error"]
        eng.version = "0.1.1"
        await make(c, {**SONG, "lock_caption": True})
        assert sessions(eng)[-1]["lock_caption"] is True and "plan_caption" not in sessions(eng)[-1]

    run(body)


# ---------------------------------------------------------------- the events

def test_warnings_and_an_open_plan_do_not_end_a_song(eng, monkeypatch):
    stages = spy_stages(monkeypatch)
    eng.events = [{"seq": 2, "event": "metadata", "metadata": {"duration": "N/A"}},
                  {"seq": 3, "event": "warning", "message": "the music stalled"},
                  {"seq": 4, "event": "error", "message": "tried again"}, {"seq": 5, "event": "retry", "stage": "plan"},
                  {"seq": 6, "event": "stage_handoff", "stage": "audio"}]

    async def body(c, q):
        job, _ = await make(c, SONG)
        assert job["status"] == "done" and not job["error"], job["error"]
        assert "rendering" in stages

    run(body)


# ---------------------------------------------------------------- flags and the database

def test_flags(fresh_db, install, monkeypatch):  # noqa: F811
    def reason(feature: str):
        s = features.snapshot()
        assert s[f"ace_music_{feature}"] is (s[f"ace_music_{feature}_reason"] is None)
        return s[f"ace_music_{feature}_reason"]

    assert {f: reason(f) for f in features.ACE_MUSIC_FEATURES} == {
        **dict.fromkeys(features.ACE_MUSIC_FEATURES), "hissyfilter": "filter_missing"}
    weights = install / "models" / "audio-encoder" / "hissyfilter" / "hissyfilter.safetensors"
    weights.parent.mkdir(parents=True)
    weights.write_text("x")
    assert reason("hissyfilter") is None
    (install / "models" / "audio.cpp" / "htdemucs.gguf").unlink()
    assert reason("style") is None, "a style needs no separation"
    (install / "models" / "lm" / "model.safetensors").unlink()
    assert reason("style") == reason("encode") == "language_model_missing" and reason("edit") is None
    monkeypatch.setattr(features, "_ace_music_audio_backend", lambda: "cpp")
    assert reason("variation") == "backend_unsupported" and reason("remix") is None and reason("plan") is None
    (install / "src" / "pyproject.toml").write_text('version = "0.1.1"\n')
    assert {reason(f) for f in features.ACE_MUSIC_FEATURES} == {"engine_too_old"}
    for feature in features.ACE_MUSIC_FEATURES:
        for why in features._ACE_MUSIC_REASONS:
            assert "{" not in features.ace_music_reason_text(feature, why)


def test_singers_made_before_styles_stay_singers(fresh_db):  # noqa: F811
    d = db.get_db()
    d.execute("DROP TABLE ace_music_voices")
    d.execute("DROP TABLE ace_music_voice_songs")
    d.execute("CREATE TABLE ace_music_voice_songs (track_id INTEGER PRIMARY KEY, song_id TEXT NOT NULL, created_at TEXT NOT NULL)")
    d.execute("CREATE TABLE ace_music_voices (id INTEGER PRIMARY KEY AUTOINCREMENT, track_id INTEGER NOT NULL, req_start REAL,"
              " req_lyrics TEXT NOT NULL DEFAULT '', start REAL NOT NULL, end REAL NOT NULL, lyrics TEXT NOT NULL, used_at TEXT NOT NULL)")
    tid = make_track("s")
    d.execute("INSERT INTO ace_music_voices (track_id, start, end, lyrics, used_at) VALUES (?, 1, 9, 'w', 'x')", (tid,))
    d.commit()
    d.close()
    db._db = None
    try:
        assert [v["track_id"] for v in db.list_voices()] == [tid] and db.list_voices(kind="style") == []
        assert not db.voice_song_encoded(tid)
    except sqlite3.Error as exc:
        raise AssertionError(exc) from exc
    assert gen_queue.number_of(True) is None and gen_queue.number_of("nan") is None
    assert ace_music_options.lora_overrides({}) == {}
