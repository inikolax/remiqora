// YuE2 melody ways, sing-again flows and the library picker (machine-translated from en); merged last, key by key.
export default {
  "yueGen": {
    "melody": {
      "byYue": "Skomponuje YuE2",
      "byYueHint": "Od razu piosenka, melodię wymyśla sam YuE2",
      "byYueKept": "Od razu piosenka, melodię wymyśla sam YuE2. Nuty zostają w formularzu",
      "writeTitle": "YuE2 pisze, ja poprawiam",
      "writeHint": "Najpierw nuty: za chwilę możesz je odsłuchać i poprawić, a dopiero potem piosenka jest śpiewana do nich",
      "mineLead": "YuE2 śpiewa twoją melodię",
      "writing": "YuE2 pisze nuty…",
      "yueNotes": "Nuty YuE2",
      "replaceConfirm": "Zastępuje nuty w formularzu. Kliknij ponownie",
      "writeAgain": "Napisz od nowa",
      "writtenStatus": "Nuty są gotowe: odsłuchaj je, popraw i naciśnij „{button}”",
      "fromFile": "Plik z dysku",
      "fromLibrary": "Utwór z biblioteki"
    },
    "help": {
      "melody": {
        "waysTitle": "Trzy sposoby",
        "ways": [
          "Skomponuje YuE2: od razu piosenka, melodię wymyśla sam YuE2.",
          "YuE2 pisze, ja poprawiam: najpierw tylko nuty. Otwierają się obok formularza, możesz je odsłuchać i poprawić, a „Stwórz muzykę” je zaśpiewa. Napisz od nowa daje inne nuty, Przywróć to, co było cofa do poprzednich.",
          "Moja: nuty z utworu (pliku z dysku lub utworu z biblioteki), z MIDI lub ABC, zagrane albo narysowane przez ciebie."
        ],
        "lead": "Melodię możesz zostawić YuE2, najpierw dostać jej nuty i je poprawić albo podać własną. Własną melodię trzyma zapis ABC: nuty zapisane jako tekst. Z zapisu w formacie, który tworzy aplikacja, piosenka wychodzi w tej samej tonacji, z tymi samymi śpiewanymi nutami i o tej samej długości: w naszym teście nuty zgadzały się w 93–99 %.",
        "sources": [
          "Z utworu: plik z dysku lub utwór z biblioteki (może być też stem wokalu); SheetSage2 zapisze jego melodię i akordy. Najlepiej działa na utworze z wyraźnym wokalem.",
          "Importuj MIDI — najwyższa partia staje się melodią, pozostałe kanały akompaniamentem i akordami, a tonacja jest wykrywana sama. Trzymaj melodię wokalu na osobnej ścieżce.",
          "Pianino — wybierz długość i naciskaj klawisze (na dole, po lewej od rolla, lub na klawiaturze MIDI): nuty następują po sobie.",
          "Z wersji utworu: Do MIDI w menu wersji albo zakładka Stemy i nuty w bibliotece, a potem Do zapisu YuE2. Wokal staje się melodią, bas i reszta akompaniamentem."
        ]
      }
    }
  },
  "score": {
    "empty": {
      "fromLibrary": "Z biblioteki"
    }
  },
  "library": {
    "pickTitle": "Utwór z biblioteki",
    "pick": "Wybierz"
  },
  "create": {
    "menu": {
      "resingMelody": "Zmień melodię i zaśpiewaj ponownie",
      "resingStyle": "Te same nuty, inny styl",
      "noNotes": "Ta wersja nie ma nut"
    },
    "resing": {
      "banner": "Nuty wersji {n} są otwarte, tekst i styl wróciły do formularza",
      "action": "Zaśpiewaj ponownie",
      "cancel": "Anuluj",
      "styleLine": "Nuty i tekst wersji {n} są w formularzu, wpisz nowy styl"
    }
  }
}
