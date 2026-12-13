// New and changed strings for the engine forms: Reference pill, Fine tuning, start line, help texts (machine-translated from en); merged last, key by key.
export default {
  "create": {
    "startsLine": "O primeiro take após a inicialização demora mais.",
    "startsLineOther": "{other} é parado; o primeiro take demora mais."
  },
  "sa3Gen": {
    "lengthByRef": "da faixa",
    "descLabel": "Descrição",
    "englishBest": "O inglês funciona melhor",
    "negativeHide": "Ocultar o campo O que evitar",
    "negativeOff": "Sem efeito agora: funciona quando Proximidade da descrição em Ajustes não é 1.",
    "tuningTitle": "Ajuste fino",
    "qualityHint": "Passos de desenho: quanto mais, mais demora um take.",
    "ref": {
      "pill": "Referência",
      "pillNone": "nenhuma",
      "pillEmpty": "não escolhida"
    }
  },
  "aceGen": {
    "modeOwn": "Letra própria",
    "modelNote": "O Turbo usa 8 passos. Os outros modelos demoram mais; tirar ou adicionar uma parte não funciona em todos, e as tarefas que um modelo não faz ficam esmaecidas em Referência.",
    "noLmBaseNote": "Base e SFT dependem desse modelo para vocais limpos: neste modo a voz pode soar ruidosa e distante. Para vocais, mude para Letra própria e escreva a letra, ou escolha o Turbo.",
    "refPill": "Referência",
    "refPillNone": "nenhuma",
    "lengthOwn": "Sua duração própria agora: {v}. Ela é definida pelo controle deslizante em Ajustes, em Manual.",
    "tuningTitle": "Ajuste fino",
    "help": {
      "style": {
        "tips": [
          "O ideal são 5–9 tags: com menos, o modelo preenche as lacunas por conta própria e o resultado fica menos previsível; com mais, as tags começam a brigar entre si.",
          "Coloque primeiro o gênero e o clima: eles moldam o caráter geral da faixa mais do que as outras tags.",
          "Não misture tags contraditórias numa mesma categoria (por ex. «agressivo» e «sonhador» ao mesmo tempo): o modelo vai ignorar uma ou o resultado vai ficar confuso.",
          "É melhor escrever as tags em inglês: os dados de treino são em sua maioria em inglês, então a precisão é maior, mesmo que a letra seja em russo.",
          "Um andamento definido em Ajustes (em Simples, ou como número exato em Manual) é mais confiável do que uma tag de texto como “120 bpm” no estilo: use-o quando o andamento importar."
        ]
      },
      "remix": {
        "unavailable": "O conjunto de cenários disponíveis depende do modelo escolhido: as opções sem suporte ficam esmaecidas no formulário. Tente outro modelo (com o botão Modelo no fim do formulário ou em Ajustes) se precisar de um cenário específico. Envie o arquivo de referência em um formato do qual o modelo consiga extrair áudio (wav/mp3/flac): arquivos muito longos (vários minutos) podem aumentar bastante o tempo de processamento."
      },
      "advanced": {
        "rows": [
          {
            "param": "Simples e Manual",
            "what": "Simples tem poucas escolhas claras: passos de decodificação (não no Turbo), duração, andamento (lento 80, médio 110, rápido 140), modo (maior ou menor) e formato. Manual tem todos os parâmetros em grupos, e o console mostra todos de uma vez."
          },
          {
            "param": "Formato",
            "what": "O formato do arquivo de saída. O mp3 é mais compacto e basta para ouvir; wav e flac não têm perdas, mas são de 5 a 10 vezes maiores."
          },
          {
            "param": "Andamento, tom, fórmula de compasso",
            "what": "Parâmetros musicais explícitos. Deixados em auto, o modelo os tira do texto de estilo; defina-os à mão só quando a precisão importar (para misturar com outras faixas, por exemplo). A fórmula de compasso é 2/4, 3/4, 4/4 ou 6/8. A partir de uma descrição, o modelo os escolhe sozinho: um andamento ou tom definido aqui vai para ele como um desejo, e a fórmula de compasso fica com ele."
          },
          {
            "param": "Idioma do vocal",
            "what": "O idioma em que o vocal é cantado. Em auto, ele vem da letra, o que pode falhar com letras curtas ou ambíguas: defina-o se o vocal sair no idioma errado. Um idioma escolhido à mão é mantido, o modelo de linguagem não o substitui."
          },
          {
            "param": "Passos de decodificação",
            "what": "O número de passos de difusão. Mais pode dar um áudio mais limpo, mas uma geração mais lenta; a partir de certo ponto o ganho quase não se ouve. O Turbo aceita de 1 a 8 (8 por padrão), os modelos SFT 50, os modelos base 32. Em Simples, Mais dobra o número habitual."
          },
          {
            "param": "Proximidade do estilo",
            "what": "A escala de orientação: com que rigor o modelo segue sua descrição. Mais alta segue as tags de estilo com mais precisão, mas valores muito altos deixam o som áspero e cheio de artefatos; mais baixa é mais natural, porém menos previsível. O Turbo não a usa. O padrão é 7, uma faixa razoável costuma ser de 3 a 12."
          },
          {
            "param": "Seed",
            "what": "A primeira linha de Ajustes. Com o dado pressionado, cada take recebe uma nova seed aleatória. Um número com as demais configurações iguais repete quase o mesmo resultado: útil para trocar uma tag de estilo e comparar."
          },
          {
            "param": "Modelo",
            "what": "O Turbo é mais rápido com alguma perda de qualidade e não faz todas as tarefas de Referência; base e SFT são mais lentos, mas mais precisos e flexíveis. O modelo é escolhido com o botão Modelo no fim do formulário ou em Manual."
          },
          {
            "param": "LoRA",
            "what": "Um complemento ajustado sobre o modelo, para um timbre de voz ou subgênero específico, por exemplo. A intensidade dele (de 0 a 1) define quanto ele afeta o resultado: 1 é o efeito completo que o autor do adaptador pretendia, menos o mistura com mais suavidade. Os adaptadores são adicionados em Meus LoRAs, em Manual, com um nome e uma pasta."
          }
        ]
      }
    }
  }
}
