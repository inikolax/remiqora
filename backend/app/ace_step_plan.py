"""ACE-Step 1.5 with "thinking" on: the language model writes a plan (tempo, a description, length, key, language, meter)
and then the music codes. The codes are what gets stuck repeating one sound or a short passage.

ACE Music 0.4.2 measured why: cutting the codes to the most likely 90 % (`top_p` 0.9) made 9 of 12 songs get stuck
against 2 of 12 without the cut. ACE-Step asks for 0.9 by default, and whether it is applied depends on the language
model's backend: its vLLM one ignores it, the PyTorch one (what runs on Windows without Triton, and on small cards) and
the MLX one apply it. So a job that names no `lm_top_p` gets the highest value the API takes: 1.0 itself is read as
"not set" and becomes 0.9 again (acestep/api/llm_generation_inputs.py).

A job without thinking has no codes to get stuck: the language model writes only the plan, the DiT makes the song.
"""
from __future__ import annotations

NO_TOP_P_CUT = 0.9999


def sampling_defaults(request: dict) -> dict:
    """The fields to add to a job's request, {} when nothing is to be changed: a value the user set stays, and so does
    0.9 where the same field also draws the words (a song from a description, a rewritten prompt)."""
    if request.get("thinking") is not True or request.get("lm_top_p") is not None:
        return {}
    if request.get("sample_mode") or request.get("sample_query") or request.get("use_format"):
        return {}
    return {"lm_top_p": NO_TOP_P_CUT}
