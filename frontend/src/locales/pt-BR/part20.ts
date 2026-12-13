// YuE2 melody ways, sing-again flows and the library picker (machine-translated from en); merged last, key by key.
export default {
  "yueGen": {
    "melody": {
      "byYue": "O YuE2 compõe",
      "byYueHint": "A música já pronta, o YuE2 inventa a melodia sozinho",
      "byYueKept": "A música já pronta, o YuE2 inventa a melodia sozinho. As notas ficam no formulário",
      "writeTitle": "O YuE2 escreve, eu ajusto",
      "writeHint": "Primeiro as notas: em um minuto você pode ouvi-las e ajustá-las, e só depois a música é cantada sobre elas",
      "mineLead": "O YuE2 canta a sua melodia",
      "writing": "O YuE2 está escrevendo as notas…",
      "yueNotes": "Notas do YuE2",
      "replaceConfirm": "Substitui as notas do formulário. Clique de novo",
      "writeAgain": "Escrever de novo",
      "writtenStatus": "As notas estão prontas: ouça, ajuste e clique em “{button}”",
      "fromFile": "Arquivo do disco",
      "fromLibrary": "Faixa da biblioteca"
    },
    "help": {
      "melody": {
        "waysTitle": "Três caminhos",
        "ways": [
          "O YuE2 compõe: a música já pronta, o YuE2 inventa a melodia sozinho.",
          "O YuE2 escreve, eu ajusto: primeiro só as notas. Elas abrem ao lado do formulário, você pode ouvi-las e ajustá-las, e Criar música canta sobre elas. Escrever de novo dá outras notas, Voltar ao que estava traz as anteriores.",
          "Minha: notas de uma música (um arquivo do disco ou uma faixa da biblioteca), de MIDI ou ABC, tocadas ou desenhadas por você."
        ],
        "lead": "Você pode deixar a melodia com o YuE2, receber as notas dele primeiro e ajustá-las, ou dar a sua. A melodia própria fica guardada na partitura ABC: notas escritas como texto. A partir de uma partitura no formato que o app escreve, a música sai no mesmo tom, com as mesmas notas cantadas e a mesma duração: em nosso teste as notas bateram em 93–99 %.",
        "sources": [
          "De uma música: um arquivo do disco ou uma faixa da biblioteca (um vocal separado também serve); o SheetSage2 anota a melodia e os acordes. Uma música com vocal claro funciona melhor.",
          "Importar MIDI — a parte mais aguda vira a melodia, os outros canais o acompanhamento e os acordes, e o tom é encontrado sozinho. Mantenha a melodia vocal em uma faixa própria.",
          "Piano — escolha uma duração e pressione teclas (abaixo, à esquerda do roll, ou num teclado MIDI): as notas vão uma após a outra.",
          "De uma faixa criada: Para MIDI no menu de um take, ou a aba Stems e notas na biblioteca, e depois Para uma partitura do YuE2. O vocal vira a melodia, o baixo e o resto o acompanhamento."
        ]
      }
    }
  },
  "score": {
    "empty": {
      "fromLibrary": "Da biblioteca"
    }
  },
  "library": {
    "pickTitle": "Faixa da biblioteca",
    "pick": "Escolher"
  },
  "create": {
    "menu": {
      "resingMelody": "Mudar a melodia e cantar de novo",
      "resingStyle": "Mesmas notas, outro estilo",
      "noNotes": "Este take não tem notas"
    },
    "resing": {
      "banner": "As notas do take {n} estão abertas, a letra e o estilo voltaram ao formulário",
      "action": "Cantar de novo",
      "cancel": "Cancelar",
      "styleLine": "As notas e a letra do take {n} estão no formulário, escreva um novo estilo"
    }
  }
}
