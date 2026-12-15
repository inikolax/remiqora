// Machine-translated (vi). 0.9: the song sheet, the Editor's note lanes and sounds, file import, style and lyrics help.
export default {
  "sampler": {
    "track": {
      "instrument": "Nhạc cụ",
      "drums": "Trống",
      "loop": "Loop",
      "melody": "Giai điệu",
      "chords": "Hợp âm",
      "channel": "Kênh {n}",
      "list": "Các rãnh",
      "add": "Thêm rãnh",
      "full": "Tối đa mười hai rãnh.",
      "instrumentHint": "Nốt nhạc chơi bằng một âm sắc",
      "drumsHint": "Các nhịp đánh trên lưới, từ một bộ trống",
      "loopHint": "Một loop từ thư viện trải trên vài ô nhịp",
      "rename": "Tên rãnh",
      "renameTip": "Nhấp đúp để đổi tên",
      "removed": "Đã xóa rãnh “{name}”. Nhấn Ctrl+Z để khôi phục.",
      "mute": "Tắt tiếng",
      "solo": "Solo",
      "delete": "Xóa rãnh",
      "deleteNamed": "Xóa rãnh {name}",
      "volumeOf": "Âm lượng của {name}"
    },
    "roll": {
      "label": "Piano roll",
      "rulerTip": "Nhấp để dời con trỏ phát. Kéo giữ Shift để đặt các ô nhịp lặp.",
      "keysTip": "Nhấp vào một phím để nghe",
      "velocity": "Velocity",
      "velTip": "Kéo lên hoặc xuống trên các nốt để đặt độ mạnh khi chơi",
      "tool": "Công cụ",
      "draw": "Vẽ",
      "drawTip": "Vẽ nốt: nhấp, hoặc kéo để đặt độ dài (nhấp chuột phải để xóa)",
      "select": "Chọn",
      "selectTip": "Chọn nốt: nhấp, nhấp giữ Shift hoặc kéo một khung",
      "grid": "Lưới",
      "triplet": "Triplet {n}",
      "ghosts": "Các rãnh khác",
      "ghostsTip": "Hiện mờ các nốt của những rãnh nhạc cụ khác",
      "zoomIn": "Phóng to",
      "zoomOut": "Thu nhỏ"
    },
    "drums": {
      "label": "Lưới trống",
      "bar": "Ô nhịp",
      "repeat": "Lặp ô nhịp này đến hết",
      "copyTo": "Sao chép sang ô nhịp",
      "copy": "Sao chép",
      "clearBar": "Xóa ô nhịp này",
      "padTip": "Nhấp để nghe pad này"
    },
    "pads": {
      "kick": "Kick",
      "snare": "Snare",
      "closedHat": "Hi-hat đóng",
      "openHat": "Hi-hat mở",
      "clap": "Clap",
      "lowTom": "Tom trầm",
      "rim": "Rim",
      "crash": "Crash"
    },
    "synth": {
      "piano": "Piano",
      "softKeys": "Phím mềm",
      "analogBass": "Bass analog",
      "squareLead": "Lead sóng vuông",
      "warmPad": "Pad ấm áp",
      "kit": "Bộ trống tích hợp"
    },
    "sound": {
      "builtInHead": "Tích hợp sẵn",
      "fromClip": "từ một clip",
      "fromSource": "từ {name}",
      "title": "Âm sắc của rãnh",
      "kitTitle": "Bộ trống",
      "untitled": "Âm sắc chưa đặt tên",
      "range": "{from}–{to}, {n} nốt | {from}–{to}, {n} nốt",
      "pads": "{n} nhịp đánh",
      "oneShot": "một âm",
      "oneShotAt": "Một âm, nghe như {note}",
      "loading": "Đang tải âm sắc…",
      "loadFailed": "Không thể tải âm sắc này.",
      "library": "Của bạn",
      "libraryFailed": "Không thể tải thư viện.",
      "delete": "Xóa {name}",
      "deleteTip": "Chuyển vào thùng rác",
      "deleteConfirm": "Chuyển “{name}” vào thùng rác? Bạn có thể khôi phục từ thùng rác của thư viện.",
      "deleteFailed": "Không thể xóa: {error}",
      "extend": "Thêm {n} nốt còn thiếu | Thêm {n} nốt còn thiếu",
      "clean": "gốc: {range}",
      "stretched": "đã kéo giãn: {range}",
      "trackNotes": "nốt của rãnh: {range}",
      "extendNoGain": "Âm sắc này không cho thêm nốt nào theo hướng đó, nên dải nốt giữ nguyên.",
      "describe": "Mô tả âm sắc",
      "placeholder": "warm electric piano",
      "placeholderKit": "acoustic",
      "create": "Tạo",
      "ideas": "Gợi ý",
      "variantOf": "Biến thể {n}/{total}…",
      "noteOf": "Nốt {n}/{total}…",
      "hitOf": "Nhịp đánh {n}/{total}…",
      "saving": "Đang lưu vào thư viện…",
      "cancelled": "Đã dừng.",
      "pick": "Nghe các biến thể và giữ lại một.",
      "variant": "Biến thể {n}",
      "close": "Đóng",
      "needWords": "Hãy mô tả âm sắc trước.",
      "noResults": "Stable Audio không trả về gì. Hãy thử lại.",
      "unclearWords": "Mô tả này không cho ra các nốt rõ ràng. Hãy thử mô tả đơn giản hơn, như “soft piano” hoặc “string pad”.",
      "engine": {
        "stopped": "Tạo âm sắc cần Stable Audio. Các âm sắc đã tạo vẫn phát được khi không có nó.",
        "starting": "Stable Audio đang khởi động. Hãy thử lại sau giây lát.",
        "notInstalled": "Stable Audio chưa được cài, nên không thể tạo âm sắc mới ở đây.",
        "noModel": "Tạo nốt cần mô hình “medium” của Stable Audio, và nó chưa được tải xuống."
      },
      "engineStarting": "Đang khởi động Stable Audio…",
      "unloads": "Việc này sẽ gỡ {engine} khỏi bộ nhớ.",
      "modelsPage": "Mở trang Mô hình",
      "varyTitle": "Tạo một âm tương tự",
      "vary": {
        "brighter": "Sáng hơn",
        "softer": "Mềm hơn",
        "shorter": "Ngắn hơn",
        "darker": "Tối hơn"
      },
      "varyName": {
        "brighter": "sáng hơn",
        "softer": "mềm hơn",
        "shorter": "ngắn hơn",
        "darker": "tối hơn"
      },
      "usedFor": {
        "piano": "Cho hợp âm và giai điệu",
        "softKeys": "Lớp nền mềm dưới giọng hát",
        "analogBass": "Cho bass: giữ phần trầm và nhịp",
        "squareLead": "Cho giai điệu sáng nổi lên trên phần còn lại",
        "warmPad": "Các hợp âm dài ở phía sau",
        "kit": "Kick, snare, hi-hat, crash cho mọi nhịp"
      },
      "usedShort": {
        "piano": "Hợp âm và giai điệu",
        "softKeys": "Dưới giọng hát",
        "analogBass": "Phần trầm và nhịp",
        "squareLead": "Giai điệu sáng",
        "warmPad": "Hợp âm dài",
        "kit": "Cho mọi nhịp"
      },
      "hearOwn": "Nghe trên nốt của bạn",
      "hear": "Nghe thử",
      "hearStop": "Dừng",
      "own": "Tạo âm sắc của riêng bạn",
      "ownShort": "Tự tạo",
      "ownKit": "Tạo bộ trống của riêng bạn",
      "backToList": "Quay lại âm sắc đã chọn",
      "ideasHint": "Ngắn gọn, đơn giản là hiệu quả nhất: nhạc cụ và đặc tính của nó.",
      "idea": {
        "epiano": "Electric piano",
        "strings": "Dàn dây",
        "flute": "Sáo",
        "guitar": "Guitar",
        "bells": "Chuông",
        "choir": "Hợp xướng",
        "acoustic": "Acoustic",
        "tr808": "808",
        "lofi": "Lo-fi",
        "techno": "Techno",
        "brushes": "Chổi quét",
        "metal": "Kim loại"
      },
      "variantsResult": "Bạn nhận được ba biến thể của một nốt và giữ lại biến thể mình thích.",
      "kitResult": "Bạn nhận được tám nhịp đánh: kick, snare, hai hi-hat, clap, tom, rim và crash.",
      "variantsReady": "Các biến thể đã sẵn sàng, hãy chọn một",
      "keep": "Giữ biến thể {n}",
      "keepHint": "Nó sẽ trở thành nốt nhạc cho cả rãnh.",
      "threeMore": "Thêm ba nữa",
      "rewrite": "Đổi mô tả",
      "canClose": "Bạn có thể đóng menu này: công việc vẫn tiếp tục.",
      "startsFirst": "Stable Audio khởi động trước.",
      "startsInstead": "Stable Audio khởi động, {engine} dừng."
    },
    "shape": {
      "title": "Tạo hình âm",
      "reset": "Đặt lại",
      "wave": "Dạng sóng",
      "waves": {
        "sine": "Sine",
        "triangle": "Tam giác",
        "sawtooth": "Răng cưa",
        "square": "Vuông"
      },
      "wavesShort": {
        "sine": "Sin",
        "triangle": "Tam",
        "sawtooth": "Cưa",
        "square": "Vuông"
      },
      "detune": "Lệch tông",
      "cents": "{n} cent",
      "centsTip": "Cent: một phần trăm của nửa cung",
      "attack": "Attack",
      "release": "Đuôi nốt",
      "releaseTip": "Nốt còn vang bao lâu sau khi nhả phím",
      "ms": "{n} ms",
      "sec": "{n} s",
      "hold": "Giữ nốt dài",
      "holdHint": "Lặp phần ổn định của mẫu dưới một nốt dài hơn mẫu. Có thể gây tiếng lách tách ở một số âm sắc.",
      "holdSome": "Chỉ một số nốt giữ được: các nốt còn lại tắt dần như khi thu.",
      "holdNone": "Không tìm thấy phần ổn định nào trong âm sắc này để giữ.",
      "tone": "Âm sắc",
      "open": "mở",
      "khz": "{n} kHz",
      "hz": "{n} Hz",
      "resonance": "Cộng hưởng",
      "echo": "Echo",
      "echoTime": "Thời gian echo",
      "echoTimes": {
        "eighth": "1/8",
        "dotted": "1/8.",
        "quarter": "1/4"
      },
      "space": "Không gian",
      "octave": "Quãng tám",
      "octaveDown": "Thấp hơn một quãng tám",
      "octaveUp": "Cao hơn một quãng tám",
      "fine": "Chỉnh tinh",
      "glide": "Glide",
      "off": "tắt"
    },
    "top": {
      "title": "Tên dự án",
      "toStart": "Về đầu",
      "play": "Phát",
      "stop": "Dừng",
      "loop": "Lặp các ô nhịp",
      "loopFrom": "Ô nhịp lặp đầu tiên",
      "loopTo": "Ô nhịp lặp cuối cùng",
      "metronome": "Metronome",
      "tempo": "Nhịp độ",
      "meter": "Số chỉ nhịp",
      "key": "Giọng",
      "minor": "{tonic} thứ",
      "major": "{tonic} trưởng",
      "bars": "Độ dài theo ô nhịp",
      "barsUnit": "ô nhịp",
      "undo": "Hoàn tác",
      "redo": "Làm lại",
      "master": "Âm lượng master",
      "meterLabel": "Mức master",
      "meterTip": "Mức master. Màu đỏ: đỉnh đã chạm ngưỡng tối đa (bản nhạc được lưu luôn nằm dưới nó). Nhấp để xóa."
    },
    "project": {
      "notesEmpty": "Chưa có nốt nào trong Nốt nhạc.",
      "midiEmpty": "Tệp MIDI này không có nốt nào.",
      "midiFailed": "Không thể đọc tệp MIDI: {error}"
    },
    "panel": {
      "label": "Âm sắc của rãnh",
      "sound": "Âm sắc",
      "working": "Đang tạo âm sắc. Bạn có thể tiếp tục làm việc trong lúc này.",
      "volume": "Âm lượng",
      "db": "{n} dB",
      "pan": "Pan",
      "centre": "giữa",
      "pads": "Pad",
      "playPad": "Phát {name}",
      "padVolume": "Âm lượng của {name}",
      "remake": "Tạo lại nhịp đánh này",
      "remakeNamed": "Tạo lại {name}",
      "loopHint": "Loop phát theo nhịp độ của dự án trên các ô nhịp bạn đặt; kéo hai đầu của nó trong rãnh."
    },
    "comforts": {
      "tools": "Công cụ nốt",
      "chord": "Hợp âm",
      "chordTip": "Dựng một hợp âm trên mỗi nốt đã chọn, theo giọng của bài hát",
      "triad": "Hợp âm ba",
      "seventh": "Hợp âm bảy",
      "inKey": "Từ giọng {key}",
      "arp": "Arpeggio",
      "arpTip": "Chơi hợp âm đã chọn từng nốt một, theo bước của lưới",
      "arpHint": "Các nốt bắt đầu cùng lúc được chơi lần lượt, lặp đi lặp lại, đến khi hợp âm kết thúc.",
      "arpUp": "Lên",
      "arpDown": "Xuống",
      "arpUpDown": "Lên và xuống",
      "humanize": "Humanize",
      "humanizeTip": "Làm lỏng nhẹ thời điểm và velocity (tất cả các nốt khi chưa chọn nốt nào)",
      "quantize": "Quantize",
      "quantizeTip": "Dời điểm bắt đầu các nốt vào lưới (tất cả các nốt khi chưa chọn nốt nào)",
      "selectFirst": "Hãy chọn vài nốt trước.",
      "more": "Giọng và bàn phím",
      "key": "Giọng",
      "keyTonic": "Âm chủ",
      "keyMode": "Điệu thức",
      "auto": "Tự động ({key})",
      "modes": {
        "major": "trưởng",
        "minor": "thứ",
        "dorian": "Dorian",
        "phrygian": "Phrygian",
        "lydian": "Lydian",
        "mixolydian": "Mixolydian",
        "locrian": "Locrian"
      },
      "keepInKey": "Giữ nốt trong giọng",
      "playKeyboard": "Chơi bằng bàn phím",
      "keyboardHint": "A S D F G H J K là các phím trắng, W E T Y U là các phím đen, Z và X xuống và lên một quãng tám. Hãy nhấp vào piano roll trước.",
      "keyboardPadsHint": "A S D F G H J K chơi tám pad. Hãy nhấp vào lưới trước.",
      "octaveTip": "Bàn phím máy tính chơi từ đây (Z và X đổi quãng tám)",
      "pads": "pad",
      "midi": "Bàn phím MIDI",
      "midiOn": "Bàn phím MIDI: {name}",
      "midiAsking": "Đang xin trình duyệt cấp quyền…",
      "midiNone": "Chưa có bàn phím MIDI nào được kết nối. Hãy cắm một cái: nó tự được nhận ra.",
      "midiDenied": "Trình duyệt không được phép dùng thiết bị MIDI. Hãy cho phép trong cài đặt của trang rồi bật lại.",
      "midiUnsupported": "Trình duyệt này không dùng được bàn phím MIDI. Chrome và Edge thì được.",
      "record": "Thu",
      "stop": "Dừng",
      "recordTip": "Một ô nhịp tiếng click, rồi bài hát phát và những gì bạn chơi được ghi vào clip này tại con trỏ phát",
      "recordNeedsInput": "Hãy bật “Chơi bằng bàn phím” hoặc một bàn phím MIDI (⋯) để thu",
      "click": "Click",
      "clickTip": "Metronome: một tiếng click ở mỗi phách khi phát (không bao giờ có trong tệp xuất)"
    },
    "editor": {
      "rollTitle": "Piano roll",
      "clipBars": "{n} ô nhịp | {n} ô nhịp",
      "rollEmpty": "Nhấp đúp vào một clip nốt để sửa ở đây, hoặc nhấp đúp vào chỗ trống của rãnh nhạc cụ hoặc rãnh trống để tạo một clip.",
      "ghostsTip": "Hiện mờ các nốt của những rãnh nhạc cụ khác tại thời điểm này",
      "bars": "Ô nhịp",
      "barsTip": "Độ dài của clip; vẽ một nốt vượt quá phần cuối sẽ làm clip dài ra",
      "barsLess": "Ngắn hơn một ô nhịp",
      "barsMore": "Dài hơn một ô nhịp",
      "soundMissing": "thiếu âm sắc",
      "soundMissingHint": "Rãnh mà âm sắc này lấy từ đó đã mất. Một âm sắc tích hợp sẽ phát thay thế; hãy chọn âm sắc khác.",
      "addBeat": "Nhịp",
      "addBeatTip": "Một nhịp 4 ô nhịp tại con trỏ phát (hoặc nhấp đúp ở bất kỳ đâu trên rãnh)",
      "addNotes": "Nốt",
      "addNotesTip": "Một clip nốt 4 ô nhịp tại con trỏ phát (hoặc nhấp đúp ở bất kỳ đâu trên rãnh)",
      "noAudioHere": "Rãnh nhạc cụ hoặc rãnh trống chứa nốt, không chứa tệp âm thanh. Hãy thả tệp lên một rãnh âm thanh.",
      "moveRoll": "Di chuyển piano roll: kéo, hoặc nhấp để mở menu",
      "freeze": {
        "action": "Freeze thành âm thanh",
        "clipAction": "Freeze rãnh thành âm thanh",
        "tip": "Phát các nốt thành một tệp âm thanh để giảm tải cho máy tính. Các nốt vẫn được giữ: Unfreeze sẽ đưa chúng trở lại.",
        "badge": "đã freeze",
        "unfreeze": "Unfreeze",
        "unfreezeTrack": "Unfreeze rãnh",
        "unfreezeTip": "Các nốt trở lại thay cho âm thanh (di chuyển theo nếu bạn đã dời nó)",
        "running": "Đang freeze thành âm thanh…",
        "failedShort": "Không thể freeze",
        "failed": "Không thể freeze rãnh: {error}. Không có gì bị thay đổi.",
        "empty": "Rãnh này không có nốt nào để freeze.",
        "soundMissing": "Âm sắc của rãnh này bị thiếu: hãy chọn âm sắc khác trước khi freeze.",
        "changed": "Rãnh bị chỉnh sửa trong lúc đang freeze",
        "clipLabel": "{name} (đã freeze)"
      },
      "fromAudio": {
        "hint": "Dùng vùng loop nếu nó nằm trên clip này, nếu không thì dùng cả clip.",
        "scope": "Lấy từ: {what}.",
        "scopeClip": "cả clip, {len}",
        "scopeBar": "loop, ô nhịp {n}",
        "scopeBars": "loop, ô nhịp {a}–{b}",
        "markBar": "Đánh dấu ô nhịp tại con trỏ phát",
        "markBarHint": "Loop bao lấy ô nhịp này; khi cắt lát thì chỉ lấy đúng ô nhịp đó",
        "noAudio": "Âm thanh của clip này chưa được tải, nên không thể tạo âm sắc từ nó.",
        "instrument": "Tạo nhạc cụ từ nó",
        "instrumentHint": "Một âm, chơi ở mọi nốt, trên một rãnh mới bên dưới",
        "onNewLane": "Trên một rãnh mới bên dưới",
        "onLane": "Trên rãnh “{name}”",
        "pad": "Tạo pad trống từ nó",
        "padHint": "Đặt vào một pad của bộ trống; các pad khác giữ nguyên",
        "padLane": "Rãnh trống",
        "newLane": "Rãnh mới",
        "padN": "Pad {n}: {name}",
        "slice": "Cắt thành các lát",
        "sliceHint": "Tối đa 8 lát sẽ thành một bộ trống, nhiều hơn thì thành slicer; một clip phát lại chúng và clip này bị tắt tiếng để so sánh",
        "byHits": "Theo nhịp đánh",
        "byGrid": "Theo lưới",
        "step": "Bước",
        "steps": {
          "beat": "Phách",
          "1_8": "1/8",
          "1_16": "1/16"
        },
        "making": "Đang tạo âm sắc và lưu vào các âm sắc của bạn…",
        "failed": "Không thể tạo âm sắc: {error}",
        "noHits": "Không tìm thấy nhịp đánh nào trong đó. Hãy thử “Theo lưới”.",
        "instrumentName": "{name} (âm sắc)",
        "kitName": "{name} + pad",
        "padLaneName": "{name} (pad)",
        "slicesName": "{name} (các lát)",
        "slicePad": "Lát {n}",
        "instrumentDone": "Đã tạo một âm sắc ở {note} trên một rãnh mới bên dưới. Hãy vẽ nốt để chơi nó.",
        "unclear": "Nốt không rõ ràng: nó được chơi như C4.",
        "padDone": "Đã đặt vào pad “{pad}” của rãnh “{lane}”.",
        "padDoneNew": "Đã đặt vào pad “{pad}” của một rãnh trống mới bên dưới.",
        "slicedKit": "Đã cắt thành {n} pad trên một rãnh trống mới bên dưới; clip gốc bị tắt tiếng. | Đã cắt thành {n} pad trên một rãnh trống mới bên dưới; clip gốc bị tắt tiếng.",
        "slicedSlicer": "Đã cắt thành {n} lát trên một rãnh nhạc cụ mới bên dưới (mỗi lát một nốt, từ C2); clip gốc bị tắt tiếng. | Đã cắt thành {n} lát trên một rãnh nhạc cụ mới bên dưới (mỗi lát một nốt, từ C2); clip gốc bị tắt tiếng.",
        "sliceCut": "Chỉ giữ lại {n} lát đầu tiên. | Chỉ giữ lại {n} lát đầu tiên."
      },
      "audioNotes": {
        "menu": "Nốt từ âm thanh này",
        "fromStem": "Từ stem {stem}, vào một rãnh mới bên dưới",
        "fromMix": "Từ cả bài hát. Hãy tách thành stem trước để có nốt tốt hơn.",
        "accurate": "Chính xác (trên card đồ họa, khởi động YuE2)",
        "accurateHint": "MuScriptor viết các nốt. Nó dừng engine đang chạy và khởi động YuE2.",
        "quick": "Nhanh (một giọng, trong trình duyệt)",
        "quickHint": "Chế độ nhanh chỉ nghe được một nốt mỗi lần: hợp âm và trống sẽ ra sai.",
        "quickDrums": "Nhanh (nhịp đánh, trong trình duyệt)",
        "quickDrumsHint": "Tìm các nhịp đánh và phân loại sơ bộ thành kick, snare và hi-hat.",
        "splitFirst": "Tách thành stem trước",
        "splitFirstHint": "Nốt tốt hơn: mỗi stem chỉ chứa một nhạc cụ",
        "noYue": "Nốt chính xác cần YuE2, mà nó chưa được cài.",
        "noTrack": "Clip này không phải là bản nhạc trong thư viện, nên chỉ cách nhanh mới đọc được nó.",
        "noAudio": "Âm thanh của clip này chưa được tải.",
        "listening": "Đang nghe tìm nốt… {pct}%",
        "starting": "Đang khởi động YuE2 cho MuScriptor… (lần đầu sẽ mất một lúc)",
        "queued": "Đang chờ card đồ họa…",
        "running": "MuScriptor đang viết các nốt…",
        "reading": "Đang đọc các nốt…",
        "busy": "Card đồ họa đang bận: đang tạo một bản, hoặc đang viết nốt từ một bài hát. Hãy thử lại khi xong.",
        "startFailed": "YuE2 không khởi động được, nên chưa có nốt nào được viết.",
        "failed": "Không thể viết nốt từ âm thanh này: {error}",
        "none": "Không nghe thấy nốt nào trong clip này.",
        "done": "Đã thêm {n} nốt vào một rãnh mới bên dưới. | Đã thêm {n} nốt vào một rãnh mới bên dưới.",
        "doneDrums": "Đã thêm {n} nhịp đánh vào một rãnh trống mới bên dưới. | Đã thêm {n} nhịp đánh vào một rãnh trống mới bên dưới.",
        "snapped": "Chúng được căn theo lưới vì nam châm đang bật.",
        "cancel": "Hủy",
        "cancelled": "Đã dừng: chưa thêm gì cả.",
        "laneName": "{name} (nốt)",
        "drumLaneName": "{name} (nhịp đánh)"
      },
      "writePart": {
        "title": "Viết một phần",
        "open": "Viết một phần",
        "openTip": "Viết một phần trên rãnh này: từ các hợp âm, một nhịp, hoặc với trợ lý",
        "where": "Trên “{name}” từ ô nhịp {bar}",
        "ready": "Ngay lập tức, không cần mô hình",
        "bass": "Bass từ các hợp âm",
        "bassStyles": {
          "roots": "Nốt gốc",
          "octaves": "Quãng tám",
          "walk": "Walking"
        },
        "drums": {
          "house": "Trống: house",
          "rock": "Trống: rock",
          "hiphop": "Trống: hip-hop",
          "halftime": "Trống: half-time"
        },
        "voice": "Giọng thứ hai",
        "voiceStyles": {
          "thirdBelow": "Dưới một quãng ba",
          "sixthBelow": "Dưới một quãng sáu"
        },
        "chordsFrom": "Hợp âm từ các rãnh khác: {chords}",
        "noChords": "Các rãnh khác không có nốt nào ở đây, nên không có hợp âm để theo: dùng hợp âm {chord} của giọng.",
        "noMelody": "Không có rãnh nào khác chơi giai điệu ở đây, nên không có gì để thêm giọng thứ hai.",
        "melodyFrom": "Dưới giai điệu của “{name}”",
        "bars": "Ô nhịp",
        "barsLess": "Bớt một ô nhịp",
        "barsMore": "Thêm một ô nhịp",
        "assistant": "Với trợ lý",
        "assistantTrial": "Với trợ lý (tính năng thử nghiệm)",
        "trial": "tính năng thử nghiệm",
        "trialHint": "Một mô hình nhỏ viết những phần này, và thường viết không hay. Các phần làm sẵn luôn dùng được.",
        "placeholder": "Ví dụ: một dòng bass cho những hợp âm này",
        "role": "Phần",
        "roles": {
          "bass": "Bass",
          "melody": "Giai điệu",
          "chords": "Hợp âm"
        },
        "write": "Viết",
        "another": "Phiên bản khác",
        "anotherTip": "Trợ lý viết lại (seed khác) thay cho bản vừa rồi",
        "unreadable": "Trợ lý đã viết các nốt không đọc được. Hãy thử lại.",
        "failed": "Trợ lý không viết được phần này. Hãy thử lại, hoặc diễn đạt yêu cầu theo cách khác.",
        "maxBars": "Trợ lý viết tối đa {n} ô nhịp mỗi lần.",
        "frozen": "Rãnh này đã freeze. Hãy unfreeze để thêm nốt.",
        "done": "Đã thêm một phần {n} ô nhịp tại ô nhịp {bar}.",
        "moved": "Ô nhịp của con trỏ phát đã bị chiếm, nên phần mới bắt đầu ở ô nhịp trống đầu tiên.",
        "shorter": "Trợ lý đã viết {n} ô nhịp. | Trợ lý đã viết {n} ô nhịp.",
        "replaced": "Một phiên bản khác thay cho bản vừa rồi. Nhấn Ctrl+Z để lấy lại bản vừa rồi."
      },
      "add": {
        "midi": "Tệp MIDI"
      },
      "hotkeys": {
        "title": "Piano roll",
        "newClip": "Một clip nốt mới (ở chỗ trống của rãnh nhạc cụ hoặc rãnh trống) hoặc mở một clip",
        "delete": "Xóa các nốt đã chọn",
        "copy": "Sao chép và dán nốt",
        "duplicate": "Nhân đôi các nốt đã chọn",
        "all": "Chọn tất cả các nốt",
        "transpose": "Các nốt đã chọn lên hoặc xuống (Shift: một quãng tám)",
        "nudge": "Các nốt đã chọn dời theo lưới (Shift: một ô nhịp)",
        "space": "Phát và tạm dừng Trình chỉnh sửa",
        "play": "Chơi nốt từ bàn phím máy tính (“Chơi bằng bàn phím” bật, piano roll đang được chọn)",
        "octave": "Bàn phím thấp hơn hoặc cao hơn một quãng tám",
        "inKey": "Khi “Giữ nốt trong giọng” bật: một bước của giọng",
        "record": "Thu: một ô nhịp tiếng click, rồi những gì bạn chơi được ghi tại con trỏ phát; Dừng hoặc Space sẽ kết thúc"
      }
    }
  },
  "promptHelp": {
    "yue2": {
      "style": {
        "title": "YuE2: cách viết phong cách",
        "lead": "Phong cách của YuE2 là một dòng gồm các từ và cụm từ ngắn bằng tiếng Anh, cách nhau bằng dấu phẩy. Các tác giả gợi ý nêu ngôn ngữ của bài hát, thể loại, giọng hát, nhạc cụ và nhịp độ. Dòng này đến với mô hình đúng như bạn đã viết.",
        "sections": [
          {
            "id": "order",
            "title": "Dòng này gồm những gì",
            "head": [
              "Nội dung",
              "Cách các tác giả YuE2 viết"
            ],
            "code": "second",
            "rows": [
              [
                "Ngôn ngữ bài hát",
                "English, Mandarin"
              ],
              [
                "Thể loại",
                "warm piano pop, contemporary pop, jazz-funk, City Pop"
              ],
              [
                "Giọng hát",
                "expressive female voice, warm female vocal, warm lead vocal, intimate female jazz vocal"
              ],
              [
                "Cách hát",
                "clear diction, natural English phrasing, unhurried phrasing"
              ],
              [
                "Nhạc cụ",
                "acoustic piano, Rhodes piano, electric guitar, synth, upright bass, tenor saxophone"
              ],
              [
                "Bass và trống",
                "rounded bass, groovy bass, light drums, tight drums, brushed drums, restrained drums"
              ],
              [
                "Tâm trạng",
                "upbeat, danceable, energetic, joyful, relaxed, neon city night"
              ],
              [
                "Giai điệu và hòa âm",
                "lyrical memorable melody, spacious modern harmony"
              ],
              [
                "Không gian",
                "natural concert hall acoustics"
              ],
              [
                "Nhịp độ",
                "88 BPM, relaxed 88 BPM, 96 BPM"
              ]
            ]
          },
          {
            "id": "try",
            "title": "Những từ đáng thử",
            "intro": "Những từ này không có trong ví dụ của các tác giả YuE2, nhưng các mô hình âm nhạc thường hiểu được. Thêm từng từ một và so sánh bằng tai.",
            "head": [
              "Nội dung",
              "Từ"
            ],
            "code": "second",
            "rows": [
              [
                "Thể loại",
                "synthwave, lo-fi hip hop, indie rock, power metal, trap, house, drum and bass, bossa nova, folk ballad"
              ],
              [
                "Tâm trạng",
                "melancholic, dreamy, nostalgic, dark, triumphant, intimate"
              ],
              [
                "Giọng hát",
                "male baritone, breathy vocal, raspy vocal, powerful vocal, choir"
              ],
              [
                "Âm thanh",
                "80s, vintage, polished, raw, warm, spacious reverb"
              ]
            ]
          },
          {
            "id": "rules",
            "title": "Cách viết",
            "tone": "tips",
            "items": [
              "Bắt đầu bằng ngôn ngữ của bài hát, như English hoặc Spanish. Hầu hết ví dụ của các tác giả bắt đầu như vậy. Họ chỉ cho thấy tiếng Anh và tiếng Quan Thoại, nên hãy kiểm tra các ngôn ngữ khác bằng tai.",
              "Ví dụ của các tác giả thường có 5 đến 9 cụm từ. Đó không phải quy tắc: dòng dài hơn cũng được.",
              "Hãy cụ thể: “brushed drums” nói được nhiều hơn “drums”, và “warm piano pop” nhiều hơn “pop”.",
              "Bạn có thể loại trừ điều gì đó bằng “no”: các tác giả dùng “no guitar”. Không có gì đảm bảo mô hình sẽ nghe theo.",
              "Viết nhịp độ bằng số: 88 BPM. Với mô hình đó chỉ là một mong muốn; các nốt nhạc đặt nhịp độ chính xác hơn.",
              "Khi bài hát được hát theo nốt nhạc, giai điệu đến từ các nốt, còn phong cách đặt giọng hát và cách phối."
            ]
          },
          {
            "id": "limits",
            "title": "Phong cách không làm được gì",
            "tone": "note",
            "items": [
              "Từ “instrumental” không loại bỏ giọng hát. Để có nhạc không hát, hãy đánh dấu “Không giọng hát” phía trên lời bài hát.",
              "Không thể giao các đoạn cho những ca sĩ khác nhau: giọng hát chỉ được mô tả một lần cho cả bài.",
              "Tên một ca sĩ hay một ban nhạc không đảm bảo điều gì. Hãy mô tả chính giọng hát.",
              "Các tác giả đôi khi viết giọng (G major), nhưng chưa ai xác nhận là nó có tác dụng. Giọng do các nốt nhạc đặt."
            ]
          },
          {
            "id": "examples",
            "title": "Ví dụ",
            "examples": [
              {
                "label": "tác giả",
                "text": "English, warm piano pop, expressive female voice, acoustic piano, rounded bass and light drums, lyrical memorable melody, unhurried phrasing, 88 BPM"
              },
              {
                "label": "tác giả",
                "text": "English, intimate female jazz vocal, relaxed 88 BPM, piano, tenor saxophone, upright bass, brushed drums, no guitar, spacious modern harmony, natural English phrasing"
              },
              {
                "label": "tác giả",
                "text": "City Pop, upbeat, danceable, groovy bass, electric guitar, synth, energetic, joyful, neon city night"
              },
              {
                "label": "thử nghiệm",
                "text": "English, melancholic synth-pop, warm female vocal, analog synths, electric bass, tight drums, clear diction, 104 BPM"
              },
              {
                "label": "thử nghiệm",
                "text": "English, acoustic folk ballad, warm male vocal, acoustic guitar, upright bass, brushed drums, unhurried phrasing, 76 BPM"
              }
            ]
          }
        ]
      },
      "lyrics": {
        "title": "YuE2: cách viết lời bài hát",
        "lead": "Chỉ viết những từ cần được nghe thấy. YuE2 nhận văn bản nguyên vẹn, không chỉnh sửa, nên nó có thể hát bất kỳ chú thích nào bạn để lại trong đó. Mọi thứ về âm thanh và cách hát thuộc về “Phong cách”.",
        "sections": [
          {
            "id": "tags",
            "title": "Thẻ phần",
            "intro": "Trong chế độ xem “Khối”, biểu mẫu viết các thẻ. Trong chế độ xem “Văn bản”, một thẻ nằm trong dấu ngoặc vuông trên một dòng riêng. Đây là các thẻ trong ví dụ của các tác giả: bằng tiếng Anh, viết hoa chữ đầu, không có số.",
            "head": [
              "Thẻ",
              "Ý nghĩa"
            ],
            "code": "first",
            "rows": [
              [
                "[Intro]",
                "Phần mở đầu. Các tác giả để thẻ này không có lời: lời nằm dưới nó rất có thể sẽ được hát."
              ],
              [
                "[Verse]",
                "Một đoạn verse: câu chuyện, với lời mới mỗi lần."
              ],
              [
                "[Pre-Chorus]",
                "Bước dẫn lên điệp khúc."
              ],
              [
                "[Chorus]",
                "Điệp khúc: ý chính, lặp lại từng chữ."
              ],
              [
                "[Interlude]",
                "Một đoạn nhạc cụ, cũng không có lời."
              ],
              [
                "[Bridge]",
                "Đoạn bridge: một bước ngoặt mới gần cuối."
              ],
              [
                "[Outro]",
                "Phần kết: vài dòng ngắn."
              ]
            ]
          },
          {
            "id": "layout",
            "title": "Cách trình bày văn bản",
            "items": [
              "Thẻ nằm trên dòng riêng, lời nằm dưới nó, giữa các phần có một dòng trống.",
              "Các tác giả dùng 4 dòng cho một verse, một pre-chorus và một bridge. Điệp khúc có thể gấp đôi: 4 dòng đó lặp lại sau một dòng trống.",
              "Mỗi dòng một cụm từ. Giữ các dòng trong một phần có độ dài gần bằng nhau: trong một ví dụ của các tác giả, mỗi dòng có 7 âm tiết.",
              "Hãy viết đầy đủ điệp khúc mỗi lần.",
              "Càng nhiều dòng thì bài hát càng dài. Độ dài ước tính được hiển thị phía trên lời bài hát."
            ]
          },
          {
            "id": "rules",
            "title": "Nên biết",
            "tone": "tips",
            "items": [
              "Dấu ngoặc tròn là văn bản thường đối với mô hình. Dùng chúng cho dòng bè: (yes, I can). Nó có thể hát cả một chỉ dẫn như (whisper).",
              "Số và chữ viết tắt nên viết thành từ, đúng như cách đọc: “twenty-five”, không phải “25”.",
              "Viết mỗi ngôn ngữ bằng chữ viết của nó.",
              "Khi bài hát được hát theo nốt nhạc của bạn, hãy giữ số âm tiết gần bằng số nốt. Nếu không, lời sẽ bị kéo giãn hoặc nén lại.",
              "Tránh các từ trong dấu ngoặc nhọn, như <music>: các dấu hiệu nội bộ của mô hình trông như vậy."
            ]
          },
          {
            "id": "fix",
            "title": "Nếu kết quả không đúng",
            "head": [
              "Có gì sai",
              "Nên thử gì"
            ],
            "rows": [
              [
                "Bài hát quá ngắn",
                "Thêm dòng hoặc đặt độ dài ở cuối biểu mẫu."
              ],
              [
                "Bài hát bị ngắt giữa chừng",
                "Tăng độ dài hoặc rút ngắn văn bản: phong cách, lời, nốt nhạc và âm nhạc dùng chung một ngân sách."
              ],
              [
                "Lời bị nhồi nhét",
                "Tách dòng dài thành hai và làm cho độ dài các dòng đều nhau."
              ],
              [
                "Mô hình hát một chú thích",
                "Bỏ nó khỏi lời bài hát và nói điều tương tự trong “Phong cách”."
              ],
              [
                "Nó hát sai ngôn ngữ",
                "Đặt ngôn ngữ lên đầu “Phong cách” và tạo một bản khác."
              ]
            ]
          },
          {
            "id": "example",
            "title": "Ví dụ",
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
        "title": "ACE-Step: cách viết phong cách",
        "lead": "ACE-Step hiểu cả các thẻ cách nhau bằng dấu phẩy lẫn câu thông thường: các tác giả đã huấn luyện nó trên nhiều định dạng. Quan trọng hơn là nêu những gì nghe được và không tự mâu thuẫn. Càng nhiều chi tiết thì càng kiểm soát được; càng ít thì mô hình càng tự bịa ra nhiều.",
        "sections": [
          {
            "id": "dims",
            "title": "Những gì bạn có thể mô tả",
            "intro": "Các nhóm và từ trong hướng dẫn của các tác giả. Bạn không cần dùng hết: chọn những gì quan trọng với bạn.",
            "head": [
              "Nội dung",
              "Từ"
            ],
            "code": "second",
            "rows": [
              [
                "Thể loại",
                "pop, rock, jazz, electronic, hip-hop, R&B, folk, classical, lo-fi, synthwave"
              ],
              [
                "Tâm trạng",
                "melancholic, uplifting, energetic, dreamy, dark, nostalgic, euphoric, intimate"
              ],
              [
                "Nhạc cụ",
                "acoustic guitar, piano, synth pads, 808 drums, strings, brass, electric bass"
              ],
              [
                "Chất âm",
                "warm, bright, crisp, muddy, airy, punchy, lush, raw, polished"
              ],
              [
                "Thời kỳ",
                "80s synth-pop, 90s grunge, 2010s EDM, vintage soul, modern trap"
              ],
              [
                "Thu âm và mix",
                "lo-fi, high-fidelity, live recording, studio-polished, bedroom pop"
              ],
              [
                "Giọng hát",
                "female vocal, male vocal, breathy, powerful, falsetto, raspy, choir"
              ],
              [
                "Chuyển động",
                "slow tempo, mid-tempo, fast-paced, groovy, driving, laid-back"
              ],
              [
                "Hình dạng bài hát",
                "building intro, catchy chorus, dramatic bridge, fade-out ending"
              ]
            ]
          },
          {
            "id": "rules",
            "title": "Cách viết",
            "tone": "tips",
            "items": [
              "Cụ thể hơn chung chung: “sad piano ballad with female breathy vocal” thay vì “a sad song”.",
              "Đừng đưa số BPM, giọng và số chỉ nhịp vào phong cách: chúng có các trường riêng trong “Cài đặt”. Những từ như “slow tempo” hay “driving” thì được, miễn là khớp với trường nhịp độ.",
              "Đừng để những thứ đối lập va chạm. Nếu muốn cả dàn dây lẫn metal, hãy nói cái này chuyển thành cái kia thế nào: “starts with soft strings, then heavy metal guitars, ends with strings alone”.",
              "Muốn nhấn mạnh điều gì, hãy lặp lại nó bằng những từ khác.",
              "Viết bằng tiếng Anh, kể cả khi bài hát bằng ngôn ngữ khác: tất cả ví dụ của các tác giả đều bằng tiếng Anh.",
              "Con số trong hướng dẫn của các tác giả là tối đa 512 ký tự. Mô hình không đọc phần cuối của một phong cách quá dài."
            ]
          },
          {
            "id": "match",
            "title": "Phong cách và lời bài hát phải khớp nhau",
            "tone": "note",
            "intro": "Phong cách mô tả cả bài hát, còn các thẻ trong lời mô tả từng phần của nó. Mô hình xử lý kém những mâu thuẫn giữa chúng.",
            "items": [
              "Violin trong phong cách và [Guitar Solo] trong lời: hãy dùng [Violin Solo].",
              "Một bản ballad êm dịu trong phong cách và [explosive] trong lời: chỉ giữ một trong hai.",
              "Giọng nữ trong phong cách và [Verse - Male] trong lời: chọn một giọng, hoặc nêu cả hai trong phong cách."
            ]
          },
          {
            "id": "fix",
            "title": "Nếu kết quả không đúng",
            "head": [
              "Có gì sai",
              "Nên thử gì"
            ],
            "rows": [
              [
                "Nghe quá bình thường",
                "Thêm chất âm và thời kỳ: warm, raw, 70s live recording."
              ],
              [
                "Thiếu một nhạc cụ",
                "Mô tả nó chi tiết hơn và lặp lại trong một thẻ phần: [Intro - piano]."
              ],
              [
                "Nhịp độ sai",
                "Đặt nó trong trường “Nhịp độ” và bỏ những từ trong phong cách mâu thuẫn với nó."
              ],
              [
                "Gần đúng rồi",
                "Giữ nguyên phong cách: tạo vài bản và chọn bản hay nhất."
              ]
            ]
          },
          {
            "id": "examples",
            "title": "Ví dụ",
            "examples": [
              {
                "label": "tác giả",
                "text": "female vocal, piano ballad, emotional, intimate atmosphere, strings, building to powerful chorus"
              },
              {
                "label": "tác giả",
                "text": "melancholic indie folk with acoustic guitar and soft vocals"
              },
              {
                "label": "tác giả",
                "text": "A hard-hitting metal anthem with crushing distorted guitars, double bass drumming, and aggressive male vocals alternating between screams and melodic singing. Features technical guitar riffs, breakdown sections, and an epic orchestral bridge."
              },
              {
                "label": "thẻ",
                "text": "80s synthwave, nostalgic, female vocal, breathy, analog synths, punchy drums, polished, driving"
              },
              {
                "label": "thẻ",
                "text": "lo-fi hip hop, laid-back, warm, jazzy piano chords, dusty drums, soft male vocal, bedroom pop"
              },
              {
                "label": "một câu",
                "text": "Dark modern trap with deep 808 bass and crisp hi-hats, raspy male rap vocal, sparse verses and a catchy melodic chorus, studio-polished."
              }
            ]
          }
        ]
      },
      "lyrics": {
        "title": "ACE-Step: cách viết lời bài hát",
        "lead": "Lời cho ACE-Step giống một kịch bản: các từ, và các thẻ trong ngoặc vuông nói điều gì xảy ra ở mỗi phần. Trong chế độ xem “Khối”, biểu mẫu viết các thẻ chính; trong chế độ xem “Văn bản” bạn có thể viết thẻ bất kỳ.",
        "sections": [
          {
            "id": "tags",
            "title": "Thẻ phần",
            "intro": "Một thẻ nằm trên dòng riêng, giữa các phần có một dòng trống. Một thẻ không có lời chừa chỗ cho âm nhạc.",
            "head": [
              "Thẻ",
              "Ý nghĩa"
            ],
            "code": "first",
            "rows": [
              [
                "[Intro]",
                "Phần mở đầu."
              ],
              [
                "[Verse], [Verse 1]",
                "Một verse. Số thứ tự là tùy chọn."
              ],
              [
                "[Pre-Chorus]",
                "Bước dẫn lên điệp khúc, độ căng tăng dần."
              ],
              [
                "[Chorus], [Final Chorus]",
                "Điệp khúc, và điệp khúc cuối, mạnh nhất."
              ],
              [
                "[Bridge]",
                "Bridge: một bước ngoặt trước phần kết."
              ],
              [
                "[Build]",
                "Năng lượng tăng lên."
              ],
              [
                "[Drop]",
                "Drop: sự giải phóng trong nhạc điện tử."
              ],
              [
                "[Breakdown]",
                "Ít nhạc cụ hơn, nhiều không khí hơn."
              ],
              [
                "[Instrumental]",
                "Một phần không có giọng hát."
              ],
              [
                "[Guitar Solo], [Piano Interlude]",
                "Một đoạn solo hoặc interlude của nhạc cụ được nêu tên."
              ],
              [
                "[Outro], [Fade Out]",
                "Phần kết và phần mờ dần."
              ],
              [
                "[Silence]",
                "Im lặng."
              ]
            ]
          },
          {
            "id": "voice",
            "title": "Cách hát và năng lượng",
            "intro": "Những chỉ dẫn này cũng nằm trong ngoặc vuông: trên một dòng riêng, hoặc sau dấu gạch ngang trong một thẻ phần, như [Bridge - whispered].",
            "head": [
              "Dấu hiệu",
              "Ý nghĩa"
            ],
            "code": "first",
            "rows": [
              [
                "[whispered]",
                "thì thầm"
              ],
              [
                "[raspy vocal]",
                "giọng khàn"
              ],
              [
                "[falsetto]",
                "hát giả thanh"
              ],
              [
                "[powerful belting]",
                "hết giọng"
              ],
              [
                "[spoken word]",
                "nói hoặc đọc"
              ],
              [
                "[harmonies]",
                "nhiều giọng hòa âm"
              ],
              [
                "[call and response]",
                "các giọng đáp lại nhau"
              ],
              [
                "[ad-lib]",
                "ngẫu hứng giọng hát"
              ],
              [
                "[low energy], [high energy]",
                "êm dịu, mạnh mẽ"
              ],
              [
                "[building energy], [explosive]",
                "tăng dần, bùng nổ"
              ]
            ]
          },
          {
            "id": "signs",
            "title": "Ngoặc và chữ cái",
            "head": [
              "Bạn viết",
              "Tác dụng"
            ],
            "code": "first",
            "rows": [
              [
                "[Chorus - anthemic]",
                "Một chi tiết sau dấu gạch ngang. Nếu viết liền nhiều cái, mô hình sẽ bối rối hoặc hát luôn cả thẻ."
              ],
              [
                "We rise again (again)",
                "Ngoặc tròn tạo giọng bè hoặc tiếng vọng. Các từ trong đó được hát, nên những chỉ dẫn như (whisper) không thuộc về đó."
              ],
              [
                "WE RISE AGAIN!",
                "Chữ hoa làm nó mạnh hơn, gần như hét."
              ],
              [
                "Aliiive",
                "Một nguyên âm kéo dài. Không đáng tin: mô hình có thể bỏ qua hoặc phát âm sai."
              ]
            ]
          },
          {
            "id": "rules",
            "title": "Cách viết các dòng",
            "tone": "tips",
            "items": [
              "6 đến 10 âm tiết mỗi dòng là tốt nhất. Giữ các dòng ở cùng vị trí trong mỗi verse có độ dài bằng nhau, lệch nhau một hai âm tiết.",
              "Một dòng nên vừa trong một hơi thở. Dòng dài thì tách làm hai.",
              "Chọn một hình ảnh chính cho bài hát và nhìn nó từ nhiều phía. Một đống từ đẹp (“neon skies, electric hearts”) nghe rỗng.",
              "Viết điệp khúc ra mỗi lần nó được hát.",
              "Để có nhạc không hát, hãy đánh dấu “Không giọng hát” phía trên lời bài hát.",
              "Viết lời bằng ngôn ngữ của bài hát và các thẻ bằng tiếng Anh."
            ]
          },
          {
            "id": "length",
            "title": "Cần bao nhiêu văn bản",
            "intro": "Ước tính của các tác giả. Trong bài hát chậm, cùng những từ đó mất nhiều thời gian hơn. Khi phân vân, hãy chọn độ dài lớn hơn: nếu không bài hát sẽ nghe vội vã.",
            "head": [
              "Bài hát có gì",
              "Độ dài"
            ],
            "rows": [
              [
                "2 verse và 2 điệp khúc",
                "từ 2:00–2:30"
              ],
              [
                "Như trên và một bridge",
                "3:00–4:00"
              ],
              [
                "Như trên với intro và outro",
                "3:30–4:30"
              ],
              [
                "Một intro hoặc một outro",
                "5–10 giây"
              ],
              [
                "Một solo hoặc interlude",
                "5–15 giây"
              ]
            ]
          },
          {
            "id": "example",
            "title": "Ví dụ",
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
        "title": "ACE Music: cách viết phong cách",
        "lead": "ACE Music nhận mô tả bằng câu và bằng thẻ cách nhau dấu phẩy như nhau. Đầu tiên mô hình viết một kế hoạch: nhịp độ, giọng, số chỉ nhịp, độ dài, ngôn ngữ và phiên bản chi tiết hơn của riêng nó về phong cách của bạn. Rồi âm nhạc được tạo ra từ kế hoạch đó.",
        "sections": [
          {
            "id": "dims",
            "title": "Mô tả gì",
            "intro": "Các từ lấy từ hai trăm ví dụ của các tác giả, và thứ tự các hàng theo lời khuyên của họ.",
            "head": [
              "Nội dung",
              "Từ"
            ],
            "code": "second",
            "rows": [
              [
                "Thể loại",
                "honky tonk, retrowave, synthwave, bossa nova, symphonic metal, nu-disco, rocksteady, chamber pop, afro-fusion, lo-fi hip hop"
              ],
              [
                "Giọng hát",
                "warm male vocals, expressive female vocal, raspy, breathy, falsetto, belting, duet, choir, gang vocals, stacked harmonies, rap flow"
              ],
              [
                "Nhạc cụ",
                "fingerpicked acoustic guitar, upright bass, brushed drums, Rhodes, pedal steel, 808s, synth pads, brass stabs, saxophone solo, accordion"
              ],
              [
                "Tâm trạng",
                "melancholic, bittersweet, anthemic, intimate, uplifting, nostalgic, dramatic, tender, hopeful"
              ],
              [
                "Mix",
                "clean modern mix, wide spacious mix, crisp, polished, lo-fi, vinyl crackle, gated reverb, close-mic dry production"
              ],
              [
                "Nhịp điệu",
                "four-on-the-floor, syncopated, half-time, shuffle, walking bass, offbeat chops, double-kick"
              ],
              [
                "Hình dạng bài hát",
                "intimate verses, chorus widens, half-time bridge, builds to a powerful final chorus"
              ]
            ]
          },
          {
            "id": "rules",
            "title": "Cách viết",
            "tone": "tips",
            "items": [
              "Một thể loại con chính xác hơn một từ chung chung: “honky tonk” thay vì “country”, “metalcore” thay vì “rock”.",
              "Mô tả âm thanh, không phải một nghệ sĩ. Chỉ cần gọi tên nhạc cụ hiếm: oud, guzheng, pan flute.",
              "Một nửa ví dụ của các tác giả dài hơn 350 ký tự, nhưng có cái ngắn chỉ 30.",
              "Đặt nhịp độ, giọng và số chỉ nhịp trong các trường của chúng ở “Cài đặt”. Trong phong cách chúng chỉ là gợi ý: trong các lần kiểm tra của chúng tôi, kế hoạch giữ nhịp độ đã viết ở khoảng một phần ba số bài hát.",
              "Đừng tự mâu thuẫn. Kế hoạch giải quyết “a slow, high-energy dance track” theo một hướng, và không phải lúc nào cũng là hướng của bạn.",
              "Viết phong cách bằng tiếng Anh và lời bằng ngôn ngữ của bài hát. Các tác giả gọi đây là cách kết hợp an toàn nhất. Dùng ngôn ngữ khác trong phong cách cũng được.",
              "Nếu gần ưng ý, hãy thử seed khác trước, rồi mới đổi từ."
            ]
          },
          {
            "id": "lock",
            "title": "“Giữ nguyên phong cách tôi viết”",
            "tone": "note",
            "items": [
              "Khi không đánh dấu, kế hoạch mở rộng phong cách của bạn và có thể thêm nhạc cụ và giọng hát mà bạn không yêu cầu.",
              "Khi đánh dấu, các từ của bạn đi tiếp không đổi. Điều này giúp khi mọi từ đều quan trọng hoặc khi bạn muốn một dàn nhạc thưa.",
              "Nó không đảm bảo chỉ có một nhạc cụ solo: mô hình vẫn có thể thêm những nhạc cụ khác.",
              "Nó không cố định nhịp độ hay giọng; chúng có các trường riêng."
            ]
          },
          {
            "id": "instrumental",
            "title": "Nhạc không hát",
            "items": [
              "Viết “instrumental” trong phong cách và mô tả âm nhạc phát triển ra sao: cái gì vào trước, chỗ nào lắng xuống, cao trào ở đâu.",
              "Chỉ để lại các thẻ phần trong lời, hoặc không để gì. Chỉ cần một dòng lời cũng biến bản nhạc thành bài hát."
            ]
          },
          {
            "id": "examples",
            "title": "Ví dụ",
            "examples": [
              {
                "label": "tác giả",
                "text": "Retrowave, punch drums, crunch guitars, female expressive vocal, background voices, brass orchestra, saxophone solo, electric guitar solo, staccato strings"
              },
              {
                "label": "tác giả",
                "text": "Modern Musical Theatre, elements of pop, female vocals"
              },
              {
                "label": "tác giả",
                "text": "country, Dusty modern country with twangy Telecasters, steady train-beat drums, warm male vocals; verses stay storytelling and intimate, chorus widens with stacked harmonies and ringing slide guitar, a brief half-time lift on the last hook for an anthemic singalong finish"
              },
              {
                "label": "bài hát",
                "text": "Melancholic indie pop with a warm, close female vocal. Fingerpicked acoustic guitar and soft synth pads carry intimate verses, then live drums and stacked harmonies open up a wide, bittersweet chorus. Clean modern mix."
              },
              {
                "label": "không hát",
                "text": "Cinematic instrumental. A lone felt piano opens quietly, warm strings join in the middle, then full orchestra and deep drums build to a hopeful climax before the piano returns alone. Wide, spacious mix."
              }
            ]
          }
        ]
      },
      "lyrics": {
        "title": "ACE Music: cách viết lời bài hát",
        "lead": "Lời điều khiển bài hát nhiều như phong cách: sau một thẻ phần bạn có thể nói ai hát và cái gì chơi. Gần như mọi ví dụ của các tác giả đều viết như vậy.",
        "sections": [
          {
            "id": "tags",
            "title": "Thẻ phần",
            "intro": "Một thẻ nằm trên dòng riêng, giữa các phần có một dòng trống. Thẻ được viết bằng tiếng Anh, bất kể bài hát bằng ngôn ngữ nào.",
            "head": [
              "Thẻ",
              "Ý nghĩa"
            ],
            "code": "first",
            "rows": [
              [
                "[Intro]",
                "Phần mở đầu, thường không có lời."
              ],
              [
                "[Verse 1], [Verse 2]",
                "Các verse. Chúng được đánh số."
              ],
              [
                "[Pre-Chorus]",
                "Bước dẫn lên điệp khúc."
              ],
              [
                "[Chorus]",
                "Điệp khúc. Không đánh số."
              ],
              [
                "[Post-Chorus]",
                "Một phần ngắn ngay sau điệp khúc."
              ],
              [
                "[Bridge]",
                "Bridge: một bước ngoặt mới gần cuối."
              ],
              [
                "[Final Chorus]",
                "Điệp khúc cuối cùng và lớn nhất."
              ],
              [
                "[Guitar Solo], [Instrumental Break]",
                "Một solo và một đoạn nghỉ, không có lời."
              ],
              [
                "[Breakdown], [Build]",
                "Năng lượng tụt xuống rồi tăng lên."
              ],
              [
                "[Outro]",
                "Phần kết."
              ]
            ]
          },
          {
            "id": "notes",
            "title": "Ghi chú sau dấu gạch ngang",
            "intro": "Cách mạnh nhất để điều khiển một phần: [Chorus - Full Band, Stacked Harmonies]. Thường là một đến ba cụm từ ngắn bằng tiếng Anh, cách nhau bằng dấu phẩy.",
            "head": [
              "Về",
              "Các tác giả viết gì"
            ],
            "code": "second",
            "rows": [
              [
                "Ai hát",
                "Male Lead, Female Vocal, Male & Female Duet, Gang Vocals, Stacked Harmonies, Choir"
              ],
              [
                "Cách hát",
                "Whispered, Spoken Word, Falsetto, Rap, Ad-libs"
              ],
              [
                "Cái gì chơi",
                "Acoustic Guitar, Synth Arpeggio, Strings, Brass Stabs, Walking Bass, Handclaps"
              ],
              [
                "Năng lượng",
                "Stripped Back, Build, Half-Time, Full Band, Biggest Chorus, Fade"
              ]
            ]
          },
          {
            "id": "signs",
            "title": "Còn có thể viết gì",
            "head": [
              "Bạn viết",
              "Tác dụng"
            ],
            "code": "first",
            "rows": [
              [
                "(Ooh-ooh)",
                "Giọng bè và ad-lib: trên một dòng riêng hoặc ở cuối dòng. Mọi thứ trong ngoặc tròn đều được hát, nên các chỉ dẫn không thuộc về đó."
              ],
              [
                "Na na na, hey!",
                "Các tiếng hát không lời được viết đúng như cách nghe."
              ],
              [
                "[Guitar Solo - Twangy Telecaster Lick]",
                "Một thẻ không có dòng nào bên dưới cho ra âm nhạc không hát."
              ],
              [
                "[Verse 1 - Male Lead], [Verse 2 - Female Lead]",
                "Song ca theo từng phần. Hãy nhắc cả trong phong cách. Đây là một yêu cầu, không phải cài đặt: mô hình có thể không làm theo."
              ]
            ]
          },
          {
            "id": "rules",
            "title": "Cách viết các dòng",
            "tone": "tips",
            "items": [
              "Mỗi dòng một cụm từ. Một dòng thường thấy trong các bài hát tiếng Anh của các tác giả dài khoảng 35 ký tự. Mô hình hát vội một dòng quá dài.",
              "Giữ các dòng trong một phần có độ dài tương tự. Các tác giả thường dùng khoảng 5 dòng cho verse, 6 cho điệp khúc, và 4 cho pre-chorus hoặc bridge.",
              "Viết điệp khúc ra mỗi lần: viết một lần thì hát một lần. Bạn có thể đổi ghi chú ở mỗi lần lặp để bài hát phát triển.",
              "Các tác giả hiếm khi kết thúc dòng bằng dấu chấm hay dấu phẩy, nhưng giữ “?” và “!”. Họ không viết hoa cả dòng.",
              "Bỏ emoji, số dòng và chú thích.",
              "Phong cách và lời cộng lại phải vừa trong 4096 ký tự."
            ]
          },
          {
            "id": "length",
            "title": "Cần bao nhiêu văn bản",
            "intro": "Khi độ dài ở “tự động”, mô hình tự chọn. Đây là những gì chúng tôi thấy qua các lần kiểm tra, và nó dao động rất nhiều. Khi bạn tự đặt độ dài, quá ít từ để lại những đoạn nhạc cụ dài, còn từ thừa có thể không vừa.",
            "head": [
              "Số dòng hát",
              "Độ dài bài hát"
            ],
            "rows": [
              [
                "4",
                "30–40 giây"
              ],
              [
                "8",
                "55–75 giây"
              ]
            ],
            "items": [
              "Với một bài hát 3 phút, các tác giả gợi ý hai verse, một pre-chorus, hai hoặc ba điệp khúc và một bridge."
            ]
          },
          {
            "id": "lang",
            "title": "Bài hát bằng ngôn ngữ khác",
            "items": [
              "Viết lời bằng chữ viết riêng của ngôn ngữ, không phải chữ Latin: mô hình nhận ra ngôn ngữ từ văn bản. Giữ phong cách và các thẻ bằng tiếng Anh.",
              "Các mẫu bằng 30 ngôn ngữ nằm ở “Ví dụ ACE Music”.",
              "Giọng nghe như kim loại? Mở “?” bên cạnh “Cài đặt trình diễn”: ở đó có một bộ giá trị đáng thử."
            ]
          },
          {
            "id": "example",
            "title": "Ví dụ",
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
        "title": "Stable Audio: cách viết phong cách",
        "lead": "Stable Audio học từ các thư viện mẫu và âm nhạc, nên nó hiểu tốt nhất các mô tả theo lối của chúng: một hoặc vài câu bằng tiếng Anh về những gì nghe được và cách nó được thu. Nó không hát rõ lời được, nên ở đây không có trường lời bài hát.",
        "sections": [
          {
            "id": "music",
            "title": "Âm nhạc",
            "intro": "Đi từ cái chính đến chi tiết: thể loại, nhạc cụ và nhịp điệu, tâm trạng, rồi diễn biến và âm thanh.",
            "head": [
              "Nội dung",
              "Cách diễn đạt"
            ],
            "code": "second",
            "rows": [
              [
                "Thể loại và thời kỳ",
                "UK bass-flavoured tech-house, 90s garage rock, dream-like synthpop, jazz ballad"
              ],
              [
                "Nhạc cụ và âm thanh của chúng",
                "close-mic'd electric piano, tape-driven rattly drum kit, syncopated 808 bass, gliding synth leads"
              ],
              [
                "Nhịp điệu",
                "pumping four-to-the-floor kick, brushed drums, laid-back swing"
              ],
              [
                "Tâm trạng hoặc bối cảnh",
                "the last tune of a DJ set, a long car journey with friends, a 70s TV show theme"
              ],
              [
                "Diễn biến",
                "long filtered build, synth leads that build to a climax, drums drop out"
              ],
              [
                "Thu âm",
                "cavernous reverb, live studio, tape saturation, vintage"
              ],
              [
                "Nhịp độ",
                "124 BPM"
              ]
            ]
          },
          {
            "id": "sfx",
            "title": "Âm thanh",
            "intro": "Trả lời ba câu hỏi: cái gì phát ra âm thanh, điều gì xảy ra, và nó được thu như thế nào.",
            "head": [
              "Nội dung",
              "Cách diễn đạt"
            ],
            "code": "second",
            "rows": [
              [
                "Nguồn và chất liệu",
                "wooden desk drawer, 14-inch hi-hats, heavy metal gate, glass bottle"
              ],
              [
                "Hành động",
                "slamming shut, creaking open slowly, played tightly closed, dropped onto concrete"
              ],
              [
                "Độ tắt dần",
                "very fast decay, zero ring, long reverb tail"
              ],
              [
                "Nơi chốn",
                "in a stone hallway, outdoors, in a dead room, underwater"
              ],
              [
                "Khoảng cách và chuyển động",
                "close-up, distant, muffled, passing from left to right, approaching then fading away"
              ],
              [
                "Thứ tự sự kiện",
                "metal hit, then glass break, then wood crack"
              ],
              [
                "Thu âm và xử lý",
                "vintage ribbon mic, natural recording, a touch of analog distortion"
              ]
            ]
          },
          {
            "id": "tags",
            "title": "Thẻ dịch vụ",
            "intro": "Chúng là tùy chọn, nhưng các tác giả khuyên dùng: kết quả mạch lạc hơn. Biểu mẫu tự thêm thẻ TrackType nếu bạn chưa viết (cài đặt “Thêm các thẻ dịch vụ”).",
            "head": [
              "Thẻ",
              "Dùng để làm gì"
            ],
            "code": "first",
            "rows": [
              [
                "TrackType: Music, VocalType: Instrumental",
                "Cả một bản nhạc không có giọng hát."
              ],
              [
                "TrackType: Instrument",
                "Một nhạc cụ hoặc một phần đơn lẻ. Đặt nó lên đầu."
              ],
              [
                "TrackType: SFX",
                "Một âm thanh hoặc một mẫu."
              ],
              [
                "Genre: Funk, Genre: Jazz",
                "Thể loại. Vài thể loại cũng được, kể cả không liên quan."
              ],
              [
                "Instruments: Guitar, Bass, Piano",
                "Đội hình nhạc cụ."
              ],
              [
                "Format: Duo",
                "Vài nhạc cụ cùng nhau, như một song tấu."
              ]
            ]
          },
          {
            "id": "length",
            "title": "Chọn độ dài nào",
            "intro": "Đặt độ dài trong trường của nó, không viết bằng lời. Kết quả tốt hơn khi nó hợp với điều bạn mô tả: tiếng sập cửa không cần một phút. Mô hình Medium lên tới 6:20, các mô hình small lên tới 2:00.",
            "head": [
              "Bạn tạo gì",
              "Độ dài"
            ],
            "rows": [
              [
                "Một cú đánh, một tiếng click",
                "1–3 giây"
              ],
              [
                "Một hành động: bước chân, một cánh cửa",
                "3–6 giây"
              ],
              [
                "Một nền âm: mưa, đường phố",
                "6–15 giây trở lên"
              ],
              [
                "Một loop",
                "6–20 giây"
              ],
              [
                "Phần của một nhạc cụ",
                "20–180 giây"
              ]
            ]
          },
          {
            "id": "rules",
            "title": "Cách viết",
            "tone": "tips",
            "items": [
              "Chỉ bằng tiếng Anh: mô hình hiểu các ngôn ngữ khác kém hơn. Bạn có thể mô tả ý tưởng bằng ngôn ngữ của mình trong cửa sổ “Viết cùng trợ lý”, và nó viết mô tả bằng tiếng Anh.",
              "Đặt điều chính lên đầu. Mô hình đọc 256 token, khoảng 150 từ, và lặng lẽ bỏ phần còn lại.",
              "Nói nhạc cụ nghe thế nào và được thu ra sao: “delicate finger picking, cavernous reverb” thay vì chỉ “guitar”.",
              "Mô tả điều bạn muốn nghe. Trường “Điều cần tránh” chỉ hoạt động khi “Độ bám sát mô tả” không bằng 1.",
              "Viết nhịp độ bằng số, nhưng hãy kiểm tra bằng tai: các tác giả không hứa độ chính xác. Về giọng, họ không nói gì.",
              "Những từ như “singer” hay “vocals” và các dòng lời không giúp ích: nhiều nhất bạn chỉ được một bản nhái khó nghe của giọng hát.",
              "Mô hình không đảm bảo một loop liền mạch: bạn có thể phải cắt chỗ nối."
            ]
          },
          {
            "id": "examples",
            "title": "Ví dụ",
            "examples": [
              {
                "label": "âm nhạc",
                "text": "House music that encapsulates the feeling of being at a festival in the sunny weather with all your friends 124 BPM"
              },
              {
                "label": "âm nhạc",
                "text": "A dream-like Synthpop instrumental that would accompany a dream-sequence in a surrealist movie 120 BPM"
              },
              {
                "label": "phần",
                "text": "TrackType: Instrument, a sombre solo acoustic guitar track with cavernous reverb and delicate finger picking."
              },
              {
                "label": "phần",
                "text": "TrackType: Instrument, Format: Duo, a dynamic Latin drums and percussion track."
              },
              {
                "label": "âm thanh",
                "text": "A classic, natural recording of 14-inch hi-hats played tightly closed. Zero ring and a very fast decay."
              },
              {
                "label": "âm thanh",
                "text": "Wooden door creaking open slowly in an old house, echoing interior, eerie tone."
              },
              {
                "label": "nền âm",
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
          "title": "Chọn một engine",
          "text": "Mở Tạo: các engine nằm bên trái, YuE2, ACE-Step, Stable Audio và ACE Music. Với bài hát có giọng hát đầu tiên, hãy chọn YuE2. Khi nó đang dừng, nút chính của biểu mẫu ghi “Khởi động YuE2-3B và tạo”: nó tự khởi động engine. Lần khởi động đầu tiên mất vài phút."
        },
        {
          "title": "Mô tả bài hát",
          "text": "Nhập lời bài hát và phong cách vào biểu mẫu. Hoặc bấm “Viết cùng trợ lý” ở tiêu đề biểu mẫu và mô tả ý tưởng trong một cụm từ: trợ lý sẽ điền các trường. Chọn độ dài và số bản, rồi bấm nút chính."
        },
        {
          "title": "Nghe các bản",
          "text": "Các bản xuất hiện trong phiên bên cạnh biểu mẫu (bên dưới nó trên điện thoại). Trong lúc chờ, hàng của bản cho thấy chuyện gì đang diễn ra: trước hết là engine khởi động, rồi bài hát được tạo. Mọi thứ tạo ra đều được tự động lưu vào thư viện."
        },
        {
          "title": "Tách thành stem",
          "text": "Giọng hát, trống, bass và phần còn lại chỉ với một cú nhấp: Tách thành stem trong menu của một bản, tab Stem và nốt nhạc trong thư viện, hoặc ngay trong trình chỉnh sửa."
        },
        {
          "title": "Dựng trong trình chỉnh sửa",
          "text": "Xếp các stem lên các rãnh, thêm các phần bằng AI arranger, thiết lập hiệu ứng."
        },
        {
          "title": "Xuất",
          "text": "Mix xuống WAV hoặc MP3, hoặc xuất các rãnh cùng một dự án Reaper hoặc DAWproject."
        }
      ],
      "compare": [
        {
          "label": "Phù hợp nhất cho",
          "ace": "Bài hát và nhạc không lời nhanh, nhiều biến thể liên tiếp",
          "yue": "Cả một bài hát có giọng hát trong một lần",
          "sa3": "Nhạc không lời, hiệu ứng âm thanh và sample; lấp đầy và nối tiếp âm thanh trong trình chỉnh sửa",
          "am": "Bài hát có giọng hát tối đa 10 phút ở 48 kHz, với nốt nhạc bạn có thể xem và sửa"
        },
        {
          "label": "Làm việc từ một bản nhạc",
          "ace": "Cover, vẽ lại một đoạn, thêm một phần, tách một phần, nối tiếp",
          "yue": "Một bài hát theo giai điệu của bản nhạc khác: Giai điệu, rồi Của tôi trong biểu mẫu, với SheetSage2 hoặc tệp MIDI",
          "sa3": "Vẽ lại một vùng, nối tiếp, cover theo phong cách khác (âm thanh sang âm thanh); không có các phần trên bản mix",
          "am": "Cover của bất kỳ bản nhạc nào trong thư viện (theo giai điệu và hợp âm của nó); tạo lại một bản từ một điểm; nốt nhạc từ một bài hát"
        },
        {
          "label": "Phong cách riêng của bạn",
          "ace": "Một LoRA huấn luyện trên các bản nhạc của bạn",
          "yue": "Không",
          "sa3": "Không (hỗ trợ LoRA đang được lên kế hoạch)",
          "am": "Không (phong cách chính là mô tả; “Giữ nguyên phong cách tôi viết” giữ nó đúng nguyên văn)"
        },
        {
          "label": "Độ dài",
          "ace": "10 đến 300 giây, 1, 2 hoặc 4 bản mỗi lần chạy",
          "yue": "Dài bằng lời bài hát, hoặc 1 đến 8 phút; 1 đến 4 bản mỗi lần chạy",
          "sa3": "Tối đa 6 phút (medium) hoặc 2 phút (small); 1, 2 hoặc 4 bản mỗi lần chạy, tính bằng giây mỗi lần chạy",
          "am": "Tối đa 10 phút (để trống: lời bài hát quyết định, ít nhất 30 giây); 1 đến 4 bản mỗi lần chạy"
        },
        {
          "label": "MIDI",
          "ace": "Không",
          "yue": "Bản nhạc hoặc stem sang MIDI (MuScriptor)",
          "sa3": "Không",
          "am": "Nốt nhạc xuất ra MIDI và sang DAW"
        },
        {
          "label": "Giấy phép",
          "ace": "MIT: được dùng thương mại; hãy xem điều khoản hiện hành trước khi đăng",
          "yue": "CC BY-NC 4.0 kèm quyền của tác giả: cá nhân được bán và kiếm tiền từ bài hát; công ty cần giấy phép",
          "sa3": "Stability AI Community License: miễn phí dưới 1 triệu USD mỗi năm; chỉ nhạc không lời, không có giọng hát",
          "am": "ACE Music v1 Flash Community License: sản phẩm tạo ra được dùng miễn phí, kể cả thương mại; ghi công ACE Music (acemusic.ai)"
        }
      ]
    },
    "helpSections": {
      "idea": {
        "text": "Trên trang chủ, mô tả một bài hát, một bản nhạc không lời hoặc một âm thanh trong một hai câu và chọn engine; ngôn ngữ lời bài hát và ai viết prompt nằm trong Thêm. Ở “Viết lời bài hát và phong cách” (“Viết phong cách” cho bản không lời của ACE-Step), trợ lý prompt, một mô hình Qwen3.5 cục bộ, viết prompt theo định dạng của engine: thẻ phong cách, lời chia theo phần, nhịp độ và giọng. Bạn có thể sửa nó, tạo, hoặc mở nó trong biểu mẫu của engine. Với âm thanh, trợ lý viết mô tả cho Stable Audio; nếu không có mô hình của trợ lý, cụm từ được đưa vào biểu mẫu của nó nguyên trạng. Trên trang Tạo, nút “Viết cùng trợ lý” ở tiêu đề các biểu mẫu YuE2 và ACE Music và ở Lời riêng của ACE-Step cũng làm việc đó, còn trong chế độ Từ một mô tả của ACE-Step và trong Stable Audio thì đó là nút ✦ bên trong trường. Mô hình và thiết bị của trợ lý được đặt trong Mô hình và cài đặt."
      },
      "local": {
        "text": "Việc tạo chạy ngay trên máy này, không dùng dịch vụ đám mây; các mô hình được tải một lần, ở lần khởi chạy đầu tiên. Các mô hình có giấy phép riêng, và bản nhạc được tạo tuân theo giấy phép của mô hình đã tạo ra nó: xem Mô hình và giấy phép ở chân trang. YuE2-3B miễn phí cho người tự hành động, kể cả thương mại; công ty cần giấy phép từ các tác giả của nó."
      }
    }
  },
  "footer": {
    "yueNote": "Trọng số theo CC BY-NC 4.0 kèm quyền riêng của tác giả cá nhân: người tự hành động có thể đăng, bán và kiếm tiền từ bài hát của mình, kể cả công việc cho khách hàng; công ty cần giấy phép từ các tác giả YuE2. Bản thân trọng số không được bán. Nhạc không lời làm bằng adapter tùy chọn chỉ dùng phi thương mại.",
    "demucsNote": "Tách stem. Mã nguồn theo MIT; tác giả cho biết giấy phép của trọng số huấn luyện sẵn chưa rõ ràng."
  },
  "home": {
    "engineLine": "{engine}: {what}",
    "openForm": "Mở biểu mẫu",
    "openFormTitle": "Biểu mẫu {engine} trong Tạo; cụm từ và loại được mang theo",
    "reuseFailed": "Không tìm thấy cài đặt của bản nhạc này.",
    "recentSongs": "Bài hát gần đây",
    "takes": "{n} bản | {n} bản",
    "byNotes": "theo nốt nhạc",
    "byNotesTip": "Hát theo các nốt đã cho",
    "takesGroup": "Các bản",
    "takePlaying": "đang phát",
    "takeFavorite": "yêu thích",
    "moreTakes": "Thêm {n} bản | Thêm {n} bản",
    "fewerTakes": "Hiện ít bản hơn"
  },
  "aceGen": {
    "modeDescribeShort": "Mô tả",
    "modeOwnShort": "Lời",
    "lengthOwn": "Độ dài riêng của bạn lúc này: {v}. Nó được đặt bằng thanh trượt trong cửa sổ Tất cả tham số.",
    "manual": {
      "bpm": "Nhịp độ, BPM"
    },
    "bySimpleLead": "ACE-Step tự viết lời khi nó tạo bài hát từ phong cách ở trên. Để đọc và sửa chúng trước đó, hãy cho viết ngay bây giờ.",
    "bySimpleWrite": "Viết lời ngay bây giờ",
    "bySimpleOwn": "Tự viết",
    "styleHintFull": "Các thẻ cách nhau bằng dấu phẩy, hoặc các câu, tốt nhất bằng tiếng Anh: tất cả ví dụ của các tác giả mô hình đều bằng tiếng Anh."
  },
  "yueGen": {
    "instrumental": {
      "vocalsShort": "Giọng hát",
      "instrumentalShort": "Không lời"
    },
    "styleNonLatin": "{engine} hiểu các thẻ phong cách bằng tiếng Anh. Nếu bạn không chắc cách gọi tên phong cách, hãy bấm “Viết cùng trợ lý” ở tiêu đề biểu mẫu và mô tả ý tưởng trong một cụm từ: trợ lý sẽ chọn các thẻ.",
    "manual": {
      "params": {
        "steps": "Số bước"
      }
    },
    "help": {
      "cot": {
        "lead": "Kế hoạch là những gì YuE2 viết trước âm thanh: giai điệu, và cùng với nó là các hợp âm. Thường thì biểu mẫu chọn nó cho bạn từ hai câu hỏi trong bảng Giai điệu: “Nghĩ trước giai điệu và hợp âm” khi YuE2 tự sáng tác, và “Hát với hợp âm từ các nốt” khi biểu mẫu có nốt nhạc. Để tự đặt kế hoạch, hãy dùng hàng Kế hoạch trong cửa sổ Tất cả tham số, nhóm Giai điệu; mặc định nó ở Tự động. Ô “Nghĩ trước giai điệu và hợp âm” được bật theo mặc định."
      },
      "advanced": {
        "rules": [
          "Thẻ và lời trước hết: nếu bài hát “không nói về điều đó”, lỗi nằm ở chúng, chứ không phải các cài đặt này. Tham số chỉ đánh bóng kết quả; chúng không đổi tính cách của nó.",
          "Mỗi lần một trường, cùng một seed — như vậy bạn nghe được thay đổi đã làm gì. Đổi seed thì mọi thứ đổi theo.",
          "Tạo nhiều bản hơn tinh chỉnh: 3–4 bản với các seed khác nhau thường cho nhiều hơn một giờ chỉnh số."
        ]
      }
    }
  },
  "sa3Gen": {
    "examples": {
      "title": "Mô tả mẫu",
      "hint": "Một cú nhấp đưa mô tả vào Phong cách; “Khôi phục nội dung trước đó” hoàn tác nó.",
      "items": {
        "lofi": "Lo-fi hip hop để học bài",
        "synthwave": "Synthwave đêm",
        "ambient": "Pad ambient êm dịu",
        "drums": "Loop trống funk",
        "orchestra": "Phần dâng cao orchestral hoành tráng",
        "rain": "Mưa trên cửa sổ",
        "forest": "Rừng lúc bình minh",
        "door": "Tiếng sập cửa nặng",
        "whoosh": "Tiếng vút nhanh",
        "coins": "Đồng xu trên bàn"
      }
    },
    "manual": {
      "perVariant": "Một mô tả cho mỗi bản",
      "needTwo": "với hai bản trở lên"
    },
    "translateHint": "Stable Audio hiểu tiếng Anh tốt nhất: trợ lý có thể viết prompt tiếng Anh từ văn bản của bạn, hoặc chỉ dịch nó.",
    "perVariant": "Một mô tả cho mỗi bản",
    "perVariantHint": "Mỗi bản có văn bản riêng, tạo trong một lần chạy: một phép A/B hai mô tả với cùng cài đặt.",
    "variantPrompt": "Bản {n}",
    "needPrompts": "Hãy mô tả mọi bản trước."
  },
  "editor": {
    "dock": {
      "tabs": {
        "roll": "Nốt nhạc",
        "mixer": "Mixer",
        "sfx": "Sample"
      }
    },
    "addTrack": "Thêm rãnh",
    "start": {
      "title": "Bắt đầu từ đâu?",
      "library": "Bản nhạc từ thư viện",
      "libraryHint": "Một bài hát hoàn chỉnh: cắt nó, mix nó, tách thành giọng hát và nhạc cụ.",
      "instrumentHint": "Một giai điệu, bass hoặc hợp âm: vẽ các nốt và chọn âm sắc chơi chúng.",
      "drumsHint": "Một nhịp cho bài hát: đặt các nhịp đánh trên lưới, một bộ trống chơi chúng.",
      "file": "Tệp từ máy tính",
      "fileHint": "Một bài hát, một bản thu hoặc MIDI. Một bài hát có thể được tách thành stem và viết nốt nhạc cùng lúc.",
      "drop": "Bạn có thể thả âm thanh hoặc MIDI ngay tại đây. Một bài hát có thể được tách thành stem và viết nốt nhạc cùng lúc.",
      "adding": "Đang thêm…",
      "notes": "Nốt nhạc từ Tạo",
      "notesHint": "Giai điệu, nhạc cụ và hợp âm mỗi thứ thành một rãnh.",
      "notesNone": "Dành cho khi bạn đã viết nốt nhạc ở trang Tạo. Hiện chưa có.",
      "midiHint": "Nốt nhạc từ chương trình khác: mỗi phần thành một rãnh."
    },
    "import": {
      "title": "Tệp này sẽ được xử lý thế nào?",
      "notes": "Tách thành stem và viết nốt nhạc",
      "notesHint": "Giọng hát, trống, bass và phần còn lại, mỗi cái kèm nốt nhạc bên dưới. Bạn có thể sửa chúng hoặc chơi bằng âm sắc khác.",
      "notesEngine": "YuE2 viết các nốt. Nếu một mô hình khác đang chạy, nó sẽ dừng.",
      "stems": "Tách thành stem",
      "stemsHint": "Bốn rãnh âm thanh: giọng hát, trống, bass và phần còn lại.",
      "asIs": "Thêm nguyên trạng",
      "asIsHint": "Một rãnh. Bạn có thể tách nó sau.",
      "asIsOnly": "Một rãnh với âm thanh của tệp.",
      "noYue": "Nốt nhạc cần YuE2, mà nó chưa được cài.",
      "noDemucs": "Việc này cần Demucs, mà nó chưa được cài.",
      "progress": "Đang nhập “{name}”",
      "step": {
        "add": "Tệp",
        "stems": "Stem",
        "notes": "Nốt nhạc"
      },
      "count": "{n}/{total}",
      "now": {
        "add": "Đang thêm tệp…",
        "stems": "Đang tách thành stem…",
        "starting": "Đang khởi động YuE2…",
        "queued": "Đang chờ card đồ họa…",
        "notes": "Đang viết nốt: {stem}. Các stem đã nằm trên rãnh của chúng, bạn có thể làm việc với chúng."
      },
      "notesLane": "Nốt nhạc: {name}",
      "stop": "Dừng",
      "retry": "Thử lại",
      "stopped": "Đã dừng. Những gì đã xong vẫn ở lại trên các rãnh.",
      "stoppedAdd": "Đã dừng: tệp chưa được thêm vào các rãnh.",
      "busy": "Hãy đợi “{name}” xong, hoặc dừng nó trước.",
      "stemsFailed": "Không thể tách thành stem: {error}",
      "notesFailed": "Không thể viết nốt ({stems}): {error}",
      "doneStems": "Tệp đã được tách thành stem.",
      "doneNotes": "Xong: tệp đã được tách thành stem, kèm {n} nốt bên dưới. Các rãnh nốt tạm thời bị tắt tiếng: tắt M trên một rãnh để nghe nó. | Xong: tệp đã được tách thành stem, kèm {n} nốt bên dưới. Các rãnh nốt tạm thời bị tắt tiếng: tắt M trên một rãnh để nghe nó.",
      "noNotes": "Tệp đã được tách thành stem, nhưng không nghe thấy nốt nào trong đó."
    },
    "emptyHint": "Thêm một rãnh từ thư viện, một nhạc cụ hoặc trống — hoặc thả một tệp âm thanh lên một rãnh",
    "exportedAsNewTrack": "Tệp đã được tải xuống và thêm vào thư viện.",
    "exportedNoDownload": "Đã lưu vào thư viện (không tải xuống).",
    "exportedFileOnly": "Tệp đã được tải xuống.",
    "exportToLibrary": "Cũng thêm vào thư viện",
    "exportToLibraryTitle": "Lưu WAV hoặc MP3 vào thư viện như một bản nhạc mới nữa",
    "exportMissing": "Đã dừng xuất: âm thanh của clip {names} chưa được tải. Hãy khôi phục bản nhạc hoặc xóa clip. | Đã dừng xuất: âm thanh của clip {names} chưa được tải. Hãy khôi phục bản nhạc hoặc xóa clip.",
    "exportSilent": "Sẽ không nghe thấy gì: mọi clip hoặc rãnh đều bị tắt tiếng. Hãy bật tiếng một cái rồi xuất lại.",
    "exportUntitled": "Chưa đặt tên",
    "exportNothing": "Không có gì để xuất: mọi rãnh đều trống hoặc bị tắt tiếng.",
    "exportPacking": "đang đóng gói tệp…",
    "soundInTrash": "trong thùng rác — hãy khôi phục nó trong Thư viện",
    "soundInTrashHint": "Bản nhạc trong thư viện mà âm sắc này lấy từ đó đang ở trong thùng rác. Nó vẫn phát; hãy khôi phục bản nhạc trong Thư viện, nếu không nó sẽ bị xóa vĩnh viễn sau 30 ngày.",
    "clipMenu": {
      "label": "Clip",
      "open": "Menu clip",
      "split": "Tách tại con trỏ phát",
      "duplicate": "Nhân đôi",
      "linked": "Bản sao liên kết",
      "linkedHint": "Sửa các nốt của một cái sẽ đổi tất cả các bản sao của nó",
      "linkedTip": "Đã liên kết: sửa một cái sẽ đổi tất cả các bản sao của nó",
      "unlink": "Từ giờ sửa riêng",
      "unlinkHint": "Clip này thôi theo các bản sao của nó; các nốt giữ nguyên như hiện có",
      "repeatTip": "Lặp lại các ô nhịp của nó: kéo dài ra, nó phát lại chúng",
      "repeat": "Lặp lại nội dung",
      "repeatHint": "Khi kéo dài hơn, clip phát đi phát lại các ô nhịp của nó",
      "openNotes": "Mở nốt nhạc",
      "openBeat": "Mở nhịp",
      "delete": "Xóa",
      "song": "Làm bài hát từ giai điệu này",
      "songHint": "Các nốt vào Tạo; bạn thêm lời và phong cách ở đó",
      "songScope": "Lấy gì",
      "scopeClip": "Clip này",
      "scopeLane": "Cả rãnh",
      "withChords": "Cùng hợp âm của các rãnh khác",
      "singYue": "Hát bằng YuE2",
      "singAce": "Hát bằng ACE Music",
      "noEngine": "Hãy cài YuE2 hoặc ACE Music ở trang Mô hình để hát một giai điệu.",
      "noNotes": "Clip này không có nốt nào để hát.",
      "replaceNotes": "Tạo đã có nốt nhạc. Thay thế chúng? Bạn có thể đặt chúng trở lại ở đó.",
      "rollPattern": "Clip lặp các ô nhịp này: thay đổi ở đây được nghe trong mỗi lần lặp."
    },
    "confirmLeave": "Rời đi mà không lưu?",
    "recovery": {
      "found": "Đã tìm thấy các thay đổi chưa lưu từ {time}.",
      "restore": "Khôi phục",
      "discard": "Bỏ"
    },
    "snapTitle": "Nam châm: clip rơi vào lưới và mép của chúng dính vào các clip bên cạnh. Giữ Alt khi kéo để làm ngược lại",
    "snapResolution": "Bước lưới của nam châm",
    "snapRes": {
      "auto": "Tự động",
      "bar": "Ô nhịp",
      "beat": "Phách",
      "1_8": "1/8",
      "1_16": "1/16"
    },
    "rulerSeconds": "Giây",
    "rulerBars": "Ô nhịp",
    "barBeatTitle": "Ô nhịp và phách (4/4)",
    "guide": {
      "steps": [
        {
          "title": "Thêm rãnh",
          "text": "Nút “Thêm rãnh” mở một menu: một rãnh từ thư viện (cả bài hoặc theo stem), một nhạc cụ, trống, nốt nhạc hoặc MIDI. Một tệp từ máy tính có thể được thả thẳng lên một rãnh."
        },
        {
          "title": "Sắp xếp các clip",
          "text": "Kéo các clip và cắt xén chúng bằng các cạnh. Dao (C) cắt clip tại chỗ bạn bấm, Tẩy (E) xóa đoạn bạn kéo qua. Fade được kéo từ các tay nắm ở mép clip."
        },
        {
          "title": "Khớp nhịp độ",
          "text": "Trường BPM đặt nhịp độ dự án, nút W trên clip khớp nó với nhịp độ đó. “Nam châm” đặt clip lên lưới, và công tắc “Giây | Ô nhịp” chọn thứ mà thước và lưới đếm."
        },
        {
          "title": "Mix",
          "text": "Âm lượng và pan của rãnh, tám hiệu ứng trên mỗi rãnh và trên master. Nút “Mixer” hiện mixer."
        },
        {
          "title": "Lưu",
          "text": "“Lưu” hoặc Ctrl+S. Nếu bạn rời trang khi có thay đổi chưa lưu, trình chỉnh sửa sẽ cảnh báo, và một bản sao lưu của chúng được giữ lại trong trình duyệt này."
        },
        {
          "title": "Xuất",
          "text": "WAV hoặc MP3 (tải xuống và, nếu đánh dấu, thêm vào thư viện), hoặc stem cùng một dự án Reaper hoặc DAWproject để hoàn thiện trong DAW của riêng bạn."
        }
      ],
      "clip": [
        "Kéo là di chuyển clip, các cạnh là để cắt xén. Dạng sóng không bị nén khi bạn cắt xén: bạn thấy chính xác phần âm thanh còn lại. Tệp nguồn không bao giờ thay đổi.",
        "Các nút trên một clip nằm đè lên dạng sóng và hiện khi rê chuột hoặc khi clip được chọn; những nút đang bật luôn hiện. M tắt tiếng clip, S chỉ để mình nó nghe được, W khớp nó với nhịp độ dự án, dấu chéo xóa nó.",
        "Các tay nắm ở cạnh đặt fade; cộng lại chúng không bao giờ dài hơn clip. Khi không có chúng, mỗi cạnh có một micro-fade 15 ms để chỗ cắt không bị lách tách. Ở chỗ một clip bị cắt nối thẳng sang đoạn tiếp theo thì không có fade, nên chỗ cắt không nghe thấy.",
        "Công cụ trên thanh phát: Chọn (V) di chuyển và cắt xén clip, Dao (C) cắt clip tại chỗ bạn bấm, Tẩy (E) xóa đoạn bạn kéo qua, hoặc cả clip khi bấm. Dao và Tẩy bám vào lưới và mép clip; Esc quay lại Chọn.",
        "S cắt clip đã chọn tại con trỏ phát, hoặc mọi clip dưới con trỏ phát khi chưa chọn gì. Ctrl+D đặt một bản sao ngay sau clip.",
        "Các clip trong mờ: lưới dòng thời gian hiện xuyên qua chúng."
      ],
      "tempo": [
        "Nhịp độ của clip được dò khi thêm vào, từ 30 giây đầu của nó. Bộ dò khá đơn giản và có thể sai với chất liệu phức tạp.",
        "W kéo giãn clip theo BPM của dự án mà không đổi cao độ của nó.",
        "Khi “Nam châm” bật, một clip được kéo sẽ rơi vào một đường lưới, và khi ở cạnh clip khác thì dính vào mép của nó; khi tắt, clip di chuyển tự do. Giữ Alt khi kéo để làm ngược lại. Bước lưới được chọn cạnh “Nam châm”: Tự động (theo mức phóng), ô nhịp, phách, 1/8 hoặc 1/16. Công tắc “Giây | Ô nhịp” chọn thứ mà thước đếm (ô nhịp và phách theo BPM của dự án, 4/4).",
        "“Loop” lặp vùng trên thước: dời cả vùng hoặc kéo các cạnh của nó; khi “Nam châm” bật, các cạnh rơi vào lưới. Cùng vùng đó là vùng chọn cho AI arranger. Nhấp lên thước ngoài vùng để tua đến đó."
      ],
      "save": [
        "Các dự án được lưu trên máy này; “Quay lại các dự án” mở danh sách.",
        "WAV và MP3 được render ngoại tuyến qua cùng đồ thị âm thanh mà trình chỉnh sửa phát, rồi tải xuống và, khi đánh dấu “Cũng thêm vào thư viện”, thêm vào thư viện.",
        "“Stem + Reaper (.zip)”: mỗi rãnh thành một WAV riêng từ đầu dự án, kèm âm lượng, pan và hiệu ứng của nó, cộng với một dự án Reaper có nhịp độ.",
        "DAWproject: cùng bộ đó ở định dạng mở cho Bitwig Studio, Studio One và Cubase."
      ],
      "tips": [
        "Cách bắt đầu nhanh nhất: trong “Bản nhạc từ thư viện” bấm “Dạng stem”, và bản nhạc sẽ thành bốn rãnh.",
        "Bật “Nam châm”, đặt BPM và chuyển thước sang ô nhịp: các lần cắt và dời sẽ rơi đúng vào phách.",
        "Ctrl+Z hoàn tác mọi thứ, kể cả việc tách thành stem và chọn biến thể của arranger.",
        "Thiếu chỗ? Thu gọn mixer bằng nút “Mixer” hoặc kéo các bảng bằng tay nắm ⋮⋮ của chúng."
      ],
      "limits": [
        "Dự án chỉ được lưu bằng “Lưu” hoặc Ctrl+S. Trình duyệt này giữ một bản sao lưu của các thay đổi chưa lưu và đề nghị khôi phục lần sau khi dự án được mở.",
        "Hoàn tác nhớ 30 bước gần nhất.",
        "Bộ dò nhịp độ khá đơn giản: với chất liệu phức tạp, hãy kiểm tra BPM bằng tai.",
        "Tệp DAWproject tuân theo đặc tả định dạng nhưng chưa được thử trong mọi DAW."
      ]
    },
    "hotkeys": {
      "keys": [
        {
          "keys": "Space",
          "action": "Phát và tạm dừng"
        },
        {
          "keys": "S",
          "action": "Cắt clip đã chọn tại con trỏ phát, hoặc mọi clip dưới nó khi chưa chọn gì"
        },
        {
          "keys": "V / C / E",
          "action": "Công cụ: chọn, dao, tẩy"
        },
        {
          "keys": "Del / Backspace",
          "action": "Xóa clip đã chọn"
        },
        {
          "keys": "Ctrl+D",
          "action": "Nhân đôi clip đã chọn"
        },
        {
          "keys": "Ctrl+Shift+D",
          "action": "Một bản sao liên kết của clip đã chọn: các nốt của chúng luôn là một"
        },
        {
          "keys": "Ctrl+Z",
          "action": "Hoàn tác, tối đa 30 bước"
        },
        {
          "keys": "Ctrl+Y / Ctrl+Shift+Z",
          "action": "Làm lại"
        },
        {
          "keys": "Ctrl+S",
          "action": "Lưu dự án"
        },
        {
          "keys": "Esc",
          "action": "Bỏ chọn và quay lại công cụ Chọn"
        },
        {
          "keys": "← →",
          "action": "Con trỏ phát một bước lưới, bốn bước khi giữ Shift"
        },
        {
          "keys": "Home / End",
          "action": "Về đầu hoặc cuối"
        },
        {
          "keys": "+ / −",
          "action": "Phóng to thu nhỏ"
        },
        {
          "keys": "?",
          "action": "Bảng này"
        },
        {
          "keys": "Tab",
          "action": "Clip, rãnh hoặc tay nắm tiếp theo"
        }
      ],
      "clipKeys": [
        {
          "keys": "← →",
          "action": "Dời một bước lưới hoặc 0,1 giây; 0,01 giây khi giữ Alt"
        },
        {
          "keys": "Shift+← →",
          "action": "Rút ngắn hoặc kéo dài clip"
        },
        {
          "keys": "Enter, ↑ ↓, ← →",
          "action": "Vào trong clip: các nút, fade và phần cắt xén của nó (Esc để ra)"
        },
        {
          "keys": "Tab, ← →",
          "action": "Dời một cạnh của loop"
        }
      ],
      "mouse": [
        {
          "keys": "Ctrl+con lăn",
          "action": "Phóng to thu nhỏ"
        },
        {
          "keys": "Alt+con lăn",
          "action": "Chiều cao rãnh"
        },
        {
          "keys": "Nhấp dao",
          "action": "Cắt clip tại chỗ đó"
        },
        {
          "keys": "Kéo tẩy",
          "action": "Xóa đoạn đó của clip; nhấp sẽ xóa cả clip"
        },
        {
          "keys": "Alt+kéo",
          "action": "Một clip, một cạnh hoặc loop: nam châm theo chiều ngược lại"
        },
        {
          "keys": "Shift+kéo",
          "action": "Cuộn dòng thời gian; nút giữa chuột cũng được"
        },
        {
          "keys": "Nhấp lên thước",
          "action": "Tua (ngoài vùng loop)"
        },
        {
          "keys": "Tệp lên một rãnh",
          "action": "Thêm một clip từ máy tính của bạn tại chỗ đó"
        }
      ]
    }
  },
  "timeline": {
    "clipKeys": "Phím mũi tên di chuyển nó. Enter: các nút và tay nắm của nó (Lên và Xuống để chuyển giữa chúng, Esc để ra). Shift+F10: menu của nó.",
    "trackColor": "Màu rãnh: {color}. Nhấp để đổi",
    "trackColorTitle": "Màu rãnh",
    "colors": {
      "purple": "Tím",
      "blue": "Xanh dương",
      "cyan": "Lục lam",
      "emerald": "Ngọc lục bảo",
      "green": "Xanh lá",
      "yellow": "Vàng",
      "orange": "Cam",
      "red": "Đỏ",
      "pink": "Hồng",
      "slate": "Xám đá"
    },
    "volume": "Âm lượng",
    "warpClip": "Khớp với nhịp độ dự án",
    "warpClipBpm": "Khớp với nhịp độ dự án (nhịp độ clip: {bpm} BPM)"
  },
  "library": {
    "title": "Bản nhạc từ thư viện",
    "filterAllTip": "Bài hát và bản nhạc; các biến thể AI và sample có tab riêng",
    "filters": {
      "all": "Bản nhạc"
    }
  },
  "create": {
    "startAndCreateByNotes": "Khởi động {name} và tạo theo các nốt",
    "assistant": {
      "open": "Viết cùng trợ lý",
      "openShort": "Trợ lý",
      "title": "Trợ lý",
      "subtitle": "Viết lời và phong cách vào biểu mẫu {engine}",
      "subtitleStyle": "Viết phong cách vào biểu mẫu {engine}",
      "idea": "Ý tưởng",
      "placeholder": {
        "song": "Ví dụ: synth-pop về một thành phố ban đêm trong mưa",
        "music": "Ví dụ: lo-fi ấm áp để học vào một buổi chiều mưa"
      },
      "what": "Viết gì",
      "field": {
        "style": "Phong cách",
        "lyrics": "Lời bài hát",
        "tempo": "Nhịp độ và giọng"
      },
      "keepHint": "Những gì không được đánh dấu giữ nguyên trong biểu mẫu.",
      "gpu": "{model} viết trên card đồ họa: {engine} bị gỡ khỏi bộ nhớ trong lúc này.",
      "noun": {
        "style": "phong cách",
        "description": "mô tả",
        "lyrics": "lời bài hát",
        "tempo": "nhịp độ cùng giọng"
      },
      "and": " và ",
      "replaceOne": {
        "style": "Biểu mẫu đã có phong cách: nó sẽ bị thay thế.",
        "description": "Biểu mẫu đã có mô tả: nó sẽ bị thay thế.",
        "lyrics": "Biểu mẫu đã có lời bài hát: nó sẽ bị thay thế.",
        "tempo": "Biểu mẫu đã có nhịp độ và giọng: chúng sẽ bị thay thế."
      },
      "replaceMany": "Biểu mẫu đã có {list}: chúng sẽ bị thay thế.",
      "replaceUndo": "Một nút sẽ đặt chúng trở lại.",
      "enter": "để viết",
      "cancel": "Hủy",
      "write": "Viết vào biểu mẫu",
      "replace": "Thay thế trong biểu mẫu",
      "close": "Đóng",
      "needIdea": "Hãy viết ý tưởng trước",
      "needField": "Hãy đánh dấu những gì cần viết",
      "busy": "Trợ lý đang viết vào biểu mẫu {engine}. Hãy đợi hoặc dừng nó.",
      "missingLead": "Trợ lý viết lời và phong cách từ một cụm từ. Nó cần mô hình của mình (từ {size}), tải một lần.",
      "missingHint": "Cho đến lúc đó, hãy tự điền biểu mẫu.",
      "missingHintExamples": "Cho đến lúc đó, hãy tự điền biểu mẫu hoặc lấy một trong các Ví dụ.",
      "download": "Tải xuống ở Mô hình",
      "stage": {
        "unloading": "Đang gỡ engine khỏi bộ nhớ…",
        "starting": "Đang khởi động…",
        "queued": "Đang xếp hàng…",
        "loading": "Đang tải mô hình…",
        "classifying": "Đang đọc ý tưởng…",
        "writing": "Đang viết prompt",
        "retrying": "Đang viết lại",
        "done": "Xong"
      },
      "stagePct": "{stage}, {pct}%",
      "stop": "Dừng",
      "stopping": "Đang dừng…",
      "progress": "Trợ lý đang viết vào biểu mẫu",
      "filled": "Trợ lý đã điền {list}",
      "preset": "Biểu mẫu đã bị đổi bởi preset “{name}”",
      "failed": "Trợ lý không viết được: {error}",
      "openAgain": "Mở lại",
      "dismiss": "Bỏ qua"
    },
    "rail": {
      "ace_step": "Step",
      "stable_audio": "Stable",
      "ace_music": "Music"
    },
    "emptyHint": "Mỗi lần chạy là một hàng các bản. Bạn có thể nghe trong khi các bản tiếp theo đang được tạo.",
    "takesRail": {
      "waiting": "đang chờ: {n}"
    },
    "phone": {
      "tabs": "Bài hát và phiên",
      "song": "Bài hát",
      "session": "Phiên {n}",
      "engine": "Engine"
    },
    "notes": {
      "byChords": "hợp âm từ các nốt",
      "byChordsTip": "Các nốt không có giai điệu cho nhạc cụ, nên chỉ hợp âm, nhịp độ và giọng được đưa vào bản này"
    },
    "takeMenu": "Thao tác của bản {n}"
  },
  "libraryPage": {
    "yueLicence": "YuE2: miễn phí cho nhà sáng tạo cá nhân, kể cả thương mại",
    "yueLicenceHint": "Người tự hành động có thể đăng, bán và kiếm tiền từ bài hát YuE2; công ty cần giấy phép từ các tác giả YuE2. Nhạc không lời làm bằng adapter chỉ dùng phi thương mại. Chi tiết: Mô hình và giấy phép."
  },
  "sheet": {
    "inspector": "Cài đặt",
    "inspHide": "Ẩn",
    "inspHideTip": "Ẩn các cài đặt",
    "inspShow": "Cài đặt",
    "inspShowTip": "Hiện tất cả cài đặt",
    "changedN": "Đã đổi: {n}",
    "changedTip": "Các cài đặt đã đổi cũng được gửi đi: mở phần tinh chỉnh",
    "done": "Xong",
    "newSong": "Bài hát mới",
    "soundEdit": "{label}: sửa, {n} thẻ",
    "soundFold": "{label}: thu gọn",
    "style": "Phong cách",
    "styleEdit": "{label}: sửa",
    "styleHint": {
      "yue2": "các thẻ cách nhau bằng dấu phẩy · bằng tiếng Anh, ngôn ngữ của bài hát trước",
      "ace_step": "thẻ hoặc câu · bằng tiếng Anh",
      "ace_step_simple": "bài hát trong một cụm từ · bất kỳ ngôn ngữ nào",
      "ace_music": "mô tả bằng các cụm từ · bằng tiếng Anh",
      "stable_audio": "mô tả bằng các cụm từ · tiếng Anh cho kết quả tốt nhất"
    },
    "styleKept": "giữ nguyên như đã viết",
    "melody": "Giai điệu",
    "length": "Độ dài",
    "params": "Tham số",
    "fine": "Tinh chỉnh kỹ",
    "quality": "Chất lượng",
    "seed": "Seed",
    "tempo": "Nhịp độ",
    "steps": "Số bước",
    "model": "Mô hình",
    "byEngine": "{engine} viết",
    "was": "trước là {v}",
    "less": "{name}: giảm",
    "more": "{name}: tăng",
    "preset": "Preset",
    "modelSub": "độ chính xác và số bước",
    "after": "Sau bài hát",
    "sections": "Các phần",
    "rangeHint": "Ước tính từ các bài hát trước của bạn: một dòng thường mất bao nhiêu giây",
    "byEngineMelody": "{engine} viết giai điệu",
    "drawInNotes": "Vẽ trong Nốt nhạc",
    "changedLines": "Văn bản đã đổi sau khi viết nốt ({n} dòng): lời mới đặt lên giai điệu cũ, và chúng không có dải nốt.",
    "lineNotes": "Giai điệu của dòng “{line}”: mở trong Nốt nhạc",
    "withMelody": "Có giai điệu",
    "textOnly": "Chỉ văn bản",
    "melodyView": "Giai điệu bên cạnh lời",
    "byDefault": "mặc định",
    "description": "Mô tả",
    "start": {
      "title": "Bắt đầu từ đâu",
      "lead": "Chưa có lời? Hãy mô tả bài hát trong một cụm từ, và trợ lý viết lời cùng phong cách.",
      "describe": "Mô tả ý tưởng",
      "verseShort": "Verse",
      "chorus": "Điệp khúc",
      "examples": [
        "Một bài hát ru cho con gái tôi, guitar nhẹ",
        "Một bản rock hùng tráng về những ngọn núi, giọng nam",
        "Synth-pop về một thành phố ban đêm trong mưa"
      ],
      "example": "ví dụ",
      "paste": "Dán văn bản của bạn",
      "verse": "Bắt đầu từ một verse"
    }
  },
  "formMode": {
    "groups": {
      "sound": "Âm thanh",
      "melodyLength": "Giai điệu và độ dài",
      "modelLength": "Mô hình và độ dài"
    },
    "params": {
      "title": "Tham số",
      "changed": "đã đổi: {n}",
      "resetAll": "Đặt lại tất cả",
      "random": "ngẫu nhiên",
      "stepsTitle": "Số bước giải mã: càng nhiều càng sạch nhưng càng chậm",
      "main": "Chính"
    },
    "ownHint": "Các giá trị đã được đổi thủ công trong phần cài đặt."
  },
  "score": {
    "chords": {
      "singLockedTip": "Kế hoạch được đặt thủ công trong biểu mẫu: cửa sổ Tất cả tham số, hàng Kế hoạch. Để ô này tự quyết định, hãy đặt lại về Tự động ở đó."
    },
    "workspace": {
      "close": "Đóng nốt nhạc",
      "closeTip": "Đóng nốt nhạc; chúng vẫn ở trong biểu mẫu"
    }
  },
  "aiPart": {
    "noModelShort": "Các phần cần mô hình base của ACE-Step (turbo không thêm được các phần). Hãy tải nó ở trang Mô hình, rồi khởi động lại ACE-Step.",
    "openModels": "Mở trang Mô hình",
    "why": {
      "engine": "Hãy khởi động {engine} trước (ở trên).",
      "starting": "{engine} đang khởi động…",
      "model": "Chưa tải mô hình nào cho loại này."
    },
    "lyricsHelp": {
      "tips": [
        "“Ngôn ngữ giọng hát” ở Tự động đọc các chữ cái: chữ Kirin được hát như tiếng Nga (như tiếng Ukraina nếu có і, ї, є hoặc ґ), chữ Latin như tiếng Anh. Với tiếng Tây Ban Nha, Đức và các ngôn ngữ khác, hãy chọn ngôn ngữ thủ công.",
        "Hãy khớp lượng văn bản với độ dài: hai verse và hai điệp khúc là vừa cho 2 phút, vài dòng cho một vùng 15 giây. Quá nhiều từ so với thời gian thì bị nhồi nhét.",
        "Giọng bè: chỉ viết những gì các ca sĩ bè hát, như câu móc của điệp khúc hay tiếng vọng của giọng chính, không phải toàn bộ lời giọng chính.",
        "Vẽ lại, Nối tiếp và Cover: viết những từ cần được hát trong vùng. Nếu nó không có giọng hát, hãy để trống trường này.",
        "Dùng cùng một lời điệp khúc mỗi lần giúp mô hình giữ cùng giai điệu điệp khúc.",
        "Các dòng ngắn 6 đến 10 âm tiết khớp giai điệu dễ đoán hơn các dòng dài."
      ]
    }
  },
  "notInstalled": {
    "stableAudio": {
      "text": "Stable Audio 3 tạo nhạc không lời và hiệu ứng âm thanh, và là nền cho việc vẽ lại, nối tiếp và cover của trình chỉnh sửa. Sampler của trình chỉnh sửa cần mô hình medium của nó để tạo nhạc cụ, bộ trống và loop của riêng bạn. Nó gồm hai bước: cài engine trước, rồi tải một mô hình; ba mô hình chính cần đăng nhập Hugging Face."
    }
  },
  "idea": {
    "guide": {
      "writer": [
        "Trợ lý prompt là một mô hình ngôn ngữ cục bộ, Qwen3.5. Nó bám sát ý tưởng và viết lời bằng ngôn ngữ của ý tưởng hoặc ngôn ngữ bạn chọn. Mô hình của nó được tải ở trang Mô hình.",
        "Với ACE-Step, mô hình ngôn ngữ riêng của ACE-Step cũng có thể viết prompt khi engine đang chạy. Nó nhanh hơn, thường 5–20 giây, nhưng hay lệch khỏi ý tưởng hơn.",
        "Ngôn ngữ lời bài hát mặc định được lấy từ chữ cái của ý tưởng; bạn có thể chọn nó trong Thêm, cùng với việc ai viết prompt. Ở trang Tạo, nó nằm trong cửa sổ Trợ lý."
      ],
      "after": [
        "Một bản khác viết lại prompt từ cùng ý tưởng.",
        "Mở trong biểu mẫu đưa prompt vào biểu mẫu của engine ở trang Tạo, cùng mọi cài đặt của nó.",
        "Ý tưởng và prompt vẫn còn khi bạn rời trang hoặc tải lại. Sau Tạo chúng được xóa để dành cho ý tưởng tiếp theo; Đặt lại xóa chúng thủ công.",
        "Ở trang Tạo, cùng ý tưởng đó đi vào cửa sổ Trợ lý (nút “Viết cùng trợ lý” ở tiêu đề các biểu mẫu YuE2 và ACE Music và ở Lời riêng của ACE-Step): đánh dấu những gì cần viết, “Viết vào biểu mẫu” đưa thẳng vào biểu mẫu, và Khôi phục nội dung cũ phục hồi biểu mẫu. Ở chỗ biểu mẫu tự hỏi một mô tả (Từ một mô tả của ACE-Step, Stable Audio), nút ✦ nằm ở góc trường và viết từ những gì có trong đó."
      ]
    }
  },
  "models": {
    "parts": {
      "yue2-instrumental": {
        "text": "Cho YuE2 làm nhạc không lời, tức bài hát không có giọng hát. Một LoRA của Mothersuperior theo CC BY-NC 4.0; thẻ mô hình của nó chỉ cho phép dùng phi thương mại."
      }
    }
  },
  "aceMusic": {
    "stylePlaceholder": "bằng tiếng Anh, ví dụ female vocal, warm synth pop, 110 bpm, dreamy",
    "lyricsEmptyHint": "Không có lời nghĩa là nhạc không lời.",
    "chordsOnlyNotice": "Khi không có lời, nhạc cụ đảm nhận giai điệu, và các nốt không có phần cho nó: chỉ hợp âm sẽ được đưa vào bản này.",
    "examples": {
      "short": "Ví dụ"
    },
    "autoModel": "tự động",
    "metre": "Số chỉ nhịp"
  },
  "notesHelp": {
    "openTipAce": "Nói đơn giản: cách vẽ một giai điệu và cách ACE Music hát nó",
    "sections": {
      "what": {
        "expertIntro": "Đằng sau các ô là “kế hoạch giai điệu”. Bạn cũng có thể chọn nó thủ công: cửa sổ Tất cả tham số, hàng Kế hoạch. Mặc định nó ở Tự động, để các ô chọn kế hoạch. Kế hoạch chọn thủ công thắng: các ô vẫn ở chỗ cũ nhưng không đổi được cho đến khi bạn đặt hàng này về Tự động. Kế hoạch hiện tại được đánh dấu trong bảng."
      }
    },
    "sectionsAce": {
      "what": {
        "title": "Nốt nhạc là gì và vì sao ACE Music cần chúng",
        "p": [
          "Nốt nhạc là giai điệu của bài hát được vẽ thành các thanh: hát âm nào, bắt đầu khi nào và giữ bao lâu. Bạn không cần biết đọc nhạc — chỉ cần nghe được âm nào cao hơn, âm nào thấp hơn là đủ.",
          "<b>Không có nốt nhạc</b>, ACE Music tự nghĩ ra giai điệu. Trước hết nó viết kế hoạch của bài hát: nhịp độ, giọng, số chỉ nhịp và độ dài. Khi đánh dấu “Viết nốt nhạc trước”, nó viết nốt rồi mới đến âm nhạc. Mỗi bản đều khác.",
          "<b>Có nốt nhạc</b>, ACE Music không viết nốt của riêng nó: nó lấy nốt của bạn và tạo âm nhạc từ đó. Nó lấy nhịp độ, giọng và số chỉ nhịp từ các nốt, và biểu mẫu cũng tính độ dài của bản từ chúng. Chúng tôi chưa đo mô hình bám từng nốt sát đến đâu: hãy tạo hai ba bản và chọn bản tốt nhất.",
          "Trong biểu mẫu, các nốt được giữ dưới dạng văn bản ABC — chính những nốt đó viết bằng chữ cái. Trình chỉnh sửa viết nó cho bạn; bạn không phải đụng vào."
        ],
        "choiceTitle": "Giai điệu trong biểu mẫu ACE Music",
        "choice": [
          "<b>“ACE Music tự nghĩ ra”</b> — mô hình tự nghĩ ra giai điệu. Với “Viết nốt nhạc trước”, nó viết nốt rồi hát theo chúng: chậm hơn, nhưng các nốt được giữ cùng bản và mở được ở đây.",
          "<b>“ACE Music viết, tôi sửa”</b> — chỉ các nốt, không có âm thanh. Chúng mở ở đây: nghe, sửa và bấm “Tạo từ các nốt”. “Viết nốt” trên màn hình Nốt nhạc trống cũng làm vậy.",
          "<b>“Của tôi”</b> — bài hát được hát theo các nốt từ đây: đã vẽ, đã nhập, do mô hình viết hoặc lấy từ một bản.",
          "<b>“Cover một bài”</b> — một bài hát theo phong cách khác trên giai điệu và hợp âm của một bản nhạc. Bản nhạc chưa có nốt sẽ được viết nốt trước.",
          "ACE Music không có ô “Hát với hợp âm từ các nốt”: nó lấy nguyên các nốt, cả giai điệu lẫn hợp âm."
        ]
      },
      "lanes": {
        "p": [
          "Các nốt có hai rãnh. <b>Giọng hát</b> (nốt màu tím hồng) là những gì ca sĩ hát. <b>Nhạc cụ</b> (màu xanh ngọc) là một dòng giai điệu của nhạc cụ: phần intro, các đoạn nghỉ, phần kết.",
          "Cây bút ghi vào rãnh đang chọn — nhấp rãnh kia để đổi. “Tắt tiếng” và “Chỉ rãnh này” chỉ đổi những gì bạn nghe ở đây; chúng không ảnh hưởng đến bài hát.",
          "<b>Vì sao nhạc cụ thường im khi giọng hát.</b> Đó là cách ACE Music tự viết nốt: trong bản nhạc của nó, nhạc cụ gần như luôn chơi ở chỗ không có giọng. Phần kiểm tra chỉ ra các ô nhịp mà cả hai cùng vang. Đó là một ghi chú, không phải lỗi.",
          "Trống, bass và phần đệm không cần vẽ: ACE Music tự chơi chúng từ phong cách và hợp âm."
        ],
        "voice": [
          "Công tắc Nam / Nữ trên rãnh Giọng hát đặt một âm vực thoải mái cho ca sĩ. Các nốt nằm ngoài nó có viền đỏ, và phần kiểm tra đề nghị đưa chúng về. Nếu phong cách ghi female hoặc female vocals, công tắc tự đặt.",
          "<b>Những âm vực này cũng hợp với ACE Music.</b> Trong các nốt nó tự viết, gần như mọi nốt giọng hát nằm trong đó: 95 trên 100 với giọng nam, 98 trên 100 với giọng nữ.",
          "Khi nhập MIDI, “Chỉnh quãng tám cho khớp giọng hát” dời phần giọng hát đi theo từng quãng tám nguyên vào âm vực này."
        ]
      },
      "key": {
        "tempo": [
          "<b>Nhịp độ</b> là số phách mỗi phút (BPM). 70–90 là êm dịu, 95–120 vừa, 130 trở lên là nhanh. ACE Music lấy nhịp độ từ các nốt và ghi vào kế hoạch của bài hát.",
          "<b>Số chỉ nhịp</b> là một ô nhịp có bao nhiêu phách. 4/4 là gần như toàn bộ pop và rock, 3/4 là điệu waltz, 6/8 là cảm giác đung đưa, các bản ballad. Không chắc? Hãy giữ 4/4.",
          "<b>Độ dài</b> là bài hát có bao nhiêu ô nhịp. Biểu mẫu ACE Music tính độ dài của bản từ các nốt và cộng thêm vài giây cho phần kết. ACE Music không viết bài hát dài hơn 10 phút."
        ]
      },
      "chords": {
        "p": [
          "<b>Hợp âm</b> là vài âm chơi cùng nhau. Phần đệm dựa vào nó: guitar, keys, bass. Các hợp âm nằm thành một hàng phía trên các nốt, thường mỗi ô nhịp một cái.",
          "Nhấp vào hợp âm của một ô nhịp (hoặc một chỗ trống trên hàng) để chọn cái khác. Các hợp âm <b>phù hợp</b> đứng đầu: hợp âm của giọng bạn. Bên dưới là “Thường gặp trong giọng thứ” hoặc “Thường gặp trong giọng trưởng” và “Thêm” để thử nghiệm. “Nghe” phát hợp âm, “Hai hợp âm trong một ô nhịp” chia ô nhịp thành hai hợp âm.",
          "Không chắc chọn gì? Hãy giữ những gì “Vẽ từ đầu” đưa vào: một chuỗi bốn hợp âm đã được kiểm chứng.",
          "<b>Dành cho nhạc sĩ</b> — công tắc dưới lưới hiện chữ số La Mã ở các hợp âm (I, IV, V, vi…): bậc của hợp âm trong giọng. Nó dành cho ai biết lý thuyết; người khác không cần."
        ],
        "singNote": "ACE Music lấy nguyên các nốt, kể cả hợp âm: nó không có ô “Hát với hợp âm từ các nốt”. Trong các nốt nó tự viết, nó cũng đặt một hợp âm ở mỗi ô nhịp."
      },
      "parts": {
        "p": [
          "Một bài hát gồm nhiều phần: intro, verse, pre-chorus, điệp khúc, bridge, interlude, outro. Trong trình chỉnh sửa chúng là dải màu phía trên các ô nhịp.",
          "Các phần gắn với các thẻ trong lời: [Verse] là verse, [Chorus] là điệp khúc, [Bridge] là bridge, v.v. ACE Music nhận lời tách khỏi các nốt và tự đặt các dòng lên các nốt. Các phần trong nốt nhạc giúp bạn thấy mỗi phần có đủ ô nhịp không, và phần kiểm tra so sánh chúng với các thẻ của lời.",
          "Nhấp vào một phần mở menu của nó: loại, tên, “Lặp lại phần này”, (một điệp khúc thứ hai trong một giây), “Thêm một phần phía sau”, “Hiện toàn bộ phần”, “Xóa cùng các ô nhịp của nó”. Có thể kéo cạnh của một phần.",
          "<b>“Đánh dấu các phần theo lời bài hát”.</b> Sau khi nhập MIDI thường không có phần nào. Nếu lời có thẻ, trình chỉnh sửa đề nghị đánh dấu các nốt theo chúng bằng một nút: các ô nhịp được chia theo thẻ của lời theo thứ tự."
        ],
        "tip": "Thường gặp trong nốt nhạc của ACE Music: intro và bridge 4–16 ô nhịp, verse và điệp khúc 8–16."
      },
      "start": {
        "ways": [
          {
            "title": "Vẽ từ đầu",
            "text": "Chọn giọng, nhịp độ và số chỉ nhịp, và trình chỉnh sửa dựng một khung từ lời: các phần theo thẻ [Verse] và [Chorus], số ô nhịp phù hợp và hợp âm giữ chỗ. Chỉ còn việc vẽ giai điệu giọng hát bằng cây bút. Cách tốt nhất khi giai điệu đã có trong đầu."
          },
          {
            "title": "Từ một bài hát…",
            "text": "Chọn một tệp âm thanh và SheetSage2 chép lại giai điệu, hợp âm và các phần của nó. Mất một hai phút. Cần YuE2 đã cài: SheetSage2 chạy trong đó. Hiệu quả nhất với bản nhạc có giọng hát rõ, không có hợp xướng hay tạp âm."
          },
          {
            "title": "Nhập MIDI",
            "text": "Thả một tệp .mid từ DAW, ứng dụng ký âm hoặc một trang web. Trong bảng chọn, hãy chọn phần nào thành Giọng hát và phần nào thành Nhạc cụ; trống và phần còn lại bị bỏ, và với hợp âm thì lấy nốt trên cùng. “Chỉnh quãng tám cho khớp giọng hát” dời giai điệu vào âm vực của giọng. Trường nhịp độ: các bản chép thường được lưu ở 120 BPM dù bài hát nhanh hơn hay chậm hơn — hãy nhập nhịp độ thật và các nốt sẽ rơi đúng chỗ chúng vang."
          }
        ],
        "sparse": "Trong nốt nhạc của mình, ACE Music viết khoảng một nốt cho mỗi âm tiết. Nếu bản chép MIDI có ít nốt hơn nhiều so với số âm tiết của lời (bản chép tự động thường vậy), lời sẽ không đủ nốt. Phần kiểm tra cảnh báo về điều đó. Hãy điền giai điệu trong piano roll hoặc chế độ xem “Theo lời” — hoặc lấy nốt từ “Từ một bài hát…”.",
        "also": [
          "<b>Chơi piano</b> — trên bàn phím trên màn hình hoặc bàn phím MIDI: các nốt được viết nối tiếp nhau từ con trỏ.",
          "<b>Dán ABC</b> — nếu giai điệu đã có dưới dạng ABC (menu Nhập).",
          "<b>Để ACE Music viết</b> — “Viết nốt” trên màn hình Nốt nhạc trống: mô hình chỉ viết các nốt, không có âm thanh, từ lời và phong cách trong biểu mẫu.",
          "<b>Nốt nhạc của một bản</b> — một bản ACE Music có nốt nhạc có “Mở nốt nhạc”: chúng mở ở chế độ chỉ xem. “Hát theo các nốt này” đưa chúng vào biểu mẫu. “Làm lại từ ô nhịp N” tạo một bản mới: các nốt đến ô nhịp đó được giữ, mô hình viết lại phần còn lại."
        ]
      },
      "checks": {
        "toc": "Kiểm tra cho ACE Music",
        "title": "Kiểm tra cho ACE Music",
        "rows": [
          {
            "check": "Không có giọng hoặc nhịp độ; ACE Music sẽ không lấy từ các nốt…",
            "means": "ACE Music lấy giọng, số chỉ nhịp và nhịp độ từ phần đầu của các nốt. Nó chỉ đọc giọng là trưởng hoặc thứ, số chỉ nhịp bằng số (4/4), nhịp độ dạng Q:1/4=95.",
            "fix": "Chọn giọng và nhịp độ trên các chip ở trên cùng: trình chỉnh sửa viết chúng đúng cách."
          },
          {
            "check": "Các ô nhịp không có hợp âm",
            "means": "Trong các nốt nó tự viết, ACE Music đặt một hợp âm ở mỗi ô nhịp.",
            "fix": "Cứ bấm Sửa: hợp âm trước đó được chuyển sang các ô nhịp trống."
          },
          {
            "check": "Giọng hát không có nốt",
            "means": "Không có giai điệu cho giọng hát.",
            "fix": "Vẽ giai điệu bằng cây bút hoặc dùng một trong các cách bắt đầu nhanh."
          },
          {
            "check": "Ít nốt hơn số âm tiết trong lời",
            "means": "Trong các nốt nó tự viết, ACE Music viết khoảng một nốt cho mỗi âm tiết, và ở đây lời sẽ không đủ nốt.",
            "fix": "Điền thêm nốt (trong chế độ xem “Theo lời”, nút “thêm”) hoặc dùng “Từ một bài hát…”."
          },
          {
            "check": "Nốt cao hơn hoặc thấp hơn âm vực của giọng",
            "means": "Khó cho ca sĩ. Trong các nốt riêng của ACE Music, gần như mọi nốt giọng hát nằm trong khoảng này.",
            "fix": "Trước hết kiểm tra đã chọn đúng giọng chưa, nam hay nữ. Rồi bấm Sửa: giai điệu được dời theo quãng tám vào âm vực."
          },
          {
            "check": "Các phần không khớp với lời",
            "means": "Một ghi chú: trong nốt nhạc có nhiều hoặc ít phần hơn số thẻ trong lời. ACE Music tự đặt các dòng, nhưng có phần có thể thiếu ô nhịp.",
            "fix": "Sửa thêm các phần còn thiếu ở cuối — rồi kiểm tra thứ tự. Hãy tự xóa các phần thừa hoặc chỉnh các thẻ trong lời."
          },
          {
            "check": "Nhạc cụ chơi cùng giọng hát",
            "means": "Một ghi chú, không phải lỗi: trong các nốt nó tự viết, ACE Music hiếm khi để nhạc cụ chơi đè lên giọng hát.",
            "fix": "Không cần làm gì nếu đó là chủ ý. Nếu không, hãy xóa các nốt của nhạc cụ ở những ô nhịp đó."
          },
          {
            "check": "Bài hát dài hơn 10 phút theo các nốt",
            "means": "ACE Music viết bài hát tối đa 600 giây: mọi thứ sau đó sẽ không được nghe thấy.",
            "fix": "Rút ngắn bài hát: xóa các ô nhịp hoặc một phần lặp lại."
          }
        ]
      },
      "recipes": {
        "items": [
          {
            "title": "Tôi muốn điệp khúc cao hơn",
            "steps": [
              "Hiện điệp khúc: nhấp vào phần Điệp khúc → “Hiện toàn bộ phần”.",
              "Với Chọn, kéo một khung quanh các nốt điệp khúc trong rãnh Giọng hát.",
              "Nhấn ↑: mỗi lần nhấn là lên một nửa cung. 3–5 nửa cung nghe rất rõ; Shift + ↑ nhảy một quãng tám.",
              "Hoặc trong chế độ xem “Theo lời”: các nút “Nâng dòng lên một bậc của gam” ở mỗi dòng điệp khúc.",
              "Nhìn phần kiểm tra: các nốt không nên vượt khỏi âm vực của giọng."
            ]
          },
          {
            "title": "Bài hát không theo các nốt",
            "steps": [
              "Kiểm tra lựa chọn Giai điệu trong biểu mẫu: nó phải là “Của tôi”, không phải “ACE Music tự nghĩ ra”.",
              "Mở phần kiểm tra. Nguyên nhân thường gặp là “Ít nốt hơn âm tiết” và “Các phần không khớp với lời”.",
              "Một nốt cho mỗi âm tiết: trong chế độ xem “Theo lời”, bộ đếm của mỗi dòng phải khớp.",
              "Tạo 2–3 bản: mô hình vẫn ngẫu hứng đôi chút, và thường có một bản gần hơn."
            ]
          },
          {
            "title": "Giai điệu nhàm chán",
            "steps": [
              "Nâng điệp khúc cao hơn verse 3–5 nửa cung — đó là điều khiến nó “cất cánh”.",
              "Pha trộn nốt dài và ngắn: vài nốt ngắn, rồi một nốt dài ở cuối dòng.",
              "Thêm một bước nhảy: một nốt cao hơn rõ rệt so với các nốt bên cạnh, trên từ quan trọng nhất.",
              "Lặp lại một câu nhạc hay bằng Ctrl+C và Ctrl+V. Sự lặp lại làm giai điệu dễ nhớ.",
              "Kết thúc một dòng ở một nốt của giọng (hàng được tô sáng) — câu nhạc nghe sẽ trọn vẹn."
            ]
          },
          {
            "title": "Lời không vừa",
            "steps": [
              "Mở “Theo lời”: một dòng bị nhồi sẽ hiện “thiếu nốt”.",
              "Bấm “thêm” — các nốt dài nhất được tách ra.",
              "Hoặc tự tách các nốt dài bằng công cụ Cắt (C).",
              "Nếu dòng vẫn bị nhồi, hãy cho nó thêm chỗ: kéo cạnh của phần hoặc dùng “Thêm một phần phía sau”. Hoặc rút ngắn dòng lời."
            ]
          },
          {
            "title": "Tôi muốn giai điệu của một bài hát khác",
            "steps": [
              "Có tệp âm thanh — “Từ một bài hát…”: SheetSage2 chép lại giai điệu và hợp âm.",
              "Có MIDI — “Nhập MIDI”: chọn phần giọng hát làm Giọng hát, bật “Chỉnh quãng tám cho khớp giọng hát” và nhập nhịp độ thật của bài hát.",
              "Đã là một bản — “Mở nốt nhạc” trên bản, rồi “Hát theo các nốt này”.",
              "Hoặc “Cover một bài” trong biểu mẫu: bài hát mới theo giai điệu và hợp âm của bản nhạc.",
              "Sau khi nhập: “Đánh dấu các phần theo lời bài hát”, rồi phần kiểm tra.",
              "Lời của bạn có lẽ sẽ rơi khác với bản gốc — hãy chỉnh chúng trong chế độ xem “Theo lời”."
            ]
          }
        ]
      },
      "faq": {
        "items": [
          {
            "q": "Tôi có cần biết đọc nhạc không?",
            "a": "Không. Chỉ cần nghe được “cao hơn — thấp hơn” và “dài hơn — ngắn hơn”. Bật “Thang âm” thì sẽ không có nốt sai."
          },
          {
            "q": "Các nốt có được lưu ở đâu đó không?",
            "a": "Có, chúng là các nốt của biểu mẫu: mọi thay đổi đi thẳng vào biểu mẫu, và Ctrl+Z hoàn tác nó. Không cần lưu riêng — bấm “Tạo từ các nốt” và ACE Music lấy chúng."
          },
          {
            "q": "Bài hát sẽ dài bao lâu?",
            "a": "Bằng số ô nhịp của nó, cộng vài giây cho phần kết. Ở nhịp độ 95 trong 4/4, một ô nhịp dài khoảng 2,5 giây: 16 ô nhịp khoảng 40 giây, 64 ô nhịp khoảng 2,7 phút. ACE Music viết tối đa 10 phút."
          },
          {
            "q": "Vì sao ACE Music không hát đúng chính xác các nốt của tôi?",
            "a": "Mô hình bám theo các nốt, nhưng nó không phải bộ tổng hợp: nó có thể trang trí giai điệu hoặc dời một âm tiết. Nếu khác nhiều, hãy xem cách xử lý “Bài hát không theo các nốt”."
          },
          {
            "q": "Tôi có cần vẽ trống và bass không?",
            "a": "Không. Chỉ giọng hát và, nếu muốn, một dòng nhạc cụ ở intro và các đoạn nghỉ. ACE Music chơi phần còn lại theo phong cách."
          },
          {
            "q": "Văn bản ABC ở bảng bên là gì?",
            "a": "Chính các nốt đó viết bằng chữ cái — đó là thứ ACE Music nhận. Nó viết các nốt riêng của nó cũng ở dạng này. Trình chỉnh sửa tự viết; chỉ sửa tay nếu bạn biết định dạng."
          },
          {
            "q": "Làm sao nghe mà không tạo bài hát?",
            "a": "Phát (Space) chơi các nốt bằng piano. Metronome click các phách, Loop lặp các ô nhịp đã đánh dấu."
          },
          {
            "q": "Tôi có thể lấy nốt của một bản đã xong không?",
            "a": "Có: “Mở nốt nhạc” trên một bản mở chúng ở chế độ chỉ xem. “Hát theo các nốt này” đưa chúng vào biểu mẫu, và một bản ACE Music còn có “Làm lại từ ô nhịp N”."
          }
        ]
      }
    }
  },
  "notesHead": {
    "createTip": "Bật nốt nhạc cho bản tiếp theo và tạo nó: {engine} hát chúng với phong cách và lời trong biểu mẫu của nó"
  },
  "notesWrite": {
    "unreachable": "Không thể viết nốt: {engine} không trả lời. Hãy kiểm tra engine đang chạy (nút ở trên cùng bên phải) rồi thử lại.",
    "failed": "Không thể viết nốt.",
    "retry": "Hãy thử lại; nếu lại lỗi, hãy khởi động lại engine."
  },
  "notesAside": {
    "byCreate": "Nốt nhạc được để sang bên: {engine} sẽ viết giai điệu"
  }
}
