// Machine-translated (pl). Strings added or changed in the last redesign pass; the arrays are repeated whole because mergeParts replaces arrays.
export default {
  notInstalled: {
    download: "Tego jeszcze nie ma na tym komputerze. Trzeba pobrać {size}.",
    aceInstead: "Na razie piosenkę można zrobić w ACE-Step",
    aceInsteadSound: "Na razie podkład instrumentalny można zrobić w ACE-Step",
    openAce: "Otwórz ACE-Step",
    modelsLink: "Wszystkie modele i to, co już pobrano, są w „Modele i ustawienia”",
    yue2: {
      text: "YuE2 pisze całe piosenki z wokalem, potrafi zbudować piosenkę wokół melodii (SheetSage2) i zamienia utwór na MIDI."
    },
    demucs: {
      text: "Demucs dzieli utwór na wokal, perkusję, bas i resztę."
    },
    stableAudio: {
      text: "Stable Audio 3 robi podkłady instrumentalne i efekty dźwiękowe oraz napędza w edytorze „Przemaluj”, „Kontynuuj” i „Cover”. Wymaga dwóch kroków: najpierw zainstaluj silnik, potem pobierz model; trzy główne modele wymagają logowania do Hugging Face."
    }
  },
  idea: {
    promptTitleSound: "Opis dla {engine}",
    resetTitle: "Wyczyść pomysł i to, co napisano, aby zacząć od nowa",
    byAssistant: "Tekst i styl napisze asystent: trzyma się pomysłu i pisze tekst w wybranym języku.",
    byAssistantCpu: "Tekst i styl napisze asystent. GPU zajmuje silnik, więc asystent pisze na procesorze: tekst piosenki zajmie około minuty.",
    byAssistantInstrumental: "Opis napisze asystent na podstawie twojego pomysłu.",
    byAssistantCpuInstrumental: "Opis napisze asystent. GPU zajmuje silnik, więc asystent pisze na procesorze: w przypadku podkładu instrumentalnego to około 10–20 s.",
    noWriter: "Nie ma kto tego napisać: uruchom ACE-Step albo pobierz model asystenta.",
    promptTitle: "Tekst i styl dla {engine}",
    noWriterAssistant: "Dla tego silnika pisze asystent, a jego model nie jest pobrany:",
    sa3Prompt: "Opis Stable Audio 3",
    guide: {
      steps: [
        {
          title: "Opisz pomysł",
          text: "Zdanie lub dwa: o czym jest piosenka, nastrój, kto śpiewa, gdzie i kiedy. Dla podkładu: gatunek, instrumenty i nastrój."
        },
        {
          title: "Wybierz rodzaj i silnik",
          text: "Piosenka z wokalem, podkład lub dźwięk, potem ACE-Step, YuE2 lub Stable Audio 3. Silnika, który nie robi tego rodzaju, nie można wybrać; dźwięk to zawsze Stable Audio."
        },
        {
          title: "Niech asystent napisze",
          text: "Naciśnij „Napisz tekst i styl” („Napisz styl” dla instrumentalu ACE-Step, „Napisz opis” dla dźwięku i dla Stable Audio): asystent pisze prompt tuż pod zdaniem i pokazuje etap, procent i tekst w miarę jego powstawania. Możesz go zatrzymać. Bez asystenta dźwięk pomija ten krok: przycisk otwiera formularz Stable Audio ze zdaniem."
        },
        {
          title: "Edytuj prompt",
          text: "Tagi, tekst, tempo, tonację i długość można zmienić od razu w polach."
        },
        {
          title: "Generuj",
          text: "Generuj wrzuca warianty do kolejki silnika, który uruchamia się, gdy przyjdzie ich pora, i otwiera Twórz: warianty pojawiają się na liście sesji, nazwane od pomysłu."
        }
      ],
      after: [
        "Kolejny wariant pisze prompt od nowa z tego samego pomysłu.",
        "Otwórz w formularzu wkłada prompt do formularza silnika na stronie Twórz, razem ze wszystkimi jego ustawieniami.",
        "Pomysł i prompt zostają, gdy opuścisz stronę lub ją odświeżysz. Po Generuj są czyszczone pod następny pomysł; Resetuj czyści je ręcznie.",
        "Na stronie „Utwórz” ten sam pomysł jest w linii pomysłu nad formularzem YuE2 i nad „Własnym tekstem” ACE-Step: „Napisz tekst i styl” wkłada je prosto do formularza, a „Przywróć poprzednie” odtwarza formularz. Tam, gdzie formularz sam prosi o opis („Z opisu” w ACE-Step, Stable Audio), przycisk ✦ jest w rogu pola i pisze na podstawie tego, co w nim jest."
      ]
    }
  },
  home: {
    composeHere: "Tekst i styl dla wybranego silnika napisze asystent; przed generowaniem możesz je poprawić",
    composeSound: "Asystent napisze opis dźwięku wraz z długością, a Stable Audio go wykona",
    guide: "Jak to działa"
  },
  create: {
    menu: {
      seed: "seed"
    },
    stage: {
      starting: "Uruchamianie: {name}",
      loadingModel: "Wczytywanie modelu",
      loadingLora: "Wczytywanie LoRA",
      saving: "Zapisywanie",
      firstStart: "Pierwsze uruchomienie trwa do kilku minut",
      lastTook: "poprzednia wersja zajęła {time}"
    },
    errors: {
      showRaw: "Co napisał silnik",
      hideRaw: "Ukryj tekst silnika",
      toModels: "Otwórz „Modele”",
      smartAppControl: {
        title: "Windows nie pozwolił uruchomić silnika",
        advice: "Windows zablokował niepodpisany plik silnika (błąd 4551). Zwykle to „Inteligentna kontrola aplikacji” (Smart App Control). Silnik uruchomi się tylko po jej wyłączeniu: „Zabezpieczenia Windows” > „Kontrola aplikacji i przeglądarki”."
      },
      outOfMemory: {
        title: "Zabrakło pamięci karty graficznej",
        advice: "Zamknij inne programy, które używają karty graficznej, i spróbuj ponownie: mniej wersji, krótszy utwór albo jakość „Szkic”."
      },
      notInstalled: {
        title: "{engine} nie jest zainstalowany",
        advice: "Można go zainstalować na stronie „Modele”."
      },
      adapterMissing: {
        title: "Adapter instrumentalny nie jest zainstalowany",
        advice: "Zainstaluj go na stronie „Modele” albo wybierz „Z wokalem”."
      },
      weightsMissing: {
        title: "Model Stable Audio 3 nie jest pobrany",
        advice: "Pobierz go na stronie „Modele”."
      },
      startTimeout: {
        title: "Silnik nie zdążył się uruchomić",
        advice: "Spróbuj ponownie. Jeśli się powtórzy, wyślij tekst spod „Co napisał silnik” razem ze zgłoszeniem błędu."
      },
      startFailed: {
        title: "Silnik się nie uruchomił",
        advice: "Spróbuj ponownie. Jeśli się powtórzy, wyślij tekst spod „Co napisał silnik” razem ze zgłoszeniem błędu."
      },
      startCancelled: {
        title: "Uruchamianie silnika zatrzymano",
        advice: "Wersja nie powstała. Można utworzyć ją ponownie."
      },
      engineStopped: {
        title: "Silnik się zatrzymał",
        advice: "Został zatrzymany albo zamknął się sam. Spróbuj ponownie: silnik uruchomi się od nowa."
      },
      engineRestarted: {
        title: "Silnik się zrestartował i wersja przepadła",
        advice: "Spróbuj ponownie."
      },
      noAudio: {
        title: "Silnik nie zwrócił dźwięku",
        advice: "Spróbuj ponownie."
      },
      loraFailed: {
        title: "LoRA nie została wczytana",
        advice: "Spróbuj ponownie albo utwórz bez LoRA."
      },
      tooLongToContinue: {
        title: "Piosenka jest za długa, by ją kontynuować",
        advice: "Można kontynuować krótszą wersję."
      },
      cannotContinue: {
        title: "Tej wersji nie można kontynuować",
        advice: "Nie zachowało się to, z czego silnik kontynuuje piosenkę. Zrób nową wersję i kontynuuj ją."
      },
      trackGone: {
        title: "Wersja do kontynuacji została usunięta",
        advice: "Wybierz do kontynuacji inną wersję."
      },
      internal: {
        title: "Błąd wewnątrz Remiqora",
        advice: "Spróbuj ponownie. Jeśli się powtórzy, wyślij tekst spod „Co napisał silnik” razem ze zgłoszeniem błędu."
      },
      unknown: {
        title: "Silnik zgłosił błąd",
        advice: "Spróbuj ponownie."
      }
    },
    savedHint: {
      text: "Wersja jest już w Bibliotece: wszystko, co zrobisz, zapisuje się samo. Gwiazdka dodaje ją do „Ulubionych”.",
      close: "Ukryj podpowiedź"
    },
    emptyHint: "Wypełnij formularz i naciśnij duży przycisk pod nim. Jeśli silnik nie działa, uruchomi się sam; pierwsze uruchomienie trwa do kilku minut.",
    failed: "Nie udało się. Naciśnij „Powtórz z tymi ustawieniami”, a potem duży przycisk pod formularzem.",
    idea: {
      writeStyle: "Napisz styl"
    }
  },
  header: {
    guide: {
      nextTitle: "Co dalej",
      glossaryTitle: "Słowa, które tu spotkasz",
      lead: "Remiqora to studio muzyki z AI, które działa w całości na tym komputerze. Poniżej najpierw: jak zrobić pierwszą piosenkę, potem: co gdzie jest.",
      map: {
        ace: "Szybkie piosenki i podkłady instrumentalne z opisu albo własnego tekstu; z „Utworem referencyjnym” także cover, przemalowanie fragmentu, dodanie i wyodrębnienie partii, dokończenie.",
        idea: "Najprostsze wejście, tuż na stronie startowej: jedno zdanie i „Napisz tekst i styl”, a lokalny model językowy pisze prompt dla silnika. Edytuj go i wygeneruj utwór."
      },
      gpu: [
        "Silniki nie mieszczą się razem na karcie graficznej, więc działa tylko jeden. Silnik wybiera się na stronie „Utwórz” i uruchamia głównym przyciskiem jego formularza: dopóki nie działa, przycisk nazywa się „Uruchom … i utwórz”. Działający silnik zostaje zatrzymany.",
        "Pierwsze uruchomienie trwa kilka minut, gdy model ładuje się do pamięci wideo. Przycisk stanu w nagłówku pokazuje silnik na GPU i zapełnienie pamięci wideo; kliknięcie pokazuje, kto ile zajmuje, przycisk Wyładuj i drogę do Modeli.",
        "Wyładowanie przerywa trwające generowanie lub trening, dlatego przycisk najpierw pyta."
      ],
      steps: [
        {
          title: "Wybierz silnik",
          text: "Otwórz „Utwórz”: po lewej są silniki YuE2, ACE-Step i Stable Audio. Do pierwszej piosenki z wokalem wybierz YuE2. Dopóki nie działa, główny przycisk formularza nazywa się „Uruchom YuE2-3B i utwórz”: sam uruchomi silnik. Pierwsze uruchomienie trwa kilka minut."
        },
        {
          title: "Opisz piosenkę",
          text: "Wpisz w formularzu tekst i styl. Albo napisz pomysł jednym zdaniem w wierszu nad formularzem i naciśnij „Napisz tekst i styl”: asystent sam wypełni pola. Wybierz długość i liczbę wersji i naciśnij główny przycisk."
        },
        {
          title: "Posłuchaj wersji",
          text: "Wersje pojawiają się w sesji obok formularza (na telefonie pod nim). Gdy czekasz, wiersz wersji pokazuje, co się dzieje: najpierw uruchamianie silnika, potem tworzenie piosenki. Wszystko, co zrobisz, samo zapisuje się w bibliotece."
        },
        {
          title: "Rozdziel na stemy",
          text: "Wokal, perkusja, bas i reszta jednym kliknięciem: Rozdziel na stemy w menu wersji, karta Stemy i nuty w bibliotece albo prosto w edytorze."
        },
        {
          title: "Zbuduj w edytorze",
          text: "Rozmieść stemy na ścieżkach, dodaj partie aranżerem AI, ustaw efekty."
        },
        {
          title: "Eksportuj",
          text: "Zgraj miks do WAV lub MP3 albo wyeksportuj ścieżki z projektem Reaper lub DAWproject."
        }
      ],
      tips: [
        "Nie wiesz, jak opisać styl? Zacznij na stronie głównej: opisz muzykę jednym zdaniem, asystent napisze prompt, a ty go poprawisz.",
        "Blisko, ale jeszcze nie to? Przemalowanie jednej sekcji bywa szybsze niż generowanie od nowa.",
        "„Utwór referencyjny” do coveru lub nowej partii można wziąć prosto z biblioteki.",
        "Każda sekcja ma własny przycisk pomocy; edytor ma też osobną ściągawkę skrótów.",
        "Edytor nie zapisuje automatycznie: naciśnij Zapisz, zanim opuścisz stronę; jeśli zapomnisz, edytor zapyta."
      ],
      glossary: [
        {
          word: "Silnik",
          text: "model, który robi dźwięk: YuE2-3B, ACE-Step 1.5 lub Stable Audio 3. Na karcie graficznej działa naraz jeden silnik."
        },
        {
          word: "Wersja",
          text: "jeden wariant piosenki z jednego naciśnięcia głównego przycisku formularza. Można zamówić kilka wersji naraz i zostawić najlepszą."
        },
        {
          word: "Stemy",
          text: "osobne ścieżki jednego utworu: wokal, perkusja, bas i reszta."
        },
        {
          word: "Seed",
          text: "liczba, od której zaczyna się losowość. Ten sam seed z tymi samymi ustawieniami prawie powtarza wersję; kostka obok daje każdej wersji nowy."
        },
        {
          word: "Prompt",
          text: "tekst dla silnika: styl, tagi, słowa piosenki lub opis dźwięku. Możesz napisać go sam albo zlecić asystentowi."
        },
        {
          word: "LoRA",
          text: "mały dodatek do ACE-Step, wytrenowany na twoich utworach, by brzmieć w ich stylu."
        },
        {
          word: "MIDI",
          text: "nuty bez dźwięku, które rozumieją programy muzyczne. Remiqora zamienia utwór lub stem na MIDI."
        },
        {
          word: "ABC",
          text: "nuty zapisane zwykłym tekstem. W ten sposób YuE2 i SheetSage2 przechowują melodię; można ją wkleić do „Nut” przyciskiem „Wklej ABC”."
        },
        {
          word: "DAW",
          text: "program do nagrywania i miksowania muzyki, na przykład Reaper, Cubase lub Bitwig. Edytor eksportuje do niego ścieżki."
        }
      ]
    },
    helpSections: {
      ace: {
        text: "Formularz ma dwa tryby. „Z opisu”: opisz muzykę zwykłymi słowami, a tekst i styl dopisze model. „Własny tekst”: słowa ze znacznikami [Verse] / [Chorus] i styl w tagach; pole „Bez wokalu” nad słowami robi podkład instrumentalny. Pod formularzem są przyciski „Utwór referencyjny” (Cover, Przemaluj fragment, Wyodrębnij partię, Dodaj partię, Dokończ kompozycję), „Długość” i, gdy modeli jest kilka, wybór modelu; obok głównego przycisku 1, 2 lub 4 wersje. W „Ustawieniach” są seed, „Zrób okładkę” i dokładne strojenie: „Prosty” (tempo, tryb, format i LoRA) lub „Ręczny” (wszystkie parametry, siła LoRA i lista twoich LoRA)."
      },
      yue: {
        text: "YuE2-3B pisze całą piosenkę, z wokalem albo jako podkład instrumentalny. W formularzu są tekst, styl i dwa przyciski: „Melodia” i „Długość”. „Melodia” ma trzy drogi: „Skomponuje YuE2” — od razu piosenka, a pole „Najpierw obmyśl melodię i akordy” daje lepszy wynik, ale trwa trochę dłużej; „YuE2 pisze, ja poprawiam” — najpierw same nuty, można je odsłuchać i poprawić, potem piosenka jest śpiewana według nich; „Moja” — twoje nuty: „Z utworu” (z dysku lub z biblioteki, melodię zapisuje SheetSage2), MIDI, „Wklej ABC” lub „Narysuj”. Gdy w nutach są akordy, pojawia się pole „Śpiewaj z akordami z nut”. W „Ustawieniach” są jakość, seed, „Zrób okładkę” i „Ustawienia wykonania”; w „Ręcznym”, w grupie „Melodia”, plan można ustawić też bezpośrednio w wierszu „Plan”."
      },
      sa3: {
        text: "Stable Audio 3 w kilka sekund robi muzykę instrumentalną i efekty dźwiękowe, bez wokalu. Wybierz „Muzyka” lub „Dźwięk” i wypełnij „Opis” tak, jak opisuje go biblioteka sampli: gatunek, instrumenty, nastrój, tempo albo źródło dźwięku i sposób jego powstawania. Najlepiej po angielsku; „Napisz opis” w rogu pola przepisze opis z dowolnego języka. Pod nim możesz dodać „Czego unikać”. Niżej są przyciski „Utwór referencyjny” (Cover, Przemaluj zakres, Kontynuuj), „Długość” i model; obok głównego przycisku 1, 2 lub 4 wersje. Ten sam silnik obsługuje aranżera AI i „Samples” w edytorze, gdzie przemalowuje, kontynuuje i robi covery, słuchając dźwięku po obu stronach zakresu. Główne wagi są zamknięte licencją: zaakceptuj warunki na Hugging Face, zapisz swój token i pobierz model w „Modele i ustawienia”."
      },
      notes: {
        text: "„Nuty” to przestrzeń robocza YuE2: przycisk „Nuty” pod YuE2 na panelu „Utwórz”; otwiera się po prawej zamiast sesji. Widać tam i edytuje się melodię piosenki, a pod nutami są słowa. Nuty można narysować, zagrać na pianinie, zdjąć z gotowego utworu („Z utworu…”, SheetSage2), wczytać z pliku MIDI albo wkleić jako ABC. Zmiany od razu trafiają do formularza YuE2, a następna wersja jest śpiewana według nich."
      },
      covers: {
        text: "Okładkę rysuje na tym komputerze model Z-Image Turbo. Zaznacz „Zrób okładkę” w „Ustawieniach” formularza, a po piosence pojawi się jedna okładka dla wszystkich wersji; albo zrób ją później przyciskiem na karcie utworu w bibliotece, także od razu dla kilku zaznaczonych utworów. „Zaprojektuj okładkę” pozwala zmienić opis obrazu i dodać podpis z tytułem. Model okładek instaluje się osobno: zobacz „Modele i ustawienia”."
      },
      idea: {
        text: "Na stronie startowej opisz piosenkę, utwór instrumentalny lub dźwięk w jednym lub dwóch zdaniach i wybierz silnik; język tekstu i to, kto pisze prompt, są pod „Więcej”. Przy „Napisz tekst i styl” („Napisz styl” dla instrumentalu ACE-Step) asystent promptów, lokalny model Qwen3.5, pisze prompt w formacie silnika: tagi stylu, tekst w sekcjach, tempo i tonację. Edytuj go, generuj albo otwórz w formularzu silnika. Dla dźwięku asystent pisze opis dla Stable Audio; bez modelu asystenta fraza trafia do jego formularza bez zmian. Na stronie „Utwórz” to samo robi linia pomysłu nad formularzem YuE2 i nad „Własnym tekstem” ACE-Step, a w trybie „Z opisu” ACE-Step i w Stable Audio jest to przycisk ✦ w polu. Model i urządzenie asystenta ustawia się w „Modele i ustawienia”."
      }
    }
  },
  aceGen: {
    styleHint: "najlepiej po angielsku",
    styleHintFull: "Tagi oddzielone przecinkami, najlepiej po angielsku: model rozumie je dokładniej.",
    refFile: "Plik utworu referencyjnego",
    refAudio: "Utwór referencyjny",
    enterStyle: "Podaj styl: kilka tagów oddzielonych przecinkami, na przykład synthwave, female vocal, 80s.",
    manual: {
      refTitle: "Utwór referencyjny",
      noLmWithRef: "nie działa z utworem referencyjnym",
      needRef: "przy utworze referencyjnym"
    },
    help: {
      lyrics: {
        intro: "Napisz lub wklej słowa piosenki. W widoku „Bloki” każda część piosenki to osobny blok. Nowe części dodaje się przyciskami „+ Zwrotka”, „+ Refren”, „+ Bridge” i „+ Outro” pod tekstem, a nazwę części zmienia się w menu bloku.",
        sectionsTitle: "Do czego służy każda część",
        textTitle: "Widok „Tekst”",
        textIntro: "Widok „Tekst” pokazuje to samo za pomocą znaczników w nawiasach kwadratowych: każdy znacznik stoi w osobnym wierszu przed swoją częścią. Tutaj można pisać także znaczniki, których nie ma w menu.",
        sections: [
          "Zwrotka opowiada historię. Każda zwrotka ma własne słowa.",
          "Refren to główna myśl piosenki. Wraca kilka razy.",
          "Bridge zmienia nastrój bliżej końca. Zwykle jest jeden.",
          "Outro kończy piosenkę.",
          "Intro, pre-chorus i przejście instrumentalne wybiera się w menu bloku."
        ],
        tips: [
          "Powtarzaj refren słowo w słowo za każdym razem: wtedy model trzyma dla niego jedną melodię w całym utworze.",
          "Krótkie wersy (5–10 sylab) układają się na melodii bardziej przewidywalnie niż długie. Długi wers podziel na dwa.",
          "Dopasuj ilość tekstu do długości: na 2 minuty zwykle wystarczą 2 zwrotki i 2 refreny, na 3 minuty i dłużej dodaj bridge. Zbyt długi tekst przy krótkiej długości model „ściśnie”.",
          "Dla utworu w pełni instrumentalnego zaznacz „Bez wokalu” zamiast pisać tekst złożony tylko z [Interlude]: jest to pewniejsze.",
          "Interpunkcja (przecinki, wielokropki) wpływa na frazowanie i pauzy w wokalu: używaj jej świadomie, a nie tylko według zasad ortografii."
        ]
      },
      remix: {
        title: "Utwór referencyjny",
        unavailable: "Zestaw dostępnych scenariuszy zależy od wybranego modelu — nieobsługiwane opcje w formularzu są wyszarzone. Jeśli potrzebujesz konkretnego scenariusza, spróbuj innego modelu (przyciskiem „Model” na dole formularza albo w „Ustawieniach”). Utwór referencyjny wgrywaj w formacie, z którego model potrafi wydobyć dźwięk (wav/mp3/flac) — bardzo długie pliki (kilka minut) mogą zauważalnie wydłużyć czas przetwarzania.",
        params: [
          "<b>Siła zachowania oryginału</b> (0–1): bliżej 0 — model prawie nie słucha utworu referencyjnego i generuje według stylu niemal od zera; bliżej 1 — wynik jest bardzo bliski utworowi źródłowemu i brzmi jak lekkie przepisanie. Do coveru w zupełnie innym gatunku wybierz 0,3–0,5, do starannego remasteru 0,7–0,9.",
          "<b>Granice fragmentu</b> (przemalowanie) liczy się w sekundach od początku utworu referencyjnego — koniec musi być większy niż początek i nie przekraczać długości wgranego utworu; reszta utworu zostaje jak w oryginale, połączenie dzieje się automatycznie."
        ]
      }
    },
    assistNote: "W ten sposób ACE-Step sam wymyśla tekst podczas tworzenia. ✦ pisze go teraz, w „Własnym tekście”, żebyś mógł go poprawić.",
    assistTitle: "Asystent pisze z opisu styl, tekst, tempo i tonację i otwiera je we „Własnym tekście”",
    simpleLabel: "Opisz muzykę"
  },
  yueGen: {
    shortSong: "Tekstu wystarczy na około {time}. Dodaj wersy albo ustaw długość.",
    shortSongLines: "Tekst jest krótki, więc piosenka wyjdzie krótka. Dodaj wersy albo ustaw długość.",
    shortSongLength: "Wybierz długość",
    stylePlaceholder: "Polish, synthwave, female vocal, melancholic, 80s",
    styleHint: "po angielsku, pierwszy język piosenki",
    styleHintFull: "Tagi oddzielone przecinkami, po angielsku. Pierwszy tag to język piosenki: Polish, English, Spanish…",
    styleNonLatin: "{engine} rozumie tagi stylu po angielsku. Jeśli nie wiesz, jak nazwać styl, napisz pomysł jednym zdaniem w wierszu nad formularzem: asystent sam dobierze tagi.",
    enterStyle: "Podaj styl: kilka tagów oddzielonych przecinkami, pierwszy to język piosenki. Na przykład: Polish, pop, female vocal.",
    qualityHints: {
      draft: "Do prób pomysłów: dźwięk jest nieco prostszy, ale karta graficzna potrzebuje mniej pamięci. Czas prawie jak przy „Normalnej”.",
      normal: "Dobry dźwięk w zwykłym czasie. Pasuje prawie do wszystkiego.",
      final: "Do gotowego utworu: dźwięk czystszy i bliższy stylowi; każda wersja liczy się trochę dłużej, a karta graficzna potrzebuje więcej pamięci. Zrób 2–3 wersje i wybierz najlepszą."
    },
    help: {
      lyrics: {
        intro: "Napisz lub wklej słowa piosenki. W widoku „Bloki” każda część piosenki to osobny blok. Nowe części dodaje się przyciskami „+ Zwrotka”, „+ Refren”, „+ Bridge” i „+ Outro” pod tekstem, a nazwę części zmienia się w menu bloku.",
        sectionsTitle: "Do czego służy każda część",
        textTitle: "Widok „Tekst”",
        textIntro: "Widok „Tekst” pokazuje to samo za pomocą znaczników w nawiasach kwadratowych: każdy znacznik stoi w osobnym wierszu przed swoją częścią.",
        sections: [
          "Zwrotka opowiada historię. Każda zwrotka ma własne słowa.",
          "Refren to główna myśl piosenki. Wraca kilka razy.",
          "Bridge zmienia nastrój bliżej końca. Zwykle jest jeden.",
          "Outro kończy piosenkę.",
          "Intro i pre-chorus wybiera się w menu bloku."
        ],
        tips: [
          "Powtarzaj refren słowo w słowo za każdym razem: wtedy YuE2 trzyma dla niego jedną melodię.",
          "Krótkie wersy układają się na melodii lepiej niż długie. Długi wers podziel na dwa.",
          "Jeśli piosenka jest śpiewana według twoich nut, rytm wersów powinien mniej więcej pasować do rytmu nut: ile sylab, tyle nut. Inaczej YuE2 musi rozciągać lub ściskać słowa, by pasowały do gotowej melodii."
        ]
      }
    }
  },
  sa3Gen: {
    assistNote: "Możesz w dowolnym języku: ✦ przepisze to po angielsku, tak jak Stable Audio rozumie najlepiej.",
    promptHint: "Najlepiej działa angielski; „Napisz opis” przepisze go z dowolnego języka. Podaj gatunek, instrumenty, nastrój i tempo; dla dźwięku jego źródło, jak powstaje i pomieszczenie.",
    lengthFromRef: "Długość określa utwór referencyjny:",
    manual: {
      textOnly: "tylko bez utworu referencyjnego",
      fromRef: "określa utwór referencyjny"
    },
    ref: {
      toggle: "Utwór referencyjny",
      needRef: "Najpierw wybierz utwór referencyjny.",
      help: {
        title: "Utwór referencyjny"
      }
    }
  }
}
