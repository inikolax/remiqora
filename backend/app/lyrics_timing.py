"""Times of the words of a song: what a recogniser heard, tidied, laid onto the song's own lyrics, and written as LRC
or SRT. No engine and no database here (app/ace_music_studio.py has them).

A recogniser mishears sung words, joins and splits them, and fills silence with "ah ah ah": the times are good, the
text is not. So where a track has its own lyrics, they are aligned with the words heard (align) and the lyrics' lines
get the times.
"""
from __future__ import annotations

import re
import unicodedata
from typing import Any, Optional

# a line of section tags only: not sung (the same rule as ace_music_voice._TAGS_LINE and the page's songChange.ts)
_TAGS_LINE = re.compile(r"(?:\[\d{1,2}:\d{2}\]\s*)*(?:\[[^\]]+\]\s*)+")
_INLINE_TAG = re.compile(r"\[[^\]]*\]")
# written without spaces: one token a character, as the recogniser times them
_CLOSED = "\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff"
_TOKEN = re.compile(rf"[{_CLOSED}]|[^\W_{_CLOSED}]+")

# A recogniser that hears no words repeats one very fast: this many in a row, this short on average, are no singing.
REPEATS = 8
REPEAT_S = 0.13
# two words are the same word misheard from this likeness on
ALIKE = 0.45
# in a row with the pair before: keeps the words of a line together instead of picking them from far apart
IN_A_ROW = 0.35
# words heard beside a matched one belong to its line only without a longer pause between them
PAUSE_S = 1.0
# the share of a line's letters found among the words heard
MATCHED = 0.5
# the share of the sung lines that must be matched: below it these are not the words of this recording
FITS = 0.2
LATIN_LINE = 64


def _norm(text: str) -> str:
    return "".join(c for c in unicodedata.normalize("NFKD", text.casefold()) if not unicodedata.combining(c))


def tokens(text: str) -> list[str]:
    return _TOKEN.findall(_norm(text))


def lyric_lines(lyrics: str) -> list[str]:
    """The lyrics by lines, numbered as the page and the engine number them (utils/songChange.ts linesOf)."""
    text = (lyrics or "").replace("\r\n", "\n").replace("\r", "\n").strip()
    return text.split("\n") if text else []


def is_sung(line: str) -> bool:
    return bool(tokens(_INLINE_TAG.sub(" ", line))) and not _TAGS_LINE.fullmatch(line.strip())


# ---------------------------------------------------------------- what was heard

def _heard_words(raw: Any) -> list[dict[str, Any]]:
    out = []
    for w in raw if isinstance(raw, list) else []:
        try:
            word, start, end = str(w["word"]).strip(), float(w["start"]), float(w["end"])
        except (KeyError, TypeError, ValueError):
            continue
        if word and 0 <= start <= end:
            out.append({"word": word, "start": round(start, 3), "end": round(end, 3)})
    return out


def _line_sizes(lines: Any, words: list[dict]) -> Optional[list[int]]:
    """How many of the words each of the recogniser's lines holds; None when the two do not agree."""
    sizes, at = [], 0
    for line in lines if isinstance(lines, list) else []:
        want = "".join(str((line or {}).get("text") or "").split())
        got, count = "", 0
        while len(got) < len(want) and at + count < len(words):
            got += "".join(words[at + count]["word"].split())
            count += 1
        if got != want:
            return None
        sizes.append(count)
        at += count
    return sizes if sizes and at == len(words) else None


def heard(raw: dict) -> list[dict[str, Any]]:
    """The recogniser's lines [{start, end, text, words: [{word, start, end}]}] without its filler."""
    words = _heard_words(raw.get("words"))
    sizes = _line_sizes(raw.get("lines"), words)
    drop: set[int] = set()
    i = 0
    while i < len(words):
        j = i
        while j < len(words) and _norm(words[j]["word"]) == _norm(words[i]["word"]):
            j += 1
        if j - i >= REPEATS and sum(w["end"] - w["start"] for w in words[i:j]) / (j - i) <= REPEAT_S:
            drop.update(range(i, j))
        i = j
    if sizes is None:
        # a line ends at a pause, or when it is long
        sizes, count, length = [], 0, 0
        for k, w in enumerate(words):
            if count and (w["start"] - words[k - 1]["end"] > PAUSE_S or length + len(w["word"]) > LATIN_LINE):
                sizes.append(count)
                count = length = 0
            count, length = count + 1, length + len(w["word"]) + 1
        sizes.append(count)
    out, at = [], 0
    for size in sizes:
        kept = [words[k] for k in range(at, at + size) if k not in drop]
        at += size
        if kept:
            out.append({"start": kept[0]["start"], "end": max(w["end"] for w in kept), "text": _join(kept), "words": kept})
    return out


def _join(words: list[dict]) -> str:
    text = ""
    for w in words:
        glued = text and re.search(rf"[{_CLOSED}]$", text) and re.match(rf"[{_CLOSED}]", w["word"])
        text += ("" if not text or glued else " ") + w["word"]
    return text


# ---------------------------------------------------------------- onto the lyrics

def _alike(a: str, b: str) -> float:
    """0 to 1 by the pairs of letters two words share."""
    if a == b:
        return 1.0
    if min(len(a), len(b)) < 2 or min(len(a), len(b)) * 3 < max(len(a), len(b)):
        return 0.0
    pairs = [{(w[k:k + 2], w[:k].count(w[k:k + 2])) for k in range(len(w) - 1)} | {("^", w[0]), ("$", w[-1])} for w in (a, b)]
    return 2 * len(pairs[0] & pairs[1]) / (len(pairs[0]) + len(pairs[1]))


def _pairs(a: list[str], b: list[str]) -> list[tuple[int, int, float]]:
    """The best way to lay the words `a` onto `b`, in order: [(index in a, index in b, likeness)]."""
    known: dict[tuple[str, str], float] = {}
    n, m = len(a), len(b)
    # m_*: the best score of a path that ends in a pair at this cell; g_*: of any path up to it
    g_prev, m_prev = [0.0] * (m + 1), [-1e9] * (m + 1)
    step: list[bytearray] = []  # bit 0: the best path up to here ends in a pair, 1: it comes from above, 2: the pair follows a pair
    for i in range(1, n + 1):
        g, mm, marks = [0.0] * (m + 1), [-1e9] * (m + 1), bytearray(m + 1)
        word = a[i - 1]
        for j in range(1, m + 1):
            key = (word, b[j - 1])
            like = known.get(key)
            if like is None:
                like = known[key] = _alike(*key)
            mark = 0
            if like >= ALIKE:
                gain = like * (0.4 if len(word) < 3 and word.isalpha() and ord(word[0]) < 0x3000 else 1.0)
                row, free = m_prev[j - 1] + IN_A_ROW, g_prev[j - 1]
                mm[j] = gain + max(row, free)
                if row > free:
                    mark |= 4
            up, left = g_prev[j], g[j - 1]
            best = max(up, left)
            if mm[j] >= best and like >= ALIKE:
                g[j] = mm[j]
                mark |= 1
            else:
                g[j] = best
                if up >= left:
                    mark |= 2
            marks[j] = mark
        step.append(marks)
        g_prev, m_prev = g, mm
    out, i, j, forced = [], n, m, False
    while i and j:
        mark = step[i - 1][j]
        if forced or mark & 1:
            out.append((i - 1, j - 1, known[(a[i - 1], b[j - 1])]))
            forced = bool(mark & 4)
            i, j = i - 1, j - 1
        elif mark & 2:
            i -= 1
        else:
            j -= 1
    return out[::-1]


def align(lyrics: str, lines_heard: list[dict]) -> dict[str, Any]:
    """The lyrics' lines with the times of the words heard: {"fits", "sung", "matched", "lines": [{line, text, sung, start, end,
    score, state}]}, `line` being the 0-based number of the line. state:
    * "matched": at least half of the line was recognised; "partial": less of it - its times may be off;
    * "estimated": nothing of it was recognised, it is placed between its neighbours;
    * "missing": nothing to place it by (start and end are null); "tag": a section tag or an empty line.
    `fits` false: these are not the words of this recording, no line has a time."""
    words = [w for line in lines_heard for w in line["words"]]
    said: list[tuple[str, float, float]] = []  # a word that is several tokens gives each a share of its time
    for w in words:
        parts = tokens(w["word"])
        size = sum(map(len, parts)) or 1
        at = w["start"]
        for part in parts:
            end = at + (w["end"] - w["start"]) * len(part) / size
            said.append((part, at, end))
            at = end
    rows = lyric_lines(lyrics)
    sung: list[str] = []
    spans: dict[int, tuple[int, int]] = {}
    for n, row in enumerate(rows):
        if is_sung(row):
            mine = tokens(_INLINE_TAG.sub(" ", row))
            spans[n] = (len(sung), len(sung) + len(mine))
            sung += mine
    of = {i: (j, like) for i, j, like in _pairs(sung, [s[0] for s in said])}

    out: list[dict[str, Any]] = [{"line": n, "text": row, "sung": n in spans, "start": None, "end": None, "score": 0.0,
                                  "state": "missing" if n in spans else "tag"} for n, row in enumerate(rows)]
    taken = -1  # the last word heard that belongs to a line above
    found = [(n, [(i, *of[i]) for i in range(*span) if i in of]) for n, span in spans.items()]
    found = [(n, hits) for n, hits in found if hits]
    for k, (n, hits) in enumerate(found):
        first, last = spans[n]
        letters = sum(len(sung[i]) for i in range(first, last))
        score = sum(len(sung[i]) * like for i, _, like in hits) / letters
        # words heard as something else: as many as the line misses at its ends, up to a pause or the next line's
        lo, hi = hits[0][1], hits[-1][1]
        for _ in range(hits[0][0] - first):
            if lo - 1 <= taken or said[lo][1] - said[lo - 1][2] > PAUSE_S:
                break
            lo -= 1
        limit = found[k + 1][1][0][1] if k + 1 < len(found) else len(said)
        for _ in range(last - 1 - hits[-1][0]):
            if hi + 1 >= limit or said[hi + 1][1] - said[hi][2] > PAUSE_S:
                break
            hi += 1
        taken = hi
        out[n].update(start=round(said[lo][1], 2), end=round(max(said[hi][2], said[lo][1] + 0.1), 2), score=round(score, 2),
                      state="matched" if score >= MATCHED else "partial")
    matched = sum(r["state"] == "matched" for r in out)
    fits = bool(spans) and matched >= FITS * len(spans)
    if fits:
        _estimate(out, spans)
    else:
        # chance likenesses of other words: no time is better than a wrong one
        for n in spans:
            out[n].update(start=None, end=None, score=0.0, state="missing")
    return {"fits": fits, "sung": len(spans), "matched": matched if fits else 0, "lines": out}


def _estimate(out: list[dict], spans: dict[int, tuple[int, int]]) -> None:
    """Places the lines nothing was heard of between the ones around them, by their length."""
    order = list(spans)
    k = 0
    while k < len(order):
        if out[order[k]]["start"] is not None:
            k += 1
            continue
        end = k
        while end < len(order) and out[order[end]]["start"] is None:
            end += 1
        if k and end < len(order):
            run, at, stop = order[k:end], out[order[k - 1]]["end"], out[order[end]]["start"]
            if stop - at >= 0.3 * len(run):
                size = sum(len(out[n]["text"]) for n in run)
                for n in run:
                    till = at + (stop - at) * len(out[n]["text"]) / size
                    out[n].update(start=round(at, 2), end=round(till, 2), state="estimated")
                    at = till
        k = end


# ---------------------------------------------------------------- files

def timed_lines(lines_heard: list[dict], aligned: Optional[dict], source: str = "auto") -> list[tuple[float, float, str]]:
    """What a file holds: the lyrics' own lines, or the ones heard. "auto": the lyrics when half of them were found."""
    if source == "lyrics" or (source == "auto" and aligned and aligned["matched"] * 2 >= aligned["sung"] > 0):
        rows = [(r["start"], r["end"], _INLINE_TAG.sub(" ", r["text"]).strip()) for r in (aligned or {"lines": []})["lines"]
                if r["sung"] and r["start"] is not None]
    else:
        rows = [(r["start"], r["end"], r["text"]) for r in lines_heard]
    out: list[tuple[float, float, str]] = []
    for start, end, text in sorted(rows):
        if out and out[-1][1] > start:  # one line at a time
            out[-1] = (out[-1][0], start, out[-1][2])
        out.append((start, max(end, start + 0.1), " ".join(text.split())))
    return [r for r in out if r[1] > r[0]]


def to_lrc(rows: list[tuple[float, float, str]], title: str = "") -> str:
    head = [f"[ti:{' '.join(title.split()).replace(']', ')')}]"] if title.strip() else []
    body: list[str] = []
    for k, (start, end, text) in enumerate(rows):
        body.append(f"[{_lrc(start)}]{text}")
        # an empty line clears the words over a longer break
        if k + 1 == len(rows) or rows[k + 1][0] - end > 3:
            body.append(f"[{_lrc(end)}]")
    return "\n".join([*head, *body]) + "\n"


def _lrc(t: float) -> str:
    n = round(t * 100)
    return f"{n // 6000:02d}:{n // 100 % 60:02d}.{n % 100:02d}"


def to_srt(rows: list[tuple[float, float, str]]) -> str:
    def at(t: float) -> str:
        n = round(t * 1000)
        return f"{n // 3600000:02d}:{n // 60000 % 60:02d}:{n // 1000 % 60:02d},{n % 1000:03d}"

    return "\n".join(f"{k}\n{at(start)} --> {at(end)}\n{text}\n" for k, (start, end, text) in enumerate(rows, 1))


# ---------------------------------------------------------------- the language

# the languages Qwen3-ASR hears, by code, in the names it takes
LANGUAGES = {
    "zh": "Chinese", "en": "English", "yue": "Cantonese", "ar": "Arabic", "de": "German", "fr": "French", "es": "Spanish",
    "pt": "Portuguese", "id": "Indonesian", "it": "Italian", "ko": "Korean", "ru": "Russian", "th": "Thai", "vi": "Vietnamese",
    "ja": "Japanese", "tr": "Turkish", "hi": "Hindi", "ms": "Malay", "nl": "Dutch", "sv": "Swedish", "da": "Danish",
    "fi": "Finnish", "pl": "Polish", "cs": "Czech", "fil": "Filipino", "fa": "Persian", "el": "Greek", "hu": "Hungarian",
    "mk": "Macedonian", "ro": "Romanian",
}
_SCRIPTS = (("ja", "\u3040-\u30ff"), ("ko", "\uac00-\ud7af"), ("zh", "\u3400-\u4dbf\u4e00-\u9fff"), ("th", "\u0e00-\u0e7f"),
            ("el", "\u0370-\u03ff"), ("hi", "\u0900-\u097f"), ("ru", "\u0400-\u052f"))


def guess_language(lyrics: str) -> Optional[str]:
    """The language of lyrics whose letters give it away, else None (the recogniser decides by the first seconds, which
    in a song are often an intro: it takes a Russian song for an English or a Chinese one)."""
    text = " ".join(row for row in lyric_lines(lyrics) if is_sung(row))
    letters = sum(c.isalpha() for c in text)
    if not letters:
        return None
    for code, chars in _SCRIPTS:
        share = len(re.findall(f"[{chars}]", text)) / letters
        if share < (0.1 if code == "ja" else 0.6):
            continue
        # Cyrillic that Russian does not have: Ukrainian, Kazakh, Serbian...
        if code == "ru" and re.search(r"[іїєґўәғқңөұүһќѓјљњћђџѕ]", text, re.I):
            return None
        return code
    return None
