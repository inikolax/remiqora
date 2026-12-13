// Machine-translated (ko). Short interface strings added with the Notes / Score editor work.
export default {
  "create": {
    "menu": {
      "groups": {
        "notes": "테이크의 음표"
      },
      "reuseTip": "테이크의 가사, 스타일, 설정이 폼으로 돌아옵니다. 음표는 그 음표에 맞춰 불렀을 때만 돌아옵니다(되돌리기로 취소할 수 있습니다)",
      "viewNotes": "음표 보기",
      "viewNotesTip": "테이크의 음표를 노트에서 보기 전용으로: 듣고 비교하세요",
      "singNotes": "이 음표로 부르기",
      "singNotesTip": "테이크의 가사와 스타일은 폼으로, 음표는 폼의 카드로 들어갑니다",
      "singNotesWith": "이 음표를 {engine}(으)로 부르기",
      "downloadNotes": "음표 다운로드",
      "notesBy": {
        "own": "내 음표대로",
        "yue": "YuE2가 작성",
        "ace": "ACE Music이 작성"
      },
      "midi": "소리를 MIDI로 인식",
      "midiHint": "테이크의 소리에서 — 음표에서가 아님"
    },
    "notes": {
      "byYueTip": "YuE2가 이 테이크의 음표를 작성했습니다. 메뉴의 “음표 보기”에서 볼 수 있습니다",
      "byTake": "음표대로 · 테이크 {n}에서",
      "byTakeAny": "테이크의 음표대로",
      "byTrack": "음표대로 · “{title}”",
      "byAce": "ACE Music 음표"
    }
  },
  "libraryPage": {
    "score": {
      "open": "음표 보기"
    }
  },
  "score": {
    "chips": {
      "tempoHintAce": "곡은 이 템포로 재생됩니다. ACE Music은 음표에서 가져옵니다.",
      "usualAce": "ACE Music의 음표에서는 일반적",
      "usualIntroBarsAce": "4–16마디",
      "meterFrom": "{n}마디부터 {meter}",
      "meterChanges": "곡 중간에 박자가 바뀝니다: {list}. 여기서 고르면 곡 전체에 적용됩니다. 한 마디부터 바꾸려면 마디 눈금자를 오른쪽 클릭하세요.",
      "meterFromHint": "곡 전체의 박자입니다. 한 마디부터 바꾸려면 마디 눈금자를 오른쪽 클릭하세요.",
      "other": "기타",
      "otherTitle": "다른 선법",
      "modes": {
        "major": "장조",
        "minor": "단조",
        "dorian": "도리안",
        "phrygian": "프리지안",
        "lydian": "리디안",
        "mixolydian": "믹솔리디안",
        "locrian": "로크리안"
      },
      "modeHints": {
        "dorian": "6음을 올린 단조: 재즈, 펑크, 켈틱",
        "phrygian": "2음을 내린 단조: 스페인풍, 어두운 메탈",
        "lydian": "4음을 올린 장조: 몽환적, 영화적",
        "mixolydian": "7음을 내린 장조: 록, 블루스, 포크",
        "locrian": "2음과 5음을 내린 단조: 긴장감, 드묾"
      }
    },
    "tools": {
      "snap": "음계",
      "triplet": "셋잇단음표",
      "triplets": "셋잇단음표",
      "tripletMark": "T",
      "tripletTip": "둘의 길이에 세 음"
    },
    "grid": {
      "keysHelp": "도구: V 선택, B 연필, E 지우개, C 나누기. 화살표로 선택한 음표를 이동합니다(위아래는 음계 단계, Ctrl: 반음, Shift: 한 옥타브 또는 한 마디), Q 격자에 맞춤, G 격자 맞춤 켜기/끄기, K 음계, Delete 삭제, Ctrl+D 복제, Ctrl+A 파트 전체 선택, Ctrl+Z 실행 취소, Space 재생."
    },
    "chords": {
      "hintAce": "{key}의 3화음"
    },
    "checks": {
      "titleFor": "{engine} 확인",
      "ace": {
        "basicsUnread": "ACE Music은 음표에서 가져오지 않습니다: {list}",
        "basicsUnreadSub": "조(선법은 그 장조 또는 단조로 취급), 숫자로 된 박자(4/4), Q:1/4=95 같은 템포를 읽습니다",
        "unread": {
          "key": "조",
          "meter": "박자",
          "tempo": "템포"
        },
        "chordsWarnSub": "ACE Music은 자체 음표에서 모든 마디에 코드를 하나씩 둡니다",
        "emptyVocalSub": "보컬 멜로디가 없습니다: 연필로 그리거나 “곡에서…”로 가져오세요",
        "sparseVocal": "가사의 음절보다 음표가 적습니다",
        "sparseVocalSub": "음표 {notes}개, 음절 {syllables}개. ACE Music은 자체 음표에서 음절당 대략 음표 하나를 씁니다: 나머지 멜로디를 그리거나 “곡에서…”를 사용하세요",
        "insOkSub": "ACE Music은 자체 음표에서 악기가 보컬 위로 연주되게 하는 일이 드뭅니다",
        "sectionsSub": "ACE Music은 가사를 음표와 따로 받아 줄 배치를 스스로 합니다",
        "lengthOk": "곡 길이가 적당합니다",
        "lengthSub": "음표 기준 {time}. ACE Music은 최대 10분까지 씁니다",
        "lengthWarn": "음표 기준으로 곡이 10분보다 깁니다: {time}",
        "lengthWarnSub": "ACE Music은 최대 {limit}초까지 씁니다 — 끝부분은 들리지 않습니다",
        "keyAsPlain": "ACE Music은 {key}을(를) 받습니다"
      }
    },
    "midi": {
      "leadAce": "ACE Music은 두 파트로 음표를 씁니다: 보컬과 악기",
      "fitOctaveHintAce": "보컬 파트 전체가 선택한 목소리의 음역으로 옥타브 단위로 이동합니다."
    },
    "empty": {
      "writeTitleAce": "ACE Music이 쓰게 하기",
      "writeLeadAce": "폼의 가사와 스타일로: 음표만, 오디오 없이. 들어 보고 고친 뒤에 부르게 하세요.",
      "writeOffAce": "ACE Music이 설치되지 않았습니다: 모델 페이지에서 설치할 수 있습니다."
    },
    "rollUi": {
      "follow": "따라가기: 재생에 맞춰 스크롤",
      "metronome": "메트로놈: 박마다 클릭",
      "zoomOut": "축소 · Ctrl + 휠",
      "zoomIn": "확대 · Ctrl + 휠",
      "fit": "곡 전체: 너비에 맞춤",
      "keys": "키와 제스처",
      "mute": "“{voice}” 음소거",
      "solo": "“{voice}”만 듣기 · 나머지는 음소거",
      "grid": "격자에 맞춤",
      "gridMenu": "격자에 맞춤 · G 키",
      "gridTip": "격자 맞춤: {grid} · G로 끄고 켭니다",
      "gridOff": "맞춤 없음",
      "gridOffSub": "1/32 단위",
      "gridOffShort": "끔",
      "gridDur": "음표 길이와 같게",
      "gridDurSub": "지금 {len}",
      "scale": "음계 {key}",
      "scaleTip": "음계 {key}: 연필은 음계의 음에만 놓입니다(Shift: 아무 음), ↑ ↓ 는 음계 단계로 이동합니다. K 키",
      "copy": "복사",
      "pasteHere": "여기에 붙여넣기",
      "pasteAt": "{bar}마디, {beat}박",
      "quantize": "{grid} 격자에 맞추기",
      "quantizeShort": "맞추기",
      "quantizeTip": "시작과 끝을 {grid} 격자에 맞추기 · Q",
      "copyTip": "복사 · Ctrl C. Ctrl V 는 마우스 위치에 붙여넣습니다",
      "step": "음계 단계",
      "semitone": "반음",
      "octave": "옥타브",
      "stepUp": "음계 한 단계 위",
      "stepDown": "음계 한 단계 아래",
      "zoomSel": "이 음표로 확대",
      "setStart": "여기서 재생 시작",
      "selectLane": "레인 전체 선택",
      "menu": "음표 메뉴",
      "divider": "레인 경계: 드래그해서 높이 변경, 더블 클릭으로 초기화",
      "writeTo": "쓸 곳",
      "hold": "누른 대로",
      "holdTip": "길이는 키를 누르고 있던 시간이며, 곡의 템포에 맞추고 격자에 맞춥니다",
      "holdNote": "키를 누르고 있기: 길이는 누르고 있는 시간이며, 곡의 템포({bpm})에 맞추고 {grid} 격자에 맞춥니다.",
      "chordNote": "여러 키를 동시에: 레인에는 가장 높은 음이 들어갑니다.",
      "holdNow": "지금: {note} · {len}",
      "keysMoveTime": "격자 한 칸 이동",
      "keysStep": "음계 한 단계(“음계”가 꺼져 있으면 반음)",
      "keysSemi": "반음 하나",
      "keysScale": "음계: 조의 음만",
      "keysGrid": "격자 맞춤 끄기/켜기",
      "keysQuantize": "격자에 맞추기",
      "keysPaste": "마우스 위치에 붙여넣기(아니면 빨간 선에)",
      "keysMenu": "음표 메뉴",
      "rightClick": "오른쪽 클릭",
      "tripletsHint": "셋잇단음표는 마디선부터 셉니다: 1/8T는 한 박에 세 음, 1/16T는 8분음표에 세 음입니다."
    },
    "layout": {
      "panel": "속성, 확인, ABC",
      "tabProps": "속성",
      "tabChecks": "확인",
      "tabAbc": "ABC",
      "pasteFallback": "클립보드에서 ABC를 읽지 못했습니다: 오른쪽 ABC 텍스트에 붙여넣으세요.",
      "rollOpened": "피아노 롤이 열려 있습니다: 폼에 가사가 없거나 음표에 보컬이 없습니다.",
      "openRoll": "피아노 롤 열기",
      "approx": "약",
      "approxTip": "단어가 대략 어떻게 놓일지: 음표당 한 음절, 순서대로. {engine}은(는) 다르게 부를 수 있습니다.",
      "approxLine": "점 아래의 음절은 대략적인 배치입니다: 음표당 하나씩, 순서대로. {engine}은(는) 다르게 부를 수 있습니다."
    },
    "ruler": {
      "hint": "클릭: 여기서 재생. 드래그: 반복할 마디. 오른쪽 클릭: 이 마디부터의 박자",
      "meterFrom": "{n}마디부터 {meter}",
      "meterMenu": "{n}마디부터의 박자",
      "meterHint": "다음 박자 변경까지. 음표는 자기 마디에 남고, 더 짧은 마디에 들어가지 않는 것은 사라집니다."
    },
    "abc": {
      "warn": {
        "meterChange": "파트마다 마디의 박자가 달라 맞지 않습니다(첫 번째를 유지)",
        "tuplet": "셋잇단음표가 아닌 묶음과 1/32보다 잘게 나뉜 셋잇단음표는 반올림됩니다"
      }
    }
  },
  "midiPanel": {
    "recognize": "소리를 MIDI로 인식"
  },
  "aceMusic": {
    "textTooLong": "스타일과 가사를 합쳐 {n}자입니다. ACE Music은 최대 {max}자까지 받습니다. 가사나 스타일을 줄이세요.",
    "fromNotes": "음표에서",
    "lengthFromNotes": "음표대로 불렀습니다: 길이는 악보 전체({score}초)에 끝부분 몇 초를 더한 것입니다. 음표를 따로 치워 두면 내가 정한 길이로 돌아옵니다.",
    "lengthFromNotesNone": "음표대로 불렀습니다: 완전한 마디가 없어서 모델이 길이를 고릅니다.",
    "frameHintNotes": "곡은 음표대로 불립니다: 템포, 조, 박자는 음표에서 가져옵니다. 음표를 따로 치워 두면 내가 정한 값으로 돌아옵니다.",
    "retake": {
      "barTip": "새 테이크는 커서 앞까지 이 테이크의 음표를 유지하고 나머지를 다시 씁니다",
      "snapTip": "테이크의 음표는 모든 파트가 한 마디를 끝낸 곳에서만 자를 수 있습니다: {want}마디가 아닙니다. 그 앞에서 가장 가까운 곳은 {n}마디입니다. 거기까지 새 테이크는 이 테이크의 음표를 유지합니다.",
      "noCut": "{want}마디 앞에는 모든 파트가 한 마디를 끝낸 곳이 없습니다: 커서를 더 뒤에 두세요."
    },
    "keyModeHint": "음표는 {key}입니다: ACE Music은 장조와 단조만 알기 때문에 {ace}을(를) 받습니다. 음표 자체는 바뀌지 않습니다."
  },
  "notesTaken": {
    "take": "테이크 {n}의 음표가 폼에 있습니다 — 음표나 스타일을 고치고 “만들기”를 누르세요.",
    "track": "“{title}”의 음표가 폼에 있습니다 — 음표나 스타일을 고치고 “만들기”를 누르세요.",
    "open": "음표 열기",
    "undo": "원래대로 되돌리기"
  },
  "notesFrom": {
    "card": {
      "take": "테이크 {n}의 음표",
      "takeTitled": "테이크 {n} “{title}”의 음표",
      "takeNoNumber": "테이크의 음표",
      "track": "“{title}”의 음표",
      "own": "내 음표",
      "yue": "YuE2의 음표",
      "ace": "ACE Music의 음표"
    },
    "where": {
      "take": "테이크 {n}에서",
      "takeNoNumber": "테이크에서",
      "track": "“{title}”에서",
      "own": "내 것",
      "yue": "YuE2가 작성",
      "ace": "ACE Music이 작성"
    }
  },
  "notesCard": {
    "none": "아직 음표가 없습니다",
    "where": "음표를 가져올 곳",
    "sung": "불림",
    "aside": "치워 둠",
    "open": "열기",
    "replace": "교체",
    "replaceTitle": "다른 음표",
    "shared": "음표는 YuE2와 ACE Music이 공유합니다",
    "fromSong": "곡에서…",
    "fromSongHint": "파일 또는 라이브러리 트랙(테이크도 거기에 있습니다)",
    "midi": "MIDI 파일",
    "rewrite": "모델로 다시 쓰기",
    "clear": "음표 제거",
    "clearTip": "폼에는 음표가 남지 않습니다. 노트의 되돌리기 또는 Ctrl+Z로 되살릴 수 있습니다"
  },
  "notesHead": {
    "sung": "다음 테이크에서 부름",
    "sungTip": "다음 테이크가 이 음표를 부릅니다. 클릭하면 치워 둡니다: 모델이 멜로디를 직접 만듭니다",
    "asideTip": "음표를 치워 두었습니다: 모델이 멜로디를 직접 만듭니다. 클릭하면 다음 테이크에서 부릅니다",
    "create": "음표로 만들기",
    "createTip": "{engine}이(가) 폼의 스타일과 가사로 이 음표를 부릅니다",
    "instrumental": "연주곡은 음표를 부르지 않습니다: 폼에서 보컬을 켜세요",
    "dotSung": "음표: 다음 테이크에서 부름",
    "dotAside": "음표: 치워 둠"
  },
  "notesView": {
    "title": "테이크 {n} “{title}”의 음표 · 보기 전용",
    "titleTrack": "“{title}”의 음표 · 보기 전용",
    "leadEmpty": "지금 폼에는 음표가 없습니다.",
    "leadSame": "폼에 바로 이 음표가 있습니다.",
    "leadOther": "지금 폼에는 다른 음표가 있습니다 — {where}.",
    "badge": "보기 전용",
    "badgeTip": "테이크의 음표: 듣고 비교하세요. “이 음표로 부르기”는 음표를 폼으로 가져옵니다",
    "sing": "이 음표로 부르기",
    "singWith": "이 음표를 {engine}(으)로 부르기",
    "singTip": "가사와 스타일은 폼으로, 음표는 그 카드로 들어갑니다. 되돌릴 수 있습니다",
    "singHint": "가사와 스타일은 폼으로, 음표는 카드로"
  },
  "notesAside": {
    "changed": "음표를 치워 두었습니다: 가사와 스타일이 모두 바뀌었습니다",
    "changedWhy": "가사와 스타일이 모두 바뀌었습니다",
    "newSongWhy": "새 곡이 폼에 들어왔습니다",
    "rowLabel": "멜로디",
    "rowSung": "음표대로",
    "rowAside": "음표 치워 둠",
    "openShort": "열기"
  },
  "notesSung": {
    "take": "테이크 {n}의 음표대로 불림",
    "takeNoNumber": "테이크의 음표대로 불림",
    "track": "“{title}”의 음표대로 불림",
    "yue": "YuE2의 음표대로 불림",
    "ace": "ACE Music의 음표대로 불림",
    "own": "내 음표대로 불림"
  }
}
