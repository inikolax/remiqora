// Machine-translated (pt-BR). ACE Music, instrumental YuE2 and related interface strings.
export default {
  "header": {
    "guide": {
      "compare": [
        {
          "label": "Ideal para",
          "ace": "Músicas e instrumentais rápidos, muitas variantes seguidas",
          "yue": "Uma música inteira com vocal de uma vez",
          "sa3": "Instrumentais, efeitos sonoros e samples; preenche e continua áudio no editor",
          "am": "Músicas com vocais de até 10 minutos a 48 kHz, com notas que você vê e edita"
        },
        {
          "label": "Trabalhar a partir de uma faixa",
          "ace": "Cover, repintar uma seção, adicionar uma parte, extrair uma parte, continuar",
          "yue": "Uma música na melodia de outra faixa: Melodia, depois Minha no formulário, com o SheetSage2 ou um arquivo MIDI",
          "sa3": "Repintar um trecho, continuar, um cover em outro estilo (áudio para áudio); sem partes sobre uma mixagem",
          "am": "Um cover de qualquer faixa da biblioteca (segue a melodia e os acordes dela); regenerar uma versão a partir de um ponto; notas de uma música"
        },
        {
          "label": "Seu próprio estilo",
          "ace": "Um LoRA treinado com suas faixas",
          "yue": "Não",
          "sa3": "Não (o suporte a LoRA está planejado)",
          "am": "Não (o estilo é a descrição; “Manter meu estilo como escrito” o mantém exatamente)"
        },
        {
          "label": "Duração",
          "ace": "De 10 a 300 segundos, 1, 2 ou 4 takes por execução",
          "yue": "Quanto a letra durar, ou de 1 a 8 minutos; de 1 a 4 takes por execução",
          "sa3": "Até 6 minutos (medium) ou 2 minutos (small); 1, 2 ou 4 takes por execução, segundos por execução",
          "am": "Até 10 minutos (vazio: a letra decide, no mínimo 30 s); de 1 a 4 versões por execução"
        },
        {
          "label": "MIDI",
          "ace": "Não",
          "yue": "Uma faixa ou stem para MIDI (MuScriptor)",
          "sa3": "Não",
          "am": "As notas são exportadas como MIDI e para um DAW"
        },
        {
          "label": "Licença",
          "ace": "MIT: uso comercial permitido; confira os termos atuais antes de publicar",
          "yue": "Somente uso não comercial",
          "sa3": "Stability AI Community License: grátis abaixo de 1 M USD por ano; somente instrumental, sem vocal",
          "am": "ACE Music v1 Flash Community License: resultados de uso livre, inclusive comercial; credite o ACE Music (acemusic.ai)"
        }
      ],
      "map": {
        "am": "Uma música com vocais de até 10 minutos a 48 kHz. Melodia de três jeitos (própria, partitura primeiro, pelas suas notas), um cover de qualquer faixa, uma versão refeita a partir de um ponto. Rápido com vLLM INT4."
      }
    },
    "desc": {
      "am": "Músicas de até 10 minutos, partituras, covers"
    },
    "helpSections": {
      "am": {
        "title": "ACE Music V1 Flash: músicas com notas",
        "text": "Músicas com vocais de até 10 minutos a 48 kHz. Escreva a letra com as marcações [Verse] / [Chorus] (em blocos ou como texto; um traço e uma nota de arranjo depois da marcação conduzem essa parte) e o estilo, ou preencha-os com os exemplos do motor. O botão Melodia escolhe de quem é a melodia da música: o ACE Music a inventa (com “Escrever as notas primeiro” ele escreve as notas e depois as canta; elas abrem em Notas), “ACE Music escreve, eu corrijo” (as notas para você corrigir), “Minhas” (suas próprias notas da página Notas) ou um cover de uma faixa da biblioteca ou de um arquivo (a música segue a melodia e os acordes dessa faixa). No menu de uma versão, “Regenerar a partir de um ponto” mantém a versão até um tempo ou compasso e escreve o resto de novo. Configurações guardam o andamento, a tonalidade e o compasso, a seed e a amostragem por etapa com seus padrões à mostra; “Renderizar no final” monta o áudio de uma vez, contra chiado. O modelo de linguagem roda com vLLM (INT4 é o mais rápido), FP8, BF16 ou transformers puro: escolha em Modelos. As músicas podem ser usadas comercialmente; credite o ACE Music (acemusic.ai). Em um Mac com Apple silicon ele roda em MLX: o modelo de linguagem em 4 bits, cerca de 11,9 GB de modelos; em um MacBook Air M5 com 24 GB usou até 7,4 GB de memória."
      }
    }
  },
  "footer": {
    "aceMusicNote": "Os resultados podem ser usados comercialmente. Um produto que o utilize deve creditar “ACE Music” com um link para acemusic.ai; oferecê-lo como serviço de geração de música exige uma licença separada. Não imite cantores reais. O código é Apache-2.0."
  },
  "yueGen": {
    "sections": {
      "intro": "+ Intro",
      "preChorus": "+ Pré-refrão"
    },
    "instrumental": {
      "label": "Vocais",
      "vocals": "Com vocais",
      "instrumental": "Instrumental",
      "structure": "Estrutura",
      "structureHint": "Somente marcações de seção, uma por linha: [intro], [verse], [pre-chorus], [chorus], [bridge], [outro]. Os tempos são opcionais: [verse 0:15-0:45]. Deixe vazio e o modelo escolhe.",
      "reloadNote": "A primeira versão depois de alternar entre vocais e instrumental demora mais: o modelo é carregado de novo.",
      "notInstalled": "O adaptador instrumental não está instalado.",
      "link": "Abrir Modelos"
    },
    "writingNotes": "Escrevendo as notas…",
    "noNotesReturned": "O modelo não retornou nenhuma nota.",
    "continuing": {
      "banner": "Continuando «{title}» ({length}). Adicione novas linhas à letra para a nova parte.",
      "add": "Adicionar",
      "cancel": "Cancelar continuação"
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
        "ace_music": "Em uma frase: sobre o que é a música"
      }
    },
    "rail": {
      "ace_music": "Flash"
    },
    "engines": {
      "ace_music": "Músicas, notas, covers"
    },
    "continueSong": "Continuar a música",
    "aceMusicSite": "O site do ACE Music: acemusic.ai"
  },
  "libraryPage": {
    "aceMusicCredit": "Feito com ACE Music (acemusic.ai)",
    "aceMusicLicenceHint": "ACE Music v1 Flash Community License: as músicas podem ser usadas livremente, inclusive comercialmente; credite o ACE Music com um link para acemusic.ai."
  },
  "score": {
    "lane": {
      "clearVocal": "Limpar o vocal: remover todas as suas notas"
    },
    "empty": {
      "leadAce": "Você só precisa de notas se quiser uma melodia própria. Sem elas, o ACE Music inventa uma sozinho."
    }
  },
  "notInstalled": {
    "aceMusic": {
      "title": "O ACE Music V1 Flash não está configurado",
      "text": "O ACE Music V1 Flash faz músicas com vocais de até 10 minutos. Ele não está instalado neste computador.",
      "size": "cerca de 13 GB",
      "manual": "Para adicioná-lo a uma instalação a partir do código-fonte, execute setup_models.bat -AceMusic (Windows), ./setup_models.sh --ace-music (um Mac com Apple silicon) ou ACE_MUSIC=1 ./setup_linux.sh (Linux) na pasta do Remiqora.",
      "notOffered": "O aplicativo de desktop instala o ACE Music V1 Flash apenas no Windows e em Macs com Apple silicon: ele não está disponível neste sistema."
    }
  },
  "idea": {
    "engineHint": {
      "am": "ACE Music: uma música com vocais de até 10 minutos; o assistente escreve o estilo e a letra, as notas e os covers ficam no formulário dele."
    }
  },
  "models": {
    "aceMusic": {
      "loopDepth": "Profundidade do loop",
      "loopDepthHint": "O modelo de linguagem do ACE Music (Qwen3.5, 2 bilhões de parâmetros) executa suas camadas intermediárias várias vezes em loop para cada token. Mais passagens significam mais “raciocínio” por token: música um pouco melhor e palavras mais claras, mas mais lenta. Os pesos foram treinados nas três profundidades, então cada uma é um modo suportado. O áudio (DiT e decodificador) não muda. Aplicado na próxima inicialização do motor.",
      "depth1Desc": "Mais rápido. Nos testes dos autores: SongBench 6.463, erros de palavras (PER) 9,3 %. Aqui, em transformers, uma música de 30 s com notas levou 33,5 s contra 37,5 s na profundidade 2.",
      "depth2Desc": "O padrão dos autores. Seus testes: SongBench 6.484, PER 8,4 %.",
      "depth3Desc": "Melhor pontuação média nos testes dos autores: SongBench 6.509, PER 8,3 %. Aqui, em vLLM INT4, uma música de 25–30 s com notas levou 9 s, quase tão rápido quanto a profundidade 2.",
      "depth1": "1 — mais rápido",
      "depth2": "2 — padrão",
      "depth3": "3 — melhor qualidade medida (mais lento)",
      "lm": "Modelo de linguagem",
      "lmHint": "O que executa o modelo de linguagem. Ele escreve o plano, as notas e os tokens de música (25 por segundo de música), a parte mais longa do trabalho; o áudio (DiT e decodificador) não depende disso. Mudar reinicia o motor. A mesma seed gera músicas diferentes em runtimes diferentes.",
      "lm_transformers_bf16_desc": "Os pesos originais, sem compressão, sem precisar de vLLM. Cerca de 33 tokens/s: aqui uma música de 30 s leva 33–37 s, uma de 4 minutos cerca de 5 minutos. O motor inicia em cerca de um minuto.",
      "lm_vllm_int4_desc": "Pesos comprimidos para 4 bits (2 GB). Aqui, em uma RTX 4080: 30 s sem notas em 9 s, com notas em 11 s, 2 minutos com notas em 44 s (3,5–4× mais rápido que transformers). A primeira inicialização leva cerca de 3 minutos enquanto o vLLM monta seu grafo; as seguintes são mais rápidas. O vLLM ocupa quase toda a memória de vídeo livre (14,4 de 16 GB aqui), então outros modelos não cabem ao lado dele.",
      "lm_vllm_fp8_desc": "Pesos em 8 bits (2,6 GB): mais precisos que INT4, um pouco mais lentos. Uma alternativa se o INT4 começar a repetir um único som (os autores viram esse bug no Windows com INT8). Aqui, na profundidade 3, uma música de 25 s com notas levou 9 s, tão rápido quanto INT4; a primeira inicialização levou cerca de 2,5 minutos.",
      "lm_vllm_bf16_desc": "Os pesos originais (3,9 GB) via vLLM: a mesma precisão do transformers, muito mais rápido. A maior memória de vídeo entre as opções do vLLM. Aqui, na profundidade 3, uma música de 3 minutos com notas levou cerca de 1,5 minuto (94–107 s para 2:56–3:17).",
      "lmMlx": "MLX no Apple silicon, 4 bits",
      "lmMlxDesc": "Em um Mac, os três modelos rodam no MLX: o modelo de linguagem que os autores quantizaram para 4 bits, acelerado pelo modelo rascunho, e o DiT e o decodificador de áudio. Aqui não há nada para escolher: as outras opções só funcionam em uma placa NVIDIA. Em chips que não sejam Max e Ultra, a música é escrita primeiro e renderizada depois, então você só a ouve quando ela está pronta.",
      "depth1DescMlx": "A mais rápida. Nos testes dos autores: SongBench 6.463, erros de palavras (PER) 9.3 %.",
      "depth3DescMlx": "A melhor pontuação média nos testes dos autores: SongBench 6.509, PER 8.3 %.",
      "lmMissing": "não instalado",
      "lm_transformers_bf16": "transformers, BF16: sem vLLM, mais lento (~33 tok/s)",
      "lm_vllm_int4": "vLLM, INT4: o mais rápido",
      "lm_vllm_fp8": "vLLM, FP8",
      "lm_vllm_bf16": "vLLM, BF16"
    },
    "parts": {
      "yue2-instrumental": {
        "name": "Adaptador instrumental do YuE2",
        "text": "Permite que o YuE2 faça instrumentais, músicas sem vocais. Um LoRA de Mothersuperior sob CC BY-NC 4.0; o cartão do modelo permite apenas uso não comercial."
      },
      "ace-music-main": {
        "name": "Modelos principais do ACE Music",
        "text": "O DiT, o decodificador de áudio e a configuração. O ACE Music não funciona sem eles."
      },
      "ace-music-lm-int4": {
        "name": "Modelo de linguagem INT4",
        "text": "Para vLLM: o mais rápido, o padrão onde o vLLM está instalado."
      },
      "ace-music-lm-bf16": {
        "name": "Modelo de linguagem BF16",
        "text": "Sem quantização: o runtime Transformers precisa dele (sem vLLM), e o vLLM também pode executá-lo."
      },
      "ace-music-lm-fp8": {
        "name": "Modelo de linguagem FP8",
        "text": "Para vLLM: mais próximo do original que o INT4, um arquivo maior."
      },
      "ace-music-lm-mlx-4bit": {
        "name": "Modelo de linguagem, MLX de 4 bits",
        "text": "O modelo de linguagem que os autores quantizaram para o MLX. O ACE Music em um Mac funciona com ele."
      },
      "ace-music-drafter": {
        "name": "Modelo rascunho",
        "text": "Propõe vários tokens de uma vez para o modelo de linguagem verificar, o que torna a escrita da música mais rápida. O ACE Music também funciona sem ele, só que mais devagar."
      }
    }
  },
  "aceMusic": {
    "style": "Descrição do estilo",
    "stylePlaceholder": "ex.: vocal feminino, synth pop acolhedor, 110 bpm, sonhador",
    "lyrics": "Letra",
    "lyricsHint": "Use as marcações [Verse] / [Chorus]. Vazio significa instrumental.",
    "length": "Duração, s",
    "seed": "Seed",
    "seedPlaceholder": "aleatória",
    "takes": "Versões",
    "needStyle": "Descreva o estilo primeiro.",
    "needLength": "A duração é de 10 a 600 segundos.",
    "generate": "Gerar",
    "failed": "Não foi possível colocar as versões na fila.",
    "auto": "Auto",
    "tabs": {
      "song": "Música",
      "melody": "Melodia",
      "ref": "De uma faixa",
      "tuning": "Ajuste"
    },
    "fromTrack": {
      "title": "Cover de uma faixa",
      "hint": "Uma música nova em outro estilo que segue a melodia e os acordes de uma faixa da biblioteca ou de um arquivo.",
      "none": "Nenhuma faixa escolhida: a música é feita a partir do estilo e da letra.",
      "coverMelody": "Isto é um cover: a melodia vem da faixa (aba De uma faixa).",
      "retake": "Para regenerar uma versão a partir de um ponto, use “Regenerar a partir de um ponto” no menu dela na sessão."
    },
    "lockCaption": "Manter meu estilo como escrito",
    "lockCaptionHint": "Por padrão, o modelo reescreve o estilo no próprio plano (adiciona instrumentos, vocais). Isto mantém suas palavras exatamente: bom para instrumentais, instrumentos solo e descrições precisas.",
    "examples": {
      "title": "Exemplos do ACE Music",
      "language": "Idioma",
      "family": "Família de gênero",
      "all": "Todos",
      "instrumental": "Instrumental",
      "pick": "Exemplo ({n})",
      "use": "Preencher estilo e letra"
    },
    "autoLength": "pela letra",
    "autoModel": "o modelo escolhe",
    "minLength": "A duração é de 10 a 600 segundos.",
    "default": "padrão",
    "bpm": "Andamento, BPM",
    "key": "Tonalidade",
    "metre": "Compasso",
    "frameHint": "Duração vazia: a letra decide (no mínimo 30 s). Andamento, tonalidade e compasso vazios: o modelo os escolhe no plano.",
    "outOfRange": "{field}: {range}",
    "pause": "Pausar",
    "resume": "Retomar",
    "melody": {
      "label": "Melodia",
      "new": "Nova",
      "plan": "Notas primeiro",
      "notes": "Pelas notas",
      "hint": {
        "new": "O modelo cria a melodia enquanto canta, sem notas. O jeito mais rápido.",
        "plan": "O modelo escreve as notas primeiro e depois as canta. Mais lento (cerca de 2 s a mais por segundo de música); as notas ficam guardadas com a versão e abrem em Notas.",
        "notes": "A música é cantada com as notas de Notas: escritas aqui, pelo YuE2, desenhadas ou importadas."
      },
      "hintNoNotes": "Ainda não há notas: abra Notas ou deixe o ACE Music escrevê-las (somente Notas).",
      "clear": "Limpar as notas"
    },
    "form": {
      "byModel": "O ACE Music inventa",
      "byModelHint": "A música na hora, o ACE Music inventa a melodia sozinho",
      "byModelKept": "A música na hora, o ACE Music inventa a melodia sozinho. As notas ficam no formulário",
      "notesFirst": "Escrever as notas primeiro",
      "notesFirstHint": "As notas ficam guardadas com a versão e abrem em Notas; cerca de 2 s a mais por segundo de música",
      "writeTitle": "ACE Music escreve, eu corrijo",
      "writeHint": "Só as notas primeiro, sem áudio: ouça-as e corrija em Notas, e só depois a música é cantada com elas",
      "writing": "O ACE Music está escrevendo as notas…",
      "aceNotes": "Notas do ACE Music",
      "mineLead": "O ACE Music canta a sua melodia",
      "coverValue": "Cover: {title}",
      "coverDots": "Cover…",
      "coverPick": "Qual faixa a música segue:",
      "lengthAuto": "Pela letra: o modelo escolhe a duração, no mínimo 30 s",
      "lengthCover": "Tão longa quanto a faixa de origem",
      "frame": "Andamento, tonalidade e compasso",
      "frameHint": "Vazio: o modelo os escolhe no plano."
    },
    "sketch": {
      "button": "Somente notas",
      "tip": "O ACE Music escreve as notas para este estilo e esta letra sem gerar áudio; elas abrem em Notas para edição.",
      "running": "Escrevendo as notas:",
      "replace": "Já existem notas. Substituí-las por novas?",
      "notReady": "O ACE Music não ficou pronto a tempo.",
      "failed": "O ACE Music não escreveu notas.",
      "lost": "O ACE Music parou de responder, então as notas não foram escritas.",
      "changed": "As notas foram alteradas enquanto o ACE Music escrevia. Substituí-las pelas novas notas?"
    },
    "stages": {
      "starting_engine": "Iniciando o motor",
      "loading_models": "Carregando os modelos",
      "transcribing_score": "Anotando as notas da origem",
      "queued": "Aguardando",
      "writing_plan": "Escrevendo o plano",
      "writing_abc": "Escrevendo as notas",
      "writing_music": "Escrevendo a música",
      "rendering": "Renderizando",
      "paused": "Em pausa",
      "saving": "Salvando"
    },
    "more": {
      "title": "Mais configurações",
      "stages": {
        "plan": "Plano",
        "abc": "Notas",
        "music": "Música"
      },
      "groups": {
        "plan": {
          "title": "Plano",
          "sub": "andamento, tonalidade, duração, descrição"
        },
        "abc": {
          "title": "Notas",
          "sub": "a partitura, quando é escrita primeiro"
        },
        "music": {
          "title": "Música",
          "sub": "o som da própria música"
        },
        "render": {
          "title": "Renderização",
          "sub": "como o áudio é montado a partir da música"
        }
      },
      "params": {
        "temperature": "Ousadia",
        "top_k": "Grupo de escolha",
        "top_p": "Corte de probabilidade",
        "penalty": "Penalidade de repetição",
        "window": "Janela da penalidade",
        "sampler": "Sampler",
        "steps": "Passos",
        "cfg": "Orientação",
        "renderEnd": "Renderizar no final"
      },
      "consoleTitle": "Console do ACE Music",
      "sendsRest": "Campos vazios não são enviados: o motor usa seus padrões. O texto, a duração, o quadro e a melodia são definidos no formulário.",
      "loopDepth": "O quanto o modelo pensa (profundidade do loop) é definido para o motor como um todo:",
      "loopDepthLink": "Modelos e configurações"
    },
    "help": {
      "off": "desl.",
      "onOff": "lig. / desl.",
      "text": {
        "title": "Escrevendo a música",
        "lead": "Uma música é feita de dois textos: uma descrição de estilo (como deve soar) e uma letra opcional com marcações de seção. O modelo primeiro escreve um plano (andamento, tonalidade, compasso, duração), depois as notas e depois a música, e tudo segue o plano.",
        "styleTitle": "Descrição do estilo",
        "style": [
          "Diga o que se ouve: gênero, voz, instrumentos, clima, como soa a mixagem. “Honky tonk” ou “bossa nova” diz mais que “rock”.",
          "Descreva o som, não um artista: o modelo aprendeu com descrições do que se ouve.",
          "Defina andamento, tonalidade e compasso nos campos próprios, não em palavras: palavras são só uma dica para o plano.",
          "“Manter meu estilo como escrito” impede o modelo de reescrever sua descrição no próprio plano (ele, senão, adiciona instrumentos e vocais): bom para instrumentais, instrumentos solo e descrições precisas.",
          "Evite contradições como “faixa de dance lenta e enérgica”: o plano as resolve de um jeito, nem sempre o seu.",
          "Uma descrição em inglês com a letra no idioma da música é a combinação mais segura."
        ],
        "lyricsTitle": "Letra e marcações de seção",
        "tagHeader": "Escreva",
        "purposeHeader": "O que faz",
        "rows": [
          {
            "tag": "[Verse 1]",
            "purpose": "Uma seção. Numere os versos repetidos: [Verse 1], [Verse 2]."
          },
          {
            "tag": "[Chorus - Full Band, Stacked Harmonies]",
            "purpose": "Um traço e uma nota curta de arranjo depois da marcação: o jeito mais forte de conduzir cada parte (quem canta, onde entra a bateria)."
          },
          {
            "tag": "[Guitar Solo - Twangy Telecaster Lick]",
            "purpose": "Uma marcação sem linhas abaixo é uma passagem instrumental."
          },
          {
            "tag": "(oh yeah)",
            "purpose": "Vocais de apoio e ad-libs vão entre parênteses."
          },
          {
            "tag": "Whoo-ee!  Na na na",
            "purpose": "As vocalizações são escritas como são cantadas."
          }
        ],
        "tipsTitle": "Bom saber",
        "tips": [
          "Escreva o refrão por extenso toda vez que ele volta: o modelo canta o que está escrito, não repete um refrão escrito uma vez.",
          "Uma frase por linha, linhas de tamanho parecido em uma seção. Uma linha muito longa sai apressada.",
          "Letra vazia, ou só marcações, resulta em instrumental.",
          "A descrição e a letra juntas podem ter no máximo 4096 caracteres.",
          "Sem duração definida, a quantidade de letra decide (no mínimo 30 s). Com duração, escreva o que couber: uma música de 3 minutos tem dois versos, um pré-refrão, dois ou três refrões e uma ponte."
        ],
        "langTitle": "Receita: uma música em russo (ou outro idioma)",
        "lang": [
          "Descrição do estilo em inglês, letra no idioma da música: foi assim que o modelo foi treinado. Você pode dizer \"sung in Russian\" na descrição.",
          "Escreva a letra no próprio alfabeto, sem transliterar: o modelo reconhece o idioma pelo texto.",
          "Uma frase por linha, linhas de tamanho parecido; uma linha longa sai apressada.",
          "Para referência, os exemplos dos autores em \"Exemplos do ACE Music\" cobrem 30 idiomas (russo: 118–124).",
          "Se a voz soar robótica ou metálica: Correções rápidas em Configurações → “Voz robótica ou metálica” (renderizar no final, Euler com 50 passos, sem penalidade de repetição para a música). Se o exemplo dos autores nesse idioma soar igual, é a própria voz do modelo, não as configurações."
        ]
      },
      "melody": {
        "title": "Melodia",
        "lead": "De quem é a melodia da música.",
        "modeHeader": "Modo",
        "whatHeader": "O que acontece",
        "rows": [
          {
            "mode": "O ACE Music inventa",
            "what": "O modelo cria a melodia enquanto canta, sem notas. O jeito mais rápido."
          },
          {
            "mode": "+ Escrever as notas primeiro",
            "what": "O modelo escreve as notas (melodia e acordes) primeiro e depois as canta. Mais lento. As notas ficam guardadas com a versão e abrem em Notas."
          },
          {
            "mode": "ACE Music escreve, eu corrijo",
            "what": "O ACE Music escreve só a partitura, sem áudio; você a ouve e a corrige em Notas, e o Create a canta."
          },
          {
            "mode": "Minhas",
            "what": "A música é cantada com as notas da página Notas: escritas lá, desenhadas, importadas ou feitas por outra versão. O andamento, a tonalidade e o compasso delas preenchem os campos vazios."
          },
          {
            "mode": "Cover de uma faixa",
            "what": "Uma música nova em outro estilo que segue a melodia e os acordes de uma faixa da biblioteca ou de um arquivo."
          }
        ],
        "tips": [
          "Para manter uma melodia e mudar o estilo, abra as notas de uma versão, cante-as como “Minhas” e mude a descrição.",
          "Cada seed é uma música diferente para o mesmo texto. Quando um texto está quase certo, tente várias seeds antes de reescrevê-lo.",
          "“ACE Music escreve, eu corrijo” escreve só a partitura, sem áudio, para ler e editar primeiro."
        ]
      },
      "advanced": {
        "title": "Configurações avançadas",
        "lead": "Os padrões são as configurações com que o motor foi avaliado. Um campo vazio usa o padrão (mostrado no campo); um campo com valor é enviado com o pedido, e ↺ o restaura. Mude-os para experimentar, um de cada vez.",
        "stagesTitle": "Três etapas, cada uma com sua amostragem",
        "stages": [
          "Plano: o modelo escreve o andamento, a tonalidade, o compasso, a duração e a própria reformulação da sua descrição.",
          "Notas: a partitura (melodia e acordes em notação ABC), quando é escrita primeiro.",
          "Música: o som da própria música. Suas configurações são as que mais mudam o resultado."
        ],
        "fixesTitle": "Correções rápidas",
        "apply": "Aplicar",
        "fixes": [
          {
            "id": "variety",
            "problem": "Músicas saem parecidas ou seguras demais",
            "fix": "Ousadia da música 1,15: mais variedade e alguns erros a mais."
          },
          {
            "id": "steady",
            "problem": "Notas erradas, falhas, deriva",
            "fix": "Ousadia da música 0,85: mais seguro e mais repetitivo."
          },
          {
            "id": "robotic",
            "problem": "Voz robótica ou metálica",
            "fix": "Renderizar no final, Euler com 50 passos, penalidade de repetição da música 1,0."
          },
          {
            "id": "defaults",
            "problem": "De volta às configurações avaliadas",
            "fix": "Esvazia todos os campos aqui."
          }
        ],
        "fieldsTitle": "Cada campo",
        "fieldsIntro": "Os campos de amostragem são definidos por etapa; os padrões variam conforme a etapa.",
        "defaultLabel": "Padrão",
        "rangeLabel": "Faixa",
        "fields": [
          {
            "key": "temperature",
            "name": "Ousadia (temperature)",
            "text": "Com que liberdade o modelo escolhe o próximo token. Menor: mais estável, mais seguro, mais repetitivo. Maior: mais variedade e mais erros.",
            "when": "Diminua quando uma música tiver falhas; aumente um pouco quando as músicas soarem parecidas."
          },
          {
            "key": "top_k",
            "name": "Grupo de escolha (top-k)",
            "text": "O modelo escolhe apenas entre esta quantidade de tokens mais prováveis. Menos: mais previsível. Mais: espaço para o incomum.",
            "when": "Raramente necessário; mude primeiro a ousadia."
          },
          {
            "key": "top_p",
            "name": "Corte de probabilidade (top-p)",
            "text": "Mantém os tokens mais prováveis até que suas chances somem esta fração. Menor: mais seguro; 1 mantém tudo.",
            "when": "Diminua com uma ousadia alta para deixar de fora as escolhas mais exóticas."
          },
          {
            "key": "penalty",
            "name": "Penalidade de repetição",
            "text": "Torna menos provável que um token recém-usado volte. 1 é sem penalidade; maior quebra loops e repetições.",
            "when": "Aumente quando uma etapa travar repetindo; alto demais e a música fica inquieta."
          },
          {
            "key": "window",
            "name": "Janela da penalidade",
            "text": "Quantos dos últimos tokens a penalidade de repetição olha para trás. 0 desliga a penalidade na etapa.",
            "when": "Janela maior: as repetições são punidas mais longe no passado."
          },
          {
            "key": "sampler",
            "name": "Sampler",
            "text": "Como o áudio é renderizado a partir da música. AB3 é o avaliado; Euler 16 é um método mais simples com um passo a mais.",
            "when": "Deixe em AB3, a menos que esteja comparando."
          },
          {
            "key": "steps",
            "name": "Passos",
            "text": "Passagens de renderização. Mais passos são mais lentos, e a receita avaliada não usa mais.",
            "when": "Deixe como está, a menos que esteja experimentando."
          },
          {
            "key": "render_end",
            "name": "Renderizar no final (streaming desligado)",
            "text": "O motor monta o áudio de uma vez, depois do último token, em vez de enquanto a música é escrita. Os mantenedores o aconselham contra chiado e voz fraca. O custo: não dá para ouvir enquanto a versão é feita.",
            "when": "Ative quando uma versão tiver chiado ou voz fina; a versão só é ouvida quando termina."
          },
          {
            "key": "cfg",
            "name": "Orientação (CFG)",
            "text": "O quanto a renderização segue o texto. 1 é sem orientação extra, como o motor foi avaliado.",
            "when": "Os mantenedores aconselham deixar em 1."
          }
        ],
        "loopTitle": "Profundidade do loop",
        "loopText": "Quantas passagens o modelo de linguagem faz pelo seu bloco recorrente (1, 2 ou 3) é definido para o motor inteiro na página Modelos, não aqui. Três passagens deram a melhor qualidade medida e são mais lentas.",
        "loopLink": "Abrir Modelos"
      }
    },
    "cover": {
      "menu": "Cover com o ACE Music",
      "short": "Cover",
      "tip": "Uma música nova em outro estilo que segue a melodia e os acordes desta faixa (as notas dela; uma faixa sem notas é transcrita primeiro).",
      "banner": "Cover de “{title}”: as novas versões seguem a melodia e os acordes dela. Uma faixa sem notas é transcrita primeiro (SheetSage2, um ou dois minutos).",
      "cancel": "Não é um cover",
      "styleHint": "Descreva o estilo do cover: a melodia vem da faixa.",
      "lyricsHint": "A letra da faixa; vazio a usa como está.",
      "frameHint": "Os campos vazios vêm da faixa; a duração também.",
      "uploading": "Adicionando a música à biblioteca…",
      "generate": "Fazer o cover"
    },
    "notes": {
      "switching": "Trocando a GPU para o SheetSage2…",
      "recognizing": "Reconhecendo a melodia…"
    },
    "retake": {
      "menu": "Regenerar a partir de um ponto",
      "tip": "Uma nova versão que mantém esta até um ponto e escreve o resto de novo",
      "title": "Regenerar a partir de um ponto",
      "from": "Manter até, segundos",
      "seed": "Seed para o resto",
      "go": "Regenerar",
      "hint": "A versão tem {length}. A nova versão a mantém até este segundo (o cursor de reprodução, quando está tocando) e escreve o resto de novo com o mesmo estilo e a mesma letra.",
      "badPoint": "Escolha um ponto dentro da versão.",
      "sent": "A nova versão está na fila.",
      "fromBar": "Refazer a partir do compasso {n}"
    },
    "export": {
      "label": "Notas",
      "as": "Baixar as notas como {format}"
    },
    "live": {
      "start": "Ouvir enquanto é feita",
      "stop": "Parar de ouvir",
      "on": "ouvindo"
    }
  }
}
