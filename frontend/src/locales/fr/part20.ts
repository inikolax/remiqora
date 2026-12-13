// YuE2 melody ways, sing-again flows and the library picker (machine-translated from en); merged last, key by key.
export default {
  "yueGen": {
    "melody": {
      "byYue": "YuE2 l’invente",
      "byYueHint": "Le morceau tout de suite, YuE2 invente lui-même la mélodie",
      "byYueKept": "Le morceau tout de suite, YuE2 invente lui-même la mélodie. Les notes restent dans le formulaire",
      "writeTitle": "YuE2 écrit, je corrige",
      "writeHint": "D’abord les notes : dans une minute vous pouvez les écouter et les corriger, et ensuite seulement le morceau est chanté dessus",
      "mineLead": "YuE2 chante votre mélodie",
      "writing": "YuE2 écrit les notes…",
      "yueNotes": "Notes de YuE2",
      "replaceConfirm": "Remplace les notes du formulaire. Cliquez encore une fois",
      "writeAgain": "Réécrire",
      "writtenStatus": "Les notes sont prêtes : écoutez-les, corrigez-les et appuyez sur « {button} »",
      "fromFile": "Fichier du disque",
      "fromLibrary": "Morceau de la bibliothèque"
    },
    "help": {
      "melody": {
        "waysTitle": "Trois façons",
        "ways": [
          "YuE2 l’invente : le morceau tout de suite, YuE2 invente lui-même la mélodie.",
          "YuE2 écrit, je corrige : d’abord seulement les notes. Elles s’ouvrent à côté du formulaire, vous pouvez les écouter et les corriger, et « Créer la musique » les chante. « Réécrire » donne d’autres notes, « Remettre ce qui était là » ramène les précédentes.",
          "La mienne : des notes d’un morceau (un fichier du disque ou un morceau de la bibliothèque), de MIDI ou d’ABC, jouées ou dessinées par vous."
        ],
        "lead": "Vous pouvez laisser la mélodie à YuE2, obtenir d’abord ses notes et les corriger, ou fournir la vôtre. Votre propre mélodie est portée par la partition ABC : des notes écrites sous forme de texte. À partir d’une partition au format que l’appli écrit, le morceau sort dans la même tonalité, avec les mêmes notes chantées et la même durée : dans notre test, les notes correspondaient à 93–99 %.",
        "sources": [
          "D’un morceau : un fichier du disque ou un morceau de la bibliothèque (un stem vocal marche aussi) ; SheetSage2 note sa mélodie et ses accords. Un morceau à voix claire donne les meilleurs résultats.",
          "Importer du MIDI — la partie la plus haute devient la mélodie, les autres canaux l’accompagnement et les accords, et la tonalité est trouvée seule. Gardez la mélodie vocale sur une piste à part.",
          "Piano — choisissez une durée et appuyez sur les touches (en bas, à gauche du roll, ou sur un clavier MIDI) : les notes se suivent.",
          "D’un morceau : Notes en MIDI dans le menu d’une variante, ou l’onglet Stems et notes dans la bibliothèque, puis Vers une partition YuE2. La voix devient la mélodie, la basse et le reste l’accompagnement."
        ]
      }
    }
  },
  "score": {
    "empty": {
      "fromLibrary": "De la bibliothèque"
    }
  },
  "library": {
    "pickTitle": "Morceau de la bibliothèque",
    "pick": "Choisir"
  },
  "create": {
    "menu": {
      "resingMelody": "Changer la mélodie, rechanter",
      "resingStyle": "Mêmes notes, autre style",
      "noNotes": "Cette variante n’a pas de notes"
    },
    "resing": {
      "banner": "Les notes de la variante {n} sont ouvertes, les paroles et le style sont revenus dans le formulaire",
      "action": "Rechanter",
      "cancel": "Annuler",
      "styleLine": "Les notes et les paroles de la variante {n} sont dans le formulaire, saisissez un nouveau style"
    }
  }
}
