// Machine-translated (tr). ACE Music, instrumental YuE2 and related interface strings.
export default {
  "header": {
    "guide": {
      "compare": [
        {
          "label": "En uygun olduğu iş",
          "ace": "Hızlı şarkılar ve enstrümantaller, art arda çok sayıda varyant",
          "yue": "Vokalli bütün bir şarkı tek seferde",
          "sa3": "Enstrümantaller, ses efektleri ve sample’lar; editörde sesi doldurur ve devam ettirir",
          "am": "48 kHz'de 10 dakikaya kadar vokalli şarkılar, görebileceğiniz ve düzenleyebileceğiniz notalarla"
        },
        {
          "label": "Bir parçadan çalışma",
          "ace": "Cover, bir bölümü yeniden boyama, partisyon ekleme, partisyon çıkarma, devam ettirme",
          "yue": "Başka bir parçanın melodisine şarkı: Melodi, sonra formda Benimki, SheetSage2 ya da bir MIDI dosyasıyla",
          "sa3": "Bir aralığı yeniden boyama, devam ettirme, başka stilde cover (ses-ses); miksin üstüne partisyon yok",
          "am": "Kütüphanedeki herhangi bir parçanın coveru (melodisi ve akorları takip edilir); bir versiyonu bir noktadan yeniden üretme; bir şarkıdan notalar"
        },
        {
          "label": "Kendi stiliniz",
          "ace": "Kendi parçalarınızla eğitilmiş bir LoRA",
          "yue": "Yok",
          "sa3": "Yok (LoRA desteği planlanıyor)",
          "am": "Hayır (stil açıklamadır; “Stilimi yazdığım gibi tut” onu tam olarak korur)"
        },
        {
          "label": "Süre",
          "ace": "10 ila 300 saniye, her çalıştırmada 1, 2 veya 4 varyant",
          "yue": "Söz metni ne kadar sürerse o kadar, ya da 1 ila 8 dakika; her çalıştırmada 1 ila 4 varyant",
          "sa3": "6 dakikaya (medium) veya 2 dakikaya (small) kadar; her çalıştırmada 1, 2 veya 4 varyant, çalıştırma başına saniyeler",
          "am": "10 dakikaya kadar (boş: sözler belirler, en az 30 sn); her çalıştırmada 1 ila 4 versiyon"
        },
        {
          "label": "MIDI",
          "ace": "Yok",
          "yue": "Bir parça ya da stem MIDI’ye (MuScriptor)",
          "sa3": "Yok",
          "am": "Notalar MIDI olarak ve bir DAW'a aktarılır"
        },
        {
          "label": "Lisans",
          "ace": "MIT: ticari kullanıma izin verilir; yayımlamadan önce güncel koşulları kontrol edin",
          "yue": "Yalnızca ticari olmayan kullanım",
          "sa3": "Stability AI Community License: yılda 1 milyon USD’nin altında ücretsiz; yalnızca enstrümantal, vokal yok",
          "am": "ACE Music v1 Flash Community License: çıktılar ücretsiz kullanılabilir, ticari kullanım da dahil; ACE Music'i (acemusic.ai) belirtin"
        }
      ],
      "map": {
        "am": "48 kHz'de 10 dakikaya kadar vokalli bir şarkı. Üç yolla melodi (kendi melodisi, önce notalar, sizin notalarınıza göre), herhangi bir parçanın coveru, bir noktadan yeniden yapılan versiyon. vLLM INT4 ile hızlı."
      }
    },
    "desc": {
      "am": "10 dakikaya kadar şarkılar, notalar, coverlar"
    },
    "helpSections": {
      "am": {
        "title": "ACE Music V1 Flash: notalı şarkılar",
        "text": "48 kHz'de 10 dakikaya kadar vokalli şarkılar. Sözleri [Verse] / [Chorus] etiketleriyle (bloklar veya metin olarak; etiketten sonraki bir tire ve aranjman notu o bölümü yönlendirir) ve stili yazın ya da motorun örnekleriyle doldurun. Melodi düğmesi şarkının kimin melodisini alacağını seçer: ACE Music onu uydurur (“Önce notaları yaz” ile önce notaları yazar, sonra söyler; notalar Notalar'da açılır), “ACE Music yazar, ben düzeltirim” (düzeltmeniz için notalar), “Benimkiler” (Notalar sayfasındaki kendi notalarınız) veya kütüphanedeki bir parçanın ya da bir dosyanın coveru (şarkı o parçanın melodisini ve akorlarını izler). Bir versiyonun menüsünde “Bir noktadan yeniden üret” versiyonu bir zamana veya ölçüye kadar korur ve gerisini yeniden yazar. Ayarlar tempoyu, tonu ve ölçüyü, seed'i ve her aşamanın varsayılanları gösterilen örneklemesini içerir; “Sonda render et” sesi cızırtıya karşı tek seferde oluşturur. Dil modeli vLLM (en hızlısı INT4), FP8, BF16 veya düz transformers ile çalışır: Modeller'den seçin. Şarkılar ticari olarak kullanılabilir; ACE Music'i (acemusic.ai) belirtin. Apple silicon'lu bir Mac'te MLX ile çalışır: dil modeli 4 bit, modeller yaklaşık 11,9 GB; 24 GB'lık bir MacBook Air M5'te en fazla 7,4 GB bellek kullandı."
      }
    }
  },
  "footer": {
    "aceMusicNote": "Çıktılar ticari olarak kullanılabilir. Onu kullanan bir ürün, acemusic.ai bağlantısıyla “ACE Music”i belirtmelidir; müzik üretim hizmeti olarak sunmak ayrı bir lisans gerektirir. Gerçek şarkıcıları taklit etmeyin. Kod Apache-2.0'dır."
  },
  "yueGen": {
    "sections": {
      "intro": "+ Intro",
      "preChorus": "+ Pre-chorus"
    },
    "instrumental": {
      "label": "Vokal",
      "vocals": "Vokalli",
      "instrumental": "Enstrümantal",
      "structure": "Yapı",
      "structureHint": "Yalnızca bölüm etiketleri, her satırda bir tane: [intro], [verse], [pre-chorus], [chorus], [bridge], [outro]. Süreler isteğe bağlıdır: [verse 0:15-0:45]. Boş bırakın, model seçsin.",
      "reloadNote": "Vokalli ile enstrümantal arasında geçtikten sonraki ilk versiyon daha uzun sürer: model yeniden yüklenir.",
      "notInstalled": "Enstrümantal adaptör kurulu değil.",
      "link": "Modeller'i aç"
    },
    "writingNotes": "Notalar yazılıyor…",
    "noNotesReturned": "Model hiç nota döndürmedi.",
    "continuing": {
      "banner": "«{title}» devam ettiriliyor ({length}). Yeni bölüm için sözlere yeni satırlar ekleyin.",
      "add": "Ekle",
      "cancel": "Devamı iptal et"
    }
  },
  "library": {
    "filters": {
      "ace_music": "ACE Music"
    },
    "origin": {
      "ace_music": "ACE Music"
    }
  },
  "create": {
    "idea": {
      "placeholder": {
        "ace_music": "Tek cümleyle: şarkı ne hakkında"
      }
    },
    "rail": {
      "ace_music": "Flash"
    },
    "engines": {
      "ace_music": "Şarkılar, notalar, coverlar"
    },
    "continueSong": "Şarkıya devam et",
    "aceMusicSite": "ACE Music web sitesi: acemusic.ai"
  },
  "libraryPage": {
    "aceMusicCredit": "ACE Music ile yapıldı (acemusic.ai)",
    "aceMusicLicenceHint": "ACE Music v1 Flash Community License: şarkılar serbestçe, ticari olarak da kullanılabilir; ACE Music'i acemusic.ai bağlantısıyla belirtin."
  },
  "score": {
    "lane": {
      "clearVocal": "Vokali temizle: tüm notalarını kaldır"
    },
    "empty": {
      "leadAce": "Notalara yalnızca kendi melodinizi istiyorsanız ihtiyacınız var. Onlar olmadan ACE Music melodiyi kendisi uydurur."
    }
  },
  "notInstalled": {
    "aceMusic": {
      "title": "ACE Music V1 Flash kurulu değil",
      "text": "ACE Music V1 Flash, 10 dakikaya kadar vokalli şarkılar yapar. Bu bilgisayarda kurulu değil.",
      "size": "yaklaşık 13 GB",
      "manual": "Kaynaktan kurulumuna eklemek için Remiqora klasöründe setup_models.bat -AceMusic (Windows), ./setup_models.sh --ace-music (Apple silicon'lu Mac) veya ACE_MUSIC=1 ./setup_linux.sh (Linux) komutunu çalıştırın.",
      "notOffered": "Masaüstü uygulaması ACE Music V1 Flash'ı yalnızca Windows'a ve Apple silicon'lu Mac'lere kurar: bu sistemde kullanılamaz."
    }
  },
  "idea": {
    "engineHint": {
      "am": "ACE Music: 10 dakikaya kadar vokalli bir şarkı; asistan stili ve sözleri yazar, notalar ve coverlar kendi formunda."
    }
  },
  "models": {
    "aceMusic": {
      "loopDepth": "Döngü derinliği",
      "loopDepthHint": "ACE Music'in dil modeli (Qwen3.5, 2 milyar parametre) orta katmanlarını her token için birkaç kez döngüde çalıştırır. Daha fazla geçiş, token başına daha fazla “düşünme” demektir: biraz daha iyi müzik ve daha net sözler, ama daha yavaş. Ağırlıklar üç derinlikte de eğitildi, bu yüzden her biri desteklenen bir moddur. Ses (DiT ve kod çözücü) değişmez. Motorun bir sonraki başlatılışında uygulanır.",
      "depth1Desc": "En hızlısı. Yazarların testlerinde: SongBench 6.463, kelime hataları (PER) %9,3. Burada transformers'ta notalı 30 sn'lik bir şarkı, derinlik 2'deki 37,5 sn'ye karşılık 33,5 sn sürdü.",
      "depth2Desc": "Yazarların varsayılanı. Testleri: SongBench 6.484, PER %8,4.",
      "depth3Desc": "Yazarların testlerinde en iyi ortalama puan: SongBench 6.509, PER %8,3. Burada vLLM INT4'te notalı 25–30 sn'lik bir şarkı 9 sn sürdü, derinlik 2 kadar hızlı.",
      "depth1": "1 — daha hızlı",
      "depth2": "2 — varsayılan",
      "depth3": "3 — ölçülen en iyi kalite (daha yavaş)",
      "lm": "Dil modeli",
      "lmHint": "Dil modelini neyin çalıştırdığı. Planı, notaları ve müzik tokenlarını (şarkının saniyesi başına 25) yazar, işin en uzun kısmı budur; ses (DiT ve kod çözücü) buna bağlı değildir. Değiştirmek motoru yeniden başlatır. Aynı seed, farklı çalışma ortamlarında farklı şarkılar verir.",
      "lm_transformers_bf16_desc": "Orijinal ağırlıklar, sıkıştırma yok, vLLM gerekmez. Yaklaşık 33 token/sn: burada 30 sn'lik bir şarkı 33–37 sn, 4 dakikalık bir şarkı yaklaşık 5 dakika sürer. Motor yaklaşık bir dakikada başlar.",
      "lm_vllm_int4_desc": "4 bite sıkıştırılmış ağırlıklar (2 GB). Burada RTX 4080'de: notasız 30 sn 9 sn'de, notalı 11 sn'de, notalı 2 dakika 44 sn'de (transformers'tan 3,5–4× hızlı). vLLM grafiğini oluştururken ilk başlatma yaklaşık 3 dakika sürer, sonraki başlatmalar daha hızlıdır. vLLM boş video belleğinin neredeyse tamamını alır (burada 16 GB'ın 14,4'ü), bu yüzden başka modeller yanına sığmaz.",
      "lm_vllm_fp8_desc": "8 bit ağırlıklar (2,6 GB): INT4'ten daha hassas, biraz daha yavaş. INT4 tek bir sese takılıp dönmeye başlarsa yedek seçenek (yazarlar bu hatayı Windows'ta INT8 ile gördü). Burada derinlik 3'te notalı 25 sn'lik bir şarkı 9 sn sürdü, INT4 kadar hızlı; ilk başlatma yaklaşık 2,5 dakika sürdü.",
      "lm_vllm_bf16_desc": "Orijinal ağırlıklar (3,9 GB) vLLM üzerinden: transformers ile aynı hassasiyet, çok daha hızlı. vLLM seçenekleri arasında en çok video belleği kullanan. Burada derinlik 3'te notalı 3 dakikalık bir şarkı yaklaşık 1,5 dakika sürdü (2:56–3:17 için 94–107 sn).",
      "lmMlx": "Apple silicon üzerinde MLX, 4 bit",
      "lmMlxDesc": "Mac'te üç model de MLX üzerinde çalışır: yazarlarının 4 bite nicemlediği ve taslak modelle hızlandırılan dil modeli, bir de DiT ile ses çözücü. Burada seçilecek bir şey yok: diğer seçenekler yalnızca NVIDIA kartında çalışır. Max ve Ultra dışındaki çiplerde şarkı önce yazılır, sonra işlenir; bu yüzden onu ancak bittiğinde duyarsınız.",
      "depth1DescMlx": "En hızlısı. Yazarların testlerinde: SongBench 6.463, kelime hataları (PER) %9.3.",
      "depth3DescMlx": "Yazarların testlerinde en iyi ortalama puan: SongBench 6.509, PER %8.3.",
      "lmMissing": "kurulu değil",
      "lm_transformers_bf16": "transformers, BF16: vLLM yok, daha yavaş (~33 tok/s)",
      "lm_vllm_int4": "vLLM, INT4: en hızlısı",
      "lm_vllm_fp8": "vLLM, FP8",
      "lm_vllm_bf16": "vLLM, BF16"
    },
    "parts": {
      "yue2-instrumental": {
        "name": "YuE2 enstrümantal adaptörü",
        "text": "YuE2'nin enstrümantaller, yani vokalsiz şarkılar yapmasını sağlar. Mothersuperior'ın CC BY-NC 4.0 lisanslı bir LoRA'sı; model kartı yalnızca ticari olmayan kullanıma izin veriyor."
      },
      "ace-music-main": {
        "name": "ACE Music çekirdek modelleri",
        "text": "DiT, ses kod çözücü ve yapılandırma. ACE Music bunlar olmadan çalışmaz."
      },
      "ace-music-lm-int4": {
        "name": "Dil modeli INT4",
        "text": "vLLM için: en hızlısı, vLLM'in kurulu olduğu yerde varsayılan."
      },
      "ace-music-lm-bf16": {
        "name": "Dil modeli BF16",
        "text": "Nicemlenmemiş: Transformers çalışma ortamı buna ihtiyaç duyar (vLLM yok), vLLM de çalıştırabilir."
      },
      "ace-music-lm-fp8": {
        "name": "Dil modeli FP8",
        "text": "vLLM için: INT4'ten orijinale daha yakın, daha büyük bir dosya."
      },
      "ace-music-lm-mlx-4bit": {
        "name": "Dil modeli, 4 bit MLX",
        "text": "Yazarların MLX için nicemlediği dil modeli. Mac'te ACE Music bununla çalışır."
      },
      "ace-music-drafter": {
        "name": "Taslak model",
        "text": "Dil modelinin kontrol etmesi için aynı anda birkaç token önerir; böylece şarkı daha hızlı yazılır. ACE Music onsuz da çalışır, yalnızca daha yavaş."
      }
    }
  },
  "aceMusic": {
    "style": "Stil açıklaması",
    "stylePlaceholder": "örn. kadın vokal, sıcak synth pop, 110 bpm, hayalperest",
    "lyrics": "Sözler",
    "lyricsHint": "[Verse] / [Chorus] etiketlerini kullanın. Boş olması enstrümantal demektir.",
    "length": "Uzunluk, sn",
    "seed": "Seed",
    "seedPlaceholder": "rastgele",
    "takes": "Versiyonlar",
    "needStyle": "Önce stili açıklayın.",
    "needLength": "Uzunluk 10 ila 600 saniyedir.",
    "generate": "Üret",
    "failed": "Versiyonlar kuyruğa eklenemedi.",
    "auto": "Otomatik",
    "tabs": {
      "song": "Şarkı",
      "melody": "Melodi",
      "ref": "Bir parçadan",
      "tuning": "Ayar"
    },
    "fromTrack": {
      "title": "Bir parçanın coveru",
      "hint": "Kütüphaneden veya bir dosyadan bir parçanın melodisini ve akorlarını izleyen, başka bir stilde yeni bir şarkı.",
      "none": "Parça seçilmedi: şarkı stilden ve sözlerden yapılır.",
      "coverMelody": "Bu bir cover: melodisi parçadan gelir (Bir parçadan sekmesi).",
      "retake": "Bir versiyonu bir noktadan yeniden üretmek için oturumdaki menüsünden “Bir noktadan yeniden üret” seçeneğini kullanın."
    },
    "lockCaption": "Stilimi yazdığım gibi tut",
    "lockCaptionHint": "Varsayılan olarak model stili kendi planına göre yeniden yazar (enstrüman ve vokal ekler). Bu, sözlerinizi tam olarak korur: enstrümantaller, solo enstrümanlar ve kesin tanımlar için iyidir.",
    "examples": {
      "title": "ACE Music örnekleri",
      "language": "Dil",
      "family": "Tür ailesi",
      "all": "Tümü",
      "instrumental": "Enstrümantal",
      "pick": "Örnek ({n})",
      "use": "Stili ve sözleri doldur"
    },
    "autoLength": "sözlere göre",
    "autoModel": "model seçer",
    "minLength": "Uzunluk 10 ila 600 saniyedir.",
    "default": "varsayılan",
    "bpm": "Tempo, BPM",
    "key": "Ton",
    "metre": "Ölçü",
    "frameHint": "Boş uzunluk: sözler belirler (en az 30 sn). Boş tempo, ton ve ölçü: model bunları planında seçer.",
    "outOfRange": "{field}: {range}",
    "pause": "Duraklat",
    "resume": "Sürdür",
    "melody": {
      "label": "Melodi",
      "new": "Yeni",
      "plan": "Önce notalar",
      "notes": "Notalara göre",
      "hint": {
        "new": "Model melodiyi söylerken oluşturur, notasız. En hızlı yol.",
        "plan": "Model önce notaları yazar, sonra söyler. Daha yavaş (şarkının saniyesi başına yaklaşık 2 sn fazla); notalar versiyonla birlikte saklanır ve Notalar'da açılır.",
        "notes": "Şarkı, Notalar'daki notalara göre söylenir: burada yazılmış, YuE2 tarafından yazılmış, çizilmiş veya içe aktarılmış."
      },
      "hintNoNotes": "Henüz nota yok: Notalar'ı açın veya ACE Music'in yazmasına izin verin (yalnızca Notalar).",
      "clear": "Notaları temizle"
    },
    "form": {
      "byModel": "ACE Music uydurur",
      "byModelHint": "Şarkı hemen, melodiyi ACE Music kendisi uydurur",
      "byModelKept": "Şarkı hemen, melodiyi ACE Music kendisi uydurur. Notalar formda kalır",
      "notesFirst": "Önce notaları yaz",
      "notesFirstHint": "Notalar versiyonla birlikte saklanır ve Notalar'da açılır; şarkının saniyesi başına yaklaşık 2 sn fazla",
      "writeTitle": "ACE Music yazar, ben düzeltirim",
      "writeHint": "Yalnızca önce notalar, ses yok: onları dinleyin ve Notalar'da düzeltin, şarkı ancak sonra bunlarla söylenir",
      "writing": "ACE Music notaları yazıyor…",
      "aceNotes": "ACE Music notaları",
      "mineLead": "ACE Music sizin melodinizi söyler",
      "coverValue": "Cover: {title}",
      "coverDots": "Cover…",
      "coverPick": "Şarkının hangi parçayı izleyeceği:",
      "lengthAuto": "Sözlere göre: model uzunluğu seçer, en az 30 sn",
      "lengthCover": "Kaynak parça kadar uzun",
      "frame": "Tempo, ton ve ölçü",
      "frameHint": "Boş: model bunları planında seçer."
    },
    "sketch": {
      "button": "Yalnızca notalar",
      "tip": "ACE Music bu stil ve sözler için ses üretmeden notaları yazar; düzenlemek için Notalar'da açılır.",
      "running": "Notalar yazılıyor:",
      "replace": "Notalar zaten var. Yenileriyle değiştirilsin mi?",
      "notReady": "ACE Music zamanında hazır olmadı.",
      "failed": "ACE Music hiç nota yazmadı.",
      "lost": "ACE Music yanıt vermeyi bıraktı, bu yüzden notalar yazılmadı.",
      "changed": "ACE Music yazarken notalar değiştirildi. Yeni notalarla değiştirilsin mi?"
    },
    "stages": {
      "starting_engine": "Motor başlatılıyor",
      "loading_models": "Modeller yükleniyor",
      "transcribing_score": "Kaynağın notaları yazılıyor",
      "queued": "Bekleniyor",
      "writing_plan": "Plan yazılıyor",
      "writing_abc": "Notalar yazılıyor",
      "writing_music": "Müzik yazılıyor",
      "rendering": "Render ediliyor",
      "paused": "Duraklatıldı",
      "saving": "Kaydediliyor"
    },
    "more": {
      "title": "Daha fazla ayar",
      "stages": {
        "plan": "Plan",
        "abc": "Notalar",
        "music": "Müzik"
      },
      "groups": {
        "plan": {
          "title": "Plan",
          "sub": "tempo, ton, uzunluk, açıklama"
        },
        "abc": {
          "title": "Notalar",
          "sub": "önce yazıldığında partisyon"
        },
        "music": {
          "title": "Müzik",
          "sub": "şarkının kendi sesi"
        },
        "render": {
          "title": "Render",
          "sub": "sesin müzikten nasıl oluşturulduğu"
        }
      },
      "params": {
        "temperature": "Cesaret",
        "top_k": "Seçim havuzu",
        "top_p": "Olasılık kesimi",
        "penalty": "Tekrar cezası",
        "window": "Ceza penceresi",
        "sampler": "Sampler",
        "steps": "Adımlar",
        "cfg": "Yönlendirme",
        "renderEnd": "Sonda render et"
      },
      "consoleTitle": "ACE Music konsolu",
      "sendsRest": "Boş alanlar gönderilmez: motor varsayılanlarını kullanır. Metin, uzunluk, çerçeve ve melodi formda ayarlanır.",
      "loopDepth": "Modelin ne kadar derin düşündüğü (döngü derinliği) motorun tamamı için ayarlanır:",
      "loopDepthLink": "Modeller ve ayarlar"
    },
    "help": {
      "off": "kapalı",
      "onOff": "açık / kapalı",
      "text": {
        "title": "Şarkıyı yazmak",
        "lead": "Bir şarkı iki metinden oluşur: bir stil açıklaması (nasıl duyulmalı) ve bölüm etiketli isteğe bağlı sözler. Model önce bir plan (tempo, ton, ölçü, uzunluk), sonra notaları, sonra müziği yazar ve her şey plana uyar.",
        "styleTitle": "Stil açıklaması",
        "style": [
          "Duyulanı söyleyin: tür, ses, enstrümanlar, ruh hali, miksin nasıl duyulduğu. “Honky tonk” veya “bossa nova”, “rock”tan daha çok şey söyler.",
          "Sesi anlatın, bir sanatçıyı değil: model duyulanın açıklamalarından öğrendi.",
          "Tempoyu, tonu ve ölçüyü kelimelerle değil kendi alanlarında ayarlayın: kelimeler plana yalnızca bir ipucudur.",
          "“Stilimi yazdığım gibi tut”, modelin açıklamanızı kendi planına göre yeniden yazmasını engeller (aksi halde enstrüman ve vokal ekler): enstrümantaller, solo enstrümanlar ve kesin tanımlar için iyidir.",
          "“Yavaş, yüksek enerjili bir dans parçası” gibi çelişkilerden kaçının: plan bunları tek yönde çözer, her zaman sizin yönünüzde değil.",
          "İngilizce bir açıklama ve şarkının dilinde sözler en güvenli birleşimdir."
        ],
        "lyricsTitle": "Sözler ve bölüm etiketleri",
        "tagHeader": "Yazın",
        "purposeHeader": "Ne yapar",
        "rows": [
          {
            "tag": "[Verse 1]",
            "purpose": "Bir bölüm. Tekrarlanan kıtaları numaralayın: [Verse 1], [Verse 2]."
          },
          {
            "tag": "[Chorus - Full Band, Stacked Harmonies]",
            "purpose": "Etiketten sonra bir tire ve kısa bir aranjman notu: her bölümü yönlendirmenin en güçlü yolu (kim söyler, davul nerede girer)."
          },
          {
            "tag": "[Guitar Solo - Twangy Telecaster Lick]",
            "purpose": "Altında satır olmayan bir etiket enstrümantal bir bölümdür."
          },
          {
            "tag": "(oh yeah)",
            "purpose": "Geri vokaller ve ad-lib'ler parantez içine yazılır."
          },
          {
            "tag": "Whoo-ee!  Na na na",
            "purpose": "Vokalizasyonlar söylendiği gibi yazılır."
          }
        ],
        "tipsTitle": "Bilmekte fayda var",
        "tips": [
          "Nakaratı her döndüğünde baştan sona yazın: model yazılanı söyler, bir kez yazılmış nakaratı tekrarlamaz.",
          "Satır başına bir cümle, bir bölümde benzer uzunlukta satırlar. Çok uzun bir satır aceleyle söylenir.",
          "Boş sözler veya yalnızca etiketler enstrümantal yapar.",
          "Açıklama ve sözler birlikte en fazla 4096 karakter olabilir.",
          "Uzunluk ayarlanmadığında sözlerin miktarı belirler (en az 30 sn). Uzunluk ayarlandığında sığacak kadar yazın: 3 dakikalık bir şarkı iki kıta, bir pre-chorus, iki veya üç nakarat ve bir bridge'dir."
        ],
        "langTitle": "Tarif: Rusça (veya başka bir dilde) bir şarkı",
        "lang": [
          "Stil açıklaması İngilizce, sözler şarkının dilinde: model bu şekilde eğitildi. Açıklamada \"sung in Russian\" diyebilirsiniz.",
          "Sözleri kendi alfabesiyle yazın, harf çevirisiyle değil: model dili metinden anlar.",
          "Satır başına bir cümle, yaklaşık aynı uzunlukta satırlar; uzun bir satır aceleyle söylenir.",
          "Referans olarak, \"ACE Music örnekleri\"ndeki yazarların örnekleri 30 dili kapsar (Rusça: 118–124).",
          "Ses robotik veya metalik geliyorsa: Ayarlar → “Robotik veya metalik ses” altındaki Hızlı düzeltmeler (sonda render, 50 adımlı Euler, müzik için tekrar cezası yok). O dildeki yazar örneği de aynı geliyorsa, bu modelin kendi sesidir, ayarlar değil."
        ]
      },
      "melody": {
        "title": "Melodi",
        "lead": "Şarkının kimin melodisini alacağı.",
        "modeHeader": "Mod",
        "whatHeader": "Ne olur",
        "rows": [
          {
            "mode": "ACE Music uydurur",
            "what": "Model melodiyi söylerken oluşturur, notasız. En hızlı yol."
          },
          {
            "mode": "+ Önce notaları yaz",
            "what": "Model önce notaları (melodi ve akorlar) yazar, sonra söyler. Daha yavaş. Notalar versiyonla birlikte saklanır ve Notalar'da açılır."
          },
          {
            "mode": "ACE Music yazar, ben düzeltirim",
            "what": "ACE Music yalnızca partisyonu yazar, ses yok; siz dinleyip Notalar'da düzeltirsiniz ve Create onu söyler."
          },
          {
            "mode": "Benimkiler",
            "what": "Şarkı, Notalar sayfasındaki notalara göre söylenir: orada yazılmış, çizilmiş, içe aktarılmış veya başka bir versiyonla yapılmış. Onların tempo, ton ve ölçüsü boş alanları doldurur."
          },
          {
            "mode": "Bir parçanın coveru",
            "what": "Kütüphaneden veya bir dosyadan bir parçanın melodisini ve akorlarını izleyen, başka bir stilde yeni bir şarkı."
          }
        ],
        "tips": [
          "Bir melodiyi koruyup stili değiştirmek için bir versiyonun notalarını açın, “Benimkiler” olarak söyletin ve açıklamayı değiştirin.",
          "Her seed, aynı metin için farklı bir şarkıdır. Bir metin neredeyse doğruysa, yeniden yazmadan önce birkaç seed deneyin.",
          "“ACE Music yazar, ben düzeltirim” yalnızca partisyonu, sessiz olarak, önce okumak ve düzenlemek için yazar."
        ]
      },
      "advanced": {
        "title": "Gelişmiş ayarlar",
        "lead": "Varsayılanlar, motorun değerlendirildiği ayarlardır. Boş bırakılan alan varsayılanını kullanır (alanda gösterilir); değeri olan alan istekle birlikte gönderilir ve ↺ onu geri alır. Denemek için onları teker teker değiştirin.",
        "stagesTitle": "Her biri kendi örneklemesine sahip üç aşama",
        "stages": [
          "Plan: model tempoyu, tonu, ölçüyü, uzunluğu ve açıklamanızın kendi yeniden ifadesini yazar.",
          "Notalar: önce yazıldığında partisyon (ABC notasyonunda melodi ve akorlar).",
          "Müzik: şarkının kendi sesi. Ayarları sonucu en çok değiştirir."
        ],
        "fixesTitle": "Hızlı düzeltmeler",
        "apply": "Uygula",
        "fixes": [
          {
            "id": "variety",
            "problem": "Şarkılar birbirine benziyor veya fazla güvenli",
            "fix": "Müzik cesareti 1,15: daha çok çeşitlilik ve birkaç hata daha."
          },
          {
            "id": "steady",
            "problem": "Yanlış notalar, aksaklıklar, kayma",
            "fix": "Müzik cesareti 0,85: daha güvenli ve daha tekrarlı."
          },
          {
            "id": "robotic",
            "problem": "Robotik veya metalik ses",
            "fix": "Sonda render, 50 adımlı Euler, müzik tekrar cezası 1,0."
          },
          {
            "id": "defaults",
            "problem": "Değerlendirilen ayarlara dönüş",
            "fix": "Buradaki her alanı boşaltır."
          }
        ],
        "fieldsTitle": "Her alan",
        "fieldsIntro": "Örnekleme alanları aşama başına ayarlanır; varsayılanlar aşamaya göre değişir.",
        "defaultLabel": "Varsayılan",
        "rangeLabel": "Aralık",
        "fields": [
          {
            "key": "temperature",
            "name": "Cesaret (temperature)",
            "text": "Modelin bir sonraki tokeni ne kadar serbestçe seçtiği. Düşük: daha kararlı, daha güvenli, daha tekrarlı. Yüksek: daha çok çeşitlilik ve daha çok hata.",
            "when": "Bir şarkı aksadığında düşürün; şarkılar birbirine benzediğinde biraz yükseltin."
          },
          {
            "key": "top_k",
            "name": "Seçim havuzu (top-k)",
            "text": "Model yalnızca en olası bu kadar token arasından seçer. Az: daha öngörülebilir. Çok: alışılmadık olana yer.",
            "when": "Nadiren gerekir; önce cesareti değiştirin."
          },
          {
            "key": "top_p",
            "name": "Olasılık kesimi (top-p)",
            "text": "Olasılıkları bu paya ulaşana kadar en olası tokenları tutar. Düşük: daha güvenli; 1 hepsini tutar.",
            "when": "En çılgın seçimleri dışarıda tutmak için yüksek cesaretle birlikte düşürün."
          },
          {
            "key": "penalty",
            "name": "Tekrar cezası",
            "text": "Yeni kullanılan bir tokenın tekrar gelme olasılığını azaltır. 1 ceza yok demektir; daha yüksek değer döngüleri ve tekrarları kırar.",
            "when": "Bir aşama tekrara takıldığında yükseltin; çok yüksek olursa müzik huzursuzlaşır."
          },
          {
            "key": "window",
            "name": "Ceza penceresi",
            "text": "Tekrar cezasının geriye doğru kaç son tokena baktığı. 0 aşama için cezayı kapatır.",
            "when": "Daha uzun pencere: tekrarlar daha geriye kadar cezalandırılır."
          },
          {
            "key": "sampler",
            "name": "Sampler",
            "text": "Sesin müzikten nasıl render edildiği. AB3 değerlendirilen yöntemdir; Euler 16 bir adım daha fazla olan daha basit bir yöntemdir.",
            "when": "Karşılaştırmıyorsanız AB3'te bırakın."
          },
          {
            "key": "steps",
            "name": "Adımlar",
            "text": "Render geçişleri. Daha çok adım daha yavaştır ve değerlendirilen tarif daha fazlasını kullanmaz.",
            "when": "Deney yapmıyorsanız olduğu gibi bırakın."
          },
          {
            "key": "render_end",
            "name": "Sonda render et (akış kapalı)",
            "text": "Motor sesi, müzik yazılırken değil, son tokenden sonra tek seferde oluşturur. Bakımcılar cızırtıya ve zayıf sese karşı bunu önerir. Bedeli: versiyon yapılırken dinleme mümkün değildir.",
            "when": "Bir versiyonda cızırtı veya ince ses varsa açın; versiyon yalnızca bittiğinde duyulur."
          },
          {
            "key": "cfg",
            "name": "Yönlendirme (CFG)",
            "text": "Render'ın metni ne kadar sıkı izlediği. 1 ek yönlendirme yok demektir, motor böyle değerlendirildi.",
            "when": "Bakımcılar 1'de bırakmayı önerir."
          }
        ],
        "loopTitle": "Döngü derinliği",
        "loopText": "Dil modelinin yinelemeli bloğundan kaç geçiş yaptığı (1, 2 veya 3) burada değil, Modeller sayfasında tüm motor için ayarlanır. Üç geçiş ölçülen en iyi kaliteyi verdi ve daha yavaştır.",
        "loopLink": "Modeller'i aç"
      }
    },
    "cover": {
      "menu": "ACE Music ile cover",
      "short": "Cover",
      "tip": "Bu parçanın melodisini ve akorlarını izleyen, başka bir stilde yeni bir şarkı (notaları; notası olmayan parça önce yazıya geçirilir).",
      "banner": "“{title}” coveru: yeni versiyonlar onun melodisini ve akorlarını izler. Notası olmayan parça önce yazıya geçirilir (SheetSage2, bir iki dakika).",
      "cancel": "Cover değil",
      "styleHint": "Coverın stilini açıklayın: melodi parçadan gelir.",
      "lyricsHint": "Parçanın sözleri; boş bırakırsanız olduğu gibi kullanılır.",
      "frameHint": "Boş alanlar parçadan gelir; uzunluk da.",
      "uploading": "Şarkı kütüphaneye ekleniyor…",
      "generate": "Coveri yap"
    },
    "notes": {
      "switching": "GPU SheetSage2'ye geçiriliyor…",
      "recognizing": "Melodi tanınıyor…"
    },
    "retake": {
      "menu": "Bir noktadan yeniden üret",
      "tip": "Bunu bir noktaya kadar koruyan ve gerisini yeniden yazan yeni bir versiyon",
      "title": "Bir noktadan yeniden üret",
      "from": "Şuraya kadar koru, saniye",
      "seed": "Geri kalan için seed",
      "go": "Yeniden üret",
      "hint": "Versiyon {length} uzunluğunda. Yeni versiyon onu bu saniyeye kadar (çalıyorsa oynatma konumuna kadar) korur ve gerisini aynı stil ve sözlerle yeniden yazar.",
      "badPoint": "Versiyonun içinde bir nokta seçin.",
      "sent": "Yeni versiyon kuyrukta.",
      "fromBar": "{n}. ölçüden yeniden yap"
    },
    "export": {
      "label": "Notalar",
      "as": "Notaları {format} olarak indir"
    },
    "live": {
      "start": "Yapılırken dinle",
      "stop": "Dinlemeyi durdur",
      "on": "dinleniyor"
    }
  }
}
