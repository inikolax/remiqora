// Machine-translated (es). ACE Music, instrumental YuE2 and related interface strings.
export default {
  "header": {
    "guide": {
      "compare": [
        {
          "label": "Ideal para",
          "ace": "Canciones e instrumentales rápidos, muchas variantes seguidas",
          "yue": "Una canción entera con voz de una vez",
          "sa3": "Instrumentales, efectos de sonido y samples; rellena y continúa audio en el editor",
          "am": "Canciones con voz de hasta 10 minutos a 48 kHz, con notas que puedes ver y editar"
        },
        {
          "label": "Trabajar con un tema",
          "ace": "Versión, repintar una sección, añadir una parte, extraer una parte, continuar",
          "yue": "Una canción con la melodía de otro tema: Melodía, luego La mía en el formulario, con SheetSage2 o un archivo MIDI",
          "sa3": "Repintar un rango, continuar, una versión en otro estilo (audio a audio); sin partes sobre una mezcla",
          "am": "Un cover de cualquier pista de la biblioteca (se sigue su melodía y sus acordes); regenerar una toma desde un punto; notas de una canción"
        },
        {
          "label": "Tu propio estilo",
          "ace": "Un LoRA entrenado con tus temas",
          "yue": "No",
          "sa3": "No (el soporte de LoRA está previsto)",
          "am": "No (el estilo es la descripción; «Mantener mi estilo tal cual» lo respeta exactamente)"
        },
        {
          "label": "Duración",
          "ace": "De 10 a 300 segundos, 1, 2 o 4 tomas por ejecución",
          "yue": "Lo que dure la letra, o de 1 a 8 minutos; de 1 a 4 tomas por ejecución",
          "sa3": "Hasta 6 minutos (medium) o 2 minutos (small); 1, 2 o 4 tomas por ejecución, segundos por ejecución",
          "am": "Hasta 10 minutos (vacío: la letra decide, 30 s como mínimo); de 1 a 4 tomas por ejecución"
        },
        {
          "label": "MIDI",
          "ace": "No",
          "yue": "Un tema o stem a MIDI (MuScriptor)",
          "sa3": "No",
          "am": "Las notas se exportan como MIDI y a un DAW"
        },
        {
          "label": "Licencia",
          "ace": "MIT: uso comercial permitido; revisa los términos actuales antes de publicar",
          "yue": "Solo uso no comercial",
          "sa3": "Stability AI Community License: gratis por debajo de 1 M USD al año; solo instrumental, sin voz",
          "am": "ACE Music v1 Flash Community License: resultados de uso libre, también comercial; menciona a ACE Music (acemusic.ai)"
        }
      ],
      "map": {
        "am": "Una canción con voz de hasta 10 minutos a 48 kHz. Melodía de tres maneras (propia, primero las notas, según tus notas), un cover de cualquier pista, una toma rehecha desde un punto. Rápido con vLLM INT4."
      }
    },
    "desc": {
      "am": "Canciones de hasta 10 minutos, notas, covers"
    },
    "helpSections": {
      "am": {
        "title": "ACE Music V1 Flash: canciones con notas",
        "text": "Canciones con voz de hasta 10 minutos a 48 kHz. Escribe la letra con etiquetas [Verse] / [Chorus] (como bloques o como texto; un guion y una nota de arreglo tras una etiqueta orientan esa parte) y el estilo, o rellénalos con los ejemplos del motor. El botón Melodía elige de quién es la melodía de la canción: ACE Music la inventa (con «Escribir primero las notas» escribe las notas y luego las canta; se abren en Notas), ACE Music escribe las notas para que tú las corrijas, tus propias notas de la página Notas, o un cover de una pista de la biblioteca o de un archivo (la canción sigue la melodía y los acordes de esa pista). En el menú de una toma, «Regenerar desde un punto» conserva la toma hasta un tiempo o un compás y vuelve a escribir el resto. Los Ajustes contienen el tempo, la tonalidad y el compás, la semilla y el muestreo por etapa con sus valores por defecto a la vista; «Renderizar al final» construye el audio una sola vez, contra el siseo. El modelo de lenguaje funciona con vLLM (INT4 es el más rápido), FP8, BF16 o transformers sin más: elígelo en Modelos. Las canciones pueden usarse comercialmente; menciona a ACE Music (acemusic.ai). En un Mac con Apple silicon funciona con MLX: el modelo de lenguaje en 4 bits, unos 11,9 GB de modelos; en un MacBook Air M5 con 24 GB usó hasta 7,4 GB de memoria."
      }
    }
  },
  "footer": {
    "aceMusicNote": "Los resultados pueden usarse comercialmente. Un producto que lo use debe mencionar a «ACE Music» con un enlace a acemusic.ai; ofrecerlo como servicio de generación de música requiere una licencia aparte. No imites a cantantes reales. El código es Apache-2.0."
  },
  "yueGen": {
    "sections": {
      "intro": "+ Intro",
      "preChorus": "+ Pre-estribillo"
    },
    "instrumental": {
      "label": "Voz",
      "vocals": "Con voz",
      "instrumental": "Instrumental",
      "structure": "Estructura",
      "structureHint": "Solo etiquetas de sección, una por línea: [intro], [verse], [pre-chorus], [chorus], [bridge], [outro]. Los tiempos son opcionales: [verse 0:15-0:45]. Déjalo vacío y el modelo elige.",
      "reloadNote": "La primera toma tras cambiar entre voz e instrumental tarda más: el modelo se carga de nuevo.",
      "notInstalled": "El adaptador instrumental no está instalado.",
      "link": "Abrir Modelos"
    },
    "writingNotes": "Escribiendo las notas…",
    "noNotesReturned": "El modelo no devolvió ninguna nota.",
    "continuing": {
      "banner": "Continuando «{title}» ({length}). Añade líneas nuevas a la letra para la parte nueva.",
      "add": "Añadir",
      "cancel": "Cancelar la continuación"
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
        "ace_music": "En una frase: de qué trata la canción"
      }
    },
    "rail": {
      "ace_music": "Flash"
    },
    "engines": {
      "ace_music": "Canciones, notas, covers"
    },
    "continueSong": "Continuar la canción",
    "aceMusicSite": "El sitio web de ACE Music: acemusic.ai"
  },
  "libraryPage": {
    "aceMusicCredit": "Hecho con ACE Music (acemusic.ai)",
    "aceMusicLicenceHint": "ACE Music v1 Flash Community License: las canciones pueden usarse libremente, también con fines comerciales; menciona a ACE Music con un enlace a acemusic.ai."
  },
  "score": {
    "lane": {
      "clearVocal": "Vaciar la voz: quitar todas sus notas"
    },
    "empty": {
      "leadAce": "Solo necesitas notas si quieres tu propia melodía. Sin ellas, ACE Music inventa una por sí misma."
    }
  },
  "notInstalled": {
    "aceMusic": {
      "title": "ACE Music V1 Flash no está configurado",
      "text": "ACE Music V1 Flash crea canciones con voz de hasta 10 minutos. No está instalado en este equipo.",
      "size": "unos 13 GB",
      "manual": "Para añadirlo a una instalación desde el código fuente, ejecuta setup_models.bat -AceMusic (Windows), ./setup_models.sh --ace-music (un Mac con Apple silicon) o ACE_MUSIC=1 ./setup_linux.sh (Linux) desde la carpeta de Remiqora.",
      "notOffered": "La aplicación de escritorio instala ACE Music V1 Flash solo en Windows y en Mac con Apple silicon: no está disponible en este sistema."
    }
  },
  "idea": {
    "engineHint": {
      "am": "ACE Music: una canción con voz de hasta 10 minutos; el asistente escribe el estilo y la letra, las notas y los covers están en su formulario."
    }
  },
  "models": {
    "aceMusic": {
      "loopDepth": "Profundidad del bucle",
      "loopDepthHint": "El modelo de lenguaje de ACE Music (Qwen3.5, 2B de parámetros) recorre sus capas centrales varias veces en bucle para cada token. Más pasadas significan más «pensar» por token: música algo mejor y palabras más claras, pero más lento. Los pesos se entrenaron con las tres profundidades, así que cada una es un modo admitido. El audio (DiT y decodificador) no cambia. Se aplica en el próximo arranque del motor.",
      "depth1Desc": "La más rápida. En las pruebas de los autores: SongBench 6.463, errores de palabras (PER) 9.3 %. Aquí, con transformers, una canción de 30 s con notas tardó 33.5 s frente a 37.5 s con profundidad 2.",
      "depth2Desc": "El valor por defecto de los autores. Sus pruebas: SongBench 6.484, PER 8.4 %.",
      "depth3Desc": "La mejor puntuación media en las pruebas de los autores: SongBench 6.509, PER 8.3 %. Aquí, con vLLM INT4, una canción de 25–30 s con notas tardó 9 s, casi tan rápido como con profundidad 2.",
      "depth1": "1 — más rápido",
      "depth2": "2 — por defecto",
      "depth3": "3 — mejor calidad medida (más lento)",
      "lm": "Modelo de lenguaje",
      "lmHint": "Lo que ejecuta el modelo de lenguaje. Escribe el plan, las notas y los tokens de música (25 por segundo de canción), la parte más larga del trabajo; el audio (DiT y decodificador) no depende de esto. Cambiarlo reinicia el motor. La misma semilla da canciones distintas en runtimes distintos.",
      "lm_transformers_bf16_desc": "Los pesos originales, sin compresión, no hace falta vLLM. Unos 33 tokens/s: aquí una canción de 30 s tarda 33–37 s y una de 4 minutos, unos 5 minutos. El motor arranca en aproximadamente un minuto.",
      "lm_vllm_int4_desc": "Pesos comprimidos a 4 bits (2 GB). Aquí, en una RTX 4080: 30 s sin notas en 9 s, con notas en 11 s, 2 minutos con notas en 44 s (3.5–4× más rápido que transformers). El primer arranque tarda unos 3 minutos mientras vLLM construye su grafo; los siguientes son más rápidos. vLLM ocupa casi toda la memoria de vídeo libre (14.4 de 16 GB aquí), así que no caben otros modelos a su lado.",
      "lm_vllm_fp8_desc": "Pesos en 8 bits (2.6 GB): más precisos que INT4, algo más lentos. Una alternativa si INT4 se queda en bucle con un solo sonido (los autores vieron ese fallo en Windows con INT8). Aquí, con profundidad 3, una canción de 25 s con notas tardó 9 s, tan rápido como INT4; el primer arranque tardó unos 2.5 minutos.",
      "lm_vllm_bf16_desc": "Los pesos originales (3.9 GB) a través de vLLM: la misma precisión que transformers, mucho más rápido. La opción de vLLM que más memoria de vídeo usa. Aquí, con profundidad 3, una canción de 3 minutos con notas tardó unos 1.5 minutos (94–107 s para 2:56–3:17).",
      "lmMlx": "MLX en Apple silicon, 4 bits",
      "lmMlxDesc": "En un Mac los tres modelos se ejecutan en MLX: el modelo de lenguaje que sus autores cuantizaron a 4 bits, acelerado por el modelo borrador, y el DiT y el decodificador de audio. Aquí no hay nada que elegir: las demás opciones solo funcionan en una tarjeta NVIDIA. En los chips que no son Max ni Ultra la canción se escribe primero y se renderiza después, así que la oyes solo cuando está terminada.",
      "depth1DescMlx": "La más rápida. En las pruebas de los autores: SongBench 6.463, errores de palabras (PER) 9.3 %.",
      "depth3DescMlx": "La mejor puntuación media en las pruebas de los autores: SongBench 6.509, PER 8.3 %.",
      "lmMissing": "no instalado",
      "lm_transformers_bf16": "transformers, BF16: sin vLLM, más lento (~33 tok/s)",
      "lm_vllm_int4": "vLLM, INT4: el más rápido",
      "lm_vllm_fp8": "vLLM, FP8",
      "lm_vllm_bf16": "vLLM, BF16"
    },
    "parts": {
      "yue2-instrumental": {
        "name": "Adaptador instrumental de YuE2",
        "text": "Permite a YuE2 hacer instrumentales, canciones sin voz. Un LoRA de Mothersuperior bajo CC BY-NC 4.0; su ficha del modelo solo permite el uso no comercial."
      },
      "ace-music-main": {
        "name": "Modelos base de ACE Music",
        "text": "El DiT, el decodificador de audio y la configuración. ACE Music no funciona sin ellos."
      },
      "ace-music-lm-int4": {
        "name": "Modelo de lenguaje INT4",
        "text": "Para vLLM: el más rápido, el predeterminado donde vLLM está instalado."
      },
      "ace-music-lm-bf16": {
        "name": "Modelo de lenguaje BF16",
        "text": "Sin cuantizar: el runtime Transformers lo necesita (sin vLLM), y vLLM también puede ejecutarlo."
      },
      "ace-music-lm-fp8": {
        "name": "Modelo de lenguaje FP8",
        "text": "Para vLLM: más cercano al original que INT4, un archivo más grande."
      },
      "ace-music-lm-mlx-4bit": {
        "name": "Modelo de lenguaje, MLX de 4 bits",
        "text": "El modelo de lenguaje que los autores cuantizaron para MLX. ACE Music en un Mac funciona con él."
      },
      "ace-music-drafter": {
        "name": "Modelo borrador",
        "text": "Propone varios tokens a la vez para que el modelo de lenguaje los compruebe, lo que acelera la escritura de la canción. ACE Music también funciona sin él, solo que más despacio."
      }
    }
  },
  "aceMusic": {
    "style": "Descripción del estilo",
    "stylePlaceholder": "p. ej. voz femenina, synth pop cálido, 110 bpm, soñador",
    "lyrics": "Letra",
    "lyricsHint": "Usa etiquetas [Verse] / [Chorus]. Vacío significa instrumental.",
    "length": "Duración, s",
    "seed": "Semilla",
    "seedPlaceholder": "aleatoria",
    "takes": "Tomas",
    "needStyle": "Describe primero el estilo.",
    "needLength": "La duración es de 10 a 600 segundos.",
    "generate": "Generar",
    "failed": "No se pudieron poner las tomas en cola.",
    "auto": "Auto",
    "tabs": {
      "song": "Canción",
      "melody": "Melodía",
      "ref": "De una pista",
      "tuning": "Ajuste fino"
    },
    "fromTrack": {
      "title": "Cover de una pista",
      "hint": "Una canción nueva en otro estilo que sigue la melodía y los acordes de una pista de la biblioteca o de un archivo.",
      "none": "No se ha elegido ninguna pista: la canción se crea a partir del estilo y la letra.",
      "coverMelody": "Esto es un cover: su melodía viene de la pista (pestaña De una pista).",
      "retake": "Para regenerar una toma desde un punto, usa «Regenerar desde un punto» en su menú de la sesión."
    },
    "lockCaption": "Mantener mi estilo tal cual",
    "lockCaptionHint": "Por defecto, el modelo reescribe el estilo en su propio plan (añade instrumentos, voces). Esto conserva tus palabras exactamente: bueno para instrumentales, instrumentos solistas y prompts precisos.",
    "examples": {
      "title": "Ejemplos de ACE Music",
      "language": "Idioma",
      "family": "Familia de género",
      "all": "Todos",
      "instrumental": "Instrumental",
      "pick": "Ejemplo ({n})",
      "use": "Rellenar estilo y letra"
    },
    "autoLength": "según la letra",
    "autoModel": "elige el modelo",
    "minLength": "La duración es de 10 a 600 segundos.",
    "default": "por defecto",
    "bpm": "Tempo, BPM",
    "key": "Tonalidad",
    "metre": "Compás",
    "frameHint": "Duración vacía: la letra decide (30 s como mínimo). Tempo, tonalidad y compás vacíos: el modelo los elige en su plan.",
    "outOfRange": "{field}: {range}",
    "pause": "Pausar",
    "resume": "Reanudar",
    "melody": {
      "label": "Melodía",
      "new": "Nueva",
      "plan": "Primero las notas",
      "notes": "Según las notas",
      "hint": {
        "new": "El modelo inventa la melodía mientras canta, sin notas. La forma más rápida.",
        "plan": "El modelo escribe primero las notas y luego las canta. Más lento (unos 2 s más por segundo de canción); las notas se guardan con la toma y se abren en Notas.",
        "notes": "La canción se canta según las notas de Notas: escritas aquí, por YuE2, dibujadas o importadas."
      },
      "hintNoNotes": "Todavía no hay notas: abre Notas o deja que ACE Music las escriba (solo notas).",
      "clear": "Borrar las notas"
    },
    "form": {
      "byModel": "ACE Music la inventa",
      "byModelHint": "La canción de inmediato, ACE Music inventa la melodía por sí misma",
      "byModelKept": "La canción de inmediato, ACE Music inventa la melodía por sí misma. Las notas se quedan en el formulario",
      "notesFirst": "Escribir primero las notas",
      "notesFirstHint": "Las notas se guardan con la toma y se abren en Notas; unos 2 s más por segundo de canción",
      "writeTitle": "ACE Music escribe, yo corrijo",
      "writeHint": "Solo las notas primero, sin audio: escúchalas y corrígelas en Notas, y solo entonces se canta la canción con ellas",
      "writing": "ACE Music está escribiendo las notas…",
      "aceNotes": "Notas de ACE Music",
      "mineLead": "ACE Music canta tu melodía",
      "coverValue": "Cover: {title}",
      "coverDots": "Cover…",
      "coverPick": "Qué pista sigue la canción:",
      "lengthAuto": "Según la letra: el modelo elige la duración, 30 s como mínimo",
      "lengthCover": "Tan larga como la pista de origen",
      "frame": "Tempo, tonalidad y compás",
      "frameHint": "Vacío: el modelo los elige en su plan."
    },
    "sketch": {
      "button": "Solo notas",
      "tip": "ACE Music escribe las notas para este estilo y esta letra sin crear audio; se abren en Notas para editarlas.",
      "running": "Escribiendo las notas:",
      "replace": "Ya existen notas. ¿Reemplazarlas por otras nuevas?",
      "notReady": "ACE Music no estuvo listo a tiempo.",
      "failed": "ACE Music no escribió ninguna nota.",
      "lost": "ACE Music dejó de responder, así que no se escribieron las notas.",
      "changed": "Las notas cambiaron mientras ACE Music escribía. ¿Reemplazarlas por las notas nuevas?"
    },
    "stages": {
      "starting_engine": "Iniciando el motor",
      "loading_models": "Cargando los modelos",
      "transcribing_score": "Anotando las notas de la fuente",
      "queued": "En espera",
      "writing_plan": "Escribiendo el plan",
      "writing_abc": "Escribiendo las notas",
      "writing_music": "Escribiendo la música",
      "rendering": "Renderizando",
      "paused": "En pausa",
      "saving": "Guardando"
    },
    "more": {
      "title": "Más ajustes",
      "stages": {
        "plan": "Plan",
        "abc": "Notas",
        "music": "Música"
      },
      "groups": {
        "plan": {
          "title": "Plan",
          "sub": "tempo, tonalidad, duración, descripción"
        },
        "abc": {
          "title": "Notas",
          "sub": "la partitura, cuando se escribe primero"
        },
        "music": {
          "title": "Música",
          "sub": "el sonido de la propia canción"
        },
        "render": {
          "title": "Renderizado",
          "sub": "cómo se construye el audio a partir de la música"
        }
      },
      "params": {
        "temperature": "Audacia",
        "top_k": "Grupo de opciones",
        "top_p": "Corte de probabilidad",
        "penalty": "Penalización por repetición",
        "window": "Ventana de penalización",
        "sampler": "Sampler",
        "steps": "Pasos",
        "cfg": "Guía",
        "renderEnd": "Renderizar al final"
      },
      "consoleTitle": "Consola de ACE Music",
      "sendsRest": "Los campos vacíos no se envían: el motor usa sus valores por defecto. El texto, la duración, el marco y la melodía se fijan en el formulario.",
      "loopDepth": "Cuán profundamente piensa el modelo (profundidad del bucle) se fija para el motor en conjunto:",
      "loopDepthLink": "Modelos y ajustes"
    },
    "help": {
      "off": "desactivado",
      "onOff": "activado / desactivado",
      "text": {
        "title": "Escribir la canción",
        "lead": "Una canción se compone de dos textos: una descripción del estilo (cómo debe sonar) y una letra opcional con etiquetas de sección. El modelo escribe primero un plan (tempo, tonalidad, compás, duración), luego las notas y después la música, y todo sigue el plan.",
        "styleTitle": "Descripción del estilo",
        "style": [
          "Di lo que se oye: género, voz, instrumentos, ambiente, cómo suena la mezcla. «Honky tonk» o «bossa nova» dice más que «rock».",
          "Describe el sonido, no a un artista: el modelo aprendió de descripciones de lo que se oye.",
          "Fija el tempo, la tonalidad y el compás en sus campos, no con palabras: las palabras son solo una pista para el plan.",
          "«Mantener mi estilo tal cual» evita que el modelo reescriba tu descripción en su propio plan (si no, añade instrumentos y voces): bueno para instrumentales, instrumentos solistas y prompts precisos.",
          "Evita contradicciones como «tema de baile lento y muy enérgico»: el plan las resuelve de una manera, no siempre la tuya.",
          "Una descripción en inglés con la letra en el idioma de la canción es la combinación más segura."
        ],
        "lyricsTitle": "Letra y etiquetas de sección",
        "tagHeader": "Escribe",
        "purposeHeader": "Qué hace",
        "rows": [
          {
            "tag": "[Verse 1]",
            "purpose": "Una sección. Numera las estrofas repetidas: [Verse 1], [Verse 2]."
          },
          {
            "tag": "[Chorus - Full Band, Stacked Harmonies]",
            "purpose": "Un guion y una breve nota de arreglo tras la etiqueta: la forma más eficaz de orientar cada parte (quién canta, dónde entra la batería)."
          },
          {
            "tag": "[Guitar Solo - Twangy Telecaster Lick]",
            "purpose": "Una etiqueta sin líneas debajo es un pasaje instrumental."
          },
          {
            "tag": "(oh yeah)",
            "purpose": "Los coros y los ad-libs van entre paréntesis."
          },
          {
            "tag": "Whoo-ee!  Na na na",
            "purpose": "Las vocalizaciones se escriben tal como se cantan."
          }
        ],
        "tipsTitle": "Conviene saber",
        "tips": [
          "Escribe el estribillo completo cada vez que vuelva: el modelo canta lo que está escrito, no repite un estribillo escrito una sola vez.",
          "Una frase por línea, líneas de longitud parecida dentro de una sección. Una línea muy larga se atropella.",
          "Una letra vacía, o solo etiquetas, da un instrumental.",
          "La descripción y la letra juntas pueden tener como máximo 4096 caracteres.",
          "Sin duración fijada, la cantidad de letra la decide (mínimo 30 s). Con duración, escribe más o menos lo que cabe: una canción de 3 minutos son dos estrofas, un pre-estribillo, dos o tres estribillos y un puente."
        ],
        "langTitle": "Receta: una canción en ruso (u otro idioma)",
        "lang": [
          "Descripción del estilo en inglés, letra en el idioma de la canción: así se entrenó el modelo. Puedes decir «sung in Russian» en la descripción.",
          "Escribe la letra en su propia escritura, sin transliterar: el modelo reconoce el idioma por el texto.",
          "Una frase por línea, líneas de más o menos la misma longitud; una línea larga se atropella.",
          "Como referencia, los ejemplos de los autores en «Ejemplos de ACE Music» cubren 30 idiomas (ruso: 118–124).",
          "Si la voz suena robótica o metálica: Arreglos rápidos en Ajustes → «Voz robótica o metálica» (renderizar al final, Euler con 50 pasos, sin penalización por repetición para la música). Si el ejemplo de los autores en ese idioma suena igual, es la voz propia del modelo, no los ajustes."
        ]
      },
      "melody": {
        "title": "Melodía",
        "lead": "De quién es la melodía de la canción.",
        "modeHeader": "Modo",
        "whatHeader": "Qué ocurre",
        "rows": [
          {
            "mode": "ACE Music la inventa",
            "what": "El modelo inventa la melodía mientras canta, sin notas. La forma más rápida."
          },
          {
            "mode": "+ Escribir primero las notas",
            "what": "El modelo escribe primero las notas (melodía y acordes) y luego las canta. Más lento. Las notas se guardan con la toma y se abren en Notas."
          },
          {
            "mode": "ACE Music escribe, yo corrijo",
            "what": "ACE Music escribe solo la partitura, sin audio; tú la escuchas y la corriges en Notas, y Crear la canta."
          },
          {
            "mode": "Mías",
            "what": "La canción se canta según las notas de la página Notas: escritas allí, dibujadas, importadas o hechas por otra toma. Su tempo, tonalidad y compás rellenan los campos vacíos."
          },
          {
            "mode": "Cover de una pista",
            "what": "Una canción nueva en otro estilo que sigue la melodía y los acordes de una pista de la biblioteca o de un archivo."
          }
        ],
        "tips": [
          "Para conservar una melodía y cambiar el estilo, abre las notas de una toma, cántalas como «Mías» y cambia la descripción.",
          "Cada semilla es una canción distinta para el mismo texto. Cuando un texto casi está bien, prueba varias semillas antes de reescribirlo.",
          "«ACE Music escribe, yo corrijo» escribe solo la partitura, sin audio, para leerla y editarla antes."
        ]
      },
      "advanced": {
        "title": "Ajustes avanzados",
        "lead": "Los valores por defecto son los ajustes con los que se evaluó el motor. Un campo vacío usa su valor por defecto (se muestra en el campo); un campo con valor se envía con la petición, y ↺ lo devuelve al original. Cámbialos para experimentar, de uno en uno.",
        "stagesTitle": "Tres etapas, cada una con su propio muestreo",
        "stages": [
          "Plan: el modelo escribe el tempo, la tonalidad, el compás, la duración y su propia reformulación de tu descripción.",
          "Notas: la partitura (melodía y acordes en notación ABC), cuando se escribe primero.",
          "Música: el sonido de la propia canción. Sus ajustes son los que más cambian el resultado."
        ],
        "fixesTitle": "Arreglos rápidos",
        "apply": "Aplicar",
        "fixes": [
          {
            "id": "variety",
            "problem": "Las canciones salen parecidas o demasiado seguras",
            "fix": "Audacia de la música 1.15: más variedad y algún error más."
          },
          {
            "id": "steady",
            "problem": "Notas equivocadas, fallos, deriva",
            "fix": "Audacia de la música 0.85: más seguro y más repetitivo."
          },
          {
            "id": "robotic",
            "problem": "Voz robótica o metálica",
            "fix": "Renderizar al final, Euler con 50 pasos, penalización por repetición de la música 1.0."
          },
          {
            "id": "defaults",
            "problem": "Volver a los ajustes evaluados",
            "fix": "Vacía todos los campos de aquí."
          }
        ],
        "fieldsTitle": "Cada campo",
        "fieldsIntro": "Los campos de muestreo se fijan por etapa; los valores por defecto difieren según la etapa.",
        "defaultLabel": "Por defecto",
        "rangeLabel": "Rango",
        "fields": [
          {
            "key": "temperature",
            "name": "Audacia (temperature)",
            "text": "Con qué libertad elige el modelo el siguiente token. Menos: más estable, más seguro, más repetitivo. Más: más variedad y más errores.",
            "when": "Bájala cuando una canción tenga fallos; súbela un poco cuando las canciones suenen parecidas."
          },
          {
            "key": "top_k",
            "name": "Grupo de opciones (top-k)",
            "text": "El modelo elige solo entre esta cantidad de tokens más probables. Menos: más predecible. Más: espacio para lo inusual.",
            "when": "Rara vez hace falta; cambia primero la audacia."
          },
          {
            "key": "top_p",
            "name": "Corte de probabilidad (top-p)",
            "text": "Conserva los tokens más probables hasta que sus probabilidades suman esta proporción. Menos: más seguro; 1 lo conserva todo.",
            "when": "Bájala con una audacia alta para dejar fuera las elecciones más extremas."
          },
          {
            "key": "penalty",
            "name": "Penalización por repetición",
            "text": "Hace menos probable que vuelva un token usado hace poco. 1 es sin penalización; más rompe los bucles y las repeticiones.",
            "when": "Súbela cuando una etapa se atasque repitiendo; demasiado alta y la música se vuelve inquieta."
          },
          {
            "key": "window",
            "name": "Ventana de penalización",
            "text": "Cuántos de los últimos tokens mira atrás la penalización por repetición. 0 desactiva la penalización en la etapa.",
            "when": "Ventana más larga: las repeticiones se penalizan más atrás."
          },
          {
            "key": "sampler",
            "name": "Sampler",
            "text": "Cómo se renderiza el audio a partir de la música. AB3 es el evaluado; Euler 16 es un método más simple con un paso más.",
            "when": "Déjalo en AB3 salvo que compares."
          },
          {
            "key": "steps",
            "name": "Pasos",
            "text": "Pasadas de renderizado. Más pasos son más lentos, y la receta evaluada no usa más.",
            "when": "Déjalo como está salvo que experimentes."
          },
          {
            "key": "render_end",
            "name": "Renderizar al final (streaming desactivado)",
            "text": "El motor construye el audio una sola vez, tras el último token, en lugar de mientras se escribe la música. Los mantenedores lo aconsejan contra el siseo y una voz débil. El coste: no se puede escuchar mientras se crea la toma.",
            "when": "Actívalo cuando una toma tenga siseo o una voz fina; la toma solo se oye cuando está terminada."
          },
          {
            "key": "cfg",
            "name": "Guía (CFG)",
            "text": "Con qué fuerza sigue el renderizado al texto. 1 es sin guía adicional, que es como se evaluó el motor.",
            "when": "Los mantenedores aconsejan dejarlo en 1."
          }
        ],
        "loopTitle": "Profundidad del bucle",
        "loopText": "Cuántas pasadas hace el modelo de lenguaje por su bloque recurrente (1, 2 o 3) se fija para todo el motor en la página Modelos, no aquí. Tres pasadas dieron la mejor calidad medida y son más lentas.",
        "loopLink": "Abrir Modelos"
      }
    },
    "cover": {
      "menu": "Cover con ACE Music",
      "short": "Cover",
      "tip": "Una canción nueva en otro estilo que sigue la melodía y los acordes de esta pista (sus notas; una pista sin notas se anota primero).",
      "banner": "Cover de «{title}»: las nuevas tomas siguen su melodía y sus acordes. Una pista sin notas se anota primero (SheetSage2, uno o dos minutos).",
      "cancel": "No es un cover",
      "styleHint": "Describe el estilo del cover: la melodía viene de la pista.",
      "lyricsHint": "La letra de la pista; vacío la usa tal cual.",
      "frameHint": "Los campos vacíos se toman de la pista; la duración también.",
      "uploading": "Añadiendo la canción a la biblioteca…",
      "generate": "Crear el cover"
    },
    "notes": {
      "switching": "Cambiando la GPU a SheetSage2…",
      "recognizing": "Reconociendo la melodía…"
    },
    "retake": {
      "menu": "Regenerar desde un punto",
      "tip": "Una toma nueva que conserva esta hasta un punto y vuelve a escribir el resto",
      "title": "Regenerar desde un punto",
      "from": "Conservar hasta, segundos",
      "seed": "Semilla para el resto",
      "go": "Regenerar",
      "hint": "La toma dura {length}. La nueva toma la conserva hasta este segundo (el cabezal, si se está reproduciendo) y vuelve a escribir el resto con el mismo estilo y la misma letra.",
      "badPoint": "Elige un punto dentro de la toma.",
      "sent": "La nueva toma está en la cola.",
      "fromBar": "Rehacer desde el compás {n}"
    },
    "export": {
      "label": "Notas",
      "as": "Descargar las notas como {format}"
    },
    "live": {
      "start": "Escuchar mientras se crea",
      "stop": "Dejar de escuchar",
      "on": "escuchando"
    }
  }
}
