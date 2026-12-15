// Machine-translated (fr). 0.9: the song sheet, the Editor's note lanes and sounds, file import, style and lyrics help.
export default {
  "sampler": {
    "track": {
      "instrument": "Instrument",
      "drums": "Batterie",
      "loop": "Boucle",
      "melody": "Mélodie",
      "chords": "Accords",
      "channel": "Canal {n}",
      "list": "Pistes",
      "add": "Ajouter une piste",
      "full": "Douze pistes au maximum.",
      "instrumentHint": "Des notes jouées avec un son",
      "drumsHint": "Des coups sur une grille, à partir d’un kit",
      "loopHint": "Une boucle de la bibliothèque sur quelques mesures",
      "rename": "Nom de la piste",
      "renameTip": "Double-clic pour renommer",
      "removed": "Piste « {name} » supprimée. Ctrl+Z la ramène.",
      "mute": "Muet",
      "solo": "Solo",
      "delete": "Supprimer la piste",
      "deleteNamed": "Supprimer la piste {name}",
      "volumeOf": "Volume de {name}"
    },
    "roll": {
      "label": "Piano roll",
      "rulerTip": "Cliquez pour déplacer la tête de lecture. Maj + glisser définit les mesures en boucle.",
      "keysTip": "Cliquez sur une touche pour l’entendre",
      "velocity": "Vélocité",
      "velTip": "Glissez vers le haut ou le bas sur les notes pour régler la force avec laquelle elles sont jouées",
      "tool": "Outil",
      "draw": "Dessiner",
      "drawTip": "Dessiner des notes : cliquez, ou glissez pour fixer la durée (le clic droit supprime)",
      "select": "Sélectionner",
      "selectTip": "Sélectionner des notes : clic, Maj + clic ou glisser un cadre",
      "grid": "Grille",
      "triplet": "Triolet de {n}",
      "ghosts": "Autres pistes",
      "ghostsTip": "Afficher en transparence les notes des autres pistes d’instrument",
      "zoomIn": "Zoom avant",
      "zoomOut": "Zoom arrière"
    },
    "drums": {
      "label": "Grille de batterie",
      "bar": "Mesure",
      "repeat": "Répéter cette mesure jusqu’à la fin",
      "copyTo": "Copier vers la mesure",
      "copy": "Copier",
      "clearBar": "Vider cette mesure",
      "padTip": "Cliquez pour entendre ce pad"
    },
    "pads": {
      "kick": "Grosse caisse",
      "snare": "Caisse claire",
      "closedHat": "Charleston fermé",
      "openHat": "Charleston ouvert",
      "clap": "Clap",
      "lowTom": "Tom grave",
      "rim": "Rimshot",
      "crash": "Crash"
    },
    "synth": {
      "piano": "Piano",
      "softKeys": "Claviers doux",
      "analogBass": "Basse analogique",
      "squareLead": "Lead carré",
      "warmPad": "Pad chaud",
      "kit": "Kit intégré"
    },
    "sound": {
      "builtInHead": "Intégrés",
      "fromClip": "depuis un clip",
      "fromSource": "depuis {name}",
      "title": "Son de la piste",
      "kitTitle": "Kit de batterie",
      "untitled": "Son sans titre",
      "range": "{from}–{to}, {n} note | {from}–{to}, {n} notes",
      "pads": "{n} coups",
      "oneShot": "un seul son",
      "oneShotAt": "Un seul son, entendu comme {note}",
      "loading": "Chargement du son…",
      "loadFailed": "Impossible de charger ce son.",
      "library": "Les vôtres",
      "libraryFailed": "Impossible de charger la bibliothèque.",
      "delete": "Supprimer {name}",
      "deleteTip": "Mettre à la corbeille",
      "deleteConfirm": "Mettre « {name} » à la corbeille ? Vous pourrez le restaurer depuis la corbeille de la bibliothèque.",
      "deleteFailed": "Suppression impossible : {error}",
      "extend": "Ajouter {n} note manquante | Ajouter {n} notes manquantes",
      "clean": "propre : {range}",
      "stretched": "étiré : {range}",
      "trackNotes": "les notes de la piste : {range}",
      "extendNoGain": "Ce son ne donne pas d’autres notes dans ce sens, la plage reste donc telle quelle.",
      "describe": "Description du son",
      "placeholder": "piano électrique chaleureux",
      "placeholderKit": "acoustic",
      "create": "Créer",
      "ideas": "Idées",
      "variantOf": "Variante {n} sur {total}…",
      "noteOf": "Note {n} sur {total}…",
      "hitOf": "Coup {n} sur {total}…",
      "saving": "Enregistrement dans la bibliothèque…",
      "cancelled": "Arrêté.",
      "pick": "Écoutez les variantes et gardez-en une.",
      "variant": "Variante {n}",
      "close": "Fermer",
      "needWords": "Décrivez d’abord le son.",
      "noResults": "Stable Audio n’a rien renvoyé. Réessayez.",
      "unclearWords": "Cette description ne donne pas de notes nettes. Essayez-en une plus simple, comme « soft piano » ou « string pad ».",
      "engine": {
        "stopped": "Créer un son demande Stable Audio. Les sons déjà créés se lisent sans lui.",
        "starting": "Stable Audio démarre. Réessayez dans un instant.",
        "notInstalled": "Stable Audio n’est pas installé, on ne peut donc pas créer de nouveaux sons ici.",
        "noModel": "Créer des notes demande le modèle « medium » de Stable Audio, et il n’est pas téléchargé."
      },
      "engineStarting": "Démarrage de Stable Audio…",
      "unloads": "Cela décharge {engine}.",
      "modelsPage": "Ouvrir Modèles",
      "varyTitle": "En créer un semblable",
      "vary": {
        "brighter": "Plus clair",
        "softer": "Plus doux",
        "shorter": "Plus court",
        "darker": "Plus sombre"
      },
      "varyName": {
        "brighter": "plus clair",
        "softer": "plus doux",
        "shorter": "plus court",
        "darker": "plus sombre"
      },
      "usedFor": {
        "piano": "Pour les accords et les mélodies",
        "softKeys": "Un lit doux sous la voix",
        "analogBass": "Pour la basse : tient les graves et le rythme",
        "squareLead": "Pour une mélodie brillante par-dessus le reste",
        "warmPad": "De longs accords en arrière-plan",
        "kit": "Grosse caisse, caisse claire, charlestons, crash pour tout rythme"
      },
      "usedShort": {
        "piano": "Accords et mélodies",
        "softKeys": "Sous la voix",
        "analogBass": "Graves et rythme",
        "squareLead": "Mélodie brillante",
        "warmPad": "Longs accords",
        "kit": "Pour tout rythme"
      },
      "hearOwn": "L’entendre sur vos notes",
      "hear": "L’écouter",
      "hearStop": "Arrêter",
      "own": "Créer votre propre son",
      "ownShort": "Créer le vôtre",
      "ownKit": "Créer votre propre kit",
      "backToList": "Retour au son choisi",
      "ideasHint": "Court et simple marche le mieux : l’instrument et son caractère.",
      "idea": {
        "epiano": "Piano électrique",
        "strings": "Cordes",
        "flute": "Flûte",
        "guitar": "Guitare",
        "bells": "Cloches",
        "choir": "Chœur",
        "acoustic": "Acoustique",
        "tr808": "808",
        "lofi": "Lo-fi",
        "techno": "Techno",
        "brushes": "Balais",
        "metal": "Métal"
      },
      "variantsResult": "Vous obtenez trois variantes d’une note et gardez celle qui vous plaît.",
      "kitResult": "Vous obtenez huit coups : grosse caisse, caisse claire, deux charlestons, clap, tom, rimshot et crash.",
      "variantsReady": "Les variantes sont prêtes, choisissez-en une",
      "keep": "Garder la variante {n}",
      "keepHint": "Elle devient les notes de toute la piste.",
      "threeMore": "Trois autres",
      "rewrite": "Modifier la description",
      "canClose": "Vous pouvez fermer ce menu : le travail continue.",
      "startsFirst": "Stable Audio démarre d’abord.",
      "startsInstead": "Stable Audio démarre, {engine} s’arrête."
    },
    "shape": {
      "title": "Façonnage",
      "reset": "Réinitialiser",
      "wave": "Forme d’onde",
      "waves": {
        "sine": "Sinus",
        "triangle": "Triangle",
        "sawtooth": "Dent de scie",
        "square": "Carré"
      },
      "wavesShort": {
        "sine": "Sin",
        "triangle": "Tri",
        "sawtooth": "Dents",
        "square": "Car"
      },
      "detune": "Désaccord",
      "cents": "{n} ct",
      "centsTip": "Cents : centièmes de demi-ton",
      "attack": "Attaque",
      "release": "Queue de note",
      "releaseTip": "Combien de temps une note sonne après avoir été relâchée",
      "ms": "{n} ms",
      "sec": "{n} s",
      "hold": "Tenir les notes longues",
      "holdHint": "Boucle la partie stable de l’échantillon sous une note plus longue que lui. Peut produire des clics sur certains sons.",
      "holdSome": "Seules certaines notes peuvent être tenues : les autres s’éteignent comme enregistrées.",
      "holdNone": "Aucune partie stable à tenir n’a été trouvée dans ce son.",
      "tone": "Timbre",
      "open": "ouvert",
      "khz": "{n} kHz",
      "hz": "{n} Hz",
      "resonance": "Résonance",
      "echo": "Écho",
      "echoTime": "Durée de l’écho",
      "echoTimes": {
        "eighth": "1/8",
        "dotted": "1/8.",
        "quarter": "1/4"
      },
      "space": "Espace",
      "octave": "Octave",
      "octaveDown": "Une octave plus bas",
      "octaveUp": "Une octave plus haut",
      "fine": "Réglage fin",
      "glide": "Glissando",
      "off": "désactivé"
    },
    "top": {
      "title": "Titre du projet",
      "toStart": "Retour au début",
      "play": "Lecture",
      "stop": "Arrêt",
      "loop": "Boucler les mesures",
      "loopFrom": "Première mesure en boucle",
      "loopTo": "Dernière mesure en boucle",
      "metronome": "Métronome",
      "tempo": "Tempo",
      "meter": "Mesure",
      "key": "Tonalité",
      "minor": "{tonic} mineur",
      "major": "{tonic} majeur",
      "bars": "Durée en mesures",
      "barsUnit": "mesures",
      "undo": "Annuler",
      "redo": "Rétablir",
      "master": "Volume général",
      "meterLabel": "Niveau général",
      "meterTip": "Niveau général. Rouge : un pic a atteint la pleine échelle (le morceau enregistré reste en dessous). Cliquez pour effacer."
    },
    "project": {
      "notesEmpty": "Il n’y a pas encore de notes dans Notes.",
      "midiEmpty": "Ce fichier MIDI ne contient aucune note.",
      "midiFailed": "Impossible de lire le fichier MIDI : {error}"
    },
    "panel": {
      "label": "Son de la piste",
      "sound": "Son",
      "working": "Création du son. Vous pouvez continuer à travailler en attendant.",
      "volume": "Volume",
      "db": "{n} dB",
      "pan": "Panoramique",
      "centre": "centre",
      "pads": "Pads",
      "playPad": "Jouer {name}",
      "padVolume": "Volume de {name}",
      "remake": "Refaire ce coup",
      "remakeNamed": "Refaire : {name}",
      "loopHint": "La boucle joue au tempo du projet sur les mesures que vous fixez ; faites glisser ses extrémités dans la piste."
    },
    "comforts": {
      "tools": "Outils de notes",
      "chord": "Accord",
      "chordTip": "Construire un accord sur chaque note sélectionnée, à partir de la tonalité du morceau",
      "triad": "Accord de trois notes",
      "seventh": "Accord de septième",
      "inKey": "De la tonalité {key}",
      "arp": "Arpège",
      "arpTip": "Jouer l’accord sélectionné note après note, au pas de la grille",
      "arpHint": "Les notes qui commencent ensemble sont jouées une à une, en boucle, jusqu’à la fin de l’accord.",
      "arpUp": "Montant",
      "arpDown": "Descendant",
      "arpUpDown": "Montant et descendant",
      "humanize": "Humaniser",
      "humanizeTip": "Assouplir un peu le timing et la vélocité (toutes les notes si aucune n’est sélectionnée)",
      "quantize": "Quantifier",
      "quantizeTip": "Caler le début des notes sur la grille (toutes les notes si aucune n’est sélectionnée)",
      "selectFirst": "Sélectionnez d’abord quelques notes.",
      "more": "Tonalité et claviers",
      "key": "Tonalité",
      "keyTonic": "Note de la tonalité",
      "keyMode": "Mode",
      "auto": "Auto ({key})",
      "modes": {
        "major": "majeur",
        "minor": "mineur",
        "dorian": "dorien",
        "phrygian": "phrygien",
        "lydian": "lydien",
        "mixolydian": "mixolydien",
        "locrian": "locrien"
      },
      "keepInKey": "Garder les notes dans la tonalité",
      "playKeyboard": "Jouer au clavier",
      "keyboardHint": "A S D F G H J K sont les touches blanches, W E T Y U les noires, Z et X une octave plus bas et plus haut. Cliquez d’abord dans le piano roll.",
      "keyboardPadsHint": "A S D F G H J K jouent les huit pads. Cliquez d’abord dans la grille.",
      "octaveTip": "Le clavier de l’ordinateur joue à partir d’ici (Z et X changent l’octave)",
      "pads": "pads",
      "midi": "Clavier MIDI",
      "midiOn": "Clavier MIDI : {name}",
      "midiAsking": "Demande d’accès au navigateur…",
      "midiNone": "Aucun clavier MIDI n’est connecté. Branchez-en un : il est détecté tout seul.",
      "midiDenied": "Le navigateur n’a pas été autorisé à utiliser les appareils MIDI. Autorisez-le dans les réglages du site et réactivez cette option.",
      "midiUnsupported": "Ce navigateur ne peut pas utiliser de claviers MIDI. Chrome et Edge le peuvent.",
      "record": "Enregistrer",
      "stop": "Arrêt",
      "recordTip": "Une mesure de clics, puis le morceau joue et ce que vous jouez s’écrit dans ce clip à la tête de lecture",
      "recordNeedsInput": "Activez « Jouer au clavier » ou un clavier MIDI (⋯) pour enregistrer",
      "click": "Clic",
      "clickTip": "Métronome : un clic sur chaque temps pendant la lecture (jamais dans un export)"
    },
    "editor": {
      "rollTitle": "Piano roll",
      "clipBars": "{n} mesure | {n} mesures",
      "rollEmpty": "Double-cliquez sur un clip de notes pour le modifier ici, ou sur un endroit vide d’une piste d’instrument ou de batterie pour en créer un.",
      "ghostsTip": "Afficher en transparence les notes des autres pistes d’instrument à ce moment",
      "bars": "Mesures",
      "barsTip": "La durée du clip ; une note dessinée au-delà de sa fin l’allonge",
      "barsLess": "Une mesure de moins",
      "barsMore": "Une mesure de plus",
      "soundMissing": "son manquant",
      "soundMissingHint": "La piste d’où venait ce son a disparu. Un son intégré joue à la place ; choisissez-en un autre.",
      "addBeat": "Rythme",
      "addBeatTip": "Un rythme de 4 mesures à la tête de lecture (ou double-clic n’importe où sur la piste)",
      "addNotes": "Notes",
      "addNotesTip": "Un clip de notes de 4 mesures à la tête de lecture (ou double-clic n’importe où sur la piste)",
      "noAudioHere": "Une piste d’instrument ou de batterie contient des notes, pas des fichiers audio. Déposez le fichier sur une piste audio.",
      "moveRoll": "Déplacer le piano roll : glissez, ou cliquez pour un menu",
      "freeze": {
        "action": "Geler en audio",
        "clipAction": "Geler la piste en audio",
        "tip": "Joue les notes comme un seul fichier audio pour alléger la charge de votre ordinateur. Les notes sont conservées : Dégeler les ramène.",
        "badge": "gelée",
        "unfreeze": "Dégeler",
        "unfreezeTrack": "Dégeler la piste",
        "unfreezeTip": "Les notes reviennent à la place de l’audio (déplacées avec lui si vous l’avez déplacé)",
        "running": "Gel en audio…",
        "failedShort": "Gel impossible",
        "failed": "Impossible de geler la piste : {error}. Rien n’a été modifié.",
        "empty": "Il n’y a aucune note à geler sur cette piste.",
        "soundMissing": "Le son de cette piste est manquant : choisissez-en un autre avant de geler.",
        "changed": "La piste a été modifiée pendant son gel",
        "clipLabel": "{name} (gelé)"
      },
      "fromAudio": {
        "hint": "Utilise la plage en boucle si elle est sur ce clip, sinon le clip entier.",
        "scope": "Pris dans : {what}.",
        "scopeClip": "le clip entier, {len}",
        "scopeBar": "la boucle, mesure {n}",
        "scopeBars": "la boucle, mesures {a}–{b}",
        "markBar": "Marquer la mesure à la tête de lecture",
        "markBarHint": "La boucle couvre cette mesure ; le découpage ne prend alors que cette mesure",
        "noAudio": "L’audio de ce clip n’est pas chargé, on ne peut donc pas en tirer un son.",
        "instrument": "En faire un instrument",
        "instrumentHint": "Un seul son, jouable sur n’importe quelle note, sur une nouvelle piste en dessous",
        "onNewLane": "Sur une nouvelle piste en dessous",
        "onLane": "Sur la piste « {name} »",
        "pad": "En faire un pad de batterie",
        "padHint": "Le place sur un pad d’un kit ; les autres pads restent",
        "padLane": "Piste de batterie",
        "newLane": "Nouvelle piste",
        "padN": "Pad {n} : {name}",
        "slice": "Découper en morceaux",
        "sliceHint": "Jusqu’à 8 morceaux forment un kit, au-delà un slicer ; un clip les rejoue et celui-ci est mis en muet pour comparer",
        "byHits": "Par coups",
        "byGrid": "Par la grille",
        "step": "Pas",
        "steps": {
          "beat": "Temps",
          "1_8": "1/8",
          "1_16": "1/16"
        },
        "making": "Création du son et enregistrement dans vos sons…",
        "failed": "Impossible de créer le son : {error}",
        "noHits": "Aucun coup n’y a été trouvé. Essayez « Par la grille ».",
        "instrumentName": "{name} (son)",
        "kitName": "{name} + pad",
        "padLaneName": "{name} (pad)",
        "slicesName": "{name} (tranches)",
        "slicePad": "Tranche {n}",
        "instrumentDone": "Un son créé sur {note} sur une nouvelle piste en dessous. Dessinez des notes pour le jouer.",
        "unclear": "La note est floue : elle se joue comme un do 4.",
        "padDone": "Placé sur le pad « {pad} » de la piste « {lane} ».",
        "padDoneNew": "Placé sur le pad « {pad} » d’une nouvelle piste de batterie en dessous.",
        "slicedKit": "Découpé en {n} pad sur une nouvelle piste de batterie en dessous ; le clip d’origine est en muet. | Découpé en {n} pads sur une nouvelle piste de batterie en dessous ; le clip d’origine est en muet.",
        "slicedSlicer": "Découpé en {n} morceau sur une nouvelle piste d’instrument en dessous (une note chacun, à partir de C2) ; le clip d’origine est en muet. | Découpé en {n} morceaux sur une nouvelle piste d’instrument en dessous (une note chacun, à partir de C2) ; le clip d’origine est en muet.",
        "sliceCut": "Seul {n} morceau a été gardé. | Seuls les {n} premiers morceaux ont été gardés."
      },
      "audioNotes": {
        "menu": "Notes à partir de cet audio",
        "fromStem": "À partir du stem {stem}, sur une nouvelle piste en dessous",
        "fromMix": "À partir du morceau entier. Séparez-le d’abord en stems pour de meilleures notes.",
        "accurate": "Précis (sur la carte graphique, lance YuE2)",
        "accurateHint": "MuScriptor écrit les notes. Il arrête le moteur en cours et lance YuE2.",
        "quick": "Rapide (une voix, dans le navigateur)",
        "quickHint": "Le mode rapide n’entend qu’une note à la fois : accords et batterie sortent faux.",
        "quickDrums": "Rapide (coups, dans le navigateur)",
        "quickDrumsHint": "Repère les coups et les classe grossièrement en grosse caisse, caisse claire et charleston.",
        "splitFirst": "Séparer d’abord en stems",
        "splitFirstHint": "De meilleures notes : chaque stem contient un instrument",
        "noYue": "Des notes précises demandent YuE2, qui n’est pas installé.",
        "noTrack": "Ce clip n’est pas un morceau de la bibliothèque, seule la voie rapide peut donc le lire.",
        "noAudio": "L’audio de ce clip n’est pas encore chargé.",
        "listening": "Écoute des notes… {pct} %",
        "starting": "Démarrage de YuE2 pour MuScriptor… (cela prend du temps la première fois)",
        "queued": "En attente de la carte graphique…",
        "running": "MuScriptor écrit les notes…",
        "reading": "Lecture des notes…",
        "busy": "La carte graphique est occupée : une variante est en cours de création, ou des notes sont écrites à partir d’un morceau. Réessayez quand c’est terminé.",
        "startFailed": "YuE2 n’a pas démarré, aucune note n’a donc été écrite.",
        "failed": "Impossible d’écrire des notes à partir de cet audio : {error}",
        "none": "Aucune note n’a été entendue dans ce clip.",
        "done": "{n} note ajoutée sur une nouvelle piste en dessous. | {n} notes ajoutées sur une nouvelle piste en dessous.",
        "doneDrums": "{n} coup ajouté sur une nouvelle piste de batterie en dessous. | {n} coups ajoutés sur une nouvelle piste de batterie en dessous.",
        "snapped": "Elles sont calées sur la grille parce que le magnétisme est activé.",
        "cancel": "Annuler",
        "cancelled": "Arrêté : rien n’a été ajouté.",
        "laneName": "{name} (notes)",
        "drumLaneName": "{name} (coups)"
      },
      "writePart": {
        "title": "Écrire une partie",
        "open": "Écrire une partie",
        "openTip": "Écrire une partie sur cette piste : à partir des accords, d’un rythme, ou avec l’assistant",
        "where": "Sur « {name} » à partir de la mesure {bar}",
        "ready": "Tout de suite, sans modèle",
        "bass": "Basse à partir des accords",
        "bassStyles": {
          "roots": "Fondamentales",
          "octaves": "Octaves",
          "walk": "Walking"
        },
        "drums": {
          "house": "Batterie : house",
          "rock": "Batterie : rock",
          "hiphop": "Batterie : hip-hop",
          "halftime": "Batterie : half-time"
        },
        "voice": "Seconde voix",
        "voiceStyles": {
          "thirdBelow": "Une tierce en dessous",
          "sixthBelow": "Une sixte en dessous"
        },
        "chordsFrom": "Accords des autres pistes : {chords}",
        "noChords": "Les autres pistes ne jouent aucune note ici, il n’y a donc pas d’accords à suivre : l’accord {chord} de la tonalité est utilisé.",
        "noMelody": "Aucune autre piste ne joue de mélodie ici, il n’y a donc rien à doubler d’une seconde voix.",
        "melodyFrom": "Sous la mélodie de « {name} »",
        "bars": "Mesures",
        "barsLess": "Une mesure de moins",
        "barsMore": "Une mesure de plus",
        "assistant": "Avec l’assistant",
        "assistantTrial": "Avec l’assistant (fonction d’essai)",
        "trial": "fonction d’essai",
        "trialHint": "Un petit modèle écrit ces parties, souvent mal. Les parties toutes faites marchent toujours.",
        "placeholder": "Par exemple : une ligne de basse pour ces accords",
        "role": "Partie",
        "roles": {
          "bass": "Basse",
          "melody": "Mélodie",
          "chords": "Accords"
        },
        "write": "Écrire",
        "another": "Autre version",
        "anotherTip": "L’assistant la réécrit (autre seed) à la place de la dernière",
        "unreadable": "L’assistant a écrit des notes illisibles. Réessayez.",
        "failed": "L’assistant n’a pas pu écrire cette partie. Réessayez, ou formulez la demande autrement.",
        "maxBars": "L’assistant écrit jusqu’à {n} mesures à la fois.",
        "frozen": "Cette piste est gelée. Dégelez-la pour ajouter des notes.",
        "done": "Partie de {n} mesures ajoutée à la mesure {bar}.",
        "moved": "La mesure de la tête de lecture était prise, elle commence donc à la première mesure libre.",
        "shorter": "L’assistant a écrit {n} mesure. | L’assistant a écrit {n} mesures.",
        "replaced": "Une autre version à la place de la dernière. Ctrl+Z ramène la dernière."
      },
      "add": {
        "midi": "Fichier MIDI"
      },
      "hotkeys": {
        "title": "Piano roll",
        "newClip": "Un nouveau clip de notes (sur un endroit vide d’une piste d’instrument ou de batterie) ou en ouvrir un",
        "delete": "Supprimer les notes sélectionnées",
        "copy": "Copier et coller des notes",
        "duplicate": "Dupliquer les notes sélectionnées",
        "all": "Sélectionner toutes les notes",
        "transpose": "Notes sélectionnées vers le haut ou le bas (Maj : une octave)",
        "nudge": "Notes sélectionnées le long de la grille (Maj : une mesure)",
        "space": "Lire et mettre en pause l’éditeur",
        "play": "Jouer des notes au clavier de l’ordinateur (« Jouer au clavier » activé, piano roll au premier plan)",
        "octave": "Le clavier une octave plus bas ou plus haut",
        "inKey": "Avec « Garder les notes dans la tonalité » : un pas de la tonalité",
        "record": "Enregistrer : une mesure de clics, puis ce que vous jouez s’écrit à la tête de lecture ; Arrêt ou Espace y met fin"
      }
    }
  },
  "promptHelp": {
    "yue2": {
      "style": {
        "title": "YuE2 : comment écrire le style",
        "lead": "Un style YuE2 est une seule ligne de mots et de courtes expressions en anglais, séparés par des virgules. Ses auteurs conseillent d’indiquer la langue du morceau, le genre, la voix, les instruments et le tempo. La ligne parvient au modèle exactement telle que vous l’avez écrite.",
        "sections": [
          {
            "id": "order",
            "title": "De quoi la ligne est faite",
            "head": [
              "Quoi",
              "Comment les auteurs de YuE2 l’écrivent"
            ],
            "code": "second",
            "rows": [
              [
                "Langue du morceau",
                "English, Mandarin"
              ],
              [
                "Genre",
                "warm piano pop, contemporary pop, jazz-funk, City Pop"
              ],
              [
                "Voix",
                "expressive female voice, warm female vocal, warm lead vocal, intimate female jazz vocal"
              ],
              [
                "Façon de chanter",
                "clear diction, natural English phrasing, unhurried phrasing"
              ],
              [
                "Instruments",
                "acoustic piano, Rhodes piano, electric guitar, synth, upright bass, tenor saxophone"
              ],
              [
                "Basse et batterie",
                "rounded bass, groovy bass, light drums, tight drums, brushed drums, restrained drums"
              ],
              [
                "Ambiance",
                "upbeat, danceable, energetic, joyful, relaxed, neon city night"
              ],
              [
                "Mélodie et harmonie",
                "lyrical memorable melody, spacious modern harmony"
              ],
              [
                "Espace",
                "natural concert hall acoustics"
              ],
              [
                "Tempo",
                "88 BPM, relaxed 88 BPM, 96 BPM"
              ]
            ]
          },
          {
            "id": "try",
            "title": "Mots qui valent l’essai",
            "intro": "Ils ne figurent pas dans les exemples des auteurs de YuE2, mais les modèles musicaux les comprennent en général. Ajoutez-en un à la fois et comparez à l’oreille.",
            "head": [
              "Quoi",
              "Mots"
            ],
            "code": "second",
            "rows": [
              [
                "Genre",
                "synthwave, lo-fi hip hop, indie rock, power metal, trap, house, drum and bass, bossa nova, folk ballad"
              ],
              [
                "Ambiance",
                "melancholic, dreamy, nostalgic, dark, triumphant, intimate"
              ],
              [
                "Voix",
                "male baritone, breathy vocal, raspy vocal, powerful vocal, choir"
              ],
              [
                "Son",
                "80s, vintage, polished, raw, warm, spacious reverb"
              ]
            ]
          },
          {
            "id": "rules",
            "title": "Comment l’écrire",
            "tone": "tips",
            "items": [
              "Commencez par la langue du morceau, par exemple English ou Spanish. La plupart des exemples des auteurs commencent ainsi. Ils ne montrent que l’anglais et le mandarin : vérifiez donc les autres langues à l’oreille.",
              "Les exemples des auteurs contiennent d’ordinaire 5 à 9 expressions. Ce n’est pas une règle : une ligne plus longue convient aussi.",
              "Soyez précis : « brushed drums » en dit plus que « drums », et « warm piano pop » plus que « pop ».",
              "Vous pouvez exclure quelque chose avec « no » : les auteurs écrivent « no guitar ». Rien ne garantit que le modèle obéisse.",
              "Écrivez le tempo en chiffres : 88 BPM. Pour le modèle, c’est un souhait ; les notes fixent le tempo plus précisément.",
              "Quand le morceau est chanté d’après des notes, la mélodie vient d’elles, et le style fixe la voix et l’arrangement."
            ]
          },
          {
            "id": "limits",
            "title": "Ce que le style ne peut pas faire",
            "tone": "note",
            "items": [
              "Le mot « instrumental » n’enlève pas la voix. Pour une musique sans chant, cochez « Sans voix » au-dessus des paroles.",
              "On ne peut pas confier des couplets à des chanteurs différents : la voix est décrite une seule fois pour tout le morceau.",
              "Le nom d’un chanteur ou d’un groupe ne garantit rien. Décrivez la voix elle-même.",
              "Les auteurs écrivent parfois une tonalité (G major), mais personne n’a confirmé que cela marche. Ce sont les notes qui fixent la tonalité."
            ]
          },
          {
            "id": "examples",
            "title": "Exemples",
            "examples": [
              {
                "label": "auteurs",
                "text": "English, warm piano pop, expressive female voice, acoustic piano, rounded bass and light drums, lyrical memorable melody, unhurried phrasing, 88 BPM"
              },
              {
                "label": "auteurs",
                "text": "English, intimate female jazz vocal, relaxed 88 BPM, piano, tenor saxophone, upright bass, brushed drums, no guitar, spacious modern harmony, natural English phrasing"
              },
              {
                "label": "auteurs",
                "text": "City Pop, upbeat, danceable, groovy bass, electric guitar, synth, energetic, joyful, neon city night"
              },
              {
                "label": "à essayer",
                "text": "French, melancholic synth-pop, warm female vocal, analog synths, electric bass, tight drums, clear diction, 104 BPM"
              },
              {
                "label": "à essayer",
                "text": "French, acoustic folk ballad, warm male vocal, acoustic guitar, upright bass, brushed drums, unhurried phrasing, 76 BPM"
              }
            ]
          }
        ]
      },
      "lyrics": {
        "title": "YuE2 : comment écrire les paroles",
        "lead": "N’écrivez que les mots qui doivent s’entendre. YuE2 reçoit le texte entier et tel quel, il peut donc chanter toute remarque que vous y laissez. Tout ce qui touche au son et à la façon de chanter va dans « Style ».",
        "sections": [
          {
            "id": "tags",
            "title": "Tags de section",
            "intro": "Dans la vue « Blocs », le formulaire écrit les tags. Dans la vue « Texte », un tag se met entre crochets sur sa propre ligne. Ce sont les tags des exemples des auteurs : en anglais, avec une majuscule, sans numéros.",
            "head": [
              "Tag",
              "Ce que c’est"
            ],
            "code": "first",
            "rows": [
              [
                "[Intro]",
                "L’ouverture. Les auteurs laissent ce tag sans mots : des mots placés dessous seront très probablement chantés."
              ],
              [
                "[Verse]",
                "Un couplet : l’histoire, avec de nouveaux mots à chaque fois."
              ],
              [
                "[Pre-Chorus]",
                "La montée vers le refrain."
              ],
              [
                "[Chorus]",
                "Le refrain : l’idée principale, répétée mot pour mot."
              ],
              [
                "[Interlude]",
                "Un passage instrumental, lui aussi sans mots."
              ],
              [
                "[Bridge]",
                "Le pont : un nouveau tournant vers la fin."
              ],
              [
                "[Outro]",
                "La fin : quelques lignes courtes."
              ]
            ]
          },
          {
            "id": "layout",
            "title": "Comment disposer le texte",
            "items": [
              "Le tag sur sa propre ligne, les mots dessous, une ligne vide entre les sections.",
              "Les auteurs prennent 4 lignes pour un couplet, un pré-refrain et un pont. Un refrain peut être double : les mêmes 4 lignes de nouveau après une ligne vide.",
              "Une expression par ligne. Gardez les lignes d’une section à peu près de même longueur : dans l’un des exemples des auteurs, chaque ligne a 7 syllabes.",
              "Écrivez le refrain en entier à chaque fois.",
              "Plus de lignes donnent un morceau plus long. La durée estimée s’affiche au-dessus des paroles."
            ]
          },
          {
            "id": "rules",
            "title": "Bon à savoir",
            "tone": "tips",
            "items": [
              "Les parenthèses sont du texte ordinaire pour le modèle. Servez-vous-en pour une ligne de chœur : (yes, I can). Il peut chanter une indication comme (whisper).",
              "Les nombres et les abréviations sont plus sûrs écrits en toutes lettres, comme ils se prononcent : « twenty-five », pas « 25 ».",
              "Écrivez chaque langue dans son propre alphabet.",
              "Quand le morceau est chanté d’après vos notes, gardez à peu près autant de syllabes que de notes. Sinon les mots sont étirés ou comprimés.",
              "Évitez les mots entre chevrons, comme <music> : les marqueurs de service du modèle ont cette forme."
            ]
          },
          {
            "id": "fix",
            "title": "Si le résultat est raté",
            "head": [
              "Ce qui ne va pas",
              "Ce qu’il faut essayer"
            ],
            "rows": [
              [
                "Le morceau est trop court",
                "Ajoutez des lignes ou réglez la durée en bas du formulaire."
              ],
              [
                "Le morceau s’interrompt",
                "Augmentez la durée ou raccourcissez le texte : le style, les paroles, les notes et la musique se partagent un même budget."
              ],
              [
                "Les mots sont entassés",
                "Coupez les longues lignes en deux et égalisez leur longueur."
              ],
              [
                "Le modèle a chanté une remarque",
                "Retirez-la des paroles et dites la même chose dans « Style »."
              ],
              [
                "Il chante dans la mauvaise langue",
                "Mettez la langue en premier dans « Style » et faites une autre variante."
              ]
            ]
          },
          {
            "id": "example",
            "title": "Exemple",
            "examples": [
              {
                "text": "[Intro]\n\n[Verse]\nLa pluie tombe sur la ville\nLes réverbères comptent les étages vides\nNous marchons doucement, tranquilles\nDevant les boutiques aux volets timides\n\n[Chorus]\nReste avec moi, la nuit est jeune\nReste jusqu’à la lumière du matin\nChaque chanson qu’on a laissée seule\nFlotte sur la rue jusqu’au lointain\n\n[Interlude]\n\n[Verse]\nSur le pont ton tram est parti\nLes gares brillent sous la pluie\nLaisse le calme faire son chemin\nRien n’a besoin d’être expliqué\n\n[Chorus]\nReste avec moi, la nuit est jeune\nReste jusqu’à la lumière du matin\nChaque chanson qu’on a laissée seule\nFlotte sur la rue jusqu’au lointain\n\n[Outro]\nReste avec moi"
              }
            ]
          }
        ]
      }
    },
    "aceStep": {
      "style": {
        "title": "ACE-Step : comment écrire le style",
        "lead": "ACE-Step comprend aussi bien les tags séparés par des virgules que les phrases ordinaires : ses auteurs l’ont entraîné sur différents formats. Ce qui compte davantage, c’est de nommer ce qu’on entend et de ne pas se contredire. Plus il y a de détails, plus vous gardez la main ; moins il y en a, plus le modèle invente.",
        "sections": [
          {
            "id": "dims",
            "title": "Ce que vous pouvez décrire",
            "intro": "Les groupes et les mots du guide des auteurs. Vous n’avez pas besoin de tous : prenez ce qui compte pour vous.",
            "head": [
              "Quoi",
              "Mots"
            ],
            "code": "second",
            "rows": [
              [
                "Genre",
                "pop, rock, jazz, electronic, hip-hop, R&B, folk, classical, lo-fi, synthwave"
              ],
              [
                "Ambiance",
                "melancholic, uplifting, energetic, dreamy, dark, nostalgic, euphoric, intimate"
              ],
              [
                "Instruments",
                "acoustic guitar, piano, synth pads, 808 drums, strings, brass, electric bass"
              ],
              [
                "Texture",
                "warm, bright, crisp, muddy, airy, punchy, lush, raw, polished"
              ],
              [
                "Époque",
                "80s synth-pop, 90s grunge, 2010s EDM, vintage soul, modern trap"
              ],
              [
                "Enregistrement et mixage",
                "lo-fi, high-fidelity, live recording, studio-polished, bedroom pop"
              ],
              [
                "Voix",
                "female vocal, male vocal, breathy, powerful, falsetto, raspy, choir"
              ],
              [
                "Mouvement",
                "slow tempo, mid-tempo, fast-paced, groovy, driving, laid-back"
              ],
              [
                "Forme du morceau",
                "building intro, catchy chorus, dramatic bridge, fade-out ending"
              ]
            ]
          },
          {
            "id": "rules",
            "title": "Comment l’écrire",
            "tone": "tips",
            "items": [
              "Le précis l’emporte sur le général : « sad piano ballad with female breathy vocal » plutôt que « a sad song ».",
              "Laissez le nombre de BPM, la tonalité et la mesure hors du style : ils ont leurs propres champs dans « Réglages ». Des mots comme « slow tempo » ou « driving » conviennent tant qu’ils s’accordent avec le champ du tempo.",
              "Ne faites pas s’opposer des contraires. Si vous voulez à la fois des cordes et du métal, dites comment l’un passe à l’autre : « starts with soft strings, then heavy metal guitars, ends with strings alone ».",
              "Pour renforcer quelque chose, répétez-le avec d’autres mots.",
              "Écrivez en anglais, même si le morceau est dans une autre langue : tous les exemples des auteurs sont en anglais.",
              "Le repère du guide des auteurs va jusqu’à 512 caractères. Le modèle ne lit pas la fin d’un style trop long."
            ]
          },
          {
            "id": "match",
            "title": "Le style et les paroles doivent s’accorder",
            "tone": "note",
            "intro": "Le style décrit tout le morceau, les tags des paroles décrivent ses parties. Le modèle résout mal les contradictions entre les deux.",
            "items": [
              "Un violon dans le style et [Guitar Solo] dans les paroles : utilisez [Violin Solo].",
              "Une ballade calme dans le style et [explosive] dans les paroles : gardez l’un des deux.",
              "Une voix féminine dans le style et [Verse - Male] dans les paroles : choisissez une seule voix, ou nommez les deux dans le style."
            ]
          },
          {
            "id": "fix",
            "title": "Si le résultat est raté",
            "head": [
              "Ce qui ne va pas",
              "Ce qu’il faut essayer"
            ],
            "rows": [
              [
                "Ça sonne trop banal",
                "Ajoutez une texture et une époque : warm, raw, 70s live recording."
              ],
              [
                "Un instrument manque",
                "Décrivez-le plus en détail et répétez-le dans un tag de section : [Intro - piano]."
              ],
              [
                "Le tempo n’est pas bon",
                "Réglez-le dans le champ « Tempo » et retirez du style les mots qui le contredisent."
              ],
              [
                "C’est presque bon",
                "Gardez le style tel quel : faites plusieurs variantes et choisissez la meilleure."
              ]
            ]
          },
          {
            "id": "examples",
            "title": "Exemples",
            "examples": [
              {
                "label": "auteurs",
                "text": "female vocal, piano ballad, emotional, intimate atmosphere, strings, building to powerful chorus"
              },
              {
                "label": "auteurs",
                "text": "melancholic indie folk with acoustic guitar and soft vocals"
              },
              {
                "label": "auteurs",
                "text": "A hard-hitting metal anthem with crushing distorted guitars, double bass drumming, and aggressive male vocals alternating between screams and melodic singing. Features technical guitar riffs, breakdown sections, and an epic orchestral bridge."
              },
              {
                "label": "tags",
                "text": "80s synthwave, nostalgic, female vocal, breathy, analog synths, punchy drums, polished, driving"
              },
              {
                "label": "tags",
                "text": "lo-fi hip hop, laid-back, warm, jazzy piano chords, dusty drums, soft male vocal, bedroom pop"
              },
              {
                "label": "une phrase",
                "text": "Dark modern trap with deep 808 bass and crisp hi-hats, raspy male rap vocal, sparse verses and a catchy melodic chorus, studio-polished."
              }
            ]
          }
        ]
      },
      "lyrics": {
        "title": "ACE-Step : comment écrire les paroles",
        "lead": "Les paroles pour ACE-Step ressemblent à un scénario : les mots, et des tags entre crochets qui disent ce qui se passe dans chaque partie. Dans la vue « Blocs », le formulaire écrit les tags principaux ; dans la vue « Texte », vous pouvez en écrire n’importe lesquels.",
        "sections": [
          {
            "id": "tags",
            "title": "Tags de section",
            "intro": "Un tag se met sur sa propre ligne, avec une ligne vide entre les sections. Un tag sans mots laisse de la place à la musique.",
            "head": [
              "Tag",
              "Ce que c’est"
            ],
            "code": "first",
            "rows": [
              [
                "[Intro]",
                "L’ouverture."
              ],
              [
                "[Verse], [Verse 1]",
                "Un couplet. Le numéro est facultatif."
              ],
              [
                "[Pre-Chorus]",
                "La montée vers le refrain, la tension grandit."
              ],
              [
                "[Chorus], [Final Chorus]",
                "Le refrain, et le dernier, le plus fort."
              ],
              [
                "[Bridge]",
                "Le pont : un tournant avant la fin."
              ],
              [
                "[Build]",
                "L’énergie monte."
              ],
              [
                "[Drop]",
                "Le drop : la détente dans la musique électronique."
              ],
              [
                "[Breakdown]",
                "Moins d’instruments, plus d’air."
              ],
              [
                "[Instrumental]",
                "Une partie sans chant."
              ],
              [
                "[Guitar Solo], [Piano Interlude]",
                "Un solo ou un interlude de l’instrument nommé."
              ],
              [
                "[Outro], [Fade Out]",
                "La fin et le fondu."
              ],
              [
                "[Silence]",
                "Le silence."
              ]
            ]
          },
          {
            "id": "voice",
            "title": "Façon de chanter et énergie",
            "intro": "Ces indications se mettent aussi entre crochets : sur leur propre ligne, ou après un tiret dans un tag de section, comme [Bridge - whispered].",
            "head": [
              "Marque",
              "Ce qu’elle signifie"
            ],
            "code": "first",
            "rows": [
              [
                "[whispered]",
                "en chuchotant"
              ],
              [
                "[raspy vocal]",
                "avec une voix rauque"
              ],
              [
                "[falsetto]",
                "en voix de fausset"
              ],
              [
                "[powerful belting]",
                "à pleine voix"
              ],
              [
                "[spoken word]",
                "parlé ou récité"
              ],
              [
                "[harmonies]",
                "plusieurs voix en harmonie"
              ],
              [
                "[call and response]",
                "des voix qui se répondent"
              ],
              [
                "[ad-lib]",
                "improvisation vocale"
              ],
              [
                "[low energy], [high energy]",
                "calme, énergique"
              ],
              [
                "[building energy], [explosive]",
                "qui monte, qui éclate"
              ]
            ]
          },
          {
            "id": "signs",
            "title": "Crochets et lettres",
            "head": [
              "Vous écrivez",
              "Ce que ça fait"
            ],
            "code": "first",
            "rows": [
              [
                "[Chorus - anthemic]",
                "Un détail après le tiret. Avec plusieurs d’affilée, le modèle s’embrouille ou chante le tag."
              ],
              [
                "We rise again (again)",
                "Les parenthèses donnent une voix de chœur ou un écho. Les mots qu’elles contiennent sont chantés : des indications comme (whisper) n’y ont donc pas leur place."
              ],
              [
                "WE RISE AGAIN!",
                "Les majuscules renforcent, presque jusqu’au cri."
              ],
              [
                "Aliiive",
                "Une voyelle étirée. C’est peu fiable : le modèle peut la sauter ou la mal prononcer."
              ]
            ]
          },
          {
            "id": "rules",
            "title": "Comment écrire les lignes",
            "tone": "tips",
            "items": [
              "6 à 10 syllabes par ligne marchent le mieux. Gardez les lignes situées au même endroit de chaque couplet de même longueur, à une ou deux syllabes près.",
              "Une ligne doit tenir en une respiration. Coupez-en une longue en deux.",
              "Prenez une image principale pour le morceau et regardez-la sous plusieurs angles. Un tas de jolis mots (« neon skies, electric hearts ») sonne creux.",
              "Écrivez le refrain en entier chaque fois qu’il est chanté.",
              "Pour une musique sans chant, cochez « Sans voix » au-dessus des paroles.",
              "Écrivez les mots dans la langue du morceau et les tags en anglais."
            ]
          },
          {
            "id": "length",
            "title": "De combien de texte vous avez besoin",
            "intro": "Estimations des auteurs. Dans un morceau lent, les mêmes mots durent plus longtemps. En cas de doute, choisissez une durée plus longue : sinon le morceau paraît précipité.",
            "head": [
              "Ce que contient le morceau",
              "Durée"
            ],
            "rows": [
              [
                "2 couplets et 2 refrains",
                "à partir de 2:00–2:30"
              ],
              [
                "La même chose avec un pont",
                "3:00–4:00"
              ],
              [
                "La même chose avec une intro et une outro",
                "3:30–4:30"
              ],
              [
                "Une intro ou une outro",
                "5–10 s"
              ],
              [
                "Un solo ou un interlude",
                "5–15 s"
              ]
            ]
          },
          {
            "id": "example",
            "title": "Exemple",
            "examples": [
              {
                "text": "[Intro - piano]\n\n[Verse 1]\nLa neige se pose sur la voie\nLes trains s’effacent au loin\nJe tiens ma main, tout bas\nOuverte à un mot de toi\n\n[Pre-Chorus]\nTant que les feux brillent encore\nJe marche dans la neige qui dort\n\n[Chorus - powerful]\nReviens chez nous, je suis là\nUne lumière derrière la porte (une lumière derrière la porte)\nTous les chemins que tu prendras\nTe ramènent ici, quoi qu’il importe\n\n[Guitar Solo]\n\n[Bridge - whispered]\nChut, écoute la neige\nElle compte les jours jusqu’au printemps\n\n[Final Chorus]\nReviens chez nous, je suis là\nUne lumière derrière la porte (une lumière derrière la porte)\nTous les chemins que tu prendras\nTe ramènent ici, quoi qu’il importe\n\n[Outro - fade out]"
              }
            ]
          }
        ]
      }
    },
    "aceMusic": {
      "style": {
        "title": "ACE Music : comment écrire le style",
        "lead": "ACE Music accepte aussi bien une description en phrases que des tags séparés par des virgules. D’abord le modèle écrit un plan : le tempo, la tonalité, la mesure, la durée, la langue et sa propre version, plus détaillée, de votre style. La musique est ensuite faite à partir du plan.",
        "sections": [
          {
            "id": "dims",
            "title": "Ce qu’il faut décrire",
            "intro": "Les mots viennent des deux cents exemples des auteurs, et l’ordre des lignes suit leurs conseils.",
            "head": [
              "Quoi",
              "Mots"
            ],
            "code": "second",
            "rows": [
              [
                "Genre",
                "honky tonk, retrowave, synthwave, bossa nova, symphonic metal, nu-disco, rocksteady, chamber pop, afro-fusion, lo-fi hip hop"
              ],
              [
                "Voix",
                "warm male vocals, expressive female vocal, raspy, breathy, falsetto, belting, duet, choir, gang vocals, stacked harmonies, rap flow"
              ],
              [
                "Instruments",
                "fingerpicked acoustic guitar, upright bass, brushed drums, Rhodes, pedal steel, 808s, synth pads, brass stabs, saxophone solo, accordion"
              ],
              [
                "Ambiance",
                "melancholic, bittersweet, anthemic, intimate, uplifting, nostalgic, dramatic, tender, hopeful"
              ],
              [
                "Mixage",
                "clean modern mix, wide spacious mix, crisp, polished, lo-fi, vinyl crackle, gated reverb, close-mic dry production"
              ],
              [
                "Rythme",
                "four-on-the-floor, syncopated, half-time, shuffle, walking bass, offbeat chops, double-kick"
              ],
              [
                "Forme du morceau",
                "intimate verses, chorus widens, half-time bridge, builds to a powerful final chorus"
              ]
            ]
          },
          {
            "id": "rules",
            "title": "Comment l’écrire",
            "tone": "tips",
            "items": [
              "Un sous-genre précis l’emporte sur un mot général : « honky tonk » plutôt que « country », « metalcore » plutôt que « rock ».",
              "Décrivez le son, pas un artiste. Nommez seulement un instrument rare : oud, guzheng, pan flute.",
              "La moitié des exemples des auteurs dépasse 350 caractères, mais certains n’en font que 30.",
              "Réglez le tempo, la tonalité et la mesure dans leurs champs sous « Réglages ». Dans le style, ce n’est qu’une indication : dans nos essais, le plan a gardé le tempo écrit dans environ un morceau sur trois.",
              "Ne vous contredisez pas. Le plan tranche « a slow, high-energy dance track » dans un sens, et pas toujours dans le vôtre.",
              "Écrivez le style en anglais et les paroles dans la langue du morceau. Les auteurs y voient la combinaison la plus sûre. Une autre langue dans le style est permise aussi.",
              "Si le résultat vous plaît presque, essayez d’abord un autre seed, puis changez les mots."
            ]
          },
          {
            "id": "lock",
            "title": "« Garder mon style tel quel »",
            "tone": "note",
            "items": [
              "Sans la coche, le plan développe votre style et peut ajouter des instruments et des voix que vous n’avez pas demandés.",
              "Avec elle, vos mots restent inchangés. Cela aide quand chacun compte ou quand vous voulez une formation réduite.",
              "Cela ne garantit pas un seul instrument solo : le modèle peut quand même en ajouter d’autres.",
              "Cela ne fixe ni le tempo ni la tonalité ; ils ont leurs propres champs."
            ]
          },
          {
            "id": "instrumental",
            "title": "Musique sans chant",
            "items": [
              "Écrivez « instrumental » dans le style et décrivez comment la musique évolue : ce qui entre en premier, où elle s’apaise, où se trouve le sommet.",
              "Ne laissez dans les paroles que des tags de section, ou rien. Même une seule ligne de mots transforme le morceau en chanson."
            ]
          },
          {
            "id": "examples",
            "title": "Exemples",
            "examples": [
              {
                "label": "auteurs",
                "text": "Retrowave, punch drums, crunch guitars, female expressive vocal, background voices, brass orchestra, saxophone solo, electric guitar solo, staccato strings"
              },
              {
                "label": "auteurs",
                "text": "Modern Musical Theatre, elements of pop, female vocals"
              },
              {
                "label": "auteurs",
                "text": "country, Dusty modern country with twangy Telecasters, steady train-beat drums, warm male vocals; verses stay storytelling and intimate, chorus widens with stacked harmonies and ringing slide guitar, a brief half-time lift on the last hook for an anthemic singalong finish"
              },
              {
                "label": "chanson",
                "text": "Melancholic indie pop with a warm, close female vocal. Fingerpicked acoustic guitar and soft synth pads carry intimate verses, then live drums and stacked harmonies open up a wide, bittersweet chorus. Clean modern mix."
              },
              {
                "label": "sans chant",
                "text": "Cinematic instrumental. A lone felt piano opens quietly, warm strings join in the middle, then full orchestra and deep drums build to a hopeful climax before the piano returns alone. Wide, spacious mix."
              }
            ]
          }
        ]
      },
      "lyrics": {
        "title": "ACE Music : comment écrire les paroles",
        "lead": "Les paroles orientent le morceau autant que le style : après un tag de section, vous pouvez dire qui chante et ce qui joue. Presque tous les exemples des auteurs sont écrits ainsi.",
        "sections": [
          {
            "id": "tags",
            "title": "Tags de section",
            "intro": "Un tag se met sur sa propre ligne, avec une ligne vide entre les sections. Les tags s’écrivent en anglais, quelle que soit la langue du morceau.",
            "head": [
              "Tag",
              "Ce que c’est"
            ],
            "code": "first",
            "rows": [
              [
                "[Intro]",
                "L’ouverture, en général sans mots."
              ],
              [
                "[Verse 1], [Verse 2]",
                "Les couplets. Ils sont numérotés."
              ],
              [
                "[Pre-Chorus]",
                "La montée vers le refrain."
              ],
              [
                "[Chorus]",
                "Le refrain. Il n’est pas numéroté."
              ],
              [
                "[Post-Chorus]",
                "Une courte partie juste après le refrain."
              ],
              [
                "[Bridge]",
                "Le pont : un nouveau tournant vers la fin."
              ],
              [
                "[Final Chorus]",
                "Le dernier refrain, le plus grand."
              ],
              [
                "[Guitar Solo], [Instrumental Break]",
                "Un solo et une pause, sans mots."
              ],
              [
                "[Breakdown], [Build]",
                "Une baisse d’énergie et une montée."
              ],
              [
                "[Outro]",
                "La fin."
              ]
            ]
          },
          {
            "id": "notes",
            "title": "Une indication après le tiret",
            "intro": "La façon la plus efficace d’orienter une section : [Chorus - Full Band, Stacked Harmonies]. En général une à trois courtes expressions en anglais, séparées par des virgules.",
            "head": [
              "À propos de",
              "Ce qu’écrivent les auteurs"
            ],
            "code": "second",
            "rows": [
              [
                "Qui chante",
                "Male Lead, Female Vocal, Male & Female Duet, Gang Vocals, Stacked Harmonies, Choir"
              ],
              [
                "Façon de chanter",
                "Whispered, Spoken Word, Falsetto, Rap, Ad-libs"
              ],
              [
                "Ce qui joue",
                "Acoustic Guitar, Synth Arpeggio, Strings, Brass Stabs, Walking Bass, Handclaps"
              ],
              [
                "Énergie",
                "Stripped Back, Build, Half-Time, Full Band, Biggest Chorus, Fade"
              ]
            ]
          },
          {
            "id": "signs",
            "title": "Ce que vous pouvez écrire d’autre",
            "head": [
              "Vous écrivez",
              "Ce que ça fait"
            ],
            "code": "first",
            "rows": [
              [
                "(Ooh-ooh)",
                "Chœurs et ad-libs : sur leur propre ligne ou en fin de ligne. Tout ce qui est entre parenthèses est chanté : les indications n’y ont donc pas leur place."
              ],
              [
                "Na na na, hey!",
                "Les vocalises s’écrivent comme elles sonnent."
              ],
              [
                "[Guitar Solo - Twangy Telecaster Lick]",
                "Un tag sans lignes dessous donne une musique sans chant."
              ],
              [
                "[Verse 1 - Male Lead], [Verse 2 - Female Lead]",
                "Un duo par sections. Mentionnez-le aussi dans le style. C’est une demande, pas un réglage : le modèle peut ne pas la suivre."
              ]
            ]
          },
          {
            "id": "rules",
            "title": "Comment écrire les lignes",
            "tone": "tips",
            "items": [
              "Une expression par ligne. Une ligne habituelle dans les chansons anglaises des auteurs compte environ 35 caractères. Le modèle expédie une ligne trop longue.",
              "Gardez les lignes d’une section de longueur voisine. Les auteurs ont d’ordinaire environ 5 lignes par couplet, 6 par refrain et 4 par pré-refrain ou pont.",
              "Écrivez le refrain à chaque fois : écrit une fois, il est chanté une fois. Vous pouvez changer l’indication à chaque répétition pour faire grandir le morceau.",
              "Les auteurs terminent rarement les lignes par un point ou une virgule, mais ils gardent « ? » et « ! ». Ils n’écrivent pas de lignes entières en majuscules.",
              "Évitez les emoji, les numéros de ligne et les remarques.",
              "Le style et les paroles réunis doivent tenir dans 4096 caractères."
            ]
          },
          {
            "id": "length",
            "title": "De combien de texte vous avez besoin",
            "intro": "Avec la durée sur « auto », le modèle la choisit. Voici ce qui est ressorti de nos essais, et cela varie beaucoup. Quand vous fixez la durée vous-même, trop peu de mots laissent de longs passages instrumentaux, et des mots en trop peuvent ne pas tenir.",
            "head": [
              "Lignes chantées",
              "Durée du morceau"
            ],
            "rows": [
              [
                "4",
                "30–40 s"
              ],
              [
                "8",
                "55–75 s"
              ]
            ],
            "items": [
              "Pour un morceau de 3 minutes, les auteurs conseillent deux couplets, un pré-refrain, deux ou trois refrains et un pont."
            ]
          },
          {
            "id": "lang",
            "title": "Morceaux dans d’autres langues",
            "items": [
              "Écrivez les mots dans l’alphabet propre à la langue, pas en lettres latines : le modèle reconnaît la langue au texte. Gardez le style et les tags en anglais.",
              "Des exemples en 30 langues se trouvent dans « Exemples ACE Music ».",
              "La voix sonne métallique ? Ouvrez le « ? » à côté de « Réglages de performance » : il propose un jeu de valeurs à essayer."
            ]
          },
          {
            "id": "example",
            "title": "Exemple",
            "examples": [
              {
                "text": "[Intro - Clean Guitar, Soft Pads]\n\n[Verse 1 - Stripped Back, Female Lead]\nLe café et le bruit de la pluie\nUn cahier ouvert sur le sol\nToi et moi, de nouveau ici\nÀ apprendre ce qui nous console\n\n[Pre-Chorus - Build, Snare Roll]\nEt tout devient clair d’un coup\nLa lumière du matin perce partout\n\n[Chorus - Full Band, Stacked Harmonies]\nEmporte-moi au-dessus des nuages\nLà où le vent connaît nos noms\nLoin de tous les visages\nRien ne doit rester pareil, rien\n(Ooh-ooh)\n\n[Guitar Solo - Melodic, Warm Overdrive]\n\n[Bridge - Half-Time, Whispered]\nÉcoute seulement, reste là\nOn a trouvé un autre chemin\n\n[Final Chorus - Biggest Chorus, Stacked Harmonies]\nEmporte-moi au-dessus des nuages\nLà où le vent connaît nos noms\nLoin de tous les visages\nRien ne doit rester pareil, rien\n(Ooh-ooh)\n\n[Outro - Guitar Alone, Fade]"
              }
            ]
          }
        ]
      }
    },
    "stableAudio": {
      "style": {
        "title": "Stable Audio : comment écrire le style",
        "lead": "Stable Audio a appris sur des bibliothèques d’échantillons et de musique : il comprend donc mieux les descriptions faites à leur manière, une ou plusieurs phrases en anglais sur ce qu’on entend et la façon dont c’est enregistré. Il ne sait pas chanter de façon intelligible, il n’y a donc pas de champ pour des paroles ici.",
        "sections": [
          {
            "id": "music",
            "title": "Musique",
            "intro": "Allez de l’essentiel aux détails : le genre, les instruments et le rythme, l’ambiance, puis l’évolution et le son.",
            "head": [
              "Quoi",
              "Comment le dire"
            ],
            "code": "second",
            "rows": [
              [
                "Genre et époque",
                "UK bass-flavoured tech-house, 90s garage rock, dream-like synthpop, jazz ballad"
              ],
              [
                "Instruments et leur son",
                "close-mic'd electric piano, tape-driven rattly drum kit, syncopated 808 bass, gliding synth leads"
              ],
              [
                "Rythme",
                "pumping four-to-the-floor kick, brushed drums, laid-back swing"
              ],
              [
                "Ambiance ou scène",
                "the last tune of a DJ set, a long car journey with friends, a 70s TV show theme"
              ],
              [
                "Évolution",
                "long filtered build, synth leads that build to a climax, drums drop out"
              ],
              [
                "Enregistrement",
                "cavernous reverb, live studio, tape saturation, vintage"
              ],
              [
                "Tempo",
                "124 BPM"
              ]
            ]
          },
          {
            "id": "sfx",
            "title": "Sons",
            "intro": "Répondez à trois questions : qu’est-ce qui produit le son, que se passe-t-il, et comment c’est enregistré.",
            "head": [
              "Quoi",
              "Comment le dire"
            ],
            "code": "second",
            "rows": [
              [
                "Source et matière",
                "wooden desk drawer, 14-inch hi-hats, heavy metal gate, glass bottle"
              ],
              [
                "Action",
                "slamming shut, creaking open slowly, played tightly closed, dropped onto concrete"
              ],
              [
                "Extinction",
                "very fast decay, zero ring, long reverb tail"
              ],
              [
                "Lieu",
                "in a stone hallway, outdoors, in a dead room, underwater"
              ],
              [
                "Distance et mouvement",
                "close-up, distant, muffled, passing from left to right, approaching then fading away"
              ],
              [
                "Ordre des événements",
                "metal hit, then glass break, then wood crack"
              ],
              [
                "Enregistrement et traitement",
                "vintage ribbon mic, natural recording, a touch of analog distortion"
              ]
            ]
          },
          {
            "id": "tags",
            "title": "Tags de service",
            "intro": "Ils sont facultatifs, mais les auteurs les recommandent : le résultat est plus cohérent. Le formulaire ajoute lui-même un tag TrackType si vous n’en avez pas écrit (le réglage « Ajouter les tags de service »).",
            "head": [
              "Tag",
              "À quoi il sert"
            ],
            "code": "first",
            "rows": [
              [
                "TrackType: Music, VocalType: Instrumental",
                "Un morceau entier sans voix."
              ],
              [
                "TrackType: Instrument",
                "Un seul instrument ou une seule partie. Mettez-le en premier."
              ],
              [
                "TrackType: SFX",
                "Un son ou un échantillon."
              ],
              [
                "Genre: Funk, Genre: Jazz",
                "Le genre. Plusieurs conviennent, même sans rapport entre eux."
              ],
              [
                "Instruments: Guitar, Bass, Piano",
                "La formation."
              ],
              [
                "Format: Duo",
                "Plusieurs instruments ensemble, comme un duo."
              ]
            ]
          },
          {
            "id": "length",
            "title": "Quelle durée choisir",
            "intro": "Réglez la durée dans son champ, pas avec des mots. Les résultats sont meilleurs quand elle convient à ce que vous décrivez : un claquement de porte n’a pas besoin d’une minute. Le modèle Medium va jusqu’à 6:20, les petits jusqu’à 2:00.",
            "head": [
              "Ce que vous faites",
              "Durée"
            ],
            "rows": [
              [
                "Un coup, un clic",
                "1–3 s"
              ],
              [
                "Une action : des pas, une porte",
                "3–6 s"
              ],
              [
                "Un fond sonore : la pluie, une rue",
                "6–15 s et plus"
              ],
              [
                "Une boucle",
                "6–20 s"
              ],
              [
                "La partie d’un instrument",
                "20–180 s"
              ]
            ]
          },
          {
            "id": "rules",
            "title": "Comment l’écrire",
            "tone": "tips",
            "items": [
              "En anglais seulement : le modèle comprend moins bien les autres langues. Vous pouvez décrire l’idée dans votre langue dans la fenêtre « Écrire avec l’assistant », et il écrit la description en anglais.",
              "Mettez l’essentiel en premier. Le modèle lit 256 tokens, soit environ 150 mots, et laisse tomber le reste sans rien dire.",
              "Dites comment sonne un instrument et comment il est enregistré : « delicate finger picking, cavernous reverb » plutôt que simplement « guitar ».",
              "Décrivez ce que vous voulez entendre. Le champ « Ce qu’il faut éviter » ne fonctionne que si « Fidélité à la description » n’est pas à 1.",
              "Écrivez le tempo en chiffres, mais vérifiez-le à l’oreille : les auteurs ne promettent aucune précision. Ils ne disent rien de la tonalité.",
              "Des mots comme « singer » ou « vocals » et des lignes de paroles n’aident pas : au mieux vous obtenez un semblant de voix inintelligible.",
              "Le modèle ne garantit pas une boucle sans raccord : il faudra peut-être rogner la jonction."
            ]
          },
          {
            "id": "examples",
            "title": "Exemples",
            "examples": [
              {
                "label": "musique",
                "text": "House music that encapsulates the feeling of being at a festival in the sunny weather with all your friends 124 BPM"
              },
              {
                "label": "musique",
                "text": "A dream-like Synthpop instrumental that would accompany a dream-sequence in a surrealist movie 120 BPM"
              },
              {
                "label": "partie",
                "text": "TrackType: Instrument, a sombre solo acoustic guitar track with cavernous reverb and delicate finger picking."
              },
              {
                "label": "partie",
                "text": "TrackType: Instrument, Format: Duo, a dynamic Latin drums and percussion track."
              },
              {
                "label": "son",
                "text": "A classic, natural recording of 14-inch hi-hats played tightly closed. Zero ring and a very fast decay."
              },
              {
                "label": "son",
                "text": "Wooden door creaking open slowly in an old house, echoing interior, eerie tone."
              },
              {
                "label": "fond sonore",
                "text": "Heavy rain hitting a metal roof during a thunderstorm, distant thunder rumbles, stereo, realistic ambience."
              }
            ]
          }
        ]
      }
    }
  },
  "header": {
    "guide": {
      "steps": [
        {
          "title": "Choisir un moteur",
          "text": "Ouvrez « Créer » : les moteurs sont à gauche, YuE2, ACE-Step, Stable Audio et ACE Music. Pour un premier morceau avec chant, prenez YuE2. Tant qu’il est arrêté, le bouton principal du formulaire affiche « Démarrer YuE2-3B et créer » : il lance le moteur lui-même. Le premier démarrage prend quelques minutes."
        },
        {
          "title": "Décrire le morceau",
          "text": "Saisissez les paroles et le style dans le formulaire. Ou appuyez sur « Écrire avec l’assistant » dans l’en-tête du formulaire et décrivez l’idée en une phrase : l’assistant remplit les champs. Choisissez la durée et le nombre de variantes, puis appuyez sur le bouton principal."
        },
        {
          "title": "Écouter les variantes",
          "text": "Les variantes apparaissent dans la session à côté du formulaire (en dessous sur un téléphone). Pendant l’attente, la ligne de la variante montre ce qui se passe : d’abord le démarrage du moteur, puis le morceau en cours de création. Tout ce qui est créé est enregistré tout seul dans la bibliothèque."
        },
        {
          "title": "Séparer en stems",
          "text": "Voix, batterie, basse et le reste en un clic : « Séparer en stems » dans le menu d’une variante, l’onglet « Stems et notes » de la bibliothèque, ou directement dans l’éditeur."
        },
        {
          "title": "Construire dans l’éditeur",
          "text": "Disposez les stems sur des pistes, ajoutez des parties avec l’arrangeur IA, réglez les effets."
        },
        {
          "title": "Exporter",
          "text": "Mixez en WAV ou MP3, ou exportez les pistes avec un projet Reaper ou DAWproject."
        }
      ],
      "compare": [
        {
          "label": "Idéal pour",
          "ace": "Des morceaux et instrumentaux rapides, beaucoup de variantes d’affilée",
          "yue": "Un morceau entier avec chant d’un seul coup",
          "sa3": "Instrumentaux, effets sonores et samples ; complète et prolonge l’audio dans l’éditeur",
          "am": "Morceaux avec chant jusqu’à 10 minutes à 48 kHz, avec des notes que vous pouvez voir et modifier"
        },
        {
          "label": "Travailler à partir d’un morceau",
          "ace": "Cover, redessiner une section, ajouter une partie, extraire une partie, prolonger",
          "yue": "Un morceau sur la mélodie d’un autre : « Mélodie », puis « La mienne » dans le formulaire, avec SheetSage2 ou un fichier MIDI",
          "sa3": "Redessiner une plage, prolonger, un cover dans un autre style (audio vers audio) ; pas de parties au-dessus d’un mixage",
          "am": "Un cover de n’importe quel morceau de la bibliothèque (sa mélodie et ses accords sont suivis) ; régénérer une variante à partir d’un point ; des notes à partir d’un morceau"
        },
        {
          "label": "Votre propre style",
          "ace": "Un LoRA entraîné sur vos morceaux",
          "yue": "Non",
          "sa3": "Non (la prise en charge de LoRA est prévue)",
          "am": "Non (le style est la description ; « Garder mon style tel quel » le tient exactement)"
        },
        {
          "label": "Durée",
          "ace": "10 à 300 secondes, 1, 2 ou 4 variantes par lancement",
          "yue": "Aussi longtemps que durent les paroles, ou 1 à 8 minutes ; 1 à 4 variantes par lancement",
          "sa3": "Jusqu’à 6 minutes (medium) ou 2 minutes (small) ; 1, 2 ou 4 variantes par lancement, secondes par lancement",
          "am": "Jusqu’à 10 minutes (vide : les paroles décident, 30 s au minimum) ; 1 à 4 variantes par lancement"
        },
        {
          "label": "MIDI",
          "ace": "Non",
          "yue": "Un morceau ou un stem en MIDI (MuScriptor)",
          "sa3": "Non",
          "am": "Les notes s’exportent en MIDI et vers une DAW"
        },
        {
          "label": "Licence",
          "ace": "MIT : usage commercial autorisé ; vérifiez les conditions actuelles avant de publier",
          "yue": "CC BY-NC 4.0 avec une autorisation du créateur : les particuliers peuvent vendre et monétiser leurs morceaux ; une entreprise a besoin d’une licence",
          "sa3": "Stability AI Community License : gratuite sous 1 M USD par an ; instrumental uniquement, pas de chant",
          "am": "ACE Music v1 Flash Community License : sorties libres d’utilisation, y compris commerciale ; citer ACE Music (acemusic.ai)"
        }
      ]
    },
    "helpSections": {
      "idea": {
        "text": "Sur la page d’accueil, décrivez une chanson, un instrumental ou un son en une phrase ou deux et choisissez le moteur ; la langue des paroles et qui écrit le prompt se trouvent sous « Plus ». Avec « Écrire les paroles et le style » (« Écrire le style » pour un instrumental ACE-Step), l’assistant de prompt, un modèle Qwen3.5 local, écrit le prompt au format du moteur : tags de style, paroles en sections, tempo et tonalité. Modifiez-le, générez, ou ouvrez-le dans le formulaire du moteur. Pour un son, l’assistant écrit une description Stable Audio ; sans le modèle de l’assistant, la phrase va telle quelle dans le formulaire. Sur la page Créer, le bouton « Écrire avec l’assistant » dans l’en-tête des formulaires YuE2 et ACE Music et de « Paroles personnelles » d’ACE-Step fait la même chose ; dans le mode « À partir d’une description » d’ACE-Step et dans Stable Audio, c’est le bouton ✦ dans le champ. Le modèle et l’appareil de l’assistant se règlent dans « Modèles et réglages »."
      },
      "local": {
        "text": "La génération tourne sur cet ordinateur, sans service cloud ; les modèles sont téléchargés une fois, au premier lancement. Les modèles ont leurs propres licences, et un morceau généré suit la licence du modèle qui l’a fait : voir « Modèles et licences » en pied de page. YuE2-3B est gratuit pour les personnes qui agissent à titre individuel, y compris commercialement ; une entreprise a besoin d’une licence de ses auteurs."
      }
    }
  },
  "footer": {
    "yueNote": "Les poids sont sous CC BY-NC 4.0 avec une autorisation individuelle du créateur : les personnes qui agissent à titre individuel peuvent publier, vendre et monétiser leurs morceaux, travaux pour des clients compris ; une entreprise a besoin d’une licence des auteurs de YuE2. Les poids eux-mêmes ne peuvent pas être vendus. Les instrumentaux faits avec l’adaptateur facultatif sont réservés à un usage non commercial.",
    "demucsNote": "Séparation en stems. Le code est sous MIT ; son auteur dit que la licence des poids pré-entraînés n’est pas claire."
  },
  "home": {
    "engineLine": "{engine}: {what}",
    "openForm": "Ouvrir le formulaire",
    "openFormTitle": "Le formulaire {engine} sur Créer ; la phrase et le type suivent",
    "reuseFailed": "Impossible de trouver les réglages de ce morceau.",
    "recentSongs": "Chansons récentes",
    "takes": "{n} variante | {n} variantes",
    "byNotes": "par notes",
    "byNotesTip": "Chanté sur les notes données",
    "takesGroup": "Variantes",
    "takePlaying": "en lecture",
    "takeFavorite": "favori",
    "moreTakes": "{n} autre variante | {n} autres variantes",
    "fewerTakes": "Afficher moins de variantes"
  },
  "aceGen": {
    "modeDescribeShort": "Décrire",
    "modeOwnShort": "Paroles",
    "lengthOwn": "Votre propre durée actuelle : {v}. Elle se règle avec le curseur dans la fenêtre « Tous les paramètres ».",
    "manual": {
      "bpm": "Tempo, BPM"
    },
    "bySimpleLead": "ACE-Step écrit lui-même les paroles quand il crée le morceau à partir du style ci-dessus. Pour les lire et les corriger avant, faites-les écrire maintenant.",
    "bySimpleWrite": "Écrire les paroles maintenant",
    "bySimpleOwn": "Écrire les miennes",
    "styleHintFull": "Des tags séparés par des virgules, ou des phrases, de préférence en anglais : tous les exemples des auteurs du modèle sont en anglais."
  },
  "yueGen": {
    "instrumental": {
      "vocalsShort": "Chant",
      "instrumentalShort": "Sans paroles"
    },
    "styleNonLatin": "{engine} comprend les tags de style en anglais. Si vous ne savez pas comment nommer le style, appuyez sur « Écrire avec l’assistant » dans l’en-tête du formulaire et décrivez l’idée en une phrase : l’assistant choisira les tags.",
    "manual": {
      "params": {
        "steps": "Étapes"
      }
    },
    "help": {
      "cot": {
        "lead": "Le plan est ce que YuE2 écrit avant le son : la mélodie, et avec elle les accords. En général le formulaire le choisit pour vous à partir de deux questions du panneau Mélodie : « Réfléchir d’abord à la mélodie et aux accords » quand YuE2 compose seul, et « Chanter avec les accords des notes » quand le formulaire a des notes. Pour fixer le plan vous-même, utilisez la ligne « Plan » dans la fenêtre « Tous les paramètres », groupe « Mélodie » ; elle est sur Auto par défaut. La case « Réfléchir d’abord à la mélodie et aux accords » est cochée par défaut."
      },
      "advanced": {
        "rules": [
          "D’abord les tags et les paroles : si le morceau n’est « pas du tout ça », ce sont eux les responsables, pas ces réglages. Les paramètres peaufinent le résultat ; ils n’en changent pas le caractère.",
          "Un champ à la fois, même seed : ainsi vous entendez ce que le changement a fait. Changez le seed et tout change.",
          "Les variantes valent mieux que le réglage fin : 3 à 4 variantes avec des seeds différents donnent d’ordinaire plus qu’une heure à tripoter des chiffres."
        ]
      }
    }
  },
  "sa3Gen": {
    "examples": {
      "title": "Exemples de descriptions",
      "hint": "Un clic place la description dans « Style » ; « Remettre ce qui était là » l’annule.",
      "items": {
        "lofi": "Hip-hop lo-fi pour étudier",
        "synthwave": "Synthwave de nuit",
        "ambient": "Pad ambient calme",
        "drums": "Boucle de batterie funk",
        "orchestra": "Montée orchestrale épique",
        "rain": "Pluie sur une vitre",
        "forest": "Forêt à l’aube",
        "door": "Claquement de porte violent",
        "whoosh": "Whoosh rapide",
        "coins": "Pièces sur une table"
      }
    },
    "manual": {
      "perVariant": "Une description par variante",
      "needTwo": "à partir de deux variantes"
    },
    "translateHint": "Stable Audio comprend mieux l’anglais : l’assistant peut écrire un prompt en anglais à partir de votre texte, ou simplement le traduire.",
    "perVariant": "Une description par variante",
    "perVariantHint": "Chaque variante reçoit son propre texte, générée en un seul lancement : un A/B de deux descriptions avec les mêmes réglages.",
    "variantPrompt": "Variante {n}",
    "needPrompts": "Décrivez d’abord chaque variante."
  },
  "editor": {
    "dock": {
      "tabs": {
        "roll": "Notes",
        "mixer": "Mixeur",
        "sfx": "Samples"
      }
    },
    "addTrack": "Ajouter une piste",
    "start": {
      "title": "Par où commencer ?",
      "library": "Morceau de la bibliothèque",
      "libraryHint": "Un morceau terminé : coupez-le, mixez-le, séparez-le en voix et instruments.",
      "instrumentHint": "Une mélodie, une basse ou des accords : dessinez les notes et choisissez le son qui les joue.",
      "drumsHint": "Un rythme pour le morceau : placez des coups sur une grille, un kit de batterie les joue.",
      "file": "Fichier de l’ordinateur",
      "fileHint": "Un morceau, un enregistrement ou du MIDI. Un morceau peut être séparé en stems et ses notes écrites en une seule fois.",
      "drop": "Vous pouvez déposer de l’audio ou du MIDI ici même. Un morceau peut être séparé en stems et ses notes écrites en une seule fois.",
      "adding": "Ajout en cours…",
      "notes": "Notes de Créer",
      "notesHint": "La mélodie, l’instrument et les accords deviennent chacun une piste.",
      "notesNone": "Pour quand vous avez écrit des notes sur la page Créer. Il n’y en a pas pour l’instant.",
      "midiHint": "Des notes venant d’un autre programme : chaque partie devient une piste."
    },
    "import": {
      "title": "Que faire de ce fichier ?",
      "notes": "Séparer en stems et écrire les notes",
      "notesHint": "Voix, batterie, basse et le reste, chacun avec ses notes en dessous. Modifiez-les ou jouez-les avec un autre son.",
      "notesEngine": "YuE2 écrit les notes. Si un autre modèle tourne, il est arrêté.",
      "stems": "Séparer en stems",
      "stemsHint": "Quatre pistes audio : voix, batterie, basse et le reste.",
      "asIs": "Ajouter tel quel",
      "asIsHint": "Une seule piste. Vous pourrez la séparer plus tard.",
      "asIsOnly": "Une piste avec l’audio du fichier.",
      "noYue": "Les notes demandent YuE2, qui n’est pas installé.",
      "noDemucs": "Cela demande Demucs, qui n’est pas installé.",
      "progress": "Importation de « {name} »",
      "step": {
        "add": "Fichier",
        "stems": "Stems",
        "notes": "Notes"
      },
      "count": "{n} sur {total}",
      "now": {
        "add": "Ajout du fichier…",
        "stems": "Séparation en stems…",
        "starting": "Démarrage de YuE2…",
        "queued": "En attente de la carte graphique…",
        "notes": "Écriture des notes : {stem}. Les stems sont sur leurs pistes, vous pouvez travailler avec."
      },
      "notesLane": "Notes : {name}",
      "stop": "Arrêter",
      "retry": "Réessayer",
      "stopped": "Arrêté. Ce qui était prêt reste sur les pistes.",
      "stoppedAdd": "Arrêté : le fichier n’a pas été ajouté aux pistes.",
      "busy": "Attendez que « {name} » soit terminé, ou arrêtez-le d’abord.",
      "stemsFailed": "Impossible de séparer en stems : {error}",
      "notesFailed": "Impossible d’écrire les notes ({stems}) : {error}",
      "doneStems": "Le fichier est séparé en stems.",
      "doneNotes": "Terminé : le fichier est séparé en stems, avec {n} note en dessous. Les pistes de notes sont en muet pour l’instant : désactivez M sur une piste pour l’entendre. | Terminé : le fichier est séparé en stems, avec {n} notes en dessous. Les pistes de notes sont en muet pour l’instant : désactivez M sur une piste pour l’entendre.",
      "noNotes": "Le fichier est séparé en stems, mais aucune note n’y a été entendue."
    },
    "emptyHint": "Ajoutez une piste de la bibliothèque, un instrument ou de la batterie — ou déposez un fichier audio sur une piste",
    "exportedAsNewTrack": "Le fichier a été téléchargé et ajouté à la bibliothèque.",
    "exportedNoDownload": "Enregistré dans la bibliothèque (sans téléchargement).",
    "exportedFileOnly": "Le fichier a été téléchargé.",
    "exportToLibrary": "Ajouter aussi à la bibliothèque",
    "exportToLibraryTitle": "Enregistrer aussi le WAV ou MP3 dans la bibliothèque comme nouveau morceau",
    "exportMissing": "Export arrêté : l’audio du clip {names} n’a pas été chargé. Restaurez le morceau ou supprimez le clip. | Export arrêté : l’audio des clips {names} n’a pas été chargé. Restaurez les morceaux ou supprimez les clips.",
    "exportSilent": "On n’entendrait rien : chaque clip ou piste est en muet. Réactivez quelque chose et exportez de nouveau.",
    "exportUntitled": "Sans titre",
    "exportNothing": "Rien à exporter : chaque piste est vide ou en muet.",
    "exportPacking": "empaquetage du fichier…",
    "soundInTrash": "dans la corbeille — restaurez-le dans la bibliothèque",
    "soundInTrashHint": "Le morceau de la bibliothèque d’où vient ce son est dans la corbeille. Il se lit encore ; restaurez le morceau dans la bibliothèque, sinon il disparaît définitivement au bout de 30 jours.",
    "clipMenu": {
      "label": "Clip",
      "open": "Menu du clip",
      "split": "Découper à la tête de lecture",
      "duplicate": "Dupliquer",
      "linked": "Copie liée",
      "linkedHint": "Modifier les notes d’un clip change toutes ses copies",
      "linkedTip": "Lié : modifier un clip change toutes ses copies",
      "unlink": "Modifier séparément à partir de maintenant",
      "unlinkHint": "Ce clip ne suit plus ses copies ; les notes restent comme elles sont",
      "repeatTip": "Répète ses mesures : étiré, il les rejoue",
      "repeat": "Répéter le contenu",
      "repeatHint": "Étiré plus long, le clip rejoue ses mesures encore et encore",
      "openNotes": "Ouvrir les notes",
      "openBeat": "Ouvrir le rythme",
      "delete": "Supprimer",
      "song": "Faire un morceau à partir de cette mélodie",
      "songHint": "Les notes vont dans Créer ; vous y ajoutez les paroles et le style",
      "songScope": "Quoi prendre",
      "scopeClip": "Ce clip",
      "scopeLane": "La piste entière",
      "withChords": "Avec les accords des autres pistes",
      "singYue": "Chanter avec YuE2",
      "singAce": "Chanter avec ACE Music",
      "noEngine": "Installez YuE2 ou ACE Music sur la page Modèles pour chanter une mélodie.",
      "noNotes": "Ce clip n’a pas de notes à chanter.",
      "replaceNotes": "Créer a déjà des notes. Les remplacer ? Vous pourrez les y remettre.",
      "rollPattern": "Le clip répète ces mesures : un changement ici s’entend à chaque répétition."
    },
    "confirmLeave": "Quitter sans enregistrer ?",
    "recovery": {
      "found": "Des modifications non enregistrées de {time} ont été trouvées.",
      "restore": "Restaurer",
      "discard": "Ignorer"
    },
    "snapTitle": "Magnétisme : les clips se placent sur la grille et leurs bords collent aux clips voisins. Maintenez Alt en glissant pour faire l’inverse",
    "snapResolution": "Pas de la grille magnétique",
    "snapRes": {
      "auto": "Auto",
      "bar": "Mesure",
      "beat": "Temps",
      "1_8": "1/8",
      "1_16": "1/16"
    },
    "rulerSeconds": "Secondes",
    "rulerBars": "Mesures",
    "barBeatTitle": "Mesure et temps (4/4)",
    "guide": {
      "steps": [
        {
          "title": "Ajouter des pistes",
          "text": "Le bouton « Ajouter une piste » ouvre un menu : un morceau de la bibliothèque (entier ou en stems), un instrument, de la batterie, des notes ou du MIDI. Un fichier de votre ordinateur peut être déposé directement sur une piste."
        },
        {
          "title": "Organiser les clips",
          "text": "Faites glisser les clips et rognez-les par leurs bords. Le Couteau (C) coupe un clip à l’endroit du clic, la Gomme (E) supprime la partie sur laquelle vous glissez. Les fondus se tirent depuis les poignées aux bords du clip."
        },
        {
          "title": "Ajuster le tempo",
          "text": "Le champ BPM fixe le tempo du projet, le bouton W d’un clip l’ajuste à ce tempo. « Magnétisme » place les clips sur la grille, et le commutateur « Secondes | Mesures » choisit ce que comptent la règle et la grille."
        },
        {
          "title": "Mixer",
          "text": "Volume et panoramique de la piste, huit effets sur chaque piste et sur le master. Le bouton « Mixeur » affiche le mixeur."
        },
        {
          "title": "Enregistrer",
          "text": "« Enregistrer » ou Ctrl+S. Si vous quittez la page avec des modifications non enregistrées, l’éditeur vous prévient, et une copie de sauvegarde reste dans ce navigateur."
        },
        {
          "title": "Exporter",
          "text": "WAV ou MP3 (téléchargé et, si la case est cochée, ajouté à la bibliothèque), ou stems avec un projet Reaper ou DAWproject à terminer dans votre propre DAW."
        }
      ],
      "clip": [
        "Glisser déplace un clip, ses bords le rognent. La forme d’onde n’est pas écrasée pendant le rognage : vous voyez exactement l’audio qui reste. Le fichier source ne change jamais.",
        "Les boutons d’un clip se placent sur la forme d’onde et apparaissent au survol ou quand le clip est sélectionné ; ceux qui sont activés restent toujours visibles. M coupe le son du clip, S ne laisse que lui audible, W l’ajuste au tempo du projet, la croix le supprime.",
        "Les poignées des bords règlent les fondus ; ensemble, ils ne dépassent jamais la durée du clip. Sans elles, chaque bord reçoit un micro-fondu de 15 ms pour qu’une coupe ne claque pas. Quand un clip découpé se prolonge directement dans son morceau suivant, il n’y a pas de fondu, pour que la coupe ne s’entende pas.",
        "Les outils du transport : Sélection (V) déplace et rogne les clips, le Couteau (C) coupe un clip à l’endroit du clic, la Gomme (E) supprime la partie sur laquelle vous glissez, ou tout le clip d’un clic. Le Couteau et la Gomme s’aimantent à la grille et aux bords des clips ; Échap revient à Sélection.",
        "S coupe le clip sélectionné à la tête de lecture, ou tous les clips sous la tête de lecture quand rien n’est sélectionné. Ctrl+D place une copie juste après le clip.",
        "Les clips sont translucides : la grille de la timeline se voit à travers."
      ],
      "tempo": [
        "Le tempo d’un clip est détecté à son ajout, d’après ses 30 premières secondes. Le détecteur est simple et peut se tromper sur un matériau complexe.",
        "W étire le clip au BPM du projet sans changer sa hauteur.",
        "Avec « Magnétisme » activé, un clip glissé se place sur une ligne de la grille, et à côté d’un autre clip il colle à son bord ; désactivé, les clips bougent librement. Maintenez Alt en glissant pour faire l’inverse. Le pas de la grille se choisit à côté de « Magnétisme » : Auto (suit le zoom), mesure, temps, 1/8 ou 1/16. Le commutateur « Secondes | Mesures » choisit ce que compte la règle (mesures et temps du BPM du projet, 4/4).",
        "« Boucle » répète la zone de la règle : déplacez-la en entier ou faites glisser ses bords ; avec « Magnétisme » activé, les bords se placent sur la grille. La même zone est la sélection pour l’arrangeur IA. Cliquez sur la règle en dehors pour vous déplacer."
      ],
      "save": [
        "Les projets sont stockés sur cet ordinateur ; « Retour aux projets » ouvre la liste.",
        "Le WAV et le MP3 sont rendus hors ligne par le même graphe audio que celui que l’éditeur lit, téléchargés et, avec « Ajouter aussi à la bibliothèque » coché, ajoutés à la bibliothèque.",
        "« Stems + Reaper (.zip) » : chaque piste dans son propre WAV depuis le début du projet, avec son volume, son panoramique et ses effets, plus un projet Reaper avec le tempo.",
        "DAWproject : le même ensemble dans le format ouvert pour Bitwig Studio, Studio One et Cubase."
      ],
      "tips": [
        "Le départ le plus rapide : dans « Morceau de la bibliothèque », appuyez sur « En stems », et le morceau arrive sous forme de quatre pistes.",
        "Activez « Magnétisme », réglez le BPM et passez la règle en mesures : les coupes et les déplacements se placent alors sur les temps.",
        "Ctrl+Z annule tout, y compris la séparation en stems et le choix des variantes de l’arrangeur.",
        "À l’étroit ? Repliez le mixeur avec le bouton « Mixeur » ou faites glisser les panneaux par leur poignée ⋮⋮."
      ],
      "limits": [
        "Le projet n’est enregistré qu’avec « Enregistrer » ou Ctrl+S. Ce navigateur garde une copie de sauvegarde des modifications non enregistrées et la propose de nouveau à la prochaine ouverture du projet.",
        "Annuler garde en mémoire les 30 dernières étapes.",
        "Le détecteur de tempo est simple : sur un matériau complexe, vérifiez le BPM à l’oreille.",
        "Le fichier DAWproject suit la spécification du format mais n’a pas été essayé dans toutes les DAW."
      ]
    },
    "hotkeys": {
      "keys": [
        {
          "keys": "Space",
          "action": "Lecture et pause"
        },
        {
          "keys": "S",
          "action": "Couper le clip sélectionné à la tête de lecture, ou tous les clips dessous quand rien n’est sélectionné"
        },
        {
          "keys": "V / C / E",
          "action": "Outil : sélection, couteau, gomme"
        },
        {
          "keys": "Del / Backspace",
          "action": "Supprimer le clip sélectionné"
        },
        {
          "keys": "Ctrl+D",
          "action": "Dupliquer le clip sélectionné"
        },
        {
          "keys": "Ctrl+Shift+D",
          "action": "Une copie liée du clip sélectionné : ses notes restent les mêmes dans les deux"
        },
        {
          "keys": "Ctrl+Z",
          "action": "Annuler, jusqu’à 30 étapes"
        },
        {
          "keys": "Ctrl+Y / Ctrl+Shift+Z",
          "action": "Rétablir"
        },
        {
          "keys": "Ctrl+S",
          "action": "Enregistrer le projet"
        },
        {
          "keys": "Esc",
          "action": "Effacer la sélection et revenir à l’outil Sélection"
        },
        {
          "keys": "← →",
          "action": "Tête de lecture d’un pas de grille, de quatre avec Maj"
        },
        {
          "keys": "Home / End",
          "action": "Au début ou à la fin"
        },
        {
          "keys": "+ / −",
          "action": "Zoom"
        },
        {
          "keys": "?",
          "action": "Cette fiche"
        },
        {
          "keys": "Tab",
          "action": "Clip, piste ou poignée suivante"
        }
      ],
      "clipKeys": [
        {
          "keys": "← →",
          "action": "Déplacer d’un pas de grille ou de 0,1 s ; de 0,01 s avec Alt"
        },
        {
          "keys": "Shift+← →",
          "action": "Raccourcir ou allonger le clip"
        },
        {
          "keys": "Enter, ↑ ↓, ← →",
          "action": "Dans le clip : ses boutons, fondus et rognages (Échap pour en sortir)"
        },
        {
          "keys": "Tab, ← →",
          "action": "Déplacer un bord de boucle"
        }
      ],
      "mouse": [
        {
          "keys": "Ctrl+molette",
          "action": "Zoom"
        },
        {
          "keys": "Alt+molette",
          "action": "Hauteur des pistes"
        },
        {
          "keys": "Clic du Couteau",
          "action": "Couper le clip à cet endroit"
        },
        {
          "keys": "Glisser de la Gomme",
          "action": "Supprimer cette partie du clip ; un clic supprime tout le clip"
        },
        {
          "keys": "Alt+glisser",
          "action": "Un clip, un bord ou la boucle : le magnétisme à l’envers"
        },
        {
          "keys": "Maj+glisser",
          "action": "Faire défiler la timeline ; le bouton du milieu marche aussi"
        },
        {
          "keys": "Clic sur la règle",
          "action": "Se déplacer (en dehors de la zone de boucle)"
        },
        {
          "keys": "Fichier sur une piste",
          "action": "Ajouter un clip de votre ordinateur à cet endroit"
        }
      ]
    }
  },
  "timeline": {
    "clipKeys": "Les flèches le déplacent. Entrée : ses boutons et poignées (Haut et Bas entre eux, Échap pour revenir). Maj+F10 : son menu.",
    "trackColor": "Couleur de la piste : {color}. Cliquez pour changer",
    "trackColorTitle": "Couleur de la piste",
    "colors": {
      "purple": "Violet",
      "blue": "Bleu",
      "cyan": "Cyan",
      "emerald": "Émeraude",
      "green": "Vert",
      "yellow": "Jaune",
      "orange": "Orange",
      "red": "Rouge",
      "pink": "Rose",
      "slate": "Ardoise"
    },
    "volume": "Volume",
    "warpClip": "Ajuster au tempo du projet",
    "warpClipBpm": "Ajuster au tempo du projet (tempo du clip : {bpm} BPM)"
  },
  "library": {
    "title": "Morceau de la bibliothèque",
    "filterAllTip": "Chansons et morceaux ; les variantes IA et les samples ont leurs propres onglets",
    "filters": {
      "all": "Morceaux"
    }
  },
  "create": {
    "startAndCreateByNotes": "Démarrer {name} et créer d’après les notes",
    "assistant": {
      "open": "Écrire avec l’assistant",
      "openShort": "Assistant",
      "title": "Assistant",
      "subtitle": "Écrit les paroles et le style dans le formulaire {engine}",
      "subtitleStyle": "Écrit le style dans le formulaire {engine}",
      "idea": "Idée",
      "placeholder": {
        "song": "Par exemple : synth-pop sur une ville la nuit sous la pluie",
        "music": "Par exemple : lo-fi chaleureux pour étudier un soir de pluie"
      },
      "what": "Quoi écrire",
      "field": {
        "style": "Style",
        "lyrics": "Paroles",
        "tempo": "Tempo et tonalité"
      },
      "keepHint": "Ce qui n’est pas coché reste dans le formulaire tel quel.",
      "gpu": "{model} écrit sur la carte graphique : {engine} est déchargé pendant ce temps.",
      "noun": {
        "style": "le style",
        "description": "la description",
        "lyrics": "les paroles",
        "tempo": "le tempo avec la tonalité"
      },
      "and": " et",
      "replaceOne": {
        "style": "Le formulaire a déjà un style : il sera remplacé.",
        "description": "Le formulaire a déjà une description : elle sera remplacée.",
        "lyrics": "Le formulaire a déjà des paroles : elles seront remplacées.",
        "tempo": "Le formulaire a déjà un tempo et une tonalité : ils seront remplacés."
      },
      "replaceMany": "Le formulaire a déjà {list} : ils seront remplacés.",
      "replaceUndo": "Un bouton les remettra.",
      "enter": "écrire",
      "cancel": "Annuler",
      "write": "Écrire dans le formulaire",
      "replace": "Remplacer dans le formulaire",
      "close": "Fermer",
      "needIdea": "Écrivez d’abord l’idée",
      "needField": "Cochez ce qu’il faut écrire",
      "busy": "L’assistant écrit en ce moment dans le formulaire {engine}. Attendez ou arrêtez-le.",
      "missingLead": "L’assistant écrit les paroles et le style à partir d’une phrase. Il a besoin de son modèle (à partir de {size}), téléchargé une fois.",
      "missingHint": "D’ici là, remplissez le formulaire vous-même.",
      "missingHintExamples": "D’ici là, remplissez le formulaire vous-même ou prenez l’un des exemples.",
      "download": "Télécharger dans Modèles",
      "stage": {
        "unloading": "Déchargement du moteur…",
        "starting": "Démarrage…",
        "queued": "En file d’attente…",
        "loading": "Chargement du modèle…",
        "classifying": "Lecture de l’idée…",
        "writing": "Écriture du prompt",
        "retrying": "Nouvelle écriture",
        "done": "Terminé"
      },
      "stagePct": "{stage}, {pct}%",
      "stop": "Arrêter",
      "stopping": "Arrêt en cours…",
      "progress": "L’assistant écrit dans le formulaire",
      "filled": "L’assistant a rempli {list}",
      "preset": "Le formulaire a été modifié par le préréglage « {name} »",
      "failed": "L’assistant n’a pas pu écrire : {error}",
      "openAgain": "Rouvrir",
      "dismiss": "Fermer"
    },
    "rail": {
      "ace_step": "Step",
      "stable_audio": "Stable",
      "ace_music": "Music"
    },
    "emptyHint": "Chaque lancement est une rangée de variantes. Vous pouvez écouter pendant que les suivantes sont créées.",
    "takesRail": {
      "waiting": "en attente : {n}"
    },
    "phone": {
      "tabs": "Morceau et session",
      "song": "Morceau",
      "session": "Session {n}",
      "engine": "Moteur"
    },
    "notes": {
      "byChords": "accords des notes",
      "byChordsTip": "Les notes n’avaient pas de mélodie pour l’instrument, seuls les accords, le tempo et la tonalité sont donc entrés dans la variante"
    },
    "takeMenu": "Actions de la variante {n}"
  },
  "libraryPage": {
    "yueLicence": "YuE2 : gratuit pour les créateurs individuels, y compris commercialement",
    "yueLicenceHint": "Les personnes qui agissent à titre individuel peuvent publier, vendre et monétiser des morceaux YuE2 ; une entreprise a besoin d’une licence des auteurs de YuE2. Les instrumentaux faits avec l’adaptateur sont réservés à un usage non commercial. Détails : Modèles et licences."
  },
  "sheet": {
    "inspector": "Réglages",
    "inspHide": "Masquer",
    "inspHideTip": "Masquer les réglages",
    "inspShow": "Réglages",
    "inspShowTip": "Afficher tous les réglages",
    "changedN": "Modifié : {n}",
    "changedTip": "Les réglages modifiés sont envoyés aussi : ouvrez le réglage fin",
    "done": "Terminé",
    "newSong": "Nouveau morceau",
    "soundEdit": "{label} : modifier, {n} tags",
    "soundFold": "{label} : replier",
    "style": "Style",
    "styleEdit": "{label} : modifier",
    "styleHint": {
      "yue2": "tags séparés par des virgules · en anglais, la langue du morceau d’abord",
      "ace_step": "tags ou phrases · en anglais",
      "ace_step_simple": "le morceau en une phrase · dans n’importe quelle langue",
      "ace_music": "une description en phrases · en anglais",
      "stable_audio": "une description en phrases · l’anglais marche le mieux"
    },
    "styleKept": "gardé tel quel",
    "melody": "Mélodie",
    "length": "Durée",
    "params": "Paramètres",
    "fine": "Réglage fin",
    "quality": "Qualité",
    "seed": "Seed",
    "tempo": "Tempo",
    "steps": "Étapes",
    "model": "Modèle",
    "byEngine": "{engine} l’écrit",
    "was": "c’était {v}",
    "less": "{name} : moins",
    "more": "{name} : plus",
    "preset": "Préréglage",
    "modelSub": "précision et étapes",
    "after": "Après le morceau",
    "sections": "Sections",
    "rangeHint": "Approximativement, d’après vos morceaux précédents : combien de secondes dure d’ordinaire une ligne",
    "byEngineMelody": "{engine} écrit la mélodie",
    "drawInNotes": "Dessiner dans Notes",
    "changedLines": "Le texte a changé après les notes ({n} lignes) : les nouveaux mots vont sur l’ancienne mélodie et n’ont pas de bande de notes.",
    "lineNotes": "Mélodie de la ligne « {line} » : ouvrir dans Notes",
    "withMelody": "Avec mélodie",
    "textOnly": "Texte seul",
    "melodyView": "Mélodie à côté des mots",
    "byDefault": "défauts",
    "description": "Description",
    "start": {
      "title": "Par où commencer",
      "lead": "Pas encore de paroles ? Décrivez le morceau en une phrase, et l’assistant écrit les paroles et le style.",
      "describe": "Décrire l’idée",
      "verseShort": "Couplet",
      "chorus": "Refrain",
      "examples": [
        "Une berceuse pour ma fille, guitare douce",
        "Un hymne rock sur les montagnes, voix masculine",
        "Synth-pop sur une ville la nuit sous la pluie"
      ],
      "example": "exemple",
      "paste": "Collez votre texte",
      "verse": "Commencer par un couplet"
    }
  },
  "formMode": {
    "groups": {
      "sound": "Son",
      "melodyLength": "Mélodie et durée",
      "modelLength": "Modèle et durée"
    },
    "params": {
      "title": "Paramètres",
      "changed": "modifié : {n}",
      "resetAll": "Tout réinitialiser",
      "random": "aléatoire",
      "stepsTitle": "Étapes de décodage : plus c’est propre, plus c’est lent",
      "main": "Principal"
    },
    "ownHint": "Des valeurs ont été modifiées à la main dans les réglages."
  },
  "score": {
    "chords": {
      "singLockedTip": "Le plan est fixé à la main dans le formulaire : la fenêtre « Tous les paramètres », la ligne « Plan ». Pour laisser cette case décider, remettez-la sur Auto là-bas."
    },
    "workspace": {
      "close": "Fermer les notes",
      "closeTip": "Fermer les notes ; elles restent dans le formulaire"
    }
  },
  "aiPart": {
    "noModelShort": "Les parties demandent le modèle de base d’ACE-Step (turbo ne peut pas ajouter de parties). Téléchargez-le sur la page Modèles, puis redémarrez ACE-Step.",
    "openModels": "Ouvrir Modèles",
    "why": {
      "engine": "Démarrez d’abord {engine} (ci-dessus).",
      "starting": "{engine} démarre…",
      "model": "Aucun modèle de ce type n’est téléchargé."
    },
    "lyricsHelp": {
      "tips": [
        "« Langue du chant » sur Auto lit les lettres : le cyrillique est chanté en russe (en ukrainien s’il y a і, ї, є ou ґ), le latin en anglais. Pour l’espagnol, l’allemand et les autres langues, choisissez la langue à la main.",
        "Adaptez la quantité de texte à la durée : deux couplets et deux refrains conviennent à peu près pour 2 minutes, quelques lignes pour une plage de 15 secondes. Trop de mots pour le temps disponible sont entassés.",
        "Chœurs : écrivez seulement ce que chantent les choristes, comme l’accroche du refrain ou les échos de la voix principale, pas tout le texte principal.",
        "Redessiner, Prolonger et Cover : écrivez les mots à chanter dans la plage. S’il n’y a pas de chant, laissez le champ vide.",
        "Les mêmes mots de refrain à chaque fois aident le modèle à garder la même mélodie de refrain.",
        "Des lignes courtes de 6 à 10 syllabes s’adaptent à la mélodie de façon plus prévisible que des longues."
      ]
    }
  },
  "notInstalled": {
    "stableAudio": {
      "text": "Stable Audio 3 fait des instrumentaux et des effets sonores et alimente le redessin, la prolongation et le cover de l’éditeur. Le sampler de l’éditeur a besoin de son modèle medium pour créer vos propres instruments, kits de batterie et boucles. Cela se fait en deux étapes : installer d’abord le moteur, puis télécharger un modèle ; les trois modèles principaux demandent une connexion à Hugging Face."
    }
  },
  "idea": {
    "guide": {
      "writer": [
        "L’assistant de prompt est un modèle de langage local, Qwen3.5. Il reste fidèle à l’idée et écrit les paroles dans la langue de l’idée ou dans celle que vous choisissez. Son modèle se télécharge sur la page Modèles.",
        "Pour ACE-Step, le modèle de langage propre à ACE-Step peut aussi écrire le prompt tant que le moteur tourne. Il est plus rapide, en général 5 à 20 s, mais s’éloigne plus souvent de l’idée.",
        "La langue des paroles est tirée par défaut des lettres de l’idée ; vous pouvez la choisir sous « Plus », ainsi que qui écrit le prompt. Sur la page Créer, elle est dans la fenêtre « Assistant »."
      ],
      "after": [
        "Une autre variante réécrit le prompt à partir de la même idée.",
        "« Ouvrir dans le formulaire » place le prompt dans le formulaire du moteur sur la page Créer, avec tous ses réglages.",
        "L’idée et le prompt restent quand vous quittez la page ou la rechargez. Après « Générer » ils sont effacés pour l’idée suivante ; « Réinitialiser » les efface à la main.",
        "Sur la page Créer, la même idée va dans la fenêtre « Assistant » (le bouton « Écrire avec l’assistant » dans l’en-tête des formulaires YuE2 et ACE Music et de « Paroles personnelles » d’ACE-Step) : cochez ce qu’il faut écrire, « Écrire dans le formulaire » le place directement dans le formulaire, et « Remettre ce qui était là » restaure le formulaire. Là où le formulaire demande lui-même une description (« À partir d’une description » d’ACE-Step, Stable Audio), le bouton ✦ se trouve dans le coin du champ et écrit à partir de ce qu’il contient."
      ]
    }
  },
  "models": {
    "parts": {
      "yue2-instrumental": {
        "text": "Permet à YuE2 de faire des instrumentaux, des morceaux sans chant. Un LoRA de Mothersuperior sous CC BY-NC 4.0 ; sa fiche de modèle n’autorise qu’un usage non commercial."
      }
    }
  },
  "aceMusic": {
    "stylePlaceholder": "en anglais, p. ex. female vocal, warm synth pop, 110 bpm, dreamy",
    "lyricsEmptyHint": "Sans paroles signifie un instrumental.",
    "chordsOnlyNotice": "Sans paroles, l’instrument porte la mélodie, et les notes n’ont pas de partie pour lui : seuls les accords iront dans la variante.",
    "examples": {
      "short": "Exemples"
    },
    "autoModel": "auto",
    "metre": "Mesure"
  },
  "notesHelp": {
    "openTipAce": "En mots simples : comment dessiner une mélodie et comment ACE Music la chante",
    "sections": {
      "what": {
        "expertIntro": "Derrière les cases se trouve le « plan mélodique ». Vous pouvez aussi le choisir à la main : la fenêtre « Tous les paramètres », la ligne « Plan ». Elle est sur Auto par défaut, ce qui laisse les cases choisir le plan. Un plan choisi à la main l’emporte : les cases restent en place mais ne peuvent plus être changées avant que vous remettiez la ligne sur Auto. Le plan actuel est marqué dans le tableau."
      }
    },
    "sectionsAce": {
      "what": {
        "title": "Ce que sont les notes et pourquoi ACE Music en a besoin",
        "p": [
          "Les notes sont la mélodie du morceau dessinée en barres : quel son chanter, quand commencer et combien de temps le tenir. Vous n’avez pas besoin de savoir lire la musique : il suffit d’entendre quel son est plus haut et lequel est plus bas.",
          "<b>Sans notes</b>, ACE Music invente lui-même la mélodie. D’abord il écrit un plan du morceau : tempo, tonalité, mesure et durée. Avec « Écrire d’abord les notes » coché, il écrit ensuite des notes, puis la musique. Chaque variante est différente.",
          "<b>Avec des notes</b>, ACE Music n’écrit pas de notes à lui : il prend les vôtres et en fait la musique. Il reprend le tempo, la tonalité et la mesure des notes, et le formulaire en calcule aussi la durée de la variante. Nous n’avons pas encore mesuré à quel point le modèle tombe juste sur chaque note : faites deux ou trois variantes et choisissez la meilleure.",
          "Dans le formulaire, les notes sont gardées sous forme de texte ABC, les mêmes notes écrites en lettres. L’éditeur l’écrit pour vous ; vous n’avez pas à y toucher."
        ],
        "choiceTitle": "Mélodie dans le formulaire ACE Music",
        "choice": [
          "<b>« ACE Music l’invente »</b> : le modèle invente lui-même la mélodie. Avec « Écrire d’abord les notes », il écrit d’abord des notes puis chante dessus : plus lent, mais les notes sont conservées avec la variante et s’ouvrent ici.",
          "<b>« ACE Music écrit, je corrige »</b> : les notes seulement, sans audio. Elles s’ouvrent ici : écoutez-les, corrigez-les et appuyez sur « Créer à partir des notes ». « Écrire les notes » sur l’écran Notes vide fait la même chose.",
          "<b>« La mienne »</b> : le morceau est chanté sur les notes d’ici : dessinées, importées, écrites par le modèle ou reprises d’une variante.",
          "<b>« Reprise d’un morceau »</b> : un morceau dans un autre style sur la mélodie et les accords d’un morceau. Un morceau sans notes les voit d’abord écrites.",
          "ACE Music n’a pas de case « Chanter avec les accords des notes » : il prend les notes en entier, la mélodie et les accords."
        ]
      },
      "lanes": {
        "p": [
          "Les notes ont deux pistes. <b>Chant</b> (notes violet-rose) est ce que chante le chanteur. <b>Instrument</b> (sarcelle) est une ligne mélodique d’un instrument : l’intro, les pauses, la fin.",
          "Le crayon écrit dans la piste active : cliquez sur l’autre pour changer. « Muet » et « Seulement cette piste » ne changent que ce que vous entendez ici ; ils n’affectent pas le morceau.",
          "<b>Pourquoi l’instrument est en général muet pendant que la voix chante.</b> C’est ainsi qu’ACE Music écrit lui-même ses notes : dans ses partitions, l’instrument joue presque toujours là où il n’y a pas de voix. La vérification signale les mesures où les deux sonnent. C’est une remarque, pas une erreur.",
          "La batterie, la basse et l’accompagnement n’ont pas besoin d’être dessinés : ACE Music les joue lui-même d’après le style et les accords."
        ],
        "voice": [
          "Le commutateur Homme / Femme sur la piste de chant fixe une plage confortable pour le chanteur. Les notes en dehors reçoivent un contour rouge, et la vérification propose de les ramener. Si le style dit female ou female vocals, le commutateur se règle tout seul.",
          "<b>Ces plages conviennent aussi à ACE Music.</b> Dans les notes qu’il écrit lui-même, presque toutes les notes de chant sont à l’intérieur : 95 sur 100 pour une voix d’homme, 98 sur 100 pour une voix de femme.",
          "À l’import MIDI, « Ramener l’octave à la voix » déplace la partie de chant par octaves entières dans cette plage."
        ]
      },
      "key": {
        "tempo": [
          "Le <b>tempo</b> se compte en temps par minute (BPM). 70–90 est calme, 95–120 moyen, 130 et plus rapide. ACE Music reprend le tempo des notes et l’écrit dans le plan du morceau.",
          "La <b>mesure</b> dit combien de temps compte une mesure. 4/4 couvre presque toute la pop et le rock, 3/4 est une valse, 6/8 un balancement, les ballades. Pas sûr ? Gardez 4/4.",
          "La <b>durée</b> est le nombre de mesures du morceau. Le formulaire ACE Music calcule la durée de la variante d’après les notes et ajoute quelques secondes pour la fin. ACE Music n’écrit pas de morceaux de plus de 10 minutes."
        ]
      },
      "chords": {
        "p": [
          "Un <b>accord</b> est plusieurs sons joués ensemble. L’accompagnement s’appuie dessus : guitare, claviers, basse. Les accords sont rangés au-dessus des notes, en général un par mesure.",
          "Cliquez sur l’accord d’une mesure (ou sur un endroit vide de la rangée) pour en choisir un autre. Les <b>adaptés</b> viennent d’abord : des accords de votre tonalité. Dessous se trouvent « Courants en mineur » ou « Courants en majeur » et « Plus » pour expérimenter. « Écouter » joue l’accord, « Deux par mesure » coupe la mesure en deux accords.",
          "Pas sûr de ce qu’il faut choisir ? Gardez ce que « Dessiner à partir de zéro » met : une progression éprouvée de quatre accords.",
          "<b>Pour les musiciens</b> — le commutateur sous la grille affiche des chiffres romains sur les accords (I, IV, V, vi…) : le degré de l’accord dans la tonalité. C’est pour ceux qui connaissent la théorie ; personne d’autre n’en a besoin."
        ],
        "singNote": "ACE Music prend les notes en entier, accords compris : il n’a pas de case « Chanter avec les accords des notes ». Dans ses propres notes, il met aussi un accord dans chaque mesure."
      },
      "parts": {
        "p": [
          "Un morceau est fait de parties : intro, couplet, pré-refrain, refrain, pont, interlude, outro. Dans l’éditeur, ce sont le ruban coloré au-dessus des mesures.",
          "Les parties sont liées aux tags des paroles : [Verse] est un couplet, [Chorus] un refrain, [Bridge] un pont, et ainsi de suite. ACE Music reçoit les paroles séparément des notes et place lui-même les lignes sur les notes. Les parties dans les notes vous aident à voir si chaque partie a assez de mesures, et la vérification les compare aux tags des paroles.",
          "Un clic sur une partie ouvre son menu : type, nom, « Répéter la section » (un second refrain en une seconde), « Ajouter une section après », « Afficher toute la section », « Supprimer avec ses mesures ». Le bord d’une partie peut être glissé.",
          "<b>« Marquer les sections selon les paroles ».</b> Après un import MIDI, il n’y a en général pas de parties. Si les paroles ont des tags, l’éditeur propose de marquer les notes d’après eux en un bouton : les mesures sont découpées d’après les tags des paroles, dans l’ordre."
        ],
        "tip": "Habituel dans les notes d’ACE Music : intro et pont 4 à 16 mesures, couplet et refrain 8 à 16."
      },
      "start": {
        "ways": [
          {
            "title": "Dessiner à partir de zéro",
            "text": "Choisissez une tonalité, un tempo et une mesure, et l’éditeur construit une trame à partir des paroles : des parties d’après les tags [Verse] et [Chorus], un nombre de mesures adapté et des accords provisoires. Il ne reste qu’à dessiner la mélodie du chant au crayon. Le meilleur moyen quand la mélodie est dans votre tête."
          },
          {
            "title": "À partir d’un morceau…",
            "text": "Choisissez un fichier audio et SheetSage2 transcrit sa mélodie, ses accords et ses parties. Cela prend une minute ou deux. Il faut YuE2 installé : SheetSage2 y tourne. Marche mieux sur un morceau avec un chant net, sans chœur ni bruit."
          },
          {
            "title": "Importer du MIDI",
            "text": "Déposez un fichier .mid venant d’une DAW, d’une application de notation ou d’un site web. Dans le sélecteur, choisissez quelle partie devient le Chant et laquelle l’Instrument ; la batterie et le reste sont abandonnés, et pour les accords la note la plus haute est prise. « Ramener l’octave à la voix » ramène la mélodie dans la plage de la voix. Le champ du tempo : les transcriptions sont souvent enregistrées à 120 BPM alors que le morceau est plus rapide ou plus lent — saisissez le vrai tempo et les notes tombent là où elles sonnent."
          }
        ],
        "sparse": "Dans ses propres notes, ACE Music écrit environ une note par syllabe. Si une transcription MIDI a bien moins de notes que les paroles n’ont de syllabes (les transcriptions automatiques en ont souvent), les mots n’auront pas assez de notes. La vérification vous en avertit. Complétez la mélodie dans le piano roll ou dans la vue « Par les mots » — ou prenez les notes « À partir d’un morceau… ».",
        "also": [
          "<b>Jouer du piano</b> — sur le clavier à l’écran ou un clavier MIDI : les notes s’écrivent l’une après l’autre à partir du curseur.",
          "<b>Coller de l’ABC</b> — si la mélodie existe déjà en ABC (le menu Importer).",
          "<b>Laisser ACE Music l’écrire</b> — « Écrire les notes » sur l’écran Notes vide : le modèle n’écrit que les notes, sans audio, d’après les paroles et le style du formulaire.",
          "<b>Les notes d’une variante</b> — une variante ACE Music avec notes a « Ouvrir les notes » : elles s’ouvrent en lecture seule. « Chanter sur ces notes » les reprend dans le formulaire. « Refaire à partir de la mesure N » crée une nouvelle variante : les notes jusqu’à cette mesure restent, le modèle réécrit le reste."
        ]
      },
      "checks": {
        "toc": "Vérification pour ACE Music",
        "title": "Vérification pour ACE Music",
        "rows": [
          {
            "check": "Pas de tonalité ni de tempo ; ACE Music ne les prendra pas des notes…",
            "means": "ACE Music prend la tonalité, la mesure et le tempo dans l’en-tête des notes. Il ne lit la tonalité que comme majeure ou mineure, la mesure en chiffres (4/4), le tempo comme Q:1/4=95.",
            "fix": "Choisissez la tonalité et le tempo sur les pastilles en haut : l’éditeur les écrit comme il faut."
          },
          {
            "check": "Mesures sans accord",
            "means": "Dans ses propres notes, ACE Music met un accord dans chaque mesure.",
            "fix": "Appuyez sans crainte sur Corriger : l’accord précédent est reporté dans les mesures vides."
          },
          {
            "check": "Le chant n’a pas de notes",
            "means": "Il n’y a pas de mélodie pour la voix.",
            "fix": "Dessinez la mélodie au crayon ou utilisez l’un des démarrages rapides."
          },
          {
            "check": "Moins de notes que de syllabes dans les paroles",
            "means": "Dans ses propres notes, ACE Music écrit environ une note par syllabe, et ici les mots n’auront pas assez de notes.",
            "fix": "Complétez les notes (dans la vue « Par les mots », le bouton « ajouter ») ou utilisez « À partir d’un morceau… »."
          },
          {
            "check": "Notes au-dessus ou au-dessous de la voix",
            "means": "Difficile pour le chanteur. Dans les propres notes d’ACE Music, presque toutes les notes de chant sont dans cette plage.",
            "fix": "Vérifiez d’abord que la bonne voix est choisie, homme ou femme. Puis appuyez sur Corriger : la mélodie est déplacée par octaves dans la plage."
          },
          {
            "check": "Les sections ne correspondent pas aux paroles",
            "means": "Une remarque : plus ou moins de parties dans les notes que de tags dans les paroles. ACE Music place lui-même les lignes, mais une partie peut manquer de mesures.",
            "fix": "Corriger ajoute les parties manquantes à la fin — vérifiez ensuite l’ordre. Supprimez vous-même les parties en trop ou ajustez les tags dans les paroles."
          },
          {
            "check": "L’instrument joue en même temps que la voix",
            "means": "Une remarque, pas une erreur : dans ses propres notes, ACE Music laisse rarement l’instrument jouer par-dessus la voix.",
            "fix": "Rien, si c’est voulu. Sinon, effacez les notes de l’instrument dans ces mesures."
          },
          {
            "check": "Le morceau dépasse 10 minutes d’après les notes",
            "means": "ACE Music écrit un morceau de 600 secondes au plus : tout ce qui suit ne s’entendra pas.",
            "fix": "Raccourcissez le morceau : supprimez des mesures ou une partie répétée."
          }
        ]
      },
      "recipes": {
        "items": [
          {
            "title": "Je veux le refrain plus haut",
            "steps": [
              "Affichez le refrain : cliquez sur la partie Chorus → « Afficher toute la section ».",
              "Avec Sélection, dessinez un cadre autour des notes du refrain dans la piste de chant.",
              "Appuyez sur ↑ : chaque appui monte d’un demi-ton. 3 à 5 demi-tons s’entendent nettement ; Maj + ↑ saute une octave.",
              "Ou dans la vue « Par les mots » : les boutons « Ligne d’un degré plus haut » à chaque ligne du refrain.",
              "Regardez la vérification : les notes ne doivent pas sortir de la plage de la voix."
            ]
          },
          {
            "title": "Le morceau ne suit pas les notes",
            "steps": [
              "Vérifiez le choix de Mélodie dans le formulaire : ce doit être « La mienne », pas « ACE Music l’invente ».",
              "Ouvrez la vérification. Les causes courantes sont « Moins de notes que de syllabes » et « Les sections ne correspondent pas aux paroles ».",
              "Une note par syllabe : dans la vue « Par les mots », le compteur de chaque ligne doit correspondre.",
              "Faites 2 à 3 variantes : le modèle improvise encore un peu, et une variante est en général plus proche."
            ]
          },
          {
            "title": "La mélodie est ennuyeuse",
            "steps": [
              "Montez le refrain de 3 à 5 demi-tons au-dessus du couplet — c’est ce qui le fait « décoller ».",
              "Mêlez notes longues et courtes : quelques courtes, puis une longue en fin de ligne.",
              "Ajoutez un saut : une note nettement plus haute que ses voisines, sur le mot le plus important.",
              "Répétez une bonne phrase avec Ctrl+C et Ctrl+V. La répétition rend une mélodie accrocheuse.",
              "Terminez une ligne sur une note de la tonalité (une rangée surlignée) — la phrase sonne alors achevée."
            ]
          },
          {
            "title": "Les mots ne tiennent pas",
            "steps": [
              "Ouvrez « Par les mots » : une ligne trop chargée affiche « notes manquantes ».",
              "Appuyez sur « ajouter » — les notes les plus longues sont coupées.",
              "Ou coupez vous-même les notes longues avec l’outil de coupe (C).",
              "Si la ligne reste trop chargée, donnez-lui plus de place : faites glisser le bord de la partie ou utilisez « Ajouter une section après ». Ou raccourcissez la ligne des paroles."
            ]
          },
          {
            "title": "Je veux la mélodie d’un autre morceau",
            "steps": [
              "Vous avez un fichier audio — « À partir d’un morceau… » : SheetSage2 transcrit la mélodie et les accords.",
              "Vous avez un MIDI — « Importer du MIDI » : choisissez la partie de chant comme Chant, activez « Ramener l’octave à la voix » et saisissez le vrai tempo du morceau.",
              "C’est déjà une variante — « Ouvrir les notes » sur la variante, puis « Chanter sur ces notes ».",
              "Ou « Reprise d’un morceau » dans le formulaire : le nouveau morceau suit la mélodie et les accords du morceau.",
              "Après l’import : « Marquer les sections selon les paroles », puis la vérification.",
              "Vos mots tomberont sans doute autrement que dans l’original — ajustez-les dans la vue « Par les mots »."
            ]
          }
        ]
      },
      "faq": {
        "items": [
          {
            "q": "Faut-il savoir lire la musique ?",
            "a": "Non. Il suffit d’entendre « plus haut — plus bas » et « plus long — plus court ». Activez « Gamme » et il n’y aura pas de fausses notes."
          },
          {
            "q": "Les notes sont-elles enregistrées quelque part ?",
            "a": "Oui, ce sont les notes du formulaire : chaque changement va directement dans le formulaire, et Ctrl+Z l’annule. Pas d’enregistrement séparé — appuyez sur « Créer à partir des notes » et ACE Music les prend."
          },
          {
            "q": "Quelle sera la durée du morceau ?",
            "a": "Celle de ses mesures, plus quelques secondes pour la fin. À un tempo de 95 en 4/4, une mesure dure environ 2,5 secondes : 16 mesures font environ 40 secondes, 64 mesures environ 2,7 minutes. ACE Music écrit 10 minutes au plus."
          },
          {
            "q": "Pourquoi ACE Music n’a-t-il pas chanté exactement mes notes ?",
            "a": "Le modèle suit les notes, mais ce n’est pas un synthétiseur : il peut orner la mélodie ou décaler une syllabe. S’il s’écarte beaucoup, voyez la recette « Le morceau ne suit pas les notes »."
          },
          {
            "q": "Faut-il dessiner la batterie et la basse ?",
            "a": "Non. Seulement la voix et, si vous voulez, une ligne d’instrument dans l’intro et les pauses. ACE Music joue le reste d’après le style."
          },
          {
            "q": "Qu’est-ce que le texte ABC du panneau latéral ?",
            "a": "Les mêmes notes écrites en lettres — c’est ce qu’ACE Music reçoit. Il écrit ses propres notes sous la même forme. L’éditeur l’écrit lui-même ; ne le modifiez à la main que si vous connaissez le format."
          },
          {
            "q": "Comment écouter sans créer de morceau ?",
            "a": "Lecture (Espace) joue les notes au piano. Métronome marque les temps, Boucle répète les mesures marquées."
          },
          {
            "q": "Puis-je reprendre les notes d’une variante terminée ?",
            "a": "Oui : « Ouvrir les notes » sur une variante les ouvre en lecture seule. « Chanter sur ces notes » les reprend dans le formulaire, et une variante ACE Music a aussi « Refaire à partir de la mesure N »."
          }
        ]
      }
    }
  },
  "notesHead": {
    "createTip": "Active les notes pour la prochaine variante et la crée : {engine} les chante avec le style et les mots de son formulaire"
  },
  "notesWrite": {
    "unreachable": "Impossible d’écrire les notes : {engine} ne répond pas. Vérifiez que le moteur tourne (le bouton en haut à droite) et réessayez.",
    "failed": "Impossible d’écrire les notes.",
    "retry": "Réessayez ; si cela échoue encore, redémarrez le moteur."
  },
  "notesAside": {
    "byCreate": "Notes mises de côté : {engine} écrira la mélodie"
  }
}
