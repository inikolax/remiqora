// Machine-translated (pl). 0.9: the song sheet, the Editor's note lanes and sounds, file import, style and lyrics help.
export default {
  "sampler": {
    "track": {
      "instrument": "Instrument",
      "drums": "Perkusja",
      "loop": "Pętla",
      "melody": "Melodia",
      "chords": "Akordy",
      "channel": "Kanał {n}",
      "list": "Ścieżki",
      "add": "Dodaj ścieżkę",
      "full": "Maksymalnie dwanaście ścieżek.",
      "instrumentHint": "Nuty grane wybranym dźwiękiem",
      "drumsHint": "Uderzenia na siatce, z zestawu perkusyjnego",
      "loopHint": "Pętla z biblioteki na kilka taktów",
      "rename": "Nazwa ścieżki",
      "renameTip": "Kliknij dwukrotnie, aby zmienić nazwę",
      "removed": "Usunięto ścieżkę „{name}”. Ctrl+Z ją przywraca.",
      "mute": "Wycisz",
      "solo": "Solo",
      "delete": "Usuń ścieżkę",
      "deleteNamed": "Usuń ścieżkę {name}",
      "volumeOf": "Głośność: {name}"
    },
    "roll": {
      "label": "Piano roll",
      "rulerTip": "Kliknij, aby przesunąć kursor odtwarzania. Przeciągnij z Shift, aby ustawić zapętlone takty.",
      "keysTip": "Kliknij klawisz, aby go usłyszeć",
      "velocity": "Siła uderzenia",
      "velTip": "Przeciągaj w górę lub w dół nad nutami, aby ustawić, jak mocno są grane",
      "tool": "Narzędzie",
      "draw": "Rysuj",
      "drawTip": "Rysuj nuty: kliknij lub przeciągnij, aby ustawić długość (prawy przycisk usuwa)",
      "select": "Zaznacz",
      "selectTip": "Zaznaczaj nuty: kliknij, kliknij z Shift lub przeciągnij ramkę",
      "grid": "Siatka",
      "triplet": "triola {n}",
      "ghosts": "Inne ścieżki",
      "ghostsTip": "Pokaż blado nuty z pozostałych ścieżek instrumentalnych",
      "zoomIn": "Przybliż",
      "zoomOut": "Oddal"
    },
    "drums": {
      "label": "Siatka perkusji",
      "bar": "Takt",
      "repeat": "Powtórz ten takt do końca",
      "copyTo": "Kopiuj do taktu",
      "copy": "Kopiuj",
      "clearBar": "Wyczyść ten takt",
      "padTip": "Kliknij, aby usłyszeć ten pad"
    },
    "pads": {
      "kick": "Stopa",
      "snare": "Werbel",
      "closedHat": "Hi-hat zamknięty",
      "openHat": "Hi-hat otwarty",
      "clap": "Klaśnięcie",
      "lowTom": "Niski tom",
      "rim": "Rim",
      "crash": "Crash"
    },
    "synth": {
      "piano": "Pianino",
      "softKeys": "Miękkie klawisze",
      "analogBass": "Bas analogowy",
      "squareLead": "Lead prostokątny",
      "warmPad": "Ciepły pad",
      "kit": "Wbudowany zestaw"
    },
    "sound": {
      "builtInHead": "Wbudowane",
      "fromClip": "z klipu",
      "fromSource": "z: {name}",
      "title": "Dźwięk ścieżki",
      "kitTitle": "Zestaw perkusyjny",
      "untitled": "Dźwięk bez nazwy",
      "range": "{from}–{to}, {n} nuta | {from}–{to}, nut: {n}",
      "pads": "Uderzenia: {n}",
      "oneShot": "jeden dźwięk",
      "oneShotAt": "Jeden dźwięk, słyszany jako {note}",
      "loading": "Wczytywanie dźwięku…",
      "loadFailed": "Nie udało się wczytać tego dźwięku.",
      "library": "Twoje",
      "libraryFailed": "Nie udało się wczytać biblioteki.",
      "delete": "Usuń: {name}",
      "deleteTip": "Przenieś do kosza",
      "deleteConfirm": "Przenieść „{name}” do kosza? Możesz go przywrócić z kosza biblioteki.",
      "deleteFailed": "Nie udało się usunąć: {error}",
      "extend": "Dodaj brakującą nutę ({n}) | Dodaj brakujące nuty ({n})",
      "clean": "czysty: {range}",
      "stretched": "rozciągnięty: {range}",
      "trackNotes": "nuty ścieżki: {range}",
      "extendNoGain": "Ten dźwięk nie daje dalszych nut w tym kierunku, więc zakres zostaje bez zmian.",
      "describe": "Opis dźwięku",
      "placeholder": "warm electric piano",
      "placeholderKit": "acoustic",
      "create": "Utwórz",
      "ideas": "Pomysły",
      "variantOf": "Wariant {n} z {total}…",
      "noteOf": "Nuta {n} z {total}…",
      "hitOf": "Uderzenie {n} z {total}…",
      "saving": "Zapisywanie w bibliotece…",
      "cancelled": "Zatrzymano.",
      "pick": "Posłuchaj wariantów i zachowaj jeden.",
      "variant": "Wariant {n}",
      "close": "Zamknij",
      "needWords": "Najpierw opisz dźwięk.",
      "noResults": "Stable Audio nic nie zwrócił. Spróbuj ponownie.",
      "unclearWords": "Ten opis nie daje wyraźnych nut. Spróbuj prostszego, na przykład „soft piano” lub „string pad”.",
      "engine": {
        "stopped": "Do stworzenia dźwięku potrzebny jest Stable Audio. Dźwięki, które już powstały, grają bez niego.",
        "starting": "Stable Audio się uruchamia. Spróbuj za chwilę.",
        "notInstalled": "Stable Audio nie jest zainstalowany, więc nie można tu tworzyć nowych dźwięków.",
        "noModel": "Do tworzenia nut potrzebny jest model „medium” Stable Audio, a nie jest pobrany."
      },
      "engineStarting": "Uruchamianie Stable Audio…",
      "unloads": "To zwolni silnik {engine}.",
      "modelsPage": "Otwórz Modele",
      "varyTitle": "Zrób podobny",
      "vary": {
        "brighter": "Jaśniejszy",
        "softer": "Łagodniejszy",
        "shorter": "Krótszy",
        "darker": "Ciemniejszy"
      },
      "varyName": {
        "brighter": "jaśniejszy",
        "softer": "łagodniejszy",
        "shorter": "krótszy",
        "darker": "ciemniejszy"
      },
      "usedFor": {
        "piano": "Do akordów i melodii",
        "softKeys": "Miękkie tło pod głosem",
        "analogBass": "Do basu: trzyma dół i rytm",
        "squareLead": "Do jasnej melodii nad resztą",
        "warmPad": "Długie akordy w tle",
        "kit": "Stopa, werbel, hi-haty i crash do każdego rytmu"
      },
      "usedShort": {
        "piano": "Akordy i melodie",
        "softKeys": "Pod głosem",
        "analogBass": "Dół i rytm",
        "squareLead": "Jasna melodia",
        "warmPad": "Długie akordy",
        "kit": "Do każdego rytmu"
      },
      "hearOwn": "Posłuchaj na swoich nutach",
      "hear": "Posłuchaj",
      "hearStop": "Stop",
      "own": "Stwórz własny dźwięk",
      "ownShort": "Stwórz własny",
      "ownKit": "Stwórz własny zestaw",
      "backToList": "Wróć do wybranego dźwięku",
      "ideasHint": "Najlepiej krótko i prosto: instrument i jego charakter.",
      "idea": {
        "epiano": "Pianino elektryczne",
        "strings": "Smyczki",
        "flute": "Flet",
        "guitar": "Gitara",
        "bells": "Dzwonki",
        "choir": "Chór",
        "acoustic": "Akustyczny",
        "tr808": "808",
        "lofi": "Lo-fi",
        "techno": "Techno",
        "brushes": "Miotełki",
        "metal": "Metal"
      },
      "variantsResult": "Dostajesz trzy warianty jednej nuty i zachowujesz ten, który ci się podoba.",
      "kitResult": "Dostajesz osiem uderzeń: stopę, werbel, dwa hi-haty, klaśnięcie, tom, rim i crash.",
      "variantsReady": "Warianty są gotowe, wybierz jeden",
      "keep": "Zachowaj wariant {n}",
      "keepHint": "Stanie się nutami dla całej ścieżki.",
      "threeMore": "Jeszcze trzy",
      "rewrite": "Zmień opis",
      "canClose": "Możesz zamknąć to menu: praca trwa dalej.",
      "startsFirst": "Najpierw uruchomi się Stable Audio.",
      "startsInstead": "Stable Audio się uruchomi, a {engine} zostanie zatrzymany."
    },
    "shape": {
      "title": "Kształtowanie",
      "reset": "Resetuj",
      "wave": "Kształt fali",
      "waves": {
        "sine": "Sinus",
        "triangle": "Trójkąt",
        "sawtooth": "Piła",
        "square": "Prostokąt"
      },
      "wavesShort": {
        "sine": "Sin",
        "triangle": "Trój",
        "sawtooth": "Piła",
        "square": "Pros"
      },
      "detune": "Rozstrojenie",
      "cents": "{n} ct",
      "centsTip": "Centy: setne części półtonu",
      "attack": "Atak",
      "release": "Ogon nuty",
      "releaseTip": "Jak długo nuta brzmi po puszczeniu",
      "ms": "{n} ms",
      "sec": "{n} s",
      "hold": "Przytrzymuj długie nuty",
      "holdHint": "Zapętla stałą część próbki pod nutą dłuższą niż próbka. Przy niektórych dźwiękach może trzaskać.",
      "holdSome": "Tylko niektóre nuty da się przytrzymać: pozostałe wygasają tak, jak nagrano.",
      "holdNone": "W tym dźwięku nie znaleziono stałej części do przytrzymania.",
      "tone": "Barwa",
      "open": "otwarta",
      "khz": "{n} kHz",
      "hz": "{n} Hz",
      "resonance": "Rezonans",
      "echo": "Echo",
      "echoTime": "Czas echa",
      "echoTimes": {
        "eighth": "1/8",
        "dotted": "1/8.",
        "quarter": "1/4"
      },
      "space": "Przestrzeń",
      "octave": "Oktawa",
      "octaveDown": "Oktawę niżej",
      "octaveUp": "Oktawę wyżej",
      "fine": "Dostrojenie",
      "glide": "Glissando",
      "off": "wył."
    },
    "top": {
      "title": "Tytuł projektu",
      "toStart": "Wróć na początek",
      "play": "Odtwarzaj",
      "stop": "Stop",
      "loop": "Zapętl takty",
      "loopFrom": "Pierwszy zapętlony takt",
      "loopTo": "Ostatni zapętlony takt",
      "metronome": "Metronom",
      "tempo": "Tempo",
      "meter": "Metrum",
      "key": "Tonacja",
      "minor": "{tonic}-moll",
      "major": "{tonic}-dur",
      "bars": "Długość w taktach",
      "barsUnit": "taktów",
      "undo": "Cofnij",
      "redo": "Ponów",
      "master": "Głośność mastera",
      "meterLabel": "Poziom mastera",
      "meterTip": "Poziom mastera. Czerwony: szczyt dotarł do pełnej skali (zapisany utwór jest utrzymany poniżej niej). Kliknij, aby wyczyścić."
    },
    "project": {
      "notesEmpty": "W Nutach nie ma jeszcze żadnych nut.",
      "midiEmpty": "Ten plik MIDI nie zawiera nut.",
      "midiFailed": "Nie udało się odczytać pliku MIDI: {error}"
    },
    "panel": {
      "label": "Dźwięk ścieżki",
      "sound": "Dźwięk",
      "working": "Tworzenie dźwięku. W tym czasie możesz pracować dalej.",
      "volume": "Głośność",
      "db": "{n} dB",
      "pan": "Panorama",
      "centre": "środek",
      "pads": "Pady",
      "playPad": "Odtwórz: {name}",
      "padVolume": "Głośność: {name}",
      "remake": "Zrób to uderzenie jeszcze raz",
      "remakeNamed": "Zrób jeszcze raz: {name}",
      "loopHint": "Pętla gra w tempie projektu przez ustawione takty; przeciągaj jej końce na ścieżce."
    },
    "comforts": {
      "tools": "Narzędzia nut",
      "chord": "Akord",
      "chordTip": "Zbuduj akord na każdej zaznaczonej nucie, z tonacji utworu",
      "triad": "Trójdźwięk",
      "seventh": "Akord septymowy",
      "inKey": "Z tonacji {key}",
      "arp": "Arpeggio",
      "arpTip": "Zagraj zaznaczony akord nutę po nucie, w kroku siatki",
      "arpHint": "Nuty, które zaczynają się razem, są grane po kolei, w kółko, aż akord się skończy.",
      "arpUp": "W górę",
      "arpDown": "W dół",
      "arpUpDown": "W górę i w dół",
      "humanize": "Humanizuj",
      "humanizeTip": "Lekko rozluźnij rytm i siłę uderzenia (wszystkie nuty, gdy żadna nie jest zaznaczona)",
      "quantize": "Kwantyzuj",
      "quantizeTip": "Przesuń początki nut na siatkę (wszystkie nuty, gdy żadna nie jest zaznaczona)",
      "selectFirst": "Najpierw zaznacz nuty.",
      "more": "Tonacja i klawiatury",
      "key": "Tonacja",
      "keyTonic": "Dźwięk tonacji",
      "keyMode": "Skala",
      "auto": "Auto ({key})",
      "modes": {
        "major": "dur",
        "minor": "moll",
        "dorian": "dorycka",
        "phrygian": "frygijska",
        "lydian": "lidyjska",
        "mixolydian": "miksolidyjska",
        "locrian": "lokrycka"
      },
      "keepInKey": "Trzymaj nuty w tonacji",
      "playKeyboard": "Graj z klawiatury",
      "keyboardHint": "A S D F G H J K to białe klawisze, W E T Y U czarne, Z i X to oktawa w dół i w górę. Najpierw kliknij piano roll.",
      "keyboardPadsHint": "A S D F G H J K grają osiem padów. Najpierw kliknij siatkę.",
      "octaveTip": "Klawiatura komputera gra od tego miejsca (Z i X zmieniają oktawę)",
      "pads": "pady",
      "midi": "Klawiatura MIDI",
      "midiOn": "Klawiatura MIDI: {name}",
      "midiAsking": "Proszenie przeglądarki o dostęp…",
      "midiNone": "Nie podłączono klawiatury MIDI. Podłącz ją: zostanie wykryta sama.",
      "midiDenied": "Przeglądarka nie dostała zgody na urządzenia MIDI. Zezwól na to w ustawieniach witryny i włącz to ponownie.",
      "midiUnsupported": "Ta przeglądarka nie obsługuje klawiatur MIDI. Chrome i Edge tak.",
      "record": "Nagrywaj",
      "stop": "Stop",
      "recordTip": "Jeden takt kliknięć, potem utwór gra, a to, co zagrasz, zapisuje się w tym klipie od kursora odtwarzania",
      "recordNeedsInput": "Włącz „Graj z klawiatury” albo klawiaturę MIDI (⋯), aby nagrywać",
      "click": "Klik",
      "clickTip": "Metronom: kliknięcie na każdą miarę podczas odtwarzania (nigdy w eksporcie)"
    },
    "editor": {
      "rollTitle": "Piano roll",
      "clipBars": "{n} takt | {n} taktów",
      "rollEmpty": "Kliknij dwukrotnie klip z nutami, aby edytować go tutaj, albo kliknij dwukrotnie puste miejsce na ścieżce instrumentu lub perkusji, aby utworzyć nowy.",
      "ghostsTip": "Pokaż blado nuty z pozostałych ścieżek instrumentalnych w tym miejscu",
      "bars": "Takty",
      "barsTip": "Długość klipu; nuta narysowana poza jego końcem wydłuża go",
      "barsLess": "O jeden takt krócej",
      "barsMore": "O jeden takt dłużej",
      "soundMissing": "brak dźwięku",
      "soundMissingHint": "Ścieżki, z której pochodził ten dźwięk, już nie ma. Zamiast niego gra dźwięk wbudowany; wybierz inny.",
      "addBeat": "Rytm",
      "addBeatTip": "Czterotaktowy rytm od kursora odtwarzania (albo kliknij dwukrotnie w dowolnym miejscu ścieżki)",
      "addNotes": "Nuty",
      "addNotesTip": "Czterotaktowy klip z nutami od kursora odtwarzania (albo kliknij dwukrotnie w dowolnym miejscu ścieżki)",
      "noAudioHere": "Ścieżka instrumentu lub perkusji zawiera nuty, a nie pliki audio. Upuść plik na ścieżkę audio.",
      "moveRoll": "Przenieś piano roll: przeciągnij lub kliknij, aby otworzyć menu",
      "freeze": {
        "action": "Zamroź do audio",
        "clipAction": "Zamroź ścieżkę do audio",
        "tip": "Odtwarza nuty jako jeden plik audio, aby odciążyć komputer. Nuty zostają zachowane: Odmroź je przywraca.",
        "badge": "zamrożona",
        "unfreeze": "Odmroź",
        "unfreezeTrack": "Odmroź ścieżkę",
        "unfreezeTip": "Nuty wracają w miejsce audio (przesunięte razem z nim, jeśli je przesunięto)",
        "running": "Zamrażanie do audio…",
        "failedShort": "Nie udało się zamrozić",
        "failed": "Nie udało się zamrozić ścieżki: {error}. Nic nie zostało zmienione.",
        "empty": "Na tej ścieżce nie ma nut do zamrożenia.",
        "soundMissing": "Brakuje dźwięku tej ścieżki: wybierz inny przed zamrożeniem.",
        "changed": "Ścieżka została zmieniona podczas zamrażania",
        "clipLabel": "{name} (zamrożona)"
      },
      "fromAudio": {
        "hint": "Używa zapętlonego zakresu, jeśli leży na tym klipie, w przeciwnym razie całego klipu.",
        "scope": "Wzięto z: {what}.",
        "scopeClip": "cały klip, {len}",
        "scopeBar": "pętla, takt {n}",
        "scopeBars": "pętla, takty {a}–{b}",
        "markBar": "Zaznacz takt przy kursorze odtwarzania",
        "markBarHint": "Pętla obejmie ten takt; cięcie weźmie wtedy tylko ten takt",
        "noAudio": "Audio tego klipu nie zostało wczytane, więc nie można z niego zrobić dźwięku.",
        "instrument": "Zrób z tego instrument",
        "instrumentHint": "Jeden dźwięk, grany na dowolnej nucie, na nowej ścieżce poniżej",
        "onNewLane": "Na nowej ścieżce poniżej",
        "onLane": "Na ścieżce „{name}”",
        "pad": "Zrób z tego pad perkusyjny",
        "padHint": "Umieszcza go na jednym padzie zestawu; pozostałe pady zostają",
        "padLane": "Ścieżka perkusji",
        "newLane": "Nowa ścieżka",
        "padN": "Pad {n}: {name}",
        "slice": "Potnij na kawałki",
        "sliceHint": "Do 8 kawałków staje się zestawem, więcej to slicer; klip odtwarza je ponownie, a ten jest wyciszony do porównania",
        "byHits": "Po uderzeniach",
        "byGrid": "Po siatce",
        "step": "Krok",
        "steps": {
          "beat": "Miara",
          "1_8": "1/8",
          "1_16": "1/16"
        },
        "making": "Tworzenie dźwięku i zapisywanie go w twoich dźwiękach…",
        "failed": "Nie udało się stworzyć dźwięku: {error}",
        "noHits": "Nie znaleziono w nim uderzeń. Spróbuj „Po siatce”.",
        "instrumentName": "{name} (dźwięk)",
        "kitName": "{name} + pad",
        "padLaneName": "{name} (pad)",
        "slicesName": "{name} (kawałki)",
        "slicePad": "Kawałek {n}",
        "instrumentDone": "Stworzono dźwięk na {note} na nowej ścieżce poniżej. Narysuj nuty, aby go zagrać.",
        "unclear": "Nuta jest niewyraźna: gra jako C4.",
        "padDone": "Umieszczono na padzie „{pad}” ścieżki „{lane}”.",
        "padDoneNew": "Umieszczono na padzie „{pad}” nowej ścieżki perkusji poniżej.",
        "slicedKit": "Pocięto na {n} pad na nowej ścieżce perkusji poniżej; oryginalny klip jest wyciszony. | Pocięto na pady ({n}) na nowej ścieżce perkusji poniżej; oryginalny klip jest wyciszony.",
        "slicedSlicer": "Pocięto na {n} kawałek na nowej ścieżce instrumentu poniżej (po nucie na kawałek, od C2); oryginalny klip jest wyciszony. | Pocięto na kawałki ({n}) na nowej ścieżce instrumentu poniżej (po nucie na kawałek, od C2); oryginalny klip jest wyciszony.",
        "sliceCut": "Zachowano tylko pierwszy kawałek ({n}). | Zachowano tylko pierwsze kawałki ({n})."
      },
      "audioNotes": {
        "menu": "Nuty z tego audio",
        "fromStem": "Ze stemu {stem}, na nową ścieżkę poniżej",
        "fromMix": "Z całego utworu. Najpierw podziel go na stemy, aby uzyskać lepsze nuty.",
        "accurate": "Dokładnie (na karcie graficznej, uruchamia YuE2)",
        "accurateHint": "MuScriptor zapisuje nuty. Zatrzymuje silnik, który teraz działa, i uruchamia YuE2.",
        "quick": "Szybko (jeden głos, w przeglądarce)",
        "quickHint": "Tryb szybki słyszy jedną nutę naraz: akordy i perkusja wychodzą źle.",
        "quickDrums": "Szybko (uderzenia, w przeglądarce)",
        "quickDrumsHint": "Znajduje uderzenia i z grubsza dzieli je na stopę, werbel i hi-hat.",
        "splitFirst": "Najpierw podziel na stemy",
        "splitFirstHint": "Lepsze nuty: każdy stem zawiera jeden instrument",
        "noYue": "Dokładne nuty wymagają YuE2, który nie jest zainstalowany.",
        "noTrack": "Ten klip nie jest utworem z biblioteki, więc można go odczytać tylko szybkim sposobem.",
        "noAudio": "Audio tego klipu nie zostało jeszcze wczytane.",
        "listening": "Nasłuchiwanie nut… {pct}%",
        "starting": "Uruchamianie YuE2 dla MuScriptor… (za pierwszym razem to trwa)",
        "queued": "Czekanie na kartę graficzną…",
        "running": "MuScriptor zapisuje nuty…",
        "reading": "Odczytywanie nut…",
        "busy": "Karta graficzna jest zajęta: powstaje wersja albo zapisywane są nuty z utworu. Spróbuj ponownie, gdy skończy.",
        "startFailed": "YuE2 się nie uruchomił, więc nuty nie zostały zapisane.",
        "failed": "Nie udało się zapisać nut z tego audio: {error}",
        "none": "W tym klipie nie usłyszano żadnych nut.",
        "done": "Dodano {n} nutę na nowej ścieżce poniżej. | Dodano nuty ({n}) na nowej ścieżce poniżej.",
        "doneDrums": "Dodano {n} uderzenie na nowej ścieżce perkusji poniżej. | Dodano uderzenia ({n}) na nowej ścieżce perkusji poniżej.",
        "snapped": "Są przyciągnięte do siatki, bo magnes jest włączony.",
        "cancel": "Anuluj",
        "cancelled": "Zatrzymano: nic nie dodano.",
        "laneName": "{name} (nuty)",
        "drumLaneName": "{name} (uderzenia)"
      },
      "writePart": {
        "title": "Napisz partię",
        "open": "Napisz partię",
        "openTip": "Napisz partię na tej ścieżce: z akordów, rytmu albo z asystentem",
        "where": "Na „{name}” od taktu {bar}",
        "ready": "Od razu, bez modelu",
        "bass": "Bas z akordów",
        "bassStyles": {
          "roots": "Prymy",
          "octaves": "Oktawy",
          "walk": "Walking"
        },
        "drums": {
          "house": "Perkusja: house",
          "rock": "Perkusja: rock",
          "hiphop": "Perkusja: hip-hop",
          "halftime": "Perkusja: half-time"
        },
        "voice": "Drugi głos",
        "voiceStyles": {
          "thirdBelow": "Tercja niżej",
          "sixthBelow": "Seksta niżej"
        },
        "chordsFrom": "Akordy z pozostałych ścieżek: {chords}",
        "noChords": "Pozostałe ścieżki nie grają tu żadnych nut, więc nie ma akordów do naśladowania: użyto akordu tonacji {chord}.",
        "noMelody": "Żadna inna ścieżka nie gra tu melodii, więc nie ma do czego dodać drugiego głosu.",
        "melodyFrom": "Pod melodią ścieżki „{name}”",
        "bars": "Takty",
        "barsLess": "O jeden takt mniej",
        "barsMore": "O jeden takt więcej",
        "assistant": "Z asystentem",
        "assistantTrial": "Z asystentem (funkcja próbna)",
        "trial": "funkcja próbna",
        "trialHint": "Pisze je mały model i często niezbyt dobrze. Gotowe partie zawsze działają.",
        "placeholder": "Na przykład: linia basu do tych akordów",
        "role": "Partia",
        "roles": {
          "bass": "Bas",
          "melody": "Melodia",
          "chords": "Akordy"
        },
        "write": "Napisz",
        "another": "Inna wersja",
        "anotherTip": "Asystent pisze ją jeszcze raz (inny seed) w miejsce poprzedniej",
        "unreadable": "Asystent napisał nuty, których nie dało się odczytać. Spróbuj ponownie.",
        "failed": "Asystent nie mógł napisać tej partii. Spróbuj ponownie albo sformułuj prośbę inaczej.",
        "maxBars": "Asystent pisze jednorazowo do {n} taktów.",
        "frozen": "Ta ścieżka jest zamrożona. Odmroź ją, aby dodać nuty.",
        "done": "Dodano partię o długości {n} taktów od taktu {bar}.",
        "moved": "Takt kursora odtwarzania był zajęty, więc partia zaczyna się od pierwszego wolnego taktu.",
        "shorter": "Asystent napisał {n} takt. | Asystent napisał taktów: {n}.",
        "replaced": "Inna wersja w miejsce poprzedniej. Ctrl+Z przywraca poprzednią."
      },
      "add": {
        "midi": "Plik MIDI"
      },
      "hotkeys": {
        "title": "Piano roll",
        "newClip": "Nowy klip z nutami (na pustym miejscu ścieżki instrumentu lub perkusji) albo otwarcie istniejącego",
        "delete": "Usuń zaznaczone nuty",
        "copy": "Kopiuj i wklej nuty",
        "duplicate": "Duplikuj zaznaczone nuty",
        "all": "Zaznacz wszystkie nuty",
        "transpose": "Zaznaczone nuty w górę lub w dół (Shift: oktawa)",
        "nudge": "Zaznaczone nuty wzdłuż siatki (Shift: takt)",
        "space": "Odtwarzaj i wstrzymuj Edytor",
        "play": "Graj nuty z klawiatury komputera („Graj z klawiatury” włączone, piano roll z fokusem)",
        "octave": "Klawiatura oktawę w dół lub w górę",
        "inKey": "Przy „Trzymaj nuty w tonacji”: jeden stopień tonacji",
        "record": "Nagrywanie: takt kliknięć, potem to, co zagrasz, zapisuje się od kursora odtwarzania; Stop lub Space kończy"
      }
    }
  },
  "promptHelp": {
    "yue2": {
      "style": {
        "title": "YuE2: jak pisać styl",
        "lead": "Styl YuE2 to jedna linia słów i krótkich fraz po angielsku, oddzielonych przecinkami. Autorzy zalecają wskazać język piosenki, gatunek, głos, instrumenty i tempo. Linia trafia do modelu dokładnie tak, jak ją napiszesz.",
        "sections": [
          {
            "id": "order",
            "title": "Z czego składa się linia",
            "head": [
              "Co",
              "Jak zapisują to autorzy YuE2"
            ],
            "code": "second",
            "rows": [
              [
                "Język piosenki",
                "English, Mandarin"
              ],
              [
                "Gatunek",
                "warm piano pop, contemporary pop, jazz-funk, City Pop"
              ],
              [
                "Głos",
                "expressive female voice, warm female vocal, warm lead vocal, intimate female jazz vocal"
              ],
              [
                "Sposób śpiewania",
                "clear diction, natural English phrasing, unhurried phrasing"
              ],
              [
                "Instrumenty",
                "acoustic piano, Rhodes piano, electric guitar, synth, upright bass, tenor saxophone"
              ],
              [
                "Bas i perkusja",
                "rounded bass, groovy bass, light drums, tight drums, brushed drums, restrained drums"
              ],
              [
                "Nastrój",
                "upbeat, danceable, energetic, joyful, relaxed, neon city night"
              ],
              [
                "Melodia i harmonia",
                "lyrical memorable melody, spacious modern harmony"
              ],
              [
                "Przestrzeń",
                "natural concert hall acoustics"
              ],
              [
                "Tempo",
                "88 BPM, relaxed 88 BPM, 96 BPM"
              ]
            ]
          },
          {
            "id": "try",
            "title": "Słowa warte wypróbowania",
            "intro": "Nie ma ich w przykładach autorów YuE2, ale modele muzyczne zwykle je rozumieją. Dodawaj po jednym i porównuj na słuch.",
            "head": [
              "Co",
              "Słowa"
            ],
            "code": "second",
            "rows": [
              [
                "Gatunek",
                "synthwave, lo-fi hip hop, indie rock, power metal, trap, house, drum and bass, bossa nova, folk ballad"
              ],
              [
                "Nastrój",
                "melancholic, dreamy, nostalgic, dark, triumphant, intimate"
              ],
              [
                "Głos",
                "male baritone, breathy vocal, raspy vocal, powerful vocal, choir"
              ],
              [
                "Brzmienie",
                "80s, vintage, polished, raw, warm, spacious reverb"
              ]
            ]
          },
          {
            "id": "rules",
            "title": "Jak to pisać",
            "tone": "tips",
            "items": [
              "Zacznij od języka piosenki, na przykład English lub Spanish. Tak zaczyna się większość przykładów autorów. Pokazują oni tylko angielski i mandaryński, więc inne języki sprawdzaj na słuch.",
              "Przykłady autorów zwykle zawierają od 5 do 9 fraz. To nie jest reguła: dłuższa linia też jest w porządku.",
              "Pisz konkretnie: „brushed drums” mówi więcej niż „drums”, a „warm piano pop” więcej niż „pop”.",
              "Coś można wykluczyć słowem „no”: autorzy piszą „no guitar”. Nie ma gwarancji, że model usłucha.",
              "Tempo zapisz liczbą: 88 BPM. Dla modelu to życzenie; dokładniej tempo wyznaczają nuty.",
              "Gdy piosenka jest śpiewana z nut, melodia pochodzi z nich, a styl określa głos i aranżację."
            ]
          },
          {
            "id": "limits",
            "title": "Czego styl nie potrafi",
            "tone": "note",
            "items": [
              "Słowo „instrumental” nie usuwa głosu. Aby uzyskać muzykę bez śpiewu, zaznacz „Bez wokalu” nad tekstem.",
              "Zwrotek nie da się przydzielić różnym wokalistom: głos opisuje się raz dla całej piosenki.",
              "Nazwisko wokalisty ani nazwa zespołu niczego nie gwarantują. Opisz sam głos.",
              "Autorzy czasem wpisują tonację (G major), ale nikt nie potwierdził, że to działa. Tonację wyznaczają nuty."
            ]
          },
          {
            "id": "examples",
            "title": "Przykłady",
            "examples": [
              {
                "label": "autorzy",
                "text": "English, warm piano pop, expressive female voice, acoustic piano, rounded bass and light drums, lyrical memorable melody, unhurried phrasing, 88 BPM"
              },
              {
                "label": "autorzy",
                "text": "English, intimate female jazz vocal, relaxed 88 BPM, piano, tenor saxophone, upright bass, brushed drums, no guitar, spacious modern harmony, natural English phrasing"
              },
              {
                "label": "autorzy",
                "text": "City Pop, upbeat, danceable, groovy bass, electric guitar, synth, energetic, joyful, neon city night"
              },
              {
                "label": "próba",
                "text": "English, melancholic synth-pop, warm female vocal, analog synths, electric bass, tight drums, clear diction, 104 BPM"
              },
              {
                "label": "próba",
                "text": "English, acoustic folk ballad, warm male vocal, acoustic guitar, upright bass, brushed drums, unhurried phrasing, 76 BPM"
              }
            ]
          }
        ]
      },
      "lyrics": {
        "title": "YuE2: jak pisać tekst",
        "lead": "Pisz tylko te słowa, które mają być słyszalne. YuE2 dostaje tekst w całości i bez zmian, więc może zaśpiewać każdą uwagę, którą w nim zostawisz. Wszystko o brzmieniu i sposobie śpiewania należy do „Stylu”.",
        "sections": [
          {
            "id": "tags",
            "title": "Tagi sekcji",
            "intro": "W widoku „Bloki” tagi zapisuje formularz. W widoku „Tekst” tag stoi w nawiasach kwadratowych w osobnej linii. To tagi z przykładów autorów: po angielsku, wielką literą, bez numerów.",
            "head": [
              "Tag",
              "Co to jest"
            ],
            "code": "first",
            "rows": [
              [
                "[Intro]",
                "Początek. Autorzy zostawiają ten tag bez słów: słowa pod nim najpewniej zostaną zaśpiewane."
              ],
              [
                "[Verse]",
                "Zwrotka: opowieść, za każdym razem z nowymi słowami."
              ],
              [
                "[Pre-Chorus]",
                "Podejście do refrenu."
              ],
              [
                "[Chorus]",
                "Refren: główna myśl, powtarzana słowo w słowo."
              ],
              [
                "[Interlude]",
                "Fragment instrumentalny, także bez słów."
              ],
              [
                "[Bridge]",
                "Bridge: nowy zwrot pod koniec."
              ],
              [
                "[Outro]",
                "Zakończenie: kilka krótkich linii."
              ]
            ]
          },
          {
            "id": "layout",
            "title": "Jak ułożyć tekst",
            "items": [
              "Tag w osobnej linii, pod nim słowa, między sekcjami pusta linia.",
              "Autorzy stosują 4 linie w zwrotce, w pre-chorusie i w bridge’u. Refren może być podwójny: te same 4 linie jeszcze raz po pustej linii.",
              "Jedna fraza na linię. Linie sekcji powinny mieć mniej więcej tę samą długość: w jednym z przykładów autorów każda linia ma 7 sylab.",
              "Za każdym razem wypisuj refren w całości.",
              "Więcej linii to dłuższa piosenka. Szacowaną długość widać nad tekstem."
            ]
          },
          {
            "id": "rules",
            "title": "Warto wiedzieć",
            "tone": "tips",
            "items": [
              "Dla modelu nawiasy okrągłe to zwykły tekst. Używaj ich dla linii chórku: (yes, I can). Model może zaśpiewać wskazówkę, taką jak (whisper).",
              "Liczby i skróty bezpieczniej zapisać słowami, tak jak brzmią: „dwadzieścia pięć”, a nie „25”.",
              "Każdy język pisz własnym pismem.",
              "Gdy piosenka jest śpiewana z twoich nut, zachowaj mniej więcej tyle sylab, ile jest nut. W przeciwnym razie słowa zostaną rozciągnięte lub ściśnięte.",
              "Unikaj słów w nawiasach ostrych, takich jak <music>: tak wyglądają znaczniki usługowe modelu."
            ]
          },
          {
            "id": "fix",
            "title": "Jeśli wyszło źle",
            "head": [
              "Co jest nie tak",
              "Co spróbować"
            ],
            "rows": [
              [
                "Piosenka jest za krótka",
                "Dodaj linie albo ustaw długość na dole formularza."
              ],
              [
                "Piosenka się urywa",
                "Zwiększ długość albo skróć tekst: styl, tekst, nuty i muzyka dzielą jeden budżet."
              ],
              [
                "Słowa są ściśnięte",
                "Podziel długie linie na dwie i wyrównaj ich długość."
              ],
              [
                "Model zaśpiewał uwagę",
                "Usuń ją z tekstu i napisz to samo w „Stylu”."
              ],
              [
                "Śpiewa w złym języku",
                "Wpisz język na początku „Stylu” i zrób nową wersję."
              ]
            ]
          },
          {
            "id": "example",
            "title": "Przykład",
            "examples": [
              {
                "text": "[Intro]\n\n[Verse]\nDeszcz za oknem szepce w mrok\nLatarnie liczą puste piętra\nIdziemy wolno, krok za krok\nObok zamkniętych sklepów miasta\n\n[Chorus]\nZostań ze mną, noc jest młoda\nZostań aż do pierwszych zórz\nKażda pieśń, co w nas zasnęła\nUnosi się nad ulicą wzwyż\n\n[Interlude]\n\n[Verse]\nNa moście twój tramwaj już zniknął\nStacje drżą w deszczowym szkle\nNiech cisza trwa i niech nie milknie\nNic wyjaśniać nie trzeba mi\n\n[Chorus]\nZostań ze mną, noc jest młoda\nZostań aż do pierwszych zórz\nKażda pieśń, co w nas zasnęła\nUnosi się nad ulicą wzwyż\n\n[Outro]\nZostań ze mną"
              }
            ]
          }
        ]
      }
    },
    "aceStep": {
      "style": {
        "title": "ACE-Step: jak pisać styl",
        "lead": "ACE-Step rozumie zarówno tagi oddzielone przecinkami, jak i zwykłe zdania: jego autorzy trenowali go na różnych formatach. Ważniejsze jest nazwanie tego, co słychać, i niesprzeczność. Im więcej szczegółów, tym większa kontrola; im mniej, tym więcej model dopowiada sam.",
        "sections": [
          {
            "id": "dims",
            "title": "Co można opisać",
            "intro": "Grupy i słowa z przewodnika autorów. Nie potrzebujesz wszystkich: wybierz to, co dla ciebie ważne.",
            "head": [
              "Co",
              "Słowa"
            ],
            "code": "second",
            "rows": [
              [
                "Gatunek",
                "pop, rock, jazz, electronic, hip-hop, R&B, folk, classical, lo-fi, synthwave"
              ],
              [
                "Nastrój",
                "melancholic, uplifting, energetic, dreamy, dark, nostalgic, euphoric, intimate"
              ],
              [
                "Instrumenty",
                "acoustic guitar, piano, synth pads, 808 drums, strings, brass, electric bass"
              ],
              [
                "Faktura",
                "warm, bright, crisp, muddy, airy, punchy, lush, raw, polished"
              ],
              [
                "Epoka",
                "80s synth-pop, 90s grunge, 2010s EDM, vintage soul, modern trap"
              ],
              [
                "Nagranie i miks",
                "lo-fi, high-fidelity, live recording, studio-polished, bedroom pop"
              ],
              [
                "Głos",
                "female vocal, male vocal, breathy, powerful, falsetto, raspy, choir"
              ],
              [
                "Ruch",
                "slow tempo, mid-tempo, fast-paced, groovy, driving, laid-back"
              ],
              [
                "Kształt piosenki",
                "building intro, catchy chorus, dramatic bridge, fade-out ending"
              ]
            ]
          },
          {
            "id": "rules",
            "title": "Jak to pisać",
            "tone": "tips",
            "items": [
              "Konkret wygrywa z ogólnikiem: „sad piano ballad with female breathy vocal” zamiast „a sad song”.",
              "Liczbę BPM, tonację i metrum pomiń w stylu: mają własne pola w „Ustawieniach”. Słowa takie jak „slow tempo” czy „driving” są w porządku, o ile zgadzają się z polem tempa.",
              "Nie zderzaj przeciwieństw. Jeśli chcesz mieć jednocześnie smyczki i metal, napisz, jak jedno przechodzi w drugie: „starts with soft strings, then heavy metal guitars, ends with strings alone”.",
              "Aby coś wzmocnić, powtórz to innymi słowami.",
              "Pisz po angielsku, nawet gdy piosenka jest w innym języku: wszystkie przykłady autorów są po angielsku.",
              "Wartość z przewodnika autorów to do 512 znaków. Model nie czyta końca zbyt długiego stylu."
            ]
          },
          {
            "id": "match",
            "title": "Styl i tekst muszą się zgadzać",
            "tone": "note",
            "intro": "Styl opisuje całą piosenkę, tagi w tekście opisują jej części. Model słabo radzi sobie z rozstrzyganiem sprzeczności między nimi.",
            "items": [
              "Skrzypce w stylu i [Guitar Solo] w tekście: użyj [Violin Solo].",
              "Spokojna ballada w stylu i [explosive] w tekście: zostaw jedno z nich.",
              "Głos żeński w stylu i [Verse - Male] w tekście: wybierz jeden głos albo nazwij oba w stylu."
            ]
          },
          {
            "id": "fix",
            "title": "Jeśli wyszło źle",
            "head": [
              "Co jest nie tak",
              "Co spróbować"
            ],
            "rows": [
              [
                "Brzmi zbyt zwyczajnie",
                "Dodaj fakturę i epokę: warm, raw, 70s live recording."
              ],
              [
                "Brakuje instrumentu",
                "Opisz go dokładniej i powtórz w tagu sekcji: [Intro - piano]."
              ],
              [
                "Tempo jest złe",
                "Ustaw je w polu „Tempo” i usuń ze stylu słowa, które mu przeczą."
              ],
              [
                "Jest prawie dobrze",
                "Zostaw styl bez zmian: zrób kilka wersji i wybierz najlepszą."
              ]
            ]
          },
          {
            "id": "examples",
            "title": "Przykłady",
            "examples": [
              {
                "label": "autorzy",
                "text": "female vocal, piano ballad, emotional, intimate atmosphere, strings, building to powerful chorus"
              },
              {
                "label": "autorzy",
                "text": "melancholic indie folk with acoustic guitar and soft vocals"
              },
              {
                "label": "autorzy",
                "text": "A hard-hitting metal anthem with crushing distorted guitars, double bass drumming, and aggressive male vocals alternating between screams and melodic singing. Features technical guitar riffs, breakdown sections, and an epic orchestral bridge."
              },
              {
                "label": "tagi",
                "text": "80s synthwave, nostalgic, female vocal, breathy, analog synths, punchy drums, polished, driving"
              },
              {
                "label": "tagi",
                "text": "lo-fi hip hop, laid-back, warm, jazzy piano chords, dusty drums, soft male vocal, bedroom pop"
              },
              {
                "label": "zdanie",
                "text": "Dark modern trap with deep 808 bass and crisp hi-hats, raspy male rap vocal, sparse verses and a catchy melodic chorus, studio-polished."
              }
            ]
          }
        ]
      },
      "lyrics": {
        "title": "ACE-Step: jak pisać tekst",
        "lead": "Tekst dla ACE-Step przypomina scenariusz: słowa oraz tagi w nawiasach kwadratowych, które mówią, co dzieje się w każdej części. W widoku „Bloki” główne tagi zapisuje formularz; w widoku „Tekst” możesz pisać dowolne.",
        "sections": [
          {
            "id": "tags",
            "title": "Tagi sekcji",
            "intro": "Tag stoi w osobnej linii, między sekcjami jest pusta linia. Tag bez słów zostawia miejsce na muzykę.",
            "head": [
              "Tag",
              "Co to jest"
            ],
            "code": "first",
            "rows": [
              [
                "[Intro]",
                "Początek."
              ],
              [
                "[Verse], [Verse 1]",
                "Zwrotka. Numer jest opcjonalny."
              ],
              [
                "[Pre-Chorus]",
                "Podejście do refrenu, narasta napięcie."
              ],
              [
                "[Chorus], [Final Chorus]",
                "Refren oraz ostatni i najmocniejszy."
              ],
              [
                "[Bridge]",
                "Bridge: zwrot przed końcem."
              ],
              [
                "[Build]",
                "Energia rośnie."
              ],
              [
                "[Drop]",
                "Drop: rozładowanie w muzyce elektronicznej."
              ],
              [
                "[Breakdown]",
                "Mniej instrumentów, więcej powietrza."
              ],
              [
                "[Instrumental]",
                "Część bez śpiewu."
              ],
              [
                "[Guitar Solo], [Piano Interlude]",
                "Solo lub przerywnik wskazanego instrumentu."
              ],
              [
                "[Outro], [Fade Out]",
                "Zakończenie i wyciszenie."
              ],
              [
                "[Silence]",
                "Cisza."
              ]
            ]
          },
          {
            "id": "voice",
            "title": "Sposób śpiewania i energia",
            "intro": "Te wskazówki też zapisuje się w nawiasach kwadratowych: w osobnej linii albo po myślniku w tagu sekcji, na przykład [Bridge - whispered].",
            "head": [
              "Oznaczenie",
              "Co znaczy"
            ],
            "code": "first",
            "rows": [
              [
                "[whispered]",
                "szeptem"
              ],
              [
                "[raspy vocal]",
                "z chrypką"
              ],
              [
                "[falsetto]",
                "falsetem"
              ],
              [
                "[powerful belting]",
                "pełnym głosem"
              ],
              [
                "[spoken word]",
                "mówione lub recytowane"
              ],
              [
                "[harmonies]",
                "kilka głosów w harmonii"
              ],
              [
                "[call and response]",
                "głosy odpowiadające sobie nawzajem"
              ],
              [
                "[ad-lib]",
                "wokalna improwizacja"
              ],
              [
                "[low energy], [high energy]",
                "spokojnie, energicznie"
              ],
              [
                "[building energy], [explosive]",
                "narastająco, wybuchowo"
              ]
            ]
          },
          {
            "id": "signs",
            "title": "Nawiasy i litery",
            "head": [
              "Co piszesz",
              "Co to robi"
            ],
            "code": "first",
            "rows": [
              [
                "[Chorus - anthemic]",
                "Jedno uszczegółowienie po myślniku. Przy kilku z rzędu model się gubi albo śpiewa tag."
              ],
              [
                "Wstajemy znów (znów)",
                "Nawiasy okrągłe dają chórek lub echo. Słowa w nich są śpiewane, więc wskazówki takie jak (whisper) tam nie pasują."
              ],
              [
                "WSTAJEMY ZNÓW!",
                "Wielkie litery wzmacniają, prawie do krzyku. Autorzy pokazują to na angielskim; w polskim sprawdzaj na słuch."
              ],
              [
                "Żyyyję",
                "Przeciągnięta samogłoska. Działa niepewnie: model może ją pominąć lub zniekształcić."
              ]
            ]
          },
          {
            "id": "rules",
            "title": "Jak pisać linie",
            "tone": "tips",
            "items": [
              "Najlepiej działają linie po 6 do 10 sylab. Linie w tym samym miejscu każdej zwrotki trzymaj równej długości, z dokładnością do sylaby lub dwóch.",
              "Linia powinna zmieścić się w jednym oddechu. Długą podziel na dwie.",
              "Weź jeden główny obraz dla piosenki i oglądaj go z kilku stron. Stos ładnych słów („neon skies, electric hearts”) brzmi pusto.",
              "Wypisuj refren za każdym razem, gdy jest śpiewany.",
              "Aby uzyskać muzykę bez śpiewu, zaznacz „Bez wokalu” nad tekstem.",
              "Słowa pisz w języku piosenki, a tagi po angielsku."
            ]
          },
          {
            "id": "length",
            "title": "Ile tekstu potrzeba",
            "intro": "Szacunki autorów. W wolnej piosence te same słowa trwają dłużej. W razie wątpliwości wybierz dłuższą długość: inaczej piosenka sprawia wrażenie pośpiesznej.",
            "head": [
              "Co zawiera piosenka",
              "Długość"
            ],
            "rows": [
              [
                "2 zwrotki i 2 refreny",
                "od 2:00–2:30"
              ],
              [
                "To samo i bridge",
                "3:00–4:00"
              ],
              [
                "To samo z intro i outro",
                "3:30–4:30"
              ],
              [
                "Intro lub outro",
                "5–10 s"
              ],
              [
                "Solo lub przerywnik",
                "5–15 s"
              ]
            ]
          },
          {
            "id": "example",
            "title": "Przykład",
            "examples": [
              {
                "text": "[Intro - piano]\n\n[Verse 1]\nŚnieg osiada na torach\nPociągi giną w oddali\nJa wciąż trzymam dłoń otwartą\nNa słowo, co wróci z dali\n\n[Pre-Chorus]\nGdy sygnały jeszcze świecą\nIdę w śniegu, który leci\n\n[Chorus - powerful]\nWróć do domu, nie śpię wcale\nZa drzwiami światło lśni (światło lśni)\nKażda droga, którą wybierzesz\nProwadzi znów do tej izby\n\n[Guitar Solo]\n\n[Bridge - whispered]\nCicho, słuchaj, jak śnieg pada\nLiczę dni do wiosny\n\n[Final Chorus]\nWróć do domu, nie śpię wcale\nZa drzwiami światło lśni (światło lśni)\nKażda droga, którą wybierzesz\nProwadzi znów do tej izby\n\n[Outro - fade out]"
              }
            ]
          }
        ]
      }
    },
    "aceMusic": {
      "style": {
        "title": "ACE Music: jak pisać styl",
        "lead": "ACE Music przyjmuje opis w zdaniach i tagi oddzielone przecinkami równie dobrze. Najpierw model pisze plan: tempo, tonację, metrum, długość, język i własną, bardziej szczegółową wersję twojego stylu. Z planu powstaje muzyka.",
        "sections": [
          {
            "id": "dims",
            "title": "Co opisać",
            "intro": "Słowa pochodzą z dwustu przykładów autorów, a kolejność wierszy wynika z ich rad.",
            "head": [
              "Co",
              "Słowa"
            ],
            "code": "second",
            "rows": [
              [
                "Gatunek",
                "honky tonk, retrowave, synthwave, bossa nova, symphonic metal, nu-disco, rocksteady, chamber pop, afro-fusion, lo-fi hip hop"
              ],
              [
                "Głos",
                "warm male vocals, expressive female vocal, raspy, breathy, falsetto, belting, duet, choir, gang vocals, stacked harmonies, rap flow"
              ],
              [
                "Instrumenty",
                "fingerpicked acoustic guitar, upright bass, brushed drums, Rhodes, pedal steel, 808s, synth pads, brass stabs, saxophone solo, accordion"
              ],
              [
                "Nastrój",
                "melancholic, bittersweet, anthemic, intimate, uplifting, nostalgic, dramatic, tender, hopeful"
              ],
              [
                "Miks",
                "clean modern mix, wide spacious mix, crisp, polished, lo-fi, vinyl crackle, gated reverb, close-mic dry production"
              ],
              [
                "Rytm",
                "four-on-the-floor, syncopated, half-time, shuffle, walking bass, offbeat chops, double-kick"
              ],
              [
                "Kształt piosenki",
                "intimate verses, chorus widens, half-time bridge, builds to a powerful final chorus"
              ]
            ]
          },
          {
            "id": "rules",
            "title": "Jak to pisać",
            "tone": "tips",
            "items": [
              "Dokładny podgatunek wygrywa z ogólnym słowem: „honky tonk” zamiast „country”, „metalcore” zamiast „rock”.",
              "Opisuj brzmienie, a nie wykonawcę. Jedynie rzadki instrument nazwij po imieniu: oud, guzheng, pan flute.",
              "Połowa przykładów autorów ma ponad 350 znaków, ale niektóre mają zaledwie 30.",
              "Tempo, tonację i metrum ustaw w ich polach w „Ustawieniach”. W stylu są tylko wskazówką: w naszych próbach plan zachował zapisane tempo mniej więcej w jednej trzeciej piosenek.",
              "Nie zaprzeczaj sobie. Plan rozstrzyga „a slow, high-energy dance track” w jedną stronę i nie zawsze w twoją.",
              "Styl pisz po angielsku, a tekst w języku piosenki. Autorzy nazywają to najbezpieczniejszym zestawem. Inny język w stylu też jest dozwolony.",
              "Jeśli prawie ci się podoba, najpierw spróbuj innego seeda, a dopiero potem zmieniaj słowa."
            ]
          },
          {
            "id": "lock",
            "title": "„Zachowaj mój styl bez zmian”",
            "tone": "note",
            "items": [
              "Bez zaznaczenia plan rozwija twój styl i może dodać instrumenty i głosy, których nie zamawiasz.",
              "Z zaznaczeniem twoje słowa idą dalej bez zmian. To pomaga, gdy liczy się każde z nich albo gdy chcesz skromnego składu.",
              "Nie gwarantuje to pojedynczego instrumentu solowego: model nadal może dodać inne.",
              "Nie ustala tempa ani tonacji; mają własne pola."
            ]
          },
          {
            "id": "instrumental",
            "title": "Muzyka bez śpiewu",
            "items": [
              "Wpisz w stylu „instrumental” i opisz, jak muzyka się rozwija: co wchodzi pierwsze, gdzie cichnie, gdzie jest kulminacja.",
              "W tekście zostaw same tagi sekcji albo nic. Nawet jedna linia słów zamienia utwór w piosenkę."
            ]
          },
          {
            "id": "examples",
            "title": "Przykłady",
            "examples": [
              {
                "label": "autorzy",
                "text": "Retrowave, punch drums, crunch guitars, female expressive vocal, background voices, brass orchestra, saxophone solo, electric guitar solo, staccato strings"
              },
              {
                "label": "autorzy",
                "text": "Modern Musical Theatre, elements of pop, female vocals"
              },
              {
                "label": "autorzy",
                "text": "country, Dusty modern country with twangy Telecasters, steady train-beat drums, warm male vocals; verses stay storytelling and intimate, chorus widens with stacked harmonies and ringing slide guitar, a brief half-time lift on the last hook for an anthemic singalong finish"
              },
              {
                "label": "piosenka",
                "text": "Melancholic indie pop with a warm, close female vocal. Fingerpicked acoustic guitar and soft synth pads carry intimate verses, then live drums and stacked harmonies open up a wide, bittersweet chorus. Clean modern mix."
              },
              {
                "label": "bez śpiewu",
                "text": "Cinematic instrumental. A lone felt piano opens quietly, warm strings join in the middle, then full orchestra and deep drums build to a hopeful climax before the piano returns alone. Wide, spacious mix."
              }
            ]
          }
        ]
      },
      "lyrics": {
        "title": "ACE Music: jak pisać tekst",
        "lead": "Tekst steruje piosenką tak samo jak styl: po tagu sekcji można napisać, kto śpiewa i co gra. Prawie wszystkie przykłady autorów są zapisane w ten sposób.",
        "sections": [
          {
            "id": "tags",
            "title": "Tagi sekcji",
            "intro": "Tag stoi w osobnej linii, między sekcjami jest pusta linia. Tagi pisze się po angielsku, niezależnie od języka piosenki.",
            "head": [
              "Tag",
              "Co to jest"
            ],
            "code": "first",
            "rows": [
              [
                "[Intro]",
                "Początek, zwykle bez słów."
              ],
              [
                "[Verse 1], [Verse 2]",
                "Zwrotki. Są numerowane."
              ],
              [
                "[Pre-Chorus]",
                "Podejście do refrenu."
              ],
              [
                "[Chorus]",
                "Refren. Nie jest numerowany."
              ],
              [
                "[Post-Chorus]",
                "Krótka część tuż po refrenie."
              ],
              [
                "[Bridge]",
                "Bridge: nowy zwrot pod koniec."
              ],
              [
                "[Final Chorus]",
                "Ostatni i największy refren."
              ],
              [
                "[Guitar Solo], [Instrumental Break]",
                "Solo i przerwa, bez słów."
              ],
              [
                "[Breakdown], [Build]",
                "Spadek energii i jej wzrost."
              ],
              [
                "[Outro]",
                "Zakończenie."
              ]
            ]
          },
          {
            "id": "notes",
            "title": "Uwaga po myślniku",
            "intro": "Najmocniejszy sposób sterowania sekcją: [Chorus - Full Band, Stacked Harmonies]. Zwykle od jednej do trzech krótkich fraz po angielsku, oddzielonych przecinkami.",
            "head": [
              "O czym",
              "Co piszą autorzy"
            ],
            "code": "second",
            "rows": [
              [
                "Kto śpiewa",
                "Male Lead, Female Vocal, Male & Female Duet, Gang Vocals, Stacked Harmonies, Choir"
              ],
              [
                "Sposób śpiewania",
                "Whispered, Spoken Word, Falsetto, Rap, Ad-libs"
              ],
              [
                "Co gra",
                "Acoustic Guitar, Synth Arpeggio, Strings, Brass Stabs, Walking Bass, Handclaps"
              ],
              [
                "Energia",
                "Stripped Back, Build, Half-Time, Full Band, Biggest Chorus, Fade"
              ]
            ]
          },
          {
            "id": "signs",
            "title": "Co jeszcze możesz napisać",
            "head": [
              "Co piszesz",
              "Co to robi"
            ],
            "code": "first",
            "rows": [
              [
                "(Ooh-ooh)",
                "Chórki i ad-liby: w osobnej linii albo na końcu linii. Wszystko w nawiasach okrągłych jest śpiewane, więc wskazówki tam nie pasują."
              ],
              [
                "Na na na, hej!",
                "Wokalizy zapisuje się tak, jak brzmią."
              ],
              [
                "[Guitar Solo - Twangy Telecaster Lick]",
                "Tag bez linii pod spodem daje muzykę bez śpiewu."
              ],
              [
                "[Verse 1 - Male Lead], [Verse 2 - Female Lead]",
                "Duet po sekcjach. Wspomnij o tym też w stylu. To prośba, a nie ustawienie: model może jej nie spełnić."
              ]
            ]
          },
          {
            "id": "rules",
            "title": "Jak pisać linie",
            "tone": "tips",
            "items": [
              "Jedna fraza na linię. Zwykła linia w angielskich piosenkach autorów ma około 35 znaków. Zbyt długą linię model połyka w pośpiechu.",
              "Linie sekcji trzymaj o podobnej długości. Autorzy mają zwykle około 5 linii w zwrotce, 6 w refrenie i 4 w pre-chorusie lub bridge’u.",
              "Wypisuj refren za każdym razem: napisany raz, jest śpiewany raz. Przy kolejnych powtórzeniach możesz zmieniać uwagę, aby piosenka rosła.",
              "Autorzy rzadko kończą linie kropkami lub przecinkami, ale zachowują „?” i „!”. Nie piszą całych linii wielkimi literami.",
              "Pomiń emoji, numery linii i uwagi.",
              "Styl i tekst razem muszą zmieścić się w 4096 znakach."
            ]
          },
          {
            "id": "length",
            "title": "Ile tekstu potrzeba",
            "intro": "Przy długości ustawionej na „auto” wybiera ją model. Tyle wyszło w naszych próbach, a wyniki bardzo się różnią. Gdy ustawiasz długość sam, zbyt mało słów zostawia długie fragmenty instrumentalne, a nadmiar słów może się nie zmieścić.",
            "head": [
              "Śpiewane linie",
              "Długość piosenki"
            ],
            "rows": [
              [
                "4",
                "30–40 s"
              ],
              [
                "8",
                "55–75 s"
              ]
            ],
            "items": [
              "Dla 3-minutowej piosenki autorzy proponują dwie zwrotki, pre-chorus, dwa lub trzy refreny i bridge."
            ]
          },
          {
            "id": "lang",
            "title": "Piosenki w innych językach",
            "items": [
              "Pisz słowa pismem danego języka, a nie literami łacińskimi: model rozpoznaje język po tekście. Styl i tagi zostaw po angielsku.",
              "Próbki w 30 językach są w „Przykładach ACE Music”.",
              "Głos brzmi metalicznie? Otwórz „?” obok „Ustawień wydajności”: jest tam zestaw wartości wartych wypróbowania."
            ]
          },
          {
            "id": "example",
            "title": "Przykład",
            "examples": [
              {
                "text": "[Intro - Clean Guitar, Soft Pads]\n\n[Verse 1 - Stripped Back, Female Lead]\nKawa i szum deszczu w tle\nZeszyt otwarty na podłodze\nZnów jesteśmy ty i ja\nUczymy się, po co tu przyszliśmy\n\n[Pre-Chorus - Build, Snare Roll]\nI wszystko staje przed oczami\nPoranek przebija się przez mgłę\n\n[Chorus - Full Band, Stacked Harmonies]\nPodnieś mnie ponad chmury\nGdzie wiatr jeszcze zna nasze imiona\nDaleko od wszystkich tłumów\nNic nie musi być takie samo\n(Ooh-ooh)\n\n[Guitar Solo - Melodic, Warm Overdrive]\n\n[Bridge - Half-Time, Whispered]\nTylko słuchaj, tylko zostań\nZnaleźliśmy inną drogę\n\n[Final Chorus - Biggest Chorus, Stacked Harmonies]\nPodnieś mnie ponad chmury\nGdzie wiatr jeszcze zna nasze imiona\nDaleko od wszystkich tłumów\nNic nie musi być takie samo\n(Ooh-ooh)\n\n[Outro - Guitar Alone, Fade]"
              }
            ]
          }
        ]
      }
    },
    "stableAudio": {
      "style": {
        "title": "Stable Audio: jak pisać styl",
        "lead": "Stable Audio uczył się na bibliotekach próbek i muzyki, więc najlepiej rozumie opisy w ich stylu: jedno lub kilka zdań po angielsku o tym, co słychać i jak to nagrano. Nie potrafi śpiewać zrozumiale, dlatego nie ma tu pola na tekst.",
        "sections": [
          {
            "id": "music",
            "title": "Muzyka",
            "intro": "Idź od rzeczy głównej do szczegółów: gatunek, instrumenty i rytm, nastrój, potem rozwój i brzmienie.",
            "head": [
              "Co",
              "Jak to powiedzieć"
            ],
            "code": "second",
            "rows": [
              [
                "Gatunek i epoka",
                "UK bass-flavoured tech-house, 90s garage rock, dream-like synthpop, jazz ballad"
              ],
              [
                "Instrumenty i ich brzmienie",
                "close-mic'd electric piano, tape-driven rattly drum kit, syncopated 808 bass, gliding synth leads"
              ],
              [
                "Rytm",
                "pumping four-to-the-floor kick, brushed drums, laid-back swing"
              ],
              [
                "Nastrój lub scena",
                "the last tune of a DJ set, a long car journey with friends, a 70s TV show theme"
              ],
              [
                "Rozwój",
                "long filtered build, synth leads that build to a climax, drums drop out"
              ],
              [
                "Nagranie",
                "cavernous reverb, live studio, tape saturation, vintage"
              ],
              [
                "Tempo",
                "124 BPM"
              ]
            ]
          },
          {
            "id": "sfx",
            "title": "Dźwięki",
            "intro": "Odpowiedz na trzy pytania: co wydaje dźwięk, co się dzieje i jak to nagrano.",
            "head": [
              "Co",
              "Jak to powiedzieć"
            ],
            "code": "second",
            "rows": [
              [
                "Źródło i materiał",
                "wooden desk drawer, 14-inch hi-hats, heavy metal gate, glass bottle"
              ],
              [
                "Działanie",
                "slamming shut, creaking open slowly, played tightly closed, dropped onto concrete"
              ],
              [
                "Wybrzmiewanie",
                "very fast decay, zero ring, long reverb tail"
              ],
              [
                "Miejsce",
                "in a stone hallway, outdoors, in a dead room, underwater"
              ],
              [
                "Odległość i ruch",
                "close-up, distant, muffled, passing from left to right, approaching then fading away"
              ],
              [
                "Kolejność zdarzeń",
                "metal hit, then glass break, then wood crack"
              ],
              [
                "Nagranie i obróbka",
                "vintage ribbon mic, natural recording, a touch of analog distortion"
              ]
            ]
          },
          {
            "id": "tags",
            "title": "Tagi usługowe",
            "intro": "Są opcjonalne, ale autorzy je zalecają: wynik jest spójniejszy. Formularz sam dodaje tag TrackType, jeśli go nie wpiszesz (ustawienie „Dodaj tagi usługowe”).",
            "head": [
              "Tag",
              "Do czego"
            ],
            "code": "first",
            "rows": [
              [
                "TrackType: Music, VocalType: Instrumental",
                "Cały utwór bez głosu."
              ],
              [
                "TrackType: Instrument",
                "Pojedynczy instrument lub partia. Wpisz go na początku."
              ],
              [
                "TrackType: SFX",
                "Dźwięk lub próbka."
              ],
              [
                "Genre: Funk, Genre: Jazz",
                "Gatunek. Może być kilka, nawet niepowiązanych."
              ],
              [
                "Instruments: Guitar, Bass, Piano",
                "Skład."
              ],
              [
                "Format: Duo",
                "Kilka instrumentów razem, na przykład duet."
              ]
            ]
          },
          {
            "id": "length",
            "title": "Jaką długość wybrać",
            "intro": "Długość ustaw w jej polu, a nie słowami. Wyniki są lepsze, gdy pasuje do tego, co opisujesz: trzask drzwi nie potrzebuje minuty. Model Medium sięga do 6:20, małe do 2:00.",
            "head": [
              "Co robisz",
              "Długość"
            ],
            "rows": [
              [
                "Uderzenie, kliknięcie",
                "1–3 s"
              ],
              [
                "Czynność: kroki, drzwi",
                "3–6 s"
              ],
              [
                "Tło: deszcz, ulica",
                "6–15 s i więcej"
              ],
              [
                "Pętla",
                "6–20 s"
              ],
              [
                "Partia jednego instrumentu",
                "20–180 s"
              ]
            ]
          },
          {
            "id": "rules",
            "title": "Jak to pisać",
            "tone": "tips",
            "items": [
              "Tylko po angielsku: model gorzej rozumie inne języki. Pomysł możesz opisać w swoim języku w oknie „Napisz z asystentem”, a on napisze angielski opis.",
              "Rzecz główną wpisz na początku. Model czyta 256 tokenów, czyli około 150 słów, a resztę po cichu odrzuca.",
              "Powiedz, jak brzmi instrument i jak go nagrano: „delicate finger picking, cavernous reverb” zamiast samego „guitar”.",
              "Opisuj to, co chcesz usłyszeć. Pole „Czego unikać” działa tylko wtedy, gdy „Zgodność z opisem” nie wynosi 1.",
              "Tempo zapisz liczbą, ale sprawdź je na słuch: autorzy nie obiecują dokładności. O tonacji nie mówią nic.",
              "Słowa takie jak „singer” czy „vocals” i linie tekstu nie pomagają: w najlepszym razie dostaniesz niezrozumiałe podobieństwo głosu.",
              "Model nie gwarantuje bezszwowej pętli: łączenie możesz musieć przyciąć."
            ]
          },
          {
            "id": "examples",
            "title": "Przykłady",
            "examples": [
              {
                "label": "muzyka",
                "text": "House music that encapsulates the feeling of being at a festival in the sunny weather with all your friends 124 BPM"
              },
              {
                "label": "muzyka",
                "text": "A dream-like Synthpop instrumental that would accompany a dream-sequence in a surrealist movie 120 BPM"
              },
              {
                "label": "partia",
                "text": "TrackType: Instrument, a sombre solo acoustic guitar track with cavernous reverb and delicate finger picking."
              },
              {
                "label": "partia",
                "text": "TrackType: Instrument, Format: Duo, a dynamic Latin drums and percussion track."
              },
              {
                "label": "dźwięk",
                "text": "A classic, natural recording of 14-inch hi-hats played tightly closed. Zero ring and a very fast decay."
              },
              {
                "label": "dźwięk",
                "text": "Wooden door creaking open slowly in an old house, echoing interior, eerie tone."
              },
              {
                "label": "tło",
                "text": "Heavy rain hitting a metal roof during a thunderstorm, distant thunder rumbles, stereo, realistic ambience."
              }
            ]
          }
        ]
      }
    }
  },
  "header": {
    "guide": {
      "steps": [
        {
          "title": "Wybierz silnik",
          "text": "Otwórz Utwórz: silniki są po lewej, YuE2, ACE-Step, Stable Audio i ACE Music. Na pierwszą piosenkę z wokalem weź YuE2. Gdy jest zatrzymany, główny przycisk formularza brzmi „Uruchom YuE2-3B i utwórz”: sam uruchamia silnik. Pierwsze uruchomienie trwa kilka minut."
        },
        {
          "title": "Opisz piosenkę",
          "text": "Wpisz w formularzu tekst i styl. Albo naciśnij „Napisz z asystentem” w nagłówku formularza i opisz pomysł jedną frazą: asystent wypełni pola. Wybierz długość i liczbę wersji, a następnie naciśnij główny przycisk."
        },
        {
          "title": "Posłuchaj wersji",
          "text": "Wersje pojawiają się w sesji obok formularza (pod nim na telefonie). Gdy czekasz, wiersz wersji pokazuje, co się dzieje: najpierw start silnika, potem powstawanie piosenki. Wszystko, co powstało, samo zapisuje się w bibliotece."
        },
        {
          "title": "Podziel na stemy",
          "text": "Wokal, perkusja, bas i reszta jednym kliknięciem: Podziel na stemy w menu wersji, na karcie Stemy i nuty w bibliotece albo wprost w edytorze."
        },
        {
          "title": "Złóż to w edytorze",
          "text": "Ułóż stemy na ścieżkach, dodaj partie za pomocą aranżera AI, ustaw efekty."
        },
        {
          "title": "Eksport",
          "text": "Zgraj do WAV lub MP3 albo wyeksportuj ścieżki z projektem Reaper lub DAWproject."
        }
      ],
      "compare": [
        {
          "label": "Najlepszy do",
          "ace": "Szybkich piosenek i utworów instrumentalnych, wielu wariantów pod rząd",
          "yue": "Całej piosenki z wokalem za jednym razem",
          "sa3": "Utworów instrumentalnych, efektów dźwiękowych i próbek; uzupełnia i kontynuuje audio w edytorze",
          "am": "Piosenek z wokalem do 10 minut w 48 kHz, z nutami, które widać i można edytować"
        },
        {
          "label": "Praca z utworem",
          "ace": "Cover, przemalowanie fragmentu, dodanie partii, wyodrębnienie partii, kontynuacja",
          "yue": "Piosenka do melodii innego utworu: Melodia, potem Moja w formularzu, z SheetSage2 lub plikiem MIDI",
          "sa3": "Przemalowanie zakresu, kontynuacja, cover w innym stylu (audio na audio); bez partii na gotowym miksie",
          "am": "Cover dowolnego utworu z biblioteki (z zachowaniem jego melodii i akordów); ponowne wygenerowanie wersji od wybranego miejsca; nuty z piosenki"
        },
        {
          "label": "Własny styl",
          "ace": "LoRA wytrenowana na twoich utworach",
          "yue": "Nie",
          "sa3": "Nie (obsługa LoRA jest planowana)",
          "am": "Nie (stylem jest opis; Zachowaj mój styl bez zmian trzyma go dokładnie)"
        },
        {
          "label": "Długość",
          "ace": "Od 10 do 300 sekund, 1, 2 lub 4 wersje na uruchomienie",
          "yue": "Tak długo, jak trwa tekst, albo od 1 do 8 minut; od 1 do 4 wersji na uruchomienie",
          "sa3": "Do 6 minut (medium) lub 2 minut (small); 1, 2 lub 4 wersje na uruchomienie, sekundy na uruchomienie",
          "am": "Do 10 minut (puste: decyduje tekst, co najmniej 30 s); od 1 do 4 wersji na uruchomienie"
        },
        {
          "label": "MIDI",
          "ace": "Nie",
          "yue": "Utwór lub stem na MIDI (MuScriptor)",
          "sa3": "Nie",
          "am": "Nuty eksportuje się jako MIDI i do DAW"
        },
        {
          "label": "Licencja",
          "ace": "MIT: użycie komercyjne dozwolone; przed publikacją sprawdź aktualne warunki",
          "yue": "CC BY-NC 4.0 z zezwoleniem twórców: osoby prywatne mogą sprzedawać swoje piosenki i na nich zarabiać; firma potrzebuje licencji",
          "sa3": "Stability AI Community License: za darmo poniżej 1 mln USD rocznie; tylko instrumentalnie, bez wokalu",
          "am": "ACE Music v1 Flash Community License: wyniki można swobodnie używać, także komercyjnie; podaj ACE Music (acemusic.ai)"
        }
      ]
    },
    "helpSections": {
      "idea": {
        "text": "Na stronie startowej opisz piosenkę, utwór instrumentalny lub dźwięk w jednym lub dwóch zdaniach i wybierz silnik; język tekstu i to, kto pisze prompt, są pod „Więcej”. Pod „Napisz tekst i styl” („Napisz styl” dla utworu instrumentalnego ACE-Step) asystent promptów, lokalny model Qwen3.5, pisze prompt w formacie silnika: tagi stylu, tekst w sekcjach, tempo i tonację. Popraw go, wygeneruj albo otwórz w formularzu silnika. Dla dźwięku asystent pisze opis dla Stable Audio; bez modelu asystenta fraza trafia do jego formularza bez zmian. Na stronie Utwórz przycisk „Napisz z asystentem” w nagłówku formularzy YuE2 i ACE Music oraz przy Własnym tekście ACE-Step robi to samo, a w trybie Z opisu ACE-Step i w Stable Audio jest to przycisk ✦ wewnątrz pola. Model i urządzenie asystenta ustawia się w Modele i ustawienia."
      },
      "local": {
        "text": "Generowanie działa na tym komputerze, bez usług w chmurze; modele pobiera się raz, przy pierwszym uruchomieniu. Modele mają własne licencje, a wygenerowany utwór podlega licencji modelu, który go stworzył: zobacz Modele i licencje w stopce. YuE2-3B jest bezpłatny dla osób działających na własny rachunek, także komercyjnie; firma potrzebuje licencji od jego autorów."
      }
    }
  },
  "footer": {
    "yueNote": "Wagi są na licencji CC BY-NC 4.0 z indywidualnym zezwoleniem twórców: osoby działające na własny rachunek mogą publikować, sprzedawać swoje piosenki i na nich zarabiać, także w pracy dla klientów; firma potrzebuje licencji od autorów YuE2. Samych wag nie wolno sprzedawać. Utwory instrumentalne stworzone z opcjonalnym adapterem są tylko do użytku niekomercyjnego.",
    "demucsNote": "Rozdzielanie na stemy. Kod jest na licencji MIT; jego autor mówi, że licencja wstępnie wytrenowanych wag nie jest jasna."
  },
  "home": {
    "engineLine": "{engine}: {what}",
    "openForm": "Otwórz formularz",
    "openFormTitle": "Formularz {engine} w Utwórz; fraza i rodzaj przechodzą razem z nim",
    "reuseFailed": "Nie znaleziono ustawień tego utworu.",
    "recentSongs": "Ostatnie piosenki",
    "takes": "{n} wersja | Wersje: {n}",
    "byNotes": "z nut",
    "byNotesTip": "Śpiewane do podanych nut",
    "takesGroup": "Wersje",
    "takePlaying": "gra",
    "takeFavorite": "ulubiona",
    "moreTakes": "Jeszcze {n} wersja | Jeszcze wersji: {n}",
    "fewerTakes": "Pokaż mniej wersji"
  },
  "aceGen": {
    "modeDescribeShort": "Opis",
    "modeOwnShort": "Tekst",
    "lengthOwn": "Teraz własna długość: {v}. Ustawia się ją suwakiem w oknie Wszystkie parametry.",
    "manual": {
      "bpm": "Tempo, BPM"
    },
    "bySimpleLead": "ACE-Step sam pisze tekst, gdy tworzy piosenkę ze stylu powyżej. Aby przeczytać go i poprawić wcześniej, każ go napisać teraz.",
    "bySimpleWrite": "Napisz tekst teraz",
    "bySimpleOwn": "Napiszę własny",
    "styleHintFull": "Tagi oddzielone przecinkami albo zdania, najlepiej po angielsku: wszystkie przykłady autorów modelu są po angielsku."
  },
  "yueGen": {
    "instrumental": {
      "vocalsShort": "Wokal",
      "instrumentalShort": "Bez słów"
    },
    "styleNonLatin": "{engine} rozumie tagi stylu po angielsku. Jeśli nie wiesz, jak nazwać styl, naciśnij „Napisz z asystentem” w nagłówku formularza i opisz pomysł jedną frazą: asystent dobierze tagi.",
    "manual": {
      "params": {
        "steps": "Kroki"
      }
    },
    "help": {
      "cot": {
        "lead": "Plan to to, co YuE2 pisze przed dźwiękiem: melodia, a wraz z nią akordy. Zwykle formularz dobiera go za ciebie na podstawie dwóch pytań w panelu Melodia: „Najpierw obmyśl melodię i akordy”, gdy YuE2 komponuje sam, oraz „Śpiewaj z akordami z nut”, gdy formularz ma nuty. Aby ustawić plan samodzielnie, użyj wiersza Plan w oknie Wszystkie parametry, grupa Melodia; domyślnie jest na Auto. Pole „Najpierw obmyśl melodię i akordy” jest domyślnie zaznaczone."
      },
      "advanced": {
        "rules": [
          "Najpierw tagi i tekst: jeśli piosenka jest „nie o tym”, winne są one, a nie te ustawienia. Parametry szlifują wynik; nie zmieniają jego charakteru.",
          "Jedno pole naraz, ten sam seed: dzięki temu słyszysz, co zmieniła zmiana. Zmień seed, a zmieni się wszystko.",
          "Wersje wygrywają z dostrajaniem: 3–4 wersje z różnymi seedami zwykle dają więcej niż godzina kręcenia liczbami."
        ]
      }
    }
  },
  "sa3Gen": {
    "examples": {
      "title": "Przykładowe opisy",
      "hint": "Kliknięcie wstawia opis do pola Styl; „Przywróć to, co było” to cofa.",
      "items": {
        "lofi": "Lo-fi hip hop do nauki",
        "synthwave": "Nocny synthwave",
        "ambient": "Spokojny pad ambient",
        "drums": "Funkowa pętla perkusji",
        "orchestra": "Epickie narastanie orkiestry",
        "rain": "Deszcz za oknem",
        "forest": "Las o świcie",
        "door": "Głośny trzask drzwi",
        "whoosh": "Szybki świst",
        "coins": "Monety na stole"
      }
    },
    "manual": {
      "perVariant": "Opis dla każdej wersji",
      "needTwo": "przy dwóch wersjach lub więcej"
    },
    "translateHint": "Stable Audio najlepiej rozumie angielski: asystent może napisać angielski prompt z twojego tekstu albo go po prostu przetłumaczyć.",
    "perVariant": "Opis dla każdej wersji",
    "perVariantHint": "Każda wersja dostaje własny tekst, generowany w jednym uruchomieniu: test A/B dwóch opisów przy tych samych ustawieniach.",
    "variantPrompt": "Wersja {n}",
    "needPrompts": "Najpierw opisz każdą wersję."
  },
  "editor": {
    "dock": {
      "tabs": {
        "roll": "Nuty",
        "mixer": "Mikser",
        "sfx": "Sample"
      }
    },
    "addTrack": "Dodaj ścieżkę",
    "start": {
      "title": "Od czego zaczynamy?",
      "library": "Utwór z biblioteki",
      "libraryHint": "Gotowa piosenka: potnij ją, zmiksuj, podziel na głos i instrumenty.",
      "instrumentHint": "Melodia, bas lub akordy: narysuj nuty i wybierz dźwięk, który je gra.",
      "drumsHint": "Rytm do piosenki: ułóż uderzenia na siatce, zagra je zestaw perkusyjny.",
      "file": "Plik z komputera",
      "fileHint": "Piosenka, nagranie lub MIDI. Piosenkę można od razu podzielić na stemy i zapisać jej nuty.",
      "drop": "Możesz tu upuścić audio lub MIDI. Piosenkę można od razu podzielić na stemy i zapisać jej nuty.",
      "adding": "Dodawanie…",
      "notes": "Nuty z Utwórz",
      "notesHint": "Melodia, instrument i akordy stają się osobnymi ścieżkami.",
      "notesNone": "Na wypadek, gdy napiszesz nuty na stronie Utwórz. Teraz ich nie ma.",
      "midiHint": "Nuty z innego programu: każda partia staje się ścieżką."
    },
    "import": {
      "title": "Co zrobić z tym plikiem?",
      "notes": "Podziel na stemy i zapisz nuty",
      "notesHint": "Wokal, perkusja, bas i reszta, każdy z nutami poniżej. Zmieniaj je albo graj innym dźwiękiem.",
      "notesEngine": "Nuty zapisuje YuE2. Jeśli działa inny model, zostanie zatrzymany.",
      "stems": "Podziel na stemy",
      "stemsHint": "Cztery ścieżki audio: wokal, perkusja, bas i reszta.",
      "asIs": "Dodaj bez zmian",
      "asIsHint": "Jedna ścieżka. Możesz ją podzielić później.",
      "asIsOnly": "Jedna ścieżka z audio pliku.",
      "noYue": "Nuty wymagają YuE2, który nie jest zainstalowany.",
      "noDemucs": "Wymaga to Demucs, który nie jest zainstalowany.",
      "progress": "Importowanie „{name}”",
      "step": {
        "add": "Plik",
        "stems": "Stemy",
        "notes": "Nuty"
      },
      "count": "{n} z {total}",
      "now": {
        "add": "Dodawanie pliku…",
        "stems": "Dzielenie na stemy…",
        "starting": "Uruchamianie YuE2…",
        "queued": "Czekanie na kartę graficzną…",
        "notes": "Zapisywanie nut: {stem}. Stemy są już na swoich ścieżkach, możesz z nimi pracować."
      },
      "notesLane": "Nuty: {name}",
      "stop": "Stop",
      "retry": "Spróbuj ponownie",
      "stopped": "Zatrzymano. To, co było gotowe, zostaje na ścieżkach.",
      "stoppedAdd": "Zatrzymano: plik nie został dodany do ścieżek.",
      "busy": "Poczekaj, aż „{name}” się skończy, albo najpierw to zatrzymaj.",
      "stemsFailed": "Nie udało się podzielić na stemy: {error}",
      "notesFailed": "Nie udało się zapisać nut ({stems}): {error}",
      "doneStems": "Plik został podzielony na stemy.",
      "doneNotes": "Gotowe: plik jest podzielony na stemy, a pod nimi jest {n} nuta. Ścieżki z nutami są na razie wyciszone: wyłącz M na ścieżce, aby ją usłyszeć. | Gotowe: plik jest podzielony na stemy, a pod nimi jest nut: {n}. Ścieżki z nutami są na razie wyciszone: wyłącz M na ścieżce, aby ją usłyszeć.",
      "noNotes": "Plik został podzielony na stemy, ale nie usłyszano w nim żadnych nut."
    },
    "emptyHint": "Dodaj ścieżkę z biblioteki, instrument lub perkusję albo upuść plik audio na ścieżkę",
    "exportedAsNewTrack": "Plik został pobrany i dodany do biblioteki.",
    "exportedNoDownload": "Zapisano w bibliotece (bez pobierania).",
    "exportedFileOnly": "Plik został pobrany.",
    "exportToLibrary": "Dodaj też do biblioteki",
    "exportToLibraryTitle": "Zapisz WAV lub MP3 w bibliotece także jako nowy utwór",
    "exportMissing": "Eksport zatrzymany: nie wczytało się audio klipu {names}. Przywróć utwór albo usuń klip. | Eksport zatrzymany: nie wczytało się audio klipów {names}. Przywróć utwory albo usuń klipy.",
    "exportSilent": "Nic nie byłoby słychać: każdy klip lub ścieżka jest wyciszona. Włącz coś i wyeksportuj ponownie.",
    "exportUntitled": "Bez nazwy",
    "exportNothing": "Nie ma czego eksportować: każda ścieżka jest pusta lub wyciszona.",
    "exportPacking": "pakowanie pliku…",
    "soundInTrash": "w koszu: przywróć go w Bibliotece",
    "soundInTrashHint": "Utwór z biblioteki, z którego pochodzi ten dźwięk, jest w koszu. Nadal gra; przywróć utwór w Bibliotece, bo po 30 dniach zniknie na zawsze.",
    "clipMenu": {
      "label": "Klip",
      "open": "Menu klipu",
      "split": "Podziel w miejscu kursora odtwarzania",
      "duplicate": "Duplikuj",
      "linked": "Powiązana kopia",
      "linkedHint": "Edycja nut jednej zmienia wszystkie jej kopie",
      "linkedTip": "Powiązany: edycja jednego zmienia wszystkie jego kopie",
      "unlink": "Od teraz edytuj osobno",
      "unlinkHint": "Ten klip przestaje podążać za swoimi kopiami; nuty zostają, jakie są",
      "repeatTip": "Powtarza swoje takty: rozciągnięty, gra je ponownie",
      "repeat": "Powtarzaj zawartość",
      "repeatHint": "Wydłużony klip gra swoje takty w kółko",
      "openNotes": "Otwórz nuty",
      "openBeat": "Otwórz rytm",
      "delete": "Usuń",
      "song": "Zrób piosenkę z tej melodii",
      "songHint": "Nuty trafiają do Utwórz; tam dodasz słowa i styl",
      "songScope": "Co wziąć",
      "scopeClip": "Ten klip",
      "scopeLane": "Całą ścieżkę",
      "withChords": "Z akordami z pozostałych ścieżek",
      "singYue": "Zaśpiewaj z YuE2",
      "singAce": "Zaśpiewaj z ACE Music",
      "noEngine": "Zainstaluj YuE2 lub ACE Music na stronie Modele, aby zaśpiewać melodię.",
      "noNotes": "Ten klip nie ma nut do zaśpiewania.",
      "replaceNotes": "W Utwórz są już nuty. Zastąpić je? Możesz je tam przywrócić.",
      "rollPattern": "Klip powtarza te takty: zmiana tutaj słychać w każdym powtórzeniu."
    },
    "confirmLeave": "Wyjść bez zapisywania?",
    "recovery": {
      "found": "Znaleziono niezapisane zmiany z {time}.",
      "restore": "Przywróć",
      "discard": "Odrzuć"
    },
    "snapTitle": "Magnes: klipy lądują na siatce, a ich krawędzie przyklejają się do sąsiednich klipów. Przytrzymaj Alt podczas przeciągania, aby zrobić odwrotnie",
    "snapResolution": "Krok siatki magnesu",
    "snapRes": {
      "auto": "Auto",
      "bar": "Takt",
      "beat": "Miara",
      "1_8": "1/8",
      "1_16": "1/16"
    },
    "rulerSeconds": "Sekundy",
    "rulerBars": "Takty",
    "barBeatTitle": "Takt i miara (4/4)",
    "guide": {
      "steps": [
        {
          "title": "Dodaj ścieżki",
          "text": "Przycisk „Dodaj ścieżkę” otwiera menu: utwór z biblioteki (cały lub jako stemy), instrument, perkusja, nuty lub MIDI. Plik z komputera można upuścić prosto na ścieżkę."
        },
        {
          "title": "Ułóż klipy",
          "text": "Przeciągaj klipy i przycinaj je za krawędzie. Nóż (C) przecina klip w miejscu kliknięcia, Gumka (E) usuwa fragment, po którym przeciągasz. Fade’y wyciąga się za uchwyty na krawędziach klipu."
        },
        {
          "title": "Dopasuj tempo",
          "text": "Pole BPM ustawia tempo projektu, przycisk W na klipie dopasowuje go do tego tempa. „Magnes” układa klipy na siatce, a przełącznik „Sekundy | Takty” wybiera, co liczą linijka i siatka."
        },
        {
          "title": "Miksuj",
          "text": "Głośność i panorama ścieżki, osiem efektów na każdej ścieżce i na masterze. Przycisk „Mikser” pokazuje mikser."
        },
        {
          "title": "Zapisz",
          "text": "„Zapisz” lub Ctrl+S. Jeśli opuścisz stronę z niezapisanymi zmianami, edytor ostrzeże cię, a ich kopia zapasowa zostaje w tej przeglądarce."
        },
        {
          "title": "Eksport",
          "text": "WAV lub MP3 (pobrane i, po zaznaczeniu, dodane do biblioteki) albo stemy z projektem Reaper lub DAWproject, aby dokończyć w swoim DAW."
        }
      ],
      "clip": [
        "Przeciąganie przesuwa klip, krawędzie go przycinają. Przebieg fali nie jest ściskany podczas przycinania: widzisz dokładnie to audio, które zostaje. Plik źródłowy nigdy się nie zmienia.",
        "Przyciski na klipie leżą nad przebiegiem fali i pojawiają się po najechaniu lub gdy klip jest zaznaczony; włączone są zawsze widoczne. M wycisza klip, S zostawia słyszalny tylko jego, W dopasowuje go do tempa projektu, krzyżyk go usuwa.",
        "Uchwyty krawędzi ustawiają fade’y; razem nigdy nie są dłuższe niż klip. Bez nich każda krawędź dostaje mikro-fade 15 ms, aby cięcie nie trzaskało. Tam, gdzie przecięty klip przechodzi wprost w swój następny kawałek, fade’u nie ma, więc cięcia nie słychać.",
        "Narzędzia w transporcie: Zaznacz (V) przesuwa i przycina klipy, Nóż (C) przecina klip w miejscu kliknięcia, Gumka (E) usuwa fragment, po którym przeciągasz, a po kliknięciu cały klip. Nóż i Gumka przyciągają do siatki i do krawędzi klipów; Esc wraca do Zaznaczania.",
        "S przecina zaznaczony klip w miejscu kursora odtwarzania albo każdy klip pod kursorem, gdy nic nie jest zaznaczone. Ctrl+D umieszcza kopię tuż za klipem.",
        "Klipy są półprzezroczyste: przez nie prześwieca siatka osi czasu."
      ],
      "tempo": [
        "Tempo klipu jest wykrywane przy jego dodaniu, z pierwszych 30 sekund. Detektor jest prosty i przy złożonym materiale może się pomylić.",
        "W rozciąga klip do BPM projektu bez zmiany wysokości dźwięku.",
        "Przy włączonym „Magnesie” przeciągany klip ląduje na linii siatki, a obok innego klipu przykleja się do jego krawędzi; przy wyłączonym klipy poruszają się swobodnie. Przytrzymaj Alt podczas przeciągania, aby zrobić odwrotnie. Krok siatki wybiera się obok „Magnesu”: Auto (podąża za powiększeniem), takt, miara, 1/8 lub 1/16. Przełącznik „Sekundy | Takty” wybiera, co liczy linijka (takty i miary w BPM projektu, 4/4).",
        "„Pętla” powtarza region na linijce: przesuwaj go w całości albo przeciągaj jego krawędzie; przy włączonym „Magnesie” krawędzie lądują na siatce. Ten sam region jest zaznaczeniem dla aranżera AI. Kliknij linijkę poza nim, aby przeskoczyć."
      ],
      "save": [
        "Projekty są przechowywane na tym komputerze; „Wróć do projektów” otwiera listę.",
        "WAV i MP3 są renderowane offline tym samym grafem audio, który odtwarza edytor, pobierane i, gdy zaznaczono „Dodaj też do biblioteki”, dodawane do biblioteki.",
        "„Stemy + Reaper (.zip)”: każda ścieżka jako osobny WAV od początku projektu, z jej głośnością, panoramą i efektami, plus projekt Reaper z tempem.",
        "DAWproject: ten sam zestaw w otwartym formacie dla Bitwig Studio, Studio One i Cubase."
      ],
      "tips": [
        "Najszybszy start: w „Utwór z biblioteki” naciśnij „Jako stemy”, a utwór trafi na cztery ścieżki.",
        "Włącz „Magnes”, ustaw BPM i przełącz linijkę na takty: cięcia i przesunięcia będą wtedy lądować na miarach.",
        "Ctrl+Z cofa wszystko, także podział na stemy i wybór wariantów aranżera.",
        "Brakuje miejsca? Zwiń mikser przyciskiem „Mikser” albo przeciągaj panele za uchwyt ⋮⋮."
      ],
      "limits": [
        "Projekt zapisuje się tylko przez „Zapisz” lub Ctrl+S. Ta przeglądarka trzyma kopię zapasową niezapisanych zmian i oferuje ją przy następnym otwarciu projektu.",
        "Cofanie pamięta ostatnie 30 kroków.",
        "Detektor tempa jest prosty: przy złożonym materiale sprawdź BPM na słuch.",
        "Plik DAWproject jest zgodny ze specyfikacją formatu, ale nie był próbowany w każdym DAW."
      ]
    },
    "hotkeys": {
      "keys": [
        {
          "keys": "Space",
          "action": "Odtwarzaj i wstrzymuj"
        },
        {
          "keys": "S",
          "action": "Przetnij zaznaczony klip w miejscu kursora odtwarzania albo każdy klip pod nim, gdy nic nie jest zaznaczone"
        },
        {
          "keys": "V / C / E",
          "action": "Narzędzie: zaznaczanie, nóż, gumka"
        },
        {
          "keys": "Del / Backspace",
          "action": "Usuń zaznaczony klip"
        },
        {
          "keys": "Ctrl+D",
          "action": "Duplikuj zaznaczony klip"
        },
        {
          "keys": "Ctrl+Shift+D",
          "action": "Powiązana kopia zaznaczonego klipu: jego nuty pozostają jedne w obu"
        },
        {
          "keys": "Ctrl+Z",
          "action": "Cofnij, do 30 kroków"
        },
        {
          "keys": "Ctrl+Y / Ctrl+Shift+Z",
          "action": "Ponów"
        },
        {
          "keys": "Ctrl+S",
          "action": "Zapisz projekt"
        },
        {
          "keys": "Esc",
          "action": "Wyczyść zaznaczenie i wróć do narzędzia Zaznacz"
        },
        {
          "keys": "← →",
          "action": "Kursor odtwarzania o jeden krok siatki, o cztery z Shift"
        },
        {
          "keys": "Home / End",
          "action": "Na początek lub na koniec"
        },
        {
          "keys": "+ / −",
          "action": "Powiększenie"
        },
        {
          "keys": "?",
          "action": "Ta ściągawka"
        },
        {
          "keys": "Tab",
          "action": "Następny klip, ścieżka lub uchwyt"
        }
      ],
      "clipKeys": [
        {
          "keys": "← →",
          "action": "Przesuń o krok siatki lub 0,1 s; o 0,01 s z Alt"
        },
        {
          "keys": "Shift+← →",
          "action": "Skróć lub wydłuż klip"
        },
        {
          "keys": "Enter, ↑ ↓, ← →",
          "action": "Do wnętrza klipu: jego przyciski, fade’y i przycięcia (Esc z powrotem)"
        },
        {
          "keys": "Tab, ← →",
          "action": "Przesuń krawędź pętli"
        }
      ],
      "mouse": [
        {
          "keys": "Ctrl+kółko",
          "action": "Powiększenie"
        },
        {
          "keys": "Alt+kółko",
          "action": "Wysokość ścieżek"
        },
        {
          "keys": "Kliknięcie nożem",
          "action": "Przetnij klip w tym miejscu"
        },
        {
          "keys": "Przeciągnięcie gumką",
          "action": "Usuń ten fragment klipu; kliknięcie usuwa cały klip"
        },
        {
          "keys": "Alt+przeciągnięcie",
          "action": "Klip, krawędź lub pętla: magnes na odwrót"
        },
        {
          "keys": "Shift+przeciągnięcie",
          "action": "Przewiń oś czasu; działa też środkowy przycisk"
        },
        {
          "keys": "Kliknięcie linijki",
          "action": "Przeskocz (poza regionem pętli)"
        },
        {
          "keys": "Plik na ścieżkę",
          "action": "Dodaj klip z komputera w tym miejscu"
        }
      ]
    }
  },
  "timeline": {
    "clipKeys": "Strzałki go przesuwają. Enter: jego przyciski i uchwyty (góra i dół między nimi, Esc z powrotem). Shift+F10: jego menu.",
    "trackColor": "Kolor ścieżki: {color}. Kliknij, aby zmienić",
    "trackColorTitle": "Kolor ścieżki",
    "colors": {
      "purple": "Fioletowy",
      "blue": "Niebieski",
      "cyan": "Cyjan",
      "emerald": "Szmaragdowy",
      "green": "Zielony",
      "yellow": "Żółty",
      "orange": "Pomarańczowy",
      "red": "Czerwony",
      "pink": "Różowy",
      "slate": "Łupkowy"
    },
    "volume": "Głośność",
    "warpClip": "Dopasuj do tempa projektu",
    "warpClipBpm": "Dopasuj do tempa projektu (tempo klipu: {bpm} BPM)"
  },
  "library": {
    "title": "Utwór z biblioteki",
    "filterAllTip": "Piosenki i utwory; warianty AI i sample mają własne karty",
    "filters": {
      "all": "Utwory"
    }
  },
  "create": {
    "startAndCreateByNotes": "Uruchom {name} i utwórz z nut",
    "assistant": {
      "open": "Napisz z asystentem",
      "openShort": "Asystent",
      "title": "Asystent",
      "subtitle": "Pisze tekst i styl w formularzu {engine}",
      "subtitleStyle": "Pisze styl w formularzu {engine}",
      "idea": "Pomysł",
      "placeholder": {
        "song": "Na przykład: synth-pop o nocnym mieście w deszczu",
        "music": "Na przykład: ciepłe lo-fi do nauki w deszczowy wieczór"
      },
      "what": "Co napisać",
      "field": {
        "style": "Styl",
        "lyrics": "Tekst",
        "tempo": "Tempo i tonacja"
      },
      "keepHint": "To, co nie jest zaznaczone, zostaje w formularzu bez zmian.",
      "gpu": "{model} pisze na karcie graficznej: {engine} jest w tym czasie zwolniony.",
      "noun": {
        "style": "styl",
        "description": "opis",
        "lyrics": "tekst",
        "tempo": "tempo z tonacją"
      },
      "and": " i ",
      "replaceOne": {
        "style": "Formularz ma już styl: zostanie zastąpiony.",
        "description": "Formularz ma już opis: zostanie zastąpiony.",
        "lyrics": "Formularz ma już tekst: zostanie zastąpiony.",
        "tempo": "Formularz ma już tempo i tonację: zostaną zastąpione."
      },
      "replaceMany": "Formularz ma już: {list}. Zostaną zastąpione.",
      "replaceUndo": "Jeden przycisk je przywróci.",
      "enter": "napisz",
      "cancel": "Anuluj",
      "write": "Wpisz do formularza",
      "replace": "Zastąp w formularzu",
      "close": "Zamknij",
      "needIdea": "Najpierw wpisz pomysł",
      "needField": "Zaznacz, co napisać",
      "busy": "Asystent pisze teraz w formularzu {engine}. Poczekaj albo go zatrzymaj.",
      "missingLead": "Asystent pisze tekst i styl z jednej frazy. Potrzebuje swojego modelu (od {size}), pobieranego raz.",
      "missingHint": "Do tego czasu wypełnij formularz samodzielnie.",
      "missingHintExamples": "Do tego czasu wypełnij formularz samodzielnie albo weź jeden z Przykładów.",
      "download": "Pobierz w Modelach",
      "stage": {
        "unloading": "Zwalnianie silnika…",
        "starting": "Uruchamianie…",
        "queued": "W kolejce…",
        "loading": "Wczytywanie modelu…",
        "classifying": "Czytanie pomysłu…",
        "writing": "Pisanie promptu",
        "retrying": "Pisanie jeszcze raz",
        "done": "Gotowe"
      },
      "stagePct": "{stage}, {pct}%",
      "stop": "Stop",
      "stopping": "Zatrzymywanie…",
      "progress": "Asystent pisze w formularzu",
      "filled": "Asystent wypełnił: {list}",
      "preset": "Formularz został zmieniony przez ustawienie wstępne „{name}”",
      "failed": "Asystent nie mógł napisać: {error}",
      "openAgain": "Otwórz ponownie",
      "dismiss": "Zamknij"
    },
    "rail": {
      "ace_step": "Step",
      "stable_audio": "Stable",
      "ace_music": "Music"
    },
    "emptyHint": "Każde uruchomienie to wiersz wersji. Możesz słuchać, gdy powstają następne.",
    "takesRail": {
      "waiting": "czeka: {n}"
    },
    "phone": {
      "tabs": "Piosenka i sesja",
      "song": "Piosenka",
      "session": "Sesja {n}",
      "engine": "Silnik"
    },
    "notes": {
      "byChords": "akordy z nut",
      "byChordsTip": "Nuty nie miały melodii dla instrumentu, więc do wersji trafiły tylko akordy, tempo i tonacja"
    },
    "takeMenu": "Działania wersji {n}"
  },
  "libraryPage": {
    "yueLicence": "YuE2: bezpłatny dla indywidualnych twórców, także komercyjnie",
    "yueLicenceHint": "Osoby działające na własny rachunek mogą publikować, sprzedawać piosenki YuE2 i na nich zarabiać; firma potrzebuje licencji od autorów YuE2. Utwory instrumentalne z adapterem są tylko do użytku niekomercyjnego. Szczegóły: Modele i licencje."
  },
  "sheet": {
    "inspector": "Ustawienia",
    "inspHide": "Ukryj",
    "inspHideTip": "Ukryj ustawienia",
    "inspShow": "Ustawienia",
    "inspShowTip": "Pokaż wszystkie ustawienia",
    "changedN": "Zmienione: {n}",
    "changedTip": "Zmienione ustawienia też są wysyłane: otwórz dostrajanie",
    "done": "Gotowe",
    "newSong": "Nowa piosenka",
    "soundEdit": "{label}: edytuj, tagi: {n}",
    "soundFold": "{label}: zwiń",
    "style": "Styl",
    "styleEdit": "{label}: edytuj",
    "styleHint": {
      "yue2": "tagi oddzielone przecinkami · po angielsku, najpierw język piosenki",
      "ace_step": "tagi lub zdania · po angielsku",
      "ace_step_simple": "piosenka w jednej frazie · w dowolnym języku",
      "ace_music": "opis we frazach · po angielsku",
      "stable_audio": "opis we frazach · najlepiej po angielsku"
    },
    "styleKept": "zachowany bez zmian",
    "melody": "Melodia",
    "length": "Długość",
    "params": "Parametry",
    "fine": "Dostrajanie",
    "quality": "Jakość",
    "seed": "Seed",
    "tempo": "Tempo",
    "steps": "Kroki",
    "model": "Model",
    "byEngine": "Pisze to {engine}",
    "was": "było {v}",
    "less": "{name}: mniej",
    "more": "{name}: więcej",
    "preset": "Ustawienie wstępne",
    "modelSub": "precyzja i kroki",
    "after": "Po piosence",
    "sections": "Sekcje",
    "rangeHint": "Orientacyjnie, z twoich wcześniejszych piosenek: ile sekund zwykle trwa linia",
    "byEngineMelody": "Melodię pisze {engine}",
    "drawInNotes": "Narysuj w Nutach",
    "changedLines": "Tekst zmienił się po nutach (linie: {n}): nowe słowa trafiają na starą melodię i nie mają paska nut.",
    "lineNotes": "Melodia linii „{line}”: otwórz w Nutach",
    "withMelody": "Z melodią",
    "textOnly": "Sam tekst",
    "melodyView": "Melodia obok słów",
    "byDefault": "domyślne",
    "description": "Opis",
    "start": {
      "title": "Od czego zacząć",
      "lead": "Nie masz jeszcze tekstu? Opisz piosenkę jedną frazą, a asystent napisze tekst i styl.",
      "describe": "Opisz pomysł",
      "verseShort": "Zwrotka",
      "chorus": "Refren",
      "examples": [
        "Kołysanka dla mojej córki, cicha gitara",
        "Rockowy hymn o górach, męski wokal",
        "Synth-pop o mieście nocą w deszczu"
      ],
      "example": "przykład",
      "paste": "Wklej swój tekst",
      "verse": "Zacznij od zwrotki"
    }
  },
  "formMode": {
    "groups": {
      "sound": "Brzmienie",
      "melodyLength": "Melodia i długość",
      "modelLength": "Model i długość"
    },
    "params": {
      "title": "Parametry",
      "changed": "zmienione: {n}",
      "resetAll": "Resetuj wszystko",
      "random": "losowy",
      "stepsTitle": "Kroki dekodowania: więcej to czyściej, ale wolniej",
      "main": "Główne"
    },
    "ownHint": "Wartości zostały zmienione ręcznie w ustawieniach."
  },
  "score": {
    "chords": {
      "singLockedTip": "Plan jest ustawiony ręcznie w formularzu: okno Wszystkie parametry, wiersz Plan. Aby to pole mogło decydować, ustaw tam z powrotem Auto."
    },
    "workspace": {
      "close": "Zamknij nuty",
      "closeTip": "Zamknij nuty; zostają w formularzu"
    }
  },
  "aiPart": {
    "noModelShort": "Partie wymagają modelu bazowego ACE-Step (turbo nie potrafi dodawać partii). Pobierz go na stronie Modele, potem zrestartuj ACE-Step.",
    "openModels": "Otwórz Modele",
    "why": {
      "engine": "Najpierw uruchom {engine} (powyżej).",
      "starting": "{engine} się uruchamia…",
      "model": "Nie pobrano modelu dla tego rodzaju."
    },
    "lyricsHelp": {
      "tips": [
        "„Język wokalu” na Auto czyta litery: cyrylica jest śpiewana jak rosyjski (jak ukraiński, jeśli występuje і, ї, є lub ґ), łacina jak angielski. Dla hiszpańskiego, niemieckiego i innych języków wybierz język ręcznie.",
        "Dopasuj ilość tekstu do długości: dwie zwrotki i dwa refreny to w sam raz na 2 minuty, kilka linii na zakres 15 sekund. Zbyt wiele słów na dany czas zostaje ściśniętych.",
        "Chórki: pisz tylko to, co śpiewają chórzyści, na przykład hak refrenu lub echa głównego głosu, a nie cały tekst głównego głosu.",
        "Przemalowanie, Kontynuacja i Cover: napisz słowa, które mają być śpiewane w zakresie. Jeśli nie ma w nim wokalu, zostaw pole puste.",
        "Te same słowa refrenu za każdym razem pomagają modelowi zachować tę samą melodię refrenu.",
        "Krótkie linie po 6 do 10 sylab pasują do melodii bardziej przewidywalnie niż długie."
      ]
    }
  },
  "notInstalled": {
    "stableAudio": {
      "text": "Stable Audio 3 tworzy utwory instrumentalne i efekty dźwiękowe oraz napędza przemalowanie, kontynuację i cover w edytorze. Sampler edytora potrzebuje jego modelu medium, aby tworzyć własne instrumenty, zestawy perkusyjne i pętle. Wymaga to dwóch kroków: najpierw zainstaluj silnik, potem pobierz model; trzy główne modele wymagają logowania do Hugging Face."
    }
  },
  "idea": {
    "guide": {
      "writer": [
        "Asystent promptów to lokalny model językowy, Qwen3.5. Trzyma się pomysłu i pisze tekst w języku pomysłu albo w wybranym przez ciebie. Jego model pobiera się na stronie Modele.",
        "Dla ACE-Step prompt może pisać też własny model językowy ACE-Step, gdy silnik działa. Jest szybszy, zwykle 5–20 s, ale częściej odbiega od pomysłu.",
        "Język tekstu jest domyślnie brany z liter pomysłu; możesz go wybrać pod „Więcej”, tak samo jak to, kto pisze prompt. Na stronie Utwórz jest to w oknie Asystenta."
      ],
      "after": [
        "Kolejna wersja pisze prompt jeszcze raz z tego samego pomysłu.",
        "Otwórz w formularzu wstawia prompt do formularza silnika na stronie Utwórz, ze wszystkimi jego ustawieniami.",
        "Pomysł i prompt zostają po opuszczeniu strony lub jej przeładowaniu. Po Generuj są czyszczone pod następny pomysł; Resetuj czyści je ręcznie.",
        "Na stronie Utwórz ten sam pomysł trafia do okna Asystenta (przycisk „Napisz z asystentem” w nagłówku formularzy YuE2 i ACE Music oraz przy Własnym tekście ACE-Step): zaznacz, co napisać, „Wpisz do formularza” wstawia to prosto do formularza, a Przywróć poprzednią treść przywraca formularz. Tam, gdzie formularz sam prosi o opis (Z opisu w ACE-Step, Stable Audio), przycisk ✦ stoi w rogu pola i pisze na podstawie jego zawartości."
      ]
    }
  },
  "models": {
    "parts": {
      "yue2-instrumental": {
        "text": "Pozwala YuE2 tworzyć utwory instrumentalne, piosenki bez wokalu. LoRA autorstwa Mothersuperior na licencji CC BY-NC 4.0; jej karta modelu dopuszcza tylko użycie niekomercyjne."
      }
    }
  },
  "aceMusic": {
    "stylePlaceholder": "po angielsku, np. female vocal, warm synth pop, 110 bpm, dreamy",
    "lyricsEmptyHint": "Brak słów oznacza utwór instrumentalny.",
    "chordsOnlyNotice": "Bez słów melodię niesie instrument, a nuty nie mają dla niego partii: do wersji trafią tylko akordy.",
    "examples": {
      "short": "Przykłady"
    },
    "autoModel": "auto",
    "metre": "Metrum"
  },
  "notesHelp": {
    "openTipAce": "Prostymi słowami: jak narysować melodię i jak ACE Music ją śpiewa",
    "sections": {
      "what": {
        "expertIntro": "Za polami kryje się „plan melodii”. Możesz też wybrać go ręcznie: okno Wszystkie parametry, wiersz Plan. Domyślnie jest ustawiony na Auto, co pozwala polom wybrać plan. Plan wybrany ręcznie wygrywa: pola zostają na miejscu, ale nie można ich zmieniać, dopóki nie ustawisz wiersza z powrotem na Auto. Bieżący plan jest zaznaczony w tabeli."
      }
    },
    "sectionsAce": {
      "what": {
        "title": "Czym są nuty i po co ACE Music ich potrzebuje",
        "p": [
          "Nuty to melodia piosenki narysowana jako słupki: który dźwięk zaśpiewać, kiedy zacząć i jak długo go trzymać. Nie musisz czytać nut — wystarczy słyszeć, który dźwięk jest wyższy, a który niższy.",
          "<b>Bez nut</b> ACE Music sam wymyśla melodię. Najpierw pisze plan piosenki: tempo, tonację, metrum i długość. Przy zaznaczonym „Najpierw napisz nuty” pisze potem nuty, a następnie muzykę. Każda wersja jest inna.",
          "<b>Z nutami</b> ACE Music nie pisze własnych nut: bierze twoje i robi z nich muzykę. Tempo, tonację i metrum bierze z nut, a formularz też z nich liczy długość wersji. Nie zmierzyliśmy jeszcze, jak dokładnie model trafia w każdą nutę: zrób dwie lub trzy wersje i wybierz najlepszą.",
          "W formularzu nuty są trzymane jako tekst ABC — te same nuty zapisane literami. Edytor zapisuje go za ciebie; nie musisz go dotykać."
        ],
        "choiceTitle": "Melodia w formularzu ACE Music",
        "choice": [
          "<b>„ACE Music wymyśla”</b> — model sam wymyśla melodię. Przy „Najpierw napisz nuty” najpierw pisze nuty, a potem śpiewa do nich: wolniej, ale nuty zostają przy wersji i otwierają się tutaj.",
          "<b>„ACE Music pisze, ja poprawiam”</b> — same nuty, bez audio. Otwierają się tutaj: posłuchaj, popraw je i naciśnij „Utwórz z nut”. To samo robi „Napisz nuty” na pustym ekranie Nut.",
          "<b>„Moja”</b> — piosenka jest śpiewana do nut stąd: narysowanych, zaimportowanych, napisanych przez model lub wziętych z wersji.",
          "<b>„Cover utworu”</b> — piosenka w innym stylu na melodii i akordach utworu. Utwór bez nut dostaje je najpierw zapisane.",
          "ACE Music nie ma pola „Śpiewaj z akordami z nut”: bierze nuty w całości, melodię i akordy."
        ]
      },
      "lanes": {
        "p": [
          "Nuty mają dwie ścieżki. <b>Wokal</b> (nuty fioletowo-różowe) to to, co śpiewa śpiewak. <b>Instrument</b> (morski) to jedna linia melodyczna instrumentu: intro, przerwy, zakończenie.",
          "Ołówek pisze na aktywnej ścieżce — kliknij drugą, aby przełączyć. „Wycisz” i „Tylko ta ścieżka” zmieniają tylko to, co słyszysz tutaj; nie wpływają na piosenkę.",
          "<b>Dlaczego instrument zwykle milczy, gdy śpiewa głos.</b> Tak ACE Music sam pisze nuty: w jego partyturach instrument prawie zawsze gra tam, gdzie nie ma głosu. Sprawdzenie wskazuje takty, w których brzmią oba. To uwaga, a nie błąd.",
          "Perkusji, basu i tła nie trzeba rysować: ACE Music gra je sam na podstawie stylu i akordów."
        ],
        "voice": [
          "Przełącznik Męski / Żeński na ścieżce Wokal ustawia wygodny zakres dla śpiewaka. Nuty poza nim dostają czerwony obrys, a sprawdzenie proponuje przywrócenie ich. Jeśli styl mówi female lub female vocals, przełącznik ustawia się sam.",
          "<b>Te zakresy pasują też do ACE Music.</b> W nutach, które pisze sam, prawie wszystkie nuty wokalu leżą w środku: 95 na 100 dla głosu męskiego, 98 na 100 dla żeńskiego.",
          "Przy imporcie MIDI „Dopasuj oktawę do głosu” przesuwa partię wokalną o całe oktawy do tego zakresu."
        ]
      },
      "key": {
        "tempo": [
          "<b>Tempo</b> to uderzenia na minutę (BPM). 70–90 to spokojnie, 95–120 średnio, 130 i więcej szybko. ACE Music bierze tempo z nut i wpisuje je do planu piosenki.",
          "<b>Metrum</b> to liczba miar w takcie. 4/4 to prawie cały pop i rock, 3/4 walc, 6/8 kołyszące brzmienie, ballady. Nie wiesz? Zostaw 4/4.",
          "<b>Długość</b> to liczba taktów piosenki. Formularz ACE Music liczy długość wersji z nut i dodaje kilka sekund na zakończenie. ACE Music nie pisze piosenek dłuższych niż 10 minut."
        ]
      },
      "chords": {
        "p": [
          "<b>Akord</b> to kilka dźwięków granych razem. Opiera się na nim akompaniament: gitara, klawisze, bas. Akordy stoją w rzędzie nad nutami, zwykle jeden na takt.",
          "Kliknij akord taktu (albo puste miejsce w rzędzie), aby wybrać inny. Na początku są <b>pasujące</b>: akordy twojej tonacji. Niżej jest „Częste w molu” lub „Częste w durze” oraz „Więcej” do eksperymentów. „Posłuchaj” gra akord, „Dwa w takcie” dzieli takt na dwa akordy.",
          "Nie wiesz, co wybrać? Zostaw to, co wstawia „Narysuj od zera”: sprawdzony przebieg czterech akordów.",
          "<b>Dla muzyków</b> — przełącznik pod siatką pokazuje cyfry rzymskie przy akordach (I, IV, V, vi…): stopień akordu w tonacji. To dla tych, którzy znają teorię; nikomu innemu nie jest potrzebne."
        ],
        "singNote": "ACE Music bierze nuty w całości, razem z akordami: nie ma pola „Śpiewaj z akordami z nut”. W swoich nutach też wpisuje akord w każdym takcie."
      },
      "parts": {
        "p": [
          "Piosenka składa się z części: intro, zwrotka, pre-chorus, refren, bridge, przerywnik, outro. W edytorze są to kolorowa wstęga nad taktami.",
          "Części są powiązane z tagami w tekście: [Verse] to zwrotka, [Chorus] refren, [Bridge] bridge i tak dalej. ACE Music dostaje tekst osobno od nut i sam układa linie na nutach. Części w nutach pomagają zobaczyć, czy każda ma dość taktów, a sprawdzenie porównuje je z tagami tekstu.",
          "Kliknięcie części otwiera jej menu: rodzaj, nazwa, „Powtórz część” (drugi refren w sekundę), „Dodaj część po tej”, „Pokaż całą część”, „Usuń razem z taktami”. Krawędź części można przeciągać.",
          "<b>„Oznacz części według tekstu”.</b> Po imporcie MIDI zwykle nie ma części. Jeśli tekst ma tagi, edytor proponuje oznaczyć nuty według nich jednym przyciskiem: takty są dzielone według tagów tekstu po kolei."
        ],
        "tip": "Zwykle w nutach ACE Music: intro i bridge 4–16 taktów, zwrotka i refren 8–16."
      },
      "start": {
        "ways": [
          {
            "title": "Narysuj od zera",
            "text": "Wybierz tonację, tempo i metrum, a edytor zbuduje szkielet z tekstu: części według tagów [Verse] i [Chorus], odpowiednią liczbę taktów i zastępcze akordy. Zostaje tylko narysować ołówkiem melodię wokalu. Najlepszy sposób, gdy melodia jest w twojej głowie."
          },
          {
            "title": "Z piosenki…",
            "text": "Wybierz plik audio, a SheetSage2 zapisze jego melodię, akordy i części. Trwa to minutę lub dwie. Wymaga zainstalowanego YuE2: SheetSage2 działa w nim. Najlepiej działa na utworze z wyraźnym wokalem, bez chóru i szumu."
          },
          {
            "title": "Importuj MIDI",
            "text": "Upuść plik .mid z DAW, programu do notacji lub strony internetowej. W oknie wyboru wskaż, która partia ma być Wokalem, a która Instrumentem; perkusja i reszta są odrzucane, a z akordów brana jest górna nuta. „Dopasuj oktawę do głosu” przesuwa melodię do zakresu głosu. Pole tempa: transkrypcje często są zapisane w 120 BPM, choć piosenka jest szybsza lub wolniejsza — wpisz prawdziwe tempo, a nuty wylądują tam, gdzie brzmią."
          }
        ],
        "sparse": "W swoich nutach ACE Music pisze mniej więcej jedną nutę na sylabę. Jeśli transkrypcja MIDI ma znacznie mniej nut, niż tekst ma sylab (automatyczne transkrypcje często tak mają), słowom zabraknie nut. Sprawdzenie ostrzega o tym. Uzupełnij melodię w piano roll lub w widoku „Według słów” — albo weź nuty „Z piosenki…”.",
        "also": [
          "<b>Zagraj na pianinie</b> — na ekranowej lub klawiaturze MIDI: nuty zapisują się jedna po drugiej od kursora.",
          "<b>Wklej ABC</b> — jeśli melodia już istnieje jako ABC (menu Importuj).",
          "<b>Niech napisze ACE Music</b> — „Napisz nuty” na pustym ekranie Nut: model pisze same nuty, bez audio, z tekstu i stylu w formularzu.",
          "<b>Nuty wersji</b> — wersja ACE Music z nutami ma „Otwórz nuty”: otwierają się tylko do podglądu. „Zaśpiewaj według tych nut” bierze je do formularza. „Powtórz od taktu N” tworzy nową wersję: nuty do tego taktu zostają, model pisze resztę od nowa."
        ]
      },
      "checks": {
        "toc": "Sprawdzenie dla ACE Music",
        "title": "Sprawdzenie dla ACE Music",
        "rows": [
          {
            "check": "Brak tonacji lub tempa; ACE Music nie weźmie ich z nut…",
            "means": "ACE Music bierze tonację, metrum i tempo z nagłówka nut. Tonację czyta tylko jako dur lub moll, metrum jako liczby (4/4), tempo jak Q:1/4=95.",
            "fix": "Wybierz tonację i tempo na chipach u góry: edytor zapisze je we właściwy sposób."
          },
          {
            "check": "Takty bez akordu",
            "means": "W swoich nutach ACE Music wpisuje akord w każdym takcie.",
            "fix": "Naciśnij Napraw bez obaw: poprzedni akord przechodzi na puste takty."
          },
          {
            "check": "Wokal nie ma nut",
            "means": "Nie ma melodii dla głosu.",
            "fix": "Narysuj melodię ołówkiem albo użyj jednego z szybkich startów."
          },
          {
            "check": "Mniej nut niż sylab w tekście",
            "means": "W swoich nutach ACE Music pisze mniej więcej jedną nutę na sylabę, a tu słowom zabraknie nut.",
            "fix": "Uzupełnij nuty (w widoku „Według słów”, przycisk „dodaj”) albo użyj „Z piosenki…”."
          },
          {
            "check": "Nuty powyżej lub poniżej głosu",
            "means": "Trudne dla śpiewaka. W nutach ACE Music prawie wszystkie nuty wokalu leżą w tym zakresie.",
            "fix": "Najpierw sprawdź, czy wybrano właściwy głos, męski lub żeński. Potem naciśnij Napraw: melodia przesunie się o oktawy do zakresu."
          },
          {
            "check": "Sekcje nie zgadzają się z tekstem",
            "means": "Uwaga: w nutach jest więcej lub mniej części niż tagów w tekście. ACE Music sam układa linie, ale jakiejś części może zabraknąć taktów.",
            "fix": "Napraw dodaje brakujące części na końcu — potem sprawdź kolejność. Zbędne części usuń sam albo dopasuj tagi w tekście."
          },
          {
            "check": "Instrument gra razem z głosem",
            "means": "Uwaga, a nie błąd: w swoich nutach ACE Music rzadko pozwala instrumentowi grać nad głosem.",
            "fix": "Nic, jeśli to zamierzone. W przeciwnym razie wymaż nuty instrumentu w tych taktach."
          },
          {
            "check": "Piosenka według nut jest dłuższa niż 10 minut",
            "means": "ACE Music pisze piosenkę najwyżej 600-sekundową: wszystko po tym nie będzie słyszalne.",
            "fix": "Skróć piosenkę: usuń takty lub powtarzającą się część."
          }
        ]
      },
      "recipes": {
        "items": [
          {
            "title": "Chcę refren wyżej",
            "steps": [
              "Pokaż refren: kliknij część Refren → „Pokaż całą część”.",
              "Narzędziem Zaznacz narysuj ramkę wokół nut refrenu na ścieżce Wokal.",
              "Naciśnij ↑: każde naciśnięcie to półton w górę. 3–5 półtonów jest wyraźnie słychać; Shift + ↑ skacze o oktawę.",
              "Albo w widoku „Według słów”: przyciski „Linijka o stopień skali w górę” przy każdej linii refrenu.",
              "Spójrz na sprawdzenie: nuty nie powinny wychodzić poza zakres głosu."
            ]
          },
          {
            "title": "Piosenka nie podąża za nutami",
            "steps": [
              "Sprawdź wybór Melodii w formularzu: powinno być „Moja”, a nie „ACE Music wymyśla”.",
              "Otwórz sprawdzenie. Częste przyczyny to „Mniej nut niż sylab” i „Sekcje nie zgadzają się z tekstem”.",
              "Jedna nuta na sylabę: w widoku „Według słów” licznik każdej linii powinien się zgadzać.",
              "Zrób 2–3 wersje: model wciąż trochę improwizuje i jedna wersja zwykle jest bliższa."
            ]
          },
          {
            "title": "Melodia jest nudna",
            "steps": [
              "Podnieś refren o 3–5 półtonów nad zwrotkę — to sprawia, że „wzbija się”.",
              "Mieszaj długie i krótkie nuty: kilka krótkich, potem jedna długa na końcu linii.",
              "Dodaj skok: jedna nuta wyraźnie wyższa niż sąsiednie, na najważniejszym słowie.",
              "Powtórz dobrą frazę przez Ctrl+C i Ctrl+V. Powtórzenie sprawia, że melodia wpada w ucho.",
              "Zakończ linię na nucie tonacji (podświetlony wiersz) — fraza brzmi wtedy jak skończona."
            ]
          },
          {
            "title": "Słowa się nie mieszczą",
            "steps": [
              "Otwórz „Według słów”: zatłoczona linia pokazuje „brakuje nut”.",
              "Naciśnij „dodaj” — najdłuższe nuty zostaną podzielone.",
              "Albo podziel długie nuty sam narzędziem Cięcie (C).",
              "Jeśli linia nadal jest ściśnięta, daj jej więcej miejsca: przeciągnij krawędź części albo użyj „Dodaj część po tej”. Lub skróć linię tekstu."
            ]
          },
          {
            "title": "Chcę melodię innej piosenki",
            "steps": [
              "Masz plik audio — „Z piosenki…”: SheetSage2 zapisze melodię i akordy.",
              "Masz MIDI — „Importuj MIDI”: wskaż partię wokalną jako Wokal, włącz „Dopasuj oktawę do głosu” i wpisz prawdziwe tempo piosenki.",
              "To już wersja — „Otwórz nuty” przy wersji, potem „Zaśpiewaj według tych nut”.",
              "Albo „Cover utworu” w formularzu: nowa piosenka podąża za melodią i akordami utworu.",
              "Po imporcie: „Oznacz części według tekstu”, potem sprawdzenie.",
              "Twoje słowa prawdopodobnie ułożą się inaczej niż w oryginale — dopasuj je w widoku „Według słów”."
            ]
          }
        ]
      },
      "faq": {
        "items": [
          {
            "q": "Czy muszę czytać nuty?",
            "a": "Nie. Wystarczy słyszeć „wyżej — niżej” i „dłużej — krócej”. Włącz „Skalę”, a nie będzie fałszywych nut."
          },
          {
            "q": "Czy nuty są gdzieś zapisywane?",
            "a": "Tak, to nuty formularza: każda zmiana trafia prosto do formularza, a Ctrl+Z ją cofa. Nie ma osobnego zapisu — naciśnij „Utwórz z nut”, a ACE Music je weźmie."
          },
          {
            "q": "Jak długa będzie piosenka?",
            "a": "Tak długa jak jej takty plus kilka sekund na zakończenie. Przy tempie 95 w 4/4 takt trwa około 2,5 sekundy: 16 taktów to około 40 sekund, 64 takty około 2,7 minuty. ACE Music pisze najwyżej 10 minut."
          },
          {
            "q": "Dlaczego ACE Music nie zaśpiewał dokładnie moich nut?",
            "a": "Model podąża za nutami, ale nie jest syntezatorem: może ozdobić melodię lub przesunąć sylabę. Jeśli bardzo się różni, zobacz przepis „Piosenka nie podąża za nutami”."
          },
          {
            "q": "Czy muszę rysować perkusję i bas?",
            "a": "Nie. Tylko głos i, jeśli chcesz, linię instrumentu w intro i przerwach. Resztę ACE Music gra ze stylu."
          },
          {
            "q": "Czym jest tekst ABC w bocznym panelu?",
            "a": "Te same nuty zapisane literami — to dostaje ACE Music. Własne nuty pisze w tej samej postaci. Edytor zapisuje go sam; edytuj ręcznie tylko, jeśli znasz format."
          },
          {
            "q": "Jak posłuchać bez tworzenia piosenki?",
            "a": "Odtwarzaj (Space) gra nuty na pianinie. Metronom klika miary, Pętla powtarza zaznaczone takty."
          },
          {
            "q": "Czy mogę wziąć nuty gotowej wersji?",
            "a": "Tak: „Otwórz nuty” przy wersji otwiera je tylko do podglądu. „Zaśpiewaj według tych nut” bierze je do formularza, a wersja ACE Music ma też „Powtórz od taktu N”."
          }
        ]
      }
    }
  },
  "notesHead": {
    "createTip": "Włącza nuty dla następnej wersji i ją tworzy: {engine} śpiewa je ze stylem i słowami ze swojego formularza"
  },
  "notesWrite": {
    "unreachable": "Nie udało się zapisać nut: {engine} nie odpowiada. Sprawdź, czy silnik działa (przycisk w prawym górnym rogu), i spróbuj ponownie.",
    "failed": "Nie udało się zapisać nut.",
    "retry": "Spróbuj ponownie; jeśli znów się nie uda, zrestartuj silnik."
  },
  "notesAside": {
    "byCreate": "Nuty odłożone na bok: melodię napisze {engine}"
  }
}
