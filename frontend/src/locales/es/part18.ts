// New and changed strings for the engine forms: Reference pill, Fine tuning, start line, help texts (machine-translated from en); merged last, key by key.
export default {
  "create": {
    "startsLine": "La primera toma tras el arranque tarda más.",
    "startsLineOther": "{other} se detiene; la primera toma tarda más."
  },
  "sa3Gen": {
    "lengthByRef": "del tema",
    "descLabel": "Descripción",
    "englishBest": "El inglés funciona mejor",
    "negativeHide": "Ocultar el campo Qué evitar",
    "negativeOff": "Ahora no tiene efecto: funciona cuando Cercanía a la descripción en Ajustes no es 1.",
    "tuningTitle": "Ajuste fino",
    "qualityHint": "Pasos de dibujo: cuantos más, más tarda una toma.",
    "ref": {
      "pill": "Referencia",
      "pillNone": "ninguna",
      "pillEmpty": "sin elegir"
    }
  },
  "aceGen": {
    "modeOwn": "Letra propia",
    "modelNote": "Turbo usa 8 pasos. Los otros modelos tardan más; quitar o añadir una parte no funciona en todos, y las tareas que un modelo no puede hacer aparecen en gris en Referencia.",
    "noLmBaseNote": "Base y SFT dependen de ese modelo para una voz limpia: en este modo la voz puede sonar ruidosa y lejana. Para voz, cambia a Letra propia y escribe la letra, o elige Turbo.",
    "refPill": "Referencia",
    "refPillNone": "ninguna",
    "lengthOwn": "Ahora tienes una duración propia: {v}. Se fija con el control deslizante de Ajustes, en Manual.",
    "tuningTitle": "Ajuste fino",
    "help": {
      "style": {
        "tips": [
          "Lo óptimo son 5–9 etiquetas: con menos, el modelo rellena los huecos por su cuenta y el resultado es menos predecible; con más, las etiquetas empiezan a chocar entre sí.",
          "Pon primero el género y el ambiente: dan forma al carácter general del tema más que el resto de las etiquetas.",
          "No mezcles etiquetas contradictorias en una misma categoría (p. ej. «agresivo» y «soñador» a la vez): el modelo ignorará una o el resultado quedará confuso.",
          "Es mejor escribir las etiquetas en inglés: los datos de entrenamiento son sobre todo en inglés, así que la precisión es mayor, aunque la letra esté en ruso.",
          "Un tempo fijado en Ajustes (en Simple, o como número exacto en Manual) es más fiable que una etiqueta de texto como «120 bpm» en el estilo: úsalo cuando el tempo importe."
        ]
      },
      "remix": {
        "unavailable": "El conjunto de escenarios disponibles depende del modelo elegido: las opciones no admitidas aparecen en gris en el formulario. Prueba con otro modelo (con el botón Modelo al pie del formulario o en Ajustes) si necesitas un escenario concreto. Sube el archivo de referencia en un formato del que el modelo pueda extraer audio (wav/mp3/flac): los archivos muy largos (varios minutos) pueden aumentar notablemente el tiempo de procesamiento."
      },
      "advanced": {
        "rows": [
          {
            "param": "Simple y Manual",
            "what": "Simple tiene unas pocas opciones claras: pasos de decodificación (no en Turbo), duración, tempo (lento 80, medio 110, rápido 140), modo (mayor o menor) y formato. Manual tiene cada parámetro en grupos, y la consola los muestra todos a la vez."
          },
          {
            "param": "Formato",
            "what": "El formato del archivo de salida. mp3 es más compacto y basta para escuchar; wav y flac no tienen pérdidas pero pesan de 5 a 10 veces más."
          },
          {
            "param": "Tempo, tonalidad, compás",
            "what": "Parámetros musicales explícitos. Si los dejas en auto, el modelo los toma del texto de estilo; fíjalos a mano solo cuando importe la precisión (para mezclar con otros temas, por ejemplo). El compás es 2/4, 3/4, 4/4 o 6/8. Con una descripción, el modelo los elige él mismo: un tempo o una tonalidad fijados aquí le llegan como un deseo, y el compás se lo deja a él."
          },
          {
            "param": "Idioma de la voz",
            "what": "El idioma en que se canta. En auto se toma de la letra, lo que puede fallar con letras cortas o ambiguas: fíjalo si la voz sale en el idioma equivocado. Un idioma elegido a mano se conserva, el modelo de lenguaje no lo sustituye."
          },
          {
            "param": "Pasos de decodificación",
            "what": "El número de pasos de difusión. Más puede dar un audio más limpio pero una generación más lenta; pasado cierto punto la mejora apenas se oye. Turbo admite de 1 a 8 (8 por defecto), los modelos SFT 50, los modelos base 32. En Simple, Más duplica el número habitual."
          },
          {
            "param": "Cercanía al estilo",
            "what": "La escala de guía: con qué rigor sigue el modelo tu descripción. Más alta sigue con más precisión las etiquetas de estilo, pero valores muy altos hacen el sonido áspero y lleno de artefactos; más baja es más natural pero menos predecible. Turbo no la usa. El valor predeterminado es 7, un rango razonable suele ser de 3 a 12."
          },
          {
            "param": "Seed",
            "what": "La primera fila de Ajustes. Con el dado pulsado cada toma recibe una seed aleatoria nueva. Un número con el resto de ajustes iguales repite casi el resultado: útil para cambiar una etiqueta de estilo y comparar."
          },
          {
            "param": "Modelo",
            "what": "Turbo es más rápido a costa de algo de calidad y no hace todas las tareas de Referencia; base y SFT son más lentos pero más precisos y flexibles. El modelo se elige con el botón Modelo al pie del formulario o en Manual."
          },
          {
            "param": "LoRA",
            "what": "Un complemento ajustado sobre el modelo, para un timbre de voz o un subgénero concretos, por ejemplo. Su intensidad (de 0 a 1) marca cuánto influye en el resultado: 1 es el efecto completo que pretendía el autor del adaptador, menos lo mezcla con más suavidad. Los adaptadores se añaden en Mis LoRA, en Manual, con un nombre y una carpeta."
          }
        ]
      }
    }
  }
}
