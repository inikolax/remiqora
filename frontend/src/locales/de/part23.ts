// Machine-translated (de). Strings added or changed in the last redesign pass; the arrays are repeated whole because mergeParts replaces arrays.
export default {
  notInstalled: {
    download: "Das ist noch nicht auf diesem Computer. Du musst {size} herunterladen.",
    aceInstead: "Bis dahin kannst du den Song in ACE-Step machen",
    aceInsteadSound: "Bis dahin kannst du ein Instrumental in ACE-Step machen",
    openAce: "ACE-Step öffnen",
    modelsLink: "Alle Modelle und was schon heruntergeladen ist, findest du unter „Modelle“",
    yue2: {
      text: "YuE2 schreibt ganze Songs mit Gesang, kann einen Song um eine Melodie herum aufbauen (SheetSage2) und einen Titel in MIDI umwandeln."
    },
    demucs: {
      text: "Demucs zerlegt einen Titel in Gesang, Schlagzeug, Bass und Rest."
    },
    stableAudio: {
      text: "Stable Audio 3 macht Instrumentals und Soundeffekte und treibt im Editor Repaint, Fortsetzen und Cover an. Es braucht zwei Schritte: erst die Engine installieren, dann ein Modell herunterladen; für die drei Hauptmodelle ist eine Anmeldung bei Hugging Face nötig."
    }
  },
  idea: {
    promptTitleSound: "Beschreibung für {engine}",
    resetTitle: "Idee und Geschriebenes löschen, um neu anzufangen",
    byAssistant: "Lyrics und Stil schreibt der Assistent: Er hält sich an die Idee und schreibt die Lyrics in der gewählten Sprache.",
    byAssistantCpu: "Lyrics und Stil schreibt der Assistent. Eine Engine belegt die Grafikkarte, deshalb schreibt er auf dem Prozessor: Die Lyrics eines Songs dauern etwa eine Minute.",
    byAssistantInstrumental: "Die Beschreibung schreibt der Assistent nach deiner Idee.",
    byAssistantCpuInstrumental: "Die Beschreibung schreibt der Assistent. Eine Engine belegt die Grafikkarte, deshalb schreibt er auf dem Prozessor: Bei einem Instrumental dauert das etwa 10–20 s.",
    noWriter: "Es kann niemand schreiben: Starte ACE-Step oder lade das Modell des Assistenten herunter.",
    promptTitle: "Lyrics und Stil für {engine}",
    noWriterAssistant: "Den Text für diese Engine schreibt der Assistent, und sein Modell ist nicht heruntergeladen:",
    sa3Prompt: "Beschreibung für Stable Audio 3",
    guide: {
      steps: [
        {
          title: "Die Idee beschreiben",
          text: "Ein, zwei Sätze: worum es im Song geht, die Stimmung, wer singt, wo und wann. Für ein Instrumental: das Genre, die Instrumente und die Stimmung."
        },
        {
          title: "Art und Engine wählen",
          text: "Song mit Gesang, Instrumental oder Sound, dann ACE-Step, YuE2 oder Stable Audio 3. Eine Engine, die diese Art nicht macht, lässt sich nicht wählen; ein Sound ist immer Sache von Stable Audio."
        },
        {
          title: "Den Assistenten schreiben lassen",
          text: "Klicke auf „Lyrics und Stil schreiben“ („Stil schreiben“ für ein ACE-Step-Instrumental, „Beschreibung schreiben“ für einen Sound und für Stable Audio): Der Assistent schreibt den Prompt direkt unter den Satz und zeigt Phase, Prozent und den Text beim Wachsen. Du kannst ihn stoppen. Ohne den Assistenten überspringt ein Sound diesen Schritt: Der Button öffnet das Formular von Stable Audio mit dem Satz."
        },
        {
          title: "Den Prompt bearbeiten",
          text: "Tags, Lyrics, Tempo, Tonart und Länge lassen sich direkt in den Feldern ändern."
        },
        {
          title: "Erzeugen",
          text: "„Erzeugen“ legt die Varianten in die Warteschlange der Engine, die die Engine startet, wenn sie an der Reihe sind, und öffnet „Erstellen“: Die Varianten erscheinen in der Sitzungsliste, benannt nach der Idee."
        }
      ],
      after: [
        "Eine weitere Variante schreibt den Prompt aus derselben Idee neu.",
        "„Im Formular öffnen“ trägt den Prompt mit allen Einstellungen in das Formular der Engine auf der Seite „Erstellen“ ein.",
        "Die Idee und der Prompt bleiben, wenn du die Seite verlässt oder neu lädst. Nach „Erzeugen“ werden sie für die nächste Idee geleert; „Zurücksetzen“ leert sie von Hand.",
        "Auf der Seite „Erstellen“ sitzt dieselbe Idee in der Ideenzeile über dem YuE2-Formular und über „Eigene Lyrics“ von ACE-Step: „Lyrics und Stil schreiben“ trägt sie direkt ins Formular ein, und „Das Vorherige zurückholen“ stellt das Formular wieder her. Wo das Formular selbst eine Beschreibung verlangt („Aus einer Beschreibung“ bei ACE-Step, Stable Audio), sitzt der ✦-Button in der Ecke des Feldes und schreibt aus dem, was darin steht."
      ]
    }
  },
  home: {
    composeHere: "Lyrics und Stil für die gewählte Engine schreibt der Assistent; du kannst sie vor dem Erzeugen anpassen",
    composeSound: "Der Assistent schreibt eine Beschreibung des Klangs samt Länge, Stable Audio macht ihn",
    guide: "So funktioniert es"
  },
  create: {
    menu: {
      seed: "Seed"
    },
    stage: {
      starting: "{name} wird gestartet",
      loadingModel: "Das Modell wird geladen",
      loadingLora: "Die LoRA wird geladen",
      saving: "Wird gespeichert",
      firstStart: "Der erste Start dauert bis zu einigen Minuten",
      lastTook: "die letzte Variante dauerte {time}"
    },
    errors: {
      showRaw: "Was die Engine gemeldet hat",
      hideRaw: "Text der Engine ausblenden",
      toModels: "„Modelle“ öffnen",
      smartAppControl: {
        title: "Windows hat den Start der Engine nicht erlaubt",
        advice: "Windows hat eine unsignierte Datei der Engine blockiert (Fehler 4551). Meist liegt das an der „Intelligenten App-Steuerung“ (Smart App Control). Die Engine startet nur, wenn sie ausgeschaltet ist: „Windows-Sicherheit“ > „App- & Browsersteuerung“."
      },
      outOfMemory: {
        title: "Nicht genug Grafikkartenspeicher",
        advice: "Schließe andere Programme, die die Grafikkarte nutzen, und versuche es noch einmal: weniger Varianten, eine kürzere Länge oder die Qualität „Entwurf“."
      },
      notInstalled: {
        title: "{engine} ist nicht installiert",
        advice: "Du kannst es auf der Seite „Modelle“ installieren."
      },
      adapterMissing: {
        title: "Der Instrumental-Adapter ist nicht installiert",
        advice: "Installiere ihn auf der Seite „Modelle“ oder wähle „Mit Gesang“."
      },
      weightsMissing: {
        title: "Das Modell von Stable Audio 3 ist nicht heruntergeladen",
        advice: "Lade es auf der Seite „Modelle“ herunter."
      },
      startTimeout: {
        title: "Die Engine ist nicht rechtzeitig gestartet",
        advice: "Versuche es noch einmal. Wenn es wieder passiert, schicke den Text unter „Was die Engine gemeldet hat“ mit deiner Fehlermeldung mit."
      },
      startFailed: {
        title: "Die Engine ist nicht gestartet",
        advice: "Versuche es noch einmal. Wenn es wieder passiert, schicke den Text unter „Was die Engine gemeldet hat“ mit deiner Fehlermeldung mit."
      },
      startCancelled: {
        title: "Der Start der Engine wurde abgebrochen",
        advice: "Die Variante wurde nicht erzeugt. Du kannst sie neu erstellen."
      },
      engineStopped: {
        title: "Die Engine wurde beendet",
        advice: "Sie wurde angehalten oder hat sich von selbst geschlossen. Versuche es noch einmal: Die Engine startet neu."
      },
      engineRestarted: {
        title: "Die Engine wurde neu gestartet und die Variante ist verloren",
        advice: "Versuche es noch einmal."
      },
      noAudio: {
        title: "Die Engine hat keinen Klang geliefert",
        advice: "Versuche es noch einmal."
      },
      loraFailed: {
        title: "Die LoRA wurde nicht geladen",
        advice: "Versuche es noch einmal oder erstelle ohne die LoRA."
      },
      tooLongToContinue: {
        title: "Der Song ist zu lang, um ihn fortzusetzen",
        advice: "Eine kürzere Variante lässt sich fortsetzen."
      },
      cannotContinue: {
        title: "Diese Variante lässt sich nicht fortsetzen",
        advice: "Was die Engine zum Fortsetzen eines Songs braucht, wurde dafür nicht gespeichert. Erstelle eine neue Variante und setze diese fort."
      },
      trackGone: {
        title: "Die Variante, die fortgesetzt werden sollte, wurde gelöscht",
        advice: "Wähle eine andere Variante zum Fortsetzen."
      },
      internal: {
        title: "Ein Fehler in Remiqora",
        advice: "Versuche es noch einmal. Wenn es wieder passiert, schicke den Text unter „Was die Engine gemeldet hat“ mit deiner Fehlermeldung mit."
      },
      unknown: {
        title: "Die Engine hat einen Fehler gemeldet",
        advice: "Versuche es noch einmal."
      }
    },
    savedHint: {
      text: "Die Variante ist schon in der Bibliothek: Alles, was du machst, wird von selbst gespeichert. Der Stern fügt sie zu den Favoriten hinzu.",
      close: "Diesen Hinweis ausblenden"
    },
    emptyHint: "Fülle das Formular aus und drücke den großen Button darunter. Wenn die Engine nicht läuft, startet sie von selbst; der erste Start dauert bis zu einigen Minuten.",
    failed: "Das hat nicht geklappt. Drücke „Diese Einstellungen erneut verwenden“ und dann den großen Button unter dem Formular.",
    idea: {
      writeStyle: "Stil schreiben"
    }
  },
  header: {
    guide: {
      nextTitle: "Wie es weitergeht",
      glossaryTitle: "Begriffe, die dir hier begegnen",
      lead: "Remiqora ist ein KI-Musikstudio, das komplett auf diesem Computer läuft. Unten steht zuerst, wie du deinen ersten Song machst, dann, wo was zu finden ist.",
      map: {
        ace: "Schnelle Songs und Instrumentals aus einer Beschreibung oder deinen eigenen Lyrics; mit einem Referenztitel auch ein Cover, ein neu gemalter Abschnitt, eine ergänzte oder extrahierte Stimme, eine Vervollständigung.",
        idea: "Der einfachste Einstieg, gleich auf der Startseite: ein Satz und „Lyrics und Stil schreiben“, und ein lokales Sprachmodell schreibt den Prompt für die Engine. Bearbeite ihn und erzeuge den Titel."
      },
      gpu: [
        "Die Engines passen nicht gemeinsam auf die Grafikkarte, daher läuft immer nur eine. Eine Engine wählst du auf der Seite „Erstellen“ und startest sie mit dem Hauptbutton ihres Formulars: Solange sie gestoppt ist, heißt der Button „… starten und erzeugen“. Die laufende Engine wird dabei beendet.",
        "Der erste Start dauert einige Minuten, während das Modell in den Grafikspeicher geladen wird. Die Statustaste in der Kopfzeile zeigt die Engine auf der GPU und wie voll der Grafikspeicher ist; ein Klick zeigt, wer wie viel Speicher belegt, die Taste „Entladen“ und den Weg zu den Modellen.",
        "Das Entladen beendet eine laufende Erzeugung oder ein Training, deshalb fragt die Taste vorher nach."
      ],
      steps: [
        {
          title: "Eine Engine wählen",
          text: "Öffne „Erstellen“: Links sind die Engines, YuE2, ACE-Step und Stable Audio. Für einen ersten Song mit Gesang nimm YuE2. Solange sie gestoppt ist, heißt der Hauptbutton des Formulars „YuE2-3B starten und erzeugen“: Er startet die Engine von selbst. Der erste Start dauert einige Minuten."
        },
        {
          title: "Den Song beschreiben",
          text: "Gib im Formular die Lyrics und den Stil ein. Oder schreibe die Idee in einem Satz in die Zeile über dem Formular und drücke „Lyrics und Stil schreiben“: Der Assistent füllt die Felder aus. Wähle die Länge und die Zahl der Varianten und drücke den Hauptbutton."
        },
        {
          title: "Die Varianten anhören",
          text: "Die Varianten erscheinen in der Sitzung neben dem Formular (auf dem Handy darunter). Während du wartest, zeigt die Zeile der Variante, was gerade läuft: erst der Start der Engine, dann die Entstehung des Songs. Alles Erzeugte wird von selbst in der Bibliothek gespeichert."
        },
        {
          title: "In Stems zerlegen",
          text: "Gesang, Schlagzeug, Bass und Rest mit einem Klick: „In Stems zerlegen“ im Menü einer Variante, der Tab „Stems und Noten“ in der Bibliothek oder direkt im Editor."
        },
        {
          title: "Im Editor aufbauen",
          text: "Leg die Stems auf Spuren, ergänze Parts mit dem KI-Arrangeur, stelle die Effekte ein."
        },
        {
          title: "Exportieren",
          text: "Mische zu WAV oder MP3 ab, oder exportiere die Spuren mit einem Reaper-Projekt oder DAWproject."
        }
      ],
      tips: [
        "Du weißt nicht, wie du einen Stil beschreiben sollst? Starte auf der Startseite: Beschreibe die Musik in einem Satz, der Assistent schreibt den Prompt, und du bearbeitest ihn.",
        "Fast, aber nicht ganz? Einen Abschnitt neu zu malen geht oft schneller als eine neue Erzeugung.",
        "Der Referenztitel für ein Cover oder eine neue Stimme kann direkt aus der Bibliothek kommen.",
        "Jeder Bereich hat eine eigene Hilfe-Schaltfläche; der Editor hat außerdem eine separate Übersicht der Tastenkürzel.",
        "Der Editor speichert nicht automatisch: Klick auf „Speichern“, bevor du die Seite verlässt; vergisst du es, fragt der Editor nach."
      ],
      glossary: [
        {
          word: "Engine",
          text: "ein Modell, das das Audio erzeugt: YuE2-3B, ACE-Step 1.5 oder Stable Audio 3. Auf der Grafikkarte läuft jeweils eine Engine."
        },
        {
          word: "Variante",
          text: "eine Version eines Songs aus einem Druck auf den Hauptbutton des Formulars. Du kannst mehrere Varianten auf einmal anfordern und die beste behalten."
        },
        {
          word: "Stems",
          text: "die einzelnen Teile eines Titels: Gesang, Schlagzeug, Bass und der Rest."
        },
        {
          word: "Seed",
          text: "die Zahl, mit der der Zufall beginnt. Derselbe Seed mit denselben Einstellungen wiederholt eine Variante fast; der Würfel daneben gibt jeder Variante einen neuen."
        },
        {
          word: "Prompt",
          text: "der Text für die Engine: der Stil, Tags, die Lyrics oder die Beschreibung eines Klangs. Du kannst ihn selbst schreiben oder dem Assistenten überlassen."
        },
        {
          word: "LoRA",
          text: "eine kleine Erweiterung für ACE-Step, mit deinen eigenen Titeln trainiert, damit es in deren Stil klingt."
        },
        {
          word: "MIDI",
          text: "Noten ohne Klang, die Musikprogramme verstehen. Remiqora wandelt einen Titel oder einen Stem in MIDI um."
        },
        {
          word: "ABC",
          text: "Noten, als einfacher Text geschrieben. YuE2 und SheetSage2 speichern die Melodie so; füge sie mit „ABC einfügen“ in „Noten“ ein."
        },
        {
          word: "DAW",
          text: "ein Programm zum Aufnehmen und Mischen von Musik, zum Beispiel Reaper, Cubase oder Bitwig. Der Editor exportiert die Spuren dorthin."
        }
      ]
    },
    helpSections: {
      ace: {
        text: "Das Formular hat zwei Modi. „Aus einer Beschreibung“: Beschreibe die Musik in einfachen Worten, Lyrics und Stil schreibt das Modell. „Eigene Lyrics“: Lyrics mit Markern wie [Verse] / [Chorus] und der Stil als Tags; das Feld „Ohne Gesang“ über den Lyrics macht ein Instrumental. Unter dem Formular sind der Button „Referenztitel“ (Cover, Abschnitt neu malen, Stimme extrahieren, Stimme ergänzen, Komposition vervollständigen), „Länge“ und, wenn es mehrere Modelle gibt, das Modell; neben dem Hauptbutton 1, 2 oder 4 Varianten. In den „Einstellungen“ findest du den Seed, „Cover erstellen“ und die Feinabstimmung: „Einfach“ (Tempo, Tonart, Format und die LoRA) oder „Manuell“ (alle Parameter, die LoRA-Stärke und die Liste deiner LoRAs)."
      },
      yue: {
        text: "YuE2-3B schreibt einen ganzen Song, mit Gesang oder als Instrumental. Das Formular enthält die Lyrics, den Stil und zwei Buttons: „Melodie“ und „Länge“. „Melodie“ hat drei Wege: „YuE2 denkt sie sich aus“, gleich der Song, wobei das Feld „Melodie und Akkorde zuerst durchdenken“ bessere Ergebnisse gibt, aber etwas länger dauert; „YuE2 schreibt, ich korrigiere“, zuerst nur die Noten, zum Anhören und Korrigieren, bevor der Song danach gesungen wird; „Eigene“, deine eigenen Noten: „Aus einem Song“ (von der Festplatte oder aus der Bibliothek, SheetSage2 schreibt die Melodie auf), MIDI, „ABC einfügen“ oder „Zeichnen“. Wenn die Noten Akkorde haben, erscheint das Feld „Mit den Akkorden aus den Noten singen“. In den „Einstellungen“ findest du die Qualität, den Seed, „Cover erstellen“ und „Leistungseinstellungen“; unter „Manuell“ legt in der Gruppe „Melodie“ die Zeile „Plan“ den Plan direkt fest."
      },
      sa3: {
        text: "Stable Audio 3 macht in Sekunden instrumentale Musik und Soundeffekte, ohne Gesang. Wähle „Musik“ oder „Sound“ und fülle die „Beschreibung“ so aus, wie es eine Sample-Bibliothek tun würde: Genre, Instrumente, Stimmung, Tempo oder die Quelle eines Klangs und wie er entsteht. Englisch funktioniert am besten; „Beschreibung schreiben“ in der Ecke des Feldes schreibt sie aus jeder Sprache um. Darunter kannst du „Was vermieden werden soll“ ergänzen. Weiter unten sind der Button „Referenztitel“ (Cover, Bereich neu malen, Fortsetzen), „Länge“ und das Modell; neben dem Hauptbutton 1, 2 oder 4 Varianten. Dieselbe Engine bedient den KI-Arrangeur und die Samples im Editor, wo sie neu malt, fortsetzt und Covers macht, indem sie das Audio auf beiden Seiten des Bereichs anhört. Die Hauptgewichte sind gesperrt: Akzeptiere die Lizenz bei Hugging Face, speichere dein Token und lade ein Modell unter „Modelle und Einstellungen“ herunter."
      },
      notes: {
        text: "„Noten“ ist der Arbeitsbereich von YuE2: der Button „Noten“ unter YuE2 in der Leiste von „Erstellen“; er öffnet sich rechts anstelle der Sitzung. Er zeigt und bearbeitet die Melodie des Songs, mit den Worten unter den Noten. Du kannst die Noten zeichnen, auf dem Klavier spielen, von einem fertigen Titel abnehmen („Aus einem Song…“, SheetSage2), eine MIDI-Datei laden oder ABC einfügen. Änderungen gehen direkt ins Formular von YuE2, und die nächste Variante wird danach gesungen."
      },
      covers: {
        text: "Ein Cover zeichnet das Modell Z-Image Turbo auf diesem Computer. Hake „Cover erstellen“ in den „Einstellungen“ des Formulars an, und nach dem Song kommt ein Cover für alle Varianten; oder erstelle es später mit dem Button auf der Karte eines Titels in der Bibliothek, auch für mehrere ausgewählte Titel auf einmal. „Cover gestalten“ ändert die Beschreibung des Bildes und fügt eine Beschriftung mit dem Titel hinzu. Das Cover-Modell wird separat installiert: siehe „Modelle und Einstellungen“."
      },
      idea: {
        text: "Beschreibe auf der Startseite einen Song, ein Instrumental oder einen Sound in ein, zwei Sätzen und wähle die Engine; die Sprache der Lyrics und wer den Prompt schreibt, stehen unter „Mehr“. Bei „Lyrics und Stil schreiben“ („Stil schreiben“ bei einem ACE-Step-Instrumental) schreibt der Prompt-Assistent, ein lokales Qwen3.5-Modell, den Prompt im Format der Engine: Stil-Tags, Lyrics in Abschnitten, Tempo und Tonart. Bearbeite ihn, erzeuge oder öffne ihn im Formular der Engine. Bei einem Sound schreibt der Assistent eine Stable-Audio-Beschreibung; ohne das Modell des Assistenten geht der Satz unverändert in dessen Formular. Auf der Seite „Erstellen“ erledigt das die Ideenzeile über dem YuE2-Formular und über „Eigene Lyrics“ von ACE-Step, und im Modus „Aus einer Beschreibung“ von ACE-Step sowie bei Stable Audio ist es der ✦-Button im Feld. Modell und Gerät des Assistenten stellst du unter „Modelle und Einstellungen“ ein."
      }
    }
  },
  aceGen: {
    styleHint: "Englisch funktioniert am besten",
    styleHintFull: "Tags, durch Kommas getrennt, am besten auf Englisch: So versteht das Modell sie genauer.",
    refFile: "Datei des Referenztitels",
    refAudio: "Referenztitel",
    enterStyle: "Gib einen Stil an: ein paar Tags, durch Kommas getrennt, zum Beispiel synthwave, female vocal, 80s.",
    manual: {
      refTitle: "Referenztitel",
      noLmWithRef: "wird mit einem Referenztitel nicht verwendet",
      needRef: "mit einem Referenztitel"
    },
    help: {
      lyrics: {
        intro: "Schreibe oder füge die Worte des Songs ein. In der Ansicht „Blöcke“ ist jeder Teil des Songs ein eigener Block. Neue Teile fügst du mit den Buttons „+ Verse“, „+ Chorus“, „+ Bridge“ und „+ Outro“ unter dem Text hinzu, und den Namen eines Teils änderst du im Menü seines Blocks.",
        sectionsTitle: "Wofür welcher Teil gut ist",
        textTitle: "Die Ansicht „Text“",
        textIntro: "Die Ansicht „Text“ zeigt dasselbe als Tags in eckigen Klammern: Jedes Tag steht in einer eigenen Zeile vor seinem Teil. Hier kannst du auch Tags schreiben, die es im Menü nicht gibt.",
        sections: [
          "Eine Strophe erzählt die Geschichte. Jede Strophe hat ihre eigenen Worte.",
          "Der Refrain ist der Hauptgedanke des Songs. Er kehrt mehrmals wieder.",
          "Die Bridge ändert die Stimmung gegen Ende. Meist gibt es nur eine.",
          "Das Outro beendet den Song.",
          "Intro, Pre-Chorus und Interlude findest du im Menü des Blocks."
        ],
        tips: [
          "Wiederhole den Refrain jedes Mal Wort für Wort: So behält das Modell dafür im ganzen Titel eine Melodie.",
          "Kurze Zeilen (5–10 Silben) passen berechenbarer auf die Melodie als lange. Teile eine lange Zeile in zwei.",
          "Passe die Textmenge an die Länge an: Für 2 Minuten reichen meist 2 Strophen und 2 Refrains; für 3 Minuten oder mehr füge eine Bridge hinzu. Ein zu langer Text für eine kurze Länge wird vom Modell „zusammengequetscht“.",
          "Hake für einen rein instrumentalen Titel „Ohne Gesang“ an, statt Lyrics zu schreiben, die nur aus [Interlude] bestehen: Das ist zuverlässiger.",
          "Interpunktion (Kommas, Auslassungspunkte) beeinflusst Phrasierung und Pausen im Gesang — nutze sie bewusst, nicht nur nach den Rechtschreibregeln."
        ]
      },
      remix: {
        title: "Referenztitel",
        unavailable: "Welche Szenarien verfügbar sind, hängt vom gewählten Modell ab — nicht unterstützte Optionen sind im Formular ausgegraut. Probiere ein anderes Modell (mit dem Button „Modell“ unten im Formular oder in den „Einstellungen“), wenn du ein bestimmtes Szenario brauchst. Lade den Referenztitel in einem Format hoch, aus dem das Modell Audio lesen kann (wav/mp3/flac) — sehr lange Dateien (mehrere Minuten) können die Verarbeitung spürbar verlängern.",
        params: [
          "<b>Stärke der Erhaltung des Originals</b> (0–1): Näher an 0 ignoriert das Modell den Referenztitel größtenteils und erzeugt fast von Grund auf aus dem Stil; näher an 1 bleibt das Ergebnis sehr nah am Ausgangstitel und klingt wie eine leichte Neufassung. Für ein Cover in einem ganz anderen Genre nimm 0.3–0.5, für ein vorsichtiges Remaster 0.7–0.9.",
          "<b>Abschnittsgrenzen</b> (Repaint) werden in Sekunden ab dem Anfang des Referenztitels gezählt — das Ende muss größer als der Anfang sein und darf die Länge des hochgeladenen Titels nicht überschreiten; der Rest des Titels bleibt wie im Original, die Verbindung entsteht automatisch."
        ]
      }
    },
    assistNote: "So denkt sich ACE-Step die Lyrics beim Erstellen selbst aus. ✦ schreibt sie jetzt, unter „Eigene Lyrics“, damit du sie bearbeiten kannst.",
    assistTitle: "Der Assistent schreibt aus der Beschreibung Stil, Lyrics, Tempo und Tonart und öffnet sie unter „Eigene Lyrics“",
    simpleLabel: "Beschreibe die Musik"
  },
  yueGen: {
    shortSong: "Die Lyrics reichen für etwa {time}. Füge Zeilen hinzu oder lege die Länge fest.",
    shortSongLines: "Die Lyrics sind kurz, also wird auch der Song kurz. Füge Zeilen hinzu oder lege die Länge fest.",
    shortSongLength: "Länge wählen",
    stylePlaceholder: "German, synthwave, female vocal, melancholic, 80s",
    styleHint: "auf Englisch, zuerst die Sprache des Songs",
    styleHintFull: "Tags, durch Kommas getrennt, auf Englisch. Das erste Tag ist die Sprache des Songs: English, Russian, Spanish…",
    styleNonLatin: "{engine} versteht Stil-Tags auf Englisch. Wenn du nicht sicher bist, wie du den Stil nennen sollst, schreibe die Idee in einem Satz in die Zeile über dem Formular: Der Assistent wählt die Tags aus.",
    enterStyle: "Gib einen Stil an: ein paar Tags, durch Kommas getrennt, zuerst die Sprache des Songs. Zum Beispiel: English, pop, female vocal.",
    qualityHints: {
      draft: "Zum Ausprobieren von Ideen: Der Klang ist etwas schlichter, dafür braucht die Grafikkarte weniger Speicher. Dauert etwa so lange wie „Normal“.",
      normal: "Guter Klang in der üblichen Zeit. Passt fast immer.",
      final: "Für einen fertigen Titel: sauberer Klang, näher am Stil; jede Variante dauert etwas länger und die Grafikkarte braucht mehr Speicher. Mache 2–3 Varianten und behalte die beste."
    },
    help: {
      lyrics: {
        intro: "Schreibe oder füge die Worte des Songs ein. In der Ansicht „Blöcke“ ist jeder Teil des Songs ein eigener Block. Neue Teile fügst du mit den Buttons „+ Verse“, „+ Chorus“, „+ Bridge“ und „+ Outro“ unter dem Text hinzu, und den Namen eines Teils änderst du im Menü seines Blocks.",
        sectionsTitle: "Wofür welcher Teil gut ist",
        textTitle: "Die Ansicht „Text“",
        textIntro: "Die Ansicht „Text“ zeigt dasselbe als Tags in eckigen Klammern: Jedes Tag steht in einer eigenen Zeile vor seinem Teil.",
        sections: [
          "Eine Strophe erzählt die Geschichte. Jede Strophe hat ihre eigenen Worte.",
          "Der Refrain ist der Hauptgedanke des Songs. Er kehrt mehrmals wieder.",
          "Die Bridge ändert die Stimmung gegen Ende. Meist gibt es nur eine.",
          "Das Outro beendet den Song.",
          "Intro und Pre-Chorus findest du im Menü des Blocks."
        ],
        tips: [
          "Wiederhole den Refrain jedes Mal Wort für Wort: So behält YuE2 dafür eine Melodie.",
          "Kurze Zeilen passen besser auf die Melodie als lange. Teile eine lange Zeile in zwei.",
          "Wenn der Song nach deinen Noten gesungen wird, sollte der Rhythmus der Zeilen ungefähr zu den Noten passen: eine Note für jede Silbe. Sonst muss YuE2 die Worte dehnen oder stauchen, damit sie zur Melodie passen."
        ]
      }
    }
  },
  sa3Gen: {
    assistNote: "Jede Sprache geht: ✦ schreibt es auf Englisch um, so versteht es Stable Audio am besten.",
    promptHint: "Englisch funktioniert am besten; „Beschreibung schreiben“ schreibt sie aus jeder Sprache um. Nenne Genre, Instrumente, Stimmung und Tempo; bei einem Sound seine Quelle, wie er entsteht und den Raum.",
    lengthFromRef: "Die Länge bestimmt der Referenztitel:",
    manual: {
      textOnly: "nur ohne Referenztitel",
      fromRef: "vom Referenztitel bestimmt"
    },
    ref: {
      toggle: "Referenztitel",
      needRef: "Wähle zuerst einen Referenztitel.",
      help: {
        title: "Referenztitel"
      }
    }
  }
}
