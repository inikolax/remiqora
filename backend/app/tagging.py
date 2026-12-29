"""Audio tags for downloaded tracks: ID3v2 for MP3, Vorbis comments for FLAC, Opus and Ogg, MP4 atoms for M4A, RIFF
INFO for WAV.

The stored file is never touched. A tagged copy is made on demand with ffmpeg (already a
dependency of the app), stream-copied, so it costs no re-encode. That also keeps the app free of
a tagging library: the usual one, mutagen, is GPL, while Remiqora is MIT.
"""
from __future__ import annotations

import asyncio
import base64
import os
import re
import struct
import subprocess
import tempfile
import unicodedata
from datetime import datetime
from pathlib import Path
from typing import Any, Mapping, Optional

from . import aproc
from .config import DATA_DIR, MODELS
from .api.routes_yue2_upload import get_ffmpeg_bin

TITLE_MAX = 64

# Which kinds of track are AI output. "upload" is the user's own file and "editor" is a mix made
# in the app, so neither is labelled as AI-generated.
AI_MODELS = {"ace_step", "yue2", "stable_audio", "ace_music", "speech", "ace_music_api"}
# origins that are no engine of ours
OTHER_LABELS = {"speech": "Supertonic 3", "ace_music_api": "ACE Music API"}

YUE2_LICENSE_NOTE = "YuE2-3B weights are CC BY-NC 4.0: non-commercial use, credit the model when sharing."
# The ACE Music v1 Flash Community License asks products built on it to name "ACE Music" with a link.
ACE_MUSIC_LICENSE_NOTE = "Made with ACE Music (https://acemusic.ai), ACE Music v1 Flash Community License."
SPEECH_LICENSE_NOTE = "Synthetic voice: Supertonic 3 by Supertone, BigScience Open RAIL-M licence."
STABLE_AUDIO_LICENSE_NOTE = "Stable Audio 3 weights are under the Stability AI Community License (free below $1M annual revenue)."


def short_title(title: str) -> str:
    """The track title is often the whole style prompt; a tag wants something a player can show."""
    text = " ".join((title or "").split())
    if len(text) <= TITLE_MAX:
        return text or "Untitled"
    cut = text[:TITLE_MAX].rsplit(" ", 1)[0].rstrip(",;:-")
    return (cut or text[:TITLE_MAX]) + "…"


# Genre names a player can sort by, with the spellings a style prompt tends to use for them
# (matched on whole words, case-insensitively, hyphens as spaces). Longer phrases win, so "deep
# house" is Deep House and not House, and "synth pop" is Synth-pop and not Pop.
GENRE_SYNONYMS: dict[str, tuple[str, ...]] = {
    "Trance": ("trance", "eurotrance", "euro trance", "goa", "uplifting trance", "progressive trance"),
    "Psytrance": ("psytrance", "psy trance", "psychedelic trance", "full on"),
    "Eurodance": ("eurodance", "euro dance", "euro house", "eurohouse"),
    "Techno": ("techno", "hard techno", "minimal techno", "acid techno"),
    "House": ("house", "progressive house", "electro house", "funky house", "french house", "disco house"),
    "Deep House": ("deep house",),
    "Tech House": ("tech house",),
    "Drum & Bass": ("drum and bass", "drum n bass", "dnb", "d&b", "liquid funk", "neurofunk"),
    "Jungle": ("jungle",),
    "Dubstep": ("dubstep", "brostep"),
    "Breakbeat": ("breakbeat", "breaks", "big beat"),
    "Hardstyle": ("hardstyle", "hard dance", "hardcore techno", "gabber", "happy hardcore"),
    "Synthwave": ("synthwave", "retrowave", "outrun", "darksynth"),
    "Vaporwave": ("vaporwave",),
    "Synth-pop": ("synth pop", "synthpop", "electropop", "electro pop"),
    "Electro": ("electro", "electro funk"),
    "Electronic": ("electronic", "electronica", "edm", "idm"),
    "Ambient": ("ambient", "drone", "dark ambient"),
    "Chillout": ("chillout", "chill out", "chillwave", "downtempo", "lounge"),
    "Trip Hop": ("trip hop", "triphop"),
    "Future Bass": ("future bass",),
    "Trap": ("trap",),
    "Lo-Fi Hip Hop": ("lofi hip hop", "lo fi hip hop", "lofi", "lo fi"),
    "Hip-Hop": ("hip hop", "hiphop", "rap", "boom bap", "drill"),
    "R&B": ("r&b", "rnb", "r and b", "contemporary r&b"),
    "Disco": ("disco", "nu disco", "italo disco", "eurodisco"),
    "Funk": ("funk", "g funk"),
    "Soul": ("soul", "neo soul", "motown"),
    "Garage": ("uk garage", "garage", "2 step"),
    "Dance": ("dance", "dance pop", "club"),
    "Pop": ("pop", "dream pop", "indie pop", "k pop", "j pop", "city pop", "art pop", "power pop"),
    "Indie": ("indie", "indie rock", "indie folk", "bedroom pop"),
    "Rock": ("rock", "hard rock", "classic rock", "soft rock", "garage rock", "progressive rock", "prog rock", "psychedelic rock", "rock and roll", "post rock"),
    "Alternative": ("alternative", "alt rock", "grunge", "shoegaze", "emo", "post punk"),
    "Punk": ("punk", "pop punk", "hardcore punk"),
    "Metal": ("metal", "heavy metal", "thrash metal", "death metal", "black metal", "power metal", "metalcore", "doom metal"),
    "Folk": ("folk", "acoustic folk", "celtic", "singer songwriter"),
    "Country": ("country", "bluegrass", "americana", "western"),
    "Blues": ("blues", "delta blues"),
    "Jazz": ("jazz", "smooth jazz", "swing", "bebop", "acid jazz", "jazz fusion"),
    "Reggae": ("reggae", "dub", "dancehall", "ska", "reggaeton"),
    "Latin": ("latin", "salsa", "bossa nova", "bachata", "cumbia", "tango", "flamenco"),
    "Classical": ("classical", "baroque", "chamber", "piano sonata", "symphony", "opera"),
    "Soundtrack": ("soundtrack", "cinematic", "orchestral", "film score", "epic orchestral", "game music"),
    "Chiptune": ("chiptune", "8 bit", "8bit", "bitpop", "video game music"),
    "Gospel": ("gospel", "worship"),
    "World": ("world music", "afrobeat", "afrobeats", "balkan", "klezmer"),
    "Children's Music": ("lullaby", "nursery rhyme", "children"),
}

# Words that are also everyday English ("a house on a hill", "dance floor", "country road"). They only
# count as a genre when a whole style tag is exactly that word, e.g. the tag "house".
AMBIGUOUS_PHRASES = {
    "house", "club", "dance", "country", "soul", "western", "drone", "breaks", "goa", "swing", "dub",
    "garage", "trap", "jungle", "lounge", "chamber", "opera", "rap", "children", "folk", "worship",
    "electro", "emo", "punk", "metal", "blues", "latin", "world",
}

_GENRE_PATTERNS: list[tuple[int, "re.Pattern[str]", str, str]] = sorted(
    (
        (len(phrase), re.compile(r"(?<![a-z0-9&])" + re.escape(phrase) + r"(?![a-z0-9&])"), genre, phrase)
        for genre, phrases in GENRE_SYNONYMS.items()
        for phrase in phrases
    ),
    key=lambda item: -item[0],
)


def _normalise(text: str) -> str:
    return " ".join(re.sub(r"[-_/]+", " ", str(text).lower()).split())


def _genre_in(text: str) -> Optional[str]:
    """The genre named by the longest matching phrase in `text`, or None."""
    norm = _normalise(text)
    for _, pattern, genre, phrase in _GENRE_PATTERNS:
        if phrase in AMBIGUOUS_PHRASES and norm != phrase:
            continue
        if pattern.search(norm):
            return genre
    return None


def guess_genre(params: Mapping[str, Any], title: str = "") -> Optional[str]:
    """A real genre for the tag, or None. An explicit `genre` param wins; otherwise the style tags
    are read left to right (the genre usually comes first) and the first one that names a genre
    decides; a prompt written as plain prose is searched as a whole as a last resort."""
    explicit = str(params.get("genre") or "").strip()
    if explicit:
        return _genre_in(explicit) or explicit[:40]
    for key in ("style", "prompt", "caption", "sample_query"):
        raw = str(params.get(key) or "")
        for tag in raw.split(","):
            found = _genre_in(tag)
            if found:
                return found
    for key in ("style", "prompt", "caption", "sample_query"):
        found = _genre_in(str(params.get(key) or ""))
        if found:
            return found
    return _genre_in(title)


def created_date(created_at: str) -> str:
    """The day the track was made as YYYY-MM-DD, in the computer's own time zone (the database keeps UTC,
    so a track made at 1 a.m. local time would otherwise carry yesterday's date). ffmpeg turns this into
    TYER + TDAT for MP3 (ID3v2.3) and keeps it whole for FLAC and WAV."""
    text = str(created_at or "")
    try:
        return datetime.fromisoformat(text.replace("Z", "+00:00")).astimezone().date().isoformat()
    except ValueError:
        return text[:10] if re.match(r"\d{4}-\d{2}-\d{2}", text) else ""


def build_tags(row: Mapping[str, Any], params: Mapping[str, Any], artist: str, album: Optional[str] = None, track_no: Optional[int] = None) -> dict[str, str]:
    """ffmpeg -metadata keys for a track row. Empty values are left out."""
    model = row["model"]
    title = short_title(row["title"])
    tags: dict[str, str] = {
        "title": title,
        "artist": artist.strip(),
        "album": (album or title).strip(),
        "date": created_date(row["created_at"]),
        "encoded_by": "Remiqora",
    }
    if track_no:
        tags["track"] = str(track_no)
    genre = guess_genre(params, row["title"])
    if genre:
        tags["genre"] = genre
    bpm = params.get("bpm")
    if isinstance(bpm, (int, float)) and bpm > 0:
        tags["TBPM"] = str(int(round(bpm)))
    key = params.get("key_scale") or params.get("keyscale")
    if key:
        tags["TKEY"] = str(key)
    lyrics = (row["lyrics"] or "").strip()
    if lyrics:
        tags["lyrics"] = lyrics
    if model in AI_MODELS:
        label = MODELS[model].label if model in MODELS else OTHER_LABELS.get(model, model)
        tags["AI_GENERATED"] = "true"
        tags["GENERATOR"] = label
        if row["seed"] is not None:
            tags["SEED"] = str(row["seed"])
        note = f"Generated with Remiqora ({label})."
        if model == "yue2":
            note += " " + YUE2_LICENSE_NOTE
        elif model == "stable_audio":
            note += " " + STABLE_AUDIO_LICENSE_NOTE
        elif model == "ace_music":
            note += " " + ACE_MUSIC_LICENSE_NOTE
        elif model == "speech":
            note += " " + SPEECH_LICENSE_NOTE
        elif model == "ace_music_api":
            note += " Made online with ACE Music (https://acemusic.ai)."
        tags["comment"] = note
    elif model == "editor":
        change = params.get("voice_change")
        if isinstance(change, Mapping):
            # the song below the new voice is still the engine's: its terms go with it
            notes = {"yue2": YUE2_LICENSE_NOTE, "stable_audio": STABLE_AUDIO_LICENSE_NOTE, "ace_music": ACE_MUSIC_LICENSE_NOTE}
            tags["comment"] = " ".join(filter(None, (f"Voice changed in Remiqora ({change.get('model')}).", notes.get(change.get("source_model")))))
        else:
            tags["comment"] = "Mixed in the Remiqora editor."
    return {k: v for k, v in tags.items() if v}


# names Windows takes for no file, with or without an extension
_RESERVED = re.compile(r"(con|prn|aux|nul|com[0-9\u00b9\u00b2\u00b3]|lpt[0-9\u00b9\u00b2\u00b3])(\..*)?", re.I)
# refused by Windows, control characters, and the marks that turn the direction of text: "song\u202egpm.exe" reads as
# "songexe.mpg"
_BAD_IN_NAME = re.compile(r'[\\/:*?"<>|\x00-\x1f\x7f-\x9f\u200e\u200f\u202a-\u202e\u2066-\u2069]+')


def safe_name(text: str, fallback: str = "track", limit: int = 120) -> str:
    """`text` as the name of a file without its extension, on every system. Letters of any script stay as they are."""
    # lone surrogates (a broken string out of JSON) cannot be written in UTF-8
    text = unicodedata.normalize("NFC", (text or "").encode("utf-8", "replace").decode("utf-8"))
    name = " ".join(_BAD_IN_NAME.sub("_", text).split())[:limit].strip(" .")
    if not name.strip("_"):
        name = fallback
    return f"_{name}" if _RESERVED.fullmatch(name) else name


def download_name(tags: Mapping[str, str], ext: str) -> str:
    return safe_name(f"{tags.get('artist', '')} - {tags.get('title', 'track')}".strip(" -")) + f".{ext}"


# What a track can be downloaded as -> the ffmpeg encoders for it, the first one there is used (none: any ffmpeg writes
# it). Ogg Vorbis only with libvorbis: ffmpeg's own encoder is an experiment and sounds like one.
ENCODERS: dict[str, tuple[str, ...]] = {
    "mp3": ("libmp3lame",), "flac": ("flac",), "wav": (), "m4a": ("aac", "aac_at"), "opus": ("libopus",), "ogg": ("libvorbis",),
}
FORMATS = tuple(ENCODERS)
FORMAT_PATTERN = f"^({'|'.join(FORMATS)})$"
FORMAT_LABELS = {"mp3": "MP3", "flac": "FLAC", "wav": "WAV", "m4a": "M4A (AAC)", "opus": "Opus", "ogg": "Ogg Vorbis"}
MEDIA_TYPES = {"mp3": "audio/mpeg", "flac": "audio/flac", "wav": "audio/wav", "m4a": "audio/mp4", "opus": "audio/ogg",
               "ogg": "audio/ogg"}
# the muxer and the quality of the lossy ones: transparent, not the smallest
_LOSSY = {"mp3": ("mp3", ["-b:a", "320k"]), "m4a": ("ipod", ["-b:a", "256k"]), "opus": ("opus", ["-b:a", "192k"]),
          "ogg": ("ogg", ["-q:a", "8"])}
COVER_MAX_PX = 1000

_encoders: dict[tuple[str, float], frozenset[str]] = {}


def _ffmpeg_encoders(ffmpeg_bin: str) -> frozenset[str]:
    """The encoders this ffmpeg was built with, asked once for each build. Empty when it does not answer."""
    try:
        key = (ffmpeg_bin, os.path.getmtime(ffmpeg_bin))
        if key not in _encoders:
            out = subprocess.run([ffmpeg_bin, "-hide_banner", "-encoders"], capture_output=True, check=True, timeout=PROBE_TIMEOUT_S,
                                 stdin=subprocess.DEVNULL, creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0)).stdout
            _encoders[key] = frozenset(re.findall(r"(?m)^ A\S{5} (\w+)", out.decode("utf-8", "replace")))
        return _encoders[key]
    except (OSError, subprocess.SubprocessError):
        return frozenset()


def encoder_for(fmt: str) -> Optional[str]:
    """The encoder the ffmpeg here has for a format ("" for one that needs none); None: it cannot be written here."""
    ffmpeg_bin = get_ffmpeg_bin()
    if not ffmpeg_bin:
        return None
    if not ENCODERS[fmt]:
        return ""
    have = _ffmpeg_encoders(ffmpeg_bin)
    return next((e for e in ENCODERS[fmt] if e in have), None)


def export_formats() -> list[str]:
    """The formats a track can be converted to here. (It can always be downloaded in its own.)"""
    return [f for f in FORMATS if encoder_for(f) is not None]


def format_problem(fmt: str) -> Optional[str]:
    """Why nothing can be converted to `fmt` here; None when it can."""
    if encoder_for(fmt) is not None:
        return None
    if not get_ffmpeg_bin():
        return f"ffmpeg was not found, so nothing can be converted to {FORMAT_LABELS[fmt]}"
    return f"the ffmpeg on this computer was built without an encoder for {FORMAT_LABELS[fmt]}"


# Tagged / converted download copies live here, not in the system temp folder: a copy whose response never ended
# (the client went away, the backend was killed) is swept at the next start (sweep_download_tmp).
DOWNLOAD_TMP_DIR = DATA_DIR / "tmp" / "downloads"

FFMPEG_TIMEOUT_S = 300.0
PROBE_TIMEOUT_S = 30.0


def sweep_download_tmp() -> int:
    """Startup: removes the download copies an earlier run left behind. Returns how many went."""
    n = 0
    if DOWNLOAD_TMP_DIR.is_dir():
        for f in DOWNLOAD_TMP_DIR.iterdir():
            try:
                if f.is_file():
                    f.unlink()
                    n += 1
            except OSError:
                pass
    return n


def _unlink_quietly(path: str) -> None:
    try:
        os.unlink(path)
    except OSError:
        pass


async def _communicate(proc: Any, timeout: float) -> tuple[Optional[bytes], Optional[bytes]]:
    """proc.communicate() within `timeout` seconds; on a timeout (or a cancel) ffmpeg is killed and the error
    re-raised (asyncio.TimeoutError / CancelledError)."""
    try:
        return await asyncio.wait_for(proc.communicate(), timeout)
    except BaseException:
        if proc.returncode is None:
            try:
                proc.kill()
            except (OSError, ProcessLookupError):
                pass
            try:
                await asyncio.wait_for(proc.wait(), 10.0)
            except BaseException:  # noqa: BLE001 - the kill was sent; do not hang the request on the reap
                pass
        raise


async def _run_ffmpeg(cmd: list[str], out: str, timeout: Optional[float] = None) -> bool:
    """Runs ffmpeg to write `out`; False (and `out` removed) when it fails or takes longer than the timeout."""
    try:
        proc = await aproc.create_subprocess_exec(*cmd, stdout=aproc.PIPE, stderr=aproc.PIPE, stream_stdout=False)
        await _communicate(proc, FFMPEG_TIMEOUT_S if timeout is None else timeout)
    except asyncio.TimeoutError:
        _unlink_quietly(out)
        return False
    except BaseException:
        _unlink_quietly(out)
        raise
    ok = proc.returncode == 0 and Path(out).is_file() and Path(out).stat().st_size > 0
    if not ok:
        _unlink_quietly(out)
    return ok


async def probe_audio(ffmpeg_bin: str, src: Path) -> tuple[int, int]:
    """(sample rate, bit depth 16 or 24) of the first audio stream, read from `ffmpeg -i` (no ffprobe needed).
    Unknown values fall back to 44100 / 16; float and 32-bit sources count as 24."""
    proc = await aproc.create_subprocess_exec(ffmpeg_bin, "-hide_banner", "-i", str(src), stdout=aproc.PIPE, stderr=aproc.PIPE, stream_stdout=False)
    try:
        _, err = await _communicate(proc, PROBE_TIMEOUT_S)
    except asyncio.TimeoutError:
        err = b""  # the defaults below
    text = (err or b"").decode("utf-8", "replace")
    line = next((ln for ln in text.splitlines() if "Audio:" in ln), "")
    m = re.search(r"(\d+) Hz", line)
    rate = int(m.group(1)) if m else 44100
    low = line.lower()
    if "24 bit" in low or "s24" in low or re.search(r"\b(s32p?|flt|fltp|dbl|dblp)\b", low):
        depth = 24
    else:
        depth = 16
    return rate, depth


def _temp(ext: str) -> str:
    DOWNLOAD_TMP_DIR.mkdir(parents=True, exist_ok=True)
    fd, path = tempfile.mkstemp(suffix=f".{ext}", dir=str(DOWNLOAD_TMP_DIR))
    os.close(fd)
    return path


_COVER_SCALE = f"scale='if(gt(iw,{COVER_MAX_PX}),{COVER_MAX_PX},iw)':-2,format=yuvj420p"


async def _picture_metadata(ffmpeg_bin: str, cover: Path) -> Optional[str]:
    """The cover as an ffmpeg metadata file (the caller deletes it) with the one tag Opus and Ogg keep a picture in:
    their containers have no place for it as a stream. A file, not an argument: a command line on Windows ends at 32 KB.
    None when the picture cannot be made: the track goes without."""
    from .covers import jpeg_size  # imports the database

    jpeg = _temp("jpg")
    try:
        if not await _run_ffmpeg([ffmpeg_bin, "-hide_banner", "-loglevel", "error", "-y", "-i", str(cover), "-frames:v", "1",
                                  "-c:v", "mjpeg", "-q:v", "2", "-vf", _COVER_SCALE, "-f", "image2", "-update", "1", jpeg], jpeg):
            return None
        data = Path(jpeg).read_bytes()
    finally:
        _unlink_quietly(jpeg)
    width, height = jpeg_size(data) or (0, 0)
    mime = b"image/jpeg"
    # FLAC's picture block (type 3: the front cover)
    block = (struct.pack(">II", 3, len(mime)) + mime + struct.pack(">I", 0)
             + struct.pack(">5I", width, height, 24, 0, len(data)) + data)
    path = _temp("txt")
    value = base64.b64encode(block).decode("ascii").replace("=", "\\=")
    Path(path).write_text(f";FFMETADATA1\nMETADATA_BLOCK_PICTURE={value}\n", encoding="ascii", newline="\n")
    return path


async def write_tagged_copy(src: Path, tags: Mapping[str, str], cover: Optional[Path] = None, fmt: Optional[str] = None) -> Optional[Path]:
    """A tagged copy of `src` in a temp file (the caller deletes it), or None when ffmpeg is missing
    or fails. With `fmt` (one of FORMATS) different from the source format the audio is transcoded in
    the same single pass (mp3 CBR 320k, m4a AAC 256k, opus 192k, ogg quality 8, flac level 5, wav PCM; the source's
    sample rate and bit depth are kept, the lossy ones cap at 48 kHz and opus is always that) and the cover, if any, is
    scaled to a JPEG of at most 1000 px; the caller then must not serve the original. Same format as the source: stream
    copy."""
    ffmpeg_bin = get_ffmpeg_bin()
    if not ffmpeg_bin:
        return None
    src_ext = src.suffix.lower().lstrip(".")
    ext = src_ext
    transcode = bool(fmt) and fmt != src_ext
    encoder: Optional[str] = None
    if transcode:
        ext = fmt
        encoder = await asyncio.to_thread(encoder_for, fmt)
        if encoder is None:
            return None
    has_cover = cover is not None and cover.is_file()
    with_cover = has_cover and ext in {"mp3", "flac", "m4a"}
    picture: Optional[str] = None
    try:
        cmd = [ffmpeg_bin, "-hide_banner", "-loglevel", "error", "-y", "-i", str(src)]
        if with_cover:
            cmd += ["-i", str(cover), "-map", "0:a", "-map", "1:v", "-disposition:v", "attached_pic",
                    "-metadata:s:v", "title=Album cover", "-metadata:s:v", "comment=Cover (front)"]
        else:
            if has_cover and ext in {"opus", "ogg"}:
                picture = await _picture_metadata(ffmpeg_bin, cover)
                if picture:
                    cmd += ["-f", "ffmetadata", "-i", picture]
            cmd += ["-map", "0:a"]
        if transcode:
            rate, depth = await probe_audio(ffmpeg_bin, src)
            if ext in _LOSSY:
                muxer, quality = _LOSSY[ext]
                cmd += ["-c:a", encoder, *quality, "-f", muxer]
                if rate > 48000 or ext == "opus":
                    cmd += ["-ar", "48000"]
            elif ext == "flac":
                cmd += ["-c:a", "flac", "-compression_level", "5"]
                cmd += ["-sample_fmt", "s32", "-bits_per_raw_sample", "24"] if depth == 24 else ["-sample_fmt", "s16"]
            else:
                cmd += ["-c:a", "pcm_s24le" if depth == 24 else "pcm_s16le"]
            if with_cover:
                cmd += ["-c:v", "mjpeg", "-q:v", "2", "-vf", _COVER_SCALE]
        else:
            cmd += ["-c", "copy"]
        cmd += ["-map_metadata", "1" if picture else "-1"]
        if ext == "mp3":
            cmd += ["-id3v2_version", "3"]
        elif ext == "m4a":
            cmd += ["-movflags", "+faststart"]
        for key, value in tags.items():
            # MP4 has its own name for the tempo, and no place for what is not in its list
            cmd += ["-metadata", f"{'tmpo' if ext == 'm4a' and key == 'TBPM' else key}={value}"]
        out = _temp(ext)
        cmd.append(out)
        return Path(out) if await _run_ffmpeg(cmd, out) else None
    finally:
        if picture:
            _unlink_quietly(picture)
