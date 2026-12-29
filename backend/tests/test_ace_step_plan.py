"""ACE-Step with thinking on: no top-p cut on the music codes unless the user asked for one."""
from __future__ import annotations

import pytest

from app import ace_step_plan


def test_thinking_without_a_top_p_gets_the_highest_the_api_takes():
    top_p = ace_step_plan.sampling_defaults({"thinking": True, "prompt": "pop"})["lm_top_p"]
    assert 0.99 < top_p < 1.0  # the API reads 1.0 as "not set" and takes 0.9


@pytest.mark.parametrize("request_", [
    {}, {"thinking": False},                                  # no music codes at all
    {"thinking": True, "lm_top_p": 0.9},                      # the user's own value
    {"thinking": True, "sample_mode": True},                  # the same field draws the lyrics
    {"thinking": True, "sample_query": "a song about rain"},
    {"thinking": True, "use_format": True},
])
def test_everything_else_is_left_alone(request_):
    assert ace_step_plan.sampling_defaults(request_) == {}
