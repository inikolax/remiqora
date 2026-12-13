// Machine-translated (zh-CN). Short interface strings added with the Notes / Score editor work.
export default {
  "create": {
    "menu": {
      "groups": {
        "notes": "这一版的音符"
      },
      "reuseTip": "这一版的歌词、风格和设置回到表单；只有它是按音符唱出来的，音符才会回来（“放回”可撤销）",
      "viewNotes": "查看音符",
      "viewNotesTip": "在“音符”中以只读方式查看这一版的音符：试听并比较",
      "singNotes": "按这些音符演唱",
      "singNotesTip": "这一版的歌词和风格进入表单，音符进入表单的卡片",
      "singNotesWith": "用 {engine} 按这些音符演唱",
      "downloadNotes": "下载音符",
      "notesBy": {
        "own": "按你的音符",
        "yue": "由 YuE2 编写",
        "ace": "由 ACE Music 编写"
      },
      "midi": "将声音识别为 MIDI",
      "midiHint": "来自这一版的声音，而非它的音符"
    },
    "notes": {
      "byYueTip": "YuE2 为这一版写了音符；其菜单中的“查看音符”可以显示它们",
      "byTake": "按音符 · 来自第 {n} 版",
      "byTakeAny": "按某一版的音符",
      "byTrack": "按音符 ·“{title}”",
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
      "tempoHintAce": "歌曲以此速度播放；ACE Music 从音符中读取。",
      "usualAce": "ACE Music 的音符中常见",
      "usualIntroBarsAce": "4–16 小节",
      "meterFrom": "从第 {n} 小节起 {meter}",
      "meterChanges": "拍号在歌曲中途变化：{list}。在这里选择会设置整首歌；若只从某一小节起更改，请右键点击小节标尺。",
      "meterFromHint": "整首歌的拍号。若只从某一小节起更改，请右键点击小节标尺。",
      "other": "其他",
      "otherTitle": "另一种调式",
      "modes": {
        "major": "大调",
        "minor": "小调",
        "dorian": "多利亚",
        "phrygian": "弗里几亚",
        "lydian": "利底亚",
        "mixolydian": "混合利底亚",
        "locrian": "洛克里亚"
      },
      "modeHints": {
        "dorian": "第 6 级升高的小调：爵士、放克、凯尔特",
        "phrygian": "第 2 级降低的小调：西班牙风、黑暗金属",
        "lydian": "第 4 级升高的大调：梦幻、电影感",
        "mixolydian": "第 7 级降低的大调：摇滚、布鲁斯、民谣",
        "locrian": "第 2 和第 5 级降低的小调：紧张、罕见"
      }
    },
    "tools": {
      "snap": "音阶",
      "triplet": "三连音",
      "triplets": "三连音",
      "tripletMark": "T",
      "tripletTip": "两个音的时值内三个音"
    },
    "grid": {
      "keysHelp": "工具：V 选择，B 铅笔，E 橡皮，C 分割。方向键移动所选音符（上下按音阶级数，Ctrl：半音，Shift：一个八度或一小节），Q 对齐网格，G 开关网格吸附，K 音阶，Delete 删除，Ctrl+D 复制，Ctrl+A 选择该声部，Ctrl+Z 撤销，空格播放。"
    },
    "chords": {
      "hintAce": "{key} 的三和弦"
    },
    "checks": {
      "titleFor": "{engine} 检查",
      "ace": {
        "basicsUnread": "ACE Music 不会从音符中读取：{list}",
        "basicsUnreadSub": "它读取调（调式按其大调或小调计），数字形式的拍号（4/4）以及类似 Q:1/4=95 的速度",
        "unread": {
          "key": "调",
          "meter": "拍号",
          "tempo": "速度"
        },
        "chordsWarnSub": "在它自己写的音符中，ACE Music 每小节放一个和弦",
        "emptyVocalSub": "人声没有旋律：用铅笔画一个，或“从歌曲…”获取一个",
        "sparseVocal": "音符比歌词的音节少",
        "sparseVocalSub": "{notes} 个音符，{syllables} 个音节。在它自己写的音符中，ACE Music 大约每个音节写一个音符：请画出其余旋律，或使用“从歌曲…”",
        "insOkSub": "在它自己写的音符中，ACE Music 很少让乐器盖过人声演奏",
        "sectionsSub": "ACE Music 单独读取歌词，不依赖音符，并自行分配歌词行",
        "lengthOk": "歌曲长度合适",
        "lengthSub": "按音符算为 {time}；ACE Music 最多写 10 分钟",
        "lengthWarn": "按音符算，歌曲超过 10 分钟：{time}",
        "lengthWarnSub": "ACE Music 最多写 {limit} 秒——结尾将听不到",
        "keyAsPlain": "ACE Music 得到 {key}"
      }
    },
    "midi": {
      "leadAce": "ACE Music 用两个声部写音符：人声和乐器",
      "fitOctaveHintAce": "整个人声声部会以整八度移到所选声音的音域内。"
    },
    "empty": {
      "writeTitleAce": "让 ACE Music 来写",
      "writeLeadAce": "根据表单中的歌词和风格：只有音符，没有音频。先试听并修改，然后再演唱。",
      "writeOffAce": "未安装 ACE Music：可在“模型”页面安装。"
    },
    "rollUi": {
      "follow": "跟随：随播放滚动",
      "metronome": "节拍器：每拍一声点击",
      "zoomOut": "缩小 · Ctrl + 滚轮",
      "zoomIn": "放大 · Ctrl + 滚轮",
      "fit": "整首歌：适应宽度",
      "keys": "按键与手势",
      "mute": "静音“{voice}”",
      "solo": "只听“{voice}”· 其余静音",
      "grid": "吸附到网格",
      "gridMenu": "吸附到网格 · G 键",
      "gridTip": "吸附到网格：{grid} · G 关闭/开启",
      "gridOff": "不吸附",
      "gridOffSub": "1/32 步长",
      "gridOffShort": "关",
      "gridDur": "与音符时值相同",
      "gridDurSub": "现在 {len}",
      "scale": "音阶 {key}",
      "scaleTip": "音阶 {key}：铅笔只落在音阶内的音上（Shift：任意音），↑ ↓ 按音阶级数移动。K 键",
      "copy": "复制",
      "pasteHere": "粘贴到此处",
      "pasteAt": "第 {bar} 小节，第 {beat} 拍",
      "quantize": "对齐到 {grid} 网格",
      "quantizeShort": "对齐",
      "quantizeTip": "将起点和终点对齐到 {grid} 网格 · Q",
      "copyTip": "复制 · Ctrl C；Ctrl V 粘贴到鼠标位置",
      "step": "音阶级数",
      "semitone": "半音",
      "octave": "八度",
      "stepUp": "上移一个音阶级数",
      "stepDown": "下移一个音阶级数",
      "zoomSel": "缩放到这些音符",
      "setStart": "从此处开始播放",
      "selectLane": "选择整条轨道",
      "menu": "音符菜单",
      "divider": "轨道边界：拖动可调整高度；双击重置",
      "writeTo": "写入到",
      "hold": "按住的时长",
      "holdTip": "时长就是按住琴键的时间，按歌曲速度，落在网格上",
      "holdNote": "按住琴键：时长就是你按住的时间，按歌曲速度（{bpm}），落在 {grid} 网格上。",
      "chordNote": "同时按多个键：轨道取最高的那个。",
      "holdNow": "当前：{note} · {len}",
      "keysMoveTime": "移动一个网格步长",
      "keysStep": "一个音阶级数（未开“音阶”时：半音）",
      "keysSemi": "一个半音",
      "keysScale": "音阶：仅调内音",
      "keysGrid": "网格吸附关闭/开启",
      "keysQuantize": "对齐到网格",
      "keysPaste": "粘贴到鼠标位置（否则粘贴到红线处）",
      "keysMenu": "音符菜单",
      "rightClick": "右键",
      "tripletsHint": "三连音从小节线开始计算：1/8T 是每拍三个音，1/16T 是每八分音符三个音。"
    },
    "layout": {
      "panel": "属性、检查和 ABC",
      "tabProps": "属性",
      "tabChecks": "检查",
      "tabAbc": "ABC",
      "pasteFallback": "无法从剪贴板读取 ABC：请粘贴到右侧的 ABC 文本中。",
      "rollOpened": "钢琴卷帘已打开：表单中没有歌词，或音符没有人声。",
      "openRoll": "打开钢琴卷帘",
      "approx": "约",
      "approxTip": "歌词大致会怎样落下：每个音符一个音节，依次排列。{engine} 可能唱得不同。",
      "approxLine": "圆点下方的音节是粗略的排布：每个音符一个，依次排列。{engine} 可能唱得不同。"
    },
    "ruler": {
      "hint": "点击：从此处播放。拖动：循环小节。右键：从此小节起的拍号",
      "meterFrom": "从第 {n} 小节起 {meter}",
      "meterMenu": "从第 {n} 小节起的拍号",
      "meterHint": "直到下一次拍号变化。音符留在各自的小节里；放不进更短小节的会被舍去。"
    },
    "abc": {
      "warn": {
        "meterChange": "各声部对某小节的拍号不一致（保留了第一个）",
        "tuplet": "三连音以外的分组，以及比 1/32 更细的三连音，会被取整"
      }
    }
  },
  "midiPanel": {
    "recognize": "将声音识别为 MIDI"
  },
  "aceMusic": {
    "textTooLong": "风格和歌词合计 {n} 个字符；ACE Music 最多接受 {max} 个。请缩短歌词或风格。",
    "fromNotes": "来自音符",
    "lengthFromNotes": "按音符演唱：时长为整份乐谱（{score} 秒）再加结尾的几秒。把音符搁置后，会恢复你自己的时长。",
    "lengthFromNotesNone": "按音符演唱：音符没有完整的小节，所以由模型选择时长。",
    "frameHintNotes": "歌曲按音符演唱：速度、调和拍号取自音符。把音符搁置后，会恢复你自己的值。",
    "retake": {
      "barTip": "新的一版会保留这一版光标之前的音符，并重写其余部分",
      "snapTip": "一版的音符只能在所有声部都完成一小节的位置切开：不能在第 {want} 小节；之前最近的位置是第 {n} 小节。到那里为止，新的一版保留这一版的音符。",
      "noCut": "第 {want} 小节之前没有所有声部都完成一小节的位置：请把光标放得更靠后。"
    },
    "keyModeHint": "音符在 {key}：ACE Music 只认识大调和小调，所以它得到 {ace}。音符本身不会改变。"
  },
  "notesTaken": {
    "take": "第 {n} 版的音符已在表单中——修改音符或风格，然后点击“创建”。",
    "track": "“{title}”的音符已在表单中——修改音符或风格，然后点击“创建”。",
    "open": "打开音符",
    "undo": "放回原样"
  },
  "notesFrom": {
    "card": {
      "take": "第 {n} 版的音符",
      "takeTitled": "第 {n} 版“{title}”的音符",
      "takeNoNumber": "某一版的音符",
      "track": "“{title}”的音符",
      "own": "你的音符",
      "yue": "YuE2 的音符",
      "ace": "ACE Music 的音符"
    },
    "where": {
      "take": "来自第 {n} 版",
      "takeNoNumber": "来自某一版",
      "track": "来自“{title}”",
      "own": "你的",
      "yue": "由 YuE2 编写",
      "ace": "由 ACE Music 编写"
    }
  },
  "notesCard": {
    "none": "暂无音符",
    "where": "从哪里获取音符",
    "sung": "已演唱",
    "aside": "已搁置",
    "open": "打开",
    "replace": "替换",
    "replaceTitle": "其他音符",
    "shared": "音符由 YuE2 和 ACE Music 共用",
    "fromSong": "从歌曲…",
    "fromSongHint": "文件或曲库中的曲目（各版也在其中）",
    "midi": "MIDI 文件",
    "rewrite": "用模型重写",
    "clear": "移除音符",
    "clearTip": "表单不保留音符；“音符”中的“放回”或 Ctrl+Z 可将其找回"
  },
  "notesHead": {
    "sung": "在下一版中演唱",
    "sungTip": "下一版将演唱这些音符。点击可将其搁置：由模型自己编旋律",
    "asideTip": "音符已搁置：由模型自己编旋律。点击可在下一版中演唱它们",
    "create": "根据音符创建",
    "createTip": "{engine} 用其表单中的风格和歌词演唱这些音符",
    "instrumental": "纯音乐不演唱音符：请在表单中打开人声",
    "dotSung": "音符：在下一版中演唱",
    "dotAside": "音符：已搁置"
  },
  "notesView": {
    "title": "第 {n} 版“{title}”的音符 · 只读",
    "titleTrack": "“{title}”的音符 · 只读",
    "leadEmpty": "表单中目前没有音符。",
    "leadSame": "表单中就是这些音符。",
    "leadOther": "表单中目前是其他音符——{where}。",
    "badge": "只读",
    "badgeTip": "这一版的音符：试听并比较；“按这些音符演唱”会把它们带入表单",
    "sing": "按这些音符演唱",
    "singWith": "用 {engine} 按这些音符演唱",
    "singTip": "歌词和风格进入表单，音符进入它的卡片；可撤销",
    "singHint": "歌词和风格进入表单，音符进入卡片"
  },
  "notesAside": {
    "changed": "音符已搁置：歌词和风格都变了",
    "changedWhy": "歌词和风格都变了",
    "newSongWhy": "表单中来了一首新歌",
    "rowLabel": "旋律",
    "rowSung": "按音符",
    "rowAside": "音符已搁置",
    "openShort": "打开"
  },
  "notesSung": {
    "take": "按第 {n} 版的音符演唱",
    "takeNoNumber": "按这一版的音符演唱",
    "track": "按“{title}”的音符演唱",
    "yue": "按 YuE2 的音符演唱",
    "ace": "按 ACE Music 的音符演唱",
    "own": "按你的音符演唱"
  }
}
