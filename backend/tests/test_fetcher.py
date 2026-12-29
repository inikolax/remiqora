"""app/fetcher.py against local servers: resume, a replaced file, a slow source, a lying mirror, a dead host; and what
engine_parts makes of it."""
from __future__ import annotations

import asyncio
import hashlib
import json
import os
import random
import re
import socket
import sys
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

import pytest

from app import download_source, engine_parts, fetcher

BODY = random.Random(1).randbytes(3_000_000)
SHA = hashlib.sha256(BODY).hexdigest()


class Source:
    """A server of one file. `rate`: bytes/s for the first `slow` requests (all of them when None)."""

    def __init__(self, body=BODY, etag='"v1"', status=200, rate=0, slow=None, cut=0, ranges=True):
        self.body, self.etag, self.status, self.rate, self.slow, self.cut, self.ranges = body, etag, status, rate, slow, cut, ranges
        self.seen: list[dict] = []
        outer = self

        class Handler(BaseHTTPRequestHandler):
            protocol_version = "HTTP/1.1"

            def do_GET(self):
                outer.seen.append({k.lower(): v for k, v in self.headers.items()})
                number = len(outer.seen)
                if outer.status != 200:
                    self.send_response(outer.status)
                    self.send_header("Content-Length", "0")
                    self.end_headers()
                    return
                body, start = outer.body, 0
                m = re.match(r"bytes=(\d+)-(\d*)", self.headers.get("Range", ""))
                stale = self.headers.get("If-Range") not in (None, outer.etag)
                if m and outer.ranges and not stale:
                    start = int(m[1])
                    if start >= len(body):
                        self.send_response(416)
                        self.send_header("Content-Length", "0")
                        self.end_headers()
                        return
                    end = min(int(m[2] or len(body) - 1), len(body) - 1)
                    self.send_response(206)
                    self.send_header("Content-Range", f"bytes {start}-{end}/{len(body)}")
                    rest = body[start:end + 1]
                else:
                    self.send_response(200)
                    rest = body
                self.send_header("Content-Length", str(len(rest)))
                if outer.etag:
                    self.send_header("ETag", outer.etag)
                self.end_headers()
                try:
                    if outer.cut and number == 1:
                        self.wfile.write(rest[:outer.cut])
                        self.wfile.flush()
                        self.connection.shutdown(socket.SHUT_RDWR)
                        self.close_connection = True
                        return
                    step = int(outer.rate / 20) if outer.rate and (outer.slow is None or number <= outer.slow) else 0
                    if not step:
                        self.wfile.write(rest)
                        return
                    for at in range(0, len(rest), step):
                        self.wfile.write(rest[at:at + step])
                        time.sleep(0.05)
                except OSError:
                    self.close_connection = True

            def log_message(self, *args):
                pass

        self.server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        self.server.daemon_threads = True
        threading.Thread(target=self.server.serve_forever, daemon=True).start()
        self.base = f"http://127.0.0.1:{self.server.server_port}/"
        self.url = self.base + "f.bin"


@pytest.fixture
def serve():
    made = []

    def make(**kw):
        made.append(Source(**kw))
        return made[-1]
    yield make
    for s in made:
        s.server.shutdown()
        s.server.server_close()


@pytest.fixture(autouse=True)
def quick(monkeypatch):
    monkeypatch.delenv(fetcher.SOURCE_ENV, raising=False)
    monkeypatch.setattr(fetcher, "BACKOFF", 0.01)
    monkeypatch.setattr(fetcher, "WINDOW", 0.3)
    monkeypatch.setattr(fetcher, "TIMEOUT", 3.0)


def dead_base() -> str:
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return f"http://127.0.0.1:{s.getsockname()[1]}/"


def test_downloads_and_checks(serve, tmp_path):
    s = serve()
    out = fetcher.download(s.url, tmp_path / "a.bin", sha256=SHA, size=len(BODY), mirrors={})
    assert out.read_bytes() == BODY
    assert os.listdir(tmp_path) == ["a.bin"]
    fetcher.download(s.url, out, sha256=SHA, size=len(BODY), mirrors={})
    assert len(s.seen) == 1, "a file that is right is left alone"


def test_curl_way_gives_the_same_bytes(serve, tmp_path, monkeypatch):
    if not fetcher.curl_path():
        pytest.skip("no curl")
    s = serve()
    monkeypatch.setattr(fetcher, "_open_direct", lambda *a: (_ for _ in ()).throw(fetcher._Broken("off")))
    out = tmp_path / "a.bin"
    fetcher.partial(out).write_bytes(BODY[:1_234_567])
    fetcher.download(s.url, out, sha256=SHA, size=len(BODY), mirrors={})
    assert out.read_bytes() == BODY and s.seen[-1]["range"] == "bytes=1234567-"


def test_goes_on_after_a_restart(serve, tmp_path):
    s = serve(cut=1_000_000)
    out = tmp_path / "a.bin"
    with pytest.raises(fetcher.DownloadError):
        _one_try(s, out)
    kept = fetcher.partial(out).stat().st_size
    assert 0 < kept < len(BODY)
    assert json.loads((tmp_path / "a.bin.part.json").read_text())["etag"] == '"v1"'
    s.status, s.cut = 200, 0
    fetcher.download(s.url, out, sha256=SHA, size=len(BODY), mirrors={})
    assert out.read_bytes() == BODY
    assert s.seen[-1]["range"] == f"bytes={kept}-" and s.seen[-1]["if-range"] == '"v1"'


def _one_try(s, out):
    """The first answer is cut off, every later one is an error: the state an app closed half way leaves."""
    def later():
        while not s.seen:
            time.sleep(0.005)
        s.status = 503
    threading.Thread(target=later, daemon=True).start()
    fetcher.download(s.url, out, sha256=SHA, size=len(BODY), mirrors={}, rounds=1)


def test_takes_over_what_an_older_version_left_under_the_final_name(serve, tmp_path):
    s = serve()
    out = tmp_path / "a.bin"
    out.write_bytes(BODY[:500_000])
    fetcher.download(s.url, out, sha256=SHA, size=len(BODY), mirrors={})
    assert out.read_bytes() == BODY and s.seen[0]["range"] == "bytes=500000-"


def test_a_partial_file_of_another_version_is_dropped(serve, tmp_path):
    s = serve()
    out = tmp_path / "a.bin"
    fetcher.partial(out).write_bytes(b"old" * 1000)
    (tmp_path / "a.bin.part.json").write_text(json.dumps({"url": s.url, "sha256": "0" * 64, "etag": '"v0"'}))
    fetcher.download(s.url, out, sha256=SHA, size=len(BODY), mirrors={})
    assert out.read_bytes() == BODY and "range" not in s.seen[0]


def test_a_file_replaced_at_the_source_starts_over(serve, tmp_path):
    s = serve(etag='"v2"')
    out = tmp_path / "a.bin"
    fetcher.partial(out).write_bytes(b"x" * 1000)
    (tmp_path / "a.bin.part.json").write_text(json.dumps({"url": s.url, "sha256": None, "etag": '"v1"'}))
    fetcher.download(s.url, out, mirrors={})
    assert out.read_bytes() == BODY


def test_without_a_hash_or_a_version_nothing_is_resumed(serve, tmp_path):
    s = serve()
    out = tmp_path / "a.bin"
    fetcher.partial(out).write_bytes(b"x" * 1000)
    fetcher.download(s.url, out, mirrors={})
    assert out.read_bytes() == BODY and "range" not in s.seen[0]


def test_a_damaged_partial_file_costs_one_new_start(serve, tmp_path):
    s = serve()
    out = tmp_path / "a.bin"
    fetcher.partial(out).write_bytes(b"x" * 1000)
    fetcher.download(s.url, out, sha256=SHA, size=len(BODY), mirrors={})
    assert out.read_bytes() == BODY and len(s.seen) == 2


def test_another_size_at_the_source_is_said_and_a_mirror_with_the_right_file_helps(serve, tmp_path):
    s, m = serve(body=BODY + b"more"), serve()
    with pytest.raises(fetcher.DownloadError, match="replaced at its source"):
        fetcher.download(s.url, tmp_path / "a.bin", sha256=SHA, size=len(BODY), mirrors={})
    fetcher.download(s.url, tmp_path / "a.bin", sha256=SHA, size=len(BODY), mirrors={s.base: [m.base]})
    assert (tmp_path / "a.bin").read_bytes() == BODY


def test_a_slow_connection_is_left_for_another_one(serve, tmp_path):
    s = serve(rate=370_000, slow=1)  # issue 95: 0.37 MB/s, while a new connection is fast
    began = time.monotonic()
    fetcher.download(s.url, tmp_path / "a.bin", sha256=SHA, size=len(BODY), mirrors={})
    assert time.monotonic() - began < 4, "8 s at the first connection's speed"
    assert (tmp_path / "a.bin").read_bytes() == BODY and s.seen[1]["range"].startswith("bytes=")


def test_a_crawling_source_gives_way_to_a_mirror_and_a_slow_line_is_kept(serve, tmp_path):
    s, m = serve(rate=100_000), serve()
    fetcher.download(s.url, tmp_path / "a.bin", sha256=SHA, size=len(BODY), mirrors={s.base: [m.base]})
    assert (tmp_path / "a.bin").read_bytes() == BODY and len(m.seen) == 1
    # slow everywhere: it settles instead of going round for ever
    s = serve(body=BODY[:800_000], rate=400_000)
    m = serve(body=BODY[:800_000])
    fetcher.download(s.url, tmp_path / "b.bin", sha256=hashlib.sha256(BODY[:800_000]).hexdigest(), mirrors={s.base: [m.base]})
    assert not m.seen, "slow but not crawling: no mirror"
    assert len(s.seen) <= 3


def test_a_mirror_that_lies_is_thrown_away(serve, tmp_path):
    bad, good = serve(body=b"z" * len(BODY)), serve()
    dead = dead_base()
    fetcher.download(dead + "f.bin", tmp_path / "a.bin", sha256=SHA, size=len(BODY), mirrors={dead: [bad.base, good.base]})
    assert (tmp_path / "a.bin").read_bytes() == BODY and len(bad.seen) == 1
    with pytest.raises(fetcher.DownloadError, match="does not match the expected SHA-256"):
        fetcher.download(dead + "f.bin", tmp_path / "b.bin", sha256=SHA, size=len(BODY), mirrors={dead: [bad.base]})
    assert os.listdir(tmp_path) == ["a.bin"]


def test_a_mirror_error_page_does_not_cost_the_partial_file(serve, tmp_path):
    page = serve(body=b"<html>try later</html>", ranges=False)
    dead = dead_base()
    out = tmp_path / "a.bin"
    fetcher.partial(out).write_bytes(BODY[:2_000_000])
    with pytest.raises(fetcher.DownloadError, match="continues from 2 MB"):
        fetcher.download(dead + "f.bin", out, sha256=SHA, size=len(BODY), mirrors={dead: [page.base]})
    assert fetcher.partial(out).read_bytes() == BODY[:2_000_000]


def test_no_mirror_without_a_hash_or_when_switched_off(serve, tmp_path):
    m = serve()
    dead = dead_base()
    with pytest.raises(fetcher.DownloadError, match="refused"):
        fetcher.download(dead + "f.bin", tmp_path / "a.bin", mirrors={dead: [m.base]})
    with pytest.raises(fetcher.DownloadError, match="Mirrors are switched off"):
        fetcher.download(dead + "f.bin", tmp_path / "a.bin", sha256=SHA, source="official", mirrors={dead: [m.base]})
    assert not m.seen


def test_mirrors_first_when_asked_and_no_token_ever(serve, tmp_path, monkeypatch):
    monkeypatch.setenv("HF_TOKEN", "hf_secret")
    s, m = serve(), serve()
    fetcher.download(s.url, tmp_path / "a.bin", sha256=SHA, source="mirror", mirrors={s.base: [m.base]})
    assert not s.seen and len(m.seen) == 1
    assert "authorization" not in m.seen[0] and "secret" not in str(m.seen)


def test_a_missing_file_is_said_at_once(serve, tmp_path):
    s, m = serve(status=404), serve()
    with pytest.raises(fetcher.DownloadError, match="HTTP 404"):
        fetcher.download(s.url, tmp_path / "a.bin", sha256=SHA, mirrors={s.base: [m.base]})
    assert len(s.seen) == 1 and not m.seen


def test_crawls(serve):
    assert fetcher.crawls(dead_base() + "x")
    assert fetcher.crawls(serve(rate=50_000).url, seconds=0.5)
    assert not fetcher.crawls(serve().url)
    assert not fetcher.crawls(serve(status=404).url), "it answers: a mirror would not help"


def test_ace_music_files_come_from_a_mirror_checked(serve, tmp_path):
    m = serve()
    pins = {"repo": "a/b", "revision": "r", "files": [
        {"path": "dit/weights.safetensors", "bytes": len(BODY), "sha256": SHA}, {"path": "dit/config.json", "bytes": len(BODY), "sha256": SHA},
        {"path": "lm/config.json", "bytes": 1, "sha256": "0"}]}
    left = tmp_path / ".cache" / "huggingface" / "download" / "dit" / "x.incomplete"
    left.parent.mkdir(parents=True)
    left.write_bytes(b"1")
    lines: list[str] = []
    fetcher.ace_music(tmp_path, ["dit"], lines.append, source="mirror", mirrors={"https://huggingface.co/": [m.base]}, pins=pins)
    assert (tmp_path / "dit" / "weights.safetensors").read_bytes() == BODY and not left.exists()
    assert "config.json" in lines[0], "the weights last: they make the folder count as whole"


def test_the_pinned_list_is_the_one_engine_parts_uses():
    pins = json.loads((fetcher._HERE / "ace_music_files.json").read_text(encoding="utf-8"))
    assert (pins["repo"], pins["revision"]) == (engine_parts.ACE_MUSIC_REPO, engine_parts.ACE_MUSIC_REVISION)
    sizes: dict[str, int] = {}
    for f in pins["files"]:
        assert re.fullmatch(r"[0-9a-f]{64}", f["sha256"])
        sizes[f["path"].split("/")[0]] = sizes.get(f["path"].split("/")[0], 0) + f["bytes"]
    assert sizes["config.json"] + sizes["dit"] + sizes["decoder"] == engine_parts._AM_MAIN_BYTES
    for folder, size in [*engine_parts.ACE_MUSIC_LM_PARTS.values(), *engine_parts.ACE_MUSIC_MLX_PARTS.values()]:
        assert sizes[folder] == size


MANAGER = '''
import sys, argparse, shutil, pathlib
class R: download = {"repo": "a/b"}
def package_revision(r): return "main"
def hf_endpoint(): return "%s"
def hf_url(repo, rev, path): return hf_endpoint() + "/" + path
def download_file(*a, **k): raise SystemExit("the slow one was used")
def main():
    staging = pathlib.Path("models/.staging-new"); staging.mkdir(parents=True)
    download_file(R(), "sub/f.bin", staging / "f.bin", cancel_file=None)
    pathlib.Path("models/f.bin").write_bytes((staging / "f.bin").read_bytes()); shutil.rmtree(staging)
    return 0
'''


def test_the_model_manager_resumes_through_us(serve, tmp_path, monkeypatch):
    s = serve()
    (tmp_path / "tools").mkdir()
    (tmp_path / "tools" / "model_manager_v2.py").write_text(MANAGER % s.base.rstrip("/"))
    monkeypatch.chdir(tmp_path)
    monkeypatch.setattr(sys, "argv", list(sys.argv))
    kept = tmp_path / "models" / ".remiqora-partial" / hashlib.sha1((s.base + "sub/f.bin").encode()).hexdigest()[:12] / "f.bin"
    kept.parent.mkdir(parents=True)
    fetcher.partial(kept).write_bytes(BODY[:1_500_000])
    (kept.parent / "f.bin.part.json").write_text(json.dumps({"url": s.base + "sub/f.bin", "sha256": None, "etag": '"v1"'}))
    try:
        assert fetcher.yue2_package("p", False, print) == 0
    finally:
        sys.modules.pop("model_manager_v2", None)
    assert (tmp_path / "models" / "f.bin").read_bytes() == BODY
    assert s.seen[-1]["range"] == "bytes=1500000-"


def test_yue2_comes_from_a_mirror_when_hugging_face_is_silent(serve, tmp_path, monkeypatch):
    m, dead = serve(), dead_base()
    (tmp_path / "tools").mkdir()
    (tmp_path / "tools" / "model_manager_v2.py").write_text(MANAGER % dead.rstrip("/"))
    monkeypatch.chdir(tmp_path)
    monkeypatch.setattr(sys, "argv", list(sys.argv))
    pins = {"repos": [{"repo": "a/b", "revision": "r", "files": [{"path": "sub/f.bin", "bytes": len(BODY), "sha256": SHA}]}]}
    try:
        assert fetcher.yue2_package("p", False, print, mirrors={dead: [m.base]}, pins=pins) == 0
    finally:
        sys.modules.pop("model_manager_v2", None)
    assert (tmp_path / "models" / "f.bin").read_bytes() == BODY and len(m.seen) == 1


def test_every_yue2_package_file_has_a_pinned_hash():
    pins = json.loads((fetcher._HERE / "yue2_files.json").read_text(encoding="utf-8"))
    files = {f["path"].split("/")[-1]: f for r in pins["repos"] for f in r["files"]}
    assert {"yue2-3b-q8_0.gguf", "yue2-3b-q4_0.gguf", "yue2-3b-bf16.gguf", "yue2-vae-f16.gguf", "sheetsage2-orig.gguf",
            "muscriptor-small-f32.gguf"} <= set(files)
    assert all(len(f["sha256"]) == 64 and f["bytes"] > 0 for f in files.values()) and all(len(r["revision"]) == 40 for r in pins["repos"])


# ---- the Models page

@pytest.fixture
def source_file(tmp_path, monkeypatch):
    monkeypatch.setattr(download_source, "FILE", tmp_path / "data" / "download-source.txt")


def test_the_setting_and_its_route(source_file, monkeypatch):
    from fastapi import FastAPI
    from fastapi.testclient import TestClient

    from app.api import routes_engines
    monkeypatch.setattr(routes_engines, "_engine", lambda e: {})
    app = FastAPI()
    app.include_router(routes_engines.router)
    c = TestClient(app)
    got = c.get("/api/engines").json()["download_source"]
    assert got["source"] == "auto" and got["choices"] == ["auto", "official", "mirror"]
    assert got["mirrors"]["huggingface.co"] == ["hf-mirror.com"]
    assert c.put("/api/engines/download-source", json={"source": "official"}).json()["download_source"]["source"] == "official"
    assert download_source.get() == "official"
    assert c.put("/api/engines/download-source", json={"source": "elsewhere"}).status_code == 400


def _run(part, monkeypatch, tmp_path):
    monkeypatch.setattr(engine_parts, "LOG_DIR", tmp_path)
    d = engine_parts.Download(part=part.id, total=part.bytes)
    asyncio.run(engine_parts._run(part, d))
    return d


def test_a_part_is_downloaded_by_the_fetcher_and_a_failure_is_plain(serve, source_file, tmp_path, monkeypatch):
    s = serve()
    out = tmp_path / "m" / "f.bin"

    def part(url):
        return engine_parts.Part("t", "cover", "main", len(BODY), (out,), out.is_file, lambda overwrite=False: [engine_parts._fetch_file(url, out, len(BODY), SHA)])
    out.parent.mkdir()
    assert _run(part(s.url), monkeypatch, tmp_path).status == "done"
    out.unlink()
    d = _run(part(s.base + "f.bin"), monkeypatch, tmp_path)
    s.status = 404
    out.unlink()
    d = _run(part(s.url), monkeypatch, tmp_path)
    assert d.status == "failed" and "HTTP 404" in d.error and "exited with code" not in d.error


def test_the_mirrored_way_is_tried_after_the_usual_one_unless_switched_off(source_file, tmp_path, monkeypatch):
    out = tmp_path / "ok"
    fail = lambda overwrite=False: [([sys.executable, "-c", "print('ConnectTimeout'); raise SystemExit(1)"], tmp_path)]
    work = lambda overwrite=False: [([sys.executable, "-c", f"open({str(out)!r}, 'w')"], tmp_path)]
    part = engine_parts.Part("t", "ace_music", "lm", 1, (out,), out.is_file, fail, fallback=work, probe="http://x")
    monkeypatch.setattr(fetcher, "crawls", lambda url: False)
    download_source.save("official")
    d = _run(part, monkeypatch, tmp_path)
    assert d.status == "failed" and "huggingface.co could not be reached" in d.error and "switched off" in d.error
    download_source.save("auto")
    assert _run(part, monkeypatch, tmp_path).status == "done"
    assert asyncio.run(engine_parts._ways(part, False))[0][0][0][2].startswith("print")
    monkeypatch.setattr(fetcher, "crawls", lambda url: True)
    assert asyncio.run(engine_parts._ways(part, False))[0][0][0][2].startswith("open")


def test_official_only_keeps_ace_step_off_modelscope(source_file):
    commands = engine_parts.PARTS["acestep-v15-sft"].commands
    assert commands()[0][0][2] == "acestep-download"
    download_source.save("official")
    assert "_download_from_modelscope_internal = refuse" in commands()[0][0][4]
