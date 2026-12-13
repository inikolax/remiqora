// New and changed strings for the engine forms: Reference pill, Fine tuning, start line, help texts (machine-translated from en); merged last, key by key.
export default {
  "create": {
    "startsLine": "La première variante après le démarrage prend plus de temps.",
    "startsLineOther": "{other} s’arrête ; la première variante prend plus de temps."
  },
  "sa3Gen": {
    "lengthByRef": "du morceau",
    "descLabel": "Description",
    "englishBest": "L’anglais donne les meilleurs résultats",
    "negativeHide": "Masquer le champ Ce qu’il faut éviter",
    "negativeOff": "Sans effet pour l’instant : il agit quand Fidélité à la description, dans Réglages, n’est pas à 1.",
    "tuningTitle": "Réglage fin",
    "qualityHint": "Étapes de dessin : plus il y en a, plus une variante est longue.",
    "ref": {
      "pill": "Référence",
      "pillNone": "aucune",
      "pillEmpty": "non choisi"
    }
  },
  "aceGen": {
    "modeOwn": "Paroles personnelles",
    "modelNote": "Turbo prend 8 étapes. Les autres modèles sont plus longs ; retirer ou ajouter une partie ne marche pas sur tous, et les tâches qu’un modèle ne sait pas faire sont grisées sous Référence.",
    "noLmBaseNote": "Base et SFT s’appuient sur ce modèle pour un chant propre : dans ce mode, la voix peut sonner bruitée et lointaine. Pour le chant, passez à Paroles personnelles et écrivez les paroles, ou choisissez Turbo.",
    "refPill": "Référence",
    "refPillNone": "aucune",
    "lengthOwn": "Votre durée actuelle : {v}. Elle se règle avec le curseur dans Réglages, sous Manuel.",
    "tuningTitle": "Réglage fin",
    "help": {
      "style": {
        "tips": [
          "L’idéal est de 5–9 tags : avec moins, le modèle comble lui-même les blancs et le résultat est moins prévisible ; avec plus, les tags se contredisent.",
          "Mettez le genre et l’ambiance en premier — ils façonnent le caractère général du morceau plus que les autres tags.",
          "Ne mélangez pas de tags contradictoires dans une même catégorie (par ex. « aggressive » et « dreamy » à la fois) — le modèle en ignorera un ou le résultat sera confus.",
          "Il vaut mieux écrire les tags en anglais — les données d’entraînement sont surtout en anglais, la précision est donc meilleure, même si les paroles sont en français.",
          "Un tempo fixé dans Réglages (en Simple, ou comme nombre exact en Manuel) est plus fiable qu’un tag texte comme « 120 bpm » dans le style : utilisez-le quand le tempo compte."
        ]
      },
      "remix": {
        "unavailable": "Les scénarios disponibles dépendent du modèle choisi : les options non prises en charge sont grisées dans le formulaire. Essayez un autre modèle (avec le bouton Modèle en bas du formulaire ou dans Réglages) si vous avez besoin d’un scénario précis. Importez le fichier de référence dans un format dont le modèle peut extraire l’audio (wav/mp3/flac) : les fichiers très longs (plusieurs minutes) peuvent allonger sensiblement le traitement."
      },
      "advanced": {
        "rows": [
          {
            "param": "Simple et Manuel",
            "what": "Simple propose quelques choix simples : étapes de décodage (pas sur Turbo), durée, tempo (lent 80, moyen 110, rapide 140), mode (majeur ou mineur) et format. Manuel a tous les paramètres par groupes, et la console les montre tous à la fois."
          },
          {
            "param": "Format",
            "what": "Le format du fichier de sortie. mp3 est plus compact et suffit pour écouter ; wav et flac sont sans perte mais 5 à 10 fois plus gros."
          },
          {
            "param": "Tempo, tonalité, mesure",
            "what": "Des paramètres musicaux explicites. Laissés sur auto, le modèle les tire du texte de style ; ne les réglez à la main que si la précision compte (pour mixer avec d’autres morceaux, par exemple). La mesure est 2/4, 3/4, 4/4 ou 6/8. À partir d’une description, le modèle les choisit lui-même : un tempo ou une tonalité réglés ici lui sont transmis comme un souhait, et la mesure lui est laissée."
          },
          {
            "param": "Langue du chant",
            "what": "La langue dans laquelle la voix chante. Sur auto, elle est tirée des paroles, ce qui peut se tromper sur des paroles courtes ou ambiguës : réglez-la si la voix sort dans la mauvaise langue. Une langue choisie à la main est conservée, le modèle de langage ne la remplace pas."
          },
          {
            "param": "Étapes de décodage",
            "what": "Le nombre d’étapes de diffusion. Plus peut donner un audio plus propre mais une génération plus lente ; passé un certain point, le gain s’entend à peine. Turbo prend de 1 à 8 (8 par défaut), les modèles SFT 50, les modèles base 32. Dans Simple, Plus double le nombre habituel."
          },
          {
            "param": "Fidélité au style",
            "what": "L’échelle de guidage : avec quelle rigueur le modèle suit votre description. Plus haut suit les tags de style plus précisément, mais des valeurs très hautes rendent le son dur et plein d’artefacts ; plus bas est plus naturel mais moins prévisible. Turbo ne l’utilise pas. Le défaut est 7, une plage raisonnable va en général de 3 à 12."
          },
          {
            "param": "Seed",
            "what": "La première ligne de Réglages. Avec le dé enfoncé, chaque variante reçoit un nouveau seed aléatoire. Un nombre avec les mêmes autres réglages répète presque le résultat : pratique pour changer un tag de style et comparer."
          },
          {
            "param": "Modèle",
            "what": "Turbo est plus rapide au prix d’un peu de qualité et ne fait pas toutes les tâches de Référence ; base et SFT sont plus lents mais plus précis et plus souples. Le modèle se choisit avec le bouton Modèle en bas du formulaire ou dans Manuel."
          },
          {
            "param": "LoRA",
            "what": "Un complément affiné par-dessus le modèle, pour un timbre de voix ou un sous-genre particulier, par exemple. Sa force (de 0 à 1) fixe son influence sur le résultat : 1 est l’effet complet voulu par l’auteur de l’adaptateur, plus bas le mêle plus doucement. Les adaptateurs s’ajoutent sous Mes LoRA dans Manuel, avec un nom et un dossier."
          }
        ]
      }
    }
  }
}
