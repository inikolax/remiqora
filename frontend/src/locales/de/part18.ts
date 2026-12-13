// New and changed strings for the engine forms: Reference pill, Fine tuning, start line, help texts (machine-translated from en); merged last, key by key.
export default {
  "create": {
    "startsLine": "Die erste Variante nach dem Start dauert länger.",
    "startsLineOther": "{other} wird beendet; die erste Variante dauert länger."
  },
  "sa3Gen": {
    "lengthByRef": "vom Titel",
    "descLabel": "Beschreibung",
    "englishBest": "Englisch funktioniert am besten",
    "negativeHide": "Feld „Was vermieden werden soll“ ausblenden",
    "negativeOff": "Gerade ohne Wirkung: Es wirkt, wenn „Nähe zur Beschreibung“ in den Einstellungen nicht 1 ist.",
    "tuningTitle": "Feinabstimmung",
    "qualityHint": "Zeichenschritte: je mehr, desto länger dauert eine Variante.",
    "ref": {
      "pill": "Referenz",
      "pillNone": "keine",
      "pillEmpty": "nicht gewählt"
    }
  },
  "aceGen": {
    "modeOwn": "Eigene Lyrics",
    "modelNote": "Turbo braucht 8 Schritte. Die anderen Modelle brauchen länger; einen Teil entfernen oder hinzufügen klappt nicht bei allen, und Aufgaben, die ein Modell nicht kann, sind unter „Referenz“ ausgegraut.",
    "noLmBaseNote": "Base und SFT stützen sich für sauberen Gesang auf dieses Modell: In diesem Modus kann die Stimme verrauscht und entfernt klingen. Für Gesang wechsle zu „Eigene Lyrics“ und schreibe die Lyrics, oder wähle Turbo.",
    "refPill": "Referenz",
    "refPillNone": "keine",
    "lengthOwn": "Eigene Länge gerade: {v}. Sie wird mit dem Regler in den Einstellungen unter „Manuell“ gesetzt.",
    "tuningTitle": "Feinabstimmung",
    "help": {
      "style": {
        "tips": [
          "Optimal sind 5–9 Tags: Bei weniger füllt das Modell die Lücken selbst, und das Ergebnis wird weniger vorhersehbar; bei mehr geraten Tags in Konflikt miteinander.",
          "Setze Genre und Stimmung an den Anfang — sie prägen den Gesamtcharakter des Titels mehr als die übrigen Tags.",
          "Mische keine widersprüchlichen Tags in einer Kategorie (z. B. „aggressive“ und „dreamy“ zugleich) — das Modell ignoriert eines davon, oder das Ergebnis wird verwaschen.",
          "Schreibe Tags besser auf Englisch — die Trainingsdaten sind überwiegend englisch, daher ist die Genauigkeit höher, auch wenn die Lyrics auf Deutsch sind.",
          "Ein in den Einstellungen gesetztes Tempo (unter „Einfach“ oder als genaue Zahl unter „Manuell“) ist zuverlässiger als ein Text-Tag wie „120 bpm“ im Stil: Nutze es, wenn das Tempo wichtig ist."
        ]
      },
      "remix": {
        "unavailable": "Welche Szenarien verfügbar sind, hängt vom gewählten Modell ab — nicht unterstützte Optionen im Formular sind ausgegraut. Probiere ein anderes Modell (mit der Schaltfläche „Modell“ unten im Formular oder in den Einstellungen), wenn du ein bestimmtes Szenario brauchst. Lade die Referenzdatei in einem Format hoch, aus dem das Modell Audio extrahieren kann (wav/mp3/flac) — sehr lange Dateien (mehrere Minuten) können die Verarbeitungszeit spürbar erhöhen."
      },
      "advanced": {
        "rows": [
          {
            "param": "Einfach und Manuell",
            "what": "„Einfach“ hat ein paar schlichte Auswahlen: Dekodierschritte (nicht bei Turbo), Länge, Tempo (langsam 80, mittel 110, schnell 140), Tongeschlecht (Dur oder Moll) und Format. „Manuell“ hat jeden Parameter in Gruppen, und die Konsole zeigt alle auf einmal."
          },
          {
            "param": "Format",
            "what": "Das Format der Ausgabedatei. mp3 ist kompakter und fürs Hören ausreichend; wav und flac sind verlustfrei, aber 5–10 Mal größer."
          },
          {
            "param": "Tempo, Tonart, Taktart",
            "what": "Ausdrückliche musikalische Parameter. Auf Auto entnimmt sie das Modell dem Stiltext; setze sie nur von Hand, wenn es auf Genauigkeit ankommt (etwa zum Mischen mit anderen Titeln). Die Taktart ist 2/4, 3/4, 4/4 oder 6/8. Bei einer Beschreibung wählt das Modell sie selbst: Ein hier gesetztes Tempo oder eine Tonart geht als Wunsch an das Modell, die Taktart bleibt ihm überlassen."
          },
          {
            "param": "Gesangssprache",
            "what": "Die Sprache, in der gesungen wird. Auf Auto wird sie aus den Lyrics entnommen, was bei kurzen oder mehrdeutigen Lyrics danebengehen kann: Setze sie, wenn der Gesang in der falschen Sprache kommt. Eine von Hand gewählte Sprache bleibt erhalten, das Sprachmodell ersetzt sie nicht."
          },
          {
            "param": "Dekodierschritte",
            "what": "Die Anzahl der Diffusionsschritte. Mehr kann saubereres Audio bedeuten, aber langsamere Erzeugung; ab einem Punkt ist der Gewinn kaum zu hören. Turbo nimmt 1 bis 8 (standardmäßig 8), SFT-Modelle 50, Base-Modelle 32. Unter „Einfach“ verdoppelt „Mehr“ die übliche Zahl."
          },
          {
            "param": "Nähe zum Stil",
            "what": "Die Guidance-Skala: wie streng das Modell deiner Beschreibung folgt. Höher folgt den Stil-Tags genauer, aber sehr hohe Werte machen den Klang schroff und voller Artefakte; niedriger ist natürlicher, aber weniger vorhersehbar. Turbo nutzt sie nicht. Der Standard ist 7, ein sinnvoller Bereich ist meist 3 bis 12."
          },
          {
            "param": "Seed",
            "what": "Die erste Zeile der Einstellungen. Bei gedrücktem Würfel bekommt jede Variante einen neuen zufälligen Seed. Eine Zahl mit sonst gleichen Einstellungen wiederholt das Ergebnis fast: praktisch, um ein Stil-Tag zu ändern und zu vergleichen."
          },
          {
            "param": "Modell",
            "what": "Turbo ist schneller auf Kosten der Qualität und kann nicht jede Referenz-Aufgabe; Base und SFT sind langsamer, aber genauer und flexibler. Das Modell wählst du mit der Schaltfläche „Modell“ unten im Formular oder unter „Manuell“."
          },
          {
            "param": "LoRA",
            "what": "Eine feinabgestimmte Ergänzung über dem Modell, etwa für ein bestimmtes Stimmtimbre oder ein Subgenre. Ihre Stärke (0 bis 1) legt fest, wie stark sie das Ergebnis beeinflusst: 1 ist die volle Wirkung, die der Autor des Adapters beabsichtigt hat, niedriger mischt sie sanfter ein. Adapter fügst du unter „Meine LoRAs“ unter „Manuell“ hinzu, mit einem Namen und einem Ordner."
          }
        ]
      }
    }
  }
}
