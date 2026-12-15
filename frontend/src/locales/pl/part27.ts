// Machine-translated (pl). ACE Music, instrumental YuE2 and related interface strings.
export default {
  "header": {
    "guide": {
      "compare": [
        {
          "label": "Najlepszy do",
          "ace": "Szybkich piosenek i utworów instrumentalnych, wielu wariantów pod rząd",
          "yue": "Całej piosenki z wokalem za jednym razem",
          "sa3": "Utworów instrumentalnych, efektów dźwiękowych i sampli; uzupełnia i kontynuuje audio w edytorze",
          "am": "Piosenki z wokalem do 10 minut w 48 kHz, z nutami, które widać i można edytować"
        },
        {
          "label": "Praca na utworze",
          "ace": "Cover, przemalowanie fragmentu, dodanie partii, wyciągnięcie partii, kontynuacja",
          "yue": "Piosenka do melodii innego utworu: Melodia, potem Moja w formularzu, z SheetSage2 lub plikiem MIDI",
          "sa3": "Przemalowanie zakresu, kontynuacja, cover w innym stylu (audio na audio); bez partii nad miksem",
          "am": "Cover dowolnego utworu z biblioteki (zachowuje jego melodię i akordy); ponowne wygenerowanie wersji od wybranego punktu; nuty z piosenki"
        },
        {
          "label": "Własny styl",
          "ace": "LoRA wytrenowane na Twoich utworach",
          "yue": "Nie",
          "sa3": "Nie (obsługa LoRA jest planowana)",
          "am": "Nie (opis stylu to cały styl; „Zachowaj mój styl bez zmian” trzyma go dokładnie)"
        },
        {
          "label": "Długość",
          "ace": "Od 10 do 300 sekund, 1, 2 lub 4 wersje na przebieg",
          "yue": "Tak długo, jak trwa tekst, albo od 1 do 8 minut; od 1 do 4 wersji na przebieg",
          "sa3": "Do 6 minut (medium) lub 2 minut (small); 1, 2 lub 4 wersje na przebieg, sekundy na przebieg",
          "am": "Do 10 minut (puste: decyduje tekst, co najmniej 30 s); od 1 do 4 wersji na uruchomienie"
        },
        {
          "label": "MIDI",
          "ace": "Nie",
          "yue": "Utwór lub stem do MIDI (MuScriptor)",
          "sa3": "Nie",
          "am": "Nuty można wyeksportować jako MIDI i do DAW"
        },
        {
          "label": "Licencja",
          "ace": "MIT: użycie komercyjne dozwolone; przed publikacją sprawdź aktualne warunki",
          "yue": "Tylko użycie niekomercyjne",
          "sa3": "Stability AI Community License: za darmo poniżej 1 mln USD rocznie; tylko instrumentalnie, bez wokalu",
          "am": "Licencja ACE Music v1 Flash Community License: wyniki można używać za darmo, także komercyjnie; podaj ACE Music (acemusic.ai) jako źródło"
        }
      ],
      "map": {
        "am": "Piosenka z wokalem do 10 minut w 48 kHz. Melodia na trzy sposoby (własna, najpierw nuty, według Twoich nut), cover dowolnego utworu, wersja przerobiona od wybranego punktu. Szybko z vLLM INT4."
      }
    },
    "desc": {
      "am": "Piosenki do 10 minut, nuty, covery"
    },
    "helpSections": {
      "am": {
        "title": "ACE Music V1 Flash: piosenki z nutami",
        "text": "Piosenki z wokalem do 10 minut w 48 kHz. Napisz tekst ze znacznikami [Verse] / [Chorus] (jako bloki lub tekst; myślnik i uwaga o aranżacji po znaczniku kierują tą częścią) oraz styl albo wypełnij je przykładami silnika. Przycisk Melodia wybiera, czyja melodia trafi do piosenki: ACE Music ją wymyśla (z „Najpierw napisz nuty” najpierw pisze nuty, potem je śpiewa; otwierają się w Nutach), „ACE Music pisze, ja poprawiam” (nuty do poprawienia), „Moje” (Twoje własne nuty ze strony Nuty) albo cover utworu z biblioteki lub pliku (piosenka podąża za melodią i akordami tego utworu). W menu wersji „Wygeneruj od punktu” zachowuje wersję do wybranego czasu lub taktu i pisze resztę od nowa. Ustawienia zawierają tempo, tonację i metrum, seed oraz próbkowanie dla każdego etapu z pokazanymi wartościami domyślnymi; „Renderuj na końcu” buduje dźwięk jednorazowo, przeciw szumowi. Model językowy działa z vLLM (INT4 jest najszybszy), FP8, BF16 lub zwykłym transformers: wybierz go w Modelach. Piosenek można używać komercyjnie; podaj ACE Music (acemusic.ai). Na Macu z Apple silicon działa na MLX: model językowy w 4 bitach, około 11,9 GB modeli; na MacBooku Air M5 z 24 GB zajmował do 7,4 GB pamięci."
      }
    }
  },
  "footer": {
    "aceMusicNote": "Wyniki można używać komercyjnie. Produkt, który z tego korzysta, musi podać „ACE Music” z linkiem do acemusic.ai; oferowanie tego jako usługi generowania muzyki wymaga osobnej licencji. Nie naśladuj prawdziwych wokalistów. Kod jest na licencji Apache-2.0."
  },
  "yueGen": {
    "sections": {
      "intro": "+ Intro",
      "preChorus": "+ Pre-chorus"
    },
    "instrumental": {
      "label": "Wokal",
      "vocals": "Z wokalem",
      "instrumental": "Instrumentalna",
      "structure": "Struktura",
      "structureHint": "Tylko znaczniki sekcji, po jednym w wierszu: [intro], [verse], [pre-chorus], [chorus], [bridge], [outro]. Czasy są opcjonalne: [verse 0:15-0:45]. Zostaw puste, a model wybierze sam.",
      "reloadNote": "Pierwsza wersja po przełączeniu między wokalem a instrumentalną trwa dłużej: model ładuje się ponownie.",
      "notInstalled": "Adapter instrumentalny nie jest zainstalowany.",
      "link": "Otwórz Modele"
    },
    "writingNotes": "Pisanie nut…",
    "noNotesReturned": "Model nie zwrócił żadnych nut.",
    "continuing": {
      "banner": "Kontynuacja „{title}” ({length}). Dopisz nowe wiersze do tekstu dla nowej części.",
      "add": "Dodaj",
      "cancel": "Anuluj kontynuację"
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
        "ace_music": "W jednym zdaniu: o czym jest piosenka"
      }
    },
    "rail": {
      "ace_music": "Flash"
    },
    "engines": {
      "ace_music": "Piosenki, nuty, covery"
    },
    "continueSong": "Kontynuuj piosenkę",
    "aceMusicSite": "Strona ACE Music: acemusic.ai"
  },
  "libraryPage": {
    "aceMusicCredit": "Stworzono z ACE Music (acemusic.ai)",
    "aceMusicLicenceHint": "Licencja ACE Music v1 Flash Community License: piosenek można używać swobodnie, także komercyjnie; podaj ACE Music z linkiem do acemusic.ai."
  },
  "score": {
    "lane": {
      "clearVocal": "Wyczyść wokal: usuń wszystkie jego nuty"
    },
    "empty": {
      "leadAce": "Nuty są potrzebne tylko wtedy, gdy chcesz własnej melodii. Bez nich ACE Music sam ją wymyśla."
    }
  },
  "notInstalled": {
    "aceMusic": {
      "title": "ACE Music V1 Flash nie jest skonfigurowany",
      "text": "ACE Music V1 Flash tworzy piosenki z wokalem do 10 minut. Nie jest zainstalowany na tym komputerze.",
      "size": "około 13 GB",
      "manual": "Aby dodać go do instalacji ze źródeł, uruchom setup_models.bat -AceMusic (Windows), ./setup_models.sh --ace-music (Mac z Apple silicon) lub ACE_MUSIC=1 ./setup_linux.sh (Linux) w folderze Remiqora.",
      "notOffered": "Aplikacja desktopowa instaluje ACE Music V1 Flash tylko w systemie Windows i na komputerach Mac z Apple silicon: w tym systemie nie jest dostępny."
    }
  },
  "idea": {
    "engineHint": {
      "am": "ACE Music: piosenka z wokalem do 10 minut; asystent pisze styl i tekst, nuty i covery są w jego formularzu."
    }
  },
  "models": {
    "aceMusic": {
      "loopDepth": "Głębokość pętli",
      "loopDepthHint": "Model językowy ACE Music (Qwen3.5, 2 mld parametrów) przepuszcza środkowe warstwy przez każdy token kilka razy w pętli. Więcej przebiegów to więcej „myślenia” na token: nieco lepsza muzyka i wyraźniejsze słowa, ale wolniej. Wagi były trenowane na wszystkich trzech głębokościach, więc każda jest obsługiwanym trybem. Dźwięk (DiT i dekoder) się nie zmienia. Obowiązuje od następnego uruchomienia silnika.",
      "depth1Desc": "Najszybsza. W testach autorów: SongBench 6.463, błędy słów (PER) 9,3 %. Tu na transformers piosenka 30 s z nutami zajęła 33,5 s wobec 37,5 s przy głębokości 2.",
      "depth2Desc": "Domyślna autorów. Ich testy: SongBench 6.484, PER 8,4 %.",
      "depth3Desc": "Najlepszy średni wynik w testach autorów: SongBench 6.509, PER 8,3 %. Tu na vLLM INT4 piosenka 25–30 s z nutami zajęła 9 s, prawie tak szybko jak głębokość 2.",
      "depth1": "1 — szybciej",
      "depth2": "2 — domyślnie",
      "depth3": "3 — najlepsza zmierzona jakość (wolniej)",
      "lm": "Model językowy",
      "lmHint": "Co uruchamia model językowy. Pisze plan, nuty i tokeny muzyki (25 na sekundę piosenki), czyli najdłuższą część pracy; dźwięk (DiT i dekoder) od tego nie zależy. Zmiana restartuje silnik. Ten sam seed daje różne piosenki w różnych środowiskach uruchomieniowych.",
      "lm_transformers_bf16_desc": "Oryginalne wagi, bez kompresji, vLLM niepotrzebny. Około 33 tokenów/s: tu piosenka 30 s zajmuje 33–37 s, 4-minutowa około 5 minut. Silnik startuje w około minutę.",
      "lm_vllm_int4_desc": "Wagi skompresowane do 4 bitów (2 GB). Tu na RTX 4080: 30 s bez nut w 9 s, z nutami w 11 s, 2 minuty z nutami w 44 s (3,5–4× szybciej niż transformers). Pierwszy start trwa około 3 minut, gdy vLLM buduje swój graf, kolejne są szybsze. vLLM zajmuje prawie całą wolną pamięć wideo (tu 14,4 z 16 GB), więc inne modele nie zmieszczą się obok.",
      "lm_vllm_fp8_desc": "Wagi w 8 bitach (2,6 GB): dokładniejsze niż INT4, trochę wolniejsze. Rozwiązanie awaryjne, gdy INT4 zapętla się na jednym dźwięku (autorzy widzieli ten błąd w Windows z INT8). Tu przy głębokości 3 piosenka 25 s z nutami zajęła 9 s, tak szybko jak INT4; pierwszy start trwał około 2,5 minuty.",
      "lm_vllm_bf16_desc": "Oryginalne wagi (3,9 GB) przez vLLM: ta sama dokładność co transformers, dużo szybciej. Najwięcej pamięci wideo spośród opcji vLLM. Tu przy głębokości 3 piosenka 3-minutowa z nutami zajęła około 1,5 minuty (94–107 s dla 2:56–3:17).",
      "lmMlx": "MLX na Apple silicon, 4-bitowy",
      "lmMlxDesc": "Na Macu wszystkie trzy modele działają na MLX: model językowy, który jego autorzy skwantyzowali do 4 bitów i który przyspiesza model szkicowy, oraz DiT i dekoder audio. Nie ma tu nic do wyboru: pozostałe opcje działają tylko na karcie NVIDIA. Na układach innych niż Max i Ultra piosenka jest najpierw pisana, a potem renderowana, więc słyszysz ją dopiero, gdy jest gotowa.",
      "depth1DescMlx": "Najszybsza. W testach autorów: SongBench 6.463, błędy słów (PER) 9.3 %.",
      "depth3DescMlx": "Najlepszy średni wynik w testach autorów: SongBench 6.509, PER 8.3 %.",
      "lmMissing": "niezainstalowany",
      "lm_transformers_bf16": "transformers, BF16: bez vLLM, wolniej (~33 tok/s)",
      "lm_vllm_int4": "vLLM, INT4: najszybszy",
      "lm_vllm_fp8": "vLLM, FP8",
      "lm_vllm_bf16": "vLLM, BF16"
    },
    "parts": {
      "yue2-instrumental": {
        "name": "Adapter instrumentalny YuE2",
        "text": "Pozwala YuE2 tworzyć utwory instrumentalne, piosenki bez wokalu. LoRA autorstwa Mothersuperior na licencji CC BY-NC 4.0; jej karta modelu dopuszcza wyłącznie użytek niekomercyjny."
      },
      "ace-music-main": {
        "name": "Główne modele ACE Music",
        "text": "DiT, dekoder dźwięku i konfiguracja. ACE Music nie działa bez nich."
      },
      "ace-music-lm-int4": {
        "name": "Model językowy INT4",
        "text": "Dla vLLM: najszybszy, domyślny tam, gdzie vLLM jest zainstalowany."
      },
      "ace-music-lm-bf16": {
        "name": "Model językowy BF16",
        "text": "Bez kwantyzacji: potrzebuje go środowisko Transformers (bez vLLM), a vLLM też może go uruchomić."
      },
      "ace-music-lm-fp8": {
        "name": "Model językowy FP8",
        "text": "Dla vLLM: bliższy oryginałowi niż INT4, większy plik."
      },
      "ace-music-lm-mlx-4bit": {
        "name": "Model językowy, 4-bitowy MLX",
        "text": "Model językowy, który autorzy skwantyzowali dla MLX. ACE Music na Macu działa właśnie z nim."
      },
      "ace-music-drafter": {
        "name": "Model szkicowy",
        "text": "Proponuje kilka tokenów naraz, które model językowy sprawdza, dzięki czemu piosenka powstaje szybciej. ACE Music działa też bez niego, tylko wolniej."
      }
    }
  },
  "aceMusic": {
    "style": "Opis stylu",
    "stylePlaceholder": "np. wokal żeński, ciepły synth pop, 110 bpm, rozmarzony",
    "lyrics": "Tekst",
    "lyricsHint": "Używaj znaczników [Verse] / [Chorus]. Puste oznacza utwór instrumentalny.",
    "length": "Długość, s",
    "seed": "Seed",
    "seedPlaceholder": "losowy",
    "takes": "Wersje",
    "needStyle": "Najpierw opisz styl.",
    "needLength": "Długość to od 10 do 600 sekund.",
    "generate": "Generuj",
    "failed": "Nie udało się dodać wersji do kolejki.",
    "auto": "Auto",
    "tabs": {
      "song": "Piosenka",
      "melody": "Melodia",
      "ref": "Z utworu",
      "tuning": "Dostrajanie"
    },
    "fromTrack": {
      "title": "Cover utworu",
      "hint": "Nowa piosenka w innym stylu, która podąża za melodią i akordami utworu z biblioteki lub z pliku.",
      "none": "Nie wybrano utworu: piosenka powstaje ze stylu i tekstu.",
      "coverMelody": "To cover: jego melodia pochodzi z utworu (karta Z utworu).",
      "retake": "Aby wygenerować wersję od punktu, użyj „Wygeneruj od punktu” w jej menu w sesji."
    },
    "lockCaption": "Zachowaj mój styl bez zmian",
    "lockCaptionHint": "Domyślnie model przepisuje styl na własny plan (dodaje instrumenty, wokal). Ta opcja zachowuje Twoje słowa dokładnie: dobra dla utworów instrumentalnych, instrumentów solowych i precyzyjnych opisów.",
    "examples": {
      "title": "Przykłady ACE Music",
      "language": "Język",
      "family": "Rodzina gatunków",
      "all": "Wszystkie",
      "instrumental": "Instrumentalne",
      "pick": "Przykład ({n})",
      "use": "Wypełnij styl i tekst"
    },
    "autoLength": "według tekstu",
    "autoModel": "model wybiera",
    "minLength": "Długość to od 10 do 600 sekund.",
    "default": "domyślnie",
    "bpm": "Tempo, BPM",
    "key": "Tonacja",
    "metre": "Metrum",
    "frameHint": "Pusta długość: decyduje tekst (co najmniej 30 s). Puste tempo, tonacja i metrum: model wybiera je w planie.",
    "outOfRange": "{field}: {range}",
    "pause": "Pauza",
    "resume": "Wznów",
    "melody": {
      "label": "Melodia",
      "new": "Nowa",
      "plan": "Najpierw nuty",
      "notes": "Według nut",
      "hint": {
        "new": "Model tworzy melodię w trakcie śpiewania, bez nut. Najszybszy sposób.",
        "plan": "Model najpierw pisze nuty, potem je śpiewa. Wolniej (około 2 s więcej na sekundę piosenki); nuty są zachowane z wersją i otwierają się w Nutach.",
        "notes": "Piosenka jest śpiewana do nut z Nut: napisanych tutaj, przez YuE2, narysowanych lub zaimportowanych."
      },
      "hintNoNotes": "Nie ma jeszcze nut: otwórz Nuty albo pozwól ACE Music je napisać (tylko Nuty).",
      "clear": "Wyczyść nuty"
    },
    "form": {
      "byModel": "ACE Music wymyśla",
      "byModelHint": "Piosenka od razu, ACE Music sam wymyśla melodię",
      "byModelKept": "Piosenka od razu, ACE Music sam wymyśla melodię. Nuty zostają w formularzu",
      "notesFirst": "Najpierw napisz nuty",
      "notesFirstHint": "Nuty są zachowane z wersją i otwierają się w Nutach; około 2 s więcej na sekundę piosenki",
      "writeTitle": "ACE Music pisze, ja poprawiam",
      "writeHint": "Tylko nuty, bez dźwięku: posłuchaj ich i popraw w Nutach, dopiero potem piosenka jest do nich śpiewana",
      "writing": "ACE Music pisze nuty…",
      "aceNotes": "Nuty ACE Music",
      "mineLead": "ACE Music śpiewa Twoją melodię",
      "coverValue": "Cover: {title}",
      "coverDots": "Cover…",
      "coverPick": "Za którym utworem ma podążać piosenka:",
      "lengthAuto": "Według tekstu: model wybiera długość, co najmniej 30 s",
      "lengthCover": "Tak długi jak utwór źródłowy",
      "frame": "Tempo, tonacja i metrum",
      "frameHint": "Puste: model wybiera je w planie."
    },
    "sketch": {
      "button": "Tylko nuty",
      "tip": "ACE Music pisze nuty do tego stylu i tekstu bez tworzenia dźwięku; otwierają się w Nutach do edycji.",
      "running": "Pisanie nut:",
      "replace": "Nuty już istnieją. Zastąpić je nowymi?",
      "notReady": "ACE Music nie zdążył się przygotować.",
      "failed": "ACE Music nie napisał żadnych nut.",
      "lost": "ACE Music przestał odpowiadać, więc nuty nie zostały napisane.",
      "changed": "Nuty zostały zmienione, gdy ACE Music je pisał. Zastąpić je nowymi nutami?"
    },
    "stages": {
      "starting_engine": "Uruchamianie silnika",
      "loading_models": "Ładowanie modeli",
      "transcribing_score": "Zapisywanie nut źródła",
      "queued": "Oczekiwanie",
      "writing_plan": "Pisanie planu",
      "writing_abc": "Pisanie nut",
      "writing_music": "Pisanie muzyki",
      "rendering": "Renderowanie",
      "paused": "Wstrzymano",
      "saving": "Zapisywanie"
    },
    "more": {
      "title": "Więcej ustawień",
      "stages": {
        "plan": "Plan",
        "abc": "Nuty",
        "music": "Muzyka"
      },
      "groups": {
        "plan": {
          "title": "Plan",
          "sub": "tempo, tonacja, długość, opis"
        },
        "abc": {
          "title": "Nuty",
          "sub": "partytura, gdy jest pisana najpierw"
        },
        "music": {
          "title": "Muzyka",
          "sub": "brzmienie samej piosenki"
        },
        "render": {
          "title": "Renderowanie",
          "sub": "jak dźwięk jest budowany z muzyki"
        }
      },
      "params": {
        "temperature": "Śmiałość",
        "top_k": "Pula wyboru",
        "top_p": "Odcięcie prawdopodobieństwa",
        "penalty": "Kara za powtórzenia",
        "window": "Okno kary",
        "sampler": "Sampler",
        "steps": "Kroki",
        "cfg": "Prowadzenie",
        "renderEnd": "Renderuj na końcu"
      },
      "consoleTitle": "Konsola ACE Music",
      "sendsRest": "Puste pola nie są wysyłane: silnik używa wartości domyślnych. Tekst, długość, rama i melodia są ustawiane w formularzu.",
      "loopDepth": "Jak głęboko myśli model (głębokość pętli) ustawia się dla całego silnika:",
      "loopDepthLink": "Modele i ustawienia"
    },
    "help": {
      "off": "wył.",
      "onOff": "wł. / wył.",
      "text": {
        "title": "Pisanie piosenki",
        "lead": "Piosenka składa się z dwóch tekstów: opisu stylu (jak ma brzmieć) i opcjonalnego tekstu ze znacznikami sekcji. Model najpierw pisze plan (tempo, tonacja, metrum, długość), potem nuty, potem muzykę, a wszystko podąża za planem.",
        "styleTitle": "Opis stylu",
        "style": [
          "Napisz, co słychać: gatunek, głos, instrumenty, nastrój, brzmienie miksu. „Honky tonk” lub „bossa nova” mówi więcej niż „rock”.",
          "Opisuj brzmienie, nie artystę: model uczył się na opisach tego, co słychać.",
          "Tempo, tonację i metrum ustawiaj w ich polach, nie słowami: słowa są tylko wskazówką dla planu.",
          "„Zachowaj mój styl bez zmian” nie pozwala modelowi przepisać Twojego opisu na własny plan (inaczej dodaje instrumenty i wokal): dobre dla utworów instrumentalnych, instrumentów solowych i precyzyjnych opisów.",
          "Unikaj sprzeczności, jak „wolny, energiczny utwór taneczny”: plan rozstrzyga je w jedną stronę, nie zawsze Twoją.",
          "Opis po angielsku z tekstem w języku piosenki to najbezpieczniejsze połączenie."
        ],
        "lyricsTitle": "Tekst i znaczniki sekcji",
        "tagHeader": "Napisz",
        "purposeHeader": "Co robi",
        "rows": [
          {
            "tag": "[Verse 1]",
            "purpose": "Sekcja. Numeruj powtarzające się zwrotki: [Verse 1], [Verse 2]."
          },
          {
            "tag": "[Chorus - Full Band, Stacked Harmonies]",
            "purpose": "Myślnik i krótka uwaga o aranżacji po znaczniku: najsilniejszy sposób sterowania każdą częścią (kto śpiewa, gdzie wchodzą bębny)."
          },
          {
            "tag": "[Guitar Solo - Twangy Telecaster Lick]",
            "purpose": "Znacznik bez wierszy pod spodem to fragment instrumentalny."
          },
          {
            "tag": "(oh yeah)",
            "purpose": "Chórki i ad-liby wpisuje się w nawiasach."
          },
          {
            "tag": "Whoo-ee!  Na na na",
            "purpose": "Wokalizy zapisuje się tak, jak są śpiewane."
          }
        ],
        "tipsTitle": "Warto wiedzieć",
        "tips": [
          "Wypisuj refren za każdym razem, gdy wraca: model śpiewa to, co napisano, nie powtarza refrenu zapisanego raz.",
          "Jedna fraza na wiersz, wiersze o podobnej długości w sekcji. Bardzo długi wiersz jest śpiewany w pośpiechu.",
          "Pusty tekst lub same znaczniki dają utwór instrumentalny.",
          "Opis i tekst razem mogą mieć najwyżej 4096 znaków.",
          "Bez ustawionej długości decyduje ilość tekstu (co najmniej 30 s). Z ustawioną długością pisz mniej więcej tyle, ile się zmieści: 3-minutowa piosenka to dwie zwrotki, pre-chorus, dwa lub trzy refreny i bridge."
        ],
        "langTitle": "Przepis: piosenka po rosyjsku (lub w innym języku)",
        "lang": [
          "Opis stylu po angielsku, tekst w języku piosenki: tak model był trenowany. W opisie możesz napisać „sung in Russian”.",
          "Pisz tekst własnym alfabetem, nie transliteracją: model rozpoznaje język po tekście.",
          "Jedna fraza na wiersz, wiersze mniej więcej tej samej długości; długi wiersz jest śpiewany w pośpiechu.",
          "Dla orientacji: przykłady autorów w „Przykłady ACE Music” obejmują 30 języków (rosyjski: 118–124).",
          "Jeśli głos brzmi robotycznie lub metalicznie: Szybkie poprawki w Ustawieniach → „Głos robotyczny lub metaliczny” (renderowanie na końcu, Euler z 50 krokami, bez kary za powtórzenia dla muzyki). Jeśli przykład autorów w tym języku brzmi tak samo, to własny głos modelu, nie ustawienia."
        ]
      },
      "melody": {
        "title": "Melodia",
        "lead": "Czyja melodia trafi do piosenki.",
        "modeHeader": "Tryb",
        "whatHeader": "Co się dzieje",
        "rows": [
          {
            "mode": "ACE Music wymyśla",
            "what": "Model tworzy melodię w trakcie śpiewania, bez nut. Najszybszy sposób."
          },
          {
            "mode": "+ Najpierw napisz nuty",
            "what": "Model najpierw pisze nuty (melodię i akordy), potem je śpiewa. Wolniej. Nuty są zachowane z wersją i otwierają się w Nutach."
          },
          {
            "mode": "ACE Music pisze, ja poprawiam",
            "what": "ACE Music pisze tylko partyturę, bez dźwięku; słuchasz jej i poprawiasz w Nutach, a Create ją śpiewa."
          },
          {
            "mode": "Moje",
            "what": "Piosenka jest śpiewana do nut ze strony Nuty: napisanych tam, narysowanych, zaimportowanych lub zrobionych przez inną wersję. Ich tempo, tonacja i metrum wypełniają puste pola."
          },
          {
            "mode": "Cover utworu",
            "what": "Nowa piosenka w innym stylu, która podąża za melodią i akordami utworu z biblioteki lub z pliku."
          }
        ],
        "tips": [
          "Aby zachować melodię i zmienić styl, otwórz nuty wersji, zaśpiewaj je jako „Moje” i zmień opis.",
          "Każdy seed to inna piosenka dla tego samego tekstu. Gdy tekst jest prawie dobry, wypróbuj kilka seedów, zanim go przepiszesz.",
          "„ACE Music pisze, ja poprawiam” pisze samą partyturę, bez dźwięku, do przeczytania i edycji."
        ]
      },
      "advanced": {
        "title": "Ustawienia zaawansowane",
        "lead": "Wartości domyślne to ustawienia, z którymi silnik był oceniany. Puste pole używa wartości domyślnej (pokazanej w polu); pole z wartością jest wysyłane z żądaniem, a ↺ ją przywraca. Zmieniaj je, by eksperymentować, po jednym naraz.",
        "stagesTitle": "Trzy etapy, każdy z własnym próbkowaniem",
        "stages": [
          "Plan: model pisze tempo, tonację, metrum, długość i własne ujęcie Twojego opisu.",
          "Nuty: partytura (melodia i akordy w notacji ABC), gdy jest pisana najpierw.",
          "Muzyka: brzmienie samej piosenki. Jej ustawienia najbardziej zmieniają wynik."
        ],
        "fixesTitle": "Szybkie poprawki",
        "apply": "Zastosuj",
        "fixes": [
          {
            "id": "variety",
            "problem": "Piosenki wychodzą podobne lub zbyt zachowawcze",
            "fix": "Śmiałość muzyki 1,15: więcej różnorodności i trochę więcej błędów."
          },
          {
            "id": "steady",
            "problem": "Fałszywe nuty, zakłócenia, dryf",
            "fix": "Śmiałość muzyki 0,85: bezpieczniej i bardziej powtarzalnie."
          },
          {
            "id": "robotic",
            "problem": "Głos robotyczny lub metaliczny",
            "fix": "Renderuj na końcu, Euler z 50 krokami, kara za powtórzenia muzyki 1,0."
          },
          {
            "id": "defaults",
            "problem": "Powrót do ocenianych ustawień",
            "fix": "Czyści tu każde pole."
          }
        ],
        "fieldsTitle": "Każde pole",
        "fieldsIntro": "Pola próbkowania ustawia się dla każdego etapu; wartości domyślne różnią się zależnie od etapu.",
        "defaultLabel": "Domyślnie",
        "rangeLabel": "Zakres",
        "fields": [
          {
            "key": "temperature",
            "name": "Śmiałość (temperature)",
            "text": "Jak swobodnie model wybiera następny token. Niżej: stabilniej, bezpieczniej, bardziej powtarzalnie. Wyżej: więcej różnorodności i więcej błędów.",
            "when": "Obniż, gdy piosenka się zacina; podnieś trochę, gdy piosenki brzmią podobnie."
          },
          {
            "key": "top_k",
            "name": "Pula wyboru (top-k)",
            "text": "Model wybiera tylko spośród tylu najbardziej prawdopodobnych tokenów. Mniej: bardziej przewidywalnie. Więcej: miejsce na nietypowe.",
            "when": "Rzadko potrzebne; najpierw zmień śmiałość."
          },
          {
            "key": "top_p",
            "name": "Odcięcie prawdopodobieństwa (top-p)",
            "text": "Zachowuje najbardziej prawdopodobne tokeny, aż ich szanse sumują się do tego udziału. Niżej: bezpieczniej; 1 zachowuje wszystko.",
            "when": "Obniż przy wysokiej śmiałości, by wykluczyć najdzikszy wybór."
          },
          {
            "key": "penalty",
            "name": "Kara za powtórzenia",
            "text": "Sprawia, że niedawno użyty token jest mniej prawdopodobny. 1 to brak kary; wyżej przerywa pętle i powtórzenia.",
            "when": "Podnieś, gdy etap utknął w powtarzaniu; zbyt wysoko i muzyka robi się niespokojna."
          },
          {
            "key": "window",
            "name": "Okno kary",
            "text": "Ile ostatnich tokenów kara za powtórzenia bierze pod uwagę. 0 wyłącza karę dla etapu.",
            "when": "Dłuższe okno: powtórzenia są karane z dalszej przeszłości."
          },
          {
            "key": "sampler",
            "name": "Sampler",
            "text": "Jak dźwięk jest renderowany z muzyki. AB3 jest oceniany; Euler 16 to prostsza metoda z jednym krokiem więcej.",
            "when": "Zostaw AB3, chyba że porównujesz."
          },
          {
            "key": "steps",
            "name": "Kroki",
            "text": "Przebiegi renderowania. Więcej kroków jest wolniejsze, a oceniany przepis nie używa więcej.",
            "when": "Zostaw bez zmian, chyba że eksperymentujesz."
          },
          {
            "key": "render_end",
            "name": "Renderuj na końcu (streaming wyłączony)",
            "text": "Silnik buduje dźwięk jednorazowo, po ostatnim tokenie, zamiast w trakcie pisania muzyki. Opiekunowie zalecają to przeciw szumowi i słabemu głosowi. Koszt: słuchanie w trakcie tworzenia wersji nie jest dostępne.",
            "when": "Włącz, gdy wersja ma szum lub cienki głos; wersję słychać dopiero po zakończeniu."
          },
          {
            "key": "cfg",
            "name": "Prowadzenie (CFG)",
            "text": "Jak mocno renderowanie podąża za tekstem. 1 to brak dodatkowego prowadzenia, tak silnik był oceniany.",
            "when": "Opiekunowie zalecają zostawić 1."
          }
        ],
        "loopTitle": "Głębokość pętli",
        "loopText": "Ile przebiegów model językowy robi przez swój blok rekurencyjny (1, 2 lub 3) ustawia się dla całego silnika na stronie Modele, nie tutaj. Trzy przebiegi dały najlepszą zmierzoną jakość i są wolniejsze.",
        "loopLink": "Otwórz Modele"
      }
    },
    "cover": {
      "menu": "Cover z ACE Music",
      "short": "Cover",
      "tip": "Nowa piosenka w innym stylu, która podąża za melodią i akordami tego utworu (jego nutami; utwór bez nut jest najpierw zapisywany).",
      "banner": "Cover „{title}”: nowe wersje podążają za jego melodią i akordami. Utwór bez nut jest najpierw zapisywany (SheetSage2, minutę lub dwie).",
      "cancel": "To nie cover",
      "styleHint": "Opisz styl covera: melodia pochodzi z utworu.",
      "lyricsHint": "Słowa utworu; puste używa ich bez zmian.",
      "frameHint": "Puste pola pochodzą z utworu; długość też.",
      "uploading": "Dodawanie piosenki do biblioteki…",
      "generate": "Zrób cover"
    },
    "notes": {
      "switching": "Przełączanie GPU na SheetSage2…",
      "recognizing": "Rozpoznawanie melodii…"
    },
    "retake": {
      "menu": "Wygeneruj od punktu",
      "tip": "Nowa wersja, która zachowuje tę do punktu i pisze resztę od nowa",
      "title": "Wygeneruj od punktu",
      "from": "Zachowaj do, sekundy",
      "seed": "Seed dla reszty",
      "go": "Wygeneruj",
      "hint": "Wersja ma długość {length}. Nowa wersja zachowuje ją do tej sekundy (głowicy odtwarzania, gdy gra) i pisze resztę od nowa z tym samym stylem i tekstem.",
      "badPoint": "Wybierz punkt wewnątrz wersji.",
      "sent": "Nowa wersja jest w kolejce.",
      "fromBar": "Zrób od taktu {n}"
    },
    "export": {
      "label": "Nuty",
      "as": "Pobierz nuty jako {format}"
    },
    "live": {
      "start": "Słuchaj w trakcie tworzenia",
      "stop": "Przestań słuchać",
      "on": "słuchanie"
    }
  }
}
