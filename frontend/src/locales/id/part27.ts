// Machine-translated (id). ACE Music, instrumental YuE2 and related interface strings.
export default {
  "header": {
    "guide": {
      "compare": [
        {
          "label": "Paling cocok untuk",
          "ace": "Lagu dan instrumental cepat, banyak varian berturut-turut",
          "yue": "Satu lagu utuh dengan vokal sekali jalan",
          "sa3": "Instrumental, efek suara, dan sampel; mengisi dan melanjutkan audio di editor",
          "am": "Lagu dengan vokal hingga 10 menit pada 48 kHz, dengan not yang bisa dilihat dan diedit"
        },
        {
          "label": "Bekerja dari sebuah lagu",
          "ace": "Cover, repaint satu bagian, tambah bagian, ekstrak bagian, lanjutkan",
          "yue": "Lagu mengikuti melodi lagu lain: Melodi, lalu Milik saya di formulir, dengan SheetSage2 atau berkas MIDI",
          "sa3": "Repaint satu rentang, lanjutkan, cover dalam gaya lain (audio ke audio); tanpa bagian di atas mix",
          "am": "Cover trek mana pun di pustaka (melodi dan akornya diikuti); buat ulang take dari satu titik; not dari sebuah lagu"
        },
        {
          "label": "Gaya Anda sendiri",
          "ace": "LoRA yang dilatih dari lagu Anda",
          "yue": "Tidak",
          "sa3": "Tidak (dukungan LoRA direncanakan)",
          "am": "Tidak (gaya adalah deskripsinya; “Pertahankan gaya saya apa adanya” menjaganya persis)"
        },
        {
          "label": "Durasi",
          "ace": "10 sampai 300 detik, 1, 2, atau 4 varian per proses",
          "yue": "Selama yang dibutuhkan lirik, atau 1 sampai 8 menit; 1 sampai 4 varian per proses",
          "sa3": "Sampai 6 menit (medium) atau 2 menit (small); 1, 2, atau 4 varian per proses, detik per proses",
          "am": "Hingga 10 menit (kosong: lirik yang menentukan, minimal 30 d); 1 sampai 4 take per proses"
        },
        {
          "label": "MIDI",
          "ace": "Tidak",
          "yue": "Lagu atau stem ke MIDI (MuScriptor)",
          "sa3": "Tidak",
          "am": "Not diekspor sebagai MIDI dan ke DAW"
        },
        {
          "label": "Lisensi",
          "ace": "MIT: penggunaan komersial diizinkan; periksa syarat terbaru sebelum Anda merilis",
          "yue": "Hanya penggunaan nonkomersial",
          "sa3": "Stability AI Community License: gratis di bawah 1 juta USD per tahun; hanya instrumental, tanpa vokal",
          "am": "Lisensi Komunitas ACE Music v1 Flash: hasilnya bebas dipakai, termasuk komersial; cantumkan ACE Music (acemusic.ai)"
        }
      ],
      "map": {
        "am": "Lagu dengan vokal hingga 10 menit pada 48 kHz. Melodi dengan tiga cara (melodi sendiri, not dulu, sesuai not Anda), cover trek apa pun, dan take yang diulang dari satu titik. Cepat dengan vLLM INT4."
      }
    },
    "desc": {
      "am": "Lagu hingga 10 menit, not, cover"
    },
    "helpSections": {
      "am": {
        "title": "ACE Music V1 Flash: lagu dengan not",
        "text": "Lagu dengan vokal hingga 10 menit pada 48 kHz. Tulis lirik dengan tag [Verse] / [Chorus] (sebagai blok atau teks; tanda hubung dan catatan aransemen setelah tag mengarahkan bagian itu) dan gayanya, atau isi dari contoh bawaan mesin. Tombol Melodi memilih milik siapa melodi lagunya: ACE Music membuatnya sendiri (dengan “Tulis notnya dulu” ia menulis not lalu menyanyikannya; not terbuka di Not), ACE Music menulis not untuk Anda perbaiki, not Anda sendiri dari halaman Not, atau cover trek pustaka atau berkas (lagu mengikuti melodi dan akor trek itu). Di menu take, Buat ulang dari satu titik mempertahankan take hingga waktu atau birama tertentu dan menulis sisanya lagi. Pengaturan berisi tempo, nada dasar dan birama, seed, serta sampling per tahap dengan nilai bawaannya; Render di akhir membangun audio sekali saja, melawan desis. Model bahasa berjalan dengan vLLM (INT4 tercepat), FP8, BF16 atau transformers biasa: pilih di Model. Lagu boleh dipakai secara komersial; cantumkan ACE Music (acemusic.ai). Di Mac dengan Apple silicon, mesin ini berjalan di MLX: model bahasa 4 bit, model sekitar 11,9 GB; di MacBook Air M5 dengan 24 GB, memori yang dipakai hingga 7,4 GB."
      }
    }
  },
  "footer": {
    "aceMusicNote": "Hasilnya boleh dipakai secara komersial. Produk yang menggunakannya harus mencantumkan “ACE Music” dengan tautan ke acemusic.ai; menawarkannya sebagai layanan pembuatan musik memerlukan lisensi terpisah. Jangan meniru penyanyi sungguhan. Kodenya berlisensi Apache-2.0."
  },
  "yueGen": {
    "sections": {
      "intro": "+ Intro",
      "preChorus": "+ Pra-chorus"
    },
    "instrumental": {
      "label": "Vokal",
      "vocals": "Dengan vokal",
      "instrumental": "Instrumental",
      "structure": "Struktur",
      "structureHint": "Hanya tag bagian, satu per baris: [intro], [verse], [pre-chorus], [chorus], [bridge], [outro]. Waktu bersifat opsional: [verse 0:15-0:45]. Biarkan kosong dan model yang memilih.",
      "reloadNote": "Take pertama setelah berpindah antara vokal dan instrumental lebih lama: model dimuat ulang.",
      "notInstalled": "Adaptor instrumental belum terpasang.",
      "link": "Buka Model"
    },
    "writingNotes": "Menulis not…",
    "noNotesReturned": "Model tidak mengembalikan not.",
    "continuing": {
      "banner": "Melanjutkan «{title}» ({length}). Tambahkan baris baru ke lirik untuk bagian baru.",
      "add": "Tambah",
      "cancel": "Batalkan lanjutan"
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
        "ace_music": "Dalam satu kalimat: lagu ini tentang apa"
      }
    },
    "rail": {
      "ace_music": "Flash"
    },
    "engines": {
      "ace_music": "Lagu, not, cover"
    },
    "continueSong": "Lanjutkan lagu",
    "aceMusicSite": "Situs web ACE Music: acemusic.ai"
  },
  "libraryPage": {
    "aceMusicCredit": "Dibuat dengan ACE Music (acemusic.ai)",
    "aceMusicLicenceHint": "Lisensi Komunitas ACE Music v1 Flash: lagu boleh dipakai bebas, termasuk komersial; cantumkan ACE Music dengan tautan ke acemusic.ai."
  },
  "score": {
    "lane": {
      "clearVocal": "Kosongkan vokal: hapus semua notnya"
    },
    "empty": {
      "leadAce": "Anda hanya perlu not jika ingin melodi sendiri. Tanpa not, ACE Music membuat melodi sendiri."
    }
  },
  "notInstalled": {
    "aceMusic": {
      "title": "ACE Music V1 Flash belum disiapkan",
      "text": "ACE Music V1 Flash membuat lagu dengan vokal hingga 10 menit. Belum terpasang di komputer ini.",
      "size": "sekitar 13 GB",
      "manual": "Untuk menambahkannya ke instalasi dari sumber, jalankan setup_models.bat -AceMusic (Windows), ./setup_models.sh --ace-music (Mac dengan Apple silicon) atau ACE_MUSIC=1 ./setup_linux.sh (Linux) dari folder Remiqora.",
      "notOffered": "Aplikasi desktop memasang ACE Music V1 Flash hanya di Windows dan di Mac dengan Apple silicon: di sistem ini tidak tersedia."
    }
  },
  "idea": {
    "engineHint": {
      "am": "ACE Music: lagu dengan vokal hingga 10 menit; asisten menulis gaya dan lirik, not dan cover ada di formulirnya."
    }
  },
  "models": {
    "aceMusic": {
      "loopDepth": "Kedalaman loop",
      "loopDepthHint": "Model bahasa ACE Music (Qwen3.5, 2 miliar parameter) menjalankan lapisan tengahnya beberapa kali dalam loop pada setiap token. Lebih banyak putaran berarti lebih banyak “berpikir” per token: musik sedikit lebih baik dan kata lebih jelas, tetapi lebih lambat. Bobotnya dilatih pada ketiga kedalaman, jadi masing-masing adalah mode yang didukung. Audio (DiT dan dekoder) tidak berubah. Berlaku saat mesin dimulai berikutnya.",
      "depth1Desc": "Tercepat. Dalam pengujian penulisnya: SongBench 6,463, kesalahan kata (PER) 9,3 %. Di sini pada transformers, lagu 30 d dengan not butuh 33,5 d dibandingkan 37,5 d pada kedalaman 2.",
      "depth2Desc": "Bawaan penulisnya. Pengujian mereka: SongBench 6,484, PER 8,4 %.",
      "depth3Desc": "Skor rata-rata terbaik dalam pengujian penulisnya: SongBench 6,509, PER 8,3 %. Di sini pada vLLM INT4, lagu 25–30 d dengan not butuh 9 d, hampir secepat kedalaman 2.",
      "depth1": "1 — lebih cepat",
      "depth2": "2 — bawaan",
      "depth3": "3 — kualitas terukur terbaik (lebih lambat)",
      "lm": "Model bahasa",
      "lmHint": "Apa yang menjalankan model bahasa. Ia menulis rencana, not, dan token musik (25 per detik lagu), bagian terpanjang dari pekerjaan; audio (DiT dan dekoder) tidak bergantung padanya. Mengubahnya akan memulai ulang mesin. Seed yang sama menghasilkan lagu berbeda pada runtime berbeda.",
      "lm_transformers_bf16_desc": "Bobot asli, tanpa kompresi, tidak perlu vLLM. Sekitar 33 token/d: di sini lagu 30 d butuh 33–37 d, lagu 4 menit sekitar 5 menit. Mesin mulai dalam sekitar satu menit.",
      "lm_vllm_int4_desc": "Bobot dikompresi ke 4 bit (2 GB). Di sini pada RTX 4080: 30 d tanpa not dalam 9 d, dengan not dalam 11 d, 2 menit dengan not dalam 44 d (3,5–4× lebih cepat daripada transformers). Start pertama sekitar 3 menit selagi vLLM membangun grafnya, start berikutnya lebih cepat. vLLM mengambil hampir semua memori video yang bebas (14,4 dari 16 GB di sini), jadi model lain tidak akan muat di sampingnya.",
      "lm_vllm_fp8_desc": "Bobot 8 bit (2,6 GB): lebih presisi daripada INT4, sedikit lebih lambat. Cadangan jika INT4 mulai berputar pada satu bunyi (penulisnya melihat bug itu di Windows dengan INT8). Di sini pada kedalaman 3, lagu 25 d dengan not butuh 9 d, secepat INT4; start pertama sekitar 2,5 menit.",
      "lm_vllm_bf16_desc": "Bobot asli (3,9 GB) lewat vLLM: presisi sama seperti transformers, jauh lebih cepat. Memori video terbanyak di antara opsi vLLM. Di sini pada kedalaman 3, lagu 3 menit dengan not butuh sekitar 1,5 menit (94–107 d untuk 2:56–3:17).",
      "lmMlx": "MLX di Apple silicon, 4-bit",
      "lmMlxDesc": "Di Mac, ketiga model berjalan di MLX: model bahasa yang dikuantisasi penulisnya ke 4-bit dan dipercepat oleh model draf, serta DiT dan dekoder audio. Tidak ada yang perlu dipilih di sini: opsi lain hanya berjalan di kartu NVIDIA. Pada chip selain Max dan Ultra, lagu ditulis dulu lalu dirender, jadi Anda baru mendengarnya setelah selesai.",
      "depth1DescMlx": "Tercepat. Dalam pengujian penulisnya: SongBench 6.463, kesalahan kata (PER) 9.3 %.",
      "depth3DescMlx": "Skor rata-rata terbaik dalam pengujian penulisnya: SongBench 6.509, PER 8.3 %.",
      "lmMissing": "belum terpasang",
      "lm_transformers_bf16": "transformers, BF16: tanpa vLLM, lebih lambat (~33 tok/s)",
      "lm_vllm_int4": "vLLM, INT4: tercepat",
      "lm_vllm_fp8": "vLLM, FP8",
      "lm_vllm_bf16": "vLLM, BF16"
    },
    "parts": {
      "yue2-instrumental": {
        "name": "Adaptor instrumental YuE2",
        "text": "Memungkinkan YuE2 membuat instrumental, lagu tanpa vokal. LoRA oleh Mothersuperior berlisensi CC BY-NC 4.0; kartu modelnya hanya mengizinkan penggunaan nonkomersial."
      },
      "ace-music-main": {
        "name": "Model inti ACE Music",
        "text": "DiT, dekoder audio, dan konfigurasi. ACE Music tidak berjalan tanpanya."
      },
      "ace-music-lm-int4": {
        "name": "Model bahasa INT4",
        "text": "Untuk vLLM: tercepat, bawaan di tempat vLLM terpasang."
      },
      "ace-music-lm-bf16": {
        "name": "Model bahasa BF16",
        "text": "Tanpa kuantisasi: runtime Transformers membutuhkannya (tanpa vLLM), dan vLLM juga bisa menjalankannya."
      },
      "ace-music-lm-fp8": {
        "name": "Model bahasa FP8",
        "text": "Untuk vLLM: lebih dekat ke aslinya daripada INT4, berkas lebih besar."
      },
      "ace-music-lm-mlx-4bit": {
        "name": "Model bahasa, MLX 4-bit",
        "text": "Model bahasa yang dikuantisasi penulisnya untuk MLX. ACE Music di Mac berjalan dengannya."
      },
      "ace-music-drafter": {
        "name": "Model draf",
        "text": "Mengusulkan beberapa token sekaligus untuk diperiksa model bahasa, sehingga lagu ditulis lebih cepat. ACE Music juga berjalan tanpanya, hanya lebih lambat."
      }
    }
  },
  "aceMusic": {
    "style": "Deskripsi gaya",
    "stylePlaceholder": "mis. vokal wanita, synth pop hangat, 110 bpm, melayang",
    "lyrics": "Lirik",
    "lyricsHint": "Gunakan tag [Verse] / [Chorus]. Kosong berarti instrumental.",
    "length": "Durasi, d",
    "seed": "Seed",
    "seedPlaceholder": "acak",
    "takes": "Take",
    "needStyle": "Jelaskan gayanya dulu.",
    "needLength": "Durasi 10 sampai 600 detik.",
    "generate": "Buat",
    "failed": "Take tidak bisa dimasukkan ke antrean.",
    "auto": "Otomatis",
    "tabs": {
      "song": "Lagu",
      "melody": "Melodi",
      "ref": "Dari trek",
      "tuning": "Penyetelan"
    },
    "fromTrack": {
      "title": "Cover trek",
      "hint": "Lagu baru dalam gaya lain yang mengikuti melodi dan akor trek dari pustaka atau dari berkas.",
      "none": "Belum ada trek dipilih: lagu dibuat dari gaya dan lirik.",
      "coverMelody": "Ini cover: melodinya berasal dari trek (tab Dari trek).",
      "retake": "Untuk membuat ulang take dari satu titik, gunakan “Buat ulang dari satu titik” di menunya di sesi."
    },
    "lockCaption": "Pertahankan gaya saya apa adanya",
    "lockCaptionHint": "Secara bawaan model menulis ulang gaya ke rencananya sendiri (menambah instrumen, vokal). Ini menjaga kata-kata Anda persis: bagus untuk instrumental, instrumen solo, dan perintah yang presisi.",
    "examples": {
      "title": "Contoh ACE Music",
      "language": "Bahasa",
      "family": "Rumpun genre",
      "all": "Semua",
      "instrumental": "Instrumental",
      "pick": "Contoh ({n})",
      "use": "Isi gaya dan lirik"
    },
    "autoLength": "sesuai lirik",
    "autoModel": "dipilih model",
    "minLength": "Durasi 10 sampai 600 detik.",
    "default": "bawaan",
    "bpm": "Tempo, BPM",
    "key": "Nada dasar",
    "metre": "Birama",
    "frameHint": "Durasi kosong: lirik yang menentukan (minimal 30 d). Tempo, nada dasar, dan birama kosong: model memilihnya dalam rencananya.",
    "outOfRange": "{field}: {range}",
    "pause": "Jeda",
    "resume": "Lanjutkan",
    "melody": {
      "label": "Melodi",
      "new": "Baru",
      "plan": "Not dulu",
      "notes": "Sesuai not",
      "hint": {
        "new": "Model membuat melodi sambil bernyanyi, tanpa not. Cara tercepat.",
        "plan": "Model menulis not dulu, lalu menyanyikannya. Lebih lambat (sekitar 2 d lebih lama per detik lagu); not disimpan bersama take dan terbuka di Not.",
        "notes": "Lagu dinyanyikan sesuai not di Not: ditulis di sana, oleh YuE2, digambar, atau diimpor."
      },
      "hintNoNotes": "Belum ada not: buka Not, atau biarkan ACE Music menulisnya (Hanya not).",
      "clear": "Hapus not"
    },
    "form": {
      "byModel": "ACE Music membuatnya sendiri",
      "byModelHint": "Lagu langsung jadi, ACE Music membuat melodinya sendiri",
      "byModelKept": "Lagu langsung jadi, ACE Music membuat melodinya sendiri. Not tetap ada di formulir",
      "notesFirst": "Tulis notnya dulu",
      "notesFirstHint": "Not disimpan bersama take dan terbuka di Not; sekitar 2 d lebih lama per detik lagu",
      "writeTitle": "ACE Music menulis, saya memperbaiki",
      "writeHint": "Hanya not dulu, tanpa audio: dengarkan dan perbaiki di Not, baru setelah itu lagu dinyanyikan sesuai not tersebut",
      "writing": "ACE Music sedang menulis not…",
      "aceNotes": "Not ACE Music",
      "mineLead": "ACE Music menyanyikan melodi Anda",
      "coverValue": "Cover: {title}",
      "coverDots": "Cover…",
      "coverPick": "Trek mana yang diikuti lagu:",
      "lengthAuto": "Sesuai lirik: model memilih durasi, minimal 30 d",
      "lengthCover": "Sepanjang trek sumber",
      "frame": "Tempo, nada dasar, dan birama",
      "frameHint": "Kosong: model memilihnya dalam rencananya."
    },
    "sketch": {
      "button": "Hanya not",
      "tip": "ACE Music menulis not untuk gaya dan lirik ini tanpa membuat audio; not terbuka di Not untuk diedit.",
      "running": "Menulis not:",
      "replace": "Not sudah ada. Ganti dengan yang baru?",
      "notReady": "ACE Music tidak siap tepat waktu.",
      "failed": "ACE Music tidak menulis not.",
      "lost": "ACE Music berhenti merespons, jadi not tidak ditulis.",
      "changed": "Not diubah saat ACE Music menulis. Ganti dengan not yang baru?"
    },
    "stages": {
      "starting_engine": "Memulai mesin",
      "loading_models": "Memuat model",
      "transcribing_score": "Menuliskan not sumber",
      "queued": "Menunggu",
      "writing_plan": "Menulis rencana",
      "writing_abc": "Menulis not",
      "writing_music": "Menulis musik",
      "rendering": "Merender",
      "paused": "Dijeda",
      "saving": "Menyimpan"
    },
    "more": {
      "title": "Pengaturan lainnya",
      "stages": {
        "plan": "Rencana",
        "abc": "Not",
        "music": "Musik"
      },
      "groups": {
        "plan": {
          "title": "Rencana",
          "sub": "tempo, nada dasar, durasi, deskripsi"
        },
        "abc": {
          "title": "Not",
          "sub": "partitur, jika ditulis lebih dulu"
        },
        "music": {
          "title": "Musik",
          "sub": "bunyi lagu itu sendiri"
        },
        "render": {
          "title": "Perenderan",
          "sub": "cara audio dibangun dari musik"
        }
      },
      "params": {
        "temperature": "Keberanian",
        "top_k": "Kumpulan pilihan",
        "top_p": "Batas probabilitas",
        "penalty": "Penalti pengulangan",
        "window": "Jendela penalti",
        "sampler": "Sampler",
        "steps": "Langkah",
        "cfg": "Panduan",
        "renderEnd": "Render di akhir"
      },
      "consoleTitle": "Konsol ACE Music",
      "sendsRest": "Kolom kosong tidak dikirim: mesin memakai nilai bawaannya. Teks, durasi, kerangka, dan melodi diatur di formulir.",
      "loopDepth": "Seberapa dalam model berpikir (kedalaman loop) diatur untuk seluruh mesin:",
      "loopDepthLink": "Model dan pengaturan"
    },
    "help": {
      "off": "mati",
      "onOff": "nyala / mati",
      "text": {
        "title": "Menulis lagu",
        "lead": "Sebuah lagu terdiri dari dua teks: deskripsi gaya (bagaimana bunyinya) dan lirik opsional dengan tag bagian. Model pertama menulis rencana (tempo, nada dasar, birama, durasi), lalu not, lalu musik, dan semuanya mengikuti rencana.",
        "styleTitle": "Deskripsi gaya",
        "style": [
          "Sebutkan apa yang terdengar: genre, suara, instrumen, suasana, bunyi mix. “Honky tonk” atau “bossa nova” lebih jelas daripada “rock”.",
          "Jelaskan bunyinya, bukan nama artis: model belajar dari deskripsi hal yang terdengar.",
          "Atur tempo, nada dasar, dan birama di kolomnya, bukan dengan kata-kata: kata hanya petunjuk untuk rencana.",
          "“Pertahankan gaya saya apa adanya” mencegah model menulis ulang deskripsi Anda ke rencananya sendiri (jika tidak, ia menambah instrumen dan vokal): bagus untuk instrumental, instrumen solo, dan perintah yang presisi.",
          "Hindari kontradiksi seperti “lagu dansa lambat berenergi tinggi”: rencana menyelesaikannya ke satu arah, tidak selalu arah Anda.",
          "Deskripsi dalam bahasa Inggris dengan lirik dalam bahasa lagu adalah kombinasi paling aman."
        ],
        "lyricsTitle": "Lirik dan tag bagian",
        "tagHeader": "Tulis",
        "purposeHeader": "Fungsinya",
        "rows": [
          {
            "tag": "[Verse 1]",
            "purpose": "Sebuah bagian. Beri nomor bait yang berulang: [Verse 1], [Verse 2]."
          },
          {
            "tag": "[Chorus - Full Band, Stacked Harmonies]",
            "purpose": "Tanda hubung dan catatan aransemen singkat setelah tag: cara paling kuat untuk mengarahkan tiap bagian (siapa yang bernyanyi, kapan drum masuk)."
          },
          {
            "tag": "[Guitar Solo - Twangy Telecaster Lick]",
            "purpose": "Tag tanpa baris di bawahnya adalah bagian instrumental."
          },
          {
            "tag": "(oh yeah)",
            "purpose": "Vokal latar dan ad-lib ditulis dalam tanda kurung."
          },
          {
            "tag": "Whoo-ee!  Na na na",
            "purpose": "Vokalisasi ditulis persis seperti dinyanyikan."
          }
        ],
        "tipsTitle": "Baik untuk diketahui",
        "tips": [
          "Tulis chorus selengkapnya setiap kali kembali: model menyanyikan apa yang ditulis, ia tidak mengulang chorus yang hanya ditulis sekali.",
          "Satu frasa per baris, baris dengan panjang serupa dalam satu bagian. Baris yang sangat panjang akan terburu-buru.",
          "Lirik kosong, atau hanya tag, menghasilkan instrumental.",
          "Deskripsi dan lirik bersama-sama paling banyak 4096 karakter.",
          "Tanpa durasi, jumlah lirik yang menentukannya (minimal 30 d). Dengan durasi, tulis kira-kira sebanyak yang muat: lagu 3 menit adalah dua bait, satu pra-chorus, dua atau tiga chorus, dan satu bridge."
        ],
        "langTitle": "Resep: lagu berbahasa Rusia (atau bahasa lain)",
        "lang": [
          "Deskripsi gaya dalam bahasa Inggris, lirik dalam bahasa lagu: begitulah model dilatih. Anda bisa menulis \"sung in Russian\" di deskripsi.",
          "Tulis lirik dalam aksaranya sendiri, bukan transliterasi: model mengenali bahasa dari teksnya.",
          "Satu frasa per baris, baris dengan panjang kira-kira sama; baris panjang akan terburu-buru.",
          "Sebagai acuan, contoh penulis di \"Contoh ACE Music\" mencakup 30 bahasa (Rusia: 118–124).",
          "Jika suara terdengar robotik atau logam: Perbaikan cepat di Pengaturan → “Suara robotik atau logam” (render di akhir, Euler dengan 50 langkah, tanpa penalti pengulangan untuk musik). Jika contoh penulis dalam bahasa itu terdengar sama, itu suara asli model, bukan pengaturan."
        ]
      },
      "melody": {
        "title": "Melodi",
        "lead": "Milik siapa melodi lagunya.",
        "modeHeader": "Mode",
        "whatHeader": "Apa yang terjadi",
        "rows": [
          {
            "mode": "ACE Music membuatnya sendiri",
            "what": "Model membuat melodi sambil bernyanyi, tanpa not. Cara tercepat."
          },
          {
            "mode": "+ Tulis notnya dulu",
            "what": "Model menulis not (melodi dan akor) dulu, lalu menyanyikannya. Lebih lambat. Not disimpan bersama take dan terbuka di Not."
          },
          {
            "mode": "ACE Music menulis, saya memperbaiki",
            "what": "ACE Music hanya menulis partitur, tanpa audio; Anda mendengarkan dan memperbaikinya di Not, lalu Buat menyanyikannya."
          },
          {
            "mode": "Milik saya",
            "what": "Lagu dinyanyikan sesuai not di halaman Not: ditulis di sana, digambar, diimpor, atau dibuat oleh take lain. Tempo, nada dasar, dan birama-nya mengisi kolom yang kosong."
          },
          {
            "mode": "Cover trek",
            "what": "Lagu baru dalam gaya lain yang mengikuti melodi dan akor trek dari pustaka atau berkas."
          }
        ],
        "tips": [
          "Untuk mempertahankan melodi dan mengubah gaya, buka not sebuah take, nyanyikan sebagai “Milik saya” dan ubah deskripsinya.",
          "Setiap seed adalah lagu berbeda untuk teks yang sama. Jika teks sudah hampir tepat, coba beberapa seed sebelum menulis ulang.",
          "“ACE Music menulis, saya memperbaiki” hanya menulis partitur, tanpa audio, untuk dibaca dan diedit lebih dulu."
        ]
      },
      "advanced": {
        "title": "Pengaturan lanjutan",
        "lead": "Nilai bawaan adalah pengaturan yang dipakai saat mesin dievaluasi. Kolom yang dibiarkan kosong memakai nilai bawaannya (ditampilkan di kolom); kolom berisi nilai dikirim bersama permintaan, dan ↺ mengembalikannya. Ubah untuk bereksperimen, satu per satu.",
        "stagesTitle": "Tiga tahap, masing-masing dengan sampling sendiri",
        "stages": [
          "Rencana: model menulis tempo, nada dasar, birama, durasi, dan penyajian ulang deskripsi Anda.",
          "Not: partitur (melodi dan akor dalam notasi ABC), jika ditulis lebih dulu.",
          "Musik: bunyi lagu itu sendiri. Pengaturannya paling mengubah hasil."
        ],
        "fixesTitle": "Perbaikan cepat",
        "apply": "Terapkan",
        "fixes": [
          {
            "id": "variety",
            "problem": "Lagu terdengar mirip atau terlalu aman",
            "fix": "Keberanian musik 1,15: lebih beragam, dan beberapa kesalahan lebih banyak."
          },
          {
            "id": "steady",
            "problem": "Not salah, gangguan, melenceng",
            "fix": "Keberanian musik 0,85: lebih aman dan lebih berulang."
          },
          {
            "id": "robotic",
            "problem": "Suara robotik atau logam",
            "fix": "Render di akhir, Euler dengan 50 langkah, penalti pengulangan musik 1,0."
          },
          {
            "id": "defaults",
            "problem": "Kembali ke pengaturan yang dievaluasi",
            "fix": "Mengosongkan setiap kolom di sini."
          }
        ],
        "fieldsTitle": "Setiap kolom",
        "fieldsIntro": "Kolom sampling diatur per tahap; nilai bawaannya berbeda tiap tahap.",
        "defaultLabel": "Bawaan",
        "rangeLabel": "Rentang",
        "fields": [
          {
            "key": "temperature",
            "name": "Keberanian (temperature)",
            "text": "Seberapa bebas model memilih token berikutnya. Lebih rendah: lebih stabil, aman, berulang. Lebih tinggi: lebih beragam dan lebih banyak kesalahan.",
            "when": "Turunkan saat lagu bermasalah; naikkan sedikit saat lagu terdengar mirip."
          },
          {
            "key": "top_k",
            "name": "Kumpulan pilihan (top-k)",
            "text": "Model hanya memilih di antara sekian token yang paling mungkin. Lebih sedikit: lebih mudah ditebak. Lebih banyak: ruang untuk yang tidak biasa.",
            "when": "Jarang diperlukan; ubah keberanian dulu."
          },
          {
            "key": "top_p",
            "name": "Batas probabilitas (top-p)",
            "text": "Mempertahankan token paling mungkin sampai peluangnya mencapai porsi ini. Lebih rendah: lebih aman; 1 mempertahankan semuanya.",
            "when": "Turunkan bersama keberanian tinggi untuk menyingkirkan pilihan paling liar."
          },
          {
            "key": "penalty",
            "name": "Penalti pengulangan",
            "text": "Membuat token yang baru dipakai kecil kemungkinannya muncul lagi. 1 berarti tanpa penalti; lebih tinggi memutus loop dan pengulangan.",
            "when": "Naikkan saat suatu tahap terjebak mengulang; terlalu tinggi dan musik jadi gelisah."
          },
          {
            "key": "window",
            "name": "Jendela penalti",
            "text": "Berapa banyak token terbaru yang dilihat penalti pengulangan ke belakang. 0 mematikan penalti untuk tahap itu.",
            "when": "Jendela lebih panjang: pengulangan dihukum lebih jauh ke belakang."
          },
          {
            "key": "sampler",
            "name": "Sampler",
            "text": "Cara audio dirender dari musik. AB3 yang dievaluasi; Euler 16 metode lebih sederhana dengan satu langkah lebih banyak.",
            "when": "Biarkan di AB3 kecuali Anda membandingkan."
          },
          {
            "key": "steps",
            "name": "Langkah",
            "text": "Putaran perenderan. Lebih banyak langkah lebih lambat, dan resep yang dievaluasi tidak memakai lebih banyak.",
            "when": "Biarkan apa adanya kecuali Anda bereksperimen."
          },
          {
            "key": "render_end",
            "name": "Render di akhir (streaming mati)",
            "text": "Mesin membangun audio sekali, setelah token terakhir, bukan saat musik ditulis. Para pemelihara menyarankannya untuk melawan desis dan suara lemah. Harganya: mendengarkan saat take dibuat tidak tersedia.",
            "when": "Nyalakan saat take berdesis atau bersuara tipis; take baru terdengar setelah selesai."
          },
          {
            "key": "cfg",
            "name": "Panduan (CFG)",
            "text": "Seberapa kuat perenderan mengikuti teks. 1 berarti tanpa panduan tambahan, seperti saat mesin dievaluasi.",
            "when": "Para pemelihara menyarankan membiarkannya di 1."
          }
        ],
        "loopTitle": "Kedalaman loop",
        "loopText": "Berapa putaran yang dilakukan model bahasa melalui blok rekurennya (1, 2, atau 3) diatur untuk seluruh mesin di halaman Model, bukan di sini. Tiga putaran memberi kualitas terukur terbaik dan lebih lambat.",
        "loopLink": "Buka Model"
      }
    },
    "cover": {
      "menu": "Cover dengan ACE Music",
      "short": "Cover",
      "tip": "Lagu baru dalam gaya lain yang mengikuti melodi dan akor trek ini (not-nya; trek tanpa not dituliskan dulu).",
      "banner": "Cover “{title}”: take baru mengikuti melodi dan akornya. Trek tanpa not dituliskan dulu (SheetSage2, satu atau dua menit).",
      "cancel": "Bukan cover",
      "styleHint": "Jelaskan gaya cover: melodinya berasal dari trek.",
      "lyricsHint": "Kata-kata trek; kosong berarti dipakai apa adanya.",
      "frameHint": "Kolom kosong diambil dari trek; durasinya juga.",
      "uploading": "Menambahkan lagu ke pustaka…",
      "generate": "Buat cover"
    },
    "notes": {
      "switching": "Mengalihkan GPU ke SheetSage2…",
      "recognizing": "Mengenali melodi…"
    },
    "retake": {
      "menu": "Buat ulang dari satu titik",
      "tip": "Take baru yang mempertahankan yang ini hingga satu titik dan menulis sisanya lagi",
      "title": "Buat ulang dari satu titik",
      "from": "Pertahankan hingga, detik",
      "seed": "Seed untuk sisanya",
      "go": "Buat ulang",
      "hint": "Take berdurasi {length}. Take baru mempertahankannya hingga detik ini (posisi putar, saat sedang diputar) dan menulis sisanya lagi dengan gaya dan lirik yang sama.",
      "badPoint": "Pilih titik di dalam take.",
      "sent": "Take baru ada di antrean.",
      "fromBar": "Ulangi dari birama {n}"
    },
    "export": {
      "label": "Not",
      "as": "Unduh not sebagai {format}"
    },
    "live": {
      "start": "Dengarkan saat dibuat",
      "stop": "Berhenti mendengarkan",
      "on": "mendengarkan"
    }
  }
}
