// Machine-translated (tr). Strings added with the two melody boxes (Think the melody first / Sing with the chords) and the
// changed texts of the melody plan; the arrays are repeated whole because mergeParts replaces arrays.
export default {
  yueGen: {
    manual: {
      groups: {
        melody: {
          title: "Melodi",
          sub: "modelin melodiyi nasıl izlediği"
        },
        score: {
          sub: "YuE2’nin notaları kendisinin nasıl yazdığı"
        }
      },
      params: {
        cot: "Plan"
      },
      planAuto: "Oto",
      planAutoHint: "Oto: şu an “{plan}”, çünkü {reason}",
      planWhy: {
        chords: "şarkı akorlu notalarla söylenir",
        chordsOff: "şarkı notalarla söylenir, akorları kapalıdır",
        noChords: "notalarda akor yok",
        yue: "YuE2 kendi başına besteler",
        think: "YuE2 önce melodiyi düşünür"
      },
      planInstrumental: "Enstrümantal her zaman “Melodi ve akorlar” ile yapılır"
    },
    melody: {
      think: "Önce melodiyi ve akorları düşün",
      thinkHint: "Daha iyi, biraz daha yavaş",
      writesBoth: "Melodiyi ve akorları yazar",
      singChords: "Notalardaki akorlarla söyle",
      singChordsOn: "Notalardaki akorlar eşlikte kullanılır",
      singChordsOff: "YuE2 eşliği kendisi uydurur",
      noChords: "Notalarda akor yok: YuE2 eşliği kendisi uydurur",
      planManual: "Performans ayarlarında elle seçildi: “{plan}”",
      planAuto: "“Oto”ya dön"
    },
    help: {
      cot: {
        lead: "Plan, YuE2’nin sesten önce yazdığı şeydir: melodi ve onunla birlikte akorlar. Genellikle formu bunu sizin için Melodi panelindeki iki soruya göre seçer: YuE2 kendi başına bestelerken “Önce melodiyi ve akorları düşün”, formda nota olduğunda “Notalardaki akorlarla söyle”. Planı kendiniz belirlemek için Ayarlar → Performans ayarları → Manuel altındaki “Plan” satırını kullanın; varsayılan olarak Oto’dadır.",
        whereHeader: "Nasıl elde edilir",
        offWhere: "YuE2 uydurur, “Önce melodiyi ve akorları düşün” kapalıyken.",
        melodyWhere: "Formda notalar, “Notalardaki akorlarla söyle” kapalıyken (ya da akorsuz notalar). Nota yoksa yalnızca Manuel’deki “Plan” satırı üzerinden.",
        fullWhere: "YuE2 uydurur, “Önce melodiyi ve akorları düşün” açıkken; ya da akorlu notalar ve “Notalardaki akorlarla söyle” açıkken. Enstrümantalda her zaman."
      },
      advanced: {
        fieldsLead: "Her alanın altında tipik değerlerin bir ölçeği vardır: üstündeki işaret ses için varsayılan, altındaki partisyon için varsayılandır (yalnızca YuE2 şarkıdan önce notaları kendisi yazarken: “Önce melodiyi ve akorları düşün” açıkken ya da “YuE2 yazar, ben düzeltirim”de). Partisyon titizlik ister, ses canlılık ister; varsayılanlar bu yüzden farklıdır.",
        fixes: [
          {
            id: "cutoff",
            problem: "Parça söz metni bitmeden kesiliyor",
            fix: "Şundan uzun olmasın: 12000 token, 6 yerine yaklaşık 8 dakikalık bir süre tavanı."
          },
          {
            id: "offbrief",
            problem: "Ses etiketlere uymuyor",
            fix: "Stile yakınlık: 1.2, böylece model açıklamayı daha sıkı izler. Bu yardımcı olmazsa sorun etiketlerin kendisindedir."
          },
          {
            id: "loop",
            problem: "Tek bir cümle durmadan dönüyor",
            fix: "Tekrar cezası 1.3 ve Tekrar belleği 80: tekrarlar için daha güçlü bir ceza ve onların daha uzun bir hatırlanması."
          },
          {
            id: "offkey",
            problem: "Yanlış notalar, vokalde çatlamalar, gürültü",
            fix: "Cesaret 0.85 ve 32 çözme adımı: daha az cesaret, sesi işleyen daha çok geçiş."
          },
          {
            id: "melody",
            problem: "Melodi tutarsız",
            fix: "YuE2 plansız beste yapıyorsa “Önce melodiyi ve akorları düşün” açılır ve Partisyon Daha dikkatli’ye geçer (partisyon Cesareti 0.55), böylece partisyon daha temkinli yazılır. Ya da bir şarkıdan melodi alın (Melodi, sonra Benimki): o zaman YuE2 hazır notalarla söyler."
          },
          {
            id: "same",
            problem: "Tüm varyantlar birbirine benziyor",
            fix: "Rastgele seed’i açar. Bu yetmezse Cesaret 1.1."
          },
          {
            id: "final",
            problem: "Son hâlini istiyorum",
            fix: "Kalite: Final, bf16 modeli (indirilmişse), 32 adım ve stile yakınlık 1.2. 2–3 varyant yapın ve en iyisini tutun."
          }
        ]
      },
      style: {
        tips: [
          "En uygunu 5–8 etikettir — fazlası çelişmeye başlar, azı sonucu daha az öngörülebilir yapar.",
          "Etiketleri İngilizce yazın ama şarkının diliyle başlayın (Russian, English, Spanish…): motorun kendi örneklerinin hepsi böyle yapar ve fikir akışları bunu sizin için ekler.",
          "Şarkı notalarla söylendiğinde stil yine de önemlidir: tınıyı ve düzenlemeyi belirler, melodi ise ABC partisyonundan gelir."
        ]
      },
      lyrics: {
        tips: [
          "Şarkı notalarla söylendiğinde dizelerin ritmi kabaca ABC partisyonuyla uyuşmalıdır (ölçü başına hece); aksi halde model sözleri melodiye sığdırmak için uzatmak ya da sıkıştırmak zorunda kalır.",
          "Kısa satırlar melodiye uzunlardan daha öngörülebilir oturur.",
          "Chorus’u her [Chorus]’ta kelimesi kelimesine tekrarlayın — bu, parça boyunca ona aynı melodik çizgiyi korutur."
        ]
      },
      melody: {
        tips: [
          "Hece başına bir nota: 8 heceli bir satır yaklaşık 8 nota ister.",
          "Şarkı notalar kadar uzun olur: 100 BPM’de 4/4’lük 8 ölçü yaklaşık 20 saniyedir.",
          "“Notalardaki akorlarla söyle” (Melodi panelinde ve Notalarda): açıkken YuE2 hem melodiyi hem akorları notalardan alır; kapalıyken melodinizi korur ve eşliği kendisi uydurur.",
          "Stildeki ton ya da tempo bir şey yapmaz: onlar notalardan gelir.",
          "ABC metnini yalnızca biçimi biliyorsanız elle düzenleyin: model en iyi uygulamanın yazdığı düzeni okur (Vocal ve Ins sesleri)."
        ]
      }
    },
    scoreGivenNote: "Şarkı formdaki notalarla söylenir, bu yüzden partisyon örneklemesi bir işe yaramaz ve gönderilmez."
  },
  score: {
    chords: {
      sing: "Notalardaki akorlarla söyle",
      singOnTip: "Notalardaki akorlar eşlikte kullanılır",
      singOffTip: "YuE2 eşliği kendisi uydurur",
      singLockedTip: "Plan formda elle ayarlanmış: Ayarlar, Manuel kip, “Plan” satırı. Bu kutunun karar vermesi için orada tekrar Oto’ya getirin.",
      backToAuto: "Oto’ya dön",
      notSungHint: "YuE2 şu an bu akorları kullanmaz ve eşliği kendisi uydurur. “Notalardaki akorlarla söyle” kutusu onları açar."
    }
  },
  notesHelp: {
    sections: {
      what: {
        choiceTitle: "Formda iki kutu",
        choice: [
          "<b>“Önce melodiyi ve akorları düşün”</b> — nota olmadığında “YuE2 besteler” altında. İşaretli: YuE2 önce akorlu bir melodi taslağı çıkarır ve onu söyler — daha iyi kalite, biraz daha yavaş. İşaretsiz: şarkı hemen gelir, YuE2 melodiyi giderken uydurur.",
          "<b>“Notalardaki akorlarla söyle”</b> — şarkı notalarla söylendiğinde, ister sizin ister YuE2’nin yazdığı. Formun Melodi panelinde ve burada, akor satırının sonunda durur; tek ve aynı kutudur: burada işareti kaldırırsanız formda da kalkar. İşaretli: notalardaki akorlar eşlikte kullanılır. İşaretsiz: YuE2 melodinizi söyler ve eşliği kendisi uydurur. Notalarda akor yoksa kutu gösterilmez."
        ],
        expertTitle: "Uzmanlar için: üç melodi planı",
        expertIntro: "Kutuların arkasında “melodi planı” vardır. Onu elle de seçebilirsiniz: Ayarlar, Manuel kip, “Plan” satırı. Varsayılan Oto’dur ve planı kutular seçer. Elle seçilen plan üstün gelir: kutular yerinde kalır ama satırı tekrar Oto’ya getirene kadar değiştirilemez. Geçerli plan tabloda işaretlidir.",
        plans: [
          {
            name: "Plan yok",
            text: "Melodiyi ve eşliği kendisi uydurur ve doğrudan sese geçer.",
            when: "Nota yokken yalnızca fikirleri dinlemek istediğinizde: bu, “Önce melodiyi ve akorları düşün” işaretsizken olur. Notalar için geçerli değildir: notalar her zaman en az “Melodiyi izle” ile söylenir."
          },
          {
            name: "Melodiyi izle",
            text: "Senin melodini söyler ve eşliği kendisi uydurur. Akorların kullanılmaz.",
            when: "Sesi çizdiğinizde ve eşliği YuE2’nin uydurmasını istediğinizde: bu, “Notalardaki akorlarla söyle” işaretsizken olur."
          },
          {
            name: "Melodi ve akorlar",
            text: "Hem melodinizi hem akorlarınızı alır. Nota yoksa önce kendisi akorlu bir melodi yazar.",
            when: "Akorları seçtiğinizde ve tam o armoniyi istediğinizde: bu, “Notalardaki akorlarla söyle” işaretliyken olur (ya da nota yokken “Önce melodiyi ve akorları düşün”)."
          }
        ]
      },
      chords: {
        singNote: "YuE2’nin akorlarınızı kullanıp kullanmayacağını “Notalardaki akorlarla söyle” kutusu belirler — akor satırının sonunda ve formun Melodi panelinde. İşaretsizken model eşliği kendisi seçer, akor satırı solar ve akorlarınız yalnızca sizin için bir ipucu olarak kalır; yine de düzenleyebilirsiniz."
      }
    }
  }
}
