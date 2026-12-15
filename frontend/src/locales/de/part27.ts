// Machine-translated (de). ACE Music, instrumental YuE2 and related interface strings.
export default {
  "header": {
    "guide": {
      "compare": [
        {
          "label": "Am besten für",
          "ace": "Schnelle Songs und Instrumentals, viele Varianten hintereinander",
          "yue": "Einen ganzen Song mit Gesang in einem Rutsch",
          "sa3": "Instrumentals, Soundeffekte und Samples; ergänzt und setzt Audio im Editor fort",
          "am": "Songs mit Gesang bis 10 Minuten bei 48 kHz, mit Noten, die du sehen und bearbeiten kannst"
        },
        {
          "label": "Arbeit mit einem Titel",
          "ace": "Cover, einen Abschnitt neu malen, einen Part hinzufügen, einen Part extrahieren, fortsetzen",
          "yue": "Ein Song zur Melodie eines anderen Titels: „Melodie“, dann „Eigene“ im Formular, mit SheetSage2 oder einer MIDI-Datei",
          "sa3": "Einen Bereich neu malen, fortsetzen, ein Cover in anderem Stil (Audio zu Audio); keine Parts über einem Mix",
          "am": "Ein Cover jedes Titels aus der Bibliothek (Melodie und Akkorde werden übernommen); einen Take ab einer Stelle neu erzeugen; Noten aus einem Song"
        },
        {
          "label": "Dein eigener Stil",
          "ace": "Eine auf deinen Titeln trainierte LoRA",
          "yue": "Nein",
          "sa3": "Nein (LoRA-Unterstützung ist geplant)",
          "am": "Nein (der Stil ist die Beschreibung; „Meinen Stil unverändert lassen“ hält ihn genau ein)"
        },
        {
          "label": "Länge",
          "ace": "10 bis 300 Sekunden, 1, 2 oder 4 Varianten pro Durchlauf",
          "yue": "So lang, wie die Lyrics brauchen, oder 1 bis 8 Minuten; 1 bis 4 Varianten pro Durchlauf",
          "sa3": "Bis zu 6 Minuten (medium) oder 2 Minuten (small); 1, 2 oder 4 Varianten pro Durchlauf, Sekunden pro Durchlauf",
          "am": "Bis zu 10 Minuten (leer: die Lyrics entscheiden, mindestens 30 s); 1 bis 4 Takes pro Durchlauf"
        },
        {
          "label": "MIDI",
          "ace": "Nein",
          "yue": "Ein Titel oder Stem zu MIDI (MuScriptor)",
          "sa3": "Nein",
          "am": "Die Noten lassen sich als MIDI und in eine DAW exportieren"
        },
        {
          "label": "Lizenz",
          "ace": "MIT: kommerzielle Nutzung erlaubt; prüfe vor der Veröffentlichung die aktuellen Bedingungen",
          "yue": "Nur nicht kommerzielle Nutzung",
          "sa3": "Stability AI Community License: kostenlos unter 1 Mio. USD im Jahr; nur Instrumentals, kein Gesang",
          "am": "ACE Music v1 Flash Community License: Ergebnisse frei nutzbar, auch kommerziell; ACE Music (acemusic.ai) nennen"
        }
      ],
      "map": {
        "am": "Ein Song mit Gesang bis 10 Minuten bei 48 kHz. Melodie auf drei Wegen (eigene, erst die Noten, nach deinen Noten), ein Cover jedes Titels, ein Take ab einer Stelle neu erzeugt. Schnell mit vLLM INT4."
      }
    },
    "desc": {
      "am": "Songs bis 10 Minuten, Noten, Covers"
    },
    "helpSections": {
      "am": {
        "title": "ACE Music V1 Flash: Songs mit Noten",
        "text": "Songs mit Gesang bis 10 Minuten bei 48 kHz. Schreibe die Lyrics mit [Verse]- / [Chorus]-Tags (als Blöcke oder als Text; ein Bindestrich und eine Arrangement-Notiz nach einem Tag steuern diesen Teil) und den Stil, oder fülle beides mit den Beispielen der Engine. Die Schaltfläche Melodie legt fest, wessen Melodie der Song bekommt: ACE Music denkt sie sich aus (mit „Erst die Noten schreiben“ schreibt es zuerst die Noten und singt sie dann; sie öffnen sich in Noten), ACE Music schreibt die Noten, damit du sie korrigierst, deine eigenen Noten von der Seite Noten, oder ein Cover eines Titels aus der Bibliothek oder einer Datei (der Song folgt Melodie und Akkorden dieses Titels). Im Menü eines Takes behält „Ab einer Stelle neu erzeugen“ den Take bis zu einer Zeit oder einem Takt und schreibt den Rest neu. Einstellungen enthalten Tempo, Tonart und Taktart, den Seed und das Sampling je Stufe mit den angezeigten Standardwerten; „Am Ende rendern“ baut das Audio einmal auf, gegen Rauschen. Das Sprachmodell läuft mit vLLM (INT4 ist am schnellsten), FP8, BF16 oder reinem transformers: Wähle es unter Modelle. Songs dürfen kommerziell genutzt werden; nenne ACE Music (acemusic.ai). Auf einem Mac mit Apple Silicon läuft es mit MLX: das Sprachmodell in 4 Bit, etwa 11,9 GB Modelle; auf einem MacBook Air M5 mit 24 GB belegte es bis zu 7,4 GB Speicher."
      }
    }
  },
  "footer": {
    "aceMusicNote": "Ergebnisse dürfen kommerziell genutzt werden. Ein Produkt, das es verwendet, muss „ACE Music“ mit einem Link zu acemusic.ai nennen; es als Dienst zur Musikerzeugung anzubieten, erfordert eine gesonderte Lizenz. Keine echten Sänger imitieren. Der Code steht unter Apache-2.0."
  },
  "yueGen": {
    "sections": {
      "intro": "+ Intro",
      "preChorus": "+ Pre-Chorus"
    },
    "instrumental": {
      "label": "Gesang",
      "vocals": "Mit Gesang",
      "instrumental": "Instrumental",
      "structure": "Struktur",
      "structureHint": "Nur Abschnitts-Tags, eines pro Zeile: [intro], [verse], [pre-chorus], [chorus], [bridge], [outro]. Zeiten sind optional: [verse 0:15-0:45]. Leer lassen, dann wählt das Modell.",
      "reloadNote": "Der erste Take nach dem Wechsel zwischen Gesang und Instrumental dauert länger: Das Modell wird neu geladen.",
      "notInstalled": "Der Instrumental-Adapter ist nicht installiert.",
      "link": "Modelle öffnen"
    },
    "writingNotes": "Noten werden geschrieben…",
    "noNotesReturned": "Das Modell hat keine Noten geliefert.",
    "continuing": {
      "banner": "Fortsetzung von «{title}» ({length}). Füge dem Text neue Zeilen für den neuen Teil hinzu.",
      "add": "Hinzufügen",
      "cancel": "Fortsetzung abbrechen"
    }
  },
  "library": {
    "filters": {
      "ace_music": "ACE Music"
    },
    "origin": {
      "ace_music": "ACE Music"
    }
  },
  "create": {
    "idea": {
      "placeholder": {
        "ace_music": "In einem Satz: worum es im Song geht"
      }
    },
    "rail": {
      "ace_music": "Flash"
    },
    "engines": {
      "ace_music": "Songs, Noten, Covers"
    },
    "continueSong": "Den Song fortsetzen",
    "aceMusicSite": "Die Website von ACE Music: acemusic.ai"
  },
  "libraryPage": {
    "aceMusicCredit": "Mit ACE Music erstellt (acemusic.ai)",
    "aceMusicLicenceHint": "ACE Music v1 Flash Community License: Songs dürfen frei, auch kommerziell, verwendet werden; nenne ACE Music mit einem Link zu acemusic.ai."
  },
  "score": {
    "lane": {
      "clearVocal": "Gesang leeren: alle Noten entfernen"
    },
    "empty": {
      "leadAce": "Noten brauchst du nur, wenn du eine eigene Melodie willst. Ohne sie denkt sich ACE Music selbst eine aus."
    }
  },
  "notInstalled": {
    "aceMusic": {
      "title": "ACE Music V1 Flash ist nicht eingerichtet",
      "text": "ACE Music V1 Flash erstellt Songs mit Gesang bis 10 Minuten. Es ist auf diesem Rechner nicht installiert.",
      "size": "etwa 13 GB",
      "manual": "Um es zu einer Installation aus dem Quellcode hinzuzufügen, führe setup_models.bat -AceMusic (Windows), ./setup_models.sh --ace-music (ein Mac mit Apple silicon) oder ACE_MUSIC=1 ./setup_linux.sh (Linux) im Remiqora-Ordner aus.",
      "notOffered": "Die Desktop-App installiert ACE Music V1 Flash nur unter Windows und auf Macs mit Apple silicon: Auf diesem System ist es nicht verfügbar."
    }
  },
  "idea": {
    "engineHint": {
      "am": "ACE Music: ein Song mit Gesang bis 10 Minuten; der Assistent schreibt Stil und Lyrics, die Noten und Covers findest du im Formular."
    }
  },
  "models": {
    "aceMusic": {
      "loopDepth": "Schleifentiefe",
      "loopDepthHint": "Das Sprachmodell von ACE Music (Qwen3.5, 2B Parameter) durchläuft seine mittleren Schichten für jedes Token mehrmals in einer Schleife. Mehr Durchläufe bedeuten mehr „Nachdenken“ pro Token: etwas bessere Musik und klarere Worte, aber langsamer. Die Gewichte wurden mit allen drei Tiefen trainiert, daher ist jede ein unterstützter Modus. Das Audio (DiT und Decoder) ändert sich nicht. Gilt beim nächsten Start der Engine.",
      "depth1Desc": "Am schnellsten. In den Tests der Autoren: SongBench 6.463, Wortfehler (PER) 9.3 %. Hier auf transformers dauerte ein 30-s-Song mit Noten 33.5 s gegenüber 37.5 s bei Tiefe 2.",
      "depth2Desc": "Der Standard der Autoren. Ihre Tests: SongBench 6.484, PER 8.4 %.",
      "depth3Desc": "Bester Durchschnittswert in den Tests der Autoren: SongBench 6.509, PER 8.3 %. Hier auf vLLM INT4 dauerte ein 25–30-s-Song mit Noten 9 s, ungefähr so schnell wie Tiefe 2.",
      "depth1": "1 — schneller",
      "depth2": "2 — Standard",
      "depth3": "3 — beste gemessene Qualität (langsamer)",
      "lm": "Sprachmodell",
      "lmHint": "Was das Sprachmodell ausführt. Es schreibt den Plan, die Noten und die Musik-Tokens (25 pro Sekunde Song), den längsten Teil der Arbeit; das Audio (DiT und Decoder) hängt davon nicht ab. Eine Änderung startet die Engine neu. Derselbe Seed ergibt auf verschiedenen Runtimes unterschiedliche Songs.",
      "lm_transformers_bf16_desc": "Die Originalgewichte, ohne Komprimierung, kein vLLM nötig. Etwa 33 Tokens/s: Hier braucht ein 30-s-Song 33–37 s, ein 4-Minuten-Song etwa 5 Minuten. Die Engine startet in etwa einer Minute.",
      "lm_vllm_int4_desc": "Auf 4 Bit komprimierte Gewichte (2 GB). Hier auf einer RTX 4080: 30 s ohne Noten in 9 s, mit Noten in 11 s, 2 Minuten mit Noten in 44 s (3.5–4× schneller als transformers). Der erste Start dauert etwa 3 Minuten, während vLLM seinen Graphen aufbaut, spätere Starts sind schneller. vLLM belegt fast den gesamten freien Videospeicher (hier 14.4 von 16 GB), daher passen andere Modelle nicht daneben.",
      "lm_vllm_fp8_desc": "Gewichte in 8 Bit (2.6 GB): genauer als INT4, etwas langsamer. Ein Ausweg, falls INT4 bei einem Klang in eine Schleife gerät (die Autoren sahen diesen Fehler unter Windows mit INT8). Hier bei Tiefe 3 dauerte ein 25-s-Song mit Noten 9 s, so schnell wie INT4; der erste Start dauerte etwa 2.5 Minuten.",
      "lm_vllm_bf16_desc": "Die Originalgewichte (3.9 GB) über vLLM: dieselbe Genauigkeit wie transformers, viel schneller. Der höchste Videospeicherbedarf unter den vLLM-Optionen. Hier bei Tiefe 3 dauerte ein 3-Minuten-Song mit Noten etwa 1.5 Minuten (94–107 s für 2:56–3:17).",
      "lmMlx": "MLX auf Apple silicon, 4-Bit",
      "lmMlxDesc": "Auf einem Mac laufen alle drei Modelle über MLX: das Sprachmodell, das die Autoren auf 4 Bit quantisiert haben und das vom Entwurfsmodell beschleunigt wird, sowie das DiT und der Audio-Decoder. Hier gibt es nichts auszuwählen: Die anderen Optionen laufen nur auf einer NVIDIA-Karte. Auf Chips außer Max und Ultra wird der Song zuerst geschrieben und danach gerendert, du hörst ihn also erst, wenn er fertig ist.",
      "depth1DescMlx": "Am schnellsten. In den Tests der Autoren: SongBench 6.463, Wortfehler (PER) 9.3 %.",
      "depth3DescMlx": "Beste mittlere Bewertung in den Tests der Autoren: SongBench 6.509, PER 8.3 %.",
      "lmMissing": "nicht installiert",
      "lm_transformers_bf16": "transformers, BF16: kein vLLM, langsamer (~33 tok/s)",
      "lm_vllm_int4": "vLLM, INT4: am schnellsten",
      "lm_vllm_fp8": "vLLM, FP8",
      "lm_vllm_bf16": "vLLM, BF16"
    },
    "parts": {
      "yue2-instrumental": {
        "name": "YuE2-Instrumental-Adapter",
        "text": "Ermöglicht YuE2 Instrumentals, also Songs ohne Gesang. Ein LoRA von Mothersuperior unter CC BY-NC 4.0; laut seiner Model Card ist nur nicht-kommerzielle Nutzung erlaubt."
      },
      "ace-music-main": {
        "name": "ACE-Music-Kernmodelle",
        "text": "Der DiT, der Audio-Decoder und die Konfiguration. Ohne sie läuft ACE Music nicht."
      },
      "ace-music-lm-int4": {
        "name": "Sprachmodell INT4",
        "text": "Für vLLM: das schnellste, der Standard, wo vLLM installiert ist."
      },
      "ace-music-lm-bf16": {
        "name": "Sprachmodell BF16",
        "text": "Unquantisiert: Die Transformers-Runtime braucht es (kein vLLM), und vLLM kann es ebenfalls ausführen."
      },
      "ace-music-lm-fp8": {
        "name": "Sprachmodell FP8",
        "text": "Für vLLM: näher am Original als INT4, eine größere Datei."
      },
      "ace-music-lm-mlx-4bit": {
        "name": "Sprachmodell, 4-Bit MLX",
        "text": "Das Sprachmodell, das die Autoren für MLX quantisiert haben. ACE Music läuft auf einem Mac damit."
      },
      "ace-music-drafter": {
        "name": "Entwurfsmodell",
        "text": "Schlägt dem Sprachmodell mehrere Tokens auf einmal zur Prüfung vor, wodurch der Song schneller geschrieben wird. ACE Music läuft auch ohne es, nur langsamer."
      }
    }
  },
  "aceMusic": {
    "style": "Stilbeschreibung",
    "stylePlaceholder": "z. B. weiblicher Gesang, warmer Synthpop, 110 bpm, verträumt",
    "lyrics": "Lyrics",
    "lyricsHint": "Verwende [Verse]- / [Chorus]-Tags. Leer bedeutet Instrumental.",
    "length": "Länge, s",
    "seed": "Seed",
    "seedPlaceholder": "zufällig",
    "takes": "Takes",
    "needStyle": "Beschreibe zuerst den Stil.",
    "needLength": "Die Länge beträgt 10 bis 600 Sekunden.",
    "generate": "Erzeugen",
    "failed": "Die Takes konnten nicht in die Warteschlange gestellt werden.",
    "auto": "Auto",
    "tabs": {
      "song": "Song",
      "melody": "Melodie",
      "ref": "Von einem Titel",
      "tuning": "Feinabstimmung"
    },
    "fromTrack": {
      "title": "Cover eines Titels",
      "hint": "Ein neuer Song in einem anderen Stil, der der Melodie und den Akkorden eines Titels aus der Bibliothek oder einer Datei folgt.",
      "none": "Kein Titel gewählt: Der Song entsteht aus Stil und Lyrics.",
      "coverMelody": "Das ist ein Cover: Seine Melodie stammt vom Titel (Tab Von einem Titel).",
      "retake": "Um einen Take ab einer Stelle neu zu erzeugen, nutze „Ab einer Stelle neu erzeugen“ in seinem Menü in der Sitzung."
    },
    "lockCaption": "Meinen Stil unverändert lassen",
    "lockCaptionHint": "Standardmäßig schreibt das Modell den Stil in seinen eigenen Plan um (es fügt Instrumente und Gesang hinzu). Hiermit bleiben deine Worte genau erhalten: gut für Instrumentals, Soloinstrumente und präzise Prompts.",
    "examples": {
      "title": "ACE-Music-Beispiele",
      "language": "Sprache",
      "family": "Genrefamilie",
      "all": "Alle",
      "instrumental": "Instrumental",
      "pick": "Beispiel ({n})",
      "use": "Stil und Lyrics ausfüllen"
    },
    "autoLength": "nach Lyrics",
    "autoModel": "Modell wählt",
    "minLength": "Die Länge beträgt 10 bis 600 Sekunden.",
    "default": "Standard",
    "bpm": "Tempo, BPM",
    "key": "Tonart",
    "metre": "Taktart",
    "frameHint": "Leere Länge: Die Lyrics entscheiden (mindestens 30 s). Leeres Tempo, leere Tonart und Taktart: Das Modell wählt sie in seinem Plan.",
    "outOfRange": "{field}: {range}",
    "pause": "Pause",
    "resume": "Fortsetzen",
    "melody": {
      "label": "Melodie",
      "new": "Neu",
      "plan": "Erst die Noten",
      "notes": "Nach den Noten",
      "hint": {
        "new": "Das Modell denkt sich die Melodie beim Singen aus, ohne Noten. Der schnellste Weg.",
        "plan": "Das Modell schreibt zuerst die Noten und singt sie dann. Langsamer (etwa 2 s mehr pro Sekunde Song); die Noten bleiben beim Take und öffnen sich in Noten.",
        "notes": "Der Song wird nach den Noten in Noten gesungen: hier geschrieben, von YuE2, gezeichnet oder importiert."
      },
      "hintNoNotes": "Es gibt noch keine Noten: Öffne Noten oder lass ACE Music sie schreiben (nur Noten).",
      "clear": "Noten löschen"
    },
    "form": {
      "byModel": "ACE Music denkt sie sich aus",
      "byModelHint": "Der Song sofort, ACE Music denkt sich die Melodie selbst aus",
      "byModelKept": "Der Song sofort, ACE Music denkt sich die Melodie selbst aus. Die Noten bleiben im Formular",
      "notesFirst": "Erst die Noten schreiben",
      "notesFirstHint": "Die Noten bleiben beim Take und öffnen sich in Noten; etwa 2 s mehr pro Sekunde Song",
      "writeTitle": "ACE Music schreibt, ich korrigiere",
      "writeHint": "Nur die Noten zuerst, kein Audio: Höre sie dir an und korrigiere sie in Noten, erst dann wird der Song danach gesungen",
      "writing": "ACE Music schreibt die Noten…",
      "aceNotes": "ACE-Music-Noten",
      "mineLead": "ACE Music singt deine Melodie",
      "coverValue": "Cover: {title}",
      "coverDots": "Cover…",
      "coverPick": "Welchem Titel der Song folgt:",
      "lengthAuto": "Nach den Lyrics: Das Modell wählt die Länge, mindestens 30 s",
      "lengthCover": "So lang wie der Quelltitel",
      "frame": "Tempo, Tonart und Taktart",
      "frameHint": "Leer: Das Modell wählt sie in seinem Plan."
    },
    "sketch": {
      "button": "Nur Noten",
      "tip": "ACE Music schreibt die Noten für diesen Stil und diese Lyrics, ohne Audio zu erzeugen; sie öffnen sich zum Bearbeiten in Noten.",
      "running": "Noten werden geschrieben:",
      "replace": "Es gibt schon Noten. Durch neue ersetzen?",
      "notReady": "ACE Music war nicht rechtzeitig bereit.",
      "failed": "ACE Music hat keine Noten geschrieben.",
      "lost": "ACE Music antwortet nicht mehr, daher wurden die Noten nicht geschrieben.",
      "changed": "Die Noten wurden geändert, während ACE Music schrieb. Durch die neuen Noten ersetzen?"
    },
    "stages": {
      "starting_engine": "Engine wird gestartet",
      "loading_models": "Modelle werden geladen",
      "transcribing_score": "Noten der Quelle werden aufgeschrieben",
      "queued": "Wartet",
      "writing_plan": "Plan wird geschrieben",
      "writing_abc": "Noten werden geschrieben",
      "writing_music": "Musik wird geschrieben",
      "rendering": "Rendern",
      "paused": "Pausiert",
      "saving": "Speichern"
    },
    "more": {
      "title": "Weitere Einstellungen",
      "stages": {
        "plan": "Plan",
        "abc": "Noten",
        "music": "Musik"
      },
      "groups": {
        "plan": {
          "title": "Plan",
          "sub": "Tempo, Tonart, Länge, Beschreibung"
        },
        "abc": {
          "title": "Noten",
          "sub": "die Partitur, wenn sie zuerst geschrieben wird"
        },
        "music": {
          "title": "Musik",
          "sub": "der Klang des Songs selbst"
        },
        "render": {
          "title": "Rendern",
          "sub": "wie das Audio aus der Musik aufgebaut wird"
        }
      },
      "params": {
        "temperature": "Mut",
        "top_k": "Auswahlpool",
        "top_p": "Wahrscheinlichkeitsgrenze",
        "penalty": "Wiederholungsstrafe",
        "window": "Strafenfenster",
        "sampler": "Sampler",
        "steps": "Schritte",
        "cfg": "Guidance",
        "renderEnd": "Am Ende rendern"
      },
      "consoleTitle": "ACE-Music-Konsole",
      "sendsRest": "Leere Felder werden nicht gesendet: Die Engine verwendet ihre Standardwerte. Text, Länge, Rahmen und Melodie werden im Formular festgelegt.",
      "loopDepth": "Wie tief das Modell nachdenkt (Schleifentiefe), wird für die Engine insgesamt festgelegt:",
      "loopDepthLink": "Modelle und Einstellungen"
    },
    "help": {
      "off": "aus",
      "onOff": "an / aus",
      "text": {
        "title": "Den Song schreiben",
        "lead": "Ein Song besteht aus zwei Texten: einer Stilbeschreibung (wie er klingen soll) und optionalen Lyrics mit Abschnitts-Tags. Das Modell schreibt zuerst einen Plan (Tempo, Tonart, Taktart, Länge), dann die Noten, dann die Musik, und alles folgt dem Plan.",
        "styleTitle": "Stilbeschreibung",
        "style": [
          "Sag, was zu hören ist: Genre, Stimme, Instrumente, Stimmung, wie der Mix klingt. „Honky Tonk“ oder „Bossa Nova“ sagt mehr als „Rock“.",
          "Beschreibe den Klang, nicht einen Künstler: Das Modell hat aus Beschreibungen des Gehörten gelernt.",
          "Lege Tempo, Tonart und Taktart in ihren Feldern fest, nicht in Worten: Worte sind für den Plan nur ein Hinweis.",
          "„Meinen Stil unverändert lassen“ hindert das Modell daran, deine Beschreibung in seinen eigenen Plan umzuschreiben (sonst fügt es Instrumente und Gesang hinzu): gut für Instrumentals, Soloinstrumente und präzise Prompts.",
          "Vermeide Widersprüche wie „langsamer, energiegeladener Dance-Track“: Der Plan löst sie auf eine Weise auf, nicht immer auf deine.",
          "Eine Beschreibung auf Englisch mit Lyrics in der Sprache des Songs ist die sicherste Kombination."
        ],
        "lyricsTitle": "Lyrics und Abschnitts-Tags",
        "tagHeader": "Schreibe",
        "purposeHeader": "Was es bewirkt",
        "rows": [
          {
            "tag": "[Verse 1]",
            "purpose": "Ein Abschnitt. Nummeriere wiederholte Strophen: [Verse 1], [Verse 2]."
          },
          {
            "tag": "[Chorus - Full Band, Stacked Harmonies]",
            "purpose": "Ein Bindestrich und eine kurze Arrangement-Notiz nach dem Tag: die stärkste Art, jeden Teil zu steuern (wer singt, wo das Schlagzeug einsetzt)."
          },
          {
            "tag": "[Guitar Solo - Twangy Telecaster Lick]",
            "purpose": "Ein Tag ohne Zeilen darunter ist eine Instrumentalpassage."
          },
          {
            "tag": "(oh yeah)",
            "purpose": "Backing Vocals und Ad-libs kommen in Klammern."
          },
          {
            "tag": "Whoo-ee!  Na na na",
            "purpose": "Vokalisen werden so geschrieben, wie sie gesungen werden."
          }
        ],
        "tipsTitle": "Gut zu wissen",
        "tips": [
          "Schreibe den Refrain jedes Mal aus, wenn er wiederkehrt: Das Modell singt, was geschrieben steht, es wiederholt keinen einmal geschriebenen Refrain.",
          "Eine Phrase pro Zeile, Zeilen ähnlicher Länge in einem Abschnitt. Eine sehr lange Zeile wird gehetzt.",
          "Leere Lyrics oder nur Tags ergeben ein Instrumental.",
          "Beschreibung und Lyrics zusammen dürfen höchstens 4096 Zeichen lang sein.",
          "Ohne festgelegte Länge entscheidet die Menge der Lyrics (mindestens 30 s). Mit Länge schreibe etwa so viel, wie hineinpasst: Ein 3-Minuten-Song sind zwei Strophen, ein Pre-Chorus, zwei oder drei Refrains und eine Bridge."
        ],
        "langTitle": "Rezept: ein Song auf Russisch (oder in einer anderen Sprache)",
        "lang": [
          "Stilbeschreibung auf Englisch, Lyrics in der Sprache des Songs: So wurde das Modell trainiert. Du kannst in der Beschreibung „sung in Russian“ sagen.",
          "Schreibe die Lyrics in ihrer eigenen Schrift, nicht transliteriert: Das Modell erkennt die Sprache am Text.",
          "Eine Phrase pro Zeile, Zeilen von etwa gleicher Länge; eine lange Zeile wird gehetzt.",
          "Zur Orientierung: Die Beispiele der Autoren in „ACE-Music-Beispiele“ decken 30 Sprachen ab (Russisch: 118–124).",
          "Klingt die Stimme robotisch oder metallisch: Schnelle Lösungen unter Einstellungen → „Roboter- oder Metallstimme“ (am Ende rendern, Euler mit 50 Schritten, keine Wiederholungsstrafe für die Musik). Klingt das Beispiel der Autoren in dieser Sprache genauso, ist es die eigene Stimme des Modells, nicht die Einstellungen."
        ]
      },
      "melody": {
        "title": "Melodie",
        "lead": "Wessen Melodie der Song bekommt.",
        "modeHeader": "Modus",
        "whatHeader": "Was passiert",
        "rows": [
          {
            "mode": "ACE Music denkt sie sich aus",
            "what": "Das Modell denkt sich die Melodie beim Singen aus, ohne Noten. Der schnellste Weg."
          },
          {
            "mode": "+ Erst die Noten schreiben",
            "what": "Das Modell schreibt zuerst die Noten (Melodie und Akkorde) und singt sie dann. Langsamer. Die Noten bleiben beim Take und öffnen sich in Noten."
          },
          {
            "mode": "ACE Music schreibt, ich korrigiere",
            "what": "ACE Music schreibt nur die Partitur, ohne Audio; du hörst sie dir an und korrigierst sie in Noten, und Erstellen singt sie."
          },
          {
            "mode": "Meine",
            "what": "Der Song wird nach den Noten der Seite Noten gesungen: dort geschrieben, gezeichnet, importiert oder von einem anderen Take erzeugt. Ihr Tempo, ihre Tonart und Taktart füllen die leeren Felder."
          },
          {
            "mode": "Cover eines Titels",
            "what": "Ein neuer Song in einem anderen Stil, der Melodie und Akkorden eines Titels aus der Bibliothek oder einer Datei folgt."
          }
        ],
        "tips": [
          "Um eine Melodie zu behalten und den Stil zu ändern, öffne die Noten eines Takes, singe sie als „Meine“ und ändere die Beschreibung.",
          "Jeder Seed ergibt einen anderen Song für denselben Text. Wenn ein Text fast passt, probiere mehrere Seeds, bevor du ihn umschreibst.",
          "„ACE Music schreibt, ich korrigiere“ schreibt nur die Partitur, ohne Audio, zum Lesen und Bearbeiten vorab."
        ]
      },
      "advanced": {
        "title": "Erweiterte Einstellungen",
        "lead": "Die Standardwerte sind die Einstellungen, mit denen die Engine evaluiert wurde. Ein leeres Feld verwendet seinen Standardwert (im Feld angezeigt); ein Feld mit Wert wird mit der Anfrage gesendet, und ↺ setzt es zurück. Ändere sie zum Experimentieren, eine nach der anderen.",
        "stagesTitle": "Drei Stufen, jede mit eigenem Sampling",
        "stages": [
          "Plan: Das Modell schreibt Tempo, Tonart, Taktart, Länge und seine eigene Neufassung deiner Beschreibung.",
          "Noten: die Partitur (Melodie und Akkorde in ABC-Notation), wenn sie zuerst geschrieben wird.",
          "Musik: der Klang des Songs selbst. Ihre Einstellungen verändern das Ergebnis am meisten."
        ],
        "fixesTitle": "Schnelle Lösungen",
        "apply": "Anwenden",
        "fixes": [
          {
            "id": "variety",
            "problem": "Songs klingen ähnlich oder zu brav",
            "fix": "Mut der Musik 1.15: mehr Abwechslung und ein paar mehr Fehler."
          },
          {
            "id": "steady",
            "problem": "Falsche Noten, Aussetzer, Abdriften",
            "fix": "Mut der Musik 0.85: sicherer und repetitiver."
          },
          {
            "id": "robotic",
            "problem": "Roboter- oder Metallstimme",
            "fix": "Am Ende rendern, Euler mit 50 Schritten, Wiederholungsstrafe der Musik 1.0."
          },
          {
            "id": "defaults",
            "problem": "Zurück zu den evaluierten Einstellungen",
            "fix": "Leert hier jedes Feld."
          }
        ],
        "fieldsTitle": "Jedes Feld",
        "fieldsIntro": "Sampling-Felder werden je Stufe gesetzt; die Standardwerte unterscheiden sich je Stufe.",
        "defaultLabel": "Standard",
        "rangeLabel": "Bereich",
        "fields": [
          {
            "key": "temperature",
            "name": "Mut (temperature)",
            "text": "Wie frei das Modell das nächste Token wählt. Niedriger: stabiler, sicherer, repetitiver. Höher: mehr Abwechslung und mehr Fehler.",
            "when": "Senke ihn, wenn ein Song Aussetzer hat; erhöhe ihn leicht, wenn Songs ähnlich klingen."
          },
          {
            "key": "top_k",
            "name": "Auswahlpool (top-k)",
            "text": "Das Modell wählt nur unter dieser Anzahl der wahrscheinlichsten Tokens. Weniger: vorhersehbarer. Mehr: Raum für Ungewöhnliches.",
            "when": "Selten nötig; ändere zuerst den Mut."
          },
          {
            "key": "top_p",
            "name": "Wahrscheinlichkeitsgrenze (top-p)",
            "text": "Behält die wahrscheinlichsten Tokens, bis ihre Wahrscheinlichkeiten zusammen diesen Anteil ergeben. Niedriger: sicherer; 1 behält alles.",
            "when": "Senke sie bei hohem Mut, um die wildesten Wahlen auszuschließen."
          },
          {
            "key": "penalty",
            "name": "Wiederholungsstrafe",
            "text": "Macht ein gerade verwendetes Token weniger wahrscheinlich, noch einmal zu kommen. 1 heißt keine Strafe; höher unterbricht Schleifen und Wiederholungen.",
            "when": "Erhöhe sie, wenn eine Stufe in Wiederholungen stecken bleibt; zu hoch, und die Musik wird unruhig."
          },
          {
            "key": "window",
            "name": "Strafenfenster",
            "text": "Wie viele der letzten Tokens die Wiederholungsstrafe berücksichtigt. 0 schaltet die Strafe für die Stufe aus.",
            "when": "Längeres Fenster: Wiederholungen werden weiter zurück bestraft."
          },
          {
            "key": "sampler",
            "name": "Sampler",
            "text": "Wie das Audio aus der Musik gerendert wird. AB3 ist der evaluierte; Euler 16 ist eine einfachere Methode mit einem Schritt mehr.",
            "when": "Lass ihn auf AB3, außer du vergleichst."
          },
          {
            "key": "steps",
            "name": "Schritte",
            "text": "Render-Durchgänge. Mehr Schritte sind langsamer, und das evaluierte Rezept verwendet nicht mehr.",
            "when": "Lass es so, wie es ist, außer du experimentierst."
          },
          {
            "key": "render_end",
            "name": "Am Ende rendern (Streaming aus)",
            "text": "Die Engine baut das Audio einmal nach dem letzten Token auf, statt während die Musik geschrieben wird. Die Maintainer raten dazu gegen Rauschen und eine schwache Stimme. Der Preis: Zuhören, während der Take entsteht, ist nicht möglich.",
            "when": "Schalte es ein, wenn ein Take Rauschen oder eine dünne Stimme hat; der Take ist erst zu hören, wenn er fertig ist."
          },
          {
            "key": "cfg",
            "name": "Guidance (CFG)",
            "text": "Wie stark das Rendering dem Text folgt. 1 heißt keine zusätzliche Guidance, so wurde die Engine evaluiert.",
            "when": "Die Maintainer raten, es bei 1 zu belassen."
          }
        ],
        "loopTitle": "Schleifentiefe",
        "loopText": "Wie viele Durchläufe das Sprachmodell durch seinen rekurrenten Block macht (1, 2 oder 3), wird für die ganze Engine auf der Seite Modelle festgelegt, nicht hier. Drei Durchläufe ergaben die beste gemessene Qualität und sind langsamer.",
        "loopLink": "Modelle öffnen"
      }
    },
    "cover": {
      "menu": "Cover mit ACE Music",
      "short": "Cover",
      "tip": "Ein neuer Song in einem anderen Stil, der Melodie und Akkorden dieses Titels folgt (seinen Noten; ein Titel ohne Noten wird zuerst aufgeschrieben).",
      "banner": "Cover von „{title}“: Die neuen Takes folgen seiner Melodie und seinen Akkorden. Ein Titel ohne Noten wird zuerst aufgeschrieben (SheetSage2, ein bis zwei Minuten).",
      "cancel": "Kein Cover",
      "styleHint": "Beschreibe den Stil des Covers: Die Melodie kommt vom Titel.",
      "lyricsHint": "Der Text des Titels; leer übernimmt ihn unverändert.",
      "frameHint": "Leere Felder stammen vom Titel; die Länge ebenso.",
      "uploading": "Der Song wird zur Bibliothek hinzugefügt…",
      "generate": "Cover erstellen"
    },
    "notes": {
      "switching": "GPU wird auf SheetSage2 umgeschaltet…",
      "recognizing": "Melodie wird erkannt…"
    },
    "retake": {
      "menu": "Ab einer Stelle neu erzeugen",
      "tip": "Ein neuer Take, der diesen bis zu einer Stelle behält und den Rest neu schreibt",
      "title": "Ab einer Stelle neu erzeugen",
      "from": "Behalten bis, Sekunden",
      "seed": "Seed für den Rest",
      "go": "Neu erzeugen",
      "hint": "Der Take ist {length} lang. Der neue Take behält ihn bis zu dieser Sekunde (der Abspielposition, wenn er läuft) und schreibt den Rest mit demselben Stil und denselben Lyrics neu.",
      "badPoint": "Wähle eine Stelle innerhalb des Takes.",
      "sent": "Der neue Take ist in der Warteschlange.",
      "fromBar": "Ab Takt {n} neu machen"
    },
    "export": {
      "label": "Noten",
      "as": "Noten als {format} herunterladen"
    },
    "live": {
      "start": "Beim Entstehen zuhören",
      "stop": "Zuhören beenden",
      "on": "hört zu"
    }
  }
}
