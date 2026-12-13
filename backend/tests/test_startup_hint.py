"""A startup failure caused by Smart App Control is named in plain words (issue #83)."""
from app.orchestrator.process import startup_hint


def test_error_4551_gets_a_smart_app_control_hint():
    tail = "error: uv trampoline failed to spawn Python child process\n  Caused by: uncategorized error (os error 4551)"
    assert "Smart App Control" in startup_hint(tail)


def test_python_winerror_4551_gets_the_hint_too():
    assert "Smart App Control" in startup_hint("OSError: [WinError 4551] An Application Control policy has blocked this file")


def test_other_failures_get_no_hint():
    assert startup_hint("RuntimeError: CUDA out of memory") == ""
    assert startup_hint("") == ""
