// YuE2 melody ways, sing-again flows and the library picker (machine-translated from en); merged last, key by key.
export default {
  "yueGen": {
    "melody": {
      "byYue": "La inventa YuE2",
      "byYueHint": "La canción de una vez, YuE2 inventa la melodía por sí mismo",
      "byYueKept": "La canción de una vez, YuE2 inventa la melodía por sí mismo. Las notas se quedan en el formulario",
      "writeTitle": "YuE2 escribe, yo corrijo",
      "writeHint": "Primero las notas: en un minuto puedes escucharlas y corregirlas, y solo después se canta la canción sobre ellas",
      "mineLead": "YuE2 canta tu melodía",
      "writing": "YuE2 está escribiendo las notas…",
      "yueNotes": "Notas de YuE2",
      "replaceConfirm": "Reemplaza las notas del formulario. Pulsa de nuevo",
      "writeAgain": "Escribir de nuevo",
      "writtenStatus": "Las notas están listas: escúchalas, corrígelas y pulsa «{button}»",
      "fromFile": "Archivo del disco",
      "fromLibrary": "Tema de la biblioteca"
    },
    "help": {
      "melody": {
        "waysTitle": "Tres maneras",
        "ways": [
          "La inventa YuE2: la canción de una vez, YuE2 inventa la melodía por sí mismo.",
          "YuE2 escribe, yo corrijo: primero solo las notas. Se abren junto al formulario, puedes escucharlas y corregirlas, y «Crear música» las canta. «Escribir de nuevo» da otras notas, «Volver a lo que había» trae las anteriores.",
          "La mía: notas de una canción (un archivo del disco o un tema de la biblioteca), de MIDI o ABC, tocadas o dibujadas por ti."
        ],
        "lead": "Puedes dejar la melodía en manos de YuE2, obtener primero sus notas y corregirlas, o aportar la tuya. Tu propia melodía la guarda la partitura ABC: notas escritas como texto. A partir de una partitura en el formato que escribe la app, la canción sale en la misma tonalidad, con las mismas notas cantadas y la misma duración: en nuestra prueba las notas coincidieron en un 93–99 %.",
        "sources": [
          "De una canción: un archivo del disco o un tema de la biblioteca (también sirve un stem vocal); SheetSage2 escribe su melodía y sus acordes. Funciona mejor con una canción de voz clara.",
          "Importar MIDI — la parte más aguda pasa a ser la melodía, los demás canales el acompañamiento y los acordes, y la tonalidad se encuentra sola. Mantén la melodía vocal en una pista propia.",
          "Piano — elige una duración y pulsa teclas (abajo, a la izquierda del roll, o en un teclado MIDI): las notas se siguen una a otra.",
          "De un tema: Notas a MIDI en el menú de una toma, o la pestaña Stems y notas de la biblioteca, y luego A una partitura de YuE2. La voz pasa a ser la melodía, el bajo y el resto el acompañamiento."
        ]
      }
    }
  },
  "score": {
    "empty": {
      "fromLibrary": "De la biblioteca"
    }
  },
  "library": {
    "pickTitle": "Tema de la biblioteca",
    "pick": "Elegir"
  },
  "create": {
    "menu": {
      "resingMelody": "Otra melodía, cantar de nuevo",
      "resingStyle": "Mismas notas, otro estilo",
      "noNotes": "Esta toma no tiene notas"
    },
    "resing": {
      "banner": "Las notas de la toma {n} están abiertas, la letra y el estilo vuelven al formulario",
      "action": "Cantar de nuevo",
      "cancel": "Cancelar",
      "styleLine": "Las notas y la letra de la toma {n} están en el formulario, escribe un estilo nuevo"
    }
  }
}
