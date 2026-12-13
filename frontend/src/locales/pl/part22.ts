// Machine-translated (pl). Strings added with the two melody boxes (Think the melody first / Sing with the chords) and the
// changed texts of the melody plan; the arrays are repeated whole because mergeParts replaces arrays.
export default {
  yueGen: {
    manual: {
      groups: {
        melody: {
          title: "Melodia",
          sub: "jak model podąża za melodią"
        },
        score: {
          sub: "jak YuE2 sam pisze nuty"
        }
      },
      params: {
        cot: "Plan"
      },
      planAuto: "Auto",
      planAutoHint: "Auto: teraz „{plan}”, ponieważ {reason}",
      planWhy: {
        chords: "piosenka jest śpiewana do nut z akordami",
        chordsOff: "piosenka jest śpiewana do nut, których akordy są wyłączone",
        noChords: "nuty nie mają akordów",
        yue: "YuE2 komponuje sam",
        think: "YuE2 najpierw obmyśla melodię"
      },
      planInstrumental: "Utwór instrumentalny zawsze powstaje z planem „Melodia i akordy”"
    },
    melody: {
      think: "Najpierw obmyśl melodię i akordy",
      thinkHint: "Lepiej, nieco wolniej",
      writesBoth: "Pisze melodię i akordy",
      singChords: "Śpiewaj z akordami z nut",
      singChordsOn: "Akordy z nut trafiają do akompaniamentu",
      singChordsOff: "YuE2 sam wymyśla akompaniament",
      noChords: "Nuty nie mają akordów: YuE2 sam wymyśla akompaniament",
      planManual: "Ustawiono ręcznie w Ustawieniach wydajności: „{plan}”",
      planAuto: "Wróć do „Auto”"
    },
    help: {
      cot: {
        lead: "Plan to to, co YuE2 pisze przed dźwiękiem: melodia, a z nią akordy. Zwykle formularz wybiera go za Ciebie na podstawie dwóch pytań w panelu Melodia: „Najpierw obmyśl melodię i akordy”, gdy YuE2 komponuje sam, oraz „Śpiewaj z akordami z nut”, gdy formularz zawiera nuty. Aby ustawić plan samodzielnie, użyj wiersza „Plan” w Ustawienia → Ustawienia wydajności → Ręczny; domyślnie jest na Auto.",
        whereHeader: "Jak to uzyskać",
        offWhere: "Wymyśla YuE2, przy wyłączonym „Najpierw obmyśl melodię i akordy”.",
        melodyWhere: "Nuty w formularzu przy wyłączonym „Śpiewaj z akordami z nut” (albo nuty bez akordów). Bez nut tylko przez wiersz „Plan” w trybie Ręcznym.",
        fullWhere: "Wymyśla YuE2 przy włączonym „Najpierw obmyśl melodię i akordy” albo nuty z akordami przy włączonym „Śpiewaj z akordami z nut”. Zawsze dla utworu instrumentalnego."
      },
      advanced: {
        fieldsLead: "Pod każdym polem jest skala typowych wartości: znacznik nad nią to wartość domyślna dla audio, znacznik pod nią dla zapisu (tylko gdy YuE2 sam pisze nuty przed piosenką: przy włączonym „Najpierw obmyśl melodię i akordy” albo w „YuE2 pisze, ja poprawiam”). Zapis wymaga rygoru, audio wymaga życia, stąd różne wartości domyślne.",
        fixes: [
          {
            id: "cutoff",
            problem: "Utwór urywa się przed końcem tekstu",
            fix: "Nie dłużej niż: 12000 tokenów, górna granica długości około 8 minut zamiast 6."
          },
          {
            id: "offbrief",
            problem: "Brzmienie nie pasuje do tagów",
            fix: "Zgodność ze stylem: 1.2, aby model ściślej trzymał się opisu. Jeśli to nie pomaga, problemem są same tagi."
          },
          {
            id: "loop",
            problem: "Jedna fraza kręci się w kółko",
            fix: "Kara za powtórzenia 1.3 i Pamięć powtórzeń 80: mocniejsza kara za powtórzenia i dłuższa pamięć o nich."
          },
          {
            id: "offkey",
            problem: "Fałszywe nuty, załamania głosu, szum",
            fix: "Śmiałość 0.85 i 32 kroki dekodowania: mniej śmiałości, więcej przejść przy rysowaniu audio."
          },
          {
            id: "melody",
            problem: "Melodia jest niespójna",
            fix: "Jeśli YuE2 komponuje bez planu, włącza się „Najpierw obmyśl melodię i akordy”, a Zapis przechodzi na Ostrożniej (Śmiałość zapisu 0.55), więc zapis jest pisany ostrożniej. Albo weź melodię z utworu („Melodia”, potem „Moja”): wtedy YuE2 śpiewa do gotowych nut."
          },
          {
            id: "same",
            problem: "Wszystkie wersje brzmią podobnie",
            fix: "Włącza losowy seed. Jeśli to za mało, Śmiałość 1.1."
          },
          {
            id: "final",
            problem: "Chcę finalny render",
            fix: "Jakość: Finalna, model bf16 (jeśli pobrany), 32 kroki i zgodność ze stylem 1.2. Zrób 2–3 wersje i zostaw najlepszą."
          }
        ]
      },
      style: {
        tips: [
          "Optymalnie jest 5–8 tagów: więcej zaczyna kolidować, mniej daje mniej przewidywalny wynik.",
          "Pisz tagi po angielsku, ale zacznij od języka piosenki (Russian, English, Spanish…): robią tak wszystkie przykłady samego silnika, a przepływy pomysłu dodają to za Ciebie.",
          "Gdy piosenka jest śpiewana do nut, styl nadal się liczy: ustala barwę i aranżację, a melodia pochodzi z zapisu ABC."
        ]
      },
      lyrics: {
        tips: [
          "Gdy piosenka jest śpiewana do nut, rytm wersów powinien z grubsza odpowiadać zapisowi ABC (sylaby na takt); inaczej model musi rozciągać lub ściskać słowa, żeby pasowały do melodii.",
          "Krótkie wersy wpadają w melodię bardziej przewidywalnie niż długie.",
          "Powtarzaj refren słowo w słowo w każdym [Chorus]: dzięki temu zachowuje tę samą linię melodyczną w całym utworze."
        ]
      },
      melody: {
        tips: [
          "Jedna nuta na sylabę: wers z 8 sylabami potrzebuje około 8 nut.",
          "Piosenka trwa tyle, ile nuty: 8 taktów 4/4 przy 100 BPM to około 20 sekund.",
          "„Śpiewaj z akordami z nut” (w panelu Melodia i w Nutach): włączone — YuE2 bierze z nut i melodię, i akordy; wyłączone — zachowuje Twoją melodię i sam wymyśla akompaniament.",
          "Tonacja lub tempo w stylu nic nie dają: biorą się z nut.",
          "Edytuj tekst ABC ręcznie tylko, jeśli znasz format: model najlepiej czyta układ, który tworzy aplikacja (głosy Vocal i Ins)."
        ]
      }
    },
    scoreGivenNote: "Piosenka jest śpiewana do nut z formularza, więc próbkowanie zapisu nic nie daje i nie jest wysyłane."
  },
  score: {
    chords: {
      sing: "Śpiewaj z akordami z nut",
      singOnTip: "Akordy z nut trafiają do akompaniamentu",
      singOffTip: "YuE2 sam wymyśla akompaniament",
      singLockedTip: "Plan jest ustawiony ręcznie w formularzu: Ustawienia, tryb Ręczny, wiersz „Plan”. Aby to pole decydowało, ustaw tam z powrotem Auto.",
      backToAuto: "Wróć do Auto",
      notSungHint: "YuE2 teraz nie użyje tych akordów i sam wymyśli akompaniament. Pole „Śpiewaj z akordami z nut” je włącza."
    }
  },
  notesHelp: {
    sections: {
      what: {
        choiceTitle: "Dwa pola w formularzu",
        choice: [
          "<b>„Najpierw obmyśl melodię i akordy”</b> — pod „Skomponuje YuE2”, gdy nie ma nut. Zaznaczone: YuE2 najpierw szkicuje melodię z akordami i śpiewa do niej — lepsza jakość, nieco wolniej. Odznaczone: piosenka od razu, YuE2 wymyśla melodię w trakcie.",
          "<b>„Śpiewaj z akordami z nut”</b> — gdy piosenka jest śpiewana do nut, Twoich lub napisanych przez YuE2. Znajduje się w panelu Melodia formularza i tutaj, na końcu wiersza akordów; to jedno i to samo pole: odznacz je tu, a w formularzu też będzie odznaczone. Zaznaczone: akordy z nut trafiają do akompaniamentu. Odznaczone: YuE2 śpiewa Twoją melodię i sam wymyśla akompaniament. Jeśli nuty nie mają akordów, pole nie jest wyświetlane."
        ],
        expertTitle: "Dla ekspertów: trzy plany melodii",
        expertIntro: "Za polami stoi „plan melodii”. Możesz też wybrać go ręcznie: Ustawienia, tryb Ręczny, wiersz „Plan”. Domyślnie jest na Auto, wtedy plan wybierają pola. Plan wybrany ręcznie ma pierwszeństwo: pola zostają na miejscu, ale nie można ich zmieniać, dopóki nie przestawisz wiersza z powrotem na Auto. Bieżący plan jest zaznaczony w tabeli.",
        plans: [
          {
            name: "Bez planu",
            text: "Sam wymyśla melodię i akompaniament i od razu przechodzi do dźwięku.",
            when: "Gdy nie ma nut i chcesz tylko posłuchać pomysłów: to „Najpierw obmyśl melodię i akordy” odznaczone. Nie dotyczy nut — są one zawsze śpiewane co najmniej w planie „Podążaj za melodią”."
          },
          {
            name: "Podążaj za melodią",
            text: "Śpiewa twoją melodię i sam wymyśla akompaniament. Twoje akordy nie są używane.",
            when: "Gdy narysowałeś głos i chcesz, żeby YuE2 wymyślił akompaniament: to „Śpiewaj z akordami z nut” odznaczone."
          },
          {
            name: "Melodia i akordy",
            text: "Bierze i Twoją melodię, i Twoje akordy. Bez nut najpierw sam pisze melodię z akordami.",
            when: "Gdy wybrałeś akordy i chcesz dokładnie takiej harmonii: to „Śpiewaj z akordami z nut” zaznaczone (albo „Najpierw obmyśl melodię i akordy”, gdy nie ma nut)."
          }
        ]
      },
      chords: {
        singNote: "To, czy YuE2 użyje Twoich akordów, zależy od pola „Śpiewaj z akordami z nut” — na końcu wiersza akordów i w panelu Melodia formularza. Odznaczone: model sam wybiera akompaniament, wiersz akordów blednie, a Twoje akordy zostają tylko wskazówką dla Ciebie; nadal możesz je edytować."
      }
    }
  }
}
