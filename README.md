<p align="right"><b>English</b> · <a href="README.ru.md">Русский</a></p>

<p align="center">
  <img src="frontend/public/favicon.svg" width="88" height="88" alt="Remiqora">
</p>

<h1 align="center">Remiqora</h1>
<p align="center"><i>Made with AI. Made by you.</i></p>

<p align="center">
  A local, GPU-powered music generation and production studio — one interface for <b>YuE2-3B</b>, <b>ACE-Step 1.5</b>, <b>Stable Audio 3</b> and <b>ACE Music V1 Flash</b>, with a built-in multitrack DAW, an <b>AI arranger</b> that writes new parts into your track, a <b>notes editor</b> for the melody YuE2 and ACE Music sing, tools for a <b>finished song</b> (change a part, change the singer, check the words), a <b>library</b> with album covers drawn on your own GPU, and a home page where one phrase is enough: a local language model writes the prompt.
</p>

<p align="center">🚧 Actively in development — expect breaking changes, bugs, and rough edges. Not a stable release yet.</p>

<p align="center">
  <a href="https://remiqora.com/"><img alt="Website" src="https://img.shields.io/badge/website-remiqora.com-22d3ee?style=flat-square"></a>
  <img alt="Status" src="https://img.shields.io/badge/status-in%20development-eab308?style=flat-square">
  <a href="LICENSE"><img alt="License" src="https://img.shields.io/badge/license-MIT-22c55e?style=flat-square"></a>
  <img alt="Platform" src="https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-0f0f14?style=flat-square">
  <img alt="GPU" src="https://img.shields.io/badge/GPU-NVIDIA%20CUDA%20%7C%20Apple%20Metal-76B900?style=flat-square">
  <img alt="Stack" src="https://img.shields.io/badge/stack-Vue%203%20%2B%20FastAPI-a855f7?style=flat-square">
  <img alt="UI languages" src="https://img.shields.io/badge/UI-21%20languages-ec4899?style=flat-square">
  <a href="https://ko-fi.com/inikolax"><img alt="Support on Ko-fi" src="https://img.shields.io/badge/Support-Ko--fi-FF5E5B?style=flat-square&logo=ko-fi&logoColor=white"></a>
</p>

<p align="center">
  <img src="docs/hero-poster.png" alt="Remiqora — made with AI, made by you" width="900">
</p>

<p align="center">
  <a href="https://youtu.be/MFBPrvuLIng"><b>▶ What's new in 0.7</b></a>, a 7-minute video (<a href="https://youtu.be/7R4wrPZmSxc">in Russian</a>)
</p>

<p align="center">
  <a href="#new-in-010">New in 0.10</a> ·
  <a href="#why-this-exists">Why</a> ·
  <a href="#whats-inside">What's inside</a> ·
  <a href="#home-and-create">Home and Create</a> ·
  <a href="#languages">Languages</a> ·
  <a href="#ace-step-generation">ACE-Step</a> ·
  <a href="#yue2-and-sheetsage2-generation">YuE2</a> ·
  <a href="#ace-music-v1-flash-generation">ACE Music</a> ·
  <a href="#notes-the-score-editor">Notes</a> ·
  <a href="#stable-audio-3-generation">Stable Audio 3</a> ·
  <a href="#lora-training-ace-step">LoRA</a> ·
  <a href="#library">Library</a> ·
  <a href="#album-covers">Covers</a> ·
  <a href="#downloads">Downloads</a> ·
  <a href="#built-in-daw">DAW</a> ·
  <a href="#ai-arranger">AI arranger</a> ·
  <a href="#desktop-app-experimental">Desktop app</a> ·
  <a href="#built-with">Built with</a> ·
  <a href="#license--liability-for-generated-content">License</a> ·
  <a href="#-installation">Installation</a>
</p>

---

## New in 0.10

A song no longer has to be made again from scratch because of one bad line. ACE Music now works on songs that are already in the library, and every change is a new take next to the old one.

![Change the song: the waveform of a finished take with a part marked, the choice of what to do with it, and the lyrics of that part ready to be changed](docs/screenshots/en/26-change-song.png)

- **Change the song**: replace a part, insert music, cut a part out, rewrite the end, or sing new words in place.
- **Change the voice**: another singer in the same song; the melody, the words and the music stay.
- **Check the words**: Remiqora listens to a take and marks the lines it could not make out, so you can sing them again.
- **Remix in another style**, and covers with the melody moved by octaves or semitones.
- **A voice, a sound or a melody from another song** for a new one, **the plan first** (style, tempo and key to fix before the song is made), and **LoRA files** for ACE Music.
- **Split another way**: more separation models, including guitar and piano as parts of their own.
- **[Read aloud](#read-aloud)**: ten voices read a text in about 30 languages.
- **[Downloads](#downloads)**: M4A, Opus and Ogg, the vocal or the music alone, timed lyrics, several tracks as a ZIP, a song's settings as a file.
- **ACE Music online** with your own key, off by default. Every song there is paid.
- Remiqora says when a new version is out, and a broken download continues where it stopped.

More in [Working on a finished song](#working-on-a-finished-song). Take a voice only with that person's consent.

![Check the words: the lyrics of a take line by line, with the lines the listening model could not make out marked](docs/screenshots/en/27-check-words.png)

---

## Why this exists

YuE2, ACE-Step, Stable Audio 3 and ACE Music are independent music generation engines, each with its own interface or command line, its own result-storage format, and its own process that has to be started and stopped by hand. They typically cannot run simultaneously on a single consumer GPU. Remiqora solves this with a single layer on top:

- **One UI** instead of several different interfaces with different UX.
- **Mutually-exclusive orchestrator**: pick an engine on the Create page and press Create — it starts up, and the one that ran stops on its own. Takes wait in a queue on the server, so they survive a page reload. No need to manually kill processes before starting the other engine.
- **A finished song can be fixed**: replace a part, change the singer, check which words can be heard and sing a line again. Each change is a new take; the old one stays.
- **Shared storage**: every track (generated, uploaded, or assembled in the editor) is tracked in a centralized SQLite database and shared folder, available from every module — Demucs, MuScriptor and the editor all work off the same library instead of three separate ones. The Library page searches, filters, tags and collects them, and deleted tracks wait 30 days in the trash.
- **A DAW on top of generation**: a generated track isn't the end point, it's raw material — split it into stems, drag it onto a timeline, process it with effects, blend it with other tracks, and export.
- **An AI arranger inside the DAW**: instead of re-rolling a whole song, build it up part by part — the model listens to the lanes you pick and writes drums, bass, strings or a new section that fit their tempo and key, as variants on their own lanes.
- **From an idea**: describe a song in one phrase on the home page; a local language model writes the prompt in the chosen engine's own format (style tags, lyrics, tempo, key), you can edit it, and the engine makes the track.
- **Album covers on the same machine**: a song can get a cover drawn locally by Z-Image Turbo, with a caption if you want one, and it goes into the MP3 and FLAC you download.
- **Built-in LoRA training**: not just generation — fine-tune ACE-Step on your own voice or style right from the browser, no console needed.
- **Notes you can see and edit**: YuE2 and ACE Music can sing to a score. Write it yourself, import it, play it in on a MIDI keyboard, take it from a song, or let the engine write it first and fix it before the song is sung.
- **Install only what you need**: the desktop installer lets you leave out YuE2, stem separation, album covers or the arranger's base models (ACE Music V1 Flash and Stable Audio 3 are off by default) and add them later from the app; the header shows RAM and video memory and can unload the running model.

---

## What's inside

| Module | What it does |
|---|---|
| **ACE-Step 1.5** | Fast generation from text/style tags, covers, section repainting, extracting/adding parts on top of a reference track. |
| **YuE2-3B** | Full-length songs with vocals or instrumentals, with CoT score planning (a symbolic ABC plan before the audio); writes the notes first on request, sings to your notes, continues a finished take. |
| **ACE Music V1 Flash** | Songs with vocals up to 10 minutes: its own melody, the notes written first, your notes, or a cover that follows a library track's melody and chords; a take redone from a point or a bar; listening while the take is made. Works on finished songs too: replaces a part, changes the voice, checks the words, remixes. |
| **SheetSage2** | Extracts melody and harmony from a reference track into ABC notation — used as the notes YuE2 or ACE Music sing to. |
| **Notes** | The score editor shared by YuE2 and ACE Music: a piano roll, sheet music and a view by the words; draw notes, import MIDI, MusicXML or ABC, play them in on a MIDI keyboard or take the melody from a song, then check the score for the engine that will sing it. |
| **Stable Audio 3** | Instrumentals and sound effects from a description in seconds (no vocals); in the editor's AI arranger it repaints, continues and covers by listening to the audio around the range. |
| **From an idea** | One phrase on the home page, a track out: a local language model (Qwen3.5) writes the prompt for YuE2, ACE-Step, Stable Audio 3 or ACE Music, you edit it if you like, and the engine generates. The same assistant suggests song titles and cover descriptions. |
| **Library** | Every saved track with search, filters, favourites, collections, tags, bulk actions and a 30-day trash. |
| **Album covers** | Z-Image Turbo through stable-diffusion.cpp, on your GPU: one cover per song, a cover studio with captions, covers in the player and in downloaded files. |
| **LoRA training** | Dataset → auto-labeling → preprocessing → training → export — the whole ACE-Step fine-tuning pipeline for your own voice/style, in the browser. |
| **Demucs** | Splits any track into 4 stems: vocals, drums, bass, other. |
| **MuScriptor** | Transcribes audio (the full mix or a single stem) into MIDI notes. |
| **Built-in DAW** | A multitrack timeline editor for assembling tracks/stems into a final mix: an effects rack on every channel, auto-BPM and time-stretch, WAV/MP3 export, or stems with a Reaper project / DAWproject to finish in your own DAW. A song from disk can be brought in as stems with their notes already written. |
| **Instruments and drums in the editor** | Tracks that play notes: a piano roll, a drum grid, built-in synth sounds, and your own instruments, drum kits and loops made from a description by Stable Audio 3. |
| **AI arranger** | Adds a part (drums, bass, strings, keys, vocals and more) on top of the lanes you choose, repaints a section, continues the track or covers it in another style — each variant lands on its own lane. |
| **Samples** | One-shots, loops at the project tempo and textures from a description (Stable Audio 3), auditioned in the editor and dropped onto a track. |
| **Read aloud** | Ten voices read a text on the processor; the recording goes to the library. |
| **Downloads** | A track as MP3, FLAC, M4A, Opus or Ogg with tags, or as WAV; the vocal or the music alone; timed lyrics; the song's settings as a file; several tracks as a ZIP; a take's notes as ABC, MIDI or MusicXML. |

Remiqora's interface and installer come in 21 languages: see [Languages](#languages).

---

## Home and Create

The header has five places: **Home**, **Create**, **Library**, **Editor** and the gear for **Models and settings**. The status button next to them shows what holds the GPU, with RAM and video memory, and can unload it.

### From an idea (the home page)

![The home page: "What shall we make?" with an idea typed in and ACE Music picked, the style and lyrics the assistant wrote from it, and the recent tracks on the right](docs/screenshots/en/01-idea.png)

The home page asks **What shall we make?** Describe the music in a sentence or two, pick **Song with vocals**, **Instrumental** or **Sound** and an engine (one that cannot make that kind cannot be picked; a sound is always Stable Audio's). **More** holds the lyrics language and who writes the lyrics and style (the assistant, or ACE-Step itself). **Compose** has a local language model, the prompt assistant, write the prompt in that engine's own format:

- **ACE-Step**: a style caption, lyrics, tempo, key and length. While the engine runs, ACE-Step's own language model can write it instead: faster, but it strays further from the idea.
- **YuE2** (songs): the song's language as the first tag (`Russian`, `English`...), then 5–9 style tags in English, and lyrics split into sections, in the language of the idea or the one you pick.
- **ACE Music** (songs and instrumentals): a style description, lyrics, tempo and length, written by the same task as ACE-Step's; the key, metre and the melody are set on its form.
- **Stable Audio 3** (instrumentals and sounds): Stable Audio's own classifier first decides whether the idea is music or a sound ("rain on a window" is a sound, not a song), then the prompt is written with its instructions for that kind; a *Music / Sound* switch fixes a wrong guess, and a sound gets the `small-sfx` checkpoint when it is downloaded.

While the prompt is written, the page shows the stage, an estimated percent, the text as it grows and a *Stop* button. The prompt then opens as editable fields. *Generate* puts the takes into the engine's queue, which starts the engine when their turn comes, and opens Create, where the takes show up in the session. *Open in the form* puts the prompt into the engine's form on the Create page, with all its settings. The idea and the prompt stay when you leave the page and after a reload. Below, **Recent tracks** shows the latest tracks with their covers, and **Editor projects** the latest projects.

The assistant is Qwen3.5 (0.8B, 2B by default, or 4B; Apache-2.0), downloaded and set up on the Models page. On *Auto* it writes on the GPU while no engine runs and on the CPU otherwise: a song's lyrics take about 10 s on the GPU and up to a minute on the CPU. *CPU* always leaves the GPU to the engine; *GPU* unloads the running engine to write, and *Generate* swaps the engine back. It starts with the first request and stops after a set idle time.

### The Create page

One page for all four engines. A rail on the left picks **YuE2**, **ACE-Step**, **Stable Audio 3** or **ACE Music**; under YuE2 and under ACE Music sits **Notes**, under ACE-Step **LoRA** training.

- **The form works while the engine is stopped.** Fill it in and press *Start YuE2 and create* (or the same for the other engines): the engine starts, the one that ran stops, and the takes go out.
- **The song sheet.** Every engine's form is laid out the same way: the lyrics (a description for Stable Audio), the **Style** block, and a bottom bar with the length, the seed and the number of takes. **Settings** in the header of the sheet shows or hides the model's settings: a column on a wide screen, a drawer on a narrower one, a sheet from the bottom on a phone. Hiding them changes nothing: what was picked is still sent, and *Changed: N* in the bar says how many settings differ from the defaults.
- **A queue on the server.** Takes wait and run on the backend, so a page reload or a closed tab does not lose them.
- **The session** shows the takes of today, the last 7 days or all time, grouped by song: one card per song with its name, style and words once in the header, and its takes under it as short rows, newest first. The song's header renames it (every take gets the name), compares its takes and deletes them all. While a take is being made, its row shows the stage: the engine starting, then the song.
- **The take menu** is grouped: *Make more* (*Repeat with these settings*, *Continue the song* for YuE2, *Change the song*, *Change the voice*, *Check the words*, *Remix in another style* *Regenerate from a point* and *Cover with ACE Music*), *Take's notes* (*See the notes*, *Sing to these notes* with YuE2 or ACE Music, *Download notes* as ABC, MIDI or MusicXML), *Take apart* (stems, *Recognise the sound into MIDI*), the style and lyrics, and the file. A failed take says what went wrong in plain words, with the engine's own text one click away. The player bar at the bottom has previous and next.
- **Write with the assistant** in the header of the form opens a window: describe the idea in a phrase, tick what to write (lyrics, style, tempo and key, length), and the rest of the form stays as it was. *Put back what was there* undoes it, and the same goes for a preset, a help example or a reused take.
- **Help for the style and the lyrics.** The **?** beside each field says how this engine reads the text: words by group, section tags, what to do when a take comes out wrong, and examples that a click puts into the form.
- **Lyrics** in the YuE2, ACE-Step and ACE Music forms show as section blocks or as plain text, and can be unfolded over the whole form for a long text.
- **Presets** save the form's settings under a name. **The console** shows every parameter group at once, with the values set by hand marked. What is typed into a form stays after a reload.
- **Titles.** A new song is named by its hook, the chorus line that comes back most often; an instrumental or a sound by your own few words. *Suggest a title* asks the assistant for a name, for one track or for a selection in the library; *Another one* asks again, and *Undo* puts the old titles back.
- **Compare takes** plays the takes of one song A/B: keys 1–4 switch between them at the same position, Space plays and pauses. Star the best one and *Keep the best, move the others to the trash*.

![Compare takes: three takes of one song as tiles A to C, one starred as the best, and the button that keeps it and moves the others to the trash](docs/screenshots/en/21-compare.png)

---

## Languages

**Remiqora speaks 21 languages**: the interface, the help and guides, and the first-run installer. It starts in your system language (the switcher in the header overrides it) and loads a language only when you pick it.

| | |
|---|---|
| **Hand-written** | Русский · English |
| **Europe** | Español · Português (Brasil) · Deutsch · Français · Italiano · Polski · Українська · Türkçe |
| **Asia** | Қазақша · 简体中文 · 繁體中文 · 日本語 · 한국어 · Tiếng Việt · Bahasa Indonesia · हिन्दी |
| **Right-to-left** | العربية · فارسی · עברית |

> **Every language except Russian and English is a machine translation.** A large language model translated every interface string (the help included) and the installer's strings in each language; scripts checked that every key and placeholder matches the English text. No native speaker has read them, so expect clumsy phrasing and wrong terms, most of all in the rarer languages. Most of Traditional Chinese is converted from Simplified with OpenCC. Corrections are welcome.

Arabic, Persian and Hebrew mirror the whole layout. The timeline, waveform and mixer stay left-to-right on purpose: time and signal flow do not mirror.

### Ideas and songs in any language

- **From an idea** (the home page and the idea line on Create) works in all 21 languages and in the 51 vocal languages of the *Lyrics language* list. The language of your idea is recognised from its alphabet, its special letters and its most frequent words (checked on 65 texts in 20 languages with no misses); when it is ambiguous, pick the language by hand.
- **Kazakh** is not on ACE-Step's own list, so it was tested: with the `kk` tag ACE-Step sings it as well as with `ru` (average error 0.45 against 0.43 over nine seeds each), so `kk` is sent as it is.
- **Quality follows the model.** The default assistant (Qwen3.5-2B) writes in the requested language every time, but its verse in Kazakh or Hindi is clumsy; the 4B model on the Models page does noticeably better.

### What was tested (October 2026)

**The prompt assistant.** An idea written in each of the 20 languages was sent to the assistant twice, for a YuE2 song and for an ACE-Step song. A language detector confirmed that the lyrics came back in the requested language in every reply (it called Indonesian "Malay"; the text is Indonesian). About 7 % of requests (3 of 40) first failed on invalid JSON from the small model, in English as well, so the assistant now tries three times instead of two; 24 repeat runs were clean.

**Real songs.** One short song with the same four-line text, translated into each language, was generated in **ACE-Step** (48 s) and in **YuE2** (22-51 s), the vocal was separated with Demucs, and **Whisper large-v3** transcribed it. The table shows how much of the reference text was found in the transcript.

<details>
<summary><b>Share of the lyrics Whisper found in each song</b></summary>

| Language | ACE-Step | YuE2 |
|---|--:|--:|
| English | 70 % | 100 % |
| Русский | 56 % | 99 % |
| Español | 71 % | 100 % |
| Português | 82 % | 98 % |
| Deutsch | 76 % | 100 % |
| Français | 78 % | 100 % |
| Italiano | 92 % | 100 % |
| Polski | 79 % | 100 % |
| Українська | 91 % | 89 % |
| Türkçe | 10 % | 96 % |
| 中文 | 0 % | 94 % |
| 日本語 | 14 % | 95 % |
| 한국어 | 48 % | 93 % |
| Tiếng Việt | 44 % | 27 % |
| Bahasa Indonesia | 18 % | 100 % |
| हिन्दी | 64 % | 91 % |
| العربية | 20 % | 67 % |
| فارسی | 70 % | 84 % |
| עברית | 10 % | 97 % |
| Қазақша | 83 % | 79 % |
| **average** | **54 %** | **90 %** |

Read it as a direction, not a verdict: one song per language and engine, Whisper itself is unreliable on singing, and a low ACE-Step figure (Chinese, Japanese, Turkish, Hebrew) means "not recognised in this sample", not "unsupported": in short clips the vocal often starts late. YuE2 sang the text in almost every language, including ones its authors do not list; its extra "hey, oh" fills were not counted against it.

</details>

The test songs are not part of the repository.

---

## ACE-Step: generation

![ACE-Step on the Create page: the engine rail, the sheet with the style tags and the lyrics in blocks, and the session of takes](docs/screenshots/en/02-ace-step.png)

The form has two modes. **From a description** — plain words the model turns into style and lyrics on its own (the caption and lyrics it writes are saved with the take, and the take is named by its hook); or **Own lyrics** — lyrics with structure markup (`[Verse]/[Chorus]/[Bridge]`) plus style tags with autocomplete. The **No vocal** box above the lyrics makes an instrumental. A style typed without pressing Enter is kept as tags. Under the form are the **Reference** button, **Length** and, when there are several models, the model; next to the main button, 1, 2 or 4 takes.

With **Reference**, a reference track unlocks 5 remix scenarios:
- **Cover** — restyle while keeping the melody (tunable original-preservation strength).
- **Repaint a section** — replace only a chosen part of the track.
- **Extract a part** — pull one instrument/voice out of a finished mix (12 options: vocals, drums, bass, guitar, etc.).
- **Add a part** — compose one missing instrument on top of the mix.
- **Finish the composition** — the same, but for a whole list of parts at once.

**Settings** holds the seed, *Make a cover* and the fine tuning: *Simple* (tempo, mode, format and the LoRA) or *Manual*, with every parameter in groups (BPM, key, time signature, vocal language — guessed from the lyrics by default, inference steps, guidance scale, the LoRA strength and the list of your LoRAs, and the rest). Plus: 10–300 s duration, mp3/wav/flac formats, and a trained LoRA adapter with a strength from 0 to 1.

## YuE2 and SheetSage2: generation

![YuE2 on the Create page: the sheet with the style tags, the lyrics in blocks, the melody, the length and the quality, and the session of takes](docs/screenshots/en/03-yue2.png)

YuE2-3B writes a whole song, with vocals or as an instrumental. The form holds the lyrics (section blocks or plain text), the style tags, the **Vocals** choice and two buttons, **Melody** and **Length**:

- **Vocals**: *With vocals*, or *Instrumental*, where the lyrics become a structure of section tags only (`[intro]`, `[verse]`, `[chorus]`…, times optional) or stay empty for the model to choose. An instrumental needs YuE2's **instrumental adapter**, a LoRA of about 140 MB downloaded on the Models page; the first take after switching between vocals and instrumental takes longer, because the model is loaded again.
- **Melody** has three ways. *YuE2 makes it up*: the song right away; the box *Think the melody and chords through first* is better and a little slower. *YuE2 writes, I fix*: the notes first, which you can listen to and fix in [Notes](#notes-the-score-editor), and only then is the song sung to them. *Mine*: your own notes, from a song (a file from disk or a library track, written down by SheetSage2), a MIDI file, pasted ABC, or drawn. When the notes have chords, *Sing with the chords from the notes* puts them into the accompaniment.
- **Length**: *Auto* (as long as the lyrics take) or 1, 2, 3, 4, 6 or 8 minutes: a shorter lyric is sung and played on to that length, a longer one is cut there. Batch of 1–4.
- **Settings** holds the quality, the seed, *Make a cover* and the performance settings. **Quality**: *Draft* (`q4_0`), *Normal* (`q8_0`), *Final* (`bf16`, 32 decoding steps, closer to the style tags with CFG 1.2) or *Own* (precision, steps and CFG by hand). The performance settings' *Simple* has three plain choices — **Singing** (steadier or bolder), **Repeats** (fewer, when one phrase goes round) and **Score** (more careful, when the melody rambles); *Manual* has every sampling parameter for the audio and for the score planner in groups, with the engine's default on each row, and its *Plan* row sets YuE2's **CoT (Chain-of-Thought)** mode directly: *No plan* (`off`), *Follow a melody* (`melody`) or *Melody and chords* (`full`). The help **What to do if…** lists the usual failures (cut short, looping, off-key and so on) with an *Apply* button that puts the fix into the fields.

**Continue the song** (in a take's menu or the library) carries a finished YuE2 take on by 30 s, 1 or 2 minutes: the new part starts from the take's own end, and new lines added to the lyrics are sung in it.

**SheetSage2** (*From a song…*) takes a reference track and writes its melody and chords down as an ABC score, editable afterwards. A finished YuE2 take keeps the score it was sung from: *See the notes* shows it, and *Sing to these notes* sings it again with YuE2 or ACE Music.

The engine is [audio.cpp](https://github.com/0xShug0/audio.cpp), pinned to its `v0.9.6` release.

## ACE Music V1 Flash: generation

[ACE Music](https://acemusic.ai) V1 Flash is a separate song model: Remiqora starts its own service (`acemusic serve`) and talks to it through the backend. It makes songs with vocals, or instrumentals, up to 10 minutes long (48 kHz stereo, according to its authors). It is optional: the desktop app installs it on Windows and on a Mac with Apple silicon, and the setup scripts on Windows, macOS and Linux. On a Mac it runs on MLX with the 4-bit language model, and there is no model to choose. See [Installation](#-installation).

![ACE Music on the Create page: the lyrics as section blocks with arrangement notes, the style description, Melody, the length and the takes, and two takes of the song in the session](docs/screenshots/en/22-ace-music.png)

- **The form** holds the style description, the lyrics with `[Verse]` / `[Chorus]` tags (a dash and a short arrangement note after a tag, such as `[Chorus - Full Band]`, steers that part), the length (10–600 s; empty: the lyrics decide, 30 s at least) and 1–4 takes. **ACE Music examples** fill the style and lyrics from the engine's own examples, filtered by language and genre family. *Keep my style as written* stops the model from rewriting the description into its own plan.
- **Melody** picks whose melody the song gets: *ACE Music makes it up* (with *Write the notes first* it writes the notes, then sings them; the notes are kept with the take and open in Notes); *ACE Music writes, I fix*, which writes only the notes, with no audio, for you to fix in Notes before the song is sung; *Mine*, the notes from the Notes page; or a **cover** of a library track or a file, which follows that track's melody and chords. A track that has no notes yet is written down first by SheetSage2, so a cover of it needs YuE2 installed.
- **Regenerate from a point** in a take's menu keeps the take up to a second (or, in Notes, up to a bar: *Redo from bar N*) and writes the rest again with the same style and lyrics. A cut in the notes can only fall where every part has finished a bar; the editor says where the nearest such place is.
- **Listen while it is made** plays a take while the engine is still writing it; a running take can be paused and resumed.
- **Settings** hold the tempo, key and metre (empty: the model picks them in its plan; with notes they come from the notes), the seed, and the sampling for each of the three stages (plan, notes, music) with its defaults shown, plus *Render at the end*, which builds the audio once after the last token instead of while it is written (no live listening then). The help has quick fixes, including one for a robotic or metallic voice.
- **Models and settings → ACE Music** sets the language model's runtime: *Transformers* in BF16 (no vLLM needed, the slowest), or vLLM with the INT4, FP8 or BF16 weights, and the loop depth (1, 2 or 3 passes of the model's recurrent block; 2 is the default). vLLM takes almost all free video memory, so nothing else fits on the card beside it.

ACE Music knows only major and minor: notes in a mode such as Dorian are sent as their major or minor, and the notes themselves stay as they are. The style description and the lyrics together may be at most 4096 characters.

### Working on a finished song

ACE Music can also work on a song that already exists. The result is always a new take; the old one stays.

- **Change the song** (a take's menu) opens a window with the waveform: replace a part, insert music, cut a part out, rewrite the end, or make another version of the whole song. The lyrics are there line by line, so new words can be sung in place. A track ACE Music did not make itself is prepared first, once.
- **Remix in another style** keeps the melody and the words and changes the sound and the tempo; a **cover** can also move the melody by octaves and semitones. Both need the song's notes: a track without notes is written down by SheetSage2 first, which comes with YuE2.
- **A voice or a sound from another song.** In the form, *Choose a voice* takes the singer from a passage of a library track, a file or your own recording, and the new song is sung with a similar voice; *From a song* takes its sound or its melody. A song with a chosen voice needs lyrics and cannot be listened to while it is made.
- **Change the voice** puts another singer into a finished song: the melody, the words and the music stay. Some words may come out less clear.
- **Check the words** listens to a take and marks the lines it could not make out, so they can be sung again. The model that listens makes mistakes too, mostly in fast or layered passages: listen before you redo a line.
- **Split another way**: other separation models beside Demucs, for a cleaner vocal, an instrumental, or guitar and piano as parts of their own.
- **Plan first** shows the model's plan (style, tempo, key) before the song is made; fix it there and make the song from it.
- **LoRA files** in Settings: a small file that teaches ACE Music a sound or a way of composing. Remiqora uses such files; it does not train them for ACE Music.

![Change the voice: a library track picked as the new singer, and the height of the voice](docs/screenshots/en/28-change-voice.png)

These tools need extra models, which the app offers to download when you first use them: the audio encoder (0.4 GB; it brings the 3.9 GB BF16 language model along if that is missing), a voice model (1.6 GB), a model that recognises words (3.6 GB) and one that separates the vocal (from 0.1 GB). The audio encoder is offered by its authors for research, learning and personal use only, so do not use songs made with it commercially. Take a voice only with that person's consent: ACE Music's licence forbids imitating a real singer without it.

The voice, the words and the splits run in audio.cpp. The desktop app and the Windows and macOS scripts install a build of it with ACE Music; on Linux there is no ready build, so these need an `audiocpp_server` you built yourself.

### ACE Music online

The models that ACE Music offers only on its servers (V1 and V1.1 Preview) can be used with **your own key**. It is off until you turn it on in Models and settings → ACE Music online. Every song is paid and billed to you by the service, stopping does not cancel the bill, and the style and the lyrics leave your computer. Everything else in Remiqora stays local.

## Notes: the score editor

![Notes in full screen, opened from a library track: the piano roll with the vocal melody, the chords and the lyric line, the accompaniment below, and the check for YuE2 on the right](docs/screenshots/en/17-notes.png)

**Notes** is the score workspace of YuE2 and ACE Music: the button under either engine in the Create rail opens it on the right, in place of the session. It shows and edits the melody a song is sung to (an ABC score with a vocal and an instrument voice). The notes are shared by YuE2 and ACE Music and live on their own, apart from any one form: a card in the form says where they came from (your own, written by YuE2 or ACE Music, from a take or a track) and whether the next take is **sung** to them or they are **set aside**, so the model makes up the melody itself. When a new song comes into the form, or both its lyrics and style change, the old notes are set aside rather than erased.

- **Three views**: *Piano roll*, where you draw and edit; *Staff*, the same notes as sheet music, on a dark sheet like the app or a light one; and *By words*, the melody line by line over the lyrics, with syllables and notes counted per line. The piano roll also shows the words under the notes as a rough guess (one syllable per note, in order). *For musicians* adds chord degrees (I, IV, V…).
- **Tools**: *Select*, *Pencil* (a click adds a note of the chosen length, keys 1–6; 6 is a rest), *Eraser* and *Split*, with undo and redo. **Triplets** (1/8T, 1/16T) are note lengths and grid steps of their own.
- **Grid and scale**: snap to a grid (or off, or the length of the note being drawn; key G), and *Scale*, which keeps the pencil on the notes of the key and tints its rows (key K; Shift for any note). Arrows move notes by a grid step and by scale steps; Q aligns them to the grid.
- **Right-click menu** on the notes: copy and paste under the mouse, align to the grid, move by a scale step, a semitone or an octave, zoom to the notes, start playback there, select the whole lane.
- **Key, tempo and meter**: the key card has major, minor and the modes **Dorian, Phrygian, Lydian, Mixolydian and Locrian**, each with a one-line description. The meter can **change inside a song**: right-click the bar ruler to set a meter from that bar on.
- **Listening**: *Listen* plays the notes on a piano, chords included (Space), *Loop the marked bars*, *Metronome*, *Follow*.
- **Where the notes come from**: *Import* a MIDI file (pick which part is the vocal and which the instrument; drums are dropped, chords give their top note) or an ABC file (MIDI and ABC files can also be dropped onto the editor), *Play it on the piano* on the on-screen keys or a MIDI keyboard (Web MIDI), *From a song…* (a file or a library track, SheetSage2), *Paste ABC*, *Draw*, which lays out a skeleton from the lyrics' `[Verse]` / `[Chorus]` sections with a placeholder chord a bar, or *Let YuE2 write it* / *Let ACE Music write it* from the form's lyrics and style. When you play notes in, *As held* takes each note's length from how long the key was held, at the song's tempo and on the grid; with several keys at once the lane gets the top one.
- **From a finished track**: *Recognise the sound into MIDI* in a take's menu (or the Stems and notes tab in the library), then *To a YuE2 score*: the vocals become the melody, the bass and the rest the accompaniment. MIDI transcription starts YuE2 by itself if another engine is on the GPU, but not while a take is being generated.
- **A take's notes**: *See the notes* opens them view-only, to listen and compare; *Sing to these notes* puts them, with the take's words and style, into the YuE2 or the ACE Music form, undoably.
- **The side panel** has three tabs: *Properties* (of the selected notes, the section and its lyric line, the voice range), *Check* and *ABC*, the score's text kept in sync with the notes.
- **Check for YuE2** or **Check for ACE Music**, depending on the engine: a key, tempo and meter it can read, a chord in every bar, a vocal with about as many notes as the lyrics have syllables and within the voice's range, sections that match the lyrics, an instrument that rests while the voice sings, and a length the engine takes (an ABC text that is not too long for YuE2, up to 10 minutes for ACE Music). A remark can be shown in the score and, where it can, fixed with *Fix*.
- **Paste or import ABC** from elsewhere: what the editor does not read (tuplets other than triplets, ornaments, grace notes, more than two voices and so on) is simplified or dropped, and each case is listed.
- **Download the notes** as an ABC or a MIDI file (vocal and instrument on two tracks); a take's notes also download as MusicXML from its menu or the library.

![Notes in the Staff view: the same melody as sheet music, vocal and instrument staves with the chords above](docs/screenshots/en/18-notes-staff.png)

## Stable Audio 3: generation

![Stable Audio 3 on the Create page: music or a sound, the description, example descriptions, the length and the quality, and the session of takes](docs/screenshots/en/15-stable-audio.png)

Instrumentals and sound effects from a description, in seconds; no vocals. Pick **Music** or **Sound**, fill in the **Description** (genre, instruments, mood and tempo; for a sound its source, how it happens and the room), optionally **What to avoid**, set the length (up to 6 minutes on `medium`, 2 on the small checkpoints), the model, and 1, 2 or 4 variants next to the main button. Stable Audio understands English best, so a description in another language goes through the prompt assistant: *Write the description* in the corner of the field rewrites it as a Stable Audio prompt, *Only translate* just translates it. *What to avoid* works only when *Closeness to the description* in Settings is not 1 (the base checkpoints start that way). The **Reference** button takes a **reference track** and turns the same form into a cover (audio-to-audio with a closeness slider), a repaint of one or more ranges, or a continuation. Six checkpoints are downloaded from the Models page; the page says how many are there. More on the page's options under [Samples](#samples).

## LoRA training (ACE-Step)

![LoRA training](docs/screenshots/en/04-lora-training.png)

The full ACE-Step fine-tuning pipeline on your own dataset, no console required. It sits under ACE-Step in the Create page's rail, next to generation; it needs ACE-Step running, and the page offers to start it:

1. **Dataset** — upload audio files straight from the browser (drag & drop) or point at an existing server folder, a trigger word, an "all tracks are instrumental" flag.
2. **Automatic labeling** — LLM-generated description, genre, BPM/key, lyrics transcription/reformatting.
3. **Review and edit** — a table of every sample where you can fix the description/genre/tags before training.
4. **Preprocessing** — converts labeled samples into tensors.
5. **Training** — LoRA rank/alpha/dropout, learning rate, epochs, batch size, FP8, gradient checkpointing, live progress with an ETA and a TensorBoard link.
6. **Export and registry** — the finished adapter is immediately added to the LoRA list on the generation form.

## Library

![The Library page: filters on the left, the track list with covers in the middle, and the panel of the selected track with its cover, actions, style and how it was made on the right](docs/screenshots/en/19-library.png)

Every saved track, whatever made it, on one page:

- **Search** by title, style or a line of the lyrics. **Filters**: all tracks, *Favourites* (the star), *Today*; *Made by* (the engine, the editor, uploaded); *What the track has* (stems, MIDI, notes); *Collections* and *Tags*. A period filter and newest or oldest first.
- **The track panel** has the tabs *About* (the cover, how it was made: model, melody plan, where it was made, file), *Lyrics* and *Stems and notes*. From there: *Repeat with these settings* opens Create with the track's lyrics, style and settings; *Continue the song* for a YuE2 track; *Cover* with ACE Music, when it is installed, for any track; *Open in the editor* makes a new editor project with the track on a lane; for a track that kept its notes (YuE2 or ACE Music), see them, sing them with YuE2 or ACE Music, or download them as ABC, MIDI or MusicXML; downloads and the cover.
- **Selection**: tick several tracks (or *Select all*) to tag them, add them to a collection or favourites, *Suggest titles*, *Make covers*, *Caption* their covers in one style, or delete them.
- **Trash**: deleted tracks wait there for 30 days, then go for good; restore or delete forever from there, with an undo. A track that an editor project still plays is named in the warning before it goes.

A YuE2 track carries a line about its licence in the panel (people acting on their own may sell and monetize their songs; companies need a licence); an ACE Music track carries the line *Made with ACE Music (acemusic.ai)*, which its licence asks for.

## Album covers

![The cover studio: a drummer in neon light with the song's title and the artist name in the Poster layout, and the picture and template choices beside it](docs/screenshots/en/20-cover-studio.png)

A song can get a square cover (1024 × 1024) drawn on this computer by **Z-Image Turbo**, run by stable-diffusion.cpp's `sd-server` on the GPU like the other engines (a CUDA build on Windows, a prebuilt arm64 build on Apple Silicon, a Vulkan build on Linux). The model is about 10 GB and installed separately (see [Installation](#-installation)); once it is installed covers are on, and **Models and settings → Covers** (*Make album covers for tracks*) switches them off.

- **After the song**: tick *Make a cover* in the form's Settings, and one cover for all the takes comes after the song. It takes the GPU for a little longer: the engine is switched for the cover model, and the next song loads its engine back. The box's starting value is set in Models and settings → General.
- **Later**: in the library's track panel, make a cover, *Another cover*, *Edit the description…* (a scene in a few words, English works best) or *Make it with the assistant*, which writes the description from your text in any language or, with the field empty, from the song. *Make covers* does the same for a selection.
- **The description is built from the song's style** and asks for a picture, not a cover, so the model does not letter the genre or the tempo across the image; a style written as sentences, or with a "Requested: … seconds" line, is cut to its visual parts first.
- **Design the cover** (the cover studio) adds a caption: the artist, the title and the year over the picture, in 15 layouts (Classic, Band, Frame, Poster, Cassette, Record, Neon and others) and 8 bundled fonts, with the text colour and an accent taken from the picture. *Pick for me* chooses a font from the genre and a layout from where the picture is calm enough for text. A new picture keeps the caption.
- Covers show in the session, the library, the home page and the player, and go into downloaded MP3 and FLAC files (with the caption, if it has one).

## Downloads

A track downloads as:

| Format | What you get |
|---|---|
| **MP3** | 320 kbps, with the cover and tags; plays everywhere |
| **FLAC** | Lossless, with the cover and tags |
| **M4A**, **Opus**, **Ogg** | Smaller files with tags, for phones, messengers and the web |
| **WAV** | The original for a DAW, no cover |

Pick the format in the *Download* menu of a take or a library track; the choice is remembered and can also be set in Models and settings → General. The tags carry the artist name, which the app asks for once and which can be changed in the footer or in General.

The download window also gives the vocal or the music alone (the vocal is separated first), **timed lyrics** (LRC for karaoke, SRT for video) and the **song's settings** as a `.remiqora.json` file: open it in Remiqora on another computer and the form is filled in. Voices and audio do not travel with it. In the library several tracks can be downloaded as one ZIP.

A take that has notes (sung to them, or written by YuE2 or ACE Music) also downloads them: *Download notes* in its menu gives ABC, MIDI or MusicXML (for a notation program).

## Read aloud

*Speech* on the Create page reads a text with one of ten voices, without music, and saves the recording to the library. It speaks about 30 languages, English and Russian among them, and runs on the processor, so the video card stays free. The voices (Supertonic 3, a small download on the same page) allow commercial use; their licence, BigScience Open RAIL-M, forbids some uses.

## Stem separation (Demucs)

![Stem separation](docs/screenshots/en/05-stems-panel.png)

One click splits any saved track into 4 isolated stems (Demucs `htdemucs`): *Split into stems* in a take's menu, the *Stems and notes* tab in the library, or a track in the editor. Each stem has a progress bar, a separate player and download, and the option to redo or delete. Runs alongside the active generation model (without stopping it), sharing a GPU lock. The **"Open in editor"** button allows you to instantly send all 4 stems into a new built-in DAW project for further mixdown.

## MIDI transcription (MuScriptor)

![MIDI transcription](docs/screenshots/en/06-midi-panel.png)

Transcribes the full mix, or any already-separated stem, into MIDI (*Recognise the sound into MIDI* in a take's menu, or the *Stems and notes* tab in the library). This works from the take's sound, not from the notes it was sung to. Technically this isn't a separate process — it's a model loaded into the YuE2 server, so **transcription needs YuE2 installed**: when another engine holds the GPU, it starts YuE2 by itself (not while a take is being generated). Result: a built-in Web Audio synth player, a mini piano roll, a note count and BPM readout, `.mid` download, and *To a YuE2 score*, which turns the MIDI into a score for [Notes](#notes-the-score-editor).

## Built-in DAW

![Editor: a seven-track project laid out by the AI arranger, bars on the ruler, the drums channel in the mixer](docs/screenshots/en/08-editor-with-clip.png)

Any number of tracks, onto which you can add anything from the shared library (a full mix, a single stem, a file uploaded from disk) — via a picker dialog or by dragging a file straight onto a track. The picker has search, a "with stems" filter, a preview player with seeking and an **"As stems"** button that brings a track in as four lanes (splitting it first if it has no stems yet). A lane that plays one whole library track can be split into stems right on the timeline. The quickest way in is still the **"Open in editor"** button on the stems panel, which creates a ready-made four-track project (vocals, drums, bass, other).

The editor fills the whole window. The AI arranger and the mixer are panels you can drag to the top, the right or the bottom of the screen (by default the arranger sits on the right and the mixer at the bottom, folded until you open it once, so the tracks get the height on a first visit). Projects open from a list of cards that show each project's lanes, length, tempo and source track; *Open in the editor* in the library starts a new one from a track.

A clip whose source track is in the library's trash still plays, but is marked, and a banner names those tracks with *Restore from the trash*: the trash deletes them for good after 30 days.

### Starting a project

An empty project asks where to start: a track from the library, an instrument, drums, a file from the computer, or the notes from the Create page. The **Add track** button offers the same later on.

![The question after an audio file is picked: split into stems and write the notes, split into stems, or add as it is](docs/screenshots/en/25-import-file.png)

An **audio file** from disk asks what to do with it:

- **Split into stems and write the notes**: vocals, drums, bass and the rest, each on its own track with its notes on a muted track below. Change the notes or give them another sound. The stems come first and can be worked with while the notes are being written. Stems need Demucs; the notes are written by MuScriptor, which runs on the YuE2 engine, so YuE2 has to be installed, and another running model stops.
- **Split into stems**: four audio tracks.
- **Add as it is**: one track, which can be split later.

Stopping keeps what is ready, and a failed step can be tried again. Like any transcription, the notes are a draft: expect to fix some of them.

### Timeline and clips

- Free clip repositioning and edge trimming (non-destructive — the source file is untouched). Clips always snap to neighboring clips' edges and to timeline zero; the **Magnet** button additionally snaps to a grid derived from the project BPM (the step depends on zoom: 1/16, 1/8, 1/4 note, or a bar).
- **Split a clip** at the cursor (`S`), duplicate (`Ctrl+D`), delete (`Delete`).
- Buttons on the clip itself: **M** (mute), **S** (solo), **W** (warp) and ✕. Draggable **fade-in / fade-out** handles sit on the clip's edges; by default each edge gets an automatic 15 ms micro-fade that removes digital clicks from hard cuts.
- **Loop**: a loop region on the time ruler — drag it whole or pull either edge; clicking the ruler seeks.
- **BPM and Warp**: when a clip is added from the library or dragged in from disk, its tempo is detected automatically (from the first 30 seconds). The **BPM** field sets the project tempo, and the **W** button time-stretches the clip to it (SoundTouch) while preserving pitch. The detector is a simple one and can be off on complex material.
- **Undo/Redo** (`Ctrl+Z` / `Ctrl+Y`) — up to **30 steps** of history. Zoom with `Ctrl+wheel` or the slider and **Fit** button; pan the timeline with `Shift+drag` or the middle mouse button.

### Instruments, drums and notes

![Editor: instrument, drum and audio tracks, with the piano roll of a melody open at the bottom](docs/screenshots/en/23-editor-instruments.png)

Besides audio, a track can hold notes and play them with a sound.

- **Piano roll and drum grid** at the bottom of the window: draw, select, transpose, copy, set the velocity. There are chords and arpeggios from the song's key, *Keep notes in key*, *Humanize* and *Quantize*.
- **Play it in** from the computer keyboard or a MIDI keyboard, with a metronome and recording after a one-bar count-in.
- **Note clips** repeat their bars when stretched; a *linked copy* changes together with the original. *Freeze to audio* turns a heavy track into one audio file and back.
- **Write a part**: a bass from the chords, a beat or a second voice at once, without a model. The prompt assistant can write one too; that is a trial feature and often misses.
- **Notes and sounds out of audio**: take the notes from an audio clip (fast in the browser, one voice at a time, or accurately with MuScriptor on the GPU), or turn a clip into an instrument, a drum pad or slices.
- **Make a song from this melody** sends the notes to Create, where YuE2 or ACE Music sings them.

![The sound menu: the list of sounds on the left, the chosen sound with its range on a small keyboard on the right](docs/screenshots/en/24-sound-menu.png)

**The sound of a track** is picked from the menu under its name. The built-in sounds (piano, soft keys, analog bass, square lead, warm pad and a drum kit) need no model. **Make your own** asks for a short description ("warm electric piano"): Stable Audio 3 makes three variants of one note, you keep one, and it becomes notes for the whole track; for drums it makes a kit of eight hits. The keyboard in the menu shows which notes of the track the sound plays cleanly and which are stretched from a neighbouring one; the missing ones can be added. A finished sound is kept in the library and plays without the engine.

Making sounds needs Stable Audio 3 with its **`medium`** model (an NVIDIA card on Windows or Linux): the small models give no clear pitch. On a Mac the built-in sounds, the notes and sounds made from audio clips work, new ones from a description do not.

### Channels and effects

![Effects rack on the drums channel](docs/screenshots/en/10-editor-effects.png)

- Every track has volume, pan, mute/solo, and a color (the dots above the track list), plus a shared master bus.
- **An 8-effect rack** on every channel and on the master: EQ (Low/Mid/High, ±12 dB), Dynamics (compressor: threshold and ratio), Filter (LP/HP: frequency and resonance), Chorus, Delay, Reverb, Distortion, and Bitcrush. All effects run in real time, with parameter values shown next to the sliders.
- Stereo master VU meters (L/R) in the toolbar, and a level meter with clipping indication in the selected track's channel.

### Help

![Built-in editor help](docs/screenshots/en/11-editor-help.png)

The **"?"** button in the toolbar opens a detailed guide: a quick start, a map of the screen, tracks and clips, tempo and loop, the eight effects, saving and export. The keyboard button (or the `?` key) shows the shortcut sheet, and the AI arranger has a guide of its own. The **?** in the app header explains every section, how the GPU is shared and which engine to pick.

### Project and export

- Projects are stored on the server and opened from a list. Use the **Save** button to keep your work: if you close the tab or navigate away with unsaved edits, the editor warns you, and the next time the project is opened it offers to restore them.
- Export the mixed-down project as **WAV** or **MP3** — rendered offline (the same processing graph as live playback) and saved back into the shared track library.
- Or export every lane as its own file to finish the track elsewhere: **stems + a Reaper project** (`.zip`) or a **DAWproject** file for Bitwig, Studio One and Cubase.

## AI arranger

![The AI arranger next to the project: a guitar part described, D Dorian picked as the key](docs/screenshots/en/14-ai-arranger.png)

The arranger builds a track up step by step instead of generating it in one go. Open it with **AI arranger** in the editor toolbar:

- **Add a part** — pick an instrument (drums, bass, guitar, keys, synth, strings, brass, woodwinds, percussion, FX, vocals, backing vocals), describe it in a few words, and choose which lanes the model hears. It writes the part in their tempo and key. Vocals take lyrics, and the vocal language is guessed from the text.
- **Repaint** — rewrite a section you don't like (the loop region) while the rest stays.
- **Continue** — extend the track by a number of bars from its end or from the loop end.
- **Cover** — a new version of the chosen lanes in another style, with a strength slider.

Every run gives 2–4 variants, each on its own lane next to the source, so you can listen, keep the best one and go on to the next part; when a repaint is discarded, the original clip comes back. Adding parts needs ACE-Step's **base** model (about 4.8 GB, turbo cannot do it); the **XL base** model (about 20 GB, needs a 16 GB card or more) is an optional, more detailed alternative. The other modes run on turbo, or on **Stable Audio 3** when you pick it under *Engine · model*: it fills in and continues by listening to the audio on both sides of the range (inpainting) and covers by audio-to-audio, in seconds, instrumental only. In the desktop app the ACE-Step base models are optional at install and can be added later from the arranger itself.

### Samples

The **Samples** button next to the arranger makes sounds rather than parts: a **one-shot** (a kick, a hit, a whoosh), a **loop** of 1–8 bars at the project tempo, or a **texture** (rain, a crowd, a drone), from a short description in the style of a sample library. Results line up in a strip: listen first, then add the one you like to a new track or to the selected track at the playhead (or at the loop start). Loops are cut to whole bars, but the model does not guarantee a seamless join, so check them on repeat. Dismissing a job deletes its sounds from the library and the disk, except those a track still plays; those stay under the library's *Samples* filter. Needs Stable Audio 3 (the `small-sfx` checkpoint is the sound model; `medium` does sounds too). Two options help the raw output: *Trim leading silence* for one-shots (the clip starts on the attack) and *Seamless join* for loops (a 30 ms crossfade of the tail into the head, saved as its own library file).

**Samples on the CPU.** With *Make samples on the CPU* switched on (Models page → Stable Audio 3), the panel sends its jobs to a second Stable Audio server running on the processor, so ACE-Step or YuE2 stay on the GPU and nothing is unloaded. It starts with the first sample (about 10 s), takes about 3 GB of RAM and stops after a chosen time without use. The settings: when to use it (only when Stable Audio is not already on the GPU, or always), CPU threads, the model (`small-sfx` or `small-music`) and the idle time. For reference, on a 16-core Ryzen 9 9950X a 2 s one-shot takes about 13 s, 10 s of sound about 45 s.

On the Stable Audio 3 page itself: a description per variant (an A/B of two prompts in one run), automatic service tags (`TrackType: Music, VocalType: Instrumental` or `TrackType: SFX`, unless you typed a TrackType tag), several ranges to redo in one repaint, and the base checkpoints (`medium-base` and the small ones) when they are downloaded, with 50 steps, CFG 7 and a working negative prompt.

---

### Models and settings

The gear in the header opens **Models and settings**, with its sections in a side list. **General** holds the app's own settings: the artist name for the tags, whether *Make a cover* starts ticked, the download format and the interface language. Then, for every engine, the weights it can download and the settings it starts with. ACE-Step: the core bundle, the other DiT checkpoints (`sft`, `base`, the XL ones) and the 0.6B and 4B language models, plus which DiT and language model it starts with. YuE2: the shared weights, the `q8_0` / `q4_0` / `bf16` main models and the instrumental adapter. ACE Music: its main weights and the INT4, BF16 and FP8 language models, the language model's runtime (Transformers or vLLM) and the loop depth. Stable Audio 3: the six checkpoints with the Hugging Face token, the model warmed up at start, and samples on the CPU. Demucs: `htdemucs` or the fine-tuned, slower `htdemucs_ft`. Covers: the switch that turns them on, and the image server and Z-Image Turbo weights. The prompt assistant of [From an idea](#from-an-idea-the-home-page): its model, the device (Auto: the GPU while no engine runs, else the CPU; CPU; GPU: a running engine is unloaded while it writes, and *Generate* swaps it back), the idle time, and a box to try it with the same progress and *Stop*. The engines are listed on the left with what their models take on disk; an optional part can be deleted again from its row (not while its engine runs). **Check** on any downloaded part reads its files and says whether they are whole (YuE2: size and SHA-256 against Hugging Face's list, and whether the repository holds a newer file; ACE-Step: the safetensors headers, which catches a download that stopped half-way); **Re-download** fetches it again and replaces the files, for the required parts too. Downloads run in the background one at a time and can be stopped; a stopped one resumes. An engine's settings apply on its next start, and the page offers a restart when it runs with the old ones.

![Models page: YuE2's weights with Check and Re-download on every part, and the result of a check](docs/screenshots/en/16-models-check.png)

## Architecture

- **`backend/`** — FastAPI (Python). `app/orchestrator/` manages the models' process lifecycle (start/stop/health-poll) and enforces their mutual exclusion on a single GPU. `app/api/routes_proxy.py` reverse-proxies `/api/ace/*` → ACE-Step's REST API (port 8001), `/api/yue2/*` → YuE2's native server (`audiocpp_server.exe`, port 8080) and `/api/acemusic/*` → ACE Music's own service (`acemusic serve`, port 8006). `app/db.py` + `routes_tracks.py` are the shared SQLite database and files, organized per model, regardless of how a track was created (generation, upload, or assembled in the editor). `app/gen_queue.py` is the server-side generation queue (takes and covers), `app/covers.py` builds cover descriptions and runs the cover engine (stable-diffusion.cpp's `sd-server`), and `app/tagging.py` writes the MP3/FLAC/WAV downloads with their tags. `app/security.py` refuses requests whose Host or Origin is not a local one (DNS rebinding, cross-site requests), since the server has no login.
- **`frontend/`** — Vue 3 + TypeScript + Tailwind v4 + Pinia + vue-router + vue-i18n. A fully native implementation (not an iframe) on top of the models' original APIs — `src/audio/` contains its own Web Audio engine (mixer, timeline, effects, a MIDI parser and synth, WAV/MP3 encoders).
- **`desktop/`** — an optional Electron shell and installer: first-run setup, server lifecycle and packaging. It runs the same `backend/` and `frontend/`; see [`desktop/README.md`](desktop/README.md).
- Only the models' own inference process (`acestep-api`, `audiocpp_server.exe`, `acemusic serve` and `sd-server`) runs from their original code — everything else (UI, proxying, storage, file upload/transcoding) is written in this repository. YuE2's own web UI (`web-ui/server.py`) is no longer used — the one useful part of it (transcoding non-WAV uploads via ffmpeg) has been ported to `backend/app/api/routes_yue2_upload.py`.

---

## Built with

Remiqora is a UI and orchestrator on top of third-party inference engines. Their code isn't vendored into this repository — only small functional patches (`external/patches/`) on top of the originals:

| Project | What's used | License |
|---|---|---|
| [ACE-Step-1.5](https://github.com/ACE-Music/ACE-Step-1.5) | Text/style-driven music generation engine, LoRA training | MIT |
| [audio.cpp](https://github.com/0xShug0/audio.cpp) (`v0.9.6`; `v0.9.9` for ACE Music) | YuE2 (generation), SheetSage2 (melody extraction), MuScriptor (MIDI transcription); with ACE Music: the voice change, word recognition, vocal separation, speech | Apache-2.0 |
| [YuE2-3B](https://huggingface.co/m-a-p/YuE2-3B) | The YuE2 model weights, run by audio.cpp | Weights CC BY-NC 4.0 with an [individual creator permission](https://github.com/multimodal-art-projection/YuE/blob/main/MODEL_LICENSE) |
| [YuE2 instrumental adapter](https://huggingface.co/Mothersuperior/YuE2-instrumental-cot-full-loras) | A LoRA merged into YuE2 for instrumentals (`ar_lora_inst_v3abc.bf16.safetensors`), optional | CC BY-NC 4.0 (derived from YuE2-3B, per its model card) |
| [ACE Music V1 Flash](https://github.com/ACE-Music/ACE-Music-V1-Flash) ([acemusic.ai](https://acemusic.ai)) | Songs with notes, covers and retakes: its prebuilt `acemusic` service from release `v0.4.3`, its Python source at that tag with a small patch, and the weights from [ACE-Music/ACE-Music-V1-Flash](https://huggingface.co/ACE-Music/ACE-Music-V1-Flash) at a pinned revision | Code Apache-2.0 |
| ACE Music V1 Flash weights | The language model, DiT and audio decoder | [ACE Music v1 Flash Community License Agreement](https://huggingface.co/ACE-Music/ACE-Music-V1-Flash/blob/main/LICENSE) (TimeDomain, Inc.) |
| Optional models for ACE Music's tools | The audio encoder ([MS2 encoder](https://huggingface.co/mcnameface/ACE-Music-v1-Flash-MS2-Latent-Encoder), [LM Audio Tokenizer](https://huggingface.co/HoppouAI/ACE-Music-v1-Flash-LM-Audio-Tokenizer), [Hissyfilter](https://huggingface.co/mcnameface/ACE-Music-v1-Flash-hissyfilter)); SoulX-Singer or Seed-VC (voice change); Qwen3-ASR (words); HTDemucs, Mel-Band RoFormer, BS-RoFormer and others (separation) from [audio-cpp/audio.cpp-gguf](https://huggingface.co/audio-cpp/audio.cpp-gguf) | Each its own, shown by its download button: ACE Music Community License with a non-commercial note (the encoder), GPL-3.0 (Seed-VC), Apache-2.0, MIT; Deformer is CC BY-NC 4.0 |
| [Supertonic 3](https://huggingface.co/Supertone/supertonic-3) | The voices of *Read aloud*, optional | BigScience Open RAIL-M |
| [Demucs](https://github.com/adefossez/demucs) | Stem separation (`htdemucs`) | Code MIT; the licence of the pretrained weights is not stated by their author (see below) |
| [Stable Audio 3](https://github.com/Stability-AI/stable-audio-3) | Instrumentals and sound effects; inpainting, continuation and audio-to-audio in the arranger. Run through our own small server, `external/sa3-server` | Code MIT; weights under the [Stability AI Community License](https://stability.ai/community-license-agreement) (free below $1M annual revenue) plus the Gemma Terms of Use for the text encoder |
| [Qwen3.5](https://huggingface.co/Qwen/Qwen3.5-2B) | The prompt assistant of *From an idea* (0.8B, 2B or 4B), also used for song titles, Stable Audio translations and cover descriptions; run through our own small server, `external/prompt-assistant`. Stable Audio's prompt instructions in it come from Stable Audio 3's `reprompt.py` (MIT) | Apache-2.0 (code and weights) |
| [stable-diffusion.cpp](https://github.com/leejet/stable-diffusion.cpp) | Runs the cover model: its prebuilt `sd-server` release (CUDA 12 on Windows, arm64 on macOS, Vulkan on Linux), pinned and checked by SHA-256 | MIT |
| [Z-Image Turbo](https://huggingface.co/Tongyi-MAI/Z-Image-Turbo) | Draws the album covers: the `Q8_0` GGUF conversion ([leejet/Z-Image-Turbo-GGUF](https://huggingface.co/leejet/Z-Image-Turbo-GGUF)), with Qwen3-4B-Instruct-2507 as its text encoder and the `ae.safetensors` VAE ([Comfy-Org/z_image_turbo](https://huggingface.co/Comfy-Org/z_image_turbo)) | Apache-2.0 (Z-Image Turbo and Qwen3-4B-Instruct) |
| Fonts: Unbounded, Oswald, Playfair Display, Cormorant Garamond, Rubik Mono One, Caveat, Press Start 2P, Manrope; Inter for the interface | Captions on covers; bundled with the app | SIL Open Font License 1.1 |

Patch details and exact base commits are in [`external/patches/README.md`](external/patches/README.md). Stable Audio 3 in Remiqora is **Powered by Stability AI**.

The desktop app additionally uses [Electron](https://www.electronjs.org) (MIT), [electron-builder](https://www.electron.build) (MIT), [uv](https://docs.astral.sh/uv/) (MIT or Apache-2.0) and static FFmpeg builds (GPL) that it downloads on first launch instead of redistributing.

---

## License & liability for generated content

Remiqora's own code (this repository) is [MIT-licensed](LICENSE). That covers the UI and orchestrator only — it is a separate thing from the license of a *track* you generate with it. Remiqora is an orchestrator, not a generator with its own model — all audio is produced by third-party engines (YuE2-3B, ACE-Step 1.5, Stable Audio 3, ACE Music V1 Flash, and the SheetSage2/MuScriptor tools), and album covers by Z-Image Turbo. Because of that:

- **The author of Remiqora takes no responsibility** for what happens to tracks generated through this app afterward — commercial or otherwise, published or private. Whatever you create, and how you use it next, is entirely your own responsibility.
- **A generated track is covered by the license of whichever model produced it**, not by a license from this repository. The table above lists the *code* license — the *model weights* can be licensed differently:
  - **ACE-Step 1.5** — both the code and the model weights are MIT-licensed. Its authors warn about risks such as unintentional copyright infringement through stylistic similarity, and say they are not responsible for misuse: what you publish is on you.
  - **YuE2-3B** — the model weights (unlike audio.cpp's own Apache-2.0 *code*) are distributed under **CC BY-NC 4.0 with an individual creator permission**, set out in the [MODEL_LICENSE](https://github.com/multimodal-art-projection/YuE/blob/main/MODEL_LICENSE) of the YuE repository (the permission is dated 16 September 2026). In short, and the licence text itself is what counts:
    - Personal users, content creators and musicians acting in an individual capacity may use the weights free of charge and publish, distribute, sell, license or otherwise monetize the songs they make, client work and commercial platforms included. No fees or royalties are owed to the model's authors.
    - A company that wants to use the weights commercially needs a licence from the YuE2 authors.
    - The permission is about what you generate, not about the weights: the weights themselves stay CC BY-NC 4.0 and may not be sold or redistributed commercially.
    - Responsible use is a condition of the permission: no illegal, harmful or deceptive use, such as fraud, harassment or deceptive impersonation.
    - Crediting YuE2 on a song (the model name or the #YuE2 tag) is encouraged, not required.
    - The copy of the licence on the model's Hugging Face page is plain CC BY-NC 4.0 without this permission (as of 14 December 2026); the text in the GitHub repository names those same weights as its subject.
    - The optional instrumental adapter is another author's work under CC BY-NC 4.0, and its model card says non-commercial use only. The YuE2 authors' permission does not speak for it, so treat instrumentals made with the adapter as non-commercial unless its author says otherwise.
  - **ACE Music V1 Flash** — its code is Apache-2.0; its weights are under the [ACE Music v1 Flash Community License Agreement](https://huggingface.co/ACE-Music/ACE-Music-V1-Flash/blob/main/LICENSE) of TimeDomain, Inc. In short, and the agreement itself is what counts:
    - Commercial use is allowed. When your annual revenue (with affiliates) first exceeds US $500,000, you must tell TimeDomain in writing within 30 days (support@acemusic.ai); what already runs may continue for 90 days from that date, and after that you need a separate written license.
    - Offering the model to others as a service whose main purpose is generating music from their prompts, lyrics or audio needs a separate written license, whatever your revenue. The agreement names three cases that need none: music generated inside a product whose main purpose is something else, a production service that delivers only finished tracks to a client, and a free, non-monetized research or demonstration service.
    - Before you let anyone else use the model, you must bind them to terms at least as protective as the agreement's restrictions and its Acceptable Use Policy.
    - TimeDomain claims no rights in the outputs; you are responsible for them, including not infringing others' rights in compositions, lyrics, recordings, voices and likeness.
    - The Acceptable Use Policy forbids, among other things, imitating the voice, name or likeness of a real, identifiable singer or artist without their consent.
    - The outputs may not be used to train or improve other AI models.
    - A product or service that uses the model and is available to others must show "ACE Music" linked to acemusic.ai, on its download or project page too. Remiqora shows it in the footer's *Models and licenses*, on ACE Music tracks, and here: **[ACE Music](https://acemusic.ai)**.
    - The language model is derived from Qwen3.5-2B-Base, which is Apache-2.0.
    - A cover of a track goes through SheetSage2, which writes the melody down; its weights are CC BY-NC 4.0 (see below).
  - **Stable Audio 3** — the code is MIT, the weights are under the [Stability AI Community License](https://stability.ai/community-license-agreement). Research and personal, non-commercial use is free, with no revenue limit and no registration. Commercial use, the generated audio included, is allowed for individuals and organizations with under US $1M in annual revenue (from all sources, counted together with affiliates) and requires a free registration with Stability AI. Above that revenue the license ends, and a new one is Stability AI's to grant. You own the outputs as far as the law allows, but they may not be used to create or improve other foundation generative models (Stability AI's own models and their fine-tunes excepted). Stability AI's Acceptable Use Policy is part of the license; among other things it forbids misleading people about the nature of an output, such as pretending it was made by a human. The text encoder (T5Gemma) also falls under the Gemma Terms of Use.
  - **SheetSage2 and MuScriptor** — their weights are CC BY-NC 4.0 as well, according to their model cards, and the YuE2 authors' creator permission does not cover them, so treat the scores and MIDI they extract as non-commercial.
  - **Demucs** — the code is MIT. Its author writes that the license of the pretrained weights is not clear, because part of the training data (MusDB) was usable for research only; keep that in mind before you sell stems it separated.
  - **The prompt assistant** (Qwen3.5, Apache-2.0) writes only text prompts, titles and cover descriptions, not audio; its license places no terms on what it writes.
  - **Album covers** — Z-Image Turbo and its Qwen3-4B-Instruct text encoder are Apache-2.0 (stable-diffusion.cpp, which runs them, is MIT). Apache-2.0 is a license for the model, and it places no terms on the pictures it draws. The caption fonts are under the SIL Open Font License 1.1. What a cover shows, and whether it resembles someone else's work, is yours to check before you publish it, as with a track.
- Before publishing, monetizing, or otherwise distributing a generated track, **check the current license terms of that specific model** on its HuggingFace/weights page (for YuE2, also the `MODEL_LICENSE` in its GitHub repository) — those terms belong to the model's own rights holder and can change independently of this repository.
- Remiqora is provided "as is", with no warranty of any kind. By using it, you accept that verifying a generated track's compliance with applicable law and with the license of the model that produced it is solely your responsibility.
- **Attribution**: if you fork, copy, or build on Remiqora's code, keep the credit — a link back to this repository and to Nikolay Cherkashin ([inikolax](https://github.com/inikolax)) as the original author. The MIT license above already requires keeping the copyright notice in any copy; this is just that requirement spelled out plainly.

---

## 📦 Installation

There are two ways to install Remiqora: the **desktop app** (experimental, described first) or the **scripts** (Steps 0–2 below).

### Desktop app (experimental)

For anyone who would rather not use a terminal, Remiqora also comes as a **desktop app** for **Windows** (NVIDIA RTX 20-series or newer, driver 580 or newer) and **macOS** (Apple Silicon). It opens in its own window and sets everything up on the first launch, so there is no Git, Python, CUDA Toolkit or compiler to install. The Windows installer installs per user and needs no administrator rights.

**Download (v0.10.0, pre-release):** [Windows installer (.exe)](https://github.com/inikolax/remiqora/releases/download/v0.10.0/Remiqora-Setup-0.10.0.exe) · [macOS installer (.dmg, Apple Silicon)](https://github.com/inikolax/remiqora/releases/download/v0.10.0/Remiqora-0.10.0-arm64.dmg) · [all files and SHA-256 sums](https://github.com/inikolax/remiqora/releases/tag/v0.10.0)

> [!WARNING]
> Official builds are published only on this repository's [Releases](https://github.com/inikolax/remiqora/releases) page and on [remiqora.com](https://remiqora.com). Copies of Remiqora under other GitHub accounts that offer a `.zip` "installer" are not ours and may carry malware: do not download or run them.

<p align="center">
  <img src="docs/screenshots/en/12-desktop-check.png" alt="First launch: the app checks the GPU, driver, free space and connection, asks where to keep models and projects, and what to install" width="48%">
  <img src="docs/screenshots/en/13-desktop-download.png" alt="First launch: components downloading and installing, with overall and per-component progress" width="48%">
</p>

- **First launch.** The app checks the GPU, driver, free disk space and connection, lets you choose one folder for models and projects, and asks what to install. ACE-Step with the editor is always installed (about 18 GB: ACE-Step, its turbo model, FFmpeg and the Python environments). Everything else is a checkbox with its size:
  - **YuE2** (about 8.5 GB): the audio.cpp engine (CUDA on Windows, Metal on macOS), YuE2, SheetSage2 and MuScriptor. Its precision is a choice too — `q8_0` sounds better and needs about 9 GB of video memory, `q4_0` (2.7 GB) is for cards with 8 GB or less and is picked by default on such a card;
  - **Stem separation** (Demucs, about 4.5 GB);
  - **Stable Audio 3** (about 4.5 GB, off by default), also needed by the editor's sampler for making your own instruments, drum kits and loops: its Python environment and the models ticked under it (`medium` 10.4 GB, `small-music` and `small-sfx` 3.5 GB each; `medium` is not offered on a Mac). The weights are gated on Hugging Face: accept the licence on each model page, then sign in with Hugging Face from the setup screen (a browser opens) or paste a token with the Read role; the setup checks the access before it starts. A pasted token stays in the data folder; the one from the browser sign-in expires after a few hours, so it serves the setup only. Models left out, and the open base checkpoints, can be downloaded later on the Models page;
  - **Prompt assistant** (about 4 GB, off by default) for *From an idea*: its Python environment, mostly shared with Stable Audio 3's when both are picked. Its model (Qwen3.5-2B, about 4.6 GB) is downloaded afterwards on the Models page;
  - **ACE-Step base model** (about 4.8 GB) for adding parts with the AI arranger;
  - **ACE-Step XL base model** (about 20 GB), off by default, with a warning when the card has less than 16 GB;
  - **Album covers** (about 10 GB): stable-diffusion.cpp's image server and the Z-Image Turbo weights. On a first install it is ticked on an NVIDIA card with 8 GB of video memory or more and on Apple Silicon; it is not added to an existing install by itself. Once it is installed, covers are on; Models and settings → Covers switches them off;
  - **ACE Music V1 Flash** (Windows and Macs with Apple silicon, off by default; about 13 GB with the INT4 language model on Windows, about 11.9 GB on a Mac): the engine's prebuilt service, its Python source and environment (Python 3.13, with vLLM where it installs) and its weights from Hugging Face, with a choice of language models — *INT4* (about 2 GB, fast, needs vLLM; ticked by default), *BF16* (about 3.9 GB, runs without vLLM, 3 to 4 times slower) and *FP8* (about 2.6 GB, needs vLLM). The screen asks for about 13 GB of video memory and warns on a smaller card that it will most likely not start. If vLLM cannot be installed, the environment is made without it, the BF16 model is downloaded instead, and the setup says so; a later Remiqora update tries vLLM again. The screen links the weights' licence and acemusic.ai. On a Mac there is no language model to pick: the environment comes with MLX (no PyTorch, no vLLM), with the 4-bit MLX language model and the draft model, and the screen shows a note on memory in place of the video memory.

  The free space it asks for follows what is picked. Anything left out shows up in the app as "not installed" with an **Install** button that downloads just that part while the app keeps running. If the setup is interrupted, finished steps are skipped and downloads resume.
- **Every launch after that.** The app starts the server and opens the interface. Closing the window stops the model servers and frees the GPU.
- **Where things live.** Models, the database, generated audio, covers and logs stay in the folder you chose, and nothing is uploaded, with one exception you have to turn on yourself: ACE Music online sends the style and the lyrics to its service. The folder cannot be moved later, because the database stores absolute paths.
- **New versions.** Once a day the app asks GitHub which release is the latest, and the footer links to a newer one. The request says nothing about you or your songs. It can be switched off in **Models and settings → General**. To update, download the new installer and install it over the old version: tracks, models and settings stay.

**Status.** Experimental. The installers are not signed yet, so Windows shows a SmartScreen warning ("More info" → "Run anyway") and macOS says it cannot verify the app: close that message, open System Settings → Privacy & Security, click "Open Anyway" and confirm (needed once). If macOS instead says the app "is damaged and can't be opened" (the 0.2.1 build and earlier, [#33](https://github.com/inikolax/remiqora/issues/33)), drag it to Applications and run `xattr -dr com.apple.quarantine /Applications/Remiqora.app` in Terminal. The SHA-256 sum of every file is in `SHA256SUMS.txt` on the release page. To build an installer yourself instead:

```sh
cd frontend && npm ci && cd ../desktop && npm ci
npm run dist    # Windows: dist/Remiqora-Setup-<version>.exe · macOS (run it on a Mac): dist/Remiqora-<version>-arm64.dmg
```

[`desktop/README.md`](desktop/README.md) covers what the first run installs, the test switches and the known gaps.

**What it is built with.** An [Electron](https://www.electronjs.org) shell around the same web UI and FastAPI backend, packaged with [electron-builder](https://www.electron.build) (an NSIS installer on Windows, a DMG on macOS). The first launch uses [uv](https://docs.astral.sh/uv/) for the Python environments, the [audio.cpp](https://github.com/0xShug0/audio.cpp) `v0.9.6` release binaries, the [ACE Music V1 Flash](https://github.com/ACE-Music/ACE-Music-V1-Flash) `v0.4.3` release binary when ACE Music is picked, and static FFmpeg builds. Licenses are unchanged; in particular the YuE2-3B weights stay CC BY-NC 4.0 with their creator permission, and the ACE Music weights stay under their community license.

### Install from scripts

The steps below install from scripts instead: Git, a terminal and, on Windows, the build tools.

**On Windows, in one go:** double-click `install.bat`. It installs the toolchain if something is missing (then asks for a new window and `install.bat` again), sets up the engines and offers the ACE-Step base model the AI arranger needs. Then start Remiqora with `prod_run.bat` (`dev.bat` for development). The scripts speak Russian or English: the install asks once which (the default is the Windows display language) and the launchers keep to it; `REMIQORA_LANG=en` or `ru` overrides it, and deleting `.remiqora-lang` asks again. Steps 0 and 1 below are what `install.bat` runs.

### Step 0: build tools

```cmd
setup_prereqs.bat
```

Via `winget` (built into Windows 10/11), installs Git, Python, `uv`, Node.js,
CMake, ffmpeg, plus Visual Studio Build Tools (C++ workload) and the CUDA
Toolkit — those are large, need admin rights, and can take a while.
`setup_prereqs.bat -SkipHeavy` installs only the small, fast tools, leaving
Build Tools/CUDA for you to install manually from links the script prints.

**The NVIDIA GPU driver is deliberately left out** — install it by hand from
[nvidia.com/drivers](https://www.nvidia.com/drivers) for your card: silently
swapping a video driver on someone else's machine is risky (it can blank the
screen and usually needs a reboot on your schedule, not the script's).

After installing, close the terminal and open a new one so PATH picks up the
freshly installed tools.

**On macOS (Apple Silicon):**
```sh
./setup_prereqs.sh
```
Via [Homebrew](https://brew.sh), installs Git, Python, `uv`, Node.js, CMake,
ffmpeg and Ninja. No separate GPU driver step: Metal is built into macOS.
CMake/Ninja are only actually used by the `--from-source` build path below —
the default YuE2 setup needs no compiler at all.

### Step 1: generation engines

```cmd
setup_models.bat
```

The script:
1. Clones `ace-step/ACE-Step-1.5` (MIT) and `0xShug0/audio.cpp` (Apache-2.0,
   pinned to commit `04a37f2`, the `v0.9.6` release tag) into `external/`.
2. Applies a small patch to ACE-Step (a task-cancellation API; audio.cpp
   needs no patch, see `external/patches/README.md`) — without the upstream
   custom web-uis, which aren't needed.
3. Runs `uv sync` for ACE-Step and builds `audiocpp_server` (CUDA release,
   `yue2,sheetsage2,muscriptor` models) for audio.cpp.
4. Sets up `external/sa3-server`, our HTTP server around Stable Audio 3 (`uv sync`; the
   weights are downloaded only with `-StableAudioModels`, see below).
5. Downloads the YuE2/SheetSage2/MuScriptor GGUF weights (~10 GB) via
   audio.cpp's `tools/model_manager_v2.py`.
6. Sets up a `demucs` uv project in `external/Demucs` for stem separation,
   routed at PyTorch's cu128 wheel index so it gets a CUDA build (a plain
   `uv add demucs` would silently resolve a CPU-only torch wheel instead).
7. Creates `backend/.env` with paths to the freshly cloned repositories,
   including `FFMPEG_BIN_DIR` — auto-detected from `ffmpeg`'s winget install
   (`setup_prereqs.bat`), even right after installing it in the same
   terminal, before a new one would pick it up on PATH.

ACE-Step's own weights don't need a separate download — `acestep-api` pulls
them from HuggingFace/ModelScope on first request, the same way its Gradio
UI does.

**ACE Music V1 Flash** (optional, about 13 GB with the INT4 language model)
is installed by the script too: `setup_models.bat -AceMusic` installs it
without asking (a script run in a window asks otherwise), and `-AceMusicLm`
picks its language models: `int4` (the default, needs vLLM), `bf16` (runs in
Transformers), `fp8`, e.g. `-AceMusicLm int4,bf16`. It is built for Windows
x64 only. It goes into `external/acemusic`, the folder the backend reads (or
`ACE_MUSIC_DIR`, see [Configuration](#-configuration-env)): `bin/acemusic(.exe)`
from the engine's release, `src/` with the engine's source at tag `v0.4.3`,
`external/patches/ace-music.patch` applied and its uv environment in
`src/.venv`, and `models/` with the weights (`config.json`, `dit/`, `decoder/`
and at least one language model folder). A folder set up by hand in that
layout is left as it is; once the service and its environment are there, the
weights can be downloaded and checked on the Models page too.

**Stable Audio 3 weights** are downloaded in the app. The Models page (the gear in the header) lists the six checkpoints with their sizes, a *Download* button and the progress; a download can be stopped (finished files are kept, the file it was on starts over next time) and keeps running while you use other pages. `medium`, `small-music` and `small-sfx` are gated on Hugging Face: sign in there, press *Agree* on the model page, create a token with the *Read* role and paste it on the same page (it is saved to the Hugging Face cache, as `hf auth login` would). The `-base` checkpoints are open. Without the app: `setup_models.bat -StableAudioModels small-sfx,medium` (macOS: `--stable-audio-models=small-music,small-sfx`, Linux: `STABLE_AUDIO_MODELS="medium small-sfx"`), or `python -m sa3_server.download medium` with `external/sa3-server`'s own Python.

**Album covers**: the script also installs the cover engine — stable-diffusion.cpp's prebuilt `sd-server` (CUDA 12) and the Z-Image Turbo weights, ~10.4 GB, sha256-checked, into `external/sdcpp`. `-SkipCovers` leaves it out; the Models page can install it later.

The script is idempotent — safe to re-run (the `-SkipBuild` / `-SkipWeights`
flags skip the corresponding steps). It expects `git`,
[`uv`](https://docs.astral.sh/uv/getting-started/installation/), Python 3,
CMake, the CUDA Toolkit and Visual Studio Build Tools (C++ workload) to
already be installed — if any is missing, that step is simply skipped with a
hint on what to install.

After that, the only manual step left is checking `CUDA_BIN_DIR` in
`backend/.env` (`FFMPEG_BIN_DIR` is filled in automatically — unless ffmpeg
wasn't found at all, in which case the script says so and it needs setting
by hand).

Hard machine requirements the script can't remove: Windows, a CUDA-capable
NVIDIA GPU (tested on an RTX 4080 16 GB), and an installed video driver.

**On macOS (Apple Silicon):**
```sh
./setup_models.sh
```
Adapted for macOS, with one difference from the Windows steps above: by
default, `audiocpp_server` is installed from audio.cpp's own **prebuilt
macOS/Metal release** (the pinned tag `v0.9.6`, sha256-verified before extracting) —
no compiler needed at all, unlike `setup_models.bat`, which builds it from
source on Windows (the Windows desktop app downloads audio.cpp's prebuilt
CUDA release instead). The Demucs uv project
also isn't routed at a CUDA wheel index — a plain `torch` dependency
already resolves an MPS-capable wheel on darwin/arm64, same as
ACE-Step-1.5's own `pyproject.toml` does. The written `backend/.env` has no
`CUDA_BIN_DIR` — there's no CUDA toolkit on this path.

Pass `--from-source` to build audio.cpp from a pinned commit instead of
downloading the release (useful on Intel Macs, which the prebuilt asset
doesn't cover) — that path needs full **Xcode.app** (not just the Command Line
Tools) for its Metal shader compiler; `setup_prereqs.sh` prints exact steps
if it's missing. `--skip-build` / `--skip-weights` mirror `-SkipBuild` /
`-SkipWeights`. Album covers (the prebuilt arm64 `sd-server` + Z-Image Turbo,
~9.5 GB, into `external/sdcpp`) are installed too; `--skip-covers` leaves them out. Otherwise it expects `git`, `uv` and Python 3 to already be
installed (`cmake` too, for `--from-source`).

Hard machine requirements this path can't remove: macOS, Apple Silicon
(M-series) for the default prebuilt path (Intel needs `--from-source`).
Tested on a MacBook Air, Apple M5, 24 GB RAM — including a from-scratch run
against a machine with no prior Homebrew packages or project state, all the
way through generating audio with YuE2 on the Metal backend.
This path is newer and less exercised than the Windows/CUDA one — expect it
to be slower (Metal instead of CUDA). `--from-source` in particular may
need occasional manual fixing up (a bumped commit pin) if audio.cpp's
history moves upstream; the default release-based path is pinned to a fixed
tag instead, so it doesn't drift on its own. ACE Music V1 Flash (about
11.9 GB, runs on MLX) is asked about when the script runs;
`./setup_models.sh --ace-music` installs it without asking, and
`--skip-ace-music` never asks.

**On Linux (NVIDIA CUDA):**
```sh
./setup_linux.sh
```
Builds audio.cpp with its native Linux CUDA backend, installs ACE-Step and Demucs in isolated environments, downloads the model weights, and writes `backend/.env`. It expects git, Python 3.11/3.12, uv, Node.js 20.19+ (or 22.12+), npm, CMake, ffmpeg, and a CUDA toolkit with nvcc plus cuBLAS/cuFFT development headers. The NVIDIA driver is deliberately not installed or modified.

Tool paths are overrideable (`UV_BIN`, `NODE_BIN`, `NPM_BIN`, `CMAKE_BIN`, `NVCC_BIN`, `CUDA_TOOLKIT_PREFIX`, `CUDA_LIB_DIR`); `STABLE_AUDIO_MODELS="medium small-sfx"` also downloads those Stable Audio 3 checkpoints. Album covers (stable-diffusion.cpp's Vulkan `sd-server` + Z-Image Turbo, ~9.5 GB, into `external/sdcpp`) are installed too and need the Vulkan loader (`libvulkan1` with `mesa-vulkan-drivers` or NVIDIA's driver); `SKIP_COVERS=1` leaves them out. ACE Music V1 Flash (about 13 GB, x86-64 only) is asked about when the script runs; `ACE_MUSIC=1` installs it without asking, `ACE_MUSIC=0` never asks, and `ACE_MUSIC_LMS="int4 bf16"` picks its language models (`int4`, the default, `bf16`, `fp8`). On multi-GPU hosts, `ACE_STEP_DEVICE=0 YUE2_DEVICE=1 ./setup_linux.sh` pins the engines separately and enables concurrent model residency when the two explicit device values differ; leave either value unset (or set both to the same device) to retain the default exclusive switching behavior. Validated end-to-end on Ubuntu 24.04 x86_64 with NVIDIA CUDA.

### Step 2: run

```cmd
dev.bat
```
Brings up the backend (port 9000) and the frontend with Hot Module Replacement (Vite, port 5173), creates `backend/.venv` and `frontend/node_modules` on first run, and opens a browser at [http://localhost:5173](http://localhost:5173).

For production mode — build the SPA and serve everything from a single port:
```cmd
prod_run.bat
```
Builds the client via `npm run build` and serves the finished SPA bundle together with the API at [http://127.0.0.1:9000](http://127.0.0.1:9000).

Stem separation's `demucs` uv project is set up by `setup_models.bat` above; the `htdemucs` weights themselves download automatically on first use.

**On Linux:** `./prod_run_linux.sh` builds the frontend and serves the SPA and API on `127.0.0.1:9000` by default. Override with `REMIQORA_HOST` / `REMIQORA_PORT`. To opt in to LAN access, run `REMIQORA_HOST=0.0.0.0 ./prod_run_linux.sh` (on a loopback address the server answers only to local host names; on another address it accepts any host name unless `REMIQORA_ALLOWED_HOSTS` lists the ones it should answer to); Remiqora has no built-in authentication, so only expose it on a trusted network or behind an authenticated reverse proxy.

**On macOS:** `./dev.sh` and `./prod_run.sh` are the equivalents — same
behavior, except the backend/frontend run as background jobs of the script
itself (stop both with Ctrl+C) rather than in separate terminal windows.

---

## ⚙ Configuration (.env)

Settings live in `backend/.env` (template: `backend/.env.example`;
`setup_models.bat` creates it automatically with paths to the cloned repositories):
```ini
ACE_STEP_DIR=E:\AI\ACE\ACE-Step-1.5
YUE2_DIR=E:\AI\YuE2-3B
DEMUCS_DIR=E:\AI\Demucs
STABLE_AUDIO_DIR=E:\AI\StableAudio
FFMPEG_BIN_DIR=E:\AI\ACE\tools\ffmpeg-shared\ffmpeg-master-latest-win64-gpl-shared\bin
CUDA_BIN_DIR=C:\Program Files\NVIDIA GPU Computing Toolkit\CUDA\v13.4\bin
```

- `ACE_STEP_DIR` — root of the cloned and patched ACE-Step-1.5.
- `YUE2_DIR` — root of the cloned and patched audio.cpp (where `audiocpp_server.exe` is built and the YuE2/SheetSage2/MuScriptor GGUF weights live).
- `DEMUCS_DIR` — root of the `demucs` uv project used for stem separation.
- `STABLE_AUDIO_DIR` — root of the `sa3-server` uv project (a copy of `external/sa3-server` with its `.venv`). The Stable Audio 3 weights are read from the Hugging Face cache (`HF_HOME`) and downloaded from the app's Stable Audio 3 page (see *Stable Audio 3 weights* above); the main checkpoints are gated, so accept the licence on [`stabilityai/stable-audio-3-medium`](https://huggingface.co/stabilityai/stable-audio-3-medium) (and `-small-music` / `-small-sfx`) first. Optional: `STABLE_AUDIO_API_PORT` (8002), `STABLE_AUDIO_PRELOAD` (the checkpoint warmed up at start, `medium` by default), `STABLE_AUDIO_DEVICE`.
- `ACE_MUSIC_DIR` — optional: ACE Music V1 Flash's folder (`bin/`, `src/` with its `.venv`, `models/`, and `library/`, the service's own song folder); `external/acemusic` by default. Optional too: `ACE_MUSIC_PORT` (8006), `ACE_MUSIC_DEVICE`, and `ACE_MUSIC_LM_BACKEND` (`transformers` by default); the runtime picked on the Models page takes precedence.
- `SDCPP_DIR` — optional: the cover engine's folder (`bin/` with `sd-server`, `models/` with the Z-Image Turbo weights); `external/sdcpp` by default, which is where the setup scripts put it.
- `FFMPEG_BIN_DIR` — folder containing `ffmpeg.exe`/`ffprobe.exe`.
- `CUDA_BIN_DIR` — the `bin` folder of the installed CUDA Toolkit (needs to be on PATH for `audiocpp_server.exe`). Windows only — on macOS this is left unset, since YuE2 runs on the Metal backend instead.

---

## Known limitations

- The interface and installer are machine-translated into 19 languages (Russian and English are hand-written); no native speaker has reviewed them. The prompt assistant's lyrics in rarer languages are only as good as the 2B model that writes them.
- The engines (YuE2, ACE-Step, Stable Audio 3, ACE Music) switch exclusively by default. On multi-GPU Linux hosts, explicitly setting every `*_DEVICE` (`ACE_STEP_DEVICE`, `YUE2_DEVICE`, `STABLE_AUDIO_DEVICE`) to different device values opts into concurrent residency and pins each engine to its own GPU; the cover engine and ACE Music join that only when `COVER_DEVICE` / `ACE_MUSIC_DEVICE` give them a device of their own.
- **ACE Music V1 Flash is new and marked as a test engine.** The desktop installer offers it on Windows and on Macs with Apple silicon, the setup scripts on Windows, macOS and Linux; the macOS and Linux paths are newer and less tested. As Remiqora runs it, it needs about 13 GB of video memory (about 12.8 GB was measured with the BF16 language model in Transformers on a 16 GB card), and with vLLM it takes almost all free video memory. Without vLLM (Transformers, BF16) it is 3 to 4 times slower. The first vLLM start takes a few minutes while vLLM builds its graph. On a Mac the engine runs on MLX with the 4-bit language model, without vLLM: on a MacBook Air with an M5 and 24 GB of memory its process took up to 7.4 GB and nothing was swapped; it has not been tried with 16 GB. Remiqora applies a small patch to the engine's source (`external/patches/ace-music.patch`) for a bug in its Transformers runtime, for music tokens leaking into the plan's text, and for *Keep my style as written*.
- ACE Music knows only major and minor keys, and a cover of a track without notes first runs SheetSage2, which needs YuE2 installed and switches the GPU to it for a minute or two.
- YuE2 instrumentals need the instrumental adapter (about 140 MB, Models page), and switching between vocals and instrumental reloads the model.
- Stable Audio 3 is instrumental only (no vocals), up to 380 s per task with the medium model, and its `medium` checkpoint needs a CUDA GPU with Flash Attention (prebuilt wheels are pinned for Windows and Linux; on macOS only the small models run). It cannot add a part over a mix: the arranger's "Add a part" stays with ACE-Step. Its main checkpoints are gated: a free Hugging Face account, the licence accepted once and a token are needed to download them.
- MIDI transcription needs YuE2 installed: the MuScriptor model loads into its process, so *Recognise the sound into MIDI* starts YuE2 and stops the engine that held the GPU. The same goes for SheetSage2, which writes down a song's notes for *From a song…* and for an ACE Music cover of a track without notes.
- Album covers need their own model (about 10 GB) and switch the GPU to it for each cover, so a cover after a song adds an engine switch.
- *Another one* in *Suggest a title* asks the assistant again but does not tell it which titles it already gave, so it can return the same title.
- Windows (NVIDIA CUDA), macOS/Apple Silicon (Metal/MPS), and Linux x86_64 (NVIDIA CUDA) have setup/run paths — `.bat`/`.ps1` scripts for the first, `.sh` scripts for the other two. Linux is community-contributed: it builds audio.cpp from source and needs a CUDA development toolkit in addition to the driver, and has been verified end-to-end on Ubuntu 24.04 (via WSL2 with GPU passthrough) rather than on bare metal or other distros.
- The desktop installers are experimental: unsigned (a SmartScreen or Gatekeeper prompt), and the first launch downloads from about 18 GB (ACE-Step only) to about 90 GB (everything, including the XL model, Stable Audio 3, the prompt assistant with their models and the album covers), plus about 13 GB or more for ACE Music V1 Flash on Windows (about 11.9 GB on a Mac). The installer does not support Linux yet — Linux users run from source via `setup_linux.sh`.
- **Smart App Control (Windows 11).** With it switched on the engines do not start: Windows blocks the unsigned Python that uv installs and unsigned libraries from the packages (error 4551, "uv trampoline failed to spawn Python child process", [#83](https://github.com/inikolax/remiqora/issues/83)). It has no exception for one app or folder, so Remiqora runs only with Smart App Control turned off (Windows Security → App & browser control → Smart App Control settings).
- The macOS/Metal path is newer and less battle-tested than the Windows/CUDA one; expect it to be slower. By default it installs a prebuilt YuE2 binary pinned to a fixed release tag (no compiler needed); `--from-source` instead builds a pinned commit, and may occasionally need that pin bumped if the upstream history moves.
