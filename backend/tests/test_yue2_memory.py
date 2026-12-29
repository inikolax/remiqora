"""YuE2 on a small card: which session options are added, and when."""
from __future__ import annotations

import pytest

from app import db, engine_settings, sysinfo, yue2_memory
from app.api import routes_orchestrator

GIB = 1024 ** 3


@pytest.fixture(autouse=True)
def fresh(monkeypatch):
    saved: dict[str, str] = {}
    monkeypatch.setattr(db, "get_setting", lambda key, default="": saved.get(key, default))
    monkeypatch.setattr(db, "set_setting", saved.__setitem__)
    monkeypatch.setattr(yue2_memory, "_card_total", None)


def card(monkeypatch, gib):
    monkeypatch.setattr(sysinfo, "gpu", lambda: {"total": int(gib * GIB)} if gib else None)


@pytest.mark.parametrize("gib,saving", [(6, True), (8, True), (10, True), (11.99, False), (16, False), (None, False)])
def test_auto_follows_the_card(monkeypatch, gib, saving):
    card(monkeypatch, gib)
    assert yue2_memory.saving() is saving
    assert yue2_memory.session_options() == (yue2_memory.OPTIONS if saving else {})


def test_the_setting_wins(monkeypatch):
    card(monkeypatch, 8)
    engine_settings.save("yue2", {"memory": "off"})
    assert yue2_memory.session_options() == {}
    card(monkeypatch, 24)
    engine_settings.save("yue2", {"memory": "on"})
    assert yue2_memory.session_options() == yue2_memory.OPTIONS
    with pytest.raises(ValueError):
        engine_settings.save("yue2", {"memory": "maybe"})


def test_a_failed_reading_later_does_not_change_the_options(monkeypatch):
    card(monkeypatch, 8)
    assert yue2_memory.saving()
    card(monkeypatch, None)
    assert yue2_memory.saving()


def test_the_page_gets_the_same_options(monkeypatch):
    card(monkeypatch, 8)
    assert routes_orchestrator.get_config()["yue2_memory"] == {"saving": True, "session_options": yue2_memory.OPTIONS}
