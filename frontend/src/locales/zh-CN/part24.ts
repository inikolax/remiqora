// Machine-translated (zh-CN). The simple/detailed form view: plan, quality and length hints.
export default {
  "formMode": {
    "label": "表单视图",
    "simple": "简单",
    "detailed": "详细",
    "toDetailed": "详细表单",
    "backTo": "返回“{name}”",
    "ownHint": "设置已在详细表单中手动更改。",
    "steps": "{n} 步 | {n} 步",
    "plan": {
      "off": "直接演唱",
      "melody": "先构思旋律",
      "full": "旋律和和弦",
      "hints": {
        "off": "YuE2 不做计划，直接演唱：最快。",
        "melody": "YuE2 先写旋律，再按旋律演唱：歌曲更连贯，一个版本会稍长一些。",
        "full": "YuE2 会构思旋律和和弦：歌曲最连贯，一个版本耗时最长。"
      },
      "byNotes": "按你的音符演唱"
    },
    "aceQuality": {
      "draft": "快速试听：{model} 模型，{steps}。",
      "normal": "几乎总是合适：{model} 模型，{steps}。",
      "final": "用于成品曲目：{model} 模型，{steps}。",
      "loads": "第一个版本会更久：ACE-Step 要加载这个模型。"
    },
    "saQuality": {
      "draft": "快速试听：{model} 模型，常规步数。",
      "normal": "常规时间内音质良好：{model} 模型。",
      "final": "用于成品曲目：{model} 模型，步数翻倍。"
    },
    "length": {
      "field": "时长（秒）",
      "range": "{min} 到 {max} 秒",
      "rangeWish": "{min} 到 {max} 秒；根据描述生成时，模型只把时长当作期望",
      "rangeModel": "{min} 到 {max} 秒，{model} 模型的上限",
      "rangeStep": "{min} 到 {max} 秒，步长 {step} 秒",
      "tooLong": "{model} 最长 {max} 秒：将是 {max} 秒",
      "tooShort": "{model} 最短 {min} 秒：将是 {min} 秒"
    }
  }
}
