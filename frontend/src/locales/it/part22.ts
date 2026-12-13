// Machine-translated (it). Strings added with the two melody boxes (Think the melody first / Sing with the chords) and the
// changed texts of the melody plan; the arrays are repeated whole because mergeParts replaces arrays.
export default {
  yueGen: {
    manual: {
      groups: {
        melody: {
          title: "Melodia",
          sub: "come il modello segue la melodia"
        },
        score: {
          sub: "come YuE2 scrive da sé le note"
        }
      },
      params: {
        cot: "Piano"
      },
      planAuto: "Auto",
      planAutoHint: "Auto: ora «{plan}», perché {reason}",
      planWhy: {
        chords: "il brano è cantato su note con accordi",
        chordsOff: "il brano è cantato su note, con i loro accordi disattivati",
        noChords: "le note non hanno accordi",
        yue: "YuE2 compone da sé",
        think: "YuE2 pensa prima la melodia"
      },
      planInstrumental: "Uno strumentale è sempre fatto con «Melodia e accordi»"
    },
    melody: {
      think: "Pensare prima la melodia e gli accordi",
      thinkHint: "Meglio, un po’ più lento",
      writesBoth: "Scrive la melodia e gli accordi",
      singChords: "Canta con gli accordi dalle note",
      singChordsOn: "Gli accordi delle note vanno nell’accompagnamento",
      singChordsOff: "YuE2 inventa l’accompagnamento",
      noChords: "Le note non hanno accordi: YuE2 inventa l’accompagnamento",
      planManual: "Impostato a mano in Impostazioni di prestazione: «{plan}»",
      planAuto: "Torna ad «Auto»"
    },
    help: {
      cot: {
        lead: "Il piano è ciò che YuE2 scrive prima del suono: la melodia e, con essa, gli accordi. Di solito lo sceglie per te il modulo in base a due domande nel pannello Melodia: «Pensare prima la melodia e gli accordi» quando YuE2 compone da sé, e «Canta con gli accordi dalle note» quando il modulo ha delle note. Per impostare il piano da te, usa la riga «Piano» in Impostazioni → Impostazioni di prestazione → Manuale; di default è su Auto.",
        whereHeader: "Come ottenerlo",
        offWhere: "Lo inventa YuE2, con «Pensare prima la melodia e gli accordi» disattivato.",
        melodyWhere: "Note nel modulo con «Canta con gli accordi dalle note» disattivato (oppure note senza accordi). Senza note, solo tramite la riga «Piano» in Manuale.",
        fullWhere: "Lo inventa YuE2 con «Pensare prima la melodia e gli accordi» attivo, oppure note con accordi e «Canta con gli accordi dalle note» attivo. Sempre per uno strumentale."
      },
      advanced: {
        fieldsLead: "Sotto ogni campo c’è una scala di valori tipici: il segno sopra è il valore predefinito per l’audio, quello sotto per lo spartito (solo quando YuE2 scrive da sé le note prima del brano: con «Pensare prima la melodia e gli accordi» attivo, o in «YuE2 scrive, io correggo»). Uno spartito vuole rigore, l’audio vuole vita, da qui i valori predefiniti diversi.",
        fixes: [
          {
            id: "cutoff",
            problem: "Il brano si interrompe prima della fine del testo",
            fix: "Non più di: 12000 token, un tetto di durata di circa 8 minuti invece di 6."
          },
          {
            id: "offbrief",
            problem: "Il suono non corrisponde ai tag",
            fix: "Aderenza allo stile: 1.2, così il modello segue la descrizione più rigorosamente. Se non aiuta, il problema sono i tag stessi."
          },
          {
            id: "loop",
            problem: "Una frase gira in loop all’infinito",
            fix: "Penalità di ripetizione 1.3 e Memoria delle ripetizioni 80: una penalità più forte per le ripetizioni e una memoria più lunga di esse."
          },
          {
            id: "offkey",
            problem: "Note stonate, incrinature nella voce, rumore",
            fix: "Audacia 0.85 e 32 passi di decodifica: meno audacia, più passaggi per rendere l’audio."
          },
          {
            id: "melody",
            problem: "La melodia è incoerente",
            fix: "Se YuE2 compone senza piano, si attiva «Pensare prima la melodia e gli accordi» e Spartito passa a Più prudente (Audacia dello spartito 0.55), così lo spartito è scritto con più cautela. Oppure prendi una melodia da un brano (Melodia, poi La mia): allora YuE2 canta su note già pronte."
          },
          {
            id: "same",
            problem: "Tutte le varianti suonano uguali",
            fix: "Attiva il seed casuale. Se non basta, Audacia 1.1."
          },
          {
            id: "final",
            problem: "Voglio il rendering finale",
            fix: "Qualità: Finale, il modello bf16 (se scaricato), 32 passi e aderenza allo stile 1.2. Fai 2–3 varianti e tieni la migliore."
          }
        ]
      },
      style: {
        tips: [
          "L’ideale sono 5–8 tag: di più iniziano a entrare in conflitto, meno dà un risultato meno prevedibile.",
          "Scrivi i tag in inglese, ma comincia con la lingua del brano (Russian, English, Spanish…): lo fanno tutti gli esempi del motore, e i flussi dell’idea la aggiungono per te.",
          "Quando il brano è cantato su note lo stile conta comunque: definisce il timbro e l’arrangiamento, mentre la melodia viene dallo spartito ABC."
        ]
      },
      lyrics: {
        tips: [
          "Quando il brano è cantato su note, il ritmo dei versi deve più o meno corrispondere allo spartito ABC (sillabe per battuta); altrimenti il modello deve allungare o comprimere le parole per farle stare nella melodia.",
          "Le righe brevi si adattano alla melodia in modo più prevedibile di quelle lunghe.",
          "Ripeti il ritornello parola per parola in ogni [Chorus]: così mantiene la stessa linea melodica per tutto il brano."
        ]
      },
      melody: {
        tips: [
          "Una nota per sillaba: una riga di 8 sillabe richiede circa 8 note.",
          "Il brano dura quanto le note: 8 battute in 4/4 a 100 BPM sono circa 20 secondi.",
          "«Canta con gli accordi dalle note» (nel pannello Melodia e in Note): attivo, YuE2 prende dalle note sia la melodia sia gli accordi; spento, tiene la tua melodia e inventa da sé l’accompagnamento.",
          "Una tonalità o un tempo nello stile non servono a nulla: arrivano dalle note.",
          "Modifica il testo ABC a mano solo se conosci il formato: il modello legge meglio la struttura che scrive l’app (voci Vocal e Ins)."
        ]
      }
    },
    scoreGivenNote: "Il brano è cantato sulle note del modulo, quindi il campionamento dello spartito non fa nulla e non viene inviato."
  },
  score: {
    chords: {
      sing: "Canta con gli accordi dalle note",
      singOnTip: "Gli accordi delle note vanno nell’accompagnamento",
      singOffTip: "YuE2 inventa l’accompagnamento",
      singLockedTip: "Il piano è impostato a mano nel modulo: Impostazioni, modalità Manuale, riga «Piano». Per lasciar decidere questa casella, riportalo lì su Auto.",
      backToAuto: "Torna ad Auto",
      notSungHint: "YuE2 ora non userà questi accordi e inventerà da sé l’accompagnamento. La casella «Canta con gli accordi dalle note» li attiva."
    }
  },
  notesHelp: {
    sections: {
      what: {
        choiceTitle: "Due caselle nel modulo",
        choice: [
          "<b>«Pensare prima la melodia e gli accordi»</b> — sotto «Compone YuE2», quando non ci sono note. Spuntata: YuE2 abbozza prima una melodia con gli accordi e la canta — qualità migliore, un po’ più lento. Non spuntata: il brano subito, YuE2 inventa la melodia strada facendo.",
          "<b>«Canta con gli accordi dalle note»</b> — quando il brano è cantato su note, tue o scritte da YuE2. Si trova nel pannello Melodia del modulo e qui, in fondo alla riga degli accordi; è una sola e stessa casella: se la deselezioni qui, è deselezionata anche nel modulo. Spuntata: gli accordi delle note vanno nell’accompagnamento. Non spuntata: YuE2 canta la tua melodia e inventa da sé l’accompagnamento. Se le note non hanno accordi, la casella non viene mostrata."
        ],
        expertTitle: "Per esperti: i tre piani della melodia",
        expertIntro: "Dietro le caselle c’è il «piano della melodia». Puoi sceglierlo anche a mano: Impostazioni, modalità Manuale, riga «Piano». Di default è su Auto, e allora il piano lo scelgono le caselle. Un piano scelto a mano ha la precedenza: le caselle restano al loro posto ma non si possono cambiare finché non riporti la riga su Auto. Il piano attuale è segnato nella tabella.",
        plans: [
          {
            name: "Nessun piano",
            text: "Inventa da sé melodia e accompagnamento e passa direttamente all’audio.",
            when: "Quando non ci sono note e vuoi solo sentire delle idee: è «Pensare prima la melodia e gli accordi» non spuntato. Non vale per le note: vengono sempre cantate almeno con «Segui una melodia»."
          },
          {
            name: "Segui una melodia",
            text: "Canta la tua melodia e inventa da sé l’accompagnamento. I tuoi accordi non vengono usati.",
            when: "Quando hai disegnato la voce e vuoi che YuE2 inventi l’accompagnamento: è «Canta con gli accordi dalle note» non spuntato."
          },
          {
            name: "Melodia e accordi",
            text: "Prende sia la tua melodia sia i tuoi accordi. Senza note, scrive prima da sé una melodia con accordi.",
            when: "Quando hai scelto gli accordi e vuoi proprio quell’armonia: è «Canta con gli accordi dalle note» spuntato (oppure «Pensare prima la melodia e gli accordi», quando non ci sono note)."
          }
        ]
      },
      chords: {
        singNote: "Se YuE2 usa i tuoi accordi lo decide la casella «Canta con gli accordi dalle note», in fondo alla riga degli accordi e nel pannello Melodia del modulo. Se non è spuntata, il modello sceglie da sé l’accompagnamento, la riga degli accordi si attenua e i tuoi accordi restano un appunto per te; puoi comunque modificarli."
      }
    }
  }
}
