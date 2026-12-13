// Machine-translated (fr). The simple/detailed form view: plan, quality and length hints.
export default {
  "formMode": {
    "label": "Affichage du formulaire",
    "simple": "Simple",
    "detailed": "Détaillé",
    "toDetailed": "Formulaire détaillé",
    "backTo": "Revenir à « {name} »",
    "ownHint": "Les réglages ont été modifiés à la main dans le formulaire détaillé.",
    "steps": "{n} étape | {n} étapes",
    "plan": {
      "off": "Chanter tout de suite",
      "melody": "Penser la mélodie",
      "full": "Mélodie et accords",
      "hints": {
        "off": "YuE2 chante tout de suite, sans plan : le plus rapide.",
        "melody": "YuE2 écrit d’abord la mélodie, puis chante dessus : une chanson plus cohérente, une variante un peu plus longue.",
        "full": "YuE2 pense la mélodie et les accords : la chanson la plus cohérente, la variante la plus longue."
      },
      "byNotes": "Chanté sur vos notes"
    },
    "aceQuality": {
      "draft": "Un essai rapide : modèle {model}, {steps}.",
      "normal": "Convient presque toujours : modèle {model}, {steps}.",
      "final": "Pour un morceau fini : modèle {model}, {steps}.",
      "loads": "La première variante est plus longue : ACE-Step charge ce modèle."
    },
    "saQuality": {
      "draft": "Un essai rapide : modèle {model}, étapes habituelles.",
      "normal": "Un bon son dans le temps habituel : modèle {model}.",
      "final": "Pour un morceau fini : modèle {model}, deux fois plus d’étapes."
    },
    "length": {
      "field": "Durée en secondes",
      "range": "de {min} à {max} s",
      "rangeWish": "de {min} à {max} s ; à partir d’une description, le modèle prend la durée comme un souhait",
      "rangeModel": "de {min} à {max} s, la limite du modèle {model}",
      "rangeStep": "de {min} à {max} s, par pas de {step}",
      "tooLong": "{model} fait {max} s au maximum : ce sera {max}",
      "tooShort": "{model} fait {min} s au minimum : ce sera {min}"
    }
  }
}
