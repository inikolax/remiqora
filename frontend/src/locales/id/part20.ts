// YuE2 melody ways, sing-again flows and the library picker (machine-translated from en); merged last, key by key.
export default {
  "yueGen": {
    "melody": {
      "byYue": "YuE2 mengarang",
      "byYueHint": "Langsung lagunya, YuE2 membuat melodinya sendiri",
      "byYueKept": "Langsung lagunya, YuE2 membuat melodinya sendiri. Not tetap di formulir",
      "writeTitle": "YuE2 menulis, saya perbaiki",
      "writeHint": "Not dulu: sebentar lagi Anda bisa mendengarkan dan memperbaikinya, baru setelah itu lagu dinyanyikan",
      "mineLead": "YuE2 menyanyikan melodi Anda",
      "writing": "YuE2 sedang menulis not…",
      "yueNotes": "Not YuE2",
      "replaceConfirm": "Menggantikan not di formulir. Klik lagi",
      "writeAgain": "Tulis ulang",
      "writtenStatus": "Not sudah siap: dengarkan, perbaiki, lalu tekan “{button}”",
      "fromFile": "Berkas dari disk",
      "fromLibrary": "Lagu dari pustaka"
    },
    "help": {
      "melody": {
        "waysTitle": "Tiga cara",
        "ways": [
          "YuE2 mengarang: langsung lagunya, YuE2 membuat melodinya sendiri.",
          "YuE2 menulis, saya perbaiki: yang pertama hanya not. Not terbuka di samping formulir, Anda bisa mendengarkan dan memperbaikinya, lalu “Buat musik” menyanyikannya. Tulis ulang memberi not lain, Kembalikan yang tadi mengembalikan not sebelumnya.",
          "Milik saya: not dari sebuah lagu (berkas dari disk atau lagu dari pustaka), dari MIDI atau ABC, yang Anda mainkan atau gambar sendiri."
        ],
        "lead": "Melodi bisa diserahkan ke YuE2, not-nya diminta dulu lalu diperbaiki, atau Anda beri melodi sendiri. Melodi Anda disimpan dalam partitur ABC: not yang ditulis sebagai teks. Dari partitur dalam format yang ditulis aplikasi, lagunya keluar dengan nada dasar yang sama, not nyanyian yang sama, dan durasi yang sama: dalam uji kami, not cocok 93–99 %.",
        "sources": [
          "Dari sebuah lagu: berkas dari disk atau lagu dari pustaka (stem vokal juga bisa); SheetSage2 menuliskan melodi dan akornya. Lagu dengan vokal yang jelas paling bagus.",
          "Impor MIDI — suara tertinggi menjadi melodi, kanal lain menjadi iringan dan akor, dan nada dasar ditemukan otomatis. Simpan melodi vokal di trek tersendiri.",
          "Piano — pilih durasi dan tekan tuts (di bawah, di kiri roll, atau pada keyboard MIDI): not saling menyambung.",
          "Dari sebuah lagu jadi: Ke MIDI di menu sebuah varian, atau tab Stem dan not di pustaka, lalu Ke partitur YuE2. Vokal menjadi melodi, bass dan sisanya menjadi iringan."
        ]
      }
    }
  },
  "score": {
    "empty": {
      "fromLibrary": "Dari pustaka"
    }
  },
  "library": {
    "pickTitle": "Lagu dari pustaka",
    "pick": "Pilih"
  },
  "create": {
    "menu": {
      "resingMelody": "Ubah melodi, nyanyikan lagi",
      "resingStyle": "Not sama, gaya lain",
      "noNotes": "Varian ini tidak punya not"
    },
    "resing": {
      "banner": "Not varian {n} terbuka, lirik dan gayanya kembali ke formulir",
      "action": "Nyanyikan lagi",
      "cancel": "Batal",
      "styleLine": "Not dan lirik varian {n} ada di formulir, ketik gaya baru"
    }
  }
}
