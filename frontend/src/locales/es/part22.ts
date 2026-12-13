// Machine-translated (es). Strings added with the two melody boxes (Think the melody first / Sing with the chords) and the
// changed texts of the melody plan; the arrays are repeated whole because mergeParts replaces arrays.
export default {
  yueGen: {
    manual: {
      groups: {
        melody: {
          title: "Melodía",
          sub: "cómo sigue el modelo la melodía"
        },
        score: {
          sub: "cómo escribe YuE2 las notas él mismo"
        }
      },
      params: {
        cot: "Plan"
      },
      planAuto: "Auto",
      planAutoHint: "Auto: ahora «{plan}», porque {reason}",
      planWhy: {
        chords: "la canción se canta con notas con acordes",
        chordsOff: "la canción se canta con notas, con sus acordes desactivados",
        noChords: "las notas no tienen acordes",
        yue: "YuE2 compone por su cuenta",
        think: "YuE2 piensa primero la melodía"
      },
      planInstrumental: "Un instrumental siempre se hace con «Melodía y acordes»"
    },
    melody: {
      think: "Pensar primero la melodía y los acordes",
      thinkHint: "Mejor, algo más lento",
      writesBoth: "Escribe la melodía y los acordes",
      singChords: "Cantar con los acordes de las notas",
      singChordsOn: "Los acordes de las notas pasan al acompañamiento",
      singChordsOff: "YuE2 inventa el acompañamiento",
      noChords: "Las notas no tienen acordes: YuE2 inventa el acompañamiento",
      planManual: "Fijado a mano en Ajustes de rendimiento: «{plan}»",
      planAuto: "Volver a «Auto»"
    },
    help: {
      cot: {
        lead: "El plan es lo que YuE2 escribe antes del sonido: la melodía y, con ella, los acordes. Normalmente lo elige el formulario según dos preguntas del panel Melodía: «Pensar primero la melodía y los acordes» cuando YuE2 compone por su cuenta, y «Cantar con los acordes de las notas» cuando el formulario tiene notas. Para fijar el plan tú mismo, usa la fila «Plan» en Ajustes → Ajustes de rendimiento → Manual; por defecto está en Auto.",
        whereHeader: "Cómo conseguirlo",
        offWhere: "Lo inventa YuE2, con «Pensar primero la melodía y los acordes» desactivado.",
        melodyWhere: "Notas en el formulario con «Cantar con los acordes de las notas» desactivado (o notas sin acordes). Sin notas, solo con la fila «Plan» en Manual.",
        fullWhere: "Lo inventa YuE2 con «Pensar primero la melodía y los acordes» activado, o notas con acordes y «Cantar con los acordes de las notas» activado. Siempre en un instrumental."
      },
      advanced: {
        fieldsLead: "Bajo cada campo hay una escala de valores típicos: la marca de arriba es la predeterminada para el audio, la de abajo la de la partitura (solo cuando YuE2 escribe las notas él mismo antes de la canción: con «Pensar primero la melodía y los acordes» activado, o en «YuE2 escribe, yo corrijo»). Una partitura necesita rigor, el audio necesita vida; de ahí los valores distintos.",
        fixes: [
          {
            id: "cutoff",
            problem: "El tema se corta antes de que acabe la letra",
            fix: "No más de: 12000 tokens, un techo de duración de unos 8 minutos en lugar de 6."
          },
          {
            id: "offbrief",
            problem: "El sonido no coincide con las etiquetas",
            fix: "Cercanía al estilo: 1.2, para que el modelo siga la descripción con más rigor. Si eso no ayuda, el problema son las propias etiquetas."
          },
          {
            id: "loop",
            problem: "Una frase se repite una y otra vez",
            fix: "Penalización de repetición 1.3 y Memoria de repetición 80: una penalización más fuerte por las repeticiones y una memoria más larga de ellas."
          },
          {
            id: "offkey",
            problem: "Notas desafinadas, quiebres en la voz, ruido",
            fix: "Atrevimiento 0.85 y 32 pasos de decodificación: menos atrevimiento, más pasadas al dibujar el audio."
          },
          {
            id: "melody",
            problem: "La melodía es incoherente",
            fix: "Si YuE2 compone sin plan, se activa «Pensar primero la melodía y los acordes» y Partitura pasa a «Más cuidadosa» (Atrevimiento de partitura 0,55), para que la partitura se escriba con más cautela. O toma una melodía de una canción («Melodía», luego «La mía»): entonces YuE2 canta sobre notas ya hechas."
          },
          {
            id: "same",
            problem: "Todas las tomas suenan igual",
            fix: "Activa la seed aleatoria. Si no basta, Atrevimiento 1.1."
          },
          {
            id: "final",
            problem: "Quiero el render final",
            fix: "Calidad: Final, el modelo bf16 (si está descargado), 32 pasos y cercanía al estilo 1.2. Haz 2–3 tomas y quédate con la mejor."
          }
        ]
      },
      style: {
        tips: [
          "Lo óptimo son 5–8 etiquetas: con más empiezan a chocar, con menos el resultado es menos predecible.",
          "Escribe las etiquetas en inglés, pero empieza por el idioma de la canción (Russian, English, Spanish…): los ejemplos del propio motor lo hacen todos, y los flujos de idea lo añaden por ti.",
          "Cuando la canción se canta con notas, el estilo sigue importando: fija el timbre y el arreglo, mientras que la melodía viene de la partitura ABC."
        ]
      },
      lyrics: {
        tips: [
          "Cuando la canción se canta con notas, el ritmo de los versos debe coincidir más o menos con la partitura ABC (sílabas por compás); si no, el modelo tiene que estirar o comprimir las palabras para encajarlas en la melodía.",
          "Las líneas cortas encajan en la melodía de forma más predecible que las largas.",
          "Repite el estribillo palabra por palabra en cada [Chorus]: así mantiene la misma línea melódica en todo el tema."
        ]
      },
      melody: {
        tips: [
          "Una nota por sílaba: una línea de 8 sílabas necesita unas 8 notas.",
          "La canción dura lo que duran las notas: 8 compases de 4/4 a 100 BPM son unos 20 segundos.",
          "«Cantar con los acordes de las notas» (en el panel Melodía y en Notas): activado, YuE2 toma de las notas tanto la melodía como los acordes; desactivado, conserva tu melodía e inventa el acompañamiento.",
          "Una tonalidad o un tempo en el estilo no hacen nada: vienen de las notas.",
          "Edita el texto ABC a mano solo si conoces el formato: el modelo lee mejor la disposición que escribe la app (voces Vocal e Ins)."
        ]
      }
    },
    scoreGivenNote: "La canción se canta con las notas del formulario, así que el muestreo de la partitura no hace nada y no se envía."
  },
  score: {
    chords: {
      sing: "Cantar con los acordes de las notas",
      singOnTip: "Los acordes de las notas pasan al acompañamiento",
      singOffTip: "YuE2 inventa el acompañamiento",
      singLockedTip: "El plan está fijado a mano en el formulario: Ajustes, modo Manual, fila «Plan». Para que decida esta casilla, vuelve a ponerlo en Auto allí.",
      backToAuto: "Volver a Auto",
      notSungHint: "YuE2 no usará ahora estos acordes e inventará el acompañamiento. La casilla «Cantar con los acordes de las notas» los activa."
    }
  },
  notesHelp: {
    sections: {
      what: {
        choiceTitle: "Dos casillas en el formulario",
        choice: [
          "<b>«Pensar primero la melodía y los acordes»</b> — bajo «La inventa YuE2», cuando no hay notas. Marcada: YuE2 esboza primero una melodía con acordes y canta sobre ella — mejor calidad, algo más lento. Sin marcar: la canción de inmediato, YuE2 inventa la melodía sobre la marcha.",
          "<b>«Cantar con los acordes de las notas»</b> — cuando la canción se canta con notas, tuyas o escritas por YuE2. Está en el panel Melodía del formulario y aquí, al final de la fila de acordes; es la misma casilla: si la desmarcas aquí, también queda desmarcada en el formulario. Marcada: los acordes de las notas pasan al acompañamiento. Sin marcar: YuE2 canta tu melodía e inventa el acompañamiento. Si las notas no tienen acordes, la casilla no se muestra."
        ],
        expertTitle: "Para expertos: los tres planes de melodía",
        expertIntro: "Detrás de las casillas está el «plan de melodía». También puedes elegirlo a mano: Ajustes, modo Manual, fila «Plan». Por defecto está en Auto, y entonces lo eligen las casillas. Un plan elegido a mano manda: las casillas siguen ahí pero no se pueden cambiar hasta que vuelvas a poner la fila en Auto. El plan actual está marcado en la tabla.",
        plans: [
          {
            name: "Sin plan",
            text: "Se inventa la melodía y el acompañamiento y va directo al audio.",
            when: "Cuando no hay notas y solo quieres oír ideas: es «Pensar primero la melodía y los acordes» sin marcar. No se aplica a las notas: siempre se cantan al menos con «Seguir una melodía»."
          },
          {
            name: "Seguir una melodía",
            text: "Canta tu melodía y se inventa el acompañamiento. Tus acordes no se usan.",
            when: "Cuando has dibujado la voz y quieres que YuE2 invente el acompañamiento: es «Cantar con los acordes de las notas» sin marcar."
          },
          {
            name: "Melodía y acordes",
            text: "Toma tanto tu melodía como tus acordes. Sin notas, primero escribe él mismo una melodía con acordes.",
            when: "Cuando has elegido acordes y quieres exactamente esa armonía: es «Cantar con los acordes de las notas» marcada (o «Pensar primero la melodía y los acordes», cuando no hay notas)."
          }
        ]
      },
      chords: {
        singNote: "Que YuE2 use tus acordes depende de la casilla «Cantar con los acordes de las notas», al final de la fila de acordes y en el panel Melodía del formulario. Sin marcar, el modelo elige el acompañamiento, la fila de acordes se atenúa y tus acordes quedan como una pista para ti; aun así puedes editarlos."
      }
    }
  }
}
