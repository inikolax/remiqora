// YuE2 melody ways, sing-again flows and the library picker (machine-translated from en); merged last, key by key.
export default {
  "yueGen": {
    "melody": {
      "byYue": "YuE2가 작곡",
      "byYueHint": "바로 곡을 만듭니다. 멜로디는 YuE2가 직접 짭니다",
      "byYueKept": "바로 곡을 만듭니다. 멜로디는 YuE2가 직접 짭니다. 악보는 폼에 그대로 남습니다",
      "writeTitle": "YuE2가 쓰고 내가 고침",
      "writeHint": "악보부터: 잠시 뒤에 들어 보고 고칠 수 있고, 그다음에 그 악보로 노래합니다",
      "mineLead": "YuE2가 내 멜로디를 부릅니다",
      "writing": "YuE2가 악보를 쓰는 중…",
      "yueNotes": "YuE2 악보",
      "replaceConfirm": "폼의 악보를 바꿉니다. 한 번 더 클릭하세요",
      "writeAgain": "새로 쓰기",
      "writtenStatus": "악보가 준비되었습니다. 들어 보고 고친 뒤 “{button}”를 누르세요",
      "fromFile": "디스크의 파일",
      "fromLibrary": "라이브러리의 트랙"
    },
    "help": {
      "melody": {
        "waysTitle": "세 가지 방법",
        "ways": [
          "YuE2가 작곡: 바로 곡을 만듭니다. 멜로디는 YuE2가 직접 짭니다.",
          "YuE2가 쓰고 내가 고침: 먼저 악보만 나옵니다. 폼 옆에 열리며, 들어 보고 고친 뒤 “음악 만들기”로 노래하게 합니다. 새로 쓰기는 다른 악보를 주고, 이전 내용으로 되돌리기는 앞의 악보를 되돌립니다.",
          "내 것: 곡(디스크의 파일 또는 라이브러리 트랙), MIDI, ABC에서 가져오거나 직접 연주하거나 그린 악보."
        ],
        "lead": "멜로디를 YuE2에 맡기거나, 먼저 악보만 받아 고치거나, 내 멜로디를 줄 수 있습니다. 내 멜로디는 ABC 악보에 들어 있으며, 음표를 텍스트로 쓴 것입니다. 앱이 쓰는 형식의 악보로 만들면 곡이 같은 조성, 같은 음, 같은 길이로 나옵니다. 우리 테스트에서는 음이 93~99% 일치했습니다.",
        "sources": [
          "곡에서: 디스크의 파일이나 라이브러리 트랙(보컬 스템도 가능)을 고르면 SheetSage2가 멜로디와 코드를 적어 줍니다. 보컬이 뚜렷한 곡이 가장 좋습니다.",
          "MIDI 불러오기 — 가장 높은 파트가 멜로디가 되고 나머지 채널은 반주와 코드가 되며, 조성은 자동으로 찾습니다. 보컬 멜로디는 별도 트랙에 두세요.",
          "피아노 — 길이를 고르고 건반(아래, 롤 왼쪽, 또는 MIDI 키보드)을 누르세요. 음표가 차례로 이어집니다.",
          "트랙에서: 테이크 메뉴의 MIDI로, 또는 라이브러리의 스템과 음표 탭, 그다음 YuE2 악보로. 보컬은 멜로디가 되고 베이스와 나머지는 반주가 됩니다."
        ]
      }
    }
  },
  "score": {
    "empty": {
      "fromLibrary": "라이브러리에서"
    }
  },
  "library": {
    "pickTitle": "라이브러리의 트랙",
    "pick": "선택"
  },
  "create": {
    "menu": {
      "resingMelody": "멜로디를 바꿔 다시 부르기",
      "resingStyle": "같은 악보, 다른 스타일",
      "noNotes": "이 테이크에는 악보가 없습니다"
    },
    "resing": {
      "banner": "테이크 {n}의 악보를 열었고, 가사와 스타일은 폼에 돌아와 있습니다",
      "action": "다시 부르기",
      "cancel": "취소",
      "styleLine": "테이크 {n}의 악보와 가사가 폼에 있습니다. 새 스타일을 입력하세요"
    }
  }
}
