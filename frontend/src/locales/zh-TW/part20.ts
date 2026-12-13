// YuE2 melody ways, sing-again flows and the library picker (machine-translated from en); merged last, key by key.
export default {
  "yueGen": {
    "melody": {
      "byYue": "由 YuE2 來編",
      "byYueHint": "直接出歌，旋律由 YuE2 自己編",
      "byYueKept": "直接出歌，旋律由 YuE2 自己編。音符會保留在表單裡",
      "writeTitle": "YuE2 寫，我來改",
      "writeHint": "先出音符：一分鐘後即可試聽並修改，然後才依它們演唱",
      "mineLead": "YuE2 依你的旋律演唱",
      "writing": "YuE2 正在寫音符…",
      "yueNotes": "YuE2 音符",
      "replaceConfirm": "將取代表單中的音符。再點一次",
      "writeAgain": "重寫",
      "writtenStatus": "音符已就緒：試聽、修改後點選“{button}”",
      "fromFile": "磁碟檔案",
      "fromLibrary": "曲庫中的曲目"
    },
    "help": {
      "melody": {
        "waysTitle": "三種方式",
        "ways": [
          "由 YuE2 來編：直接出歌，旋律由 YuE2 自己編。",
          "YuE2 寫，我來改：先只出音符。它們會在表單旁開啟，可以試聽和修改，然後由“創作音樂”依它們演唱。“重寫”會給出另一組音符，“恢復原來的內容”則找回之前的。",
          "我的：來自歌曲（磁碟檔案或曲庫曲目）、MIDI 或 ABC 的音符，或由你彈奏、繪製的音符。"
        ],
        "lead": "旋律可以交給 YuE2，也可以先拿到它的音符再修改，或者用你自己的。你自己的旋律由 ABC 樂譜保存：用文字寫成的音符。依應用程式寫出的格式提供樂譜，歌曲會保持相同的調、相同的演唱音符和相同的長度：在我們的測試中音符吻合度為 93–99 %。",
        "sources": [
          "從歌曲：磁碟檔案或曲庫曲目（單獨的人聲也可以）；SheetSage2 會寫出它的旋律和和弦。人聲清晰的歌曲效果最好。",
          "匯入 MIDI — 最高的聲部成為旋律，其他通道成為伴奏和和弦，調會自動識別。請把人聲旋律單獨放在一條軌道上。",
          "鋼琴 — 選一個時長並按鍵（下方、捲簾左側，或用 MIDI 鍵盤）：音符會依次寫入。",
          "從曲目：在版本的菜單裡選“轉為 MIDI”，或用曲庫裡的“分軌與音符”標籤頁，再選“轉為 YuE2 樂譜”。人聲成為旋律，貝斯和其餘部分成為伴奏。"
        ]
      }
    }
  },
  "score": {
    "empty": {
      "fromLibrary": "從曲庫"
    }
  },
  "library": {
    "pickTitle": "曲庫中的曲目",
    "pick": "選擇"
  },
  "create": {
    "menu": {
      "resingMelody": "改旋律並重唱",
      "resingStyle": "音符不變，換個風格",
      "noNotes": "此版本沒有音符"
    },
    "resing": {
      "banner": "版本 {n} 的音符已開啟，歌詞和風格已回到表單",
      "action": "重唱",
      "cancel": "取消",
      "styleLine": "版本 {n} 的音符和歌詞在表單裡，請輸入新風格"
    }
  }
}
