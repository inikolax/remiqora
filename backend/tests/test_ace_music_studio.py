"""ACE Music's tools for finished songs (app/ace_music_studio.py, lyrics_timing.py, routes_ace_music_studio.py). The
service is a fake; the audio goes through the real ffmpeg when there is one."""
from __future__ import annotations

import array
import json
import math
import re
import shutil
import subprocess
import wave
from pathlib import Path

import test_gen_queue  # noqa: F401  (must set REMIQORA_DATA_DIR before anything imports app)
from test_ace_music_voice import svc  # noqa: E402,F401
from test_backend_review_dec13 import am, run, wait  # noqa: E402,F401
from test_track_covers import fresh_db, make_track  # noqa: E402,F401

import httpx  # noqa: E402
import pytest  # noqa: E402

from app import ace_music_studio as studio  # noqa: E402
from app import ace_music_voice, db, features, gen_queue, lyrics_timing, stems, tagging  # noqa: E402
from app.api.routes_yue2_upload import get_ffmpeg_bin  # noqa: E402

RATE = 48000
SECONDS = 4
needs_ffmpeg = pytest.mark.skipif(get_ffmpeg_bin() is None, reason="ffmpeg is not installed")


def tone(freq: float, level: float) -> list[float]:
    return [level * math.sin(2 * math.pi * freq * i / RATE) for i in range(RATE * SECONDS)]


def write_wav(path: Path, *tones: list[float]) -> bytes:
    data = array.array("h", (round(32767 * sum(v)) for v in zip(*tones) for _ in range(2)))
    path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2), w.setsampwidth(2), w.setframerate(RATE)
        w.writeframes(data.tobytes())
    return path.read_bytes()


def read_audio(path: Path) -> array.array:
    raw = subprocess.run([get_ffmpeg_bin(), "-v", "error", "-i", str(path), "-f", "f32le", "-ar", str(RATE), "-ac", "2", "-"],
                         capture_output=True, check=True).stdout
    return array.array("f", raw)


VOCAL, DRUMS, BASS, OTHER, SUNG = tone(440, 0.2), tone(90, 0.1), tone(60, 0.1), tone(1000, 0.1), tone(660, 0.2)
WORDS = {"language": "Russian", "model": "qwen3-asr", "lines": [{"start": 1.0, "end": 3.0, "text": "снег летит на пальто"}],
         "words": [{"word": w, "start": 1 + k / 2, "end": 1.4 + k / 2} for k, w in enumerate("снег летит на пальто".split())]}
SETS = {"htdemucs": {"vocals": VOCAL, "drums": DRUMS, "bass": BASS, "other": OTHER},
        "bs-roformer": {"vocals": VOCAL, "instrumental": [sum(v) for v in zip(DRUMS, BASS, OTHER)]},
        "htdemucs-6s": {"vocals": VOCAL, "drums": DRUMS, "bass": BASS, "guitar": OTHER, "piano": tone(1000, 0)}}


class Studio:
    """The engine's routes for the tracks of a song; everything else goes to the fake of the other tests."""

    def __init__(self, inner, tmp: Path) -> None:
        self.inner, self.tmp = inner, tmp
        self.songs: dict[str, dict] = {}
        self.posts: list[tuple[str, dict]] = []
        self.uploads = 0
        self.hold = False
        self.fail: str | None = None
        self.scale = 0.5

    async def handler(self, req: httpx.Request) -> httpx.Response:
        path = req.url.path
        body = await req.aread()
        if path == "/api/library/upload":
            self.uploads += 1
            sid = f"{self.uploads:032x}"
            self.songs[sid] = {"status": "none"}
            return httpx.Response(200, json={"id": sid})
        m = re.fullmatch(r"/api/sessions/([0-9a-f]{32})/stems(?:/(.+))?", path)
        if not m:
            return await self.inner(req)
        sid, action = m.groups()
        if sid not in self.songs:
            return httpx.Response(400, json={"error": f"No song {sid}"})
        state, job = self.songs[sid], self.songs[sid].get("job") or {}
        if action and action.endswith(".opus"):
            name = action[:-5]
            tones = SUNG if name == "vocals-soulx-singer" else SETS[state["model"]][name]
            return httpx.Response(200, content=write_wav(self.tmp / "sent.wav", [v * self.scale for v in tones]))
        if action == "references":
            self.posts.append(("references", {"bytes": len(body)}))
            return httpx.Response(200, json={"upload": "ref-1"})
        if req.method == "GET" and action == "vocals/lyrics":
            return httpx.Response(200, json=WORDS)
        if req.method == "POST":
            data = json.loads(body)
            self.posts.append((action or "separate", data))
            if action is None:
                state.clear()
                state.update(status="running", model=data["model"])
            elif action == "cancel":
                (state if state["status"] == "running" else job)["status"] = "cancelled"
            elif action.endswith("/convert"):
                state["job"] = {"kind": "svc", "status": "running", "output": "vocals-soulx-singer", "license": "Apache-2.0"}
            elif action.endswith("/lyrics"):
                state["job"] = {"kind": "asr", "status": "running"}
        elif not self.hold:
            if state["status"] == "running":
                state.update(status="complete", scale=self.scale, license="MIT",
                             stems=[{"name": n, "lyrics": False} for n in SETS[state["model"]]])
            elif job.get("status") == "running":
                job.update(status="failed", error=self.fail) if self.fail else job.update(status="complete")
                if job["kind"] == "svc" and not self.fail:
                    state["stems"].append({"name": "vocals-soulx-singer", "derived": {"from": "vocals"}})
        ok = {"available": True}
        return httpx.Response(200, json={**state, "models": {n: ok for n in SETS}, "tools": {
            "svc": {"soulx-svc": ok, "seed-vc": {"available": False}}, "asr": {"qwen3-asr": ok}}})


@pytest.fixture()
def engine(svc, monkeypatch, tmp_path):  # noqa: F811
    monkeypatch.setattr(features, "ace_music_studio_reason", lambda feature: None)
    monkeypatch.setattr(features, "ace_music_tools", lambda kind: {"svc": ["soulx-svc"], "asr": ["qwen3-asr"], "sep": list(SETS)}[kind])
    fake = Studio(svc.handler, tmp_path)
    monkeypatch.setattr(gen_queue, "_client", httpx.AsyncClient(transport=httpx.MockTransport(fake.handler), timeout=None))
    return fake


def song(title: str, tmp: Path, lyrics: str = "[Verse]\nСнег летит на пальто", params: dict | None = None, abc: Path | None = None) -> int:
    tid = make_track(title)
    path = tmp / f"{title}.wav"
    write_wav(path, VOCAL, DRUMS, BASS, OTHER)
    db.get_db().execute("UPDATE tracks SET audio_path = ?, lyrics = ?, duration_ms = ?, params_json = ?, abc_path = ? WHERE id = ?",
                        (str(path), lyrics, SECONDS * 1000, json.dumps(params or {}), str(abc) if abc else None, tid))
    db.get_db().commit()
    return tid


async def finish(c: httpx.AsyncClient, what: str, body: dict) -> dict:
    r = await c.post(f"/api/ace-music/{what}", json=body)
    assert r.status_code == 200, r.text
    prep = ace_music_voice._preparations[r.json()["id"]]
    await wait(lambda: prep.status in ace_music_voice.ENDED, timeout=60, what=what)
    return (await c.get(f"/api/ace-music/{what}/{prep.id}")).json()


# ---------------------------------------------------------------- the voice of a song

@needs_ffmpeg
def test_a_voice_change_keeps_everything_but_the_vocal(engine, tmp_path):
    abc = tmp_path / "n.abc"
    abc.write_text("X:1\nK:C\nC|", encoding="utf-8")

    async def body(c, q):
        track = song("one", tmp_path, params={"caption": "pop", "session_id": "a" * 32, "ai_part": 1}, abc=abc)
        singer = song("two", tmp_path)
        done = await finish(c, "voice-change", {"track_id": track, "reference": {"track_id": singer}})
        assert done["status"] == "ready", done["error"]
        assert [p for p, _ in engine.posts] == ["separate", "separate", "vocals/convert", "vocals-soulx-singer/delete"]
        convert = engine.posts[2][1]
        assert convert == {"model": "soulx-svc", "reference": {"song": db.get_voice_song(singer), "track": "vocals"}, "pitch_shift": 0}
        row = db.get_track(done["new_track_id"])
        params = json.loads(row["params_json"])
        assert row["model"] == "editor" and row["title"] == "one (two)" and row["lyrics"] == db.get_track(track)["lyrics"]
        assert params["caption"] == "pop" and set(params) == {"caption", "voice_change"} and row["abc_path"]
        change = params["voice_change"]
        assert change["source_track_id"] == track and change["reference"] == {"track_id": singer, "title": "two"}
        assert (change["model"], change["license"], change["separation_model"]) == ("soulx-svc", "Apache-2.0", "htdemucs")
        assert change["accompaniment"] == "original" and change["engine_version"] == "0.4.3"
        got = read_audio(Path(row["audio_path"]))
        assert len(got) == RATE * SECONDS * 2
        want = [sum(v) for v in zip(SUNG, DRUMS, BASS, OTHER)]
        assert max(abs(got[2 * i] - want[i]) for i in range(0, len(want), 7)) < 0.001
        assert not list(studio.WORK_DIR.glob("*"))
        assert "soulx-svc" in tagging.build_tags(row, params, "")["comment"]

        # another try separates nothing again; a passage of the voice is cut and sent; other notes are not kept
        engine.posts.clear()
        done = await finish(c, "voice-change", {"track_id": track, "reference": {"track_id": singer, "start": 0.5}, "pitch_shift": -5,
                                                "title": "mine"})
        assert done["status"] == "ready" and done["reference"] == {"track_id": singer, "start": 0.5, "end": 4.0}
        assert [p for p, _ in engine.posts][:2] == ["references", "vocals/convert"] and engine.uploads == 2
        assert engine.posts[1][1]["reference"] == {"upload": "ref-1"} and engine.posts[1][1]["pitch_shift"] == -5
        assert abs(engine.posts[0][1]["bytes"] - 3.5 * RATE * 4) < 1000
        row = db.get_track(done["new_track_id"])
        assert row["title"] == "mine" and row["abc_path"] is None

    run(body)


@needs_ffmpeg
def test_tracks_that_do_not_line_up_are_added_up_instead(engine, tmp_path):
    async def body(c, q):
        track, singer = song("one", tmp_path), song("two", tmp_path)
        shifted = [v[300:] + v[:300] for v in (VOCAL, DRUMS, BASS, OTHER)]
        write_wav(Path(db.get_track(track)["audio_path"]), *shifted)
        done = await finish(c, "voice-change", {"track_id": track, "reference": {"track_id": singer}})
        row = db.get_track(done["new_track_id"])
        assert json.loads(row["params_json"])["voice_change"]["accompaniment"] == "stems"
        got, want = read_audio(Path(row["audio_path"])), [sum(v) for v in zip(SUNG, DRUMS, BASS, OTHER)]
        assert max(abs(got[2 * i] - want[i]) for i in range(0, len(want), 7)) < 0.001

    run(body)


def test_a_voice_change_that_fails_or_is_cancelled_makes_no_track(engine, tmp_path):
    async def body(c, q):
        track, singer = song("one", tmp_path), song("two", tmp_path)
        ask = {"track_id": track, "reference": {"track_id": singer}}
        engine.fail = "out of memory"
        done = await finish(c, "voice-change", ask)
        assert done["status"] == "error" and "could not change the voice: out of memory" in done["error"]
        engine.fail, engine.hold = None, True
        r = (await c.post("/api/ace-music/voice-change", json=ask)).json()
        prep = ace_music_voice._preparations[r["id"]]
        await wait(lambda: prep.status == "converting", what="the conversion")
        # the same request joins it, another one is refused, the queue does not start
        assert (await c.post("/api/ace-music/voice-change", json=ask)).json()["id"] == prep.id
        r = await c.post("/api/ace-music/words", json={"track_id": track})
        assert r.status_code == 409 and "voice of a song is being changed" in r.json()["detail"]
        assert gen_queue.gpu_borrow.locked()
        r = await c.post(f"/api/ace-music/voice-change/{prep.id}/cancel")
        assert r.json()["status"] == "cancelled" and engine.posts[-1][0] == "cancel"
        assert not gen_queue.gpu_borrow.locked() and len(db.list_tracks()) == 2
        assert not list(studio.WORK_DIR.glob("*"))

    run(body)


def test_requests_are_checked(engine, tmp_path, monkeypatch):
    async def body(c, q):
        track, singer = song("one", tmp_path), song("two", tmp_path)
        ref = {"track_id": singer}

        async def refused(path: str, match: str, body: dict, code: int = 400) -> None:
            r = await c.post(f"/api/ace-music/{path}", json=body)
            assert r.status_code == code and match in r.json()["detail"], r.text

        await refused("voice-change", "must be a track id", {"reference": ref})
        await refused("voice-change", "reference must be", {"track_id": track})
        await refused("voice-change", "another track", {"track_id": track, "reference": {"track_id": track}})
        await refused("voice-change", "at least 3", {"track_id": track, "reference": {**ref, "start": 2}})
        await refused("voice-change", "at least 3", {"track_id": track, "reference": {**ref, "start": 1, "end": 0}})
        await refused("voice-change", "needs reference.start", {"track_id": track, "reference": {**ref, "end": 3}})
        for shift in (1.5, 25, True, "2"):
            await refused("voice-change", "pitch_shift", {"track_id": track, "reference": ref, "pitch_shift": shift})
        await refused("voice-change", "one of: soulx-svc, seed-vc", {"track_id": track, "reference": ref, "model": "htdemucs"})
        await refused("voice-change", "seed-vc is not installed (3121 MB, licence: GPL-3.0)",
                      {"track_id": track, "reference": ref, "model": "seed-vc"}, 409)
        await refused("words", "language must be", {"track_id": track, "language": "xx"})
        await refused("split", "must name", {"track_id": track})
        await refused("split", "NC-4.0", {"track_id": track, "model": "deformer"}, 409)
        monkeypatch.setattr(features, "ace_music_studio_reason", lambda feature: "model_missing")
        await refused("words", "not installed: qwen3-asr, 3.6 GB, Apache-2.0", {"track_id": track}, 409)

    run(body)


# ---------------------------------------------------------------- the words of a song

def test_words_are_kept_until_the_audio_changes(engine, tmp_path):
    async def body(c, q):
        track = song("one", tmp_path)
        url = f"/api/ace-music/words-track/{track}"
        assert (await c.get(url)).status_code == 404
        done = await finish(c, "words", {"track_id": track})
        assert done["status"] == "ready" and done["language"] == "ru"
        assert engine.posts == [("separate", {"model": "htdemucs"}), ("vocals/lyrics", {"model": "qwen3-asr", "language": "Russian"})]
        got = (await c.get(url)).json()
        assert got["heard"][0]["words"][0] == {"word": "снег", "start": 1.0, "end": 1.4}
        assert got["lyrics"]["fits"] and got["lyrics"]["matched"] == 1
        assert got["lyrics"]["lines"][1] == {"line": 1, "text": "Снег летит на пальто", "sung": True, "start": 1.0, "end": 2.9,
                                             "score": 1.0, "state": "matched"}
        assert got["lyrics"]["lines"][0]["state"] == "tag"
        r = await c.get(f"{url}/file?format=lrc")
        assert r.text == "[ti:one]\n[00:01.00]Снег летит на пальто\n[00:02.90]\n" and "one.lrc" in r.headers["content-disposition"]
        r = await c.get(f"{url}/file?format=srt&source=heard")
        assert r.text == "1\n00:00:01,000 --> 00:00:02,900\nснег летит на пальто\n"
        # kept: ready without the engine
        engine.posts.clear()
        assert (await c.post("/api/ace-music/words", json={"track_id": track})).json()["status"] == "ready"
        assert (await c.post("/api/ace-music/words", json={"track_id": track, "language": "ru"})).json()["status"] == "ready"
        assert engine.posts == [] and engine.uploads == 1
        # another file under the same track: not its words, and a new copy for the engine
        write_wav(Path(db.get_track(track)["audio_path"]), DRUMS, tone(300, 0.1))
        with open(db.get_track(track)["audio_path"], "ab") as f:
            f.write(b"\0\0\0\0")
        assert (await c.get(url)).status_code == 404
        assert (await finish(c, "words", {"track_id": track}))["status"] == "ready" and engine.uploads == 2
        db.trash_track(track)
        db.purge_trash()
        assert db.get_words(track) is None and db.get_voice_song(track) is None

    run(body)


def heard_as(text: str, start: float = 0.0, step: float = 0.5) -> list[dict]:
    words = [{"word": w, "start": start + k * step, "end": start + k * step + 0.4} for k, w in enumerate(text.split())]
    return lyrics_timing.heard({"words": words})


def test_alignment():
    lyrics = "[Verse 1]\nWalking down the empty street\n\nNobody knows my name\r\nLost words here (oh)\n[Chorus]\nSing it loud again"
    got = lyrics_timing.align(lyrics, heard_as("walkin down a empty street nobody nose my name sing it loud again"))
    lines = {r["line"]: r for r in got["lines"]}
    assert got["fits"] and got["sung"] == 4 and got["matched"] == 3
    assert [lines[n]["state"] for n in range(7)] == ["tag", "matched", "tag", "matched", "missing", "tag", "matched"]
    assert (lines[1]["start"], lines[1]["end"], lines[3]["start"], lines[6]["start"]) == (0.0, 2.4, 2.5, 4.5)
    # a repeated line takes the words of its own turn
    got = lyrics_timing.align("la luna\nel sol\nla luna", heard_as("la luna el sol la luna"))
    assert [r["start"] for r in got["lines"]] == [0.0, 1.0, 2.0]
    # words of another song give no times
    got = lyrics_timing.align("Completely different text\nabout trains", heard_as("walking down the empty street"))
    assert not got["fits"] and all(r["start"] is None for r in got["lines"])
    # nothing heard, nothing written
    assert lyrics_timing.align("a b", [])["matched"] == 0 and lyrics_timing.align("", [])["lines"] == []


def test_filler_is_dropped_and_files_are_well_formed():
    filler = [{"word": "啊", "start": k * 0.08, "end": k * 0.08 + 0.08} for k in range(40)]
    lines = lyrics_timing.heard({"words": filler + [{"word": "hello", "start": 60.0, "end": 61.0}, {"word": "", "start": 1, "end": 2},
                                                    {"word": "x", "start": "?"}]})
    assert [r["text"] for r in lines] == ["hello"]
    rows = [(59.996, 61.0, "a"), (61.0, 62.0, "b"), (3600.0, 3601.5, "c")]
    assert lyrics_timing.to_lrc(rows) == "[01:00.00]a\n[01:01.00]b\n[01:02.00]\n[60:00.00]c\n[60:01.50]\n"
    assert "3\n01:00:00,000 --> 01:00:01,500\nc\n" in lyrics_timing.to_srt(rows)
    assert [lyrics_timing.guess_language(t) for t in ("[Куплет]\nпривет", "привіт її", "hello", "", "君の名は", "사랑해", "[Припев]\nhello")] \
        == ["ru", None, None, None, "ja", "ko", None]


# ---------------------------------------------------------------- another separation

@needs_ffmpeg
def test_a_split_leaves_the_stems_alone_until_asked(engine, tmp_path, monkeypatch):
    async def body(c, q):
        track = song("one", tmp_path)
        old = tmp_path / "old.wav"
        old.write_bytes(b"x")
        db.update_track_stems(track, {n: str(old) for n in stems.STEM_NAMES})
        done = await finish(c, "split", {"track_id": track, "model": "bs-roformer"})
        assert done["status"] == "ready", done["error"]
        assert (await finish(c, "split", {"track_id": track, "model": "htdemucs-6s"}))["status"] == "ready"
        assert set(json.loads(db.get_track(track)["stems_json"]).values()) == {str(old)}
        got = {s["model"]: s for s in (await c.get(f"/api/ace-music/split-track/{track}")).json()["splits"]}
        assert set(got["bs-roformer"]["stems"]) == {"vocals", "instrumental"} and not got["bs-roformer"]["usable_as_stems"]
        assert got["htdemucs-6s"]["usable_as_stems"] and got["htdemucs-6s"]["license"] == "MIT"
        r = await c.get(got["htdemucs-6s"]["stems"]["guitar"])
        assert r.status_code == 200 and r.content[:4] == b"fLaC"
        assert (await c.get(f"/api/ace-music/split-track/{track}/htdemucs-6s/nope")).status_code == 404
        posts = len(engine.posts)
        assert (await c.post("/api/ace-music/split", json={"track_id": track, "model": "bs-roformer"})).json()["status"] == "ready"
        assert len(engine.posts) == posts

        base = f"/api/ace-music/split-track/{track}"
        assert (await c.post(f"{base}/bs-roformer/use")).status_code == 409
        assert (await c.post(f"{base}/htdemucs/use")).status_code == 404
        # the disk is full half way: the stems there were stay the track's
        move, moved = shutil.move, []

        def full(src, dst, *a, **k):
            moved.append(dst)
            if len(moved) == 2:
                raise OSError(28, "No space left on device")
            return move(src, dst, *a, **k)

        with monkeypatch.context() as m:
            m.setattr(shutil, "move", full)
            r = await c.post(f"{base}/htdemucs-6s/use")
        assert r.status_code == 500 and "keeps those it had" in r.json()["detail"]
        assert set(json.loads(db.get_track(track)["stems_json"]).values()) == {str(old)} and old.is_file()
        assert not list(db.stems_dir(db.get_track(track)["model"], track).iterdir())
        r = await c.post(f"{base}/htdemucs-6s/use")
        assert r.status_code == 200 and set(r.json()["stems"]) == set(stems.STEM_NAMES)
        kept = json.loads(db.get_track(track)["stems_json"])
        assert set(kept) == set(stems.STEM_NAMES)
        other = read_audio(Path(kept["other"]))
        assert max(abs(other[2 * i] - OTHER[i]) for i in range(0, len(OTHER), 7)) < 0.001
        assert (await c.delete(f"{base}/bs-roformer")).status_code == 200 and (await c.delete(f"{base}/bs-roformer")).status_code == 404
        folder = db.splits_dir(db.get_track(track)["model"], track)
        assert folder.is_dir()
        db.trash_track(track)
        db.purge_trash()
        assert not folder.exists() and db.list_splits(track) == []

    run(body)


@needs_ffmpeg
def test_a_split_made_again_while_a_part_is_open(engine, tmp_path):
    async def body(c, q):
        track = song("one", tmp_path)
        assert (await finish(c, "split", {"track_id": track, "model": "htdemucs-6s"}))["status"] == "ready"
        assert (await finish(c, "split", {"track_id": track, "model": "htdemucs"}))["status"] == "ready"
        old = studio._row_files(db.get_split(track, "htdemucs"))
        with open(old["vocals"], "rb"):
            again = await finish(c, "split", {"track_id": track, "model": "htdemucs", "force": True})
            assert again["status"] == "ready", again["error"]
            files = studio._row_files(db.get_split(track, "htdemucs"))
            assert set(files) == set(old) and files["vocals"].parent != old["vocals"].parent
            assert all(p.parent.parent == db.splits_dir(db.get_track(track)["model"], track) for p in files.values())
        # what was open then goes with the next one, and the other model's parts stay
        assert (await finish(c, "split", {"track_id": track, "model": "htdemucs", "force": True}))["status"] == "ready"
        kept = {studio._row_files(db.get_split(track, m))["vocals"].parent for m in ("htdemucs", "htdemucs-6s")}
        assert set(db.splits_dir(db.get_track(track)["model"], track).iterdir()) == kept
        assert not list(studio.WORK_DIR.iterdir())
    run(body)


def test_working_folders_of_a_forced_close_are_swept(monkeypatch, tmp_path):
    monkeypatch.setattr(studio, "WORK_DIR", tmp_path / "tmp" / "studio")
    assert studio.sweep() == 0
    left = [Path(studio._work(kind)) for kind in ("voice-change", "split", "stems", "level")]
    for folder in left:
        (folder / "a.wav").write_bytes(b"x")
    others = [tmp_path / "split-abcdefgh", tmp_path / "files" / "splits" / "1" / "htdemucs.0123abcd",
              studio.WORK_DIR / "split-mine", studio.WORK_DIR / "other-abcdefgh"]
    for folder in others:
        folder.mkdir(parents=True)
    (studio.WORK_DIR / "stems-abcdefgh").write_text("a file")
    assert studio.sweep() == 4 and not any(f.exists() for f in left)
    assert all(f.is_dir() for f in others) and (studio.WORK_DIR / "stems-abcdefgh").is_file()


# ---------------------------------------------------------------- the flags

def test_flags_say_what_is_missing(monkeypatch, tmp_path):
    installed: dict[str, list[str]] = {"svc": [], "asr": [], "sep": []}
    monkeypatch.setattr(features, "has_ace_music", lambda: True)
    monkeypatch.setattr(features, "ace_music_version", lambda: (0, 4, 3))
    monkeypatch.setattr(features, "_ace_music_has_audiocpp", lambda: True)
    monkeypatch.setattr(features, "ace_music_tools", lambda kind: installed[kind])
    reasons = lambda: [features.ace_music_studio_reason(f) for f in ("voice_change", "words", "split")]  # noqa: E731
    assert reasons() == ["model_missing"] * 3
    installed.update(svc=["soulx-svc"], asr=["qwen3-asr-small"])
    assert reasons() == ["separator_missing", "separator_missing", "model_missing"]
    assert "htdemucs, 62 MB, MIT" in features.ace_music_studio_reason_text("words", "separator_missing")
    installed["sep"] = ["htdemucs"]
    assert reasons() == [None] * 3
    flags = features._ace_music_flags()
    assert flags["ace_music_split"] is True and flags["ace_music_words_reason"] is None
    models = {m["id"]: m for m in features.ace_music_studio_models()}
    assert [n for n, m in models.items() if m["default"]] == ["soulx-svc", "qwen3-asr", "htdemucs"]
    assert models["deformer"]["noncommercial"] and models["bs-roformer-sw"]["unclear"] and not models["seed-vc"]["installed"]
    monkeypatch.setattr(features, "_ace_music_has_audiocpp", lambda: False)
    assert reasons() == ["audiocpp_missing"] * 3
    monkeypatch.setattr(features, "ace_music_version", lambda: (0, 1, 1))
    assert reasons() == ["engine_too_old"] * 3
    for reason in features._ACE_MUSIC_STUDIO_REASONS:
        assert "{" not in features.ace_music_studio_reason_text("split", reason)
