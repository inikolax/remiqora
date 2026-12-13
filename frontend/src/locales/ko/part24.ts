// Machine-translated (ko). The simple/detailed form view: plan, quality and length hints.
export default {
  "formMode": {
    "label": "양식 보기",
    "simple": "간단",
    "detailed": "상세",
    "toDetailed": "상세 양식",
    "backTo": "“{name}”(으)로 되돌리기",
    "ownHint": "상세 양식에서 설정을 직접 바꿨습니다.",
    "steps": "{n}단계 | {n}단계",
    "plan": {
      "off": "바로 부르기",
      "melody": "멜로디 구상하기",
      "full": "멜로디와 코드",
      "hints": {
        "off": "YuE2가 계획 없이 바로 부릅니다. 가장 빠릅니다.",
        "melody": "YuE2가 멜로디를 먼저 쓰고 그에 맞춰 부릅니다. 곡이 더 짜임새 있고 테이크는 조금 더 걸립니다.",
        "full": "YuE2가 멜로디와 코드를 모두 구상합니다. 가장 짜임새 있는 곡이고 테이크는 가장 오래 걸립니다."
      },
      "byNotes": "내 악보대로 부릅니다"
    },
    "aceQuality": {
      "draft": "빠른 시도: {model} 모델, {steps}.",
      "normal": "거의 항상 적합: {model} 모델, {steps}.",
      "final": "완성 트랙용: {model} 모델, {steps}.",
      "loads": "첫 테이크는 더 걸립니다. ACE-Step이 이 모델을 불러옵니다."
    },
    "saQuality": {
      "draft": "빠른 시도: {model} 모델, 보통 단계 수.",
      "normal": "보통 시간에 좋은 소리: {model} 모델.",
      "final": "완성 트랙용: {model} 모델, 단계 수 2배."
    },
    "length": {
      "field": "길이(초)",
      "range": "{min}~{max}초",
      "rangeWish": "{min}~{max}초. 설명으로 만들 때 모델은 길이를 희망 사항으로 받아들입니다",
      "rangeModel": "{min}~{max}초, {model} 모델의 한계",
      "rangeStep": "{min}~{max}초, {step}초 단위",
      "tooLong": "{model}은(는) 최대 {max}초까지 만듭니다. {max}초로 됩니다",
      "tooShort": "{model}은(는) 최소 {min}초부터 만듭니다. {min}초로 됩니다"
    }
  }
}
