// Machine-translated (pt-BR). Strings added with the two melody boxes (Think the melody first / Sing with the chords) and the
// changed texts of the melody plan; the arrays are repeated whole because mergeParts replaces arrays.
export default {
  yueGen: {
    manual: {
      groups: {
        melody: {
          title: "Melodia",
          sub: "como o modelo segue a melodia"
        },
        score: {
          sub: "como o YuE2 escreve as notas ele mesmo"
        }
      },
      params: {
        cot: "Plano"
      },
      planAuto: "Auto",
      planAutoHint: "Auto: agora “{plan}”, porque {reason}",
      planWhy: {
        chords: "a música é cantada sobre notas com acordes",
        chordsOff: "a música é cantada sobre notas, com os acordes desligados",
        noChords: "as notas não têm acordes",
        yue: "o YuE2 compõe sozinho",
        think: "o YuE2 pensa a melodia antes"
      },
      planInstrumental: "Um instrumental é sempre feito com “Melodia e acordes”"
    },
    melody: {
      think: "Pensar antes a melodia e os acordes",
      thinkHint: "Melhor, um pouco mais lento",
      writesBoth: "Escreve a melodia e os acordes",
      singChords: "Cantar com os acordes das notas",
      singChordsOn: "Os acordes das notas vão para o acompanhamento",
      singChordsOff: "O YuE2 inventa o acompanhamento",
      noChords: "As notas não têm acordes: o YuE2 inventa o acompanhamento",
      planManual: "Definido à mão em Ajustes de desempenho: “{plan}”",
      planAuto: "Voltar para “Auto”"
    },
    help: {
      cot: {
        lead: "O plano é o que o YuE2 escreve antes do som: a melodia e, com ela, os acordes. Normalmente o formulário o escolhe por você a partir de duas perguntas do painel Melodia: “Pensar antes a melodia e os acordes”, quando o YuE2 compõe sozinho, e “Cantar com os acordes das notas”, quando o formulário tem notas. Para definir o plano você mesmo, use a linha “Plano” em Ajustes → Ajustes de desempenho → Manual; por padrão ela fica em Auto.",
        whereHeader: "Como obter",
        offWhere: "O YuE2 inventa, com “Pensar antes a melodia e os acordes” desligado.",
        melodyWhere: "Notas no formulário com “Cantar com os acordes das notas” desligado (ou notas sem acordes). Sem notas, só pela linha “Plano” em Manual.",
        fullWhere: "O YuE2 inventa com “Pensar antes a melodia e os acordes” ligado, ou notas com acordes e “Cantar com os acordes das notas” ligado. Sempre em um instrumental."
      },
      advanced: {
        fieldsLead: "Sob cada campo há uma escala de valores típicos: a marca de cima é o padrão para o áudio, a de baixo o da partitura (só quando o YuE2 escreve as notas ele mesmo antes da música: com “Pensar antes a melodia e os acordes” ligado, ou em “O YuE2 escreve, eu ajusto”). Uma partitura pede rigor, o áudio pede vida, daí os padrões diferentes.",
        fixes: [
          {
            id: "cutoff",
            problem: "A faixa corta antes de a letra acabar",
            fix: "Não mais que: 12000 tokens, um teto de duração de cerca de 8 minutos em vez de 6."
          },
          {
            id: "offbrief",
            problem: "O som não combina com as tags",
            fix: "Proximidade do estilo: 1.2, para o modelo seguir a descrição com mais rigor. Se isso não ajudar, o problema são as próprias tags."
          },
          {
            id: "loop",
            problem: "Uma frase fica em loop sem parar",
            fix: "Penalidade de repetição 1.3 e Memória de repetição 80: uma penalidade maior para repetições e uma memória mais longa delas."
          },
          {
            id: "offkey",
            problem: "Notas desafinadas, falhas na voz, ruído",
            fix: "Ousadia 0.85 e 32 passos de decodificação: menos ousadia, mais passadas desenhando o áudio."
          },
          {
            id: "melody",
            problem: "A melodia é incoerente",
            fix: "Se o YuE2 compõe sem plano, “Pensar antes a melodia e os acordes” liga, e Partitura vai para Mais cuidadosa (Ousadia da partitura 0.55), então a partitura é escrita com mais cautela. Ou pegue uma melodia de uma música (Melodia, depois Minha): aí o YuE2 canta sobre notas prontas."
          },
          {
            id: "same",
            problem: "Todos os takes soam parecidos",
            fix: "Liga a seed aleatória. Se não bastar, Ousadia 1.1."
          },
          {
            id: "final",
            problem: "Quero o render final",
            fix: "Qualidade: Final, o modelo bf16 (quando baixado), 32 passos e proximidade do estilo 1.2. Faça 2–3 takes e fique com o melhor."
          }
        ]
      },
      style: {
        tips: [
          "O ideal são 5–8 tags: com mais, começam a brigar; com menos, o resultado fica menos previsível.",
          "Escreva as tags em inglês, mas comece pelo idioma da música (Russian, English, Spanish…): os exemplos do próprio motor fazem isso, e os fluxos de ideia o adicionam por você.",
          "Quando a música é cantada sobre notas, o estilo ainda importa: ele define o timbre e o arranjo, enquanto a melodia vem da partitura ABC."
        ]
      },
      lyrics: {
        tips: [
          "Quando a música é cantada sobre notas, o ritmo dos versos deve combinar mais ou menos com a partitura ABC (sílabas por compasso); senão o modelo precisa esticar ou espremer as palavras para caberem na melodia.",
          "Versos curtos se encaixam na melodia de forma mais previsível do que os longos.",
          "Repita o refrão palavra por palavra em cada [Chorus]: isso mantém a mesma linha melódica nele ao longo da faixa."
        ]
      },
      melody: {
        tips: [
          "Uma nota por sílaba: um verso de 8 sílabas precisa de cerca de 8 notas.",
          "A música dura o que duram as notas: 8 compassos de 4/4 a 100 BPM são cerca de 20 segundos.",
          "“Cantar com os acordes das notas” (no painel Melodia e em Notas): ligada, o YuE2 pega das notas tanto a melodia quanto os acordes; desligada, ele mantém a sua melodia e inventa o acompanhamento.",
          "Um tom ou andamento no estilo não faz nada: eles vêm das notas.",
          "Edite o texto ABC à mão só se conhecer o formato: o modelo lê melhor o layout que o app escreve (vozes Vocal e Ins)."
        ]
      }
    },
    scoreGivenNote: "A música é cantada sobre as notas do formulário, então a amostragem da partitura não faz nada e não é enviada."
  },
  score: {
    chords: {
      sing: "Cantar com os acordes das notas",
      singOnTip: "Os acordes das notas vão para o acompanhamento",
      singOffTip: "O YuE2 inventa o acompanhamento",
      singLockedTip: "O plano está definido à mão no formulário: Ajustes, modo Manual, linha “Plano”. Para deixar esta caixa decidir, volte-o para Auto lá.",
      backToAuto: "Voltar para Auto",
      notSungHint: "O YuE2 não vai usar esses acordes agora e inventa o acompanhamento. A caixa “Cantar com os acordes das notas” os liga."
    }
  },
  notesHelp: {
    sections: {
      what: {
        choiceTitle: "Duas caixas no formulário",
        choice: [
          "<b>“Pensar antes a melodia e os acordes”</b> — em “O YuE2 compõe”, quando não há notas. Marcada: o YuE2 esboça primeiro uma melodia com acordes e canta sobre ela — qualidade melhor, um pouco mais lento. Desmarcada: a música logo de uma vez, o YuE2 inventa a melodia pelo caminho.",
          "<b>“Cantar com os acordes das notas”</b> — quando a música é cantada sobre notas, suas ou escritas pelo YuE2. Fica no painel Melodia do formulário e aqui, no fim da linha de acordes; é uma única caixa: desmarque aqui e ela fica desmarcada também no formulário. Marcada: os acordes das notas vão para o acompanhamento. Desmarcada: o YuE2 canta a sua melodia e inventa o acompanhamento. Se as notas não têm acordes, a caixa não aparece."
        ],
        expertTitle: "Para especialistas: os três planos de melodia",
        expertIntro: "Por trás das caixas está o “plano de melodia”. Você também pode escolhê-lo à mão: Ajustes, modo Manual, linha “Plano”. Por padrão ele fica em Auto, e aí as caixas escolhem o plano. Um plano escolhido à mão vale mais: as caixas continuam no lugar, mas não podem ser alteradas até você voltar a linha para Auto. O plano atual está marcado na tabela.",
        plans: [
          {
            name: "Sem plano",
            text: "Inventa a melodia e o acompanhamento sozinho e vai direto ao áudio.",
            when: "Quando não há notas e você só quer ouvir ideias: é “Pensar antes a melodia e os acordes” desmarcada. Não vale para notas: elas são sempre cantadas pelo menos com “Seguir uma melodia”."
          },
          {
            name: "Seguir uma melodia",
            text: "Canta a sua melodia e inventa o acompanhamento sozinho. Seus acordes não são usados.",
            when: "Quando você desenhou a voz e quer que o YuE2 invente o acompanhamento: é “Cantar com os acordes das notas” desmarcada."
          },
          {
            name: "Melodia e acordes",
            text: "Pega tanto a sua melodia quanto os seus acordes. Sem notas, primeiro escreve ele mesmo uma melodia com acordes.",
            when: "Quando você escolheu acordes e quer exatamente essa harmonia: é “Cantar com os acordes das notas” marcada (ou “Pensar antes a melodia e os acordes”, quando não há notas)."
          }
        ]
      },
      chords: {
        singNote: "Se o YuE2 usa os seus acordes depende da caixa “Cantar com os acordes das notas”, no fim da linha de acordes e no painel Melodia do formulário. Desmarcada, o modelo escolhe o acompanhamento, a linha de acordes fica esmaecida e os seus acordes viram só uma dica para você; ainda dá para editá-los."
      }
    }
  }
}
