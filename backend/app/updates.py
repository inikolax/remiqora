"""Is there a newer Remiqora: the version that runs here and the latest release on GitHub. Asked at most once a day, and
only while the user has not switched it off (Models and settings, General). The request carries nothing about the user."""
from __future__ import annotations

import asyncio
import json
import os
import re
import sys
import time
from pathlib import Path
from typing import Any, Optional

import httpx

from . import db

REPO = "inikolax/remiqora"
# not /releases/latest: it leaves out pre-releases, and so far every release is one
API = f"https://api.github.com/repos/{REPO}/releases?per_page=15"
ENABLED_KEY = "updates.enabled"
FOUND_KEY = "updates.found"
EVERY_S = 24 * 3600
RETRY_S = 3600  # after a failed request
# what a release must hold to be an update here; Linux runs from the source, so any release will do
_FILES = {"win32": ".exe", "darwin": ".dmg"}
_TAG = re.compile(r"v?(\d{1,4})\.(\d{1,4})\.(\d{1,4})")

_lock = asyncio.Lock()
_failed_at: Optional[float] = None


def parse(version: Any) -> Optional[tuple[int, ...]]:
    found = _TAG.fullmatch(version) if isinstance(version, str) else None
    return tuple(int(n) for n in found.groups()) if found else None


def current() -> Optional[str]:
    """The desktop app says it (desktop/src/server.js); a checkout reads the same package.json."""
    said = os.getenv("REMIQORA_VERSION", "")
    if parse(said):
        return said.removeprefix("v")
    try:
        path = Path(__file__).resolve().parents[2] / "desktop" / "package.json"
        said = json.loads(path.read_text(encoding="utf-8"))["version"]
    except (OSError, ValueError, KeyError, TypeError):
        return None
    return said if parse(said) else None


def enabled() -> bool:
    return db.get_setting(ENABLED_KEY, "") != "false"


def set_enabled(on: bool) -> None:
    db.set_setting(ENABLED_KEY, "true" if on else "false")


def newest(releases: Any, platform: str = sys.platform) -> Optional[str]:
    """The highest version among the published releases that have a file for this system, as "0.10.0"."""
    if not isinstance(releases, list):
        raise ValueError("not a list of releases")
    ending, best = _FILES.get(platform), None
    for release in releases:
        if not isinstance(release, dict) or release.get("draft"):
            continue
        version = parse(release.get("tag_name"))
        names = [str(a.get("name", "")).lower() for a in release.get("assets") or [] if isinstance(a, dict)]
        if version and (ending is None or any(n.endswith(ending) for n in names)):
            best = max(best or version, version)
    return ".".join(map(str, best)) if best else None


def _found() -> dict[str, Any]:
    try:
        raw = json.loads(db.get_setting(FOUND_KEY, "") or "{}")
        at = raw.get("at")
        if isinstance(at, (int, float)) and (raw.get("version") is None or parse(raw["version"])):
            return {"at": at, "version": raw.get("version")}
    except (ValueError, AttributeError):
        pass
    return {"at": None, "version": None}


def _client() -> httpx.AsyncClient:
    return httpx.AsyncClient(timeout=10, follow_redirects=True,
                             headers={"User-Agent": "Remiqora", "Accept": "application/vnd.github+json"})


def _due() -> bool:
    now, at = time.time(), _found()["at"]
    # a time in the future: the clock was moved back
    if at is not None and 0 <= now - at < EVERY_S:
        return False
    return _failed_at is None or not 0 <= now - _failed_at < RETRY_S


async def check(force: bool = False) -> dict[str, Any]:
    """What is known, after asking GitHub when it is time (or when told to). Never raises for a failed request."""
    global _failed_at
    async with _lock:
        if force or (enabled() and _due()):
            try:
                async with _client() as client:
                    answer = await client.get(API)
                    answer.raise_for_status()
                    version = newest(answer.json())
                db.set_setting(FOUND_KEY, json.dumps({"at": time.time(), "version": version}))
                _failed_at = None
            except (httpx.HTTPError, ValueError):
                _failed_at = time.time()
    return state()


def state() -> dict[str, Any]:
    found, mine = _found(), current()
    latest = found["version"]
    newer = bool(latest and mine and parse(latest) > parse(mine))
    return {"current": mine, "enabled": enabled(), "latest": latest, "newer": newer, "checked_at": found["at"],
            "failed": _failed_at is not None,
            "url": f"https://github.com/{REPO}/releases/tag/v{latest}" if newer else None}
