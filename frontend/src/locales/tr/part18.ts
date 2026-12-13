// New and changed strings for the engine forms: Reference pill, Fine tuning, start line, help texts (machine-translated from en); merged last, key by key.
export default {
  "create": {
    "startsLine": "Başlatmadan sonraki ilk varyant daha uzun sürer.",
    "startsLineOther": "{other} durur; ilk varyant daha uzun sürer."
  },
  "sa3Gen": {
    "lengthByRef": "parçadan",
    "descLabel": "Açıklama",
    "englishBest": "İngilizce en iyi sonucu verir",
    "negativeHide": "Nelerden kaçınılacak alanını gizle",
    "negativeOff": "Şu an etkisiz: Ayarlar’daki Açıklamaya yakınlık 1 olmadığında çalışır.",
    "tuningTitle": "İnce ayar",
    "qualityHint": "Çizim adımları: ne kadar çoksa bir varyant o kadar uzun sürer.",
    "ref": {
      "pill": "Referans",
      "pillNone": "yok",
      "pillEmpty": "seçilmedi"
    }
  },
  "aceGen": {
    "modeOwn": "Kendi söz metnim",
    "modelNote": "Turbo 8 adım alır. Diğer modeller daha uzun sürer; bir bölümü çıkarma ya da ekleme hepsinde çalışmaz ve modelin yapamadığı görevler Referans altında gri görünür.",
    "noLmBaseNote": "Base ve SFT temiz vokal için bu modele dayanır: bu modda ses gürültülü ve uzak gelebilir. Vokal için Kendi söz metnim’e geçip söz metnini yazın ya da Turbo’yu seçin.",
    "refPill": "Referans",
    "refPillNone": "yok",
    "lengthOwn": "Şu an kendi uzunluğunuz: {v}. Ayarlar’daki Manuel bölümünün kaydırıcısıyla belirlenir.",
    "tuningTitle": "İnce ayar",
    "help": {
      "style": {
        "tips": [
          "En uygunu 5–9 etikettir: daha azında model boşlukları kendisi doldurur ve sonuç daha az öngörülebilir olur; daha fazlasında etiketler birbiriyle çelişmeye başlar.",
          "Önce tür ve ruh halini yazın — parçanın genel karakterini diğer etiketlerden daha çok onlar şekillendirir.",
          "Aynı kategoride çelişen etiketleri karıştırmayın (örneğin aynı anda “aggressive” ve “dreamy”) — model ya birini yok sayar ya da sonuç bulanık olur.",
          "Etiketleri İngilizce yazmak daha iyidir — eğitim verisi çoğunlukla İngilizce olduğundan, söz metni Rusça olsa bile doğruluk daha yüksektir.",
          "Ayarlar’da belirlenen tempo (Basit’te ya da Manuel’de kesin bir sayı olarak), stilde yazılan “120 bpm” gibi bir metin etiketinden daha güvenilirdir: tempo önemliyse bunu kullanın."
        ]
      },
      "remix": {
        "unavailable": "Kullanılabilir senaryolar seçilen modele bağlıdır — desteklenmeyen seçenekler formda gri görünür. Belirli bir senaryoya ihtiyacınız varsa başka bir model deneyin (formun altındaki Model düğmesiyle ya da Ayarlar’da). Referans dosyayı modelin sesi çıkarabildiği bir biçimde yükleyin (wav/mp3/flac) — çok uzun dosyalar (birkaç dakika) işlem süresini belirgin biçimde artırabilir."
      },
      "advanced": {
        "rows": [
          {
            "param": "Basit ve Manuel",
            "what": "Basit’te birkaç sade seçim var: çözme adımları (Turbo’da yok), süre, tempo (yavaş 80, orta 110, hızlı 140), kip (majör ya da minör) ve biçim. Manuel’de her parametre gruplar halinde var ve konsol hepsini birden gösterir."
          },
          {
            "param": "Biçim",
            "what": "Çıkış dosyası biçimi. mp3 daha derli toplu ve dinlemek için yeterlidir; wav ve flac kayıpsızdır ama 5–10 kat büyüktür."
          },
          {
            "param": "Tempo, ton, ölçü",
            "what": "Açık müzikal parametreler. Oto bırakılırsa model bunları stil metninden alır; yalnızca kesinlik gerekince (örneğin diğer parçalarla miksleme için) elle ayarlayın. Ölçü 2/4, 3/4, 4/4 ya da 6/8’dir. Bir açıklamadan model bunları kendisi seçer: burada ayarlanan tempo ya da ton ona bir istek olarak gider, ölçü ise ona bırakılır."
          },
          {
            "param": "Vokal dili",
            "what": "Vokalin söylendiği dil. Oto’da söz metninden alınır; bu kısa ya da belirsiz sözlerde yanılabilir: vokal yanlış dilde çıkarsa ayarlayın. Elle seçilen dil korunur, dil modeli onun yerine bir şey koymaz."
          },
          {
            "param": "Çözme adımları",
            "what": "Difüzyon adımlarının sayısı. Daha fazlası daha temiz ses anlamına gelebilir ama üretim yavaşlar; bir noktadan sonra kazanç neredeyse duyulmaz. Turbo 1 ile 8 alır (varsayılan 8), SFT modelleri 50, base modeller 32. Basit’te Fazla olağan sayının iki katıdır."
          },
          {
            "param": "Stile yakınlık",
            "what": "Yönlendirme ölçeği: modelin açıklamanızı ne kadar sıkı izlediği. Yükseği stil etiketlerini daha kesin izler, ama çok yüksek değerler sesi sert ve artefaktlarla dolu yapar; düşüğü daha doğal ama daha az öngörülebilirdir. Turbo bunu kullanmaz. Varsayılan 7’dir, makul aralık genelde 3 ile 12’dir."
          },
          {
            "param": "Seed",
            "what": "Ayarlar’ın ilk satırı. Zar basılıyken her varyant yeni bir rastgele seed alır. Diğer ayarlar aynıyken bir sayı sonucu neredeyse tekrarlar: tek bir stil etiketini değiştirip karşılaştırmak için kullanışlıdır."
          },
          {
            "param": "Model",
            "what": "Turbo kaliteden biraz taviz vererek daha hızlıdır ve her Referans işini yapmaz; base ve SFT daha yavaş ama daha doğru ve esnektir. Model, formun altındaki Model düğmesiyle ya da Manuel’de seçilir."
          },
          {
            "param": "LoRA",
            "what": "Modelin üzerine bir ince ayar eklentisi, örneğin belirli bir vokal tınısı ya da alt tür için. Gücü (0 ile 1) sonucu ne kadar etkilediğini belirler: 1, adaptörün yazarının amaçladığı tam etkidir, düşük değerler daha yumuşak karıştırır. Adaptörler Manuel’de Benim LoRA’larım altında bir ad ve bir klasörle eklenir."
          }
        ]
      }
    }
  }
}
