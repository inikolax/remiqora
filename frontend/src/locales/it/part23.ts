// Machine-translated (it). Strings added or changed in the last redesign pass; the arrays are repeated whole because mergeParts replaces arrays.
export default {
  notInstalled: {
    download: "Questo non è ancora su questo computer. Bisogna scaricare {size}.",
    aceInstead: "Nel frattempo puoi creare la canzone in ACE-Step",
    aceInsteadSound: "Nel frattempo puoi creare uno strumentale in ACE-Step",
    openAce: "Apri ACE-Step",
    modelsLink: "Tutti i modelli e ciò che è già scaricato si trovano in «Modelli»",
    yue2: {
      text: "YuE2 scrive brani completi con voce, può costruire un brano attorno a una melodia (SheetSage2) e trasforma un brano in MIDI."
    },
    demucs: {
      text: "Demucs divide un brano in voce, batteria, basso e altro."
    },
    stableAudio: {
      text: "Stable Audio 3 crea strumentali ed effetti sonori e alimenta ridipingi, prosecuzione e cover dell’editor. Servono due passaggi: prima installare il motore, poi scaricare un modello; per i tre modelli principali serve l’accesso a Hugging Face."
    }
  },
  idea: {
    promptTitleSound: "Descrizione per {engine}",
    resetTitle: "Cancella l’idea e ciò che è stato scritto per ricominciare",
    byAssistant: "L’assistente scrive il testo e lo stile: segue l’idea e scrive il testo nella lingua scelta.",
    byAssistantCpu: "L’assistente scrive il testo e lo stile. Un motore occupa la scheda video, quindi scrive con il processore: il testo di una canzone richiede circa un minuto.",
    byAssistantInstrumental: "L’assistente scrive la descrizione dalla tua idea.",
    byAssistantCpuInstrumental: "L’assistente scrive la descrizione. Un motore occupa la scheda video, quindi scrive con il processore: per uno strumentale servono circa 10–20 s.",
    noWriter: "Non c’è nessuno che possa scriverlo: avvia ACE-Step o scarica il modello dell’assistente.",
    promptTitle: "Testo e stile per {engine}",
    noWriterAssistant: "Il testo per questo motore lo scrive l’assistente, e il suo modello non è scaricato:",
    sa3Prompt: "Descrizione per Stable Audio 3",
    guide: {
      steps: [
        {
          title: "Descrivi l’idea",
          text: "Una o due frasi: di cosa parla il brano, l’atmosfera, chi canta, dove e quando. Per uno strumentale: il genere, gli strumenti e l’atmosfera."
        },
        {
          title: "Scegli il tipo e il motore",
          text: "Brano con voce, strumentale o suono, poi ACE-Step, YuE2 o Stable Audio 3. Un motore che non produce quel tipo non si può scegliere; un suono è sempre di Stable Audio."
        },
        {
          title: "Lascia scrivere all’assistente",
          text: "Premi «Scrivi il testo e lo stile» («Scrivi lo stile» per uno strumentale di ACE-Step, «Scrivi la descrizione» per un suono e per Stable Audio): l’assistente scrive il prompt subito sotto la frase e mostra la fase, la percentuale e il testo mentre cresce. Puoi fermarlo. Senza l’assistente un suono salta questo passo: il pulsante apre il modulo di Stable Audio con la frase."
        },
        {
          title: "Modifica il prompt",
          text: "I tag, il testo, il tempo, la tonalità e la durata si possono cambiare direttamente nei campi."
        },
        {
          title: "Genera",
          text: "Genera mette le varianti nella coda del motore, che si avvia quando arriva il loro turno, e apre Crea: le varianti compaiono nell’elenco della sessione, con il nome dell’idea."
        }
      ],
      after: [
        "Un’altra variante riscrive il prompt dalla stessa idea.",
        "Apri nel modulo mette il prompt nel modulo del motore nella pagina Crea, con tutte le sue impostazioni.",
        "L’idea e il prompt restano quando lasci la pagina o la ricarichi. Dopo Genera vengono cancellati per l’idea successiva; Ripristina li cancella a mano.",
        "Nella pagina «Crea» la stessa idea sta nella riga dell’idea sopra il modulo di YuE2 e sopra «Testo proprio» di ACE-Step: «Scrivi il testo e lo stile» li mette direttamente nel modulo, e «Rimetti ciò che c’era» ripristina il modulo. Dove il modulo chiede da sé una descrizione («Da una descrizione» di ACE-Step, Stable Audio), il pulsante ✦ sta nell’angolo del campo e scrive a partire da ciò che contiene."
      ]
    }
  },
  home: {
    composeHere: "L’assistente scrive il testo e lo stile per il motore scelto; puoi modificarli prima di generare",
    composeSound: "L’assistente scrive una descrizione del suono con la sua durata, Stable Audio lo crea",
    guide: "Come funziona"
  },
  create: {
    menu: {
      seed: "seed"
    },
    stage: {
      starting: "Avvio di {name}",
      loadingModel: "Caricamento del modello",
      loadingLora: "Caricamento del LoRA",
      saving: "Salvataggio",
      firstStart: "Il primo avvio richiede fino a qualche minuto",
      lastTook: "l’ultima variante ha richiesto {time}"
    },
    errors: {
      showRaw: "Cosa ha scritto il motore",
      hideRaw: "Nascondi il testo del motore",
      toModels: "Apri «Modelli»",
      smartAppControl: {
        title: "Windows non ha permesso l’avvio del motore",
        advice: "Windows ha bloccato un file non firmato del motore (errore 4551). Di solito è il «Controllo intelligente delle app» (Smart App Control). Il motore può avviarsi solo con questo disattivato: «Sicurezza di Windows» > «Controllo app e browser»."
      },
      outOfMemory: {
        title: "Memoria della scheda video insufficiente",
        advice: "Chiudi gli altri programmi che usano la scheda video e riprova: meno varianti, una durata più breve o la qualità «Bozza»."
      },
      notInstalled: {
        title: "{engine} non è installato",
        advice: "Puoi installarlo nella pagina «Modelli»."
      },
      adapterMissing: {
        title: "L’adattatore per lo strumentale non è installato",
        advice: "Installalo nella pagina «Modelli» oppure scegli «Con voce»."
      },
      weightsMissing: {
        title: "Il modello Stable Audio 3 non è scaricato",
        advice: "Scaricalo nella pagina «Modelli»."
      },
      startTimeout: {
        title: "Il motore non si è avviato in tempo",
        advice: "Riprova. Se si ripete, invia il testo sotto «Cosa ha scritto il motore» insieme alla segnalazione del bug."
      },
      startFailed: {
        title: "Il motore non si è avviato",
        advice: "Riprova. Se si ripete, invia il testo sotto «Cosa ha scritto il motore» insieme alla segnalazione del bug."
      },
      startCancelled: {
        title: "L’avvio del motore è stato interrotto",
        advice: "La variante non è stata creata. Puoi crearla di nuovo."
      },
      engineStopped: {
        title: "Il motore si è fermato",
        advice: "È stato fermato o si è chiuso da solo. Riprova: il motore si avvia di nuovo."
      },
      engineRestarted: {
        title: "Il motore si è riavviato e la variante è andata persa",
        advice: "Riprova."
      },
      noAudio: {
        title: "Il motore non ha restituito alcun suono",
        advice: "Riprova."
      },
      loraFailed: {
        title: "Il LoRA non si è caricato",
        advice: "Riprova oppure crea senza il LoRA."
      },
      tooLongToContinue: {
        title: "La canzone è troppo lunga per essere proseguita",
        advice: "Una variante più breve si può proseguire."
      },
      cannotContinue: {
        title: "Questa variante non si può proseguire",
        advice: "Ciò che serve al motore per proseguire una canzone non è stato conservato per questa. Crea una nuova variante e prosegui quella."
      },
      trackGone: {
        title: "La variante da proseguire è stata eliminata",
        advice: "Scegli un’altra variante da proseguire."
      },
      internal: {
        title: "Un errore dentro Remiqora",
        advice: "Riprova. Se si ripete, invia il testo sotto «Cosa ha scritto il motore» insieme alla segnalazione del bug."
      },
      unknown: {
        title: "Il motore ha segnalato un errore",
        advice: "Riprova."
      }
    },
    savedHint: {
      text: "La variante è già nella Libreria: tutto ciò che crei viene salvato da solo. La stella la aggiunge ai Preferiti.",
      close: "Nascondi questo suggerimento"
    },
    emptyHint: "Compila il modulo e premi il pulsante grande sotto di esso. Se il motore non è in esecuzione, si avvia da solo; il primo avvio richiede fino a qualche minuto.",
    failed: "Non è andata. Premi «Riusa queste impostazioni», poi il pulsante grande sotto il modulo.",
    idea: {
      writeStyle: "Scrivi lo stile"
    }
  },
  header: {
    guide: {
      nextTitle: "Cosa fare dopo",
      glossaryTitle: "Parole che incontrerai qui",
      lead: "Remiqora è uno studio di musica con l’IA che funziona interamente su questo computer. Qui sotto: prima come fare la tua prima canzone, poi dove si trova ogni cosa.",
      map: {
        ace: "Canzoni e strumentali veloci da una descrizione o dal tuo testo; con un brano di riferimento anche una cover, una sezione ridipinta, una parte aggiunta o estratta, un completamento.",
        idea: "Il modo più semplice per cominciare, proprio nella home: una frase e «Scrivi il testo e lo stile», e un modello linguistico locale scrive il prompt per il motore. Modificalo e genera il brano."
      },
      gpu: [
        "I motori non stanno insieme sulla scheda video, quindi ne funziona uno alla volta. Un motore si sceglie nella pagina «Crea» e si avvia con il pulsante principale del suo modulo: finché è fermo, il pulsante dice «Avvia … e crea». Quello in esecuzione viene fermato.",
        "Il primo avvio richiede qualche minuto mentre il modello si carica nella memoria video. Il pulsante di stato nell’intestazione mostra il motore sulla GPU e quanto è piena la memoria video; un clic mostra chi occupa quanta memoria, il pulsante Scarica e il percorso verso Modelli.",
        "Scaricare ferma una generazione o un addestramento in corso, perciò il pulsante chiede prima conferma."
      ],
      steps: [
        {
          title: "Scegli un motore",
          text: "Apri «Crea»: a sinistra ci sono i motori, YuE2, ACE-Step e Stable Audio. Per una prima canzone con voce scegli YuE2. Finché è fermo, il pulsante principale del modulo dice «Avvia YuE2-3B e crea»: avvia il motore da solo. Il primo avvio richiede qualche minuto."
        },
        {
          title: "Descrivi la canzone",
          text: "Scrivi nel modulo il testo e lo stile. Oppure scrivi l’idea in una frase nella riga sopra il modulo e premi «Scrivi il testo e lo stile»: l’assistente compila i campi. Scegli la durata e quante varianti, e premi il pulsante principale."
        },
        {
          title: "Ascolta le varianti",
          text: "Le varianti compaiono nella sessione accanto al modulo (sotto, sul telefono). Mentre aspetti, la riga della variante mostra cosa sta succedendo: prima l’avvio del motore, poi la creazione della canzone. Tutto ciò che viene creato si salva da solo nella libreria."
        },
        {
          title: "Dividi in stem",
          text: "Voce, batteria, basso e altro con un clic: Dividi in stem nel menu di una take, la scheda Stem e note nella libreria, o direttamente nell’editor."
        },
        {
          title: "Costruiscilo nell’editor",
          text: "Disponi gli stem sulle corsie, aggiungi parti con l’arrangiatore IA, imposta gli effetti."
        },
        {
          title: "Esporta",
          text: "Mixa in WAV o MP3, oppure esporta le corsie con un progetto Reaper o DAWproject."
        }
      ],
      tips: [
        "Non sai come descrivere uno stile? Inizia dalla home: descrivi la musica in una frase, l’assistente scrive il prompt e tu lo modifichi.",
        "Quasi giusto ma non del tutto? Ridipingere una sezione spesso è più rapido che generare di nuovo.",
        "Il brano di riferimento per una cover o una nuova parte può venire direttamente dalla libreria.",
        "Ogni sezione ha il suo pulsante di aiuto; l’editor ha anche un foglio di scorciatoie a parte.",
        "L’editor non salva automaticamente: premi Salva prima di lasciare la pagina; se te ne dimentichi, l’editor te lo chiede."
      ],
      glossary: [
        {
          word: "Motore",
          text: "un modello che crea l’audio: YuE2-3B, ACE-Step 1.5 o Stable Audio 3. Sulla scheda video funziona un motore alla volta."
        },
        {
          word: "Variante",
          text: "una versione di una canzone da una pressione del pulsante principale del modulo. Chiedi più varianti insieme e tieni la migliore."
        },
        {
          word: "Stem",
          text: "le parti separate di un brano: voce, batteria, basso e il resto."
        },
        {
          word: "Seed",
          text: "il numero da cui parte la casualità. Lo stesso seed con le stesse impostazioni ripete quasi una variante; il dado accanto ne dà uno nuovo a ogni variante."
        },
        {
          word: "Prompt",
          text: "il testo per il motore: lo stile, i tag, le parole o la descrizione di un suono. Puoi scriverlo tu o lasciarlo all’assistente."
        },
        {
          word: "LoRA",
          text: "un piccolo componente aggiuntivo di ACE-Step, addestrato sui tuoi brani per suonare nel loro stile."
        },
        {
          word: "MIDI",
          text: "note senza suono che i programmi musicali capiscono. Remiqora trasforma un brano o uno stem in MIDI."
        },
        {
          word: "ABC",
          text: "note scritte come testo semplice. YuE2 e SheetSage2 conservano così la melodia; incollala in «Note» con «Incolla ABC»."
        },
        {
          word: "DAW",
          text: "un programma per registrare e mixare musica, come Reaper, Cubase o Bitwig. L’editor ci esporta le tracce."
        }
      ]
    },
    helpSections: {
      ace: {
        text: "Il modulo ha due modalità. «Da una descrizione»: descrivi la musica con parole semplici e il modello scrive il testo e lo stile. «Testo proprio»: il testo con i marcatori [Verse] / [Chorus] e lo stile come tag; la casella «Senza voce» sopra il testo crea uno strumentale. Sotto il modulo ci sono il pulsante «Brano di riferimento» (cover, ridipingi una sezione, estrai una parte, aggiungi una parte, completa la composizione), «Durata» e, se ci sono più modelli, il modello; accanto al pulsante principale, 1, 2 o 4 varianti. «Impostazioni» contiene il seed, «Crea una copertina» e la regolazione fine: «Semplice» (tempo, modo, formato e il LoRA) oppure «Manuale» (tutti i parametri, l’intensità del LoRA e l’elenco dei tuoi LoRA)."
      },
      yue: {
        text: "YuE2-3B scrive una canzone intera, con voce o come strumentale. Il modulo contiene il testo, lo stile e due pulsanti: «Melodia» e «Durata». «Melodia» ha tre strade: «Compone YuE2», subito la canzone, dove la casella «Pensare prima la melodia e gli accordi» dà risultati migliori ma richiede un po’ più di tempo; «YuE2 scrive, io correggo», prima solo le note, da ascoltare e correggere prima che la canzone venga cantata su di esse; «La mia», le tue note: «Da una canzone» (dal disco o dalla libreria, SheetSage2 ricava la melodia), MIDI, «Incolla ABC» o «Disegna». Quando le note hanno gli accordi, compare la casella «Canta con gli accordi dalle note». «Impostazioni» contiene la qualità, il seed, «Crea una copertina» e «Impostazioni di prestazione»; in «Manuale», nel gruppo «Melodia», la riga «Plan» imposta direttamente il piano."
      },
      sa3: {
        text: "Stable Audio 3 crea in pochi secondi musica strumentale ed effetti sonori, senza voce. Scegli «Musica» o «Suono» e compila la «Descrizione» come farebbe una libreria di sample: genere, strumenti, atmosfera, tempo, oppure la fonte di un suono e come si produce. L’inglese funziona meglio; «Scrivi la descrizione», nell’angolo del campo, la riscrive da qualsiasi lingua. Sotto puoi aggiungere «Cosa evitare». Più in basso ci sono il pulsante «Brano di riferimento» (cover, ridipingi un intervallo, continua), «Durata» e il modello; accanto al pulsante principale, 1, 2 o 4 varianti. Lo stesso motore serve l’arrangiatore IA e i sample dell’editor, dove ridipinge, prosegue e fa cover ascoltando l’audio ai due lati dell’intervallo. I pesi principali sono ad accesso limitato: accetta la licenza su Hugging Face, salva il tuo token e scarica un modello in «Modelli e impostazioni»."
      },
      notes: {
        text: "«Note» è lo spazio di lavoro di YuE2: il pulsante «Note» sotto YuE2 nella barra di «Crea»; si apre a destra al posto della sessione. Mostra e modifica la melodia della canzone, con le parole sotto le note. Puoi disegnare le note, suonarle al pianoforte, ricavarle da un brano finito («Da una canzone…», SheetSage2), caricare un file MIDI o incollare ABC. Le modifiche vanno direttamente nel modulo di YuE2, e la variante successiva viene cantata su di esse."
      },
      covers: {
        text: "Una copertina viene disegnata su questo computer dal modello Z-Image Turbo. Spunta «Crea una copertina» nelle «Impostazioni» del modulo e dopo la canzone arriva una copertina per tutte le varianti; oppure creala dopo con il pulsante sulla scheda di un brano nella libreria, anche per più brani selezionati insieme. «Progetta la copertina» cambia la descrizione dell’immagine e aggiunge una didascalia con il titolo. Il modello delle copertine si installa a parte: vedi «Modelli e impostazioni»."
      },
      idea: {
        text: "Nella home descrivi un brano, uno strumentale o un suono in una o due frasi e scegli il motore; la lingua del testo e chi scrive il prompt sono sotto «Altro». Con «Scrivi il testo e lo stile» («Scrivi lo stile» per uno strumentale di ACE-Step) l’assistente per i prompt, un modello Qwen3.5 locale, scrive il prompt nel formato del motore: tag di stile, testo in sezioni, tempo e tonalità. Modificalo, genera, o aprilo nel modulo del motore. Per un suono l’assistente scrive una descrizione per Stable Audio; senza il modello dell’assistente la frase passa così com’è nel suo modulo. Nella pagina «Crea» lo fa la riga dell’idea sopra il modulo di YuE2 e sopra «Testo proprio» di ACE-Step, mentre nella modalità «Da una descrizione» di ACE-Step e in Stable Audio è il pulsante ✦ dentro il campo. Il modello e il dispositivo dell’assistente si impostano in «Modelli e impostazioni»."
      }
    }
  },
  aceGen: {
    styleHint: "l’inglese funziona meglio",
    styleHintFull: "Tag separati da virgole, meglio in inglese: così il modello li capisce con più precisione.",
    refFile: "File del brano di riferimento",
    refAudio: "Brano di riferimento",
    enterStyle: "Indica uno stile: qualche tag separato da virgole, per esempio synthwave, female vocal, 80s.",
    manual: {
      refTitle: "Brano di riferimento",
      noLmWithRef: "non usato con un brano di riferimento",
      needRef: "con un brano di riferimento"
    },
    help: {
      lyrics: {
        intro: "Scrivi o incolla le parole della canzone. Nella vista «Blocchi» ogni parte della canzone è un blocco a sé. Aggiungi le parti con i pulsanti «+ Strofa», «+ Ritornello», «+ Bridge» e «+ Outro» sotto il testo, e cambia il nome di una parte nel menu del suo blocco.",
        sectionsTitle: "A cosa serve ogni parte",
        textTitle: "La vista «Testo»",
        textIntro: "La vista «Testo» mostra la stessa cosa come tag tra parentesi quadre: ogni tag sta su una riga a sé prima della sua parte. Qui puoi anche scrivere tag che il menu non ha.",
        sections: [
          "La strofa racconta la storia. Ogni strofa ha le sue parole.",
          "Il ritornello è l’idea principale della canzone. Torna più volte.",
          "Il bridge cambia l’atmosfera verso la fine. Di solito ce n’è uno solo.",
          "L’outro chiude la canzone.",
          "Intro, pre-ritornello e interludio sono nel menu del blocco."
        ],
        tips: [
          "Ripeti il ritornello parola per parola ogni volta: così il modello tiene per lui una sola melodia per tutto il brano.",
          "Le righe corte (5–10 sillabe) si adattano alla melodia in modo più prevedibile di quelle lunghe. Dividi una riga lunga in due.",
          "Adatta la quantità di testo alla durata: per 2 minuti di solito bastano 2 strofe e 2 ritornelli; per 3 minuti o più aggiungi un bridge. Un testo troppo lungo per una durata breve viene «compresso» dal modello.",
          "Per un brano completamente strumentale, spunta «Senza voce» invece di scrivere un testo che è solo [Interlude]: è più affidabile.",
          "La punteggiatura (virgole, puntini di sospensione) influenza il fraseggio e le pause nella voce: usala con intenzione, non solo secondo le regole ortografiche."
        ]
      },
      remix: {
        title: "Brano di riferimento",
        unavailable: "L’insieme degli scenari disponibili dipende dal modello scelto — le opzioni non supportate sono disattivate in grigio nel modulo. Prova un altro modello (con il pulsante «Modello» in fondo al modulo o in «Impostazioni») se ti serve uno scenario specifico. Carica il brano di riferimento in un formato da cui il modello può estrarre l’audio (wav/mp3/flac) — i file molto lunghi (diversi minuti) possono aumentare sensibilmente i tempi di elaborazione.",
        params: [
          "<b>Forza di conservazione dell’originale</b> (0–1): più vicino a 0, il modello ignora in gran parte il riferimento e genera quasi da zero dallo stile; più vicino a 1, il risultato resta molto vicino al brano di partenza, come una leggera riscrittura. Per una cover in un genere molto diverso usa 0.3–0.5; per un remaster accurato, 0.7–0.9.",
          "<b>I limiti della sezione</b> (ridipingi) si contano in secondi dall’inizio del riferimento — la fine deve essere maggiore dell’inizio e non superare la durata del brano caricato; il resto del brano resta come nell’originale, il raccordo avviene automaticamente."
        ]
      }
    },
    assistNote: "Così ACE-Step inventa il testo da solo, durante la creazione. ✦ lo scrive subito, in «Testo proprio», perché tu possa modificarlo.",
    assistTitle: "L’assistente scrive stile, testo, tempo e tonalità dalla descrizione e li apre in «Testo proprio»",
    simpleLabel: "Descrivi la musica"
  },
  yueGen: {
    shortSong: "Il testo basta per circa {time}. Aggiungi righe o imposta la durata.",
    shortSongLines: "Il testo è corto, quindi la canzone sarà corta. Aggiungi righe o imposta la durata.",
    shortSongLength: "Scegli una durata",
    stylePlaceholder: "Italian, synthwave, female vocal, melancholic, 80s",
    styleHint: "in inglese, prima la lingua della canzone",
    styleHintFull: "Tag separati da virgole, in inglese. Il primo tag è la lingua della canzone: English, Russian, Spanish…",
    styleNonLatin: "{engine} capisce i tag di stile in inglese. Se non sai come chiamare lo stile, scrivi l’idea in una frase nella riga sopra il modulo: l’assistente sceglierà i tag.",
    enterStyle: "Indica uno stile: qualche tag separato da virgole, prima la lingua della canzone. Per esempio: English, pop, female vocal.",
    qualityHints: {
      draft: "Per provare idee: il suono è un po’ più semplice, ma la scheda video ha bisogno di meno memoria. Richiede più o meno quanto «Normale».",
      normal: "Un buon suono nei tempi normali. Va bene quasi sempre.",
      final: "Per un brano finito: suono più pulito e più vicino allo stile; ogni variante è un po’ più lenta e la scheda video ha bisogno di più memoria. Fai 2–3 varianti e tieni la migliore."
    },
    help: {
      lyrics: {
        intro: "Scrivi o incolla le parole della canzone. Nella vista «Blocchi» ogni parte della canzone è un blocco a sé. Aggiungi le parti con i pulsanti «+ Strofa», «+ Ritornello», «+ Bridge» e «+ Outro» sotto il testo, e cambia il nome di una parte nel menu del suo blocco.",
        sectionsTitle: "A cosa serve ogni parte",
        textTitle: "La vista «Testo»",
        textIntro: "La vista «Testo» mostra la stessa cosa come tag tra parentesi quadre: ogni tag sta su una riga a sé prima della sua parte.",
        sections: [
          "La strofa racconta la storia. Ogni strofa ha le sue parole.",
          "Il ritornello è l’idea principale della canzone. Torna più volte.",
          "Il bridge cambia l’atmosfera verso la fine. Di solito ce n’è uno solo.",
          "L’outro chiude la canzone.",
          "Intro e pre-ritornello sono nel menu del blocco."
        ],
        tips: [
          "Ripeti il ritornello parola per parola ogni volta: così YuE2 tiene per lui una sola melodia.",
          "Le righe corte si adattano meglio alla melodia di quelle lunghe. Dividi una riga lunga in due.",
          "Se la canzone viene cantata sulle tue note, il ritmo delle righe deve più o meno coincidere con quello delle note: una nota per ogni sillaba. Altrimenti YuE2 deve allungare o comprimere le parole per farle stare sulla melodia."
        ]
      }
    }
  },
  sa3Gen: {
    assistNote: "Va bene qualsiasi lingua: ✦ la riscrive in inglese, come Stable Audio la capisce meglio.",
    promptHint: "L’inglese funziona meglio; «Scrivi la descrizione» la riscrive da qualsiasi lingua. Indica genere, strumenti, atmosfera e tempo; per un suono, la sua fonte, come avviene e l’ambiente.",
    lengthFromRef: "La durata la stabilisce il brano di riferimento:",
    manual: {
      textOnly: "solo senza brano di riferimento",
      fromRef: "stabilito dal brano di riferimento"
    },
    ref: {
      toggle: "Brano di riferimento",
      needRef: "Scegli prima un brano di riferimento.",
      help: {
        title: "Brano di riferimento"
      }
    }
  }
}
