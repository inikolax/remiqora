"""The speech model as an optional part of the Models page (engine_parts "speech-supertonic")."""
from __future__ import annotations

import asyncio
import hashlib

import pytest

from app import engine_parts, fetcher, speech
from app.api import routes_engines

DATA = b"voice" * 1000


@pytest.fixture()
def model(tmp_path, monkeypatch):
    path = tmp_path / "Supertonic-3-GGUF" / "supertonic-3-q8_0.gguf"
    monkeypatch.setattr(engine_parts, "SPEECH_MODEL_PATH", path)
    monkeypatch.setattr(engine_parts, "SPEECH_FILE", (engine_parts.SPEECH_FILE[0], len(DATA), hashlib.sha256(DATA).hexdigest()))
    return path


def test_optional_and_its_licence_is_told():
    part = next(p for p in engine_parts.snapshot("speech") if p["id"] == "speech-supertonic")
    assert part["required"] is False and part["deletable"] is True
    assert part["licence"]["name"] == "BigScience Open RAIL-M" and part["licence"]["url"] == speech.LICENSE_URL
    assert all(p["licence"] is None for p in engine_parts.snapshot("yue2"))


def test_download_is_pinned_and_skipped_when_whole(model):
    (command, _cwd), = engine_parts._speech_commands()
    assert command[command.index("--sha256") + 1] == hashlib.sha256(DATA).hexdigest()
    assert "/6cfb9fb92f11caa4c99665eff95f9ed44daad818/" in command[command.index("--url") + 1]
    model.write_bytes(DATA[:-1])
    assert engine_parts._speech_commands(), "half a file is not the model"
    model.write_bytes(DATA)
    assert engine_parts._speech_commands() == []
    assert engine_parts._speech_commands(overwrite=True)


def test_verify(model):
    assert engine_parts.verify("speech-supertonic")["problems"] == [{"file": model.name, "reason": "missing"}]
    model.parent.mkdir()
    model.write_bytes(DATA)
    found = engine_parts.verify("speech-supertonic")
    assert found["ok"] and found["method"] == "sha256" and not found["offline"]
    model.write_bytes(DATA[:-1] + b"x")
    assert not engine_parts.verify("speech-supertonic")["ok"]


def test_delete_stops_the_idle_server_and_refuses_while_speaking(model, monkeypatch):
    model.parent.mkdir()
    model.write_bytes(DATA)
    stopped = []

    async def stop() -> None:
        stopped.append(True)

    monkeypatch.setattr(speech.server, "stop", stop)
    monkeypatch.setattr(routes_engines, "_snapshot", lambda: {})
    monkeypatch.setattr(speech, "active", lambda: object())
    with pytest.raises(routes_engines.HTTPException) as refused:
        asyncio.run(routes_engines.delete_part("speech-supertonic"))
    assert refused.value.status_code == 409 and model.is_file() and not stopped
    monkeypatch.setattr(speech, "active", lambda: None)
    fetcher.partial(model).write_bytes(b"half")
    asyncio.run(routes_engines.delete_part("speech-supertonic"))
    assert stopped and list(model.parent.iterdir()) == []


def test_the_page_lists_it():
    out = routes_engines._engine("speech")
    assert out["ready"] is True and [p["id"] for p in out["parts"]] == ["speech-supertonic"]
