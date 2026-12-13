// Machine-translated (ja). The simple/detailed form view: plan, quality and length hints.
export default {
  "formMode": {
    "label": "フォームの表示",
    "simple": "シンプル",
    "detailed": "詳細",
    "toDetailed": "詳細フォーム",
    "backTo": "「{name}」に戻す",
    "ownHint": "詳細フォームで設定を手動で変更しました。",
    "steps": "{n}ステップ | {n}ステップ",
    "plan": {
      "off": "すぐに歌う",
      "melody": "メロディーを考える",
      "full": "メロディーとコード",
      "hints": {
        "off": "YuE2 は計画なしですぐに歌います。いちばん速い方法です。",
        "melody": "YuE2 が先にメロディーを書き、それに合わせて歌います。まとまりのある曲になり、テイクは少し長くなります。",
        "full": "YuE2 がメロディーとコードを考え抜きます。いちばんまとまる曲になり、テイクはいちばん長くなります。"
      },
      "byNotes": "あなたのノートどおりに歌います"
    },
    "aceQuality": {
      "draft": "手早く試す：{model} モデル、{steps}。",
      "normal": "ほとんどの場合に合います：{model} モデル、{steps}。",
      "final": "完成したトラック向け：{model} モデル、{steps}。",
      "loads": "最初のテイクは長めです。ACE-Step がこのモデルを読み込みます。"
    },
    "saQuality": {
      "draft": "手早く試す：{model} モデル、通常のステップ数。",
      "normal": "通常の時間で良い音：{model} モデル。",
      "final": "完成したトラック向け：{model} モデル、ステップ数は2倍。"
    },
    "length": {
      "field": "長さ（秒）",
      "range": "{min}〜{max} 秒",
      "rangeWish": "{min}〜{max} 秒。説明から作る場合、モデルは長さを希望として扱います",
      "rangeModel": "{min}〜{max} 秒（{model} モデルの上限）",
      "rangeStep": "{min}〜{max} 秒、{step} 秒刻み",
      "tooLong": "{model} は最長 {max} 秒です。{max} 秒になります",
      "tooShort": "{model} は最短 {min} 秒です。{min} 秒になります"
    }
  }
}
