"""Several tracks as one ZIP, made while it is sent: each file is written (converted and tagged like a single download),
put into the archive and removed, so an export of any size needs room for one track and starts at once.
"""
from __future__ import annotations

import asyncio
import io
import json
import logging
import time
import zipfile
from pathlib import Path
from typing import Any, AsyncIterator, Mapping, Optional, Union

from . import ace_music_studio, covers, db, tagging
from .gen_queue import JobError
from .stems import STEM_NAMES

log = logging.getLogger(__name__)

MAX_TRACKS = 200
# what could not be put in: the archive has begun by then, and an answer can no longer say it
PROBLEMS_FILE = "NOT EXPORTED.txt"
_CHUNK = 1024 * 1024


def stem_paths(row: Mapping[str, Any]) -> dict[str, Path]:
    """The separated parts of a track that are there: {name: file}."""
    stems = json.loads(row["stems_json"] or "{}")
    return {name: Path(p) for name, p in stems.items() if isinstance(p, str) and Path(p).is_file()}


# the song without its voice: a part of some separations, else the other parts added up
INSTRUMENTAL = "instrumental"
# what an export takes besides the songs: nothing, every part there is, or the parts named
Stems = Union[bool, list[str]]


def all_stems(row: Mapping[str, Any]) -> dict[str, Path]:
    """stem_paths() and the parts of the track's other separations (ace_music_studio), the newest one's first. Where two
    have a part of the same name, the track's own stem stands."""
    out = stem_paths(row)
    for files in ace_music_studio.split_files(row):
        for name, path in files.items():
            out.setdefault(name, path)
    return out


def instrumental_parts(row: Mapping[str, Any]) -> list[Path]:
    """The parts an instrumental can be added up from, all of one separation; [] when there are none."""
    own = stem_paths(row)
    if all(name in own for name in STEM_NAMES if name != "vocals"):
        return [own[name] for name in STEM_NAMES if name != "vocals"]
    for files in ace_music_studio.split_files(row):
        rest = [path for name, path in files.items() if not name.startswith(("vocal", "singing", "lead"))]
        if 0 < len(rest) < len(files):
            return rest
    return []


async def stem_file(row: Mapping[str, Any], name: str) -> tuple[Optional[Path], bool]:
    """(the file of a part, whether it was made now: the caller deletes it then); (None, False) when the track has no
    such part. JobError when ffmpeg cannot add up an instrumental."""
    path = (await asyncio.to_thread(all_stems, row)).get(name)
    parts = await asyncio.to_thread(instrumental_parts, row) if path is None and name == INSTRUMENTAL else []
    if not parts:
        return path, False
    made = Path(tagging._temp("wav"))
    try:
        await ace_music_studio.mix(parts, made)
    except BaseException:
        made.unlink(missing_ok=True)
        raise
    return made, True


def wanted_stems(row: Mapping[str, Any], stems: Stems) -> list[str]:
    if stems is not True:
        return stems or []
    names = list(all_stems(row))
    return [*names, INSTRUMENTAL] if names and INSTRUMENTAL not in names and instrumental_parts(row) else names


def parse_stems(raw: Any) -> Stems:
    """true, false, or names: a list, or a text with commas. ValueError."""
    if raw is None or isinstance(raw, bool):
        return bool(raw)
    if isinstance(raw, str):
        if (word := raw.strip().lower()) in ("true", "1", "yes", "on", "t", "y"):
            return True
        if word in ("", "false", "0", "no", "off", "f", "n"):
            return False
        raw = raw.split(",")
    if not isinstance(raw, list) or len(raw) > 20 or not all(isinstance(n, str) and 0 < len(n.strip()) <= 60 for n in raw):
        raise ValueError("stems must be true, false or the names of the parts")
    return list(dict.fromkeys(n.strip() for n in raw))


def check(ids: list[int], fmt: Optional[str], stems: Stems) -> dict[str, Any]:
    """What an archive of these tracks would lack, by looking and without converting: {"ok": the ids whose song goes in,
    "problems": [{id, title, reason, code, stem}]}. A problem with a `stem` (or the code no_stems) is about the parts
    alone: that song is in `ok` too."""
    ok, problems = [], []
    unwritable = tagging.format_problem(fmt) if fmt else None
    ffmpeg = tagging.get_ffmpeg_bin() is not None
    for track_id in ids:
        row = db.get_track(track_id)

        def problem(code: str, reason: str, stem: Optional[str] = None) -> None:
            problems.append({"id": track_id, "title": row["title"] if row is not None else "", "reason": reason, "code": code, "stem": stem})

        if row is None:
            problem("track_not_found", "the track does not exist")
            continue
        src = Path(row["audio_path"] or "")
        try:
            there = src.is_file() and src.stat().st_size > 0
        except OSError:
            there = False
        if not there:
            problem("audio_missing", "its audio file is missing")
            continue
        if unwritable and (stems or src.suffix.lower() != f".{fmt}"):
            problem("no_encoder" if ffmpeg else "ffmpeg_missing", unwritable)
            continue
        ok.append(track_id)
        have = all_stems(row) if stems else {}
        names = wanted_stems(row, stems)
        if stems is True and not names:
            problem("no_stems", "it has no separated parts")
        for name in names:
            if name in have:
                continue
            if name != INSTRUMENTAL or not instrumental_parts(row):
                problem("no_stem", f"it has no separate part {name}", name)
            elif not ffmpeg:
                problem("ffmpeg_missing", "ffmpeg was not found, so the instrumental cannot be added up", name)
    return {"ok": ok, "problems": problems}


async def make_copy(row: Mapping[str, Any], src: Path, fmt: Optional[str], *, stem: Optional[str] = None, album: Optional[str] = None,
                    track_no: Optional[int] = None) -> tuple[Optional[Path], str]:
    """(a tagged copy of the track, or of its stem at `src`, for the caller to delete; its file name). `fmt` None: as it
    is stored. No copy when ffmpeg is missing or fails."""
    params = json.loads(row["params_json"] or "{}")
    tags = tagging.build_tags(row, params, db.get_setting("artist", ""), album=album, track_no=track_no)
    if stem:
        tags["title"] = f"{tags['title']} ({stem})"
    src_ext = src.suffix.lower().lstrip(".")
    cover = covers.captioned_path(row) or covers.cover_path(row)
    convert = {"fmt": fmt} if fmt and fmt != src_ext else {}
    copy = await tagging.write_tagged_copy(src, tags, cover, **convert)
    return copy, tagging.download_name(tags, fmt or src_ext)


class _Sink(io.RawIOBase):
    """Where the archive is written: what came since the last take() is sent on. Not seekable, so ZipFile puts the
    sizes after each file."""

    def __init__(self) -> None:
        self._parts: list[bytes] = []

    def writable(self) -> bool:
        return True

    def write(self, data: Any) -> int:
        self._parts.append(bytes(data))
        return len(self._parts[-1])

    def take(self) -> bytes:
        out, self._parts = b"".join(self._parts), []
        return out


def unique_name(name: str, taken: set[str]) -> str:
    """`name`, or with a number when the archive has it. "Song" and "song" are one file on Windows and macOS."""
    base, _, ext = name.rpartition(".")
    n, out = 1, name
    while out.casefold() in taken:
        n += 1
        out = f"{base} ({n}).{ext}"
    taken.add(out.casefold())
    return out


async def zip_tracks(ids: list[int], fmt: Optional[str], stems: Stems, album: Optional[str]) -> AsyncIterator[bytes]:
    """The archive in pieces. The caller has checked the ids; what fails now is named in PROBLEMS_FILE."""
    sink, taken, problems = _Sink(), {PROBLEMS_FILE.casefold()}, []
    stamp = time.localtime()[:6]
    # level 1: audio hardly gets smaller, but a stored file with its size behind it cannot be read by every unpacker
    archive = zipfile.ZipFile(sink, "w", zipfile.ZIP_DEFLATED, compresslevel=1)
    for number, track_id in enumerate(ids, 1):
        row = db.get_track(track_id)
        if row is None:
            problems.append(f"track {track_id}: it was deleted")
            continue
        for stem in (None, *await asyncio.to_thread(wanted_stems, row, stems)):
            copy: Optional[Path] = None
            made: Optional[Path] = None
            title = " ".join((row["title"] or "").split()) + (f" ({stem})" if stem else "")
            try:
                src = Path(row["audio_path"])
                if stem:
                    try:
                        found, new = await stem_file(row, stem)
                    except JobError as exc:
                        problems.append(f"{title}: {exc}")
                        continue
                    if found is None:
                        problems.append(f"{title}: the track has no such part")
                        continue
                    src, made = found, found if new else None
                if not src.is_file():
                    problems.append(f"{title}: its audio file is missing")
                    continue
                copy, name = await make_copy(row, src, fmt, stem=stem, album=album, track_no=number if album else None)
                if copy is None and fmt and fmt != src.suffix.lower().lstrip("."):
                    problems.append(f"{title}: it could not be converted to {tagging.FORMAT_LABELS[fmt]}")
                    continue
                if album:
                    name = f"{number:02d} {name}"
                file = copy or src
                info = zipfile.ZipInfo(unique_name(name, taken), stamp)
                info.compress_type = zipfile.ZIP_DEFLATED
                info.external_attr = 0o644 << 16
                info.file_size = file.stat().st_size  # from it ZipFile knows whether the entry needs ZIP64
                with open(file, "rb") as f, archive.open(info, "w") as entry:
                    while chunk := await asyncio.to_thread(f.read, _CHUNK):
                        await asyncio.to_thread(entry.write, chunk)
                        if data := sink.take():
                            yield data
            finally:
                for temp in filter(None, (copy, made)):
                    try:
                        temp.unlink(missing_ok=True)
                    except OSError:
                        pass  # still open somewhere: swept at the next start (tagging.sweep_download_tmp)
    if problems:
        log.warning("export of %d tracks: %s", len(ids), "; ".join(problems))
        archive.writestr(PROBLEMS_FILE, "\ufeff" + "\r\n".join(problems) + "\r\n")
    archive.close()
    yield sink.take()
