"""The check for a newer version (app/updates.py, routes_system.py). GitHub is an httpx.MockTransport."""
from __future__ import annotations

import test_gen_queue  # noqa: F401  (must set REMIQORA_DATA_DIR before anything imports app)
from test_track_covers import fresh_db  # noqa: E402,F401

import httpx  # noqa: E402
import pytest  # noqa: E402
from fastapi import FastAPI  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from app import updates  # noqa: E402
from app.api.routes_system import router  # noqa: E402

app = FastAPI()
app.include_router(router)


def release(tag: str, *files: str, **more) -> dict:
    return {"tag_name": tag, "draft": False, "prerelease": True, "assets": [{"name": f} for f in files], **more}


BOTH = ("Remiqora-Setup.exe", "Remiqora-arm64.dmg")


class GitHub:
    def __init__(self) -> None:
        self.asked = 0
        self.answer = httpx.Response(200, json=[release("v0.9.0", *BOTH), release("v0.10.0", *BOTH)])

    def handler(self, req: httpx.Request) -> httpx.Response:
        self.asked += 1
        return self.answer


@pytest.fixture()
def github(fresh_db, monkeypatch):
    g = GitHub()
    monkeypatch.setattr(updates, "_failed_at", None)
    monkeypatch.setattr(updates, "_client", lambda: httpx.AsyncClient(transport=httpx.MockTransport(g.handler)))
    monkeypatch.setenv("REMIQORA_VERSION", "0.9.0")
    return g


def test_newest_compares_numbers_and_needs_a_file_for_the_system():
    rows = [release("v0.9.0", *BOTH), release("v0.10.0", *BOTH), release("v0.11.0", "Remiqora-Setup.exe"),
            release("v0.12.0"), release("v0.13.0", *BOTH, draft=True), release("v1.0.0-beta", *BOTH), "junk"]
    assert updates.newest(rows, "win32") == "0.11.0"
    assert updates.newest(rows, "darwin") == "0.10.0"
    assert updates.newest(rows, "linux") == "0.12.0"
    assert updates.newest([], "win32") is None


def test_a_newer_version_is_told_and_asked_once_a_day(github, monkeypatch):
    with TestClient(app) as c:
        got = c.get("/api/system/update").json()
        assert (got["current"], got["latest"], got["newer"]) == ("0.9.0", "0.10.0", True)
        assert got["url"] == "https://github.com/inikolax/remiqora/releases/tag/v0.10.0"
        c.get("/api/system/update")
        assert github.asked == 1
        now = updates.time.time()
        monkeypatch.setattr(updates.time, "time", lambda: now + updates.EVERY_S + 1)
        c.get("/api/system/update")
        assert github.asked == 2


def test_after_the_update_nothing_is_newer(github, monkeypatch):
    with TestClient(app) as c:
        assert c.get("/api/system/update").json()["newer"]
        monkeypatch.setenv("REMIQORA_VERSION", "0.10.0")
        got = c.get("/api/system/update").json()
        assert not got["newer"] and got["url"] is None


def test_switched_off_asks_only_on_the_button(github):
    with TestClient(app) as c:
        assert c.put("/api/system/update", json={"enabled": False}).json()["enabled"] is False
        assert c.get("/api/system/update").json()["latest"] is None and github.asked == 0
        assert c.post("/api/system/update/check").json()["latest"] == "0.10.0" and github.asked == 1


@pytest.mark.parametrize("answer", [httpx.Response(403), httpx.Response(200, json={"message": "no"}), httpx.Response(200, text="<html>")])
def test_a_failed_check_keeps_what_was_found_and_waits(github, answer):
    with TestClient(app) as c:
        c.get("/api/system/update")
        github.answer = answer
        got = c.post("/api/system/update/check").json()
        assert got["failed"] and got["latest"] == "0.10.0"
        asked = github.asked
        c.get("/api/system/update")
        assert github.asked == asked


def test_a_checkout_reads_its_version_from_the_desktop_package(monkeypatch):
    monkeypatch.delenv("REMIQORA_VERSION", raising=False)
    assert updates.parse(updates.current())
