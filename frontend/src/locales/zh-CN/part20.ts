// YuE2 melody ways, sing-again flows and the library picker (machine-translated from en); merged last, key by key.
export default {
  "yueGen": {
    "melody": {
      "byYue": "YuE2 来编",
      "byYueHint": "直接出歌，旋律由 YuE2 自己编",
      "byYueKept": "直接出歌，旋律由 YuE2 自己编。音符会保留在表单里",
      "writeTitle": "YuE2 写，我来改",
      "writeHint": "先出音符：一分钟后即可试听并修改，然后才按它们演唱",
      "mineLead": "YuE2 按你的旋律演唱",
      "writing": "YuE2 正在写音符…",
      "yueNotes": "YuE2 音符",
      "replaceConfirm": "将替换表单中的音符。再点一次",
      "writeAgain": "重写",
      "writtenStatus": "音符已就绪：试听、修改后点击“{button}”",
      "fromFile": "磁盘文件",
      "fromLibrary": "曲库中的曲目"
    },
    "help": {
      "melody": {
        "waysTitle": "三种方式",
        "ways": [
          "YuE2 来编：直接出歌，旋律由 YuE2 自己编。",
          "YuE2 写，我来改：先只出音符。它们会在表单旁打开，可以试听和修改，然后由“创作音乐”按它们演唱。“重写”会给出另一组音符，“恢复原来的内容”则找回之前的。",
          "我的：来自歌曲（磁盘文件或曲库曲目）、MIDI 或 ABC 的音符，或由你弹奏、绘制的音符。"
        ],
        "lead": "旋律可以交给 YuE2，也可以先拿到它的音符再修改，或者用你自己的。你自己的旋律由 ABC 乐谱保存：用文本写成的音符。按应用写出的格式提供乐谱，歌曲会保持相同的调、相同的演唱音符和相同的长度：在我们的测试中音符吻合度为 93–99 %。",
        "sources": [
          "从歌曲：磁盘文件或曲库曲目（单独的人声也可以）；SheetSage2 会写出它的旋律和和弦。人声清晰的歌曲效果最好。",
          "导入 MIDI — 最高的声部成为旋律，其他通道成为伴奏和和弦，调会自动识别。请把人声旋律单独放在一条轨道上。",
          "钢琴 — 选一个时长并按键（下方、卷帘左侧，或用 MIDI 键盘）：音符会依次写入。",
          "从曲目：在版本的菜单里选“转为 MIDI”，或用曲库里的“分轨与音符”标签页，再选“转为 YuE2 乐谱”。人声成为旋律，贝斯和其余部分成为伴奏。"
        ]
      }
    }
  },
  "score": {
    "empty": {
      "fromLibrary": "从曲库"
    }
  },
  "library": {
    "pickTitle": "曲库中的曲目",
    "pick": "选择"
  },
  "create": {
    "menu": {
      "resingMelody": "改旋律并重唱",
      "resingStyle": "音符不变，换个风格",
      "noNotes": "此版本没有音符"
    },
    "resing": {
      "banner": "版本 {n} 的音符已打开，歌词和风格已回到表单",
      "action": "重唱",
      "cancel": "取消",
      "styleLine": "版本 {n} 的音符和歌词在表单里，请输入新风格"
    }
  }
}
