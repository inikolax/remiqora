"""Downloads a large file so that it survives a bad network: resumed, checked, and from a mirror when it has to be.

Standard library only and importable on its own: the backend (engine_parts.py), the desktop installer and the setup
scripts all run it as `python -I fetcher.py ...`. The installer's own downloader (desktop/src/bootstrap/download.js)
follows the same rules in JavaScript; keep the two in step.

- The bytes go to `<file>.part`, with a small `<file>.part.json` that says what file they belong to (address, SHA-256,
  the ETag the source gave). An interrupted download goes on from there, also after a restart; a partial file of
  another version is dropped. The file gets its name only once its SHA-256 matches.
- A connection that crawls is left for another one: the official address again through the system's `curl` (another
  program, another connection: issue 95), then a mirror. The fastest one measured is kept.
- A mirror (download_mirrors.json) is asked only when the SHA-256 is known beforehand, from our own pins or from the
  original source, and never gets a token. Without a hash only the official address is used.

REMIQORA_DOWNLOAD_SOURCE: auto (default), official (never a mirror), mirror (mirrors first).
"""
from __future__ import annotations

import argparse
import hashlib
import http.client
import importlib.util
import json
import os
import shutil
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from dataclasses import dataclass, field
from pathlib import Path
from typing import Callable, Iterator, Optional

SOURCES = ("auto", "official", "mirror")
SOURCE_ENV = "REMIQORA_DOWNLOAD_SOURCE"
# the line a caller looks for in the output: the reason in plain words
ERROR_PREFIX = "DOWNLOAD_ERROR: "

GOOD = 1_000_000      # bytes/s: a connection this fast is kept without looking for a better one
CRAWL = 256_000       # bytes/s: below this the official source counts as crawling, and a mirror is tried
WINDOW = 10.0         # seconds a speed is measured over
REVIEW = 300.0        # seconds after which a slow connection we settled for is compared with the others again
TIMEOUT = 20.0        # seconds without an answer or a byte
BLOCK = 256 * 1024
BACKOFF = 1.5

_HERE = Path(__file__).resolve().parent


def load_mirrors() -> dict[str, list[str]]:
    try:
        data = json.loads((_HERE / "download_mirrors.json").read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}
    return {k: v for k, v in data.items() if not k.startswith("_") and isinstance(v, list)}


def source_choice(value: Optional[str] = None) -> str:
    value = value or os.environ.get(SOURCE_ENV, "")
    return value if value in SOURCES else "auto"


def host_of(url: str) -> str:
    return urllib.parse.urlsplit(url).netloc


class DownloadError(Exception):
    """The download did not work out; the text is for the user."""


class _Refused(Exception):
    def __init__(self, status: int) -> None:
        super().__init__(f"answered HTTP {status}")
        self.status = status


class _Changed(Exception):
    """The source has another file than the one asked for."""


class _Broken(Exception):
    """No answer, a dropped or silent connection."""


class _Slow(Exception):
    pass


@dataclass
class Route:
    url: str
    official: bool
    curl: bool = False
    speed: Optional[float] = None
    dead: bool = False
    reason: str = ""

    @property
    def host(self) -> str:
        return host_of(self.url)


@dataclass
class Reply:
    status: int
    headers: dict[str, str]
    blocks: Iterator[bytes]
    close: Callable[[], None] = field(repr=False, default=lambda: None)


def _open_direct(url: str, headers: dict[str, str]) -> Reply:
    request = urllib.request.Request(url, headers={"User-Agent": "remiqora", **headers})
    try:
        response = urllib.request.urlopen(request, timeout=TIMEOUT)
    except urllib.error.HTTPError as exc:
        exc.close()
        return Reply(exc.code, {}, iter(()))
    except (OSError, http.client.HTTPException) as exc:
        raise _Broken(_reason(exc)) from exc

    def blocks() -> Iterator[bytes]:
        while True:
            try:
                block = response.read1(BLOCK)
            except (OSError, http.client.HTTPException) as exc:
                raise _Broken(_reason(exc)) from exc
            if not block:
                return
            yield block

    return Reply(response.status, {k.lower(): v for k, v in response.headers.items()}, blocks(), response.close)


def curl_path() -> Optional[str]:
    if sys.platform == "win32":  # the one Windows ships, not whatever PATH has
        own = Path(os.environ.get("SystemRoot", r"C:\Windows")) / "System32" / "curl.exe"
        return str(own) if own.is_file() else None
    return shutil.which("curl")


def _open_curl(url: str, headers: dict[str, str]) -> Reply:
    # -q: a user's .curlrc must not change what comes out. The body goes through the pipe (not --output), so curl ends
    # with this process, and --include puts the headers of every hop in front of it.
    args = [curl_path() or "curl", "-q", "--location", "--silent", "--show-error", "--include", "--suppress-connect-headers",
            "--connect-timeout", str(int(TIMEOUT)), "--speed-limit", "1", "--speed-time", str(int(TIMEOUT))]
    for k, v in {"User-Agent": "remiqora", **headers}.items():
        args += ["--header", f"{k}: {v}"]
    try:
        proc = subprocess.Popen([*args, "--url", url], stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, stderr=subprocess.PIPE,
                                creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0))
    except OSError as exc:
        raise _Broken(_reason(exc)) from exc
    out = proc.stdout
    assert out is not None and proc.stderr is not None

    def close() -> None:
        if proc.poll() is None:
            proc.kill()
        out.close()
        proc.stderr.close()
        proc.wait()

    def failed() -> _Broken:
        text = proc.stderr.read().decode("utf-8", "replace").strip()
        return _Broken(text.splitlines()[-1] if text else f"curl ended with code {proc.wait()}")

    while True:  # one block of headers per hop; the last one belongs to the body
        first = out.readline(65536)
        if not first.startswith(b"HTTP/"):
            exc = failed()
            close()
            raise exc
        status = int(first.split()[1])
        found: dict[str, str] = {}
        while (line := out.readline(65536)) not in (b"\r\n", b"\n", b""):
            name, _, value = line.decode("latin-1").partition(":")
            found[name.strip().lower()] = value.strip()
        if 100 <= status < 200 or (300 <= status < 400 and "location" in found):
            continue
        break

    def blocks() -> Iterator[bytes]:
        while block := out.read1(BLOCK):  # type: ignore[attr-defined]
            yield block
        if proc.wait() != 0:
            raise failed()

    return Reply(status, found, blocks(), close)


def _reason(exc: BaseException) -> str:
    inner = getattr(exc, "reason", None)
    text = str(inner if inner is not None else exc) or type(exc).__name__
    if "getaddrinfo" in text or "Name or service" in text or "nodename" in text:
        return "its address was not found (DNS)"
    if "timed out" in text:
        return "no answer in time"
    if "10061" in text or "refused" in text.lower():
        return "the connection was refused"
    return text


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for block in iter(lambda: f.read(8 * 1024 * 1024), b""):
            h.update(block)
    return h.hexdigest()


def _bytes(path: Path) -> int:
    try:
        return path.stat().st_size
    except OSError:
        return 0


def partial(out: Path) -> Path:
    return out.with_name(out.name + ".part")


def _note(out: Path) -> Path:
    return out.with_name(out.name + ".part.json")


def _read_note(out: Path) -> dict:
    try:
        data = json.loads(_note(out).read_text(encoding="utf-8"))
        return data if isinstance(data, dict) else {}
    except (OSError, ValueError):
        return {}


def _write_note(out: Path, note: dict) -> None:
    tmp = _note(out).with_suffix(".tmp")
    tmp.write_text(json.dumps(note), encoding="utf-8")
    tmp.replace(_note(out))


def discard(out: Path) -> None:
    """Drops an unfinished download of `out`."""
    partial(out).unlink(missing_ok=True)
    _note(out).unlink(missing_ok=True)


def routes(url: str, sha256: Optional[str], choice: str, mirrors: Optional[dict[str, list[str]]] = None) -> list[Route]:
    official = [Route(url, True)]
    if curl_path():
        official.append(Route(url, True, curl=True))
    found: list[Route] = []
    if sha256 and choice != "official":
        for base, others in (load_mirrors() if mirrors is None else mirrors).items():
            if url.startswith(base):
                found += [Route(m + url[len(base):], False) for m in others]
    return [*found, *official] if choice == "mirror" else [*official, *found]


def download(url: str, out: Path, *, sha256: Optional[str] = None, size: Optional[int] = None, source: Optional[str] = None,
             mirrors: Optional[dict[str, list[str]]] = None, rounds: int = 3, say: Callable[[str], None] = lambda line: None) -> Path:
    """`url` into `out`. A file already there with the right SHA-256 is left alone. Raises DownloadError."""
    out = Path(out)
    out.parent.mkdir(parents=True, exist_ok=True)
    if sha256 and _bytes(out) and (size is None or _bytes(out) == size) and sha256_file(out) == sha256:
        discard(out)
        return out
    part = partial(out)
    if not part.exists() and size and 0 < _bytes(out) < size:
        out.replace(part)  # an older Remiqora wrote unfinished downloads under the final name

    note = _read_note(out)
    same = note.get("sha256") == sha256 if sha256 and note.get("sha256") else note.get("url") == url
    # with no note only the final hash can tell, so without one either there is nothing to go on
    if (note and not same) or (not sha256 and not note.get("etag")) or (size and _bytes(part) > size):
        discard(out)
        note = {}
    note = {"url": url, "sha256": sha256, "etag": note.get("etag"), "mirrors": note.get("mirrors") or []}

    ways = routes(url, sha256, source_choice(source), mirrors)
    route = ways[0]
    settled_at: Optional[float] = None
    started_over = False
    resumed = _bytes(part) > 0
    replaced = False
    turn = 0

    def start_over() -> None:
        nonlocal resumed
        discard(out)
        note.update(etag=None, mirrors=[])
        resumed = False

    def give_up() -> DownloadError:
        kept = _bytes(part)
        lines = [f"Could not download {out.name}."]
        seen: set[tuple[str, str]] = set()
        for w in ways:
            if w.reason and (w.host, w.reason) not in seen:
                seen.add((w.host, w.reason))
                lines.append(f"{w.host}{'' if w.official else ' (mirror)'}: {w.reason}.")
        if replaced:
            lines.append("The file was replaced at its source: update Remiqora or report it.")
            return DownloadError(" ".join(lines))
        hint = "Check the internet connection, and the VPN, proxy or firewall if you use one, then try again"
        lines.append(hint + (f": the download continues from {kept / 1e6:.0f} MB." if kept else "."))
        if sha256 and source_choice(source) == "official":
            lines.append("Mirrors are switched off in the download source setting.")
        return DownloadError(" ".join(lines))

    def after_slow() -> Route:
        """The next connection to measure, or the fastest one seen."""
        nonlocal settled_at
        best = max((w.speed or 0) for w in ways)
        for w in ways:
            if not w.dead and w.speed is None and (w.official or best < CRAWL):
                return w
        settled_at = time.monotonic()
        return max((w for w in ways if not w.dead), key=lambda w: w.speed or 0)

    def fetch(way: Route) -> None:
        nonlocal settled_at, resumed
        have = _bytes(part)
        if size and have == size:
            return
        headers = {}
        if have:
            headers["Range"] = f"bytes={have}-"
            if way.official and note["etag"]:
                headers["If-Range"] = note["etag"]
        reply = (_open_curl if way.curl else _open_direct)(way.url, headers)
        try:
            if reply.status == 416 and have:
                if sha256:
                    return  # nothing after what we have: the hash decides
                raise _Changed("the file there is shorter than what was downloaded")
            if reply.status not in (200, 206):
                raise _Refused(reply.status)
            length = int(reply.headers.get("content-length") or 0)
            if have and reply.status == 200:
                if not way.official:
                    raise _Broken("cannot continue a download")  # a mirror must not cost us what we have
                have = 0  # the file changed, or this server cannot continue one: from the start
                note["mirrors"] = []
                resumed = False
            if reply.status == 206:
                span = reply.headers.get("content-range", "")
                if not span.startswith(f"bytes {have}-"):
                    raise _Broken("sent another part of the file")
                total = int(span.rpartition("/")[2]) if span.rpartition("/")[2].isdigit() else 0
            else:
                total = length
            if size and total and total != size:
                raise _Changed(f"the file there has {total} bytes instead of {size}")
            etag = reply.headers.get("etag", "")
            if way.official:
                note["etag"] = etag if etag and not etag.startswith("W/") else None
            elif way.host not in note["mirrors"]:
                note["mirrors"].append(way.host)
            _write_note(out, note)

            got = 0
            since, base = time.monotonic(), 0
            with open(part, "ab" if have else "wb", buffering=1024 * 1024) as f:
                for block in reply.blocks:
                    f.write(block)
                    got += len(block)
                    now = time.monotonic()
                    if now - since < WINDOW:
                        continue
                    speed = (got - base) / (now - since)
                    since, base = now, got
                    if speed >= GOOD:
                        way.speed = speed
                        continue
                    if settled_at is not None:
                        if now - settled_at < REVIEW:
                            continue
                        settled_at = None
                        for w in ways:
                            w.speed = None
                    way.speed = speed
                    say(f"{way.host}: {speed / 1e6:.2f} MB/s")
                    if after_slow() is not way:
                        raise _Slow
            if total and have + got < total:
                raise _Broken("the connection was cut off")
        finally:
            reply.close()

    while True:
        before = _bytes(part)
        try:
            say(f"{'continuing' if before else 'downloading'} {out.name} from {route.host}{' with curl' if route.curl else ''}")
            fetch(route)
        except _Slow:
            route = after_slow()
            continue
        except _Changed as exc:
            route.reason, route.dead = str(exc), True
            if route.official:
                replaced = True
                # the source replaced the file: a partial copy is of no use, and neither is what is there now
                for w in ways:
                    w.dead = w.dead or w.official
                if not sha256:
                    start_over()
                    if not started_over:
                        started_over = True
                        for w in ways:
                            w.dead = False
                        continue
        except _Refused as exc:
            route.reason = str(exc)
            if route.official and exc.status in (401, 404, 410):
                raise DownloadError(f"{route.host} does not have {out.name} any more or does not give it out (HTTP {exc.status}). "
                                    "Trying again will not help: update Remiqora or report it.") from exc
            route.dead = route.dead or exc.status < 500 and exc.status != 429
        except _Broken as exc:
            route.reason = str(exc)
            if _bytes(part) - before > 1_000_000:
                continue  # it was going well: the same source again, from where it stopped
            if any(w.speed for w in ways):
                route.speed = 0.0  # measured: worse than the ones that send something
        except OSError as exc:
            raise DownloadError(f"Could not write {part}: {exc.strerror or exc}. Check the free space and that the folder "
                                "can be written to, then try again.") from exc
        else:
            if sha256 is None or sha256_file(part) == sha256:
                part.replace(out)
                _note(out).unlink(missing_ok=True)
                return out
            blamed = [w for w in ways if w.host in note["mirrors"] and not w.official]
            for w in blamed:
                w.dead, w.reason = True, "sent a file that does not match the expected SHA-256, so it was thrown away"
            again = bool(blamed) or (resumed and not started_over)
            started_over = True
            start_over()
            if not again:
                raise DownloadError(f"{out.name} from {route.host} does not match the expected SHA-256 and was thrown away. "
                                    "Try again; if it repeats, something on the way changes the file (a proxy, an antivirus) or it was replaced at the source.")
            say("the file did not match its SHA-256: starting over")
            settled_at = None
        if any(w.speed for w in ways if not w.dead):
            route = after_slow()
            continue
        # the next one alive; after a full round, a pause
        alive = [w for w in ways if not w.dead]
        at = ways.index(route)
        after = [w for w in ways[at + 1:] if not w.dead]
        if not alive:
            raise give_up()
        if not after:
            turn += 1
            if turn >= rounds:
                raise give_up()
            time.sleep(BACKOFF * 2 ** turn)
        route = (after or alive)[0]


def crawls(url: str, seconds: float = 8.0) -> bool:
    """The official source cannot be reached from here or is very slow, by the first megabyte of `url`."""
    began = time.monotonic()
    got = 0
    try:
        reply = _open_direct(url, {"Range": "bytes=0-1048575"})
        try:
            if reply.status not in (200, 206):
                return reply.status in (403, 429, 451) or reply.status >= 500
            for block in reply.blocks:
                got += len(block)
                if got >= 1_000_000 or time.monotonic() - began > seconds:
                    break
        finally:
            reply.close()
    except _Broken:
        return True
    return got < 1_000_000 and got / max(time.monotonic() - began, 0.001) < CRAWL


# ---------------------------------------------------------------- what is downloaded with it

def ace_music(folder: Path, names: list[str], say: Callable[[str], None], source: Optional[str] = None,
              mirrors: Optional[dict[str, list[str]]] = None, pins: Optional[dict] = None) -> None:
    """ACE Music's weights file by file, each checked against ace_music_files.json (so from a mirror too). The usual
    way is `hf download`, which is faster; this is for when Hugging Face cannot be reached."""
    pins = pins or json.loads((_HERE / "ace_music_files.json").read_text(encoding="utf-8"))
    base = f"https://huggingface.co/{pins['repo']}/resolve/{pins['revision']}/"
    # the weights last: a folder with config.json and its .safetensors counts as whole
    for f in sorted(pins["files"], key=lambda f: (f["path"].endswith(".safetensors"), -f["path"].count("/"))):
        if f["path"] in names or f["path"].split("/")[0] in names:
            download(base + urllib.parse.quote(f["path"]), folder / f["path"], sha256=f["sha256"], size=f["bytes"], source=source, mirrors=mirrors, say=say)
    # what `hf download` left half way is not needed any more, and marks the folder as unfinished
    for name in names:
        for left in (folder / ".cache" / "huggingface" / "download" / name).rglob("*.incomplete"):
            left.unlink(missing_ok=True)


def _listed(endpoint: str, repo: str, revision: str) -> dict[str, dict]:
    """Hugging Face's own list of a repository's files, {} when it cannot be read."""
    url = f"{endpoint}/api/models/{repo}/tree/{urllib.parse.quote(revision, safe='')}?recursive=1"
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "remiqora"}), timeout=TIMEOUT) as r:
            return {e["path"]: e for e in json.load(r) if e.get("type") == "file"}
    except Exception:  # noqa: BLE001 - offline, a rate limit: then the pinned hashes are used (yue2_files.json)
        return {}


def yue2_package(package: str, overwrite: bool, say: Callable[[str], None], mirrors: Optional[dict[str, list[str]]] = None,
                 pins: Optional[dict] = None) -> int:
    """`tools/model_manager_v2.py install <package>` in the current folder, with its file download replaced by the one
    here: the manager starts a 4-7 GB file from zero after any interruption."""
    path = Path("tools") / "model_manager_v2.py"
    spec = importlib.util.spec_from_file_location("model_manager_v2", path)
    assert spec and spec.loader
    manager = importlib.util.module_from_spec(spec)
    sys.modules["model_manager_v2"] = manager
    spec.loader.exec_module(manager)
    lists: dict[tuple[str, str], dict[str, dict]] = {}
    pins = pins or json.loads((_HERE / "yue2_files.json").read_text(encoding="utf-8"))
    pinned = {(r["repo"], f["path"]): {**f, "revision": r["revision"]} for r in pins["repos"] for f in r["files"]}

    def download_file(record, remote_path, output_path, progress=None, cancel_file=None) -> None:
        repo, revision = record.download["repo"], manager.package_revision(record)
        endpoint = manager.hf_endpoint()
        if (repo, revision) not in lists:
            lists[repo, revision] = _listed(endpoint, repo, revision)
        lfs = (lists[repo, revision].get(remote_path) or {}).get("lfs") or {}
        sha256, size = lfs.get("oid"), lfs.get("size")
        url = official = manager.hf_url(repo, revision, remote_path)
        pin = pinned.get((repo, remote_path))
        if not lists[repo, revision] and pin:
            # Hugging Face does not answer: the revision we know the hashes of, so that a mirror can serve it
            url, sha256, size = manager.hf_url(repo, pin["revision"], remote_path), pin["sha256"], pin["bytes"]
        # outside the manager's staging folder, which it makes anew every time
        kept = Path("models") / ".remiqora-partial" / hashlib.sha1(official.encode()).hexdigest()[:12] / Path(remote_path).name
        download(url, kept, sha256=sha256, size=size, mirrors=mirrors, say=say)
        output_path.parent.mkdir(parents=True, exist_ok=True)
        shutil.move(kept, output_path)
        shutil.rmtree(kept.parent, ignore_errors=True)

    manager.download_file = download_file
    sys.argv = [str(path), "install", package, *(["--overwrite"] if overwrite else [])]
    return manager.main() or 0


def main(argv: Optional[list[str]] = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    sub = parser.add_subparsers(dest="what", required=True)
    p = sub.add_parser("file")
    p.add_argument("--url", required=True)
    p.add_argument("--out", required=True, type=Path)
    p.add_argument("--sha256")
    p.add_argument("--bytes", type=int)
    p = sub.add_parser("ace-music")
    p.add_argument("--out", required=True, type=Path)
    p.add_argument("names", nargs="+", help="config.json and folders of the repository")
    p = sub.add_parser("yue2")
    p.add_argument("package")
    p.add_argument("--overwrite", action="store_true")
    args = parser.parse_args(argv)

    def say(line: str) -> None:
        print(line, flush=True)

    try:
        if args.what == "file":
            download(args.url, args.out, sha256=args.sha256, size=args.bytes, say=say)
        elif args.what == "ace-music":
            ace_music(args.out, args.names, say)
        else:
            return yue2_package(args.package, args.overwrite, say)
    except DownloadError as exc:
        print(ERROR_PREFIX + str(exc), flush=True)
        return 1
    except (OSError, http.client.HTTPException) as exc:
        # the model manager's own small requests
        print(f"{ERROR_PREFIX}Hugging Face could not be reached: {_reason(exc)}. Check the internet connection, then try again.", flush=True)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
