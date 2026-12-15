// Machine-translated (it). ACE Music, instrumental YuE2 and related interface strings.
export default {
  "header": {
    "guide": {
      "compare": [
        {
          "label": "Ideale per",
          "ace": "Brani e strumentali veloci, molte varianti di seguito",
          "yue": "Un brano intero con voce in un colpo solo",
          "sa3": "Strumentali, effetti sonori e campioni; riempie e prosegue l’audio nell’editor",
          "am": "Canzoni con voce fino a 10 minuti a 48 kHz, con note che puoi vedere e modificare"
        },
        {
          "label": "Lavorare da un brano",
          "ace": "Cover, ritocco di una sezione, aggiunta o estrazione di una parte, continuazione",
          "yue": "Un brano sulla melodia di un altro: Melodia, poi La mia nel modulo, con SheetSage2 o un file MIDI",
          "sa3": "Ritocco di un intervallo, continuazione, cover in un altro stile (audio-to-audio); nessuna parte sopra un mix",
          "am": "Una cover di qualsiasi brano della libreria (ne segue melodia e accordi); rigenera un take da un punto; note da una canzone"
        },
        {
          "label": "Il tuo stile",
          "ace": "Un LoRA addestrato sui tuoi brani",
          "yue": "No",
          "sa3": "No (il supporto LoRA è previsto)",
          "am": "No (lo stile è la descrizione; Mantieni il mio stile così com'è lo rispetta esattamente)"
        },
        {
          "label": "Durata",
          "ace": "Da 10 a 300 secondi, 1, 2 o 4 varianti per esecuzione",
          "yue": "Quanto dura il testo, oppure da 1 a 8 minuti; da 1 a 4 varianti per esecuzione",
          "sa3": "Fino a 6 minuti (medium) o 2 minuti (small); 1, 2 o 4 varianti per esecuzione, secondi per esecuzione",
          "am": "Fino a 10 minuti (vuoto: decidono i testi, almeno 30 s); da 1 a 4 take per esecuzione"
        },
        {
          "label": "MIDI",
          "ace": "No",
          "yue": "Un brano o stem in MIDI (MuScriptor)",
          "sa3": "No",
          "am": "Le note si esportano in MIDI e verso una DAW"
        },
        {
          "label": "Licenza",
          "ace": "MIT: uso commerciale consentito; controlla i termini attuali prima di pubblicare",
          "yue": "Solo uso non commerciale",
          "sa3": "Stability AI Community License: gratuita sotto 1M USD l’anno; solo strumentale, senza voce",
          "am": "ACE Music v1 Flash Community License: output liberi da usare, anche a fini commerciali; cita ACE Music (acemusic.ai)"
        }
      ],
      "map": {
        "am": "Una canzone con voce fino a 10 minuti a 48 kHz. La melodia in tre modi (la sua, prima le note, dalle tue note), una cover di qualsiasi brano, un take rifatto da un punto. Veloce con vLLM INT4."
      }
    },
    "desc": {
      "am": "Canzoni fino a 10 minuti, note, cover"
    },
    "helpSections": {
      "am": {
        "title": "ACE Music V1 Flash: canzoni con note",
        "text": "Canzoni con voce fino a 10 minuti a 48 kHz. Scrivi il testo con i tag [Verse] / [Chorus] (come blocchi o come testo; un trattino e una nota di arrangiamento dopo un tag guidano quella parte) e lo stile, oppure compilali con gli esempi del motore. Il pulsante Melodia sceglie di chi è la melodia della canzone: ACE Music la inventa (con “Scrivi prima le note” scrive le note e poi le canta; si aprono in Note), ACE Music scrive le note e le correggi tu, le tue note dalla pagina Note, oppure una cover di un brano della libreria o di un file (la canzone segue melodia e accordi di quel brano). Nel menu di un take, Rigenera da un punto mantiene il take fino a un momento o a una battuta e riscrive il resto. Impostazioni contiene tempo, tonalità e metro, il seed e il campionamento per fase con i valori predefiniti ben visibili; Render alla fine crea l'audio una sola volta, contro il fruscio. Il modello linguistico funziona con vLLM (INT4 è il più veloce), FP8, BF16 o transformers semplice: sceglilo in Modelli. Le canzoni possono essere usate a fini commerciali; cita ACE Music (acemusic.ai). Su un Mac con Apple silicon funziona con MLX: il modello linguistico a 4 bit, circa 11,9 GB di modelli; su un MacBook Air M5 con 24 GB ha usato fino a 7,4 GB di memoria."
      }
    }
  },
  "footer": {
    "aceMusicNote": "Gli output possono essere usati a fini commerciali. Un prodotto che lo utilizza deve citare “ACE Music” con un link ad acemusic.ai; offrirlo come servizio di generazione musicale richiede una licenza separata. Non imitare cantanti reali. Il codice è Apache-2.0."
  },
  "yueGen": {
    "sections": {
      "intro": "+ Intro",
      "preChorus": "+ Pre-ritornello"
    },
    "instrumental": {
      "label": "Voce",
      "vocals": "Con voce",
      "instrumental": "Strumentale",
      "structure": "Struttura",
      "structureHint": "Solo tag di sezione, uno per riga: [intro], [verse], [pre-chorus], [chorus], [bridge], [outro]. I tempi sono facoltativi: [verse 0:15-0:45]. Lascia vuoto e sceglie il modello.",
      "reloadNote": "Il primo take dopo il passaggio tra voce e strumentale richiede più tempo: il modello viene ricaricato.",
      "notInstalled": "L'adattatore strumentale non è installato.",
      "link": "Apri Modelli"
    },
    "writingNotes": "Scrittura delle note…",
    "noNotesReturned": "Il modello non ha restituito note.",
    "continuing": {
      "banner": "Continuazione di «{title}» ({length}). Aggiungi nuove righe al testo per la nuova parte.",
      "add": "Aggiungi",
      "cancel": "Annulla la continuazione"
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
        "ace_music": "In una frase: di cosa parla la canzone"
      }
    },
    "rail": {
      "ace_music": "Flash"
    },
    "engines": {
      "ace_music": "Canzoni, note, cover"
    },
    "continueSong": "Continua la canzone",
    "aceMusicSite": "Il sito di ACE Music: acemusic.ai"
  },
  "libraryPage": {
    "aceMusicCredit": "Creato con ACE Music (acemusic.ai)",
    "aceMusicLicenceHint": "ACE Music v1 Flash Community License: le canzoni possono essere usate liberamente, anche a fini commerciali; cita ACE Music con un link ad acemusic.ai."
  },
  "score": {
    "lane": {
      "clearVocal": "Svuota la voce: rimuovi tutte le sue note"
    },
    "empty": {
      "leadAce": "Le note servono solo se vuoi una melodia tua. Senza, ACE Music ne inventa una da sé."
    }
  },
  "notInstalled": {
    "aceMusic": {
      "title": "ACE Music V1 Flash non è configurato",
      "text": "ACE Music V1 Flash crea canzoni con voce fino a 10 minuti. Non è installato su questo computer.",
      "size": "circa 13 GB",
      "manual": "Per aggiungerlo a un'installazione dai sorgenti, esegui setup_models.bat -AceMusic (Windows), ./setup_models.sh --ace-music (un Mac con Apple silicon) o ACE_MUSIC=1 ./setup_linux.sh (Linux) dalla cartella di Remiqora.",
      "notOffered": "L'app desktop installa ACE Music V1 Flash solo su Windows e sui Mac con Apple silicon: su questo sistema non è disponibile."
    }
  },
  "idea": {
    "engineHint": {
      "am": "ACE Music: una canzone con voce fino a 10 minuti; l'assistente scrive stile e testo, le note e le cover si trovano nel suo modulo."
    }
  },
  "models": {
    "aceMusic": {
      "loopDepth": "Profondità del ciclo",
      "loopDepthHint": "Il modello linguistico di ACE Music (Qwen3.5, 2 miliardi di parametri) esegue i suoi strati centrali più volte in ciclo su ogni token. Più passaggi significano più “riflessione” per token: musica un po' migliore e parole più chiare, ma più lenta. I pesi sono stati addestrati a tutte e tre le profondità, quindi ognuna è una modalità supportata. L'audio (DiT e decoder) non cambia. Si applica al prossimo avvio del motore.",
      "depth1Desc": "Il più veloce. Nei test degli autori: SongBench 6.463, errori di parole (PER) 9,3 %. Qui con transformers una canzone di 30 s con note ha richiesto 33,5 s contro i 37,5 s della profondità 2.",
      "depth2Desc": "Il valore predefinito degli autori. I loro test: SongBench 6.484, PER 8,4 %.",
      "depth3Desc": "Miglior punteggio medio nei test degli autori: SongBench 6.509, PER 8,3 %. Qui con vLLM INT4 una canzone di 25–30 s con note ha richiesto 9 s, quasi come la profondità 2.",
      "depth1": "1 — più veloce",
      "depth2": "2 — predefinita",
      "depth3": "3 — migliore qualità misurata (più lenta)",
      "lm": "Modello linguistico",
      "lmHint": "Ciò che esegue il modello linguistico. Scrive il piano, le note e i token musicali (25 per secondo di canzone), la parte più lunga del lavoro; l'audio (DiT e decoder) non dipende da questa scelta. Cambiarla riavvia il motore. Lo stesso seed dà canzoni diverse su runtime diversi.",
      "lm_transformers_bf16_desc": "I pesi originali, senza compressione, vLLM non necessario. Circa 33 token/s: qui una canzone di 30 s richiede 33–37 s, una di 4 minuti circa 5 minuti. Il motore si avvia in circa un minuto.",
      "lm_vllm_int4_desc": "Pesi compressi a 4 bit (2 GB). Qui su una RTX 4080: 30 s senza note in 9 s, con note in 11 s, 2 minuti con note in 44 s (3,5–4 volte più veloce di transformers). Il primo avvio richiede circa 3 minuti mentre vLLM costruisce il suo grafo, quelli successivi sono più rapidi. vLLM occupa quasi tutta la memoria video libera (14,4 di 16 GB qui), quindi altri modelli non ci stanno accanto.",
      "lm_vllm_fp8_desc": "Pesi a 8 bit (2,6 GB): più precisi di INT4, un po' più lenti. Un'alternativa se INT4 inizia a ripetere un solo suono (gli autori hanno visto quel bug su Windows con INT8). Qui con profondità 3 una canzone di 25 s con note ha richiesto 9 s, veloce quanto INT4; il primo avvio è durato circa 2,5 minuti.",
      "lm_vllm_bf16_desc": "I pesi originali (3,9 GB) tramite vLLM: la stessa precisione di transformers, molto più veloce. La maggior quantità di memoria video tra le opzioni vLLM. Qui con profondità 3 una canzone di 3 minuti con note ha richiesto circa 1,5 minuti (94–107 s per 2:56–3:17).",
      "lmMlx": "MLX su Apple silicon, 4 bit",
      "lmMlxDesc": "Su un Mac tutti e tre i modelli girano su MLX: il modello linguistico che i suoi autori hanno quantizzato a 4 bit, accelerato dal modello bozza, il DiT e il decodificatore audio. Qui non c'è nulla da scegliere: le altre opzioni funzionano solo su una scheda NVIDIA. Sui chip diversi da Max e Ultra la canzone viene scritta prima e renderizzata dopo, quindi la senti solo a lavoro finito.",
      "depth1DescMlx": "La più veloce. Nei test degli autori: SongBench 6.463, errori di parole (PER) 9.3 %.",
      "depth3DescMlx": "Il miglior punteggio medio nei test degli autori: SongBench 6.509, PER 8.3 %.",
      "lmMissing": "non installato",
      "lm_transformers_bf16": "transformers, BF16: senza vLLM, più lento (~33 tok/s)",
      "lm_vllm_int4": "vLLM, INT4: il più veloce",
      "lm_vllm_fp8": "vLLM, FP8",
      "lm_vllm_bf16": "vLLM, BF16"
    },
    "parts": {
      "yue2-instrumental": {
        "name": "Adattatore strumentale YuE2",
        "text": "Permette a YuE2 di creare brani strumentali, canzoni senza voce. Un LoRA di Mothersuperior sotto CC BY-NC 4.0; la sua model card consente solo l’uso non commerciale."
      },
      "ace-music-main": {
        "name": "Modelli principali di ACE Music",
        "text": "Il DiT, il decoder audio e la configurazione. ACE Music non funziona senza."
      },
      "ace-music-lm-int4": {
        "name": "Modello linguistico INT4",
        "text": "Per vLLM: il più veloce, quello predefinito dove vLLM è installato."
      },
      "ace-music-lm-bf16": {
        "name": "Modello linguistico BF16",
        "text": "Non quantizzato: il runtime Transformers ne ha bisogno (senza vLLM), e anche vLLM può usarlo."
      },
      "ace-music-lm-fp8": {
        "name": "Modello linguistico FP8",
        "text": "Per vLLM: più vicino all'originale di INT4, file più grande."
      },
      "ace-music-lm-mlx-4bit": {
        "name": "Modello linguistico, MLX a 4 bit",
        "text": "Il modello linguistico che gli autori hanno quantizzato per MLX. ACE Music su un Mac funziona con questo."
      },
      "ace-music-drafter": {
        "name": "Modello bozza",
        "text": "Propone più token alla volta che il modello linguistico verifica, così la canzone viene scritta più in fretta. ACE Music funziona anche senza, solo più lentamente."
      }
    }
  },
  "aceMusic": {
    "style": "Descrizione dello stile",
    "stylePlaceholder": "es. voce femminile, synth pop caldo, 110 bpm, sognante",
    "lyrics": "Testo",
    "lyricsHint": "Usa i tag [Verse] / [Chorus]. Vuoto significa brano strumentale.",
    "length": "Durata, s",
    "seed": "Seed",
    "seedPlaceholder": "casuale",
    "takes": "Take",
    "needStyle": "Descrivi prima lo stile.",
    "needLength": "La durata va da 10 a 600 secondi.",
    "generate": "Genera",
    "failed": "Impossibile mettere in coda i take.",
    "auto": "Auto",
    "tabs": {
      "song": "Canzone",
      "melody": "Melodia",
      "ref": "Da un brano",
      "tuning": "Taratura"
    },
    "fromTrack": {
      "title": "Cover di un brano",
      "hint": "Una nuova canzone in un altro stile che segue melodia e accordi di un brano della libreria o di un file.",
      "none": "Nessun brano scelto: la canzone nasce da stile e testo.",
      "coverMelody": "Questa è una cover: la melodia viene dal brano (scheda Da un brano).",
      "retake": "Per rigenerare un take da un punto, usa “Rigenera da un punto” nel suo menu nella sessione."
    },
    "lockCaption": "Mantieni il mio stile così com'è",
    "lockCaptionHint": "Di norma il modello riscrive lo stile nel proprio piano (aggiunge strumenti, voci). Questa opzione mantiene esattamente le tue parole: ideale per brani strumentali, strumenti solisti e prompt precisi.",
    "examples": {
      "title": "Esempi di ACE Music",
      "language": "Lingua",
      "family": "Famiglia di generi",
      "all": "Tutti",
      "instrumental": "Strumentale",
      "pick": "Esempio ({n})",
      "use": "Compila stile e testo"
    },
    "autoLength": "dal testo",
    "autoModel": "sceglie il modello",
    "minLength": "La durata va da 10 a 600 secondi.",
    "default": "predefinito",
    "bpm": "Tempo, BPM",
    "key": "Tonalità",
    "metre": "Metro",
    "frameHint": "Durata vuota: decide il testo (almeno 30 s). Tempo, tonalità e metro vuoti: li sceglie il modello nel suo piano.",
    "outOfRange": "{field}: {range}",
    "pause": "Pausa",
    "resume": "Riprendi",
    "melody": {
      "label": "Melodia",
      "new": "Nuova",
      "plan": "Prima le note",
      "notes": "Dalle note",
      "hint": {
        "new": "Il modello crea la melodia mentre canta, senza note. Il modo più veloce.",
        "plan": "Il modello scrive prima le note e poi le canta. Più lento (circa 2 s in più per ogni secondo di canzone); le note vengono conservate con il take e si aprono in Note.",
        "notes": "La canzone è cantata sulle note di Note: scritte qui, da YuE2, disegnate o importate."
      },
      "hintNoNotes": "Non ci sono ancora note: apri Note, oppure lascia che le scriva ACE Music (solo Note).",
      "clear": "Cancella le note"
    },
    "form": {
      "byModel": "ACE Music la inventa",
      "byModelHint": "Subito la canzone, ACE Music inventa da sé la melodia",
      "byModelKept": "Subito la canzone, ACE Music inventa da sé la melodia. Le note restano nel modulo",
      "notesFirst": "Scrivi prima le note",
      "notesFirstHint": "Le note vengono conservate con il take e si aprono in Note; circa 2 s in più per ogni secondo di canzone",
      "writeTitle": "ACE Music scrive, io correggo",
      "writeHint": "Solo le note, senza audio: le ascolti e le correggi in Note, e solo dopo la canzone viene cantata su di esse",
      "writing": "ACE Music sta scrivendo le note…",
      "aceNotes": "Note di ACE Music",
      "mineLead": "ACE Music canta la tua melodia",
      "coverValue": "Cover: {title}",
      "coverDots": "Cover…",
      "coverPick": "Quale brano segue la canzone:",
      "lengthAuto": "Dal testo: il modello sceglie la durata, almeno 30 s",
      "lengthCover": "Lunga quanto il brano di origine",
      "frame": "Tempo, tonalità e metro",
      "frameHint": "Vuoto: li sceglie il modello nel suo piano."
    },
    "sketch": {
      "button": "Solo note",
      "tip": "ACE Music scrive le note per questo stile e questo testo senza creare audio; si aprono in Note per modificarle.",
      "running": "Scrittura delle note:",
      "replace": "Esistono già delle note. Sostituirle con nuove?",
      "notReady": "ACE Music non è stato pronto in tempo.",
      "failed": "ACE Music non ha scritto note.",
      "lost": "ACE Music ha smesso di rispondere, quindi le note non sono state scritte.",
      "changed": "Le note sono state modificate mentre ACE Music scriveva. Sostituirle con le nuove note?"
    },
    "stages": {
      "starting_engine": "Avvio del motore",
      "loading_models": "Caricamento dei modelli",
      "transcribing_score": "Trascrizione delle note della fonte",
      "queued": "In attesa",
      "writing_plan": "Scrittura del piano",
      "writing_abc": "Scrittura delle note",
      "writing_music": "Scrittura della musica",
      "rendering": "Render",
      "paused": "In pausa",
      "saving": "Salvataggio"
    },
    "more": {
      "title": "Altre impostazioni",
      "stages": {
        "plan": "Piano",
        "abc": "Note",
        "music": "Musica"
      },
      "groups": {
        "plan": {
          "title": "Piano",
          "sub": "tempo, tonalità, durata, descrizione"
        },
        "abc": {
          "title": "Note",
          "sub": "la partitura, quando viene scritta per prima"
        },
        "music": {
          "title": "Musica",
          "sub": "il suono della canzone stessa"
        },
        "render": {
          "title": "Render",
          "sub": "come l'audio viene costruito dalla musica"
        }
      },
      "params": {
        "temperature": "Audacia",
        "top_k": "Insieme di scelta",
        "top_p": "Taglio di probabilità",
        "penalty": "Penalità di ripetizione",
        "window": "Finestra della penalità",
        "sampler": "Campionatore",
        "steps": "Passaggi",
        "cfg": "Guida",
        "renderEnd": "Render alla fine"
      },
      "consoleTitle": "Console di ACE Music",
      "sendsRest": "I campi vuoti non vengono inviati: il motore usa i suoi valori predefiniti. Il testo, la durata, tempo, tonalità e metro e la melodia si impostano nel modulo.",
      "loopDepth": "Quanto a fondo pensa il modello (profondità del ciclo) si imposta per il motore nel suo insieme:",
      "loopDepthLink": "Modelli e impostazioni"
    },
    "help": {
      "off": "no",
      "onOff": "sì / no",
      "text": {
        "title": "Scrivere la canzone",
        "lead": "Una canzone è fatta di due testi: una descrizione dello stile (come deve suonare) e, facoltativamente, un testo con tag di sezione. Il modello scrive prima un piano (tempo, tonalità, metro, durata), poi le note, poi la musica, e tutto segue il piano.",
        "styleTitle": "Descrizione dello stile",
        "style": [
          "Di' cosa si sente: genere, voce, strumenti, atmosfera, come suona il mix. “Honky tonk” o “bossa nova” dice più di “rock”.",
          "Descrivi il suono, non un artista: il modello ha imparato da descrizioni di ciò che si sente.",
          "Imposta tempo, tonalità e metro nei rispettivi campi, non a parole: le parole sono solo un suggerimento per il piano.",
          "“Mantieni il mio stile così com'è” impedisce al modello di riscrivere la tua descrizione nel proprio piano (altrimenti aggiunge strumenti e voci): ideale per brani strumentali, strumenti solisti e prompt precisi.",
          "Evita contraddizioni come “brano dance lento e ad alta energia”: il piano le risolve in un modo, non sempre il tuo.",
          "Una descrizione in inglese con il testo nella lingua della canzone è la combinazione più sicura."
        ],
        "lyricsTitle": "Testo e tag di sezione",
        "tagHeader": "Scrivi",
        "purposeHeader": "Cosa fa",
        "rows": [
          {
            "tag": "[Verse 1]",
            "purpose": "Una sezione. Numera le strofe ripetute: [Verse 1], [Verse 2]."
          },
          {
            "tag": "[Chorus - Full Band, Stacked Harmonies]",
            "purpose": "Un trattino e una breve nota di arrangiamento dopo il tag: il modo più efficace per guidare ogni parte (chi canta, dove entra la batteria)."
          },
          {
            "tag": "[Guitar Solo - Twangy Telecaster Lick]",
            "purpose": "Un tag senza righe sotto è un passaggio strumentale."
          },
          {
            "tag": "(oh yeah)",
            "purpose": "Cori e ad-lib vanno tra parentesi."
          },
          {
            "tag": "Whoo-ee!  Na na na",
            "purpose": "Le vocalizzazioni si scrivono come vengono cantate."
          }
        ],
        "tipsTitle": "Da sapere",
        "tips": [
          "Scrivi il ritornello per intero ogni volta che ritorna: il modello canta ciò che è scritto, non ripete un ritornello scritto una volta sola.",
          "Una frase per riga, righe di lunghezza simile in una sezione. Una riga molto lunga viene cantata di fretta.",
          "Un testo vuoto, o solo tag, crea un brano strumentale.",
          "La descrizione e il testo insieme possono contare al massimo 4096 caratteri.",
          "Senza durata impostata, decide la quantità di testo (almeno 30 s). Con una durata, scrivi più o meno quanto ci sta: una canzone di 3 minuti sono due strofe, un pre-ritornello, due o tre ritornelli e un bridge."
        ],
        "langTitle": "Ricetta: una canzone in russo (o in un'altra lingua)",
        "lang": [
          "Descrizione dello stile in inglese, testo nella lingua della canzone: è così che il modello è stato addestrato. Puoi scrivere \"sung in Russian\" nella descrizione.",
          "Scrivi il testo nella sua scrittura originale, non traslitterato: il modello riconosce la lingua dal testo.",
          "Una frase per riga, righe di lunghezza simile; una riga lunga viene cantata di fretta.",
          "Come riferimento, gli esempi degli autori in \"Esempi di ACE Music\" coprono 30 lingue (russo: 118–124).",
          "Se la voce suona robotica o metallica: Soluzioni rapide in Impostazioni → \"Voce robotica o metallica\" (render alla fine, Euler con 50 passaggi, nessuna penalità di ripetizione per la musica). Se l'esempio degli autori in quella lingua suona uguale, è la voce del modello stesso, non le impostazioni."
        ]
      },
      "melody": {
        "title": "Melodia",
        "lead": "Di chi è la melodia della canzone.",
        "modeHeader": "Modalità",
        "whatHeader": "Cosa succede",
        "rows": [
          {
            "mode": "ACE Music la inventa",
            "what": "Il modello crea la melodia mentre canta, senza note. Il modo più veloce."
          },
          {
            "mode": "+ Scrivi prima le note",
            "what": "Il modello scrive prima le note (melodia e accordi) e poi le canta. Più lento. Le note vengono conservate con il take e si aprono in Note."
          },
          {
            "mode": "ACE Music scrive, io correggo",
            "what": "ACE Music scrive solo la partitura, senza audio; la ascolti e la correggi in Note, e Crea la canta."
          },
          {
            "mode": "Mie",
            "what": "La canzone è cantata sulle note della pagina Note: scritte lì, disegnate, importate o create da un altro take. Il loro tempo, tonalità e metro riempiono i campi vuoti."
          },
          {
            "mode": "Cover di un brano",
            "what": "Una nuova canzone in un altro stile che segue melodia e accordi di un brano della libreria o di un file."
          }
        ],
        "tips": [
          "Per mantenere una melodia e cambiare lo stile, apri le note di un take, cantale come “Mie” e cambia la descrizione.",
          "Ogni seed è una canzone diversa per lo stesso testo. Quando un testo è quasi giusto, prova più seed prima di riscriverlo.",
          "“ACE Music scrive, io correggo” scrive solo la partitura, senza audio, da leggere e modificare prima."
        ]
      },
      "advanced": {
        "title": "Impostazioni avanzate",
        "lead": "I valori predefiniti sono le impostazioni con cui il motore è stato valutato. Un campo lasciato vuoto usa il suo valore predefinito (mostrato nel campo); un campo con un valore viene inviato con la richiesta, e ↺ lo ripristina. Cambiali per sperimentare, uno alla volta.",
        "stagesTitle": "Tre fasi, ognuna con il proprio campionamento",
        "stages": [
          "Piano: il modello scrive tempo, tonalità, metro, durata e una sua riformulazione della tua descrizione.",
          "Note: la partitura (melodia e accordi in notazione ABC), quando viene scritta per prima.",
          "Musica: il suono della canzone stessa. Le sue impostazioni cambiano di più il risultato."
        ],
        "fixesTitle": "Soluzioni rapide",
        "apply": "Applica",
        "fixes": [
          {
            "id": "variety",
            "problem": "Le canzoni vengono simili o troppo caute",
            "fix": "Audacia della musica 1,15: più varietà e qualche errore in più."
          },
          {
            "id": "steady",
            "problem": "Note sbagliate, difetti, deriva",
            "fix": "Audacia della musica 0,85: più sicura e più ripetitiva."
          },
          {
            "id": "robotic",
            "problem": "Voce robotica o metallica",
            "fix": "Render alla fine, Euler con 50 passaggi, penalità di ripetizione della musica 1,0."
          },
          {
            "id": "defaults",
            "problem": "Ritorno alle impostazioni valutate",
            "fix": "Svuota tutti i campi qui."
          }
        ],
        "fieldsTitle": "Ogni campo",
        "fieldsIntro": "I campi di campionamento si impostano per fase; i valori predefiniti cambiano da fase a fase.",
        "defaultLabel": "Predefinito",
        "rangeLabel": "Intervallo",
        "fields": [
          {
            "key": "temperature",
            "name": "Audacia (temperature)",
            "text": "Quanto liberamente il modello sceglie il token successivo. Più bassa: più stabile, sicura, ripetitiva. Più alta: più varietà e più errori.",
            "when": "Abbassala quando una canzone ha difetti; alzala un poco quando le canzoni suonano simili."
          },
          {
            "key": "top_k",
            "name": "Insieme di scelta (top-k)",
            "text": "Il modello sceglie solo tra questo numero di token più probabili. Meno: più prevedibile. Più: spazio per l'insolito.",
            "when": "Raramente necessario; cambia prima l'audacia."
          },
          {
            "key": "top_p",
            "name": "Taglio di probabilità (top-p)",
            "text": "Mantiene i token più probabili finché le loro probabilità non raggiungono questa quota. Più basso: più sicuro; 1 mantiene tutto.",
            "when": "Abbassalo con un'audacia alta per escludere le scelte più azzardate."
          },
          {
            "key": "penalty",
            "name": "Penalità di ripetizione",
            "text": "Rende meno probabile che un token appena usato torni. 1 significa nessuna penalità; più alta spezza cicli e ripetizioni.",
            "when": "Alzala quando una fase si blocca a ripetere; troppo alta e la musica diventa agitata."
          },
          {
            "key": "window",
            "name": "Finestra della penalità",
            "text": "Quanti degli ultimi token la penalità di ripetizione guarda indietro. 0 disattiva la penalità per la fase.",
            "when": "Finestra più lunga: le ripetizioni vengono punite più indietro nel tempo."
          },
          {
            "key": "sampler",
            "name": "Campionatore",
            "text": "Come l'audio viene creato dalla musica. AB3 è quello valutato; Euler 16 è un metodo più semplice con un passaggio in più.",
            "when": "Lascialo su AB3 a meno che tu non voglia confrontare."
          },
          {
            "key": "steps",
            "name": "Passaggi",
            "text": "Passaggi di rendering. Più passaggi sono più lenti, e la ricetta valutata non ne usa di più.",
            "when": "Lascialo com'è a meno che tu non sperimenti."
          },
          {
            "key": "render_end",
            "name": "Render alla fine (streaming disattivato)",
            "text": "Il motore costruisce l'audio una sola volta, dopo l'ultimo token, invece che mentre la musica viene scritta. I manutentori lo consigliano contro il fruscio e una voce debole. Il costo: non si può ascoltare mentre il take viene creato.",
            "when": "Attivalo quando un take ha fruscio o voce sottile; il take si ascolta solo quando è finito."
          },
          {
            "key": "cfg",
            "name": "Guida (CFG)",
            "text": "Quanto strettamente il rendering segue il testo. 1 significa nessuna guida extra, ed è così che il motore è stato valutato.",
            "when": "I manutentori consigliano di lasciarlo a 1."
          }
        ],
        "loopTitle": "Profondità del ciclo",
        "loopText": "Quanti passaggi il modello linguistico compie nel suo blocco ricorrente (1, 2 o 3) si imposta per l'intero motore nella pagina Modelli, non qui. Tre passaggi hanno dato la migliore qualità misurata e sono più lenti.",
        "loopLink": "Apri Modelli"
      }
    },
    "cover": {
      "menu": "Cover con ACE Music",
      "short": "Cover",
      "tip": "Una nuova canzone in un altro stile che segue melodia e accordi di questo brano (le sue note; un brano senza note viene prima trascritto).",
      "banner": "Cover di “{title}”: i nuovi take seguono la sua melodia e i suoi accordi. Un brano senza note viene prima trascritto (SheetSage2, un minuto o due).",
      "cancel": "Non una cover",
      "styleHint": "Descrivi lo stile della cover: la melodia viene dal brano.",
      "lyricsHint": "Le parole del brano; vuoto le usa così come sono.",
      "frameHint": "I campi vuoti vengono dal brano; anche la durata.",
      "uploading": "Aggiunta della canzone alla libreria…",
      "generate": "Crea la cover"
    },
    "notes": {
      "switching": "Passaggio della GPU a SheetSage2…",
      "recognizing": "Riconoscimento della melodia…"
    },
    "retake": {
      "menu": "Rigenera da un punto",
      "tip": "Un nuovo take che mantiene questo fino a un punto e riscrive il resto",
      "title": "Rigenera da un punto",
      "from": "Mantieni fino a, secondi",
      "seed": "Seed per il resto",
      "go": "Rigenera",
      "hint": "Il take dura {length}. Il nuovo take lo mantiene fino a questo secondo (la testina, durante la riproduzione) e riscrive il resto con lo stesso stile e lo stesso testo.",
      "badPoint": "Scegli un punto all'interno del take.",
      "sent": "Il nuovo take è in coda.",
      "fromBar": "Rifai dalla battuta {n}"
    },
    "export": {
      "label": "Note",
      "as": "Scarica le note come {format}"
    },
    "live": {
      "start": "Ascolta mentre viene creato",
      "stop": "Smetti di ascoltare",
      "on": "in ascolto"
    }
  }
}
