"""ACE Music "Redo from bar N": the opening of the take's score is passed to the engine exactly as the page sent it.

The engine (acemusic/session.py fork_score) keeps only a byte-exact prefix of the take's own score that ends on a bar
line, so a cut inside a line ("...|c2 d2") must reach it without a line break added or anything stripped.
"""
from __future__ import annotations

import test_gen_queue  # noqa: F401  (must set REMIQORA_DATA_DIR before anything imports app)
from test_track_covers import fresh_db, make_track  # noqa: F401

import pytest  # noqa: E402

from app import gen_queue  # noqa: E402

SCORE = 'X:1\nM:4/4\nL:1/16\nQ:1/4=120\nV: Vocal\nV: Ins\nK:Am\nV: Vocal\n"Am"z4E4E4z4|"Dm"F4F4E8|\nV: Ins\nZ|z16|\n'


def test_prefix_inside_a_line_is_kept_exactly(fresh_db):
    tid = make_track(model="ace_music", params={"session_id": "s-1", "caption": "calm piano"})
    cut = SCORE[: SCORE.index("|") + 1]  # ends inside the first Vocal line: no line break after it
    src = gen_queue._ace_music_retake_source({"track_id": tid, "abc_prefix": cut})
    assert src["abc_prefix"] == cut
    assert SCORE.startswith(src["abc_prefix"]) and src["abc_prefix"].rstrip().endswith("|")
    assert src["session_id"] == "s-1" and "seconds" not in src


def test_prefix_at_a_line_end_keeps_its_line_break(fresh_db):
    tid = make_track(model="ace_music", params={"session_id": "s-2"})
    cut = SCORE[: SCORE.index("Z|z16|\n") + len("Z|z16|\n")]
    assert gen_queue._ace_music_retake_source({"track_id": tid, "abc_prefix": cut})["abc_prefix"] == cut


def test_seconds_and_errors(fresh_db):
    tid = make_track(model="ace_music", params={"session_id": "s-3"})
    assert gen_queue._ace_music_retake_source({"track_id": tid, "seconds": 12.5})["seconds"] == 12.5
    # an empty prefix is no cut: seconds are needed then
    with pytest.raises(gen_queue.JobError):
        gen_queue._ace_music_retake_source({"track_id": tid, "abc_prefix": "  \n"})
    other = make_track(model="yue2", params={"session_id": "s-4"})
    with pytest.raises(gen_queue.JobError):
        gen_queue._ace_music_retake_source({"track_id": other, "abc_prefix": SCORE[:40]})
