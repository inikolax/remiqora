"""The prompt assistant's ACE Music tasks (ace-music-song / ace-music-instrumental): a style paragraph in English and
lyrics shaped the way ACE Music V1 Flash reads them best (its docs/PROMPTING.md and its 200 examples): section tags
with arrangement notes after a dash, an empty line between sections, no comma or full stop closing a sung line, no
all-capital words, nothing longer than the 4096 characters the engine reads.

The task lives in external/prompt-assistant (its own environment); tasks.py needs only the standard library.
"""
from __future__ import annotations

import importlib
import json
import sys
from pathlib import Path

_PA = Path(__file__).resolve().parents[2] / "external" / "prompt-assistant"


def _tasks():
    if str(_PA) not in sys.path:
        sys.path.insert(0, str(_PA))
    return importlib.import_module("prompt_assistant.tasks")


CAPTION = ("Russian indie pop ballad from the 2010s, a soft breathy male tenor over piano and strings, "
           "melancholic and hopeful, warm intimate mix, around 90 BPM.")
LYRICS = ("**[Intro: Piano]**\n[Verse 1 – Soft Male Vocal, Piano]\nНочной вокзал,\nИ поезд ждёт.\nКто ЗНАЛ, кто знал...\n"
          "Куда ведёт;\n\n\n[Chorus - Full Band]\nУезжаю!\n(о-о-о)\nНе знаю\nВернусь ли я?")


def _fake(replies):
    calls = []

    def generate(system, user, max_tokens, temperature, seed):
        calls.append(system)
        return replies[min(len(calls) - 1, len(replies) - 1)], 10

    return generate, calls


def test_song_lyrics_shaped_for_ace_music():
    t = _tasks()
    gen, calls = _fake([json.dumps({"caption": CAPTION, "lyrics": LYRICS}, ensure_ascii=False)])
    out = t.run("ace-music-song", gen, "песня про ночной поезд", language="ru")
    assert out["caption"] == CAPTION and out["language"] == "Russian"
    assert out["lyrics"].split("\n") == [
        "[Intro - Piano]", "",
        "[Verse 1 - Soft Male Vocal, Piano]", "Ночной вокзал", "И поезд ждёт", "Кто знал, кто знал", "Куда ведёт", "",
        "[Chorus - Full Band]", "Уезжаю!", "(о-о-о)", "Не знаю", "Вернусь ли я?",
    ]
    # its own rules, not ACE-Step's: the lyrics' language named, the caption a paragraph, the length left to the plan
    assert "Russian" in calls[0] and "arrangement notes" in calls[0] and "duration" not in out and "bpm" not in out


def test_caption_in_another_language_is_asked_again():
    t = _tasks()
    gen, calls = _fake([json.dumps({"caption": "Русская баллада", "lyrics": LYRICS}, ensure_ascii=False),
                        json.dumps({"caption": CAPTION, "lyrics": LYRICS}, ensure_ascii=False)])
    assert t.run("ace-music-song", gen, "песня", language="ru")["caption"] == CAPTION
    assert len(calls) == 2


def test_too_long_is_asked_again_and_kept_if_nothing_shorter_comes():
    t = _tasks()
    long = "[Verse 1 - Vocal]\n" + "\n".join(["Строка песни номер раз"] * 300)
    gen, calls = _fake([json.dumps({"caption": CAPTION, "lyrics": long}, ensure_ascii=False)])
    out = t.run("ace-music-song", gen, "песня", language="ru")
    assert len(calls) == 3 and len(out["caption"]) + len(out["lyrics"]) > t.ACE_MUSIC_TEXT_MAX


def test_instrumental_has_no_lyrics():
    t = _tasks()
    gen, calls = _fake([json.dumps({"caption": "Dark ambient techno instrumental, around 120 BPM."})])
    out = t.run("ace-music-instrumental", gen, "ночной поезд")
    assert out == {"caption": "Dark ambient techno instrumental, around 120 BPM.", "lyrics": "", "language": None}
    assert "instrumental" in calls[0]


def test_brackets_backing_on_own_line_remarks_dropped():
    t = _tasks()
    ru = t.ace_music_lyrics("[Final Chorus - Soaring, ad-libs]\nУезжаю в даль! (oh-oh-oh)\nНа поезд (в эту даль)\n"
                            "Вернусь ли я?! (maybe one day)\n[Outro - fading Piano]\nКруги на снегу... (fading out)\nВ ночь уедет он. (oh-oh)...\n(end)",
                            "Russian")
    assert ru.split("\n") == [
        "[Final Chorus - Soaring, Ad-Libs]", "Уезжаю в даль!", "(oh-oh-oh)", "На поезд", "(в эту даль)", "Вернусь ли я?!", "",
        "[Outro - Fading Piano]", "Круги на снегу", "В ночь уедет он", "(oh-oh)",
    ]
    en = t.ace_music_lyrics("[Chorus]\nWe ride tonight (oh yeah)\nAll night long (all night)\n(x2)", "English")
    assert en.split("\n") == ["[Chorus]", "We ride tonight", "(oh yeah)", "All night long", "(all night)"]


def test_raw_line_breaks_inside_the_json_string_are_read():
    t = _tasks()
    reply = '{"caption": "' + CAPTION + '", "lyrics": "[Verse 1 - Vocal]\nСтрока раз\nСтрока два\nСтрока три\nСтрока четыре...'
    gen, calls = _fake([reply])
    out = t.run("ace-music-song", gen, "песня", language="ru")
    assert len(calls) == 1 and out["lyrics"].endswith("Строка четыре")


def test_lyrics_in_english_for_a_russian_song_are_asked_again():
    t = _tasks()
    en = "[Verse 1 - Vocal]\nI wake up to the train\nThe city fades away\nNo signal in the night\nJust lonely lights"
    gen, calls = _fake([json.dumps({"caption": CAPTION, "lyrics": en}),
                        json.dumps({"caption": CAPTION, "lyrics": LYRICS}, ensure_ascii=False)])
    out = t.run("ace-music-song", gen, "песня", language="ru")
    assert len(calls) == 2 and "Ночной вокзал" in out["lyrics"]


def test_tags_in_the_songs_language_are_asked_again():
    t = _tasks()
    ru_tags = "[Куплет 1 - Тёплый баритон]\nСтрока раз\nСтрока два\nСтрока три\nСтрока четыре"
    gen, calls = _fake([json.dumps({"caption": CAPTION, "lyrics": ru_tags}, ensure_ascii=False),
                        json.dumps({"caption": CAPTION, "lyrics": LYRICS}, ensure_ascii=False)])
    out = t.run("ace-music-song", gen, "песня", language="ru")
    assert len(calls) == 2 and out["lyrics"].startswith("[Intro - Piano]")


def test_a_tag_run_into_the_style_is_cut_off():
    t = _tasks()
    gen, _ = _fake([json.dumps({"caption": CAPTION + " [Intro - Distant Synth Arps, Heavy Kick Build]", "lyrics": LYRICS},
                               ensure_ascii=False)])
    assert t.run("ace-music-song", gen, "песня", language="ru")["caption"] == CAPTION
