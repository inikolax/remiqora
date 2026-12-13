// Machine-translated (es). Strings added or changed in the last redesign pass; the arrays are repeated whole because mergeParts replaces arrays.
export default {
  notInstalled: {
    download: "Esto todavía no está en este equipo. Hay que descargar {size}.",
    aceInstead: "Mientras tanto, puedes hacer la canción en ACE-Step",
    aceInsteadSound: "Mientras tanto, puedes hacer un instrumental en ACE-Step",
    openAce: "Abrir ACE-Step",
    modelsLink: "Todos los modelos y lo que ya está descargado están en «Modelos»",
    yue2: {
      text: "YuE2 escribe canciones completas con voz, puede construir una canción alrededor de una melodía (SheetSage2) y convierte un tema en MIDI."
    },
    demucs: {
      text: "Demucs separa un tema en voz, batería, bajo y otros."
    },
    stableAudio: {
      text: "Stable Audio 3 crea instrumentales y efectos de sonido y mueve el repintado, la continuación y el cover del editor. Requiere dos pasos: primero instalar el motor y después descargar un modelo; los tres modelos principales necesitan iniciar sesión en Hugging Face."
    }
  },
  idea: {
    promptTitleSound: "Descripción para {engine}",
    resetTitle: "Borrar la idea y lo escrito para empezar de nuevo",
    byAssistant: "El asistente escribe la letra y el estilo: se ciñe a la idea y escribe la letra en el idioma elegido.",
    byAssistantCpu: "El asistente escribe la letra y el estilo. Un motor ocupa la tarjeta gráfica, así que escribe con el procesador: la letra de una canción tarda alrededor de un minuto.",
    byAssistantInstrumental: "El asistente escribe la descripción a partir de tu idea.",
    byAssistantCpuInstrumental: "El asistente escribe la descripción. Un motor ocupa la tarjeta gráfica, así que escribe con el procesador: para un instrumental son unos 10–20 s.",
    noWriter: "No hay quien lo escriba: inicia ACE-Step o descarga el modelo del asistente.",
    promptTitle: "Letra y estilo para {engine}",
    noWriterAssistant: "El texto de este motor lo escribe el asistente, y su modelo no está descargado:",
    sa3Prompt: "Descripción de Stable Audio 3",
    guide: {
      steps: [
        {
          title: "Describe la idea",
          text: "Una o dos frases: de qué trata la canción, el ambiente, quién canta, dónde y cuándo. Para un instrumental: el género, los instrumentos y el ambiente."
        },
        {
          title: "Elige el tipo y el motor",
          text: "Canción con voz, instrumental o sonido, y luego ACE-Step, YuE2 o Stable Audio 3. No se puede elegir un motor que no hace ese tipo; un sonido siempre es de Stable Audio."
        },
        {
          title: "Deja que el asistente escriba",
          text: "Pulsa «Escribir la letra y el estilo» («Escribir el estilo» para un instrumental de ACE-Step, «Escribir la descripción» para un sonido y para Stable Audio): el asistente escribe el prompt justo debajo de la frase y muestra la etapa, el porcentaje y el texto a medida que crece. Puedes detenerlo. Sin el asistente, un sonido se salta este paso: el botón abre el formulario de Stable Audio con la frase."
        },
        {
          title: "Edita el prompt",
          text: "Las etiquetas, la letra, el tempo, la tonalidad y la duración se pueden cambiar directamente en los campos."
        },
        {
          title: "Generar",
          text: "Generar pone las variantes en la cola del motor, que lo inicia cuando les toca, y abre Crear: las variantes aparecen en la lista de la sesión, con el nombre de la idea."
        }
      ],
      after: [
        "Otra variante escribe el prompt de nuevo a partir de la misma idea.",
        "Abrir en el formulario pasa el prompt al formulario del motor en la página Crear, con todos sus ajustes.",
        "La idea y el prompt se conservan si sales de la página o la recargas. Tras Generar se borran para la siguiente idea; Restablecer los borra a mano.",
        "En la página «Crear» la misma idea está en la línea de la idea sobre el formulario de YuE2 y sobre «Letra propia» de ACE-Step: «Escribir la letra y el estilo» las pone directamente en el formulario, y «Volver a lo anterior» restaura el formulario. Donde el formulario pide él mismo una descripción («Desde una descripción» de ACE-Step, Stable Audio), el botón ✦ está en la esquina del campo y escribe a partir de lo que hay en él."
      ]
    }
  },
  home: {
    composeHere: "El asistente escribe la letra y el estilo para el motor elegido; puedes editarlos antes de generar",
    composeSound: "El asistente escribe una descripción del sonido con su duración, Stable Audio lo crea",
    guide: "Cómo funciona"
  },
  create: {
    menu: {
      seed: "seed"
    },
    stage: {
      starting: "Iniciando {name}",
      loadingModel: "Cargando el modelo",
      loadingLora: "Cargando el LoRA",
      saving: "Guardando",
      firstStart: "El primer inicio tarda hasta unos minutos",
      lastTook: "la última toma tardó {time}"
    },
    errors: {
      showRaw: "Lo que dijo el motor",
      hideRaw: "Ocultar el texto del motor",
      toModels: "Abrir «Modelos»",
      smartAppControl: {
        title: "Windows no dejó iniciar el motor",
        advice: "Windows bloqueó un archivo sin firmar del motor (error 4551). Suele ser el «Control inteligente de aplicaciones» (Smart App Control). El motor solo puede iniciarse con él desactivado: «Seguridad de Windows» > «Control de aplicaciones y navegador»."
      },
      outOfMemory: {
        title: "No hay suficiente memoria de la tarjeta gráfica",
        advice: "Cierra los demás programas que usan la tarjeta gráfica e inténtalo de nuevo: menos tomas, una duración más corta o la calidad «Borrador»."
      },
      notInstalled: {
        title: "{engine} no está instalado",
        advice: "Puedes instalarlo en la página «Modelos»."
      },
      adapterMissing: {
        title: "El adaptador de instrumental no está instalado",
        advice: "Instálalo en la página «Modelos» o elige «Con voz»."
      },
      weightsMissing: {
        title: "El modelo de Stable Audio 3 no está descargado",
        advice: "Descárgalo en la página «Modelos»."
      },
      startTimeout: {
        title: "El motor no arrancó a tiempo",
        advice: "Inténtalo de nuevo. Si vuelve a pasar, envía el texto de «Lo que dijo el motor» junto con tu informe del error."
      },
      startFailed: {
        title: "El motor no arrancó",
        advice: "Inténtalo de nuevo. Si vuelve a pasar, envía el texto de «Lo que dijo el motor» junto con tu informe del error."
      },
      startCancelled: {
        title: "El inicio del motor se detuvo",
        advice: "La toma no se hizo. Puedes crearla de nuevo."
      },
      engineStopped: {
        title: "El motor se detuvo",
        advice: "Lo detuvieron o se cerró solo. Inténtalo de nuevo: el motor arranca otra vez."
      },
      engineRestarted: {
        title: "El motor se reinició y la toma se perdió",
        advice: "Inténtalo de nuevo."
      },
      noAudio: {
        title: "El motor no devolvió sonido",
        advice: "Inténtalo de nuevo."
      },
      loraFailed: {
        title: "El LoRA no se cargó",
        advice: "Inténtalo de nuevo o crea sin el LoRA."
      },
      tooLongToContinue: {
        title: "La canción es demasiado larga para continuarla",
        advice: "Una toma más corta sí se puede continuar."
      },
      cannotContinue: {
        title: "Esta toma no se puede continuar",
        advice: "Lo que el motor necesita para continuar una canción no se guardó para ella. Haz una toma nueva y continúa esa."
      },
      trackGone: {
        title: "La toma que había que continuar se eliminó",
        advice: "Elige otra toma para continuar."
      },
      internal: {
        title: "Un error dentro de Remiqora",
        advice: "Inténtalo de nuevo. Si vuelve a pasar, envía el texto de «Lo que dijo el motor» junto con tu informe del error."
      },
      unknown: {
        title: "El motor informó de un error",
        advice: "Inténtalo de nuevo."
      }
    },
    savedHint: {
      text: "La toma ya está en la Biblioteca: todo lo que haces se guarda solo. La estrella la añade a Favoritos.",
      close: "Ocultar esta pista"
    },
    emptyHint: "Rellena el formulario y pulsa el botón grande de debajo. Si el motor no está en marcha, arranca solo; el primer inicio tarda hasta unos minutos.",
    failed: "No salió bien. Pulsa «Repetir con estos ajustes» y luego el botón grande bajo el formulario.",
    idea: {
      writeStyle: "Escribir el estilo"
    }
  },
  header: {
    guide: {
      nextTitle: "Qué sigue",
      glossaryTitle: "Palabras que encontrarás aquí",
      lead: "Remiqora es un estudio de música con IA que funciona por completo en este equipo. A continuación: primero cómo hacer tu primera canción, luego dónde está cada cosa.",
      map: {
        ace: "Canciones e instrumentales rápidos a partir de una descripción o de tu propia letra; con un tema de referencia también un cover, una sección repintada, una parte añadida o extraída, una composición terminada.",
        idea: "La forma más simple de entrar, en la propia página de inicio: una frase y «Escribir la letra y el estilo», y un modelo de lenguaje local escribe el prompt para el motor. Edítalo y genera el tema."
      },
      gpu: [
        "Los motores no caben juntos en la tarjeta gráfica, así que funciona uno a la vez. Un motor se elige en la página «Crear» y se inicia con el botón principal de su formulario: mientras está detenido, el botón dice «Iniciar … y crear». El que estaba en marcha se detiene.",
        "El primer inicio tarda unos minutos mientras el modelo se carga en la memoria de vídeo. El botón de estado de la cabecera muestra el motor que está en la GPU y cuánta memoria de vídeo está ocupada; un clic muestra quién ocupa cuánta, el botón Descargar y el acceso a Modelos.",
        "Descargar detiene una generación o un entrenamiento en curso, por eso el botón pregunta antes."
      ],
      steps: [
        {
          title: "Elige un motor",
          text: "Abre «Crear»: a la izquierda están los motores, YuE2, ACE-Step y Stable Audio. Para una primera canción con voz, elige YuE2. Mientras está detenido, el botón principal del formulario dice «Iniciar YuE2-3B y crear»: inicia el motor por sí mismo. El primer inicio tarda unos minutos."
        },
        {
          title: "Describe la canción",
          text: "Escribe en el formulario la letra y el estilo. O escribe la idea en una frase en la línea sobre el formulario y pulsa «Escribir la letra y el estilo»: el asistente rellena los campos. Elige la duración y cuántas tomas, y pulsa el botón principal."
        },
        {
          title: "Escucha las tomas",
          text: "Las tomas aparecen en la sesión junto al formulario (debajo en el móvil). Mientras esperas, la fila de la toma muestra lo que está pasando: primero el inicio del motor, luego la creación de la canción. Todo lo creado se guarda solo en la biblioteca."
        },
        {
          title: "Divide en stems",
          text: "Voz, batería, bajo y otros con un clic: Dividir en stems en el menú de una toma, la pestaña Stems y notas de la biblioteca, o directamente en el editor."
        },
        {
          title: "Constrúyela en el editor",
          text: "Coloca los stems en pistas, añade partes con el arreglista de IA, ajusta los efectos."
        },
        {
          title: "Exporta",
          text: "Mezcla a WAV o MP3, o exporta las pistas con un proyecto de Reaper o DAWproject."
        }
      ],
      tips: [
        "¿No sabes cómo describir un estilo? Empieza por la página de inicio: describe la música en una frase, el asistente escribe el prompt y tú lo editas.",
        "¿Casi, pero no del todo? Repintar una sección suele ser más rápido que generar de nuevo.",
        "El tema de referencia para un cover o una parte nueva puede venir directamente de la biblioteca.",
        "Cada sección tiene su propio botón de ayuda; el editor tiene además una hoja de atajos aparte.",
        "El editor no guarda automáticamente: pulsa Guardar antes de salir de la página; si lo olvidas, el editor te lo pregunta."
      ],
      glossary: [
        {
          word: "Motor",
          text: "un modelo que crea el audio: YuE2-3B, ACE-Step 1.5 o Stable Audio 3. En la tarjeta gráfica funciona un motor a la vez."
        },
        {
          word: "Toma",
          text: "una versión de una canción a partir de una pulsación del botón principal del formulario. Pide varias tomas a la vez y quédate con la mejor."
        },
        {
          word: "Stems",
          text: "las partes separadas de un tema: voz, batería, bajo y el resto."
        },
        {
          word: "Seed",
          text: "el número desde el que empieza el azar. El mismo seed con los mismos ajustes casi repite una toma; el dado de al lado da uno nuevo a cada toma."
        },
        {
          word: "Prompt",
          text: "el texto para el motor: el estilo, etiquetas, la letra o la descripción de un sonido. Puedes escribirlo tú o dejárselo al asistente."
        },
        {
          word: "LoRA",
          text: "un pequeño complemento de ACE-Step, entrenado con tus propios temas para que suene en su estilo."
        },
        {
          word: "MIDI",
          text: "notas sin sonido que entienden los programas de música. Remiqora convierte un tema o un stem en MIDI."
        },
        {
          word: "ABC",
          text: "notas escritas como texto sencillo. YuE2 y SheetSage2 guardan así la melodía; pégala en «Notas» con «Pegar ABC»."
        },
        {
          word: "DAW",
          text: "un programa para grabar y mezclar música, como Reaper, Cubase o Bitwig. El editor le exporta las pistas."
        }
      ]
    },
    helpSections: {
      ace: {
        text: "El formulario tiene dos modos. «Desde una descripción»: describe la música con palabras sencillas y el modelo escribe la letra y el estilo. «Letra propia»: letra con marcas [Verse] / [Chorus] y el estilo en etiquetas; la casilla «Sin voz» sobre la letra crea un instrumental. Bajo el formulario están el botón «Tema de referencia» (cover, repintar sección, extraer parte, añadir parte, terminar composición), «Duración» y, si hay varios modelos, el modelo; junto al botón principal, 1, 2 o 4 tomas. «Ajustes» contiene el seed, «Crear una portada» y el ajuste fino: «Simple» (tempo, modo, formato y el LoRA) o «Manual» (todos los parámetros, la intensidad del LoRA y la lista de tus LoRA)."
      },
      yue: {
        text: "YuE2-3B escribe una canción entera, con voz o como instrumental. El formulario contiene la letra, el estilo y dos botones: «Melodía» y «Duración». «Melodía» tiene tres caminos: «La inventa YuE2», la canción de inmediato, donde la casilla «Pensar primero la melodía y los acordes» da mejores resultados pero tarda un poco más; «YuE2 escribe, yo corrijo», primero solo las notas, para escucharlas y corregirlas antes de que la canción se cante sobre ellas; «La mía», tus propias notas: «De una canción» (del disco o de la biblioteca, SheetSage2 saca la melodía), MIDI, «Pegar ABC» o «Dibujar». Cuando las notas tienen acordes, aparece la casilla «Cantar con los acordes de las notas». «Ajustes» contiene la calidad, el seed, «Crear una portada» y «Ajustes de rendimiento»; en «Manual», dentro del grupo «Melodía», la fila «Plan» define el plan directamente."
      },
      sa3: {
        text: "Stable Audio 3 crea en segundos música instrumental y efectos de sonido, sin voz. Elige «Música» o «Sonido» y rellena la «Descripción» como lo haría una biblioteca de samples: género, instrumentos, ambiente, tempo, o la fuente de un sonido y cómo se produce. El inglés funciona mejor; «Escribir la descripción», en la esquina del campo, la reescribe desde cualquier idioma. Debajo puedes añadir «Qué evitar». Más abajo están el botón «Tema de referencia» (cover, repintar un rango, continuar), «Duración» y el modelo; junto al botón principal, 1, 2 o 4 tomas. El mismo motor sirve al arreglista con IA y a los samples del editor, donde repinta, continúa y hace covers escuchando el audio a ambos lados del rango. Los pesos principales están restringidos: acepta la licencia en Hugging Face, guarda tu token y descarga un modelo en «Modelos y ajustes»."
      },
      notes: {
        text: "«Notas» es el espacio de trabajo de YuE2: el botón «Notas» bajo YuE2 en la barra de «Crear»; se abre a la derecha en lugar de la sesión. Muestra y edita la melodía de la canción, con la letra bajo las notas. Puedes dibujar las notas, tocarlas en el piano, sacarlas de un tema terminado («De una canción…», SheetSage2), cargar un archivo MIDI o pegar ABC. Los cambios van directos al formulario de YuE2, y la siguiente toma se canta sobre ellos."
      },
      covers: {
        text: "Una portada la dibuja en este equipo el modelo Z-Image Turbo. Marca «Crear una portada» en los «Ajustes» del formulario y después de la canción llega una portada para todas las tomas; o créala más tarde con el botón de la ficha de un tema en la biblioteca, también para varios temas seleccionados a la vez. «Diseñar la portada» cambia la descripción de la imagen y añade un rótulo con el título. El modelo de portadas se instala aparte: consulta «Modelos y ajustes»."
      },
      idea: {
        text: "En la página de inicio, describe una canción, un instrumental o un sonido en una o dos frases y elige el motor; el idioma de la letra y quién escribe el prompt están en «Más». Con «Escribir la letra y el estilo» («Escribir el estilo» para un instrumental de ACE-Step), el asistente de prompts, un modelo local Qwen3.5, escribe el prompt en el formato del motor: etiquetas de estilo, letra por secciones, tempo y tonalidad. Edítalo, genera, o ábrelo en el formulario del motor. Para un sonido, el asistente escribe una descripción para Stable Audio; sin el modelo del asistente, la frase pasa a su formulario tal cual. En la página «Crear» lo mismo hace la línea de idea sobre el formulario de YuE2 y sobre «Letra propia» de ACE-Step, y en el modo «Desde una descripción» de ACE-Step y en Stable Audio es el botón ✦ dentro del campo. El modelo y el dispositivo del asistente se configuran en «Modelos y ajustes»."
      }
    }
  },
  aceGen: {
    styleHint: "el inglés funciona mejor",
    styleHintFull: "Etiquetas separadas por comas, mejor en inglés: así el modelo las entiende con más precisión.",
    refFile: "Archivo del tema de referencia",
    refAudio: "Tema de referencia",
    enterStyle: "Indica un estilo: unas pocas etiquetas separadas por comas, por ejemplo synthwave, female vocal, 80s.",
    manual: {
      refTitle: "Tema de referencia",
      noLmWithRef: "no se usa con un tema de referencia",
      needRef: "con un tema de referencia"
    },
    help: {
      lyrics: {
        intro: "Escribe o pega la letra de la canción. En la vista «Bloques» cada parte de la canción es un bloque aparte. Añade partes con los botones «+ Estrofa», «+ Estribillo», «+ Puente» y «+ Final» bajo el texto, y cambia el nombre de una parte en el menú de su bloque.",
        sectionsTitle: "Para qué sirve cada parte",
        textTitle: "La vista «Texto»",
        textIntro: "La vista «Texto» muestra lo mismo como etiquetas entre corchetes: cada etiqueta va en su propia línea antes de su parte. Aquí también puedes escribir etiquetas que no están en el menú.",
        sections: [
          "La estrofa cuenta la historia. Cada estrofa tiene su propia letra.",
          "El estribillo es la idea principal de la canción. Vuelve varias veces.",
          "El puente cambia el ambiente cerca del final. Normalmente hay uno solo.",
          "El final cierra la canción.",
          "La introducción, el pre-estribillo y el interludio están en el menú del bloque."
        ],
        tips: [
          "Repite el estribillo palabra por palabra cada vez: así el modelo mantiene una sola melodía para él en todo el tema.",
          "Las líneas cortas (5–10 sílabas) encajan en la melodía de forma más previsible que las largas. Divide una línea larga en dos.",
          "Ajusta la cantidad de texto a la duración: para 2 minutos suelen bastar 2 estrofas y 2 estribillos; para 3 minutos o más añade un puente. Un texto demasiado largo para una duración corta lo «aprieta» el modelo.",
          "Para un tema totalmente instrumental, marca «Sin voz» en lugar de escribir una letra que solo sea [Interlude]: es más fiable.",
          "La puntuación (comas, puntos suspensivos) afecta al fraseo y a las pausas de la voz: úsala con intención, no solo por las reglas de ortografía."
        ]
      },
      remix: {
        title: "Tema de referencia",
        unavailable: "El conjunto de escenarios disponibles depende del modelo elegido — las opciones no compatibles aparecen atenuadas en el formulario. Prueba con otro modelo (con el botón «Modelo» al pie del formulario o en «Ajustes») si necesitas un escenario concreto. Sube el tema de referencia en un formato del que el modelo pueda extraer audio (wav/mp3/flac) — los archivos muy largos (varios minutos) pueden aumentar notablemente el tiempo de procesamiento.",
        params: [
          "<b>Intensidad de conservación del original</b> (0–1): cerca de 0, el modelo casi ignora la referencia y genera a partir del estilo casi desde cero; cerca de 1, el resultado queda muy cerca del tema de origen, como una reescritura ligera. Para un cover en un género muy distinto usa 0.3–0.5; para un remaster cuidadoso, 0.7–0.9.",
          "<b>Los límites de la sección</b> (repintado) se cuentan en segundos desde el inicio de la referencia — el final debe ser mayor que el inicio y no superar la duración del tema subido; el resto del tema queda como en el original, y el empalme se hace automáticamente."
        ]
      }
    },
    assistNote: "Así ACE-Step inventa la letra él mismo, al crear. ✦ la escribe ahora, en «Letra propia», para que la edites.",
    assistTitle: "El asistente escribe el estilo, la letra, el tempo y la tonalidad a partir de la descripción y los abre en «Letra propia»",
    simpleLabel: "Describe la música"
  },
  yueGen: {
    shortSong: "La letra alcanza para unos {time}. Añade líneas o fija la duración.",
    shortSongLines: "La letra es corta, así que la canción saldrá corta. Añade líneas o fija la duración.",
    shortSongLength: "Elegir una duración",
    stylePlaceholder: "Spanish, synthwave, female vocal, melancholic, 80s",
    styleHint: "en inglés, primero el idioma de la canción",
    styleHintFull: "Etiquetas separadas por comas, en inglés. La primera etiqueta es el idioma de la canción: English, Russian, Spanish…",
    styleNonLatin: "{engine} entiende las etiquetas de estilo en inglés. Si no sabes cómo nombrar el estilo, escribe la idea en una frase en la línea sobre el formulario: el asistente elegirá las etiquetas.",
    enterStyle: "Indica un estilo: unas pocas etiquetas separadas por comas, primero el idioma de la canción. Por ejemplo: English, pop, female vocal.",
    qualityHints: {
      draft: "Para probar ideas: el sonido es algo más sencillo, pero la tarjeta gráfica necesita menos memoria. Tarda casi lo mismo que «Normal».",
      normal: "Buen sonido en el tiempo habitual. Sirve casi siempre.",
      final: "Para un tema terminado: sonido más limpio y más cercano al estilo; cada toma es algo más lenta y la tarjeta gráfica necesita más memoria. Haz 2–3 tomas y quédate con la mejor."
    },
    help: {
      lyrics: {
        intro: "Escribe o pega la letra de la canción. En la vista «Bloques» cada parte de la canción es un bloque aparte. Añade partes con los botones «+ Estrofa», «+ Estribillo», «+ Puente» y «+ Final» bajo el texto, y cambia el nombre de una parte en el menú de su bloque.",
        sectionsTitle: "Para qué sirve cada parte",
        textTitle: "La vista «Texto»",
        textIntro: "La vista «Texto» muestra lo mismo como etiquetas entre corchetes: cada etiqueta va en su propia línea antes de su parte.",
        sections: [
          "La estrofa cuenta la historia. Cada estrofa tiene su propia letra.",
          "El estribillo es la idea principal de la canción. Vuelve varias veces.",
          "El puente cambia el ambiente cerca del final. Normalmente hay uno solo.",
          "El final cierra la canción.",
          "La introducción y el pre-estribillo están en el menú del bloque."
        ],
        tips: [
          "Repite el estribillo palabra por palabra cada vez: así YuE2 mantiene una sola melodía para él.",
          "Las líneas cortas encajan mejor en la melodía que las largas. Divide una línea larga en dos.",
          "Si la canción se canta sobre tus notas, el ritmo de las líneas debe coincidir más o menos con el de las notas: una nota por sílaba. Si no, YuE2 tiene que estirar o comprimir las palabras para ajustarlas a la melodía."
        ]
      }
    }
  },
  sa3Gen: {
    assistNote: "Sirve cualquier idioma: ✦ lo reescribe en inglés, como mejor lo entiende Stable Audio.",
    promptHint: "El inglés funciona mejor; «Escribir la descripción» la reescribe desde cualquier idioma. Indica el género, los instrumentos, el ambiente y el tempo; para un sonido, su fuente, cómo se produce y la sala.",
    lengthFromRef: "La duración la marca el tema de referencia:",
    manual: {
      textOnly: "solo sin tema de referencia",
      fromRef: "la marca el tema de referencia"
    },
    ref: {
      toggle: "Tema de referencia",
      needRef: "Elige primero un tema de referencia.",
      help: {
        title: "Tema de referencia"
      }
    }
  }
}
