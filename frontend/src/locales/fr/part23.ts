// Machine-translated (fr). Strings added or changed in the last redesign pass; the arrays are repeated whole because mergeParts replaces arrays.
export default {
  notInstalled: {
    download: "Ce n’est pas encore sur cet ordinateur. Il faut télécharger {size}.",
    aceInstead: "En attendant, vous pouvez créer le morceau dans ACE-Step",
    aceInsteadSound: "En attendant, vous pouvez créer un instrumental dans ACE-Step",
    openAce: "Ouvrir ACE-Step",
    modelsLink: "Tous les modèles et ce qui est déjà téléchargé se trouvent dans « Modèles »",
    yue2: {
      text: "YuE2 écrit des morceaux entiers avec chant, sait construire un morceau autour d’une mélodie (SheetSage2) et convertit un morceau en MIDI."
    },
    demucs: {
      text: "Demucs sépare un morceau en voix, batterie, basse et autres."
    },
    stableAudio: {
      text: "Stable Audio 3 crée des instrumentaux et des effets sonores et alimente le repaint, la suite et la reprise de l’éditeur. Il faut deux étapes : installer d’abord le moteur, puis télécharger un modèle ; les trois modèles principaux demandent une connexion à Hugging Face."
    }
  },
  idea: {
    promptTitleSound: "Description pour {engine}",
    resetTitle: "Effacer l’idée et ce qui a été écrit pour recommencer",
    byAssistant: "L’assistant écrit les paroles et le style : il suit l’idée et écrit les paroles dans la langue choisie.",
    byAssistantCpu: "L’assistant écrit les paroles et le style. Un moteur occupe la carte graphique, il écrit donc sur le processeur : les paroles d’un morceau prennent environ une minute.",
    byAssistantInstrumental: "L’assistant écrit la description à partir de votre idée.",
    byAssistantCpuInstrumental: "L’assistant écrit la description. Un moteur occupe la carte graphique, il écrit donc sur le processeur : pour un instrumental, cela prend environ 10 à 20 s.",
    noWriter: "Personne ne peut l’écrire : démarrez ACE-Step ou téléchargez le modèle de l’assistant.",
    promptTitle: "Paroles et style pour {engine}",
    noWriterAssistant: "Le texte de ce moteur est écrit par l’assistant, et son modèle n’est pas téléchargé :",
    sa3Prompt: "Description pour Stable Audio 3",
    guide: {
      steps: [
        {
          title: "Décrire l’idée",
          text: "Une phrase ou deux : le sujet de la chanson, l’ambiance, qui chante, où et quand. Pour un instrumental : le genre, les instruments et l’ambiance."
        },
        {
          title: "Choisir le type et le moteur",
          text: "Chanson avec voix, instrumental ou son, puis ACE-Step, YuE2 ou Stable Audio 3. Un moteur qui ne fait pas ce type ne peut pas être choisi ; un son revient toujours à Stable Audio."
        },
        {
          title: "Laisser l’assistant écrire",
          text: "Cliquez sur « Écrire les paroles et le style » (« Écrire le style » pour un instrumental ACE-Step, « Écrire la description » pour un son et pour Stable Audio) : l’assistant écrit le prompt juste sous la phrase et montre l’étape, le pourcentage et le texte au fur et à mesure. Vous pouvez l’arrêter. Sans l’assistant, un son saute cette étape : le bouton ouvre le formulaire de Stable Audio avec la phrase."
        },
        {
          title: "Modifier le prompt",
          text: "Les tags, les paroles, le tempo, la tonalité et la durée se changent directement dans les champs."
        },
        {
          title: "Générer",
          text: "Générer place les variantes dans la file du moteur, qui le démarre quand leur tour vient, et ouvre Créer : les variantes apparaissent dans la liste de session, nommées d’après l’idée."
        }
      ],
      after: [
        "Une autre variante réécrit le prompt à partir de la même idée.",
        "Ouvrir dans le formulaire place le prompt dans le formulaire du moteur sur la page Créer, avec tous ses réglages.",
        "L’idée et le prompt restent quand vous quittez la page ou la rechargez. Après Générer, ils sont effacés pour la prochaine idée ; Réinitialiser les efface à la main.",
        "Sur la page « Créer », la même idée se trouve dans la ligne d’idée au-dessus du formulaire YuE2 et de « Paroles personnelles » d’ACE-Step : « Écrire les paroles et le style » les place directement dans le formulaire, et « Remettre ce qui était là » rétablit le formulaire. Là où le formulaire demande lui-même une description (« À partir d’une description » d’ACE-Step, Stable Audio), le bouton ✦ se trouve dans le coin du champ et écrit à partir de ce qu’il contient."
      ]
    }
  },
  home: {
    composeHere: "L’assistant écrit les paroles et le style pour le moteur choisi ; vous pouvez les modifier avant de générer",
    composeSound: "L’assistant écrit une description du son avec sa durée, Stable Audio le crée",
    guide: "Comment ça marche"
  },
  create: {
    menu: {
      seed: "seed"
    },
    stage: {
      starting: "Démarrage de {name}",
      loadingModel: "Chargement du modèle",
      loadingLora: "Chargement de la LoRA",
      saving: "Enregistrement",
      firstStart: "Le premier démarrage prend jusqu’à quelques minutes",
      lastTook: "la dernière variante a pris {time}"
    },
    errors: {
      showRaw: "Ce qu’a écrit le moteur",
      hideRaw: "Masquer le texte du moteur",
      toModels: "Ouvrir « Modèles »",
      smartAppControl: {
        title: "Windows n’a pas laissé le moteur démarrer",
        advice: "Windows a bloqué un fichier non signé du moteur (erreur 4551). C’est généralement le « Contrôle intelligent des applications » (Smart App Control). Le moteur ne peut démarrer que s’il est désactivé : « Sécurité Windows » > « Contrôle des applications et du navigateur »."
      },
      outOfMemory: {
        title: "Mémoire de la carte graphique insuffisante",
        advice: "Fermez les autres programmes qui utilisent la carte graphique et réessayez : moins de variantes, une durée plus courte ou la qualité « Brouillon »."
      },
      notInstalled: {
        title: "{engine} n’est pas installé",
        advice: "Vous pouvez l’installer sur la page « Modèles »."
      },
      adapterMissing: {
        title: "L’adaptateur d’instrumental n’est pas installé",
        advice: "Installez-le sur la page « Modèles » ou choisissez « Avec voix »."
      },
      weightsMissing: {
        title: "Le modèle Stable Audio 3 n’est pas téléchargé",
        advice: "Téléchargez-le sur la page « Modèles »."
      },
      startTimeout: {
        title: "Le moteur n’a pas démarré à temps",
        advice: "Réessayez. Si cela se reproduit, envoyez le texte sous « Ce qu’a écrit le moteur » avec votre rapport de bug."
      },
      startFailed: {
        title: "Le moteur n’a pas démarré",
        advice: "Réessayez. Si cela se reproduit, envoyez le texte sous « Ce qu’a écrit le moteur » avec votre rapport de bug."
      },
      startCancelled: {
        title: "Le démarrage du moteur a été arrêté",
        advice: "La variante n’a pas été créée. Vous pouvez la recréer."
      },
      engineStopped: {
        title: "Le moteur s’est arrêté",
        advice: "Il a été arrêté ou s’est fermé tout seul. Réessayez : le moteur redémarre."
      },
      engineRestarted: {
        title: "Le moteur a redémarré et la variante a été perdue",
        advice: "Réessayez."
      },
      noAudio: {
        title: "Le moteur n’a renvoyé aucun son",
        advice: "Réessayez."
      },
      loraFailed: {
        title: "La LoRA ne s’est pas chargée",
        advice: "Réessayez, ou créez sans la LoRA."
      },
      tooLongToContinue: {
        title: "Le morceau est trop long pour être prolongé",
        advice: "Une variante plus courte peut être prolongée."
      },
      cannotContinue: {
        title: "Cette variante ne peut pas être prolongée",
        advice: "Ce dont le moteur a besoin pour prolonger un morceau n’a pas été conservé pour elle. Créez une nouvelle variante et prolongez-la."
      },
      trackGone: {
        title: "La variante à prolonger a été supprimée",
        advice: "Choisissez une autre variante à prolonger."
      },
      internal: {
        title: "Une erreur dans Remiqora",
        advice: "Réessayez. Si cela se reproduit, envoyez le texte sous « Ce qu’a écrit le moteur » avec votre rapport de bug."
      },
      unknown: {
        title: "Le moteur a signalé une erreur",
        advice: "Réessayez."
      }
    },
    savedHint: {
      text: "La variante est déjà dans la Bibliothèque : tout ce que vous créez est enregistré automatiquement. L’étoile l’ajoute aux Favoris.",
      close: "Masquer cette astuce"
    },
    emptyHint: "Remplissez le formulaire et appuyez sur le gros bouton en dessous. Si le moteur n’est pas lancé, il démarre tout seul ; le premier démarrage prend jusqu’à quelques minutes.",
    failed: "Ça n’a pas marché. Appuyez sur « Répéter avec ces réglages », puis sur le gros bouton sous le formulaire.",
    idea: {
      writeStyle: "Écrire le style"
    }
  },
  header: {
    guide: {
      nextTitle: "Et ensuite",
      glossaryTitle: "Les mots que vous rencontrerez ici",
      lead: "Remiqora est un studio de musique par IA qui tourne entièrement sur cet ordinateur. Ci-dessous : d’abord comment faire votre premier morceau, puis où se trouve chaque chose.",
      map: {
        ace: "Morceaux et instrumentaux rapides à partir d’une description ou de vos propres paroles ; avec un morceau de référence aussi une reprise, une section repeinte, une partie ajoutée ou extraite, une composition terminée.",
        idea: "Le moyen le plus simple, directement sur la page d’accueil : une phrase et « Écrire les paroles et le style », et un modèle de langage local écrit le prompt pour le moteur. Modifiez-le et créez le morceau."
      },
      gpu: [
        "Les moteurs ne tiennent pas ensemble sur la carte graphique, donc un seul fonctionne à la fois. Un moteur se choisit sur la page « Créer » et se lance avec le bouton principal de son formulaire : tant qu’il est arrêté, le bouton s’intitule « Démarrer … et créer ». Celui qui tournait est arrêté.",
        "Le premier démarrage prend quelques minutes, le temps que le modèle se charge dans la mémoire vidéo. Le bouton d’état dans l’en-tête montre le moteur présent sur le GPU et le remplissage de la mémoire vidéo ; un clic montre qui occupe quelle quantité de mémoire, le bouton Décharger et le chemin vers Modèles.",
        "Décharger arrête une génération ou un entraînement en cours, c’est pourquoi le bouton demande d’abord confirmation."
      ],
      steps: [
        {
          title: "Choisir un moteur",
          text: "Ouvrez « Créer » : les moteurs sont à gauche, YuE2, ACE-Step et Stable Audio. Pour un premier morceau avec chant, prenez YuE2. Tant qu’il est arrêté, le bouton principal du formulaire s’intitule « Démarrer YuE2-3B et créer » : il lance le moteur lui-même. Le premier démarrage prend quelques minutes."
        },
        {
          title: "Décrire le morceau",
          text: "Saisissez les paroles et le style dans le formulaire. Ou écrivez l’idée en une phrase dans la ligne au-dessus du formulaire et appuyez sur « Écrire les paroles et le style » : l’assistant remplit les champs. Choisissez la durée et le nombre de variantes, puis appuyez sur le bouton principal."
        },
        {
          title: "Écoutez les variantes",
          text: "Les variantes apparaissent dans la session à côté du formulaire (en dessous sur un téléphone). Pendant l’attente, la ligne de la variante montre ce qui se passe : d’abord le démarrage du moteur, puis la création du morceau. Tout ce qui est créé est enregistré automatiquement dans la bibliothèque."
        },
        {
          title: "Séparer en stems",
          text: "Voix, batterie, basse et le reste en un clic : Séparer en stems dans le menu d’une variante, l’onglet Stems et notes de la bibliothèque, ou directement dans l’éditeur."
        },
        {
          title: "Construire dans l’éditeur",
          text: "Disposez les stems sur des pistes, ajoutez des parties avec l’arrangeur IA, réglez les effets."
        },
        {
          title: "Exporter",
          text: "Mixez en WAV ou MP3, ou exportez les pistes avec un projet Reaper ou DAWproject."
        }
      ],
      tips: [
        "Vous ne savez pas comment décrire un style ? Commencez sur la page d’accueil : décrivez la musique en une phrase, l’assistant écrit le prompt et vous le modifiez.",
        "Presque, mais pas tout à fait ? Repeindre une seule zone est souvent plus rapide que de générer à nouveau.",
        "Le morceau de référence pour une reprise ou une nouvelle partie peut venir directement de la bibliothèque.",
        "Chaque section a son propre bouton d’aide ; l’éditeur a aussi une feuille de raccourcis à part.",
        "L’éditeur n’enregistre pas automatiquement : cliquez sur Enregistrer avant de quitter la page ; si vous oubliez, l’éditeur vous le demande."
      ],
      glossary: [
        {
          word: "Moteur",
          text: "un modèle qui produit le son : YuE2-3B, ACE-Step 1.5 ou Stable Audio 3. Un seul moteur tourne à la fois sur la carte graphique."
        },
        {
          word: "Variante",
          text: "une version d’un morceau issue d’un appui sur le bouton principal du formulaire. Demandez plusieurs variantes à la fois et gardez la meilleure."
        },
        {
          word: "Stems",
          text: "les parties séparées d’un morceau : voix, batterie, basse et le reste."
        },
        {
          word: "Seed",
          text: "le nombre à partir duquel démarre le hasard. Le même seed avec les mêmes réglages reproduit presque une variante ; le dé à côté en donne un nouveau à chaque variante."
        },
        {
          word: "Prompt",
          text: "le texte pour le moteur : le style, des tags, les paroles ou la description d’un son. Écrivez-le vous-même ou laissez l’assistant le faire."
        },
        {
          word: "LoRA",
          text: "un petit complément pour ACE-Step, entraîné sur vos propres morceaux pour sonner dans leur style."
        },
        {
          word: "MIDI",
          text: "des notes sans son que comprennent les logiciels de musique. Remiqora convertit un morceau ou un stem en MIDI."
        },
        {
          word: "ABC",
          text: "des notes écrites en texte simple. YuE2 et SheetSage2 gardent la mélodie ainsi ; collez-la dans « Notes » avec « Coller de l’ABC »."
        },
        {
          word: "DAW",
          text: "un logiciel pour enregistrer et mixer de la musique, comme Reaper, Cubase ou Bitwig. L’éditeur y exporte les pistes."
        }
      ]
    },
    helpSections: {
      ace: {
        text: "Le formulaire a deux modes. « À partir d’une description » : décrivez la musique avec des mots simples, le modèle écrit les paroles et le style. « Paroles personnelles » : des paroles avec des repères [Verse] / [Chorus] et le style en tags ; la case « Sans voix » au-dessus des paroles crée un instrumental. Sous le formulaire se trouvent le bouton « Morceau de référence » (reprise, repeindre une section, extraire une partie, ajouter une partie, terminer la composition), « Durée » et, s’il y a plusieurs modèles, le modèle ; à côté du bouton principal, 1, 2 ou 4 variantes. « Réglages » contient le seed, « Créer une pochette » et le réglage fin : « Simple » (tempo, mode, format et la LoRA) ou « Manuel » (tous les paramètres, la force de la LoRA et la liste de vos LoRA)."
      },
      yue: {
        text: "YuE2-3B écrit un morceau entier, avec chant ou en instrumental. Le formulaire contient les paroles, le style et deux boutons : « Mélodie » et « Durée ». « Mélodie » offre trois voies : « YuE2 l’invente », le morceau tout de suite, où la case « Réfléchir d’abord à la mélodie et aux accords » donne de meilleurs résultats mais prend un peu plus de temps ; « YuE2 écrit, je corrige », d’abord les notes seules, à écouter et corriger avant que le morceau soit chanté dessus ; « La mienne », vos propres notes : « D’un morceau » (depuis le disque ou la bibliothèque, SheetSage2 relève la mélodie), MIDI, « Coller de l’ABC » ou « Dessiner ». Quand les notes ont des accords, la case « Chanter avec les accords des notes » apparaît. « Réglages » contient la qualité, le seed, « Créer une pochette » et « Réglages de performance » ; sous « Manuel », dans le groupe « Mélodie », la ligne « Plan » définit le plan directement."
      },
      sa3: {
        text: "Stable Audio 3 crée en quelques secondes de la musique instrumentale et des effets sonores, sans chant. Choisissez « Musique » ou « Son » et remplissez la « Description » comme le ferait une bibliothèque de samples : genre, instruments, ambiance, tempo, ou la source d’un son et la manière dont il est produit. L’anglais donne les meilleurs résultats ; « Écrire la description », dans le coin du champ, la réécrit depuis n’importe quelle langue. Dessous, vous pouvez ajouter « Ce qu’il faut éviter ». Plus bas se trouvent le bouton « Morceau de référence » (reprise, repeindre une zone, prolonger), « Durée » et le modèle ; à côté du bouton principal, 1, 2 ou 4 variantes. Le même moteur sert l’arrangeur IA et les samples de l’éditeur, où il repeint, prolonge et fait des reprises en écoutant l’audio des deux côtés de la zone. Les poids principaux sont protégés : acceptez la licence sur Hugging Face, enregistrez votre token et téléchargez un modèle dans « Modèles et réglages »."
      },
      notes: {
        text: "« Notes » est l’espace de travail de YuE2 : le bouton « Notes » sous YuE2 dans la barre de « Créer » ; il s’ouvre à droite à la place de la session. Il affiche et modifie la mélodie du morceau, avec les paroles sous les notes. Vous pouvez dessiner les notes, les jouer au piano, les relever depuis un morceau fini (« D’un morceau… », SheetSage2), charger un fichier MIDI ou coller de l’ABC. Les modifications vont directement dans le formulaire de YuE2, et la variante suivante est chantée dessus."
      },
      covers: {
        text: "Une pochette est dessinée sur cet ordinateur par le modèle Z-Image Turbo. Cochez « Créer une pochette » dans les « Réglages » du formulaire et une pochette pour toutes les variantes arrive après le morceau ; ou créez-la plus tard avec le bouton de la carte d’un morceau dans la bibliothèque, aussi pour plusieurs morceaux sélectionnés à la fois. « Concevoir la pochette » modifie la description de l’image et ajoute une légende avec le titre. Le modèle de pochettes s’installe séparément : voir « Modèles et réglages »."
      },
      idea: {
        text: "Sur la page d’accueil, décrivez une chanson, un instrumental ou un son en une phrase ou deux et choisissez le moteur ; la langue des paroles et qui écrit le prompt se trouvent sous « Plus ». Avec « Écrire les paroles et le style » (« Écrire le style » pour un instrumental ACE-Step), l’assistant de prompt, un modèle Qwen3.5 local, écrit le prompt au format du moteur : tags de style, paroles par sections, tempo et tonalité. Modifiez-le, générez, ou ouvrez-le dans le formulaire du moteur. Pour un son, l’assistant écrit une description pour Stable Audio ; sans le modèle de l’assistant, la phrase passe telle quelle dans son formulaire. Sur la page « Créer », c’est la ligne d’idée au-dessus du formulaire YuE2 et au-dessus de « Paroles personnelles » d’ACE-Step qui le fait ; dans le mode « À partir d’une description » d’ACE-Step et dans Stable Audio, c’est le bouton ✦ dans le champ. Le modèle et le périphérique de l’assistant se règlent dans « Modèles et réglages »."
      }
    }
  },
  aceGen: {
    styleHint: "l’anglais donne les meilleurs résultats",
    styleHintFull: "Des tags séparés par des virgules, de préférence en anglais : le modèle les comprend plus précisément.",
    refFile: "Fichier du morceau de référence",
    refAudio: "Morceau de référence",
    enterStyle: "Indiquez un style : quelques tags séparés par des virgules, par exemple synthwave, female vocal, 80s.",
    manual: {
      refTitle: "Morceau de référence",
      noLmWithRef: "inutilisé avec un morceau de référence",
      needRef: "avec un morceau de référence"
    },
    help: {
      lyrics: {
        intro: "Écrivez ou collez les paroles du morceau. Dans la vue « Blocs », chaque partie du morceau est un bloc à part. Ajoutez des parties avec les boutons « + Verse », « + Chorus », « + Bridge » et « + Outro » sous le texte, et changez le nom d’une partie dans le menu de son bloc.",
        sectionsTitle: "À quoi sert chaque partie",
        textTitle: "La vue « Texte »",
        textIntro: "La vue « Texte » montre la même chose sous forme de tags entre crochets : chaque tag est sur sa propre ligne avant sa partie. Ici, vous pouvez aussi écrire des tags qui ne sont pas dans le menu.",
        sections: [
          "Un couplet raconte l’histoire. Chaque couplet a ses propres paroles.",
          "Le refrain est l’idée principale du morceau. Il revient plusieurs fois.",
          "Le pont change l’ambiance vers la fin. Il n’y en a généralement qu’un.",
          "L’outro termine le morceau.",
          "L’intro, le pré-refrain et l’interlude se trouvent dans le menu du bloc."
        ],
        tips: [
          "Répétez le refrain mot pour mot à chaque fois : ainsi le modèle garde une seule mélodie pour lui sur tout le morceau.",
          "Les lignes courtes (5 à 10 syllabes) s’accordent à la mélodie de façon plus prévisible que les longues. Coupez une longue ligne en deux.",
          "Adaptez la quantité de texte à la durée : pour 2 minutes, 2 couplets et 2 refrains suffisent en général ; à partir de 3 minutes, ajoutez un pont. Un texte trop long pour une durée courte est « tassé » par le modèle.",
          "Pour un morceau entièrement instrumental, cochez « Sans voix » au lieu d’écrire des paroles qui ne sont que [Interlude] : c’est plus fiable.",
          "La ponctuation (virgules, points de suspension) influence le phrasé et les pauses du chant — utilisez-la à dessein, pas seulement selon les règles d’orthographe."
        ]
      },
      remix: {
        title: "Morceau de référence",
        unavailable: "L’ensemble des scénarios disponibles dépend du modèle choisi — les options non prises en charge sont grisées dans le formulaire. Essayez un autre modèle (avec le bouton « Modèle » en bas du formulaire, ou dans « Réglages ») si vous avez besoin d’un scénario précis. Importez le morceau de référence dans un format dont le modèle peut extraire le son (wav/mp3/flac) — les fichiers très longs (plusieurs minutes) peuvent allonger sensiblement le traitement.",
        params: [
          "<b>Force de conservation de l’original</b> (0–1) : plus proche de 0, le modèle ignore en grande partie la référence et génère presque de zéro à partir du style ; plus proche de 1, le résultat reste très proche du morceau d’origine, comme une légère réécriture. Pour une reprise dans un genre très différent, prenez 0.3–0.5 ; pour un remaster soigné, 0.7–0.9.",
          "<b>Les bornes de la section</b> (repaint) se comptent en secondes depuis le début de la référence — la fin doit être supérieure au début et ne pas dépasser la durée du morceau importé ; le reste du morceau reste comme dans l’original, le raccord se fait automatiquement."
        ]
      }
    },
    assistNote: "Ainsi, ACE-Step invente lui-même les paroles, pendant la création. ✦ les écrit tout de suite, dans « Paroles personnelles », pour que vous les modifiiez.",
    assistTitle: "L’assistant écrit le style, les paroles, le tempo et la tonalité d’après la description et les ouvre dans « Paroles personnelles »",
    simpleLabel: "Décrivez la musique"
  },
  yueGen: {
    shortSong: "Les paroles suffisent pour environ {time}. Ajoutez des lignes ou fixez la durée.",
    shortSongLines: "Les paroles sont courtes, donc le morceau sera court. Ajoutez des lignes ou fixez la durée.",
    shortSongLength: "Choisir une durée",
    stylePlaceholder: "French, synthwave, female vocal, melancholic, 80s",
    styleHint: "en anglais, d’abord la langue du morceau",
    styleHintFull: "Des tags séparés par des virgules, en anglais. Le premier tag est la langue du morceau : English, Russian, Spanish…",
    styleNonLatin: "{engine} comprend les tags de style en anglais. Si vous ne savez pas comment nommer le style, écrivez l’idée en une phrase dans la ligne au-dessus du formulaire : l’assistant choisira les tags.",
    enterStyle: "Indiquez un style : quelques tags séparés par des virgules, la langue du morceau en premier. Par exemple : English, pop, female vocal.",
    qualityHints: {
      draft: "Pour essayer des idées : le son est un peu plus simple, mais la carte graphique a besoin de moins de mémoire. Dure à peu près autant que « Normal ».",
      normal: "Un bon son en un temps habituel. Convient presque toujours.",
      final: "Pour un morceau fini : un son plus propre, plus proche du style ; chaque variante est un peu plus lente et la carte graphique a besoin de plus de mémoire. Faites 2 ou 3 variantes et gardez la meilleure."
    },
    help: {
      lyrics: {
        intro: "Écrivez ou collez les paroles du morceau. Dans la vue « Blocs », chaque partie du morceau est un bloc à part. Ajoutez des parties avec les boutons « + Verse », « + Chorus », « + Bridge » et « + Outro » sous le texte, et changez le nom d’une partie dans le menu de son bloc.",
        sectionsTitle: "À quoi sert chaque partie",
        textTitle: "La vue « Texte »",
        textIntro: "La vue « Texte » montre la même chose sous forme de tags entre crochets : chaque tag est sur sa propre ligne avant sa partie.",
        sections: [
          "Un couplet raconte l’histoire. Chaque couplet a ses propres paroles.",
          "Le refrain est l’idée principale du morceau. Il revient plusieurs fois.",
          "Le pont change l’ambiance vers la fin. Il n’y en a généralement qu’un.",
          "L’outro termine le morceau.",
          "L’intro et le pré-refrain se trouvent dans le menu du bloc."
        ],
        tips: [
          "Répétez le refrain mot pour mot à chaque fois : ainsi YuE2 garde une seule mélodie pour lui.",
          "Les lignes courtes s’accordent mieux à la mélodie que les longues. Coupez une longue ligne en deux.",
          "Si le morceau est chanté sur vos notes, le rythme des lignes doit correspondre à peu près à celui des notes : une note par syllabe. Sinon, YuE2 doit étirer ou comprimer les mots pour les faire tenir sur la mélodie."
        ]
      }
    }
  },
  sa3Gen: {
    assistNote: "Toutes les langues conviennent : ✦ le réécrit en anglais, comme Stable Audio le comprend le mieux.",
    promptHint: "L’anglais fonctionne le mieux ; « Écrire la description » la réécrit depuis n’importe quelle langue. Nommez le genre, les instruments, l’ambiance et le tempo ; pour un son, sa source, la façon dont il se produit et la pièce.",
    lengthFromRef: "La durée est fixée par le morceau de référence :",
    manual: {
      textOnly: "seulement sans morceau de référence",
      fromRef: "fixé par le morceau de référence"
    },
    ref: {
      toggle: "Morceau de référence",
      needRef: "Choisissez d’abord un morceau de référence.",
      help: {
        title: "Morceau de référence"
      }
    }
  }
}
