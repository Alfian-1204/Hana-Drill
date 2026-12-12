/* Hana Drill — materi2.js
   Data bacaan terstruktur Lesson 2 (Hiragana & Katakana). */
window.HANA = window.HANA || {};
HANA.GUIDE = HANA.GUIDE || {};
HANA.GUIDE[2] = [
  {
    id: "l2-1-materi-1",
    title: "Menanyakan dan Menyebutkan Lantai Lokasi",
    subtitle: "ばしょ — だい2か(1) POINT 1 & かいわ",
    situation: "Menanyakan dan memberi tahu letak lantai suatu toko, fasilitas, atau tempat di dalam gedung perbelanjaan (shopping building).",
    kaiwa: [
      {
        speaker: "Pembicara A",
        role: "Pengunjung / penanya",
        side: "a",
        jp: "すみません、サカイでんきはなんかいですか。",
        romaji: "Sumimasen, Sakai Denki wa nankai desu ka.",
        id: "Permisi, toko elektronik Sakai ada di lantai berapa?"
      },
      {
        speaker: "Pembicara B",
        role: "Staf / penjawab",
        side: "b",
        jp: "4かいです。",
        romaji: "Yon-kai desu.",
        id: "Di lantai 4."
      },
      {
        speaker: "Pembicara A",
        role: "Pengunjung / perespons",
        side: "a",
        jp: "そうですか。ありがとうございます。",
        romaji: "Sou desu ka. Arigatou gozaimasu.",
        id: "Begitu ya. Terima kasih."
      }
    ],
    sections: [
      {
        code: "SEC-1",
        kotobaNote: "Kosakata tempat/fasilitas di gedung, satuan lantai (~かい), serta ungkapan bertanya lokasi.",
        kotoba: [
          ["きつえんじょ", "kitsuenjo", "area / ruang merokok"],
          ["トイレ", "toire", "toilet / kamar kecil"],
          ["きっさてん", "kissaten", "kedai kopi / kafe"],
          ["スーパー", "suupaa", "supermarket"],
          ["100えんショップ", "hyaku-en shoppu", "toko serba 100 yen"],
          ["レストラン", "resutoran", "restoran"],
          ["ちか", "chika", "lantai bawah tanah / basement"],
          ["くつ", "kutsu", "sepatu"],
          ["ケーキ", "keeki", "kue"],
          ["パン", "pan", "roti"],
          ["てんいん", "ten'in", "pramuniaga / pelayan toko"],
          ["〜かい", "~kai", "lantai ke-~"],
          ["〜や", "~ya", "toko / tempat yang menjual atau menyediakan ~"],
          ["くつや", "kutsuya", "toko sepatu"],
          ["なんかい", "nankai", "lantai berapa"]
        ],
        bunpou: {
          pattern: "[Tempat / Toko] は なんかいですか / [Lantai] です",
          desc: "Menggunakan kata tanya なんかい (nankai) untuk menanyakan posisi lantai suatu tempat atau toko, lalu menjawabnya dengan [Angka] + かい (atau ちか + [Angka] + かい untuk lantai bawah tanah) + です.",
          exampleJp: "サカイでんきはなんかいですか。4かいです。",
          exampleId: "Toko elektronik Sakai ada di lantai berapa? Di lantai 4.",
          breakdown: [
            "サカイでんき (Sakai Denki): nama toko elektronik (topik kalimat)",
            "は (wa): partikel penanda topik",
            "なんかい (nankai): lantai berapa",
            "ですか (desu ka): penutup kalimat tanya sopan",
            "4かい (yon-kai): lantai 4",
            "です (desu): penutup kalimat sopan"
          ]
        }
      }
    ],
    coreKotoba: [
      [1, "きつえんじょ", "kitsuenjo", "area merokok"],
      [2, "トイレ", "toire", "toilet"],
      [3, "きっさてん", "kissaten", "kedai kopi / kafe"],
      [4, "スーパー", "suupaa", "supermarket"],
      [5, "100えんショップ", "hyaku-en shoppu", "toko serba 100 yen"],
      [6, "レストラン", "resutoran", "restoran"],
      [7, "ちか", "chika", "bawah tanah"],
      [8, "てんいん", "ten'in", "pelayan toko / pramuniaga"],
      [9, "〜かい", "~kai", "lantai ke-~"],
      [10, "くつや", "kutsuya", "toko sepatu"],
      [11, "なんかい", "nankai", "lantai berapa"]
    ],
    notes: [
      "Pelafalan satuan lantai 〜かい (kai) memiliki beberapa perubahan bunyi: 1かい = いっかい (ikkai), 3かい = さんかい / さんがい (sankai / sangai), 6かい = ろっかい (rokkai), 8かい = はっかい (hakkai), 10かい = じゅっかい (jukkai), dan なんかい = なんかい / なんがい (nankai / nangai).",
      "Untuk lantai bawah tanah, gunakan awalan ちか (chika) sebelum lantai, misalnya ちか1かい (ちかいっかい, chika ikkai).",
      "Awali pertanyaan kepada orang lain atau staf dengan すみません (sumimasen, \"permisi\") dan tutup respons informasi dengan ありがとうございます (arigatou gozaimasu, \"terima kasih\")."
    ],
    summaryTable: [
      ["Menanyakan lantai", "[Tempat] は なんかいですか", "[Tempat] ada di lantai berapa?"],
      ["Menyebutkan lantai", "[Angka]かい です", "Di lantai [Angka]"],
      ["Menyebutkan lantai bawah tanah", "ちか [Angka]かい です", "Di lantai bawah tanah [Angka]"]
    ],
    takeaways: [
      "Gunakan pola [Tempat] は なんかいですか untuk menanyakan letak lantai tempat atau toko.",
      "Perhatikan perubahan bunyi pada satuan lantai 〜かい (seperti いっかい, ろっかい, はっかい, じゅっかい, dan なんかい) serta awalan ちか untuk lantai bawah tanah."
    ]
  },
  {
    id: "l2-2-materi-4",
    title: "Menanyakan dan Menunjukkan Lokasi dengan ここ・そこ・あそこ",
    subtitle: "かいもの・しょくじ — だい2か(2) POINT 1 & かいわ",
    situation: "Menanyakan dan menunjukkan letak fasilitas atau tempat di sekitar lokasi pembicaraan.",
    kaiwa: [
      {
        speaker: "Pembicara A",
        role: "Penanya",
        side: "a",
        jp: "あのう、すみません。エスカレーターはどこですか。",
        romaji: "Anou, sumimasen. Esukareetaa wa doko desu ka.",
        id: "Permisi, eskalator ada di mana?"
      },
      {
        speaker: "Pembicara B",
        role: "Penjawab",
        side: "b",
        jp: "エスカレーターですか。エスカレーターはあそこですよ。",
        romaji: "Esukareetaa desu ka. Esukareetaa wa asoko desu yo.",
        id: "Eskalator ya. Eskalator ada di sana."
      },
      {
        speaker: "Pembicara A",
        role: "Pengunjung / perespons",
        side: "a",
        jp: "あ、どうもありがとうございます。",
        romaji: "A, doumo arigatou gozaimasu.",
        id: "Oh, terima kasih banyak."
      }
    ],
    sections: [
      {
        code: "SEC-4",
        kotobaNote: "Kata tunjuk tempat dan fasilitas umum di toko atau pusat perbelanjaan.",
        kotoba: [
          ["ここ", "koko", "di sini (dekat pembicara)"],
          ["そこ", "soko", "di situ (dekat lawan bicara)"],
          ["あそこ", "asoko", "di sana (jauh dari keduanya)"],
          ["どこ", "doko", "di mana"],
          ["インフォメーション", "infomeeshon", "pusat informasi"],
          ["エスカレーター", "esukareetaa", "eskalator"],
          ["エレベーター", "erebeetaa", "elevator / lift"],
          ["レジ", "reji", "kasir"],
          ["ATM / エーティーエム", "ee tii emu", "ATM"],
          ["どうもありがとうございます", "doumo arigatou gozaimasu", "terima kasih banyak"]
        ],
        bunpou: {
          pattern: "[ばしょ] は どこですか / [ばしょ] は ここ・そこ・あそこ です",
          desc: "Menggunakan どこ (doko) untuk menanyakan lokasi tempat, dan menjawabnya dengan ここ (di sini), そこ (di situ), atau あそこ (di sana) diikuti です.",
          exampleJp: "エスカレーターはどこですか。あそこです。",
          exampleId: "Eskalator ada di mana? Ada di sana.",
          breakdown: [
            "エスカレーター (esukareetaa): eskalator (topik)",
            "は (wa): partikel penanda topik",
            "どこ (doko): di mana",
            "ですか (desu ka): penutup kalimat tanya sopan",
            "あそこ (asoko): di sana",
            "です (desu): penutup kalimat sopan"
          ]
        }
      }
    ],
    coreKotoba: [
      [1, "ここ", "koko", "di sini"],
      [2, "そこ", "soko", "di situ"],
      [3, "あそこ", "asoko", "di sana"],
      [4, "どこ", "doko", "di mana"],
      [5, "インフォメーション", "infomeeshon", "pusat informasi"],
      [6, "エスカレーター", "esukareetaa", "eskalator"],
      [7, "エレベーター", "erebeetaa", "elevator / lift"],
      [8, "レジ", "reji", "kasir"]
    ],
    notes: [
      "ここ menyatakan tempat dekat pembicara, そこ menyatakan tempat dekat lawan bicara, dan あそこ menyatakan tempat yang jauh dari pembicara maupun lawan bicara.",
      "Partikel よ (yo) di akhir kalimat seperti あそこですよ dapat dipakai untuk memberi penegasan informasi kepada lawan bicara."
    ],
    summaryTable: [
      ["Menanyakan lokasi", "[ばしょ] は どこですか", "[ばしょ] ada di mana?"],
      ["Menunjukkan lokasi", "[ばしょ] は ここ / そこ / あそこ です", "[ばしょ] ada di sini / situ / sana"]
    ],
    takeaways: [
      "Gunakan どこ untuk bertanya \"di mana\" dan jawab dengan ここ, そこ, atau あそこ sesuai jarak lokasi.",
      "Kenali fasilitas umum seperti エスカレーター, エレベーター, レジ, dan インフォメーション."
    ]
  },
  {
    id: "l2-3-materi-5",
    title: "Bentuk Sopan Lokasi (こちら・そちら・あちら・どちら)",
    subtitle: "かいもの・しょくじ — だい2か(3) POINT 1 & かいわ",
    situation: "Menanyakan dan menunjukkan letak barang atau tempat kepada pelanggan/staf dengan ungkapan yang lebih sopan.",
    kaiwa: [
      {
        speaker: "Pembicara A",
        role: "Pelayan toko",
        side: "a",
        jp: "いらっしゃいませ。",
        romaji: "Irasshaimase.",
        id: "Selamat datang."
      },
      {
        speaker: "Pembicara B",
        role: "Pengunjung / pembeli",
        side: "b",
        jp: "カメラ、カメラ…うーん。あのう、すみません。カメラはどこですか。",
        romaji: "Kamera, kamera... uun. Anou, sumimasen. Kamera wa doko desu ka.",
        id: "Kamera, kamera... hmm. Permisi, kameranya di mana?"
      },
      {
        speaker: "Pembicara A",
        role: "Pelayan toko",
        side: "a",
        jp: "カメラはあちらです。",
        romaji: "Kamera wa achira desu.",
        id: "Kameranya ada di sebelah sana."
      },
      {
        speaker: "Pembicara B",
        role: "Pengunjung / pembeli",
        side: "b",
        jp: "ああ、ありがとうございます。",
        romaji: "Aa, arigatou gozaimasu.",
        id: "Oh, terima kasih."
      }
    ],
    sections: [
      {
        code: "SEC-5",
        kotobaNote: "Kosakata barang/kebutuhan sehari-hari, salam toko, dan bentuk sopan kata tunjuk tempat.",
        kotoba: [
          ["カメラ", "kamera", "kamera"],
          ["けいたいでんわ", "keitai denwa", "telepon genggam / ponsel"],
          ["でんしじしょ", "denshi jisho", "kamus elektronik"],
          ["パソコン", "pasokon", "komputer / laptop"],
          ["けしゴム", "keshigomu", "penghapus"],
          ["トイレットペーパー", "toirettopeepaa", "tisu toilet"],
          ["あぶら", "abura", "minyak"],
          ["たまご", "tamago", "telur"],
          ["みず", "mizu", "air"],
          ["いらっしゃいませ", "irasshaimase", "selamat datang (sapaan toko/pelayan)"],
          ["こちら / そちら / あちら", "kochira / sochira / achira", "sebelah sini / situ / sana (bentuk sopan)"],
          ["どちら", "dochira", "sebelah mana / di mana (bentuk sopan dari どこ)"]
        ],
        bunpou: {
          pattern: "[もの・ばしょ] は どこ/どちらですか / [もの・ばしょ] は こちら・そちら・あちら です",
          desc: "Menggunakan こちら (kochira), そちら (sochira), dan あちら (achira) sebagai bentuk lebih sopan dari ここ, そこ, dan あそこ untuk menunjukkan lokasi atau arah.",
          exampleJp: "カメラはどこですか。カメラはあちらです。",
          exampleId: "Kameranya di mana? Kameranya ada di sebelah sana.",
          breakdown: [
            "カメラ (kamera): kamera (topik)",
            "は (wa): partikel penanda topik",
            "どこ / どちら (doko / dochira): di mana / sebelah mana",
            "あちら (achira): sebelah sana (bentuk sopan dari あそこ)",
            "です (desu): penutup kalimat sopan"
          ]
        }
      }
    ],
    coreKotoba: [
      [1, "カメラ", "kamera", "kamera"],
      [2, "でんしじしょ", "denshi jisho", "kamus elektronik"],
      [3, "けしゴム", "keshigomu", "penghapus"],
      [4, "トイレットペーパー", "toirettopeepaa", "tisu toilet"],
      [5, "あぶら", "abura", "minyak"],
      [6, "たまご", "tamago", "telur"],
      [7, "みず", "mizu", "air"],
      [8, "いらっしゃいませ", "irasshaimase", "selamat datang"],
      [9, "こちら / そちら / あちら", "kochira / sochira / achira", "sini / situ / sana (sopan)"],
      [10, "どちら", "dochira", "mana (sopan)"]
    ],
    notes: [
      "こちら, そちら, dan あちら adalah bentuk yang lebih sopan dari ここ, そこ, dan あそこ, sedangkan どちら adalah bentuk sopan dari どこ.",
      "Ungkapan いらっしゃいませ (irasshaimase) digunakan oleh staf toko/pelayan untuk menyambut pelanggan yang datang."
    ],
    summaryTable: [
      ["Menanyakan lokasi (sopan)", "[もの/ばしょ] は どちらですか", "[もの/ばしょ] ada di sebelah mana?"],
      ["Menunjukkan lokasi (sopan)", "[もの/ばしょ] は こちら / そちら / あちら です", "[もの/ばしょ] ada di sebelah sini / situ / sana"]
    ],
    takeaways: [
      "Gunakan こちら, そちら, dan あちら untuk menunjukkan lokasi secara lebih sopan daripada ここ, そこ, dan あそこ.",
      "Kenali kosakata barang seperti でんしじしょ, けしゴム, たまご, あぶら, みず, dan トイレットペーパー."
    ]
  },
  {
    id: "l2-4-materi-6",
    title: "Menanyakan dan Menyebutkan Harga dengan これ・それ・あれ & いくら",
    subtitle: "かいもの・しょくじ — だい2か(4) POINT 1 & かいわ",
    situation: "Menanyakan dan memberi tahu harga barang di toko menggunakan kata tunjuk benda dan kata tanya いくら.",
    kaiwa: [
      {
        speaker: "Pembicara A",
        role: "Pelayan toko",
        side: "a",
        jp: "いらっしゃいませ。",
        romaji: "Irasshaimase.",
        id: "Selamat datang."
      },
      {
        speaker: "Pembicara B",
        role: "Pembeli",
        side: "b",
        jp: "すみません。これはいくらですか。",
        romaji: "Sumimasen. Kore wa ikura desu ka.",
        id: "Permisi. Ini harganya berapa?"
      },
      {
        speaker: "Pembicara A",
        role: "Pelayan toko",
        side: "a",
        jp: "よんせんえんです。",
        romaji: "Yonsen-en desu.",
        id: "4.000 yen."
      }
    ],
    sections: [
      {
        code: "SEC-6",
        kotobaNote: "Kata tunjuk benda (これ・それ・あれ・どれ), satuan mata uang yen (えん), dan angka/harga.",
        kotoba: [
          ["これ", "kore", "ini (benda dekat pembicara)"],
          ["それ", "sore", "itu (benda dekat lawan bicara)"],
          ["あれ", "are", "itu (benda jauh dari keduanya)"],
          ["どれ", "dore", "yang mana"],
          ["〜えん", "~en", "yen (satuan mata uang Jepang)"],
          ["いくら", "ikura", "berapa (harga)"],
          ["ひゃく", "hyaku", "100"],
          ["せん", "sen", "1.000"],
          ["いちまん", "ichiman", "10.000"]
        ],
        bunpou: {
          pattern: "これ / それ / あれ は いくらですか / [きんがく]えん です",
          desc: "Menggunakan いくら (ikura) untuk menanyakan harga suatu barang, lalu menjawabnya dengan nominal angka diikuti えん (en) dan です (desu).",
          exampleJp: "これはいくらですか。よんせんえんです。",
          exampleId: "Ini harganya berapa? 4.000 yen.",
          breakdown: [
            "これ / それ / あれ (kore / sore / are): kata tunjuk benda (berdiri sendiri tanpa kata benda)",
            "は (wa): partikel penanda topik",
            "いくら (ikura): berapa harganya",
            "ですか (desu ka): penutup kalimat tanya sopan",
            "よんせんえん (yonsen-en): 4.000 yen",
            "です (desu): penutup kalimat sopan"
          ]
        }
      }
    ],
    coreKotoba: [
      [1, "これ", "kore", "ini"],
      [2, "それ", "sore", "itu (dekat lawan bicara)"],
      [3, "あれ", "are", "itu (jauh)"],
      [4, "どれ", "dore", "yang mana"],
      [5, "〜えん", "~en", "yen"],
      [6, "いくら", "ikura", "berapa harganya"],
      [7, "ひゃく", "hyaku", "100"],
      [8, "せん", "sen", "1.000"],
      [9, "いちまん", "ichiman", "10.000"]
    ],
    notes: [
      "これ, それ, あれ, dan どれ berfungsi sebagai kata benda/kata tunjuk yang berdiri sendiri (tidak langsung ditempeli kata benda di belakangnya).",
      "Perhatikan pelafalan angka ratusan dan ribuan tertentu pada harga, seperti さんびゃく (300), ろっぴゃく (600), はっぴゃく (800), さんぜん (3.000), dan はっせん (8.000)."
    ],
    summaryTable: [
      ["Menanyakan harga benda", "[これ/それ/あれ] は いくらですか", "Ini/itu harganya berapa?"],
      ["Menyebutkan harga", "[すうじ]えん です", "Harganya [すうじ] yen"]
    ],
    takeaways: [
      "Gunakan pola これ/それ/あれ は いくらですか untuk menanyakan harga dan jawab dengan [すうじ]えん です.",
      "Pastikan これ/それ/あれ dipakai berdiri sendiri, bukan langsung diikuti kata benda."
    ]
  },
  {
    id: "l2-5-materi-7",
    title: "Kata Tunjuk Kata Benda (この・その・あの) + Nomina",
    subtitle: "かいもの・しょくじ — だい2か(5) POINT 1 & かいわ",
    situation: "Menanyakan dan menyebutkan harga barang tertentu dengan menyertakan nama bendanya secara langsung.",
    kaiwa: [
      {
        speaker: "Pembicara A",
        role: "Pelayan toko",
        side: "a",
        jp: "いらっしゃいませ。",
        romaji: "Irasshaimase.",
        id: "Selamat datang."
      },
      {
        speaker: "Pembicara B",
        role: "Pembeli",
        side: "b",
        jp: "すみません。このTシャツはいくらですか。",
        romaji: "Sumimasen. Kono T-shatsu wa ikura desu ka.",
        id: "Permisi. Kaus (T-shirt) ini harganya berapa?"
      },
      {
        speaker: "Pembicara A",
        role: "Pelayan toko",
        side: "a",
        jp: "にせんえんです。",
        romaji: "Nisen-en desu.",
        id: "2.000 yen."
      }
    ],
    sections: [
      {
        code: "SEC-7",
        kotobaNote: "Kata tunjuk yang melekat pada kata benda (この・その・あの) dan kosakata pakaian/barang.",
        kotoba: [
          ["この", "kono", "ini (diikuti kata benda, dekat pembicara)"],
          ["その", "sono", "itu (diikuti kata benda, dekat lawan bicara)"],
          ["あの", "ano", "itu (diikuti kata benda, jauh dari keduanya)"],
          ["Tシャツ", "T-shatsu", "kaus / T-shirt"],
          ["ズボン", "zubon", "celana panjang"]
        ],
        bunpou: {
          pattern: "この / その / あの + [めいし] は いくらですか",
          desc: "Menggunakan この (kono), その (sono), dan あの (ano) yang selalu diikuti kata benda di belakangnya untuk menunjuk benda spesifik saat bertanya atau menyatakan harga.",
          exampleJp: "あのTシャツはいくらですか。あのTシャツはさんぜんえんです。",
          exampleId: "Kaus itu harganya berapa? Kaus itu harganya 3.000 yen.",
          breakdown: [
            "この / その / あの (kono / sono / ano): kata tunjuk yang menerangkan kata benda",
            "Tシャツ (T-shatsu): kata benda (kaus)",
            "は (wa): partikel penanda topik",
            "いくら (ikura): berapa harganya",
            "ですか (desu ka): penutup kalimat tanya sopan"
          ]
        }
      }
    ],
    coreKotoba: [
      [1, "この", "kono", "ini (+ kata benda)"],
      [2, "その", "sono", "itu (+ kata benda, dekat lawan bicara)"],
      [3, "あの", "ano", "itu (+ kata benda, jauh)"],
      [4, "Tシャツ", "T-shatsu", "kaus / T-shirt"],
      [5, "ズボン", "zubon", "celana panjang"]
    ],
    notes: [
      "この, その, dan あの harus diikuti kata benda di belakangnya (contoh: このTシャツ, そのくつ, あのズボン), sedangkan これ, それ, dan あれ tidak diikuti kata benda.",
      "Urutan polanya adalah [この/その/あの] + [Kata Benda] + は + いくらですか."
    ],
    summaryTable: [
      ["Menunjuk benda spesifik", "この / その / あの + [めいし]", "[めいし] ini / itu"],
      ["Bertanya harga benda spesifik", "この/その/あの [めいし] は いくらですか", "[めいし] ini/itu harganya berapa?"]
    ],
    takeaways: [
      "Selalu pasangkan この, その, dan あの dengan kata benda di belakangnya.",
      "Bedakan penggunaan これ/それ/あれ (tanpa kata benda) dengan この/その/あの (diikuti kata benda)."
    ]
  },
  {
    id: "l2-6-materi-8",
    title: "Meminta Barang dengan Pola 〜をください",
    subtitle: "かいもの・しょくじ — だい2か(6) POINT 1 & かいわ",
    situation: "Memutuskan dan meminta barang yang ingin dibeli kepada penjual atau pelayan toko setelah menanyakan harga.",
    kaiwa: [
      {
        speaker: "Pembicara A",
        role: "Pembeli",
        side: "a",
        jp: "すみません。このTシャツはいくらですか。",
        romaji: "Sumimasen. Kono T-shatsu wa ikura desu ka.",
        id: "Permisi. Kaus ini harganya berapa?"
      },
      {
        speaker: "Pembicara B",
        role: "Pelayan toko",
        side: "b",
        jp: "さんぜんえんです。",
        romaji: "Sanzen-en desu.",
        id: "3.000 yen."
      },
      {
        speaker: "Pembicara A",
        role: "Pembeli",
        side: "a",
        jp: "そうですか。そのTシャツはいくらですか。",
        romaji: "Sou desu ka. Sono T-shatsu wa ikura desu ka.",
        id: "Begitu ya. Kaus yang itu harganya berapa?"
      },
      {
        speaker: "Pembicara B",
        role: "Pelayan toko",
        side: "b",
        jp: "にせんえんです。",
        romaji: "Nisen-en desu.",
        id: "2.000 yen."
      },
      {
        speaker: "Pembicara A",
        role: "Pembeli",
        side: "a",
        jp: "じゃ、それをください。",
        romaji: "Ja, sore o kudasai.",
        id: "Kalau begitu, tolong berikan yang itu."
      }
    ],
    sections: [
      {
        code: "SEC-8",
        kotobaNote: "Kosakata barang tambahan dan ungkapan permintaan sopan (〜をください).",
        kotoba: [
          ["ほん", "hon", "buku"],
          ["〜をください", "~o kudasai", "tolong berikan / minta ~ (permintaan sopan)"],
          ["じゃ", "ja", "kalau begitu / jadi"]
        ],
        bunpou: {
          pattern: "[めいし / これ・それ・あれ / この・その・あの + めいし] を ください",
          desc: "Menggunakan pola 〜をください untuk meminta atau memesan barang secara sopan kepada penjual atau lawan bicara.",
          exampleJp: "あれをください。",
          exampleId: "Tolong yang itu.",
          breakdown: [
            "あれ / それ / このTシャツ (are / sore / kono T-shatsu): barang yang diminta",
            "を (o): partikel penanda objek",
            "ください (kudasai): ungkapan meminta/memerintah secara sopan"
          ]
        }
      }
    ],
    coreKotoba: [
      [1, "ほん", "hon", "buku"],
      [2, "〜をください", "~o kudasai", "tolong berikan / minta ~"],
      [3, "じゃ", "ja", "kalau begitu"]
    ],
    notes: [
      "Pola [Nomina] を ください dipakai ketika meminta atau membeli barang tertentu secara sopan.",
      "Kata じゃ (ja) sering dipakai di awal kalimat untuk menyimpulkan pilihan setelah mendengar informasi, misalnya じゃ、それをください."
    ],
    summaryTable: [
      ["Meminta barang (kata tunjuk)", "[これ/それ/あれ] を ください", "Tolong berikan yang ini/itu"],
      ["Meminta barang spesifik", "[この/その/あの めいし] を ください", "Tolong berikan [めいし] ini/itu"]
    ],
    takeaways: [
      "Gunakan pola [Nomina] を ください untuk meminta barang yang ingin dibeli secara sopan.",
      "Latih alur percakapan belanja: menanyakan harga (いくらですか) → membandingkan → meminta barang (〜をください)."
    ]
  },
  {
    id: "l2-8-materi-9",
    title: "Menanyakan Bahan/Isi (なんの〜) dan Arti Bahasa (〜ごで なんですか)",
    subtitle: "かいもの・しょくじ — だい2か(8) POINT 1, POINT 2 & かいわ",
    situation: "Menanyakan bahan atau jenis suatu masakan/minuman serta menanyakan padanan kata dalam bahasa tertentu.",
    kaiwa: [
      {
        speaker: "Pembicara A",
        role: "Penanya",
        side: "a",
        jp: "すみません。これはなんのりょうりですか。",
        romaji: "Sumimasen. Kore wa nan no ryouri desu ka.",
        id: "Permisi. Ini masakan dari apa?"
      },
      {
        speaker: "Pembicara B",
        role: "Penjawab",
        side: "b",
        jp: "それはぶたにくのりょうりです。",
        romaji: "Sore wa butaniku no ryouri desu.",
        id: "Itu adalah masakan dari daging babi."
      },
      {
        speaker: "Pembicara A",
        role: "Penanya",
        side: "a",
        jp: "ぶたにく？「ぶたにく」はえいごでなんですか。",
        romaji: "Butaniku? \"Butaniku\" wa eigo de nan desu ka.",
        id: "Butaniku? \"Butaniku\" dalam bahasa Inggris apa?"
      },
      {
        speaker: "Pembicara B",
        role: "Penjawab",
        side: "b",
        jp: "「pork」です。",
        romaji: "\"Pork\" desu.",
        id: "\"Pork\"."
      },
      {
        speaker: "Pembicara A",
        role: "Perespons",
        side: "a",
        jp: "そうですか。",
        romaji: "Sou desu ka.",
        id: "Begitu ya."
      }
    ],
    sections: [
      {
        code: "SEC-9",
        kotobaNote: "Kosakata bahan makanan, minuman, dan nama bahasa (〜ご).",
        kotoba: [
          ["にく", "niku", "daging"],
          ["とりにく", "toriniku", "daging ayam"],
          ["ぎゅうにく", "gyuuniku", "daging sapi"],
          ["ぶたにく", "butaniku", "daging babi"],
          ["さかな", "sakana", "ikan"],
          ["スープ", "suupu", "sup"],
          ["たまご", "tamago", "telur"],
          ["ケーキ", "keeki", "kue"],
          ["ジュース", "juusu", "jus"],
          ["リンゴ", "ringo", "apel"],
          ["りょうり", "ryouri", "masakan / makanan"],
          ["やさい", "yasai", "sayuran"],
          ["〜ご", "~go", "bahasa ~"],
          ["えいご", "eigo", "bahasa Inggris"],
          ["にほんご", "nihongo", "bahasa Jepang"],
          ["ちゅうごくご", "chuugokugo", "bahasa Tiongkok / Cina"],
          ["かんこくご", "kankokugo", "bahasa Korea"]
        ],
        bunpou: {
          pattern: "[めいし] は なんの [りょうり/もの] ですか / [ことば] は [〜ご] で なんですか",
          desc: "Menggunakan なんの (nan no) untuk menanyakan bahan atau jenis suatu masakan/benda, dan menggunakan [Bahasa] で (de) untuk menyatakan atau menanyakan kata dalam bahasa tertentu.",
          exampleJp: "「とんかつ」はなんのりょうりですか。「とんかつ」はぶたにくのりょうりです。",
          exampleId: "\"Tonkatsu\" adalah masakan dari apa? \"Tonkatsu\" adalah masakan dari daging babi.",
          breakdown: [
            "なんの (nan no): (terbuat) dari apa / jenis apa",
            "ぶたにくのりょうり (butaniku no ryouri): masakan dari daging babi",
            "えいごで (eigo de): dalam bahasa Inggris (partikel で menandai bahasa/alat)",
            "なんですか (nan desu ka): apa (bentuk tanya sopan)"
          ]
        }
      }
    ],
    coreKotoba: [
      [1, "にく", "niku", "daging"],
      [2, "とりにく", "toriniku", "daging ayam"],
      [3, "ぎゅうにく", "gyuuniku", "daging sapi"],
      [4, "ぶたにく", "butaniku", "daging babi"],
      [5, "さかな", "sakana", "ikan"],
      [6, "スープ", "suupu", "sup"],
      [7, "りょうり", "ryouri", "masakan"],
      [8, "やさい", "yasai", "sayuran"],
      [9, "〜ご", "~go", "bahasa ~"],
      [10, "えいご", "eigo", "bahasa Inggris"],
      [11, "にほんご", "nihongo", "bahasa Jepang"]
    ],
    notes: [
      "なんの dipakai untuk menanyakan bahan/isi/jenis (contoh: なんのりょうり, なんのケーキ, なんのジュース).",
      "Partikel で (de) digunakan untuk menyatakan bahasa yang dipakai, seperti えいごで (dalam bahasa Inggris) atau にほんごで (dalam bahasa Jepang)."
    ],
    summaryTable: [
      ["Menanyakan bahan / jenis", "[めいし] は なんの [りょうり/もの] ですか", "[めいし] terbuat dari / jenis apa?"],
      ["Menyebutkan bahan / jenis", "[めいし] は [ざいりょう] の [りょうり/もの] です", "[めいし] dari [ざいりょう]"],
      ["Menanyakan arti/kata dalam bahasa", "[ことば] は [〜ご] で なんですか", "[ことば] dalam bahasa [〜ご] apa?"]
    ],
    takeaways: [
      "Gunakan なんの untuk menanyakan bahan atau jenis makanan/minuman.",
      "Gunakan [Bahasa] で なんですか untuk menanyakan padanan kata dalam bahasa tertentu."
    ]
  },
  {
    id: "l2-9-materi-10",
    title: "Menanyakan dan Menyebutkan Asal Produk dengan どこの〜",
    subtitle: "かいもの・しょくじ — だい2か(9) POINT 1 & かいわ",
    situation: "Menanyakan dan memberi tahu negara atau tempat asal suatu makanan, minuman, atau produk.",
    kaiwa: [
      {
        speaker: "Pembicara A",
        role: "Penanya",
        side: "a",
        jp: "これはどこのビールですか。",
        romaji: "Kore wa doko no biiru desu ka.",
        id: "Ini bir dari mana?"
      },
      {
        speaker: "Pembicara B",
        role: "Penjawab",
        side: "b",
        jp: "それはアメリカのビールです。",
        romaji: "Sore wa Amerika no biiru desu.",
        id: "Itu bir dari Amerika."
      },
      {
        speaker: "Pembicara A",
        role: "Perespons",
        side: "a",
        jp: "そうですか。",
        romaji: "Sou desu ka.",
        id: "Begitu ya."
      }
    ],
    sections: [
      {
        code: "SEC-10",
        kotobaNote: "Kosakata minuman, negara asal produk, dan kata tanya asal tempat (どこの).",
        kotoba: [
          ["おちゃ", "ocha", "teh / teh hijau"],
          ["こうちゃ", "koucha", "teh hitam"],
          ["ビール", "biiru", "bir"],
          ["アメリカ", "Amerika", "Amerika Serikat"],
          ["ドイツ", "Doitsu", "Jerman"],
          ["イタリア", "Itaria", "Italia"],
          ["インド", "Indo", "India"],
          ["にほん", "nihon", "Jepang"],
          ["インドネシア", "Indoneshia", "Indonesia"],
          ["パソコン", "pasokon", "komputer / laptop"],
          ["どこの", "doko no", "dari mana (asal negara/tempat)"]
        ],
        bunpou: {
          pattern: "[これ/それ/あれ] は どこの [めいし] ですか / [くに・ばしょ] の [めいし] です",
          desc: "Menggunakan どこの (doko no) untuk menanyakan negara atau tempat asal suatu produk/benda, lalu menjawabnya dengan [Negara / Tempat] の [Benda] です.",
          exampleJp: "これはどこのビールですか。アメリカのビールです。",
          exampleId: "Ini bir dari mana? Bir dari Amerika.",
          breakdown: [
            "これ / それ (kore / sore): kata tunjuk benda (ini / itu)",
            "は (wa): partikel penanda topik",
            "どこの (doko no): dari mana (menanyakan asal tempat/negara)",
            "アメリカ (Amerika): nama negara (Amerika)",
            "の (no): partikel penghubung asal/kepunyaan",
            "ビール (biiru): bir",
            "です (desu): penutup kalimat sopan"
          ]
        }
      }
    ],
    coreKotoba: [
      [1, "おちゃ", "ocha", "teh"],
      [2, "こうちゃ", "koucha", "teh hitam"],
      [3, "ビール", "biiru", "bir"],
      [4, "アメリカ", "Amerika", "Amerika"],
      [5, "ドイツ", "Doitsu", "Jerman"],
      [6, "イタリア", "Itaria", "Italia"],
      [7, "インド", "Indo", "India"],
      [8, "にほん", "nihon", "Jepang"],
      [9, "インドネシア", "Indoneshia", "Indonesia"],
      [10, "どこの", "doko no", "dari mana"]
    ],
    notes: [
      "どこの digunakan untuk menanyakan asal tempat atau negara suatu benda/produk, sedangkan なんの digunakan untuk menanyakan bahan atau jenis.",
      "Urutan jawaban mengikuti pola [Negara/Tempat] の [Benda] です, misalnya アメリカのビール, にほんのおちゃ, atau イタリアのくつ."
    ],
    summaryTable: [
      ["Menanyakan asal produk", "[これ/それ/あれ] は どこの [めいし] ですか", "[めいし] ini/itu dari mana?"],
      ["Menyebutkan asal produk", "[くに・ばしょ] の [めいし] です", "[めいし] dari [くに・ばしょ]"]
    ],
    takeaways: [
      "Gunakan どこの untuk menanyakan asal negara atau tempat suatu produk dan jawab dengan [Negara/Tempat] の [Benda] です.",
      "Bedakan どこの (asal tempat/negara) dengan なんの (bahan atau jenis)."
    ]
  },
  {
    id: "l2-10-materi-2",
    title: "Memesan Makanan/Minuman dan Kata Bantu Bilangan 〜つ",
    subtitle: "かいもの・しょくじ — だい2か(10) POINT 1 & かいわ",
    situation: "Memesan makanan dan minuman di restoran atau tempat makan menggunakan kata bantu bilangan 〜つ.",
    kaiwa: [
      {
        speaker: "Pembicara A",
        role: "Pengunjung / pemesan",
        side: "a",
        jp: "すみません。ちゅうもんをおねがいします。",
        romaji: "Sumimasen. Chuumon o onegaishimasu.",
        id: "Permisi. Mohon pesanan / mau pesan."
      },
      {
        speaker: "Pembicara B",
        role: "Pelayan / penerima pesanan",
        side: "b",
        jp: "はい、どうぞ。",
        romaji: "Hai, douzo.",
        id: "Ya, silakan."
      },
      {
        speaker: "Pembicara A",
        role: "Pengunjung / pemesan",
        side: "a",
        jp: "とんかつをふたつとカレーをひとつとビールをみっつください。",
        romaji: "Tonkatsu o futatsu to karee o hitotsu to biiru o mittsu kudasai.",
        id: "Tolong tonkatsu 2, kari 1, dan bir 3."
      },
      {
        speaker: "Pembicara B",
        role: "Pelayan / penerima pesanan",
        side: "b",
        jp: "はい、とんかつをふたつとカレーをひとつとビールをみっつですね。",
        romaji: "Hai, tonkatsu o futatsu to karee o hitotsu to biiru o mittsu desu ne.",
        id: "Ya, tonkatsu 2, kari 1, dan bir 3 ya."
      }
    ],
    sections: [
      {
        code: "SEC-2",
        kotobaNote: "Kosakata makanan/minuman, kata bantu bilangan 〜つ, dan ungkapan pemesanan.",
        kotoba: [
          ["ケーキ", "keeki", "kue"],
          ["こうちゃ", "koucha", "teh hitam / teh"],
          ["ビール", "biiru", "bir"],
          ["とんかつ", "tonkatsu", "katsu daging babi goreng tepung"],
          ["コーヒー", "koohii", "kopi"],
          ["ごはん / ライス", "gohan / raisu", "nasi"],
          ["ジュース", "juusu", "jus"],
          ["ちゅうもん", "chuumon", "pesanan"],
          ["ひとつ", "hitotsu", "1 buah / porsi"],
          ["ふたつ", "futatsu", "2 buah / porsi"],
          ["みっつ", "mittsu", "3 buah / porsi"],
          ["よっつ", "yottsu", "4 buah / porsi"],
          ["いつつ", "itsutsu", "5 buah / porsi"],
          ["むっつ", "muttsu", "6 buah / porsi"],
          ["ななつ", "nanatsu", "7 buah / porsi"],
          ["やっつ", "yattsu", "8 buah / porsi"],
          ["ここのつ", "kokonotsu", "9 buah / porsi"],
          ["とお", "too", "10 buah / porsi"]
        ],
        bunpou: {
          pattern: "[もの] を [かず・〜つ] ください",
          desc: "Menyatakan permintaan/pesanan sejumlah barang, makanan, atau minuman secara sopan. Untuk menggabungkan beberapa item, gunakan partikel と (to) di antara masing-masing pesanan.",
          exampleJp: "とんかつをふたつとカレーをひとつとビールをみっつください。",
          exampleId: "Tolong tonkatsu 2, kari 1, dan bir 3.",
          breakdown: [
            "とんかつ (tonkatsu): nama makanan (objek)",
            "を (o): partikel penanda objek (ditulis を, dibaca o)",
            "ふたつ (futatsu): jumlah 2",
            "と (to): partikel penghubung antar-item (dan)",
            "ください (kudasai): ungkapan permintaan sopan (tolong / berikan)"
          ]
        }
      }
    ],
    coreKotoba: [
      [1, "ケーキ", "keeki", "kue"],
      [2, "こうちゃ", "koucha", "teh"],
      [3, "ビール", "biiru", "bir"],
      [4, "とんかつ", "tonkatsu", "tonkatsu"],
      [5, "コーヒー", "koohii", "kopi"],
      [6, "ごはん / ライス", "gohan / raisu", "nasi"],
      [7, "ジュース", "juusu", "jus"],
      [8, "ちゅうもん", "chuumon", "pesanan"],
      [9, "ひとつ", "hitotsu", "1 buah"],
      [10, "ふたつ", "futatsu", "2 buah"],
      [11, "みっつ", "mittsu", "3 buah"],
      [12, "よっつ", "yottsu", "4 buah"]
    ],
    notes: [
      "Hitungan 〜つ (tsu) digunakan untuk menghitung benda atau porsi dari 1 sampai 9, sedangkan 10 adalah とお (too).",
      "Partikel を ditulis を tetapi dibaca \"o\", dan berfungsi menandai objek pada kalimat dengan kata kerja/permintaan seperti ください."
    ],
    summaryTable: [
      ["Memesan satu jenis item", "[もの] を [かず・〜つ] ください", "Tolong [もの] sebanyak [jumlah]"],
      ["Memesan banyak item", "[もの1] を [かず1] と [もの2] を [かず2] ください", "Tolong [もの1] [jumlah1] dan [もの2] [jumlah2]"],
      ["Memanggil untuk memesan", "ちゅうもんをおねがいします", "Mohon pesanannya / mau pesan"]
    ],
    takeaways: [
      "Gunakan pola [もの] を [かず・〜つ] ください untuk memesan barang atau makanan/minuman.",
      "Hafalkan bacaan hitungan 1–10 (ひとつ〜とお) serta ingat bahwa partikel を dibaca \"o\"."
    ]
  },
  {
    id: "l2-11-materi-3",
    title: "Menanyakan dan Menyatakan Kepemilikan dengan だれの / 〜の",
    subtitle: "かいもの・しょくじ — だい2か(11) POINT 1 & かいわ",
    situation: "Menanyakan dan memberi tahu pemilik suatu barang saat berada di meja makan atau pertemuan.",
    kaiwa: [
      {
        speaker: "Pembicara A",
        role: "Penanya",
        side: "a",
        jp: "あ、さいふ。これはだれのさいふですか。",
        romaji: "A, saifu. Kore wa dare no saifu desu ka.",
        id: "Eh, dompet. Ini dompet milik siapa?"
      },
      {
        speaker: "Pembicara B",
        role: "Penjawab",
        side: "b",
        jp: "あ、それはわたしのさいふです。すみません。ありがとうございます。",
        romaji: "A, sore wa watashi no saifu desu. Sumimasen. Arigatou gozaimasu.",
        id: "Eh, itu dompet milik saya. Maaf / permisi. Terima kasih."
      }
    ],
    sections: [
      {
        code: "SEC-3",
        kotobaNote: "Kosakata benda pribadi dan kata ganti orang/kepemilikan.",
        kotoba: [
          ["わたし", "watashi", "saya"],
          ["さいふ", "saifu", "dompet"],
          ["カバン", "kaban", "tas"],
          ["パソコン", "pasokon", "komputer / laptop"],
          ["けいたいでんわ", "keitai denwa", "telepon genggam / ponsel"],
          ["とけい", "tokei", "jam / arloji"],
          ["カメラ", "kamera", "kamera"],
          ["だれ", "dare", "siapa"],
          ["だれの", "dare no", "milik siapa"]
        ],
        bunpou: {
          pattern: "これ/それ/あれ は だれの [もの] ですか / [ひと・わたし] の [もの] です",
          desc: "Menggunakan だれの (dare no) untuk menanyakan pemilik suatu benda, dan menjawabnya dengan [Pemilik] の [Benda] です untuk menyatakan kepemilikan.",
          exampleJp: "これはだれのさいふですか。それはわたしのさいふです。",
          exampleId: "Ini dompet milik siapa? Itu dompet milik saya.",
          breakdown: [
            "これ / それ (kore / sore): kata tunjuk benda (ini / itu)",
            "は (wa): partikel penanda topik",
            "だれの (dare no): milik siapa",
            "わたし (watashi): saya",
            "の (no): partikel penanda kepemilikan (milik / punya)",
            "さいふ (saifu): dompet",
            "です (desu): penutup kalimat sopan"
          ]
        }
      }
    ],
    coreKotoba: [
      [1, "わたし", "watashi", "saya"],
      [2, "さいふ", "saifu", "dompet"],
      [3, "カバン", "kaban", "tas"],
      [4, "パソコン", "pasokon", "komputer / laptop"],
      [5, "けいたいでんわ", "keitai denwa", "telepon genggam / ponsel"],
      [6, "とけい", "tokei", "jam"],
      [7, "カメラ", "kamera", "kamera"],
      [8, "だれの", "dare no", "milik siapa"]
    ],
    notes: [
      "だれの digunakan untuk menanyakan kepemilikan (milik siapa), sedangkan 〜の digunakan untuk menyatakan kepemilikan (milik/punya ~).",
      "Dalam percakapan sehari-hari, benda yang ditanyakan dengan これ (kore) sering dirujuk oleh lawan bicara dengan それ (sore)."
    ],
    summaryTable: [
      ["Menanyakan pemilik benda", "[これ/それ/あれ] は だれの [もの] ですか", "[Benda] ini/itu milik siapa?"],
      ["Menyatakan kepemilikan", "[これ/それ/あれ] は [ひと/わたし] の [もの] です", "[Benda] ini/itu milik [Orang/Saya]"]
    ],
    takeaways: [
      "Gunakan だれの untuk bertanya \"milik siapa\" dan [Pemilik] の [Benda] です untuk menyatakan kepemilikan.",
      "Kuasai kosakata benda sehari-hari seperti さいふ, カバン, パソコン, けいたいでんわ, とけい, dan カメラ."
    ]
  },
  {
    id: "l2-kotoba",
    isKotobaCard: true,
    kind: "kotoba",
    title: "Kotoba List (ことばリスト) — Video 1 s/d 11",
    subtitle: "Daftar kosakata per video · だい2か",
    focus: "Kumpulan kosakata penting Lesson 2 lengkap dengan bacaan kana, romaji, arti, dan audio.",
    sections: [
      {
        code: "MATERI VIDEO 1 TENTANG TEMPAT, BARANG & TOKO",
        kotobaNote: "",
        kotoba: [
          ["きつえんじょ", "kitsuenjo", "Tempat merokok"],
          ["トイレ", "toire", "Toilet"],
          ["きっさてん", "kissaten", "Kafe"],
          ["スーパー", "suupaa", "Supermarket"],
          ["ひゃくえんショップ", "hyakuen shoppu", "Toko 100 yen"],
          ["レストラン", "resutoran", "Restoran"],
          ["ちか", "chika", "Basement"],
          ["くつ", "kutsu", "Sepatu"],
          ["ほん", "hon", "Buku"],
          ["ケーキ", "keeki", "Kue"],
          ["パン", "pan", "Roti"],
          ["てんいん", "ten'in", "Pelayan toko"],
          ["～かい", "-kai", "~Lantai"],
          ["～や", "-ya", "~Toko"],
          ["くつや", "kutsuya", "Toko sepatu"]
        ]
      },
      {
        code: "MATERI VIDEO 2 TENTANG KATA TUNJUK TEMPAT & FASILITAS",
        kotobaNote: "",
        kotoba: [
          ["ここ", "koko", "Disini"],
          ["そこ", "soko", "Disana"],
          ["あそこ", "asoko", "Disana (jauh)"],
          ["どこ", "doko", "Dimana"],
          ["インフォメーション", "infomeeshon", "Informasi"],
          ["エスカレーター", "esukareetaa", "Eskalator"],
          ["エレベーター", "erebeetaa", "Lift"],
          ["レジ", "reji", "Kasir"],
          ["エーティーエム", "ee tii emu", "ATM"],
          ["どうもありがとうございます", "doumo arigatou gozaimasu", "Terima kasih banyak"]
        ]
      },
      {
        code: "MATERI VIDEO 3 TENTANG BARANG SEHARI-HARI & BAHAN MAKANAN",
        kotobaNote: "",
        kotoba: [
          ["カメラ", "kamera", "Kamera"],
          ["けいたいでんわ", "keitaidenwa", "Handphone"],
          ["でんしじしょ", "denshijisho", "Kamus elektronik"],
          ["パソコン", "pasokon", "Laptop"],
          ["けしゴム", "keshigomu", "Penghapus"],
          ["ペン", "pen", "Pulpen"],
          ["トイレットペーパー", "toiretto peepaa", "Tisu toilet"],
          ["あぶら", "abura", "Minyak"],
          ["こめ", "kome", "Beras"],
          ["たまご", "tamago", "Telor"],
          ["みず", "mizu", "Air"],
          ["いらっしゃいませ", "irasshaimase", "Selamat datang"]
        ]
      },
      {
        code: "MATERI VIDEO 4 TENTANG KATA TUNJUK BENDA & HARGA",
        kotobaNote: "",
        kotoba: [
          ["これ", "kore", "Ini"],
          ["それ", "sore", "Itu"],
          ["あれ", "are", "Itu (jauh)"],
          ["～えん", "-en", "~Yen"],
          ["いくら", "ikura", "Berapa"]
        ]
      },
      {
        code: "MATERI VIDEO 5 TENTANG KATA TUNJUK KATA BENDA & PAKAIAN",
        kotobaNote: "",
        kotoba: [
          ["この", "kono", "Ini"],
          ["その", "sono", "Itu"],
          ["あの", "ano", "Itu (Jauh)"],
          ["ティーシャツ", "tii shatsu", "T-shirt"]
        ]
      },
      {
        code: "MATERI VIDEO 8 TENTANG MAKANAN, BUAH, SAYUR & BAHASA",
        kotobaNote: "",
        kotoba: [
          ["にく", "niku", "Daging"],
          ["とりにく", "toriniku", "Daging ayam"],
          ["ぎゅうにく", "gyuuniku", "Daging sapi"],
          ["ぶたにく", "butaniku", "Daging babi"],
          ["さかな", "sakana", "Ikan"],
          ["スープ", "suupu", "Sup"],
          ["とんかつ", "tonkatsu", "Babi goreng tepung"],
          ["イチゴ", "ichigo", "Strawberry"],
          ["リンゴ", "ringo", "Apel"],
          ["やさい", "yasai", "Sayur"],
          ["～ご", "-go", "~Bahasa"],
          ["えいご", "eigo", "Bahasa inggris"]
        ]
      },
      {
        code: "MATERI VIDEO 9 TENTANG MINUMAN & NEGARA",
        kotobaNote: "",
        kotoba: [
          ["おちゃ", "ocha", "Teh hijau"],
          ["こうちゃ", "koucha", "Teh hitam"],
          ["ワイン", "wain", "Wine"],
          ["ビール", "biiru", "Bir"],
          ["アメリカ", "amerika", "Amerika"],
          ["ドイツ", "doitsu", "Jerman"],
          ["フランス", "furansu", "Prancis"],
          ["インド", "indo", "India"],
          ["にほん", "nihon", "Jepang"],
          ["インドネシア", "indoneshia", "Indonesia"],
          ["かんこく", "kankoku", "Korea"]
        ]
      },
      {
        code: "MATERI VIDEO 10 TENTANG MAKANAN, MINUMAN, HITUNGAN & PEMESANAN",
        kotobaNote: "",
        kotoba: [
          ["カレー", "karee", "Kari"],
          ["コーヒー", "koohii", "Kopi"],
          ["ごはん", "gohan", "Nasi"],
          ["ライス", "raisu", "Nasi"],
          ["ジュース", "juusu", "Jus"],
          ["～つ", "-tsu", "~Hitungan"],
          ["ちゅうもん", "chuumon", "Pesan / Order"]
        ]
      },
      {
        code: "MATERI VIDEO 11 TENTANG BARANG PRIBADI & UNGKAPAN MAKAN",
        kotobaNote: "",
        kotoba: [
          ["さいふ", "saifu", "Dompet"],
          ["ごちそうさまでした", "gochisousama deshita", "Terima kasih makanannya"],
          ["かばん", "kaban", "Tas"],
          ["とけい", "tokei", "Jam"]
        ]
      }
    ]
  }
];
