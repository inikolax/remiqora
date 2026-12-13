// Machine-translated (fr). Strings added with the two melody boxes (Think the melody first / Sing with the chords) and the
// changed texts of the melody plan; the arrays are repeated whole because mergeParts replaces arrays.
export default {
  yueGen: {
    manual: {
      groups: {
        melody: {
          title: "Mélodie",
          sub: "comment le modèle suit la mélodie"
        },
        score: {
          sub: "comment YuE2 écrit lui-même les notes"
        }
      },
      params: {
        cot: "Plan"
      },
      planAuto: "Auto",
      planAutoHint: "Auto : actuellement « {plan} », car {reason}",
      planWhy: {
        chords: "la chanson est chantée sur des notes avec accords",
        chordsOff: "la chanson est chantée sur des notes dont les accords sont désactivés",
        noChords: "les notes n’ont pas d’accords",
        yue: "YuE2 compose seul",
        think: "YuE2 réfléchit d’abord à la mélodie"
      },
      planInstrumental: "Un instrumental est toujours fait avec « Mélodie et accords »"
    },
    melody: {
      think: "Réfléchir d’abord à la mélodie et aux accords",
      thinkHint: "Mieux, un peu plus lent",
      writesBoth: "Écrit la mélodie et les accords",
      singChords: "Chanter avec les accords des notes",
      singChordsOn: "Les accords des notes passent dans l’accompagnement",
      singChordsOff: "YuE2 invente l’accompagnement",
      noChords: "Les notes n’ont pas d’accords : YuE2 invente l’accompagnement",
      planManual: "Réglé à la main dans Réglages de performance : « {plan} »",
      planAuto: "Revenir à « Auto »"
    },
    help: {
      cot: {
        lead: "Le plan est ce que YuE2 écrit avant le son : la mélodie et, avec elle, les accords. D’ordinaire, le formulaire le choisit pour vous à partir de deux questions du panneau Mélodie : « Réfléchir d’abord à la mélodie et aux accords » quand YuE2 compose seul, et « Chanter avec les accords des notes » quand le formulaire contient des notes. Pour fixer le plan vous-même, utilisez la ligne « Plan » sous Réglages → Réglages de performance → Manuel ; elle est sur Auto par défaut.",
        whereHeader: "Comment l’obtenir",
        offWhere: "YuE2 l’invente, avec « Réfléchir d’abord à la mélodie et aux accords » désactivé.",
        melodyWhere: "Des notes dans le formulaire avec « Chanter avec les accords des notes » désactivé (ou des notes sans accords). Sans notes, uniquement via la ligne « Plan » en mode Manuel.",
        fullWhere: "YuE2 l’invente avec « Réfléchir d’abord à la mélodie et aux accords » activé, ou des notes avec accords et « Chanter avec les accords des notes » activé. Toujours pour un instrumental."
      },
      advanced: {
        fieldsLead: "Sous chaque champ se trouve une échelle de valeurs typiques : le repère au-dessus est la valeur par défaut pour l’audio, celui du dessous celle pour la partition (seulement quand YuE2 écrit lui-même les notes avant la chanson : avec « Réfléchir d’abord à la mélodie et aux accords » activé, ou dans « YuE2 écrit, je corrige »). Une partition demande de la rigueur, l’audio de la vie, d’où des valeurs par défaut différentes.",
        fixes: [
          {
            id: "cutoff",
            problem: "Le morceau s’arrête avant la fin des paroles",
            fix: "Pas plus long que : 12000 tokens, un plafond de durée d’environ 8 minutes au lieu de 6."
          },
          {
            id: "offbrief",
            problem: "Le son ne correspond pas aux tags",
            fix: "Fidélité au style : 1,2, pour que le modèle suive la description plus strictement. Si cela n’aide pas, ce sont les tags eux-mêmes le problème."
          },
          {
            id: "loop",
            problem: "Une phrase tourne en boucle",
            fix: "Pénalité de répétition 1,3 et Mémoire des répétitions 80 : une pénalité plus forte pour les répétitions et une mémoire plus longue de celles-ci."
          },
          {
            id: "offkey",
            problem: "Fausses notes, cassures de voix, bruit",
            fix: "Audace 0,85 et 32 étapes de décodage : moins d’audace, plus de passes pour rendre l’audio."
          },
          {
            id: "melody",
            problem: "La mélodie est incohérente",
            fix: "Si YuE2 compose sans plan, « Réfléchir d’abord à la mélodie et aux accords » s’active, et Partition passe à Plus prudent (Audace de partition 0,55), de sorte que la partition est écrite avec plus de précaution. Ou prenez une mélodie dans un morceau (Mélodie, puis La mienne) : YuE2 chante alors sur des notes toutes prêtes."
          },
          {
            id: "same",
            problem: "Toutes les variantes se ressemblent",
            fix: "Active le seed aléatoire. Si cela ne suffit pas, Audace 1,1."
          },
          {
            id: "final",
            problem: "Je veux le rendu final",
            fix: "Qualité : Final, le modèle bf16 (une fois téléchargé), 32 étapes et fidélité au style 1,2. Faites 2–3 variantes et gardez la meilleure."
          }
        ]
      },
      style: {
        tips: [
          "L’idéal est de 5–8 tags — plus, ils se contredisent, moins donne un résultat moins prévisible.",
          "Écrivez les tags en anglais, mais commencez par la langue de la chanson (Russian, English, Spanish…) : les exemples du moteur le font tous, et les parcours d’idée l’ajoutent pour vous.",
          "Quand la chanson est chantée sur des notes, le style compte toujours : il fixe le timbre et l’arrangement, tandis que la mélodie vient de la partition ABC."
        ]
      },
      lyrics: {
        tips: [
          "Quand la chanson est chantée sur des notes, le rythme des vers doit à peu près correspondre à la partition ABC (syllabes par mesure) ; sinon le modèle doit étirer ou comprimer les mots pour les faire tenir dans la mélodie.",
          "Des lignes courtes suivent la mélodie de façon plus prévisible que des longues.",
          "Répétez le refrain mot pour mot dans chaque [Chorus] — cela garde la même ligne mélodique pour lui tout au long du morceau."
        ]
      },
      melody: {
        tips: [
          "Une note par syllabe : une ligne de 8 syllabes demande environ 8 notes.",
          "Le morceau dure autant que les notes : 8 mesures à 4/4 à 100 BPM font environ 20 secondes.",
          "« Chanter avec les accords des notes » (dans le panneau Mélodie et dans Notes) : activé, YuE2 prend la mélodie et les accords des notes ; désactivé, il garde votre mélodie et invente lui-même l’accompagnement.",
          "Une tonalité ou un tempo dans le style ne change rien : ils viennent des notes.",
          "Ne modifiez le texte ABC à la main que si vous connaissez le format : le modèle lit mieux la disposition que l’application écrit (voix Vocal et Ins)."
        ]
      }
    },
    scoreGivenNote: "La chanson est chantée sur les notes du formulaire : l’échantillonnage de la partition ne sert donc à rien et n’est pas envoyé."
  },
  score: {
    chords: {
      sing: "Chanter avec les accords des notes",
      singOnTip: "Les accords des notes passent dans l’accompagnement",
      singOffTip: "YuE2 invente l’accompagnement",
      singLockedTip: "Le plan est réglé à la main dans le formulaire : Réglages, mode Manuel, ligne « Plan ». Pour laisser cette case décider, remettez-le sur Auto là-bas.",
      backToAuto: "Revenir à Auto",
      notSungHint: "YuE2 n’utilisera pas ces accords pour l’instant et inventera l’accompagnement. La case « Chanter avec les accords des notes » les active."
    }
  },
  notesHelp: {
    sections: {
      what: {
        choiceTitle: "Deux cases dans le formulaire",
        choice: [
          "<b>« Réfléchir d’abord à la mélodie et aux accords »</b> — sous « YuE2 l’invente », quand il n’y a pas de notes. Cochée : YuE2 esquisse d’abord une mélodie avec des accords et la chante — meilleure qualité, un peu plus lent. Décochée : la chanson tout de suite, YuE2 invente la mélodie au fil de l’eau.",
          "<b>« Chanter avec les accords des notes »</b> — quand la chanson est chantée sur des notes, les vôtres ou celles écrites par YuE2. Elle se trouve dans le panneau Mélodie du formulaire et ici, au bout de la ligne des accords ; c’est une seule et même case : décochez-la ici, elle est décochée aussi dans le formulaire. Cochée : les accords des notes passent dans l’accompagnement. Décochée : YuE2 chante votre mélodie et invente l’accompagnement. Si les notes n’ont pas d’accords, la case n’est pas affichée."
        ],
        expertTitle: "Pour les experts : les trois plans de mélodie",
        expertIntro: "Derrière les cases se trouve le « plan de mélodie ». Vous pouvez aussi le choisir à la main : Réglages, mode Manuel, ligne « Plan ». Il est sur Auto par défaut, et ce sont alors les cases qui choisissent le plan. Un plan choisi à la main l’emporte : les cases restent en place mais ne peuvent plus être modifiées tant que la ligne n’est pas remise sur Auto. Le plan actuel est marqué dans le tableau.",
        plans: [
          {
            name: "Sans plan",
            text: "Invente lui-même la mélodie et l’accompagnement et passe directement à l’audio.",
            when: "Quand il n’y a pas de notes et que vous voulez juste entendre des idées : c’est « Réfléchir d’abord à la mélodie et aux accords » décochée. Cela ne vaut pas pour les notes : elles sont toujours chantées au moins en « Suivre une mélodie »."
          },
          {
            name: "Suivre une mélodie",
            text: "Chante votre mélodie et invente lui-même l’accompagnement. Vos accords ne sont pas utilisés.",
            when: "Quand vous avez dessiné la voix et voulez que YuE2 invente l’accompagnement : c’est « Chanter avec les accords des notes » décochée."
          },
          {
            name: "Mélodie et accords",
            text: "Prend à la fois votre mélodie et vos accords. Sans notes, il écrit d’abord lui-même une mélodie avec des accords.",
            when: "Quand vous avez choisi des accords et voulez exactement cette harmonie : c’est « Chanter avec les accords des notes » cochée (ou « Réfléchir d’abord à la mélodie et aux accords », quand il n’y a pas de notes)."
          }
        ]
      },
      chords: {
        singNote: "C’est la case « Chanter avec les accords des notes » qui décide si YuE2 utilise vos accords — au bout de la ligne des accords et dans le panneau Mélodie du formulaire. Décochée, le modèle choisit lui-même l’accompagnement, la ligne des accords pâlit et vos accords restent une indication pour vous ; vous pouvez toujours les modifier."
      }
    }
  }
}
