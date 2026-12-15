// Machine-translated (zh-TW). 0.9: the song sheet, the Editor's note lanes and sounds, file import, style and lyrics help.
export default {
  "sampler": {
    "track": {
      "instrument": "樂器",
      "drums": "鼓",
      "loop": "循環",
      "melody": "旋律",
      "chords": "和弦",
      "channel": "通道 {n}",
      "list": "軌道",
      "add": "新增軌道",
      "full": "最多十二條軌道。",
      "instrumentHint": "用一個音色演奏的音符",
      "drumsHint": "用鼓組在網格上排布的敲擊",
      "loopHint": "曲庫中的一段循環，鋪在若干小節上",
      "rename": "軌道名稱",
      "renameTip": "雙擊重命名",
      "removed": "軌道“{name}”已刪除。按 Ctrl+Z 可還原。",
      "mute": "靜音",
      "solo": "獨奏",
      "delete": "刪除軌道",
      "deleteNamed": "刪除軌道 {name}",
      "volumeOf": "{name} 的音量"
    },
    "roll": {
      "label": "鋼琴捲簾",
      "rulerTip": "點選可移動播放頭。按住 Shift 拖動可設定循環的小節。",
      "keysTip": "點選琴鍵可試聽",
      "velocity": "力度",
      "velTip": "在音符上上下拖動，設定演奏的力度",
      "tool": "工具",
      "draw": "繪制",
      "drawTip": "繪制音符：點選，或拖動設定長度（右鍵刪除）",
      "select": "選擇",
      "selectTip": "選擇音符：點選、Shift 點選或拖出選框",
      "grid": "網格",
      "triplet": "{n} 連音",
      "ghosts": "其他軌道",
      "ghostsTip": "淡淡顯示其他樂器軌道的音符",
      "zoomIn": "放大",
      "zoomOut": "縮小"
    },
    "drums": {
      "label": "鼓網格",
      "bar": "小節",
      "repeat": "把這一小節重複到結尾",
      "copyTo": "複製到小節",
      "copy": "複製",
      "clearBar": "清空這一小節",
      "padTip": "點選試聽這個鼓墊"
    },
    "pads": {
      "kick": "底鼓",
      "snare": "軍鼓",
      "closedHat": "閉鑔",
      "openHat": "開鑔",
      "clap": "拍手",
      "lowTom": "低音通鼓",
      "rim": "邊擊",
      "crash": "碎音鑔"
    },
    "synth": {
      "piano": "鋼琴",
      "softKeys": "柔和鍵盤",
      "analogBass": "類比貝斯",
      "squareLead": "方波主音",
      "warmPad": "溫暖鋪底",
      "kit": "內建鼓組"
    },
    "sound": {
      "builtInHead": "內建",
      "fromClip": "來自片段",
      "fromSource": "來自 {name}",
      "title": "軌道音色",
      "kitTitle": "鼓組",
      "untitled": "未命名的音色",
      "range": "{from}–{to}，{n} 個音符 | {from}–{to}，{n} 個音符",
      "pads": "{n} 個鼓點",
      "oneShot": "單個音色",
      "oneShotAt": "單個音色，音高為 {note}",
      "loading": "正在載入音色…",
      "loadFailed": "無法載入這個音色。",
      "library": "我的音色",
      "libraryFailed": "無法載入曲庫。",
      "delete": "刪除 {name}",
      "deleteTip": "移到資源回收筒",
      "deleteConfirm": "把“{name}”移到資源回收筒嗎？可以在曲庫的資源回收筒中還原。",
      "deleteFailed": "無法刪除：{error}",
      "extend": "補上 {n} 個缺失的音符 | 補上 {n} 個缺失的音符",
      "clean": "原始：{range}",
      "stretched": "拉伸後：{range}",
      "trackNotes": "軌道的音符：{range}",
      "extendNoGain": "這個音色在該方向上沒有更多的音符，所以範圍保持不變。",
      "describe": "音色描述",
      "placeholder": "warm electric piano",
      "placeholderKit": "acoustic",
      "create": "建立",
      "ideas": "靈感",
      "variantOf": "變體 {n}/{total}…",
      "noteOf": "音符 {n}/{total}…",
      "hitOf": "鼓點 {n}/{total}…",
      "saving": "正在儲存到曲庫…",
      "cancelled": "已停止。",
      "pick": "試聽這些變體，留下一個。",
      "variant": "變體 {n}",
      "close": "關閉",
      "needWords": "請先描述音色。",
      "noResults": "Stable Audio 沒有返回結果，請重試。",
      "unclearWords": "這個描述不能得到清晰的音符。試試更簡單的，例如“soft piano”或“string pad”。",
      "engine": {
        "stopped": "製作音色需要 Stable Audio。已經做好的音色無需它也能播放。",
        "starting": "Stable Audio 正在啟動，請稍後再試。",
        "notInstalled": "未安裝 Stable Audio，因此無法在這裡製作新音色。",
        "noModel": "製作音符需要 Stable Audio 的“medium”模型，但它尚未下載。"
      },
      "engineStarting": "正在啟動 Stable Audio…",
      "unloads": "這會卸載 {engine}。",
      "modelsPage": "開啟模型頁",
      "varyTitle": "做一個相似的",
      "vary": {
        "brighter": "更明亮",
        "softer": "更柔和",
        "shorter": "更短",
        "darker": "更暗沉"
      },
      "varyName": {
        "brighter": "更明亮",
        "softer": "更柔和",
        "shorter": "更短",
        "darker": "更暗沉"
      },
      "usedFor": {
        "piano": "適合和弦與旋律",
        "softKeys": "人聲下的柔和鋪墊",
        "analogBass": "用於貝斯：撐起低頻和節奏",
        "squareLead": "用於蓋過其餘聲部的明亮旋律",
        "warmPad": "背景裡的長和弦",
        "kit": "底鼓、軍鼓、鑔片，適用於任何節奏"
      },
      "usedShort": {
        "piano": "和弦與旋律",
        "softKeys": "人聲之下",
        "analogBass": "低頻與節奏",
        "squareLead": "明亮的旋律",
        "warmPad": "長和弦",
        "kit": "適用於任何節奏"
      },
      "hearOwn": "用你的音符試聽",
      "hear": "試聽",
      "hearStop": "停止",
      "own": "製作自己的音色",
      "ownShort": "自己製作",
      "ownKit": "製作自己的鼓組",
      "backToList": "返回已選的音色",
      "ideasHint": "簡短樸素的效果最好：寫明樂器及其特點。",
      "idea": {
        "epiano": "電鋼琴",
        "strings": "弦樂",
        "flute": "長笛",
        "guitar": "吉他",
        "bells": "鈴音",
        "choir": "合唱",
        "acoustic": "原聲",
        "tr808": "808",
        "lofi": "Lo-fi",
        "techno": "Techno",
        "brushes": "鼓刷",
        "metal": "金屬"
      },
      "variantsResult": "會得到同一個音的三個變體，留下你喜歡的那個。",
      "kitResult": "會得到八個敲擊音：底鼓、軍鼓、兩種鑔片、拍手、通鼓、邊擊和碎音鑔。",
      "variantsReady": "變體已就緒，請選一個",
      "keep": "留下變體 {n}",
      "keepHint": "它會成為整條軌道的音符。",
      "threeMore": "再來三個",
      "rewrite": "修改描述",
      "canClose": "可以關閉這個選單，工作會繼續進行。",
      "startsFirst": "Stable Audio 會先啟動。",
      "startsInstead": "Stable Audio 啟動，{engine} 停止。"
    },
    "shape": {
      "title": "塑形",
      "reset": "重置",
      "wave": "波形",
      "waves": {
        "sine": "正弦波",
        "triangle": "三角波",
        "sawtooth": "鋸齒波",
        "square": "方波"
      },
      "wavesShort": {
        "sine": "正弦",
        "triangle": "三角",
        "sawtooth": "鋸齒",
        "square": "方波"
      },
      "detune": "失諧",
      "cents": "{n} 音分",
      "centsTip": "音分：半音的百分之一",
      "attack": "起音",
      "release": "音符尾音",
      "releaseTip": "鬆開後音符還會響多久",
      "ms": "{n} 毫秒",
      "sec": "{n} 秒",
      "hold": "保持長音",
      "holdHint": "當音符比取樣更長時，循環取樣中穩定的部分。某些音色上可能出現喀噠聲。",
      "holdSome": "只有部分音符可以保持：其餘的按錄音原樣衰減。",
      "holdNone": "在這個音色中沒有找到可保持的穩定部分。",
      "tone": "音色",
      "open": "全開",
      "khz": "{n} kHz",
      "hz": "{n} Hz",
      "resonance": "共振",
      "echo": "回聲",
      "echoTime": "回聲時間",
      "echoTimes": {
        "eighth": "1/8",
        "dotted": "1/8.",
        "quarter": "1/4"
      },
      "space": "空間",
      "octave": "八度",
      "octaveDown": "低一個八度",
      "octaveUp": "高一個八度",
      "fine": "微調音高",
      "glide": "滑音",
      "off": "關"
    },
    "top": {
      "title": "工程標題",
      "toStart": "回到開頭",
      "play": "播放",
      "stop": "停止",
      "loop": "循環小節",
      "loopFrom": "循環的第一小節",
      "loopTo": "循環的最後一小節",
      "metronome": "節拍器",
      "tempo": "速度",
      "meter": "拍號",
      "key": "調",
      "minor": "{tonic} 小調",
      "major": "{tonic} 大調",
      "bars": "以小節計的長度",
      "barsUnit": "小節",
      "undo": "撤銷",
      "redo": "重做",
      "master": "主音量",
      "meterLabel": "主輸出電平",
      "meterTip": "主輸出電平。紅色：峰值達到了滿刻度（儲存的曲目會壓在它之下）。點選可清除。"
    },
    "project": {
      "notesEmpty": "“樂譜”裡還沒有任何音符。",
      "midiEmpty": "這個 MIDI 檔案裡沒有音符。",
      "midiFailed": "無法讀取 MIDI 檔案：{error}"
    },
    "panel": {
      "label": "軌道音色",
      "sound": "音色",
      "working": "正在製作音色。期間可以繼續工作。",
      "volume": "音量",
      "db": "{n} dB",
      "pan": "聲像",
      "centre": "居中",
      "pads": "鼓墊",
      "playPad": "播放 {name}",
      "padVolume": "{name} 的音量",
      "remake": "重新製作這個鼓點",
      "remakeNamed": "重新製作{name}",
      "loopHint": "循環按工程的速度，在你設定的小節上播放；在軌道裡拖動它的兩端調整。"
    },
    "comforts": {
      "tools": "音符工具",
      "chord": "和弦",
      "chordTip": "按歌曲的調，在每個選中的音符上構建和弦",
      "triad": "三和弦",
      "seventh": "七和弦",
      "inKey": "來自 {key} 調",
      "arp": "琶音",
      "arpTip": "按網格步長，把選中的和弦一個音一個音地彈出來",
      "arpHint": "同時開始的音符會逐個重複彈奏，直到和弦結束。",
      "arpUp": "上行",
      "arpDown": "下行",
      "arpUpDown": "上下行",
      "humanize": "人性化",
      "humanizeTip": "稍微放鬆時值和力度（未選擇時作用於所有音符）",
      "quantize": "量化",
      "quantizeTip": "把音符的起點移到網格上（未選擇時作用於所有音符）",
      "selectFirst": "請先選擇一些音符。",
      "more": "調與鍵盤",
      "key": "調",
      "keyTonic": "主音",
      "keyMode": "調式",
      "auto": "自動（{key}）",
      "modes": {
        "major": "大調",
        "minor": "小調",
        "dorian": "多利亞",
        "phrygian": "弗裡吉亞",
        "lydian": "利底亞",
        "mixolydian": "混合利底亞",
        "locrian": "洛克裡亞"
      },
      "keepInKey": "音符保持在調內",
      "playKeyboard": "用鍵盤演奏",
      "keyboardHint": "A S D F G H J K 是白鍵，W E T Y U 是黑鍵，Z 和 X 降低和升高一個八度。請先點選鋼琴捲簾。",
      "keyboardPadsHint": "A S D F G H J K 演奏八個鼓墊。請先點選網格。",
      "octaveTip": "電腦鍵盤從這裡開始演奏（Z 和 X 切換八度）",
      "pads": "鼓墊",
      "midi": "MIDI 鍵盤",
      "midiOn": "MIDI 鍵盤：{name}",
      "midiAsking": "正在向瀏覽器請求權限…",
      "midiNone": "沒有連接 MIDI 鍵盤。插上一個即可，會自動找到。",
      "midiDenied": "瀏覽器未獲準使用 MIDI 設備。請在網站設定中允許，然後再次開啟此項。",
      "midiUnsupported": "這個瀏覽器無法使用 MIDI 鍵盤。Chrome 和 Edge 可以。",
      "record": "錄制",
      "stop": "停止",
      "recordTip": "先打一小節的節拍聲，然後播放歌曲，你彈的內容會從播放頭處寫入這個片段",
      "recordNeedsInput": "請開啟“用鍵盤演奏”或 MIDI 鍵盤 (⋯) 再錄制",
      "click": "節拍聲",
      "clickTip": "節拍器：播放時每拍一聲喀噠（匯出時不會有）"
    },
    "editor": {
      "rollTitle": "鋼琴捲簾",
      "clipBars": "{n} 小節 | {n} 小節",
      "rollEmpty": "雙擊音符片段在此編輯，或在樂器或鼓軌道的空白處雙擊來新建一個。",
      "ghostsTip": "淡淡顯示其他樂器軌道在此刻的音符",
      "bars": "小節",
      "barsTip": "片段的長度；畫到片段末尾之外的音符會讓它變長",
      "barsLess": "縮短一小節",
      "barsMore": "加長一小節",
      "soundMissing": "音色丟失",
      "soundMissingHint": "這個音色所屬的軌道已不存在。現在播放的是內建音色；請另選一個。",
      "addBeat": "節奏",
      "addBeatTip": "在播放頭處加入 4 小節的節奏（或在軌道任意處雙擊）",
      "addNotes": "音符",
      "addNotesTip": "在播放頭處加入 4 小節的音符片段（或在軌道任意處雙擊）",
      "noAudioHere": "樂器或鼓軌道裡放的是音符，不是音訊檔案。請把檔案放到音訊軌道上。",
      "moveRoll": "移動鋼琴捲簾：拖動，或點選開啟選單",
      "freeze": {
        "action": "凍結為音訊",
        "clipAction": "把軌道凍結為音訊",
        "tip": "把音符算繪成一個音訊檔案播放，減輕電腦的負擔。音符會保留：“取消凍結”可以把它們找回來。",
        "badge": "已凍結",
        "unfreeze": "取消凍結",
        "unfreezeTrack": "取消凍結軌道",
        "unfreezeTip": "音符會回到音訊的位置（如果移動過音訊，則隨之移動）",
        "running": "正在凍結為音訊…",
        "failedShort": "無法凍結",
        "failed": "無法凍結軌道：{error}。沒有做任何更改。",
        "empty": "這條軌道上沒有可凍結的音符。",
        "soundMissing": "這條軌道的音色丟失了：凍結前請另選一個。",
        "changed": "凍結期間軌道被修改了",
        "clipLabel": "{name}（已凍結）"
      },
      "fromAudio": {
        "hint": "如果循環範圍在這個片段上，就用循環範圍，否則用整個片段。",
        "scope": "取自：{what}。",
        "scopeClip": "整個片段，{len}",
        "scopeBar": "循環，第 {n} 小節",
        "scopeBars": "循環，第 {a}–{b} 小節",
        "markBar": "標記播放頭所在的小節",
        "markBarHint": "循環會落在這一小節上；之後切片就只取這一小節",
        "noAudio": "這個片段的音訊尚未載入，無法由它製作音色。",
        "instrument": "用它製作樂器",
        "instrumentHint": "一個音色，可在任意音高上演奏，放在下方的新軌道上",
        "onNewLane": "放在下方的新軌道上",
        "onLane": "放在軌道“{name}”上",
        "pad": "用它製作鼓墊",
        "padHint": "放到鼓組的一個鼓墊上；其餘鼓墊保持不變",
        "padLane": "鼓軌道",
        "newLane": "新軌道",
        "padN": "鼓墊 {n}：{name}",
        "slice": "切成片段",
        "sliceHint": "最多 8 段會成為鼓組，更多則成為切片器；由一個片段重播它們，當前這個會被靜音以便對比",
        "byHits": "按敲擊點",
        "byGrid": "按網格",
        "step": "步長",
        "steps": {
          "beat": "拍",
          "1_8": "1/8",
          "1_16": "1/16"
        },
        "making": "正在製作音色並儲存到你的音色中…",
        "failed": "無法製作音色：{error}",
        "noHits": "沒有找到敲擊點。試試“按網格”。",
        "instrumentName": "{name}（音色）",
        "kitName": "{name} + 鼓墊",
        "padLaneName": "{name}（鼓墊）",
        "slicesName": "{name}（切片）",
        "slicePad": "切片 {n}",
        "instrumentDone": "已在下方的新軌道上製作出音高為 {note} 的音色。畫出音符即可演奏。",
        "unclear": "音高不明確：按 C4 演奏。",
        "padDone": "已放到軌道“{lane}”的鼓墊“{pad}”上。",
        "padDoneNew": "已放到下方新鼓軌道的鼓墊“{pad}”上。",
        "slicedKit": "已在下方的新鼓軌道上切成 {n} 個鼓墊；原片段已靜音。 | 已在下方的新鼓軌道上切成 {n} 個鼓墊；原片段已靜音。",
        "slicedSlicer": "已在下方的新樂器軌道上切成 {n} 段（每段一個音符，從 C2 起）；原片段已靜音。 | 已在下方的新樂器軌道上切成 {n} 段（每段一個音符，從 C2 起）；原片段已靜音。",
        "sliceCut": "只保留了前 {n} 段。 | 只保留了前 {n} 段。"
      },
      "audioNotes": {
        "menu": "由這段音訊生成音符",
        "fromStem": "取自 {stem} 分軌，放在下方的新軌道上",
        "fromMix": "取自整首歌。請先拆分為分軌，音符會更好。",
        "accurate": "精確（使用顯示卡，會啟動 YuE2）",
        "accurateHint": "由 MuScriptor 寫出音符。它會停止當前執行的引擎並啟動 YuE2。",
        "quick": "快速（單聲部，在瀏覽器中）",
        "quickHint": "快速模式一次只能聽出一個音：和弦與鼓會出錯。",
        "quickDrums": "快速（敲擊，在瀏覽器中）",
        "quickDrumsHint": "找出敲擊點，大致分為底鼓、軍鼓和鑔片。",
        "splitFirst": "先拆分為分軌",
        "splitFirstHint": "音符更好：每個分軌只含一種樂器",
        "noYue": "精確的音符需要 YuE2，但它尚未安裝。",
        "noTrack": "這個片段不是曲庫中的曲目，所以只能用快速方式讀取。",
        "noAudio": "這個片段的音訊尚未載入。",
        "listening": "正在聽音符… {pct}%",
        "starting": "正在為 MuScriptor 啟動 YuE2…（第一次需要一些時間）",
        "queued": "正在等待顯示卡…",
        "running": "MuScriptor 正在寫音符…",
        "reading": "正在讀取音符…",
        "busy": "顯示卡正忙：正在生成版本，或正在由歌曲寫音符。請在完成後再試。",
        "startFailed": "YuE2 沒有啟動，所以沒有寫出音符。",
        "failed": "無法由這段音訊寫出音符：{error}",
        "none": "這個片段中沒有聽到音符。",
        "done": "已在下方的新軌道上新增 {n} 個音符。 | 已在下方的新軌道上新增 {n} 個音符。",
        "doneDrums": "已在下方的新鼓軌道上新增 {n} 個鼓點。 | 已在下方的新鼓軌道上新增 {n} 個鼓點。",
        "snapped": "因為開啟了吸附，它們已吸附到網格上。",
        "cancel": "取消",
        "cancelled": "已停止：沒有新增任何內容。",
        "laneName": "{name}（音符）",
        "drumLaneName": "{name}（鼓點）"
      },
      "writePart": {
        "title": "寫一個聲部",
        "open": "寫一個聲部",
        "openTip": "在這條軌道上寫一個聲部：根據和弦、節奏，或交給助手",
        "where": "在“{name}”上，從第 {bar} 小節起",
        "ready": "立即完成，不用模型",
        "bass": "根據和弦寫貝斯",
        "bassStyles": {
          "roots": "根音",
          "octaves": "八度",
          "walk": "行進"
        },
        "drums": {
          "house": "鼓：浩室",
          "rock": "鼓：搖滾",
          "hiphop": "鼓：嘻哈",
          "halftime": "鼓：半拍"
        },
        "voice": "第二聲部",
        "voiceStyles": {
          "thirdBelow": "低三度",
          "sixthBelow": "低六度"
        },
        "chordsFrom": "來自其他軌道的和弦：{chords}",
        "noChords": "其他軌道在這裡沒有音符，沒有可跟隨的和弦：改用調內的和弦 {chord}。",
        "noMelody": "這裡沒有其他軌道演奏旋律，所以沒有可以配第二聲部的對象。",
        "melodyFrom": "配在“{name}”的旋律之下",
        "bars": "小節",
        "barsLess": "少一小節",
        "barsMore": "多一小節",
        "assistant": "交給助手",
        "assistantTrial": "交給助手（試用功能）",
        "trial": "試用功能",
        "trialHint": "這些由一個小模型來寫，常常寫得不好。現成的聲部始終可用。",
        "placeholder": "例如：為這些和弦寫一條貝斯線",
        "role": "聲部",
        "roles": {
          "bass": "貝斯",
          "melody": "旋律",
          "chords": "和弦"
        },
        "write": "寫",
        "another": "另一個版本",
        "anotherTip": "助手重新寫一遍（換一個種子），替換上一個",
        "unreadable": "助手寫出的音符無法讀取。請重試。",
        "failed": "助手沒能寫出這個聲部。請重試，或換一種方式提出要求。",
        "maxBars": "助手一次最多寫 {n} 小節。",
        "frozen": "這條軌道已凍結。取消凍結後才能新增音符。",
        "done": "已在第 {bar} 小節新增了 {n} 小節的聲部。",
        "moved": "播放頭所在的小節已被佔用，所以從第一個空閒的小節開始。",
        "shorter": "助手寫了 {n} 小節。 | 助手寫了 {n} 小節。",
        "replaced": "另一個版本已替換上一個。按 Ctrl+Z 可找回上一個。"
      },
      "add": {
        "midi": "MIDI 檔案"
      },
      "hotkeys": {
        "title": "鋼琴捲簾",
        "newClip": "新建音符片段（在樂器或鼓軌道的空白處），或開啟一個",
        "delete": "刪除選中的音符",
        "copy": "複製和貼上音符",
        "duplicate": "複製選中的音符",
        "all": "選擇所有音符",
        "transpose": "選中的音符上移或下移（Shift：一個八度）",
        "nudge": "選中的音符沿網格移動（Shift：一小節）",
        "space": "播放和暫停編輯器",
        "play": "用電腦鍵盤演奏音符（已開啟“用鍵盤演奏”，且鋼琴捲簾獲得焦點）",
        "octave": "鍵盤降低或升高一個八度",
        "inKey": "開啟“音符保持在調內”時：移動調內的一步",
        "record": "錄制：先打一小節節拍聲，然後你彈的內容寫在播放頭處；停止或空格鍵結束"
      }
    }
  },
  "promptHelp": {
    "yue2": {
      "style": {
        "title": "YuE2：如何寫風格",
        "lead": "YuE2 的風格是一行用逗號分隔的英文詞和短語。作者建議寫明歌曲的語言、流派、聲音、樂器和速度。這一行會原樣傳給模型。",
        "sections": [
          {
            "id": "order",
            "title": "這一行由什麼組成",
            "head": [
              "內容",
              "YuE2 作者的寫法"
            ],
            "code": "second",
            "rows": [
              [
                "歌曲語言",
                "English, Mandarin"
              ],
              [
                "流派",
                "warm piano pop, contemporary pop, jazz-funk, City Pop"
              ],
              [
                "聲音",
                "expressive female voice, warm female vocal, warm lead vocal, intimate female jazz vocal"
              ],
              [
                "演唱方式",
                "clear diction, natural English phrasing, unhurried phrasing"
              ],
              [
                "樂器",
                "acoustic piano, Rhodes piano, electric guitar, synth, upright bass, tenor saxophone"
              ],
              [
                "貝斯和鼓",
                "rounded bass, groovy bass, light drums, tight drums, brushed drums, restrained drums"
              ],
              [
                "情緒",
                "upbeat, danceable, energetic, joyful, relaxed, neon city night"
              ],
              [
                "旋律與和聲",
                "lyrical memorable melody, spacious modern harmony"
              ],
              [
                "空間感",
                "natural concert hall acoustics"
              ],
              [
                "速度",
                "88 BPM, relaxed 88 BPM, 96 BPM"
              ]
            ]
          },
          {
            "id": "try",
            "title": "值得一試的詞",
            "intro": "這些詞不在 YuE2 作者的示例裡，但音樂模型通常能理解。一次加一個，用耳朵對比。",
            "head": [
              "內容",
              "詞"
            ],
            "code": "second",
            "rows": [
              [
                "流派",
                "synthwave, lo-fi hip hop, indie rock, power metal, trap, house, drum and bass, bossa nova, folk ballad"
              ],
              [
                "情緒",
                "melancholic, dreamy, nostalgic, dark, triumphant, intimate"
              ],
              [
                "聲音",
                "male baritone, breathy vocal, raspy vocal, powerful vocal, choir"
              ],
              [
                "音質",
                "80s, vintage, polished, raw, warm, spacious reverb"
              ]
            ]
          },
          {
            "id": "rules",
            "title": "如何書寫",
            "tone": "tips",
            "items": [
              "先寫歌曲的語言，例如 English 或 Spanish。作者的大多數示例都是這樣開頭的。他們只展示了英語和普通話，所以其他語言要用耳朵檢驗。",
              "作者的示例通常有 5 到 9 個短語。這不是規則：寫得更長也可以。",
              "要具體：“brushed drums”比“drums”說得更多，“warm piano pop”比“pop”說得更多。",
              "可以用“no”排除某樣東西：作者用過“no guitar”。但不保證模型會照做。",
              "把速度寫成數字：88 BPM。對模型來說這只是一個願望；用音符設定速度更精確。",
              "當歌曲按音符演唱時，旋律來自這些音符，而風格決定聲音和編曲。"
            ]
          },
          {
            "id": "limits",
            "title": "風格做不到的事",
            "tone": "note",
            "items": [
              "“instrumental”這個詞去不掉人聲。要做沒有演唱的音樂，請勾選歌詞上方的“無人聲”。",
              "不能把不同的段落交給不同的歌手：整首歌的聲音只描述一次。",
              "歌手或樂隊的名字不能保證任何結果。請描述聲音本身。",
              "作者有時會寫調（G major），但沒有人證實它有效。調由音符決定。"
            ]
          },
          {
            "id": "examples",
            "title": "示例",
            "examples": [
              {
                "label": "作者",
                "text": "English, warm piano pop, expressive female voice, acoustic piano, rounded bass and light drums, lyrical memorable melody, unhurried phrasing, 88 BPM"
              },
              {
                "label": "作者",
                "text": "English, intimate female jazz vocal, relaxed 88 BPM, piano, tenor saxophone, upright bass, brushed drums, no guitar, spacious modern harmony, natural English phrasing"
              },
              {
                "label": "作者",
                "text": "City Pop, upbeat, danceable, groovy bass, electric guitar, synth, energetic, joyful, neon city night"
              },
              {
                "label": "試驗",
                "text": "English, melancholic synth-pop, warm female vocal, analog synths, electric bass, tight drums, clear diction, 104 BPM"
              },
              {
                "label": "試驗",
                "text": "English, acoustic folk ballad, warm male vocal, acoustic guitar, upright bass, brushed drums, unhurried phrasing, 76 BPM"
              }
            ]
          }
        ]
      },
      "lyrics": {
        "title": "YuE2：如何寫歌詞",
        "lead": "只寫應該被聽到的詞。YuE2 拿到的是完整且未經編輯的文字，所以你留在裡面的任何備注都可能被唱出來。關於聲音和演唱方式的一切都屬於“風格”。",
        "sections": [
          {
            "id": "tags",
            "title": "段落標籤",
            "intro": "在“區塊”檢視裡，標籤由表單寫入。在“文字”檢視裡，標籤放在方括號中，獨佔一行。以下是作者示例中的標籤：英文、首字母大寫、不帶數字。",
            "head": [
              "標籤",
              "含義"
            ],
            "code": "first",
            "rows": [
              [
                "[Intro]",
                "開場。作者讓這個標籤下不寫詞：寫在它下面的詞很可能會被唱出來。"
              ],
              [
                "[Verse]",
                "主歌：敘述故事，每次都是新詞。"
              ],
              [
                "[Pre-Chorus]",
                "通向副歌的過渡。"
              ],
              [
                "[Chorus]",
                "副歌：核心意思，逐字重複。"
              ],
              [
                "[Interlude]",
                "純器樂段落，同樣沒有詞。"
              ],
              [
                "[Bridge]",
                "橋段：接近結尾的新轉折。"
              ],
              [
                "[Outro]",
                "結尾：幾行簡短的句子。"
              ]
            ]
          },
          {
            "id": "layout",
            "title": "如何排版文字",
            "items": [
              "標籤單獨一行，詞寫在它下面，段落之間空一行。",
              "作者的主歌、前副歌和橋段都是 4 行。副歌可以是雙倍的：空一行後再重複同樣的 4 行。",
              "每行一個短語。同一段裡各行的長度要大致相同：在作者的一個示例中，每行都是 7 個音節。",
              "副歌每次都要完整寫出。",
              "行數越多，歌曲越長。預估時長顯示在歌詞上方。"
            ]
          },
          {
            "id": "rules",
            "title": "值得了解",
            "tone": "tips",
            "items": [
              "圓括號對模型來說是普通文字。可以用它寫和聲行：(yes, I can)。它也可能把 (whisper) 這樣的提示唱出來。",
              "數字和縮寫寫成單詞更穩妥，按讀音來寫：“twenty-five”，而不是“25”。",
              "每種語言用它自己的文字書寫。",
              "當歌曲按你的音符演唱時，音節數要和音符數大致相同。否則歌詞會被拉長或壓縮。",
              "避免使用尖括號裡的詞，例如 <music>：模型的內部標記就是這個樣子。"
            ]
          },
          {
            "id": "fix",
            "title": "如果結果不對",
            "head": [
              "問題",
              "可以試試"
            ],
            "rows": [
              [
                "歌曲太短",
                "增加行數，或在表單底部設定長度。"
              ],
              [
                "歌曲中途中斷",
                "調高長度，或縮短文字：風格、歌詞、音符和音樂共用同一份額度。"
              ],
              [
                "歌詞擠成一團",
                "把長行拆成兩行，並讓各行長度均勻。"
              ],
              [
                "模型把備注唱出來了",
                "把它從歌詞裡去掉，改在“風格”裡表達同樣的意思。"
              ],
              [
                "用錯了語言演唱",
                "把語言放在“風格”的最前面，然後再生成一個版本。"
              ]
            ]
          },
          {
            "id": "example",
            "title": "示例",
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
        "title": "ACE-Step：如何寫風格",
        "lead": "ACE-Step 既能理解用逗號分隔的標籤，也能理解普通的句子：作者用不同的格式訓練過它。更重要的是寫出能聽到的東西，並且不要自相矛盾。細節越多，控制越強；越少，模型自己發揮得越多。",
        "sections": [
          {
            "id": "dims",
            "title": "可以描述什麼",
            "intro": "作者指南中的分組和詞。不必全部都用：挑對你重要的即可。",
            "head": [
              "內容",
              "詞"
            ],
            "code": "second",
            "rows": [
              [
                "流派",
                "pop, rock, jazz, electronic, hip-hop, R&B, folk, classical, lo-fi, synthwave"
              ],
              [
                "情緒",
                "melancholic, uplifting, energetic, dreamy, dark, nostalgic, euphoric, intimate"
              ],
              [
                "樂器",
                "acoustic guitar, piano, synth pads, 808 drums, strings, brass, electric bass"
              ],
              [
                "質感",
                "warm, bright, crisp, muddy, airy, punchy, lush, raw, polished"
              ],
              [
                "年代",
                "80s synth-pop, 90s grunge, 2010s EDM, vintage soul, modern trap"
              ],
              [
                "錄音與混音",
                "lo-fi, high-fidelity, live recording, studio-polished, bedroom pop"
              ],
              [
                "聲音",
                "female vocal, male vocal, breathy, powerful, falsetto, raspy, choir"
              ],
              [
                "律動",
                "slow tempo, mid-tempo, fast-paced, groovy, driving, laid-back"
              ],
              [
                "歌曲結構",
                "building intro, catchy chorus, dramatic bridge, fade-out ending"
              ]
            ]
          },
          {
            "id": "rules",
            "title": "如何書寫",
            "tone": "tips",
            "items": [
              "具體勝過籠統：用“sad piano ballad with female breathy vocal”，而不是“a sad song”。",
              "BPM 數值、調和拍號不要寫在風格裡：它們在“設定”中有各自的欄位。像“slow tempo”或“driving”這樣的詞，只要和速度欄位一致就沒問題。",
              "不要讓對立的東西相互衝突。如果想要弦樂又要金屬，就說明一個如何變成另一個：“starts with soft strings, then heavy metal guitars, ends with strings alone”。",
              "想讓某樣東西更強，就用別的說法再重複一遍。",
              "用英文書寫，即使歌曲是別的語言：作者的所有示例都是英文。",
              "作者指南給出的數字是最多 512 個字符。太長的風格，模型不會讀到末尾。"
            ]
          },
          {
            "id": "match",
            "title": "風格和歌詞必須一致",
            "tone": "note",
            "intro": "風格描述整首歌，歌詞裡的標籤描述它的各個部分。模型不擅長化解兩者之間的矛盾。",
            "items": [
              "風格裡是小提琴，歌詞裡是 [Guitar Solo]：請用 [Violin Solo]。",
              "風格裡是平靜的民謠，歌詞裡是 [explosive]：兩者保留一個。",
              "風格裡是女聲，歌詞裡是 [Verse - Male]：選一種聲音，或在風格裡把兩者都寫上。"
            ]
          },
          {
            "id": "fix",
            "title": "如果結果不對",
            "head": [
              "問題",
              "可以試試"
            ],
            "rows": [
              [
                "聽起來太普通",
                "加上質感和年代：warm, raw, 70s live recording。"
              ],
              [
                "缺少某種樂器",
                "把它描述得更詳細，並在段落標籤裡再重複一次：[Intro - piano]。"
              ],
              [
                "速度不對",
                "在“速度”欄位裡設定，並去掉風格中與之矛盾的詞。"
              ],
              [
                "差不多對了",
                "保持風格不變：多生成幾個版本，挑最好的。"
              ]
            ]
          },
          {
            "id": "examples",
            "title": "示例",
            "examples": [
              {
                "label": "作者",
                "text": "female vocal, piano ballad, emotional, intimate atmosphere, strings, building to powerful chorus"
              },
              {
                "label": "作者",
                "text": "melancholic indie folk with acoustic guitar and soft vocals"
              },
              {
                "label": "作者",
                "text": "A hard-hitting metal anthem with crushing distorted guitars, double bass drumming, and aggressive male vocals alternating between screams and melodic singing. Features technical guitar riffs, breakdown sections, and an epic orchestral bridge."
              },
              {
                "label": "標籤",
                "text": "80s synthwave, nostalgic, female vocal, breathy, analog synths, punchy drums, polished, driving"
              },
              {
                "label": "標籤",
                "text": "lo-fi hip hop, laid-back, warm, jazzy piano chords, dusty drums, soft male vocal, bedroom pop"
              },
              {
                "label": "一句話",
                "text": "Dark modern trap with deep 808 bass and crisp hi-hats, raspy male rap vocal, sparse verses and a catchy melodic chorus, studio-polished."
              }
            ]
          }
        ]
      },
      "lyrics": {
        "title": "ACE-Step：如何寫歌詞",
        "lead": "ACE-Step 的歌詞像劇本：有詞，也有方括號裡的標籤，說明每個部分發生什麼。在“區塊”檢視裡，表單會寫入主要標籤；在“文字”檢視裡，你可以寫任何標籤。",
        "sections": [
          {
            "id": "tags",
            "title": "段落標籤",
            "intro": "標籤單獨一行，段落之間空一行。沒有詞的標籤會給音樂留出空間。",
            "head": [
              "標籤",
              "含義"
            ],
            "code": "first",
            "rows": [
              [
                "[Intro]",
                "開場。"
              ],
              [
                "[Verse], [Verse 1]",
                "主歌。編號可有可無。"
              ],
              [
                "[Pre-Chorus]",
                "通向副歌的過渡，張力增強。"
              ],
              [
                "[Chorus], [Final Chorus]",
                "副歌，以及最後一次、最強的副歌。"
              ],
              [
                "[Bridge]",
                "橋段：結尾前的一個轉折。"
              ],
              [
                "[Build]",
                "能量上升。"
              ],
              [
                "[Drop]",
                "Drop：電子音樂中的釋放。"
              ],
              [
                "[Breakdown]",
                "樂器更少，空氣感更多。"
              ],
              [
                "[Instrumental]",
                "沒有演唱的部分。"
              ],
              [
                "[Guitar Solo], [Piano Interlude]",
                "指定樂器的獨奏或間奏。"
              ],
              [
                "[Outro], [Fade Out]",
                "結尾和漸弱。"
              ],
              [
                "[Silence]",
                "靜默。"
              ]
            ]
          },
          {
            "id": "voice",
            "title": "演唱方式與能量",
            "intro": "這些指示同樣寫在方括號裡：單獨一行，或寫在段落標籤裡的破折號後面，例如 [Bridge - whispered]。",
            "head": [
              "標記",
              "含義"
            ],
            "code": "first",
            "rows": [
              [
                "[whispered]",
                "耳語"
              ],
              [
                "[raspy vocal]",
                "沙啞"
              ],
              [
                "[falsetto]",
                "假聲"
              ],
              [
                "[powerful belting]",
                "全力放聲"
              ],
              [
                "[spoken word]",
                "說話或朗誦"
              ],
              [
                "[harmonies]",
                "幾個聲音和聲"
              ],
              [
                "[call and response]",
                "聲音互相應答"
              ],
              [
                "[ad-lib]",
                "人聲即興"
              ],
              [
                "[low energy], [high energy]",
                "平靜、有力"
              ],
              [
                "[building energy], [explosive]",
                "漸強、爆發"
              ]
            ]
          },
          {
            "id": "signs",
            "title": "括號和字母",
            "head": [
              "你寫",
              "作用"
            ],
            "code": "first",
            "rows": [
              [
                "[Chorus - anthemic]",
                "破折號後只寫一個細節。連著寫好幾個，模型會糊塗，或者把標籤唱出來。"
              ],
              [
                "We rise again (again)",
                "圓括號給出和聲或回聲。括號裡的詞會被唱出來，所以像 (whisper) 這樣的指示不要寫在裡面。"
              ],
              [
                "WE RISE AGAIN!",
                "大寫會讓它更強，接近喊叫。"
              ],
              [
                "Aliiive",
                "拉長的元音。它不可靠：模型可能跳過它，或者讀錯。"
              ]
            ]
          },
          {
            "id": "rules",
            "title": "如何寫每一行",
            "tone": "tips",
            "items": [
              "每行 6 到 10 個音節效果最好。各段中相同位置的行，長度要相等，相差一兩個音節以內。",
              "一行應該一口氣能唱完。長的拆成兩行。",
              "給整首歌選一個主要意象，從幾個角度去寫。堆砌漂亮的詞（“neon skies, electric hearts”）聽起來是空洞的。",
              "副歌每次唱到時都要寫出來。",
              "要做沒有演唱的音樂，請勾選歌詞上方的“無人聲”。",
              "詞用歌曲的語言寫，標籤用英文寫。"
            ]
          },
          {
            "id": "length",
            "title": "需要多少文字",
            "intro": "作者的估算。在慢歌裡，同樣的詞需要更長時間。拿不準時，選更長的時長：否則歌會顯得倉促。",
            "head": [
              "歌曲包含什麼",
              "時長"
            ],
            "rows": [
              [
                "2 段主歌和 2 段副歌",
                "2:00–2:30 起"
              ],
              [
                "同上，再加橋段",
                "3:00–4:00"
              ],
              [
                "同上，再加前奏和尾奏",
                "3:30–4:30"
              ],
              [
                "前奏或尾奏",
                "5–10 秒"
              ],
              [
                "獨奏或間奏",
                "5–15 秒"
              ]
            ]
          },
          {
            "id": "example",
            "title": "示例",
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
        "title": "ACE Music：如何寫風格",
        "lead": "ACE Music 對句子形式的描述和用逗號分隔的標籤同樣適用。模型先寫一份計劃：速度、調、拍號、時長、語言，以及它自己對你的風格更詳細的版本。然後根據這份計劃生成音樂。",
        "sections": [
          {
            "id": "dims",
            "title": "描述什麼",
            "intro": "這些詞來自作者的兩百個示例，各行的順序遵循他們的建議。",
            "head": [
              "內容",
              "詞"
            ],
            "code": "second",
            "rows": [
              [
                "流派",
                "honky tonk, retrowave, synthwave, bossa nova, symphonic metal, nu-disco, rocksteady, chamber pop, afro-fusion, lo-fi hip hop"
              ],
              [
                "聲音",
                "warm male vocals, expressive female vocal, raspy, breathy, falsetto, belting, duet, choir, gang vocals, stacked harmonies, rap flow"
              ],
              [
                "樂器",
                "fingerpicked acoustic guitar, upright bass, brushed drums, Rhodes, pedal steel, 808s, synth pads, brass stabs, saxophone solo, accordion"
              ],
              [
                "情緒",
                "melancholic, bittersweet, anthemic, intimate, uplifting, nostalgic, dramatic, tender, hopeful"
              ],
              [
                "混音",
                "clean modern mix, wide spacious mix, crisp, polished, lo-fi, vinyl crackle, gated reverb, close-mic dry production"
              ],
              [
                "節奏",
                "four-on-the-floor, syncopated, half-time, shuffle, walking bass, offbeat chops, double-kick"
              ],
              [
                "歌曲結構",
                "intimate verses, chorus widens, half-time bridge, builds to a powerful final chorus"
              ]
            ]
          },
          {
            "id": "rules",
            "title": "如何書寫",
            "tone": "tips",
            "items": [
              "準確的子流派勝過籠統的詞：用“honky tonk”而不是“country”，用“metalcore”而不是“rock”。",
              "描述聲音，而不是某位藝術家。只需寫出少見樂器的名字：oud、guzheng、pan flute。",
              "作者的示例有一半超過 350 個字符，但也有短到 30 個字符的。",
              "速度、調和拍號請在“設定”裡各自的欄位中設定。寫在風格裡只是一個提示：在我們的檢驗中，計劃只在約三分之一的歌曲裡保留了所寫的速度。",
              "不要自相矛盾。對於“a slow, high-energy dance track”，計劃只會取其一，而且不一定是你想要的那一個。",
              "風格用英文寫，歌詞用歌曲的語言寫。作者稱這是最穩妥的組合。風格裡用別的語言也是允許的。",
              "如果差不多滿意，先換一個種子試試，然後再改詞。"
            ]
          },
          {
            "id": "lock",
            "title": "“按原樣保留我的風格”",
            "tone": "note",
            "items": [
              "不勾選時，計劃會擴寫你的風格，可能加入你沒要求的樂器和聲音。",
              "勾選後，你的詞保持不變。當每一個詞都很重要，或你想要精簡的編制時，這會有幫助。",
              "它不能保證只有一件獨奏樂器：模型仍可能加入別的樂器。",
              "它不會固定速度或調；它們有各自的欄位。"
            ]
          },
          {
            "id": "instrumental",
            "title": "沒有演唱的音樂",
            "items": [
              "在風格裡寫“instrumental”，並描述音樂如何發展：什麼先進入，哪裡安靜下來，高潮在哪裡。",
              "歌詞裡只留段落標籤，或什麼都不留。哪怕只有一行詞，也會讓這首曲子變成歌曲。"
            ]
          },
          {
            "id": "examples",
            "title": "示例",
            "examples": [
              {
                "label": "作者",
                "text": "Retrowave, punch drums, crunch guitars, female expressive vocal, background voices, brass orchestra, saxophone solo, electric guitar solo, staccato strings"
              },
              {
                "label": "作者",
                "text": "Modern Musical Theatre, elements of pop, female vocals"
              },
              {
                "label": "作者",
                "text": "country, Dusty modern country with twangy Telecasters, steady train-beat drums, warm male vocals; verses stay storytelling and intimate, chorus widens with stacked harmonies and ringing slide guitar, a brief half-time lift on the last hook for an anthemic singalong finish"
              },
              {
                "label": "歌曲",
                "text": "Melancholic indie pop with a warm, close female vocal. Fingerpicked acoustic guitar and soft synth pads carry intimate verses, then live drums and stacked harmonies open up a wide, bittersweet chorus. Clean modern mix."
              },
              {
                "label": "無演唱",
                "text": "Cinematic instrumental. A lone felt piano opens quietly, warm strings join in the middle, then full orchestra and deep drums build to a hopeful climax before the piano returns alone. Wide, spacious mix."
              }
            ]
          }
        ]
      },
      "lyrics": {
        "title": "ACE Music：如何寫歌詞",
        "lead": "歌詞對歌曲的引導不亞於風格：在段落標籤後面，你可以說明誰在唱、什麼在演奏。作者的幾乎所有示例都是這樣寫的。",
        "sections": [
          {
            "id": "tags",
            "title": "段落標籤",
            "intro": "標籤單獨一行，段落之間空一行。無論歌曲是什麼語言，標籤都用英文書寫。",
            "head": [
              "標籤",
              "含義"
            ],
            "code": "first",
            "rows": [
              [
                "[Intro]",
                "開場，通常沒有詞。"
              ],
              [
                "[Verse 1], [Verse 2]",
                "主歌。帶編號。"
              ],
              [
                "[Pre-Chorus]",
                "通向副歌的過渡。"
              ],
              [
                "[Chorus]",
                "副歌。不帶編號。"
              ],
              [
                "[Post-Chorus]",
                "緊跟在副歌之後的一小段。"
              ],
              [
                "[Bridge]",
                "橋段：接近結尾的新轉折。"
              ],
              [
                "[Final Chorus]",
                "最後一次、最大的副歌。"
              ],
              [
                "[Guitar Solo], [Instrumental Break]",
                "沒有詞的獨奏和間斷。"
              ],
              [
                "[Breakdown], [Build]",
                "能量下降，然後上升。"
              ],
              [
                "[Outro]",
                "結尾。"
              ]
            ]
          },
          {
            "id": "notes",
            "title": "破折號後面的說明",
            "intro": "引導一個段落最有力的方式：[Chorus - Full Band, Stacked Harmonies]。通常是一到三個簡短的英文短語，用逗號分隔。",
            "head": [
              "關於",
              "作者怎麼寫"
            ],
            "code": "second",
            "rows": [
              [
                "誰來唱",
                "Male Lead, Female Vocal, Male & Female Duet, Gang Vocals, Stacked Harmonies, Choir"
              ],
              [
                "演唱方式",
                "Whispered, Spoken Word, Falsetto, Rap, Ad-libs"
              ],
              [
                "什麼在演奏",
                "Acoustic Guitar, Synth Arpeggio, Strings, Brass Stabs, Walking Bass, Handclaps"
              ],
              [
                "能量",
                "Stripped Back, Build, Half-Time, Full Band, Biggest Chorus, Fade"
              ]
            ]
          },
          {
            "id": "signs",
            "title": "還可以寫什麼",
            "head": [
              "你寫",
              "作用"
            ],
            "code": "first",
            "rows": [
              [
                "(Ooh-ooh)",
                "和聲與即興：單獨一行，或放在一行的末尾。圓括號裡的一切都會被唱出來，所以指示不要寫在裡面。"
              ],
              [
                "Na na na, hey!",
                "擬聲的“啦啦”類唱腔按發音寫。"
              ],
              [
                "[Guitar Solo - Twangy Telecaster Lick]",
                "標籤下面沒有歌詞行，就得到沒有演唱的音樂。"
              ],
              [
                "[Verse 1 - Male Lead], [Verse 2 - Female Lead]",
                "按段落的二重唱。在風格裡也要提一下。這是請求，不是設定：模型可能不照做。"
              ]
            ]
          },
          {
            "id": "rules",
            "title": "如何寫每一行",
            "tone": "tips",
            "items": [
              "每行一個短語。作者的英文歌裡，常見的一行約 35 個字符。行太長，模型會匆匆帶過。",
              "同一段裡各行長度要相近。作者通常主歌約 5 行，副歌 6 行，前副歌或橋段 4 行。",
              "副歌每次都要寫出來：只寫一次，就只唱一次。你可以在每次重複時改動標籤說明，讓歌曲有所發展。",
              "作者很少在行尾加句號或逗號，但保留“?”和“!”。他們不會整行都用大寫。",
              "不要用表情符號、行號和備注。",
              "風格和歌詞加起來必須在 4096 個字符以內。"
            ]
          },
          {
            "id": "length",
            "title": "需要多少文字",
            "intro": "時長設為“自動”時由模型來選。這是我們檢驗中得到的結果，波動很大。當你自己設定時長時，詞太少會留下很長的純器樂段，多出來的詞則可能放不下。",
            "head": [
              "演唱的行數",
              "歌曲時長"
            ],
            "rows": [
              [
                "4",
                "30–40 秒"
              ],
              [
                "8",
                "55–75 秒"
              ]
            ],
            "items": [
              "對於 3 分鐘的歌曲，作者建議兩段主歌、一段前副歌、兩到三段副歌和一段橋段。"
            ]
          },
          {
            "id": "lang",
            "title": "其他語言的歌曲",
            "items": [
              "用該語言自己的文字書寫歌詞，不要用拉丁字母：模型靠文字判斷語言。風格和標籤仍用英文。",
              "30 種語言的樣例在“ACE Music 範例”裡。",
              "聲音聽起來發金屬味？開啟“性能設定”旁邊的“?”：裡面有一組值得一試的數值。"
            ]
          },
          {
            "id": "example",
            "title": "示例",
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
        "title": "Stable Audio：如何寫風格",
        "lead": "Stable Audio 是從取樣庫和音樂庫中學來的，所以最能理解那種方式的描述：用英文寫一句或幾句話，說明聽到什麼、是怎麼錄的。它不能唱出可辨的歌詞，所以這裡沒有歌詞欄位。",
        "sections": [
          {
            "id": "music",
            "title": "音樂",
            "intro": "從主要的東西寫到細節：流派、樂器和節奏、情緒，然後是發展和音色。",
            "head": [
              "內容",
              "怎麼說"
            ],
            "code": "second",
            "rows": [
              [
                "流派和年代",
                "UK bass-flavoured tech-house, 90s garage rock, dream-like synthpop, jazz ballad"
              ],
              [
                "樂器及其音色",
                "close-mic'd electric piano, tape-driven rattly drum kit, syncopated 808 bass, gliding synth leads"
              ],
              [
                "節奏",
                "pumping four-to-the-floor kick, brushed drums, laid-back swing"
              ],
              [
                "情緒或場景",
                "the last tune of a DJ set, a long car journey with friends, a 70s TV show theme"
              ],
              [
                "發展",
                "long filtered build, synth leads that build to a climax, drums drop out"
              ],
              [
                "錄音",
                "cavernous reverb, live studio, tape saturation, vintage"
              ],
              [
                "速度",
                "124 BPM"
              ]
            ]
          },
          {
            "id": "sfx",
            "title": "聲音",
            "intro": "回答三個問題：什麼在發聲，發生了什麼，是怎麼錄的。",
            "head": [
              "內容",
              "怎麼說"
            ],
            "code": "second",
            "rows": [
              [
                "聲源和材質",
                "wooden desk drawer, 14-inch hi-hats, heavy metal gate, glass bottle"
              ],
              [
                "動作",
                "slamming shut, creaking open slowly, played tightly closed, dropped onto concrete"
              ],
              [
                "衰減",
                "very fast decay, zero ring, long reverb tail"
              ],
              [
                "地點",
                "in a stone hallway, outdoors, in a dead room, underwater"
              ],
              [
                "距離和移動",
                "close-up, distant, muffled, passing from left to right, approaching then fading away"
              ],
              [
                "事件順序",
                "metal hit, then glass break, then wood crack"
              ],
              [
                "錄音與處理",
                "vintage ribbon mic, natural recording, a touch of analog distortion"
              ]
            ]
          },
          {
            "id": "tags",
            "title": "輔助標籤",
            "intro": "它們是可選的，但作者推薦使用：結果會更連貫。如果你沒寫 TrackType 標籤，表單會自己新增一個（設定“新增服務標籤”）。",
            "head": [
              "標籤",
              "用途"
            ],
            "code": "first",
            "rows": [
              [
                "TrackType: Music, VocalType: Instrumental",
                "整條沒有人聲的曲目。"
              ],
              [
                "TrackType: Instrument",
                "單件樂器或單個聲部。放在最前面。"
              ],
              [
                "TrackType: SFX",
                "一個聲音或取樣。"
              ],
              [
                "Genre: Funk, Genre: Jazz",
                "流派。寫幾個都可以，甚至不相關的也行。"
              ],
              [
                "Instruments: Guitar, Bass, Piano",
                "樂器陣容。"
              ],
              [
                "Format: Duo",
                "幾件樂器一起，例如二重奏。"
              ]
            ]
          },
          {
            "id": "length",
            "title": "該選多長的時長",
            "intro": "時長在它自己的欄位裡設定，不要寫在文字裡。時長與描述的內容相稱時效果更好：關門聲用不著一分鐘。Medium 模型最長到 6:20，small 模型最長到 2:00。",
            "head": [
              "你要做的是",
              "時長"
            ],
            "rows": [
              [
                "一下敲擊、一聲喀噠",
                "1–3 秒"
              ],
              [
                "一個動作：腳步聲、一扇門",
                "3–6 秒"
              ],
              [
                "背景聲：雨、街道",
                "6–15 秒或更長"
              ],
              [
                "一段循環",
                "6–20 秒"
              ],
              [
                "單件樂器的聲部",
                "20–180 秒"
              ]
            ]
          },
          {
            "id": "rules",
            "title": "如何書寫",
            "tone": "tips",
            "items": [
              "只用英文：模型對其他語言的理解較差。你可以在“用助手寫”窗口裡用自己的語言描述想法，由它寫出英文描述。",
              "把最重要的放在最前面。模型讀取 256 個詞元，約 150 個詞，其餘的會被悄悄丟掉。",
              "說明樂器聽起來怎樣、是怎麼錄的：用“delicate finger picking, cavernous reverb”，而不只是“guitar”。",
              "描述你想聽到的東西。“要避免的內容”欄位只有在“貼合描述的程度”不是 1 時才起作用。",
              "把速度寫成數字，但要用耳朵核對：作者不承諾精確。關於調，他們什麼也沒說。",
              "像“singer”或“vocals”這樣的詞以及歌詞行都沒有幫助：最多得到一個聽不清的人聲仿制品。",
              "模型不保證無縫循環：你可能需要修剪接縫處。"
            ]
          },
          {
            "id": "examples",
            "title": "示例",
            "examples": [
              {
                "label": "音樂",
                "text": "House music that encapsulates the feeling of being at a festival in the sunny weather with all your friends 124 BPM"
              },
              {
                "label": "音樂",
                "text": "A dream-like Synthpop instrumental that would accompany a dream-sequence in a surrealist movie 120 BPM"
              },
              {
                "label": "聲部",
                "text": "TrackType: Instrument, a sombre solo acoustic guitar track with cavernous reverb and delicate finger picking."
              },
              {
                "label": "聲部",
                "text": "TrackType: Instrument, Format: Duo, a dynamic Latin drums and percussion track."
              },
              {
                "label": "聲音",
                "text": "A classic, natural recording of 14-inch hi-hats played tightly closed. Zero ring and a very fast decay."
              },
              {
                "label": "聲音",
                "text": "Wooden door creaking open slowly in an old house, echoing interior, eerie tone."
              },
              {
                "label": "背景聲",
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
          "title": "選擇引擎",
          "text": "開啟“建立”：引擎在左側，有 YuE2、ACE-Step、Stable Audio 和 ACE Music。第一首帶人聲的歌請選 YuE2。引擎停止時，表單的主按鈕寫著“啟動 YuE2-3B 並建立”：它會自己啟動引擎。第一次啟動需要幾分鐘。"
        },
        {
          "title": "描述歌曲",
          "text": "在表單裡輸入歌詞和風格。或者點表單標題裡的“用助手寫”，用一句話描述想法：助手會把各欄位填好。選好時長和版本數，然後點主按鈕。"
        },
        {
          "title": "試聽各個版本",
          "text": "各個版本會出現在表單旁邊的會話裡（手機上在表單下方）。等待時，版本那一行會顯示正在發生什麼：先是引擎啟動，然後是歌曲生成。做好的一切都會自動儲存到曲庫。"
        },
        {
          "title": "拆分為分軌",
          "text": "人聲、鼓、貝斯和其他，一鍵完成：版本選單裡的“拆分為分軌”、曲庫裡的“分軌與音符”標籤頁，或直接在編輯器裡。"
        },
        {
          "title": "在編輯器裡搭建",
          "text": "把分軌擺到各條軌道上，用 AI 編曲助手新增聲部，設定效果。"
        },
        {
          "title": "匯出",
          "text": "混縮為 WAV 或 MP3，或者連同 Reaper 工程或 DAWproject 一起匯出各條軌道。"
        }
      ],
      "compare": [
        {
          "label": "最適合",
          "ace": "快速出歌和純音樂，連續生成許多變體",
          "yue": "一次生成帶人聲的完整歌曲",
          "sa3": "純音樂、音效和取樣；在編輯器裡補全並續寫音訊",
          "am": "最長 10 分鐘、48 kHz 的帶人聲歌曲，音符可見、可編輯"
        },
        {
          "label": "基於曲目創作",
          "ace": "翻唱、重繪一段、新增聲部、提取聲部、續寫",
          "yue": "按另一首曲目的旋律做歌：先選“旋律”，再在表單裡選“我的”，用 SheetSage2 或 MIDI 檔案",
          "sa3": "重繪一個範圍、續寫、換一種風格翻唱（音訊到音訊）；不能在混音上做聲部",
          "am": "翻唱曲庫中的任何曲目（會跟隨它的旋律和和弦）；從某一點起重新生成一個版本；由歌曲生成音符"
        },
        {
          "label": "你自己的風格",
          "ace": "用你自己的曲目訓練的 LoRA",
          "yue": "不支援",
          "sa3": "不支援（計劃支援 LoRA）",
          "am": "不支援（風格就是描述；“按原樣保留我的風格”可以讓它原樣保留）"
        },
        {
          "label": "時長",
          "ace": "10 到 300 秒，每次執行生成 1、2 或 4 個版本",
          "yue": "取決於歌詞長度，或 1 到 8 分鐘；每次執行生成 1 到 4 個版本",
          "sa3": "最長 6 分鐘（medium）或 2 分鐘（small）；每次執行生成 1、2 或 4 個版本，時長以秒計",
          "am": "最長 10 分鐘（留空：由歌詞決定，至少 30 秒）；每次執行生成 1 到 4 個版本"
        },
        {
          "label": "MIDI",
          "ace": "不支援",
          "yue": "曲目或分軌轉 MIDI (MuScriptor)",
          "sa3": "不支援",
          "am": "音符可匯出為 MIDI，並匯出到 DAW"
        },
        {
          "label": "許可證",
          "ace": "MIT：允許商用；發布前請查看最新條款",
          "yue": "CC BY-NC 4.0，並附創作者許可：個人可以出售自己的歌曲並從中獲利；公司需要許可證",
          "sa3": "Stability AI Community License：年收入低於 100 萬美元可免費使用；僅限純音樂，不含人聲",
          "am": "ACE Music v1 Flash Community License：輸出內容可免費使用，包括商用；需注明 ACE Music (acemusic.ai)"
        }
      ]
    },
    "helpSections": {
      "idea": {
        "text": "在首頁用一兩句話描述一首歌、一段純音樂或一個聲音，並選擇引擎；歌詞語言和由誰來寫提示詞在“更多”裡。在“寫歌詞和風格”（ACE-Step 純音樂則是“寫風格”）上，提示詞助手（本地的 Qwen3.5 模型）會按引擎的格式寫出提示詞：風格標籤、分段的歌詞、速度和調。可以編輯、生成，或在引擎的表單裡開啟。對於聲音，助手會寫出 Stable Audio 的描述；沒有助手的模型時，這句話會原樣放進它的表單。在“建立”頁面，YuE2 和 ACE Music 表單標題裡的“用助手寫”按鈕，以及 ACE-Step“自己的歌詞”裡的同名按鈕，作用相同；在 ACE-Step 的“根據描述”模式和 Stable Audio 裡，則是欄位內部的 ✦ 按鈕。助手的模型和執行設備在“模型與設定”中設定。"
      },
      "local": {
        "text": "生成在這台電腦上執行，不使用雲服務；模型只在首次啟動時下載一次。模型有各自的許可證，生成的曲目遵循製作它的模型的許可證：見頁腳的“模型與許可證”。YuE2-3B 對獨立行事的個人免費，包括商用；公司需要向其作者獲取許可證。"
      }
    }
  },
  "footer": {
    "yueNote": "權重為 CC BY-NC 4.0，並附個人創作者許可：獨立行事的人可以發布、出售自己的歌曲並從中獲利，包括客戶委托的作品；公司需要向 YuE2 作者獲取許可證。權重本身不得出售。用可選適配器製作的純音樂僅限非商業用途。",
    "demucsNote": "分軌拆分。代碼為 MIT；其作者表示，預訓練權重的許可證並不明確。"
  },
  "home": {
    "engineLine": "{engine}: {what}",
    "openForm": "開啟表單",
    "openFormTitle": "“建立”頁上的 {engine} 表單；短語和類型會一並帶過去",
    "reuseFailed": "找不到這首曲目的設定。",
    "recentSongs": "最近的歌曲",
    "takes": "{n} 個版本 | {n} 個版本",
    "byNotes": "按音符",
    "byNotesTip": "按給定的音符演唱",
    "takesGroup": "版本",
    "takePlaying": "正在播放",
    "takeFavorite": "已收藏",
    "moreTakes": "另有 {n} 個版本 | 另有 {n} 個版本",
    "fewerTakes": "收起多餘的版本"
  },
  "aceGen": {
    "modeDescribeShort": "描述",
    "modeOwnShort": "歌詞",
    "lengthOwn": "現在是你自己設定的時長：{v}。它在“全部參數”窗口裡用滑桿設定。",
    "manual": {
      "bpm": "速度，BPM"
    },
    "bySimpleLead": "ACE-Step 根據上面的風格建立歌曲時，會自己寫歌詞。如果想先閱讀並修改，就現在讓它寫出來。",
    "bySimpleWrite": "現在寫歌詞",
    "bySimpleOwn": "自己寫",
    "styleHintFull": "用逗號分隔的標籤，或句子，最好用英文：模型作者的所有示例都是英文。"
  },
  "yueGen": {
    "instrumental": {
      "vocalsShort": "人聲",
      "instrumentalShort": "無歌詞"
    },
    "styleNonLatin": "{engine} 能理解英文的風格標籤。如果不確定怎麼命名風格，請點表單標題裡的“用助手寫”，用一句話描述想法：助手會挑選標籤。",
    "manual": {
      "params": {
        "steps": "步數"
      }
    },
    "help": {
      "cot": {
        "lead": "計劃是 YuE2 在發聲之前寫下的東西：旋律，以及隨之而來的和弦。通常表單會根據“旋律”面板裡的兩個問題替你選好：YuE2 自己作曲時是“先想好旋律和和弦”，表單裡有音符時是“按音符裡的和弦演唱”。要自己設定計劃，請用“全部參數”窗口“旋律”組裡的“計劃”一行；它預設是“自動”。“先想好旋律和和弦”這個複選框預設是開啟的。"
      },
      "advanced": {
        "rules": [
          "先管好標籤和歌詞：如果歌“不是那個意思”，問題出在它們身上，而不是這些設定。參數只是打磨結果，不會改變它的性格。",
          "一次只改一個欄位，種子不變——這樣才能聽出這次改動起了什麼作用。換了種子，一切都會變。",
          "多生成幾個版本勝過精細調節：用不同種子生成 3–4 個版本，通常比調一小時數字更有收獲。"
        ]
      }
    }
  },
  "sa3Gen": {
    "examples": {
      "title": "示例描述",
      "hint": "點一下就會把描述放進“風格”；“恢復原來的內容”可以撤銷。",
      "items": {
        "lofi": "學習用的 Lo-fi 嘻哈",
        "synthwave": "夜晚的 Synthwave",
        "ambient": "平靜的氛圍鋪底",
        "drums": "放克鼓循環",
        "orchestra": "史詩般的管弦樂漸強",
        "rain": "窗上的雨",
        "forest": "黎明的森林",
        "door": "沉重的關門聲",
        "whoosh": "快速的嗖聲",
        "coins": "桌上的硬幣"
      }
    },
    "manual": {
      "perVariant": "每個版本一條描述",
      "needTwo": "需要兩個或更多版本"
    },
    "translateHint": "Stable Audio 最能理解英文：助手可以根據你的文字寫出英文提示詞，或者只是翻譯它。",
    "perVariant": "每個版本一條描述",
    "perVariantHint": "每個版本有自己的文字，一次執行生成：在同樣的設定下對兩條描述做 A/B 對比。",
    "variantPrompt": "版本 {n}",
    "needPrompts": "請先描述每個版本。"
  },
  "editor": {
    "dock": {
      "tabs": {
        "roll": "音符",
        "mixer": "調音臺",
        "sfx": "取樣"
      }
    },
    "addTrack": "新增軌道",
    "start": {
      "title": "從哪裡開始？",
      "library": "曲庫裡的曲目",
      "libraryHint": "一首成品歌曲：剪下、混音、拆分成人聲和樂器。",
      "instrumentHint": "旋律、貝斯或和弦：畫出音符，並選擇演奏它們的音色。",
      "drumsHint": "為歌曲配的節奏：把敲擊點放在網格上，由鼓組演奏。",
      "file": "電腦裡的檔案",
      "fileHint": "一首歌、一段錄音或 MIDI。歌曲可以同時拆分為分軌並寫出音符。",
      "drop": "可以把音訊或 MIDI 直接拖放到這裡。歌曲可以同時拆分為分軌並寫出音符。",
      "adding": "正在新增…",
      "notes": "來自“建立”的樂譜",
      "notesHint": "旋律、樂器和和弦各成一條軌道。",
      "notesNone": "適用於你在“建立”頁面寫過音符的情況。現在還沒有。",
      "midiHint": "來自其他程式的音符：每個聲部成為一條軌道。"
    },
    "import": {
      "title": "這個檔案要怎麼處理？",
      "notes": "拆分為分軌並寫出音符",
      "notesHint": "人聲、鼓、貝斯和其餘部分，每個下面都帶著它的音符。可以修改它們，或用別的音色來演奏。",
      "notesEngine": "由 YuE2 寫出音符。如果正在執行別的模型，它會停止。",
      "stems": "拆分為分軌",
      "stemsHint": "四條音訊軌道：人聲、鼓、貝斯和其餘部分。",
      "asIs": "原樣新增",
      "asIsHint": "一條軌道。以後還可以拆分。",
      "asIsOnly": "一條帶有檔案音訊的軌道。",
      "noYue": "寫音符需要 YuE2，但它尚未安裝。",
      "noDemucs": "這需要 Demucs，但它尚未安裝。",
      "progress": "正在匯入“{name}”",
      "step": {
        "add": "檔案",
        "stems": "分軌",
        "notes": "音符"
      },
      "count": "{n}/{total}",
      "now": {
        "add": "正在新增檔案…",
        "stems": "正在拆分為分軌…",
        "starting": "正在啟動 YuE2…",
        "queued": "正在等待顯示卡…",
        "notes": "正在寫音符：{stem}。分軌已經在各自的軌道上，你可以繼續使用。"
      },
      "notesLane": "音符：{name}",
      "stop": "停止",
      "retry": "重試",
      "stopped": "已停止。已完成的部分保留在軌道上。",
      "stoppedAdd": "已停止：檔案沒有新增到軌道上。",
      "busy": "請等“{name}”完成，或先停止它。",
      "stemsFailed": "無法拆分為分軌：{error}",
      "notesFailed": "無法寫出音符（{stems}）：{error}",
      "doneStems": "檔案已拆分為分軌。",
      "doneNotes": "完成：檔案已拆分為分軌，下面帶有 {n} 個音符。音符軌道暫時是靜音的：關閉軌道上的 M 即可聽到。 | 完成：檔案已拆分為分軌，下面帶有 {n} 個音符。音符軌道暫時是靜音的：關閉軌道上的 M 即可聽到。",
      "noNotes": "檔案已拆分為分軌，但沒有在其中聽到音符。"
    },
    "emptyHint": "從曲庫、樂器或鼓中新增一條軌道，或把音訊檔案拖到軌道上",
    "exportedAsNewTrack": "檔案已下載並新增到曲庫。",
    "exportedNoDownload": "已儲存到曲庫（未下載）。",
    "exportedFileOnly": "檔案已下載。",
    "exportToLibrary": "同時新增到曲庫",
    "exportToLibraryTitle": "把 WAV 或 MP3 也作為新曲目儲存到曲庫",
    "exportMissing": "匯出已停止：片段 {names} 的音訊沒有載入。請還原曲目或刪除片段。 | 匯出已停止：片段 {names} 的音訊沒有載入。請還原曲目或刪除片段。",
    "exportSilent": "什麼也聽不到：每個片段或軌道都被靜音了。請取消某處的靜音後重新匯出。",
    "exportUntitled": "未命名",
    "exportNothing": "沒有可匯出的內容：每條軌道都是空的或已靜音。",
    "exportPacking": "正在打包檔案…",
    "soundInTrash": "在資源回收筒中，請在曲庫裡還原",
    "soundInTrashHint": "這個音色所屬的曲庫曲目在資源回收筒中。它仍能播放；請在曲庫中還原該曲目，否則 30 天後它將被永久刪除。",
    "clipMenu": {
      "label": "片段",
      "open": "片段選單",
      "split": "在播放頭處分割",
      "duplicate": "複製",
      "linked": "關聯副本",
      "linkedHint": "編輯其中一個的音符，會改變它的所有副本",
      "linkedTip": "已關聯：編輯其中一個，會改變它的所有副本",
      "unlink": "從現在起單獨編輯",
      "unlinkHint": "這個片段不再跟隨它的副本；音符保持原樣",
      "repeatTip": "重複它的小節：拉長後會再次播放這些小節",
      "repeat": "重複內容",
      "repeatHint": "拉得更長時，片段會一遍又一遍地播放它的小節",
      "openNotes": "開啟樂譜",
      "openBeat": "開啟節奏",
      "delete": "刪除",
      "song": "用這段旋律做一首歌",
      "songHint": "音符會進入“建立”；歌詞和風格在那裡新增",
      "songScope": "取什麼",
      "scopeClip": "這個片段",
      "scopeLane": "整條軌道",
      "withChords": "連同其他軌道的和弦",
      "singYue": "用 YuE2 演唱",
      "singAce": "用 ACE Music 演唱",
      "noEngine": "請在“模型”頁面安裝 YuE2 或 ACE Music，才能演唱旋律。",
      "noNotes": "這個片段裡沒有可演唱的音符。",
      "replaceNotes": "“建立”裡已經有音符了。要替換它們嗎？你可以在那裡把它們放回來。",
      "rollPattern": "這個片段會重複這些小節：在這裡做的改動在每次重複中都會聽到。"
    },
    "confirmLeave": "不儲存就離開嗎？",
    "recovery": {
      "found": "發現了 {time} 的未儲存更改。",
      "restore": "還原",
      "discard": "丟棄"
    },
    "snapTitle": "吸附：片段落在網格上，邊緣會吸附到相鄰的片段。拖動時按住 Alt 可反向操作",
    "snapResolution": "吸附網格步長",
    "snapRes": {
      "auto": "自動",
      "bar": "小節",
      "beat": "拍",
      "1_8": "1/8",
      "1_16": "1/16"
    },
    "rulerSeconds": "秒",
    "rulerBars": "小節",
    "barBeatTitle": "小節和拍 (4/4)",
    "guide": {
      "steps": [
        {
          "title": "新增軌道",
          "text": "“新增軌道”按鈕會開啟一個選單：曲庫裡的軌道（整首或按分軌）、樂器、鼓、音符或 MIDI。電腦裡的檔案可以直接拖放到軌道上。"
        },
        {
          "title": "排列片段",
          "text": "拖動片段，拖動邊緣進行裁剪。刀（C）在點選處切開片段，橡皮（E）刪除你拖過的那一段。淡入淡出從片段邊緣的手柄拉出。"
        },
        {
          "title": "調整速度",
          "text": "BPM 欄位設定工程速度，片段上的 W 按鈕把它適配到該速度。“吸附”把片段放在網格上，“秒 | 小節”開關決定標尺和網格按什麼計數。"
        },
        {
          "title": "混音",
          "text": "軌道音量和聲像，每條軌道和主輸出都有八種效果。“調音臺”按鈕會顯示調音臺。"
        },
        {
          "title": "儲存",
          "text": "“儲存”或 Ctrl+S。如果帶著未儲存的更改離開頁面，編輯器會發出警告，並在這個瀏覽器裡留下一份備份。"
        },
        {
          "title": "匯出",
          "text": "WAV 或 MP3（下載，勾選後還會新增到曲庫），或者分軌加 Reaper 工程或 DAWproject，在你自己的 DAW 裡繼續完成。"
        }
      ],
      "clip": [
        "拖動是移動片段，拖邊緣是裁剪。裁剪時波形不會被壓縮：你看到的就是剩下的音訊。源檔案永遠不會改變。",
        "片段上的按鈕浮在波形上方，懸停或選中片段時顯示；已開啟的按鈕始終可見。M 把片段靜音，S 讓只有它能被聽到，W 讓它適配工程速度，叉號把它刪除。",
        "邊緣手柄用來設定淡入淡出；兩者加起來永遠不會比片段更長。沒有設定時，每個邊緣都有 15 毫秒的微淡化，所以切口不會發出喀噠聲。被切開的片段與下一段緊接的地方沒有淡化，因此切口聽不出來。",
        "走帶欄裡的工具：選擇（V）用於移動和裁剪片段，刀（C）在點選處切開片段，橡皮（E）刪除你拖過的那一段，點選則刪除整個片段。刀和橡皮會吸附到網格和片段邊緣；Esc 回到選擇工具。",
        "S 在播放頭處切開所選片段；沒有選中任何片段時，切開播放頭下的所有片段。Ctrl+D 在片段後面緊接著放一個副本。",
        "片段是半透明的：時間線網格會透過它們顯示出來。"
      ],
      "tempo": [
        "片段的速度在新增時檢測，取其前 30 秒。檢測器很簡單，遇到複雜的素材可能會出錯。",
        "W 把片段拉伸到工程 BPM，而不改變它的音高。",
        "開啟“吸附”後，拖動的片段會落在網格線上，靠近另一個片段時會吸附到它的邊緣；關閉後，片段可自由移動。拖動時按住 Alt 可反向操作。網格步長在“吸附”旁邊選擇：自動（跟隨縮放）、小節、拍、1/8 或 1/16。“秒 | 小節”開關決定標尺按什麼計數（按工程 BPM 的小節和拍，4/4）。",
        "“循環”會重複標尺上的區域：整體移動它，或拖動它的邊緣；開啟“吸附”後，邊緣會落在網格上。同一個區域也是 AI 編曲助手的選區。點選標尺上區域之外的位置可定位。"
      ],
      "save": [
        "工程儲存在這台電腦上；“返回工程列表”會開啟列表。",
        "WAV 和 MP3 通過編輯器播放所用的同一條音訊鏈路離線算繪，然後下載；勾選“同時新增到曲庫”後，還會新增到曲庫。",
        "“分軌 + Reaper (.zip)”：每條軌道從工程起點開始匯出為各自的 WAV，帶有它的音量、聲像和效果，另有一個帶速度的 Reaper 工程。",
        "DAWproject：同樣的一套內容，採用 Bitwig Studio、Studio One 和 Cubase 的開放格式。"
      ],
      "tips": [
        "最快的開始方式：在“曲庫裡的曲目”中點“按分軌”，曲目就會變成四條軌道。",
        "開啟“吸附”，設好 BPM，並把標尺切換到小節：這樣切割和移動都會落在拍子上。",
        "Ctrl+Z 可以撤銷任何操作，包括拆分為分軌和選擇編曲變體。",
        "空間不夠？用“調音臺”按鈕折疊調音臺，或拖動面板的 ⋮⋮ 把手。"
      ],
      "limits": [
        "工程只有通過“儲存”或 Ctrl+S 才會儲存。這個瀏覽器會保留一份未儲存更改的備份，並在下次開啟工程時提供還原。",
        "撤銷最多記住最近 30 步。",
        "速度檢測器很簡單：遇到複雜的素材，請用耳朵核對 BPM。",
        "DAWproject 檔案遵循格式規範，但沒有在每一款 DAW 裡試過。"
      ]
    },
    "hotkeys": {
      "keys": [
        {
          "keys": "Space",
          "action": "播放和暫停"
        },
        {
          "keys": "S",
          "action": "在播放頭處切開所選片段；沒有選中任何片段時，切開它下面的所有片段"
        },
        {
          "keys": "V / C / E",
          "action": "工具：選擇、刀、橡皮"
        },
        {
          "keys": "Del / Backspace",
          "action": "刪除所選片段"
        },
        {
          "keys": "Ctrl+D",
          "action": "複製所選片段"
        },
        {
          "keys": "Ctrl+Shift+D",
          "action": "所選片段的關聯副本：它們的音符保持為同一份"
        },
        {
          "keys": "Ctrl+Z",
          "action": "撤銷，最多 30 步"
        },
        {
          "keys": "Ctrl+Y / Ctrl+Shift+Z",
          "action": "重做"
        },
        {
          "keys": "Ctrl+S",
          "action": "儲存工程"
        },
        {
          "keys": "Esc",
          "action": "取消選擇並回到選擇工具"
        },
        {
          "keys": "← →",
          "action": "播放頭移動一個網格步長，按 Shift 移動四個"
        },
        {
          "keys": "Home / End",
          "action": "到開頭或結尾"
        },
        {
          "keys": "+ / −",
          "action": "縮放"
        },
        {
          "keys": "?",
          "action": "這張表"
        },
        {
          "keys": "Tab",
          "action": "下一個片段、軌道或手柄"
        }
      ],
      "clipKeys": [
        {
          "keys": "← →",
          "action": "按網格步長或 0.1 秒移動；按住 Alt 為 0.01 秒"
        },
        {
          "keys": "Shift+← →",
          "action": "縮短或加長片段"
        },
        {
          "keys": "Enter, ↑ ↓, ← →",
          "action": "進入片段：它的按鈕、淡入淡出和裁剪（Esc 退出）"
        },
        {
          "keys": "Tab, ← →",
          "action": "移動循環邊緣"
        }
      ],
      "mouse": [
        {
          "keys": "Ctrl+滾輪",
          "action": "縮放"
        },
        {
          "keys": "Alt+滾輪",
          "action": "軌道高度"
        },
        {
          "keys": "用刀點選",
          "action": "在那個位置切開片段"
        },
        {
          "keys": "用橡皮拖動",
          "action": "刪除片段的那一段；點選則刪除整個片段"
        },
        {
          "keys": "Alt+拖動",
          "action": "片段、邊緣或循環：與吸附相反的效果"
        },
        {
          "keys": "Shift+拖動",
          "action": "滾動時間線；滑鼠中鍵也可以"
        },
        {
          "keys": "點選標尺",
          "action": "定位（在循環區域之外）"
        },
        {
          "keys": "把檔案拖到軌道上",
          "action": "在那個位置從你的電腦新增一個片段"
        }
      ]
    }
  },
  "timeline": {
    "clipKeys": "方向鍵移動它。Enter：它的按鈕和手柄（上下鍵在它們之間切換，Esc 退出）。Shift+F10：它的選單。",
    "trackColor": "軌道顏色：{color}。點選更改",
    "trackColorTitle": "軌道顏色",
    "colors": {
      "purple": "紫色",
      "blue": "藍色",
      "cyan": "青色",
      "emerald": "翠綠",
      "green": "綠色",
      "yellow": "黃色",
      "orange": "橙色",
      "red": "紅色",
      "pink": "粉色",
      "slate": "石板灰"
    },
    "volume": "音量",
    "warpClip": "適配工程速度",
    "warpClipBpm": "適配工程速度（片段速度：{bpm} BPM）"
  },
  "library": {
    "title": "曲庫裡的曲目",
    "filterAllTip": "歌曲和曲目；AI 變體和取樣有各自的標籤頁",
    "filters": {
      "all": "曲目"
    }
  },
  "create": {
    "startAndCreateByNotes": "啟動 {name}，按音符建立",
    "assistant": {
      "open": "用助手寫",
      "openShort": "助手",
      "title": "助手",
      "subtitle": "把歌詞和風格寫進 {engine} 表單",
      "subtitleStyle": "把風格寫進 {engine} 表單",
      "idea": "想法",
      "placeholder": {
        "song": "例如：雨夜城市的 synth-pop",
        "music": "例如：雨天傍晚學習用的溫暖 lo-fi"
      },
      "what": "寫什麼",
      "field": {
        "style": "風格",
        "lyrics": "歌詞",
        "tempo": "速度和調"
      },
      "keepHint": "沒勾選的內容保持表單裡原樣。",
      "gpu": "{model} 在顯示卡上寫：期間會卸載 {engine}。",
      "noun": {
        "style": "風格",
        "description": "描述",
        "lyrics": "歌詞",
        "tempo": "速度和調"
      },
      "and": "和",
      "replaceOne": {
        "style": "表單裡已經有風格：它會被替換。",
        "description": "表單裡已經有描述：它會被替換。",
        "lyrics": "表單裡已經有歌詞：它們會被替換。",
        "tempo": "表單裡已經有速度和調：它們會被替換。"
      },
      "replaceMany": "表單裡已經有{list}：它們會被替換。",
      "replaceUndo": "一個按鈕就能把它們放回來。",
      "enter": "寫入",
      "cancel": "取消",
      "write": "寫入表單",
      "replace": "替換表單中的內容",
      "close": "關閉",
      "needIdea": "請先寫下想法",
      "needField": "請勾選要寫的內容",
      "busy": "助手正在寫入 {engine} 表單。請等它完成或停止它。",
      "missingLead": "助手根據一句話寫出歌詞和風格。它需要自己的模型（{size} 起），只需下載一次。",
      "missingHint": "在此之前，請自己填寫表單。",
      "missingHintExamples": "在此之前，請自己填寫表單，或選一個示例。",
      "download": "到“模型”頁下載",
      "stage": {
        "unloading": "正在卸載引擎…",
        "starting": "正在啟動…",
        "queued": "排隊中…",
        "loading": "正在載入模型…",
        "classifying": "正在讀取想法…",
        "writing": "正在寫提示詞",
        "retrying": "正在重新寫",
        "done": "完成"
      },
      "stagePct": "{stage}, {pct}%",
      "stop": "停止",
      "stopping": "正在停止…",
      "progress": "助手正在寫入表單",
      "filled": "助手已填好{list}",
      "preset": "表單被預設“{name}”更改了",
      "failed": "助手無法寫出：{error}",
      "openAgain": "重新開啟",
      "dismiss": "關閉"
    },
    "rail": {
      "ace_step": "Step",
      "stable_audio": "Stable",
      "ace_music": "Music"
    },
    "emptyHint": "每次執行是一行版本。下一批生成時，你可以先聽。",
    "takesRail": {
      "waiting": "等待中：{n}"
    },
    "phone": {
      "tabs": "歌曲和會話",
      "song": "歌曲",
      "session": "會話 {n}",
      "engine": "引擎"
    },
    "notes": {
      "byChords": "來自音符的和弦",
      "byChordsTip": "這些音符裡沒有該樂器的旋律，所以只有和弦、速度和調進入了這個版本"
    },
    "takeMenu": "版本 {n} 的操作"
  },
  "libraryPage": {
    "yueLicence": "YuE2：對個人創作者免費，包括商用",
    "yueLicenceHint": "獨立行事的人可以發布、出售 YuE2 的歌曲並從中獲利；公司需要向 YuE2 作者獲取許可證。用適配器製作的純音樂僅限非商業用途。詳情見：模型與許可證。"
  },
  "sheet": {
    "inspector": "設定",
    "inspHide": "隱藏",
    "inspHideTip": "隱藏設定",
    "inspShow": "設定",
    "inspShowTip": "顯示全部設定",
    "changedN": "已更改：{n}",
    "changedTip": "已更改的設定也會一並發送：開啟精細調節",
    "done": "完成",
    "newSong": "新歌",
    "soundEdit": "{label}：編輯，{n} 個標籤",
    "soundFold": "{label}：折疊",
    "style": "風格",
    "styleEdit": "{label}：編輯",
    "styleHint": {
      "yue2": "用逗號分隔的標籤 · 用英文，先寫歌曲的語言",
      "ace_step": "標籤或句子 · 用英文",
      "ace_step_simple": "用一句話描述歌曲 · 任何語言",
      "ace_music": "用短語描述 · 用英文",
      "stable_audio": "用短語描述 · 英文效果最好"
    },
    "styleKept": "按原樣保留",
    "melody": "旋律",
    "length": "時長",
    "params": "參數",
    "fine": "精細調節",
    "quality": "質量",
    "seed": "種子",
    "tempo": "速度",
    "steps": "步數",
    "model": "模型",
    "byEngine": "由 {engine} 來寫",
    "was": "原來是 {v}",
    "less": "{name}：減少",
    "more": "{name}：增加",
    "preset": "預設",
    "modelSub": "精度和步數",
    "after": "歌曲之後",
    "sections": "段落",
    "rangeHint": "根據你之前的歌曲估算：一行大約需要多少秒",
    "byEngineMelody": "由 {engine} 來寫旋律",
    "drawInNotes": "在“樂譜”裡畫出來",
    "changedLines": "文字在寫音符之後改動了（{n} 行）：新詞會放到原來的旋律上，而且它們沒有音符條。",
    "lineNotes": "“{line}”這一行的旋律：在“樂譜”中開啟",
    "withMelody": "帶旋律",
    "textOnly": "僅文字",
    "melodyView": "詞旁邊的旋律",
    "byDefault": "預設值",
    "description": "描述",
    "start": {
      "title": "從哪裡開始",
      "lead": "還沒有歌詞？用一句話描述歌曲，助手來寫歌詞和風格。",
      "describe": "描述想法",
      "verseShort": "主歌",
      "chorus": "副歌",
      "examples": [
        "給女兒的搖籃曲，安靜的吉他",
        "關於群山的搖滾頌歌，男聲",
        "雨夜城市的 synth-pop"
      ],
      "example": "示例",
      "paste": "貼上你的文字",
      "verse": "從一段主歌開始"
    }
  },
  "formMode": {
    "groups": {
      "sound": "音色",
      "melodyLength": "旋律和時長",
      "modelLength": "模型和時長"
    },
    "params": {
      "title": "參數",
      "changed": "已更改：{n}",
      "resetAll": "全部重置",
      "random": "隨機",
      "stepsTitle": "解碼步數：越多越乾淨，但越慢",
      "main": "主要"
    },
    "ownHint": "這些值是在設定裡手動改過的。"
  },
  "score": {
    "chords": {
      "singLockedTip": "計劃在表單中手動設定：在“全部參數”窗口的“計劃”一行。想讓這個複選框來決定，請在那裡把它改回“自動”。"
    },
    "workspace": {
      "close": "關閉樂譜",
      "closeTip": "關閉樂譜；它們仍留在表單裡"
    }
  },
  "aiPart": {
    "noModelShort": "聲部需要 ACE-Step 的 base 模型（turbo 不能新增聲部）。請在“模型”頁下載，然後重啟 ACE-Step。",
    "openModels": "開啟模型頁",
    "why": {
      "engine": "請先啟動 {engine}（見上方）。",
      "starting": "{engine} 正在啟動…",
      "model": "這一類還沒有下載模型。"
    },
    "lyricsHelp": {
      "tips": [
        "“人聲語言”設為“自動”時按字母判斷：西裡爾字母按俄語演唱（有 і、ї、є 或 ґ 時按烏克蘭語），拉丁字母按英語。西班牙語、德語等其他語言請手動選擇語言。",
        "讓文字的量與時長相稱：2 分鐘大約是兩段主歌加兩段副歌，15 秒的範圍則是幾行。詞太多、時間太短，就會擠成一團。",
        "和聲：只寫和聲歌手唱的內容，例如副歌的鉤子句或對主唱的回聲，而不是整段主唱的詞。",
        "重繪、續寫和翻唱：寫出應該在該範圍裡唱的詞。如果那裡沒有人聲，就讓這個欄位留空。",
        "每次都用同樣的副歌詞，有助於模型保持同樣的副歌旋律。",
        "6 到 10 個音節的短行比長行更能可預測地貼合旋律。"
      ]
    }
  },
  "notInstalled": {
    "stableAudio": {
      "text": "Stable Audio 3 製作純音樂和音效，並為編輯器的重繪、續寫和翻唱提供動力。編輯器的取樣器需要它的 medium 模型，才能製作你自己的樂器、鼓組和循環。這需要兩步：先安裝引擎，再下載模型；三個主要模型需要登入 Hugging Face。"
    }
  },
  "idea": {
    "guide": {
      "writer": [
        "提示詞助手是本地語言模型 Qwen3.5。它緊扣想法，並用想法的語言或你選的語言寫歌詞。它的模型在“模型”頁下載。",
        "對於 ACE-Step，引擎執行時，ACE-Step 自己的語言模型也可以寫提示詞。它更快，通常 5–20 秒，但更常偏離想法。",
        "歌詞語言預設根據想法的文字判斷；你可以在“更多”裡選擇它，以及由誰來寫提示詞。在“建立”頁面，它在助手窗口裡。"
      ],
      "after": [
        "“另一個版本”會根據同一個想法重新寫一遍提示詞。",
        "“在表單中開啟”會把提示詞連同所有設定放進“建立”頁面中引擎的表單。",
        "離開頁面或重新整理時，想法和提示詞會保留。點“生成”之後，它們會被清空，以便寫下一個想法；“重置”可手動清空。",
        "在“建立”頁面，同樣的想法會進入助手窗口（YuE2 和 ACE Music 表單標題裡的“用助手寫”按鈕，以及 ACE-Step“自己的歌詞”裡的同名按鈕）：勾選要寫的內容，“寫入表單”會直接把它放進表單，“恢復原來的內容”可以還原表單。表單本身要求填寫描述的地方（ACE-Step 的“根據描述”、Stable Audio），✦ 按鈕位於欄位的角落，會根據其中的內容來寫。"
      ]
    }
  },
  "models": {
    "parts": {
      "yue2-instrumental": {
        "text": "讓 YuE2 製作純音樂，即沒有人聲的歌曲。這是 Mothersuperior 的 LoRA，採用 CC BY-NC 4.0；其模型卡只允許非商業用途。"
      }
    }
  },
  "aceMusic": {
    "stylePlaceholder": "用英文，例如 female vocal, warm synth pop, 110 bpm, dreamy",
    "lyricsEmptyHint": "沒有詞就是純音樂。",
    "chordsOnlyNotice": "沒有詞時，由樂器承擔旋律，而這些音符裡沒有它的聲部：只有和弦會進入這個版本。",
    "examples": {
      "short": "示例"
    },
    "autoModel": "自動",
    "metre": "拍號"
  },
  "notesHelp": {
    "openTipAce": "通俗地講：如何畫出旋律，以及 ACE Music 如何演唱它",
    "sections": {
      "what": {
        "expertIntro": "在這些複選框背後是“旋律計劃”。你也可以手動選擇它：“全部參數”窗口裡的“計劃”一行。它預設是“自動”，由複選框來選擇計劃。手動選擇的計劃優先：複選框仍在原處，但在你把這一行改回“自動”之前無法更改。當前的計劃在表格裡有標記。"
      }
    },
    "sectionsAce": {
      "what": {
        "title": "什麼是音符，以及 ACE Music 為什麼需要它們",
        "p": [
          "音符是用條形畫出的歌曲旋律：唱哪個音、何時開始、持續多久。你不需要會讀譜——只要聽得出哪個音高、哪個音低就夠了。",
          "<b>沒有音符時</b>，ACE Music 自己編旋律。它先寫出歌曲的計劃：速度、調、拍號和時長。勾選“先寫樂譜”後，它接著寫音符，然後才是音樂。每個版本都不一樣。",
          "<b>有音符時</b>，ACE Music 不會自己寫音符：它採用你的音符，並據此製作音樂。速度、調和拍號取自音符，表單也據此計算版本的時長。我們還沒有測量模型貼合每個音符的程度：多生成兩三個版本，挑最好的。",
          "在表單裡，音符以 ABC 文字儲存——同樣的音符用字母寫出來。編輯器會替你寫好；你不必去動它。"
        ],
        "choiceTitle": "ACE Music 表單裡的旋律",
        "choice": [
          "<b>“ACE Music 自己編”</b>——模型自己編旋律。選擇“先寫樂譜”時，它先寫音符，再按音符演唱：更慢，但音符會隨版本儲存，並可在這裡開啟。",
          "<b>“ACE Music 來寫，我來改”</b>——只寫音符，沒有音訊。它們在這裡開啟：試聽、修改，然後點“根據音符建立”。空白“樂譜”界面上的“寫音符”也是同樣的作用。",
          "<b>“我的”</b>——歌曲按這裡的音符演唱：畫出來的、匯入的、模型寫的，或取自某個版本的。",
          "<b>“曲目翻唱”</b>——用另一種風格，沿用某首曲目的旋律和和弦做一首歌。沒有音符的曲目會先被寫出音符。",
          "ACE Music 沒有“按音符裡的和弦演唱”這個複選框：它採用完整的音符，旋律和和弦都在內。"
        ]
      },
      "lanes": {
        "p": [
          "音符有兩條通道。<b>人聲</b>（紫粉色音符）是歌手唱的。<b>樂器</b>（青綠色）是樂器的一條旋律線：前奏、間奏、結尾。",
          "鉛筆寫入當前通道——點另一條即可切換。“靜音”和“僅此通道”只改變你在這裡聽到的內容；不影響歌曲。",
          "<b>為什麼歌手演唱時樂器通常是靜默的。</b>這是 ACE Music 自己寫音符的方式：在它的樂譜裡，樂器幾乎總是在沒有人聲的地方演奏。檢查會指出兩者同時發聲的小節。這是提示，不是錯誤。",
          "鼓、貝斯和伴奏不需要畫：ACE Music 會根據風格和和弦自己演奏。"
        ],
        "voice": [
          "人聲通道上的男聲/女聲開關為歌手設定舒適的音域。超出音域的音符帶紅色輪廓，檢查會提議把它們拉回來。如果風格寫的是 female 或 female vocals，開關會自動設定。",
          "<b>這些音域也適合 ACE Music。</b>在它自己寫的音符裡，幾乎所有人聲音符都落在範圍內：男聲 100 個裡有 95 個，女聲 100 個裡有 98 個。",
          "匯入 MIDI 時，“讓八度配合人聲”會以整個八度為單位，把人聲聲部移到這個範圍內。"
        ]
      },
      "key": {
        "tempo": [
          "<b>速度</b>是每分鐘的拍數 (BPM)。70–90 是平靜，95–120 是中速，130 及以上是快。ACE Music 從音符中取得速度，並寫進歌曲的計劃。",
          "<b>拍號</b>是每小節有幾拍。幾乎所有流行和搖滾都是 4/4，華爾茲是 3/4，6/8 有搖擺感，適合抒情歌曲。拿不準？就保持 4/4。",
          "<b>時長</b>是歌曲有多少小節。ACE Music 表單根據音符計算版本的時長，並為結尾多加幾秒。ACE Music 不會寫超過 10 分鐘的歌曲。"
        ]
      },
      "chords": {
        "p": [
          "<b>和弦</b>是幾個音一起彈奏。伴奏以它為基礎：吉他、鍵盤、貝斯。和弦排成一行，位於音符上方，通常每小節一個。",
          "點選某一小節的和弦（或這一行的空白處）可選另一個。<b>合適的</b>排在最前：你所在調的和弦。下面是“小調常用”或“大調常用”，以及供嘗試的“更多”。“試聽”播放和弦，“一小節兩個”把小節分成兩個和弦。",
          "不知道選什麼？就保留“從頭畫起”放進去的：一個久經考驗的四和弦進行。",
          "<b>給音樂人</b>——網格下方的開關會在和弦處顯示羅馬數字（I、IV、V、vi…）：和弦在調中的級數。這是給懂樂理的人用的；別人不需要它。"
        ],
        "singNote": "ACE Music 採用完整的音符，包括和弦：它沒有“按音符裡的和弦演唱”這個複選框。在它自己寫的音符裡，每個小節也都放一個和弦。"
      },
      "parts": {
        "p": [
          "一首歌由多個部分組成：前奏、主歌、前副歌、副歌、橋段、間奏、尾奏。在編輯器裡，它們是小節上方的彩色帶。",
          "這些部分與歌詞裡的標籤相對應：[Verse] 是主歌，[Chorus] 是副歌，[Bridge] 是橋段，依此類推。ACE Music 拿到的歌詞與音符是分開的，它會自己把各行鋪到音符上。音符裡的各個部分幫助你看出每部分的小節夠不夠，檢查還會把它們與歌詞的標籤對照。",
          "點選一個部分會開啟它的選單：類型、名稱、“重複此段落”（一秒鐘就多出第二段副歌）、“在其後新增段落”、“顯示整個段落”、“連同小節一起刪除”。部分的邊緣可以拖動。",
          "<b>“依歌詞標記段落”。</b>匯入 MIDI 之後通常沒有這些部分。如果歌詞裡有標籤，編輯器會提供一個按鈕，按它們標記音符：小節會按歌詞標籤的順序劃分。"
        ],
        "tip": "ACE Music 的音符裡通常是：前奏和橋段 4–16 小節，主歌和副歌 8–16 小節。"
      },
      "start": {
        "ways": [
          {
            "title": "從頭畫起",
            "text": "選好調、速度和拍號，編輯器就會根據歌詞搭好框架：按 [Verse] 和 [Chorus] 標籤劃分部分，配上合適的小節數和佔位和弦。剩下的只是用鉛筆畫出人聲旋律。旋律已經在腦海裡時，這是最好的辦法。"
          },
          {
            "title": "從一首歌…",
            "text": "選一個音訊檔案，SheetSage2 會轉錄它的旋律、和弦和各部分。需要一兩分鐘。需要安裝 YuE2：SheetSage2 在其中執行。對人聲清晰、沒有合唱或噪聲的曲目效果最好。"
          },
          {
            "title": "匯入 MIDI",
            "text": "把 DAW、記譜軟體或網站上的 .mid 檔案拖進來。在選擇器裡挑選哪個聲部成為人聲、哪個成為樂器；鼓和其餘的會被丟棄，和弦取最高音。“讓八度配合人聲”會把旋律移到人聲音域內。速度欄位：轉錄檔案常以 120 BPM 儲存，盡管歌曲更快或更慢——填入真實速度，音符就會落在它們發聲的位置。"
          }
        ],
        "sparse": "在它自己寫的音符裡，ACE Music 大約每個音節寫一個音符。如果 MIDI 轉錄的音符比歌詞的音節少得多（自動轉錄常常如此），詞就不夠音符用。檢查會就此發出警告。請在鋼琴捲簾或“按歌詞”檢視裡補全旋律——或者用“從一首歌…”取得音符。",
        "also": [
          "<b>彈鋼琴</b>——用螢幕鍵盤或 MIDI 鍵盤：音符從游標處依次寫入。",
          "<b>貼上 ABC</b>——如果旋律已經以 ABC 形式存在（“匯入”選單）。",
          "<b>讓 ACE Music 來寫</b>——空白“樂譜”界面上的“寫音符”：模型根據表單裡的歌詞和風格只寫音符，不生成音訊。",
          "<b>版本的音符</b>——帶音符的 ACE Music 版本有“開啟樂譜”：它們以只讀方式開啟。“依這些音符演唱”會把它們帶進表單。“從第 N 小節重做”會生成新版本：該小節之前的音符保留，模型重寫其餘部分。"
        ]
      },
      "checks": {
        "toc": "ACE Music 的檢查",
        "title": "ACE Music 的檢查",
        "rows": [
          {
            "check": "沒有調或速度；ACE Music 不會從音符裡取得…",
            "means": "ACE Music 從音符的頭部資訊中取得調、拍號和速度。它只把調讀作大調或小調，把拍號讀作數字 (4/4)，把速度讀作 Q:1/4=95 這樣的形式。",
            "fix": "在頂部的小標籤上選好調和速度：編輯器會把它們寫成正確的形式。"
          },
          {
            "check": "沒有和弦的小節",
            "means": "在它自己寫的音符裡，ACE Music 每個小節都放一個和弦。",
            "fix": "放心點“修復”：前一個和弦會延續到空的小節裡。"
          },
          {
            "check": "人聲沒有音符",
            "means": "沒有人聲的旋律。",
            "fix": "用鉛筆畫出旋律，或者用某個快速開始的方式。"
          },
          {
            "check": "音符比歌詞的音節少",
            "means": "在它自己寫的音符裡，ACE Music 大約每個音節寫一個音符，而這裡的詞不夠音符用。",
            "fix": "補全音符（在“按歌詞”檢視裡點“新增”按鈕），或者用“從一首歌…”。"
          },
          {
            "check": "音符高於或低於人聲音域",
            "means": "歌手唱起來很吃力。在 ACE Music 自己的音符裡，幾乎所有人聲音符都落在這個範圍內。",
            "fix": "先確認選對了聲音，男聲還是女聲。然後點“修復”：旋律會以八度為單位移入音域。"
          },
          {
            "check": "段落與歌詞不匹配",
            "means": "提示：音符裡的部分比歌詞的標籤多或少。ACE Music 會自己鋪各行，但某個部分可能小節不夠。",
            "fix": "“修復”會在末尾補上缺少的部分——然後檢查順序。多餘的部分請自己刪除，或調整歌詞裡的標籤。"
          },
          {
            "check": "樂器與人聲同時演奏",
            "means": "提示，不是錯誤：在它自己寫的音符裡，ACE Music 很少讓樂器在人聲之上演奏。",
            "fix": "如果是有意為之，就什麼也不用做。否則請擦掉這些小節裡樂器的音符。"
          },
          {
            "check": "按音符算，歌曲超過 10 分鐘",
            "means": "ACE Music 最多寫 600 秒的歌曲：超出的部分聽不到。",
            "fix": "縮短歌曲：刪除小節或某個重複的部分。"
          }
        ]
      },
      "recipes": {
        "items": [
          {
            "title": "我想讓副歌更高",
            "steps": [
              "顯示副歌：點選“副歌”部分 → “顯示整個段落”。",
              "用“選擇”，在人聲通道裡圍著副歌的音符拖出一個框。",
              "按 ↑：每按一次升高一個半音。3–5 個半音就能明顯聽出來；Shift + ↑ 升高一個八度。",
              "或者在“按歌詞”檢視裡：每一行副歌旁的“整行升高一個音階級”按鈕。",
              "看看檢查：音符不應超出人聲音域。"
            ]
          },
          {
            "title": "歌曲沒有跟隨音符",
            "steps": [
              "檢查表單裡的“旋律”選項：應該是“我的”，而不是“ACE Music 自己編”。",
              "開啟檢查。常見原因是“音符比音節少”和“段落與歌詞不匹配”。",
              "一個音節一個音符：在“按歌詞”檢視裡，每一行的計數應當一致。",
              "多生成 2–3 個版本：模型仍會稍微即興發揮，通常有一個版本更接近。"
            ]
          },
          {
            "title": "旋律很平淡",
            "steps": [
              "把副歌比主歌抬高 3–5 個半音——這會讓它“飛起來”。",
              "長短音交錯：幾個短音，然後在行尾放一個長音。",
              "加一個跳進：在最重要的詞上，讓一個音明顯高於相鄰的音。",
              "用 Ctrl+C 和 Ctrl+V 重複一個好的樂句。重複讓旋律更抓耳。",
              "讓一行結束在調內的某個音上（高亮的那一行）——樂句聽起來就完整了。"
            ]
          },
          {
            "title": "詞放不進去",
            "steps": [
              "開啟“按歌詞”：太擠的行會顯示“缺音符”。",
              "點“新增”——最長的音符會被拆開。",
              "或者用剪下工具 (C) 自己拆開長音符。",
              "如果這一行仍然太擠，給它更多空間：拖動該部分的邊緣，或用“在其後新增段落”。或者縮短歌詞行。"
            ]
          },
          {
            "title": "我想要另一首歌的旋律",
            "steps": [
              "有音訊檔案——“從一首歌…”：SheetSage2 會轉錄旋律和和弦。",
              "有 MIDI——“匯入 MIDI”：把人聲聲部選為人聲，開啟“讓八度配合人聲”，並填入歌曲的真實速度。",
              "已經是一個版本——在該版本上點“開啟樂譜”，然後點“依這些音符演唱”。",
              "或者在表單裡選“曲目翻唱”：新歌會沿用這首曲目的旋律和和弦。",
              "匯入之後：“依歌詞標記段落”，然後看檢查。",
              "你的詞很可能與原曲的落點不同——在“按歌詞”檢視裡調整它們。"
            ]
          }
        ]
      },
      "faq": {
        "items": [
          {
            "q": "我需要會讀譜嗎？",
            "a": "不需要。聽得出“高——低”和“長——短”就夠了。開啟“音階”，就不會有錯音。"
          },
          {
            "q": "音符儲存在哪裡嗎？",
            "a": "儲存了，它們就是表單的音符：每次更改都直接進入表單，Ctrl+Z 可以撤銷。不需要單獨儲存——點“根據音符建立”，ACE Music 就會採用它們。"
          },
          {
            "q": "歌曲會有多長？",
            "a": "與它的小節數一樣長，再加結尾的幾秒。速度 95、4/4 拍時，一小節約 2.5 秒：16 小節約 40 秒，64 小節約 2.7 分鐘。ACE Music 最多寫 10 分鐘。"
          },
          {
            "q": "為什麼 ACE Music 沒有完全按我的音符演唱？",
            "a": "模型會跟隨音符，但它不是合成器：它可能裝飾旋律，或把某個音節挪動一點。如果差別很大，請看“歌曲沒有跟隨音符”這個方案。"
          },
          {
            "q": "我需要畫鼓和貝斯嗎？",
            "a": "不需要。只需要人聲，如果願意，再加前奏和間奏裡的一條樂器旋律線。其餘的 ACE Music 會根據風格演奏。"
          },
          {
            "q": "側面板裡的 ABC 文字是什麼？",
            "a": "就是用字母寫出的同樣的音符——ACE Music 收到的正是它。它自己寫的音符也是同樣的形式。編輯器會自己寫它；只有懂這種格式時才手動編輯。"
          },
          {
            "q": "不生成歌曲怎麼試聽？",
            "a": "“播放”（空格鍵）用鋼琴彈出這些音符。“節拍器”在每一拍發出喀噠聲，“循環”重複標記的小節。"
          },
          {
            "q": "能取用已完成版本的音符嗎？",
            "a": "可以：在版本上點“開啟樂譜”會以只讀方式開啟。“依這些音符演唱”會把它們帶進表單，ACE Music 的版本還有“從第 N 小節重做”。"
          }
        ]
      }
    }
  },
  "notesHead": {
    "createTip": "為下一個版本開啟音符並開始生成：{engine} 會按表單裡的風格和歌詞演唱它們"
  },
  "notesWrite": {
    "unreachable": "無法寫出音符：{engine} 沒有響應。請確認引擎正在執行（右上角的按鈕），然後重試。",
    "failed": "無法寫出音符。",
    "retry": "請重試；如果再次失敗，請重啟引擎。"
  },
  "notesAside": {
    "byCreate": "樂譜已擱置：由 {engine} 來寫旋律"
  }
}
