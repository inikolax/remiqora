"""The loudness of the new part in a take made from a song ACE Music did not make.

The engine keeps such a song at its own level (acemusic/backend/song_encoder.py: "The saved latent keeps the song's own
level"), writes new music at the level of its own songs, about -12 LUFS before the export, and joins the two as they are
(section.py join, timeline.py accept). Only then the whole file gets one gain to -16 LUFS (audio_output.track_gain), so the
new part of a quieter song stays 5-8 dB too loud. No field of the request and no stored gain changes that, so it is put
right here, in the file that is saved: a gain on the new part alone. In a song of the engine both parts have one level.

What the engine puts where, in its own rounding: a replaced or inserted part is rendered with MARGIN_S more on each side
(the gain moves over those); after a cut to the end the old music fades into the new for up to FADE_S (the gain follows
that fade). Everything outside is multiplied by exactly 1.
"""
from __future__ import annotations

import logging
import math
import re
import shutil
from pathlib import Path
from typing import NamedTuple, Optional

from . import ace_music_studio as studio

log = logging.getLogger(__name__)

RATE = 48000
FRAMES = 25  # latent frames of the engine in a second
MARGIN_S = 16 / FRAMES
FADE_S = 256 / FRAMES
MIN_S = 0.4  # one block of the loudness measure: a shorter part cannot be measured
NEAR_S = 5.0  # how much of the song next to a join tells its level there
# an ending shorter than this may be only the fade-out, which is no level for new music
ENDING_S = 10.0
SILENT = -50.0  # LUFS
TURN_DOWN, TURN_UP = -12.0, 6.0  # dB, the most the part is changed
SMALL = 0.5  # dB: less is not heard, and the file stays as the engine made it
CEILING = -0.3  # dBFS, for a part that is turned up


class Part(NamedTuple):
    """In seconds: the new music `start`-`end` in the take, instead of `start`-`until` of the source."""

    start: float
    end: float
    until: float
    before: float  # the margin rendered again before it
    after: float
    fade: float  # an open end: how long the old music fades into the new


def new_part(cut: dict, source_s: float, take_s: float) -> Optional[Part]:
    """None when nothing in the take is new (a cut) or all of it is (a variation)."""
    if cut.get("rerender") or cut.get("seconds") is None:
        return None
    if cut.get("until") is None:
        start = int(cut["seconds"] * FRAMES) // 2 * 2 / FRAMES
        fade = min(FADE_S, source_s - start, take_s - start)
        return Part(start, take_s, source_s, 0.0, 0.0, fade) if fade > 0 else None
    total = round(source_s * FRAMES)

    def pair(value: float) -> int:
        return total if value >= source_s - 0.02 else min(round(value * FRAMES / 2) * 2, total)

    first, last = pair(cut["seconds"]), pair(cut["until"])
    frames = last - first if cut.get("length") is None else round(cut["length"] * FRAMES / 2) * 2
    if not frames:
        return None
    if first % 2:  # new music starts at a pair of frames, also at the end of a song of odd length
        first, frames = first - 1, frames + 1
    after = min(16, total - last) / FRAMES
    end = (first + frames) / FRAMES
    return Part(first / FRAMES, min(end, take_s) if after else take_s, last / FRAMES, min(16, first) / FRAMES, after, 0.0)


async def _length(path: Path) -> float:
    said = await studio.ffmpeg("-t", "0.1", "-i", str(path), "-f", "null", "-")
    found = re.search(r"Duration: (\d+):(\d+):([\d.]+)", said)
    if not found:
        raise ValueError("the length of the song is not known")
    return int(found[1]) * 3600 + int(found[2]) * 60 + float(found[3])


async def loudness(path: Path, start: float, end: float) -> Optional[tuple[float, float]]:
    """(LUFS, sample peak in dBFS) of a passage; None when it is too short to measure or silent."""
    if end - start < MIN_S:
        return None
    said = await studio.ffmpeg("-i", str(path), "-map", "0:a:0", "-af",
                               f"atrim={max(0.0, start):.5f}:{end:.5f},ebur128=peak=sample:framelog=quiet", "-f", "null", "-")
    level, peak = re.findall(r"\bI:\s*(-?[\d.]+|-inf) LUFS", said), re.findall(r"\bPeak:\s*(-?[\d.]+|-inf) dBFS", said)
    if not level or not peak or float(level[-1]) < SILENT:
        return None
    return float(level[-1]), float(peak[-1])


async def _wanted(source: Path, take: Path, part: Part, source_s: float, take_s: float) -> Optional[float]:
    """The level the new part should have in the take, in LUFS."""
    async def level(path: Path, start: float, end: float) -> Optional[float]:
        found = await loudness(path, start, end)
        return found[0] if found else None

    replaced = await level(source, part.start, part.until) if part.until - part.start >= 1 else None
    short_ending = bool(part.fade) and part.until - part.start < ENDING_S
    if replaced is None or short_ending:
        near = [await level(source, max(0.0, part.start - NEAR_S), part.start),
                None if part.fade else await level(source, part.until, min(source_s, part.until + NEAR_S))]
        heard = [v for v in near if v is not None]
        around = 10 * math.log10(sum(10 ** (v / 10) for v in heard) / len(heard)) if heard else None
        replaced = max((v for v in (replaced, around) if v is not None), default=None)
    if replaced is None:
        return None
    # the engine's gain of the whole file moved the kept music too: the part has to fit it as it is in the take
    before, after = part.start - part.before, source_s - part.until - part.after
    if part.fade or before >= after:
        kept = (0.0, before), (0.0, before)
    else:
        kept = (source_s - after, source_s), (take_s - after, take_s)
    was, now = await level(source, *kept[0]), await level(take, *kept[1])
    return replaced + (now - was if was is not None and now is not None else 0.0)


def gain_curve(part: Part, gain_db: float) -> str:
    """The gain at sample `n`, as ffmpeg's aeval reads it: exactly 1 outside of the part and its margins."""
    gain = 10 ** (gain_db / 20)
    start = round(part.start * RATE)
    if part.fade:
        # the engine mixes old * (1 - w) + new * w: what makes that as loud as with the new music at `gain`
        w = f"clip((n-{start})/{round(part.fade * RATE)},0,1)"
        kept, new = f"pow(1-{w},2)", f"pow({w},2)"
        return f"sqrt(({kept}+{new})/({kept}+{new}*{gain ** -2:.10f}))"
    ramps = []
    if part.before:
        ramps.append(f"(n-{start - round(part.before * RATE)})/{round(part.before * RATE)}")
    if part.after:
        ramps.append(f"({round((part.end + part.after) * RATE)}-n)/{round(part.after * RATE)}")
    share = ramps[0] if len(ramps) == 1 else f"min({ramps[0]},{ramps[1]})" if ramps else "1"
    return f"pow({gain:.10f},clip({share},0,1))"


async def _fit(source: Path, take: Path, dst: Path, cut: dict, source_s: float, take_s: float) -> float:
    part = new_part(cut, source_s, take_s)
    if part is None:
        return 0.0
    # past the fade when enough follows it, so that the old music in it is not measured
    skip = part.fade if part.end - part.start - part.fade >= 3 else part.fade / 2
    new = await loudness(take, part.start + skip, part.end)
    wanted = await _wanted(source, take, part, source_s, take_s) if new else None
    if new is None or wanted is None:
        return 0.0
    gain = max(TURN_DOWN, min(TURN_UP, wanted - new[0]))
    if gain > 0:
        whole = await loudness(take, part.start - part.before, part.end + part.after)
        gain = min(gain, max(0.0, CEILING - max(new[1], whole[1] if whole else new[1])))
    if abs(gain) < SMALL:
        return 0.0
    await studio.ffmpeg("-i", str(take), "-map", "0:a:0", "-af",
                        f"aformat=sample_fmts=dblp,aeval='val(ch)*{gain_curve(part, gain)}':c=same",
                        "-c:a", "flac", "-sample_fmt", "s32", "-bits_per_raw_sample", "24", str(dst))
    return round(gain, 2)


async def fit(audio: bytes, source: Path, cut: dict, source_s: float, take_s: float) -> tuple[bytes, float]:
    """The take (a FLAC of the engine) with its new part at the level of the song around it, and the gain in dB; the take
    as it was and 0 when it fits already. A take is never lost to this: when it fails, it is saved as the engine made it."""
    if not cut or not take_s or not source.is_file():
        return audio, 0.0
    work = None
    try:
        source_s = source_s or await _length(source)
        work = Path(studio._work("level"))
        take, out = work / "take.flac", work / "fitted.flac"
        take.write_bytes(audio)
        gain = await _fit(source, take, out, cut, source_s, take_s)
        return (out.read_bytes(), gain) if gain else (audio, 0.0)
    except Exception as exc:
        log.warning("the new part keeps the engine's level: %s", exc)
        return audio, 0.0
    finally:
        if work is not None:
            shutil.rmtree(work, ignore_errors=True)
