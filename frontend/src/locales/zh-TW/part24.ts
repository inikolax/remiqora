// Machine-translated (zh-TW). The simple/detailed form view: plan, quality and length hints.
export default {
  "formMode": {
    "label": "表單檢視",
    "simple": "簡單",
    "detailed": "詳細",
    "toDetailed": "詳細表單",
    "backTo": "返回「{name}」",
    "ownHint": "設定已在詳細表單中手動更改。",
    "steps": "{n} 步 | {n} 步",
    "plan": {
      "off": "直接演唱",
      "melody": "先構思旋律",
      "full": "旋律和和弦",
      "hints": {
        "off": "YuE2 不做計畫，直接演唱：最快。",
        "melody": "YuE2 先寫旋律，再依旋律演唱：歌曲更連貫，一個版本會稍長一些。",
        "full": "YuE2 會構思旋律和和弦：歌曲最連貫，一個版本耗時最長。"
      },
      "byNotes": "依你的音符演唱"
    },
    "aceQuality": {
      "draft": "快速試聽：{model} 模型，{steps}。",
      "normal": "幾乎總是合適：{model} 模型，{steps}。",
      "final": "用於成品曲目：{model} 模型，{steps}。",
      "loads": "第一個版本會更久：ACE-Step 要載入這個模型。"
    },
    "saQuality": {
      "draft": "快速試聽：{model} 模型，常規步數。",
      "normal": "常規時間內音質良好：{model} 模型。",
      "final": "用於成品曲目：{model} 模型，步數加倍。"
    },
    "length": {
      "field": "時長（秒）",
      "range": "{min} 到 {max} 秒",
      "rangeWish": "{min} 到 {max} 秒；依描述生成時，模型只把時長當作期望",
      "rangeModel": "{min} 到 {max} 秒，{model} 模型的上限",
      "rangeStep": "{min} 到 {max} 秒，步長 {step} 秒",
      "tooLong": "{model} 最長 {max} 秒：將是 {max} 秒",
      "tooShort": "{model} 最短 {min} 秒：將是 {min} 秒"
    }
  }
}
