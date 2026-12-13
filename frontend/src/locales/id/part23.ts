// Machine-translated (id). Strings added or changed in the last redesign pass; the arrays are repeated whole because mergeParts replaces arrays.
export default {
  notInstalled: {
    download: "Ini belum ada di komputer ini. Anda perlu mengunduh {size}.",
    aceInstead: "Untuk sementara, lagunya bisa dibuat di ACE-Step",
    aceInsteadSound: "Untuk sementara, instrumental bisa dibuat di ACE-Step",
    openAce: "Buka ACE-Step",
    modelsLink: "Semua model dan yang sudah diunduh ada di Model",
    yue2: {
      text: "YuE2 menulis lagu utuh dengan vokal, bisa membangun lagu di sekitar sebuah melodi (SheetSage2), dan mengubah trek menjadi MIDI."
    },
    demucs: {
      text: "Demucs memisahkan trek menjadi vokal, drum, bass, dan sisanya."
    },
    stableAudio: {
      text: "Stable Audio 3 membuat instrumental dan efek suara, serta menjalankan Repaint, Lanjutkan, dan Cover di editor. Ada dua langkah: pasang engine dulu, lalu unduh model; tiga model utama memerlukan login Hugging Face."
    }
  },
  idea: {
    promptTitleSound: "Deskripsi untuk {engine}",
    resetTitle: "Hapus ide dan tulisan yang sudah dibuat untuk mulai dari awal",
    byAssistant: "Asisten menulis lirik dan gaya: ia berpegang pada ide Anda dan menulis lirik dalam bahasa yang dipilih.",
    byAssistantCpu: "Asisten menulis lirik dan gaya. Engine sedang memakai GPU, jadi asisten menulis di CPU: lirik sebuah lagu memakan waktu sekitar satu menit.",
    byAssistantInstrumental: "Asisten menulis deskripsi dari ide Anda.",
    byAssistantCpuInstrumental: "Asisten menulis deskripsi. Engine sedang memakai GPU, jadi asisten menulis di CPU: untuk instrumental sekitar 10–20 dtk.",
    noWriter: "Tidak ada yang bisa menulisnya: jalankan ACE-Step atau unduh model asisten.",
    promptTitle: "Lirik dan gaya untuk {engine}",
    noWriterAssistant: "Teks untuk engine ini ditulis oleh asisten, dan modelnya belum diunduh:",
    sa3Prompt: "Deskripsi Stable Audio 3",
    guide: {
      steps: [
        {
          title: "Deskripsikan idenya",
          text: "Satu dua kalimat: tentang apa lagunya, suasana, siapa yang menyanyi, di mana dan kapan. Untuk instrumental: genre, instrumen, dan suasana."
        },
        {
          title: "Pilih jenis dan engine",
          text: "Lagu dengan vokal, instrumental, atau suara, lalu ACE-Step, YuE2, atau Stable Audio 3. Engine yang tidak membuat jenis itu tidak bisa dipilih; suara selalu milik Stable Audio."
        },
        {
          title: "Biarkan asisten menulis",
          text: "Tekan Tulis lirik dan gayanya (Tulis gayanya untuk instrumental ACE-Step, Tulis deskripsinya untuk suara dan untuk Stable Audio): asisten menulis prompt tepat di bawah frasa dan menampilkan tahap, persen, dan teks saat bertambah. Anda bisa menghentikannya. Tanpa asisten, suara melewati langkah ini: tombolnya membuka formulir Stable Audio dengan frasa itu."
        },
        {
          title: "Edit prompt",
          text: "Tag, lirik, tempo, nada dasar, dan durasi bisa diubah langsung di kolom."
        },
        {
          title: "Buat",
          text: "Buat memasukkan varian ke antrean engine, yang menjalankan engine saat tiba gilirannya, dan membuka Buat: varian muncul di daftar sesi, dinamai sesuai ide."
        }
      ],
      after: [
        "Varian lain menulis ulang prompt dari ide yang sama.",
        "Buka di formulir memasukkan prompt ke formulir engine di halaman Buat, lengkap dengan semua pengaturannya.",
        "Ide dan prompt tetap ada saat Anda meninggalkan halaman atau memuat ulang. Setelah Buat keduanya dikosongkan untuk ide berikutnya; Atur ulang mengosongkannya manual.",
        "Di halaman Buat, ide yang sama ada di baris ide di atas formulir YuE2 dan di atas Lirik sendiri milik ACE-Step: Tulis lirik dan gayanya memasukkannya langsung ke formulir, dan Kembalikan yang tadi memulihkan formulir. Jika formulir sendiri meminta deskripsi (Dari deskripsi milik ACE-Step, Stable Audio), tombol ✦ ada di sudut kolom dan menulis dari isi kolom itu."
      ]
    }
  },
  home: {
    composeHere: "Asisten menulis lirik dan gaya untuk engine yang dipilih; Anda bisa mengeditnya sebelum membuat lagu",
    composeSound: "Asisten menulis deskripsi bunyi beserta durasinya, lalu Stable Audio membuatnya",
    guide: "Cara kerjanya"
  },
  create: {
    menu: {
      seed: "seed"
    },
    stage: {
      starting: "Menjalankan {name}",
      loadingModel: "Memuat model",
      loadingLora: "Memuat LoRA",
      saving: "Menyimpan",
      firstStart: "Start pertama memakan waktu hingga beberapa menit",
      lastTook: "varian terakhir memakan waktu {time}"
    },
    errors: {
      showRaw: "Yang ditulis engine",
      hideRaw: "Sembunyikan teks engine",
      toModels: "Buka Model",
      smartAppControl: {
        title: "Windows tidak mengizinkan engine berjalan",
        advice: "Windows memblokir berkas engine yang tidak bertanda tangan (error 4551). Biasanya ini disebabkan oleh Smart App Control. Engine hanya bisa berjalan jika fitur itu dimatikan: Keamanan Windows > Kontrol aplikasi & browser."
      },
      outOfMemory: {
        title: "Memori kartu video tidak cukup",
        advice: "Tutup program lain yang memakai kartu video lalu coba lagi: lebih sedikit varian, durasi lebih pendek, atau kualitas Draf."
      },
      notInstalled: {
        title: "{engine} belum terpasang",
        advice: "Anda bisa memasangnya di halaman Model."
      },
      adapterMissing: {
        title: "Adapter instrumental belum terpasang",
        advice: "Pasang di halaman Model, atau pilih Dengan vokal."
      },
      weightsMissing: {
        title: "Model Stable Audio 3 belum diunduh",
        advice: "Unduh di halaman Model."
      },
      startTimeout: {
        title: "Engine tidak sempat berjalan",
        advice: "Coba lagi. Jika terulang, kirim teks di bawah “Yang ditulis engine” bersama laporan bug Anda."
      },
      startFailed: {
        title: "Engine tidak berjalan",
        advice: "Coba lagi. Jika terulang, kirim teks di bawah “Yang ditulis engine” bersama laporan bug Anda."
      },
      startCancelled: {
        title: "Start engine dihentikan",
        advice: "Variannya tidak dibuat. Anda bisa membuatnya lagi."
      },
      engineStopped: {
        title: "Engine berhenti",
        advice: "Engine dihentikan atau menutup sendiri. Coba lagi: engine akan berjalan dari awal."
      },
      engineRestarted: {
        title: "Engine dimulai ulang dan varian hilang",
        advice: "Coba lagi."
      },
      noAudio: {
        title: "Engine tidak mengembalikan suara",
        advice: "Coba lagi."
      },
      loraFailed: {
        title: "LoRA gagal dimuat",
        advice: "Coba lagi, atau buat tanpa LoRA."
      },
      tooLongToContinue: {
        title: "Lagu terlalu panjang untuk dilanjutkan",
        advice: "Varian yang lebih pendek bisa dilanjutkan."
      },
      cannotContinue: {
        title: "Varian ini tidak bisa dilanjutkan",
        advice: "Bahan yang dibutuhkan engine untuk melanjutkan lagu tidak tersimpan. Buat varian baru lalu lanjutkan yang itu."
      },
      trackGone: {
        title: "Varian yang akan dilanjutkan sudah dihapus",
        advice: "Pilih varian lain untuk dilanjutkan."
      },
      internal: {
        title: "Error di dalam Remiqora",
        advice: "Coba lagi. Jika terulang, kirim teks di bawah “Yang ditulis engine” bersama laporan bug Anda."
      },
      unknown: {
        title: "Engine melaporkan error",
        advice: "Coba lagi."
      }
    },
    savedHint: {
      text: "Varian ini sudah ada di Pustaka: semua yang Anda buat tersimpan sendiri. Bintang menambahkannya ke Favorit.",
      close: "Sembunyikan petunjuk ini"
    },
    emptyHint: "Isi formulir lalu tekan tombol besar di bawahnya. Jika engine belum berjalan, ia akan berjalan sendiri; start pertama memakan waktu hingga beberapa menit.",
    failed: "Tidak berhasil. Tekan “Pakai pengaturan ini lagi”, lalu tombol besar di bawah formulir.",
    idea: {
      writeStyle: "Tulis gayanya"
    }
  },
  header: {
    guide: {
      nextTitle: "Selanjutnya",
      glossaryTitle: "Istilah yang akan Anda temui di sini",
      lead: "Remiqora adalah studio musik AI yang berjalan sepenuhnya di komputer ini. Berikut ini: pertama cara membuat lagu pertama Anda, lalu di mana letak semuanya.",
      map: {
        ace: "Lagu dan instrumental cepat dari deskripsi atau lirik Anda sendiri; dengan Lagu referensi juga bisa cover, repaint satu bagian, menambah atau mengekstrak sebuah part, dan menyelesaikan komposisi.",
        idea: "Cara termudah untuk masuk, langsung di beranda: satu frasa lalu Tulis lirik dan gayanya, dan model bahasa lokal menulis prompt untuk engine. Edit lalu buat lagunya."
      },
      gpu: [
        "Engine tidak muat bersama di GPU, jadi hanya satu yang berjalan pada satu waktu. Engine dipilih di halaman Buat dan dijalankan dengan tombol utama formulirnya: selama engine berhenti, tombolnya bertuliskan “Jalankan … dan buat”. Engine yang sedang berjalan akan berhenti.",
        "Start pertama butuh beberapa menit karena model dimuat ke memori video. Tombol status di header menunjukkan engine yang ada di GPU dan seberapa penuh memori video; klik untuk melihat siapa memakai berapa banyak memori, tombol Bongkar, dan jalan ke Model.",
        "Membongkar menghentikan pembuatan atau pelatihan yang sedang berjalan, jadi tombolnya bertanya dulu."
      ],
      steps: [
        {
          title: "Pilih engine",
          text: "Buka Buat: engine ada di sebelah kiri, YuE2, ACE-Step, dan Stable Audio. Untuk lagu pertama dengan vokal, pilih YuE2. Selama engine berhenti, tombol utama formulir bertuliskan “Jalankan YuE2-3B dan buat”: tombol itu menjalankan engine sendiri. Start pertama memakan waktu beberapa menit."
        },
        {
          title: "Deskripsikan lagunya",
          text: "Ketik lirik dan gaya di formulir. Atau tulis ide dalam satu kalimat di baris di atas formulir lalu tekan “Tulis lirik dan gayanya”: asisten mengisi kolomnya. Pilih durasi dan jumlah varian, lalu tekan tombol utama."
        },
        {
          title: "Dengarkan variannya",
          text: "Varian muncul di sesi di samping formulir (di bawahnya pada ponsel). Selama menunggu, baris varian menunjukkan apa yang sedang terjadi: pertama engine dijalankan, lalu lagu dibuat. Semua yang dibuat tersimpan sendiri ke pustaka."
        },
        {
          title: "Pisahkan jadi stem",
          text: "Vokal, drum, bass, dan lainnya dalam satu klik: Pisahkan jadi stem di menu sebuah take, tab Stem dan not di pustaka, atau langsung di editor."
        },
        {
          title: "Susun di editor",
          text: "Letakkan stem di trek, tambah bagian dengan arranger AI, atur efeknya."
        },
        {
          title: "Ekspor",
          text: "Mixdown ke WAV atau MP3, atau ekspor trek dengan proyek Reaper atau DAWproject."
        }
      ],
      tips: [
        "Tidak yakin cara mendeskripsikan gaya? Mulai dari halaman utama: deskripsikan musiknya dalam satu kalimat, asisten menulis prompt dan Anda menyuntingnya.",
        "Hampir tapi belum pas? Melukis ulang satu bagian sering lebih cepat daripada menghasilkan lagi.",
        "Lagu referensi untuk cover atau part baru bisa diambil langsung dari pustaka.",
        "Setiap bagian punya tombol bantuannya sendiri; editor juga punya lembar pintasan tersendiri.",
        "Editor tidak menyimpan otomatis: tekan Simpan sebelum meninggalkan halaman; jika lupa, editor akan bertanya."
      ],
      glossary: [
        {
          word: "Engine",
          text: "model yang membuat audio: YuE2-3B, ACE-Step 1.5, atau Stable Audio 3. Satu engine berjalan di GPU pada satu waktu."
        },
        {
          word: "Varian",
          text: "satu varian lagu dari satu kali menekan tombol utama formulir. Minta beberapa varian sekaligus dan simpan yang terbaik."
        },
        {
          word: "Stem",
          text: "bagian-bagian terpisah dari satu trek: vokal, drum, bass, dan sisanya."
        },
        {
          word: "Seed",
          text: "angka awal bagi keacakan. Seed yang sama dengan pengaturan yang sama hampir mengulang sebuah varian; dadu di sampingnya memberi setiap varian seed baru."
        },
        {
          word: "Prompt",
          text: "teks untuk engine: gaya, tag, lirik, atau deskripsi sebuah suara. Tulis sendiri atau serahkan kepada asisten."
        },
        {
          word: "LoRA",
          text: "tambahan kecil untuk ACE-Step, dilatih dengan trek Anda sendiri agar bunyinya bergaya seperti trek itu."
        },
        {
          word: "MIDI",
          text: "not tanpa suara yang dipahami program musik. Remiqora mengubah trek atau stem menjadi MIDI."
        },
        {
          word: "ABC",
          text: "not yang ditulis sebagai teks biasa. YuE2 dan SheetSage2 menyimpan melodi dengan cara ini; tempelkan ke Not dengan “Tempel ABC”."
        },
        {
          word: "DAW",
          text: "program untuk merekam dan mixing musik, misalnya Reaper, Cubase, atau Bitwig. Editor mengekspor lajur ke sana."
        }
      ]
    },
    helpSections: {
      ace: {
        text: "Formulir punya dua mode. Dari deskripsi: deskripsikan musiknya dengan kata-kata biasa, lalu model menulis lirik dan gayanya. Lirik sendiri: lirik dengan penanda [Verse] / [Chorus] dan gaya sebagai tag; kotak Tanpa vokal di atas lirik membuat instrumental. Di bawah formulir ada tombol Lagu referensi (Cover, Repaint bagian, Ekstrak part, Tambah part, Selesaikan komposisi), Durasi dan, bila ada beberapa model, pilihan model; di samping tombol utama, 1, 2, atau 4 varian. Pengaturan berisi seed, Buat sampul, dan penyetelan lanjutan: Sederhana (tempo, mode, format, dan LoRA) atau Manual (semua parameter, kekuatan LoRA, dan daftar LoRA Anda)."
      },
      yue: {
        text: "YuE2-3B menulis satu lagu utuh, dengan vokal atau sebagai instrumental. Formulirnya berisi lirik, gaya, dan dua tombol: Melodi dan Durasi. Melodi punya tiga cara: YuE2 mengarang, langsung jadi lagu, di mana kotak Pikirkan melodi dan akor dulu memberi hasil lebih baik tetapi sedikit lebih lama; YuE2 menulis, saya perbaiki, not lebih dulu, untuk didengarkan dan diperbaiki sebelum lagu dinyanyikan mengikutinya; Milik saya, not Anda sendiri: Dari lagu (dari disk atau pustaka, SheetSage2 menuliskan melodinya), MIDI, Tempel ABC, atau Gambar. Jika not punya akor, muncul kotak Nyanyikan dengan akor dari not. Pengaturan berisi kualitas, seed, Buat sampul, dan Pengaturan performa; di Manual, pada grup Melodi, baris Rencana mengatur rencana secara langsung."
      },
      sa3: {
        text: "Stable Audio 3 membuat musik instrumental dan efek suara dalam hitungan detik, tanpa vokal. Pilih Musik atau Suara dan isi Deskripsi seperti pustaka sampel: genre, instrumen, suasana, tempo, atau sumber suara dan cara menghasilkannya. Bahasa Inggris paling cocok; Tulis deskripsinya, di sudut kolom, menulis ulang deskripsi dari bahasa apa pun. Di bawahnya Anda bisa menambahkan Yang dihindari. Di bawah itu ada tombol Lagu referensi (Cover, Repaint rentang, Lanjutkan), Durasi, dan model; di samping tombol utama, 1, 2, atau 4 varian. Engine yang sama melayani arranger AI dan Sampel di editor, di mana ia melakukan repaint, melanjutkan, dan membuat cover dengan mendengarkan audio di kedua sisi rentang. Bobot utamanya terkunci: setujui lisensi di Hugging Face, simpan token Anda, dan unduh model di Model dan pengaturan."
      },
      notes: {
        text: "Not adalah ruang kerja YuE2: tombol Not di bawah YuE2 pada panel Buat; terbuka di sisi kanan menggantikan sesi. Di sini melodi lagu ditampilkan dan diedit, dengan kata-kata di bawah not. Gambar not, mainkan di piano, tuliskan dari trek jadi (Dari lagu…, SheetSage2), muat berkas MIDI, atau tempel ABC. Perubahan langsung masuk ke formulir YuE2, dan varian berikutnya dinyanyikan mengikutinya."
      },
      covers: {
        text: "Sampul digambar di komputer ini oleh model Z-Image Turbo. Centang Buat sampul di Pengaturan formulir dan satu sampul untuk semua varian akan muncul setelah lagu; atau buat nanti dengan tombol di kartu trek di pustaka, juga untuk beberapa trek terpilih sekaligus. Rancang sampul mengubah deskripsi gambar dan menambahkan teks dengan judul. Model sampul dipasang terpisah: lihat Model dan pengaturan."
      },
      idea: {
        text: "Di beranda, deskripsikan lagu, instrumental, atau suara dalam satu dua kalimat dan pilih engine; bahasa lirik dan siapa yang menulis prompt ada di Lainnya. Pada Tulis lirik dan gayanya (Tulis gayanya untuk instrumental ACE-Step), asisten prompt, model Qwen3.5 lokal, menulis prompt dalam format engine: tag gaya, lirik per bagian, tempo, dan nada dasar. Edit, buat, atau buka di formulir engine. Untuk suara, asisten menulis deskripsi untuk Stable Audio; tanpa model asisten, frasa itu masuk ke formulirnya apa adanya. Di halaman Buat, baris ide di atas formulir YuE2 dan di atas Lirik sendiri milik ACE-Step melakukan hal yang sama, sedangkan di mode Dari deskripsi milik ACE-Step dan di Stable Audio, itu adalah tombol ✦ di dalam kolom. Model dan perangkat asisten diatur di Model dan pengaturan."
      }
    }
  },
  aceGen: {
    styleHint: "bahasa Inggris paling cocok",
    styleHintFull: "Tag dipisahkan koma, paling baik dalam bahasa Inggris: model memahaminya dengan lebih tepat.",
    refFile: "Berkas lagu referensi",
    refAudio: "Lagu referensi",
    enterStyle: "Tambahkan gaya: beberapa tag dipisahkan koma, misalnya synthwave, female vocal, 80s.",
    manual: {
      refTitle: "Lagu referensi",
      noLmWithRef: "tidak dipakai dengan lagu referensi",
      needRef: "dengan lagu referensi"
    },
    help: {
      lyrics: {
        intro: "Tulis atau tempel kata-kata lagu. Di tampilan Blok setiap bagian lagu menjadi satu blok tersendiri. Tambahkan bagian dengan tombol “+ Verse”, “+ Chorus”, “+ Bridge”, dan “+ Outro” di bawah teks, dan ganti nama bagian di menu bloknya.",
        sectionsTitle: "Fungsi tiap bagian",
        textTitle: "Tampilan Teks",
        textIntro: "Tampilan Teks menunjukkan hal yang sama sebagai tag dalam tanda kurung siku: setiap tag berada di barisnya sendiri sebelum bagiannya. Di sini Anda juga bisa menulis tag yang tidak ada di menu.",
        sections: [
          "Verse menceritakan kisahnya. Setiap verse punya kata-katanya sendiri.",
          "Chorus adalah gagasan utama lagu. Ia muncul kembali beberapa kali.",
          "Bridge mengubah suasana menjelang akhir. Biasanya hanya ada satu.",
          "Outro mengakhiri lagu.",
          "Intro, pre-chorus, dan interlude ada di menu blok."
        ],
        tips: [
          "Ulangi chorus kata demi kata setiap kali: dengan begitu model mempertahankan satu melodi untuknya sepanjang trek.",
          "Baris pendek (5–10 suku kata) lebih bisa diprediksi menyatu dengan melodi daripada baris panjang. Pecah baris yang panjang menjadi dua.",
          "Sesuaikan jumlah teks dengan durasi: 2 menit biasanya cukup untuk 2 verse dan 2 chorus; untuk 3 menit atau lebih tambahkan bridge. Teks yang terlalu panjang untuk durasi pendek akan “dijejalkan” oleh model.",
          "Untuk lagu instrumental penuh, centang “Tanpa vokal” daripada menulis lirik yang hanya berisi [Interlude]: itu lebih andal.",
          "Tanda baca (koma, elipsis) memengaruhi frasa dan jeda pada vokal — gunakan dengan sengaja, bukan hanya menurut aturan ejaan."
        ]
      },
      remix: {
        title: "Lagu referensi",
        unavailable: "Skenario yang tersedia bergantung pada model yang dipilih — opsi yang tidak didukung di formulir berwarna abu-abu. Coba model lain (dengan tombol Model di bagian bawah formulir, atau di Pengaturan) jika Anda memerlukan skenario tertentu. Unggah lagu referensi dalam format yang audionya bisa diekstrak model (wav/mp3/flac) — berkas yang sangat panjang (beberapa menit) dapat menambah waktu pemrosesan secara nyata.",
        params: [
          "<b>Kekuatan mempertahankan aslinya</b> (0–1): mendekati 0 — model hampir mengabaikan lagu referensi dan membuat dari gaya hampir dari nol; mendekati 1 — hasilnya sangat dekat dengan trek sumber, terdengar seperti penulisan ulang ringan. Untuk cover dalam genre yang sangat berbeda, pakai 0.3–0.5; untuk remaster yang hati-hati, 0.7–0.9.",
          "<b>Batas bagian</b> (repaint) dihitung dalam detik dari awal lagu referensi — akhir harus lebih besar dari awal dan tidak melebihi panjang trek yang diunggah; sisa trek tetap seperti aslinya, penyambungan terjadi otomatis."
        ]
      }
    },
    assistNote: "Dengan cara ini ACE-Step mengarang liriknya sendiri saat membuat. ✦ menuliskannya sekarang, di Lirik sendiri, agar bisa Anda edit.",
    assistTitle: "Asisten menulis gaya, lirik, tempo, dan nada dasar dari deskripsi lalu membukanya di Lirik sendiri",
    simpleLabel: "Deskripsikan musiknya"
  },
  yueGen: {
    shortSong: "Liriknya cukup untuk sekitar {time}. Tambahkan baris atau atur durasi.",
    shortSongLines: "Liriknya pendek, jadi lagunya akan pendek. Tambahkan baris atau atur durasi.",
    shortSongLength: "Pilih durasi",
    stylePlaceholder: "Indonesian, synthwave, female vocal, melancholic, 80s",
    styleHint: "dalam bahasa Inggris, bahasa lagu lebih dulu",
    styleHintFull: "Tag dipisahkan koma, dalam bahasa Inggris. Tag pertama adalah bahasa lagu: English, Russian, Spanish…",
    styleNonLatin: "{engine} memahami tag gaya dalam bahasa Inggris. Jika Anda tidak yakin cara menamai gayanya, tulis ide dalam satu kalimat di baris di atas formulir: asisten akan memilihkan tag.",
    enterStyle: "Tambahkan gaya: beberapa tag dipisahkan koma, bahasa lagu lebih dulu. Misalnya: English, pop, female vocal.",
    qualityHints: {
      draft: "Untuk mencoba ide: bunyinya sedikit lebih sederhana, tetapi kartu video memerlukan lebih sedikit memori. Waktunya hampir sama dengan Normal.",
      normal: "Bunyi bagus dalam waktu biasa. Cocok untuk hampir semua kebutuhan.",
      final: "Untuk trek jadi: bunyi lebih bersih, lebih dekat ke gaya; setiap varian sedikit lebih lambat dan kartu video memerlukan lebih banyak memori. Buat 2–3 varian dan simpan yang terbaik."
    },
    help: {
      lyrics: {
        intro: "Tulis atau tempel kata-kata lagu. Di tampilan Blok setiap bagian lagu menjadi satu blok tersendiri. Tambahkan bagian dengan tombol “+ Verse”, “+ Chorus”, “+ Bridge”, dan “+ Outro” di bawah teks, dan ganti nama bagian di menu bloknya.",
        sectionsTitle: "Fungsi tiap bagian",
        textTitle: "Tampilan Teks",
        textIntro: "Tampilan Teks menunjukkan hal yang sama sebagai tag dalam tanda kurung siku: setiap tag berada di barisnya sendiri sebelum bagiannya.",
        sections: [
          "Verse menceritakan kisahnya. Setiap verse punya kata-katanya sendiri.",
          "Chorus adalah gagasan utama lagu. Ia muncul kembali beberapa kali.",
          "Bridge mengubah suasana menjelang akhir. Biasanya hanya ada satu.",
          "Outro mengakhiri lagu.",
          "Intro dan pre-chorus ada di menu blok."
        ],
        tips: [
          "Ulangi chorus kata demi kata setiap kali: dengan begitu YuE2 mempertahankan satu melodi untuknya.",
          "Baris pendek lebih cocok dengan melodi daripada baris panjang. Pecah baris yang panjang menjadi dua.",
          "Jika lagu dinyanyikan mengikuti not Anda, ritme baris sebaiknya kurang lebih sesuai dengan not: satu not untuk setiap suku kata. Jika tidak, YuE2 harus meregangkan atau memampatkan kata agar pas dengan melodi."
        ]
      }
    }
  },
  sa3Gen: {
    assistNote: "Bahasa apa pun bisa: ✦ menulis ulang dalam bahasa Inggris, yang paling dipahami Stable Audio.",
    promptHint: "Bahasa Inggris paling baik; Tulis deskripsinya menulis ulang dari bahasa apa pun. Sebutkan genre, instrumen, suasana, dan tempo; untuk suara, sumbernya, cara terjadinya, dan ruangannya.",
    lengthFromRef: "Lagu referensi menentukan durasi:",
    manual: {
      textOnly: "hanya tanpa lagu referensi",
      fromRef: "ditentukan lagu referensi"
    },
    ref: {
      toggle: "Lagu referensi",
      needRef: "Pilih lagu referensi dulu.",
      help: {
        title: "Lagu referensi"
      }
    }
  }
}
