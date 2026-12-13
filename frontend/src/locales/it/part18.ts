// New and changed strings for the engine forms: Reference pill, Fine tuning, start line, help texts (machine-translated from en); merged last, key by key.
export default {
  "create": {
    "startsLine": "La prima variante dopo l’avvio richiede più tempo.",
    "startsLineOther": "{other} si ferma; la prima variante richiede più tempo."
  },
  "sa3Gen": {
    "lengthByRef": "dal brano",
    "descLabel": "Descrizione",
    "englishBest": "L’inglese funziona meglio",
    "negativeHide": "Nascondi il campo Cosa evitare",
    "negativeOff": "Non attivo ora: funziona quando Aderenza alla descrizione in Impostazioni non è 1.",
    "tuningTitle": "Regolazione fine",
    "qualityHint": "Passi di disegno: più sono, più dura una variante.",
    "ref": {
      "pill": "Riferimento",
      "pillNone": "nessuno",
      "pillEmpty": "non scelto"
    }
  },
  "aceGen": {
    "modeOwn": "Testo proprio",
    "modelNote": "Turbo fa 8 passi. Gli altri modelli ci mettono di più; togliere o aggiungere una parte non funziona con tutti, e le attività che un modello non sa fare sono in grigio sotto Riferimento.",
    "noLmBaseNote": "Base e SFT si appoggiano a quel modello per voci pulite: in questa modalità la voce può suonare rumorosa e lontana. Per le voci passa a Testo proprio e scrivi il testo, oppure scegli Turbo.",
    "refPill": "Riferimento",
    "refPillNone": "nessuno",
    "lengthOwn": "Durata personalizzata ora: {v}. Si imposta con il cursore in Impostazioni, sotto Manuale.",
    "tuningTitle": "Regolazione fine",
    "help": {
      "style": {
        "tips": [
          "L’ideale sono 5–9 tag: meno, e il modello riempie da solo i vuoti, rendendo il risultato meno prevedibile; di più, e i tag iniziano a entrare in conflitto.",
          "Metti prima genere e atmosfera: modellano il carattere generale del brano più degli altri tag.",
          "Non mescolare tag contraddittori nella stessa categoria (ad es. «aggressive» e «dreamy» insieme): il modello ne ignorerà uno oppure il risultato sarà confuso.",
          "Meglio scrivere i tag in inglese: i dati di addestramento sono in gran parte inglesi, quindi la precisione è maggiore, anche se il testo è in un’altra lingua.",
          "Un tempo impostato in Impostazioni (in Semplice, o come numero esatto in Manuale) è più affidabile di un tag testuale come «120 bpm» nello stile: usalo quando il tempo conta."
        ]
      },
      "remix": {
        "unavailable": "Gli scenari disponibili dipendono dal modello scelto: le opzioni non supportate nel modulo sono in grigio. Prova un altro modello (con il pulsante Modello in fondo al modulo o in Impostazioni) se ti serve uno scenario preciso. Carica il file di riferimento in un formato da cui il modello possa estrarre l’audio (wav/mp3/flac): i file molto lunghi (diversi minuti) possono aumentare sensibilmente il tempo di elaborazione."
      },
      "advanced": {
        "rows": [
          {
            "param": "Semplice e Manuale",
            "what": "Semplice ha poche scelte chiare: passi di decodifica (non su Turbo), durata, tempo (lento 80, medio 110, veloce 140), modo (maggiore o minore) e formato. Manuale ha ogni parametro in gruppi, e la console li mostra tutti insieme."
          },
          {
            "param": "Formato",
            "what": "Il formato del file di uscita. mp3 è più compatto e basta per l’ascolto; wav e flac sono senza perdita ma 5–10 volte più grandi."
          },
          {
            "param": "Tempo, tonalità, metro",
            "what": "Parametri musicali espliciti. Lasciati su auto, il modello li prende dal testo dello stile; impostali a mano solo quando serve precisione (per mixare con altri brani, ad esempio). Il metro è 2/4, 3/4, 4/4 o 6/8. Da una descrizione il modello li sceglie da solo: un tempo o una tonalità impostati qui gli arrivano come desiderio, e il metro resta a lui."
          },
          {
            "param": "Lingua della voce",
            "what": "La lingua in cui si canta. Su auto viene ricavata dal testo, il che può sbagliare con testi brevi o ambigui: impostala se la voce esce nella lingua sbagliata. Una lingua scelta a mano viene mantenuta, il modello linguistico non la sostituisce."
          },
          {
            "param": "Passi di decodifica",
            "what": "Il numero di passi di diffusione. Di più può significare audio più pulito ma generazione più lenta; oltre un certo punto il guadagno si sente appena. Turbo accetta da 1 a 8 (8 di default), i modelli SFT 50, i modelli base 32. In Semplice, Di più raddoppia il numero usuale."
          },
          {
            "param": "Aderenza allo stile",
            "what": "La guidance scale: quanto rigorosamente il modello segue la tua descrizione. Più alta segue più precisamente i tag di stile, ma valori molto alti rendono il suono aspro e pieno di artefatti; più bassa è più naturale ma meno prevedibile. Turbo non la usa. Il valore predefinito è 7, un intervallo ragionevole è di solito da 3 a 12."
          },
          {
            "param": "Seed",
            "what": "La prima riga di Impostazioni. Con il dado premuto ogni variante riceve un nuovo seed casuale. Un numero con le stesse altre impostazioni ripete quasi il risultato: comodo per cambiare un tag di stile e confrontare."
          },
          {
            "param": "Modello",
            "what": "Turbo è più veloce a scapito di un po’ di qualità e non fa ogni attività di Riferimento; base e SFT sono più lenti ma più accurati e flessibili. Il modello si sceglie con il pulsante Modello in fondo al modulo o in Manuale."
          },
          {
            "param": "LoRA",
            "what": "Un’aggiunta affinata sul modello, per un particolare timbro vocale o sottogenere, ad esempio. La sua intensità (da 0 a 1) stabilisce quanto influisce sul risultato: 1 è l’effetto pieno voluto dall’autore dell’adattatore, più basso lo fonde più delicatamente. Gli adattatori si aggiungono sotto I miei LoRA in Manuale, con un nome e una cartella."
          }
        ]
      }
    }
  }
}
