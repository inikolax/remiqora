"""Fixes from the Dec 13 2026 backend review: an ACE Music take cancelled while the service still has it queued, bounded
SheetSage2 calls, ACE Music session folders of purged takes, retakes after ACE Music's settings changed (and the `lm`
that no longer switches by itself), ACE-Step back on its saved DiT, notes to MIDI against the engine restore, the
pause route on a transport error, and vLLM found in a POSIX venv.

Same fixtures as test_review_fixes.py (imported, so the data dir is set up the same way). Engines are httpx
MockTransport fakes and the orchestrator's switch_to / restart are fakes: no engine process is started, and the ACE
Music library is a temp folder (ace_music_sessions.LIBRARY_DIR), never the real one.
"""
from __future__ import annotations

import asyncio
import json
import re
import sys
import uuid
from pathlib import Path

import test_gen_queue  # noqa: F401  (must set REMIQORA_DATA_DIR before anything imports app)
from test_gen_queue import ACE, ACE_MUSIC, YUE, FakeEngines  # noqa: E402
from test_track_covers import client, fresh_db, make_app, make_track  # noqa: E402,F401

import httpx  # noqa: E402
import pytest  # noqa: E402
from fastapi import FastAPI  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from app import ace_music_sessions, config, db, engine_settings, features, gen_queue, midi  # noqa: E402
from app.api import routes_engines, routes_midi  # noqa: E402
from app.orchestrator.manager import manager  # noqa: E402
from app.orchestrator.state import ModelStatus  # noqa: E402


def new_sid() -> str:
    return uuid.uuid4().hex


class FakeAceMusic:
    """The ACE Music service's session API, as far as the queue uses it. A song waits "queued" while `hold` is set
    (the service's stop only notes a waiting song), then runs; a stop while it runs ends it as "stopped"; with
    `finish` it completes after running once. With `version` 0.4.3 it also has the routes a singer by reference needs
    (upload, stems, lyrics, reference) and an edited track (song, encode); `events` are sent with a song's first
    answer; `calls` lists the ones used, `stems_hold` keeps a separation running."""

    def __init__(self) -> None:
        self.status: dict[str, str] = {}
        self.options: dict[str, dict] = {}
        self.stops: list[tuple[str, str]] = []
        self.posts: list[tuple[str, dict]] = []
        self.hold = False
        self.finish = True
        self.retake_error: str | None = None
        self.song_options = {"loop_depth": 2, "flash_precision": "4-bit"}
        self.version = "0.1.1"
        self.calls: list[str] = []
        self.uploads: list[tuple[str, bytes]] = []
        self.library: dict[str, dict] = {}  # song id -> {"state": the stems' state, "clips": the reference's}
        self.references: list[tuple[str, dict]] = []
        self.stems_hold = False
        self.asr = True
        self.heard = "recognised words"
        self.scores = 0
        self.events: list[dict] = []
        self.described: list[tuple[str, dict]] = []

    def _new(self, options: dict) -> dict:
        sid = new_sid()
        self.status[sid] = "queued"
        self.options[sid] = dict(options)
        return {"id": sid, "status": "queued", "options": dict(options)}

    def _voice_routes(self, req: httpx.Request, path: str, body: bytes) -> httpx.Response | None:
        """The 0.4.3 routes behind a singer by reference; None for the others."""
        if path == "/api/library/upload":
            sid = new_sid()
            self.uploads.append((req.headers.get("X-Filename", ""), body))
            self.library[sid] = {"state": {"status": "none"}, "clips": {}}
            self.calls.append("upload")
            return httpx.Response(200, json={"id": sid, "status": "complete"})
        m = re.fullmatch(r"/api/sessions/([0-9a-f]{32})/(stems(?:/cancel|/vocals/lyrics)?|reference|song|encode)", path)
        if req.method == "GET" and path.rsplit("/", 1)[-1] in self.library:
            song = self.library[path.rsplit("/", 1)[-1]]
            self.calls.append("look")
            return httpx.Response(200, json={"status": "complete", "song": {"encoded": True} if song.get("encoded") else {}})
        if not m:
            return None
        sid, action = m.groups()
        if sid not in self.library:
            return httpx.Response(400, json={"error": f"No song {sid}"})
        state, clips = self.library[sid]["state"], self.library[sid]["clips"]
        if action == "song":
            self.described.append((sid, json.loads(body)))
            return httpx.Response(200, json={"id": sid})
        if action == "encode":
            self.calls.append("encode")
            self.library[sid]["encoded"] = True
            return httpx.Response(200, json={"seconds": 1.0})
        if action == "reference":
            if req.method == "GET":
                self.calls.append("check")
                return httpx.Response(200, json=clips)
            data = json.loads(body)
            self.references.append((sid, data))
            self.calls.append("reference")
            if data["kind"] == "style":
                start = data.get("start", 40.0)
                clips["style"] = {"start": start, "end": start + 20.0, "seconds": 20.0}
                return httpx.Response(200, json=clips)
            stems = state.get("stems") or []
            if not stems:
                return httpx.Response(400, json={"error": "Separate this song first: its vocal track is the voice"})
            words = data.get("lyrics") or (self.heard if stems[0]["lyrics"] else "")
            if not words:
                return httpx.Response(400, json={"error": "Give the words sung from 1.0 to 9.0 seconds: the voice needs them"})
            start = data.get("start", 12.32)
            clips["voice"] = {"start": start, "end": start + 18.0, "lyrics": words, "seconds": 9.5}
            return httpx.Response(200, json=clips)
        if action == "stems/cancel":
            self.calls.append("cancel")
            state["status"] = "cancelled"
            return httpx.Response(200, json={"cancelled": True})
        if action == "stems/vocals/lyrics" and req.method == "GET":
            return httpx.Response(200, json={"language": self.heard_in, "model": "qwen3-asr", "lines": []})
        if action == "stems/vocals/lyrics":
            self.heard_in = json.loads(body).get("language") or "English"
            self.calls.append("asr")
            self.asr_asked = json.loads(body)
            state["job"] = {"kind": "asr", "track": "vocals", "status": "running"}
        elif req.method == "POST":
            assert json.loads(body) == {"model": "htdemucs"}
            self.calls.append("separate")
            state.clear()
            state.update(status="running")
        elif state.get("status") == "running" and not self.stems_hold:
            # the poll after the one that saw it run finds it done
            if state.pop("progress", None) is None:
                state["progress"] = {"fraction": 0.5}
            else:
                state.update(status="complete", stems=[{"name": "drums", "lyrics": False}, {"name": "vocals", "lyrics": False}][::-1])
        elif (state.get("job") or {}).get("status") == "running":
            state["job"]["status"] = "complete"
            state["stems"][0]["lyrics"] = True
        return httpx.Response(200, json={
            **state, "models": {"htdemucs": {"available": True}},
            "tools": {"asr": {"qwen3-asr": {"available": True}} if self.asr else {}}})

    async def handler(self, req: httpx.Request) -> httpx.Response:
        body = await req.aread()
        path = req.url.path
        if path == "/api/info":
            return httpx.Response(200, json={"readiness": "ready"})
        if path == "/api/sessions" and req.method == "POST":
            self.posts.append((path, json.loads(body)))
            return httpx.Response(200, json=self._new(self.song_options))
        if path == "/api/identity":
            return httpx.Response(200, json={"service": "acemusic", "version": self.version})
        if self.version != "0.1.1" and (answer := self._voice_routes(req, path, body)) is not None:
            return answer
        m = re.fullmatch(r"/api/sessions/([0-9a-z-]+)(?:/(\w+))?", path)
        if not m:
            return httpx.Response(404, json={"error": f"no route {path}"})
        sid, action = m.group(1), m.group(2) or ""
        if action == "retake":
            self.posts.append((path, json.loads(body)))
            if self.retake_error:
                return httpx.Response(400, json={"error": self.retake_error})
            return httpx.Response(200, json=self._new(self.options.get(sid) or self.song_options))
        if sid not in self.status and action != "":
            return httpx.Response(404, json={"error": f"No song {sid}"})
        if action == "events":
            st = self.status[sid]
            if st == "queued" and not self.hold:
                st = self.status[sid] = "running"
            elif st == "running" and self.finish:
                st = self.status[sid] = "complete"
            return httpx.Response(200, json={"events": [{"seq": 1, "event": "status", "samples": 48000}, *self.events], "status": st})
        if action == "stop":
            self.stops.append((sid, self.status[sid]))
            if self.status[sid] == "running":
                self.status[sid] = "stopped"
            return httpx.Response(200, json={"id": sid})
        if action == "score":
            self.scores += 1
        if action == "flac":
            return httpx.Response(200, content=b"fLaC fake")
        if action == "" and req.method == "GET":
            if sid not in self.options:
                return httpx.Response(404, json={"error": f"No song {sid}"})
            return httpx.Response(200, json={"id": sid, "status": self.status.get(sid, "complete"), "options": self.options[sid]})
        return httpx.Response(404, json={"error": f"no route {req.method} {path}"})


@pytest.fixture()
def am(fresh_db, monkeypatch):
    """ACE Music (and ACE-Step, YuE2) behind fakes; the manager's start/restart only record what they were asked."""
    svc, engines = FakeAceMusic(), FakeEngines()
    restarts: list[tuple[str, dict]] = []

    async def handler(req: httpx.Request) -> httpx.Response:
        if str(req.url).startswith(ACE_MUSIC):
            return await svc.handler(req)
        return await engines.handler(req)

    def started(model_id: str, overrides: dict | None) -> None:
        for mid, rs in manager.state.models.items():
            if mid != model_id and rs.status == ModelStatus.RUNNING:
                rs.status = ModelStatus.STOPPED
        manager.state.models[model_id].status = ModelStatus.RUNNING
        manager.state.active_model = model_id
        if model_id in engine_settings.DEFAULTS:
            manager.started_settings[model_id] = engine_settings.get(model_id)
        manager.started_overrides[model_id] = dict(overrides or {})

    async def fake_switch_to(model_id: str, overrides: dict | None = None) -> None:
        if manager.state.models[model_id].status != ModelStatus.RUNNING:
            started(model_id, overrides)

    async def fake_restart(model_id: str, overrides: dict) -> None:
        restarts.append((model_id, overrides))
        started(model_id, overrides)

    monkeypatch.setattr(manager, "switch_to", fake_switch_to)
    monkeypatch.setattr(manager, "restart", fake_restart)
    monkeypatch.setattr(manager, "started_settings", {})
    monkeypatch.setattr(manager, "started_overrides", {})
    for name in ("has_ace_music", "has_yue2", "has_ace_step"):
        monkeypatch.setattr(features, name, lambda: True)
    monkeypatch.setattr(features, "ace_music_runtimes", lambda: ["transformers-bf16", "vllm-int4", "vllm-bf16"])
    monkeypatch.setattr(engine_settings, "ace_checkpoint_ready", lambda name: True)
    for name in ("ACE_MUSIC_POLL_S", "ACE_POLL_S"):
        monkeypatch.setattr(gen_queue, name, 0.01)
    monkeypatch.setattr(gen_queue, "_client", httpx.AsyncClient(transport=httpx.MockTransport(handler), timeout=None))
    for rs in manager.state.models.values():
        rs.status = ModelStatus.STOPPED
    manager.state.active_model = None
    yield svc, engines, restarts
    for rs in manager.state.models.values():
        rs.status = ModelStatus.STOPPED
    manager.state.active_model = None


def run(coro_fn):
    async def main():
        q = gen_queue.queue
        try:
            async with httpx.AsyncClient(transport=httpx.ASGITransport(app=make_app()), base_url="http://test") as c:
                q.start()
                await coro_fn(c, q)
        finally:
            await q.stop()
            await gen_queue._client.aclose()
    asyncio.run(main())


async def submit(c: httpx.AsyncClient, engine: str, request: dict, save: dict | None = None) -> int:
    spec = {"engine": engine, "batch": [{"request": request, "takes": 1, "save": save or {"title": "t"}}]}
    r = await c.post("/api/jobs", data={"spec": json.dumps(spec)})
    assert r.status_code == 200, r.text
    return r.json()["jobs"][0]["id"]


async def wait(pred, timeout: float = 5.0, what: str = "condition") -> None:
    end = asyncio.get_running_loop().time() + timeout
    while not pred():
        if asyncio.get_running_loop().time() > end:
            raise AssertionError(f"timed out waiting for {what}")
        await asyncio.sleep(0.01)


def finished(jid: int) -> bool:
    return db.get_job(jid)["status"] in db.JOB_FINISHED


# ---------------------------------------------------------------- 1: cancel while the service has the song queued

def test_ace_music_cancel_while_queued_stops_it_once_it_runs(am):
    svc, _engines, _restarts = am
    svc.hold, svc.finish = True, False

    async def body(c, q):
        jid = await submit(c, "ace_music", {"caption": "calm piano"})
        await wait(lambda: q.current is not None and q.current.engine_task_id, what="the song submitted")
        sid = q.current.engine_task_id
        await q.cancel(jid)
        await asyncio.sleep(0.1)
        # the service only noted the stop: the take keeps waiting for the song instead of ending over it
        assert not finished(jid) and db.get_job(jid)["stage"] == "cancelling"
        assert svc.stops and all(st == "queued" for _, st in svc.stops)
        svc.hold = False  # the service starts the song anyway
        await wait(lambda: finished(jid), what="the cancelled take")
        assert db.get_job(jid)["status"] == "cancelled"
        assert (sid, "running") in svc.stops, "stopped again once it ran"
        assert svc.status[sid] == "stopped"
        assert json.loads(db.get_job(jid)["track_ids_json"] or "[]") == []

    run(body)


def test_ace_music_cancel_wait_is_bounded(am, monkeypatch):
    svc, _engines, _restarts = am
    svc.hold, svc.finish = True, False
    monkeypatch.setattr(gen_queue, "ACE_MUSIC_CANCEL_WAIT_S", 0.2)

    async def body(c, q):
        jid = await submit(c, "ace_music", {"caption": "calm piano"})
        await wait(lambda: q.current is not None and q.current.engine_task_id, what="the song submitted")
        await q.cancel(jid)
        await wait(lambda: finished(jid), what="the cancelled take")
        assert db.get_job(jid)["status"] == "cancelled"

    run(body)


# ---------------------------------------------------------------- 2: bounded SheetSage2 calls

def test_sheetsage_run_timeout_releases_the_borrow(am, monkeypatch, tmp_path):
    monkeypatch.setattr(gen_queue, "SHEETSAGE_RUN_S", 0.2)
    monkeypatch.setattr(gen_queue, "yue2_specs", lambda: {"sheetsage2": {"id": "ss2", "path": "p", "family": "f", "task": "t", "mode": "m"}})

    async def no_wav(src, dst):
        return None

    monkeypatch.setattr(gen_queue, "_to_wav", no_wav)
    calls: list[str] = []

    async def handler(req: httpx.Request) -> httpx.Response:
        calls.append(req.url.path)
        if req.url.path == "/v1/tasks/run":
            await asyncio.sleep(30)  # a hung audio.cpp call
        return httpx.Response(200, json={"ok": True})

    async def main():
        gen_queue._client = httpx.AsyncClient(transport=httpx.MockTransport(handler), timeout=None)
        try:
            with pytest.raises(gen_queue.SheetSageTimeout, match="did not write the notes"):
                async with gen_queue.gpu_borrow:
                    await gen_queue.sheetsage_transcribe(tmp_path / "a.mp3", tmp_path / "a.wav")
            assert not gen_queue.gpu_borrow.locked()
            assert calls == ["/v1/models/load", "/v1/tasks/run", "/v1/models/unload"], calls
        finally:
            await gen_queue._client.aclose()

    asyncio.run(asyncio.wait_for(main(), 10))


def test_transcribe_route_says_504_on_timeout(am, monkeypatch):
    async def slow(audio, wav):
        raise gen_queue.SheetSageTimeout("YuE2's server did not write the notes within 10 minutes")

    monkeypatch.setattr(gen_queue, "sheetsage_transcribe", slow)
    app = FastAPI()
    app.include_router(routes_engines.router)
    with TestClient(app) as c:
        r = c.post("/api/engines/ace_music/transcribe", files={"file": ("a.mp3", b"ID3 x", "audio/mpeg")})
    assert r.status_code == 504 and "within 10 minutes" in r.json()["detail"]
    assert not gen_queue.gpu_borrow.locked()


# ---------------------------------------------------------------- 3: session folders of purged takes

@pytest.fixture()
def library(tmp_path, monkeypatch):
    lib = tmp_path / "acemusic-library"
    (lib / "versions").mkdir(parents=True)
    monkeypatch.setattr(ace_music_sessions, "LIBRARY_DIR", lib)
    monkeypatch.setattr(db, "SCORES_DIR", tmp_path / "scores")
    manager.state.models["ace_music"].status = ModelStatus.STOPPED
    yield lib
    manager.state.models["ace_music"].status = ModelStatus.STOPPED


def session(lib: Path, sid: str | None = None) -> Path:
    d = lib / "versions" / (sid or new_sid())
    d.mkdir()
    (d / "session.json").write_text("{}", encoding="utf-8")
    (d / "checkpoint.bin").write_bytes(b"x" * 64)
    return d


def test_purge_removes_a_session_only_when_no_track_names_it(fresh_db, library):
    shared, own, outside = session(library), session(library), session(library)
    a = make_track("a", {"session_id": shared.name}, model="ace_music")
    b = make_track("b", {"session_id": shared.name}, model="ace_music")
    c = make_track("c", {"session_id": own.name}, model="ace_music")
    db.SCORES_DIR.mkdir()
    score = db.SCORES_DIR / f"track_{a}.abc"
    score.write_text("X:1\n", encoding="utf-8")

    assert db.delete_track(a)
    assert shared.is_dir(), "b still names it"
    assert not score.exists(), "the track's own cached transcription goes with it"
    db.trash_track(b)
    db.purge_trash(older_than_days=10_000)  # nothing old enough: b stays in the trash
    assert shared.is_dir(), "a track in the trash still names it (it can be restored)"
    assert db.purge_trash() == 1
    assert not shared.exists()
    assert own.is_dir() and outside.is_dir(), "other sessions, and the ones made outside Remiqora, stay"
    assert db.delete_track(c) and not own.exists()
    assert outside.is_dir() and db.list_pending_deletions() == []


def test_purge_never_leaves_the_versions_folder(fresh_db, library, tmp_path):
    victim = tmp_path / "victim"
    victim.mkdir()
    (victim / "session.json").write_text("{}", encoding="utf-8")
    not_a_session = library / "versions" / ("f" * 32)
    not_a_session.mkdir()  # no session.json: not the service's
    ids = ["../victim", str(victim), "..\\victim", "F" * 32, "f" * 32, "", None, 5]
    tracks = [make_track(str(i), {"session_id": sid}, model="ace_music") for i, sid in enumerate(ids)]
    for t in tracks:
        db.delete_track(t)
    assert victim.is_dir() and not_a_session.is_dir()
    # a yue2 track that happens to carry a session id is not ACE Music's
    s = session(library)
    db.delete_track(make_track("y", {"session_id": s.name}, model="yue2"))
    assert s.is_dir()


def test_session_removal_waits_while_the_engine_runs(fresh_db, library):
    s = session(library)
    t = make_track("a", {"session_id": s.name}, model="ace_music")
    manager.state.models["ace_music"].status = ModelStatus.RUNNING
    assert db.delete_track(t)
    assert s.is_dir() and [r["path"] for r in db.list_pending_deletions()] == [str(s)]
    assert db.retry_pending_deletions() == (0, 1), "still running: it waits"
    assert s.is_dir()
    manager.state.models["ace_music"].status = ModelStatus.STOPPED
    assert db.retry_pending_deletions() == (1, 0)
    assert not s.exists() and db.list_pending_deletions() == []


def test_session_removal_waits_while_another_service_holds_the_library(fresh_db, library):
    s = session(library)
    t = make_track("a", {"session_id": s.name}, model="ace_music")
    lock = library / "service.lock"
    lock.write_bytes(b"")
    with open(lock, "r+b") as held:
        if sys.platform == "win32":
            import ctypes
            import msvcrt
            from ctypes import wintypes

            class OVERLAPPED(ctypes.Structure):
                _fields_ = [("Internal", ctypes.c_void_p), ("InternalHigh", ctypes.c_void_p), ("Offset", wintypes.DWORD),
                            ("OffsetHigh", wintypes.DWORD), ("hEvent", wintypes.HANDLE)]

            # what the service does (Rust try_lock_exclusive): LockFileEx over the whole file
            k32 = ctypes.WinDLL("kernel32", use_last_error=True)
            k32.LockFileEx.argtypes = [wintypes.HANDLE, wintypes.DWORD, wintypes.DWORD, wintypes.DWORD, wintypes.DWORD,
                                       ctypes.POINTER(OVERLAPPED)]
            k32.UnlockFileEx.argtypes = [wintypes.HANDLE, wintypes.DWORD, wintypes.DWORD, wintypes.DWORD, ctypes.POINTER(OVERLAPPED)]
            handle = wintypes.HANDLE(msvcrt.get_osfhandle(held.fileno()))
            ov = OVERLAPPED()
            assert k32.LockFileEx(handle, 0x2 | 0x1, 0, 0xFFFFFFFF, 0xFFFFFFFF, ctypes.byref(ov))
            unlock = lambda: k32.UnlockFileEx(handle, 0, 0xFFFFFFFF, 0xFFFFFFFF, ctypes.byref(OVERLAPPED()))  # noqa: E731
        else:
            import fcntl

            fcntl.flock(held.fileno(), fcntl.LOCK_EX | fcntl.LOCK_NB)
            unlock = lambda: fcntl.flock(held.fileno(), fcntl.LOCK_UN)  # noqa: E731
        assert ace_music_sessions.library_in_use()
        assert db.delete_track(t)
        assert s.is_dir() and db.retry_pending_deletions() == (0, 1)
        unlock()
    assert not ace_music_sessions.library_in_use()
    assert db.retry_pending_deletions() == (1, 0) and not s.exists()


# ---------------------------------------------------------------- 4: retakes after ACE Music's settings changed

def test_retake_needs_and_overrides(fresh_db, monkeypatch):
    rt = ["transformers-bf16", "vllm-int4", "vllm-bf16"]
    needs = gen_queue.ace_music_retake_needs
    # the running BF16 runtime is kept for a BF16 take, whichever BF16 it is
    assert needs({"loop_depth": 2, "flash_precision": "BF16"}, {"loop_depth": "2", "lm": "vllm-bf16"}, rt) == {"loop_depth": "2", "lm": "vllm-bf16"}
    assert needs({"loop_depth": "3", "lm": "transformers-bf16"}, {"loop_depth": "2", "lm": "vllm-int4"}, rt) == {"loop_depth": "3", "lm": "transformers-bf16"}
    assert needs({"flash_precision": "4-bit"}, {"loop_depth": "1", "lm": "transformers-bf16"}, rt) == {"loop_depth": "2", "lm": "vllm-int4"}
    assert needs({}, {"loop_depth": "2", "lm": "vllm-int4"}, rt) == {"loop_depth": "2"}
    with pytest.raises(gen_queue.JobError, match="FP8.*cannot run here"):
        needs({"flash_precision": "FP8"}, {"lm": "vllm-int4"}, rt)
    engine_settings.save("ace_music", {"loop_depth": "2", "lm": "vllm-int4"})
    monkeypatch.setattr(features, "ace_music_runtimes", lambda: rt)
    over = gen_queue.ace_music_overrides
    assert over({"loop_depth": "2", "lm": "vllm-int4"}, {"loop_depth": "2", "lm": "vllm-int4"}) is None
    assert over({"loop_depth": "3", "lm": "vllm-int4"}, {"loop_depth": "2", "lm": "vllm-int4"}) == {"loop_depth": "3"}
    assert over({"loop_depth": "2", "lm": "vllm-int4"}, {"loop_depth": "3", "lm": "transformers-bf16"}) == {}
    plain = gen_queue.ace_music_plain_error
    assert "set Loop depth back to 2" in plain("Set the core loop depth to 2 before resuming this version")
    assert "pick Transformers BF16" in plain("Initialize the model at BF16 before resuming this version")
    assert plain("something else") == "something else"


def test_retake_restarts_with_the_source_settings_then_back(am):
    svc, _engines, restarts = am
    engine_settings.save("ace_music", {"loop_depth": "2", "lm": "vllm-int4"})

    async def body(c, q):
        # a take made with loop depth 3 on Transformers BF16, before the user changed both
        src_sid = new_sid()
        svc.options[src_sid] = {"loop_depth": 3, "flash_precision": "BF16"}
        svc.status[src_sid] = "complete"
        src = make_track("src", {"session_id": src_sid, "caption": "calm", "engine_settings": {
            "loop_depth": "3", "lm": "transformers-bf16", "flash_precision": "BF16"}}, model="ace_music")
        # ACE Music runs on the saved settings now
        jid = await submit(c, "ace_music", {"caption": "warm up"})
        await wait(lambda: finished(jid), what="first take")
        assert db.get_job(jid)["status"] == "done", db.get_job(jid)["error"]
        assert restarts == []
        made = db.get_track(json.loads(db.get_job(jid)["track_ids_json"])[0])
        assert json.loads(made["params_json"])["engine_settings"] == {"loop_depth": "2", "lm": "vllm-int4", "flash_precision": "4-bit"}

        jid = await submit(c, "ace_music", {"retake": {"track_id": src, "seconds": 10}})
        await wait(lambda: finished(jid), what="retake")
        assert db.get_job(jid)["status"] == "done", db.get_job(jid)["error"]
        assert restarts == [("ace_music", {"loop_depth": "3", "lm": "transformers-bf16"})]
        made = db.get_track(json.loads(db.get_job(jid)["track_ids_json"])[0])
        assert json.loads(made["params_json"])["engine_settings"] == {"loop_depth": "3", "lm": "transformers-bf16", "flash_precision": "BF16"}

        # a new song afterwards: the saved settings again
        jid = await submit(c, "ace_music", {"caption": "new one"})
        await wait(lambda: finished(jid), what="new take")
        assert db.get_job(jid)["status"] == "done", db.get_job(jid)["error"]
        assert restarts[-1] == ("ace_music", {}) and manager.started_overrides["ace_music"] == {}

        # an older take without kept settings: read from the service's song
        old_sid = new_sid()
        svc.options[old_sid] = {"loop_depth": 1, "flash_precision": "4-bit"}
        old = make_track("old", {"session_id": old_sid, "caption": "calm"}, model="ace_music")
        jid = await submit(c, "ace_music", {"retake": {"track_id": old, "seconds": 5}})
        await wait(lambda: finished(jid), what="retake of an old take")
        assert db.get_job(jid)["status"] == "done", db.get_job(jid)["error"]
        assert restarts[-1] == ("ace_music", {"loop_depth": "1"})

    run(body)


def test_retake_refusal_is_said_plainly(am):
    svc, _engines, _restarts = am
    svc.retake_error = "Set the core loop depth to 2 before resuming this version"

    async def body(c, q):
        src = make_track("src", {"session_id": new_sid(), "caption": "calm"}, model="ace_music")
        jid = await submit(c, "ace_music", {"retake": {"track_id": src, "seconds": 10}})
        await wait(lambda: finished(jid), what="retake")
        row = db.get_job(jid)
        assert row["status"] == "failed" and "set Loop depth back to 2 on the Models page" in row["error"], row["error"]

    run(body)


def test_lm_is_pinned_at_the_first_start(fresh_db, monkeypatch):
    runtimes = ["transformers-bf16", "vllm-bf16"]
    monkeypatch.setattr(features, "ace_music_runtimes", lambda: list(runtimes))
    assert engine_settings.get("ace_music")["lm"] == "transformers-bf16"
    runtimes.insert(1, "vllm-int4")
    assert engine_settings.get("ace_music")["lm"] == "vllm-int4", "nothing started yet: it follows what is installed"
    runtimes.remove("vllm-int4")
    engine_settings.save("ace_music", {"loop_depth": "3"})
    engine_settings.pin_ace_music_lm()  # the first start
    assert json.loads(db.get_setting("engine.ace_music", "")) == {"loop_depth": "3", "lm": "transformers-bf16"}
    runtimes.insert(1, "vllm-int4")  # lm-int4 downloaded later
    assert engine_settings.get("ace_music")["lm"] == "transformers-bf16", "no switch until the user picks one"
    engine_settings.save("ace_music", {"lm": "vllm-int4"})
    engine_settings.pin_ace_music_lm()
    assert engine_settings.get("ace_music")["lm"] == "vllm-int4"


# ---------------------------------------------------------------- 6: ACE-Step back on its saved DiT

def test_ace_step_job_without_model_goes_back_to_the_saved_dit(am):
    _svc, engines, restarts = am
    saved = engine_settings.get("ace_step")["dit_model"]
    small = next(d for d in engine_settings.ACE_DITS if not engine_settings.is_ace_xl(d) and d != saved)
    req = {"prompt": "rock", "lyrics": "la", "batch_size": 1, "audio_format": "mp3"}

    async def body(c, q):
        jid = await submit(c, "ace_step", {**req, "model": "acestep-v15-xl-sft"})
        await wait(lambda: finished(jid), what="xl job")
        assert manager.started_overrides["ace_step"] == {"dit_model": "acestep-v15-xl-sft"}
        jid = await submit(c, "ace_step", req)
        await wait(lambda: finished(jid), what="job without a model")
        assert db.get_job(jid)["status"] == "done", db.get_job(jid)["error"]
        assert restarts == [("ace_step", {})] and manager.started_overrides["ace_step"] == {}
        # a small DiT override: swapped in place by naming the saved one
        manager.started_overrides["ace_step"] = {"dit_model": small}
        jid = await submit(c, "ace_step", req)
        await wait(lambda: finished(jid), what="job on a small override")
        assert len(restarts) == 1
        if not engine_settings.is_ace_xl(saved):
            assert json.loads(engines.find("POST", "/release_task")[-1][1])["model"] == saved

    run(body)


# ---------------------------------------------------------------- 7: notes to MIDI and the engine restore

def test_restore_waits_for_midi_and_midi_waits_for_the_borrow(fresh_db, monkeypatch):
    switched: list[str] = []

    async def fake_switch(model_id, overrides=None):
        switched.append(model_id)

    monkeypatch.setattr(manager, "switch_to", fake_switch)
    monkeypatch.setattr(gen_queue.queue, "current", None)

    async def restore():
        routes_engines._restore_engine("ace_music")
        await asyncio.gather(*list(routes_engines._restoring))

    monkeypatch.setitem(midi._jobs, (999, midi.FULL_SOURCE), midi.MidiJob(status="running"))
    asyncio.run(restore())
    assert switched == [], "YuE2 is not stopped under a MIDI transcription"
    midi._jobs.pop((999, midi.FULL_SOURCE))
    asyncio.run(restore())
    assert switched == ["ace_music"]

    t = make_track("m")
    app = FastAPI()
    app.include_router(routes_midi.router)

    async def borrowed():
        async with gen_queue.gpu_borrow:
            async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url="http://test") as c:
                return await c.post(f"/api/tracks/{t}/midi/{midi.FULL_SOURCE}")

    r = asyncio.run(borrowed())
    assert r.status_code == 409 and "notes are being written" in r.json()["detail"]


# ---------------------------------------------------------------- 8: pause on a transport error

def test_pause_transport_error_is_502(client, monkeypatch):
    (jid,) = db.insert_jobs("ace_music", "b1", [{"request": {"caption": "x"}, "save": {}, "takes": 1, "title": "x"}])

    async def boom(job_id, resume):
        raise httpx.ConnectError("connection refused")

    monkeypatch.setattr(gen_queue.queue, "pause", boom)
    r = client.post(f"/api/jobs/{jid}/pause")
    assert r.status_code == 502 and "ACE Music did not answer the pause" in r.json()["detail"]
    r = client.post(f"/api/jobs/{jid}/resume")
    assert r.status_code == 502 and "resume" in r.json()["detail"]


# ---------------------------------------------------------------- 9: vLLM in a POSIX venv

def test_vllm_found_in_a_posix_venv(tmp_path, monkeypatch):
    monkeypatch.setattr(config, "IS_WINDOWS", False)
    monkeypatch.setattr(config, "ACE_MUSIC_DIR", tmp_path)
    monkeypatch.setattr(config, "ACE_MUSIC_VLLM_MARKER", tmp_path / "nowhere" / "__init__.py")
    assert not features.ace_music_has_vllm()
    marker = tmp_path / "src" / ".venv" / "lib" / "python3.12" / "site-packages" / "vllm" / "__init__.py"
    marker.parent.mkdir(parents=True)
    marker.write_text("", encoding="utf-8")
    assert features.ace_music_has_vllm()
    monkeypatch.setattr(config, "IS_WINDOWS", True)
    assert not features.ace_music_has_vllm(), "Windows looks only in Lib/site-packages"
