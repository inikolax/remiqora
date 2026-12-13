"""ACE Music on Apple silicon: MLX runs all three models, the language-model runtime is fixed (mlx-int4), nothing is
pinned, a 4-bit take resumes on it, and the Models page lists the MLX language model and the draft model.

The backend's platform switch (config.ACE_MUSIC_MLX) is read at import, so a Mac is simulated here by patching the
module constants that depend on it; the model folders are temp folders, never the real install.
"""
from __future__ import annotations

import json
from pathlib import Path

import test_gen_queue  # noqa: F401  (must set REMIQORA_DATA_DIR before anything imports app)
from test_track_covers import fresh_db  # noqa: E402,F401

import pytest  # noqa: E402

from app import config, db, engine_settings, features, gen_queue  # noqa: E402


@pytest.fixture
def mac(monkeypatch, tmp_path):
    """The backend as on a Mac: MLX, and an ACE Music models folder of its own."""
    monkeypatch.setattr(features, "ACE_MUSIC_MLX", True)
    monkeypatch.setattr(features, "ACE_MUSIC_MODELS_DIR", tmp_path)
    monkeypatch.setattr(engine_settings, "ACE_MUSIC_MLX", True)
    monkeypatch.setitem(engine_settings.CHOICES, "ace_music", {**engine_settings.CHOICES["ace_music"], "lm": engine_settings.ACE_MUSIC_MLX_LMS})
    monkeypatch.setitem(engine_settings.DEFAULTS, "ace_music", {**engine_settings.DEFAULTS["ace_music"], "lm": "mlx-int4"})
    return tmp_path


def put_folder(models: Path, name: str) -> None:
    (models / name).mkdir(parents=True, exist_ok=True)
    (models / name / "config.json").write_text("{}")
    (models / name / "model.safetensors").write_bytes(b"x")


def test_windows_choices_are_unchanged():
    if config.ACE_MUSIC_MLX:
        pytest.skip("the CUDA choices are checked off a Mac")
    assert engine_settings.CHOICES["ace_music"]["lm"] == ("transformers-bf16", "vllm-int4", "vllm-fp8", "vllm-bf16")
    assert engine_settings.DEFAULTS["ace_music"]["lm"] == "transformers-bf16"


def test_runtime_is_mlx_with_the_4bit_or_the_bf16_model(fresh_db, mac):
    assert features.ace_music_runtimes() == []
    put_folder(mac, "lm-int4")  # a CUDA checkpoint does not run on MLX
    assert features.ace_music_runtimes() == []
    put_folder(mac, "lm-mlx-4bit")
    assert features.ace_music_runtimes() == ["mlx-int4"]
    assert "lm-mlx-4bit" in features.ace_music_lms()
    (mac / "lm-mlx-4bit" / "model.safetensors").unlink()
    put_folder(mac, "lm")  # MLX quantizes the BF16 one as it loads
    assert features.ace_music_runtimes() == ["mlx-int4"]


def test_settings_fixed_to_mlx_and_never_pinned(fresh_db, mac, monkeypatch):
    monkeypatch.setattr(features, "ace_music_runtimes", lambda: ["mlx-int4"])
    assert engine_settings.get("ace_music") == {"loop_depth": "2", "lm": "mlx-int4"}
    engine_settings.pin_ace_music_lm()
    assert db.get_setting("engine.ace_music", "") in ("", None), "nothing pinned on MLX"
    # a choice saved on another system does not carry over
    db.set_setting("engine.ace_music", json.dumps({"lm": "vllm-int4", "loop_depth": "3"}))
    assert engine_settings.get("ace_music") == {"loop_depth": "3", "lm": "mlx-int4"}
    with pytest.raises(ValueError):
        engine_settings.save("ace_music", {"lm": "vllm-int4"})
    assert engine_settings.lm_precision("mlx-int4") == "4-bit"


def test_engine_starts_with_the_mlx_language_model_at_4_bits(fresh_db, mac, monkeypatch):
    monkeypatch.setattr(features, "ace_music_runtimes", lambda: ["mlx-int4"])
    engine_settings.save("ace_music", {"loop_depth": "3"})
    (spec,) = engine_settings.processes_for("ace_music")
    cmd = spec.cmd
    assert cmd[cmd.index("--lm-backend") + 1] == "mlx"
    assert cmd[cmd.index("--bits") + 1] == "4"
    assert cmd[cmd.index("--loop-depth") + 1] == "3"
    # vLLM's switches do not apply: the service keeps its own plan for the chip and the draft model
    for flag in ("--precision", "--draft-text", "--draft-music"):
        assert flag not in cmd


def test_a_4bit_take_resumes_on_mlx(fresh_db, mac, monkeypatch):
    rt = ["mlx-int4"]
    monkeypatch.setattr(features, "ace_music_runtimes", lambda: rt)
    needs = gen_queue.ace_music_retake_needs
    current = {"loop_depth": "2", "lm": "mlx-int4"}
    assert needs({"loop_depth": 2, "flash_precision": "4-bit"}, current, rt) == {"loop_depth": "2", "lm": "mlx-int4"}
    # a take made with vLLM INT4 on another system: the same precision, on MLX here
    assert needs({"loop_depth": "3", "lm": "vllm-int4"}, current, rt) == {"loop_depth": "3", "lm": "mlx-int4"}
    with pytest.raises(gen_queue.JobError, match="BF16.*cannot run here"):
        needs({"flash_precision": "BF16"}, current, rt)
    assert gen_queue.ace_music_overrides({"loop_depth": "2", "lm": "mlx-int4"}, current) is None


def test_features_say_the_platform():
    import sys

    assert features.snapshot()["platform"] == sys.platform


def test_mlx_parts_match_the_desktop_manifest():
    from app import engine_parts

    manifest = json.loads((Path(__file__).resolve().parents[2] / "desktop" / "manifest.json").read_text(encoding="utf-8"))
    mlx = manifest["aceMusic"]["mlx"]
    assert {folder: size for folder, size in engine_parts.ACE_MUSIC_MLX_PARTS.values()} == mlx["parts"]
    assert engine_parts._AM_LM_FOLDER["mlx-int4"] == mlx["folders"][0]
