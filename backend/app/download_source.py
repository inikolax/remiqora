"""Where downloads may come from, as the user chose: `auto` (the official address, a mirror when it cannot be reached or
crawls), `official` (never a mirror) or `mirror` (mirrors first). Kept in a small file in the data folder, not in the
database, because the desktop installer reads and writes the same one (desktop/src/bootstrap/source.js)."""
from __future__ import annotations

from . import fetcher
from .config import DATA_DIR

FILE = DATA_DIR / "download-source.txt"


def get() -> str:
    try:
        saved = FILE.read_text(encoding="utf-8").strip()
    except OSError:
        saved = ""
    return fetcher.source_choice(saved)


def save(source: str) -> None:
    if source not in fetcher.SOURCES:
        raise ValueError(f"download source must be one of {', '.join(fetcher.SOURCES)}")
    FILE.parent.mkdir(parents=True, exist_ok=True)
    tmp = FILE.with_suffix(".tmp")
    tmp.write_text(source, encoding="utf-8")
    tmp.replace(FILE)


def describe() -> dict:
    """For the Models page: the choice, the choices, and the mirrors asked for each official host."""
    mirrors = {fetcher.host_of(k): [fetcher.host_of(m) for m in v] for k, v in fetcher.load_mirrors().items()}
    return {"source": get(), "choices": list(fetcher.SOURCES), "mirrors": mirrors}
