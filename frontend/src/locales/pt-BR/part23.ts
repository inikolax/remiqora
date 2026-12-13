// Machine-translated (pt-BR). Strings added or changed in the last redesign pass; the arrays are repeated whole because mergeParts replaces arrays.
export default {
  notInstalled: {
    download: "Isto ainda não está neste computador. Você precisa baixar {size}.",
    aceInstead: "Por enquanto, você pode fazer a música no ACE-Step",
    aceInsteadSound: "Por enquanto, você pode fazer um instrumental no ACE-Step",
    openAce: "Abrir o ACE-Step",
    modelsLink: "Todos os modelos e o que já foi baixado estão em Modelos",
    yue2: {
      text: "O YuE2 escreve músicas inteiras com vocal, sabe construir uma música em torno de uma melodia (SheetSage2) e transforma uma faixa em MIDI."
    },
    demucs: {
      text: "O Demucs separa uma faixa em vocais, bateria, baixo e outros."
    },
    stableAudio: {
      text: "O Stable Audio 3 faz instrumentais e efeitos sonoros e move o Repintar, o Continuar e o Cover do editor. São dois passos: instalar primeiro o motor, depois baixar um modelo; os três modelos principais exigem login no Hugging Face."
    }
  },
  idea: {
    promptTitleSound: "Descrição para o {engine}",
    resetTitle: "Limpar a ideia e o que foi escrito para começar de novo",
    byAssistant: "O assistente escreve a letra e o estilo: ele segue a ideia e escreve a letra no idioma escolhido.",
    byAssistantCpu: "O assistente escreve a letra e o estilo. Um motor está usando a GPU, então ele escreve na CPU: a letra de uma música leva cerca de um minuto.",
    byAssistantInstrumental: "O assistente escreve a descrição a partir da sua ideia.",
    byAssistantCpuInstrumental: "O assistente escreve a descrição. Um motor está usando a GPU, então ele escreve na CPU: para um instrumental isso leva cerca de 10–20 s.",
    noWriter: "Não há quem escreva: inicie o ACE-Step ou baixe o modelo do assistente.",
    promptTitle: "Letra e estilo para o {engine}",
    noWriterAssistant: "O texto deste motor é escrito pelo assistente, e o modelo dele não foi baixado:",
    sa3Prompt: "Descrição do Stable Audio 3",
    guide: {
      steps: [
        {
          title: "Descreva a ideia",
          text: "Uma ou duas frases: sobre o que é a música, o clima, quem canta, onde e quando. Para um instrumental: o gênero, os instrumentos e o clima."
        },
        {
          title: "Escolha o tipo e o motor",
          text: "Música com vocais, instrumental ou som, depois ACE-Step, YuE2 ou Stable Audio 3. Não dá para escolher um motor que não faz esse tipo; um som é sempre do Stable Audio."
        },
        {
          title: "Deixe o assistente escrever",
          text: "Clique em Escrever a letra e o estilo (Escrever o estilo para um instrumental do ACE-Step, Escrever a descrição para um som e para o Stable Audio): o assistente escreve o prompt logo abaixo da frase e mostra a etapa, a porcentagem e o texto conforme ele cresce. Você pode parar. Sem o assistente, um som pula esta etapa: o botão abre o formulário do Stable Audio com a frase."
        },
        {
          title: "Edite o prompt",
          text: "As tags, a letra, o andamento, o tom e a duração podem ser mudados direto nos campos."
        },
        {
          title: "Gerar",
          text: "Gerar coloca as variantes na fila do motor, que o inicia quando chega a vez delas, e abre Criar: as variantes aparecem na lista da sessão, com o nome da ideia."
        }
      ],
      after: [
        "Outra variante escreve o prompt de novo a partir da mesma ideia.",
        "Abrir no formulário coloca o prompt no formulário do motor na página Criar, com todas as configurações dele.",
        "A ideia e o prompt ficam quando você sai da página ou a recarrega. Depois de Gerar, são limpos para a próxima ideia; Redefinir os limpa à mão.",
        "Na página Criar, a mesma ideia fica na linha da ideia acima do formulário do YuE2 e acima de Letra própria do ACE-Step: Escrever a letra e o estilo coloca tudo direto no formulário, e Voltar ao que era restaura o formulário. Onde o próprio formulário pede uma descrição (A partir de uma descrição do ACE-Step, Stable Audio), o botão ✦ fica no canto do campo e escreve a partir do que há nele."
      ]
    }
  },
  home: {
    composeHere: "O assistente escreve a letra e o estilo para o motor escolhido; você pode editá-los antes de gerar",
    composeSound: "O assistente escreve uma descrição do som com a duração, e o Stable Audio o cria",
    guide: "Como funciona"
  },
  create: {
    menu: {
      seed: "seed"
    },
    stage: {
      starting: "Iniciando o {name}",
      loadingModel: "Carregando o modelo",
      loadingLora: "Carregando a LoRA",
      saving: "Salvando",
      firstStart: "A primeira inicialização leva até alguns minutos",
      lastTook: "o último take levou {time}"
    },
    errors: {
      showRaw: "O que o motor disse",
      hideRaw: "Ocultar o texto do motor",
      toModels: "Abrir Modelos",
      smartAppControl: {
        title: "O Windows não deixou o motor iniciar",
        advice: "O Windows bloqueou um arquivo não assinado do motor (erro 4551). Geralmente é o Controle Inteligente de Aplicativos (Smart App Control). O motor só consegue iniciar com ele desativado: Segurança do Windows > Controle de aplicativos e navegador."
      },
      outOfMemory: {
        title: "Memória da placa de vídeo insuficiente",
        advice: "Feche outros programas que usam a placa de vídeo e tente de novo: menos takes, uma duração menor ou a qualidade Rascunho."
      },
      notInstalled: {
        title: "O {engine} não está instalado",
        advice: "Você pode instalá-lo na página Modelos."
      },
      adapterMissing: {
        title: "O adaptador de instrumental não está instalado",
        advice: "Instale-o na página Modelos ou escolha Com vocal."
      },
      weightsMissing: {
        title: "O modelo do Stable Audio 3 não foi baixado",
        advice: "Baixe-o na página Modelos."
      },
      startTimeout: {
        title: "O motor não iniciou a tempo",
        advice: "Tente de novo. Se acontecer outra vez, envie o texto de “O que o motor disse” junto com o seu relato do erro."
      },
      startFailed: {
        title: "O motor não iniciou",
        advice: "Tente de novo. Se acontecer outra vez, envie o texto de “O que o motor disse” junto com o seu relato do erro."
      },
      startCancelled: {
        title: "A inicialização do motor foi interrompida",
        advice: "O take não foi feito. Você pode criá-lo de novo."
      },
      engineStopped: {
        title: "O motor parou",
        advice: "Ele foi parado ou se fechou sozinho. Tente de novo: o motor inicia do zero."
      },
      engineRestarted: {
        title: "O motor reiniciou e o take foi perdido",
        advice: "Tente de novo."
      },
      noAudio: {
        title: "O motor não devolveu som",
        advice: "Tente de novo."
      },
      loraFailed: {
        title: "A LoRA não carregou",
        advice: "Tente de novo ou crie sem a LoRA."
      },
      tooLongToContinue: {
        title: "A música é longa demais para continuar",
        advice: "Um take mais curto pode ser continuado."
      },
      cannotContinue: {
        title: "Este take não pode ser continuado",
        advice: "O que o motor precisa para continuar uma música não foi guardado para ele. Faça um take novo e continue esse."
      },
      trackGone: {
        title: "O take a continuar foi excluído",
        advice: "Escolha outro take para continuar."
      },
      internal: {
        title: "Um erro dentro do Remiqora",
        advice: "Tente de novo. Se acontecer outra vez, envie o texto de “O que o motor disse” junto com o seu relato do erro."
      },
      unknown: {
        title: "O motor informou um erro",
        advice: "Tente de novo."
      }
    },
    savedHint: {
      text: "O take já está na Biblioteca: tudo o que você faz é salvo sozinho. A estrela o adiciona aos Favoritos.",
      close: "Ocultar esta dica"
    },
    emptyHint: "Preencha o formulário e aperte o botão grande embaixo dele. Se o motor não estiver em execução, ele inicia sozinho; a primeira inicialização leva até alguns minutos.",
    failed: "Não deu certo. Aperte “Repetir com estas configurações” e depois o botão grande embaixo do formulário.",
    idea: {
      writeStyle: "Escrever o estilo"
    }
  },
  header: {
    guide: {
      nextTitle: "O que fazer depois",
      glossaryTitle: "Palavras que você vai encontrar aqui",
      lead: "O Remiqora é um estúdio de música com IA que roda inteiro neste computador. A seguir: primeiro como fazer a sua primeira música, depois onde fica cada coisa.",
      map: {
        ace: "Músicas e instrumentais rápidos a partir de uma descrição ou da sua própria letra; com uma Música de referência também cover, trecho repintado, parte adicionada ou extraída e composição concluída.",
        idea: "O jeito mais simples de começar, na própria página inicial: uma frase e Escrever a letra e o estilo, e um modelo de linguagem local escreve o prompt para o motor. Edite e gere a faixa."
      },
      gpu: [
        "Os motores não cabem juntos na GPU, então só um roda por vez. Um motor é escolhido na página Criar e iniciado pelo botão principal do seu formulário: enquanto ele está parado, o botão diz “Iniciar … e criar”. O que está rodando é parado.",
        "O primeiro início leva alguns minutos enquanto o modelo carrega na memória de vídeo. O botão de status no cabeçalho mostra o motor na GPU e quanto da memória de vídeo está cheia; um clique mostra quem ocupa quanta, o botão Descarregar e o caminho para Modelos.",
        "Descarregar interrompe uma geração ou um treino em andamento, então o botão pergunta antes."
      ],
      steps: [
        {
          title: "Escolha um motor",
          text: "Abra Criar: os motores ficam à esquerda, YuE2, ACE-Step e Stable Audio. Para uma primeira música com vocal, escolha o YuE2. Enquanto ele está parado, o botão principal do formulário diz “Iniciar YuE2-3B e criar”: ele inicia o motor sozinho. A primeira inicialização leva alguns minutos."
        },
        {
          title: "Descreva a música",
          text: "Digite a letra e o estilo no formulário. Ou escreva a ideia em uma frase na linha acima do formulário e aperte “Escrever a letra e o estilo”: o assistente preenche os campos. Escolha a duração e quantos takes, e aperte o botão principal."
        },
        {
          title: "Ouça os takes",
          text: "Os takes aparecem na sessão ao lado do formulário (embaixo dele no celular). Enquanto você espera, a linha do take mostra o que está acontecendo: primeiro o motor iniciando, depois a música sendo feita. Tudo o que é feito é salvo sozinho na biblioteca."
        },
        {
          title: "Separe em stems",
          text: "Vocais, bateria, baixo e outros com um clique: Separar em stems no menu de um take, a aba Stems e notas na biblioteca, ou direto no editor."
        },
        {
          title: "Monte no editor",
          text: "Distribua os stems nas faixas, adicione partes com o arranjador de IA, ajuste os efeitos."
        },
        {
          title: "Exporte",
          text: "Faça a mixagem em WAV ou MP3, ou exporte as faixas com um projeto do Reaper ou DAWproject."
        }
      ],
      tips: [
        "Não sabe como descrever um estilo? Comece pela página inicial: descreva a música em uma frase, o assistente escreve o prompt e você o edita.",
        "Quase, mas não exatamente? Refazer uma seção costuma ser mais rápido do que gerar de novo.",
        "A Música de referência para um cover ou uma parte nova pode vir direto da biblioteca.",
        "Cada seção tem seu próprio botão de ajuda; o editor também tem uma folha de atalhos separada.",
        "O editor não salva automaticamente: clique em Salvar antes de sair da página; se esquecer, o editor pergunta."
      ],
      glossary: [
        {
          word: "Motor",
          text: "um modelo que faz o áudio: YuE2-3B, ACE-Step 1.5 ou Stable Audio 3. Só um motor roda na GPU por vez."
        },
        {
          word: "Take",
          text: "uma variante de uma música a partir de um aperto do botão principal do formulário. Peça vários takes de uma vez e fique com o melhor."
        },
        {
          word: "Stems",
          text: "as partes separadas de uma faixa: vocais, bateria, baixo e outros."
        },
        {
          word: "Seed",
          text: "o número de onde parte o acaso. A mesma seed com as mesmas configurações quase repete um take; o dado ao lado dá uma nova a cada take."
        },
        {
          word: "Prompt",
          text: "o texto para o motor: o estilo, tags, a letra ou a descrição de um som. Escreva você mesmo ou deixe o assistente fazer."
        },
        {
          word: "LoRA",
          text: "um pequeno complemento do ACE-Step, treinado com as suas próprias faixas para soar no estilo delas."
        },
        {
          word: "MIDI",
          text: "notas sem som que os programas de música entendem. O Remiqora transforma uma faixa ou um stem em MIDI."
        },
        {
          word: "ABC",
          text: "notas escritas como texto simples. O YuE2 e o SheetSage2 guardam a melodia assim; cole-a em Notas com “Colar ABC”."
        },
        {
          word: "DAW",
          text: "um programa para gravar e mixar música, como Reaper, Cubase ou Bitwig. O editor exporta as faixas para ele."
        }
      ]
    },
    helpSections: {
      ace: {
        text: "O formulário tem dois modos. A partir de uma descrição: descreva a música com palavras simples e o modelo escreve a letra e o estilo. Letra própria: letra com marcadores [Verse] / [Chorus] e o estilo como tags; a caixa Sem vocal acima da letra faz um instrumental. Embaixo do formulário ficam o botão Música de referência (Cover, Repintar trecho, Extrair parte, Adicionar parte, Concluir composição), a Duração e, quando há vários modelos, o modelo; ao lado do botão principal, 1, 2 ou 4 takes. As Configurações guardam a seed, Fazer uma capa e o ajuste fino: Simples (andamento, modo, formato e a LoRA) ou Manual (todos os parâmetros, a força da LoRA e a lista das suas LoRAs)."
      },
      yue: {
        text: "O YuE2-3B escreve uma música inteira, com vocal ou como instrumental. O formulário reúne a letra, o estilo e dois botões: Melodia e Duração. A Melodia tem três caminhos: O YuE2 compõe, a música logo de uma vez, em que a caixa Pensar antes a melodia e os acordes dá um resultado melhor, mas demora um pouco mais; O YuE2 escreve, eu ajusto, primeiro as notas, para ouvir e ajustar antes que a música seja cantada sobre elas; Minha, as suas próprias notas: De uma música (do disco ou da biblioteca, o SheetSage2 transcreve a melodia), MIDI, Colar ABC ou Desenhar. Quando as notas têm acordes, aparece a caixa Cantar com os acordes das notas. As Configurações guardam a qualidade, a seed, Fazer uma capa e os Ajustes de desempenho; em Manual, no grupo Melodia, a linha Plano define o plano diretamente."
      },
      sa3: {
        text: "O Stable Audio 3 faz música instrumental e efeitos sonoros em segundos, sem vocal. Escolha Música ou Som e preencha a Descrição como faria uma biblioteca de samples: gênero, instrumentos, clima, andamento, ou a fonte de um som e como ele é produzido. O inglês funciona melhor; Escrever a descrição, no canto do campo, reescreve o texto a partir de qualquer idioma. Embaixo dela você pode acrescentar O que evitar. Abaixo ficam o botão Música de referência (Cover, Repintar um trecho, Continuar), a Duração e o modelo; ao lado do botão principal, 1, 2 ou 4 takes. O mesmo motor atende o arranjador de IA e os Samples do editor, onde repinta, continua e faz cover ouvindo o áudio dos dois lados do trecho. Os pesos principais são restritos: aceite a licença no Hugging Face, salve o seu token e baixe um modelo em Modelos e configurações."
      },
      notes: {
        text: "Notas é a área de trabalho do YuE2: o botão Notas abaixo do YuE2 na barra Criar; ele abre à direita no lugar da sessão. Mostra e edita a melodia da música, com a letra embaixo das notas. Desenhe as notas, toque-as no piano, transcreva-as de uma faixa pronta (De uma música…, SheetSage2), carregue um arquivo MIDI ou cole ABC. As edições vão direto para o formulário do YuE2, e o próximo take é cantado sobre elas."
      },
      covers: {
        text: "Uma capa é desenhada neste computador pelo modelo Z-Image Turbo. Marque Fazer uma capa nas Configurações do formulário e uma capa para todos os takes aparece depois da música; ou faça-a depois com o botão no cartão de uma faixa na biblioteca, também para várias faixas selecionadas de uma vez. Projetar a capa muda a descrição da imagem e adiciona uma legenda com o título. O modelo de capas é instalado à parte: veja Modelos e configurações."
      },
      idea: {
        text: "Na página inicial, descreva uma música, um instrumental ou um som em uma ou duas frases e escolha o motor; o idioma da letra e quem escreve o prompt ficam em Mais. Em Escrever a letra e o estilo (Escrever o estilo, para um instrumental do ACE-Step), o assistente de prompts, um modelo local Qwen3.5, escreve o prompt no formato do motor: tags de estilo, letra em seções, andamento e tom. Edite, gere, ou abra no formulário do motor. Para um som, o assistente escreve uma descrição para o Stable Audio; sem o modelo do assistente, a frase vai como está para o formulário dele. Na página Criar, a linha de ideia acima do formulário do YuE2 e acima de Letra própria do ACE-Step faz o mesmo, e no modo A partir de uma descrição do ACE-Step e no Stable Audio é o botão ✦ dentro do campo. O modelo e o dispositivo do assistente são definidos em Modelos e configurações."
      }
    }
  },
  aceGen: {
    styleHint: "o inglês funciona melhor",
    styleHintFull: "Tags separadas por vírgulas, melhor em inglês: o modelo as entende com mais precisão.",
    refFile: "Arquivo da música de referência",
    refAudio: "Música de referência",
    enterStyle: "Adicione um estilo: algumas tags separadas por vírgulas, por exemplo synthwave, female vocal, 80s.",
    manual: {
      refTitle: "Música de referência",
      noLmWithRef: "não é usado com uma música de referência",
      needRef: "com uma música de referência"
    },
    help: {
      lyrics: {
        intro: "Escreva ou cole a letra da música. Na visualização Blocos, cada parte da música é um bloco próprio. Adicione partes com os botões “+ Estrofe”, “+ Refrão”, “+ Ponte” e “+ Final” embaixo do texto e mude o nome de uma parte no menu do bloco.",
        sectionsTitle: "Para que serve cada parte",
        textTitle: "A visualização Texto",
        textIntro: "A visualização Texto mostra a mesma coisa como tags entre colchetes: cada tag fica na sua própria linha antes da sua parte. Aqui você também pode escrever tags que o menu não tem.",
        sections: [
          "A estrofe conta a história. Cada estrofe tem as suas próprias palavras.",
          "O refrão é a ideia principal da música. Ele volta várias vezes.",
          "A ponte muda o clima perto do fim. Normalmente há só uma.",
          "O final encerra a música.",
          "Introdução, pré-refrão e interlúdio estão no menu do bloco."
        ],
        tips: [
          "Repita o refrão palavra por palavra a cada vez: assim o modelo mantém uma só melodia para ele ao longo da faixa.",
          "Linhas curtas (5–10 sílabas) se encaixam na melodia de forma mais previsível que as longas. Divida uma linha longa em duas.",
          "Ajuste a quantidade de texto à duração: 2 minutos costumam bastar para 2 estrofes e 2 refrões; para 3 minutos ou mais, acrescente uma ponte. Um texto longo demais para uma duração curta é “espremido” pelo modelo.",
          "Para uma faixa totalmente instrumental, marque «Sem vocal» em vez de escrever uma letra que seja só [Interlude]: é mais confiável.",
          "A pontuação (vírgulas, reticências) afeta o fraseado e as pausas do vocal: use-a de propósito, não só pelas regras de ortografia."
        ]
      },
      remix: {
        title: "Música de referência",
        unavailable: "O conjunto de cenários disponíveis depende do modelo escolhido — as opções sem suporte no formulário ficam acinzentadas. Experimente outro modelo (com o botão Modelo na parte de baixo do formulário ou em Configurações) se precisar de um cenário específico. Envie a música de referência em um formato do qual o modelo consiga extrair o áudio (wav/mp3/flac) — arquivos muito longos (vários minutos) podem aumentar bastante o tempo de processamento.",
        params: [
          "<b>Força de preservação do original</b> (0–1): mais perto de 0 — o modelo quase ignora a música de referência e gera a partir do estilo quase do zero; mais perto de 1 — o resultado fica muito próximo da faixa de origem, soando como uma reescrita leve. Para um cover em um gênero bem diferente, use 0,3–0,5; para um remaster cuidadoso, 0,7–0,9.",
          "<b>Limites do trecho</b> (repintar) são contados em segundos desde o início da música de referência — o fim deve ser maior que o início e não passar da duração da faixa enviada; o resto da faixa permanece como no original, a emenda é feita automaticamente."
        ]
      }
    },
    assistNote: "Assim o ACE-Step inventa a letra sozinho, ao criar. O ✦ escreve a letra agora, em Letra própria, para você editar.",
    assistTitle: "O assistente escreve o estilo, a letra, o andamento e o tom a partir da descrição e os abre em Letra própria",
    simpleLabel: "Descreva a música"
  },
  yueGen: {
    shortSong: "A letra dá para cerca de {time}. Adicione linhas ou defina a duração.",
    shortSongLines: "A letra é curta, então a música será curta. Adicione linhas ou defina a duração.",
    shortSongLength: "Escolher uma duração",
    stylePlaceholder: "Portuguese, synthwave, female vocal, melancholic, 80s",
    styleHint: "em inglês, o idioma da música primeiro",
    styleHintFull: "Tags separadas por vírgulas, em inglês. A primeira tag é o idioma da música: English, Russian, Spanish…",
    styleNonLatin: "O {engine} entende tags de estilo em inglês. Se você não sabe como nomear o estilo, escreva a ideia em uma frase na linha acima do formulário: o assistente escolherá as tags.",
    enterStyle: "Adicione um estilo: algumas tags separadas por vírgulas, o idioma da música primeiro. Por exemplo: English, pop, female vocal.",
    qualityHints: {
      draft: "Para testar ideias: o som é um pouco mais simples, mas a placa de vídeo precisa de menos memória. Leva quase o mesmo tempo que o Normal.",
      normal: "Bom som no tempo de sempre. Serve para quase tudo.",
      final: "Para uma faixa pronta: som mais limpo, mais próximo do estilo; cada take é um pouco mais lento e a placa de vídeo precisa de mais memória. Faça 2–3 takes e fique com o melhor."
    },
    help: {
      lyrics: {
        intro: "Escreva ou cole a letra da música. Na visualização Blocos, cada parte da música é um bloco próprio. Adicione partes com os botões “+ Estrofe”, “+ Refrão”, “+ Ponte” e “+ Final” embaixo do texto e mude o nome de uma parte no menu do bloco.",
        sectionsTitle: "Para que serve cada parte",
        textTitle: "A visualização Texto",
        textIntro: "A visualização Texto mostra a mesma coisa como tags entre colchetes: cada tag fica na sua própria linha antes da sua parte.",
        sections: [
          "A estrofe conta a história. Cada estrofe tem as suas próprias palavras.",
          "O refrão é a ideia principal da música. Ele volta várias vezes.",
          "A ponte muda o clima perto do fim. Normalmente há só uma.",
          "O final encerra a música.",
          "Introdução e pré-refrão estão no menu do bloco."
        ],
        tips: [
          "Repita o refrão palavra por palavra a cada vez: assim o YuE2 mantém uma só melodia para ele.",
          "Linhas curtas se encaixam na melodia melhor que as longas. Divida uma linha longa em duas.",
          "Se a música é cantada sobre as suas notas, o ritmo das linhas deve combinar mais ou menos com as notas: uma nota para cada sílaba. Do contrário, o YuE2 precisa esticar ou comprimir as palavras para caber na melodia."
        ]
      }
    }
  },
  sa3Gen: {
    assistNote: "Qualquer idioma serve: o ✦ reescreve em inglês, do jeito que o Stable Audio entende melhor.",
    promptHint: "O inglês funciona melhor; Escrever a descrição reescreve o texto a partir de qualquer idioma. Diga o gênero, os instrumentos, o clima e o andamento; para um som, a fonte dele, como ele acontece e o ambiente.",
    lengthFromRef: "A duração é definida pela música de referência:",
    manual: {
      textOnly: "somente sem música de referência",
      fromRef: "definido pela música de referência"
    },
    ref: {
      toggle: "Música de referência",
      needRef: "Escolha primeiro uma música de referência.",
      help: {
        title: "Música de referência"
      }
    }
  }
}
