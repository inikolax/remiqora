// Machine-translated (tr). Strings added or changed in the last redesign pass; the arrays are repeated whole because mergeParts replaces arrays.
export default {
  notInstalled: {
    download: "Bu henüz bu bilgisayarda yok. {size} indirmeniz gerekiyor.",
    aceInstead: "Şimdilik şarkıyı ACE-Step’te yapabilirsiniz",
    aceInsteadSound: "Şimdilik enstrümantali ACE-Step’te yapabilirsiniz",
    openAce: "ACE-Step’i aç",
    modelsLink: "Tüm modeller ve şimdiye kadar indirilenler “Modeller ve ayarlar” içinde",
    yue2: {
      text: "YuE2 vokalli bütün şarkıları yazar, bir melodinin etrafında şarkı kurabilir (SheetSage2) ve bir parçayı MIDI’ye çevirir."
    },
    demucs: {
      text: "Demucs bir parçayı vokal, davul, bas ve diğerlerine ayırır."
    },
    stableAudio: {
      text: "Stable Audio 3 enstrümantaller ve ses efektleri yapar; editörde “Yeniden boya”, “Devam et” ve “Cover” işlevlerini çalıştırır. İki adım gerekir: önce motoru kurun, sonra bir model indirin; üç ana model için Hugging Face’e giriş gerekir."
    }
  },
  idea: {
    promptTitleSound: "{engine} için açıklama",
    resetTitle: "Fikri ve yazılanları silip baştan başla",
    byAssistant: "Söz metnini ve stili asistan yazar: fikre sadık kalır ve söz metnini seçilen dilde yazar.",
    byAssistantCpu: "Söz metnini ve stili asistan yazar. Ekran kartını bir motor tuttuğu için işlemcide yazar: bir şarkının sözü yaklaşık bir dakika sürer.",
    byAssistantInstrumental: "Açıklamayı asistan fikrinizden yazar.",
    byAssistantCpuInstrumental: "Açıklamayı asistan yazar. Ekran kartını bir motor tuttuğu için işlemcide yazar: enstrümantal için bu yaklaşık 10–20 sn sürer.",
    noWriter: "Yazacak kimse yok: ACE-Step’i başlatın ya da asistanın modelini indirin.",
    promptTitle: "{engine} için söz metni ve stil",
    noWriterAssistant: "Bu motorun metnini asistan yazar ve modeli indirilmemiş:",
    sa3Prompt: "Stable Audio 3 açıklaması",
    guide: {
      steps: [
        {
          title: "Fikri tarif edin",
          text: "Bir iki cümle: şarkı neyi anlatıyor, ruh hali, kim söylüyor, nerede ve ne zaman. Bir enstrümantal için: tür, enstrümanlar ve ruh hali."
        },
        {
          title: "Türü ve motoru seçin",
          text: "Vokalli şarkı, enstrümantal ya da ses; sonra ACE-Step, YuE2 veya Stable Audio 3. O türü yapmayan bir motor seçilemez; ses her zaman Stable Audio’nundur."
        },
        {
          title: "Asistan yazsın",
          text: "“Söz metnini ve stili yaz” düğmesine basın (ACE-Step enstrümantali için “Stili yaz”, ses ve Stable Audio için “Açıklamayı yaz”): asistan prompt’u doğrudan cümlenin altına yazar ve büyüdükçe aşamayı, yüzdeyi ve metni gösterir. Durdurabilirsiniz. Asistan yoksa ses bu adımı atlar: düğme Stable Audio’nun formunu cümleyle açar."
        },
        {
          title: "Prompt’u düzenleyin",
          text: "Etiketler, söz metni, tempo, ton ve süre doğrudan alanlarda değiştirilebilir."
        },
        {
          title: "Üretin",
          text: "Üret, varyantları sırası gelince motoru başlatan motorun kuyruğuna koyar ve Oluştur’u açar: varyantlar oturum listesinde, fikre göre adlandırılmış olarak görünür."
        }
      ],
      after: [
        "Başka bir varyant, prompt’u aynı fikirden yeniden yazar.",
        "Formda aç, prompt’u Oluştur sayfasındaki motorun formuna tüm ayarlarıyla yerleştirir.",
        "Fikir ve prompt, sayfadan ayrıldığınızda ya da sayfayı yenilediğinizde kalır. Üret’ten sonra bir sonraki fikir için temizlenir; Sıfırla bunları elle temizler.",
        "“Oluştur” sayfasında aynı fikir YuE2 formunun ve ACE-Step’in “Kendi söz metnim” alanının üstündeki fikir satırındadır: “Söz metnini ve stili yaz” bunları doğrudan forma koyar, “Önceki hâli geri getir” ise formu geri yükler. Formun kendisinin açıklama istediği yerlerde (ACE-Step’in “Bir açıklamadan” modu, Stable Audio) ✦ düğmesi alanın köşesindedir ve içindekinden yola çıkarak yazar."
      ]
    }
  },
  home: {
    composeHere: "Seçilen motor için söz metnini ve stili asistan yazar; üretmeden önce düzenleyebilirsiniz",
    composeSound: "Asistan sesin açıklamasını süresiyle birlikte yazar, Stable Audio onu yapar",
    guide: "Nasıl çalışır"
  },
  create: {
    menu: {
      seed: "seed"
    },
    stage: {
      starting: "{name} başlatılıyor",
      loadingModel: "Model yükleniyor",
      loadingLora: "LoRA yükleniyor",
      saving: "Kaydediliyor",
      firstStart: "İlk başlatma birkaç dakikaya kadar sürer",
      lastTook: "önceki varyant {time} sürdü"
    },
    errors: {
      showRaw: "Motor ne yazdı",
      hideRaw: "Motor metnini gizle",
      toModels: "“Modeller”i aç",
      smartAppControl: {
        title: "Windows motorun başlamasına izin vermedi",
        advice: "Windows motorun imzasız bir dosyasını engelledi (4551 hatası). Bu genellikle “Akıllı Uygulama Denetimi” (Smart App Control) yüzünden olur. Motor yalnızca bu kapatılırsa başlayabilir: “Windows Güvenliği” > “Uygulama ve tarayıcı denetimi”."
      },
      outOfMemory: {
        title: "Ekran kartı belleği yetmedi",
        advice: "Ekran kartını kullanan diğer programları kapatıp yeniden deneyin: daha az varyant, daha kısa süre ya da “Taslak” kalite."
      },
      notInstalled: {
        title: "{engine} kurulu değil",
        advice: "“Modeller” sayfasında kurabilirsiniz."
      },
      adapterMissing: {
        title: "Enstrümantal adaptörü kurulu değil",
        advice: "“Modeller” sayfasında kurun ya da “Vokalli”yi seçin."
      },
      weightsMissing: {
        title: "Stable Audio 3 modeli indirilmemiş",
        advice: "“Modeller” sayfasında indirin."
      },
      startTimeout: {
        title: "Motor zamanında başlamadı",
        advice: "Yeniden deneyin. Tekrarlanırsa “Motor ne yazdı” altındaki metni hata bildiriminizle birlikte gönderin."
      },
      startFailed: {
        title: "Motor başlamadı",
        advice: "Yeniden deneyin. Tekrarlanırsa “Motor ne yazdı” altındaki metni hata bildiriminizle birlikte gönderin."
      },
      startCancelled: {
        title: "Motorun başlatılması durduruldu",
        advice: "Varyant yapılmadı. Yeniden oluşturabilirsiniz."
      },
      engineStopped: {
        title: "Motor durdu",
        advice: "Durduruldu ya da kendiliğinden kapandı. Yeniden deneyin: motor baştan başlar."
      },
      engineRestarted: {
        title: "Motor yeniden başladı ve varyant kayboldu",
        advice: "Yeniden deneyin."
      },
      noAudio: {
        title: "Motor ses döndürmedi",
        advice: "Yeniden deneyin."
      },
      loraFailed: {
        title: "LoRA yüklenmedi",
        advice: "Yeniden deneyin ya da LoRA olmadan oluşturun."
      },
      tooLongToContinue: {
        title: "Şarkı devam ettirilemeyecek kadar uzun",
        advice: "Daha kısa bir varyanta devam edilebilir."
      },
      cannotContinue: {
        title: "Bu varyanta devam edilemez",
        advice: "Motorun şarkıya devam etmek için gereken şey bunun için saklanmamış. Yeni bir varyant yapın ve ona devam edin."
      },
      trackGone: {
        title: "Devam edilecek varyant silinmiş",
        advice: "Devam etmek için başka bir varyant seçin."
      },
      internal: {
        title: "Remiqora içinde bir hata",
        advice: "Yeniden deneyin. Tekrarlanırsa “Motor ne yazdı” altındaki metni hata bildiriminizle birlikte gönderin."
      },
      unknown: {
        title: "Motor bir hata bildirdi",
        advice: "Yeniden deneyin."
      }
    },
    savedHint: {
      text: "Varyant zaten Kütüphane’de: yaptığınız her şey kendiliğinden kaydedilir. Yıldız onu “Favoriler”e ekler.",
      close: "İpucunu gizle"
    },
    emptyHint: "Formu doldurun ve altındaki büyük düğmeye basın. Motor çalışmıyorsa kendiliğinden başlar; ilk başlatma birkaç dakikaya kadar sürer.",
    failed: "Olmadı. “Bu ayarları yeniden kullan”a, sonra formun altındaki büyük düğmeye basın.",
    idea: {
      writeStyle: "Stili yaz"
    }
  },
  header: {
    guide: {
      nextTitle: "Sırada ne var",
      glossaryTitle: "Burada karşılaşacağınız sözcükler",
      lead: "Remiqora, tamamen bu bilgisayarda çalışan bir yapay zekâ müzik stüdyosudur. Aşağıda önce ilk şarkıyı nasıl yapacağınız, sonra her şeyin nerede olduğu anlatılıyor.",
      map: {
        ace: "Bir açıklamadan ya da kendi söz metninizden hızlı şarkılar ve enstrümantaller; “Referans parça” ile ayrıca cover, bir bölümü yeniden boyama, partisyon ekleme ve çıkarma, tamamlama.",
        idea: "İçeri girmenin en basit yolu, doğrudan ana sayfada: tek bir cümle ve “Söz metnini ve stili yaz”, yerel bir dil modeli motor için prompt’u yazar. Düzenleyin ve parçayı üretin."
      },
      gpu: [
        "Motorlar ekran kartına birlikte sığmaz, bu yüzden aynı anda yalnızca biri çalışır. Motor “Oluştur” sayfasında seçilir ve formunun ana düğmesiyle başlatılır: çalışmıyorken düğmenin adı “… motorunu başlat ve oluştur” olur. Çalışmakta olan motor durdurulur.",
        "İlk başlatma, model video belleğine yüklenirken birkaç dakika sürer. Başlıktaki durum düğmesi GPU’daki motoru ve video belleğinin ne kadar dolu olduğunu gösterir; tıklayınca kimin ne kadar bellek tuttuğu, Bellekten at düğmesi ve Modeller’e giden yol görünür.",
        "Bellekten atmak çalışan bir üretimi ya da eğitimi durdurur, bu yüzden düğme önce sorar."
      ],
      steps: [
        {
          title: "Bir motor seç",
          text: "“Oluştur”u açın: motorlar solda, YuE2, ACE-Step ve Stable Audio. Vokalli ilk şarkı için YuE2’yi seçin. Çalışmıyorken formun ana düğmesinin adı “YuE2-3B motorunu başlat ve oluştur” olur: motoru kendisi başlatır. İlk başlatma birkaç dakika sürer."
        },
        {
          title: "Şarkıyı tarif et",
          text: "Forma söz metnini ve stili yazın. Ya da fikri formun üstündeki satıra tek bir cümleyle yazıp “Söz metnini ve stili yaz”a basın: asistan alanları kendisi doldurur. Uzunluğu ve kaç varyant istediğinizi seçip ana düğmeye basın."
        },
        {
          title: "Varyantları dinleyin",
          text: "Varyantlar formun yanındaki oturumda görünür (telefonda altında). Beklerken varyantın satırı ne olduğunu gösterir: önce motorun başlaması, sonra şarkının yapılması. Yapılan her şey kütüphaneye kendiliğinden kaydedilir."
        },
        {
          title: "Stem’lere ayır",
          text: "Vokal, davul, bas ve diğer tek tıkla: bir varyantın menüsünde Stem’lere ayır, kütüphanede Stem’ler ve notalar sekmesi veya doğrudan editörde."
        },
        {
          title: "Editörde kur",
          text: "Stem’leri izlere diz, yapay zeka aranjörüyle partiler ekle, efektleri ayarla."
        },
        {
          title: "Dışa aktar",
          text: "WAV veya MP3’e miksle, ya da izleri bir Reaper projesi veya DAWproject ile dışa aktar."
        }
      ],
      tips: [
        "Bir stili nasıl tarif edeceğinden emin değil misin? Ana sayfadan başla: müziği bir cümleyle tarif et, asistan prompt’u yazar ve sen düzenlersin.",
        "Yakın ama tam değil mi? Tek bir bölümü yeniden boyamak çoğu zaman yeniden üretmekten hızlıdır.",
        "Cover ya da yeni bir partisyon için “Referans parça” doğrudan kütüphaneden alınabilir.",
        "Her bölümün kendi yardım düğmesi var; editörün ayrıca ayrı bir kısayol sayfası da var.",
        "Editör otomatik kaydetmez: sayfadan ayrılmadan önce Kaydet’e bas; unutursan editör sorar."
      ],
      glossary: [
        {
          word: "Motor",
          text: "sesi üreten model: YuE2-3B, ACE-Step 1.5 ya da Stable Audio 3. Ekran kartında aynı anda tek motor çalışır."
        },
        {
          word: "Varyant",
          text: "formun ana düğmesine bir kez basmaktan çıkan bir şarkı sürümü. Aynı anda birkaç varyant isteyip en iyisini tutabilirsiniz."
        },
        {
          word: "Stem’ler",
          text: "bir parçanın ayrı kanalları: vokal, davul, bas ve diğerleri."
        },
        {
          word: "Seed",
          text: "rastgeleliğin başladığı sayı. Aynı ayarlarla aynı seed bir varyantı neredeyse tekrarlar; yanındaki zar her varyanta yenisini verir."
        },
        {
          word: "Prompt",
          text: "motor için metin: stil, etiketler, şarkı sözleri ya da bir sesin açıklaması. Kendiniz yazabilir ya da asistana bırakabilirsiniz."
        },
        {
          word: "LoRA",
          text: "ACE-Step için küçük bir eklenti; kendi parçalarınızla eğitilir ve onların stilinde ses verir."
        },
        {
          word: "MIDI",
          text: "sessiz notalar; müzik programları bunları anlar. Remiqora bir parçayı ya da stem’i MIDI’ye çevirir."
        },
        {
          word: "ABC",
          text: "düz metin olarak yazılmış notalar. YuE2 ve SheetSage2 melodiyi böyle saklar; “ABC yapıştır” ile “Notalar”a yapıştırabilirsiniz."
        },
        {
          word: "DAW",
          text: "müzik kaydetmek ve mikslemek için bir program, örneğin Reaper, Cubase ya da Bitwig. Editör kanalları ona aktarır."
        }
      ]
    },
    helpSections: {
      ace: {
        text: "Formun iki modu var. “Bir açıklamadan”: müziği sade sözcüklerle anlatın, söz metnini ve stili model yazar. “Kendi söz metnim”: [Verse] / [Chorus] işaretli sözler ve etiket olarak stil; sözlerin üstündeki “Vokal yok” kutusu enstrümantal yapar. Formun altında “Referans parça” (Cover, Bölümü yeniden boya, Partisyonu çıkar, Partisyon ekle, Kompozisyonu tamamla), “Uzunluk” ve birden fazla model varsa model düğmeleri bulunur; ana düğmenin yanında 1, 2 veya 4 varyant. “Ayarlar”da seed, “Kapak yap” ve ince ayar var: “Basit” (tempo, mod, biçim ve LoRA) ya da “Manuel” (tüm parametreler, LoRA gücü ve kendi LoRA listeniz)."
      },
      yue: {
        text: "YuE2-3B bütün bir şarkıyı yazar, vokalli ya da enstrümantal. Formda söz metni, stil ve iki düğme var: “Melodi” ve “Uzunluk”. “Melodi”nin üç yolu var: “YuE2 besteler” — şarkı hemen yapılır, “Önce melodiyi ve akorları düşün” kutusu daha iyi sonuç verir ama biraz daha uzun sürer; “YuE2 yazar, ben düzeltirim” — önce yalnızca notalar, dinleyip düzeltebilirsiniz, sonra şarkı onlara göre söylenir; “Benimki” — kendi notalarınız: “Bir şarkıdan” (diskten ya da kütüphaneden, melodiyi SheetSage2 çıkarır), MIDI, “ABC yapıştır” veya “Çiz”. Notalarda akorlar varsa “Notalardaki akorlarla söyle” kutusu çıkar. “Ayarlar”da kalite, seed, “Kapak yap” ve “Performans ayarları” var; “Manuel”de, “Melodi” grubunda planı doğrudan “Plan” satırından da verebilirsiniz."
      },
      sa3: {
        text: "Stable Audio 3 saniyeler içinde enstrümantal müzik ve ses efektleri yapar, vokalsiz. “Müzik” ya da “Ses”i seçin ve “Açıklama”yı bir sample kütüphanesinin yazacağı gibi doldurun: tür, enstrümanlar, ruh hali, tempo ya da sesin kaynağı ve nasıl oluştuğu. İngilizce en iyisi; alanın köşesindeki “Açıklamayı yaz” açıklamayı herhangi bir dilden yeniden yazar. Altına “Nelerden kaçınılacak” ekleyebilirsiniz. Aşağıda “Referans parça” (Cover, Bir aralığı yeniden boya, Devam et), “Uzunluk” ve model düğmeleri var; ana düğmenin yanında 1, 2 veya 4 varyant. Aynı motor editörün yapay zekâ aranjörüne ve “Sample”larına da hizmet eder: aralığın iki yanındaki sesi dinleyerek yeniden boyar, devam ettirir ve cover yapar. Ana ağırlıklar lisansla kilitlidir: Hugging Face’te lisansı kabul edin, token’ınızı kaydedin ve “Modeller ve ayarlar”dan bir model indirin."
      },
      notes: {
        text: "“Notalar”, YuE2’nin çalışma alanıdır: “Oluştur” panelinde YuE2’nin altındaki “Notalar” düğmesi; oturumun yerine sağda açılır. Şarkının melodisini gösterir ve düzenler, notaların altında sözler yer alır. Notaları çizebilir, piyanoda çalabilir, hazır bir parçadan çıkarabilir (“Bir şarkıdan…”, SheetSage2), bir MIDI dosyasından yükleyebilir ya da ABC yapıştırabilirsiniz. Değişiklikler doğrudan YuE2 formuna gider ve sonraki varyant onlara göre söylenir."
      },
      covers: {
        text: "Kapağı bu bilgisayarda Z-Image Turbo modeli çizer. Formun “Ayarlar”ında “Kapak yap”ı işaretlerseniz şarkıdan sonra tüm varyantlar için tek bir kapak gelir; ya da sonra kütüphanedeki parça kartındaki düğmeyle yapın, seçtiğiniz birkaç parça için aynı anda da olur. “Kapağı tasarla” resmin açıklamasını değiştirmenizi ve başlıklı bir yazı eklemenizi sağlar. Kapak modeli ayrıca kurulur: “Modeller ve ayarlar”a bakın."
      },
      idea: {
        text: "Ana sayfada bir şarkıyı, enstrümantali ya da sesi bir iki cümleyle tarif edin ve motoru seçin; söz metni dili ve prompt’u kimin yazacağı “Daha fazla” altındadır. “Söz metnini ve stili yaz” düğmesinde (ACE-Step enstrümantali için “Stili yaz”) prompt asistanı, yerel bir Qwen3.5 modeli, prompt’u motorun biçiminde yazar: stil etiketleri, bölümlere ayrılmış söz metni, tempo ve ton. Düzenleyin, üretin ya da motorun formunda açın. Ses için asistan Stable Audio açıklaması yazar; asistanın modeli yoksa cümle Stable Audio’nun formuna olduğu gibi geçer. “Oluştur” sayfasında aynı işi YuE2 formunun ve ACE-Step’in “Kendi söz metnim” alanının üstündeki fikir satırı yapar; ACE-Step’in “Bir açıklamadan” modunda ve Stable Audio’da ise alanın içindeki ✦ düğmesi. Asistanın modeli ve cihazı “Modeller ve ayarlar”dan ayarlanır."
      }
    }
  },
  aceGen: {
    styleHint: "İngilizce en iyisi",
    styleHintFull: "Virgülle ayrılmış etiketler, en iyisi İngilizce: model onları daha doğru anlar.",
    refFile: "Referans parça dosyası",
    refAudio: "Referans parça",
    enterStyle: "Bir stil ekleyin: virgülle ayrılmış birkaç etiket, örneğin synthwave, female vocal, 80s.",
    manual: {
      refTitle: "Referans parça",
      noLmWithRef: "referans parçayla kullanılmaz",
      needRef: "referans parça varken"
    },
    help: {
      lyrics: {
        intro: "Şarkının sözlerini yazın ya da yapıştırın. “Bloklar” görünümünde şarkının her bölümü ayrı bir bloktur. Yeni bölümler metnin altındaki “+ Verse”, “+ Chorus”, “+ Bridge” ve “+ Outro” düğmeleriyle eklenir, bölümün adı da blok menüsünden değiştirilir.",
        sectionsTitle: "Hangi bölüm ne işe yarar",
        textTitle: "“Metin” görünümü",
        textIntro: "“Metin” görünümü aynı şeyi köşeli parantez içindeki etiketlerle gösterir: her etiket, bölümünden önce kendi satırında durur. Burada menüde olmayan etiketleri de yazabilirsiniz.",
        sections: [
          "Verse hikâyeyi anlatır. Her verse’ün kendi sözleri vardır.",
          "Chorus şarkının ana fikridir. Birkaç kez geri gelir.",
          "Bridge sona doğru havayı değiştirir. Genellikle bir tane olur.",
          "Outro şarkıyı bitirir.",
          "Intro, pre-chorus ve interlude blok menüsünden seçilir."
        ],
        tips: [
          "Chorus’u her seferinde kelimesi kelimesine tekrarlayın: böylece model onun için parça boyunca tek bir melodi tutar.",
          "Kısa satırlar (5–10 hece) melodiye uzunlardan daha öngörülebilir oturur. Uzun bir satırı ikiye bölün.",
          "Metin miktarını süreye göre ayarlayın: 2 dakikaya genellikle 2 verse ve 2 chorus yeter, 3 dakika ve üstü için bir bridge ekleyin. Kısa bir süre için fazla uzun metni model “sıkıştırır”.",
          "Tamamen enstrümantal bir parça için yalnızca [Interlude] olan bir söz metni yazmak yerine “Vokal yok”u işaretleyin: daha güvenilirdir.",
          "Noktalama (virgüller, üç nokta) vokalin cümleleme ve duraklamalarını etkiler — yalnızca yazım kurallarına göre değil, bilerek kullanın."
        ]
      },
      remix: {
        title: "Referans parça",
        unavailable: "Kullanılabilir senaryoların kümesi seçilen modele bağlıdır — formda desteklenmeyen seçenekler gri görünür. Belirli bir senaryo gerekiyorsa başka bir model deneyin (formun altındaki “Model” düğmesinden ya da “Ayarlar”dan). Referans parçayı modelin sesi çıkarabileceği bir biçimde yükleyin (wav/mp3/flac) — çok uzun dosyalar (birkaç dakika) işlem süresini belirgin şekilde artırabilir.",
        params: [
          "<b>Orijinali koruma gücü</b> (0–1): 0’a yakın — model referans parçayı neredeyse dinlemez ve stile göre neredeyse sıfırdan üretir; 1’e yakın — sonuç kaynak parçaya çok yakın kalır, hafif bir yeniden yazım gibi duyulur. Çok farklı bir türde cover için 0.3–0.5, özenli bir remaster için 0.7–0.9 kullanın.",
          "<b>Bölüm sınırları</b> (yeniden boyama) referansın başından itibaren saniye olarak sayılır — son, başlangıçtan büyük olmalı ve yüklenen parçanın uzunluğunu aşmamalı; parçanın geri kalanı orijinaldeki gibi kalır, birleştirme otomatik yapılır."
        ]
      }
    },
    assistNote: "Bu yolla ACE-Step söz metnini oluştururken kendisi uydurur. ✦ onu şimdi, “Kendi söz metnim” içinde yazar; sen de düzenlersin.",
    assistTitle: "Asistan, açıklamadan stili, söz metnini, tempoyu ve tonu yazar ve “Kendi söz metnim” içinde açar",
    simpleLabel: "Müziği tarif edin"
  },
  yueGen: {
    shortSong: "Söz metni yaklaşık {time} için yeter. Satır ekleyin ya da süreyi belirleyin.",
    shortSongLines: "Söz metni kısa, bu yüzden şarkı kısa olur. Satır ekleyin ya da süreyi belirleyin.",
    shortSongLength: "Bir uzunluk seç",
    stylePlaceholder: "Turkish, synthwave, female vocal, melancholic, 80s",
    styleHint: "İngilizce, önce şarkının dili",
    styleHintFull: "Virgülle ayrılmış etiketler, İngilizce. İlk etiket şarkının dilidir: Turkish, English, Spanish…",
    styleNonLatin: "{engine} stil etiketlerini İngilizce anlar. Stili nasıl adlandıracağınızı bilmiyorsanız fikri formun üstündeki satıra tek bir cümleyle yazın: asistan etiketleri kendisi seçer.",
    enterStyle: "Bir stil ekleyin: virgülle ayrılmış birkaç etiket, önce şarkının dili. Örneğin: Turkish, pop, female vocal.",
    qualityHints: {
      draft: "Fikirleri denemek için: ses biraz daha sade, ama ekran kartı daha az bellek ister. Süre olarak neredeyse “Normal” kadar.",
      normal: "Olağan sürede iyi ses. Hemen her şeye uygun.",
      final: "Bitmiş bir parça için: ses daha temiz ve stile daha yakın; her varyant biraz daha yavaş hesaplanır ve ekran kartı daha çok bellek ister. 2–3 varyant yapıp en iyisini seçin."
    },
    help: {
      lyrics: {
        intro: "Şarkının sözlerini yazın ya da yapıştırın. “Bloklar” görünümünde şarkının her bölümü ayrı bir bloktur. Yeni bölümler metnin altındaki “+ Verse”, “+ Chorus”, “+ Bridge” ve “+ Outro” düğmeleriyle eklenir, bölümün adı da blok menüsünden değiştirilir.",
        sectionsTitle: "Hangi bölüm ne işe yarar",
        textTitle: "“Metin” görünümü",
        textIntro: "“Metin” görünümü aynı şeyi köşeli parantez içindeki etiketlerle gösterir: her etiket, bölümünden önce kendi satırında durur.",
        sections: [
          "Verse hikâyeyi anlatır. Her verse’ün kendi sözleri vardır.",
          "Chorus şarkının ana fikridir. Birkaç kez geri gelir.",
          "Bridge sona doğru havayı değiştirir. Genellikle bir tane olur.",
          "Outro şarkıyı bitirir.",
          "Intro ve pre-chorus blok menüsünden seçilir."
        ],
        tips: [
          "Chorus’u her seferinde kelimesi kelimesine tekrarlayın: böylece YuE2 onun için tek bir melodi tutar.",
          "Kısa satırlar melodiye uzunlardan daha iyi oturur. Uzun bir satırı ikiye bölün.",
          "Şarkı sizin notalarınıza göre söyleniyorsa satırların ritmi notaların ritmiyle yaklaşık uyuşmalı: her hece için bir nota. Aksi halde YuE2 sözcükleri hazır melodiye sığdırmak için uzatmak ya da sıkıştırmak zorunda kalır."
        ]
      }
    }
  },
  sa3Gen: {
    assistNote: "Her dil olur: ✦ onu İngilizceye çevirip yeniden yazar, Stable Audio en iyi öyle anlar.",
    promptHint: "İngilizce en iyi sonucu verir; “Açıklamayı yaz” onu her dilden yeniden yazar. Türü, enstrümanları, ruh halini ve temposunu yaz; bir ses için kaynağını, nasıl oluştuğunu ve mekânı.",
    lengthFromRef: "Uzunluğu referans parça belirler:",
    manual: {
      textOnly: "yalnızca referans parça olmadan",
      fromRef: "referans parça belirler"
    },
    ref: {
      toggle: "Referans parça",
      needRef: "Önce bir referans parça seçin.",
      help: {
        title: "Referans parça"
      }
    }
  }
}
