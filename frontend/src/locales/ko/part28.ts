// Machine-translated (ko). 0.9: the song sheet, the Editor's note lanes and sounds, file import, style and lyrics help.
export default {
  "sampler": {
    "track": {
      "instrument": "악기",
      "drums": "드럼",
      "loop": "루프",
      "melody": "멜로디",
      "chords": "코드",
      "channel": "채널 {n}",
      "list": "트랙",
      "add": "트랙 추가",
      "full": "트랙은 최대 12개입니다.",
      "instrumentHint": "사운드로 연주하는 음표",
      "drumsHint": "키트의 타격음을 그리드에 배치",
      "loopHint": "라이브러리의 루프를 몇 마디에 걸쳐 재생",
      "rename": "트랙 이름",
      "renameTip": "더블클릭하여 이름 변경",
      "removed": "트랙 \"{name}\"을(를) 삭제했습니다. Ctrl+Z로 되돌릴 수 있습니다.",
      "mute": "뮤트",
      "solo": "솔로",
      "delete": "트랙 삭제",
      "deleteNamed": "트랙 {name} 삭제",
      "volumeOf": "{name} 볼륨"
    },
    "roll": {
      "label": "피아노 롤",
      "rulerTip": "클릭하면 재생 위치가 이동합니다. Shift+드래그로 반복할 마디를 지정합니다.",
      "keysTip": "건반을 클릭하면 소리를 들을 수 있습니다",
      "velocity": "벨로시티",
      "velTip": "음표 위에서 위아래로 드래그하여 연주 세기를 설정",
      "tool": "도구",
      "draw": "그리기",
      "drawTip": "음표 그리기: 클릭하거나 드래그해서 길이 설정(우클릭으로 삭제)",
      "select": "선택",
      "selectTip": "음표 선택: 클릭, Shift+클릭 또는 프레임 드래그",
      "grid": "그리드",
      "triplet": "{n} 셋잇단음표",
      "ghosts": "다른 트랙",
      "ghostsTip": "다른 악기 트랙의 음표를 흐리게 표시",
      "zoomIn": "확대",
      "zoomOut": "축소"
    },
    "drums": {
      "label": "드럼 그리드",
      "bar": "마디",
      "repeat": "이 마디를 끝까지 반복",
      "copyTo": "복사할 마디",
      "copy": "복사",
      "clearBar": "이 마디 비우기",
      "padTip": "클릭하면 이 패드의 소리를 들을 수 있습니다"
    },
    "pads": {
      "kick": "킥",
      "snare": "스네어",
      "closedHat": "클로즈드 햇",
      "openHat": "오픈 햇",
      "clap": "클랩",
      "lowTom": "로우 탐",
      "rim": "림",
      "crash": "크래시"
    },
    "synth": {
      "piano": "피아노",
      "softKeys": "소프트 키",
      "analogBass": "아날로그 베이스",
      "squareLead": "스퀘어 리드",
      "warmPad": "웜 패드",
      "kit": "기본 제공 키트"
    },
    "sound": {
      "builtInHead": "기본 제공",
      "fromClip": "클립에서",
      "fromSource": "{name}에서",
      "title": "트랙 사운드",
      "kitTitle": "드럼 키트",
      "untitled": "제목 없는 사운드",
      "range": "{from}–{to}, 음표 {n}개 | {from}–{to}, 음표 {n}개",
      "pads": "타격음 {n}개",
      "oneShot": "단일 사운드",
      "oneShotAt": "단일 사운드, {note}(으)로 재생",
      "loading": "사운드 불러오는 중…",
      "loadFailed": "이 사운드를 불러오지 못했습니다.",
      "library": "내 사운드",
      "libraryFailed": "라이브러리를 불러오지 못했습니다.",
      "delete": "{name} 삭제",
      "deleteTip": "휴지통으로 이동",
      "deleteConfirm": "\"{name}\"을(를) 휴지통으로 이동할까요? 라이브러리 휴지통에서 복원할 수 있습니다.",
      "deleteFailed": "삭제하지 못했습니다: {error}",
      "extend": "부족한 음표 {n}개 추가 | 부족한 음표 {n}개 추가",
      "clean": "깨끗함: {range}",
      "stretched": "늘림: {range}",
      "trackNotes": "트랙의 음표: {range}",
      "extendNoGain": "이 사운드로는 그 방향으로 음표가 더 나오지 않으므로 범위는 그대로입니다.",
      "describe": "사운드 설명",
      "placeholder": "warm electric piano",
      "placeholderKit": "acoustic",
      "create": "만들기",
      "ideas": "아이디어",
      "variantOf": "버전 {n}/{total}…",
      "noteOf": "음표 {n}/{total}…",
      "hitOf": "타격음 {n}/{total}…",
      "saving": "라이브러리에 저장하는 중…",
      "cancelled": "중지되었습니다.",
      "pick": "버전을 들어 보고 하나를 고르세요.",
      "variant": "버전 {n}",
      "close": "닫기",
      "needWords": "먼저 사운드를 설명해 주세요.",
      "noResults": "Stable Audio에서 결과가 오지 않았습니다. 다시 시도하세요.",
      "unclearWords": "이 설명으로는 음표가 뚜렷하게 나오지 않습니다. \"soft piano\"나 \"string pad\"처럼 더 간단하게 설명해 보세요.",
      "engine": {
        "stopped": "사운드를 만들려면 Stable Audio가 필요합니다. 이미 만든 사운드는 Stable Audio 없이 재생됩니다.",
        "starting": "Stable Audio를 시작하는 중입니다. 잠시 후 다시 시도하세요.",
        "notInstalled": "Stable Audio가 설치되어 있지 않아 여기서는 새 사운드를 만들 수 없습니다.",
        "noModel": "음표를 만들려면 Stable Audio의 \"medium\" 모델이 필요한데, 다운로드되어 있지 않습니다."
      },
      "engineStarting": "Stable Audio 시작하는 중…",
      "unloads": "{engine}을(를) 언로드합니다.",
      "modelsPage": "모델 열기",
      "varyTitle": "비슷한 사운드 만들기",
      "vary": {
        "brighter": "더 밝게",
        "softer": "더 부드럽게",
        "shorter": "더 짧게",
        "darker": "더 어둡게"
      },
      "varyName": {
        "brighter": "더 밝은",
        "softer": "더 부드러운",
        "shorter": "더 짧은",
        "darker": "더 어두운"
      },
      "usedFor": {
        "piano": "코드와 멜로디용",
        "softKeys": "보컬 아래에 까는 부드러운 소리",
        "analogBass": "베이스용: 저음과 비트를 받쳐 줍니다",
        "squareLead": "다른 소리 위에서 돋보이는 밝은 멜로디용",
        "warmPad": "배경에서 울리는 긴 코드",
        "kit": "어떤 비트에든 쓸 수 있는 킥, 스네어, 햇, 크래시"
      },
      "usedShort": {
        "piano": "코드와 멜로디",
        "softKeys": "보컬 아래",
        "analogBass": "저음과 비트",
        "squareLead": "밝은 멜로디",
        "warmPad": "긴 코드",
        "kit": "어떤 비트에든"
      },
      "hearOwn": "내 음표로 들어 보기",
      "hear": "들어 보기",
      "hearStop": "중지",
      "own": "나만의 사운드 만들기",
      "ownShort": "직접 만들기",
      "ownKit": "나만의 키트 만들기",
      "backToList": "선택한 사운드로 돌아가기",
      "ideasHint": "짧고 간단한 설명이 가장 좋습니다: 악기와 그 특징.",
      "idea": {
        "epiano": "일렉트릭 피아노",
        "strings": "스트링",
        "flute": "플루트",
        "guitar": "기타",
        "bells": "벨",
        "choir": "합창",
        "acoustic": "어쿠스틱",
        "tr808": "808",
        "lofi": "로파이",
        "techno": "테크노",
        "brushes": "브러시",
        "metal": "메탈"
      },
      "variantsResult": "음표 하나에 대해 세 가지 버전이 나오며, 마음에 드는 것을 고릅니다.",
      "kitResult": "타격음 여덟 개가 나옵니다: 킥, 스네어, 햇 두 개, 클랩, 탐, 림, 크래시.",
      "variantsReady": "버전이 준비되었습니다. 하나를 고르세요",
      "keep": "버전 {n} 사용",
      "keepHint": "트랙 전체의 음표가 됩니다.",
      "threeMore": "세 개 더",
      "rewrite": "설명 변경",
      "canClose": "이 메뉴는 닫아도 됩니다. 작업은 계속됩니다.",
      "startsFirst": "Stable Audio가 먼저 시작됩니다.",
      "startsInstead": "Stable Audio가 시작되고 {engine}은(는) 중지됩니다."
    },
    "shape": {
      "title": "사운드 다듬기",
      "reset": "초기화",
      "wave": "파형",
      "waves": {
        "sine": "사인",
        "triangle": "삼각",
        "sawtooth": "톱니",
        "square": "사각"
      },
      "wavesShort": {
        "sine": "Sin",
        "triangle": "Tri",
        "sawtooth": "Saw",
        "square": "Sq"
      },
      "detune": "디튠",
      "cents": "{n} ct",
      "centsTip": "센트: 반음의 100분의 1",
      "attack": "어택",
      "release": "음표 여운",
      "releaseTip": "손을 뗀 뒤 음표가 계속 울리는 시간",
      "ms": "{n} ms",
      "sec": "{n} s",
      "hold": "긴 음표 유지",
      "holdHint": "샘플보다 긴 음표에서는 샘플의 안정된 부분을 반복합니다. 일부 사운드에서는 딱 소리가 날 수 있습니다.",
      "holdSome": "일부 음표만 유지할 수 있으며, 나머지는 녹음된 대로 사라집니다.",
      "holdNone": "이 사운드에서는 유지할 안정된 부분을 찾지 못했습니다.",
      "tone": "톤",
      "open": "열림",
      "khz": "{n} kHz",
      "hz": "{n} Hz",
      "resonance": "레조넌스",
      "echo": "에코",
      "echoTime": "에코 시간",
      "echoTimes": {
        "eighth": "1/8",
        "dotted": "1/8.",
        "quarter": "1/4"
      },
      "space": "공간감",
      "octave": "옥타브",
      "octaveDown": "한 옥타브 아래",
      "octaveUp": "한 옥타브 위",
      "fine": "미세 조정",
      "glide": "글라이드",
      "off": "끔"
    },
    "top": {
      "title": "프로젝트 제목",
      "toStart": "처음으로 돌아가기",
      "play": "재생",
      "stop": "중지",
      "loop": "마디 반복",
      "loopFrom": "반복 시작 마디",
      "loopTo": "반복 끝 마디",
      "metronome": "메트로놈",
      "tempo": "템포",
      "meter": "박자",
      "key": "조",
      "minor": "{tonic} 단조",
      "major": "{tonic} 장조",
      "bars": "마디 수",
      "barsUnit": "마디",
      "undo": "실행 취소",
      "redo": "다시 실행",
      "master": "마스터 볼륨",
      "meterLabel": "마스터 레벨",
      "meterTip": "마스터 레벨. 빨간색: 피크가 풀 스케일에 도달했습니다(저장되는 트랙은 그 아래로 유지됩니다). 클릭하면 지워집니다."
    },
    "project": {
      "notesEmpty": "음표에 아직 음표가 없습니다.",
      "midiEmpty": "이 MIDI 파일에는 음표가 없습니다.",
      "midiFailed": "MIDI 파일을 읽지 못했습니다: {error}"
    },
    "panel": {
      "label": "트랙 사운드",
      "sound": "사운드",
      "working": "사운드를 만드는 중입니다. 그동안 작업을 계속할 수 있습니다.",
      "volume": "볼륨",
      "db": "{n} dB",
      "pan": "팬",
      "centre": "중앙",
      "pads": "패드",
      "playPad": "{name} 재생",
      "padVolume": "{name} 볼륨",
      "remake": "이 타격음 다시 만들기",
      "remakeNamed": "{name} 다시 만들기",
      "loopHint": "루프는 프로젝트 템포로, 설정한 마디 수만큼 재생됩니다. 레인에서 끝을 드래그해 조정하세요."
    },
    "comforts": {
      "tools": "음표 도구",
      "chord": "코드",
      "chordTip": "선택한 각 음표에 곡의 조에 맞춰 코드를 만듭니다",
      "triad": "3화음",
      "seventh": "7th 코드",
      "inKey": "조 {key} 기준",
      "arp": "아르페지오",
      "arpTip": "선택한 코드를 그리드 간격에 맞춰 한 음씩 차례로 연주",
      "arpHint": "동시에 시작하는 음표를 코드가 끝날 때까지 한 음씩 반복해서 연주합니다.",
      "arpUp": "위로",
      "arpDown": "아래로",
      "arpUpDown": "위아래로",
      "humanize": "휴머나이즈",
      "humanizeTip": "타이밍과 벨로시티를 조금 느슨하게 합니다(선택한 것이 없으면 모든 음표)",
      "quantize": "퀀타이즈",
      "quantizeTip": "음표의 시작 위치를 그리드에 맞춥니다(선택한 것이 없으면 모든 음표)",
      "selectFirst": "먼저 음표를 선택하세요.",
      "more": "조와 키보드",
      "key": "조",
      "keyTonic": "으뜸음",
      "keyMode": "선법",
      "auto": "자동({key})",
      "modes": {
        "major": "장조",
        "minor": "단조",
        "dorian": "도리아",
        "phrygian": "프리지아",
        "lydian": "리디아",
        "mixolydian": "믹솔리디아",
        "locrian": "로크리아"
      },
      "keepInKey": "음표를 조에 맞추기",
      "playKeyboard": "키보드로 연주",
      "keyboardHint": "A S D F G H J K는 흰 건반, W E T Y U는 검은 건반이고, Z와 X로 옥타브를 내리거나 올립니다. 먼저 롤을 클릭하세요.",
      "keyboardPadsHint": "A S D F G H J K로 패드 여덟 개를 연주합니다. 먼저 그리드를 클릭하세요.",
      "octaveTip": "컴퓨터 키보드는 여기서부터 연주합니다(Z와 X로 옥타브 변경)",
      "pads": "패드",
      "midi": "MIDI 키보드",
      "midiOn": "MIDI 키보드: {name}",
      "midiAsking": "브라우저에 접근 권한을 요청하는 중…",
      "midiNone": "연결된 MIDI 키보드가 없습니다. 연결하면 자동으로 인식됩니다.",
      "midiDenied": "브라우저에서 MIDI 장치 사용이 허용되지 않았습니다. 사이트 설정에서 허용한 뒤 다시 켜세요.",
      "midiUnsupported": "이 브라우저에서는 MIDI 키보드를 사용할 수 없습니다. Chrome과 Edge에서는 사용할 수 있습니다.",
      "record": "녹음",
      "stop": "중지",
      "recordTip": "한 마디 동안 클릭이 울린 뒤 곡이 재생되며, 연주한 내용이 재생 위치부터 이 클립에 기록됩니다",
      "recordNeedsInput": "녹음하려면 \"키보드로 연주\" 또는 MIDI 키보드(⋯)를 켜세요",
      "click": "클릭",
      "clickTip": "메트로놈: 재생 중 매 박자마다 클릭음을 냅니다(내보내기에는 들어가지 않음)"
    },
    "editor": {
      "rollTitle": "피아노 롤",
      "clipBars": "{n}마디 | {n}마디",
      "rollEmpty": "음표 클립을 더블클릭하면 여기서 편집할 수 있습니다. 악기 또는 드럼 트랙의 빈 곳을 더블클릭하면 새로 만듭니다.",
      "ghostsTip": "이 시점의 다른 악기 트랙 음표를 흐리게 표시",
      "bars": "마디",
      "barsTip": "클립의 길이. 끝을 넘겨 음표를 그리면 길어집니다",
      "barsLess": "한 마디 줄이기",
      "barsMore": "한 마디 늘리기",
      "soundMissing": "사운드 없음",
      "soundMissingHint": "이 사운드의 원본 트랙이 없습니다. 대신 기본 제공 사운드가 재생됩니다. 다른 사운드를 고르세요.",
      "addBeat": "비트",
      "addBeatTip": "재생 위치에 4마디 비트를 추가합니다(또는 트랙의 아무 곳이나 더블클릭)",
      "addNotes": "음표",
      "addNotesTip": "재생 위치에 4마디 음표 클립을 추가합니다(또는 트랙의 아무 곳이나 더블클릭)",
      "noAudioHere": "악기 트랙이나 드럼 트랙에는 음표를 넣습니다. 오디오 파일은 오디오 트랙에 놓으세요.",
      "moveRoll": "피아노 롤 이동: 드래그하거나 클릭하여 메뉴 열기",
      "freeze": {
        "action": "오디오로 프리즈",
        "clipAction": "트랙을 오디오로 프리즈",
        "tip": "음표를 하나의 오디오 파일로 재생하여 컴퓨터 부하를 줄입니다. 음표는 그대로 남으며, 프리즈 해제로 되돌릴 수 있습니다.",
        "badge": "프리즈됨",
        "unfreeze": "프리즈 해제",
        "unfreezeTrack": "트랙 프리즈 해제",
        "unfreezeTip": "오디오 대신 음표가 돌아옵니다(오디오를 옮겼다면 함께 이동)",
        "running": "오디오로 프리즈하는 중…",
        "failedShort": "프리즈하지 못했습니다",
        "failed": "트랙을 프리즈하지 못했습니다: {error}. 변경된 내용은 없습니다.",
        "empty": "이 트랙에는 프리즈할 음표가 없습니다.",
        "soundMissing": "이 트랙의 사운드가 없습니다. 프리즈하기 전에 다른 사운드를 고르세요.",
        "changed": "프리즈하는 동안 트랙이 편집되었습니다",
        "clipLabel": "{name}(프리즈됨)"
      },
      "fromAudio": {
        "hint": "이 클립에 반복 구간이 있으면 그 구간을, 없으면 클립 전체를 사용합니다.",
        "scope": "대상: {what}.",
        "scopeClip": "클립 전체, {len}",
        "scopeBar": "반복 구간, {n}마디",
        "scopeBars": "반복 구간, {a}–{b}마디",
        "markBar": "재생 위치의 마디 표시",
        "markBarHint": "반복 구간이 이 마디에 걸칩니다. 이후 분할은 그 마디만 대상으로 합니다",
        "noAudio": "이 클립의 오디오를 불러오지 못해 사운드를 만들 수 없습니다.",
        "instrument": "악기로 만들기",
        "instrumentHint": "사운드 하나를 어떤 음으로든 연주할 수 있습니다. 아래에 새 트랙이 생깁니다",
        "onNewLane": "아래의 새 트랙에",
        "onLane": "트랙 \"{name}\"에",
        "pad": "드럼 패드로 만들기",
        "padHint": "키트의 패드 하나에 넣습니다. 다른 패드는 그대로입니다",
        "padLane": "드럼 트랙",
        "newLane": "새 트랙",
        "padN": "패드 {n}: {name}",
        "slice": "조각으로 자르기",
        "sliceHint": "8개까지는 키트, 그보다 많으면 슬라이서가 됩니다. 클립이 조각을 다시 재생하고, 비교할 수 있도록 원래 클립은 뮤트됩니다",
        "byHits": "타격음 기준",
        "byGrid": "그리드 기준",
        "step": "간격",
        "steps": {
          "beat": "박",
          "1_8": "1/8",
          "1_16": "1/16"
        },
        "making": "사운드를 만들어 내 사운드에 저장하는 중…",
        "failed": "사운드를 만들지 못했습니다: {error}",
        "noHits": "타격음을 찾지 못했습니다. \"그리드 기준\"을 시도해 보세요.",
        "instrumentName": "{name}(사운드)",
        "kitName": "{name} + 패드",
        "padLaneName": "{name}(패드)",
        "slicesName": "{name}(슬라이스)",
        "slicePad": "슬라이스 {n}",
        "instrumentDone": "{note}에 사운드를 만들어 아래의 새 트랙에 놓았습니다. 음표를 그리면 연주됩니다.",
        "unclear": "음이 뚜렷하지 않아 C4로 연주됩니다.",
        "padDone": "트랙 \"{lane}\"의 패드 \"{pad}\"에 넣었습니다.",
        "padDoneNew": "아래의 새 드럼 트랙의 패드 \"{pad}\"에 넣었습니다.",
        "slicedKit": "{n}개의 패드로 잘라 아래의 새 드럼 트랙에 넣었습니다. 원래 클립은 뮤트되었습니다. | {n}개의 패드로 잘라 아래의 새 드럼 트랙에 넣었습니다. 원래 클립은 뮤트되었습니다.",
        "slicedSlicer": "{n}개의 조각으로 잘라 아래의 새 악기 트랙에 넣었습니다(C2부터 조각마다 음표 하나). 원래 클립은 뮤트되었습니다. | {n}개의 조각으로 잘라 아래의 새 악기 트랙에 넣었습니다(C2부터 조각마다 음표 하나). 원래 클립은 뮤트되었습니다.",
        "sliceCut": "처음 {n}개 조각만 남겼습니다. | 처음 {n}개 조각만 남겼습니다."
      },
      "audioNotes": {
        "menu": "이 오디오에서 음표 만들기",
        "fromStem": "{stem} 스템에서, 아래의 새 트랙에",
        "fromMix": "곡 전체에서. 더 좋은 음표를 얻으려면 먼저 스템으로 분리하세요.",
        "accurate": "정확(비디오 카드에서 실행, YuE2 시작)",
        "accurateHint": "MuScriptor가 음표를 씁니다. 지금 실행 중인 엔진을 중지하고 YuE2를 시작합니다.",
        "quick": "빠름(단음, 브라우저에서)",
        "quickHint": "빠른 모드는 한 번에 한 음만 인식합니다. 코드와 드럼은 올바르게 나오지 않습니다.",
        "quickDrums": "빠름(타격음, 브라우저에서)",
        "quickDrumsHint": "타격음을 찾아 대략 킥, 스네어, 햇으로 나눕니다.",
        "splitFirst": "먼저 스템으로 분리",
        "splitFirstHint": "더 좋은 음표: 각 스템에는 악기가 하나씩 들어 있습니다",
        "noYue": "정확한 음표에는 YuE2가 필요한데, 설치되어 있지 않습니다.",
        "noTrack": "이 클립은 라이브러리 트랙이 아니라서 빠른 방식으로만 읽을 수 있습니다.",
        "noAudio": "이 클립의 오디오가 아직 로드되지 않았습니다.",
        "listening": "음표를 듣는 중… {pct}%",
        "starting": "MuScriptor를 위해 YuE2를 시작하는 중…(처음에는 시간이 걸립니다)",
        "queued": "비디오 카드를 기다리는 중…",
        "running": "MuScriptor가 음표를 쓰는 중…",
        "reading": "음표를 읽는 중…",
        "busy": "비디오 카드가 사용 중입니다: 테이크를 만드는 중이거나 곡에서 음표를 쓰는 중입니다. 끝난 뒤 다시 시도하세요.",
        "startFailed": "YuE2가 시작되지 않아 음표를 쓰지 못했습니다.",
        "failed": "이 오디오에서 음표를 쓰지 못했습니다: {error}",
        "none": "이 클립에서는 음표가 들리지 않았습니다.",
        "done": "음표 {n}개를 아래의 새 트랙에 추가했습니다. | 음표 {n}개를 아래의 새 트랙에 추가했습니다.",
        "doneDrums": "타격음 {n}개를 아래의 새 드럼 트랙에 추가했습니다. | 타격음 {n}개를 아래의 새 드럼 트랙에 추가했습니다.",
        "snapped": "자석이 켜져 있어 그리드에 맞춰졌습니다.",
        "cancel": "취소",
        "cancelled": "중지되었습니다: 추가된 것이 없습니다.",
        "laneName": "{name}(음표)",
        "drumLaneName": "{name}(타격음)"
      },
      "writePart": {
        "title": "파트 쓰기",
        "open": "파트 쓰기",
        "openTip": "이 트랙에 파트 쓰기: 코드에서, 비트에서, 또는 어시스턴트로",
        "where": "\"{name}\"의 {bar}마디부터",
        "ready": "바로, 모델 없이",
        "bass": "코드에서 베이스",
        "bassStyles": {
          "roots": "근음",
          "octaves": "옥타브",
          "walk": "워킹"
        },
        "drums": {
          "house": "드럼: 하우스",
          "rock": "드럼: 록",
          "hiphop": "드럼: 힙합",
          "halftime": "드럼: 하프타임"
        },
        "voice": "두 번째 성부",
        "voiceStyles": {
          "thirdBelow": "3도 아래",
          "sixthBelow": "6도 아래"
        },
        "chordsFrom": "다른 트랙의 코드: {chords}",
        "noChords": "다른 트랙이 여기서 음표를 연주하지 않아 따라갈 코드가 없습니다. 조의 코드 {chord}을(를) 사용합니다.",
        "noMelody": "다른 트랙이 여기서 멜로디를 연주하지 않아 두 번째 성부를 붙일 대상이 없습니다.",
        "melodyFrom": "\"{name}\"의 멜로디 아래",
        "bars": "마디 수",
        "barsLess": "한 마디 줄이기",
        "barsMore": "한 마디 늘리기",
        "assistant": "어시스턴트로",
        "assistantTrial": "어시스턴트로(시험 기능)",
        "trial": "시험 기능",
        "trialHint": "작은 모델이 쓰기 때문에 결과가 좋지 않은 경우가 많습니다. 준비된 파트는 언제나 작동합니다.",
        "placeholder": "예: 이 코드에 맞는 베이스 라인",
        "role": "파트",
        "roles": {
          "bass": "베이스",
          "melody": "멜로디",
          "chords": "코드"
        },
        "write": "쓰기",
        "another": "다른 버전",
        "anotherTip": "어시스턴트가 (다른 seed로) 다시 써서 이전 것을 대체합니다",
        "unreadable": "어시스턴트가 읽을 수 없는 음표를 썼습니다. 다시 시도하세요.",
        "failed": "어시스턴트가 이 파트를 쓰지 못했습니다. 다시 시도하거나 요청을 다르게 표현해 보세요.",
        "maxBars": "어시스턴트는 한 번에 최대 {n}마디까지 씁니다.",
        "frozen": "이 트랙은 프리즈되어 있습니다. 음표를 추가하려면 프리즈를 해제하세요.",
        "done": "{bar}마디에 {n}마디짜리 파트를 추가했습니다.",
        "moved": "재생 위치의 마디가 이미 사용 중이어서 처음 비어 있는 마디부터 시작합니다.",
        "shorter": "어시스턴트가 {n}마디를 썼습니다. | 어시스턴트가 {n}마디를 썼습니다.",
        "replaced": "이전 것을 대체해 다른 버전으로 바꿨습니다. Ctrl+Z로 이전 것을 되돌릴 수 있습니다."
      },
      "add": {
        "midi": "MIDI 파일"
      },
      "hotkeys": {
        "title": "피아노 롤",
        "newClip": "새 음표 클립(악기 또는 드럼 트랙의 빈 곳에서) 또는 기존 클립 열기",
        "delete": "선택한 음표 삭제",
        "copy": "음표 복사 및 붙여넣기",
        "duplicate": "선택한 음표 복제",
        "all": "모든 음표 선택",
        "transpose": "선택한 음표를 위아래로 이동(Shift: 한 옥타브)",
        "nudge": "선택한 음표를 그리드를 따라 이동(Shift: 한 마디)",
        "space": "에디터 재생 및 일시정지",
        "play": "컴퓨터 키보드로 음표 연주(\"키보드로 연주\"가 켜져 있고 롤에 포커스가 있을 때)",
        "octave": "키보드의 옥타브를 내리거나 올림",
        "inKey": "\"음표를 조에 맞추기\"가 켜져 있을 때: 조의 한 음 단위",
        "record": "녹음: 한 마디 동안 클릭이 울린 뒤 연주한 내용이 재생 위치에 기록됩니다. 중지 또는 Space로 끝냅니다"
      }
    }
  },
  "promptHelp": {
    "yue2": {
      "style": {
        "title": "YuE2: 스타일 작성법",
        "lead": "YuE2의 스타일은 영어 단어와 짧은 구절을 쉼표로 구분한 한 줄입니다. 개발자들은 곡의 언어, 장르, 목소리, 악기, 템포를 적을 것을 권합니다. 이 줄은 쓴 그대로 모델에 전달됩니다.",
        "sections": [
          {
            "id": "order",
            "title": "한 줄에 들어가는 요소",
            "head": [
              "항목",
              "YuE2 개발자의 작성 방식"
            ],
            "code": "second",
            "rows": [
              [
                "곡의 언어",
                "English, Mandarin"
              ],
              [
                "장르",
                "warm piano pop, contemporary pop, jazz-funk, City Pop"
              ],
              [
                "목소리",
                "expressive female voice, warm female vocal, warm lead vocal, intimate female jazz vocal"
              ],
              [
                "노래하는 방식",
                "clear diction, natural English phrasing, unhurried phrasing"
              ],
              [
                "악기",
                "acoustic piano, Rhodes piano, electric guitar, synth, upright bass, tenor saxophone"
              ],
              [
                "베이스와 드럼",
                "rounded bass, groovy bass, light drums, tight drums, brushed drums, restrained drums"
              ],
              [
                "분위기",
                "upbeat, danceable, energetic, joyful, relaxed, neon city night"
              ],
              [
                "멜로디와 화성",
                "lyrical memorable melody, spacious modern harmony"
              ],
              [
                "공간감",
                "natural concert hall acoustics"
              ],
              [
                "템포",
                "88 BPM, relaxed 88 BPM, 96 BPM"
              ]
            ]
          },
          {
            "id": "try",
            "title": "시도해 볼 만한 단어",
            "intro": "YuE2 개발자의 예시에는 없지만 음악 모델이 보통 이해하는 단어입니다. 하나씩 추가하면서 귀로 비교해 보세요.",
            "head": [
              "항목",
              "단어"
            ],
            "code": "second",
            "rows": [
              [
                "장르",
                "synthwave, lo-fi hip hop, indie rock, power metal, trap, house, drum and bass, bossa nova, folk ballad"
              ],
              [
                "분위기",
                "melancholic, dreamy, nostalgic, dark, triumphant, intimate"
              ],
              [
                "목소리",
                "male baritone, breathy vocal, raspy vocal, powerful vocal, choir"
              ],
              [
                "사운드",
                "80s, vintage, polished, raw, warm, spacious reverb"
              ]
            ]
          },
          {
            "id": "rules",
            "title": "작성 방법",
            "tone": "tips",
            "items": [
              "곡의 언어(English, Spanish 등)로 시작하세요. 개발자의 예시 대부분이 그렇게 시작합니다. 예시는 영어와 중국어뿐이므로 다른 언어는 귀로 확인하세요.",
              "개발자의 예시에는 보통 구절이 5~9개 들어 있습니다. 규칙은 아니므로 더 긴 줄도 괜찮습니다.",
              "구체적으로 쓰세요. \"brushed drums\"는 \"drums\"보다, \"warm piano pop\"은 \"pop\"보다 많은 것을 알려 줍니다.",
              "\"no\"로 제외할 수 있습니다. 개발자는 \"no guitar\"라고 씁니다. 모델이 따른다는 보장은 없습니다.",
              "템포는 숫자로 쓰세요: 88 BPM. 모델에게는 희망 사항일 뿐이며, 템포는 음표로 더 정확하게 정해집니다.",
              "곡을 음표로 부를 때는 멜로디가 음표에서 오고, 스타일은 목소리와 편곡을 정합니다."
            ]
          },
          {
            "id": "limits",
            "title": "스타일로는 할 수 없는 것",
            "tone": "note",
            "items": [
              "\"instrumental\"이라는 단어로는 목소리가 사라지지 않습니다. 노래 없는 음악을 만들려면 가사 위의 \"보컬 없음\"을 체크하세요.",
              "절마다 다른 가수를 지정할 수 없습니다. 목소리는 곡 전체에 대해 한 번만 설명합니다.",
              "가수나 밴드의 이름은 아무것도 보장하지 않습니다. 목소리 자체를 설명하세요.",
              "개발자가 가끔 조(G major)를 쓰지만 효과가 확인된 적은 없습니다. 조는 음표로 정해집니다."
            ]
          },
          {
            "id": "examples",
            "title": "예시",
            "examples": [
              {
                "label": "개발자",
                "text": "English, warm piano pop, expressive female voice, acoustic piano, rounded bass and light drums, lyrical memorable melody, unhurried phrasing, 88 BPM"
              },
              {
                "label": "개발자",
                "text": "English, intimate female jazz vocal, relaxed 88 BPM, piano, tenor saxophone, upright bass, brushed drums, no guitar, spacious modern harmony, natural English phrasing"
              },
              {
                "label": "개발자",
                "text": "City Pop, upbeat, danceable, groovy bass, electric guitar, synth, energetic, joyful, neon city night"
              },
              {
                "label": "시도",
                "text": "English, melancholic synth-pop, warm female vocal, analog synths, electric bass, tight drums, clear diction, 104 BPM"
              },
              {
                "label": "시도",
                "text": "English, acoustic folk ballad, warm male vocal, acoustic guitar, upright bass, brushed drums, unhurried phrasing, 76 BPM"
              }
            ]
          }
        ]
      },
      "lyrics": {
        "title": "YuE2: 가사 작성법",
        "lead": "들려야 할 말만 쓰세요. YuE2는 텍스트를 그대로 받으므로 남겨 둔 메모도 부를 수 있습니다. 소리와 노래하는 방식에 관한 것은 모두 \"스타일\"에 씁니다.",
        "sections": [
          {
            "id": "tags",
            "title": "섹션 태그",
            "intro": "\"블록\" 보기에서는 폼이 태그를 씁니다. \"텍스트\" 보기에서는 태그를 한 줄에 대괄호로 따로 씁니다. 개발자의 예시에 나오는 태그로, 영어이고 첫 글자는 대문자이며 번호가 없습니다.",
            "head": [
              "태그",
              "의미"
            ],
            "code": "first",
            "rows": [
              [
                "[Intro]",
                "도입부. 개발자는 이 태그 아래에 가사를 쓰지 않습니다. 가사가 있으면 불릴 가능성이 높습니다."
              ],
              [
                "[Verse]",
                "벌스: 이야기 부분. 매번 새로운 가사를 씁니다."
              ],
              [
                "[Pre-Chorus]",
                "코러스로 올라가는 구간."
              ],
              [
                "[Chorus]",
                "코러스: 핵심 아이디어를 한 글자도 바꾸지 않고 반복합니다."
              ],
              [
                "[Interlude]",
                "악기만 나오는 구간으로 역시 가사가 없습니다."
              ],
              [
                "[Bridge]",
                "브리지: 끝 무렵의 새로운 전개."
              ],
              [
                "[Outro]",
                "마무리: 짧은 몇 줄."
              ]
            ]
          },
          {
            "id": "layout",
            "title": "텍스트 배치 방법",
            "items": [
              "태그는 한 줄에 따로 쓰고, 그 아래에 가사를 쓰고, 섹션 사이에는 빈 줄을 둡니다.",
              "개발자는 벌스, 프리코러스, 브리지를 4줄로 씁니다. 코러스는 두 배로 할 수 있습니다: 빈 줄 뒤에 같은 4줄을 한 번 더 씁니다.",
              "한 줄에 한 구절. 한 섹션 안의 줄 길이는 비슷하게 맞추세요. 개발자의 예시 중 하나는 모든 줄이 7음절입니다.",
              "코러스는 매번 전부 쓰세요.",
              "줄이 많을수록 곡이 길어집니다. 예상 길이는 가사 위에 표시됩니다."
            ]
          },
          {
            "id": "rules",
            "title": "알아 두면 좋은 것",
            "tone": "tips",
            "items": [
              "둥근 괄호는 모델에게 일반 텍스트입니다. 백 보컬에 쓰세요: (yes, I can). (whisper) 같은 지시도 불릴 수 있습니다.",
              "숫자와 약어는 들리는 대로 단어로 쓰는 편이 안전합니다. \"25\"가 아니라 \"twenty-five\".",
              "각 언어는 그 언어의 문자로 쓰세요.",
              "내 음표로 부를 때는 음표 수와 비슷한 수의 음절로 맞추세요. 그렇지 않으면 가사가 늘어나거나 압축됩니다.",
              "<music>처럼 꺾쇠괄호 단어는 피하세요. 모델의 내부 표시가 그런 모양입니다."
            ]
          },
          {
            "id": "fix",
            "title": "결과가 잘못 나왔을 때",
            "head": [
              "문제",
              "시도할 것"
            ],
            "rows": [
              [
                "곡이 너무 짧다",
                "줄을 더 추가하거나 폼 아래에서 길이를 설정하세요."
              ],
              [
                "곡이 도중에 끊긴다",
                "길이를 늘리거나 텍스트를 줄이세요. 스타일, 가사, 음표, 음악이 하나의 예산을 나눠 씁니다."
              ],
              [
                "가사가 빽빽하다",
                "긴 줄을 둘로 나누고 길이를 고르게 맞추세요."
              ],
              [
                "모델이 메모를 불렀다",
                "가사에서 지우고 같은 내용을 \"스타일\"에 쓰세요."
              ],
              [
                "엉뚱한 언어로 부른다",
                "\"스타일\" 맨 앞에 언어를 쓰고 테이크를 다시 만드세요."
              ]
            ]
          },
          {
            "id": "example",
            "title": "예시",
            "examples": [
              {
                "text": "[Intro]\n\n[Verse]\nRain is falling on the town\nStreet lights count the empty floors\nWe are slowly walking down\nPast the shuttered corner stores\n\n[Chorus]\nStay with me, the night is young\nStay until the morning light\nEvery song we left unsung\nFloats above the street tonight\n\n[Interlude]\n\n[Verse]\nOn the bridge your tram is gone\nStations shimmer in the rain\nLet the quiet carry on\nNothing needs to be explained\n\n[Chorus]\nStay with me, the night is young\nStay until the morning light\nEvery song we left unsung\nFloats above the street tonight\n\n[Outro]\nStay with me"
              }
            ]
          }
        ]
      }
    },
    "aceStep": {
      "style": {
        "title": "ACE-Step: 스타일 작성법",
        "lead": "ACE-Step은 쉼표로 구분한 태그와 일반 문장을 모두 이해합니다. 개발자들이 여러 형식으로 학습시켰기 때문입니다. 더 중요한 것은 들리는 것을 적고 스스로 모순되지 않는 것입니다. 자세할수록 제어하기 쉽고, 적을수록 모델이 더 많이 만들어 냅니다.",
        "sections": [
          {
            "id": "dims",
            "title": "설명할 수 있는 것",
            "intro": "개발자 가이드의 그룹과 단어입니다. 전부 필요하지는 않습니다. 중요한 것을 고르세요.",
            "head": [
              "항목",
              "단어"
            ],
            "code": "second",
            "rows": [
              [
                "장르",
                "pop, rock, jazz, electronic, hip-hop, R&B, folk, classical, lo-fi, synthwave"
              ],
              [
                "분위기",
                "melancholic, uplifting, energetic, dreamy, dark, nostalgic, euphoric, intimate"
              ],
              [
                "악기",
                "acoustic guitar, piano, synth pads, 808 drums, strings, brass, electric bass"
              ],
              [
                "질감",
                "warm, bright, crisp, muddy, airy, punchy, lush, raw, polished"
              ],
              [
                "시대",
                "80s synth-pop, 90s grunge, 2010s EDM, vintage soul, modern trap"
              ],
              [
                "녹음과 믹스",
                "lo-fi, high-fidelity, live recording, studio-polished, bedroom pop"
              ],
              [
                "목소리",
                "female vocal, male vocal, breathy, powerful, falsetto, raspy, choir"
              ],
              [
                "움직임",
                "slow tempo, mid-tempo, fast-paced, groovy, driving, laid-back"
              ],
              [
                "곡의 구성",
                "building intro, catchy chorus, dramatic bridge, fade-out ending"
              ]
            ]
          },
          {
            "id": "rules",
            "title": "작성 방법",
            "tone": "tips",
            "items": [
              "구체적인 쪽이 일반적인 것보다 낫습니다. \"a sad song\" 대신 \"sad piano ballad with female breathy vocal\".",
              "BPM 숫자, 조, 박자는 스타일에 쓰지 마세요. \"설정\"에 전용 입력란이 있습니다. \"slow tempo\"나 \"driving\" 같은 단어는 템포 입력란과 맞는 한 괜찮습니다.",
              "반대되는 것을 부딪치게 하지 마세요. 스트링과 메탈을 둘 다 원한다면 하나가 다른 하나로 바뀌는 방식을 쓰세요: \"starts with soft strings, then heavy metal guitars, ends with strings alone\".",
              "더 강하게 하려면 다른 말로 한 번 더 쓰세요.",
              "곡이 다른 언어여도 영어로 쓰세요. 개발자의 예시는 모두 영어입니다.",
              "개발자 가이드의 기준은 최대 512자입니다. 너무 긴 스타일은 끝부분을 모델이 읽지 않습니다."
            ]
          },
          {
            "id": "match",
            "title": "스타일과 가사는 서로 맞아야 합니다",
            "tone": "note",
            "intro": "스타일은 곡 전체를, 가사의 태그는 각 부분을 설명합니다. 모델은 둘 사이의 모순을 잘 조정하지 못합니다.",
            "items": [
              "스타일에는 바이올린이 있고 가사에 [Guitar Solo]가 있다면 [Violin Solo]를 쓰세요.",
              "스타일은 잔잔한 발라드인데 가사에 [explosive]가 있다면 둘 중 하나만 두세요.",
              "스타일은 여성 목소리인데 가사에 [Verse - Male]이 있다면 목소리를 하나로 정하거나 스타일에 둘 다 쓰세요."
            ]
          },
          {
            "id": "fix",
            "title": "결과가 잘못 나왔을 때",
            "head": [
              "문제",
              "시도할 것"
            ],
            "rows": [
              [
                "너무 평범하게 들린다",
                "질감과 시대를 추가하세요: warm, raw, 70s live recording."
              ],
              [
                "악기가 빠졌다",
                "더 자세히 설명하고 섹션 태그에서도 반복하세요: [Intro - piano]."
              ],
              [
                "템포가 맞지 않는다",
                "\"템포\" 입력란에서 설정하고 스타일에서 어긋나는 단어를 지우세요."
              ],
              [
                "거의 맞다",
                "스타일은 그대로 두고 테이크를 여러 개 만들어 가장 좋은 것을 고르세요."
              ]
            ]
          },
          {
            "id": "examples",
            "title": "예시",
            "examples": [
              {
                "label": "개발자",
                "text": "female vocal, piano ballad, emotional, intimate atmosphere, strings, building to powerful chorus"
              },
              {
                "label": "개발자",
                "text": "melancholic indie folk with acoustic guitar and soft vocals"
              },
              {
                "label": "개발자",
                "text": "A hard-hitting metal anthem with crushing distorted guitars, double bass drumming, and aggressive male vocals alternating between screams and melodic singing. Features technical guitar riffs, breakdown sections, and an epic orchestral bridge."
              },
              {
                "label": "태그",
                "text": "80s synthwave, nostalgic, female vocal, breathy, analog synths, punchy drums, polished, driving"
              },
              {
                "label": "태그",
                "text": "lo-fi hip hop, laid-back, warm, jazzy piano chords, dusty drums, soft male vocal, bedroom pop"
              },
              {
                "label": "문장",
                "text": "Dark modern trap with deep 808 bass and crisp hi-hats, raspy male rap vocal, sparse verses and a catchy melodic chorus, studio-polished."
              }
            ]
          }
        ]
      },
      "lyrics": {
        "title": "ACE-Step: 가사 작성법",
        "lead": "ACE-Step의 가사는 대본과 비슷합니다. 가사와, 각 부분에서 무슨 일이 일어나는지 알려 주는 대괄호 태그로 이루어집니다. \"블록\" 보기에서는 폼이 주요 태그를 쓰고, \"텍스트\" 보기에서는 원하는 태그를 쓸 수 있습니다.",
        "sections": [
          {
            "id": "tags",
            "title": "섹션 태그",
            "intro": "태그는 한 줄에 따로 쓰고, 섹션 사이에는 빈 줄을 둡니다. 가사 없는 태그는 음악을 위한 여백이 됩니다.",
            "head": [
              "태그",
              "의미"
            ],
            "code": "first",
            "rows": [
              [
                "[Intro]",
                "도입부."
              ],
              [
                "[Verse], [Verse 1]",
                "벌스. 번호는 선택입니다."
              ],
              [
                "[Pre-Chorus]",
                "코러스로 올라가는 구간, 긴장이 커집니다."
              ],
              [
                "[Chorus], [Final Chorus]",
                "코러스, 그리고 마지막이자 가장 강한 코러스."
              ],
              [
                "[Bridge]",
                "브리지: 끝나기 전의 전환."
              ],
              [
                "[Build]",
                "에너지가 올라갑니다."
              ],
              [
                "[Drop]",
                "드롭: 일렉트로닉 음악에서 긴장이 풀리는 부분."
              ],
              [
                "[Breakdown]",
                "악기가 줄고 공간이 넓어집니다."
              ],
              [
                "[Instrumental]",
                "노래 없는 부분."
              ],
              [
                "[Guitar Solo], [Piano Interlude]",
                "지정한 악기의 솔로 또는 간주."
              ],
              [
                "[Outro], [Fade Out]",
                "마무리와 페이드아웃."
              ],
              [
                "[Silence]",
                "무음."
              ]
            ]
          },
          {
            "id": "voice",
            "title": "노래하는 방식과 에너지",
            "intro": "이런 지시도 대괄호에 씁니다. 한 줄에 따로 쓰거나 섹션 태그의 대시 뒤에 씁니다: [Bridge - whispered].",
            "head": [
              "표기",
              "의미"
            ],
            "code": "first",
            "rows": [
              [
                "[whispered]",
                "속삭이듯"
              ],
              [
                "[raspy vocal]",
                "쉰 목소리로"
              ],
              [
                "[falsetto]",
                "가성으로"
              ],
              [
                "[powerful belting]",
                "전력을 다한 목소리로"
              ],
              [
                "[spoken word]",
                "말하듯 또는 낭송하듯"
              ],
              [
                "[harmonies]",
                "여러 목소리가 화음으로"
              ],
              [
                "[call and response]",
                "목소리가 서로 주고받으며"
              ],
              [
                "[ad-lib]",
                "보컬 즉흥"
              ],
              [
                "[low energy], [high energy]",
                "차분함, 에너지 넘침"
              ],
              [
                "[building energy], [explosive]",
                "점점 커짐, 폭발함"
              ]
            ]
          },
          {
            "id": "signs",
            "title": "괄호와 글자",
            "head": [
              "쓰는 것",
              "효과"
            ],
            "code": "first",
            "rows": [
              [
                "[Chorus - anthemic]",
                "대시 뒤에 세부 사항 하나. 여러 개를 이어 쓰면 모델이 혼란스러워하거나 태그를 부릅니다."
              ],
              [
                "We rise again (again)",
                "둥근 괄호는 백 보컬이나 에코를 만듭니다. 안의 말은 불리므로 (whisper) 같은 지시는 여기에 넣지 않습니다."
              ],
              [
                "WE RISE AGAIN!",
                "대문자는 더 강하게, 외침에 가깝게 만듭니다."
              ],
              [
                "Aliiive",
                "길게 늘인 모음. 신뢰하기 어렵습니다. 모델이 건너뛰거나 잘못 발음할 수 있습니다."
              ]
            ]
          },
          {
            "id": "rules",
            "title": "줄을 쓰는 방법",
            "tone": "tips",
            "items": [
              "한 줄에 6~10음절이 가장 좋습니다. 벌스마다 같은 위치의 줄은 한두 음절 차이 이내로 길이를 맞추세요.",
              "한 줄은 한 호흡에 들어가야 합니다. 긴 줄은 둘로 나누세요.",
              "곡의 중심 이미지를 하나 정하고 여러 면에서 바라보세요. 예쁜 단어 모음(\"neon skies, electric hearts\")은 공허하게 들립니다.",
              "코러스는 부를 때마다 모두 쓰세요.",
              "노래 없는 음악을 만들려면 가사 위의 \"보컬 없음\"을 체크하세요.",
              "가사는 곡의 언어로, 태그는 영어로 쓰세요."
            ]
          },
          {
            "id": "length",
            "title": "필요한 텍스트의 양",
            "intro": "개발자의 추정치입니다. 느린 곡에서는 같은 가사도 더 오래 걸립니다. 망설여지면 더 긴 길이를 고르세요. 그렇지 않으면 곡이 서두르는 것처럼 들립니다.",
            "head": [
              "곡의 구성",
              "길이"
            ],
            "rows": [
              [
                "벌스 2개와 코러스 2개",
                "2:00–2:30부터"
              ],
              [
                "위와 같고 브리지 포함",
                "3:00–4:00"
              ],
              [
                "위와 같고 인트로와 아웃트로 포함",
                "3:30–4:30"
              ],
              [
                "인트로 또는 아웃트로",
                "5–10초"
              ],
              [
                "솔로 또는 간주",
                "5–15초"
              ]
            ]
          },
          {
            "id": "example",
            "title": "예시",
            "examples": [
              {
                "text": "[Intro - piano]\n\n[Verse 1]\nSnow is settling on the line\nTrains are fading out of view\nStill I hold this hand of mine\nOpen for a word from you\n\n[Pre-Chorus]\nWhile the signal lights still glow\nI walk on through falling snow\n\n[Chorus - powerful]\nCome back home, I am awake\nThere is light behind the door (light behind the door)\nEvery road you ever take\nLeads you to this room once more\n\n[Guitar Solo]\n\n[Bridge - whispered]\nHush now, listen to the snow\nCounting down the days to spring\n\n[Final Chorus]\nCome back home, I am awake\nThere is light behind the door (light behind the door)\nEvery road you ever take\nLeads you to this room once more\n\n[Outro - fade out]"
              }
            ]
          }
        ]
      }
    },
    "aceMusic": {
      "style": {
        "title": "ACE Music: 스타일 작성법",
        "lead": "ACE Music은 문장으로 쓴 설명과 쉼표로 구분한 태그를 똑같이 잘 받아들입니다. 먼저 모델이 템포, 조, 박자, 길이, 언어, 그리고 내 스타일을 더 자세히 푼 자체 버전으로 이루어진 계획을 씁니다. 음악은 그 계획에 따라 만들어집니다.",
        "sections": [
          {
            "id": "dims",
            "title": "설명할 항목",
            "intro": "단어는 개발자의 200개 예시에서 가져왔고, 행의 순서는 개발자의 조언을 따릅니다.",
            "head": [
              "항목",
              "단어"
            ],
            "code": "second",
            "rows": [
              [
                "장르",
                "honky tonk, retrowave, synthwave, bossa nova, symphonic metal, nu-disco, rocksteady, chamber pop, afro-fusion, lo-fi hip hop"
              ],
              [
                "목소리",
                "warm male vocals, expressive female vocal, raspy, breathy, falsetto, belting, duet, choir, gang vocals, stacked harmonies, rap flow"
              ],
              [
                "악기",
                "fingerpicked acoustic guitar, upright bass, brushed drums, Rhodes, pedal steel, 808s, synth pads, brass stabs, saxophone solo, accordion"
              ],
              [
                "분위기",
                "melancholic, bittersweet, anthemic, intimate, uplifting, nostalgic, dramatic, tender, hopeful"
              ],
              [
                "믹스",
                "clean modern mix, wide spacious mix, crisp, polished, lo-fi, vinyl crackle, gated reverb, close-mic dry production"
              ],
              [
                "리듬",
                "four-on-the-floor, syncopated, half-time, shuffle, walking bass, offbeat chops, double-kick"
              ],
              [
                "곡의 구성",
                "intimate verses, chorus widens, half-time bridge, builds to a powerful final chorus"
              ]
            ]
          },
          {
            "id": "rules",
            "title": "작성 방법",
            "tone": "tips",
            "items": [
              "정확한 하위 장르가 일반적인 단어보다 낫습니다. \"country\" 대신 \"honky tonk\", \"rock\" 대신 \"metalcore\".",
              "아티스트가 아니라 소리를 설명하세요. 드문 악기는 이름만 쓰면 됩니다: oud, guzheng, pan flute.",
              "개발자 예시의 절반은 350자보다 길지만 30자 정도로 짧은 것도 있습니다.",
              "템포, 조, 박자는 \"설정\"의 각 입력란에서 정하세요. 스타일에 쓰면 힌트일 뿐이며, 우리 검증에서는 쓴 템포가 계획에 유지된 곡이 약 3분의 1이었습니다.",
              "스스로 모순되지 마세요. \"a slow, high-energy dance track\" 같은 경우 계획은 한쪽으로 정하는데, 항상 내가 원하는 쪽은 아닙니다.",
              "스타일은 영어로, 가사는 곡의 언어로 쓰세요. 개발자는 이것이 가장 안전한 조합이라고 합니다. 스타일에 다른 언어를 써도 됩니다.",
              "거의 마음에 든다면 먼저 다른 seed를 시도하고 그다음에 단어를 바꾸세요."
            ]
          },
          {
            "id": "lock",
            "title": "\"내 스타일 그대로 유지\"",
            "tone": "note",
            "items": [
              "체크하지 않으면 계획이 내 스타일을 확장하며, 요청하지 않은 악기와 목소리를 추가할 수 있습니다.",
              "체크하면 내 단어가 바뀌지 않고 그대로 전달됩니다. 모든 단어가 중요할 때나 구성을 간소하게 하고 싶을 때 도움이 됩니다.",
              "단독 악기 하나만 나온다는 보장은 없습니다. 모델이 다른 악기를 추가할 수도 있습니다.",
              "템포나 조를 고정하지는 않습니다. 그것들은 각자의 입력란이 있습니다."
            ]
          },
          {
            "id": "instrumental",
            "title": "노래 없는 음악",
            "items": [
              "스타일에 \"instrumental\"이라고 쓰고 음악이 어떻게 전개되는지 설명하세요: 무엇이 먼저 들어오는지, 어디서 조용해지는지, 클라이맥스는 어디인지.",
              "가사에는 섹션 태그만 남기거나 아무것도 쓰지 마세요. 가사가 한 줄만 있어도 곡이 됩니다."
            ]
          },
          {
            "id": "examples",
            "title": "예시",
            "examples": [
              {
                "label": "개발자",
                "text": "Retrowave, punch drums, crunch guitars, female expressive vocal, background voices, brass orchestra, saxophone solo, electric guitar solo, staccato strings"
              },
              {
                "label": "개발자",
                "text": "Modern Musical Theatre, elements of pop, female vocals"
              },
              {
                "label": "개발자",
                "text": "country, Dusty modern country with twangy Telecasters, steady train-beat drums, warm male vocals; verses stay storytelling and intimate, chorus widens with stacked harmonies and ringing slide guitar, a brief half-time lift on the last hook for an anthemic singalong finish"
              },
              {
                "label": "곡",
                "text": "Melancholic indie pop with a warm, close female vocal. Fingerpicked acoustic guitar and soft synth pads carry intimate verses, then live drums and stacked harmonies open up a wide, bittersweet chorus. Clean modern mix."
              },
              {
                "label": "노래 없음",
                "text": "Cinematic instrumental. A lone felt piano opens quietly, warm strings join in the middle, then full orchestra and deep drums build to a hopeful climax before the piano returns alone. Wide, spacious mix."
              }
            ]
          }
        ]
      },
      "lyrics": {
        "title": "ACE Music: 가사 작성법",
        "lead": "가사는 스타일만큼 곡을 이끕니다. 섹션 태그 뒤에 누가 노래하고 무엇이 연주되는지 쓸 수 있습니다. 개발자의 예시는 거의 모두 이렇게 쓰여 있습니다.",
        "sections": [
          {
            "id": "tags",
            "title": "섹션 태그",
            "intro": "태그는 한 줄에 따로 쓰고 섹션 사이에는 빈 줄을 둡니다. 곡의 언어와 상관없이 태그는 영어로 씁니다.",
            "head": [
              "태그",
              "의미"
            ],
            "code": "first",
            "rows": [
              [
                "[Intro]",
                "도입부. 보통 가사 없음."
              ],
              [
                "[Verse 1], [Verse 2]",
                "벌스. 번호를 붙입니다."
              ],
              [
                "[Pre-Chorus]",
                "코러스로 올라가는 구간."
              ],
              [
                "[Chorus]",
                "코러스. 번호를 붙이지 않습니다."
              ],
              [
                "[Post-Chorus]",
                "코러스 직후의 짧은 부분."
              ],
              [
                "[Bridge]",
                "브리지: 끝 무렵의 새로운 전개."
              ],
              [
                "[Final Chorus]",
                "마지막이자 가장 큰 코러스."
              ],
              [
                "[Guitar Solo], [Instrumental Break]",
                "솔로와 브레이크, 가사 없음."
              ],
              [
                "[Breakdown], [Build]",
                "에너지가 떨어졌다가 오르는 부분."
              ],
              [
                "[Outro]",
                "마무리."
              ]
            ]
          },
          {
            "id": "notes",
            "title": "대시 뒤의 메모",
            "intro": "섹션을 이끄는 가장 강력한 방법입니다: [Chorus - Full Band, Stacked Harmonies]. 보통 영어로 된 짧은 구절 한두세 개를 쉼표로 구분합니다.",
            "head": [
              "대상",
              "개발자가 쓰는 것"
            ],
            "code": "second",
            "rows": [
              [
                "누가 노래하는가",
                "Male Lead, Female Vocal, Male & Female Duet, Gang Vocals, Stacked Harmonies, Choir"
              ],
              [
                "노래하는 방식",
                "Whispered, Spoken Word, Falsetto, Rap, Ad-libs"
              ],
              [
                "무엇이 연주되는가",
                "Acoustic Guitar, Synth Arpeggio, Strings, Brass Stabs, Walking Bass, Handclaps"
              ],
              [
                "에너지",
                "Stripped Back, Build, Half-Time, Full Band, Biggest Chorus, Fade"
              ]
            ]
          },
          {
            "id": "signs",
            "title": "그 밖에 쓸 수 있는 것",
            "head": [
              "쓰는 것",
              "효과"
            ],
            "code": "first",
            "rows": [
              [
                "(Ooh-ooh)",
                "백 보컬과 애드리브: 한 줄에 따로 쓰거나 줄 끝에 씁니다. 둥근 괄호 안은 모두 불리므로 지시는 넣지 않습니다."
              ],
              [
                "Na na na, hey!",
                "보컬 소리(보칼리제)는 들리는 대로 씁니다."
              ],
              [
                "[Guitar Solo - Twangy Telecaster Lick]",
                "아래에 줄이 없는 태그는 노래 없는 음악이 됩니다."
              ],
              [
                "[Verse 1 - Male Lead], [Verse 2 - Female Lead]",
                "섹션별 듀엣. 스타일에도 언급하세요. 설정이 아니라 요청이므로 모델이 따르지 않을 수 있습니다."
              ]
            ]
          },
          {
            "id": "rules",
            "title": "줄을 쓰는 방법",
            "tone": "tips",
            "items": [
              "한 줄에 한 구절. 개발자의 영어 곡에서 보통 한 줄은 약 35자입니다. 줄이 너무 길면 모델이 서둘러 지나갑니다.",
              "한 섹션의 줄 길이를 비슷하게 맞추세요. 개발자는 보통 벌스 5줄, 코러스 6줄, 프리코러스나 브리지 4줄을 씁니다.",
              "코러스는 매번 쓰세요. 한 번만 쓰면 한 번만 불립니다. 반복마다 메모를 바꾸면 곡이 커지게 만들 수 있습니다.",
              "개발자는 줄 끝에 마침표나 쉼표를 거의 쓰지 않지만 \"?\"와 \"!\"는 남깁니다. 줄 전체를 대문자로 쓰지도 않습니다.",
              "이모지, 줄 번호, 메모는 넣지 마세요.",
              "스타일과 가사를 합쳐 4096자 이내여야 합니다."
            ]
          },
          {
            "id": "length",
            "title": "필요한 텍스트의 양",
            "intro": "길이를 \"자동\"으로 두면 모델이 정합니다. 아래는 우리 검증에서 나온 결과이며 편차가 큽니다. 길이를 직접 정할 때 가사가 너무 적으면 긴 연주 구간이 남고, 너무 많으면 들어가지 않을 수 있습니다.",
            "head": [
              "부르는 줄 수",
              "곡 길이"
            ],
            "rows": [
              [
                "4",
                "30–40초"
              ],
              [
                "8",
                "55–75초"
              ]
            ],
            "items": [
              "3분짜리 곡이라면 개발자는 벌스 두 개, 프리코러스, 코러스 두세 개, 브리지를 제안합니다."
            ]
          },
          {
            "id": "lang",
            "title": "다른 언어로 된 곡",
            "items": [
              "가사는 로마자가 아니라 그 언어의 고유 문자로 쓰세요. 모델은 텍스트로 언어를 판단합니다. 스타일과 태그는 영어로 두세요.",
              "30개 언어의 샘플은 \"ACE Music 예시\"에 있습니다.",
              "목소리가 금속성으로 들리나요? \"성능 설정\" 옆의 \"?\"를 열어 보세요. 시도해 볼 만한 값 세트가 있습니다."
            ]
          },
          {
            "id": "example",
            "title": "예시",
            "examples": [
              {
                "text": "[Intro - Clean Guitar, Soft Pads]\n\n[Verse 1 - Stripped Back, Female Lead]\nCoffee and the sound of rain\nOpen notebook on the floor\nYou and I are here again\nLearning what we came here for\n\n[Pre-Chorus - Build, Snare Roll]\nAnd it all comes into view\nMorning light is breaking through\n\n[Chorus - Full Band, Stacked Harmonies]\nLift me up above the clouds\nWhere the wind still knows our names\nFar away from all the crowds\nNothing has to stay the same\n(Ooh-ooh)\n\n[Guitar Solo - Melodic, Warm Overdrive]\n\n[Bridge - Half-Time, Whispered]\nOnly listen, only stay\nWe have found another way\n\n[Final Chorus - Biggest Chorus, Stacked Harmonies]\nLift me up above the clouds\nWhere the wind still knows our names\nFar away from all the crowds\nNothing has to stay the same\n(Ooh-ooh)\n\n[Outro - Guitar Alone, Fade]"
              }
            ]
          }
        ]
      }
    },
    "stableAudio": {
      "style": {
        "title": "Stable Audio: 스타일 작성법",
        "lead": "Stable Audio는 샘플과 음악 라이브러리로 학습했기 때문에 그 방식의 설명을 가장 잘 이해합니다. 들리는 것과 녹음된 방식에 대한 영어 문장 하나 이상입니다. 알아들을 수 있게 노래하지 못하므로 여기에는 가사 입력란이 없습니다.",
        "sections": [
          {
            "id": "music",
            "title": "음악",
            "intro": "주된 것에서 세부로 가세요: 장르, 악기와 리듬, 분위기, 그다음 전개와 사운드.",
            "head": [
              "항목",
              "표현 방법"
            ],
            "code": "second",
            "rows": [
              [
                "장르와 시대",
                "UK bass-flavoured tech-house, 90s garage rock, dream-like synthpop, jazz ballad"
              ],
              [
                "악기와 그 소리",
                "close-mic'd electric piano, tape-driven rattly drum kit, syncopated 808 bass, gliding synth leads"
              ],
              [
                "리듬",
                "pumping four-to-the-floor kick, brushed drums, laid-back swing"
              ],
              [
                "분위기 또는 장면",
                "the last tune of a DJ set, a long car journey with friends, a 70s TV show theme"
              ],
              [
                "전개",
                "long filtered build, synth leads that build to a climax, drums drop out"
              ],
              [
                "녹음",
                "cavernous reverb, live studio, tape saturation, vintage"
              ],
              [
                "템포",
                "124 BPM"
              ]
            ]
          },
          {
            "id": "sfx",
            "title": "사운드",
            "intro": "세 가지 질문에 답하세요: 무엇이 소리를 내는가, 무슨 일이 일어나는가, 어떻게 녹음되었는가.",
            "head": [
              "항목",
              "표현 방법"
            ],
            "code": "second",
            "rows": [
              [
                "음원과 재질",
                "wooden desk drawer, 14-inch hi-hats, heavy metal gate, glass bottle"
              ],
              [
                "동작",
                "slamming shut, creaking open slowly, played tightly closed, dropped onto concrete"
              ],
              [
                "감쇠",
                "very fast decay, zero ring, long reverb tail"
              ],
              [
                "장소",
                "in a stone hallway, outdoors, in a dead room, underwater"
              ],
              [
                "거리와 움직임",
                "close-up, distant, muffled, passing from left to right, approaching then fading away"
              ],
              [
                "사건의 순서",
                "metal hit, then glass break, then wood crack"
              ],
              [
                "녹음과 가공",
                "vintage ribbon mic, natural recording, a touch of analog distortion"
              ]
            ]
          },
          {
            "id": "tags",
            "title": "서비스 태그",
            "intro": "선택 사항이지만 개발자는 권장합니다. 결과가 더 일관됩니다. TrackType 태그를 쓰지 않으면 폼이 직접 추가합니다(\"서비스 태그 추가\" 설정).",
            "head": [
              "태그",
              "용도"
            ],
            "code": "first",
            "rows": [
              [
                "TrackType: Music, VocalType: Instrumental",
                "목소리 없는 트랙 전체."
              ],
              [
                "TrackType: Instrument",
                "단일 악기 또는 파트. 맨 앞에 두세요."
              ],
              [
                "TrackType: SFX",
                "효과음 또는 샘플."
              ],
              [
                "Genre: Funk, Genre: Jazz",
                "장르. 여러 개도, 관련 없는 것들도 괜찮습니다."
              ],
              [
                "Instruments: Guitar, Bass, Piano",
                "구성 악기."
              ],
              [
                "Format: Duo",
                "듀오처럼 여러 악기가 함께 연주되는 경우."
              ]
            ]
          },
          {
            "id": "length",
            "title": "어떤 길이를 고를까",
            "intro": "길이는 말이 아니라 입력란에서 설정하세요. 설명하는 내용에 맞는 길이일 때 결과가 더 좋습니다. 문 닫는 소리에 1분은 필요 없습니다. Medium 모델은 6:20까지, small 모델은 2:00까지입니다.",
            "head": [
              "만들려는 것",
              "길이"
            ],
            "rows": [
              [
                "타격음, 클릭음",
                "1–3 s"
              ],
              [
                "동작: 발소리, 문",
                "3–6 s"
              ],
              [
                "배경: 비, 거리",
                "6–15초 이상"
              ],
              [
                "루프",
                "6–20 s"
              ],
              [
                "악기 하나의 파트",
                "20–180 s"
              ]
            ]
          },
          {
            "id": "rules",
            "title": "작성 방법",
            "tone": "tips",
            "items": [
              "영어만 사용하세요. 모델은 다른 언어를 더 잘 이해하지 못합니다. \"어시스턴트로 쓰기\" 창에서 자신의 언어로 아이디어를 설명하면 어시스턴트가 영어 설명을 씁니다.",
              "가장 중요한 것을 맨 앞에 쓰세요. 모델은 256토큰, 약 150단어를 읽고 나머지는 조용히 버립니다.",
              "악기가 어떻게 들리고 어떻게 녹음되었는지 쓰세요. 그냥 \"guitar\"가 아니라 \"delicate finger picking, cavernous reverb\".",
              "듣고 싶은 것을 설명하세요. \"피할 것\" 입력란은 \"설명 충실도\"가 1이 아닐 때만 작동합니다.",
              "템포는 숫자로 쓰되 귀로 확인하세요. 개발자는 정밀도를 약속하지 않습니다. 조에 대해서도 아무 말이 없습니다.",
              "\"singer\"나 \"vocals\" 같은 단어와 가사 줄은 도움이 되지 않습니다. 기껏해야 알아들을 수 없는 목소리 비슷한 소리가 나옵니다.",
              "모델은 매끄럽게 이어지는 루프를 보장하지 않습니다. 이음새를 다듬어야 할 수 있습니다."
            ]
          },
          {
            "id": "examples",
            "title": "예시",
            "examples": [
              {
                "label": "음악",
                "text": "House music that encapsulates the feeling of being at a festival in the sunny weather with all your friends 124 BPM"
              },
              {
                "label": "음악",
                "text": "A dream-like Synthpop instrumental that would accompany a dream-sequence in a surrealist movie 120 BPM"
              },
              {
                "label": "파트",
                "text": "TrackType: Instrument, a sombre solo acoustic guitar track with cavernous reverb and delicate finger picking."
              },
              {
                "label": "파트",
                "text": "TrackType: Instrument, Format: Duo, a dynamic Latin drums and percussion track."
              },
              {
                "label": "사운드",
                "text": "A classic, natural recording of 14-inch hi-hats played tightly closed. Zero ring and a very fast decay."
              },
              {
                "label": "사운드",
                "text": "Wooden door creaking open slowly in an old house, echoing interior, eerie tone."
              },
              {
                "label": "배경",
                "text": "Heavy rain hitting a metal roof during a thunderstorm, distant thunder rumbles, stereo, realistic ambience."
              }
            ]
          }
        ]
      }
    }
  },
  "header": {
    "guide": {
      "steps": [
        {
          "title": "엔진 고르기",
          "text": "만들기 화면을 엽니다. 왼쪽에 엔진이 있습니다: YuE2, ACE-Step, Stable Audio, ACE Music. 보컬이 있는 첫 곡에는 YuE2를 고르세요. 멈춰 있을 때 폼의 메인 버튼은 \"YuE2-3B 시작하고 만들기\"로 표시되며 엔진을 직접 시작합니다. 처음 시작에는 몇 분이 걸립니다."
        },
        {
          "title": "곡 설명하기",
          "text": "폼에 가사와 스타일을 입력하세요. 또는 폼 머리글의 \"어시스턴트로 쓰기\"를 눌러 아이디어를 한 문장으로 설명하면 어시스턴트가 입력란을 채웁니다. 길이와 테이크 수를 고르고 메인 버튼을 누르세요."
        },
        {
          "title": "테이크 듣기",
          "text": "테이크는 폼 옆의 세션에 나타납니다(휴대폰에서는 아래). 기다리는 동안 테이크의 행에 진행 상황이 표시됩니다. 먼저 엔진 시작, 그다음 곡 만들기입니다. 만든 것은 모두 자동으로 라이브러리에 저장됩니다."
        },
        {
          "title": "스템으로 분리",
          "text": "보컬, 드럼, 베이스, 그 외를 클릭 한 번으로: 테이크 메뉴의 스템으로 분리, 라이브러리의 스템과 음표 탭, 또는 에디터에서 바로."
        },
        {
          "title": "에디터에서 완성하기",
          "text": "스템을 레인에 배치하고, AI 편곡기로 파트를 추가하고, 이펙트를 설정하세요."
        },
        {
          "title": "내보내기",
          "text": "WAV나 MP3로 믹스다운하거나, 레인을 Reaper 프로젝트 또는 DAWproject와 함께 내보내세요."
        }
      ],
      "compare": [
        {
          "label": "이럴 때 좋음",
          "ace": "빠른 곡과 연주곡, 변형을 연달아 여러 개",
          "yue": "보컬이 있는 곡 전체를 한 번에",
          "sa3": "연주곡, 효과음, 샘플. 에디터에서 오디오를 채우고 이어 붙이기도 가능",
          "am": "48 kHz로 최대 10분 길이의 보컬이 있는 노래, 직접 보고 편집할 수 있는 음표"
        },
        {
          "label": "트랙으로 작업",
          "ace": "커버, 구간 다시 칠하기, 파트 추가, 파트 빼기, 이어서 만들기",
          "yue": "다른 트랙의 멜로디로 곡 만들기: 양식에서 멜로디, 그다음 내 것을 고르고 SheetSage2 또는 MIDI 파일 사용",
          "sa3": "구간 다시 칠하기, 이어서 만들기, 다른 스타일의 커버(오디오에서 오디오로). 믹스 위에 파트를 얹지는 못합니다",
          "am": "라이브러리의 어떤 트랙이든 커버(멜로디와 코드를 따라갑니다), 특정 지점부터 테이크 다시 만들기, 곡에서 음표 만들기"
        },
        {
          "label": "나만의 스타일",
          "ace": "내 트랙으로 학습한 LoRA",
          "yue": "없음",
          "sa3": "없음(LoRA 지원 예정)",
          "am": "아니요(스타일이 곧 설명입니다. \"내 스타일 그대로 유지\"가 그대로 지켜 줍니다)"
        },
        {
          "label": "길이",
          "ace": "10~300초, 한 번에 테이크 1, 2 또는 4개",
          "yue": "가사가 필요한 만큼 또는 1~8분. 한 번에 테이크 1~4개",
          "sa3": "최대 6분(medium) 또는 2분(small). 한 번에 테이크 1, 2 또는 4개, 길이는 실행마다 초 단위",
          "am": "최대 10분(비워 두면 가사에 따라 결정, 최소 30초), 한 번에 1~4테이크"
        },
        {
          "label": "MIDI",
          "ace": "없음",
          "yue": "트랙이나 스템을 MIDI로(MuScriptor)",
          "sa3": "없음",
          "am": "음표는 MIDI와 DAW로 내보낼 수 있습니다"
        },
        {
          "label": "라이선스",
          "ace": "MIT: 상업적 이용 가능. 게시 전에 최신 약관을 확인하세요",
          "yue": "CC BY-NC 4.0과 제작자 허가: 개인은 곡을 판매하고 수익화할 수 있고, 회사는 라이선스가 필요합니다",
          "sa3": "Stability AI Community License: 연 매출 100만 달러 미만은 무료. 연주곡 전용, 보컬 불가",
          "am": "ACE Music v1 Flash Community License: 결과물은 상업적 용도를 포함해 자유롭게 사용 가능. ACE Music(acemusic.ai)을 크레딧에 표기하세요"
        }
      ]
    },
    "helpSections": {
      "idea": {
        "text": "홈 화면에서 곡, 연주곡 또는 사운드를 한두 문장으로 설명하고 엔진을 고르세요. 가사 언어와 프롬프트를 누가 쓸지는 \"자세히\"에 있습니다. \"가사와 스타일 쓰기\"(ACE-Step 연주곡은 \"스타일 쓰기\")에서는 프롬프트 어시스턴트(로컬 Qwen3.5 모델)가 엔진 형식에 맞춰 프롬프트를 씁니다: 스타일 태그, 섹션별 가사, 템포, 조. 그것을 편집하거나, 생성하거나, 엔진의 폼에서 열 수 있습니다. 사운드의 경우 어시스턴트가 Stable Audio 설명을 씁니다. 어시스턴트 모델이 없으면 입력한 문장이 그대로 폼에 들어갑니다. 만들기 화면에서는 YuE2와 ACE Music 폼의 머리글과 ACE-Step의 직접 쓴 가사에 있는 \"어시스턴트로 쓰기\" 버튼이 같은 일을 합니다. ACE-Step의 설명으로 만들기 모드와 Stable Audio에서는 입력란 안의 ✦ 버튼입니다. 어시스턴트의 모델과 장치는 모델 및 설정에서 지정합니다."
      },
      "local": {
        "text": "생성은 이 컴퓨터에서 이루어지며 클라우드 서비스를 쓰지 않습니다. 모델은 처음 실행할 때 한 번 다운로드됩니다. 모델마다 자체 라이선스가 있고, 생성된 트랙은 그것을 만든 모델의 라이선스를 따릅니다. 바닥글의 \"모델 및 라이선스\"를 보세요. YuE2-3B는 개인이 자기 이름으로 쓸 때 상업적 용도를 포함해 무료입니다. 회사는 제작자에게서 라이선스를 받아야 합니다."
      }
    }
  },
  "footer": {
    "yueNote": "가중치는 CC BY-NC 4.0에 개별 제작자 허가가 더해진 것입니다. 개인은 곡을 게시, 판매, 수익화할 수 있고 의뢰 작업도 포함됩니다. 회사는 YuE2 제작자에게서 라이선스를 받아야 합니다. 가중치 자체는 판매할 수 없습니다. 선택 어댑터로 만든 연주곡은 비상업적 용도 전용입니다.",
    "demucsNote": "스템 분리. 코드는 MIT이지만, 사전 학습된 가중치의 라이선스는 명확하지 않다고 제작자가 밝혔습니다."
  },
  "home": {
    "engineLine": "{engine}: {what}",
    "openForm": "폼 열기",
    "openFormTitle": "만들기의 {engine} 폼. 문구와 종류가 함께 넘어갑니다",
    "reuseFailed": "이 트랙의 설정을 찾지 못했습니다.",
    "recentSongs": "최근 곡",
    "takes": "테이크 {n}개 | 테이크 {n}개",
    "byNotes": "음표로",
    "byNotesTip": "주어진 음표대로 노래",
    "takesGroup": "테이크",
    "takePlaying": "재생 중",
    "takeFavorite": "즐겨찾기",
    "moreTakes": "테이크 {n}개 더 | 테이크 {n}개 더",
    "fewerTakes": "테이크 적게 보기"
  },
  "aceGen": {
    "modeDescribeShort": "설명",
    "modeOwnShort": "가사",
    "lengthOwn": "지금은 직접 정한 길이입니다: {v}. \"모든 파라미터\" 창의 슬라이더로 정합니다.",
    "manual": {
      "bpm": "템포, BPM"
    },
    "bySimpleLead": "위의 스타일로 곡을 만들 때 ACE-Step은 가사를 직접 씁니다. 그 전에 가사를 읽고 고치려면 지금 쓰게 하세요.",
    "bySimpleWrite": "지금 가사 쓰기",
    "bySimpleOwn": "직접 쓰기",
    "styleHintFull": "쉼표로 구분한 태그 또는 문장, 영어를 권장합니다. 모델 제작자의 예시는 모두 영어입니다."
  },
  "yueGen": {
    "instrumental": {
      "vocalsShort": "보컬",
      "instrumentalShort": "가사 없음"
    },
    "styleNonLatin": "{engine}은(는) 영어 스타일 태그를 이해합니다. 스타일을 어떻게 이름 붙일지 모르겠다면 폼 머리글의 \"어시스턴트로 쓰기\"를 눌러 아이디어를 한 문장으로 설명하세요. 어시스턴트가 태그를 고릅니다.",
    "manual": {
      "params": {
        "steps": "스텝"
      }
    },
    "help": {
      "cot": {
        "lead": "플랜은 YuE2가 소리를 내기 전에 쓰는 것, 즉 멜로디와 그에 붙는 코드입니다. 보통 폼이 멜로디 패널의 두 질문으로 알아서 정합니다: YuE2가 스스로 작곡할 때의 \"멜로디와 코드를 먼저 구상\"과, 폼에 음표가 있을 때의 \"음표의 코드로 노래\"입니다. 플랜을 직접 정하려면 \"모든 파라미터\" 창의 멜로디 그룹에 있는 플랜 행을 쓰세요. 기본값은 자동입니다. \"멜로디와 코드를 먼저 구상\" 체크박스는 기본적으로 켜져 있습니다."
      },
      "advanced": {
        "rules": [
          "태그와 가사가 먼저입니다. 곡이 \"그게 아니다\" 싶다면 이 설정이 아니라 그것들이 원인입니다. 파라미터는 결과를 다듬을 뿐 성격을 바꾸지 않습니다.",
          "한 번에 한 입력란만, seed는 그대로. 그래야 변경의 효과를 들을 수 있습니다. seed를 바꾸면 모든 것이 바뀝니다.",
          "미세 조정보다 테이크입니다. seed를 달리한 테이크 3~4개가 한 시간 동안 숫자를 만지는 것보다 나은 경우가 많습니다."
        ]
      }
    }
  },
  "sa3Gen": {
    "examples": {
      "title": "설명 예시",
      "hint": "클릭하면 설명이 스타일에 들어갑니다. \"이전 내용으로 되돌리기\"로 취소할 수 있습니다.",
      "items": {
        "lofi": "공부용 로파이 힙합",
        "synthwave": "밤의 신스웨이브",
        "ambient": "차분한 앰비언트 패드",
        "drums": "펑크 드럼 루프",
        "orchestra": "웅장한 오케스트라 고조",
        "rain": "창문에 내리는 비",
        "forest": "새벽의 숲",
        "door": "문이 쾅 닫히는 소리",
        "whoosh": "빠른 휙 소리",
        "coins": "탁자 위의 동전"
      }
    },
    "manual": {
      "perVariant": "테이크마다 설명",
      "needTwo": "테이크가 둘 이상일 때"
    },
    "translateHint": "Stable Audio는 영어를 가장 잘 이해합니다. 어시스턴트가 내 글에서 영어 프롬프트를 쓰거나 번역만 해 줄 수 있습니다.",
    "perVariant": "테이크마다 설명",
    "perVariantHint": "각 테이크가 자기 텍스트를 받아 한 번에 생성됩니다. 같은 설정에서 두 설명을 A/B로 비교합니다.",
    "variantPrompt": "테이크 {n}",
    "needPrompts": "먼저 모든 테이크를 설명하세요."
  },
  "editor": {
    "dock": {
      "tabs": {
        "roll": "음표",
        "mixer": "믹서",
        "sfx": "샘플"
      }
    },
    "addTrack": "트랙 추가",
    "start": {
      "title": "어디서 시작할까요?",
      "library": "라이브러리의 트랙",
      "libraryHint": "완성된 곡: 자르고, 믹스하고, 목소리와 악기로 분리합니다.",
      "instrumentHint": "멜로디, 베이스 또는 코드: 음표를 그리고 연주할 사운드를 고릅니다.",
      "drumsHint": "곡에 쓸 비트: 그리드에 타격음을 놓으면 드럼 키트가 연주합니다.",
      "file": "컴퓨터의 파일",
      "fileHint": "곡, 녹음 또는 MIDI. 곡은 스템으로 분리하면서 음표도 한꺼번에 쓸 수 있습니다.",
      "drop": "오디오나 MIDI를 여기에 바로 놓을 수 있습니다. 곡은 스템으로 분리하면서 음표도 한꺼번에 쓸 수 있습니다.",
      "adding": "추가하는 중…",
      "notes": "만들기의 음표",
      "notesHint": "멜로디, 악기, 코드가 각각 트랙 하나가 됩니다.",
      "notesNone": "만들기 화면에서 음표를 썼을 때를 위한 것입니다. 지금은 없습니다.",
      "midiHint": "다른 프로그램의 음표: 각 파트가 트랙 하나가 됩니다."
    },
    "import": {
      "title": "이 파일을 어떻게 할까요?",
      "notes": "스템으로 분리하고 음표 쓰기",
      "notesHint": "보컬, 드럼, 베이스, 그 외가 각각의 음표와 함께 아래에 놓입니다. 바꾸거나 다른 사운드로 연주할 수 있습니다.",
      "notesEngine": "YuE2가 음표를 씁니다. 다른 모델이 실행 중이면 중지됩니다.",
      "stems": "스템으로 분리",
      "stemsHint": "오디오 트랙 네 개: 보컬, 드럼, 베이스, 그 외.",
      "asIs": "그대로 추가",
      "asIsHint": "트랙 하나. 나중에 분리할 수 있습니다.",
      "asIsOnly": "파일의 오디오가 담긴 트랙 하나.",
      "noYue": "음표에는 YuE2가 필요한데, 설치되어 있지 않습니다.",
      "noDemucs": "Demucs가 필요한데, 설치되어 있지 않습니다.",
      "progress": "\"{name}\" 가져오는 중",
      "step": {
        "add": "파일",
        "stems": "스템",
        "notes": "음표"
      },
      "count": "{n} / {total}",
      "now": {
        "add": "파일 추가하는 중…",
        "stems": "스템으로 분리하는 중…",
        "starting": "YuE2 시작하는 중…",
        "queued": "비디오 카드를 기다리는 중…",
        "notes": "음표 쓰는 중: {stem}. 스템은 각자의 트랙에 있으니 작업할 수 있습니다."
      },
      "notesLane": "음표: {name}",
      "stop": "중지",
      "retry": "다시 시도",
      "stopped": "중지되었습니다. 준비된 것은 트랙에 남습니다.",
      "stoppedAdd": "중지되었습니다: 파일이 트랙에 추가되지 않았습니다.",
      "busy": "\"{name}\"이(가) 끝날 때까지 기다리거나 먼저 중지하세요.",
      "stemsFailed": "스템으로 분리하지 못했습니다: {error}",
      "notesFailed": "음표를 쓰지 못했습니다({stems}): {error}",
      "doneStems": "파일이 스템으로 분리되었습니다.",
      "doneNotes": "완료: 파일이 스템으로 분리되었고 그 아래에 음표 {n}개가 있습니다. 음표 트랙은 지금 뮤트되어 있습니다. 들으려면 트랙의 M을 끄세요. | 완료: 파일이 스템으로 분리되었고 그 아래에 음표 {n}개가 있습니다. 음표 트랙은 지금 뮤트되어 있습니다. 들으려면 트랙의 M을 끄세요.",
      "noNotes": "파일이 스템으로 분리되었지만 음표는 들리지 않았습니다."
    },
    "emptyHint": "라이브러리의 트랙, 악기 또는 드럼을 추가하거나 트랙에 오디오 파일을 놓으세요",
    "exportedAsNewTrack": "파일을 다운로드했고 라이브러리에도 추가했습니다.",
    "exportedNoDownload": "라이브러리에 저장했습니다(다운로드 없음).",
    "exportedFileOnly": "파일을 다운로드했습니다.",
    "exportToLibrary": "라이브러리에도 추가",
    "exportToLibraryTitle": "WAV 또는 MP3를 새 트랙으로 라이브러리에도 저장합니다",
    "exportMissing": "내보내기가 중지되었습니다: 클립 {names}의 오디오를 불러오지 못했습니다. 트랙을 복원하거나 클립을 삭제하세요. | 내보내기가 중지되었습니다: 클립 {names}의 오디오를 불러오지 못했습니다. 트랙을 복원하거나 클립을 삭제하세요.",
    "exportSilent": "아무것도 들리지 않습니다: 모든 클립 또는 트랙이 뮤트되어 있습니다. 하나의 뮤트를 해제하고 다시 내보내세요.",
    "exportUntitled": "제목 없음",
    "exportNothing": "내보낼 것이 없습니다: 모든 트랙이 비어 있거나 뮤트되어 있습니다.",
    "exportPacking": "파일 묶는 중…",
    "soundInTrash": "휴지통에 있음 — 라이브러리에서 복원하세요",
    "soundInTrashHint": "이 사운드의 원본인 라이브러리 트랙이 휴지통에 있습니다. 아직 재생되지만, 라이브러리에서 복원하지 않으면 30일 후 영구 삭제됩니다.",
    "clipMenu": {
      "label": "클립",
      "open": "클립 메뉴",
      "split": "재생 위치에서 나누기",
      "duplicate": "복제",
      "linked": "연결 복사",
      "linkedHint": "하나의 음표를 편집하면 모든 복사본이 바뀝니다",
      "linkedTip": "연결됨: 하나를 편집하면 모든 복사본이 바뀝니다",
      "unlink": "이후로는 따로 편집",
      "unlinkHint": "이 클립은 복사본을 더 이상 따라가지 않습니다. 음표는 그대로 남습니다",
      "repeatTip": "마디를 반복합니다: 늘리면 다시 재생합니다",
      "repeat": "내용 반복",
      "repeatHint": "길게 늘이면 클립이 그 마디를 계속 반복해서 재생합니다",
      "openNotes": "음표 열기",
      "openBeat": "비트 열기",
      "delete": "삭제",
      "song": "이 멜로디로 곡 만들기",
      "songHint": "음표가 만들기 화면으로 들어갑니다. 가사와 스타일은 거기서 추가합니다",
      "songScope": "가져올 것",
      "scopeClip": "이 클립",
      "scopeLane": "트랙 전체",
      "withChords": "다른 트랙의 코드 포함",
      "singYue": "YuE2로 노래",
      "singAce": "ACE Music으로 노래",
      "noEngine": "멜로디를 노래시키려면 모델 페이지에서 YuE2 또는 ACE Music을 설치하세요.",
      "noNotes": "이 클립에는 노래시킬 음표가 없습니다.",
      "replaceNotes": "만들기 화면에 이미 음표가 있습니다. 바꿀까요? 나중에 되돌릴 수 있습니다.",
      "rollPattern": "클립이 이 마디들을 반복합니다. 여기서의 변경은 모든 반복에서 들립니다."
    },
    "confirmLeave": "저장하지 않고 나갈까요?",
    "recovery": {
      "found": "{time}의 저장되지 않은 변경 사항을 찾았습니다.",
      "restore": "복원",
      "discard": "버리기"
    },
    "snapTitle": "자석: 클립이 그리드에 맞고 가장자리가 이웃 클립에 붙습니다. 드래그하면서 Alt를 누르면 반대로 동작합니다",
    "snapResolution": "자석 그리드 간격",
    "snapRes": {
      "auto": "자동",
      "bar": "마디",
      "beat": "박",
      "1_8": "1/8",
      "1_16": "1/16"
    },
    "rulerSeconds": "초",
    "rulerBars": "마디",
    "barBeatTitle": "마디와 박(4/4)",
    "guide": {
      "steps": [
        {
          "title": "트랙 추가",
          "text": "\"트랙 추가\" 버튼은 메뉴를 엽니다: 라이브러리의 트랙(전체 또는 스템으로), 악기, 드럼, 음표 또는 MIDI. 컴퓨터의 파일은 트랙에 바로 놓을 수 있습니다."
        },
        {
          "title": "클립 배치하기",
          "text": "클립을 드래그해 옮기고 가장자리로 다듬으세요. 나이프(C)는 클릭한 곳에서 클립을 자르고, 지우개(E)는 드래그한 부분을 지웁니다. 페이드는 클립 가장자리의 핸들로 당깁니다."
        },
        {
          "title": "템포 맞추기",
          "text": "BPM 입력란이 프로젝트 템포를 정하고, 클립의 W 버튼이 그 템포에 맞춥니다. \"자석\"은 클립을 그리드에 맞추고, \"초 | 마디\" 스위치는 눈금자와 그리드가 세는 단위를 고릅니다."
        },
        {
          "title": "믹스",
          "text": "트랙 볼륨과 팬, 각 트랙과 마스터에 이펙트 여덟 가지. \"믹서\" 버튼으로 믹서를 표시합니다."
        },
        {
          "title": "저장",
          "text": "\"저장\" 또는 Ctrl+S. 저장하지 않은 변경 사항이 있는 채로 페이지를 떠나면 에디터가 경고하며, 변경 사항의 백업본이 이 브라우저에 남습니다."
        },
        {
          "title": "내보내기",
          "text": "WAV 또는 MP3(다운로드되며, 체크하면 라이브러리에도 추가됨), 또는 Reaper 프로젝트나 DAWproject가 딸린 스템으로 내보내 내 DAW에서 마무리하세요."
        }
      ],
      "clip": [
        "드래그하면 클립이 이동하고 가장자리는 클립을 다듬습니다. 다듬는 동안 파형이 찌그러지지 않으므로 남는 오디오가 그대로 보입니다. 원본 파일은 바뀌지 않습니다.",
        "클립의 버튼은 파형 위에 겹쳐 있으며 마우스를 올리거나 클립을 선택하면 나타납니다. 켜져 있는 것은 항상 보입니다. M은 클립을 뮤트하고, S는 그것만 들리게 하며, W는 프로젝트 템포에 맞추고, 십자는 삭제합니다.",
        "가장자리 핸들로 페이드를 설정합니다. 둘을 합쳐도 클립보다 길어지지 않습니다. 핸들이 없으면 모든 가장자리에 15 ms의 마이크로 페이드가 들어가 자른 곳에서 딱 소리가 나지 않습니다. 자른 클립이 다음 조각으로 바로 이어지는 곳에는 페이드가 없어서 자른 곳이 들리지 않습니다.",
        "트랜스포트의 도구: 선택(V)은 클립을 옮기고 다듬으며, 나이프(C)는 클릭한 곳에서 클립을 자르고, 지우개(E)는 드래그한 부분을 지우거나 클릭하면 클립 전체를 지웁니다. 나이프와 지우개는 그리드와 클립 가장자리에 맞춰집니다. Esc를 누르면 선택으로 돌아갑니다.",
        "S는 선택한 클립을 재생 위치에서 자르고, 선택한 것이 없으면 재생 위치 아래의 모든 클립을 자릅니다. Ctrl+D는 클립 바로 뒤에 복사본을 둡니다.",
        "클립은 반투명하여 타임라인 그리드가 비쳐 보입니다."
      ],
      "tempo": [
        "클립 템포는 추가될 때 처음 30초로 감지됩니다. 감지기는 단순해서 복잡한 소재에서는 틀릴 수 있습니다.",
        "W는 음높이를 바꾸지 않고 클립을 프로젝트 BPM에 맞게 늘립니다.",
        "\"자석\"이 켜져 있으면 드래그한 클립이 그리드 선에 맞고 다른 클립 옆에서는 그 가장자리에 붙습니다. 꺼져 있으면 자유롭게 움직입니다. 드래그하면서 Alt를 누르면 반대로 동작합니다. 그리드 간격은 \"자석\" 옆에서 고릅니다: 자동(확대/축소에 따라감), 마디, 박, 1/8, 1/16. \"초 | 마디\" 스위치는 눈금자가 세는 단위(프로젝트 BPM 기준의 마디와 박, 4/4)를 고릅니다.",
        "\"루프\"는 눈금자의 구간을 반복합니다. 전체를 옮기거나 가장자리를 드래그하세요. \"자석\"이 켜져 있으면 가장자리가 그리드에 맞습니다. 같은 구간이 AI 편곡기의 선택 범위가 됩니다. 구간 밖의 눈금자를 클릭하면 그 위치로 이동합니다."
      ],
      "save": [
        "프로젝트는 이 컴퓨터에 저장됩니다. \"프로젝트로 돌아가기\"를 누르면 목록이 열립니다.",
        "WAV와 MP3는 에디터가 재생하는 것과 같은 오디오 그래프로 오프라인 렌더링되어 다운로드됩니다. \"라이브러리에도 추가\"를 체크하면 라이브러리에도 추가됩니다.",
        "\"스템 + Reaper(.zip)\": 모든 트랙을 프로젝트 시작부터 볼륨, 팬, 이펙트가 적용된 개별 WAV로 내보내며, 템포가 들어 있는 Reaper 프로젝트가 함께 들어갑니다.",
        "DAWproject: Bitwig Studio, Studio One, Cubase용 개방형 형식으로 같은 구성입니다."
      ],
      "tips": [
        "가장 빠른 시작: \"라이브러리의 트랙\"에서 \"스템으로\"를 누르면 트랙이 네 개의 트랙으로 들어옵니다.",
        "\"자석\"을 켜고 BPM을 설정한 뒤 눈금자를 마디로 바꾸면, 자르기와 이동이 박에 맞습니다.",
        "Ctrl+Z는 스템 분리와 편곡기 변형 선택을 포함해 무엇이든 되돌립니다.",
        "공간이 부족한가요? \"믹서\" 버튼으로 믹서를 접거나 패널을 ⋮⋮ 손잡이로 드래그하세요."
      ],
      "limits": [
        "프로젝트는 \"저장\" 또는 Ctrl+S로만 저장됩니다. 이 브라우저는 저장하지 않은 변경 사항의 백업본을 보관하고 다음에 프로젝트를 열 때 되돌려 줍니다.",
        "실행 취소는 최근 30단계를 기억합니다.",
        "템포 감지기는 단순합니다. 복잡한 소재에서는 BPM을 귀로 확인하세요.",
        "DAWproject 파일은 형식 사양을 따르지만 모든 DAW에서 시험해 본 것은 아닙니다."
      ]
    },
    "hotkeys": {
      "keys": [
        {
          "keys": "Space",
          "action": "재생과 일시정지"
        },
        {
          "keys": "S",
          "action": "선택한 클립을 재생 위치에서 자르기, 선택한 것이 없으면 그 아래의 모든 클립"
        },
        {
          "keys": "V / C / E",
          "action": "도구: 선택, 나이프, 지우개"
        },
        {
          "keys": "Del / Backspace",
          "action": "선택한 클립 삭제"
        },
        {
          "keys": "Ctrl+D",
          "action": "선택한 클립 복제"
        },
        {
          "keys": "Ctrl+Shift+D",
          "action": "선택한 클립의 연결 복사: 음표는 둘이 하나로 유지됩니다"
        },
        {
          "keys": "Ctrl+Z",
          "action": "실행 취소, 최대 30단계"
        },
        {
          "keys": "Ctrl+Y / Ctrl+Shift+Z",
          "action": "다시 실행"
        },
        {
          "keys": "Ctrl+S",
          "action": "프로젝트 저장"
        },
        {
          "keys": "Esc",
          "action": "선택 해제하고 선택 도구로 돌아가기"
        },
        {
          "keys": "← →",
          "action": "재생 위치를 그리드 한 칸씩, Shift는 네 칸"
        },
        {
          "keys": "Home / End",
          "action": "처음 또는 끝으로"
        },
        {
          "keys": "+ / −",
          "action": "확대/축소"
        },
        {
          "keys": "?",
          "action": "이 도움말"
        },
        {
          "keys": "Tab",
          "action": "다음 클립, 트랙 또는 핸들"
        }
      ],
      "clipKeys": [
        {
          "keys": "← →",
          "action": "그리드 한 칸 또는 0.1초 이동, Alt는 0.01초"
        },
        {
          "keys": "Shift+← →",
          "action": "클립 줄이기 또는 늘리기"
        },
        {
          "keys": "Enter, ↑ ↓, ← →",
          "action": "클립 안으로: 버튼, 페이드, 다듬기(Esc로 나오기)"
        },
        {
          "keys": "Tab, ← →",
          "action": "루프 가장자리 이동"
        }
      ],
      "mouse": [
        {
          "keys": "Ctrl+휠",
          "action": "확대/축소"
        },
        {
          "keys": "Alt+휠",
          "action": "트랙 높이"
        },
        {
          "keys": "나이프로 클릭",
          "action": "그 자리에서 클립 자르기"
        },
        {
          "keys": "지우개로 드래그",
          "action": "클립의 그 부분 지우기. 클릭하면 클립 전체를 지웁니다"
        },
        {
          "keys": "Alt+드래그",
          "action": "클립, 가장자리 또는 루프: 자석을 반대로"
        },
        {
          "keys": "Shift+드래그",
          "action": "타임라인 스크롤. 가운데 버튼도 됩니다"
        },
        {
          "keys": "눈금자 클릭",
          "action": "이동(루프 구간 밖에서)"
        },
        {
          "keys": "파일을 트랙으로",
          "action": "그 자리에 컴퓨터의 파일을 클립으로 추가"
        }
      ]
    }
  },
  "timeline": {
    "clipKeys": "화살표로 이동합니다. Enter: 버튼과 핸들(위아래로 이동, Esc로 나오기). Shift+F10: 메뉴.",
    "trackColor": "트랙 색상: {color}. 클릭하여 변경",
    "trackColorTitle": "트랙 색상",
    "colors": {
      "purple": "보라",
      "blue": "파랑",
      "cyan": "청록",
      "emerald": "에메랄드",
      "green": "초록",
      "yellow": "노랑",
      "orange": "주황",
      "red": "빨강",
      "pink": "분홍",
      "slate": "슬레이트"
    },
    "volume": "볼륨",
    "warpClip": "프로젝트 템포에 맞추기",
    "warpClipBpm": "프로젝트 템포에 맞추기(클립 템포: {bpm} BPM)"
  },
  "library": {
    "title": "라이브러리의 트랙",
    "filterAllTip": "곡과 트랙. AI 변형과 샘플에는 별도 탭이 있습니다",
    "filters": {
      "all": "트랙"
    }
  },
  "create": {
    "startAndCreateByNotes": "{name} 시작하고 음표로 만들기",
    "assistant": {
      "open": "어시스턴트로 쓰기",
      "openShort": "어시스턴트",
      "title": "어시스턴트",
      "subtitle": "가사와 스타일을 {engine} 폼에 씁니다",
      "subtitleStyle": "스타일을 {engine} 폼에 씁니다",
      "idea": "아이디어",
      "placeholder": {
        "song": "예: 비 오는 밤의 도시를 그린 신스팝",
        "music": "예: 비 오는 저녁에 공부하기 좋은 따뜻한 로파이"
      },
      "what": "쓸 내용",
      "field": {
        "style": "스타일",
        "lyrics": "가사",
        "tempo": "템포와 조"
      },
      "keepHint": "체크하지 않은 것은 폼에 있는 그대로 둡니다.",
      "gpu": "{model}은(는) 그래픽 카드에서 씁니다. 그동안 {engine}은(는) 언로드됩니다.",
      "noun": {
        "style": "스타일",
        "description": "설명",
        "lyrics": "가사",
        "tempo": "템포와 조"
      },
      "and": ", ",
      "replaceOne": {
        "style": "폼에 이미 스타일이 있습니다. 바뀌게 됩니다.",
        "description": "폼에 이미 설명이 있습니다. 바뀌게 됩니다.",
        "lyrics": "폼에 이미 가사가 있습니다. 바뀌게 됩니다.",
        "tempo": "폼에 이미 템포와 조가 있습니다. 바뀌게 됩니다."
      },
      "replaceMany": "폼에 이미 {list}이(가) 있습니다. 바뀌게 됩니다.",
      "replaceUndo": "버튼 하나로 되돌릴 수 있습니다.",
      "enter": "쓰기",
      "cancel": "취소",
      "write": "폼에 쓰기",
      "replace": "폼 바꾸기",
      "close": "닫기",
      "needIdea": "먼저 아이디어를 쓰세요",
      "needField": "쓸 내용을 체크하세요",
      "busy": "어시스턴트가 지금 {engine} 폼에 쓰고 있습니다. 끝날 때까지 기다리거나 중지하세요.",
      "missingLead": "어시스턴트는 한 문장으로 가사와 스타일을 씁니다. 전용 모델({size}부터)이 필요하며 한 번만 다운로드합니다.",
      "missingHint": "그때까지는 폼을 직접 채우세요.",
      "missingHintExamples": "그때까지는 폼을 직접 채우거나 예시 중 하나를 고르세요.",
      "download": "모델에서 다운로드",
      "stage": {
        "unloading": "엔진 언로드하는 중…",
        "starting": "시작하는 중…",
        "queued": "대기 중…",
        "loading": "모델 불러오는 중…",
        "classifying": "아이디어 읽는 중…",
        "writing": "프롬프트 쓰는 중",
        "retrying": "다시 쓰는 중",
        "done": "완료"
      },
      "stagePct": "{stage}, {pct}%",
      "stop": "중지",
      "stopping": "중지하는 중…",
      "progress": "어시스턴트가 폼에 쓰고 있습니다",
      "filled": "어시스턴트가 {list}을(를) 채웠습니다",
      "preset": "프리셋 \"{name}\"으로 폼이 바뀌었습니다",
      "failed": "어시스턴트가 쓰지 못했습니다: {error}",
      "openAgain": "다시 열기",
      "dismiss": "닫기"
    },
    "rail": {
      "ace_step": "스텝",
      "stable_audio": "Stable",
      "ace_music": "Music"
    },
    "emptyHint": "각 실행은 테이크 한 줄이 됩니다. 다음 것을 만드는 동안에도 들을 수 있습니다.",
    "takesRail": {
      "waiting": "대기 중: {n}"
    },
    "phone": {
      "tabs": "곡과 세션",
      "song": "곡",
      "session": "세션 {n}",
      "engine": "엔진"
    },
    "notes": {
      "byChords": "음표의 코드",
      "byChordsTip": "음표에 이 악기의 멜로디가 없어서 코드, 템포, 조만 테이크에 들어갔습니다"
    },
    "takeMenu": "테이크 {n} 작업"
  },
  "libraryPage": {
    "yueLicence": "YuE2: 개인 창작자는 상업적 용도도 무료",
    "yueLicenceHint": "개인이 자기 이름으로 YuE2 곡을 게시, 판매, 수익화할 수 있습니다. 회사는 YuE2 제작자에게서 라이선스를 받아야 합니다. 어댑터로 만든 연주곡은 비상업적 용도 전용입니다. 자세한 내용: 모델 및 라이선스."
  },
  "sheet": {
    "inspector": "설정",
    "inspHide": "숨기기",
    "inspHideTip": "설정 숨기기",
    "inspShow": "설정",
    "inspShowTip": "모든 설정 보기",
    "changedN": "변경됨: {n}",
    "changedTip": "변경한 설정도 전송됩니다: 세부 튜닝을 여세요",
    "done": "완료",
    "newSong": "새 곡",
    "soundEdit": "{label}: 편집, 태그 {n}개",
    "soundFold": "{label}: 접기",
    "style": "스타일",
    "styleEdit": "{label}: 편집",
    "styleHint": {
      "yue2": "쉼표로 구분한 태그 · 영어로, 곡의 언어를 맨 앞에",
      "ace_step": "태그 또는 문장 · 영어로",
      "ace_step_simple": "곡을 한 문장으로 · 어떤 언어든",
      "ace_music": "구절로 쓴 설명 · 영어로",
      "stable_audio": "구절로 쓴 설명 · 영어가 가장 좋음"
    },
    "styleKept": "쓴 그대로",
    "melody": "멜로디",
    "length": "길이",
    "params": "파라미터",
    "fine": "세부 튜닝",
    "quality": "품질",
    "seed": "Seed",
    "tempo": "템포",
    "steps": "스텝",
    "model": "모델",
    "byEngine": "{engine}이(가) 씁니다",
    "was": "이전 값 {v}",
    "less": "{name}: 줄이기",
    "more": "{name}: 늘리기",
    "preset": "프리셋",
    "modelSub": "정밀도와 스텝",
    "after": "곡이 끝난 뒤",
    "sections": "섹션",
    "rangeHint": "이전 곡 기준, 한 줄에 보통 몇 초가 걸리는지",
    "byEngineMelody": "{engine}이(가) 멜로디를 씁니다",
    "drawInNotes": "음표로 그리기",
    "changedLines": "음표를 만든 뒤 텍스트가 바뀌었습니다({n}줄): 새 가사가 기존 멜로디 위에 얹히며 음표 띠가 없습니다.",
    "lineNotes": "\"{line}\" 줄의 멜로디: 음표에서 열기",
    "withMelody": "멜로디 있음",
    "textOnly": "텍스트만",
    "melodyView": "가사 옆에 멜로디",
    "byDefault": "기본값",
    "description": "설명",
    "start": {
      "title": "어디서 시작할까",
      "lead": "아직 가사가 없나요? 곡을 한 문장으로 설명하면 어시스턴트가 가사와 스타일을 씁니다.",
      "describe": "아이디어 설명",
      "verseShort": "벌스",
      "chorus": "코러스",
      "examples": [
        "딸을 위한 자장가, 조용한 기타",
        "산을 노래하는 록 앤섬, 남성 보컬",
        "비 오는 밤의 도시를 그린 신스팝"
      ],
      "example": "예시",
      "paste": "텍스트 붙여넣기",
      "verse": "벌스로 시작하기"
    }
  },
  "formMode": {
    "groups": {
      "sound": "사운드",
      "melodyLength": "멜로디와 길이",
      "modelLength": "모델과 길이"
    },
    "params": {
      "title": "파라미터",
      "changed": "변경됨: {n}",
      "resetAll": "모두 초기화",
      "random": "무작위",
      "stepsTitle": "디코딩 스텝: 많을수록 깨끗하지만 느립니다",
      "main": "기본"
    },
    "ownHint": "설정에서 값이 직접 바뀌었습니다."
  },
  "score": {
    "chords": {
      "singLockedTip": "플랜은 폼에서 직접 정해져 있습니다: \"모든 파라미터\" 창의 플랜 행입니다. 이 체크박스가 정하게 하려면 거기서 다시 자동으로 돌려놓으세요."
    },
    "workspace": {
      "close": "음표 닫기",
      "closeTip": "음표를 닫습니다. 폼에는 남아 있습니다"
    }
  },
  "aiPart": {
    "noModelShort": "파트에는 ACE-Step base 모델이 필요합니다(turbo는 파트를 추가할 수 없습니다). 모델 페이지에서 다운로드한 뒤 ACE-Step을 다시 시작하세요.",
    "openModels": "모델 열기",
    "why": {
      "engine": "먼저 {engine}을(를) 시작하세요(위).",
      "starting": "{engine} 시작하는 중…",
      "model": "이 종류의 모델이 다운로드되어 있지 않습니다."
    },
    "lyricsHelp": {
      "tips": [
        "\"보컬 언어\"가 자동이면 글자로 판단합니다: 키릴 문자는 러시아어(і, ї, є, ґ가 있으면 우크라이나어), 라틴 문자는 영어로 불립니다. 스페인어, 독일어 등은 언어를 직접 고르세요.",
        "텍스트 양을 길이에 맞추세요: 2분이면 벌스 2개와 코러스 2개가 적당하고, 15초 구간이면 몇 줄입니다. 시간에 비해 가사가 많으면 빽빽해집니다.",
        "백 보컬: 코러스 후크나 메인의 에코처럼 백 보컬이 부르는 것만 쓰고, 메인 가사 전체는 쓰지 마세요.",
        "다시 칠하기, 이어서 만들기, 커버: 구간에서 불러야 할 가사를 쓰세요. 보컬이 없으면 입력란을 비워 두세요.",
        "코러스 가사를 매번 같게 쓰면 모델이 같은 코러스 멜로디를 유지하는 데 도움이 됩니다.",
        "6~10음절의 짧은 줄이 긴 줄보다 멜로디에 예측 가능하게 들어맞습니다."
      ]
    }
  },
  "notInstalled": {
    "stableAudio": {
      "text": "Stable Audio 3는 연주곡과 효과음을 만들며 에디터의 다시 칠하기, 이어서 만들기, 커버를 담당합니다. 에디터의 샘플러에서 나만의 악기, 드럼 키트, 루프를 만들려면 medium 모델이 필요합니다. 두 단계입니다: 먼저 엔진을 설치하고 그다음 모델을 다운로드합니다. 주요 모델 세 개는 Hugging Face 로그인이 필요합니다."
    }
  },
  "idea": {
    "guide": {
      "writer": [
        "프롬프트 어시스턴트는 로컬 언어 모델인 Qwen3.5입니다. 아이디어에 충실하게, 아이디어의 언어 또는 고른 언어로 가사를 씁니다. 모델은 모델 페이지에서 다운로드합니다.",
        "ACE-Step은 엔진이 실행 중일 때 ACE-Step 자체의 언어 모델도 프롬프트를 쓸 수 있습니다. 보통 5~20초로 더 빠르지만 아이디어에서 벗어나는 경우가 더 많습니다.",
        "가사 언어는 기본적으로 아이디어의 글자에서 정해집니다. \"자세히\"에서 고를 수 있고, 프롬프트를 누가 쓸지도 거기서 정합니다. 만들기 화면에서는 어시스턴트 창에 있습니다."
      ],
      "after": [
        "다른 테이크는 같은 아이디어로 프롬프트를 다시 씁니다.",
        "\"폼에서 열기\"는 프롬프트를 만들기 화면의 엔진 폼에 모든 설정과 함께 넣습니다.",
        "아이디어와 프롬프트는 페이지를 떠나거나 새로고침해도 남아 있습니다. \"생성\"을 누르면 다음 아이디어를 위해 지워지고, \"초기화\"로 직접 지울 수도 있습니다.",
        "만들기 화면에서는 같은 아이디어가 어시스턴트 창으로 들어갑니다(YuE2와 ACE Music 폼의 머리글과 ACE-Step의 직접 쓴 가사에 있는 \"어시스턴트로 쓰기\" 버튼): 쓸 내용을 체크하고, \"폼에 쓰기\"로 바로 폼에 넣고, \"이전 내용으로 되돌리기\"로 폼을 복원합니다. 폼이 설명을 직접 요구하는 곳(ACE-Step의 설명으로 만들기, Stable Audio)에서는 입력란 모서리의 ✦ 버튼이 입력된 내용을 바탕으로 씁니다."
      ]
    }
  },
  "models": {
    "parts": {
      "yue2-instrumental": {
        "text": "YuE2가 연주곡, 즉 보컬 없는 곡을 만들 수 있게 합니다. Mothersuperior의 LoRA이며 CC BY-NC 4.0입니다. 모델 카드는 비상업적 용도만 허용합니다."
      }
    }
  },
  "aceMusic": {
    "stylePlaceholder": "영어로, 예: female vocal, warm synth pop, 110 bpm, dreamy",
    "lyricsEmptyHint": "가사가 없으면 연주곡이 됩니다.",
    "chordsOnlyNotice": "가사가 없으면 악기가 멜로디를 맡지만 음표에는 그 악기의 파트가 없습니다. 테이크에는 코드만 들어갑니다.",
    "examples": {
      "short": "예시"
    },
    "autoModel": "자동",
    "metre": "박자"
  },
  "notesHelp": {
    "openTipAce": "쉽게 말해: 멜로디를 그리는 방법과 ACE Music이 그것을 노래하는 방식",
    "sections": {
      "what": {
        "expertIntro": "체크박스 뒤에는 \"멜로디 플랜\"이 있습니다. 직접 고를 수도 있습니다: \"모든 파라미터\" 창의 플랜 행입니다. 기본값은 자동이며, 체크박스가 플랜을 정하게 합니다. 직접 고른 플랜이 우선합니다: 체크박스는 그대로 있지만 행을 다시 자동으로 돌려놓을 때까지 바꿀 수 없습니다. 현재 플랜은 표에 표시됩니다."
      }
    },
    "sectionsAce": {
      "what": {
        "title": "음표란 무엇이며 ACE Music에 왜 필요한가",
        "p": [
          "음표는 마디로 그린 곡의 멜로디입니다: 어떤 소리를 노래할지, 언제 시작하고 얼마나 길게 끌지. 악보를 읽을 필요는 없습니다. 어느 소리가 더 높고 낮은지 들을 수 있으면 충분합니다.",
          "<b>음표 없이</b> ACE Music이 멜로디를 직접 만듭니다. 먼저 곡의 플랜(템포, 조, 박자, 길이)을 씁니다. \"음표 먼저 쓰기\"를 체크하면 그다음 음표를 쓰고, 이어서 음악을 만듭니다. 테이크마다 다릅니다.",
          "<b>음표와 함께</b> ACE Music은 자기 음표를 쓰지 않고 내 음표를 받아 음악을 만듭니다. 템포, 조, 박자를 음표에서 가져오고, 테이크 길이도 폼이 거기서 계산합니다. 모델이 각 음표를 얼마나 정확히 맞추는지는 아직 측정하지 않았습니다: 테이크를 두세 개 만들어 가장 좋은 것을 고르세요.",
          "폼에서는 음표가 ABC 텍스트, 즉 같은 음표를 글자로 쓴 형태로 보관됩니다. 에디터가 알아서 써 주므로 건드릴 필요가 없습니다."
        ],
        "choiceTitle": "ACE Music 폼의 멜로디",
        "choice": [
          "<b>\"ACE Music이 만들기\"</b> — 모델이 멜로디를 직접 만듭니다. \"음표 먼저 쓰기\"를 켜면 먼저 음표를 쓰고 그에 맞춰 노래합니다: 더 느리지만 음표가 테이크와 함께 저장되어 여기서 열 수 있습니다.",
          "<b>\"ACE Music이 쓰고, 내가 고침\"</b> — 음표만 있고 오디오는 없습니다. 여기서 열어 듣고, 고치고, \"음표로 만들기\"를 누르세요. 빈 음표 화면의 \"음표 쓰기\"도 같습니다.",
          "<b>\"내 것\"</b> — 곡이 여기의 음표에 맞춰 불립니다: 그린 것, 가져온 것, 모델이 쓴 것, 테이크에서 가져온 것.",
          "<b>\"트랙 커버\"</b> — 트랙의 멜로디와 코드에 다른 스타일의 곡을 만듭니다. 음표가 없는 트랙은 먼저 음표로 옮겨 적습니다.",
          "ACE Music에는 \"음표의 코드로 노래\" 체크박스가 없습니다: 멜로디와 코드를 포함해 음표를 통째로 받습니다."
        ]
      },
      "lanes": {
        "p": [
          "음표에는 두 레인이 있습니다. <b>보컬</b>(보라분홍 음표)은 가수가 부르는 것입니다. <b>악기</b>(청록)는 악기의 멜로디 한 줄입니다: 인트로, 브레이크, 엔딩.",
          "연필은 활성 레인에 씁니다. 다른 레인을 클릭하면 전환됩니다. \"뮤트\"와 \"이 레인만\"은 여기서 들리는 것만 바꾸며 곡에는 영향을 주지 않습니다.",
          "<b>목소리가 노래하는 동안 악기가 대개 조용한 이유.</b> ACE Music이 직접 음표를 쓰는 방식이 그렇기 때문입니다: 그 악보에서 악기는 거의 항상 목소리가 없는 곳에서 연주됩니다. 점검은 둘 다 울리는 마디를 알려 줍니다. 이는 참고 사항이며 오류가 아닙니다.",
          "드럼, 베이스, 반주는 그릴 필요가 없습니다: ACE Music이 스타일과 코드에서 직접 연주합니다."
        ],
        "voice": [
          "보컬 레인의 남성/여성 스위치는 가수에게 편한 음역을 정합니다. 음역 밖의 음표에는 빨간 테두리가 생기고, 점검이 되돌리기를 제안합니다. 스타일에 female 또는 female vocals가 있으면 스위치가 자동으로 설정됩니다.",
          "<b>이 음역은 ACE Music에도 맞습니다.</b> ACE Music이 직접 쓰는 음표에서는 거의 모든 보컬 음표가 이 안에 들어갑니다: 남성 목소리는 100개 중 95개, 여성 목소리는 100개 중 98개입니다.",
          "MIDI를 가져올 때 \"옥타브를 보컬에 맞추기\"는 보컬 파트를 옥타브 단위로 이 음역 안으로 옮깁니다."
        ]
      },
      "key": {
        "tempo": [
          "<b>템포</b>는 분당 박자 수(BPM)입니다. 70~90은 차분함, 95~120은 보통, 130 이상은 빠름입니다. ACE Music은 음표에서 템포를 가져와 곡의 플랜에 기록합니다.",
          "<b>박자</b>는 한 마디에 박이 몇 개인지입니다. 4/4는 거의 모든 팝과 록, 3/4는 왈츠, 6/8은 흔들리는 느낌, 발라드입니다. 잘 모르겠다면 4/4로 두세요.",
          "<b>길이</b>는 곡이 몇 마디인지입니다. ACE Music 폼은 음표에서 테이크 길이를 계산하고 마무리를 위해 몇 초를 더합니다. ACE Music은 10분보다 긴 곡을 쓰지 않습니다."
        ]
      },
      "chords": {
        "p": [
          "<b>코드</b>는 여러 소리를 함께 연주하는 것입니다. 기타, 건반, 베이스의 반주가 여기에 기반합니다. 코드는 음표 위에 한 줄로 놓이며 보통 한 마디에 하나입니다.",
          "마디의 코드(또는 줄의 빈 곳)를 클릭하면 다른 코드를 고를 수 있습니다. <b>어울리는</b> 코드가 먼저 나옵니다: 곡의 조에 속한 코드입니다. 아래에는 \"단조에서 자주 쓰임\" 또는 \"장조에서 자주 쓰임\"과 실험용 \"더 보기\"가 있습니다. \"듣기\"는 코드를 연주하고, \"한 마디에 둘\"은 마디를 코드 두 개로 나눕니다.",
          "무엇을 고를지 모르겠다면 \"처음부터 그리기\"가 넣어 주는 것을 그대로 두세요: 검증된 네 코드 진행입니다.",
          "<b>음악을 아는 분께</b> — 그리드 아래의 스위치가 코드에 로마 숫자(I, IV, V, vi…)를 표시합니다: 조에서 그 코드의 도수입니다. 이론을 아는 사람을 위한 것이며 다른 사람에게는 필요하지 않습니다."
        ],
        "singNote": "ACE Music은 코드를 포함해 음표를 통째로 받습니다: \"음표의 코드로 노래\" 체크박스는 없습니다. 자기 음표에도 모든 마디에 코드를 넣습니다."
      },
      "parts": {
        "p": [
          "곡은 파트로 이루어집니다: 인트로, 벌스, 프리코러스, 코러스, 브리지, 간주, 아웃트로. 에디터에서는 마디 위의 색깔 리본입니다.",
          "파트는 가사의 태그와 연결됩니다: [Verse]는 벌스, [Chorus]는 코러스, [Bridge]는 브리지 등입니다. ACE Music은 가사를 음표와 따로 받아 줄을 음표 위에 직접 배치합니다. 음표의 파트는 각 파트의 마디 수가 충분한지 보는 데 도움이 되며, 점검이 가사의 태그와 비교합니다.",
          "파트를 클릭하면 메뉴가 열립니다: 종류, 이름, \"섹션 반복\"(두 번째 코러스를 순식간에), \"뒤에 섹션 추가\", \"섹션 전체 보기\", \"마디와 함께 삭제\". 파트의 가장자리는 드래그할 수 있습니다.",
          "<b>\"가사에 맞춰 섹션 표시\".</b> MIDI를 가져온 뒤에는 보통 파트가 없습니다. 가사에 태그가 있으면 에디터가 버튼 하나로 그에 따라 음표에 파트를 표시해 줍니다: 마디가 가사 태그 순서대로 나뉩니다."
        ],
        "tip": "ACE Music의 음표에서 흔한 길이: 인트로와 브리지는 4~16마디, 벌스와 코러스는 8~16마디."
      },
      "start": {
        "ways": [
          {
            "title": "처음부터 그리기",
            "text": "조, 템포, 박자를 고르면 에디터가 가사에서 틀을 만듭니다: [Verse]와 [Chorus] 태그로 파트를, 알맞은 마디 수와 임시 코드를 만듭니다. 남은 일은 연필로 보컬 멜로디를 그리는 것뿐입니다. 멜로디가 머릿속에 있을 때 가장 좋은 방법입니다."
          },
          {
            "title": "곡에서…",
            "text": "오디오 파일을 고르면 SheetSage2가 멜로디, 코드, 파트를 옮겨 적습니다. 1~2분 걸립니다. YuE2가 설치되어 있어야 합니다: SheetSage2가 그 안에서 실행됩니다. 보컬이 또렷하고 합창이나 잡음이 없는 트랙에서 가장 잘 됩니다."
          },
          {
            "title": "MIDI 가져오기",
            "text": "DAW, 악보 앱 또는 웹사이트의 .mid 파일을 놓으세요. 선택 창에서 어느 파트를 보컬로, 어느 것을 악기로 할지 고릅니다. 드럼 등은 제외되고 화음에서는 가장 높은 음이 선택됩니다. \"옥타브를 보컬에 맞추기\"는 멜로디를 목소리 음역으로 옮깁니다. 템포 입력란: 곡이 더 빠르거나 느려도 옮겨 적은 파일은 흔히 120 BPM으로 저장됩니다. 실제 템포를 입력하면 음표가 들리는 위치에 놓입니다."
          }
        ],
        "sparse": "ACE Music은 자기 음표에서 음절당 대략 음표 하나를 씁니다. MIDI 옮겨 적기의 음표가 가사의 음절 수보다 훨씬 적으면(자동 옮겨 적기에서 흔합니다) 가사에 음표가 모자랍니다. 점검이 이를 경고합니다. 피아노 롤이나 \"가사별\" 보기에서 멜로디를 채우거나 \"곡에서…\"로 음표를 가져오세요.",
        "also": [
          "<b>피아노 치기</b> — 화면의 키보드나 MIDI 키보드로: 음표가 커서에서부터 차례로 기록됩니다.",
          "<b>ABC 붙여넣기</b> — 멜로디가 이미 ABC로 있다면(가져오기 메뉴).",
          "<b>ACE Music이 쓰게 하기</b> — 빈 음표 화면의 \"음표 쓰기\": 모델이 폼의 가사와 스타일로 음표만 쓰며 오디오는 없습니다.",
          "<b>테이크의 음표</b> — 음표가 있는 ACE Music 테이크에는 \"음표 열기\"가 있으며 보기 전용으로 열립니다. \"이 음표로 부르기\"는 음표를 폼으로 가져옵니다. \"N마디부터 다시\"는 새 테이크를 만듭니다: 그 마디까지의 음표는 남고 모델이 나머지를 다시 씁니다."
        ]
      },
      "checks": {
        "toc": "ACE Music 점검",
        "title": "ACE Music 점검",
        "rows": [
          {
            "check": "조나 템포가 없음: ACE Music이 음표에서 가져오지 못합니다…",
            "means": "ACE Music은 음표의 머리글에서 조, 박자, 템포를 가져옵니다. 조는 장조 또는 단조로만, 박자는 숫자(4/4)로, 템포는 Q:1/4=95 형태로 읽습니다.",
            "fix": "위쪽 칩에서 조와 템포를 고르세요: 에디터가 올바른 형태로 기록합니다."
          },
          {
            "check": "코드가 없는 마디",
            "means": "ACE Music은 자기 음표에서 모든 마디에 코드를 넣습니다.",
            "fix": "걱정 말고 수정을 누르세요: 이전 코드가 빈 마디로 이어집니다."
          },
          {
            "check": "보컬에 음표가 없음",
            "means": "목소리의 멜로디가 없습니다.",
            "fix": "연필로 멜로디를 그리거나 빠른 시작 중 하나를 쓰세요."
          },
          {
            "check": "가사의 음절보다 음표가 적음",
            "means": "ACE Music은 자기 음표에서 음절당 대략 음표 하나를 쓰므로 여기서는 가사에 음표가 모자랍니다.",
            "fix": "음표를 채우세요(\"가사별\" 보기의 \"추가\" 버튼). 또는 \"곡에서…\"를 쓰세요."
          },
          {
            "check": "목소리 음역의 위 또는 아래에 있는 음표",
            "means": "가수에게 어렵습니다. ACE Music이 직접 쓰는 음표에서는 거의 모든 보컬 음표가 이 음역 안에 있습니다.",
            "fix": "먼저 남성인지 여성인지 목소리가 올바르게 선택되었는지 확인하세요. 그다음 수정을 누르면 멜로디가 옥타브 단위로 음역 안으로 옮겨집니다."
          },
          {
            "check": "섹션이 가사와 맞지 않음",
            "means": "참고: 음표의 파트가 가사의 태그보다 많거나 적습니다. ACE Music이 줄을 직접 배치하지만 마디가 모자라는 파트가 있을 수 있습니다.",
            "fix": "수정은 빠진 파트를 끝에 추가합니다 — 그다음 순서를 확인하세요. 여분의 파트는 직접 지우거나 가사의 태그를 조정하세요."
          },
          {
            "check": "악기가 목소리와 함께 연주됨",
            "means": "오류가 아니라 참고입니다: ACE Music은 자기 음표에서 악기가 목소리 위에 겹쳐 연주되게 하는 일이 드뭅니다.",
            "fix": "의도한 것이라면 아무것도 하지 않아도 됩니다. 그렇지 않다면 그 마디의 악기 음표를 지우세요."
          },
          {
            "check": "음표 기준으로 곡이 10분보다 김",
            "means": "ACE Music은 최대 600초의 곡을 씁니다: 그 이후는 들리지 않습니다.",
            "fix": "곡을 줄이세요: 마디를 지우거나 반복되는 파트를 지우세요."
          }
        ]
      },
      "recipes": {
        "items": [
          {
            "title": "코러스를 더 높게 하고 싶다",
            "steps": [
              "코러스를 표시하세요: 코러스 파트 클릭 → \"섹션 전체 보기\".",
              "선택 도구로 보컬 레인에서 코러스 음표 주위에 상자를 그리세요.",
              "↑를 누르세요: 한 번 누를 때마다 반음 올라갑니다. 3~5반음이면 확실히 들립니다. Shift + ↑는 한 옥타브를 올립니다.",
              "또는 \"가사별\" 보기에서 각 코러스 줄의 \"음계 한 단계 올리기\" 버튼을 쓰세요.",
              "점검을 확인하세요: 음표가 목소리 음역을 벗어나면 안 됩니다."
            ]
          },
          {
            "title": "곡이 음표를 따르지 않음",
            "steps": [
              "폼의 멜로디 선택을 확인하세요: \"ACE Music이 만들기\"가 아니라 \"내 것\"이어야 합니다.",
              "점검을 여세요. 흔한 원인은 \"가사의 음절보다 음표가 적음\"과 \"섹션이 가사와 맞지 않음\"입니다.",
              "음절당 음표 하나: \"가사별\" 보기에서 각 줄의 카운터가 맞아야 합니다.",
              "테이크를 2~3개 만드세요: 모델은 여전히 조금 즉흥을 하므로 테이크 하나는 대개 더 가깝습니다."
            ]
          },
          {
            "title": "멜로디가 지루함",
            "steps": [
              "코러스를 벌스보다 3~5반음 올리세요 — 그것이 \"날아오르게\" 합니다.",
              "긴 음과 짧은 음을 섞으세요: 짧은 음 몇 개 뒤에 줄 끝에 긴 음 하나.",
              "도약을 넣으세요: 가장 중요한 단어에 이웃보다 확실히 높은 음 하나.",
              "좋은 구절은 Ctrl+C와 Ctrl+V로 반복하세요. 반복은 멜로디를 귀에 남게 합니다.",
              "줄을 조의 음(강조 표시된 행)으로 끝내세요 — 구절이 끝난 느낌이 납니다."
            ]
          },
          {
            "title": "가사가 들어가지 않음",
            "steps": [
              "\"가사별\"을 여세요: 빽빽한 줄에는 \"음표 부족\"이 표시됩니다.",
              "\"추가\"를 누르세요 — 가장 긴 음표가 나뉩니다.",
              "또는 자르기 도구(C)로 긴 음표를 직접 나누세요.",
              "그래도 줄이 빽빽하다면 여유를 주세요: 파트의 가장자리를 드래그하거나 \"뒤에 섹션 추가\"를 쓰세요. 또는 가사 줄을 줄이세요."
            ]
          },
          {
            "title": "다른 곡의 멜로디를 쓰고 싶다",
            "steps": [
              "오디오 파일이 있다 — \"곡에서…\": SheetSage2가 멜로디와 코드를 옮겨 적습니다.",
              "MIDI가 있다 — \"MIDI 가져오기\": 보컬 파트를 보컬로 고르고, \"옥타브를 보컬에 맞추기\"를 켜고, 곡의 실제 템포를 입력하세요.",
              "이미 테이크다 — 테이크의 \"음표 열기\", 그다음 \"이 음표로 부르기\".",
              "또는 폼의 \"트랙 커버\": 새 곡이 트랙의 멜로디와 코드를 따릅니다.",
              "가져온 뒤: \"가사에 맞춰 섹션 표시\", 그다음 점검.",
              "내 가사는 원곡과 다르게 놓일 가능성이 높으므로 \"가사별\" 보기에서 조정하세요."
            ]
          }
        ]
      },
      "faq": {
        "items": [
          {
            "q": "악보를 읽어야 하나요?",
            "a": "아니요. \"높다 — 낮다\"와 \"길다 — 짧다\"를 들을 수 있으면 충분합니다. \"음계\"를 켜면 틀린 음이 나오지 않습니다."
          },
          {
            "q": "음표는 어딘가에 저장되나요?",
            "a": "네, 폼의 음표입니다: 모든 변경이 바로 폼에 반영되고 Ctrl+Z로 되돌릴 수 있습니다. 따로 저장하지 않습니다 — \"음표로 만들기\"를 누르면 ACE Music이 그것을 받습니다."
          },
          {
            "q": "곡은 얼마나 길어지나요?",
            "a": "마디 수만큼의 길이에 마무리를 위한 몇 초를 더한 길이입니다. 4/4 템포 95에서 한 마디는 약 2.5초이므로 16마디는 약 40초, 64마디는 약 2.7분입니다. ACE Music은 최대 10분까지 씁니다."
          },
          {
            "q": "ACE Music이 왜 내 음표 그대로 노래하지 않았나요?",
            "a": "모델은 음표를 따르지만 신시사이저는 아닙니다: 멜로디를 꾸미거나 음절을 옮길 수 있습니다. 많이 다르다면 \"곡이 음표를 따르지 않음\" 레시피를 보세요."
          },
          {
            "q": "드럼과 베이스도 그려야 하나요?",
            "a": "아니요. 목소리와, 원한다면 인트로와 브레이크의 악기 한 줄만 그리면 됩니다. 나머지는 ACE Music이 스타일에서 연주합니다."
          },
          {
            "q": "사이드 패널의 ABC 텍스트는 무엇인가요?",
            "a": "같은 음표를 글자로 쓴 것으로, ACE Music이 받는 것입니다. ACE Music도 자기 음표를 같은 형식으로 씁니다. 에디터가 알아서 쓰므로 형식을 아는 경우에만 직접 편집하세요."
          },
          {
            "q": "곡을 만들지 않고 들으려면 어떻게 하나요?",
            "a": "재생(Space)은 음표를 피아노로 연주합니다. 메트로놈은 박마다 클릭음을 내고, 루프는 표시한 마디를 반복합니다."
          },
          {
            "q": "완성된 테이크의 음표를 가져올 수 있나요?",
            "a": "네: 테이크의 \"음표 열기\"가 보기 전용으로 엽니다. \"이 음표로 부르기\"가 폼으로 가져오며, ACE Music 테이크에는 \"N마디부터 다시\"도 있습니다."
          }
        ]
      }
    }
  },
  "notesHead": {
    "createTip": "다음 테이크에 음표를 켜고 만듭니다: {engine}이(가) 폼의 스타일과 가사로 그것을 노래합니다"
  },
  "notesWrite": {
    "unreachable": "음표를 쓰지 못했습니다: {engine}이(가) 응답하지 않습니다. 엔진이 실행 중인지(오른쪽 위 버튼) 확인하고 다시 시도하세요.",
    "failed": "음표를 쓰지 못했습니다.",
    "retry": "다시 시도하세요. 또 실패하면 엔진을 다시 시작하세요."
  },
  "notesAside": {
    "byCreate": "음표를 따로 보관했습니다: {engine}이(가) 멜로디를 씁니다"
  }
}
