// New and changed strings for the engine forms: Reference pill, Fine tuning, start line, help texts (machine-translated from en); merged last, key by key.
export default {
  "create": {
    "startsLine": "Take pertama setelah dimulai butuh waktu lebih lama.",
    "startsLineOther": "{other} berhenti; take pertama butuh waktu lebih lama."
  },
  "sa3Gen": {
    "lengthByRef": "dari lagu",
    "descLabel": "Deskripsi",
    "englishBest": "Bahasa Inggris paling cocok",
    "negativeHide": "Sembunyikan kolom Yang dihindari",
    "negativeOff": "Tidak berlaku sekarang: berfungsi saat Kedekatan dengan deskripsi di Setelan bukan 1.",
    "tuningTitle": "Penyetelan halus",
    "qualityHint": "Langkah menggambar: makin banyak, makin lama satu take.",
    "ref": {
      "pill": "Referensi",
      "pillNone": "tidak ada",
      "pillEmpty": "belum dipilih"
    }
  },
  "aceGen": {
    "modeOwn": "Lirik sendiri",
    "modelNote": "Turbo memakai 8 langkah. Model lain lebih lama; mengeluarkan atau menambah bagian tidak bisa di semuanya, dan tugas yang tidak bisa dilakukan model ditampilkan abu-abu di bawah Referensi.",
    "noLmBaseNote": "Base dan SFT bergantung pada model itu untuk vokal yang bersih: pada mode ini suara bisa terdengar berderau dan jauh. Untuk vokal, ganti ke Lirik sendiri lalu tulis liriknya, atau pilih Turbo.",
    "refPill": "Referensi",
    "refPillNone": "tidak ada",
    "lengthOwn": "Panjang sendiri saat ini: {v}. Diatur dengan penggeser di Setelan, di bawah Manual.",
    "tuningTitle": "Penyetelan halus",
    "help": {
      "style": {
        "tips": [
          "Optimalnya 5–9 tag: lebih sedikit dan model mengisi sendiri bagian kosongnya sehingga hasilnya kurang terduga; lebih banyak dan tag mulai bertabrakan.",
          "Taruh genre dan suasana di depan — keduanya membentuk karakter umum lagu lebih dari tag lainnya.",
          "Jangan campur tag yang bertentangan dalam satu kategori (mis. “aggressive” dan “dreamy” sekaligus) — model akan mengabaikan salah satu atau hasilnya jadi kacau.",
          "Lebih baik menulis tag dalam bahasa Inggris — data latihnya kebanyakan berbahasa Inggris, jadi akurasinya lebih tinggi, meski liriknya berbahasa Indonesia.",
          "Tempo yang diatur di Setelan (di Sederhana, atau sebagai angka pasti di Manual) lebih andal daripada tag teks seperti \"120 bpm\" di gaya: gunakan saat tempo penting."
        ]
      },
      "remix": {
        "unavailable": "Skenario yang tersedia bergantung pada model yang dipilih — opsi yang tidak didukung di formulir ditampilkan abu-abu. Coba model lain (dengan tombol Model di bagian bawah formulir atau di Setelan) jika Anda butuh skenario tertentu. Unggah file referensi dalam format yang bisa diekstrak audionya oleh model (wav/mp3/flac) — file yang sangat panjang (beberapa menit) dapat menambah waktu pemrosesan secara nyata."
      },
      "advanced": {
        "rows": [
          {
            "param": "Sederhana dan Manual",
            "what": "Sederhana punya beberapa pilihan mudah: langkah dekode (tidak ada di Turbo), durasi, tempo (lambat 80, sedang 110, cepat 140), mode (mayor atau minor), dan format. Manual punya setiap parameter dalam grup, dan konsol menampilkan semuanya sekaligus."
          },
          {
            "param": "Format",
            "what": "Format berkas keluaran. mp3 lebih ringkas dan cukup untuk didengarkan; wav dan flac tanpa kehilangan kualitas tetapi 5–10 kali lebih besar."
          },
          {
            "param": "Tempo, nada dasar, birama",
            "what": "Parameter musik eksplisit. Jika dibiarkan otomatis, model mengambilnya dari teks gaya; atur manual hanya bila presisi penting (misalnya untuk mencampur dengan lagu lain). Birama adalah 2/4, 3/4, 4/4, atau 6/8. Dari deskripsi, model memilihnya sendiri: tempo atau nada dasar yang diatur di sini dikirim sebagai permintaan, dan birama diserahkan padanya."
          },
          {
            "param": "Bahasa vokal",
            "what": "Bahasa yang dipakai untuk menyanyikan vokal. Pada otomatis, bahasa diambil dari lirik, yang bisa salah pada lirik pendek atau ambigu: atur bila vokal keluar dalam bahasa yang salah. Bahasa yang dipilih manual dipertahankan, model bahasa tidak menggantinya."
          },
          {
            "param": "Langkah dekode",
            "what": "Jumlah langkah difusi. Lebih banyak bisa berarti audio lebih bersih tetapi pembuatan lebih lambat; setelah titik tertentu peningkatannya nyaris tak terdengar. Turbo menerima 1 sampai 8 (bawaan 8), model SFT 50, model base 32. Di Sederhana, Lainnya menggandakan jumlah biasa."
          },
          {
            "param": "Kedekatan dengan gaya",
            "what": "Skala panduan: seberapa ketat model mengikuti deskripsi Anda. Lebih tinggi mengikuti tag gaya lebih tepat, tetapi nilai yang sangat tinggi membuat suara kasar dan penuh artefak; lebih rendah lebih alami tetapi kurang terduga. Turbo tidak memakainya. Bawaannya 7, rentang yang masuk akal biasanya 3 sampai 12."
          },
          {
            "param": "Seed",
            "what": "Baris pertama Setelan. Dengan dadu ditekan, setiap varian mendapat seed acak baru. Sebuah angka dengan pengaturan lain yang sama hampir mengulang hasilnya: berguna untuk mengganti satu tag gaya dan membandingkan."
          },
          {
            "param": "Model",
            "what": "Turbo lebih cepat dengan sedikit mengorbankan kualitas dan tidak melakukan semua tugas Referensi; base dan SFT lebih lambat tetapi lebih akurat dan fleksibel. Model dipilih dengan tombol Model di bagian bawah formulir atau di Manual."
          },
          {
            "param": "LoRA",
            "what": "Tambahan hasil fine-tune di atas model, misalnya untuk warna vokal atau subgenre tertentu. Kekuatannya (0 sampai 1) menentukan seberapa besar pengaruhnya: 1 adalah efek penuh seperti yang dimaksud pembuat adapter, lebih rendah mencampurnya lebih lembut. Adapter ditambahkan di LoRA saya di Manual, dengan nama dan folder."
          }
        ]
      }
    }
  }
}
