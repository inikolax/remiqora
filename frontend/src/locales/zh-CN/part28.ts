// Machine-translated (zh-CN). 0.9: the song sheet, the Editor's note lanes and sounds, file import, style and lyrics help.
export default {
  "sampler": {
    "track": {
      "instrument": "乐器",
      "drums": "鼓",
      "loop": "循环",
      "melody": "旋律",
      "chords": "和弦",
      "channel": "通道 {n}",
      "list": "轨道",
      "add": "添加轨道",
      "full": "最多十二条轨道。",
      "instrumentHint": "用一个音色演奏的音符",
      "drumsHint": "用鼓组在网格上排布的敲击",
      "loopHint": "曲库中的一段循环，铺在若干小节上",
      "rename": "轨道名称",
      "renameTip": "双击重命名",
      "removed": "轨道“{name}”已删除。按 Ctrl+Z 可恢复。",
      "mute": "静音",
      "solo": "独奏",
      "delete": "删除轨道",
      "deleteNamed": "删除轨道 {name}",
      "volumeOf": "{name} 的音量"
    },
    "roll": {
      "label": "钢琴卷帘",
      "rulerTip": "点击可移动播放头。按住 Shift 拖动可设定循环的小节。",
      "keysTip": "点击琴键可试听",
      "velocity": "力度",
      "velTip": "在音符上上下拖动，设定演奏的力度",
      "tool": "工具",
      "draw": "绘制",
      "drawTip": "绘制音符：点击，或拖动设定长度（右键删除）",
      "select": "选择",
      "selectTip": "选择音符：点击、Shift 点击或拖出选框",
      "grid": "网格",
      "triplet": "{n} 连音",
      "ghosts": "其他轨道",
      "ghostsTip": "淡淡显示其他乐器轨道的音符",
      "zoomIn": "放大",
      "zoomOut": "缩小"
    },
    "drums": {
      "label": "鼓网格",
      "bar": "小节",
      "repeat": "把这一小节重复到结尾",
      "copyTo": "复制到小节",
      "copy": "复制",
      "clearBar": "清空这一小节",
      "padTip": "点击试听这个鼓垫"
    },
    "pads": {
      "kick": "底鼓",
      "snare": "军鼓",
      "closedHat": "闭镲",
      "openHat": "开镲",
      "clap": "拍手",
      "lowTom": "低音通鼓",
      "rim": "边击",
      "crash": "碎音镲"
    },
    "synth": {
      "piano": "钢琴",
      "softKeys": "柔和键盘",
      "analogBass": "模拟贝斯",
      "squareLead": "方波主音",
      "warmPad": "温暖铺底",
      "kit": "内置鼓组"
    },
    "sound": {
      "builtInHead": "内置",
      "fromClip": "来自片段",
      "fromSource": "来自 {name}",
      "title": "轨道音色",
      "kitTitle": "鼓组",
      "untitled": "未命名的音色",
      "range": "{from}–{to}，{n} 个音符 | {from}–{to}，{n} 个音符",
      "pads": "{n} 个鼓点",
      "oneShot": "单个音色",
      "oneShotAt": "单个音色，音高为 {note}",
      "loading": "正在加载音色…",
      "loadFailed": "无法加载这个音色。",
      "library": "我的音色",
      "libraryFailed": "无法加载曲库。",
      "delete": "删除 {name}",
      "deleteTip": "移到回收站",
      "deleteConfirm": "把“{name}”移到回收站吗？可以在曲库的回收站中恢复。",
      "deleteFailed": "无法删除：{error}",
      "extend": "补上 {n} 个缺失的音符 | 补上 {n} 个缺失的音符",
      "clean": "原始：{range}",
      "stretched": "拉伸后：{range}",
      "trackNotes": "轨道的音符：{range}",
      "extendNoGain": "这个音色在该方向上没有更多的音符，所以范围保持不变。",
      "describe": "音色描述",
      "placeholder": "warm electric piano",
      "placeholderKit": "acoustic",
      "create": "创建",
      "ideas": "灵感",
      "variantOf": "变体 {n}/{total}…",
      "noteOf": "音符 {n}/{total}…",
      "hitOf": "鼓点 {n}/{total}…",
      "saving": "正在保存到曲库…",
      "cancelled": "已停止。",
      "pick": "试听这些变体，留下一个。",
      "variant": "变体 {n}",
      "close": "关闭",
      "needWords": "请先描述音色。",
      "noResults": "Stable Audio 没有返回结果，请重试。",
      "unclearWords": "这个描述不能得到清晰的音符。试试更简单的，例如“soft piano”或“string pad”。",
      "engine": {
        "stopped": "制作音色需要 Stable Audio。已经做好的音色无需它也能播放。",
        "starting": "Stable Audio 正在启动，请稍后再试。",
        "notInstalled": "未安装 Stable Audio，因此无法在这里制作新音色。",
        "noModel": "制作音符需要 Stable Audio 的“medium”模型，但它尚未下载。"
      },
      "engineStarting": "正在启动 Stable Audio…",
      "unloads": "这会卸载 {engine}。",
      "modelsPage": "打开模型页",
      "varyTitle": "做一个相似的",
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
        "piano": "适合和弦与旋律",
        "softKeys": "人声下的柔和铺垫",
        "analogBass": "用于贝斯：撑起低频和节奏",
        "squareLead": "用于盖过其余声部的明亮旋律",
        "warmPad": "背景里的长和弦",
        "kit": "底鼓、军鼓、镲片，适用于任何节奏"
      },
      "usedShort": {
        "piano": "和弦与旋律",
        "softKeys": "人声之下",
        "analogBass": "低频与节奏",
        "squareLead": "明亮的旋律",
        "warmPad": "长和弦",
        "kit": "适用于任何节奏"
      },
      "hearOwn": "用你的音符试听",
      "hear": "试听",
      "hearStop": "停止",
      "own": "制作自己的音色",
      "ownShort": "自己制作",
      "ownKit": "制作自己的鼓组",
      "backToList": "返回已选的音色",
      "ideasHint": "简短朴素的效果最好：写明乐器及其特点。",
      "idea": {
        "epiano": "电钢琴",
        "strings": "弦乐",
        "flute": "长笛",
        "guitar": "吉他",
        "bells": "铃音",
        "choir": "合唱",
        "acoustic": "原声",
        "tr808": "808",
        "lofi": "Lo-fi",
        "techno": "Techno",
        "brushes": "鼓刷",
        "metal": "金属"
      },
      "variantsResult": "会得到同一个音的三个变体，留下你喜欢的那个。",
      "kitResult": "会得到八个敲击音：底鼓、军鼓、两种镲片、拍手、通鼓、边击和碎音镲。",
      "variantsReady": "变体已就绪，请选一个",
      "keep": "留下变体 {n}",
      "keepHint": "它会成为整条轨道的音符。",
      "threeMore": "再来三个",
      "rewrite": "修改描述",
      "canClose": "可以关闭这个菜单，工作会继续进行。",
      "startsFirst": "Stable Audio 会先启动。",
      "startsInstead": "Stable Audio 启动，{engine} 停止。"
    },
    "shape": {
      "title": "塑形",
      "reset": "重置",
      "wave": "波形",
      "waves": {
        "sine": "正弦波",
        "triangle": "三角波",
        "sawtooth": "锯齿波",
        "square": "方波"
      },
      "wavesShort": {
        "sine": "正弦",
        "triangle": "三角",
        "sawtooth": "锯齿",
        "square": "方波"
      },
      "detune": "失谐",
      "cents": "{n} 音分",
      "centsTip": "音分：半音的百分之一",
      "attack": "起音",
      "release": "音符尾音",
      "releaseTip": "松开后音符还会响多久",
      "ms": "{n} 毫秒",
      "sec": "{n} 秒",
      "hold": "保持长音",
      "holdHint": "当音符比采样更长时，循环采样中稳定的部分。某些音色上可能出现咔哒声。",
      "holdSome": "只有部分音符可以保持：其余的按录音原样衰减。",
      "holdNone": "在这个音色中没有找到可保持的稳定部分。",
      "tone": "音色",
      "open": "全开",
      "khz": "{n} kHz",
      "hz": "{n} Hz",
      "resonance": "共振",
      "echo": "回声",
      "echoTime": "回声时间",
      "echoTimes": {
        "eighth": "1/8",
        "dotted": "1/8.",
        "quarter": "1/4"
      },
      "space": "空间",
      "octave": "八度",
      "octaveDown": "低一个八度",
      "octaveUp": "高一个八度",
      "fine": "微调音高",
      "glide": "滑音",
      "off": "关"
    },
    "top": {
      "title": "工程标题",
      "toStart": "回到开头",
      "play": "播放",
      "stop": "停止",
      "loop": "循环小节",
      "loopFrom": "循环的第一小节",
      "loopTo": "循环的最后一小节",
      "metronome": "节拍器",
      "tempo": "速度",
      "meter": "拍号",
      "key": "调",
      "minor": "{tonic} 小调",
      "major": "{tonic} 大调",
      "bars": "以小节计的长度",
      "barsUnit": "小节",
      "undo": "撤销",
      "redo": "重做",
      "master": "主音量",
      "meterLabel": "主输出电平",
      "meterTip": "主输出电平。红色：峰值达到了满刻度（保存的曲目会压在它之下）。点击可清除。"
    },
    "project": {
      "notesEmpty": "“音符”里还没有任何音符。",
      "midiEmpty": "这个 MIDI 文件里没有音符。",
      "midiFailed": "无法读取 MIDI 文件：{error}"
    },
    "panel": {
      "label": "轨道音色",
      "sound": "音色",
      "working": "正在制作音色。期间可以继续工作。",
      "volume": "音量",
      "db": "{n} dB",
      "pan": "声像",
      "centre": "居中",
      "pads": "鼓垫",
      "playPad": "播放 {name}",
      "padVolume": "{name} 的音量",
      "remake": "重新制作这个鼓点",
      "remakeNamed": "重新制作{name}",
      "loopHint": "循环按工程的速度，在你设定的小节上播放；在轨道里拖动它的两端调整。"
    },
    "comforts": {
      "tools": "音符工具",
      "chord": "和弦",
      "chordTip": "按歌曲的调，在每个选中的音符上构建和弦",
      "triad": "三和弦",
      "seventh": "七和弦",
      "inKey": "来自 {key} 调",
      "arp": "琶音",
      "arpTip": "按网格步长，把选中的和弦一个音一个音地弹出来",
      "arpHint": "同时开始的音符会逐个重复弹奏，直到和弦结束。",
      "arpUp": "上行",
      "arpDown": "下行",
      "arpUpDown": "上下行",
      "humanize": "人性化",
      "humanizeTip": "稍微放松时值和力度（未选择时作用于所有音符）",
      "quantize": "量化",
      "quantizeTip": "把音符的起点移到网格上（未选择时作用于所有音符）",
      "selectFirst": "请先选择一些音符。",
      "more": "调与键盘",
      "key": "调",
      "keyTonic": "主音",
      "keyMode": "调式",
      "auto": "自动（{key}）",
      "modes": {
        "major": "大调",
        "minor": "小调",
        "dorian": "多利亚",
        "phrygian": "弗里吉亚",
        "lydian": "利底亚",
        "mixolydian": "混合利底亚",
        "locrian": "洛克里亚"
      },
      "keepInKey": "音符保持在调内",
      "playKeyboard": "用键盘演奏",
      "keyboardHint": "A S D F G H J K 是白键，W E T Y U 是黑键，Z 和 X 降低和升高一个八度。请先点击钢琴卷帘。",
      "keyboardPadsHint": "A S D F G H J K 演奏八个鼓垫。请先点击网格。",
      "octaveTip": "电脑键盘从这里开始演奏（Z 和 X 切换八度）",
      "pads": "鼓垫",
      "midi": "MIDI 键盘",
      "midiOn": "MIDI 键盘：{name}",
      "midiAsking": "正在向浏览器请求权限…",
      "midiNone": "没有连接 MIDI 键盘。插上一个即可，会自动找到。",
      "midiDenied": "浏览器未获准使用 MIDI 设备。请在网站设置中允许，然后再次打开此项。",
      "midiUnsupported": "这个浏览器无法使用 MIDI 键盘。Chrome 和 Edge 可以。",
      "record": "录制",
      "stop": "停止",
      "recordTip": "先打一小节的节拍声，然后播放歌曲，你弹的内容会从播放头处写入这个片段",
      "recordNeedsInput": "请打开“用键盘演奏”或 MIDI 键盘 (⋯) 再录制",
      "click": "节拍声",
      "clickTip": "节拍器：播放时每拍一声咔哒（导出时不会有）"
    },
    "editor": {
      "rollTitle": "钢琴卷帘",
      "clipBars": "{n} 小节 | {n} 小节",
      "rollEmpty": "双击音符片段在此编辑，或在乐器或鼓轨道的空白处双击来新建一个。",
      "ghostsTip": "淡淡显示其他乐器轨道在此刻的音符",
      "bars": "小节",
      "barsTip": "片段的长度；画到片段末尾之外的音符会让它变长",
      "barsLess": "缩短一小节",
      "barsMore": "加长一小节",
      "soundMissing": "音色丢失",
      "soundMissingHint": "这个音色所属的轨道已不存在。现在播放的是内置音色；请另选一个。",
      "addBeat": "节奏",
      "addBeatTip": "在播放头处加入 4 小节的节奏（或在轨道任意处双击）",
      "addNotes": "音符",
      "addNotesTip": "在播放头处加入 4 小节的音符片段（或在轨道任意处双击）",
      "noAudioHere": "乐器或鼓轨道里放的是音符，不是音频文件。请把文件放到音频轨道上。",
      "moveRoll": "移动钢琴卷帘：拖动，或点击打开菜单",
      "freeze": {
        "action": "冻结为音频",
        "clipAction": "把轨道冻结为音频",
        "tip": "把音符渲染成一个音频文件播放，减轻电脑的负担。音符会保留：“取消冻结”可以把它们找回来。",
        "badge": "已冻结",
        "unfreeze": "取消冻结",
        "unfreezeTrack": "取消冻结轨道",
        "unfreezeTip": "音符会回到音频的位置（如果移动过音频，则随之移动）",
        "running": "正在冻结为音频…",
        "failedShort": "无法冻结",
        "failed": "无法冻结轨道：{error}。没有做任何更改。",
        "empty": "这条轨道上没有可冻结的音符。",
        "soundMissing": "这条轨道的音色丢失了：冻结前请另选一个。",
        "changed": "冻结期间轨道被修改了",
        "clipLabel": "{name}（已冻结）"
      },
      "fromAudio": {
        "hint": "如果循环范围在这个片段上，就用循环范围，否则用整个片段。",
        "scope": "取自：{what}。",
        "scopeClip": "整个片段，{len}",
        "scopeBar": "循环，第 {n} 小节",
        "scopeBars": "循环，第 {a}–{b} 小节",
        "markBar": "标记播放头所在的小节",
        "markBarHint": "循环会落在这一小节上；之后切片就只取这一小节",
        "noAudio": "这个片段的音频尚未加载，无法由它制作音色。",
        "instrument": "用它制作乐器",
        "instrumentHint": "一个音色，可在任意音高上演奏，放在下方的新轨道上",
        "onNewLane": "放在下方的新轨道上",
        "onLane": "放在轨道“{name}”上",
        "pad": "用它制作鼓垫",
        "padHint": "放到鼓组的一个鼓垫上；其余鼓垫保持不变",
        "padLane": "鼓轨道",
        "newLane": "新轨道",
        "padN": "鼓垫 {n}：{name}",
        "slice": "切成片段",
        "sliceHint": "最多 8 段会成为鼓组，更多则成为切片器；由一个片段重播它们，当前这个会被静音以便对比",
        "byHits": "按敲击点",
        "byGrid": "按网格",
        "step": "步长",
        "steps": {
          "beat": "拍",
          "1_8": "1/8",
          "1_16": "1/16"
        },
        "making": "正在制作音色并保存到你的音色中…",
        "failed": "无法制作音色：{error}",
        "noHits": "没有找到敲击点。试试“按网格”。",
        "instrumentName": "{name}（音色）",
        "kitName": "{name} + 鼓垫",
        "padLaneName": "{name}（鼓垫）",
        "slicesName": "{name}（切片）",
        "slicePad": "切片 {n}",
        "instrumentDone": "已在下方的新轨道上制作出音高为 {note} 的音色。画出音符即可演奏。",
        "unclear": "音高不明确：按 C4 演奏。",
        "padDone": "已放到轨道“{lane}”的鼓垫“{pad}”上。",
        "padDoneNew": "已放到下方新鼓轨道的鼓垫“{pad}”上。",
        "slicedKit": "已在下方的新鼓轨道上切成 {n} 个鼓垫；原片段已静音。 | 已在下方的新鼓轨道上切成 {n} 个鼓垫；原片段已静音。",
        "slicedSlicer": "已在下方的新乐器轨道上切成 {n} 段（每段一个音符，从 C2 起）；原片段已静音。 | 已在下方的新乐器轨道上切成 {n} 段（每段一个音符，从 C2 起）；原片段已静音。",
        "sliceCut": "只保留了前 {n} 段。 | 只保留了前 {n} 段。"
      },
      "audioNotes": {
        "menu": "由这段音频生成音符",
        "fromStem": "取自 {stem} 分轨，放在下方的新轨道上",
        "fromMix": "取自整首歌。请先拆分为分轨，音符会更好。",
        "accurate": "精确（使用显卡，会启动 YuE2）",
        "accurateHint": "由 MuScriptor 写出音符。它会停止当前运行的引擎并启动 YuE2。",
        "quick": "快速（单声部，在浏览器中）",
        "quickHint": "快速模式一次只能听出一个音：和弦与鼓会出错。",
        "quickDrums": "快速（敲击，在浏览器中）",
        "quickDrumsHint": "找出敲击点，大致分为底鼓、军鼓和镲片。",
        "splitFirst": "先拆分为分轨",
        "splitFirstHint": "音符更好：每个分轨只含一种乐器",
        "noYue": "精确的音符需要 YuE2，但它尚未安装。",
        "noTrack": "这个片段不是曲库中的曲目，所以只能用快速方式读取。",
        "noAudio": "这个片段的音频尚未加载。",
        "listening": "正在听音符… {pct}%",
        "starting": "正在为 MuScriptor 启动 YuE2…（第一次需要一些时间）",
        "queued": "正在等待显卡…",
        "running": "MuScriptor 正在写音符…",
        "reading": "正在读取音符…",
        "busy": "显卡正忙：正在生成版本，或正在由歌曲写音符。请在完成后再试。",
        "startFailed": "YuE2 没有启动，所以没有写出音符。",
        "failed": "无法由这段音频写出音符：{error}",
        "none": "这个片段中没有听到音符。",
        "done": "已在下方的新轨道上添加 {n} 个音符。 | 已在下方的新轨道上添加 {n} 个音符。",
        "doneDrums": "已在下方的新鼓轨道上添加 {n} 个鼓点。 | 已在下方的新鼓轨道上添加 {n} 个鼓点。",
        "snapped": "因为开启了吸附，它们已吸附到网格上。",
        "cancel": "取消",
        "cancelled": "已停止：没有添加任何内容。",
        "laneName": "{name}（音符）",
        "drumLaneName": "{name}（鼓点）"
      },
      "writePart": {
        "title": "写一个声部",
        "open": "写一个声部",
        "openTip": "在这条轨道上写一个声部：根据和弦、节奏，或交给助手",
        "where": "在“{name}”上，从第 {bar} 小节起",
        "ready": "立即完成，不用模型",
        "bass": "根据和弦写贝斯",
        "bassStyles": {
          "roots": "根音",
          "octaves": "八度",
          "walk": "行进"
        },
        "drums": {
          "house": "鼓：浩室",
          "rock": "鼓：摇滚",
          "hiphop": "鼓：嘻哈",
          "halftime": "鼓：半拍"
        },
        "voice": "第二声部",
        "voiceStyles": {
          "thirdBelow": "低三度",
          "sixthBelow": "低六度"
        },
        "chordsFrom": "来自其他轨道的和弦：{chords}",
        "noChords": "其他轨道在这里没有音符，没有可跟随的和弦：改用调内的和弦 {chord}。",
        "noMelody": "这里没有其他轨道演奏旋律，所以没有可以配第二声部的对象。",
        "melodyFrom": "配在“{name}”的旋律之下",
        "bars": "小节",
        "barsLess": "少一小节",
        "barsMore": "多一小节",
        "assistant": "交给助手",
        "assistantTrial": "交给助手（试用功能）",
        "trial": "试用功能",
        "trialHint": "这些由一个小模型来写，常常写得不好。现成的声部始终可用。",
        "placeholder": "例如：为这些和弦写一条贝斯线",
        "role": "声部",
        "roles": {
          "bass": "贝斯",
          "melody": "旋律",
          "chords": "和弦"
        },
        "write": "写",
        "another": "另一个版本",
        "anotherTip": "助手重新写一遍（换一个种子），替换上一个",
        "unreadable": "助手写出的音符无法读取。请重试。",
        "failed": "助手没能写出这个声部。请重试，或换一种方式提出要求。",
        "maxBars": "助手一次最多写 {n} 小节。",
        "frozen": "这条轨道已冻结。取消冻结后才能添加音符。",
        "done": "已在第 {bar} 小节添加了 {n} 小节的声部。",
        "moved": "播放头所在的小节已被占用，所以从第一个空闲的小节开始。",
        "shorter": "助手写了 {n} 小节。 | 助手写了 {n} 小节。",
        "replaced": "另一个版本已替换上一个。按 Ctrl+Z 可找回上一个。"
      },
      "add": {
        "midi": "MIDI 文件"
      },
      "hotkeys": {
        "title": "钢琴卷帘",
        "newClip": "新建音符片段（在乐器或鼓轨道的空白处），或打开一个",
        "delete": "删除选中的音符",
        "copy": "复制和粘贴音符",
        "duplicate": "复制选中的音符",
        "all": "选择所有音符",
        "transpose": "选中的音符上移或下移（Shift：一个八度）",
        "nudge": "选中的音符沿网格移动（Shift：一小节）",
        "space": "播放和暂停编辑器",
        "play": "用电脑键盘演奏音符（已开启“用键盘演奏”，且钢琴卷帘获得焦点）",
        "octave": "键盘降低或升高一个八度",
        "inKey": "开启“音符保持在调内”时：移动调内的一步",
        "record": "录制：先打一小节节拍声，然后你弹的内容写在播放头处；停止或空格键结束"
      }
    }
  },
  "promptHelp": {
    "yue2": {
      "style": {
        "title": "YuE2：如何写风格",
        "lead": "YuE2 的风格是一行用逗号分隔的英文词和短语。作者建议写明歌曲的语言、流派、声音、乐器和速度。这一行会原样传给模型。",
        "sections": [
          {
            "id": "order",
            "title": "这一行由什么组成",
            "head": [
              "内容",
              "YuE2 作者的写法"
            ],
            "code": "second",
            "rows": [
              [
                "歌曲语言",
                "English, Mandarin"
              ],
              [
                "流派",
                "warm piano pop, contemporary pop, jazz-funk, City Pop"
              ],
              [
                "声音",
                "expressive female voice, warm female vocal, warm lead vocal, intimate female jazz vocal"
              ],
              [
                "演唱方式",
                "clear diction, natural English phrasing, unhurried phrasing"
              ],
              [
                "乐器",
                "acoustic piano, Rhodes piano, electric guitar, synth, upright bass, tenor saxophone"
              ],
              [
                "贝斯和鼓",
                "rounded bass, groovy bass, light drums, tight drums, brushed drums, restrained drums"
              ],
              [
                "情绪",
                "upbeat, danceable, energetic, joyful, relaxed, neon city night"
              ],
              [
                "旋律与和声",
                "lyrical memorable melody, spacious modern harmony"
              ],
              [
                "空间感",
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
            "title": "值得一试的词",
            "intro": "这些词不在 YuE2 作者的示例里，但音乐模型通常能理解。一次加一个，用耳朵对比。",
            "head": [
              "内容",
              "词"
            ],
            "code": "second",
            "rows": [
              [
                "流派",
                "synthwave, lo-fi hip hop, indie rock, power metal, trap, house, drum and bass, bossa nova, folk ballad"
              ],
              [
                "情绪",
                "melancholic, dreamy, nostalgic, dark, triumphant, intimate"
              ],
              [
                "声音",
                "male baritone, breathy vocal, raspy vocal, powerful vocal, choir"
              ],
              [
                "音质",
                "80s, vintage, polished, raw, warm, spacious reverb"
              ]
            ]
          },
          {
            "id": "rules",
            "title": "如何书写",
            "tone": "tips",
            "items": [
              "先写歌曲的语言，例如 English 或 Spanish。作者的大多数示例都是这样开头的。他们只展示了英语和普通话，所以其他语言要用耳朵检验。",
              "作者的示例通常有 5 到 9 个短语。这不是规则：写得更长也可以。",
              "要具体：“brushed drums”比“drums”说得更多，“warm piano pop”比“pop”说得更多。",
              "可以用“no”排除某样东西：作者用过“no guitar”。但不保证模型会照做。",
              "把速度写成数字：88 BPM。对模型来说这只是一个愿望；用音符设定速度更精确。",
              "当歌曲按音符演唱时，旋律来自这些音符，而风格决定声音和编曲。"
            ]
          },
          {
            "id": "limits",
            "title": "风格做不到的事",
            "tone": "note",
            "items": [
              "“instrumental”这个词去不掉人声。要做没有演唱的音乐，请勾选歌词上方的“无人声”。",
              "不能把不同的段落交给不同的歌手：整首歌的声音只描述一次。",
              "歌手或乐队的名字不能保证任何结果。请描述声音本身。",
              "作者有时会写调（G major），但没有人证实它有效。调由音符决定。"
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
                "label": "试验",
                "text": "English, melancholic synth-pop, warm female vocal, analog synths, electric bass, tight drums, clear diction, 104 BPM"
              },
              {
                "label": "试验",
                "text": "English, acoustic folk ballad, warm male vocal, acoustic guitar, upright bass, brushed drums, unhurried phrasing, 76 BPM"
              }
            ]
          }
        ]
      },
      "lyrics": {
        "title": "YuE2：如何写歌词",
        "lead": "只写应该被听到的词。YuE2 拿到的是完整且未经编辑的文本，所以你留在里面的任何备注都可能被唱出来。关于声音和演唱方式的一切都属于“风格”。",
        "sections": [
          {
            "id": "tags",
            "title": "段落标签",
            "intro": "在“分块”视图里，标签由表单写入。在“文本”视图里，标签放在方括号中，独占一行。以下是作者示例中的标签：英文、首字母大写、不带数字。",
            "head": [
              "标签",
              "含义"
            ],
            "code": "first",
            "rows": [
              [
                "[Intro]",
                "开场。作者让这个标签下不写词：写在它下面的词很可能会被唱出来。"
              ],
              [
                "[Verse]",
                "主歌：叙述故事，每次都是新词。"
              ],
              [
                "[Pre-Chorus]",
                "通向副歌的过渡。"
              ],
              [
                "[Chorus]",
                "副歌：核心意思，逐字重复。"
              ],
              [
                "[Interlude]",
                "纯器乐段落，同样没有词。"
              ],
              [
                "[Bridge]",
                "桥段：接近结尾的新转折。"
              ],
              [
                "[Outro]",
                "结尾：几行简短的句子。"
              ]
            ]
          },
          {
            "id": "layout",
            "title": "如何排版文本",
            "items": [
              "标签单独一行，词写在它下面，段落之间空一行。",
              "作者的主歌、前副歌和桥段都是 4 行。副歌可以是双倍的：空一行后再重复同样的 4 行。",
              "每行一个短语。同一段里各行的长度要大致相同：在作者的一个示例中，每行都是 7 个音节。",
              "副歌每次都要完整写出。",
              "行数越多，歌曲越长。预估时长显示在歌词上方。"
            ]
          },
          {
            "id": "rules",
            "title": "值得了解",
            "tone": "tips",
            "items": [
              "圆括号对模型来说是普通文本。可以用它写和声行：(yes, I can)。它也可能把 (whisper) 这样的提示唱出来。",
              "数字和缩写写成单词更稳妥，按读音来写：“twenty-five”，而不是“25”。",
              "每种语言用它自己的文字书写。",
              "当歌曲按你的音符演唱时，音节数要和音符数大致相同。否则歌词会被拉长或压缩。",
              "避免使用尖括号里的词，例如 <music>：模型的内部标记就是这个样子。"
            ]
          },
          {
            "id": "fix",
            "title": "如果结果不对",
            "head": [
              "问题",
              "可以试试"
            ],
            "rows": [
              [
                "歌曲太短",
                "增加行数，或在表单底部设定长度。"
              ],
              [
                "歌曲中途中断",
                "调高长度，或缩短文本：风格、歌词、音符和音乐共用同一份额度。"
              ],
              [
                "歌词挤成一团",
                "把长行拆成两行，并让各行长度均匀。"
              ],
              [
                "模型把备注唱出来了",
                "把它从歌词里去掉，改在“风格”里表达同样的意思。"
              ],
              [
                "用错了语言演唱",
                "把语言放在“风格”的最前面，然后再生成一个版本。"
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
        "title": "ACE-Step：如何写风格",
        "lead": "ACE-Step 既能理解用逗号分隔的标签，也能理解普通的句子：作者用不同的格式训练过它。更重要的是写出能听到的东西，并且不要自相矛盾。细节越多，控制越强；越少，模型自己发挥得越多。",
        "sections": [
          {
            "id": "dims",
            "title": "可以描述什么",
            "intro": "作者指南中的分组和词。不必全部都用：挑对你重要的即可。",
            "head": [
              "内容",
              "词"
            ],
            "code": "second",
            "rows": [
              [
                "流派",
                "pop, rock, jazz, electronic, hip-hop, R&B, folk, classical, lo-fi, synthwave"
              ],
              [
                "情绪",
                "melancholic, uplifting, energetic, dreamy, dark, nostalgic, euphoric, intimate"
              ],
              [
                "乐器",
                "acoustic guitar, piano, synth pads, 808 drums, strings, brass, electric bass"
              ],
              [
                "质感",
                "warm, bright, crisp, muddy, airy, punchy, lush, raw, polished"
              ],
              [
                "年代",
                "80s synth-pop, 90s grunge, 2010s EDM, vintage soul, modern trap"
              ],
              [
                "录音与混音",
                "lo-fi, high-fidelity, live recording, studio-polished, bedroom pop"
              ],
              [
                "声音",
                "female vocal, male vocal, breathy, powerful, falsetto, raspy, choir"
              ],
              [
                "律动",
                "slow tempo, mid-tempo, fast-paced, groovy, driving, laid-back"
              ],
              [
                "歌曲结构",
                "building intro, catchy chorus, dramatic bridge, fade-out ending"
              ]
            ]
          },
          {
            "id": "rules",
            "title": "如何书写",
            "tone": "tips",
            "items": [
              "具体胜过笼统：用“sad piano ballad with female breathy vocal”，而不是“a sad song”。",
              "BPM 数值、调和拍号不要写在风格里：它们在“设置”中有各自的字段。像“slow tempo”或“driving”这样的词，只要和速度字段一致就没问题。",
              "不要让对立的东西相互冲突。如果想要弦乐又要金属，就说明一个如何变成另一个：“starts with soft strings, then heavy metal guitars, ends with strings alone”。",
              "想让某样东西更强，就用别的说法再重复一遍。",
              "用英文书写，即使歌曲是别的语言：作者的所有示例都是英文。",
              "作者指南给出的数字是最多 512 个字符。太长的风格，模型不会读到末尾。"
            ]
          },
          {
            "id": "match",
            "title": "风格和歌词必须一致",
            "tone": "note",
            "intro": "风格描述整首歌，歌词里的标签描述它的各个部分。模型不擅长化解两者之间的矛盾。",
            "items": [
              "风格里是小提琴，歌词里是 [Guitar Solo]：请用 [Violin Solo]。",
              "风格里是平静的民谣，歌词里是 [explosive]：两者保留一个。",
              "风格里是女声，歌词里是 [Verse - Male]：选一种声音，或在风格里把两者都写上。"
            ]
          },
          {
            "id": "fix",
            "title": "如果结果不对",
            "head": [
              "问题",
              "可以试试"
            ],
            "rows": [
              [
                "听起来太普通",
                "加上质感和年代：warm, raw, 70s live recording。"
              ],
              [
                "缺少某种乐器",
                "把它描述得更详细，并在段落标签里再重复一次：[Intro - piano]。"
              ],
              [
                "速度不对",
                "在“速度”字段里设定，并去掉风格中与之矛盾的词。"
              ],
              [
                "差不多对了",
                "保持风格不变：多生成几个版本，挑最好的。"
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
                "label": "标签",
                "text": "80s synthwave, nostalgic, female vocal, breathy, analog synths, punchy drums, polished, driving"
              },
              {
                "label": "标签",
                "text": "lo-fi hip hop, laid-back, warm, jazzy piano chords, dusty drums, soft male vocal, bedroom pop"
              },
              {
                "label": "一句话",
                "text": "Dark modern trap with deep 808 bass and crisp hi-hats, raspy male rap vocal, sparse verses and a catchy melodic chorus, studio-polished."
              }
            ]
          }
        ]
      },
      "lyrics": {
        "title": "ACE-Step：如何写歌词",
        "lead": "ACE-Step 的歌词像剧本：有词，也有方括号里的标签，说明每个部分发生什么。在“分块”视图里，表单会写入主要标签；在“文本”视图里，你可以写任何标签。",
        "sections": [
          {
            "id": "tags",
            "title": "段落标签",
            "intro": "标签单独一行，段落之间空一行。没有词的标签会给音乐留出空间。",
            "head": [
              "标签",
              "含义"
            ],
            "code": "first",
            "rows": [
              [
                "[Intro]",
                "开场。"
              ],
              [
                "[Verse], [Verse 1]",
                "主歌。编号可有可无。"
              ],
              [
                "[Pre-Chorus]",
                "通向副歌的过渡，张力增强。"
              ],
              [
                "[Chorus], [Final Chorus]",
                "副歌，以及最后一次、最强的副歌。"
              ],
              [
                "[Bridge]",
                "桥段：结尾前的一个转折。"
              ],
              [
                "[Build]",
                "能量上升。"
              ],
              [
                "[Drop]",
                "Drop：电子音乐中的释放。"
              ],
              [
                "[Breakdown]",
                "乐器更少，空气感更多。"
              ],
              [
                "[Instrumental]",
                "没有演唱的部分。"
              ],
              [
                "[Guitar Solo], [Piano Interlude]",
                "指定乐器的独奏或间奏。"
              ],
              [
                "[Outro], [Fade Out]",
                "结尾和渐弱。"
              ],
              [
                "[Silence]",
                "静默。"
              ]
            ]
          },
          {
            "id": "voice",
            "title": "演唱方式与能量",
            "intro": "这些指示同样写在方括号里：单独一行，或写在段落标签里的破折号后面，例如 [Bridge - whispered]。",
            "head": [
              "标记",
              "含义"
            ],
            "code": "first",
            "rows": [
              [
                "[whispered]",
                "耳语"
              ],
              [
                "[raspy vocal]",
                "沙哑"
              ],
              [
                "[falsetto]",
                "假声"
              ],
              [
                "[powerful belting]",
                "全力放声"
              ],
              [
                "[spoken word]",
                "说话或朗诵"
              ],
              [
                "[harmonies]",
                "几个声音和声"
              ],
              [
                "[call and response]",
                "声音互相应答"
              ],
              [
                "[ad-lib]",
                "人声即兴"
              ],
              [
                "[low energy], [high energy]",
                "平静、有力"
              ],
              [
                "[building energy], [explosive]",
                "渐强、爆发"
              ]
            ]
          },
          {
            "id": "signs",
            "title": "括号和字母",
            "head": [
              "你写",
              "作用"
            ],
            "code": "first",
            "rows": [
              [
                "[Chorus - anthemic]",
                "破折号后只写一个细节。连着写好几个，模型会糊涂，或者把标签唱出来。"
              ],
              [
                "We rise again (again)",
                "圆括号给出和声或回声。括号里的词会被唱出来，所以像 (whisper) 这样的指示不要写在里面。"
              ],
              [
                "WE RISE AGAIN!",
                "大写会让它更强，接近喊叫。"
              ],
              [
                "Aliiive",
                "拉长的元音。它不可靠：模型可能跳过它，或者读错。"
              ]
            ]
          },
          {
            "id": "rules",
            "title": "如何写每一行",
            "tone": "tips",
            "items": [
              "每行 6 到 10 个音节效果最好。各段中相同位置的行，长度要相等，相差一两个音节以内。",
              "一行应该一口气能唱完。长的拆成两行。",
              "给整首歌选一个主要意象，从几个角度去写。堆砌漂亮的词（“neon skies, electric hearts”）听起来是空洞的。",
              "副歌每次唱到时都要写出来。",
              "要做没有演唱的音乐，请勾选歌词上方的“无人声”。",
              "词用歌曲的语言写，标签用英文写。"
            ]
          },
          {
            "id": "length",
            "title": "需要多少文本",
            "intro": "作者的估算。在慢歌里，同样的词需要更长时间。拿不准时，选更长的时长：否则歌会显得仓促。",
            "head": [
              "歌曲包含什么",
              "时长"
            ],
            "rows": [
              [
                "2 段主歌和 2 段副歌",
                "2:00–2:30 起"
              ],
              [
                "同上，再加桥段",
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
                "独奏或间奏",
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
        "title": "ACE Music：如何写风格",
        "lead": "ACE Music 对句子形式的描述和用逗号分隔的标签同样适用。模型先写一份计划：速度、调、拍号、时长、语言，以及它自己对你的风格更详细的版本。然后根据这份计划生成音乐。",
        "sections": [
          {
            "id": "dims",
            "title": "描述什么",
            "intro": "这些词来自作者的两百个示例，各行的顺序遵循他们的建议。",
            "head": [
              "内容",
              "词"
            ],
            "code": "second",
            "rows": [
              [
                "流派",
                "honky tonk, retrowave, synthwave, bossa nova, symphonic metal, nu-disco, rocksteady, chamber pop, afro-fusion, lo-fi hip hop"
              ],
              [
                "声音",
                "warm male vocals, expressive female vocal, raspy, breathy, falsetto, belting, duet, choir, gang vocals, stacked harmonies, rap flow"
              ],
              [
                "乐器",
                "fingerpicked acoustic guitar, upright bass, brushed drums, Rhodes, pedal steel, 808s, synth pads, brass stabs, saxophone solo, accordion"
              ],
              [
                "情绪",
                "melancholic, bittersweet, anthemic, intimate, uplifting, nostalgic, dramatic, tender, hopeful"
              ],
              [
                "混音",
                "clean modern mix, wide spacious mix, crisp, polished, lo-fi, vinyl crackle, gated reverb, close-mic dry production"
              ],
              [
                "节奏",
                "four-on-the-floor, syncopated, half-time, shuffle, walking bass, offbeat chops, double-kick"
              ],
              [
                "歌曲结构",
                "intimate verses, chorus widens, half-time bridge, builds to a powerful final chorus"
              ]
            ]
          },
          {
            "id": "rules",
            "title": "如何书写",
            "tone": "tips",
            "items": [
              "准确的子流派胜过笼统的词：用“honky tonk”而不是“country”，用“metalcore”而不是“rock”。",
              "描述声音，而不是某位艺术家。只需写出少见乐器的名字：oud、guzheng、pan flute。",
              "作者的示例有一半超过 350 个字符，但也有短到 30 个字符的。",
              "速度、调和拍号请在“设置”里各自的字段中设定。写在风格里只是一个提示：在我们的检验中，计划只在约三分之一的歌曲里保留了所写的速度。",
              "不要自相矛盾。对于“a slow, high-energy dance track”，计划只会取其一，而且不一定是你想要的那一个。",
              "风格用英文写，歌词用歌曲的语言写。作者称这是最稳妥的组合。风格里用别的语言也是允许的。",
              "如果差不多满意，先换一个种子试试，然后再改词。"
            ]
          },
          {
            "id": "lock",
            "title": "“按原样保留我的风格”",
            "tone": "note",
            "items": [
              "不勾选时，计划会扩写你的风格，可能加入你没要求的乐器和声音。",
              "勾选后，你的词保持不变。当每一个词都很重要，或你想要精简的编制时，这会有帮助。",
              "它不能保证只有一件独奏乐器：模型仍可能加入别的乐器。",
              "它不会固定速度或调；它们有各自的字段。"
            ]
          },
          {
            "id": "instrumental",
            "title": "没有演唱的音乐",
            "items": [
              "在风格里写“instrumental”，并描述音乐如何发展：什么先进入，哪里安静下来，高潮在哪里。",
              "歌词里只留段落标签，或什么都不留。哪怕只有一行词，也会让这首曲子变成歌曲。"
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
                "label": "无演唱",
                "text": "Cinematic instrumental. A lone felt piano opens quietly, warm strings join in the middle, then full orchestra and deep drums build to a hopeful climax before the piano returns alone. Wide, spacious mix."
              }
            ]
          }
        ]
      },
      "lyrics": {
        "title": "ACE Music：如何写歌词",
        "lead": "歌词对歌曲的引导不亚于风格：在段落标签后面，你可以说明谁在唱、什么在演奏。作者的几乎所有示例都是这样写的。",
        "sections": [
          {
            "id": "tags",
            "title": "段落标签",
            "intro": "标签单独一行，段落之间空一行。无论歌曲是什么语言，标签都用英文书写。",
            "head": [
              "标签",
              "含义"
            ],
            "code": "first",
            "rows": [
              [
                "[Intro]",
                "开场，通常没有词。"
              ],
              [
                "[Verse 1], [Verse 2]",
                "主歌。带编号。"
              ],
              [
                "[Pre-Chorus]",
                "通向副歌的过渡。"
              ],
              [
                "[Chorus]",
                "副歌。不带编号。"
              ],
              [
                "[Post-Chorus]",
                "紧跟在副歌之后的一小段。"
              ],
              [
                "[Bridge]",
                "桥段：接近结尾的新转折。"
              ],
              [
                "[Final Chorus]",
                "最后一次、最大的副歌。"
              ],
              [
                "[Guitar Solo], [Instrumental Break]",
                "没有词的独奏和间断。"
              ],
              [
                "[Breakdown], [Build]",
                "能量下降，然后上升。"
              ],
              [
                "[Outro]",
                "结尾。"
              ]
            ]
          },
          {
            "id": "notes",
            "title": "破折号后面的说明",
            "intro": "引导一个段落最有力的方式：[Chorus - Full Band, Stacked Harmonies]。通常是一到三个简短的英文短语，用逗号分隔。",
            "head": [
              "关于",
              "作者怎么写"
            ],
            "code": "second",
            "rows": [
              [
                "谁来唱",
                "Male Lead, Female Vocal, Male & Female Duet, Gang Vocals, Stacked Harmonies, Choir"
              ],
              [
                "演唱方式",
                "Whispered, Spoken Word, Falsetto, Rap, Ad-libs"
              ],
              [
                "什么在演奏",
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
            "title": "还可以写什么",
            "head": [
              "你写",
              "作用"
            ],
            "code": "first",
            "rows": [
              [
                "(Ooh-ooh)",
                "和声与即兴：单独一行，或放在一行的末尾。圆括号里的一切都会被唱出来，所以指示不要写在里面。"
              ],
              [
                "Na na na, hey!",
                "拟声的“啦啦”类唱腔按发音写。"
              ],
              [
                "[Guitar Solo - Twangy Telecaster Lick]",
                "标签下面没有歌词行，就得到没有演唱的音乐。"
              ],
              [
                "[Verse 1 - Male Lead], [Verse 2 - Female Lead]",
                "按段落的二重唱。在风格里也要提一下。这是请求，不是设置：模型可能不照做。"
              ]
            ]
          },
          {
            "id": "rules",
            "title": "如何写每一行",
            "tone": "tips",
            "items": [
              "每行一个短语。作者的英文歌里，常见的一行约 35 个字符。行太长，模型会匆匆带过。",
              "同一段里各行长度要相近。作者通常主歌约 5 行，副歌 6 行，前副歌或桥段 4 行。",
              "副歌每次都要写出来：只写一次，就只唱一次。你可以在每次重复时改动标签说明，让歌曲有所发展。",
              "作者很少在行尾加句号或逗号，但保留“?”和“!”。他们不会整行都用大写。",
              "不要用表情符号、行号和备注。",
              "风格和歌词加起来必须在 4096 个字符以内。"
            ]
          },
          {
            "id": "length",
            "title": "需要多少文本",
            "intro": "时长设为“自动”时由模型来选。这是我们检验中得到的结果，波动很大。当你自己设定时长时，词太少会留下很长的纯器乐段，多出来的词则可能放不下。",
            "head": [
              "演唱的行数",
              "歌曲时长"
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
              "对于 3 分钟的歌曲，作者建议两段主歌、一段前副歌、两到三段副歌和一段桥段。"
            ]
          },
          {
            "id": "lang",
            "title": "其他语言的歌曲",
            "items": [
              "用该语言自己的文字书写歌词，不要用拉丁字母：模型靠文本判断语言。风格和标签仍用英文。",
              "30 种语言的样例在“ACE Music 示例”里。",
              "声音听起来发金属味？打开“性能设置”旁边的“?”：里面有一组值得一试的数值。"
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
        "title": "Stable Audio：如何写风格",
        "lead": "Stable Audio 是从采样库和音乐库中学来的，所以最能理解那种方式的描述：用英文写一句或几句话，说明听到什么、是怎么录的。它不能唱出可辨的歌词，所以这里没有歌词字段。",
        "sections": [
          {
            "id": "music",
            "title": "音乐",
            "intro": "从主要的东西写到细节：流派、乐器和节奏、情绪，然后是发展和音色。",
            "head": [
              "内容",
              "怎么说"
            ],
            "code": "second",
            "rows": [
              [
                "流派和年代",
                "UK bass-flavoured tech-house, 90s garage rock, dream-like synthpop, jazz ballad"
              ],
              [
                "乐器及其音色",
                "close-mic'd electric piano, tape-driven rattly drum kit, syncopated 808 bass, gliding synth leads"
              ],
              [
                "节奏",
                "pumping four-to-the-floor kick, brushed drums, laid-back swing"
              ],
              [
                "情绪或场景",
                "the last tune of a DJ set, a long car journey with friends, a 70s TV show theme"
              ],
              [
                "发展",
                "long filtered build, synth leads that build to a climax, drums drop out"
              ],
              [
                "录音",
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
            "title": "声音",
            "intro": "回答三个问题：什么在发声，发生了什么，是怎么录的。",
            "head": [
              "内容",
              "怎么说"
            ],
            "code": "second",
            "rows": [
              [
                "声源和材质",
                "wooden desk drawer, 14-inch hi-hats, heavy metal gate, glass bottle"
              ],
              [
                "动作",
                "slamming shut, creaking open slowly, played tightly closed, dropped onto concrete"
              ],
              [
                "衰减",
                "very fast decay, zero ring, long reverb tail"
              ],
              [
                "地点",
                "in a stone hallway, outdoors, in a dead room, underwater"
              ],
              [
                "距离和移动",
                "close-up, distant, muffled, passing from left to right, approaching then fading away"
              ],
              [
                "事件顺序",
                "metal hit, then glass break, then wood crack"
              ],
              [
                "录音与处理",
                "vintage ribbon mic, natural recording, a touch of analog distortion"
              ]
            ]
          },
          {
            "id": "tags",
            "title": "辅助标签",
            "intro": "它们是可选的，但作者推荐使用：结果会更连贯。如果你没写 TrackType 标签，表单会自己添加一个（设置“添加服务标签”）。",
            "head": [
              "标签",
              "用途"
            ],
            "code": "first",
            "rows": [
              [
                "TrackType: Music, VocalType: Instrumental",
                "整条没有人声的曲目。"
              ],
              [
                "TrackType: Instrument",
                "单件乐器或单个声部。放在最前面。"
              ],
              [
                "TrackType: SFX",
                "一个声音或采样。"
              ],
              [
                "Genre: Funk, Genre: Jazz",
                "流派。写几个都可以，甚至不相关的也行。"
              ],
              [
                "Instruments: Guitar, Bass, Piano",
                "乐器阵容。"
              ],
              [
                "Format: Duo",
                "几件乐器一起，例如二重奏。"
              ]
            ]
          },
          {
            "id": "length",
            "title": "该选多长的时长",
            "intro": "时长在它自己的字段里设定，不要写在文字里。时长与描述的内容相称时效果更好：关门声用不着一分钟。Medium 模型最长到 6:20，small 模型最长到 2:00。",
            "head": [
              "你要做的是",
              "时长"
            ],
            "rows": [
              [
                "一下敲击、一声咔哒",
                "1–3 秒"
              ],
              [
                "一个动作：脚步声、一扇门",
                "3–6 秒"
              ],
              [
                "背景声：雨、街道",
                "6–15 秒或更长"
              ],
              [
                "一段循环",
                "6–20 秒"
              ],
              [
                "单件乐器的声部",
                "20–180 秒"
              ]
            ]
          },
          {
            "id": "rules",
            "title": "如何书写",
            "tone": "tips",
            "items": [
              "只用英文：模型对其他语言的理解较差。你可以在“用助手写”窗口里用自己的语言描述想法，由它写出英文描述。",
              "把最重要的放在最前面。模型读取 256 个词元，约 150 个词，其余的会被悄悄丢掉。",
              "说明乐器听起来怎样、是怎么录的：用“delicate finger picking, cavernous reverb”，而不只是“guitar”。",
              "描述你想听到的东西。“要避免的内容”字段只有在“贴合描述的程度”不是 1 时才起作用。",
              "把速度写成数字，但要用耳朵核对：作者不承诺精确。关于调，他们什么也没说。",
              "像“singer”或“vocals”这样的词以及歌词行都没有帮助：最多得到一个听不清的人声仿制品。",
              "模型不保证无缝循环：你可能需要修剪接缝处。"
            ]
          },
          {
            "id": "examples",
            "title": "示例",
            "examples": [
              {
                "label": "音乐",
                "text": "House music that encapsulates the feeling of being at a festival in the sunny weather with all your friends 124 BPM"
              },
              {
                "label": "音乐",
                "text": "A dream-like Synthpop instrumental that would accompany a dream-sequence in a surrealist movie 120 BPM"
              },
              {
                "label": "声部",
                "text": "TrackType: Instrument, a sombre solo acoustic guitar track with cavernous reverb and delicate finger picking."
              },
              {
                "label": "声部",
                "text": "TrackType: Instrument, Format: Duo, a dynamic Latin drums and percussion track."
              },
              {
                "label": "声音",
                "text": "A classic, natural recording of 14-inch hi-hats played tightly closed. Zero ring and a very fast decay."
              },
              {
                "label": "声音",
                "text": "Wooden door creaking open slowly in an old house, echoing interior, eerie tone."
              },
              {
                "label": "背景声",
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
          "title": "选择引擎",
          "text": "打开“创建”：引擎在左侧，有 YuE2、ACE-Step、Stable Audio 和 ACE Music。第一首带人声的歌请选 YuE2。引擎停止时，表单的主按钮写着“启动 YuE2-3B 并创建”：它会自己启动引擎。第一次启动需要几分钟。"
        },
        {
          "title": "描述歌曲",
          "text": "在表单里输入歌词和风格。或者点表单标题里的“用助手写”，用一句话描述想法：助手会把各字段填好。选好时长和版本数，然后点主按钮。"
        },
        {
          "title": "试听各个版本",
          "text": "各个版本会出现在表单旁边的会话里（手机上在表单下方）。等待时，版本那一行会显示正在发生什么：先是引擎启动，然后是歌曲生成。做好的一切都会自动保存到曲库。"
        },
        {
          "title": "拆分为分轨",
          "text": "人声、鼓、贝斯和其他，一键完成：版本菜单里的“拆分为分轨”、曲库里的“分轨与音符”标签页，或直接在编辑器里。"
        },
        {
          "title": "在编辑器里搭建",
          "text": "把分轨摆到各条轨道上，用 AI 编曲助手添加声部，设置效果。"
        },
        {
          "title": "导出",
          "text": "混缩为 WAV 或 MP3，或者连同 Reaper 工程或 DAWproject 一起导出各条轨道。"
        }
      ],
      "compare": [
        {
          "label": "最适合",
          "ace": "快速出歌和纯音乐，连续生成许多变体",
          "yue": "一次生成带人声的完整歌曲",
          "sa3": "纯音乐、音效和采样；在编辑器里补全并续写音频",
          "am": "最长 10 分钟、48 kHz 的带人声歌曲，音符可见、可编辑"
        },
        {
          "label": "基于曲目创作",
          "ace": "翻唱、重绘一段、添加声部、提取声部、续写",
          "yue": "按另一首曲目的旋律做歌：先选“旋律”，再在表单里选“我的”，用 SheetSage2 或 MIDI 文件",
          "sa3": "重绘一个范围、续写、换一种风格翻唱（音频到音频）；不能在混音上做声部",
          "am": "翻唱曲库中的任何曲目（会跟随它的旋律和和弦）；从某一点起重新生成一个版本；由歌曲生成音符"
        },
        {
          "label": "你自己的风格",
          "ace": "用你自己的曲目训练的 LoRA",
          "yue": "不支持",
          "sa3": "不支持（计划支持 LoRA）",
          "am": "不支持（风格就是描述；“按原样保留我的风格”可以让它原样保留）"
        },
        {
          "label": "时长",
          "ace": "10 到 300 秒，每次运行生成 1、2 或 4 个版本",
          "yue": "取决于歌词长度，或 1 到 8 分钟；每次运行生成 1 到 4 个版本",
          "sa3": "最长 6 分钟（medium）或 2 分钟（small）；每次运行生成 1、2 或 4 个版本，时长以秒计",
          "am": "最长 10 分钟（留空：由歌词决定，至少 30 秒）；每次运行生成 1 到 4 个版本"
        },
        {
          "label": "MIDI",
          "ace": "不支持",
          "yue": "曲目或分轨转 MIDI (MuScriptor)",
          "sa3": "不支持",
          "am": "音符可导出为 MIDI，并导出到 DAW"
        },
        {
          "label": "许可证",
          "ace": "MIT：允许商用；发布前请查看最新条款",
          "yue": "CC BY-NC 4.0，并附创作者许可：个人可以出售自己的歌曲并从中获利；公司需要许可证",
          "sa3": "Stability AI Community License：年收入低于 100 万美元可免费使用；仅限纯音乐，不含人声",
          "am": "ACE Music v1 Flash Community License：输出内容可免费使用，包括商用；需注明 ACE Music (acemusic.ai)"
        }
      ]
    },
    "helpSections": {
      "idea": {
        "text": "在首页用一两句话描述一首歌、一段纯音乐或一个声音，并选择引擎；歌词语言和由谁来写提示词在“更多”里。在“写歌词和风格”（ACE-Step 纯音乐则是“写风格”）上，提示词助手（本地的 Qwen3.5 模型）会按引擎的格式写出提示词：风格标签、分段的歌词、速度和调。可以编辑、生成，或在引擎的表单里打开。对于声音，助手会写出 Stable Audio 的描述；没有助手的模型时，这句话会原样放进它的表单。在“创建”页面，YuE2 和 ACE Music 表单标题里的“用助手写”按钮，以及 ACE-Step“自己的歌词”里的同名按钮，作用相同；在 ACE-Step 的“根据描述”模式和 Stable Audio 里，则是字段内部的 ✦ 按钮。助手的模型和运行设备在“模型与设置”中设定。"
      },
      "local": {
        "text": "生成在这台电脑上运行，不使用云服务；模型只在首次启动时下载一次。模型有各自的许可证，生成的曲目遵循制作它的模型的许可证：见页脚的“模型与许可证”。YuE2-3B 对独立行事的个人免费，包括商用；公司需要向其作者获取许可证。"
      }
    }
  },
  "footer": {
    "yueNote": "权重为 CC BY-NC 4.0，并附个人创作者许可：独立行事的人可以发布、出售自己的歌曲并从中获利，包括客户委托的作品；公司需要向 YuE2 作者获取许可证。权重本身不得出售。用可选适配器制作的纯音乐仅限非商业用途。",
    "demucsNote": "分轨拆分。代码为 MIT；其作者表示，预训练权重的许可证并不明确。"
  },
  "home": {
    "engineLine": "{engine}: {what}",
    "openForm": "打开表单",
    "openFormTitle": "“创建”页上的 {engine} 表单；短语和类型会一并带过去",
    "reuseFailed": "找不到这首曲目的设置。",
    "recentSongs": "最近的歌曲",
    "takes": "{n} 个版本 | {n} 个版本",
    "byNotes": "按音符",
    "byNotesTip": "按给定的音符演唱",
    "takesGroup": "版本",
    "takePlaying": "正在播放",
    "takeFavorite": "已收藏",
    "moreTakes": "另有 {n} 个版本 | 另有 {n} 个版本",
    "fewerTakes": "收起多余的版本"
  },
  "aceGen": {
    "modeDescribeShort": "描述",
    "modeOwnShort": "歌词",
    "lengthOwn": "现在是你自己设定的时长：{v}。它在“全部参数”窗口里用滑块设定。",
    "manual": {
      "bpm": "速度，BPM"
    },
    "bySimpleLead": "ACE-Step 根据上面的风格创建歌曲时，会自己写歌词。如果想先阅读并修改，就现在让它写出来。",
    "bySimpleWrite": "现在写歌词",
    "bySimpleOwn": "自己写",
    "styleHintFull": "用逗号分隔的标签，或句子，最好用英文：模型作者的所有示例都是英文。"
  },
  "yueGen": {
    "instrumental": {
      "vocalsShort": "人声",
      "instrumentalShort": "无歌词"
    },
    "styleNonLatin": "{engine} 能理解英文的风格标签。如果不确定怎么命名风格，请点表单标题里的“用助手写”，用一句话描述想法：助手会挑选标签。",
    "manual": {
      "params": {
        "steps": "步数"
      }
    },
    "help": {
      "cot": {
        "lead": "计划是 YuE2 在发声之前写下的东西：旋律，以及随之而来的和弦。通常表单会根据“旋律”面板里的两个问题替你选好：YuE2 自己作曲时是“先想好旋律和和弦”，表单里有音符时是“按音符里的和弦演唱”。要自己设定计划，请用“全部参数”窗口“旋律”组里的“计划”一行；它默认是“自动”。“先想好旋律和和弦”这个复选框默认是开启的。"
      },
      "advanced": {
        "rules": [
          "先管好标签和歌词：如果歌“不是那个意思”，问题出在它们身上，而不是这些设置。参数只是打磨结果，不会改变它的性格。",
          "一次只改一个字段，种子不变——这样才能听出这次改动起了什么作用。换了种子，一切都会变。",
          "多生成几个版本胜过精细调节：用不同种子生成 3–4 个版本，通常比调一小时数字更有收获。"
        ]
      }
    }
  },
  "sa3Gen": {
    "examples": {
      "title": "示例描述",
      "hint": "点一下就会把描述放进“风格”；“恢复原来的内容”可以撤销。",
      "items": {
        "lofi": "学习用的 Lo-fi 嘻哈",
        "synthwave": "夜晚的 Synthwave",
        "ambient": "平静的氛围铺底",
        "drums": "放克鼓循环",
        "orchestra": "史诗般的管弦乐渐强",
        "rain": "窗上的雨",
        "forest": "黎明的森林",
        "door": "沉重的关门声",
        "whoosh": "快速的嗖声",
        "coins": "桌上的硬币"
      }
    },
    "manual": {
      "perVariant": "每个版本一条描述",
      "needTwo": "需要两个或更多版本"
    },
    "translateHint": "Stable Audio 最能理解英文：助手可以根据你的文字写出英文提示词，或者只是翻译它。",
    "perVariant": "每个版本一条描述",
    "perVariantHint": "每个版本有自己的文本，一次运行生成：在同样的设置下对两条描述做 A/B 对比。",
    "variantPrompt": "版本 {n}",
    "needPrompts": "请先描述每个版本。"
  },
  "editor": {
    "dock": {
      "tabs": {
        "roll": "音符",
        "mixer": "调音台",
        "sfx": "采样"
      }
    },
    "addTrack": "添加轨道",
    "start": {
      "title": "从哪里开始？",
      "library": "曲库里的曲目",
      "libraryHint": "一首成品歌曲：剪切、混音、拆分成人声和乐器。",
      "instrumentHint": "旋律、贝斯或和弦：画出音符，并选择演奏它们的音色。",
      "drumsHint": "为歌曲配的节奏：把敲击点放在网格上，由鼓组演奏。",
      "file": "电脑里的文件",
      "fileHint": "一首歌、一段录音或 MIDI。歌曲可以同时拆分为分轨并写出音符。",
      "drop": "可以把音频或 MIDI 直接拖放到这里。歌曲可以同时拆分为分轨并写出音符。",
      "adding": "正在添加…",
      "notes": "来自“创建”的音符",
      "notesHint": "旋律、乐器和和弦各成一条轨道。",
      "notesNone": "适用于你在“创建”页面写过音符的情况。现在还没有。",
      "midiHint": "来自其他程序的音符：每个声部成为一条轨道。"
    },
    "import": {
      "title": "这个文件要怎么处理？",
      "notes": "拆分为分轨并写出音符",
      "notesHint": "人声、鼓、贝斯和其余部分，每个下面都带着它的音符。可以修改它们，或用别的音色来演奏。",
      "notesEngine": "由 YuE2 写出音符。如果正在运行别的模型，它会停止。",
      "stems": "拆分为分轨",
      "stemsHint": "四条音频轨道：人声、鼓、贝斯和其余部分。",
      "asIs": "原样添加",
      "asIsHint": "一条轨道。以后还可以拆分。",
      "asIsOnly": "一条带有文件音频的轨道。",
      "noYue": "写音符需要 YuE2，但它尚未安装。",
      "noDemucs": "这需要 Demucs，但它尚未安装。",
      "progress": "正在导入“{name}”",
      "step": {
        "add": "文件",
        "stems": "分轨",
        "notes": "音符"
      },
      "count": "{n}/{total}",
      "now": {
        "add": "正在添加文件…",
        "stems": "正在拆分为分轨…",
        "starting": "正在启动 YuE2…",
        "queued": "正在等待显卡…",
        "notes": "正在写音符：{stem}。分轨已经在各自的轨道上，你可以继续使用。"
      },
      "notesLane": "音符：{name}",
      "stop": "停止",
      "retry": "重试",
      "stopped": "已停止。已完成的部分保留在轨道上。",
      "stoppedAdd": "已停止：文件没有添加到轨道上。",
      "busy": "请等“{name}”完成，或先停止它。",
      "stemsFailed": "无法拆分为分轨：{error}",
      "notesFailed": "无法写出音符（{stems}）：{error}",
      "doneStems": "文件已拆分为分轨。",
      "doneNotes": "完成：文件已拆分为分轨，下面带有 {n} 个音符。音符轨道暂时是静音的：关闭轨道上的 M 即可听到。 | 完成：文件已拆分为分轨，下面带有 {n} 个音符。音符轨道暂时是静音的：关闭轨道上的 M 即可听到。",
      "noNotes": "文件已拆分为分轨，但没有在其中听到音符。"
    },
    "emptyHint": "从曲库、乐器或鼓中添加一条轨道，或把音频文件拖到轨道上",
    "exportedAsNewTrack": "文件已下载并添加到曲库。",
    "exportedNoDownload": "已保存到曲库（未下载）。",
    "exportedFileOnly": "文件已下载。",
    "exportToLibrary": "同时添加到曲库",
    "exportToLibraryTitle": "把 WAV 或 MP3 也作为新曲目保存到曲库",
    "exportMissing": "导出已停止：片段 {names} 的音频没有加载。请恢复曲目或删除片段。 | 导出已停止：片段 {names} 的音频没有加载。请恢复曲目或删除片段。",
    "exportSilent": "什么也听不到：每个片段或轨道都被静音了。请取消某处的静音后重新导出。",
    "exportUntitled": "未命名",
    "exportNothing": "没有可导出的内容：每条轨道都是空的或已静音。",
    "exportPacking": "正在打包文件…",
    "soundInTrash": "在回收站中，请在曲库里恢复",
    "soundInTrashHint": "这个音色所属的曲库曲目在回收站中。它仍能播放；请在曲库中恢复该曲目，否则 30 天后它将被永久删除。",
    "clipMenu": {
      "label": "片段",
      "open": "片段菜单",
      "split": "在播放头处分割",
      "duplicate": "复制",
      "linked": "关联副本",
      "linkedHint": "编辑其中一个的音符，会改变它的所有副本",
      "linkedTip": "已关联：编辑其中一个，会改变它的所有副本",
      "unlink": "从现在起单独编辑",
      "unlinkHint": "这个片段不再跟随它的副本；音符保持原样",
      "repeatTip": "重复它的小节：拉长后会再次播放这些小节",
      "repeat": "重复内容",
      "repeatHint": "拉得更长时，片段会一遍又一遍地播放它的小节",
      "openNotes": "打开音符",
      "openBeat": "打开节奏",
      "delete": "删除",
      "song": "用这段旋律做一首歌",
      "songHint": "音符会进入“创建”；歌词和风格在那里添加",
      "songScope": "取什么",
      "scopeClip": "这个片段",
      "scopeLane": "整条轨道",
      "withChords": "连同其他轨道的和弦",
      "singYue": "用 YuE2 演唱",
      "singAce": "用 ACE Music 演唱",
      "noEngine": "请在“模型”页面安装 YuE2 或 ACE Music，才能演唱旋律。",
      "noNotes": "这个片段里没有可演唱的音符。",
      "replaceNotes": "“创建”里已经有音符了。要替换它们吗？你可以在那里把它们放回来。",
      "rollPattern": "这个片段会重复这些小节：在这里做的改动在每次重复中都会听到。"
    },
    "confirmLeave": "不保存就离开吗？",
    "recovery": {
      "found": "发现了 {time} 的未保存更改。",
      "restore": "恢复",
      "discard": "丢弃"
    },
    "snapTitle": "吸附：片段落在网格上，边缘会吸附到相邻的片段。拖动时按住 Alt 可反向操作",
    "snapResolution": "吸附网格步长",
    "snapRes": {
      "auto": "自动",
      "bar": "小节",
      "beat": "拍",
      "1_8": "1/8",
      "1_16": "1/16"
    },
    "rulerSeconds": "秒",
    "rulerBars": "小节",
    "barBeatTitle": "小节和拍 (4/4)",
    "guide": {
      "steps": [
        {
          "title": "添加轨道",
          "text": "“添加轨道”按钮会打开一个菜单：曲库里的轨道（整首或按分轨）、乐器、鼓、音符或 MIDI。电脑里的文件可以直接拖放到轨道上。"
        },
        {
          "title": "排列片段",
          "text": "拖动片段，拖动边缘进行裁剪。刀（C）在点击处切开片段，橡皮（E）删除你拖过的那一段。淡入淡出从片段边缘的手柄拉出。"
        },
        {
          "title": "调整速度",
          "text": "BPM 字段设定工程速度，片段上的 W 按钮把它适配到该速度。“吸附”把片段放在网格上，“秒 | 小节”开关决定标尺和网格按什么计数。"
        },
        {
          "title": "混音",
          "text": "轨道音量和声像，每条轨道和主输出都有八种效果。“调音台”按钮会显示调音台。"
        },
        {
          "title": "保存",
          "text": "“保存”或 Ctrl+S。如果带着未保存的更改离开页面，编辑器会发出警告，并在这个浏览器里留下一份备份。"
        },
        {
          "title": "导出",
          "text": "WAV 或 MP3（下载，勾选后还会添加到曲库），或者分轨加 Reaper 工程或 DAWproject，在你自己的 DAW 里继续完成。"
        }
      ],
      "clip": [
        "拖动是移动片段，拖边缘是裁剪。裁剪时波形不会被压缩：你看到的就是剩下的音频。源文件永远不会改变。",
        "片段上的按钮浮在波形上方，悬停或选中片段时显示；已开启的按钮始终可见。M 把片段静音，S 让只有它能被听到，W 让它适配工程速度，叉号把它删除。",
        "边缘手柄用来设置淡入淡出；两者加起来永远不会比片段更长。没有设置时，每个边缘都有 15 毫秒的微淡化，所以切口不会发出咔哒声。被切开的片段与下一段紧接的地方没有淡化，因此切口听不出来。",
        "走带栏里的工具：选择（V）用于移动和裁剪片段，刀（C）在点击处切开片段，橡皮（E）删除你拖过的那一段，点击则删除整个片段。刀和橡皮会吸附到网格和片段边缘；Esc 回到选择工具。",
        "S 在播放头处切开所选片段；没有选中任何片段时，切开播放头下的所有片段。Ctrl+D 在片段后面紧接着放一个副本。",
        "片段是半透明的：时间线网格会透过它们显示出来。"
      ],
      "tempo": [
        "片段的速度在添加时检测，取其前 30 秒。检测器很简单，遇到复杂的素材可能会出错。",
        "W 把片段拉伸到工程 BPM，而不改变它的音高。",
        "开启“吸附”后，拖动的片段会落在网格线上，靠近另一个片段时会吸附到它的边缘；关闭后，片段可自由移动。拖动时按住 Alt 可反向操作。网格步长在“吸附”旁边选择：自动（跟随缩放）、小节、拍、1/8 或 1/16。“秒 | 小节”开关决定标尺按什么计数（按工程 BPM 的小节和拍，4/4）。",
        "“循环”会重复标尺上的区域：整体移动它，或拖动它的边缘；开启“吸附”后，边缘会落在网格上。同一个区域也是 AI 编曲助手的选区。点击标尺上区域之外的位置可定位。"
      ],
      "save": [
        "工程保存在这台电脑上；“返回工程列表”会打开列表。",
        "WAV 和 MP3 通过编辑器播放所用的同一条音频链路离线渲染，然后下载；勾选“同时添加到曲库”后，还会添加到曲库。",
        "“分轨 + Reaper (.zip)”：每条轨道从工程起点开始导出为各自的 WAV，带有它的音量、声像和效果，另有一个带速度的 Reaper 工程。",
        "DAWproject：同样的一套内容，采用 Bitwig Studio、Studio One 和 Cubase 的开放格式。"
      ],
      "tips": [
        "最快的开始方式：在“曲库里的曲目”中点“按分轨”，曲目就会变成四条轨道。",
        "开启“吸附”，设好 BPM，并把标尺切换到小节：这样切割和移动都会落在拍子上。",
        "Ctrl+Z 可以撤销任何操作，包括拆分为分轨和选择编曲变体。",
        "空间不够？用“调音台”按钮折叠调音台，或拖动面板的 ⋮⋮ 把手。"
      ],
      "limits": [
        "工程只有通过“保存”或 Ctrl+S 才会保存。这个浏览器会保留一份未保存更改的备份，并在下次打开工程时提供恢复。",
        "撤销最多记住最近 30 步。",
        "速度检测器很简单：遇到复杂的素材，请用耳朵核对 BPM。",
        "DAWproject 文件遵循格式规范，但没有在每一款 DAW 里试过。"
      ]
    },
    "hotkeys": {
      "keys": [
        {
          "keys": "Space",
          "action": "播放和暂停"
        },
        {
          "keys": "S",
          "action": "在播放头处切开所选片段；没有选中任何片段时，切开它下面的所有片段"
        },
        {
          "keys": "V / C / E",
          "action": "工具：选择、刀、橡皮"
        },
        {
          "keys": "Del / Backspace",
          "action": "删除所选片段"
        },
        {
          "keys": "Ctrl+D",
          "action": "复制所选片段"
        },
        {
          "keys": "Ctrl+Shift+D",
          "action": "所选片段的关联副本：它们的音符保持为同一份"
        },
        {
          "keys": "Ctrl+Z",
          "action": "撤销，最多 30 步"
        },
        {
          "keys": "Ctrl+Y / Ctrl+Shift+Z",
          "action": "重做"
        },
        {
          "keys": "Ctrl+S",
          "action": "保存工程"
        },
        {
          "keys": "Esc",
          "action": "取消选择并回到选择工具"
        },
        {
          "keys": "← →",
          "action": "播放头移动一个网格步长，按 Shift 移动四个"
        },
        {
          "keys": "Home / End",
          "action": "到开头或结尾"
        },
        {
          "keys": "+ / −",
          "action": "缩放"
        },
        {
          "keys": "?",
          "action": "这张表"
        },
        {
          "keys": "Tab",
          "action": "下一个片段、轨道或手柄"
        }
      ],
      "clipKeys": [
        {
          "keys": "← →",
          "action": "按网格步长或 0.1 秒移动；按住 Alt 为 0.01 秒"
        },
        {
          "keys": "Shift+← →",
          "action": "缩短或加长片段"
        },
        {
          "keys": "Enter, ↑ ↓, ← →",
          "action": "进入片段：它的按钮、淡入淡出和裁剪（Esc 退出）"
        },
        {
          "keys": "Tab, ← →",
          "action": "移动循环边缘"
        }
      ],
      "mouse": [
        {
          "keys": "Ctrl+滚轮",
          "action": "缩放"
        },
        {
          "keys": "Alt+滚轮",
          "action": "轨道高度"
        },
        {
          "keys": "用刀点击",
          "action": "在那个位置切开片段"
        },
        {
          "keys": "用橡皮拖动",
          "action": "删除片段的那一段；点击则删除整个片段"
        },
        {
          "keys": "Alt+拖动",
          "action": "片段、边缘或循环：与吸附相反的效果"
        },
        {
          "keys": "Shift+拖动",
          "action": "滚动时间线；鼠标中键也可以"
        },
        {
          "keys": "点击标尺",
          "action": "定位（在循环区域之外）"
        },
        {
          "keys": "把文件拖到轨道上",
          "action": "在那个位置从你的电脑添加一个片段"
        }
      ]
    }
  },
  "timeline": {
    "clipKeys": "方向键移动它。Enter：它的按钮和手柄（上下键在它们之间切换，Esc 退出）。Shift+F10：它的菜单。",
    "trackColor": "轨道颜色：{color}。点击更改",
    "trackColorTitle": "轨道颜色",
    "colors": {
      "purple": "紫色",
      "blue": "蓝色",
      "cyan": "青色",
      "emerald": "翠绿",
      "green": "绿色",
      "yellow": "黄色",
      "orange": "橙色",
      "red": "红色",
      "pink": "粉色",
      "slate": "石板灰"
    },
    "volume": "音量",
    "warpClip": "适配工程速度",
    "warpClipBpm": "适配工程速度（片段速度：{bpm} BPM）"
  },
  "library": {
    "title": "曲库里的曲目",
    "filterAllTip": "歌曲和曲目；AI 变体和采样有各自的标签页",
    "filters": {
      "all": "曲目"
    }
  },
  "create": {
    "startAndCreateByNotes": "启动 {name}，按音符创建",
    "assistant": {
      "open": "用助手写",
      "openShort": "助手",
      "title": "助手",
      "subtitle": "把歌词和风格写进 {engine} 表单",
      "subtitleStyle": "把风格写进 {engine} 表单",
      "idea": "想法",
      "placeholder": {
        "song": "例如：雨夜城市的 synth-pop",
        "music": "例如：雨天傍晚学习用的温暖 lo-fi"
      },
      "what": "写什么",
      "field": {
        "style": "风格",
        "lyrics": "歌词",
        "tempo": "速度和调"
      },
      "keepHint": "没勾选的内容保持表单里原样。",
      "gpu": "{model} 在显卡上写：期间会卸载 {engine}。",
      "noun": {
        "style": "风格",
        "description": "描述",
        "lyrics": "歌词",
        "tempo": "速度和调"
      },
      "and": "和",
      "replaceOne": {
        "style": "表单里已经有风格：它会被替换。",
        "description": "表单里已经有描述：它会被替换。",
        "lyrics": "表单里已经有歌词：它们会被替换。",
        "tempo": "表单里已经有速度和调：它们会被替换。"
      },
      "replaceMany": "表单里已经有{list}：它们会被替换。",
      "replaceUndo": "一个按钮就能把它们放回来。",
      "enter": "写入",
      "cancel": "取消",
      "write": "写入表单",
      "replace": "替换表单中的内容",
      "close": "关闭",
      "needIdea": "请先写下想法",
      "needField": "请勾选要写的内容",
      "busy": "助手正在写入 {engine} 表单。请等它完成或停止它。",
      "missingLead": "助手根据一句话写出歌词和风格。它需要自己的模型（{size} 起），只需下载一次。",
      "missingHint": "在此之前，请自己填写表单。",
      "missingHintExamples": "在此之前，请自己填写表单，或选一个示例。",
      "download": "到“模型”页下载",
      "stage": {
        "unloading": "正在卸载引擎…",
        "starting": "正在启动…",
        "queued": "排队中…",
        "loading": "正在加载模型…",
        "classifying": "正在读取想法…",
        "writing": "正在写提示词",
        "retrying": "正在重新写",
        "done": "完成"
      },
      "stagePct": "{stage}, {pct}%",
      "stop": "停止",
      "stopping": "正在停止…",
      "progress": "助手正在写入表单",
      "filled": "助手已填好{list}",
      "preset": "表单被预设“{name}”更改了",
      "failed": "助手无法写出：{error}",
      "openAgain": "重新打开",
      "dismiss": "关闭"
    },
    "rail": {
      "ace_step": "Step",
      "stable_audio": "Stable",
      "ace_music": "Music"
    },
    "emptyHint": "每次运行是一行版本。下一批生成时，你可以先听。",
    "takesRail": {
      "waiting": "等待中：{n}"
    },
    "phone": {
      "tabs": "歌曲和会话",
      "song": "歌曲",
      "session": "会话 {n}",
      "engine": "引擎"
    },
    "notes": {
      "byChords": "来自音符的和弦",
      "byChordsTip": "这些音符里没有该乐器的旋律，所以只有和弦、速度和调进入了这个版本"
    },
    "takeMenu": "版本 {n} 的操作"
  },
  "libraryPage": {
    "yueLicence": "YuE2：对个人创作者免费，包括商用",
    "yueLicenceHint": "独立行事的人可以发布、出售 YuE2 的歌曲并从中获利；公司需要向 YuE2 作者获取许可证。用适配器制作的纯音乐仅限非商业用途。详情见：模型与许可证。"
  },
  "sheet": {
    "inspector": "设置",
    "inspHide": "隐藏",
    "inspHideTip": "隐藏设置",
    "inspShow": "设置",
    "inspShowTip": "显示全部设置",
    "changedN": "已更改：{n}",
    "changedTip": "已更改的设置也会一并发送：打开精细调节",
    "done": "完成",
    "newSong": "新歌",
    "soundEdit": "{label}：编辑，{n} 个标签",
    "soundFold": "{label}：折叠",
    "style": "风格",
    "styleEdit": "{label}：编辑",
    "styleHint": {
      "yue2": "用逗号分隔的标签 · 用英文，先写歌曲的语言",
      "ace_step": "标签或句子 · 用英文",
      "ace_step_simple": "用一句话描述歌曲 · 任何语言",
      "ace_music": "用短语描述 · 用英文",
      "stable_audio": "用短语描述 · 英文效果最好"
    },
    "styleKept": "按原样保留",
    "melody": "旋律",
    "length": "时长",
    "params": "参数",
    "fine": "精细调节",
    "quality": "质量",
    "seed": "种子",
    "tempo": "速度",
    "steps": "步数",
    "model": "模型",
    "byEngine": "由 {engine} 来写",
    "was": "原来是 {v}",
    "less": "{name}：减少",
    "more": "{name}：增加",
    "preset": "预设",
    "modelSub": "精度和步数",
    "after": "歌曲之后",
    "sections": "段落",
    "rangeHint": "根据你之前的歌曲估算：一行大约需要多少秒",
    "byEngineMelody": "由 {engine} 来写旋律",
    "drawInNotes": "在“音符”里画出来",
    "changedLines": "文本在写音符之后改动了（{n} 行）：新词会放到原来的旋律上，而且它们没有音符条。",
    "lineNotes": "“{line}”这一行的旋律：在“音符”中打开",
    "withMelody": "带旋律",
    "textOnly": "仅文本",
    "melodyView": "词旁边的旋律",
    "byDefault": "默认值",
    "description": "描述",
    "start": {
      "title": "从哪里开始",
      "lead": "还没有歌词？用一句话描述歌曲，助手来写歌词和风格。",
      "describe": "描述想法",
      "verseShort": "主歌",
      "chorus": "副歌",
      "examples": [
        "给女儿的摇篮曲，安静的吉他",
        "关于群山的摇滚颂歌，男声",
        "雨夜城市的 synth-pop"
      ],
      "example": "示例",
      "paste": "粘贴你的文本",
      "verse": "从一段主歌开始"
    }
  },
  "formMode": {
    "groups": {
      "sound": "音色",
      "melodyLength": "旋律和时长",
      "modelLength": "模型和时长"
    },
    "params": {
      "title": "参数",
      "changed": "已更改：{n}",
      "resetAll": "全部重置",
      "random": "随机",
      "stepsTitle": "解码步数：越多越干净，但越慢",
      "main": "主要"
    },
    "ownHint": "这些值是在设置里手动改过的。"
  },
  "score": {
    "chords": {
      "singLockedTip": "计划在表单中手动设定：在“全部参数”窗口的“计划”一行。想让这个复选框来决定，请在那里把它改回“自动”。"
    },
    "workspace": {
      "close": "关闭音符",
      "closeTip": "关闭音符；它们仍留在表单里"
    }
  },
  "aiPart": {
    "noModelShort": "声部需要 ACE-Step 的 base 模型（turbo 不能添加声部）。请在“模型”页下载，然后重启 ACE-Step。",
    "openModels": "打开模型页",
    "why": {
      "engine": "请先启动 {engine}（见上方）。",
      "starting": "{engine} 正在启动…",
      "model": "这一类还没有下载模型。"
    },
    "lyricsHelp": {
      "tips": [
        "“人声语言”设为“自动”时按字母判断：西里尔字母按俄语演唱（有 і、ї、є 或 ґ 时按乌克兰语），拉丁字母按英语。西班牙语、德语等其他语言请手动选择语言。",
        "让文本的量与时长相称：2 分钟大约是两段主歌加两段副歌，15 秒的范围则是几行。词太多、时间太短，就会挤成一团。",
        "和声：只写和声歌手唱的内容，例如副歌的钩子句或对主唱的回声，而不是整段主唱的词。",
        "重绘、续写和翻唱：写出应该在该范围里唱的词。如果那里没有人声，就让这个字段留空。",
        "每次都用同样的副歌词，有助于模型保持同样的副歌旋律。",
        "6 到 10 个音节的短行比长行更能可预测地贴合旋律。"
      ]
    }
  },
  "notInstalled": {
    "stableAudio": {
      "text": "Stable Audio 3 制作纯音乐和音效，并为编辑器的重绘、续写和翻唱提供动力。编辑器的采样器需要它的 medium 模型，才能制作你自己的乐器、鼓组和循环。这需要两步：先安装引擎，再下载模型；三个主要模型需要登录 Hugging Face。"
    }
  },
  "idea": {
    "guide": {
      "writer": [
        "提示词助手是本地语言模型 Qwen3.5。它紧扣想法，并用想法的语言或你选的语言写歌词。它的模型在“模型”页下载。",
        "对于 ACE-Step，引擎运行时，ACE-Step 自己的语言模型也可以写提示词。它更快，通常 5–20 秒，但更常偏离想法。",
        "歌词语言默认根据想法的文字判断；你可以在“更多”里选择它，以及由谁来写提示词。在“创建”页面，它在助手窗口里。"
      ],
      "after": [
        "“另一个版本”会根据同一个想法重新写一遍提示词。",
        "“在表单中打开”会把提示词连同所有设置放进“创建”页面中引擎的表单。",
        "离开页面或刷新时，想法和提示词会保留。点“生成”之后，它们会被清空，以便写下一个想法；“重置”可手动清空。",
        "在“创建”页面，同样的想法会进入助手窗口（YuE2 和 ACE Music 表单标题里的“用助手写”按钮，以及 ACE-Step“自己的歌词”里的同名按钮）：勾选要写的内容，“写入表单”会直接把它放进表单，“恢复原来的内容”可以恢复表单。表单本身要求填写描述的地方（ACE-Step 的“根据描述”、Stable Audio），✦ 按钮位于字段的角落，会根据其中的内容来写。"
      ]
    }
  },
  "models": {
    "parts": {
      "yue2-instrumental": {
        "text": "让 YuE2 制作纯音乐，即没有人声的歌曲。这是 Mothersuperior 的 LoRA，采用 CC BY-NC 4.0；其模型卡只允许非商业用途。"
      }
    }
  },
  "aceMusic": {
    "stylePlaceholder": "用英文，例如 female vocal, warm synth pop, 110 bpm, dreamy",
    "lyricsEmptyHint": "没有词就是纯音乐。",
    "chordsOnlyNotice": "没有词时，由乐器承担旋律，而这些音符里没有它的声部：只有和弦会进入这个版本。",
    "examples": {
      "short": "示例"
    },
    "autoModel": "自动",
    "metre": "拍号"
  },
  "notesHelp": {
    "openTipAce": "通俗地讲：如何画出旋律，以及 ACE Music 如何演唱它",
    "sections": {
      "what": {
        "expertIntro": "在这些复选框背后是“旋律计划”。你也可以手动选择它：“全部参数”窗口里的“计划”一行。它默认是“自动”，由复选框来选择计划。手动选择的计划优先：复选框仍在原处，但在你把这一行改回“自动”之前无法更改。当前的计划在表格里有标记。"
      }
    },
    "sectionsAce": {
      "what": {
        "title": "什么是音符，以及 ACE Music 为什么需要它们",
        "p": [
          "音符是用条形画出的歌曲旋律：唱哪个音、何时开始、持续多久。你不需要会读谱——只要听得出哪个音高、哪个音低就够了。",
          "<b>没有音符时</b>，ACE Music 自己编旋律。它先写出歌曲的计划：速度、调、拍号和时长。勾选“先写乐谱”后，它接着写音符，然后才是音乐。每个版本都不一样。",
          "<b>有音符时</b>，ACE Music 不会自己写音符：它采用你的音符，并据此制作音乐。速度、调和拍号取自音符，表单也据此计算版本的时长。我们还没有测量模型贴合每个音符的程度：多生成两三个版本，挑最好的。",
          "在表单里，音符以 ABC 文本保存——同样的音符用字母写出来。编辑器会替你写好；你不必去动它。"
        ],
        "choiceTitle": "ACE Music 表单里的旋律",
        "choice": [
          "<b>“ACE Music 自己编”</b>——模型自己编旋律。选择“先写乐谱”时，它先写音符，再按音符演唱：更慢，但音符会随版本保存，并可在这里打开。",
          "<b>“ACE Music 来写，我来改”</b>——只写音符，没有音频。它们在这里打开：试听、修改，然后点“根据音符创建”。空白“音符”界面上的“写音符”也是同样的作用。",
          "<b>“我的”</b>——歌曲按这里的音符演唱：画出来的、导入的、模型写的，或取自某个版本的。",
          "<b>“曲目翻唱”</b>——用另一种风格，沿用某首曲目的旋律和和弦做一首歌。没有音符的曲目会先被写出音符。",
          "ACE Music 没有“按音符里的和弦演唱”这个复选框：它采用完整的音符，旋律和和弦都在内。"
        ]
      },
      "lanes": {
        "p": [
          "音符有两条通道。<b>人声</b>（紫粉色音符）是歌手唱的。<b>乐器</b>（青绿色）是乐器的一条旋律线：前奏、间奏、结尾。",
          "铅笔写入当前通道——点另一条即可切换。“静音”和“仅此通道”只改变你在这里听到的内容；不影响歌曲。",
          "<b>为什么歌手演唱时乐器通常是静默的。</b>这是 ACE Music 自己写音符的方式：在它的乐谱里，乐器几乎总是在没有人声的地方演奏。检查会指出两者同时发声的小节。这是提示，不是错误。",
          "鼓、贝斯和伴奏不需要画：ACE Music 会根据风格和和弦自己演奏。"
        ],
        "voice": [
          "人声通道上的男声/女声开关为歌手设定舒适的音域。超出音域的音符带红色轮廓，检查会提议把它们拉回来。如果风格写的是 female 或 female vocals，开关会自动设定。",
          "<b>这些音域也适合 ACE Music。</b>在它自己写的音符里，几乎所有人声音符都落在范围内：男声 100 个里有 95 个，女声 100 个里有 98 个。",
          "导入 MIDI 时，“让八度适配人声”会以整个八度为单位，把人声声部移到这个范围内。"
        ]
      },
      "key": {
        "tempo": [
          "<b>速度</b>是每分钟的拍数 (BPM)。70–90 是平静，95–120 是中速，130 及以上是快。ACE Music 从音符中取得速度，并写进歌曲的计划。",
          "<b>拍号</b>是每小节有几拍。几乎所有流行和摇滚都是 4/4，华尔兹是 3/4，6/8 有摇摆感，适合抒情歌曲。拿不准？就保持 4/4。",
          "<b>时长</b>是歌曲有多少小节。ACE Music 表单根据音符计算版本的时长，并为结尾多加几秒。ACE Music 不会写超过 10 分钟的歌曲。"
        ]
      },
      "chords": {
        "p": [
          "<b>和弦</b>是几个音一起弹奏。伴奏以它为基础：吉他、键盘、贝斯。和弦排成一行，位于音符上方，通常每小节一个。",
          "点击某一小节的和弦（或这一行的空白处）可选另一个。<b>合适的</b>排在最前：你所在调的和弦。下面是“小调中常见”或“大调中常见”，以及供尝试的“更多”。“试听”播放和弦，“每小节两个”把小节分成两个和弦。",
          "不知道选什么？就保留“从头画起”放进去的：一个久经考验的四和弦进行。",
          "<b>给音乐人</b>——网格下方的开关会在和弦处显示罗马数字（I、IV、V、vi…）：和弦在调中的级数。这是给懂乐理的人用的；别人不需要它。"
        ],
        "singNote": "ACE Music 采用完整的音符，包括和弦：它没有“按音符里的和弦演唱”这个复选框。在它自己写的音符里，每个小节也都放一个和弦。"
      },
      "parts": {
        "p": [
          "一首歌由多个部分组成：前奏、主歌、前副歌、副歌、桥段、间奏、尾奏。在编辑器里，它们是小节上方的彩色带。",
          "这些部分与歌词里的标签相对应：[Verse] 是主歌，[Chorus] 是副歌，[Bridge] 是桥段，依此类推。ACE Music 拿到的歌词与音符是分开的，它会自己把各行铺到音符上。音符里的各个部分帮助你看出每部分的小节够不够，检查还会把它们与歌词的标签对照。",
          "点击一个部分会打开它的菜单：类型、名称、“重复该段落”（一秒钟就多出第二段副歌）、“在其后添加段落”、“显示整个段落”、“连同小节一起删除”。部分的边缘可以拖动。",
          "<b>“按歌词标记段落”。</b>导入 MIDI 之后通常没有这些部分。如果歌词里有标签，编辑器会提供一个按钮，按它们标记音符：小节会按歌词标签的顺序划分。"
        ],
        "tip": "ACE Music 的音符里通常是：前奏和桥段 4–16 小节，主歌和副歌 8–16 小节。"
      },
      "start": {
        "ways": [
          {
            "title": "从头画起",
            "text": "选好调、速度和拍号，编辑器就会根据歌词搭好框架：按 [Verse] 和 [Chorus] 标签划分部分，配上合适的小节数和占位和弦。剩下的只是用铅笔画出人声旋律。旋律已经在脑海里时，这是最好的办法。"
          },
          {
            "title": "从一首歌…",
            "text": "选一个音频文件，SheetSage2 会转录它的旋律、和弦和各部分。需要一两分钟。需要安装 YuE2：SheetSage2 在其中运行。对人声清晰、没有合唱或噪声的曲目效果最好。"
          },
          {
            "title": "导入 MIDI",
            "text": "把 DAW、记谱软件或网站上的 .mid 文件拖进来。在选择器里挑选哪个声部成为人声、哪个成为乐器；鼓和其余的会被丢弃，和弦取最高音。“让八度适配人声”会把旋律移到人声音域内。速度字段：转录文件常以 120 BPM 保存，尽管歌曲更快或更慢——填入真实速度，音符就会落在它们发声的位置。"
          }
        ],
        "sparse": "在它自己写的音符里，ACE Music 大约每个音节写一个音符。如果 MIDI 转录的音符比歌词的音节少得多（自动转录常常如此），词就不够音符用。检查会就此发出警告。请在钢琴卷帘或“按歌词”视图里补全旋律——或者用“从一首歌…”取得音符。",
        "also": [
          "<b>弹钢琴</b>——用屏幕键盘或 MIDI 键盘：音符从光标处依次写入。",
          "<b>粘贴 ABC</b>——如果旋律已经以 ABC 形式存在（“导入”菜单）。",
          "<b>让 ACE Music 来写</b>——空白“音符”界面上的“写音符”：模型根据表单里的歌词和风格只写音符，不生成音频。",
          "<b>版本的音符</b>——带音符的 ACE Music 版本有“打开音符”：它们以只读方式打开。“按这些音符演唱”会把它们带进表单。“从第 N 小节重做”会生成新版本：该小节之前的音符保留，模型重写其余部分。"
        ]
      },
      "checks": {
        "toc": "ACE Music 的检查",
        "title": "ACE Music 的检查",
        "rows": [
          {
            "check": "没有调或速度；ACE Music 不会从音符里取得…",
            "means": "ACE Music 从音符的头部信息中取得调、拍号和速度。它只把调读作大调或小调，把拍号读作数字 (4/4)，把速度读作 Q:1/4=95 这样的形式。",
            "fix": "在顶部的小标签上选好调和速度：编辑器会把它们写成正确的形式。"
          },
          {
            "check": "没有和弦的小节",
            "means": "在它自己写的音符里，ACE Music 每个小节都放一个和弦。",
            "fix": "放心点“修复”：前一个和弦会延续到空的小节里。"
          },
          {
            "check": "人声没有音符",
            "means": "没有人声的旋律。",
            "fix": "用铅笔画出旋律，或者用某个快速开始的方式。"
          },
          {
            "check": "音符比歌词的音节少",
            "means": "在它自己写的音符里，ACE Music 大约每个音节写一个音符，而这里的词不够音符用。",
            "fix": "补全音符（在“按歌词”视图里点“添加”按钮），或者用“从一首歌…”。"
          },
          {
            "check": "音符高于或低于人声音域",
            "means": "歌手唱起来很吃力。在 ACE Music 自己的音符里，几乎所有人声音符都落在这个范围内。",
            "fix": "先确认选对了声音，男声还是女声。然后点“修复”：旋律会以八度为单位移入音域。"
          },
          {
            "check": "段落与歌词不匹配",
            "means": "提示：音符里的部分比歌词的标签多或少。ACE Music 会自己铺各行，但某个部分可能小节不够。",
            "fix": "“修复”会在末尾补上缺少的部分——然后检查顺序。多余的部分请自己删除，或调整歌词里的标签。"
          },
          {
            "check": "乐器与人声同时演奏",
            "means": "提示，不是错误：在它自己写的音符里，ACE Music 很少让乐器在人声之上演奏。",
            "fix": "如果是有意为之，就什么也不用做。否则请擦掉这些小节里乐器的音符。"
          },
          {
            "check": "按音符算，歌曲超过 10 分钟",
            "means": "ACE Music 最多写 600 秒的歌曲：超出的部分听不到。",
            "fix": "缩短歌曲：删除小节或某个重复的部分。"
          }
        ]
      },
      "recipes": {
        "items": [
          {
            "title": "我想让副歌更高",
            "steps": [
              "显示副歌：点击“副歌”部分 → “显示整个段落”。",
              "用“选择”，在人声通道里围着副歌的音符拖出一个框。",
              "按 ↑：每按一次升高一个半音。3–5 个半音就能明显听出来；Shift + ↑ 升高一个八度。",
              "或者在“按歌词”视图里：每一行副歌旁的“整行升高一个音阶级”按钮。",
              "看看检查：音符不应超出人声音域。"
            ]
          },
          {
            "title": "歌曲没有跟随音符",
            "steps": [
              "检查表单里的“旋律”选项：应该是“我的”，而不是“ACE Music 自己编”。",
              "打开检查。常见原因是“音符比音节少”和“段落与歌词不匹配”。",
              "一个音节一个音符：在“按歌词”视图里，每一行的计数应当一致。",
              "多生成 2–3 个版本：模型仍会稍微即兴发挥，通常有一个版本更接近。"
            ]
          },
          {
            "title": "旋律很平淡",
            "steps": [
              "把副歌比主歌抬高 3–5 个半音——这会让它“飞起来”。",
              "长短音交错：几个短音，然后在行尾放一个长音。",
              "加一个跳进：在最重要的词上，让一个音明显高于相邻的音。",
              "用 Ctrl+C 和 Ctrl+V 重复一个好的乐句。重复让旋律更抓耳。",
              "让一行结束在调内的某个音上（高亮的那一行）——乐句听起来就完整了。"
            ]
          },
          {
            "title": "词放不进去",
            "steps": [
              "打开“按歌词”：太挤的行会显示“缺音符”。",
              "点“添加”——最长的音符会被拆开。",
              "或者用剪切工具 (C) 自己拆开长音符。",
              "如果这一行仍然太挤，给它更多空间：拖动该部分的边缘，或用“在其后添加段落”。或者缩短歌词行。"
            ]
          },
          {
            "title": "我想要另一首歌的旋律",
            "steps": [
              "有音频文件——“从一首歌…”：SheetSage2 会转录旋律和和弦。",
              "有 MIDI——“导入 MIDI”：把人声声部选为人声，开启“让八度适配人声”，并填入歌曲的真实速度。",
              "已经是一个版本——在该版本上点“打开音符”，然后点“按这些音符演唱”。",
              "或者在表单里选“曲目翻唱”：新歌会沿用这首曲目的旋律和和弦。",
              "导入之后：“按歌词标记段落”，然后看检查。",
              "你的词很可能与原曲的落点不同——在“按歌词”视图里调整它们。"
            ]
          }
        ]
      },
      "faq": {
        "items": [
          {
            "q": "我需要会读谱吗？",
            "a": "不需要。听得出“高——低”和“长——短”就够了。打开“音阶”，就不会有错音。"
          },
          {
            "q": "音符保存在哪里吗？",
            "a": "保存了，它们就是表单的音符：每次更改都直接进入表单，Ctrl+Z 可以撤销。不需要单独保存——点“根据音符创建”，ACE Music 就会采用它们。"
          },
          {
            "q": "歌曲会有多长？",
            "a": "与它的小节数一样长，再加结尾的几秒。速度 95、4/4 拍时，一小节约 2.5 秒：16 小节约 40 秒，64 小节约 2.7 分钟。ACE Music 最多写 10 分钟。"
          },
          {
            "q": "为什么 ACE Music 没有完全按我的音符演唱？",
            "a": "模型会跟随音符，但它不是合成器：它可能装饰旋律，或把某个音节挪动一点。如果差别很大，请看“歌曲没有跟随音符”这个方案。"
          },
          {
            "q": "我需要画鼓和贝斯吗？",
            "a": "不需要。只需要人声，如果愿意，再加前奏和间奏里的一条乐器旋律线。其余的 ACE Music 会根据风格演奏。"
          },
          {
            "q": "侧面板里的 ABC 文本是什么？",
            "a": "就是用字母写出的同样的音符——ACE Music 收到的正是它。它自己写的音符也是同样的形式。编辑器会自己写它；只有懂这种格式时才手动编辑。"
          },
          {
            "q": "不生成歌曲怎么试听？",
            "a": "“播放”（空格键）用钢琴弹出这些音符。“节拍器”在每一拍发出咔哒声，“循环”重复标记的小节。"
          },
          {
            "q": "能取用已完成版本的音符吗？",
            "a": "可以：在版本上点“打开音符”会以只读方式打开。“按这些音符演唱”会把它们带进表单，ACE Music 的版本还有“从第 N 小节重做”。"
          }
        ]
      }
    }
  },
  "notesHead": {
    "createTip": "为下一个版本开启音符并开始生成：{engine} 会按表单里的风格和歌词演唱它们"
  },
  "notesWrite": {
    "unreachable": "无法写出音符：{engine} 没有响应。请确认引擎正在运行（右上角的按钮），然后重试。",
    "failed": "无法写出音符。",
    "retry": "请重试；如果再次失败，请重启引擎。"
  },
  "notesAside": {
    "byCreate": "音符已搁置：由 {engine} 来写旋律"
  }
}
