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


def test_a_crash_is_told_by_its_exit_code():
    # Popen's unsigned form and the signed one a Python in between passes on (issue #81)
    for code in (3221225477, -1073741819):
        assert "0xC0000005" in startup_hint("[server] loading the model", code)


def test_the_log_goes_before_the_exit_code():
    assert "Smart App Control" in startup_hint("OSError: [WinError 4551]", 0xC0000005)


def test_signals_are_told_too():
    assert "memory" in startup_hint("", -9)
    assert "SIGSEGV" in startup_hint("", 139)


def test_plain_exit_codes_get_no_hint():
    for code in (None, 0, 1, 2, 127, 255, -100):
        assert startup_hint("Traceback", code) == ""


def test_a_failed_start_and_a_later_crash_carry_the_hint(monkeypatch, tmp_path):
    import asyncio

    import pytest

    from app.config import ProcessSpec
    from app.orchestrator import process

    class Dead:
        returncode = 3221225477
        pid = 1

        def poll(self):
            return self.returncode

    monkeypatch.setattr(process, "LOG_DIR", tmp_path)
    (tmp_path / "sa3.log").write_text("loading the model", encoding="utf-8")
    proc = process.ManagedProcess(ProcessSpec(name="sa3", cwd=tmp_path, cmd=["x"], health_url="http://127.0.0.1:9/"))
    proc._proc = Dead()
    with pytest.raises(RuntimeError) as failed:
        asyncio.run(proc.wait_healthy())
    assert "access violation" in str(failed.value) and "loading the model" in str(failed.value)
    assert "access violation" in proc.exit_summary()
