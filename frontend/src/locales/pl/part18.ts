// New and changed strings for the engine forms: Reference pill, Fine tuning, start line, help texts (machine-translated from en); merged last, key by key.
export default {
  "create": {
    "startsLine": "Pierwsza wersja po uruchomieniu trwa dłużej.",
    "startsLineOther": "{other} zostanie zatrzymany; pierwsza wersja trwa dłużej."
  },
  "sa3Gen": {
    "lengthByRef": "z utworu",
    "descLabel": "Opis",
    "englishBest": "Najlepiej działa angielski",
    "negativeHide": "Ukryj pole Czego unikać",
    "negativeOff": "Teraz nie działa: działa, gdy Zgodność z opisem w Ustawieniach nie wynosi 1.",
    "tuningTitle": "Dokładne strojenie",
    "qualityHint": "Kroki rysowania: im więcej, tym dłużej trwa jedna wersja.",
    "ref": {
      "pill": "Referencja",
      "pillNone": "brak",
      "pillEmpty": "nie wybrano"
    }
  },
  "aceGen": {
    "modeOwn": "Własny tekst",
    "modelNote": "Turbo używa 8 kroków. Inne modele trwają dłużej; usunięcie lub dodanie partii nie działa we wszystkich, a zadania, których model nie potrafi, są wyszarzone w sekcji Referencja.",
    "noLmBaseNote": "Base i SFT opierają się na tym modelu przy czystym wokalu: w tym trybie głos może brzmieć szumiąco i daleko. Dla wokalu przełącz na Własny tekst i napisz tekst albo wybierz Turbo.",
    "refPill": "Referencja",
    "refPillNone": "brak",
    "lengthOwn": "Teraz masz własną długość: {v}. Ustawia się ją suwakiem w Ustawieniach, w sekcji Ręcznie.",
    "tuningTitle": "Dokładne strojenie",
    "help": {
      "style": {
        "tips": [
          "Optymalnie jest 5–9 tagów: przy mniejszej liczbie model sam wypełnia luki i wynik jest mniej przewidywalny; przy większej tagi zaczynają ze sobą kolidować.",
          "Najpierw podaj gatunek i nastrój: kształtują ogólny charakter utworu bardziej niż pozostałe tagi.",
          "Nie mieszaj sprzecznych tagów w jednej kategorii (np. „agresywny” i „rozmarzony” naraz): model zignoruje jeden z nich albo wynik będzie zamazany.",
          "Lepiej pisać tagi po angielsku: dane treningowe są w większości angielskie, więc trafność jest wyższa, nawet jeśli tekst jest po rosyjsku.",
          "Tempo ustawione w Ustawieniach (w trybie Prostym lub jako dokładna liczba w Ręcznym) jest pewniejsze niż tag tekstowy w stylu, taki jak „120 bpm”: używaj go, gdy tempo ma znaczenie."
        ]
      },
      "remix": {
        "unavailable": "Dostępne scenariusze zależą od wybranego modelu — nieobsługiwane opcje w formularzu są wyszarzone. Jeśli potrzebujesz konkretnego scenariusza, spróbuj innego modelu (przyciskiem Model na dole formularza lub w Ustawieniach). Wgraj plik referencyjny w formacie, z którego model potrafi wyciągnąć dźwięk (wav/mp3/flac) — bardzo długie pliki (kilka minut) mogą wyraźnie wydłużyć przetwarzanie."
      },
      "advanced": {
        "rows": [
          {
            "param": "Prosty i Ręczny",
            "what": "Prosty ma kilka jasnych wyborów: kroki dekodowania (nie na Turbo), długość, tempo (wolne 80, średnie 110, szybkie 140), tryb (dur lub moll) i format. Ręczny ma każdy parametr w grupach, a konsola pokazuje je wszystkie naraz."
          },
          {
            "param": "Format",
            "what": "Format pliku wynikowego. mp3 jest bardziej zwarty i wystarcza do słuchania; wav i flac są bezstratne, ale 5–10 razy większe."
          },
          {
            "param": "Tempo, tonacja, metrum",
            "what": "Jawne parametry muzyczne. Zostawione na auto, model bierze je z tekstu stylu; ustawiaj je ręcznie tylko wtedy, gdy liczy się dokładność (np. do miksowania z innymi utworami). Metrum to 2/4, 3/4, 4/4 lub 6/8. Przy opisie model sam je wybiera: ustawione tu tempo lub tonacja trafia do niego jako życzenie, a metrum zostaje jemu."
          },
          {
            "param": "Język wokalu",
            "what": "Język, w którym śpiewany jest wokal. Na auto jest brany z tekstu, co może zawieść przy krótkich lub niejednoznacznych tekstach: ustaw go, jeśli wokal wychodzi w złym języku. Język wybrany ręcznie zostaje, model językowy go nie zastępuje."
          },
          {
            "param": "Kroki dekodowania",
            "what": "Liczba kroków dyfuzji. Więcej może dać czystsze audio, ale wolniejsze generowanie; od pewnego momentu zysk jest ledwo słyszalny. Turbo przyjmuje od 1 do 8 (domyślnie 8), modele SFT 50, modele base 32. W trybie Prostym Więcej podwaja zwykłą liczbę."
          },
          {
            "param": "Zgodność ze stylem",
            "what": "Guidance scale: jak ściśle model trzyma się Twojego opisu. Wyższa wartość dokładniej podąża za tagami stylu, ale bardzo wysokie dają szorstki dźwięk pełen artefaktów; niższa jest bardziej naturalna, ale mniej przewidywalna. Turbo jej nie używa. Domyślnie 7, rozsądny zakres to zwykle 3 do 12."
          },
          {
            "param": "Seed",
            "what": "Pierwszy wiersz Ustawień. Przy wciśniętej kostce każda wersja dostaje nowy losowy seed. Liczba przy takich samych pozostałych ustawieniach prawie powtarza wynik: wygodne, gdy zmieniasz jeden tag stylu i porównujesz."
          },
          {
            "param": "Model",
            "what": "Turbo jest szybsze kosztem jakości i nie robi każdego zadania z sekcji Referencja; base i SFT są wolniejsze, ale dokładniejsze i bardziej elastyczne. Model wybiera się przyciskiem Model na dole formularza lub w trybie Ręcznym."
          },
          {
            "param": "LoRA",
            "what": "Dostrojony dodatek do modelu, np. dla konkretnej barwy głosu lub podgatunku. Jego siła (od 0 do 1) określa, jak mocno wpływa na wynik: 1 to pełny efekt zamierzony przez autora adaptera, niżej wtapia się łagodniej. Adaptery dodaje się w Moje LoRA, w trybie Ręcznym, podając nazwę i folder."
          }
        ]
      }
    }
  }
}
