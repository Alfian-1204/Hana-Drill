/* Hana Drill — materi3.js
   Data bacaan terstruktur Lesson 3 (Hiragana & Katakana). */
window.HANA = window.HANA || {};
HANA.GUIDE = HANA.GUIDE || {};
HANA.GUIDE[3] = [
  {
    id: "l3-1",
    title: "Menanyakan dan Menyatakan Waktu (Jam dan Menit)",
    subtitle: "いま なんじですか — POINT I",
    situation: "Menanyakan jam saat ini di asrama atau ketika menghubungi perpustakaan.",
    kaiwa: [
      {
        speaker: "Pembicara A",
        role: "Penanya",
        side: "a",
        jp: "すみません。いま なんじですか。",
        romaji: "Sumimasen. Ima nanji desu ka.",
        id: "Permisi. Sekarang jam berapa?"
      },
      {
        speaker: "Pembicara B",
        role: "Penjawab",
        side: "b",
        jp: "さんじです。",
        romaji: "Sanji desu.",
        id: "Jam tiga."
      },
      {
        speaker: "Pembicara A",
        role: "Penanya",
        side: "a",
        jp: "そうですか。ありがとうございます。",
        romaji: "Sou desu ka. Arigatou gozaimasu.",
        id: "Begitu ya. Terima kasih."
      }
    ],
    sections: [
      {
        code: "POINT I",
        kotobaNote: "Kosakata dasar untuk menanyakan dan menyebutkan waktu (jam dan menit).",
        kotoba: [
          ["いま", "ima", "sekarang"],
          ["なんじ", "nanji", "jam berapa / pukul berapa"],
          ["〜じ", "~ji", "pukul ~ / jam ~"],
          ["〜ふん / 〜ぷん", "~fun / ~pun", "menit ke- ~"],
          ["はん", "han", "setengah (30 menit)"]
        ],
        bunpou: {
          pattern: "いま なんじですか。 / 〜じ（〜ふん・はん）です。",
          desc: "Digunakan untuk menanyakan waktu saat ini dan menjawabnya dengan sopan menggunakan akhiran です.",
          exampleJp: "いま なんじですか。— じゅうじです。",
          exampleId: "Sekarang jam berapa? — Jam sepuluh.",
          breakdown: [
            "いま = sekarang",
            "なん = apa",
            "じ = jam / pukul",
            "〜じ（〜ふん・はん）です = pukul ~ (lewat ~ menit / setengah)"
          ]
        }
      }
    ],
    coreKotoba: [
      [1, "いま", "ima", "sekarang"],
      [2, "なんじ", "nanji", "jam berapa"],
      [3, "〜じ", "~ji", "pukul / jam"],
      [4, "〜ふん", "~fun", "menit"],
      [5, "〜ぷん", "~pun", "menit (perubahan bunyi)"],
      [6, "はん", "han", "setengah"]
    ],
    notes: [
      "Jangan lupa menyertakan です di akhir kalimat sebagai tanda bahasa sopan.",
      "Angka 30 menit pada jam dapat dinyatakan dengan 〜じはん (misalnya 9:30 menjadi くじはん)."
    ],
    summaryTable: [
      ["Bertanya jam sekarang", "いま なんじですか。", "Sekarang jam berapa?"],
      ["Menyatakan jam bulat", "〜じです。", "Pukul ~."],
      ["Menyatakan jam dan menit / setengah", "〜じ 〜ふん・ぷん / 〜じはんです。", "Pukul ~ lewat ~ menit / pukul ~ lewat tiga puluh."]
    ],
    takeaways: [
      "Gunakan なんじ untuk menanyakan pukul berapa.",
      "Akhiri kalimat pernyataan waktu dengan です.",
      "Pelafalan menit memakai ふん atau ぷん tergantung angka sebelumnya."
    ]
  },
  {
    id: "l3-2",
    title: "Menanyakan Rentang Waktu dan Hari Libur",
    subtitle: "なんじから なんじまでですか — POINT I, II & III",
    situation: "Menanyakan jam buka-tutup dan hari libur suatu tempat layanan, bank, kantor pos, atau jadwal.",
    kaiwa: [
      {
        speaker: "Pembicara A",
        role: "Penelepon",
        side: "a",
        jp: "すみません。そちらは なんじから なんじまでですか。",
        romaji: "Sumimasen. Sochira wa nanji kara nanji made desu ka.",
        id: "Permisi. Di sana dari jam berapa sampai jam berapa?"
      },
      {
        speaker: "Pembicara B",
        role: "Petugas",
        side: "b",
        jp: "くじから ごじまでです。",
        romaji: "Kuji kara goji made desu.",
        id: "Dari jam 9 sampai jam 5."
      },
      {
        speaker: "Pembicara A",
        role: "Penelepon",
        side: "a",
        jp: "そうですか。やすみは いつですか。",
        romaji: "Sou desu ka. Yasumi wa itsu desu ka.",
        id: "Begitu ya. Liburnya kapan?"
      },
      {
        speaker: "Pembicara B",
        role: "Petugas",
        side: "b",
        jp: "げつようびです。",
        romaji: "Getsuyoubi desu.",
        id: "Hari Senin."
      }
    ],
    sections: [
      {
        code: "POINT I & III",
        kotobaNote: "Kosakata keterangan waktu dalam sehari, tempat layanan, dan jadwal.",
        kotoba: [
          ["ごぜん", "gozen", "AM / pagi sampai sebelum siang"],
          ["ごご", "gogo", "PM / siang sampai malam"],
          ["ぎんこう", "ginkou", "bank"],
          ["たいいくかん", "taiikukan", "gedung olahraga / gimnasium"],
          ["としょかん", "toshokan", "perpustakaan"],
          ["ゆうびんきょく", "yuubinkyoku", "kantor pos"],
          ["じゅぎょう", "jugyou", "pelajaran / kelas"],
          ["テスト", "tesuto", "tes / ujian"],
          ["じかん", "jikan", "waktu / jam durasi"]
        ],
        bunpou: {
          pattern: "めいし（じかん・ようび・ばしょ）から めいし（じかん・ようび・ばしょ）までです。",
          desc: "Partikel から (dari) menunjukkan titik awal dan まで (sampai) menunjukkan titik akhir untuk waktu, hari, maupun tempat.",
          exampleJp: "としょかんは げつようびから きんようびまでです。",
          exampleId: "Perpustakaan buka dari hari Senin sampai hari Jumat.",
          breakdown: [
            "から = dari (titik awal waktu, hari, atau tempat)",
            "まで = sampai (titik akhir waktu, hari, atau tempat)",
            "ごぜん / ごご = keterangan waktu pagi/AM atau siang-malam/PM"
          ]
        }
      },
      {
        code: "POINT II",
        kotobaNote: "Kosakata nama-nama hari dalam seminggu dan kata tanya hari.",
        kotoba: [
          ["げつようび", "getsuyoubi", "hari Senin"],
          ["かようび", "kayoubi", "hari Selasa"],
          ["すいようび", "suiyoubi", "hari Rabu"],
          ["もくようび", "mokuyoubi", "hari Kamis"],
          ["きんようび", "kinyoubi", "hari Jumat"],
          ["どようび", "doyoubi", "hari Sabtu"],
          ["にちようび", "nichiyoubi", "hari Minggu"],
          ["なんようび", "nanyoubi", "hari apa"]
        ],
        bunpou: {
          pattern: "〜ようびです。",
          desc: "Menyatakan nama hari dalam seminggu dengan menambahkan 〜ようび pada kata dasar hari.",
          exampleJp: "やすみは げつようびです。",
          exampleId: "Liburnya hari Senin.",
          breakdown: [
            "ようび = hari (dalam sepekan)",
            "なんようび = hari apa"
          ]
        }
      }
    ],
    coreKotoba: [
      [1, "ごぜん", "gozen", "AM / sebelum siang"],
      [2, "ごご", "gogo", "PM / siang-malam"],
      [3, "ぎんこう", "ginkou", "bank"],
      [4, "たいいくかん", "taiikukan", "gedung olahraga"],
      [5, "としょかん", "toshokan", "perpustakaan"],
      [6, "ゆうびんきょく", "yuubinkyoku", "kantor pos"],
      [7, "じゅぎょう", "jugyou", "pelajaran"],
      [8, "テスト", "tesuto", "tes"],
      [9, "じかん", "jikan", "waktu"],
      [10, "げつようび", "getsuyoubi", "hari Senin"],
      [11, "かようび", "kayoubi", "hari Selasa"],
      [12, "すいようび", "suiyoubi", "hari Rabu"],
      [13, "もくようび", "mokuyoubi", "hari Kamis"],
      [14, "きんようび", "kinyoubi", "hari Jumat"],
      [15, "どようび", "doyoubi", "hari Sabtu"],
      [16, "にちようび", "nichiyoubi", "hari Minggu"],
      [17, "なんようび", "nanyoubi", "hari apa"]
    ],
    notes: [
      "から dan まで dapat dipakai tidak hanya untuk jam, tetapi juga hari (げつようびから きんようびまで) dan tempat (にほんから インドネシアまで).",
      "Untuk menanyakan jam mulai sampai selesai suatu acara atau jadwal, gunakan なんじから なんじまでですか."
    ],
    summaryTable: [
      ["Menanyakan rentang jam", "なんじから なんじまでですか。", "Dari jam berapa sampai jam berapa?"],
      ["Menyatakan rentang waktu/hari/tempat", "〜から 〜までです。", "Dari ~ sampai ~."],
      ["Menyatakan hari", "げつようび / かようび / すいようび / もくようび / きんようび / どようび / にちようび", "Senin / Selasa / Rabu / Kamis / Jumat / Sabtu / Minggu"]
    ],
    takeaways: [
      "から menandakan awal dan まで menandakan akhir.",
      "Hafalkan urutan hari dari げつようび hingga にちようび.",
      "Gunakan ごぜん dan ごご untuk memperjelas waktu 12 jam."
    ]
  },
  {
    id: "l3-3",
    title: "Menyatakan Objek Kegiatan dengan Partikel を",
    subtitle: "なにをしますか — POINT I",
    situation: "Membicarakan jadwal tahunan dan kegiatan yang dilakukan pada suatu acara seperti pesta atau hanami.",
    kaiwa: [
      {
        speaker: "Pembicara A",
        role: "Guru / Pembicara",
        side: "a",
        jp: "これは いちねんの スケジュールです。ごがつ にじゅういちにちは りゅうがくせい パーティーです。",
        romaji: "Kore wa ichinen no sukejuuru desu. Gogatsu nijuichinichi wa ryuugakusei paatii desu.",
        id: "Ini adalah jadwal satu tahun. Tanggal 21 Mei adalah pesta pelajar internasional."
      },
      {
        speaker: "Pembicara B",
        role: "Siswa / Lawan bicara",
        side: "b",
        jp: "わあ、パーティー！いいですね。なにをしますか。",
        romaji: "Waa, paatii! Ii desu ne. Nani o shimasu ka.",
        id: "Wah, pesta! Bagus ya. Melakukan apa?"
      },
      {
        speaker: "Pembicara A",
        role: "Guru / Pembicara",
        side: "a",
        jp: "りょうりを たべます。ビールを のみます。",
        romaji: "Ryouri o tabemasu. Biiru o nomimasu.",
        id: "Makan masakan. Minum bir."
      }
    ],
    sections: [
      {
        code: "POINT I",
        kotobaNote: "Kosakata jadwal, kata kerja aktivitas, dan istilah acara/makanan.",
        kotoba: [
          ["スケジュール", "sukejuuru", "jadwal"],
          ["パーティー", "paatii", "pesta"],
          ["いちねん", "ichinen", "satu tahun"],
          ["なに", "nani", "apa"],
          ["のみます", "nomimasu", "minum"],
          ["たべます", "tabemasu", "makan"],
          ["します", "shimasu", "melakukan"],
          ["みます", "mimasu", "melihat / menonton"],
          ["アルバイト", "arubaito", "kerja paruh waktu"],
          ["スキー", "sukii", "ski"],
          ["バーベキュー", "baabekyuu", "barbekyu"],
          ["はなび", "hanabi", "kembang api"],
          ["（お）はなみ", "(o)hanami", "melihat bunga (sakura)"],
          ["（お）まつり", "(o)matsuri", "festival / perayaan"],
          ["（お）さけ", "(o)sake", "minuman keras / sake"],
          ["（お）すし", "(o)sushi", "sushi"],
          ["ホームステイ", "hoomusutei", "homestay"]
        ],
        bunpou: {
          pattern: "めいし（N）を どうし（V）。",
          desc: "Partikel を menghubungkan kata benda objek dengan kata kerja transitif. Tidak memiliki arti khusus dalam bahasa Indonesia.",
          exampleJp: "りょうりを たべます。 / さくらを みます。",
          exampleId: "Makan masakan. / Melihat bunga sakura.",
          breakdown: [
            "を = penanda objek kata kerja",
            "なにをしますか = melakukan apa?",
            "たべます / のみます / します / みます = kata kerja bentuk sopan"
          ]
        }
      }
    ],
    coreKotoba: [
      [1, "スケジュール", "sukejuuru", "jadwal"],
      [2, "パーティー", "paatii", "pesta"],
      [3, "いちねん", "ichinen", "satu tahun"],
      [4, "なに", "nani", "apa"],
      [5, "のみます", "nomimasu", "minum"],
      [6, "たべます", "tabemasu", "makan"],
      [7, "します", "shimasu", "melakukan"],
      [8, "みます", "mimasu", "melihat / menonton"],
      [9, "アルバイト", "arubaito", "kerja paruh waktu"],
      [10, "スキー", "sukii", "ski"],
      [11, "バーベキュー", "baabekyuu", "barbekyu"],
      [12, "はなび", "hanabi", "kembang api"],
      [13, "はなみ", "hanami", "hanami"],
      [14, "まつり", "matsuri", "festival"],
      [15, "さけ", "sake", "sake / minuman beralkohol"],
      [16, "すし", "sushi", "sushi"],
      [17, "ホームステイ", "hoomusutei", "homestay"]
    ],
    notes: [
      "Partikel を ditulis dengan huruf ひらがな を, tetapi dibaca 'o'.",
      "Gunakan なにをしますか untuk menanyakan kegiatan atau aktivitas apa yang dilakukan."
    ],
    summaryTable: [
      ["Menyatakan objek kegiatan", "N を V。", "Melakukan V terhadap N."],
      ["Bertanya aktivitas", "なにをしますか。", "Melakukan apa?"]
    ],
    takeaways: [
      "Partikel を menandai objek dari kata kerja seperti たべます, のみます, みます, dan します.",
      "Kata benda serapan asing ditulis dengan katakana seperti パーティー, バーベキュー, ホームステイ."
    ]
  },
  {
    id: "l3-4",
    title: "Menyatakan Tujuan Perpindahan dengan Partikel へ",
    subtitle: "どこへ いきますか — POINT I",
    situation: "Membicarakan rencana perjalanan wisata atau tujuan pergi pada jadwal tertentu.",
    kaiwa: [
      {
        speaker: "Pembicara A",
        role: "Penanya",
        side: "a",
        jp: "あ、ろくがつ にじゅうよっかは バス りょこう。どこへ いきますか。",
        romaji: "A, rokugatsu nijuuyokka wa basu ryokou. Doko e ikimasu ka.",
        id: "Ah, tanggal 24 Juni ada wisata bus. Pergi ke mana?"
      },
      {
        speaker: "Pembicara B",
        role: "Penjawab",
        side: "b",
        jp: "ふじさんへ いきます。",
        romaji: "Fujisan e ikimasu.",
        id: "Pergi ke Gunung Fuji."
      }
    ],
    sections: [
      {
        code: "POINT I",
        kotobaNote: "Kosakata tempat, transportasi, dan kata kerja perpindahan.",
        kotoba: [
          ["うみ", "umi", "laut"],
          ["こうえん", "kouen", "taman"],
          ["バス", "basu", "bus"],
          ["かえります", "kaerimasu", "pulang / kembali"],
          ["いきます", "ikimasu", "pergi"],
          ["きます", "kimasu", "datang"]
        ],
        bunpou: {
          pattern: "めいし（ばしょ）へ いきます / かえります / きます。",
          desc: "Partikel へ menghubungkan kata benda tempat dengan kata kerja yang menyatakan arah atau tujuan perpindahan.",
          exampleJp: "ふじさんへ いきます。 / くにへ かえります。",
          exampleId: "Pergi ke Gunung Fuji. / Pulang ke negara asal.",
          breakdown: [
            "へ = partikel arah/tujuan (ditulis へ, dibaca 'e')",
            "どこへ いきますか = pergi ke mana?",
            "いきます / かえります / きます = pergi / pulang / datang"
          ]
        }
      }
    ],
    coreKotoba: [
      [1, "うみ", "umi", "laut"],
      [2, "こうえん", "kouen", "taman"],
      [3, "バス", "basu", "bus"],
      [4, "かえります", "kaerimasu", "pulang"],
      [5, "いきます", "ikimasu", "pergi"],
      [6, "きます", "kimasu", "datang"]
    ],
    notes: [
      "Partikel tujuan ditulis へ, namun dibaca 'e'.",
      "Gunakan どこへ いきますか untuk menanyakan tempat tujuan."
    ],
    summaryTable: [
      ["Menyatakan tujuan pergi/pulang/datang", "N（ばしょ）へ いきます・かえります・きます。", "Pergi/pulang/datang ke N."],
      ["Bertanya tujuan", "どこへ いきますか。", "Pergi ke mana?"]
    ],
    takeaways: [
      "Gunakan へ bersama kata kerja gerak seperti いきます, かえります, dan きます.",
      "Huruf へ sebagai partikel dibaca 'e'."
    ]
  },
  {
    id: "l3-5",
    title: "Musim, Liburan, dan Bentuk Negatif Kata Kerja (〜ません)",
    subtitle: "いいえ、かえりません — POINT I",
    situation: "Membicarakan rencana pulang ke negara asal saat liburan musim panas atau musim dingin.",
    kaiwa: [
      {
        speaker: "Pembicara A",
        role: "Pembicara A",
        side: "a",
        jp: "はちがつ ふつかから はちがつ にじゅうよっかまで なつやすみですね。",
        romaji: "Hachigatsu futsuka kara hachigatsu nijuuyokka made natsuyasumi desu ne.",
        id: "Dari tanggal 2 Agustus sampai tanggal 24 Agustus adalah libur musim panas ya."
      },
      {
        speaker: "Pembicara B",
        role: "Pembicara B",
        side: "b",
        jp: "わたしは なつやすみ、くにへ かえります。",
        romaji: "Watashi wa natsuyasumi, kuni e kaerimasu.",
        id: "Saat libur musim panas, saya pulang ke negara asal."
      },
      {
        speaker: "Pembicara A",
        role: "Pembicara A",
        side: "a",
        jp: "パクさんも なつやすみ くにへ かえりますか。",
        romaji: "Paku-san mo natsuyasumi kuni e kaerimasu ka.",
        id: "Apakah Paku-san juga pulang ke negara asal saat libur musim panas?"
      },
      {
        speaker: "Pembicara B",
        role: "Pembicara B",
        side: "b",
        jp: "いいえ、かえりません。ふゆやすみ かえります。",
        romaji: "Iie, kaerimasen. Fuyuyasumi kaerimasu.",
        id: "Tidak, tidak pulang. Akan pulang saat libur musim dingin."
      }
    ],
    sections: [
      {
        code: "POINT I",
        kotobaNote: "Kosakata empat musim dan jenis liburan.",
        kotoba: [
          ["はる", "haru", "musim semi (sekitar bulan 3–5)"],
          ["なつ", "natsu", "musim panas (sekitar bulan 6–8)"],
          ["あき", "aki", "musim gugur (sekitar bulan 9–11)"],
          ["ふゆ", "fuyu", "musim dingin (sekitar bulan 12–2)"],
          ["なつやすみ", "natsuyasumi", "libur musim panas"],
          ["ふゆやすみ", "fuyuyasumi", "libur musim dingin"],
          ["はるやすみ", "haruyasumi", "libur musim semi"],
          ["〜やすみ", "~yasumi", "libur ~"]
        ],
        bunpou: {
          pattern: "どうし（〜ます）→ どうし（〜ません）",
          desc: "Untuk mengubah kata kerja bentuk sopan positif menjadi bentuk negatif, ubah akhiran ます menjadi ません.",
          exampleJp: "かえります → かえりません。 / たべます → たべません。",
          exampleId: "Pulang → Tidak pulang. / Makan → Tidak makan.",
          breakdown: [
            "かえります → かえりません (pulang → tidak pulang)",
            "たべます → たべません (makan → tidak makan)",
            "します → しません (melakukan → tidak melakukan)",
            "いきます → いきません (pergi → tidak pergi)"
          ]
        }
      }
    ],
    coreKotoba: [
      [1, "はる", "haru", "musim semi"],
      [2, "なつ", "natsu", "musim panas"],
      [3, "あき", "aki", "musim gugur"],
      [4, "ふゆ", "fuyu", "musim dingin"],
      [5, "なつやすみ", "natsuyasumi", "libur musim panas"],
      [6, "ふゆやすみ", "fuyuyasumi", "libur musim dingin"],
      [7, "はるやすみ", "haruyasumi", "libur musim semi"],
      [8, "やすみ", "yasumi", "libur / istirahat"]
    ],
    notes: [
      "Bentuk negatif sopan dari kata kerja dibentuk dengan mengganti ます menjadi ません.",
      "Contoh: いきます → いきません, します → しません, みます → みません."
    ],
    summaryTable: [
      ["Bentuk positif sopan", "〜ます", "Melakukan / pergi / makan / pulang"],
      ["Bentuk negatif sopan", "〜ません", "Tidak melakukan / tidak pergi / tidak makan / tidak pulang"]
    ],
    takeaways: [
      "Ubah 〜ます menjadi 〜ません untuk menyatakan bentuk negatif sopan.",
      "Kenali kosakata musim dan liburan seperti なつやすみ dan ふゆやすみ."
    ]
  },
  {
    id: "l3-6",
    title: "Menyatakan Tempat Berlangsungnya Kegiatan dengan Partikel で",
    subtitle: "ほっかいどうで スキーをします — POINT I",
    situation: "Bercakap-cakap di kelas mengenai rencana aktivitas saat libur musim dingin atau liburan lainnya.",
    kaiwa: [
      {
        speaker: "Pembicara A",
        role: "Penanya",
        side: "a",
        jp: "ダニエルさんは ふゆやすみ なにをしますか。",
        romaji: "Danieru-san wa fuyuyasumi nani o shimasu ka.",
        id: "Daniel-san saat libur musim dingin melakukan apa?"
      },
      {
        speaker: "Pembicara B",
        role: "Penjawab",
        side: "b",
        jp: "ほっかいどうへ いきます。ほっかいどうで スキーをします。",
        romaji: "Hokkaidou e ikimasu. Hokkaidou de sukii o shimasu.",
        id: "Pergi ke Hokkaido. Bermain ski di Hokkaido."
      },
      {
        speaker: "Pembicara A",
        role: "Penanggap",
        side: "a",
        jp: "いいですね。",
        romaji: "Ii desu ne.",
        id: "Bagus ya."
      }
    ],
    sections: [
      {
        code: "POINT I",
        kotobaNote: "Kosakata lokasi wisata, bekal, dan aktivitas liburan.",
        kotoba: [
          ["スキーをします", "sukii o shimasu", "bermain ski"],
          ["ほっかいどう", "hokkaidou", "Hokkaido"],
          ["（お）べんとう", "(o)bentou", "bekal makan siang"],
          ["こうえん", "kouen", "taman"],
          ["はかた", "hakata", "Hakata"],
          ["あおもり", "aomori", "Aomori"],
          ["きょうと", "kyouto", "Kyoto"]
        ],
        bunpou: {
          pattern: "めいし（ばしょ）で どうし（V）。",
          desc: "Partikel で menunjukkan lokasi atau tempat di mana suatu kegiatan atau aksi dilakukan.",
          exampleJp: "ほっかいどうで スキーをします。 / こうえんで バーベキューをします。",
          exampleId: "Bermain ski di Hokkaido. / Melakukan barbekyu di taman.",
          breakdown: [
            "で = partikel penunjuk tempat berlangsungnya aktivitas",
            "へ = partikel arah tujuan (digunakan pada いきます)"
          ]
        }
      }
    ],
    coreKotoba: [
      [1, "スキーをします", "sukii o shimasu", "bermain ski"],
      [2, "ほっかいどう", "hokkaidou", "Hokkaido"],
      [3, "べんとう", "bentou", "bekal"],
      [4, "こうえん", "kouen", "taman"],
      [5, "はかた", "hakata", "Hakata"],
      [6, "あおもり", "aomori", "Aomori"],
      [7, "きょうと", "kyouto", "Kyoto"]
    ],
    notes: [
      "Bedakan へ (arah tujuan pergi/pulang/datang) dan で (tempat melakukan suatu kegiatan).",
      "Pada percakapan, へ menunjukkan tujuan ke tempat (ほっかいどうへ いきます), lalu で menunjukkan lokasi kegiatan (ほっかいどうで スキーをします)."
    ],
    summaryTable: [
      ["Tempat melakukan kegiatan", "N（ばしょ）で V。", "Melakukan V di tempat N."],
      ["Tujuan perpindahan", "N（ばしょ）へ いきます。", "Pergi ke tempat N."]
    ],
    takeaways: [
      "Partikel で menandai tempat terjadinya aksi.",
      "Gunakan へ untuk tujuan gerak dan で untuk lokasi aktivitas."
    ]
  },
  {
    id: "l3-8",
    title: "Rutinitas Harian dan Pertanyaan Kebiasaan Sehari-hari",
    subtitle: "まいにち あさごはんを たべますか — POINT I",
    situation: "Bertanya dan menjawab tentang kebiasaan atau rutinitas sehari-hari seperti sarapan, membaca koran, atau belajar.",
    kaiwa: [
      {
        speaker: "Pembicara A",
        role: "Penanya",
        side: "a",
        jp: "パクさん、それは あさごはんですか。",
        romaji: "Paku-san, sore wa asagohan desu ka.",
        id: "Paku-san, itu sarapan?"
      },
      {
        speaker: "Pembicara B",
        role: "Penjawab",
        side: "b",
        jp: "はい。ダニエルさんは まいにち あさごはんを たべますか。",
        romaji: "Hai. Danieru-san wa mainichi asagohan o tabemasu ka.",
        id: "Ya. Apakah Daniel-san setiap hari makan sarapan?"
      },
      {
        speaker: "Pembicara A",
        role: "Penjawab",
        side: "a",
        jp: "はい、たべます。",
        romaji: "Hai, tabemasu.",
        id: "Ya, makan."
      }
    ],
    sections: [
      {
        code: "POINT I",
        kotobaNote: "Kosakata waktu harian, makanan/minuman, media, dan kata kerja rutinitas.",
        kotoba: [
          ["あさ", "asa", "pagi"],
          ["よる", "yoru", "malam"],
          ["まいあさ", "maiasa", "setiap pagi"],
          ["まいばん", "maiban", "setiap malam"],
          ["まいにち", "mainichi", "setiap hari"],
          ["あさごはん", "asagohan", "sarapan / makan pagi"],
          ["ひるごはん", "hirugohan", "makan siang"],
          ["ぎゅうにゅう", "gyuunyuu", "susu"],
          ["サラダ", "sarada", "salad"],
          ["しんぶん", "shinbun", "koran"],
          ["インターネット", "intaanetto", "internet"],
          ["よみます", "yomimasu", "membaca"],
          ["（〜を）べんきょうします", "(~o) benkyou shimasu", "belajar (~)"],
          ["（〜を）ききます", "(~o) kikimasu", "mendengarkan (~)"],
          ["シーディー", "shiidii", "CD"],
          ["たまご", "tamago", "telur"],
          ["（〜を）たべます", "(~o) tabemasu", "makan (~)"],
          ["（〜へ）いきます", "(~e) ikimasu", "pergi (ke ~)"],
          ["（〜を）みます", "(~o) mimasu", "melihat / menonton (~)"]
        ],
        bunpou: {
          pattern: "まいにち / まいあさ / まいばん ＋ めいし（N）を どうし（V）か。",
          desc: "Digunakan untuk menanyakan suatu kegiatan atau kebiasaan yang dilakukan setiap hari, pagi, malam, atau keterangan waktu lainnya.",
          exampleJp: "まいにち あさごはんを たべますか。— はい、たべます。／ いいえ、たべません。",
          exampleId: "Apakah setiap hari sarapan? — Ya, makan. / Tidak, tidak makan.",
          breakdown: [
            "まい = setiap",
            "まいにち = setiap hari",
            "まいあさ = setiap pagi",
            "まいばん = setiap malam",
            "か = partikel penanda kalimat tanya"
          ]
        }
      }
    ],
    coreKotoba: [
      [1, "あさ", "asa", "pagi"],
      [2, "よる", "yoru", "malam"],
      [3, "まいあさ", "maiasa", "setiap pagi"],
      [4, "まいばん", "maiban", "setiap malam"],
      [5, "まいにち", "mainichi", "setiap hari"],
      [6, "あさごはん", "asagohan", "sarapan"],
      [7, "ひるごはん", "hirugohan", "makan siang"],
      [8, "ぎゅうにゅう", "gyuunyuu", "susu"],
      [9, "サラダ", "sarada", "salad"],
      [10, "しんぶん", "shinbun", "koran"],
      [11, "インターネット", "intaanetto", "internet"],
      [12, "よみます", "yomimasu", "membaca"],
      [13, "べんきょうします", "benkyou shimasu", "belajar"],
      [14, "ききます", "kikimasu", "mendengarkan"],
      [15, "シーディー", "shiidii", "CD"],
      [16, "たまご", "tamago", "telur"]
    ],
    notes: [
      "Awalan まい berarti 'setiap' dan dapat digabungkan dengan satuan waktu seperti にち (hari), あさ (pagi), dan ばん (malam).",
      "Jawaban singkat atas pertanyaan 〜ますか adalah はい、〜ます atau いいえ、〜ません."
    ],
    summaryTable: [
      ["Menanyakan rutinitas", "まいにち／まいあさ／まいばん N を V か。", "Apakah setiap hari/pagi/malam melakukan V terhadap N?"],
      ["Jawaban ya", "はい、V（ます）。", "Ya, (melakukan)."],
      ["Jawaban tidak", "いいえ、V（ません）。", "Tidak, (tidak melakukan)."]
    ],
    takeaways: [
      "まいにち berarti setiap hari, まいあさ setiap pagi, dan まいばん setiap malam.",
      "Pasangkan kata benda dengan kata kerja yang sesuai: しんぶんを よみます, シーディーを ききます, あさごはんを たべます."
    ]
  },
  {
    id: "l3-10",
    title: "Menyatakan Waktu Terjadinya Perbuatan dengan Partikel に",
    subtitle: "わたしは まいにち 8じはんに おきます — POINT I",
    situation: "Menanyakan dan menyatakan pukul berapa bangun tidur, makan, pergi, pulang, atau tidur setiap hari.",
    kaiwa: [
      {
        speaker: "Pembicara A",
        role: "Penanya",
        side: "a",
        jp: "パクさん あさ、なんじに おきますか。",
        romaji: "Paku-san asa, nanji ni okimasu ka.",
        id: "Paku-san pagi bangun jam berapa?"
      },
      {
        speaker: "Pembicara B",
        role: "Penjawab",
        side: "b",
        jp: "わたしは まいにち 8じはんに おきます。",
        romaji: "Watashi wa mainichi hachiji han ni okimasu.",
        id: "Saya setiap hari bangun pada jam 8:30."
      },
      {
        speaker: "Pembicara A",
        role: "Penanggap",
        side: "a",
        jp: "そうですか。",
        romaji: "Sou desu ka.",
        id: "Begitu ya."
      }
    ],
    sections: [
      {
        code: "POINT I",
        kotobaNote: "Kosakata tempat dan kata kerja aktivitas harian.",
        kotoba: [
          ["かいしゃ", "kaisha", "perusahaan / kantor"],
          ["がっこう", "gakkou", "sekolah"],
          ["ねます", "nemasu", "tidur"],
          ["おきます", "okimasu", "bangun tidur"],
          ["きます", "kimasu", "datang"],
          ["いきます", "ikimasu", "pergi"],
          ["かえります", "kaerimasu", "pulang"]
        ],
        bunpou: {
          pattern: "じかん（〜じ / 〜じはん）に どうし（V）。",
          desc: "Partikel に digunakan untuk menunjukkan keterangan waktu tertentu (pada/di pukul ~) terjadinya suatu perbuatan.",
          exampleJp: "わたしは まいにち 8じはんに おきます。",
          exampleId: "Saya setiap hari bangun pada jam 8:30.",
          breakdown: [
            "に = partikel penunjuk waktu spesifik (pada/di pukul ~)",
            "なんじに おきますか = bangun jam berapa?",
            "おきます / ねます = bangun tidur / tidur"
          ]
        }
      }
    ],
    coreKotoba: [
      [1, "かいしゃ", "kaisha", "kantor / perusahaan"],
      [2, "がっこう", "gakkou", "sekolah"],
      [3, "ねます", "nemasu", "tidur"],
      [4, "おきます", "okimasu", "bangun tidur"],
      [5, "いきます", "ikimasu", "pergi"],
      [6, "かえります", "kaerimasu", "pulang"],
      [7, "きます", "kimasu", "datang"]
    ],
    notes: [
      "Partikel に dipakai setelah keterangan waktu jam tertentu (seperti 6じに, 8じはんに).",
      "Kata seperti まいにち atau まいあさ umumnya tidak memerlukan partikel に."
    ],
    summaryTable: [
      ["Menyatakan jam kegiatan", "〜じ（はん）に V。", "Melakukan V pada pukul ~."],
      ["Bertanya jam kegiatan", "なんじに V か。", "Melakukan V pada pukul berapa?"]
    ],
    takeaways: [
      "Gunakan に setelah keterangan waktu jam untuk menyatakan waktu kegiatan.",
      "Kuasai kata kerja rutinitas: おきます, ねます, いきます, かえります, きます."
    ]
  },
  {
    id: "l3-11",
    title: "Menyatakan Rentang Jam Berlangsungnya Kegiatan",
    subtitle: "10じから 12じまで します — POINT I",
    situation: "Membicarakan kegiatan malam hari, belajar, bekerja, menonton TV, atau tidur dari jam berapa sampai jam berapa.",
    kaiwa: [
      {
        speaker: "Pembicara A",
        role: "Penanya",
        side: "a",
        jp: "よる なにを しますか。",
        romaji: "Yoru nani o shimasu ka.",
        id: "Malam melakukan apa?"
      },
      {
        speaker: "Pembicara B",
        role: "Penjawab",
        side: "b",
        jp: "うーん、インターネットを します。",
        romaji: "Uun, intaanetto o shimasu.",
        id: "Hmm, memakai/melakukan internet."
      },
      {
        speaker: "Pembicara A",
        role: "Penanya",
        side: "a",
        jp: "へえ、なんじから なんじまで しますか。",
        romaji: "Hee, nanji kara nanji made shimasu ka.",
        id: "Wah, dari jam berapa sampai jam berapa melakukannya?"
      },
      {
        speaker: "Pembicara B",
        role: "Penjawab",
        side: "b",
        jp: "よる 10じから 12じまで します。",
        romaji: "Yoru juuji kara juuniji made shimasu.",
        id: "Melakukannya dari jam 10 sampai jam 12 malam."
      }
    ],
    sections: [
      {
        code: "POINT I",
        kotobaNote: "Kosakata hiburan dan aktivitas sehari-hari.",
        kotoba: [
          ["テレビ", "terebi", "televisi"],
          ["ディーブイディー", "diibuidii", "DVD"],
          ["べんきょうします", "benkyou shimasu", "belajar"],
          ["はたらきます", "hatarakimasu", "bekerja"],
          ["ねます", "nemasu", "tidur"]
        ],
        bunpou: {
          pattern: "じかん（1）から じかん（2）まで どうし（V）。",
          desc: "Pola kalimat ini digunakan untuk menunjukkan kegiatan atau aksi yang berlangsung dari pukul tertentu sampai pukul tertentu.",
          exampleJp: "9じから 12じまで べんきょうします。",
          exampleId: "Belajar dari jam 9 sampai jam 12.",
          breakdown: [
            "〜から = dari pukul ~",
            "〜まで = sampai pukul ~",
            "なんじから なんじまで しますか = melakukan dari jam berapa sampai jam berapa?"
          ]
        }
      }
    ],
    coreKotoba: [
      [1, "テレビ", "terebi", "televisi"],
      [2, "ディーブイディー", "diibuidii", "DVD"],
      [3, "べんきょうします", "benkyou shimasu", "belajar"],
      [4, "はたらきます", "hatarakimasu", "bekerja"],
      [5, "ねます", "nemasu", "tidur"]
    ],
    notes: [
      "Dapat dikombinasikan dengan keterangan waktu seperti ごぜん, ごご, あさ, atau よる.",
      "Contoh: ごご 10じから ごぜん 5じまで ねます (tidur dari jam 10 malam sampai jam 5 pagi)."
    ],
    summaryTable: [
      ["Rentang jam suatu aksi", "〜じから 〜じまで V。", "Melakukan V dari jam ~ sampai jam ~."],
      ["Bertanya rentang jam aksi", "なんじから なんじまで V か。", "Melakukan V dari jam berapa sampai jam berapa?"]
    ],
    takeaways: [
      "Gunakan 〜から 〜まで sebelum kata kerja untuk menyatakan durasi rentang waktu aktivitas.",
      "Kosakata tambahan penting: テレビ, べんきょうします, はたらきます."
    ]
  },
  {
    id: "l3-12",
    title: "Menyatakan Tidak Pergi ke Mana Pun dengan どこへも",
    subtitle: "どこへも いきません — POINT I",
    situation: "Menanyakan ke mana pergi pada sore hari dan menyatakan tidak pergi ke mana pun atau pergi ke tempat tertentu untuk beraktivitas.",
    kaiwa: [
      {
        speaker: "Pembicara A",
        role: "Penanya",
        side: "a",
        jp: "ナタポンさんは まいにち、ごご どこへ いきますか。",
        romaji: "Natapon-san wa mainichi, gogo doko e ikimasu ka.",
        id: "Natapon-san setiap hari, sore pergi ke mana?"
      },
      {
        speaker: "Pembicara B",
        role: "Penjawab",
        side: "b",
        jp: "どこへも いきません。パクさんは？",
        romaji: "Doko e mo ikimasen. Paku-san wa?",
        id: "Tidak pergi ke mana pun. Kalau Paku-san?"
      },
      {
        speaker: "Pembicara A",
        role: "Penjawab",
        side: "a",
        jp: "わたしは きっさてんへ いきます。きっさてんで にほんごを べんきょうします。",
        romaji: "Watashi wa kissaten e ikimasu. Kissaten de nihongo o benkyou shimasu.",
        id: "Saya pergi ke kafe/kedai kopi. Belajar bahasa Jepang di kafe."
      }
    ],
    sections: [
      {
        code: "POINT I",
        kotobaNote: "Kosakata tempat dan kata kerja tambahan.",
        kotoba: [
          ["どこへも", "doko e mo", "ke mana pun (diikuti bentuk negatif)"],
          ["きっさてん / カフェ", "kissaten / kafe", "kedai kopi / kafe"],
          ["としょかん", "toshokan", "perpustakaan"],
          ["かいます", "kaimasu", "membeli"],
          ["ききます", "kikimasu", "mendengarkan"]
        ],
        bunpou: {
          pattern: "どこへも ＋ どうし（ひてい／〜ません）。",
          desc: "Pola kalimat ini digunakan ketika menyatakan pembicara tidak pergi ke mana pun.",
          exampleJp: "どこへも いきません。",
          exampleId: "Tidak pergi ke mana pun.",
          breakdown: [
            "どこ = di mana / ke mana",
            "へも = ke mana pun",
            "いきません = tidak pergi (bentuk negatif)"
          ]
        }
      }
    ],
    coreKotoba: [
      [1, "どこへも", "doko e mo", "ke mana pun (negatif)"],
      [2, "きっさてん", "kissaten", "kedai kopi / kafe"],
      [3, "カフェ", "kafe", "kafe"],
      [4, "としょかん", "toshokan", "perpustakaan"],
      [5, "かいます", "kaimasu", "membeli"],
      [6, "ききます", "kikimasu", "mendengarkan"]
    ],
    notes: [
      "どこへも selalu dipasangkan dengan kata kerja bentuk negatif seperti いきません.",
      "Untuk menyatakan pergi ke suatu tempat lalu beraktivitas di sana, gabungkan pola 〜へ いきます dengan 〜で 〜を します."
    ],
    summaryTable: [
      ["Tidak pergi ke mana pun", "どこへも いきません。", "Tidak pergi ke mana pun."],
      ["Pergi ke tempat dan beraktivitas", "〜へ いきます。〜で 〜を V。", "Pergi ke ~. Melakukan V di ~."]
    ],
    takeaways: [
      "どこへも いきません berarti tidak pergi ke mana pun.",
      "Bedakan へ untuk tujuan pergi dan で untuk tempat melakukan kegiatan."
    ]
  },
{
  id: "l3-kotoba",
  isKotobaCard: true,
  kind: "kotoba",
  title: "Kotoba List (ことばリスト) — Video 1 s/d 12",
  subtitle: "Daftar kosakata per video · だい3か",
  focus: "Kumpulan kosakata penting Lesson 3 lengkap dengan bacaan kana, romaji, arti, dan audio.",
  sections: [
    {
      code: "MATERI VIDEO 1 TENTANG WAKTU, JAM, DAN MENIT",
      kotobaNote: "",
      kotoba: [
        ["いま", "ima", "Sekarang"],
        ["～じ", "-ji", "~Jam"],
        ["さんじ", "san-ji", "Jam 3"],
        ["～ふん", "-fun", "~Menit"],
        ["ごふん", "go-fun", "5 Menit"],
        ["～じはん", "-jihan", "~Jam setengah"],
        ["いちじかんはん", "ichijikan-han", "1 Jam setengah"],
        ["いちじはん", "ichi-han", "1 Jam setengah"]
      ]
    },
    {
      code: "MATERI VIDEO 2 TENTANG WAKTU HARIAN, TEMPAT, DAN KEGIATAN",
      kotobaNote: "",
      kotoba: [
        ["ごぜん", "gozen", "AM"],
        ["ごご", "gogo", "PM"],
        ["ひる", "hiru", "Siang"],
        ["ぎんこう", "ginkou", "Bank"],
        ["たいいくかん", "taiikukan", "Gymnasium"],
        ["としょかん", "toshokan", "Perpustakaan"],
        ["びょういん", "byouin", "Rumah sakit"],
        ["じかん", "jikan", "Waktu"],
        ["ゆうびんきょく", "yuubinkyoku", "Kantor pos"],
        ["じゅぎょう", "jugyou", "Kelas"],
        ["テスト", "tesuto", "Ujian"],
        ["やすみ", "yasumi", "Libur"]
      ]
    },
    {
      code: "MATERI VIDEO 3 TENTANG JADWAL, AKTIVITAS, DAN ACARA",
      kotobaNote: "",
      kotoba: [
        ["スケジュール", "sukejuuru", "Jadwal"],
        ["パーティー", "paatii", "Pesta"],
        ["りゅうがくせい", "ryuugakusei", "Pelajar asing"],
        ["いちねん", "ichinen", "1 Tahun"],
        ["なん", "nan", "Apa"],
        ["なに", "nani", "Apa"],
        ["のみます", "nomimasu", "Minum"],
        ["たべます", "tabemasu", "Makan"],
        ["します", "shimasu", "Melakukan"],
        ["みます", "mimasu", "Melihat"],
        ["アルバイト", "arubaito", "Kerja paruh waktu"],
        ["スキー", "sukii", "Ski"],
        ["バーベキュー", "baabekyuu", "Barbekyu"],
        ["はなび", "hanabi", "Kembang api"],
        ["はなみ", "hanami", "Melihat bunga sakura"],
        ["まつり", "matsuri", "Festival"],
        ["さけ", "sake", "Sake / Alkohol"],
        ["すし", "sushi", "Sushi"],
        ["いいですね", "ii desu ne", "Bagus ya"],
        ["ホームステイ", "hoomusutei", "Homestay"]
      ]
    },
    {
      code: "MATERI VIDEO 4 TENTANG TEMPAT, MAKANAN, DAN KEGIATAN SEHARI-HARI",
      kotobaNote: "",
      kotoba: [
        ["うみ", "umi", "Laut"],
        ["こうえん", "kouen", "Taman"],
        ["バス", "basu", "Bus"],
        ["ふじさん", "fujisan", "Gunung Fuji"],
        ["かえります", "kaerimasu", "Pulang"],
        ["いきます", "ikimasu", "Pergi"],
        ["まいあさ", "maiasa", "Setiap pagi"],
        ["まいばん", "maiban", "Setiap malam"],
        ["あさごはん", "asagohan", "Sarapan"],
        ["ひるごはん", "hirugohan", "Makan siang"],
        ["コンビニ", "konbini", "Minimarket"],
        ["ぎゅうにゅう", "gyuunyuu", "Susu sapi"],
        ["サラダ", "sarada", "Salad"],
        ["しんぶん", "shinbun", "Koran"],
        ["インターネット", "intaanetto", "Internet"],
        ["よみます", "yomimasu", "Membaca"],
        ["べんきょうします", "benkyou shimasu", "~Belajar"],
        ["ききます", "kikimasu", "~Mendengar"],
        ["シーディー", "shiidii", "CD"],
        ["たまご", "tamago", "Telor"],
        ["たべます", "tabemasu", "~Makan"],
        ["いきます", "ikimasu", "~Pergi"]
      ]
    },
    {
      code: "MATERI VIDEO 5 TENTANG MUSIM DAN LIBURAN",
      kotobaNote: "",
      kotoba: [
        ["はる", "haru", "Musim semi (Bulan 3-5)"],
        ["なつ", "natsu", "Musim panas (Bulan 6-8)"],
        ["あき", "aki", "Musim gugur (Bulan 9-11)"],
        ["ふゆ", "fuyu", "Musim dingin (Bulan 12-1)"],
        ["ゴールデンウィーク", "gooruden wiiku", "Golden week (Banyak perayaan pada April 29-Mei 5)"],
        ["なつやすみ", "natsuyasumi", "Libur musim panas"]
      ]
    },
    {
      code: "MATERI VIDEO 6 TENTANG AKTIVITAS DAN TEMPAT DI JEPANG",
      kotobaNote: "",
      kotoba: [
        ["スキーをします", "sukii o shimasu", "Bermain ski"],
        ["ほっかいどう", "hokkaidou", "Hokkaido"],
        ["さくら", "sakura", "Sakura"],
        ["べんとう", "bentou", "Bekal"]
      ]
    },
    {
      code: "MATERI VIDEO 8 TENTANG WAKTU DAN KEGIATAN HARIAN",
      kotobaNote: "",
      kotoba: [
        ["あさ", "asa", "Pagi"],
        ["よる", "yoru", "Malam"],
        ["まいにち", "mainichi", "Setiap hari"],
        ["みます", "mimasu", "~Melihat"]
      ]
    },
    {
      code: "MATERI VIDEO 9 TENTANG KATA TANYA, BENDA, DAN BELANJA",
      kotobaNote: "",
      kotoba: [
        ["なん", "nan", "Apa"],
        ["なに", "nani", "Apa"],
        ["～や", "-ya", "/Dan"],
        ["なにも", "nanimo", "Apapun"],
        ["うち", "uchi", "Rumah"],
        ["くだもの", "kudamono", "Buah"],
        ["チーズ", "chiizu", "Keju"],
        ["かいます", "kaimasu", "~Belanja"]
      ]
    },
    {
      code: "MATERI VIDEO 10 TENTANG KEGIATAN WAKTU TIDUR",
      kotobaNote: "",
      kotoba: [
        ["ねます", "nemasu", "Tidur"]
      ]
    },
    {
      code: "MATERI VIDEO 11 TENTANG TEMPAT DAN KATA KERJA KEGIATAN",
      kotobaNote: "",
      kotoba: [
        ["おきます", "okimasu", "Meletakkan"],
        ["かいしゃ", "kaisha", "Kantor"],
        ["がっこう", "gakkou", "Sekolah"],
        ["きます", "kimasu", "Bangun / Datang"],
        ["テレビ", "terebi", "Televisi"],
        ["ディーブイディー", "diibuidii", "DVD"],
        ["はたらきます", "hatarakimasu", "Bekerja"]
      ]
    },
    {
      code: "MATERI VIDEO 12 TENTANG KATA KETERANGAN TEMPAT",
      kotobaNote: "",
      kotoba: [
        ["どこえも", "doko e mo", "Kemanapun"]
      ]
    }
  ]
}
];
