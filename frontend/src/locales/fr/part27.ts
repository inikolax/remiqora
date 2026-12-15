// Machine-translated (fr). ACE Music, instrumental YuE2 and related interface strings.
export default {
  "header": {
    "guide": {
      "compare": [
        {
          "label": "Idéal pour",
          "ace": "Des chansons et instrumentaux rapides, beaucoup de variantes à la suite",
          "yue": "Une chanson entière avec voix d’un seul coup",
          "sa3": "Instrumentaux, effets sonores et samples ; complète et prolonge l’audio dans l’éditeur",
          "am": "Chansons avec voix jusqu’à 10 minutes en 48 kHz, avec des notes visibles et modifiables"
        },
        {
          "label": "Travail à partir d’un morceau",
          "ace": "Reprise, repaint d’une section, ajout d’une partie, extraction d’une partie, prolongement",
          "yue": "Une chanson sur la mélodie d’un autre morceau : Mélodie, puis La mienne dans le formulaire, avec SheetSage2 ou un fichier MIDI",
          "sa3": "Repaint d’une zone, prolongement, reprise dans un autre style (audio vers audio) ; pas de parties par-dessus un mix",
          "am": "Une reprise de n’importe quel morceau de la bibliothèque (sa mélodie et ses accords sont suivis) ; régénérer une prise à partir d’un point ; les notes d’une chanson"
        },
        {
          "label": "Votre propre style",
          "ace": "Une LoRA entraînée sur vos morceaux",
          "yue": "Non",
          "sa3": "Non (la prise en charge des LoRA est prévue)",
          "am": "Non (le style est la description ; « Garder mon style tel quel » la conserve exactement)"
        },
        {
          "label": "Durée",
          "ace": "De 10 à 300 secondes, 1, 2 ou 4 variantes par exécution",
          "yue": "Aussi long que les paroles l’exigent, ou de 1 à 8 minutes ; 1 à 4 variantes par exécution",
          "sa3": "Jusqu’à 6 minutes (medium) ou 2 minutes (small) ; 1, 2 ou 4 variantes par exécution, en secondes par exécution",
          "am": "Jusqu’à 10 minutes (vide : les paroles décident, 30 s au minimum) ; de 1 à 4 prises par lancement"
        },
        {
          "label": "MIDI",
          "ace": "Non",
          "yue": "Un morceau ou un stem en MIDI (MuScriptor)",
          "sa3": "Non",
          "am": "Les notes s’exportent en MIDI et vers un DAW"
        },
        {
          "label": "Licence",
          "ace": "MIT : usage commercial autorisé ; vérifiez les conditions actuelles avant de publier",
          "yue": "Usage non commercial uniquement",
          "sa3": "Stability AI Community License : gratuite sous 1 M USD par an ; instrumental uniquement, sans voix",
          "am": "Licence communautaire ACE Music v1 Flash : sorties libres d’utilisation, y compris commerciale ; mentionnez ACE Music (acemusic.ai)"
        }
      ],
      "map": {
        "am": "Une chanson avec voix jusqu’à 10 minutes en 48 kHz. Mélodie de trois façons (la sienne, les notes d’abord, d’après vos notes), une reprise de n’importe quel morceau, une prise refaite à partir d’un point. Rapide avec vLLM INT4."
      }
    },
    "desc": {
      "am": "Chansons jusqu’à 10 minutes, notes, reprises"
    },
    "helpSections": {
      "am": {
        "title": "ACE Music V1 Flash : des chansons avec notes",
        "text": "Chansons avec voix jusqu’à 10 minutes en 48 kHz. Écrivez les paroles avec des balises [Verse] / [Chorus] (en blocs ou en texte ; un tiret et une note d’arrangement après une balise orientent cette partie) et le style, ou remplissez-les à partir des exemples du moteur. Le bouton Mélodie choisit à qui appartient la mélodie : ACE Music l’invente (avec « Écrire d’abord les notes », il écrit les notes puis les chante ; elles s’ouvrent dans Notes), ACE Music écrit les notes pour que vous les corrigiez, vos propres notes de la page Notes, ou une reprise d’un morceau de la bibliothèque ou d’un fichier (la chanson suit la mélodie et les accords de ce morceau). Dans le menu d’une prise, « Régénérer à partir d’un point » garde la prise jusqu’à un instant ou une mesure et réécrit le reste. Les réglages contiennent le tempo, la tonalité et la métrique, la seed et l’échantillonnage par étape avec ses valeurs par défaut ; « Rendu à la fin » construit l’audio en une fois, contre le souffle. Le modèle de langage tourne avec vLLM (INT4 est le plus rapide), FP8, BF16 ou transformers simple : choisissez-le dans Modèles. Les chansons peuvent être utilisées commercialement ; mentionnez ACE Music (acemusic.ai). Sur un Mac avec Apple silicon, il tourne avec MLX : le modèle de langage en 4 bits, environ 11,9 Go de modèles ; sur un MacBook Air M5 avec 24 Go, il a utilisé jusqu'à 7,4 Go de mémoire."
      }
    }
  },
  "footer": {
    "aceMusicNote": "Les sorties peuvent être utilisées commercialement. Un produit qui l’utilise doit citer « ACE Music » avec un lien vers acemusic.ai ; l’offrir comme service de génération de musique nécessite une licence distincte. N’imitez pas de vrais chanteurs. Le code est sous Apache-2.0."
  },
  "yueGen": {
    "sections": {
      "intro": "+ Intro",
      "preChorus": "+ Pré-refrain"
    },
    "instrumental": {
      "label": "Voix",
      "vocals": "Avec voix",
      "instrumental": "Instrumental",
      "structure": "Structure",
      "structureHint": "Seulement des balises de section, une par ligne : [intro], [verse], [pre-chorus], [chorus], [bridge], [outro]. Les durées sont facultatives : [verse 0:15-0:45]. Laissez vide et le modèle choisit.",
      "reloadNote": "La première prise après le passage entre voix et instrumental est plus longue : le modèle est rechargé.",
      "notInstalled": "L’adaptateur instrumental n’est pas installé.",
      "link": "Ouvrir Modèles"
    },
    "writingNotes": "Écriture des notes…",
    "noNotesReturned": "Le modèle n’a renvoyé aucune note.",
    "continuing": {
      "banner": "Suite de « {title} » ({length}). Ajoutez de nouvelles lignes aux paroles pour la nouvelle partie.",
      "add": "Ajouter",
      "cancel": "Annuler la suite"
    }
  },
  "library": {
    "filters": {
      "ace_music": "ACE Music"
    },
    "origin": {
      "ace_music": "ACE Music"
    }
  },
  "create": {
    "idea": {
      "placeholder": {
        "ace_music": "En une phrase : de quoi parle la chanson"
      }
    },
    "rail": {
      "ace_music": "Flash"
    },
    "engines": {
      "ace_music": "Chansons, notes, reprises"
    },
    "continueSong": "Poursuivre la chanson",
    "aceMusicSite": "Le site d’ACE Music : acemusic.ai"
  },
  "libraryPage": {
    "aceMusicCredit": "Réalisé avec ACE Music (acemusic.ai)",
    "aceMusicLicenceHint": "Licence communautaire ACE Music v1 Flash : les chansons peuvent être utilisées librement, y compris commercialement ; mentionnez ACE Music avec un lien vers acemusic.ai."
  },
  "score": {
    "lane": {
      "clearVocal": "Vider la voix : retirer toutes ses notes"
    },
    "empty": {
      "leadAce": "Il ne vous faut des notes que si vous voulez votre propre mélodie. Sans elles, ACE Music en invente une lui-même."
    }
  },
  "notInstalled": {
    "aceMusic": {
      "title": "ACE Music V1 Flash n’est pas configuré",
      "text": "ACE Music V1 Flash crée des chansons avec voix jusqu’à 10 minutes. Il n’est pas installé sur cet ordinateur.",
      "size": "environ 13 Go",
      "manual": "Pour l'ajouter à une installation depuis les sources, lancez setup_models.bat -AceMusic (Windows), ./setup_models.sh --ace-music (un Mac avec Apple silicon) ou ACE_MUSIC=1 ./setup_linux.sh (Linux) depuis le dossier de Remiqora.",
      "notOffered": "L'application de bureau n'installe ACE Music V1 Flash que sous Windows et sur les Mac avec Apple silicon : il n'est pas disponible sur ce système."
    }
  },
  "idea": {
    "engineHint": {
      "am": "ACE Music : une chanson avec voix jusqu’à 10 minutes ; l’assistant écrit le style et les paroles, les notes et les reprises se trouvent dans son formulaire."
    }
  },
  "models": {
    "aceMusic": {
      "loopDepth": "Profondeur de boucle",
      "loopDepthHint": "Le modèle de langage d’ACE Music (Qwen3.5, 2 milliards de paramètres) fait passer ses couches intermédiaires plusieurs fois en boucle sur chaque token. Plus de passages, c’est plus de « réflexion » par token : une musique un peu meilleure et des mots plus clairs, mais plus lente. Les poids ont été entraînés aux trois profondeurs, donc chacune est un mode pris en charge. L’audio (DiT et décodeur) ne change pas. Appliqué au prochain démarrage du moteur.",
      "depth1Desc": "Le plus rapide. Dans les tests des auteurs : SongBench 6,463, erreurs de mots (PER) 9,3 %. Ici, avec transformers, une chanson de 30 s avec notes a pris 33,5 s contre 37,5 s à la profondeur 2.",
      "depth2Desc": "Le réglage par défaut des auteurs. Leurs tests : SongBench 6,484, PER 8,4 %.",
      "depth3Desc": "Meilleur score moyen dans les tests des auteurs : SongBench 6,509, PER 8,3 %. Ici, avec vLLM INT4, une chanson de 25–30 s avec notes a pris 9 s, à peu près aussi vite qu’à la profondeur 2.",
      "depth1": "1 — plus rapide",
      "depth2": "2 — par défaut",
      "depth3": "3 — meilleure qualité mesurée (plus lent)",
      "lm": "Modèle de langage",
      "lmHint": "Ce qui fait tourner le modèle de langage. Il écrit le plan, les notes et les tokens de musique (25 par seconde de chanson), la partie la plus longue du travail ; l’audio (DiT et décodeur) n’en dépend pas. Le changer redémarre le moteur. La même seed donne des chansons différentes selon les environnements d’exécution.",
      "lm_transformers_bf16_desc": "Les poids d’origine, sans compression, vLLM n’est pas nécessaire. Environ 33 tokens/s : ici une chanson de 30 s prend 33–37 s, une de 4 minutes environ 5 minutes. Le moteur démarre en une minute environ.",
      "lm_vllm_int4_desc": "Poids compressés sur 4 bits (2 Go). Ici sur une RTX 4080 : 30 s sans notes en 9 s, avec notes en 11 s, 2 minutes avec notes en 44 s (3,5 à 4 fois plus rapide que transformers). Le premier démarrage prend environ 3 minutes pendant que vLLM construit son graphe, les suivants sont plus rapides. vLLM prend presque toute la mémoire vidéo libre (14,4 sur 16 Go ici), donc d’autres modèles ne tiendront pas à côté.",
      "lm_vllm_fp8_desc": "Poids sur 8 bits (2,6 Go) : plus précis que INT4, un peu plus lent. Une solution de repli si INT4 se met à boucler sur un seul son (les auteurs ont vu ce bogue sous Windows avec INT8). Ici à la profondeur 3, une chanson de 25 s avec notes a pris 9 s, aussi vite qu’INT4 ; le premier démarrage a pris environ 2,5 minutes.",
      "lm_vllm_bf16_desc": "Les poids d’origine (3,9 Go) via vLLM : la même précision que transformers, bien plus rapide. C’est l’option vLLM qui prend le plus de mémoire vidéo. Ici à la profondeur 3, une chanson de 3 minutes avec notes a pris environ 1,5 minute (94–107 s pour 2:56–3:17).",
      "lmMlx": "MLX sur Apple silicon, 4 bits",
      "lmMlxDesc": "Sur un Mac, les trois modèles tournent sur MLX : le modèle de langage que ses auteurs ont quantifié en 4 bits, accéléré par le modèle brouillon, ainsi que le DiT et le décodeur audio. Il n'y a rien à choisir ici : les autres options ne fonctionnent que sur une carte NVIDIA. Sur les puces autres que Max et Ultra, la chanson est d'abord écrite puis rendue, vous ne l'entendez donc qu'une fois terminée.",
      "depth1DescMlx": "La plus rapide. Dans les tests des auteurs : SongBench 6.463, erreurs de mots (PER) 9.3 %.",
      "depth3DescMlx": "Meilleur score moyen dans les tests des auteurs : SongBench 6.509, PER 8.3 %.",
      "lmMissing": "non installé",
      "lm_transformers_bf16": "transformers, BF16 : sans vLLM, plus lent (~33 tok/s)",
      "lm_vllm_int4": "vLLM, INT4 : le plus rapide",
      "lm_vllm_fp8": "vLLM, FP8",
      "lm_vllm_bf16": "vLLM, BF16"
    },
    "parts": {
      "yue2-instrumental": {
        "name": "Adaptateur instrumental YuE2",
        "text": "Permet à YuE2 de créer des instrumentaux, des chansons sans voix. Un LoRA de Mothersuperior sous CC BY-NC 4.0 ; sa fiche de modèle n’autorise qu’un usage non commercial."
      },
      "ace-music-main": {
        "name": "Modèles principaux d’ACE Music",
        "text": "Le DiT, le décodeur audio et la configuration. ACE Music ne fonctionne pas sans eux."
      },
      "ace-music-lm-int4": {
        "name": "Modèle de langage INT4",
        "text": "Pour vLLM : le plus rapide, celui par défaut là où vLLM est installé."
      },
      "ace-music-lm-bf16": {
        "name": "Modèle de langage BF16",
        "text": "Non quantifié : l’environnement Transformers en a besoin (sans vLLM), et vLLM peut aussi l’utiliser."
      },
      "ace-music-lm-fp8": {
        "name": "Modèle de langage FP8",
        "text": "Pour vLLM : plus proche de l’original qu’INT4, un fichier plus gros."
      },
      "ace-music-lm-mlx-4bit": {
        "name": "Modèle de langage, MLX 4 bits",
        "text": "Le modèle de langage que les auteurs ont quantifié pour MLX. ACE Music sur un Mac fonctionne avec lui."
      },
      "ace-music-drafter": {
        "name": "Modèle brouillon",
        "text": "Propose plusieurs tokens à la fois que le modèle de langage vérifie, ce qui accélère l'écriture de la chanson. ACE Music fonctionne aussi sans lui, mais plus lentement."
      }
    }
  },
  "aceMusic": {
    "style": "Description du style",
    "stylePlaceholder": "p. ex. voix féminine, synth pop chaleureuse, 110 bpm, rêveur",
    "lyrics": "Paroles",
    "lyricsHint": "Utilisez des balises [Verse] / [Chorus]. Vide signifie instrumental.",
    "length": "Durée, s",
    "seed": "Seed",
    "seedPlaceholder": "aléatoire",
    "takes": "Prises",
    "needStyle": "Décrivez d’abord le style.",
    "needLength": "La durée est de 10 à 600 secondes.",
    "generate": "Générer",
    "failed": "Impossible de mettre les prises en file d’attente.",
    "auto": "Auto",
    "tabs": {
      "song": "Chanson",
      "melody": "Mélodie",
      "ref": "D’après un morceau",
      "tuning": "Réglages"
    },
    "fromTrack": {
      "title": "Reprise d’un morceau",
      "hint": "Une nouvelle chanson dans un autre style qui suit la mélodie et les accords d’un morceau de la bibliothèque ou d’un fichier.",
      "none": "Aucun morceau choisi : la chanson est créée à partir du style et des paroles.",
      "coverMelody": "C’est une reprise : sa mélodie vient du morceau (onglet D’après un morceau).",
      "retake": "Pour régénérer une prise à partir d’un point, utilisez « Régénérer à partir d’un point » dans son menu de la session."
    },
    "lockCaption": "Garder mon style tel quel",
    "lockCaptionHint": "Par défaut, le modèle réécrit le style dans son propre plan (il ajoute des instruments, des voix). Cette option garde vos mots exactement : utile pour les instrumentaux, les instruments solo et les consignes précises.",
    "examples": {
      "title": "Exemples ACE Music",
      "language": "Langue",
      "family": "Famille de genres",
      "all": "Tous",
      "instrumental": "Instrumental",
      "pick": "Exemple ({n})",
      "use": "Remplir le style et les paroles"
    },
    "autoLength": "selon les paroles",
    "autoModel": "choix du modèle",
    "minLength": "La durée est de 10 à 600 secondes.",
    "default": "par défaut",
    "bpm": "Tempo, BPM",
    "key": "Tonalité",
    "metre": "Métrique",
    "frameHint": "Durée vide : les paroles décident (30 s au minimum). Tempo, tonalité et métrique vides : le modèle les choisit dans son plan.",
    "outOfRange": "{field} : {range}",
    "pause": "Pause",
    "resume": "Reprendre",
    "melody": {
      "label": "Mélodie",
      "new": "Nouvelle",
      "plan": "Notes d’abord",
      "notes": "D’après les notes",
      "hint": {
        "new": "Le modèle crée la mélodie en chantant, sans notes. La façon la plus rapide.",
        "plan": "Le modèle écrit d’abord les notes, puis les chante. Plus lent (environ 2 s de plus par seconde de chanson) ; les notes sont conservées avec la prise et s’ouvrent dans Notes.",
        "notes": "La chanson est chantée d’après les notes de Notes : écrites ici, par YuE2, dessinées ou importées."
      },
      "hintNoNotes": "Il n’y a pas encore de notes : ouvrez Notes, ou laissez ACE Music les écrire (Notes seulement).",
      "clear": "Effacer les notes"
    },
    "form": {
      "byModel": "ACE Music l’invente",
      "byModelHint": "La chanson tout de suite, ACE Music invente lui-même la mélodie",
      "byModelKept": "La chanson tout de suite, ACE Music invente lui-même la mélodie. Les notes restent dans le formulaire",
      "notesFirst": "Écrire d’abord les notes",
      "notesFirstHint": "Les notes sont conservées avec la prise et s’ouvrent dans Notes ; environ 2 s de plus par seconde de chanson",
      "writeTitle": "ACE Music écrit, je corrige",
      "writeHint": "Seulement les notes d’abord, sans audio : écoutez-les et corrigez-les dans Notes, et seulement ensuite la chanson les chante",
      "writing": "ACE Music écrit les notes…",
      "aceNotes": "Notes d’ACE Music",
      "mineLead": "ACE Music chante votre mélodie",
      "coverValue": "Reprise : {title}",
      "coverDots": "Reprise…",
      "coverPick": "Quel morceau la chanson suit :",
      "lengthAuto": "Selon les paroles : le modèle choisit la durée, 30 s au minimum",
      "lengthCover": "Aussi longue que le morceau source",
      "frame": "Tempo, tonalité et métrique",
      "frameHint": "Vide : le modèle les choisit dans son plan."
    },
    "sketch": {
      "button": "Notes seulement",
      "tip": "ACE Music écrit les notes pour ce style et ces paroles sans créer d’audio ; elles s’ouvrent dans Notes pour être modifiées.",
      "running": "Écriture des notes :",
      "replace": "Des notes existent déjà. Les remplacer par de nouvelles ?",
      "notReady": "ACE Music n’a pas été prêt à temps.",
      "failed": "ACE Music n’a écrit aucune note.",
      "lost": "ACE Music a cessé de répondre, donc les notes n’ont pas été écrites.",
      "changed": "Les notes ont été modifiées pendant qu’ACE Music écrivait. Les remplacer par les nouvelles notes ?"
    },
    "stages": {
      "starting_engine": "Démarrage du moteur",
      "loading_models": "Chargement des modèles",
      "transcribing_score": "Transcription des notes de la source",
      "queued": "En attente",
      "writing_plan": "Écriture du plan",
      "writing_abc": "Écriture des notes",
      "writing_music": "Écriture de la musique",
      "rendering": "Rendu",
      "paused": "En pause",
      "saving": "Enregistrement"
    },
    "more": {
      "title": "Plus de réglages",
      "stages": {
        "plan": "Plan",
        "abc": "Notes",
        "music": "Musique"
      },
      "groups": {
        "plan": {
          "title": "Plan",
          "sub": "tempo, tonalité, durée, description"
        },
        "abc": {
          "title": "Notes",
          "sub": "la partition, quand elle est écrite d’abord"
        },
        "music": {
          "title": "Musique",
          "sub": "le son de la chanson elle-même"
        },
        "render": {
          "title": "Rendu",
          "sub": "comment l’audio est construit à partir de la musique"
        }
      },
      "params": {
        "temperature": "Audace",
        "top_k": "Réservoir de choix",
        "top_p": "Coupure de probabilité",
        "penalty": "Pénalité de répétition",
        "window": "Fenêtre de pénalité",
        "sampler": "Échantillonneur",
        "steps": "Étapes",
        "cfg": "Guidage",
        "renderEnd": "Rendu à la fin"
      },
      "consoleTitle": "Console ACE Music",
      "sendsRest": "Les champs vides ne sont pas envoyés : le moteur utilise ses valeurs par défaut. Le texte, la durée, le cadre et la mélodie se règlent dans le formulaire.",
      "loopDepth": "La profondeur de réflexion du modèle (profondeur de boucle) se règle pour l’ensemble du moteur :",
      "loopDepthLink": "Modèles et réglages"
    },
    "help": {
      "off": "désactivé",
      "onOff": "activé / désactivé",
      "text": {
        "title": "Écrire la chanson",
        "lead": "Une chanson se compose de deux textes : une description du style (comment elle doit sonner) et des paroles facultatives avec des balises de section. Le modèle écrit d’abord un plan (tempo, tonalité, métrique, durée), puis les notes, puis la musique, et tout suit le plan.",
        "styleTitle": "Description du style",
        "style": [
          "Dites ce qui s’entend : genre, voix, instruments, ambiance, son du mixage. « Honky tonk » ou « bossa nova » en dit plus que « rock ».",
          "Décrivez le son, pas un artiste : le modèle a appris à partir de descriptions de ce qui s’entend.",
          "Réglez le tempo, la tonalité et la métrique dans leurs champs, pas avec des mots : les mots ne sont qu’une indication pour le plan.",
          "« Garder mon style tel quel » empêche le modèle de réécrire votre description dans son propre plan (sinon il ajoute des instruments et des voix) : utile pour les instrumentaux, les instruments solo et les consignes précises.",
          "Évitez les contradictions comme « morceau de danse lent et énergique » : le plan tranche dans un sens, pas toujours le vôtre.",
          "Une description en anglais avec des paroles dans la langue de la chanson est la combinaison la plus sûre."
        ],
        "lyricsTitle": "Paroles et balises de section",
        "tagHeader": "Écrire",
        "purposeHeader": "Ce que ça fait",
        "rows": [
          {
            "tag": "[Verse 1]",
            "purpose": "Une section. Numérotez les couplets répétés : [Verse 1], [Verse 2]."
          },
          {
            "tag": "[Chorus - Full Band, Stacked Harmonies]",
            "purpose": "Un tiret et une courte note d’arrangement après la balise : la façon la plus efficace d’orienter chaque partie (qui chante, où entre la batterie)."
          },
          {
            "tag": "[Guitar Solo - Twangy Telecaster Lick]",
            "purpose": "Une balise sans lignes dessous est un passage instrumental."
          },
          {
            "tag": "(oh yeah)",
            "purpose": "Les voix de fond et les ad-libs vont entre parenthèses."
          },
          {
            "tag": "Whoo-ee!  Na na na",
            "purpose": "Les vocalises s’écrivent telles qu’elles sont chantées."
          }
        ],
        "tipsTitle": "Bon à savoir",
        "tips": [
          "Écrivez le refrain en entier à chaque retour : le modèle chante ce qui est écrit, il ne répète pas un refrain écrit une seule fois.",
          "Une phrase par ligne, des lignes de longueur similaire dans une section. Une ligne très longue est bâclée.",
          "Des paroles vides, ou seulement des balises, donnent un instrumental.",
          "La description et les paroles ensemble ne peuvent pas dépasser 4096 caractères.",
          "Sans durée définie, la quantité de paroles la détermine (30 s au minimum). Avec une durée, écrivez à peu près ce qui tient : une chanson de 3 minutes, c’est deux couplets, un pré-refrain, deux ou trois refrains et un pont."
        ],
        "langTitle": "Recette : une chanson en russe (ou dans une autre langue)",
        "lang": [
          "Description du style en anglais, paroles dans la langue de la chanson : c’est ainsi que le modèle a été entraîné. Vous pouvez écrire « sung in Russian » dans la description.",
          "Écrivez les paroles dans leur propre écriture, sans translittération : le modèle reconnaît la langue d’après le texte.",
          "Une phrase par ligne, des lignes à peu près de même longueur ; une ligne longue est bâclée.",
          "À titre de référence, les exemples des auteurs dans « Exemples ACE Music » couvrent 30 langues (russe : 118–124).",
          "Si la voix sonne robotique ou métallique : Correctifs rapides dans Réglages → « Voix robotique ou métallique » (rendu à la fin, Euler en 50 étapes, pas de pénalité de répétition pour la musique). Si l’exemple des auteurs dans cette langue sonne pareil, c’est la voix propre du modèle, pas les réglages."
        ]
      },
      "melody": {
        "title": "Mélodie",
        "lead": "À qui appartient la mélodie de la chanson.",
        "modeHeader": "Mode",
        "whatHeader": "Ce qui se passe",
        "rows": [
          {
            "mode": "ACE Music l’invente",
            "what": "Le modèle crée la mélodie en chantant, sans notes. La façon la plus rapide."
          },
          {
            "mode": "+ Écrire d’abord les notes",
            "what": "Le modèle écrit d’abord les notes (mélodie et accords), puis les chante. Plus lent. Les notes sont conservées avec la prise et s’ouvrent dans Notes."
          },
          {
            "mode": "ACE Music écrit, je corrige",
            "what": "ACE Music écrit seulement la partition, sans audio ; vous l’écoutez et la corrigez dans Notes, et Créer la chante."
          },
          {
            "mode": "Les miennes",
            "what": "La chanson est chantée d’après les notes de la page Notes : écrites là, dessinées, importées ou issues d’une autre prise. Leur tempo, leur tonalité et leur métrique remplissent les champs vides."
          },
          {
            "mode": "Reprise d’un morceau",
            "what": "Une nouvelle chanson dans un autre style qui suit la mélodie et les accords d’un morceau de la bibliothèque ou d’un fichier."
          }
        ],
        "tips": [
          "Pour garder une mélodie et changer le style, ouvrez les notes d’une prise, chantez-les comme « Les miennes » et changez la description.",
          "Chaque seed est une chanson différente pour le même texte. Quand un texte est presque bon, essayez plusieurs seeds avant de le réécrire.",
          "« ACE Music écrit, je corrige » écrit seulement la partition, sans audio, à lire et corriger d’abord."
        ]
      },
      "advanced": {
        "title": "Réglages avancés",
        "lead": "Les valeurs par défaut sont les réglages avec lesquels le moteur a été évalué. Un champ laissé vide utilise sa valeur par défaut (affichée dans le champ) ; un champ avec une valeur est envoyé avec la requête, et ↺ la remet. Modifiez-les pour expérimenter, un à la fois.",
        "stagesTitle": "Trois étapes, chacune avec son propre échantillonnage",
        "stages": [
          "Plan : le modèle écrit le tempo, la tonalité, la métrique, la durée et sa propre reformulation de votre description.",
          "Notes : la partition (mélodie et accords en notation ABC), quand elle est écrite d’abord.",
          "Musique : le son de la chanson elle-même. Ses réglages changent le plus le résultat."
        ],
        "fixesTitle": "Correctifs rapides",
        "apply": "Appliquer",
        "fixes": [
          {
            "id": "variety",
            "problem": "Les chansons se ressemblent ou sont trop sages",
            "fix": "Audace de la musique 1,15 : plus de variété, et quelques erreurs de plus."
          },
          {
            "id": "steady",
            "problem": "Fausses notes, accrocs, dérive",
            "fix": "Audace de la musique 0,85 : plus sûr et plus répétitif."
          },
          {
            "id": "robotic",
            "problem": "Voix robotique ou métallique",
            "fix": "Rendu à la fin, Euler en 50 étapes, pénalité de répétition de la musique 1,0."
          },
          {
            "id": "defaults",
            "problem": "Retour aux réglages évalués",
            "fix": "Vide tous les champs ici."
          }
        ],
        "fieldsTitle": "Chaque champ",
        "fieldsIntro": "Les champs d’échantillonnage se règlent par étape ; les valeurs par défaut diffèrent selon l’étape.",
        "defaultLabel": "Par défaut",
        "rangeLabel": "Plage",
        "fields": [
          {
            "key": "temperature",
            "name": "Audace (temperature)",
            "text": "Avec quelle liberté le modèle choisit le token suivant. Plus bas : plus stable, plus sûr, plus répétitif. Plus haut : plus de variété et plus d’erreurs.",
            "when": "Baissez-la quand une chanson accroche ; montez-la un peu quand les chansons se ressemblent."
          },
          {
            "key": "top_k",
            "name": "Réservoir de choix (top-k)",
            "text": "Le modèle ne choisit que parmi ce nombre de tokens les plus probables. Moins : plus prévisible. Plus : de la place pour l’inhabituel.",
            "when": "Rarement nécessaire ; changez d’abord l’audace."
          },
          {
            "key": "top_p",
            "name": "Coupure de probabilité (top-p)",
            "text": "Garde les tokens les plus probables jusqu’à ce que leurs chances atteignent cette part. Plus bas : plus sûr ; 1 garde tout.",
            "when": "Baissez-la avec une audace élevée pour écarter les choix les plus fous."
          },
          {
            "key": "penalty",
            "name": "Pénalité de répétition",
            "text": "Rend moins probable le retour d’un token qui vient d’être utilisé. 1 signifie aucune pénalité ; plus haut brise les boucles et les répétitions.",
            "when": "Montez-la quand une étape reste bloquée à répéter ; trop haut et la musique devient agitée."
          },
          {
            "key": "window",
            "name": "Fenêtre de pénalité",
            "text": "Sur combien des derniers tokens la pénalité de répétition regarde en arrière. 0 désactive la pénalité pour l’étape.",
            "when": "Fenêtre plus longue : les répétitions sont punies plus loin en arrière."
          },
          {
            "key": "sampler",
            "name": "Échantillonneur",
            "text": "Comment l’audio est rendu à partir de la musique. AB3 est celui qui a été évalué ; Euler 16 est une méthode plus simple avec une étape de plus.",
            "when": "Laissez AB3 sauf pour comparer."
          },
          {
            "key": "steps",
            "name": "Étapes",
            "text": "Passes de rendu. Plus d’étapes sont plus lentes, et la recette évaluée n’en utilise pas plus.",
            "when": "Laissez tel quel sauf pour expérimenter."
          },
          {
            "key": "render_end",
            "name": "Rendu à la fin (streaming désactivé)",
            "text": "Le moteur construit l’audio une seule fois, après le dernier token, au lieu de le faire pendant l’écriture de la musique. Les mainteneurs le conseillent contre le souffle et une voix faible. Le prix : on ne peut pas écouter pendant la création de la prise.",
            "when": "Activez-le quand une prise a du souffle ou une voix fine ; la prise ne s’entend qu’une fois terminée."
          },
          {
            "key": "cfg",
            "name": "Guidage (CFG)",
            "text": "À quel point le rendu suit le texte. 1 signifie aucun guidage supplémentaire, c’est ainsi que le moteur a été évalué.",
            "when": "Les mainteneurs conseillent de le laisser à 1."
          }
        ],
        "loopTitle": "Profondeur de boucle",
        "loopText": "Le nombre de passes du modèle de langage dans son bloc récurrent (1, 2 ou 3) se règle pour tout le moteur sur la page Modèles, pas ici. Trois passes ont donné la meilleure qualité mesurée et sont plus lentes.",
        "loopLink": "Ouvrir Modèles"
      }
    },
    "cover": {
      "menu": "Reprise avec ACE Music",
      "short": "Reprise",
      "tip": "Une nouvelle chanson dans un autre style qui suit la mélodie et les accords de ce morceau (ses notes ; un morceau sans notes est d’abord transcrit).",
      "banner": "Reprise de « {title} » : les nouvelles prises suivent sa mélodie et ses accords. Un morceau sans notes est d’abord transcrit (SheetSage2, une minute ou deux).",
      "cancel": "Pas une reprise",
      "styleHint": "Décrivez le style de la reprise : la mélodie vient du morceau.",
      "lyricsHint": "Les paroles du morceau ; vide, elles sont utilisées telles quelles.",
      "frameHint": "Les champs vides viennent du morceau ; sa durée aussi.",
      "uploading": "Ajout de la chanson à la bibliothèque…",
      "generate": "Faire la reprise"
    },
    "notes": {
      "switching": "Passage du GPU à SheetSage2…",
      "recognizing": "Reconnaissance de la mélodie…"
    },
    "retake": {
      "menu": "Régénérer à partir d’un point",
      "tip": "Une nouvelle prise qui garde celle-ci jusqu’à un point et réécrit le reste",
      "title": "Régénérer à partir d’un point",
      "from": "Garder jusqu’à, secondes",
      "seed": "Seed pour la suite",
      "go": "Régénérer",
      "hint": "La prise dure {length}. La nouvelle prise la garde jusqu’à cette seconde (la tête de lecture, pendant la lecture) et réécrit le reste avec le même style et les mêmes paroles.",
      "badPoint": "Choisissez un point à l’intérieur de la prise.",
      "sent": "La nouvelle prise est dans la file.",
      "fromBar": "Refaire à partir de la mesure {n}"
    },
    "export": {
      "label": "Notes",
      "as": "Télécharger les notes en {format}"
    },
    "live": {
      "start": "Écouter pendant la création",
      "stop": "Arrêter l’écoute",
      "on": "écoute en cours"
    }
  }
}
