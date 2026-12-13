// Machine-translated (de). The simple/detailed form view: plan, quality and length hints.
export default {
  "formMode": {
    "label": "Formularansicht",
    "simple": "Einfach",
    "detailed": "Ausführlich",
    "toDetailed": "Ausführliches Formular",
    "backTo": "Zurück zu „{name}“",
    "ownHint": "Die Einstellungen wurden im ausführlichen Formular von Hand geändert.",
    "steps": "{n} Schritt | {n} Schritte",
    "plan": {
      "off": "Gleich singen",
      "melody": "Melodie durchdenken",
      "full": "Melodie und Akkorde",
      "hints": {
        "off": "YuE2 singt gleich, ohne Plan: am schnellsten.",
        "melody": "YuE2 schreibt zuerst die Melodie und singt dann dazu: der Song wird stimmiger, die Variante dauert etwas länger.",
        "full": "YuE2 denkt Melodie und Akkorde durch: der stimmigste Song, die längste Variante."
      },
      "byNotes": "Nach deinen Noten gesungen"
    },
    "aceQuality": {
      "draft": "Ein schneller Versuch: Modell {model}, {steps}.",
      "normal": "Passt fast immer: Modell {model}, {steps}.",
      "final": "Für einen fertigen Titel: Modell {model}, {steps}.",
      "loads": "Die erste Variante dauert länger: ACE-Step lädt dieses Modell."
    },
    "saQuality": {
      "draft": "Ein schneller Versuch: Modell {model}, übliche Schritte.",
      "normal": "Guter Klang in üblicher Zeit: Modell {model}.",
      "final": "Für einen fertigen Titel: Modell {model}, doppelt so viele Schritte."
    },
    "length": {
      "field": "Länge in Sekunden",
      "range": "{min} bis {max} s",
      "rangeWish": "{min} bis {max} s; bei einer Beschreibung nimmt das Modell die Länge als Wunsch",
      "rangeModel": "{min} bis {max} s, die Grenze des Modells {model}",
      "rangeStep": "{min} bis {max} s, in Schritten von {step}",
      "tooLong": "{model} macht höchstens {max} s: es werden {max}",
      "tooShort": "{model} macht mindestens {min} s: es werden {min}"
    }
  }
}
