// Machine-translated (tr). The simple/detailed form view: plan, quality and length hints.
export default {
  "formMode": {
    "label": "Form görünümü",
    "simple": "Basit",
    "detailed": "Ayrıntılı",
    "toDetailed": "Ayrıntılı form",
    "backTo": "“{name}” ayarına dön",
    "ownHint": "Ayarlar ayrıntılı formda elle değiştirildi.",
    "steps": "{n} adım | {n} adım",
    "plan": {
      "off": "Hemen söyle",
      "melody": "Melodiyi düşün",
      "full": "Melodi ve akorlar",
      "hints": {
        "off": "YuE2 plansız, hemen söyler: en hızlısı.",
        "melody": "YuE2 önce melodiyi yazar, sonra ona göre söyler: şarkı daha tutarlı olur, varyant biraz uzun sürer.",
        "full": "YuE2 melodiyi ve akorları düşünür: en tutarlı şarkı, en uzun varyant."
      },
      "byNotes": "Notalarına göre söylenir"
    },
    "aceQuality": {
      "draft": "Hızlı deneme: {model} modeli, {steps}.",
      "normal": "Neredeyse her zaman uygun: {model} modeli, {steps}.",
      "final": "Bitmiş bir parça için: {model} modeli, {steps}.",
      "loads": "İlk varyant daha uzun sürer: ACE-Step bu modeli yükler."
    },
    "saQuality": {
      "draft": "Hızlı deneme: {model} modeli, olağan adımlar.",
      "normal": "Olağan sürede iyi ses: {model} modeli.",
      "final": "Bitmiş bir parça için: {model} modeli, iki kat adım."
    },
    "length": {
      "field": "Saniye cinsinden süre",
      "range": "{min} - {max} sn",
      "rangeWish": "{min} - {max} sn; açıklamadan üretirken model süreyi bir istek olarak alır",
      "rangeModel": "{min} - {max} sn, {model} modelinin sınırı",
      "rangeStep": "{min} - {max} sn, {step} sn aralıkla",
      "tooLong": "{model} en fazla {max} sn üretir: {max} olacak",
      "tooShort": "{model} en az {min} sn üretir: {min} olacak"
    }
  }
}
