// Machine-translated (zh-TW). Short interface strings added with the Notes / Score editor work.
export default {
  "create": {
    "menu": {
      "groups": {
        "notes": "這一版的音符"
      },
      "reuseTip": "這一版的歌詞、風格和設定回到表單；只有它是依音符唱出來的，音符才會回來（「放回」可復原）",
      "viewNotes": "查看音符",
      "viewNotesTip": "在「音符」中以唯讀方式查看這一版的音符：試聽並比較",
      "singNotes": "依這些音符演唱",
      "singNotesTip": "這一版的歌詞和風格進入表單，音符進入表單的卡片",
      "singNotesWith": "用 {engine} 依這些音符演唱",
      "downloadNotes": "下載音符",
      "notesBy": {
        "own": "依你的音符",
        "yue": "由 YuE2 編寫",
        "ace": "由 ACE Music 編寫"
      },
      "midi": "將聲音辨識為 MIDI",
      "midiHint": "來自這一版的聲音，而非它的音符"
    },
    "notes": {
      "byYueTip": "YuE2 為這一版寫了音符；其選單中的「查看音符」可以顯示它們",
      "byTake": "依音符 · 來自第 {n} 版",
      "byTakeAny": "依某一版的音符",
      "byTrack": "依音符 ·「{title}」",
      "byAce": "ACE Music 的音符"
    }
  },
  "libraryPage": {
    "score": {
      "open": "查看音符"
    }
  },
  "score": {
    "chips": {
      "tempoHintAce": "歌曲以此速度播放；ACE Music 從音符中讀取。",
      "usualAce": "ACE Music 的音符中常見",
      "usualIntroBarsAce": "4–16 小節",
      "meterFrom": "從第 {n} 小節起 {meter}",
      "meterChanges": "拍號在歌曲中途變化：{list}。在這裡選擇會設定整首歌；若只從某一小節起更改，請右鍵點擊小節尺標。",
      "meterFromHint": "整首歌的拍號。若只從某一小節起更改，請右鍵點擊小節尺標。",
      "other": "其他",
      "otherTitle": "另一種調式",
      "modes": {
        "major": "大調",
        "minor": "小調",
        "dorian": "多利亞",
        "phrygian": "弗里幾亞",
        "lydian": "利底亞",
        "mixolydian": "混合利底亞",
        "locrian": "洛克利亞"
      },
      "modeHints": {
        "dorian": "第 6 級升高的小調：爵士、放克、凱爾特",
        "phrygian": "第 2 級降低的小調：西班牙風、黑暗金屬",
        "lydian": "第 4 級升高的大調：夢幻、電影感",
        "mixolydian": "第 7 級降低的大調：搖滾、藍調、民謠",
        "locrian": "第 2 和第 5 級降低的小調：緊張、罕見"
      }
    },
    "tools": {
      "snap": "音階",
      "triplet": "三連音",
      "triplets": "三連音",
      "tripletMark": "T",
      "tripletTip": "兩個音的時值內三個音"
    },
    "grid": {
      "keysHelp": "工具：V 選取，B 鉛筆，E 橡皮擦，C 分割。方向鍵移動所選音符（上下依音階級數，Ctrl：半音，Shift：一個八度或一小節），Q 對齊格線，G 開關格線吸附，K 音階，Delete 刪除，Ctrl+D 複製，Ctrl+A 選取該聲部，Ctrl+Z 復原，空白鍵播放。"
    },
    "chords": {
      "hintAce": "{key} 的三和弦"
    },
    "checks": {
      "titleFor": "{engine} 檢查",
      "ace": {
        "basicsUnread": "ACE Music 不會從音符中讀取：{list}",
        "basicsUnreadSub": "它讀取調（調式依其大調或小調計），數字形式的拍號（4/4）以及類似 Q:1/4=95 的速度",
        "unread": {
          "key": "調",
          "meter": "拍號",
          "tempo": "速度"
        },
        "chordsWarnSub": "在它自己寫的音符中，ACE Music 每小節放一個和弦",
        "emptyVocalSub": "人聲沒有旋律：用鉛筆畫一個，或「從歌曲…」取得一個",
        "sparseVocal": "音符比歌詞的音節少",
        "sparseVocalSub": "{notes} 個音符，{syllables} 個音節。在它自己寫的音符中，ACE Music 大約每個音節寫一個音符：請畫出其餘旋律，或使用「從歌曲…」",
        "insOkSub": "在它自己寫的音符中，ACE Music 很少讓樂器蓋過人聲演奏",
        "sectionsSub": "ACE Music 單獨讀取歌詞，不依賴音符，並自行分配歌詞行",
        "lengthOk": "歌曲長度合適",
        "lengthSub": "依音符算為 {time}；ACE Music 最多寫 10 分鐘",
        "lengthWarn": "依音符算，歌曲超過 10 分鐘：{time}",
        "lengthWarnSub": "ACE Music 最多寫 {limit} 秒——結尾將聽不到",
        "keyAsPlain": "ACE Music 得到 {key}"
      }
    },
    "midi": {
      "leadAce": "ACE Music 用兩個聲部寫音符：人聲和樂器",
      "fitOctaveHintAce": "整個人聲聲部會以整八度移到所選聲音的音域內。"
    },
    "empty": {
      "writeTitleAce": "讓 ACE Music 來寫",
      "writeLeadAce": "根據表單中的歌詞和風格：只有音符，沒有音訊。先試聽並修改，然後再演唱。",
      "writeOffAce": "未安裝 ACE Music：可在「模型」頁面安裝。"
    },
    "rollUi": {
      "follow": "跟隨：隨播放捲動",
      "metronome": "節拍器：每拍一聲點擊",
      "zoomOut": "縮小 · Ctrl + 滾輪",
      "zoomIn": "放大 · Ctrl + 滾輪",
      "fit": "整首歌：符合寬度",
      "keys": "按鍵與手勢",
      "mute": "靜音「{voice}」",
      "solo": "只聽「{voice}」· 其餘靜音",
      "grid": "吸附到格線",
      "gridMenu": "吸附到格線 · G 鍵",
      "gridTip": "吸附到格線：{grid} · G 關閉／開啟",
      "gridOff": "不吸附",
      "gridOffSub": "1/32 步長",
      "gridOffShort": "關",
      "gridDur": "與音符時值相同",
      "gridDurSub": "現在 {len}",
      "scale": "音階 {key}",
      "scaleTip": "音階 {key}：鉛筆只落在音階內的音上（Shift：任意音），↑ ↓ 依音階級數移動。K 鍵",
      "copy": "複製",
      "pasteHere": "貼到此處",
      "pasteAt": "第 {bar} 小節，第 {beat} 拍",
      "quantize": "對齊到 {grid} 格線",
      "quantizeShort": "對齊",
      "quantizeTip": "將起點和終點對齊到 {grid} 格線 · Q",
      "copyTip": "複製 · Ctrl C；Ctrl V 貼到滑鼠位置",
      "step": "音階級數",
      "semitone": "半音",
      "octave": "八度",
      "stepUp": "上移一個音階級數",
      "stepDown": "下移一個音階級數",
      "zoomSel": "縮放到這些音符",
      "setStart": "從此處開始播放",
      "selectLane": "選取整條軌道",
      "menu": "音符選單",
      "divider": "軌道邊界：拖曳可調整高度；按兩下重設",
      "writeTo": "寫入到",
      "hold": "按住的時長",
      "holdTip": "時長就是按住琴鍵的時間，依歌曲速度，落在格線上",
      "holdNote": "按住琴鍵：時長就是你按住的時間，依歌曲速度（{bpm}），落在 {grid} 格線上。",
      "chordNote": "同時按多個鍵：軌道取最高的那個。",
      "holdNow": "目前：{note} · {len}",
      "keysMoveTime": "移動一個格線步長",
      "keysStep": "一個音階級數（未開「音階」時：半音）",
      "keysSemi": "一個半音",
      "keysScale": "音階：僅調內音",
      "keysGrid": "格線吸附關閉／開啟",
      "keysQuantize": "對齊到格線",
      "keysPaste": "貼到滑鼠位置（否則貼到紅線處）",
      "keysMenu": "音符選單",
      "rightClick": "右鍵",
      "tripletsHint": "三連音從小節線開始計算：1/8T 是每拍三個音，1/16T 是每八分音符三個音。"
    },
    "layout": {
      "panel": "屬性、檢查和 ABC",
      "tabProps": "屬性",
      "tabChecks": "檢查",
      "tabAbc": "ABC",
      "pasteFallback": "無法從剪貼簿讀取 ABC：請貼到右側的 ABC 文字中。",
      "rollOpened": "鋼琴捲簾已開啟：表單中沒有歌詞，或音符沒有人聲。",
      "openRoll": "開啟鋼琴捲簾",
      "approx": "約",
      "approxTip": "歌詞大致會怎樣落下：每個音符一個音節，依序排列。{engine} 可能唱得不同。",
      "approxLine": "圓點下方的音節是粗略的排布：每個音符一個，依序排列。{engine} 可能唱得不同。"
    },
    "ruler": {
      "hint": "點擊：從此處播放。拖曳：循環小節。右鍵：從此小節起的拍號",
      "meterFrom": "從第 {n} 小節起 {meter}",
      "meterMenu": "從第 {n} 小節起的拍號",
      "meterHint": "直到下一次拍號變化。音符留在各自的小節裡；放不進更短小節的會被捨去。"
    },
    "abc": {
      "warn": {
        "meterChange": "各聲部對某小節的拍號不一致（保留了第一個）",
        "tuplet": "三連音以外的分組，以及比 1/32 更細的三連音，會被取整"
      }
    }
  },
  "midiPanel": {
    "recognize": "將聲音辨識為 MIDI"
  },
  "aceMusic": {
    "textTooLong": "風格和歌詞合計 {n} 個字元；ACE Music 最多接受 {max} 個。請縮短歌詞或風格。",
    "fromNotes": "來自音符",
    "lengthFromNotes": "依音符演唱：時長為整份樂譜（{score} 秒）再加結尾的幾秒。把音符擱置後，會恢復你自己的時長。",
    "lengthFromNotesNone": "依音符演唱：音符沒有完整的小節，所以由模型選擇時長。",
    "frameHintNotes": "歌曲依音符演唱：速度、調和拍號取自音符。把音符擱置後，會恢復你自己的值。",
    "retake": {
      "barTip": "新的一版會保留這一版游標之前的音符，並重寫其餘部分",
      "snapTip": "一版的音符只能在所有聲部都完成一小節的位置切開：不能在第 {want} 小節；之前最近的位置是第 {n} 小節。到那裡為止，新的一版保留這一版的音符。",
      "noCut": "第 {want} 小節之前沒有所有聲部都完成一小節的位置：請把游標放得更後面。"
    },
    "keyModeHint": "音符在 {key}：ACE Music 只認識大調和小調，所以它得到 {ace}。音符本身不會改變。"
  },
  "notesTaken": {
    "take": "第 {n} 版的音符已在表單中——修改音符或風格，然後按「建立」。",
    "track": "「{title}」的音符已在表單中——修改音符或風格，然後按「建立」。",
    "open": "開啟音符",
    "undo": "放回原樣"
  },
  "notesFrom": {
    "card": {
      "take": "第 {n} 版的音符",
      "takeTitled": "第 {n} 版「{title}」的音符",
      "takeNoNumber": "某一版的音符",
      "track": "「{title}」的音符",
      "own": "你的音符",
      "yue": "YuE2 的音符",
      "ace": "ACE Music 的音符"
    },
    "where": {
      "take": "來自第 {n} 版",
      "takeNoNumber": "來自某一版",
      "track": "來自「{title}」",
      "own": "你的",
      "yue": "由 YuE2 編寫",
      "ace": "由 ACE Music 編寫"
    }
  },
  "notesCard": {
    "none": "暫無音符",
    "where": "從哪裡取得音符",
    "sung": "已演唱",
    "aside": "已擱置",
    "open": "開啟",
    "replace": "取代",
    "replaceTitle": "其他音符",
    "shared": "音符由 YuE2 和 ACE Music 共用",
    "fromSong": "從歌曲…",
    "fromSongHint": "檔案或曲庫中的曲目（各版也在其中）",
    "midi": "MIDI 檔案",
    "rewrite": "用模型重寫",
    "clear": "移除音符",
    "clearTip": "表單不保留音符；「音符」中的「放回」或 Ctrl+Z 可將其找回"
  },
  "notesHead": {
    "sung": "在下一版中演唱",
    "sungTip": "下一版將演唱這些音符。點擊可將其擱置：由模型自己編旋律",
    "asideTip": "音符已擱置：由模型自己編旋律。點擊可在下一版中演唱它們",
    "create": "根據音符建立",
    "createTip": "{engine} 用其表單中的風格和歌詞演唱這些音符",
    "instrumental": "純音樂不演唱音符：請在表單中開啟人聲",
    "dotSung": "音符：在下一版中演唱",
    "dotAside": "音符：已擱置"
  },
  "notesView": {
    "title": "第 {n} 版「{title}」的音符 · 唯讀",
    "titleTrack": "「{title}」的音符 · 唯讀",
    "leadEmpty": "表單中目前沒有音符。",
    "leadSame": "表單中就是這些音符。",
    "leadOther": "表單中目前是其他音符——{where}。",
    "badge": "唯讀",
    "badgeTip": "這一版的音符：試聽並比較；「依這些音符演唱」會把它們帶入表單",
    "sing": "依這些音符演唱",
    "singWith": "用 {engine} 依這些音符演唱",
    "singTip": "歌詞和風格進入表單，音符進入它的卡片；可復原",
    "singHint": "歌詞和風格進入表單，音符進入卡片"
  },
  "notesAside": {
    "changed": "音符已擱置：歌詞和風格都變了",
    "changedWhy": "歌詞和風格都變了",
    "newSongWhy": "表單中來了一首新歌",
    "rowLabel": "旋律",
    "rowSung": "依音符",
    "rowAside": "音符已擱置",
    "openShort": "開啟"
  },
  "notesSung": {
    "take": "依第 {n} 版的音符演唱",
    "takeNoNumber": "依這一版的音符演唱",
    "track": "依「{title}」的音符演唱",
    "yue": "依 YuE2 的音符演唱",
    "ace": "依 ACE Music 的音符演唱",
    "own": "依你的音符演唱"
  }
}
