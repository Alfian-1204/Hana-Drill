/* Hana Drill — materi1.js
   Data bacaan terstruktur Lesson 1 (mengikuti pola catatan Notion). */
window.HANA = window.HANA || {};
HANA.GUIDE = HANA.GUIDE || {};

HANA.GUIDE[1] = [
  {
    id: "m1-1",
    title: "Materi 1 · Perkenalan & Menanyakan Nama",
    subtitle: "れい 1 — はじめまして",
    situation: "Alfian bertemu Sarah untuk pertama kalinya. Alfian memperkenalkan diri, Sarah kemudian menanyakan nama, dan Alfian menjawab pertanyaan tersebut.",
    kaiwa: [
      {
        speaker: "Alfian",
        role: "MEMPERKENALKAN DIRI",
        side: "a",
        jp: "はじめまして、わたしはアルフィアンです。よろしくおねがいします。",
        romaji: "Hajimemashite, watashi wa Arufian desu. Yoroshiku onegaishimasu.",
        id: "Perkenalkan, saya Alfian. Mohon bantuannya."
      },
      {
        speaker: "Sarah",
        role: "MENANYAKAN NAMA",
        side: "b",
        jp: "あのう、すみません。おなまえは？",
        romaji: "Anou, sumimasen. Onamae wa?",
        id: "Anu, permisi. Siapa nama Anda?"
      },
      {
        speaker: "Alfian",
        role: "MENJAWAB NAMA",
        side: "a",
        jp: "ワンです。",
        romaji: "Wan desu.",
        id: "(Saya) Wan."
      }
    ],
    sections: [
      {
        code: "02 — MENANYAKAN",
        kotobaNote: "Kosakata dalam pertanyaan untuk menanyakan nama.",
        kotoba: [
          ["あのう", "Anou", "Anu; pembuka halus sebelum berbicara"],
          ["すみません", "Sumimasen", "Maaf / permisi"],
          ["お", "O", "Awalan sopan"],
          ["なまえ", "Namae", "Nama"],
          ["は", "Wa (ditulis ha)", "Penanda topik"]
        ],
        bunpou: {
          pattern: "あのう、すみません。おなまえは？",
          desc: "Digunakan untuk membuka percakapan dengan halus, kemudian menanyakan nama lawan bicara secara sopan.",
          exampleJp: "おなまえは？",
          exampleId: "Siapa nama Anda?",
          breakdown: [
            "あのう (anou) = ungkapan pembuka halus seperti \"anu\".",
            "すみません (sumimasen) = \"permisi/maaf\", untuk menarik perhatian dengan sopan.",
            "お (o) = awalan sopan pada なまえ.",
            "なまえ (namae) = nama.",
            "は (wa) = penanda topik; ditulis は tetapi dibaca wa ketika menjadi partikel."
          ]
        }
      },
      {
        code: "03 — MENJAWAB",
        kotobaNote: "Kosakata dalam jawaban nama.",
        kotoba: [
          ["ワン", "Wan", "Contoh nama asing yang ditulis dengan Katakana"],
          ["です", "Desu", "Mengakhiri pernyataan secara sopan"]
        ],
        bunpou: {
          pattern: "[Nama] + です。",
          desc: "Digunakan untuk menyebutkan nama sendiri secara singkat dan sopan.",
          exampleJp: "ワンです。",
          exampleId: "(Saya) Wan.",
          breakdown: [
            "ワン (Wan) = contoh nama asing yang ditulis menggunakan Katakana.",
            "です (desu) = penutup pernyataan yang memberi nuansa sopan.",
            "Nama dapat langsung diikuti です tanpa harus selalu mengucapkan わたしは.",
            "Jika ingin menyebutkan subjek secara lengkap, gunakan わたしは [Nama] です。"
          ]
        }
      }
    ],
    coreKotoba: [
      ["1", "はじめまして", "Hajimemashite", "Perkenalkan (salam saat pertama kali bertemu)"],
      ["2", "わたし", "Watashi", "Saya"],
      ["3", "アルフィアン", "Arufian", "Nama Alfian (ditulis dengan Katakana)"],
      ["4", "よろしくおねがいします", "Yoroshiku onegaishimasu", "Mohon bantuannya (ungkapan penutup perkenalan)"],
      ["5", "あのう", "Anou", "Anu; pembuka halus sebelum berbicara"],
      ["6", "すみません", "Sumimasen", "Maaf / permisi"],
      ["7", "おなまえ", "Onamae", "Nama (bentuk sopan dari なまえ)"],
      ["8", "ワン", "Wan", "Contoh nama asing (ditulis dengan Katakana)"],
      ["9", "です", "Desu", "Penutup kalimat sopan"]
    ],
    notes: [
      "Nama asing seperti アルフィアン dan ワン ditulis menggunakan Katakana.",
      "は ditulis ha, tetapi dibaca wa saat berfungsi sebagai partikel topik.",
      "Jangan lupa menyertakan です di akhir pernyataan agar terdengar sopan.",
      "おなまえは？ sudah menjadi pertanyaan ringkas dan sopan; あのう、すみません dapat ditambahkan sebagai pembuka yang lebih halus."
    ],
    summaryTable: [
      ["Memulai perkenalan", "はじめまして", "Perkenalkan"],
      ["Memperkenalkan diri", "わたしは [Nama] です。", "Saya [Nama]"],
      ["Menutup perkenalan", "よろしくおねがいします", "Mohon bantuannya"],
      ["Membuka pertanyaan", "あのう、すみません", "Anu, permisi"],
      ["Menanyakan nama", "おなまえは？", "Siapa nama Anda?"],
      ["Menjawab nama", "[Nama] です。", "(Saya) [Nama]"]
    ],
    takeaways: [
      "わたしは [Nama] です。 = Saya [Nama].",
      "おなまえは？ = Siapa nama Anda?",
      "[Nama] です。 = (Saya) [Nama].",
      "です membuat pernyataan terdengar sopan."
    ]
  },
  {
    id: "l1-2-materi-1",
    title: "Menyebutkan Kewarganegaraan",
    subtitle: "はじめまして — POINT 1 & かいわ 1",
    situation: "Memperkenalkan nama dan kewarganegaraan saat pertama kali bertemu orang baru di sekolah atau lingkungan baru.",
    kaiwa: [
      {
        speaker: "ダニエル",
        role: "Lawan bicara",
        side: "a",
        jp: "はじめまして。ダニエルです。オーストラリアじんです。よろしくおねがいします。",
        romaji: "Hajimemashite. Danieru desu. Oosutoraria jin desu. Yoroshiku onegaishimasu.",
        id: "Salam kenal. Saya Daniel. Saya orang Australia. Mohon bantuannya / senang berkenalan."
      },
      {
        speaker: "ワン",
        role: "Lawan bicara",
        side: "b",
        jp: "ちゅうごくじんです。よろしくおねがいします。",
        romaji: "Chuugoku jin desu. Yoroshiku onegaishimasu.",
        id: "Saya orang Tiongkok/Cina. Mohon bantuannya / senang berkenalan."
      }
    ],
    sections: [
      {
        code: "SEC-1",
        kotobaNote: "Nama negara dan akhiran ~じん (~jin) untuk menyatakan orang/warga negara.",
        kotoba: [
          ["にほん", "Nihon", "Jepang"],
          ["アメリカ", "Amerika", "Amerika Serikat"],
          ["イタリア", "Itaria", "Italia"],
          ["オーストラリア", "Oosutoraria", "Australia"],
          ["かんこく", "Kankoku", "Korea"],
          ["ちゅうごく", "Chuugoku", "Tiongkok / Cina"],
          ["タイ", "Tai", "Thailand"],
          ["ロシア", "Roshia", "Rusia"],
          ["ブラジル", "Burajiru", "Brasil"],
          ["インドネシア", "Indoneshia", "Indonesia"],
          ["〜じん", "~jin", "orang / warga negara ~"]
        ],
        bunpou: {
          pattern: "[Negara] + じん + です",
          desc: "Menyatakan kewarganegaraan atau asal warga negara seseorang secara sopan.",
          exampleJp: "ちゅうごくじんです。",
          exampleId: "Saya orang Tiongkok/Cina.",
          breakdown: [
            "ちゅうごく (Chuugoku): nama negara (Tiongkok/Cina)",
            "じん (jin): orang / warga negara",
            "です (desu): penutup kalimat sopan (kopula)"
          ]
        }
      }
    ],
    coreKotoba: [
      [1, "にほん", "Nihon", "Jepang"],
      [2, "アメリカ", "Amerika", "Amerika"],
      [3, "イタリア", "Itaria", "Italia"],
      [4, "オーストラリア", "Oosutoraria", "Australia"],
      [5, "かんこく", "Kankoku", "Korea"],
      [6, "ちゅうごく", "Chuugoku", "Cina / Tiongkok"],
      [7, "タイ", "Tai", "Thailand"],
      [8, "ロシア", "Roshia", "Rusia"],
      [9, "〜じん", "~jin", "orang / warga negara"],
      [10, "ブラジル", "Burajiru", "Brasil"],
      [11, "インドネシア", "Indoneshia", "Indonesia"]
    ],
    notes: [
      "Akhiran じん ditempelkan langsung setelah nama negara tanpa spasi saat menulis dalam kana (contoh: ちゅうごくじん, オーストラリアじん).",
      "Dalam perkenalan awal, ungkapan はじめまして (hajimemashite) digunakan di awal dan よろしくおねがいします (yoroshiku onegaishimasu) di akhir."
    ],
    summaryTable: [
      ["Menyebutkan warga negara", "[Negara] + じんです", "Saya adalah orang [Negara]"],
      ["Salam perkenalan awal", "はじめまして", "Salam kenal / pertama kali bertemu"],
      ["Penutup perkenalan", "よろしくおねがいします", "Mohon bantuannya / senang berkenalan"]
    ],
    takeaways: [
      "Gunakan pola [Negara] + じんです untuk menyatakan kewarganegaraan.",
      "Kenali kosakata nama negara umum seperti にほん, アメリカ, かんこく, ちゅうごく, タイ, ロシア, dan オーストラリア."
    ]
  },
  {
    id: "l1-2-materi-2",
    title: "Menanyakan Negara Asal",
    subtitle: "はじめまして — POINT 2 & かいわ 2",
    situation: "Menanyakan dan menjawab asal negara lawan bicara dalam percakapan perkenalan.",
    kaiwa: [
      {
        speaker: "パク",
        role: "Pembicara A",
        side: "a",
        jp: "はじめまして。パクです。よろしくおねがいします。",
        romaji: "Hajimemashite. Paku desu. Yoroshiku onegaishimasu.",
        id: "Salam kenal. Saya Park. Mohon bantuannya."
      },
      {
        speaker: "ダニエル",
        role: "Pembicara B",
        side: "b",
        jp: "パクさん、おくにはどちらですか。",
        romaji: "Paku-san, okuni wa dochira desuka.",
        id: "Park-san, berasal dari negara mana?"
      },
      {
        speaker: "パク",
        role: "Pembicara A",
        side: "a",
        jp: "かんこくです。",
        romaji: "Kankoku desu.",
        id: "Dari Korea."
      },
      {
        speaker: "ダニエル",
        role: "Pembicara B",
        side: "b",
        jp: "そうですか。",
        romaji: "Sou desu ka.",
        id: "Begitu ya / oh, begitu."
      }
    ],
    sections: [
      {
        code: "SEC-2",
        kotobaNote: "Kosakata inti untuk bertanya asal negara dan merespons informasi.",
        kotoba: [
          ["くに / おくに", "kuni / okuni", "negara (bentuk sopan/hormat: okuni)"],
          ["どちら", "dochira", "mana / arah mana (bentuk sopan dari どこ)"],
          ["そうですか", "sou desu ka", "begitu ya / oh, begitu"],
          ["〜さん", "~san", "panggilan sopan kepada orang lain"]
        ],
        bunpou: {
          pattern: "おくには どちらですか",
          desc: "Ungkapan sopan untuk menanyakan negara asal lawan bicara.",
          exampleJp: "おくにはどちらですか。",
          exampleId: "Berasal dari negara mana?",
          breakdown: [
            "おくに (okuni): negara (dengan awalan sopan お)",
            "は (wa): partikel penanda topik (ditulis は, dibaca wa)",
            "どちら (dochira): kata tanya sopan untuk menanyakan mana/arah",
            "ですか (desuka): penutup kalimat tanya sopan (partikel か menandakan pertanyaan)"
          ]
        }
      }
    ],
    coreKotoba: [
      [1, "くに", "kuni", "negara"],
      [2, "おくに", "okuni", "negara (bentuk sopan)"],
      [3, "どちら", "dochira", "mana (bentuk sopan)"],
      [4, "そうですか", "sou desu ka", "begitu ya"]
    ],
    notes: [
      "Hiragana は dibaca \"wa\" ketika berfungsi sebagai partikel penanda topik dalam kalimat.",
      "Hiragana か di akhir kalimat berfungsi sebagai penanda kalimat tanya (seperti tanda tanya).",
      "Jawaban atas おくには どちらですか dapat berupa nama negara saja diikuti です (contoh: オーストラリアです / かんこくです)."
    ],
    summaryTable: [
      ["Bertanya negara asal (sopan)", "おくには どちらですか", "Berasal dari negara mana?"],
      ["Menjawab negara asal", "[Negara] です", "Dari / [Negara]"],
      ["Merespons informasi baru", "そうですか", "Begitu ya / oh, begitu"]
    ],
    takeaways: [
      "Ingat aturan baca: partikel は dibaca \"wa\" dan partikel か di akhir kalimat menandakan pertanyaan.",
      "Gunakan おくに dan どちら untuk bertanya asal negara secara sopan kepada kenalan baru."
    ]
  },
  {
    id: "l1-3-materi-1",
    title: "Menanyakan dan Menyebutkan Pekerjaan",
    subtitle: "はじめまして — だい1か(3) POINT 1 & かいわ",
    situation: "Bertanya dan menjawab tentang pekerjaan saat berkenalan atau mengobrol dengan kenalan baru.",
    kaiwa: [
      {
        speaker: "Pembicara A",
        role: "Penanya / lawan bicara",
        side: "a",
        jp: "あのう、やまぐちさん、おしごとは？",
        romaji: "Anou, Yamaguchi-san, oshigoto wa?",
        id: "Permisi, Yamaguchi-san, pekerjaannya apa?"
      },
      {
        speaker: "Pembicara B",
        role: "Penjawab / lawan bicara",
        side: "b",
        jp: "わたしはがくせいです。",
        romaji: "Watashi wa gakusei desu.",
        id: "Saya adalah siswa/mahasiswa."
      },
      {
        speaker: "Pembicara A",
        role: "Penanya / lawan bicara",
        side: "a",
        jp: "そうですか。わたしはかいしゃいんです。",
        romaji: "Sou desu ka. Watashi wa kaishain desu.",
        id: "Begitu ya. Saya adalah karyawan perusahaan."
      }
    ],
    sections: [
      {
        code: "SEC-1",
        kotobaNote: "Kosakata pekerjaan, sebutan sopan, dan ungkapan respons.",
        kotoba: [
          ["〈お〉しごと", "(o)shigoto", "pekerjaan (bentuk sopan: oshigoto)"],
          ["がくせい", "gakusei", "siswa / mahasiswa"],
          ["せんせい", "sensei", "guru / pengajar"],
          ["きょうし", "kyoushi", "guru / pengajar (istilah profesi)"],
          ["かいしゃいん", "kaishain", "karyawan perusahaan"],
          ["しゃいん", "shain", "karyawan / staf perusahaan"],
          ["〜さん", "~san", "panggilan sopan kepada orang lain"]
        ],
        bunpou: {
          pattern: "[Subjek] は [Pekerjaan] です / おしごとは？",
          desc: "Menyatakan pekerjaan secara sopan menggunakan pola [Subjek] は [Pekerjaan] です, serta menanyakan pekerjaan secara singkat dengan おしごとは？ atau secara formal lengkap dengan おしごとは なんですか？.",
          exampleJp: "わたしはかいしゃいんです。",
          exampleId: "Saya adalah karyawan perusahaan.",
          breakdown: [
            "わたし (watashi): saya (subjek)",
            "は (wa): partikel penanda topik (ditulis は, dibaca wa)",
            "かいしゃいん (kaishain): karyawan perusahaan",
            "です (desu): penutup kalimat sopan"
          ]
        }
      }
    ],
    coreKotoba: [
      [1, "〈お〉しごと", "(o)shigoto", "pekerjaan"],
      [2, "がくせい", "gakusei", "siswa / mahasiswa"],
      [3, "せんせい", "sensei", "guru"],
      [4, "きょうし", "kyoushi", "guru / pengajar"],
      [5, "かいしゃいん", "kaishain", "karyawan perusahaan"],
      [6, "しゃいん", "shain", "karyawan / staf"],
      [7, "〜さん", "~san", "panggilan sopan"]
    ],
    notes: [
      "Bentuk singkat menanyakan pekerjaan adalah おしごとは？ (oshigoto wa?), sedangkan bentuk formal lengkapnya adalah おしごとは なんですか？ (oshigoto wa nan desuka?).",
      "Perhatikan intonasi saat mengatakan そうですか (sou desu ka): intonasi naik menunjukkan pertanyaan/keraguan, sedangkan intonasi turun menunjukkan penerimaan informasi (\"begitu ya\")."
    ],
    summaryTable: [
      ["Bertanya pekerjaan (singkat)", "おしごとは？", "Pekerjaannya (apa)?"],
      ["Bertanya pekerjaan (formal lengkap)", "おしごとは なんですか？", "Apakah pekerjaan Anda?"],
      ["Menyatakan pekerjaan", "[Subjek] は [Pekerjaan] です", "Saya / [Subjek] adalah [Pekerjaan]"]
    ],
    takeaways: [
      "Gunakan pola わたしは [Pekerjaan] です untuk menyebutkan profesi atau status seperti がくせい, せんせい/きょうし, atau かいしゃいん.",
      "Sesuaikan intonasi そうですか sesuai konteks apakah sedang memastikan/bertanya atau sekadar merespons informasi."
    ]
  },
  {
    id: "l1-4-materi-1",
    title: "Kalimat Negatif dan Konfirmasi Ya/Tidak",
    subtitle: "はじめまして — だい1か(4) POINT 1 & かいわ",
    situation: "Mengonfirmasi pekerjaan atau status seseorang dan menyatakan kalimat negatif (bukan) dalam percakapan sopan.",
    kaiwa: [
      {
        speaker: "Pembicara A",
        role: "Penanya",
        side: "a",
        jp: "メアリーさん、メアリーさんはかいしゃいんですか。",
        romaji: "Mearii-san, Mearii-san wa kaishain desu ka.",
        id: "Mary-san, apakah Mary-san karyawan perusahaan?"
      },
      {
        speaker: "Pembicara B",
        role: "Penjawab (ya)",
        side: "b",
        jp: "はい、かいしゃいんです。",
        romaji: "Hai, kaishain desu.",
        id: "Ya, karyawan perusahaan."
      },
      {
        speaker: "Pembicara A",
        role: "Penanya",
        side: "a",
        jp: "パクさんはかいしゃいんですか。",
        romaji: "Paku-san wa kaishain desu ka.",
        id: "Apakah Park-san karyawan perusahaan?"
      },
      {
        speaker: "Pembicara B",
        role: "Penjawab (tidak)",
        side: "b",
        jp: "いいえ、わたしはかいしゃいんじゃありません。がくせいです。",
        romaji: "Iie, watashi wa kaishain ja arimasen. Gakusei desu.",
        id: "Tidak, saya bukan karyawan perusahaan. Saya siswa/mahasiswa."
      }
    ],
    sections: [
      {
        code: "SEC-1",
        kotobaNote: "Kata respons konfirmasi ya/tidak dan bentuk negatif sopan.",
        kotoba: [
          ["はい", "hai", "ya"],
          ["いいえ", "iie", "tidak"],
          ["〜じゃありません", "~ja arimasen", "bukan ~ (bentuk negatif sopan)"]
        ],
        bunpou: {
          pattern: "[Subjek] は [Nomina] じゃありません",
          desc: "Menyatakan kalimat nomina bentuk negatif sopan (bukan ...) untuk menyangkal pekerjaan, status, atau identitas.",
          exampleJp: "わたしはかいしゃいんじゃありません。",
          exampleId: "Saya bukan karyawan perusahaan.",
          breakdown: [
            "わたし (watashi): saya (subjek)",
            "は (wa): partikel penanda topik",
            "かいしゃいん (kaishain): nomina / pekerjaan (karyawan perusahaan)",
            "じゃありません (ja arimasen): bentuk negatif sopan (bukan)"
          ]
        }
      }
    ],
    coreKotoba: [
      [1, "はい", "hai", "ya"],
      [2, "いいえ", "iie", "tidak"],
      [3, "〜じゃありません", "~ja arimasen", "bukan"]
    ],
    notes: [
      "Bandingkan bentuk positif [Subjek] は [Nomina] です (contoh: わたしはがくせいです) dengan bentuk negatif [Subjek] は [Nomina] じゃありません (contoh: わたしはがくせいじゃありません).",
      "Struktur dasar kalimat dalam bahasa Jepang umumnya berpola SOP (Subjek – Objek/Pelengkap – Predikat), sedangkan bahasa Indonesia berpola SPO (Subjek – Predikat – Objek)."
    ],
    summaryTable: [
      ["Kalimat positif sopan", "[Subjek] は [Nomina] です", "Saya / [Subjek] adalah [Nomina]"],
      ["Kalimat negatif sopan", "[Subjek] は [Nomina] じゃありません", "Saya / [Subjek] bukan [Nomina]"],
      ["Jawaban setuju / tidak", "はい、〜です / いいえ、〜じゃありません", "Ya, ~ / Tidak, bukan ~"]
    ],
    takeaways: [
      "Gunakan じゃありません di akhir kalimat nomina untuk menyatakan penyangkalan secara sopan.",
      "Gunakan はい untuk membenarkan dan いいえ untuk menyangkal saat menjawab pertanyaan konfirmasi."
    ]
  },
  {
    id: "l1-5-materi-1",
    title: "Menyatakan Afiliasi Institusi dengan Partikel の (no)",
    subtitle: "はじめまして — だい1か(5) POINT 1 & かいわ",
    situation: "Menyebutkan asal sekolah, universitas, atau perusahaan seseorang dengan menghubungkan dua nomina menggunakan partikel の (no).",
    kaiwa: [
      {
        speaker: "Pembicara A",
        role: "Penanya",
        side: "a",
        jp: "Bさんはかいしゃいんですか。",
        romaji: "B-san wa kaishain desu ka.",
        id: "Apakah B-san karyawan perusahaan?"
      },
      {
        speaker: "Pembicara B",
        role: "Penjawab",
        side: "b",
        jp: "いいえ、かいしゃいんじゃありません。がくせいです。ふじみだいがくのがくせいです。",
        romaji: "Iie, kaishain ja arimasen. Gakusei desu. Fujimi Daigaku no gakusei desu.",
        id: "Tidak, bukan karyawan perusahaan. Saya siswa/mahasiswa. Saya mahasiswa Universitas Fujimi."
      }
    ],
    sections: [
      {
        code: "SEC-1",
        kotobaNote: "Kosakata jenis institusi pendidikan dan partikel penghubung nomina の.",
        kotoba: [
          ["こうこう", "koukou", "SMA / sekolah menengah atas"],
          ["だいがく", "daigaku", "universitas / perguruan tinggi"],
          ["にほんごがっこう", "nihongo gakkou", "sekolah bahasa Jepang"],
          ["の", "no", "partikel penghubung nomina (kepunyaan / afiliasi / asal)"]
        ],
        bunpou: {
          pattern: "[Nomina 1] の [Nomina 2] です",
          desc: "Menghubungkan dua nomina untuk menyatakan afiliasi, asal institusi, atau kepemilikan. Dalam bahasa Jepang, urutan frasanya umumnya Menerangkan – Diterangkan (MD), kebalikan dari struktur DM pada bahasa Indonesia.",
          exampleJp: "わたしはあおぞらにほんごがっこうのがくせいです。",
          exampleId: "Saya adalah siswa/murid Sekolah Bahasa Jepang Aozora.",
          breakdown: [
            "あおぞらにほんごがっこう (Aozora Nihongo Gakkou): nama institusi / sekolah bahasa Jepang (Nomina 1)",
            "の (no): partikel penghubung antar-nomina",
            "がくせい (gakusei): siswa / murid (Nomina 2)",
            "です (desu): penutup kalimat sopan"
          ]
        }
      }
    ],
    coreKotoba: [
      [1, "こうこう", "koukou", "SMA / sekolah menengah atas"],
      [2, "だいがく", "daigaku", "universitas"],
      [3, "にほんごがっこう", "nihongo gakkou", "sekolah bahasa Jepang"],
      [4, "の", "no", "partikel penghubung nomina"]
    ],
    notes: [
      "Partikel の (no) menghubungkan dua kata benda, misalnya にほんごがっこうのがくせい (murid sekolah bahasa Jepang) atau ふじみだいがくのがくせい (mahasiswa Universitas Fujimi).",
      "Saat menyusun frasa dengan partikel の, ubah urutan DM (Diterangkan – Menerangkan) dalam bahasa Indonesia menjadi MD (Menerangkan – Diterangkan) dalam bahasa Jepang, seperti \"murid (D) sekolah bahasa Jepang (M)\" menjadi \"にほんごがっこう (M) の がくせい (D)\"."
    ],
    summaryTable: [
      ["Menyatakan afiliasi / asal", "[Institusi / Organisasi] の [Status / Peran]", "Anggota / siswa / staf dari [Institusi]"],
      ["Contoh sekolah bahasa", "にほんごがっこうのがくせい", "Murid / siswa sekolah bahasa Jepang"],
      ["Contoh universitas", "ふじみだいがくのがくせい", "Mahasiswa Universitas Fujimi"]
    ],
    takeaways: [
      "Gunakan pola [Nomina 1] の [Nomina 2] untuk mengaitkan institusi atau organisasi dengan peran/status seseorang.",
      "Ingat urutan MD (Menerangkan – Diterangkan) saat menerjemahkan frasa berpartikel の ke dalam bahasa Jepang."
    ]
  },
  {
    id: "l1-6-materi-1",
    title: "Menyebutkan Usia dan Perkenalan Diri Lengkap",
    subtitle: "はじめまして — だい1か(6) POINT 1 & かいわ",
    situation: "Memperkenalkan diri secara lengkap (nama, kewarganegaraan, afiliasi sekolah/institusi, dan usia) saat pesta penyambutan di asrama atau pertemuan awal.",
    kaiwa: [
      {
        speaker: "Pembicara A",
        role: "Orang yang memperkenalkan diri",
        side: "a",
        jp: "はじめまして。わたしはパクです。かんこくじんです。あおぞらにほんごがっこうのがくせいです。26さいです。よろしくおねがいします。",
        romaji: "Hajimemashite. Watashi wa Paku desu. Kankokujin desu. Aozora Nihongo Gakkou no gakusei desu. Nijuurokusai desu. Yoroshiku onegaishimasu.",
        id: "Salam kenal. Saya Park. Saya orang Korea. Saya siswa Sekolah Bahasa Jepang Aozora. Saya berusia 26 tahun. Mohon bantuannya / senang berkenalan."
      }
    ],
    sections: [
      {
        code: "SEC-1",
        kotobaNote: "Penyebutan usia dengan akhiran ~さい (~sai) serta kosakata ulasan perkenalan diri.",
        kotoba: [
          ["〜さい", "~sai", "usia ~ tahun"],
          ["いっさい", "issai", "1 tahun"],
          ["にさい", "nisai", "2 tahun"],
          ["さんさい", "sansai", "3 tahun"],
          ["よんさい", "yonsai", "4 tahun"],
          ["ごさい", "gosai", "5 tahun"],
          ["ろくさい", "rokusai", "6 tahun"],
          ["ななさい", "nanasai", "7 tahun"],
          ["はっさい", "hassai", "8 tahun"],
          ["きゅうさい", "kyuusai", "9 tahun"],
          ["じゅっさい", "jussai", "10 tahun"],
          ["はたち", "hatachi", "20 tahun (bentuk khusus)"]
        ],
        bunpou: {
          pattern: "[Subjek] は [Angka] + さい です",
          desc: "Menyatakan usia seseorang secara sopan dengan menambahkan akhiran satuan usia さい (sai) di belakang angka.",
          exampleJp: "わたしは26さいです。",
          exampleId: "Saya berusia 26 tahun.",
          breakdown: [
            "わたし (watashi): saya (subjek)",
            "は (wa): partikel penanda topik",
            "26 (nijuuroku): angka usia (dua puluh enam)",
            "さい (sai): satuan usia (tahun)",
            "です (desu): penutup kalimat sopan"
          ]
        }
      }
    ],
    coreKotoba: [
      [1, "〜さい", "~sai", "usia ~ tahun"],
      [2, "いっさい", "issai", "1 tahun"],
      [3, "はっさい", "hassai", "8 tahun"],
      [4, "じゅっさい", "jussai", "10 tahun"],
      [5, "はたち", "hatachi", "20 tahun (khusus)"],
      [6, "じこしょうかい", "jikoshoukai", "perkenalan diri"]
    ],
    notes: [
      "Terdapat perubahan bunyi khusus ketika angka bertemu akhiran さい: 1 tahun menjadi いっさい (issai, bukan ichisai), 8 tahun menjadi はっさい (hassai, bukan hachisai), dan 10 tahun menjadi じゅっさい (jussai, bukan juusai). Pola ini juga berlaku pada angka puluhan berakhiran 1, 8, dan 0 (seperti 11, 18, 20, 30).",
      "Untuk usia 20 tahun, dalam percakapan sehari-hari umumnya digunakan bentuk khusus はたち (hatachi), selain にじゅっさい (nijussai).",
      "Perkenalan diri lengkap dapat disusun berurutan: はじめまして → わたしは [Nama] です → [Negara] じんです → [Institusi] の [Status] です → [Usia] さいです → よろしくおねがいします。"
    ],
    summaryTable: [
      ["Menyatakan usia", "[Subjek] は [Angka] さいです", "Saya / [Subjek] berusia [Angka] tahun"],
      ["Pelafalan usia khusus (1, 8, 10)", "いっさい / はっさい / じゅっさい", "1 tahun / 8 tahun / 10 tahun"],
      ["Urutan perkenalan lengkap", "はじめまして + Nama + Warga Negara + Institusi + Usia + よろしくおねがいします", "Salam kenal, nama, asal negara, sekolah/pekerjaan, usia, dan salam penutup"]
    ],
    takeaways: [
      "Gunakan akhiran さい (sai) setelah angka untuk menyebutkan usia, dan perhatikan perubahan bunyi khusus pada angka 1, 8, dan 10.",
      "Gabungkan seluruh pola Bab 1 (nama, kewarganegaraan, afiliasi institusi, dan usia) untuk menyusun perkenalan diri yang utuh."
    ]
  },
  {
    id: "l1-7-materi-1",
    title: "Menanyakan dan Menyebutkan Tanggal Lahir serta Kalender",
    subtitle: "はじめまして — だい1か(7) POINT 1, POINT 2 & かいわ",
    situation: "Mengobrol dengan penghuni asrama saat acara penyambutan untuk menanyakan dan menyebutkan tanggal ulang tahun serta membaca tanggal kalender.",
    kaiwa: [
      {
        speaker: "Pembicara A",
        role: "Penanya",
        side: "a",
        jp: "カルロスさん、たんじょうびはいつですか。",
        romaji: "Karurosu-san, tanjoubi wa itsu desu ka.",
        id: "Carlos-san, ulang tahunnya kapan?"
      },
      {
        speaker: "Pembicara B",
        role: "Penjawab",
        side: "b",
        jp: "3がつ21にちです。パクさんは？",
        romaji: "San-gatsu nijuui-ichi-nichi desu. Paku-san wa?",
        id: "Tanggal 21 Maret. Kalau Park-san?"
      },
      {
        speaker: "Pembicara A",
        role: "Penjawab balik",
        side: "a",
        jp: "10がつ4かです。",
        romaji: "Juu-gatsu yokka desu.",
        id: "Tanggal 4 Oktober."
      }
    ],
    sections: [
      {
        code: "SEC-1",
        kotobaNote: "Kosakata hari ulang tahun, kata tanya waktu, satuan bulan/tanggal, dan penyebutan tanggal khusus.",
        kotoba: [
          ["たんじょうび", "tanjoubi", "hari ulang tahun"],
          ["いつ", "itsu", "kapan"],
          ["〜がつ", "~gatsu", "bulan ke-~ (nama bulan)"],
          ["〜にち / 〜か", "~nichi / ~ka", "tanggal / hari ke-~"],
          ["ついたち", "tsuitachi", "tanggal 1 (bentuk khusus)"],
          ["ふつか", "futsuka", "tanggal 2 (bentuk khusus)"],
          ["みっか", "mikka", "tanggal 3 (bentuk khusus)"],
          ["よっか", "yokka", "tanggal 4 (bentuk khusus)"],
          ["いつか", "itsuka", "tanggal 5 (bentuk khusus)"],
          ["むいか", "muika", "tanggal 6 (bentuk khusus)"],
          ["なのか", "nanoka", "tanggal 7 (bentuk khusus)"],
          ["ようか", "youka", "tanggal 8 (bentuk khusus)"],
          ["ここのか", "kokonoka", "tanggal 9 (bentuk khusus)"],
          ["とおか", "tooka", "tanggal 10 (bentuk khusus)"],
          ["はつか", "hatsuka", "tanggal 20 (bentuk khusus)"]
        ],
        bunpou: {
          pattern: "[Subjek] は いつですか / [Bulan]がつ [Tanggal]にち(か) です",
          desc: "Menggunakan いつ (itsu) untuk menanyakan waktu/tanggal, dan menyebutkan tanggal kalender dengan urutan [Bulan] + がつ diikuti [Tanggal] + にち (atau bentuk khusus ~か/ついたち/はつか) + です.",
          exampleJp: "わたしのたんじょうびは 10がつ4かです。",
          exampleId: "Ulang tahun saya tanggal 4 Oktober.",
          breakdown: [
            "たんじょうび (tanjoubi): hari ulang tahun",
            "は (wa): partikel penanda topik",
            "いつ (itsu): kapan (kata tanya waktu)",
            "10がつ (juu-gatsu): bulan Oktober (bulan ke-10)",
            "4か (yokka): tanggal 4 (pelafalan khusus)",
            "です (desu): penutup kalimat sopan"
          ]
        }
      }
    ],
    coreKotoba: [
      [1, "たんじょうび", "tanjoubi", "hari ulang tahun"],
      [2, "いつ", "itsu", "kapan"],
      [3, "〜がつ", "~gatsu", "bulan ke-~"],
      [4, "〜にち / 〜か", "~nichi / ~ka", "tanggal"],
      [5, "ついたち", "tsuitachi", "tanggal 1"],
      [6, "よっか", "yokka", "tanggal 4"],
      [7, "とおか", "tooka", "tanggal 10"],
      [8, "はつか", "hatsuka", "tanggal 20"]
    ],
    notes: [
      "Pembacaan tanggal dalam kalender Jepang memiliki bentuk khusus untuk tanggal 1–10 dan tanggal 20: ついたち (1), ふつか (2), みっか (3), よっか (4), いつか (5), むいか (6), なのか (7), ようか (8), ここのか (9), とおか (10), dan はつか (20).",
      "Tanggal lainnya umumnya dibaca dengan [Angka] + にち (nichi), seperti 13にち (juusan-nichi) dan 21にち (nijuuichi-nichi).",
      "Sertakan です (desu) di akhir kalimat sebagai penanda ragam bahasa sopan."
    ],
    summaryTable: [
      ["Menanyakan kapan / tanggal", "[Topik] は いつですか", "[Topik] kapan / tanggal berapa?"],
      ["Menyebutkan bulan & tanggal", "[Bulan]がつ [Tanggal]にち/か です", "Tanggal [Tanggal] bulan [Bulan]"],
      ["Tanggal 1 / 4 / 20", "ついたち / よっか / はつか", "Tanggal 1 / tanggal 4 / tanggal 20"]
    ],
    takeaways: [
      "Gunakan kata tanya いつ (itsu) untuk menanyakan hari ulang tahun atau waktu/tanggal.",
      "Susun tanggal dengan urutan [Bulan]がつ + [Tanggal]にち/か + です, dan perhatikan bacaan khusus tanggal 1–10 serta 20."
    ]
  },
  {
    id: "l1-9-materi-1",
    title: "Menanyakan dan Menyebutkan Hobi",
    subtitle: "はじめまして — だい1か(9) POINT 1 & かいわ",
    situation: "Mengobrol dengan teman sekelas di ruang kelas untuk menanyakan dan menyebutkan hobi masing-masing.",
    kaiwa: [
      {
        speaker: "Pembicara A",
        role: "Penanya",
        side: "a",
        jp: "Bさんのしゅみはなんですか。",
        romaji: "B-san no shumi wa nan desu ka.",
        id: "Apa hobi B-san?"
      },
      {
        speaker: "Pembicara B",
        role: "Penjawab",
        side: "b",
        jp: "サッカーです。",
        romaji: "Sakkaa desu.",
        id: "Sepak bola."
      },
      {
        speaker: "Pembicara A",
        role: "Penanya / perespons",
        side: "a",
        jp: "そうですか。",
        romaji: "Sou desu ka.",
        id: "Begitu ya."
      }
    ],
    sections: [
      {
        code: "SEC-1",
        kotobaNote: "Kosakata hobi, aktivitas kegemaran, dan kata tanya apa (なん).",
        kotoba: [
          ["しゅみ", "shumi", "hobi / kegemaran"],
          ["スポーツ", "supootsu", "olahraga"],
          ["サッカー", "sakkaa", "sepak bola"],
          ["テニス", "tenisu", "tenis"],
          ["すいえい", "suiei", "renang / berenang"],
          ["えいが", "eiga", "film"],
          ["おんがく", "ongaku", "musik"],
          ["どくしょ", "dokusho", "membaca buku"],
          ["りょこう", "ryokou", "perjalanan / wisata / jalan-jalan"],
          ["りょうり", "ryouri", "memasak / masakan"],
          ["なん", "nan", "apa"]
        ],
        bunpou: {
          pattern: "[Subjek / わたしの] しゅみは なんですか / [Hobi] です",
          desc: "Menggunakan kata tanya なん (nan) untuk menanyakan hobi secara sopan dengan pola しゅみは なんですか？, dan menjawabnya dengan [Hobi] です atau わたしの しゅみは [Hobi] です.",
          exampleJp: "わたしのしゅみは テニスです。",
          exampleId: "Hobi saya adalah tenis.",
          breakdown: [
            "わたし (watashi): saya",
            "の (no): partikel penghubung nomina (milik saya)",
            "しゅみ (shumi): hobi",
            "は (wa): partikel penanda topik",
            "なん (nan): apa",
            "ですか (desu ka): penutup kalimat tanya sopan"
          ]
        }
      }
    ],
    coreKotoba: [
      [1, "しゅみ", "shumi", "hobi"],
      [2, "スポーツ", "supootsu", "olahraga"],
      [3, "すいえい", "suiei", "renang"],
      [4, "えいが", "eiga", "film"],
      [5, "おんがく", "ongaku", "musik"],
      [6, "どくしょ", "dokusho", "membaca buku"],
      [7, "りょこう", "ryokou", "perjalanan / wisata"],
      [8, "りょうり", "ryouri", "memasak / masakan"],
      [9, "なん", "nan", "apa"]
    ],
    notes: [
      "Gunakan なん (nan) pada pola しゅみは なんですか？ untuk menanyakan hobi secara sopan.",
      "Sertakan です (desu) di setiap akhir kalimat sebagai penanda ragam bahasa sopan."
    ],
    summaryTable: [
      ["Menanyakan hobi", "しゅみは なんですか？", "Hobinya apa?"],
      ["Menyebutkan hobi (lengkap)", "わたしの しゅみは [Hobi] です", "Hobi saya adalah [Hobi]"],
      ["Menyebutkan hobi (singkat)", "[Hobi] です", "[Hobi]"]
    ],
    takeaways: [
      "Gunakan pola しゅみは なんですか？ untuk menanyakan hobi dan jawab dengan [Hobi] です atau わたしの しゅみは [Hobi] です.",
      "Kuasai kosakata hobi umum seperti スポーツ, サッカー, テニス, すいえい, えいが, おんがく, どくしょ, りょこう, dan りょうり, serta selalu akhiri dengan です."
    ]
  },
{
  id: "l1-kotoba",
  isKotobaCard: true,
  kind: "kotoba",
  title: "Kotoba List (ことばリスト) — Video 1 s/d 8",
  subtitle: "Daftar kosakata per video · だい1か",
  focus: "Kumpulan kosakata penting Lesson 1 dari Video 1 sampai Video 8 lengkap dengan bacaan kana, romaji, arti, dan audio.",
  sections: [
    {
      code: "MATERI VIDEO 1 TENTANG PERKENALAN & SALAM",
      kotobaNote: "",
      kotoba: [
        ["めいし", "meishi", "Kartu Nama"],
        ["あくしゅ", "akushu", "Jabat Tangan"],
        ["わたし", "watashi", "Saya"],
        ["なまえ", "namae", "Nama"],
        ["はじめまして", "hajimemashite", "Perkenalkan"],
        ["すみません", "sumimasen", "Maaf / Permisi"],
        ["あのう", "anou", "Hmm / anu..."],
        ["よろしくおねがいします", "yoroshiku onegaishimasu", "Mohon Bantuannya"],
        ["こちらこそ", "kochira koso", "Sama-sama / ~juga"],
        ["こちらこそよろしくおねがいします", "kochira koso yoroshiku onegaishimasu", "Mohon bantuannya juga"]
      ]
    },
    {
      code: "MATERI VIDEO 2 TENTANG NEGARA, PEKERJAAN & SAPAAN",
      kotobaNote: "",
      kotoba: [
        ["にほん", "nihon", "Jepang"],
        ["きょうし", "kyoushi", "Guru"],
        ["かいしゃいん", "kaishain", "Pegawai Perusahaan"],
        ["しゃいん", "shain", "Karyawan"],
        ["～さん", "-san", "~Pak / Bu / Nn / Tn / Ny"],
        ["そうですか", "sou desu ka", "Oh Begitu"]
      ]
    },
    {
      code: "MATERI VIDEO 3 TENTANG PEKERJAAN & WAKTU",
      kotobaNote: "",
      kotoba: [
        ["しごと", "shigoto", "Pekerjaan"],
        ["がくせい", "gakusei", "Pelajar"],
        ["せんせい", "sensei", "Guru"],
        ["～がつ", "-gatsu", "Bulan~"],
        ["～にち", "-nichi", "Hari~"],
        ["～か", "-ka", "Hari~"],
        ["いつ", "itsu", "Kapan"]
      ]
    },
    {
      code: "MATERI VIDEO 4 TENTANG JAWABAN YA & TIDAK",
      kotobaNote: "",
      kotoba: [
        ["はい", "hai", "Ya"],
        ["いいえ", "iie", "Tidak"]
      ]
    },
    {
      code: "MATERI VIDEO 5 TENTANG INSTITUSI PENDIDIKAN",
      kotobaNote: "",
      kotoba: [
        ["こうこう", "koukou", "SMA"],
        ["だいがく", "daigaku", "Universitas"],
        ["にほんごがっこう", "nihongo gakkou", "Sekolah bahasa Jepang"]
      ]
    },
    {
      code: "MATERI VIDEO 6 TENTANG USIA",
      kotobaNote: "",
      kotoba: [
        ["～さい", "-sai", "~Umur"]
      ]
    },
    {
      code: "MATERI VIDEO 7 TENTANG HARI ULANG TAHUN",
      kotobaNote: "",
      kotoba: [
        ["たんじょうび", "tanjoubi", "Hari ulang tahun"]
      ]
    },
    {
      code: "MATERI VIDEO 8 TENTANG HOBI & AKTIVITAS",
      kotobaNote: "",
      kotoba: [
        ["しゅみ", "shumi", "Hobi"],
        ["スポーツ", "supootsu", "Olahraga"],
        ["サッカー", "sakkaa", "Sepak Bola"],
        ["テニス", "tenisu", "Tennis"],
        ["すいえい", "suiei", "Renang"],
        ["えいが", "eiga", "Film"],
        ["おんがく", "ongaku", "Musik"],
        ["どくしょ", "dokusho", "Membaca"],
        ["りょこう", "ryokou", "Jalan-jalan"],
        ["りょうり", "ryouri", "Memasak"],
        ["なに", "nani", "Apa"]
      ]
    }
  ]
}
];
