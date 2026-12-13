// Machine-translated (id). Strings added with the two melody boxes (Think the melody first / Sing with the chords) and the
// changed texts of the melody plan; the arrays are repeated whole because mergeParts replaces arrays.
export default {
  yueGen: {
    manual: {
      groups: {
        melody: {
          title: "Melodi",
          sub: "cara model mengikuti melodi"
        },
        score: {
          sub: "cara YuE2 menulis not sendiri"
        }
      },
      params: {
        cot: "Rencana"
      },
      planAuto: "Otomatis",
      planAutoHint: "Otomatis: sekarang “{plan}”, karena {reason}",
      planWhy: {
        chords: "lagu dinyanyikan mengikuti not dengan akor",
        chordsOff: "lagu dinyanyikan mengikuti not, akornya dimatikan",
        noChords: "not tidak punya akor",
        yue: "YuE2 menggubah sendiri",
        think: "YuE2 memikirkan melodinya dulu"
      },
      planInstrumental: "Instrumental selalu dibuat dengan “Melodi dan akor”"
    },
    melody: {
      think: "Pikirkan melodi dan akor dulu",
      thinkHint: "Lebih baik, sedikit lebih lambat",
      writesBoth: "Menulis melodi dan akor",
      singChords: "Nyanyikan dengan akor dari not",
      singChordsOn: "Akor dari not masuk ke iringan",
      singChordsOff: "YuE2 membuat iringannya sendiri",
      noChords: "Not tidak punya akor: YuE2 membuat iringannya sendiri",
      planManual: "Diatur manual di Pengaturan penampilan: “{plan}”",
      planAuto: "Kembali ke “Otomatis”"
    },
    help: {
      cot: {
        lead: "Rencana adalah apa yang ditulis YuE2 sebelum suara: melodi, dan bersamanya akor. Biasanya formulir memilihkannya untuk Anda dari dua pertanyaan di panel Melodi: “Pikirkan melodi dan akor dulu” saat YuE2 menggubah sendiri, dan “Nyanyikan dengan akor dari not” saat formulir berisi not. Untuk mengatur rencana sendiri, gunakan baris “Rencana” di Setelan → Pengaturan penampilan → Manual; secara bawaan Otomatis.",
        whereHeader: "Cara mendapatkannya",
        offWhere: "YuE2 membuatnya sendiri, dengan “Pikirkan melodi dan akor dulu” mati.",
        melodyWhere: "Not di formulir dengan “Nyanyikan dengan akor dari not” mati (atau not tanpa akor). Tanpa not, hanya lewat baris “Rencana” di Manual.",
        fullWhere: "YuE2 membuatnya sendiri dengan “Pikirkan melodi dan akor dulu” menyala, atau not dengan akor dan “Nyanyikan dengan akor dari not” menyala. Selalu untuk instrumental."
      },
      advanced: {
        fieldsLead: "Di bawah setiap kolom ada skala nilai umum: tanda di atasnya adalah bawaan untuk audio, tanda di bawahnya untuk partitur (hanya saat YuE2 menulis not sendiri sebelum lagu: dengan “Pikirkan melodi dan akor dulu” menyala, atau di “YuE2 menulis, saya perbaiki”). Partitur butuh ketelitian, audio butuh kehidupan, maka bawaannya berbeda.",
        fixes: [
          {
            id: "cutoff",
            problem: "Lagu terpotong sebelum lirik selesai",
            fix: "Tidak lebih panjang dari: 12000 token, batas durasi sekitar 8 menit, bukan 6."
          },
          {
            id: "offbrief",
            problem: "Suara tidak cocok dengan tag",
            fix: "Kedekatan dengan gaya: 1,2, agar model mengikuti deskripsi lebih ketat. Jika itu tidak membantu, masalahnya ada di tag itu sendiri."
          },
          {
            id: "loop",
            problem: "Satu frasa berputar terus",
            fix: "Penalti pengulangan 1,3 dan Memori pengulangan 80: penalti pengulangan lebih kuat dan ingatan lebih panjang."
          },
          {
            id: "offkey",
            problem: "Not fals, suara pecah, derau",
            fix: "Keberanian 0,85 dan 32 langkah dekode: kurang berani, lebih banyak lintasan untuk merender audio."
          },
          {
            id: "melody",
            problem: "Melodi tidak koheren",
            fix: "Jika YuE2 menggubah tanpa rencana, “Pikirkan melodi dan akor dulu” menyala, dan Partitur beralih ke Lebih hati-hati (Keberanian partitur 0,55), jadi partitur ditulis lebih cermat. Atau ambil melodi dari sebuah lagu (Melodi, lalu Milik saya): maka YuE2 menyanyikan not yang sudah jadi."
          },
          {
            id: "same",
            problem: "Semua varian terdengar mirip",
            fix: "Mengaktifkan seed acak. Jika belum cukup, Keberanian 1,1."
          },
          {
            id: "final",
            problem: "Saya ingin render akhir",
            fix: "Kualitas: Akhir, model bf16 (bila sudah diunduh), 32 langkah dan kedekatan dengan gaya 1,2. Buat 2–3 varian dan simpan yang terbaik."
          }
        ]
      },
      style: {
        tips: [
          "Optimalnya 5–8 tag — lebih banyak mulai bertabrakan, lebih sedikit membuat hasil kurang terduga.",
          "Tulis tag dalam bahasa Inggris, tetapi mulai dengan bahasa lagunya (Russian, English, Spanish…): contoh dari engine sendiri semuanya begitu, dan alur ide menambahkannya untuk Anda.",
          "Saat lagu dinyanyikan mengikuti not, gaya tetap penting: ia menentukan warna suara dan aransemen, sedangkan melodinya berasal dari partitur ABC."
        ]
      },
      lyrics: {
        tips: [
          "Saat lagu dinyanyikan mengikuti not, ritme baris sebaiknya kira-kira cocok dengan partitur ABC (suku kata per birama); jika tidak, model harus meregangkan atau memampatkan kata agar muat di melodi.",
          "Baris pendek cocok dengan melodi lebih terduga daripada yang panjang.",
          "Ulangi refrein persis sama di setiap [Chorus] — ini menjaga garis melodi yang sama untuknya sepanjang lagu."
        ]
      },
      melody: {
        tips: [
          "Satu not per suku kata: baris 8 suku kata butuh sekitar 8 not.",
          "Lagunya sepanjang notnya: 8 birama 4/4 pada 100 BPM sekitar 20 detik.",
          "“Nyanyikan dengan akor dari not” (di panel Melodi dan di Not): menyala, YuE2 mengambil melodi dan akor dari not; mati, ia mempertahankan melodi Anda dan membuat iringan sendiri.",
          "Nada dasar atau tempo dalam gaya tidak berpengaruh: keduanya diambil dari not.",
          "Edit teks ABC manual hanya jika Anda tahu formatnya: model membaca paling baik tata letak yang ditulis aplikasi (suara Vocal dan Ins)."
        ]
      }
    },
    scoreGivenNote: "Lagu dinyanyikan mengikuti not di formulir, jadi pengambilan sampel partitur tidak berpengaruh dan tidak dikirim."
  },
  score: {
    chords: {
      sing: "Nyanyikan dengan akor dari not",
      singOnTip: "Akor dari not masuk ke iringan",
      singOffTip: "YuE2 membuat iringannya sendiri",
      singLockedTip: "Rencana diatur manual di formulir: Setelan, mode Manual, baris “Rencana”. Agar kotak ini yang menentukan, kembalikan ke Otomatis di sana.",
      backToAuto: "Kembali ke Otomatis",
      notSungHint: "YuE2 tidak akan memakai akor ini sekarang dan membuat iringan sendiri. Kotak “Nyanyikan dengan akor dari not” menyalakannya."
    }
  },
  notesHelp: {
    sections: {
      what: {
        choiceTitle: "Dua kotak di formulir",
        choice: [
          "<b>“Pikirkan melodi dan akor dulu”</b> — di bawah “YuE2 mengarang”, saat tidak ada not. Dicentang: YuE2 lebih dulu membuat sketsa melodi dengan akor lalu menyanyikannya — kualitas lebih baik, sedikit lebih lambat. Tidak dicentang: lagu langsung jadi, YuE2 mengarang melodinya sambil jalan.",
          "<b>“Nyanyikan dengan akor dari not”</b> — saat lagu dinyanyikan mengikuti not, milik Anda atau ditulis YuE2. Kotak ini ada di panel Melodi formulir dan di sini, di ujung baris akor; itu kotak yang sama: hapus centang di sini, di formulir pun terhapus. Dicentang: akor dari not masuk ke iringan. Tidak dicentang: YuE2 menyanyikan melodi Anda dan membuat iringan sendiri. Jika not tidak punya akor, kotak ini tidak ditampilkan."
        ],
        expertTitle: "Untuk yang paham: tiga rencana melodi",
        expertIntro: "Di balik kotak-kotak itu ada “rencana melodi”. Anda juga bisa memilihnya manual: Setelan, mode Manual, baris “Rencana”. Secara bawaan Otomatis, dan rencana dipilih oleh kotak-kotak. Rencana yang dipilih manual menang: kotak tetap di tempatnya tetapi tidak bisa diubah sampai baris dikembalikan ke Otomatis. Rencana saat ini ditandai di tabel.",
        plans: [
          {
            name: "Tanpa rencana",
            text: "Mengarang melodi dan iringan sendiri dan langsung ke audio.",
            when: "Saat tidak ada not dan Anda hanya ingin mendengar ide: itu “Pikirkan melodi dan akor dulu” tidak dicentang. Tidak berlaku untuk not — not selalu dinyanyikan setidaknya dengan “Ikuti melodi”."
          },
          {
            name: "Ikuti melodi",
            text: "Menyanyikan melodi Anda dan mengarang iringan sendiri. Akor Anda tidak dipakai.",
            when: "Saat Anda sudah menggambar suara dan ingin YuE2 membuat iringan: itu “Nyanyikan dengan akor dari not” tidak dicentang."
          },
          {
            name: "Melodi dan akor",
            text: "Mengambil melodi dan akor Anda. Tanpa not, ia lebih dulu menulis sendiri melodi dengan akor.",
            when: "Saat Anda sudah memilih akor dan ingin harmoni persis itu: itu “Nyanyikan dengan akor dari not” dicentang (atau “Pikirkan melodi dan akor dulu”, saat tidak ada not)."
          }
        ]
      },
      chords: {
        singNote: "Apakah YuE2 memakai akor Anda ditentukan kotak “Nyanyikan dengan akor dari not” — di ujung baris akor dan di panel Melodi formulir. Tidak dicentang, model memilih iringan sendiri, baris akor memudar, dan akor Anda hanya menjadi petunjuk untuk Anda; tetap bisa diedit."
      }
    }
  }
}
