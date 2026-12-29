"""Songs made online (app/online_music.py, routes_online_music.py). The API is a fake: the client is replaced before
any request, and an address other than the ones it knows fails the test."""
from __future__ import annotations

import asyncio
import json
import logging
import struct

import test_gen_queue  # noqa: F401  (must set REMIQORA_DATA_DIR before anything imports app)
from test_backend_review_dec13 import wait  # noqa: E402
from test_track_covers import fresh_db  # noqa: E402,F401

import httpx  # noqa: E402
import pytest  # noqa: E402
from fastapi import FastAPI  # noqa: E402

from app import db, features, online_music as online, recipes  # noqa: E402
from app.api.routes_online_music import router  # noqa: E402

KEY = "test-key-not-real-123"
SONG = {"style": "synth pop", "lyrics": "[Verse]\nла ла", "duration": 60, "confirm_billing": True}
FLAC = b"fLaC" + struct.pack(">B3s", 0x80, b"\x00\x00\x22") + bytes(10) + ((48000 << 44) | (1 << 41) | (15 << 36) | 48000 * 60).to_bytes(8, "big") + bytes(16)
app = FastAPI()
app.include_router(router)


class Api:
    def __init__(self) -> None:
        self.orders: list[httpx.Request] = []
        self.seen: list[httpx.Request] = []
        self.on_order = lambda n: httpx.Response(200, json={"task_id": f"task-{n}"})
        self.state = lambda: {"status": "succeeded", "result": {"songs": [{"flac_url": "https://files.example/song.flac?sig=1"}], "warnings": ["short"]}}
        self.on_state = None
        self.on_file = lambda: httpx.Response(200, content=FLAC)

    async def handler(self, req: httpx.Request) -> httpx.Response:
        self.seen.append(req)
        if req.url.host == "files.example":
            assert "authorization" not in req.headers
            return self.on_file()
        assert str(req.url).startswith("https://api.acemusic.ai/v1/tasks"), req.url
        if req.headers["authorization"] != f"Bearer {KEY}":
            return httpx.Response(401, json={"error": {"message": f"bad key {req.headers['authorization'][7:]}"}})
        if req.method == "POST":
            self.orders.append(req)
            return self.on_order(len(self.orders))
        if req.url.path == "/v1/tasks":
            return httpx.Response(200, json={"tasks": []})
        return self.on_state() if self.on_state else httpx.Response(200, json=self.state())


@pytest.fixture()
def api(fresh_db, tmp_path, monkeypatch):
    a = Api()
    monkeypatch.setattr(online, "KEYS_FILE", tmp_path / "keys.json")
    monkeypatch.setattr(online, "SWITCH_FILE", tmp_path / "online-music.json")
    monkeypatch.setattr(online, "JOBS_DIR", tmp_path / "online")
    monkeypatch.setattr(online, "_tasks", {})
    monkeypatch.setattr(online, "POLL_S", 0.01)
    monkeypatch.setattr(online, "_client", lambda timeout=30: httpx.AsyncClient(transport=httpx.MockTransport(a.handler)))
    return a


def run(coro_fn):
    async def main():
        async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url="http://test") as c:
            try:
                await coro_fn(c)
            finally:
                await online.shutdown()
    asyncio.run(main())


async def on(c) -> None:
    assert (await c.put("/api/online-music/key", json={"key": KEY})).json() == {"key_set": True, "checked": True}
    assert (await c.put("/api/online-music/settings", json={"enabled": True})).json()["enabled"] is True


async def order(c, **more) -> list[dict]:
    r = await c.post("/api/online-music/songs", json={**SONG, **more})
    assert r.status_code == 200, r.text
    return r.json()["jobs"]


async def until(c, job: dict, *states: str) -> dict:
    await wait(lambda: online.get(job["id"])["status"] in states and job["id"] not in online._tasks, what=str(states))
    return (await c.get(f"/api/online-music/songs/{job['id']}")).json()


def test_off_until_switched_on_with_a_key(api):
    async def go(c):
        info = (await c.get("/api/online-music")).json()
        assert (info["enabled"], info["key_set"], info["estimate"]) == (False, False, None)
        assert features.snapshot()["online_music"] is False
        assert (await c.post("/api/online-music/songs", json=SONG)).status_code == 409
        await c.put("/api/online-music/settings", json={"enabled": True})
        assert (await c.post("/api/online-music/songs", json=SONG)).status_code == 409
        assert not api.seen
        await on(c)
        assert features.snapshot()["online_music"] is True
        assert (await c.request("DELETE", "/api/online-music/key")).json() == {"key_set": False}
        assert KEY not in online.KEYS_FILE.read_text()
    run(go)


def test_the_key_never_comes_out(api, caplog):
    caplog.set_level(logging.DEBUG)

    async def go(c):
        bad = "wrong-key-555-555"
        texts = []
        for body in ({"key": bad}, {"key": "a b c d e f g h"}, {"key": 5}, {"key": [bad]}, {}, [bad]):
            r = await c.put("/api/online-music/key", json=body)
            assert r.status_code == 400
            texts.append(r.text)
        assert not online.key_set()
        await on(c)
        api.state = lambda: {"status": "failed", "error": {"message": "no"}}
        job = (await order(c))[0]
        await until(c, job, "failed")
        api.on_order = lambda n: httpx.Response(400, json={"error": {"message": f"what is {KEY}?"}})
        job = await until(c, (await order(c))[0], "failed")
        assert job["error"] == "what is \u2026?"
        texts += [(await c.get("/api/online-music")).text, *(p.read_text(encoding="utf-8") for p in online.JOBS_DIR.glob("*"))]
        assert online.key_set()
        db.set_setting("opened", "1")
        texts.append("\n".join(db._db.iterdump()))
        assert "opened" in texts[-1] and not any(KEY in t or bad in t for t in texts)
    run(go)
    assert KEY not in caplog.text and "wrong-key" not in caplog.text


def test_a_song_becomes_a_track(api):
    async def go(c):
        await on(c)
        jobs = await order(c, count=2, title="Моя песня")
        assert len(jobs) == 2 and all(j["billed"] is None and "billed to your own" in j["notice"] and j["sent"] == ["style", "lyrics", "duration"] for j in jobs)
        done = [await until(c, j, "done") for j in jobs]
        assert all(j["billed"] is True and j["warnings"] == ["short"] for j in done)
        assert len({r.headers["idempotency-key"] for r in api.orders}) == 2
        assert json.loads(api.orders[0].content) == {"capability": "song_generate", "params": {
            "model": "acemusic1.1-preview", "caption": "synth pop", "formats": ["flac"], "lyrics": "[Verse]\nла ла", "duration_sec": 60}}
        row = db.get_track(done[0]["track_id"])
        assert (row["model"], row["title"], row["duration_ms"]) == ("ace_music_api", "Моя песня", 60000)
        assert json.loads(row["params_json"])["online"] is True
        with pytest.raises(ValueError):
            recipes.build(row)  # no recipe of an online song, so nothing of it can be exported there
        assert (await c.request("DELETE", f"/api/online-music/songs/{jobs[0]['id']}")).json() == {"ok": True}
        assert db.get_track(done[0]["track_id"]) is not None
    run(go)


def test_wrong_requests_are_not_sent(api):
    async def go(c):
        await on(c)
        abc = "X:1\nV: Vocal\nV: Ins\nK:C\nV: Vocal\nCDEF|\nV: Ins\nZ|"
        for bad in ({"confirm_billing": False}, {"confirm_billing": 1}, {"style": ""}, {"style": "x" * 2001}, {"lyrics": "[Verse]"}, {"duration": 29},
                    {"duration": True}, {"count": 5}, {"count": True}, {"model": "other"}, {"model": []}, {"base_url": "https://x"}, {"notes": "CDE"},
                    {"notes": abc, "model": "acemusic1.0"}):
            assert (await c.post("/api/online-music/songs", json={**SONG, **bad})).status_code == 400, bad
        assert not api.orders and not online._all()
        await until(c, (await order(c, notes=abc, instrumental=True, duration=None))[0], "done")
        assert json.loads(api.orders[0].content)["params"] == {"model": "acemusic1.1-preview", "caption": "synth pop", "formats": ["flac"],
                                                              "instrumental": True, "abc": abc}
    run(go)


@pytest.mark.parametrize("lost", ["error", "timeout", "nonsense"])
def test_a_lost_answer_is_not_sent_again_by_itself(api, lost):
    def answer(n):
        if n > 1:
            return httpx.Response(200, json={"task_id": "task-1"})
        if lost == "timeout":
            raise httpx.ReadTimeout("slow")
        return httpx.Response(502) if lost == "error" else httpx.Response(200, content=b"<html>")

    async def go(c):
        await on(c)
        api.on_order = answer
        job = await until(c, (await order(c))[0], "unconfirmed")
        await asyncio.sleep(0.05)
        online.resume_all()
        assert len(api.orders) == 1 and job["billed"] is None and job["can_resume"]
        assert (await c.post(f"/api/online-music/songs/{job['id']}/resume")).status_code == 200
        assert (await until(c, job, "done"))["billed"] is True
        a, b = api.orders
        assert a.content == b.content and a.headers["idempotency-key"] == b.headers["idempotency-key"]
    run(go)


def test_an_old_order_is_never_sent_again(api):
    async def go(c):
        await on(c)
        api.on_order = lambda n: httpx.Response(500)
        job = await until(c, (await order(c))[0], "unconfirmed")
        raw = online._read(job["id"])
        online._save(raw, created=raw["created"] - 24 * 3600)
        assert (await c.post(f"/api/online-music/songs/{job['id']}/resume")).status_code == 409
        assert len(api.orders) == 1 and online.get(job["id"])["can_resume"] is False
    run(go)


def test_not_connected_or_refused_is_not_billed(api):
    async def go(c):
        await on(c)

        def offline(n):
            raise httpx.ConnectError("no route")
        api.on_order = offline
        job = await until(c, (await order(c))[0], "failed")
        assert job["billed"] is False and "nothing was ordered" in job["error"]
        api.on_order = lambda n: httpx.Response(402, json={"error": {"message": "x"}})
        job = await until(c, (await order(c))[0], "failed")
        assert job["billed"] is False and "balance" in job["error"]
        api.on_order = lambda n: httpx.Response(200, json={"task_id": "t"})
        api.state = lambda: {"status": "failed", "error": {"message": "too strange", "retryable": True}}
        job = await until(c, (await order(c))[0], "failed")
        assert job["billed"] is False and job["error"] == "too strange" and len(api.orders) == 3
    run(go)


def test_stop_is_still_billed_and_can_be_fetched(api):
    async def go(c):
        await on(c)
        done, api.state = api.state, lambda: {"status": "running"}
        job = (await order(c))[0]
        await wait(lambda: online.get(job["id"])["status"] == "waiting")
        assert (await c.request("DELETE", f"/api/online-music/songs/{job['id']}")).status_code == 409
        stopped = (await c.post(f"/api/online-music/songs/{job['id']}/stop")).json()
        assert stopped["status"] == "stopped" and stopped["billed"] is True
        api.state = done
        await c.post(f"/api/online-music/songs/{job['id']}/resume")
        await until(c, job, "done")
        assert len(api.orders) == 1
    run(go)


def test_after_a_restart_only_questions_are_asked(api):
    async def go(c):
        await on(c)
        done, api.state = api.state, lambda: {"status": "queued"}
        job = (await order(c))[0]
        await wait(lambda: online.get(job["id"])["status"] == "waiting")
        await online.shutdown()
        lost = dict(online._read(job["id"]), id="a" * 32, status="sending", task_id=None)
        online._save(lost)
        api.state = done
        online.resume_all()
        assert online.get("a" * 32)["status"] == "unconfirmed"
        await until(c, job, "done")
        assert len(api.orders) == 1
        # switched off: nothing is asked
        online._save(online._read(job["id"]), status="waiting")
        await c.put("/api/online-music/settings", json={"enabled": False})
        n = len(api.seen)
        online.resume_all()
        await asyncio.sleep(0.05)
        assert online.get(job["id"])["status"] == "stopped" and len(api.seen) == n
    run(go)


def test_questions_are_repeated_and_links_must_be_safe(api):
    async def go(c):
        await on(c)
        answers = [httpx.Response(503), httpx.Response(429, json={"error": {"retry_after_sec": 0.01}})]
        api.on_state = lambda: answers.pop(0) if answers else httpx.Response(200, json=api.state())
        await until(c, (await order(c))[0], "done")
        for songs in ([{"flac_url": "http://files.example/a"}], [], [{}]):
            api.state = lambda songs=songs: {"status": "succeeded", "result": {"songs": songs}}
            job = await until(c, (await order(c))[0], "stopped")
            assert "unusable link" in job["error"] and job["billed"] is True
        api.state = lambda: {"status": "succeeded", "result": {"songs": [{"flac_url": "https://files.example/a"}]}}
        api.on_file = lambda: httpx.Response(302, headers={"location": "http://127.0.0.1/x"})
        assert "unusable link" in (await until(c, (await order(c))[0], "stopped"))["error"]
    run(go)


@pytest.mark.parametrize("status", [404, 410, 403])
def test_a_link_that_ended_is_asked_for_again(api, status):
    async def go(c):
        await on(c)
        good, api.on_file = api.on_file, lambda: httpx.Response(status)
        job = await until(c, (await order(c))[0], "stopped")
        assert (job["code"], job["billed"], job["can_resume"]) == ("online_file_unavailable", True, True)
        polls = sum(r.url.path == "/v1/tasks/task-1" for r in api.seen)
        api.on_file = good
        await c.post(f"/api/online-music/songs/{job['id']}/resume")
        assert (await until(c, job, "done"))["code"] is None
        assert sum(r.url.path == "/v1/tasks/task-1" for r in api.seen) == polls + 1 and len(api.orders) == 1
    run(go)


def test_a_task_the_service_forgot_is_gone(api):
    async def go(c):
        await on(c)
        api.on_state = lambda: httpx.Response(404)
        job = await until(c, (await order(c))[0], "failed")
        assert "no longer kept" in job["error"] and job["billed"] is True and not job["can_resume"]
    run(go)


OTHER = "other-account-key-1"


def accounts(api) -> dict[str, dict[str, str]]:
    """Every key is an account with tasks and idempotency keys of its own."""
    known: dict[str, dict[str, str]] = {KEY: {}, OTHER: {}}
    first = api.on_order

    async def handler(req: httpx.Request) -> httpx.Response:
        api.seen.append(req)
        if req.url.host == "files.example":
            return api.on_file()
        key = req.headers["authorization"][7:]
        if req.method == "POST":
            api.orders.append(req)
            known[key].setdefault(req.headers["idempotency-key"], f"{key[:5]}-{len(known[key])}")
            return httpx.Response(502) if api.on_order is not first else httpx.Response(200, json={"task_id": known[key][req.headers["idempotency-key"]]})
        task = req.url.path.removeprefix("/v1/tasks").strip("/")
        if task and task not in known[key].values():
            return httpx.Response(404)
        return httpx.Response(200, json=api.state() if task else {"tasks": []})
    api.handler = handler
    return known


async def use(c, key: str) -> None:
    assert (await c.put("/api/online-music/key", json={"key": key})).status_code == 200


def test_another_key_never_orders_again(api):
    async def go(c):
        known, first = accounts(api), api.on_order
        await on(c)
        api.on_order = None
        job = await until(c, (await order(c))[0], "unconfirmed")
        api.on_order = first
        await use(c, OTHER)
        r = await c.post(f"/api/online-music/songs/{job['id']}/resume")
        assert r.status_code == 409 and r.json() == {"detail": "Enter the key this song was ordered with", "code": "online_other_key"}
        assert not known[OTHER] and online.get(job["id"])["can_resume"]
        await use(c, KEY)
        await c.post(f"/api/online-music/songs/{job['id']}/resume")
        await until(c, job, "done")
        assert len(known[KEY]) == 1
    run(go)


def test_a_key_changed_while_a_song_is_made_loses_nothing(api):
    async def go(c):
        accounts(api)
        await on(c)
        done, api.state = api.state, lambda: {"status": "running"}
        job = (await order(c))[0]
        await wait(lambda: online.get(job["id"])["status"] == "waiting")
        await use(c, OTHER)
        job = await until(c, job, "stopped")
        assert (job["code"], job["can_resume"], job["billed"]) == ("online_other_key", True, True)
        # the start of the backend asks nothing with that key either
        online._save(online._read(job["id"]), status="waiting")
        online.resume_all()
        await until(c, job, "stopped")
        assert not any(r.headers["authorization"].endswith(OTHER) and r.url.path != "/v1/tasks" for r in api.seen if "authorization" in r.headers)
        assert KEY not in online._path(job["id"]).read_text(encoding="utf-8")
        await c.request("DELETE", "/api/online-music/key")
        assert online.get(job["id"])["code"] == "online_other_key"
        await use(c, KEY)
        assert online.get(job["id"])["code"] is None
        api.state = done
        await c.post(f"/api/online-music/songs/{job['id']}/resume")
        await until(c, job, "done")
    run(go)


def test_a_key_changed_before_the_order_left(api):
    async def go(c):
        known = accounts(api)
        await on(c)
        job = (online.start(SONG))[0]
        online._write(online.KEYS_FILE, {"acemusic": OTHER})
        job = await until(c, job, "unconfirmed")
        assert (job["code"], job["billed"], job["can_resume"]) == ("online_other_key", False, True)
        assert not api.orders and not known[OTHER]
    run(go)


def test_jobs_without_a_noted_key(api):
    def old(job: dict, **changes) -> dict:
        raw = {k: v for k, v in online._read(job["id"]).items() if k not in ("key_salt", "key_hash", "code")}
        online._write(online._path(job["id"]), {**raw, **changes})
        return raw

    async def go(c):
        accounts(api)
        await on(c)
        done, api.state = api.state, lambda: {"status": "running"}
        job = (await order(c))[0]
        await wait(lambda: online.get(job["id"])["status"] == "waiting")
        await c.post(f"/api/online-music/songs/{job['id']}/stop")
        old(job)
        api.state = done
        await use(c, OTHER)
        await c.post(f"/api/online-music/songs/{job['id']}/resume")
        found = await until(c, job, "stopped")  # not "failed": the 404 may be the key's
        assert found["code"] == "online_other_key" and found["can_resume"]
        await use(c, KEY)
        await c.post(f"/api/online-music/songs/{job['id']}/resume")
        await until(c, job, "done")
        assert online._ordered_with(online._read(job["id"]), KEY) is True
        # an order without an answer is never sent again
        old(job, status="unconfirmed", task_id=None)
        r = await c.post(f"/api/online-music/songs/{job['id']}/resume")
        assert r.status_code == 409 and r.json()["code"] == "online_order_key_unknown"
        found = online.get(job["id"])
        assert (found["code"], found["can_resume"], found["billed"]) == ("online_order_key_unknown", False, None)
        assert len(api.orders) == 1
    run(go)


def test_damaged_job_files_are_skipped_and_kept(api, caplog):
    async def go(c):
        await on(c)
        api.state = lambda: {"status": "running"}
        job = (await order(c))[0]
        await wait(lambda: online.get(job["id"])["status"] == "waiting")
        await online.shutdown()
        whole = online._read(job["id"])
        bad = {}
        for i, text in enumerate(["", "[]", "{", "null", "[" * 100_000, *(json.dumps({**whole, "id": f"{i + 5:032x}", **change}) for i, change in enumerate((
                {"request": None}, {"created": None}, {"created": 10**400}, {"status": []}, {"task_id": 5}, {"warnings": 1}, {"request": {}})))]):
            bad[f"{i:032x}"] = text
        bad["f" * 32] = json.dumps({"id": "f" * 32})
        for name, text in bad.items():
            online._path(name).write_text(text, encoding="utf-8")
        (online.JOBS_DIR / ("e" * 32 + ".json")).mkdir()
        online.resume_all()
        assert [j["id"] for j in (await c.get("/api/online-music")).json()["jobs"]] == [job["id"]]
        assert job["id"] in online._tasks
        assert all(online._path(name).read_text(encoding="utf-8") == text for name, text in bad.items())
        assert "f" * 32 in caplog.text and (await c.get(f"/api/online-music/songs/{'f' * 32}")).status_code == 404
        # one that cannot be written does not hold up the start
        await online.shutdown()
        monkey = online._write
        try:
            online._write = lambda *a: (_ for _ in ()).throw(PermissionError("locked"))
            online.resume_all()
        finally:
            online._write = monkey
    run(go)


def test_the_backend_starts_whatever_the_songs_do(monkeypatch, fresh_db):
    import app.main as main

    async def nothing(*a, **k):
        pass

    def broken():
        raise RuntimeError("broken")
    began = []
    monkeypatch.setattr(main.online_music, "resume_all", broken)
    monkeypatch.setattr(main.ace_music_studio, "sweep", broken)
    monkeypatch.setattr(main.ace_music_loras, "sweep", lambda: None)
    monkeypatch.setattr(main.tagging, "sweep_download_tmp", lambda: 0)
    monkeypatch.setattr(main.tagging, "export_formats", lambda: [])
    monkeypatch.setattr(main.manager, "start_watchdog", lambda: None)
    monkeypatch.setattr(main.manager, "stop_all", nothing)
    monkeypatch.setattr(main.gen_queue, "start", lambda: began.append(1))
    monkeypatch.setattr(main.gen_queue, "stop", nothing)
    for part in (main.ace_music_voice, main.stems, main.sampler, main.speech, main.online_music, main.assistant_server):
        monkeypatch.setattr(part, "shutdown", nothing)

    async def go():
        async with main.lifespan(main.app):
            began.append(2)
    asyncio.run(go())
    assert began == [1, 2]


def test_an_order_that_cannot_be_written_down_leaves_nothing(api, monkeypatch):
    write, written = online._write, []

    def full(path, data):
        if path.parent == online.JOBS_DIR:
            written.append(path)
            if len(written) == 2:
                raise OSError(28, "No space left on device")
        write(path, data)

    async def body(c):
        await on(c)
        monkeypatch.setattr(online, "_write", full)
        r = await c.post("/api/online-music/songs", json={**SONG, "count": 3})
        assert r.status_code == 409 and "Nothing was ordered" in r.json()["detail"]
        assert (await c.get("/api/online-music")).json()["jobs"] == [] and not api.orders

    run(body)
