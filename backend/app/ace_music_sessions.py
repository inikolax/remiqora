"""The ACE Music service's own copy of a Remiqora take: one folder per song (a "version") in
ACE_MUSIC_DIR/library/versions/<session id>, about 46 MB with its checkpoint, kept so the take can be regenerated from
(Retake). A take keeps the id as params.session_id.

When the last track that names a session is deleted for good (db._remove_files_of), its folder goes too. Nothing else
is ever removed here: the same library holds the songs made in ACE Music's own page, outside Remiqora, so there is
no pruning of folders no track names. Only a folder that is a session of the service (a 32-hex-digit name, the
service's valid_id, with its session.json) directly inside library/versions is removed, and only while no service
runs on the library (it keeps its songs in memory and would lose track of a folder taken from under it); otherwise
the removal waits in db.pending_deletions for the next start of the backend.
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path
from typing import Any, Optional

from .config import ACE_MUSIC_DIR

# the service's --out folder (config.MODELS["ace_music"]); a test points it elsewhere
LIBRARY_DIR = ACE_MUSIC_DIR / "library"

# the service's own valid_id (daemon/mod.rs): new_id() is a uuid4 in lowercase hex
_SESSION_ID = re.compile(r"[0-9a-f]{32}")


def versions_dir() -> Path:
    return LIBRARY_DIR / "versions"


def session_id_of(params_json: Any) -> Optional[str]:
    """The valid session id a track's params name, or None."""
    try:
        params = json.loads(params_json or "{}")
    except (TypeError, ValueError):
        return None
    sid = params.get("session_id") if isinstance(params, dict) else None
    return sid if isinstance(sid, str) and _SESSION_ID.fullmatch(sid) else None


def session_dir(session_id: Any) -> Optional[Path]:
    """The folder of a session id, None for anything that is not one (no separators, dots or other names)."""
    if not isinstance(session_id, str) or not _SESSION_ID.fullmatch(session_id):
        return None
    return versions_dir() / session_id


def is_session_dir(path: Path) -> bool:
    """A service session folder directly inside library/versions: the only kind of path removed from here."""
    try:
        root = versions_dir().resolve()
        resolved = path.resolve()
    except OSError:
        return False
    return (resolved.parent == root and bool(_SESSION_ID.fullmatch(resolved.name))
            and not path.is_symlink() and (path / "session.json").is_file())


def library_in_use() -> bool:
    """A service runs on the library now: the one Remiqora starts (any state but stopped), or another one (ACE Music
    started on its own), which holds library/service.lock exclusively while it owns the library."""
    from .orchestrator.manager import manager
    from .orchestrator.state import ModelStatus

    rs = manager.state.models.get("ace_music")
    if rs is not None and rs.status != ModelStatus.STOPPED:
        return True
    return _lock_held(LIBRARY_DIR / "service.lock")


def _lock_held(lock: Path) -> bool:
    if not lock.is_file():
        return False
    try:
        f = open(lock, "r+b")  # noqa: SIM115 - closed below
    except OSError:
        return True  # it cannot even be opened: take it as held
    try:
        if sys.platform == "win32":
            import msvcrt

            # the service locks the whole file (LockFileEx); a one-byte lock at the start overlaps it
            try:
                msvcrt.locking(f.fileno(), msvcrt.LK_NBLCK, 1)
            except OSError:
                return True
            msvcrt.locking(f.fileno(), msvcrt.LK_UNLCK, 1)
            return False
        import fcntl

        try:
            fcntl.flock(f.fileno(), fcntl.LOCK_EX | fcntl.LOCK_NB)
        except OSError:
            return True
        fcntl.flock(f.fileno(), fcntl.LOCK_UN)
        return False
    finally:
        f.close()
