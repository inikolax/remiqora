// Machine-translated (de). Strings added with the two melody boxes (Think the melody first / Sing with the chords) and the
// changed texts of the melody plan; the arrays are repeated whole because mergeParts replaces arrays.
export default {
  yueGen: {
    manual: {
      groups: {
        melody: {
          title: "Melodie",
          sub: "wie das Modell der Melodie folgt"
        },
        score: {
          sub: "wie YuE2 die Noten selbst schreibt"
        }
      },
      params: {
        cot: "Plan"
      },
      planAuto: "Auto",
      planAutoHint: "Auto: jetzt „{plan}“, weil {reason}",
      planWhy: {
        chords: "der Song nach Noten mit Akkorden gesungen wird",
        chordsOff: "der Song nach Noten gesungen wird, deren Akkorde ausgeschaltet sind",
        noChords: "die Noten keine Akkorde haben",
        yue: "YuE2 selbst komponiert",
        think: "YuE2 sich die Melodie zuerst durchdenkt"
      },
      planInstrumental: "Ein Instrumental entsteht immer mit „Melodie und Akkorde“"
    },
    melody: {
      think: "Melodie und Akkorde zuerst durchdenken",
      thinkHint: "Besser, etwas langsamer",
      writesBoth: "Schreibt Melodie und Akkorde",
      singChords: "Mit den Akkorden aus den Noten singen",
      singChordsOn: "Die Akkorde aus den Noten gehen in die Begleitung ein",
      singChordsOff: "YuE2 erfindet die Begleitung selbst",
      noChords: "Die Noten haben keine Akkorde: YuE2 erfindet die Begleitung selbst",
      planManual: "Von Hand in den Leistungseinstellungen gesetzt: „{plan}“",
      planAuto: "Zurück zu „Auto“"
    },
    help: {
      cot: {
        lead: "Der Plan ist das, was YuE2 vor dem Klang schreibt: die Melodie und mit ihr die Akkorde. Meist wählt ihn das Formular für dich anhand von zwei Fragen im Melodie-Bereich: „Melodie und Akkorde zuerst durchdenken“, wenn YuE2 selbst komponiert, und „Mit den Akkorden aus den Noten singen“, wenn das Formular Noten hat. Willst du den Plan selbst setzen, nutze die Zeile „Plan“ unter Einstellungen → Leistungseinstellungen → Manuell; standardmäßig steht sie auf Auto.",
        whereHeader: "So bekommst du ihn",
        offWhere: "YuE2 denkt ihn sich aus, mit ausgeschaltetem „Melodie und Akkorde zuerst durchdenken“.",
        melodyWhere: "Noten im Formular mit ausgeschaltetem „Mit den Akkorden aus den Noten singen“ (oder Noten ohne Akkorde). Ohne Noten nur über die Zeile „Plan“ im Modus „Manuell“.",
        fullWhere: "YuE2 denkt ihn sich aus, mit eingeschaltetem „Melodie und Akkorde zuerst durchdenken“, oder Noten mit Akkorden und eingeschaltetem „Mit den Akkorden aus den Noten singen“. Immer bei einem Instrumental."
      },
      advanced: {
        fieldsLead: "Unter jedem Feld steht eine Skala typischer Werte: Die Markierung darüber ist der Standard fürs Audio, die darunter der für die Partitur (nur wenn YuE2 die Noten vor dem Song selbst schreibt: mit eingeschaltetem „Melodie und Akkorde zuerst durchdenken“ oder bei „YuE2 schreibt, ich korrigiere“). Eine Partitur braucht Strenge, Audio braucht Leben, daher die unterschiedlichen Standards.",
        fixes: [
          {
            id: "cutoff",
            problem: "Titel bricht vor dem Ende der Lyrics ab",
            fix: "Nicht länger als: 12000 Tokens, eine Längenobergrenze von etwa 8 statt 6 Minuten."
          },
          {
            id: "offbrief",
            problem: "Klang passt nicht zu den Tags",
            fix: "Nähe zum Stil: 1,2, damit das Modell der Beschreibung strenger folgt. Hilft das nicht, liegt es an den Tags selbst."
          },
          {
            id: "loop",
            problem: "Eine Phrase läuft immer wieder im Kreis",
            fix: "Wiederholungsstrafe 1,3 und Wiederholungsgedächtnis 80: eine stärkere Strafe für Wiederholungen und ein längeres Gedächtnis dafür."
          },
          {
            id: "offkey",
            problem: "Falsche Töne, Brüche in der Stimme, Rauschen",
            fix: "Wagemut 0,85 und 32 Dekodierschritte: weniger Wagemut, mehr Durchläufe beim Rendern des Audios."
          },
          {
            id: "melody",
            problem: "Melodie ist unzusammenhängend",
            fix: "Wenn YuE2 ohne Plan komponiert, wird „Melodie und Akkorde zuerst durchdenken“ eingeschaltet, und „Partitur“ geht auf „Vorsichtiger“ (Partitur-Wagemut 0,55), sodass die Partitur behutsamer geschrieben wird. Oder nimm eine Melodie aus einem Song („Melodie“, dann „Eigene“): Dann singt YuE2 nach fertigen Noten."
          },
          {
            id: "same",
            problem: "Alle Varianten klingen gleich",
            fix: "Schaltet den zufälligen Seed ein. Reicht das nicht, Wagemut 1,1."
          },
          {
            id: "final",
            problem: "Ich will das finale Rendering",
            fix: "Qualität: Final, das Modell bf16 (wenn heruntergeladen), 32 Schritte und Nähe zum Stil 1,2. Erstelle 2–3 Varianten und behalte die beste."
          }
        ]
      },
      style: {
        tips: [
          "Optimal sind 5–8 Tags — mehr geraten in Konflikt, weniger ergibt ein weniger vorhersehbares Ergebnis.",
          "Schreibe die Tags auf Englisch, beginne aber mit der Sprache des Songs (Russian, English, Spanish…): Die eigenen Beispiele der Engine tun das alle, und die Ideen-Abläufe fügen es für dich hinzu.",
          "Wenn der Song nach Noten gesungen wird, zählt der Stil weiterhin: Er legt Klangfarbe und Arrangement fest, während die Melodie aus der ABC-Partitur kommt."
        ]
      },
      lyrics: {
        tips: [
          "Wenn der Song nach Noten gesungen wird, sollte der Rhythmus der Zeilen grob zur ABC-Partitur passen (Silben pro Takt); sonst muss das Modell die Wörter dehnen oder stauchen, damit sie zur Melodie passen.",
          "Kurze Zeilen passen berechenbarer zur Melodie als lange.",
          "Wiederhole den Refrain wortgleich in jedem [Chorus] — das hält dafür im ganzen Titel dieselbe Melodielinie bei."
        ]
      },
      melody: {
        tips: [
          "Eine Note pro Silbe: Eine Zeile mit 8 Silben braucht etwa 8 Noten.",
          "Der Song ist so lang wie die Noten: 8 Takte im 4/4-Takt bei 100 BPM sind etwa 20 Sekunden.",
          "„Mit den Akkorden aus den Noten singen“ (im Melodie-Bereich und in den Noten): eingeschaltet nimmt YuE2 Melodie und Akkorde aus den Noten; ausgeschaltet behält es deine Melodie und erfindet die Begleitung selbst.",
          "Eine Tonart oder ein Tempo im Stil bewirkt nichts: Sie kommen aus den Noten.",
          "Bearbeite den ABC-Text nur von Hand, wenn du das Format kennst: Das Modell liest am besten das Layout, das die App schreibt (Stimmen Vocal und Ins)."
        ]
      }
    },
    scoreGivenNote: "Der Song wird nach den Noten im Formular gesungen, daher bewirkt das Partitur-Sampling nichts und wird nicht gesendet."
  },
  score: {
    chords: {
      sing: "Mit den Akkorden aus den Noten singen",
      singOnTip: "Die Akkorde aus den Noten gehen in die Begleitung ein",
      singOffTip: "YuE2 erfindet die Begleitung selbst",
      singLockedTip: "Der Plan ist im Formular von Hand gesetzt: Einstellungen, Modus „Manuell“, Zeile „Plan“. Damit dieses Kästchen entscheidet, stelle ihn dort wieder auf Auto.",
      backToAuto: "Zurück zu Auto",
      notSungHint: "YuE2 nutzt diese Akkorde jetzt nicht und erfindet die Begleitung selbst. Das Kästchen „Mit den Akkorden aus den Noten singen“ schaltet sie ein."
    }
  },
  notesHelp: {
    sections: {
      what: {
        choiceTitle: "Zwei Kästchen im Formular",
        choice: [
          "<b>„Melodie und Akkorde zuerst durchdenken“</b> — unter „YuE2 denkt sie sich aus“, wenn es keine Noten gibt. Angehakt: YuE2 skizziert zuerst eine Melodie mit Akkorden und singt danach — bessere Qualität, etwas langsamer. Nicht angehakt: der Song sofort, YuE2 erfindet die Melodie unterwegs.",
          "<b>„Mit den Akkorden aus den Noten singen“</b> — wenn der Song nach Noten gesungen wird, deinen eigenen oder von YuE2 geschriebenen. Es sitzt im Melodie-Bereich des Formulars und hier am Ende der Akkordzeile; es ist ein und dasselbe Kästchen: Hakst du es hier ab, ist es auch im Formular abgehakt. Angehakt: Die Akkorde aus den Noten gehen in die Begleitung ein. Nicht angehakt: YuE2 singt deine Melodie und erfindet die Begleitung selbst. Haben die Noten keine Akkorde, wird das Kästchen nicht angezeigt."
        ],
        expertTitle: "Für Profis: die drei Melodiepläne",
        expertIntro: "Hinter den Kästchen steht der „Melodieplan“. Du kannst ihn auch von Hand wählen: Einstellungen, Modus „Manuell“, Zeile „Plan“. Standardmäßig steht er auf Auto, dann wählen die Kästchen den Plan. Ein von Hand gewählter Plan hat Vorrang: Die Kästchen bleiben stehen, lassen sich aber nicht ändern, bis du die Zeile wieder auf Auto stellst. Der aktuelle Plan ist in der Tabelle markiert.",
        plans: [
          {
            name: "Kein Plan",
            text: "Erfindet Melodie und Begleitung selbst und geht direkt zum Audio.",
            when: "Wenn es keine Noten gibt und du nur Ideen hören willst: Das ist „Melodie und Akkorde zuerst durchdenken“ nicht angehakt. Für Noten gilt das nicht — sie werden immer mindestens mit „Einer Melodie folgen“ gesungen."
          },
          {
            name: "Einer Melodie folgen",
            text: "Singt deine Melodie und erfindet die Begleitung selbst. Deine Akkorde werden nicht genutzt.",
            when: "Wenn du die Stimme gezeichnet hast und YuE2 die Begleitung erfinden soll: Das ist „Mit den Akkorden aus den Noten singen“ nicht angehakt."
          },
          {
            name: "Melodie und Akkorde",
            text: "Nimmt sowohl deine Melodie als auch deine Akkorde. Ohne Noten schreibt es zuerst selbst eine Melodie mit Akkorden.",
            when: "Wenn du Akkorde gewählt hast und genau diese Harmonie willst: Das ist „Mit den Akkorden aus den Noten singen“ angehakt (oder „Melodie und Akkorde zuerst durchdenken“, wenn es keine Noten gibt)."
          }
        ]
      },
      chords: {
        singNote: "Ob YuE2 deine Akkorde nutzt, entscheidet das Kästchen „Mit den Akkorden aus den Noten singen“ — am Ende der Akkordzeile und im Melodie-Bereich des Formulars. Ist es nicht angehakt, wählt das Modell die Begleitung selbst, die Akkordzeile wird blass, und deine Akkorde bleiben ein Hinweis für dich; bearbeiten kannst du sie trotzdem."
      }
    }
  }
}
