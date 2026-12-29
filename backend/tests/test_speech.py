"""Speech from text (app/speech.py, routes_speech.py). The audio.cpp server is an httpx.MockTransport."""
from __future__ import annotations

import asyncio
import io
import json
import wave

import test_gen_queue  # noqa: F401  (must set REMIQORA_DATA_DIR before anything imports app)
from test_backend_review_dec13 import wait  # noqa: E402
from test_track_covers import fresh_db  # noqa: E402,F401

import httpx  # noqa: E402
import pytest  # noqa: E402
from fastapi import FastAPI  # noqa: E402

from app import db, features, speech, tagging  # noqa: E402
from app.api.routes_speech import router  # noqa: E402
from app.api.routes_tracks import router as tracks_router  # noqa: E402

RATE = 44100
app = FastAPI()
app.include_router(router)
app.include_router(tracks_router)


def wav(seconds: float) -> bytes:
    out = io.BytesIO()
    with wave.open(out, "wb") as w:
        w.setnchannels(1), w.setsampwidth(2), w.setframerate(RATE)
        w.writeframes(b"\x01\x00" * round(RATE * seconds))
    return out.getvalue()


class Fake:
    def __init__(self) -> None:
        self.asked: list[dict] = []
        self.gate: asyncio.Event | None = None
        self.answer = lambda: httpx.Response(200, content=wav(1))

    async def handler(self, req: httpx.Request) -> httpx.Response:
        self.asked.append(json.loads(req.content))
        if self.gate is not None and len(self.asked) > 1:
            await self.gate.wait()
        return self.answer()


@pytest.fixture()
def fake(fresh_db, monkeypatch):
    f = Fake()

    async def up() -> None:
        pass

    monkeypatch.setattr(speech, "_jobs", {})
    monkeypatch.setattr(speech, "reason", lambda: None)
    monkeypatch.setattr(speech.server, "ensure_running", up)
    monkeypatch.setattr(speech, "_client", lambda: httpx.AsyncClient(base_url=speech.BASE_URL, transport=httpx.MockTransport(f.handler)))
    return f


def run(coro_fn):
    async def main():
        async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url="http://test") as c:
            await coro_fn(c)
    asyncio.run(main())


def test_split_keeps_every_word_and_the_limit():
    text = "Раз, два. «Три!» Четыре?\n\nПять… " + "слово " * 100 + "\n—\nконец"
    pieces = speech.split(text, 100)
    assert all(len(p) <= 100 for p, _ in pieces)
    assert " ".join(p for p, _ in pieces).split() == [w for w in text.split() if w != "—"]
    assert pieces[0] == ("Раз, два. «Три!» Четыре?", True) and pieces[-1] == ("конец", True)
    assert speech.split("今日は。明日は！", 4) == [("今日は。", False), ("明日は！", True)]
    assert "".join(p for p, _ in speech.split("あ" * 25, 10)) == "あ" * 25


def test_text_becomes_a_track(fake):
    async def go(c):
        text = "Привет, мир.\n\nВторой абзац."
        r = await c.post("/api/speech", json={"text": text, "voice": "M2", "language": "ru", "speed": 1.2, "seed": 7})
        assert r.status_code == 200, r.text
        await wait(lambda: speech.active() is None)
        job = (await c.get(f"/api/speech/jobs/{r.json()['id']}")).json()
        assert (job["status"], job["progress"], job["chunks_total"]) == ("done", 1.0, 2)
        assert fake.asked[0] == {"model": "supertonic-3", "input": "Привет, мир.", "voice": "M2", "language": "ru", "speed": 1.2,
                                 "seed": 7, "num_inference_steps": 8}
        row = db.get_track(job["track_id"])
        assert (row["model"], row["title"], row["lyrics"], row["seed"]) == ("speech", "Привет, мир.", text, 7)
        assert row["duration_ms"] == pytest.approx(2600, abs=1)
        with wave.open(row["audio_path"]) as w:
            assert w.getframerate() == RATE and w.getnframes() == round(RATE * 2.6)
        tags = tagging.build_tags(row, json.loads(row["params_json"]), "me")
        assert "OpenRAIL" in tags["comment"].replace(" ", "") or "Open RAIL-M" in tags["comment"]
        assert tags["AI_GENERATED"] == "true" and tags["genre"] == "Speech"
        assert len((await c.get("/api/tracks?model=speech")).json()["data"]) == 1
    run(go)


def test_cancel_saves_nothing_and_one_text_at_a_time(fake):
    async def go(c):
        fake.gate = asyncio.Event()
        job = (await c.post("/api/speech", json={"text": "Один.\nДва.\nТри."})).json()
        await wait(lambda: len(fake.asked) == 2)
        assert (await c.post("/api/speech", json={"text": "Ещё."})).status_code == 409
        now = (await c.get("/api/speech")).json()["job"]
        assert now["status"] == "running" and now["progress"] == pytest.approx(1 / 3, abs=0.01)
        assert (await c.post(f"/api/speech/jobs/{job['id']}/cancel")).json()["status"] == "cancelled"
        assert not db.list_tracks(None) and len(fake.asked) == 2
        # stopped before it began
        job = (speech.start({"text": "Раз."}))
        speech.cancel(job)
        await asyncio.sleep(0.05)
        assert job.status == "cancelled" and speech.active() is None
    run(go)


def test_refusals_are_told(fake):
    async def go(c):
        fake.answer = lambda: httpx.Response(500, json={"error": {"message": "Supertonic unicode indexer has no entry for codepoint 128512"}})
        job = (await c.post("/api/speech", json={"text": "Hi \U0001F600"})).json()
        await wait(lambda: speech.active() is None)
        job = (await c.get(f"/api/speech/jobs/{job['id']}")).json()
        assert job["status"] == "failed" and "\U0001F600" in job["error"] and not db.list_tracks(None)
        for bad in ({}, {"text": " "}, {"text": "?!"}, {"text": "a", "voice": "X"}, {"text": "a", "language": "xx"}, {"text": "a", "speed": 9},
                    {"text": "a", "steps": 1.5}, {"text": "a" * 20001}, {"text": "a", "seed": True}, {"text": "a", "path": "x"}, {"text": "a", "voice": []}):
            assert (await c.post("/api/speech", json=bad)).status_code == 400, bad
        assert (await c.get("/api/speech/jobs/nope")).status_code == 404
    run(go)


def test_what_is_missing(monkeypatch, tmp_path):
    server, model = tmp_path / "server.exe", tmp_path / "m.gguf"
    monkeypatch.setattr(speech, "_servers", lambda: [server] if server.exists() else [])
    monkeypatch.setattr(speech, "SPEECH_MODEL_PATH", model)
    assert speech.reason() == "engine_missing"
    server.write_bytes(b"...Supertonic 3...")
    assert speech.reason() == "engine_without_speech"
    server.write_bytes(b"...supertonic.weight_type......")
    assert speech.reason() == "model_missing"
    model.write_bytes(b"x")
    assert speech.flags() == {"speech": True, "speech_reason": None}
    spec = speech.server._spec(server)
    config = json.loads(open(spec.cmd[2], encoding="utf-8").read())
    assert config["backend"] == "cpu" and config["host"] == "127.0.0.1" and spec.env["CUDA_VISIBLE_DEVICES"] == ""
    assert set(speech.flags()) <= set(features.snapshot())
