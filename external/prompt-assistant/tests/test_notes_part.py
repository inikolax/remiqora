"""The "notes-part" task with a fake model: the replies it accepts, the ones it asks for again, what it returns."""
from __future__ import annotations

import pytest

from prompt_assistant import tasks


def fake(*replies: str):
    """A generate() that answers the given replies in turn and records what it was asked."""
    calls: list[dict] = []

    def generate(system: str, user: str, max_new: int, temperature: float, seed: int | None):
        calls.append({"system": system, "user": user, "max_new": max_new, "seed": seed})
        return replies[min(len(calls) - 1, len(replies) - 1)], 10

    generate.calls = calls  # type: ignore[attr-defined]
    return generate


PITCHED_IDEA = "BPM 120. 2 bars of 4/4. Key Am.\nChords: | Am | F |\nPart: bass.\nRequest: тёплый бас"
DRUMS_IDEA = "BPM 124.\nDrums: kick, snare, closed hat, open hat, clap.\nPart: drums.\nRequest: house"


def test_pitched_reply_accepted_with_fences_and_words():
    g = fake("Here it is:\n```abc\nL:1/8\nA,2 A,2 E,2 A,2 | F,2 F,2 C2 F,2 |\n```")
    out = tasks.run("notes-part", g, PITCHED_IDEA, kind="bass", seed=7)
    assert out == {"abc": "A,2 A,2 E,2 A,2 | F,2 F,2 C2 F,2 |"}
    assert len(g.calls) == 1
    assert "exactly 2 bars" in g.calls[0]["system"]
    assert g.calls[0]["seed"] == 7


def test_wrong_bar_count_is_asked_again_with_the_next_seed():
    g = fake("A,2 A,2 E,2 A,2 |", "A,2 A,2 E,2 A,2 | F,2 F,2 C2 F,2 |")
    out = tasks.run("notes-part", g, PITCHED_IDEA, kind="bass", seed=1)
    assert out["abc"].count("|") == 2
    assert [c["seed"] for c in g.calls] == [1, 2]
    assert "Write exactly 2 bars" in g.calls[1]["user"]


def test_one_bar_off_is_kept_when_nothing_is_right():
    g = fake("A,2 A,2 E,2 A,2 |")
    assert tasks.run("notes-part", g, PITCHED_IDEA, kind="bass")["abc"] == "A,2 A,2 E,2 A,2 |"
    assert len(g.calls) == 3


def test_words_or_one_note_fail():
    with pytest.raises(tasks.TaskError):
        tasks.run("notes-part", fake("I am sorry, I cannot write music."), PITCHED_IDEA, kind="bass")
    with pytest.raises(tasks.TaskError, match="one note"):
        tasks.run("notes-part", fake("A,8 | A,8 |"), PITCHED_IDEA, kind="bass")


def test_drum_grid_keeps_the_named_drums_only():
    g = fake("kick: x... x... x... x...\n**clap**: .... x... .... x...\ncowbell: x... .... .... ....\nThat is a house beat.")
    out = tasks.run("notes-part", g, DRUMS_IDEA, kind="drums", seed=3)
    assert out == {"grid": "kick: x...x...x...x...\nclap: ....x.......x..."}
    assert "exactly 16 steps" in g.calls[0]["system"]


def test_drum_grid_of_whole_bars_keeps_the_first_and_a_wrong_count_is_asked_again():
    two = tasks.run("notes-part", fake("kick: x...x...x...x...|x...x...x...x.x.\nsnare: ....x.......x...|....x.......x..."), DRUMS_IDEA, kind="drums")
    assert two == {"grid": "kick: x...x...x...x...\nsnare: ....x.......x..."}
    # a line too long is cut to its first bar; one too short is asked again
    assert tasks.run("notes-part", fake("kick: x...x...x...x...x...\nsnare: ....x.......x..."), DRUMS_IDEA, kind="drums") == {"grid": "kick: x...x...x...x...\nsnare: ....x.......x..."}
    g = fake("kick: x...x...x...\nsnare: ....x.......x...", "kick: x...x...x...x...\nsnare: ....x.......x...")
    assert tasks.run("notes-part", g, DRUMS_IDEA, kind="drums") == {"grid": "kick: x...x...x...x...\nsnare: ....x.......x..."}
    assert "exactly 16 steps" in g.calls[1]["user"]
    # four beats with one a step long or short: each beat is set to 4 steps
    beats = tasks.run("notes-part", fake("kick: x... x.... x.. x...\nsnare: .... x... .... x..."), DRUMS_IDEA, kind="drums")
    assert beats == {"grid": "kick: x...x...x...x...\nsnare: ....x.......x..."}
    with pytest.raises(tasks.TaskError, match="one drum"):
        tasks.run("notes-part", fake("kick: x...x...x...x..."), DRUMS_IDEA, kind="drums")


def test_task_is_listed_and_bars_are_read_from_the_idea():
    assert "notes-part" in tasks.TASKS
    assert tasks._notes_bars("BPM 90. 8 bars of 4/4.") == 8
    assert tasks._notes_bars("no count") == 4
    assert tasks.abc_bars("A2 B2 c4 | z8 | |") == 2


def test_drum_lines_of_eighths_are_doubled_and_long_lines_cut():
    out = tasks.run("notes-part", fake("kick: x.x.x.x.\nsnare: ..x...x.\nclosed hat: xxxxxxxxxxxxxxxxxxx"), DRUMS_IDEA, kind="drums")
    assert out == {"grid": "kick: x...x...x...x...\nsnare: ....x.......x...\nclosed hat: xxxxxxxxxxxxxxxx"}


def test_unknown_drums_are_dropped_while_a_kick_or_snare_is_left():
    out = tasks.run("notes-part", fake("kick: x...x...x...x...\nshaker: x.x.x.x.x.x.x.x.\nclap: ....x.......x..."), DRUMS_IDEA, kind="drums")
    assert out == {"grid": "kick: x...x...x...x...\nclap: ....x.......x..."}
    with pytest.raises(tasks.TaskError, match="kick or snare"):
        tasks.run("notes-part", fake("closed hat: x.x.x.x.x.x.x.x.\nopen hat: ..x...x...x...x.\nshaker: x..."), DRUMS_IDEA, kind="drums")
