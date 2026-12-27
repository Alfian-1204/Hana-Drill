/* Hana Drill — materi7.js
   Data bacaan terstruktur Lesson 7. */
window.HANA = window.HANA || {};
HANA.GUIDE = HANA.GUIDE || {};
HANA.GUIDE[7] = [
{
  "id": "l7-1",
  "title": "みちがわかりません",
  "subtitle": "Lokasi dan Letak Tempat — だい7か(1) POINT 1 & かいわ",
  "situation": "Seseorang tersesat ketika mencari rumah temannya. Ia bertanya kepada orang lain tentang lokasi tempat tertentu dan mempelajari cara menjelaskan letak suatu benda atau tempat menggunakan kata penunjuk lokasi.",
  "kaiwa": [
    {
      "speaker": "Pembicara A",
      "role": "Orang yang bertanya arah",
      "side": "a",
      "jp": "あのう、すみません。こうばんはどこにありますか。",
      "romaji": "Anou, sumimasen. Kouban wa doko ni arimasu ka.",
      "id": "Permisi, maaf. Di mana letak pos polisi?"
    },
    {
      "speaker": "Pembicara B",
      "role": "Orang yang memberikan petunjuk",
      "side": "b",
      "jp": "あ、こうばんですか。あのビルのうしろにありますよ。",
      "romaji": "A, kouban desu ka. Ano biru no ushiro ni arimasu yo.",
      "id": "Oh, pos polisi ya? Letaknya ada di belakang gedung itu."
    },
    {
      "speaker": "Pembicara A",
      "role": "Orang yang bertanya arah",
      "side": "a",
      "jp": "ありがとうございます。",
      "romaji": "Arigatou gozaimasu.",
      "id": "Terima kasih banyak."
    },
    {
      "speaker": "Pembicara A",
      "role": "Orang yang bertanya arah",
      "side": "a",
      "jp": "あのう、すみません。たいようぎんこうはどこにありますか。",
      "romaji": "Anou, sumimasen. Taiyou ginkou wa doko ni arimasu ka.",
      "id": "Permisi, maaf. Di mana letak Bank Taiyou?"
    },
    {
      "speaker": "Pembicara B",
      "role": "Orang yang memberikan petunjuk",
      "side": "b",
      "jp": "たいようぎんこうですか。あそこにありますよ。",
      "romaji": "Taiyou ginkou desu ka. Asoko ni arimasu yo.",
      "id": "Bank Taiyou ya? Ada di sana."
    },
    {
      "speaker": "Pembicara A",
      "role": "Orang yang bertanya arah",
      "side": "a",
      "jp": "あ、どうもありがとうございます。",
      "romaji": "A, doumo arigatou gozaimasu.",
      "id": "Oh, terima kasih banyak."
    }
  ],
  "sections": [
    {
      "code": "POINT 1",
      "kotobaNote": "Pola untuk menyatakan keberadaan benda atau tempat dan menjelaskan posisi suatu benda atau tempat terhadap benda atau tempat lainnya.",
      "kotoba": [
        ["ここ", "koko", "Di sini"],
        ["そこ", "soko", "Di situ"],
        ["あそこ", "asoko", "Di sana"],
        ["どこ", "doko", "Di mana"],
        ["まえ", "mae", "Depan"],
        ["うしろ", "ushiro", "Belakang"],
        ["となり", "tonari", "Sebelah"],
        ["よこ", "yoko", "Samping"],
        ["した", "shita", "Bawah"],
        ["うえ", "ue", "Atas"],
        ["なか", "naka", "Dalam"],
        ["あいだ", "aida", "Antara"],
        ["ちかく", "chikaku", "Dekat"],
        ["そと", "soto", "Luar"],
        ["あります", "arimasu", "Ada (untuk benda mati dan tumbuhan)"]
      ],
      "bunpou": {
        "pattern": "Tempat atau benda + は + lokasi + にあります",
        "desc": "Digunakan untuk menyatakan keberadaan atau lokasi benda mati dan tumbuhan. Kata ここ, そこ, dan あそこ menunjukkan lokasi, sedangkan あります menyatakan keberadaan. Untuk menjelaskan posisi suatu benda terhadap benda lain, gunakan kata benda + の + keterangan lokasi + にあります.",
        "exampleJp": "かばんはテーブルのしたにあります。",
        "exampleId": "Tas ada di bawah meja.",
        "breakdown": [
          "かばん = Tas.",
          "は = Penanda topik kalimat.",
          "テーブル = Meja.",
          "の = Penghubung dua kata benda untuk menunjukkan hubungan atau kepemilikan.",
          "した = Bawah.",
          "に = Penanda lokasi keberadaan.",
          "あります = Ada atau berada (untuk benda mati dan tumbuhan)."
        ]
      }
    }
  ],
  "coreKotoba": [
    [1, "こうばん", "kouban", "Pos polisi"],
    [2, "バスてい", "basutei", "Halte bus"],
    [3, "となり", "tonari", "Sebelah"],
    [4, "なか", "naka", "Dalam"],
    [5, "そと", "soto", "Luar"],
    [6, "まえ", "mae", "Depan"],
    [7, "うしろ", "ushiro", "Belakang"],
    [8, "よこ", "yoko", "Samping"],
    [9, "した", "shita", "Bawah"],
    [10, "うえ", "ue", "Atas"],
    [11, "あいだ", "aida", "Antara"],
    [12, "ちかく", "chikaku", "Dekat"],
    [13, "あります", "arimasu", "Ada (untuk benda mati dan tumbuhan)"],
    [14, "き", "ki", "Pohon"],
    [15, "テーブル", "teeburu", "Meja"],
    [16, "はなや", "hanaya", "Toko bunga"],
    [17, "スーパー", "suupaa", "Supermarket"],
    [18, "としょかん", "toshokan", "Perpustakaan"],
    [19, "ゆうびんきょく", "yuubinkyoku", "Kantor pos"],
    [20, "ぎんこう", "ginkou", "Bank"],
    [21, "ほんや", "honya", "Toko buku"],
    [22, "じんじゃ", "jinja", "Kuil Shinto"],
    [23, "きっさてん", "kissaten", "Kedai kopi"],
    [24, "コンビニ", "konbini", "Minimarket"],
    [25, "レストラン", "resutoran", "Restoran"],
    [26, "ビル", "biru", "Gedung"]
  ],
  "notes": [
    "あります digunakan untuk menyatakan keberadaan benda mati dan tumbuhan.",
    "ここ berarti di sini, そこ berarti di situ, dan あそこ berarti di sana.",
    "どこ digunakan untuk menanyakan lokasi suatu tempat atau benda.",
    "Pola kata benda + の + keterangan lokasi digunakan untuk menjelaskan posisi suatu benda terhadap benda lainnya.",
    "まえ berarti depan, うしろ berarti belakang, うえ berarti atas, した berarti bawah, となり berarti sebelah, よこ berarti samping, なか berarti dalam, あいだ berarti antara, dan ちかく berarti dekat.",
    "Kata あります biasanya digunakan untuk keberadaan benda mati dan tumbuhan, bukan manusia atau hewan."
  ],
  "summaryTable": [
    ["Menyatakan lokasi benda atau tempat", "Tempat は あそこ にあります", "Tempat ada di sana."],
    ["Menanyakan lokasi", "Tempat は どこ にありますか", "Di mana letak tempat tersebut?"],
    ["Menunjukkan posisi depan", "Tempat の まえ にあります", "Ada di depan tempat tersebut."],
    ["Menunjukkan posisi belakang", "Tempat の うしろ にあります", "Ada di belakang tempat tersebut."],
    ["Menunjukkan posisi atas", "Tempat の うえ にあります", "Ada di atas tempat tersebut."],
    ["Menunjukkan posisi bawah", "Tempat の した にあります", "Ada di bawah tempat tersebut."],
    ["Menunjukkan posisi sebelah", "Tempat の となり にあります", "Ada di sebelah tempat tersebut."],
    ["Menunjukkan posisi antara dua tempat", "Tempat は A と B の あいだ にあります", "Tempat berada di antara A dan B."]
  ],
  "takeaways": [
    "Gunakan あります untuk menyatakan keberadaan benda mati dan tumbuhan.",
    "Gunakan ここ, そこ, dan あそこ untuk menunjukkan lokasi.",
    "Gunakan どこにありますか untuk menanyakan lokasi suatu tempat atau benda.",
    "Gunakan の sebelum kata keterangan lokasi untuk menjelaskan posisi suatu benda terhadap benda lainnya.",
    "Pahami kosakata posisi seperti まえ, うしろ, うえ, した, となり, よこ, なか, あいだ, dan ちかく.",
    "Pola lokasi ini dapat digunakan dalam percakapan sehari-hari ketika bertanya arah atau menjelaskan keberadaan suatu tempat."
  ]
},
{
  "id": "l7-2",
  "title": "いまどこにいますか",
  "subtitle": "Menanyakan Lokasi dan Menyatakan Keberadaan Orang — だい7か(2) POINT 1 & かいわ",
  "situation": "ワンさん dan パクさん sedang berbicara melalui telepon. ワンさん ingin mengetahui lokasi パクさん saat ini. Mereka menggunakan ungkapan untuk menanyakan keberadaan seseorang dan menjelaskan posisi seseorang terhadap tempat tertentu.",
  "kaiwa": [
    {
      "speaker": "Pembicara A",
      "role": "Orang yang menghubungi melalui telepon",
      "side": "a",
      "jp": "もしもし、パクさん。",
      "romaji": "Moshi moshi, Paku-san.",
      "id": "Halo, Pak Park."
    },
    {
      "speaker": "Pembicara B",
      "role": "Orang yang menerima telepon",
      "side": "b",
      "jp": "あ、ワンさん。いま、どこにいますか。",
      "romaji": "A, Wan-san. Ima, doko ni imasu ka.",
      "id": "Oh, Pak Wang. Sekarang ada di mana?"
    },
    {
      "speaker": "Pembicara A",
      "role": "Orang yang menjelaskan lokasinya",
      "side": "a",
      "jp": "わたしはコンビニのまえにいます。",
      "romaji": "Watashi wa konbini no mae ni imasu.",
      "id": "Saya berada di depan minimarket."
    }
  ],
  "sections": [
    {
      "code": "POINT 1",
      "kotobaNote": "Kosakata untuk menjelaskan keberadaan manusia atau hewan serta posisi seseorang terhadap suatu tempat. Perhatikan penggunaan にいます yang khusus digunakan untuk menyatakan keberadaan makhluk hidup.",
      "kotoba": [
        ["います", "imasu", "Ada atau berada (untuk manusia dan hewan)"],
        ["まえ", "mae", "Depan"],
        ["うしろ", "ushiro", "Belakang"],
        ["した", "shita", "Bawah"],
        ["うえ", "ue", "Atas"],
        ["なか", "naka", "Dalam"],
        ["そと", "soto", "Luar"],
        ["となり", "tonari", "Sebelah"],
        ["よこ", "yoko", "Samping"],
        ["あいだ", "aida", "Antara"],
        ["ちかく", "chikaku", "Dekat"],
        ["どこ", "doko", "Di mana"],
        ["いま", "ima", "Sekarang"],
        ["ここ", "koko", "Di sini"],
        ["そこ", "soko", "Di situ"],
        ["あそこ", "asoko", "Di sana"],
        ["もしもし", "moshi moshi", "Halo (sapaan saat menelepon)"]
      ],
      "bunpou": {
        "pattern": "Subjek は + Tempat の + Posisi にいます",
        "desc": "Digunakan untuk menyatakan keberadaan atau lokasi manusia dan hewan. Subjek diletakkan sebelum は, kemudian nama tempat diikuti の dan keterangan posisi. にいます digunakan untuk menyatakan bahwa seseorang atau hewan berada di lokasi tersebut. Untuk menanyakan lokasi seseorang, gunakan pola どこにいますか.",
        "exampleJp": "わたしはコンビニのまえにいます。",
        "exampleId": "Saya berada di depan minimarket.",
        "breakdown": [
          "わたし = Saya.",
          "は = Penanda topik kalimat.",
          "コンビニ = Minimarket.",
          "の = Penghubung tempat dengan keterangan posisi.",
          "まえ = Depan.",
          "に = Penanda lokasi keberadaan.",
          "います = Ada atau berada (untuk manusia dan hewan)."
        ]
      }
    }
  ],
  "coreKotoba": [
    [1, "こうばん", "kouban", "Pos polisi"],
    [2, "じどうはんばいき", "jidouhanbaiki", "Mesin penjual otomatis"],
    [3, "ポスト", "posuto", "Kotak pos"],
    [4, "います", "imasu", "Ada atau berada (untuk manusia dan hewan)"],
    [5, "もしもし", "moshi moshi", "Halo (sapaan saat menelepon)"],
    [6, "コンビニ", "konbini", "Minimarket"],
    [7, "こうえん", "kouen", "Taman"],
    [8, "えき", "eki", "Stasiun"],
    [9, "びょういん", "byouin", "Rumah sakit"],
    [10, "まえ", "mae", "Depan"],
    [11, "うしろ", "ushiro", "Belakang"],
    [12, "うえ", "ue", "Atas"],
    [13, "した", "shita", "Bawah"],
    [14, "なか", "naka", "Dalam"],
    [15, "そと", "soto", "Luar"],
    [16, "となり", "tonari", "Sebelah"],
    [17, "よこ", "yoko", "Samping"],
    [18, "あいだ", "aida", "Antara"],
    [19, "ちかく", "chikaku", "Dekat"],
    [20, "どこ", "doko", "Di mana"],
    [21, "いま", "ima", "Sekarang"]
  ],
  "notes": [
    "にいます digunakan khusus untuk menyatakan keberadaan manusia dan hewan.",
    "Pola tempat の posisi digunakan untuk menjelaskan lokasi seseorang terhadap suatu tempat.",
    "まえ berarti depan, うしろ berarti belakang, うえ berarti atas, dan した berarti bawah.",
    "なか berarti dalam, そと berarti luar, となり berarti sebelah, dan よこ berarti samping.",
    "あいだ digunakan untuk menyatakan posisi di antara dua tempat atau benda.",
    "ちかく digunakan untuk menunjukkan lokasi yang dekat dengan suatu tempat.",
    "どこにいますか digunakan untuk menanyakan keberadaan seseorang.",
    "もしもし merupakan sapaan yang umum digunakan ketika memulai percakapan melalui telepon.",
    "いま berarti sekarang dan dapat digunakan untuk menanyakan lokasi seseorang saat ini.",
    "Berbeda dengan あります yang digunakan untuk benda mati dan tumbuhan, います digunakan untuk manusia dan hewan."
  ],
  "summaryTable": [
    ["Menyatakan keberadaan seseorang", "Subjek は Tempat にいます", "Subjek berada di suatu tempat."],
    ["Menanyakan keberadaan seseorang", "Subjek は どこにいますか", "Di mana subjek berada?"],
    ["Menyatakan posisi di depan", "Subjek は Tempat の まえ にいます", "Subjek berada di depan tempat."],
    ["Menyatakan posisi di belakang", "Subjek は Tempat の うしろ にいます", "Subjek berada di belakang tempat."],
    ["Menyatakan posisi di dalam", "Subjek は Tempat の なか にいます", "Subjek berada di dalam tempat."],
    ["Menyatakan posisi di luar", "Subjek は Tempat の そと にいます", "Subjek berada di luar tempat."],
    ["Menyatakan posisi di samping", "Subjek は Tempat の よこ にいます", "Subjek berada di samping tempat."],
    ["Menyatakan posisi di atas", "Subjek は Tempat の うえ にいます", "Subjek berada di atas tempat."],
    ["Menyatakan posisi di bawah", "Subjek は Tempat の した にいます", "Subjek berada di bawah tempat."]
  ],
  "takeaways": [
    "Gunakan にいます untuk menjelaskan keberadaan manusia dan hewan.",
    "Gunakan どこにいますか untuk menanyakan lokasi seseorang.",
    "Gunakan の untuk menghubungkan nama tempat dengan keterangan posisi.",
    "Pelajari kosakata posisi seperti まえ, うしろ, うえ, した, なか, そと, となり, よこ, あいだ, dan ちかく.",
    "Gunakan いま untuk menyatakan waktu sekarang.",
    "Gunakan もしもし sebagai sapaan ketika memulai percakapan melalui telepon.",
    "Pola ini dapat digunakan dalam kehidupan sehari-hari ketika memberi tahu seseorang tentang lokasi kita."
  ]
},
{
  "id": "l7-3",
  "title": "ちかくになにがありますか",
  "subtitle": "Menanyakan Benda dan Tempat di Sekitar Lokasi — だい7か(3) POINT 1 & かいわ",
  "situation": "ワンさん tersesat ketika hendak pergi ke rumah temannya. Ia menelepon temannya untuk menjelaskan lokasi saat ini dan menanyakan tempat atau benda yang ada di sekitarnya. Mereka menggunakan pola あります untuk menyatakan keberadaan benda mati dan tumbuhan, serta います untuk makhluk hidup.",
  "kaiwa": [
    {
      "speaker": "Pembicara A",
      "role": "Orang yang menelepon dan menanyakan lokasi",
      "side": "a",
      "jp": "ワンさん、ちかくになにがありますか。",
      "romaji": "Wan-san, chikaku ni nani ga arimasu ka.",
      "id": "Pak Wang, apa yang ada di dekat Anda?"
    },
    {
      "speaker": "Pembicara B",
      "role": "Orang yang tersesat dan menjelaskan keadaan sekitar",
      "side": "b",
      "jp": "ええと…。ちかくにこうえんがあります。",
      "romaji": "Eeto... chikaku ni kouen ga arimasu.",
      "id": "Hmm... Ada taman di dekat sini."
    },
    {
      "speaker": "Pembicara A",
      "role": "Orang yang memahami lokasi lawan bicara",
      "side": "a",
      "jp": "ああ、わかりました。いま、そこへいきます。",
      "romaji": "Aa, wakarimashita. Ima, soko e ikimasu.",
      "id": "Oh, saya mengerti. Sekarang saya akan pergi ke sana."
    },
    {
      "speaker": "Pembicara A",
      "role": "Orang yang menelepon dan menanyakan lokasi",
      "side": "a",
      "jp": "もしもし、Bさん、いま、どこにいますか。",
      "romaji": "Moshi moshi, B-san, ima, doko ni imasu ka.",
      "id": "Halo, B. Sekarang kamu ada di mana?"
    },
    {
      "speaker": "Pembicara B",
      "role": "Orang yang menjelaskan keberadaannya",
      "side": "b",
      "jp": "えきのまえにいます。",
      "romaji": "Eki no mae ni imasu.",
      "id": "Saya berada di depan stasiun."
    },
    {
      "speaker": "Pembicara A",
      "role": "Orang yang menanyakan keadaan sekitar",
      "side": "a",
      "jp": "えっ？ちかくになにがありますか。",
      "romaji": "E? Chikaku ni nani ga arimasu ka.",
      "id": "Eh? Apa yang ada di dekat situ?"
    },
    {
      "speaker": "Pembicara B",
      "role": "Orang yang menyebutkan tempat di sekitarnya",
      "side": "b",
      "jp": "おおきいスーパーがあります。",
      "romaji": "Ookii suupaa ga arimasu.",
      "id": "Ada supermarket besar."
    },
    {
      "speaker": "Pembicara A",
      "role": "Orang yang akan menjemput",
      "side": "a",
      "jp": "わかりました。いま、むかえにいきます。",
      "romaji": "Wakarimashita. Ima, mukae ni ikimasu.",
      "id": "Baik, saya mengerti. Sekarang saya akan pergi menjemputmu."
    }
  ],
  "sections": [
    {
      "code": "POINT 1",
      "kotobaNote": "Kosakata tempat dan benda di sekitar lokasi, termasuk kata untuk menyatakan posisi. Materi ini juga mengulas perbedaan あります dan います.",
      "kotoba": [
        ["いぬ", "inu", "Anjing"],
        ["うえ", "ue", "Atas"],
        ["した", "shita", "Bawah"],
        ["そと", "soto", "Luar"],
        ["なか", "naka", "Dalam"],
        ["ちかく", "chikaku", "Dekat"],
        ["まえ", "mae", "Depan"],
        ["うしろ", "ushiro", "Belakang"],
        ["となり", "tonari", "Sebelah"],
        ["よこ", "yoko", "Samping"],
        ["あいだ", "aida", "Antara"],
        ["コンビニ", "konbini", "Minimarket"],
        ["ほんや", "honya", "Toko buku"],
        ["ゆうびんきょく", "yuubinkyoku", "Kantor pos"],
        ["こうえん", "kouen", "Taman"],
        ["きっさてん", "kissaten", "Kedai kopi"],
        ["としょかん", "toshokan", "Perpustakaan"],
        ["ぎんこう", "ginkou", "Bank"],
        ["テーブル", "teeburu", "Meja"],
        ["かばん", "kaban", "Tas"],
        ["ケーキ", "keeki", "Kue"],
        ["れいぞうこ", "reizouko", "Kulkas"],
        ["ドア", "doa", "Pintu"],
        ["いす", "isu", "Kursi"],
        ["えき", "eki", "Stasiun"],
        ["こうばん", "kouban", "Pos polisi"],
        ["スーパー", "suupaa", "Supermarket"],
        ["びょういん", "byouin", "Rumah sakit"],
        ["じどうはんばいき", "jidouhanbaiki", "Mesin penjual otomatis"],
        ["ポスト", "posuto", "Kotak pos"]
      ],
      "bunpou": {
        "pattern": "Tempat に + Benda mati が あります / Tempat に + Makhluk hidup が います",
        "desc": "Pola ini digunakan untuk menyatakan bahwa sesuatu berada atau ada di suatu tempat. Gunakan あります untuk benda mati dan tumbuhan, sedangkan います digunakan untuk manusia dan hewan. Untuk menanyakan benda atau tempat yang ada di sekitar lokasi, gunakan ちかくになにがありますか. Susunan kalimat juga dapat dibalik dengan menjadikan benda sebagai topik: Benda は Tempat にあります.",
        "exampleJp": "ちかくにこうえんがあります。",
        "exampleId": "Ada taman di dekat sini.",
        "breakdown": [
          "ちかく = Dekat atau sekitar.",
          "に = Penanda lokasi keberadaan.",
          "こうえん = Taman.",
          "が = Penanda subjek yang keberadaannya dinyatakan.",
          "あります = Ada atau berada untuk benda mati dan tumbuhan."
        ]
      }
    }
  ],
  "coreKotoba": [
    [1, "いぬ", "inu", "Anjing"],
    [2, "うえ", "ue", "Atas"],
    [3, "した", "shita", "Bawah"],
    [4, "そと", "soto", "Luar"],
    [5, "なか", "naka", "Dalam"],
    [6, "ちかく", "chikaku", "Dekat"],
    [7, "まえ", "mae", "Depan"],
    [8, "うしろ", "ushiro", "Belakang"],
    [9, "となり", "tonari", "Sebelah"],
    [10, "よこ", "yoko", "Samping"],
    [11, "あいだ", "aida", "Antara"],
    [12, "コンビニ", "konbini", "Minimarket"],
    [13, "ほんや", "honya", "Toko buku"],
    [14, "ゆうびんきょく", "yuubinkyoku", "Kantor pos"],
    [15, "こうえん", "kouen", "Taman"],
    [16, "きっさてん", "kissaten", "Kedai kopi"],
    [17, "としょかん", "toshokan", "Perpustakaan"],
    [18, "ぎんこう", "ginkou", "Bank"],
    [19, "テーブル", "teeburu", "Meja"],
    [20, "かばん", "kaban", "Tas"],
    [21, "ケーキ", "keeki", "Kue"],
    [22, "れいぞうこ", "reizouko", "Kulkas"],
    [23, "ドア", "doa", "Pintu"],
    [24, "いす", "isu", "Kursi"],
    [25, "えき", "eki", "Stasiun"],
    [26, "こうばん", "kouban", "Pos polisi"],
    [27, "スーパー", "suupaa", "Supermarket"],
    [28, "びょういん", "byouin", "Rumah sakit"],
    [29, "じどうはんばいき", "jidouhanbaiki", "Mesin penjual otomatis"],
    [30, "ポスト", "posuto", "Kotak pos"]
  ],
  "notes": [
    "あります digunakan untuk menyatakan keberadaan benda mati dan tumbuhan.",
    "います digunakan untuk menyatakan keberadaan manusia dan hewan.",
    "Gunakan pola Tempat に Benda が あります untuk menjelaskan benda yang ada di suatu lokasi.",
    "Gunakan pola Tempat に Makhluk hidup が います untuk menjelaskan keberadaan manusia atau hewan.",
    "ちかくにこうえんがあります berarti ada taman di dekat sini.",
    "Benda は Tempat にあります merupakan susunan alternatif dengan benda sebagai topik pembicaraan.",
    "どこにありますか digunakan untuk menanyakan lokasi benda atau tempat.",
    "ちかくになにがありますか digunakan untuk menanyakan apa yang ada di sekitar suatu lokasi.",
    "Keterangan posisi seperti うえ, した, まえ, dan うしろ dapat digunakan untuk menjelaskan lokasi benda.",
    "Pada halaman 3 sampai 6, ilustrasi memperlihatkan kosakata posisi dan tempat, termasuk contoh ぎんこうのまえ serta テーブルのうえ dan テーブルのした.",
    "Pada halaman 18 sampai 20, contoh percakapan menggunakan lokasi stasiun, bank, kedai kopi, toko buku, kantor pos, dan taman untuk latihan menjelaskan tempat di sekitar seseorang."
  ],
  "summaryTable": [
    ["Menyatakan keberadaan benda mati", "Tempat に Benda が あります", "Ada benda di suatu tempat."],
    ["Menyatakan keberadaan makhluk hidup", "Tempat に Makhluk hidup が います", "Ada manusia atau hewan di suatu tempat."],
    ["Menanyakan benda di sekitar", "ちかくに なに が ありますか", "Apa yang ada di dekat sini?"],
    ["Menanyakan lokasi benda", "Benda は どこ に ありますか", "Di mana benda berada?"],
    ["Menjelaskan lokasi benda", "Benda は Tempat に あります", "Benda berada di suatu tempat."],
    ["Menyatakan posisi di depan", "Tempat の まえ に Benda が あります", "Ada benda di depan tempat."],
    ["Menyatakan posisi di belakang", "Tempat の うしろ に Benda が あります", "Ada benda di belakang tempat."],
    ["Menyatakan posisi di atas", "Tempat の うえ に Benda が あります", "Ada benda di atas tempat."],
    ["Menyatakan posisi di bawah", "Tempat の した に Benda が あります", "Ada benda di bawah tempat."],
    ["Menyatakan posisi di dalam", "Tempat の なか に Benda が あります", "Ada benda di dalam tempat."],
    ["Menyatakan posisi di luar", "Tempat の そと に Benda が あります", "Ada benda di luar tempat."]
  ],
  "takeaways": [
    "Gunakan あります untuk benda mati dan tumbuhan.",
    "Gunakan います untuk manusia dan hewan.",
    "Gunakan に untuk menunjukkan lokasi keberadaan sesuatu.",
    "Gunakan が untuk menandai benda atau makhluk hidup yang keberadaannya sedang dijelaskan.",
    "Gunakan ちかくになにがありますか untuk menanyakan apa yang ada di sekitar.",
    "Gunakan どこにありますか untuk menanyakan lokasi benda.",
    "Pelajari kosakata posisi agar dapat menjelaskan letak benda dan tempat dengan lebih tepat.",
    "Dalam percakapan saat tersesat, jelaskan lokasi saat ini dan sebutkan tempat yang terlihat di sekitar."
  ]
},
{
  "id": "l7-4",
  "title": "パーティーのじゅんび",
  "subtitle": "Permintaan dan Instruksi dengan Bentuk Te — だい7か(4) POINT 1 & かいわ",
  "situation": "ワンさん sedang membantu temannya mempersiapkan pesta di rumah. Temannya meminta ワンさん membuat salad, mencuci buah, dan membantu pekerjaan lainnya. Mereka menggunakan bentuk te untuk menyampaikan permintaan atau instruksi dengan sopan.",
  "kaiwa": [
    {
      "speaker": "Pembicara A",
      "role": "Teman yang memberikan permintaan",
      "side": "a",
      "jp": "すみません、ワンさん。サラダをつくってください。",
      "romaji": "Sumimasen, Wan-san. Sarada o tsukutte kudasai.",
      "id": "Permisi, Pak Wang. Tolong buat salad."
    },
    {
      "speaker": "Pembicara B",
      "role": "Teman yang menerima permintaan",
      "side": "b",
      "jp": "はい。",
      "romaji": "Hai.",
      "id": "Baik."
    },
    {
      "speaker": "Pembicara A",
      "role": "Teman yang memberikan instruksi",
      "side": "a",
      "jp": "Bさん、くだものをあらってください。",
      "romaji": "B-san, kudamono o aratte kudasai.",
      "id": "B, tolong cuci buah-buahan."
    },
    {
      "speaker": "Pembicara B",
      "role": "Teman yang menerima instruksi",
      "side": "b",
      "jp": "はい。",
      "romaji": "Hai.",
      "id": "Baik."
    },
    {
      "speaker": "Pembicara A",
      "role": "Teman yang meminta bantuan",
      "side": "a",
      "jp": "Bさん、てつだってください。",
      "romaji": "B-san, tetsudatte kudasai.",
      "id": "B, tolong bantu saya."
    },
    {
      "speaker": "Pembicara B",
      "role": "Teman yang menyanggupi permintaan",
      "side": "b",
      "jp": "はい。",
      "romaji": "Hai.",
      "id": "Baik."
    }
  ],
  "sections": [
    {
      "code": "POINT 1",
      "kotobaNote": "Kosakata benda dan kata kerja yang digunakan ketika mempersiapkan pesta. Materi utama membahas perubahan kata kerja ke bentuk te dan penggunaannya bersama ください untuk menyampaikan permintaan atau instruksi secara sopan.",
      "kotoba": [
        ["しお", "shio", "Garam"],
        ["おさら", "osara", "Piring"],
        ["れいぞうこ", "reizouko", "Kulkas"],
        ["コップ", "koppu", "Gelas"],
        ["いす", "isu", "Kursi"],
        ["てつだいます", "tetsudaimasu", "Membantu"],
        ["あらいます", "araimasu", "Mencuci"],
        ["かきます", "kakimasu", "Menulis"],
        ["いれます", "iremasu", "Memasukkan"],
        ["だします", "dashimasu", "Mengeluarkan"],
        ["かします", "kashimasu", "Meminjamkan"],
        ["とります", "torimasu", "Mengambil"],
        ["おきます", "okimasu", "Meletakkan"],
        ["つかいます", "tsukaimasu", "Menggunakan"],
        ["ききます", "kikimasu", "Mendengarkan atau bertanya"],
        ["もっていきます", "motte ikimasu", "Membawa pergi"],
        ["しにます", "shinimasu", "Meninggal"]
      ],
      "bunpou": {
        "pattern": "Kata kerja bentuk te + ください",
        "desc": "Pola ini digunakan untuk meminta seseorang melakukan sesuatu atau memberikan instruksi dengan sopan. Kata kerja bentuk ます harus diubah terlebih dahulu menjadi bentuk て, kemudian ditambahkan ください. Perubahan bentuk kata kerja bergantung pada kelompoknya: kelompok 1, kelompok 2, atau kelompok 3. Contohnya, つくります berubah menjadi つくって, sehingga menjadi つくってください yang berarti tolong buat.",
        "exampleJp": "サラダをつくってください。",
        "exampleId": "Tolong buat salad.",
        "breakdown": [
          "サラダ = Salad.",
          "を = Penanda objek yang dikenai tindakan.",
          "つくって = Bentuk te dari kata kerja つくります (membuat).",
          "ください = Tolong; penanda permintaan atau instruksi yang sopan."
        ]
      }
    }
  ],
  "coreKotoba": [
    [1, "しお", "shio", "Garam"],
    [2, "おさら", "osara", "Piring"],
    [3, "れいぞうこ", "reizouko", "Kulkas"],
    [4, "コップ", "koppu", "Gelas"],
    [5, "いす", "isu", "Kursi"],
    [6, "てつだいます", "tetsudaimasu", "Membantu"],
    [7, "あらいます", "araimasu", "Mencuci"],
    [8, "かきます", "kakimasu", "Menulis"],
    [9, "いれます", "iremasu", "Memasukkan"],
    [10, "だします", "dashimasu", "Mengeluarkan"],
    [11, "かします", "kashimasu", "Meminjamkan"],
    [12, "とります", "torimasu", "Mengambil"],
    [13, "おきます", "okimasu", "Meletakkan"],
    [14, "つかいます", "tsukaimasu", "Menggunakan"],
    [15, "ききます", "kikimasu", "Mendengarkan atau bertanya"],
    [16, "もっていきます", "motte ikimasu", "Membawa pergi"],
    [17, "しにます", "shinimasu", "Meninggal"]
  ],
  "notes": [
    "Bentuk te merupakan bentuk perubahan kata kerja yang digunakan dalam berbagai pola tata bahasa Jepang.",
    "て形 + ください digunakan untuk meminta seseorang melakukan sesuatu dengan sopan.",
    "Contoh perubahan bentuk: つくります menjadi つくって.",
    "Kata kerja kelompok 1 umumnya mengalami perubahan bunyi pada bagian akhir sebelum menjadi bentuk te.",
    "Kata kerja kelompok 2 umumnya menghilangkan ます lalu menambahkan て.",
    "Kata kerja kelompok 3 memiliki perubahan khusus, seperti します menjadi して dan きます menjadi きて.",
    "Beberapa contoh kelompok 1 dalam materi adalah かきます, はなします, あらいます, はたらきます, dan つくります.",
    "Beberapa contoh kelompok 2 dalam materi adalah たべます, あけます, いれます, dan ねます.",
    "Contoh kata kerja khusus kelompok 2 yang ditandai dalam materi adalah かります dan あさおきます.",
    "Contoh kelompok 3 adalah します dan kata kerja gabungan yang berakhiran します.",
    "Pada halaman 13 dan 14 terdapat latihan mengubah kata kerja ke bentuk te, seperti もちます, およぎます, あそびます, しめます, dan たべます.",
    "Pada halaman 15 dan 16 terdapat contoh permintaan untuk mencuci buah dan membantu pekerjaan.",
    "Jawaban はい digunakan untuk menyatakan kesediaan atau persetujuan terhadap permintaan."
  ],
  "summaryTable": [
    ["Meminta seseorang membuat sesuatu", "Kata kerja bentuk te + ください", "Tolong lakukan sesuatu."],
    ["Meminta seseorang membuat salad", "サラダをつくってください", "Tolong buat salad."],
    ["Meminta seseorang mencuci buah", "くだものをあらってください", "Tolong cuci buah-buahan."],
    ["Meminta bantuan", "てつだってください", "Tolong bantu saya."],
    ["Bentuk te kelompok 1", "Perubahan bunyi akhir kata kerja", "Kata kerja berubah sesuai aturan kelompok 1."],
    ["Bentuk te kelompok 2", "Buang ます + て", "Contoh: たべます menjadi たべて."],
    ["Bentuk te kelompok 3", "します menjadi して; きます menjadi きて", "Perubahan khusus untuk kata kerja kelompok 3."],
    ["Menyetujui permintaan", "はい", "Baik atau ya."]
  ],
  "takeaways": [
    "Gunakan bentuk te + ください untuk meminta seseorang melakukan sesuatu dengan sopan.",
    "Ubah kata kerja dari bentuk ます ke bentuk て sebelum menambahkan ください.",
    "Kenali kelompok kata kerja 1, 2, dan 3 karena aturan perubahan bentuk te berbeda.",
    "つくります berubah menjadi つくって, sehingga つくってください berarti tolong buat.",
    "あらいます berubah menjadi あらって, sehingga あらってください berarti tolong cuci.",
    "てつだいます berubah menjadi てつだって, sehingga てつだってください berarti tolong bantu.",
    "Jawaban はい dapat digunakan untuk menerima permintaan.",
    "Pola ini berguna ketika meminta bantuan atau memberikan instruksi dalam kegiatan sehari-hari, seperti mempersiapkan pesta."
  ]
},
{
  "id": "l7-5",
  "title": "どうぐをつかってたのみます",
  "subtitle": "Menggunakan Alat untuk Melakukan Sesuatu — だい7か(5) POINT 1 & 2 & かいわ",
  "situation": "Di rumah teman, beberapa orang sedang mempersiapkan pesta. Seseorang meminta bantuan untuk memotong roti menggunakan pisau, menulis nama menggunakan pena, memotong kertas menggunakan gunting, dan mengambil foto menggunakan kamera. Materi ini mengajarkan penggunaan partikel で untuk menyebutkan alat yang digunakan.",
  "kaiwa": [
    {
      "speaker": "Pembicara A",
      "role": "Teman yang memberikan instruksi",
      "side": "a",
      "jp": "ナタポンさん、このパンをナイフできってください。",
      "romaji": "Natapon-san, kono pan o naifu de kitte kudasai.",
      "id": "Natapon, tolong potong roti ini menggunakan pisau."
    },
    {
      "speaker": "Pembicara B",
      "role": "Teman yang menerima instruksi",
      "side": "b",
      "jp": "はい。",
      "romaji": "Hai.",
      "id": "Baik."
    },
    {
      "speaker": "Pembicara A",
      "role": "Teman yang meminta bantuan",
      "side": "a",
      "jp": "ペンでなまえをかいてください。",
      "romaji": "Pen de namae o kaite kudasai.",
      "id": "Tolong tulis nama menggunakan pena."
    },
    {
      "speaker": "Pembicara B",
      "role": "Teman yang menyetujui permintaan",
      "side": "b",
      "jp": "はい。",
      "romaji": "Hai.",
      "id": "Baik."
    },
    {
      "speaker": "Pembicara A",
      "role": "Teman yang meminta bantuan",
      "side": "a",
      "jp": "はさみでかみをきってください。",
      "romaji": "Hasami de kami o kitte kudasai.",
      "id": "Tolong potong kertas menggunakan gunting."
    },
    {
      "speaker": "Pembicara B",
      "role": "Teman yang menyetujui permintaan",
      "side": "b",
      "jp": "はい。",
      "romaji": "Hai.",
      "id": "Baik."
    },
    {
      "speaker": "Pembicara A",
      "role": "Teman yang meminta bantuan",
      "side": "a",
      "jp": "カメラでしゃしんをとってください。",
      "romaji": "Kamera de shashin o totte kudasai.",
      "id": "Tolong ambil foto menggunakan kamera."
    },
    {
      "speaker": "Pembicara B",
      "role": "Teman yang menyetujui permintaan",
      "side": "b",
      "jp": "はい。",
      "romaji": "Hai.",
      "id": "Baik."
    }
  ],
  "sections": [
    {
      "code": "POINT 1",
      "kotobaNote": "Kosakata alat yang digunakan untuk melakukan aktivitas sehari-hari, seperti memotong, makan, dan menulis. Partikel で diletakkan setelah nama alat untuk menunjukkan alat yang digunakan dalam melakukan suatu tindakan.",
      "kotoba": [
        ["スプーン", "supuun", "Sendok"],
        ["ナイフ", "naifu", "Pisau"],
        ["フォーク", "fooku", "Garpu"],
        ["はし", "hashi", "Sumpit"],
        ["はさみ", "hasami", "Gunting"],
        ["ペン", "pen", "Pena"],
        ["カメラ", "kamera", "Kamera"],
        ["かみ", "kami", "Kertas"],
        ["て", "te", "Tangan"],
        ["きります", "kirimasu", "Memotong"],
        ["りんご", "ringo", "Apel"],
        ["ごはん", "gohan", "Nasi"],
        ["にく", "niku", "Daging"],
        ["たべます", "tabemasu", "Makan"],
        ["なまえ", "namae", "Nama"],
        ["かきます", "kakimasu", "Menulis"],
        ["しお", "shio", "Garam"],
        ["いれます", "iremasu", "Memasukkan"],
        ["しゃしん", "shashin", "Foto"],
        ["とります", "torimasu", "Mengambil"]
      ],
      "bunpou": {
        "pattern": "Kata benda (alat) + で + kata kerja",
        "desc": "Partikel で digunakan setelah kata benda yang menunjukkan alat atau sarana untuk melakukan suatu tindakan. Dalam bahasa Indonesia, pola ini memiliki arti menggunakan atau dengan. Contohnya, はさみでかみをきります berarti memotong kertas menggunakan gunting.",
        "exampleJp": "はさみでかみをきります。",
        "exampleId": "Memotong kertas menggunakan gunting.",
        "breakdown": [
          "はさみ = Gunting sebagai alat.",
          "で = Partikel yang menunjukkan alat atau sarana.",
          "かみ = Kertas sebagai objek.",
          "を = Penanda objek yang dikenai tindakan.",
          "きります = Memotong."
        ]
      }
    },
    {
      "code": "POINT 2",
      "kotobaNote": "Pola permintaan menggunakan alat. Partikel で tetap diletakkan setelah nama alat, kemudian tindakan dinyatakan menggunakan kata kerja bentuk te + ください untuk meminta seseorang melakukan sesuatu dengan sopan.",
      "kotoba": [
        ["このパン", "kono pan", "Roti ini"],
        ["ナイフ", "naifu", "Pisau"],
        ["ペン", "pen", "Pena"],
        ["はさみ", "hasami", "Gunting"],
        ["カメラ", "kamera", "Kamera"],
        ["きってください", "kitte kudasai", "Tolong potong"],
        ["かいてください", "kaite kudasai", "Tolong tulis"],
        ["とってください", "totte kudasai", "Tolong ambil"],
        ["はい", "hai", "Ya atau baik"]
      ],
      "bunpou": {
        "pattern": "Kata benda (alat) + で + kata kerja bentuk te + ください",
        "desc": "Pola ini digunakan untuk meminta seseorang melakukan suatu tindakan menggunakan alat tertentu. Nama alat diikuti partikel で, sedangkan kata kerja diubah ke bentuk te lalu ditambahkan ください agar menjadi permintaan yang sopan. Contohnya, ナイフできってください berarti tolong potong menggunakan pisau.",
        "exampleJp": "このパンをナイフできってください。",
        "exampleId": "Tolong potong roti ini menggunakan pisau.",
        "breakdown": [
          "この = Ini; penunjuk benda yang dekat dengan pembicara.",
          "パン = Roti.",
          "を = Penanda objek yang dikenai tindakan.",
          "ナイフ = Pisau sebagai alat.",
          "で = Partikel yang menunjukkan alat yang digunakan.",
          "きって = Bentuk te dari きります (memotong).",
          "ください = Tolong; penanda permintaan yang sopan."
        ]
      }
    }
  ],
  "coreKotoba": [
    [1, "スプーン", "supuun", "Sendok"],
    [2, "ナイフ", "naifu", "Pisau"],
    [3, "フォーク", "fooku", "Garpu"],
    [4, "はし", "hashi", "Sumpit"],
    [5, "きります", "kirimasu", "Memotong"],
    [6, "かみ", "kami", "Kertas"],
    [7, "はさみ", "hasami", "Gunting"],
    [8, "て", "te", "Tangan"],
    [9, "ペン", "pen", "Pena"],
    [10, "カメラ", "kamera", "Kamera"],
    [11, "パン", "pan", "Roti"],
    [12, "りんご", "ringo", "Apel"],
    [13, "ごはん", "gohan", "Nasi"],
    [14, "にく", "niku", "Daging"],
    [15, "なまえ", "namae", "Nama"],
    [16, "しお", "shio", "Garam"],
    [17, "しゃしん", "shashin", "Foto"],
    [18, "たべます", "tabemasu", "Makan"],
    [19, "かきます", "kakimasu", "Menulis"],
    [20, "いれます", "iremasu", "Memasukkan"],
    [21, "とります", "torimasu", "Mengambil"]
  ],
  "notes": [
    "Materi ini berfokus pada penggunaan partikel で untuk menunjukkan alat atau sarana yang digunakan dalam melakukan suatu tindakan.",
    "Partikel で diletakkan langsung setelah kata benda yang menunjukkan alat.",
    "Contoh: ナイフで berarti menggunakan pisau.",
    "Contoh: はさみで berarti menggunakan gunting.",
    "Kata kerja setelah alat dapat menggunakan bentuk biasa seperti きります atau bentuk permintaan seperti きってください.",
    "Untuk membuat permintaan sopan, kata kerja diubah ke bentuk te lalu ditambahkan ください.",
    "きります berubah menjadi きって.",
    "かきます berubah menjadi かいて.",
    "とります berubah menjadi とって.",
    "Pada halaman 15 sampai 19 terdapat latihan menggabungkan nama alat dengan aktivitas, seperti memotong apel menggunakan pisau, makan nasi menggunakan sumpit, makan daging menggunakan pisau dan garpu, menulis nama menggunakan pena, serta memasukkan garam menggunakan sendok.",
    "Pada halaman 20 sampai 22 terdapat contoh percakapan permintaan menggunakan pena, gunting, dan kamera.",
    "Jawaban はい digunakan untuk menyetujui atau menyanggupi permintaan."
  ],
  "summaryTable": [
    ["Menunjukkan alat yang digunakan", "Kata benda (alat) + で + kata kerja", "Menggunakan atau dengan alat tertentu."],
    ["Memotong kertas menggunakan gunting", "はさみでかみをきります", "Memotong kertas menggunakan gunting."],
    ["Memotong apel menggunakan pisau", "ナイフでりんごをきります", "Memotong apel menggunakan pisau."],
    ["Makan nasi menggunakan sumpit", "はしでごはんをたべます", "Makan nasi menggunakan sumpit."],
    ["Menulis nama menggunakan pena", "ペンでなまえをかきます", "Menulis nama menggunakan pena."],
    ["Memasukkan garam menggunakan sendok", "スプーンでしおをいれます", "Memasukkan garam menggunakan sendok."],
    ["Meminta seseorang melakukan tindakan dengan alat", "Kata benda (alat) + で + kata kerja bentuk te + ください", "Tolong lakukan sesuatu menggunakan alat tertentu."],
    ["Meminta seseorang memotong roti menggunakan pisau", "このパンをナイフできってください", "Tolong potong roti ini menggunakan pisau."],
    ["Meminta seseorang mengambil foto menggunakan kamera", "カメラでしゃしんをとってください", "Tolong ambil foto menggunakan kamera."]
  ],
  "takeaways": [
    "Partikel で digunakan untuk menunjukkan alat atau sarana yang digunakan dalam melakukan suatu tindakan.",
    "Letakkan で setelah nama alat, misalnya ナイフで atau ペンで.",
    "Pola kata benda + で + kata kerja dapat digunakan untuk menjelaskan aktivitas sehari-hari.",
    "Untuk meminta seseorang melakukan sesuatu dengan sopan, gunakan kata kerja bentuk te + ください.",
    "Gabungkan kedua pola untuk membuat permintaan yang menyebutkan alat, seperti ナイフできってください.",
    "Ingat perubahan kata kerja: きります menjadi きって, かきます menjadi かいて, dan とります menjadi とって.",
    "Jawaban はい dapat digunakan untuk menyatakan persetujuan terhadap permintaan.",
    "Pola ini berguna ketika memberikan instruksi atau meminta bantuan saat memasak, menulis, memotong, dan melakukan kegiatan lainnya."
  ]
},
{
  "id": "l7-6",
  "title": "やりかたをおしえてください",
  "subtitle": "Menanyakan dan Meminta Penjelasan tentang Cara Melakukan Sesuatu — だい7か(6) POINT 1 & かいわ",
  "situation": "Saat mempersiapkan pesta di rumah teman, seseorang tidak mengetahui cara membuat kari. Ia meminta Pak Park menjelaskan cara membuatnya. Pak Park kemudian menyarankan agar ia bertanya kepada orang lain karena dirinya juga belum mengetahui caranya.",
  "kaiwa": [
    {
      "speaker": "Pembicara A",
      "role": "Orang yang ingin mengetahui cara membuat kari",
      "side": "a",
      "jp": "パクさん、カレーのつくりかたをおしえてください。",
      "romaji": "Paku-san, karee no tsukurikata o oshiete kudasai.",
      "id": "Pak Park, tolong ajarkan cara membuat kari."
    },
    {
      "speaker": "Pembicara B",
      "role": "Teman yang dimintai penjelasan",
      "side": "b",
      "jp": "すみません。わたしもわかりませんから、Cさんにきいてください。",
      "romaji": "Sumimasen. Watashi mo wakarimasen kara, C-san ni kiite kudasai.",
      "id": "Maaf. Saya juga tidak tahu, jadi silakan tanyakan kepada C."
    }
  ],
  "sections": [
    {
      "code": "POINT 1",
      "kotobaNote": "Kosakata tentang kegiatan memasak, membaca, memotong, menggunakan alat, serta meminta dan memberikan penjelasan. Materi utama membahas pola ～かた yang berarti cara melakukan sesuatu. Pola ini dibentuk dengan menghilangkan ます dari kata kerja bentuk ます, kemudian menambahkan かた.",
      "kotoba": [
        ["でんしレンジ", "denshi renji", "Microwave"],
        ["かんじ", "kanji", "Huruf kanji"],
        ["ききます", "kikimasu", "Mendengar atau bertanya"],
        ["おしえます", "oshiemasu", "Mengajarkan atau memberi tahu"],
        ["すみませんが", "sumimasen ga", "Maaf, tetapi..."],
        ["つくります", "tsukurimasu", "Membuat"],
        ["よみます", "yomimasu", "Membaca"],
        ["きります", "kirimasu", "Memotong"],
        ["つかいます", "tsukaimasu", "Menggunakan"],
        ["やさい", "yasai", "Sayuran"],
        ["カレー", "karee", "Kari"],
        ["りょうり", "ryouri", "Masakan"],
        ["スープ", "suupu", "Sup"],
        ["つくりかた", "tsukurikata", "Cara membuat"],
        ["よみかた", "yomikata", "Cara membaca"],
        ["きりかた", "kirikata", "Cara memotong"],
        ["つかいかた", "tsukaikata", "Cara menggunakan"]
      ],
      "bunpou": {
        "pattern": "Kata benda + の + kata kerja bentuk ます tanpa ます + かた",
        "desc": "Pola ～かた digunakan untuk menyatakan cara melakukan suatu kegiatan. Untuk membentuknya, hilangkan ます dari kata kerja bentuk ます, lalu tambahkan かた. Jika kata benda menjadi objek kata kerja, partikel を berubah menjadi の ketika membentuk frasa cara melakukan sesuatu. Untuk kata kerja します, bentuknya menjadi しかた. Pola ini dapat digunakan untuk menanyakan atau menjelaskan cara membuat, membaca, memotong, dan menggunakan sesuatu.",
        "exampleJp": "カレーのつくりかたがわかりません。",
        "exampleId": "Saya tidak tahu cara membuat kari.",
        "breakdown": [
          "カレー = Kari.",
          "の = Penghubung kata benda dengan kata yang menunjukkan cara melakukan sesuatu.",
          "つくり = Bentuk kata kerja つくります setelah ます dihilangkan.",
          "かた = Cara melakukan sesuatu.",
          "が = Penanda subjek atau hal yang menjadi fokus kalimat.",
          "わかりません = Tidak tahu atau tidak mengerti."
        ]
      }
    }
  ],
  "coreKotoba": [
    [1, "でんしレンジ", "denshi renji", "Microwave"],
    [2, "かんじ", "kanji", "Huruf kanji"],
    [3, "ききます", "kikimasu", "Mendengar atau bertanya"],
    [4, "おしえます", "oshiemasu", "Mengajarkan atau memberi tahu"],
    [5, "すみませんが", "sumimasen ga", "Maaf, tetapi..."],
    [6, "つくります", "tsukurimasu", "Membuat"],
    [7, "よみます", "yomimasu", "Membaca"],
    [8, "きります", "kirimasu", "Memotong"],
    [9, "つかいます", "tsukaimasu", "Menggunakan"],
    [10, "やさい", "yasai", "Sayuran"],
    [11, "カレー", "karee", "Kari"],
    [12, "りょうり", "ryouri", "Masakan"],
    [13, "スープ", "suupu", "Sup"],
    [14, "つくりかた", "tsukurikata", "Cara membuat"],
    [15, "よみかた", "yomikata", "Cara membaca"],
    [16, "きりかた", "kirikata", "Cara memotong"],
    [17, "つかいかた", "tsukaikata", "Cara menggunakan"]
  ],
  "notes": [
    "Materi ini hanya memiliki satu poin tata bahasa utama, yaitu ～かた yang berarti cara melakukan sesuatu.",
    "Untuk membentuk ～かた, hilangkan ます dari kata kerja bentuk ます, kemudian tambahkan かた.",
    "つくります menjadi つくりかた, yang berarti cara membuat.",
    "たべます menjadi たべかた, yang berarti cara makan.",
    "いきます menjadi いきかた, yang berarti cara pergi.",
    "あそびます menjadi あそびかた, yang berarti cara bermain.",
    "Jika kata benda menjadi objek kata kerja, partikel を berubah menjadi の dalam pola ini.",
    "Contoh: カレーをつくります menjadi カレーのつくりかた.",
    "Untuk kata kerja します, bentuk ～かた menjadi しかた. Contoh: べんきょうをします menjadi べんきょうのしかた.",
    "Pola ini dapat digunakan untuk membicarakan cara membuat kari, cara membaca kanji, cara memotong sayuran, dan cara menggunakan microwave.",
    "すみませんが digunakan untuk mengawali permintaan dengan lebih sopan.",
    "おしえてください berarti tolong ajarkan atau beri tahu.",
    "きいてください berarti silakan bertanya atau dengarkan, sesuai konteks.",
    "わかりませんから berarti karena tidak tahu atau tidak mengerti."
  ],
  "summaryTable": [
    ["Menanyakan cara melakukan sesuatu", "Kata benda + の + kata kerja tanpa ます + かた", "Cara melakukan sesuatu."],
    ["Menyebutkan cara membuat kari", "カレーのつくりかた", "Cara membuat kari."],
    ["Menyebutkan cara membaca", "よみかた", "Cara membaca."],
    ["Menyebutkan cara memotong sayuran", "やさいのきりかた", "Cara memotong sayuran."],
    ["Menyebutkan cara menggunakan microwave", "でんしレンジのつかいかた", "Cara menggunakan microwave."],
    ["Mengubah kata kerja menjadi bentuk ～かた", "つくります → つくりかた", "Membuat menjadi cara membuat."],
    ["Mengubah pola kata kerja します", "べんきょうをします → べんきょうのしかた", "Belajar menjadi cara belajar."],
    ["Meminta seseorang menjelaskan sesuatu", "Kata benda + の + ～かた + をおしえてください", "Tolong ajarkan cara melakukan sesuatu."],
    ["Menyatakan tidak mengetahui suatu cara", "～かたがわかりません", "Tidak tahu cara melakukan sesuatu."]
  ],
  "takeaways": [
    "～かた digunakan untuk menyatakan cara melakukan suatu kegiatan.",
    "Hilangkan ます dari kata kerja bentuk ます, lalu tambahkan かた.",
    "Contoh: つくります menjadi つくりかた, artinya cara membuat.",
    "Jika kata benda menjadi objek kata kerja, partikel を berubah menjadi の.",
    "Kata kerja します memiliki bentuk khusus, yaitu しかた.",
    "Gunakan ～かたがわかりません untuk mengatakan bahwa tidak mengetahui cara melakukan sesuatu.",
    "Gunakan ～かたをおしえてください untuk meminta seseorang mengajarkan suatu cara dengan sopan.",
    "Gunakan すみませんが untuk mengawali permintaan secara lebih halus.",
    "Pola ini berguna untuk menanyakan cara memasak, membaca, memotong, dan menggunakan berbagai benda."
  ]
},
{
  "id": "l7-7",
  "title": "どれですか",
  "subtitle": "Menanyakan dan Menunjukkan Benda — だい7か(7) POINT 1 & 2 & かいわ",
  "situation": "Saat mempersiapkan pesta di rumah teman, seseorang diminta mengambil piring dan garam. Ia memastikan benda yang dimaksud dengan menanyakan piring yang mana dan garam yang mana. Lawan bicara menjawab menggunakan kata tunjuk yang sesuai dengan posisi benda.",
  "kaiwa": [
    {
      "speaker": "Pembicara A",
      "role": "Orang yang meminta bantuan mengambil benda",
      "side": "a",
      "jp": "ダニエルさん、おさらをとってください。",
      "romaji": "Danieru-san, osara o totte kudasai.",
      "id": "Daniel, tolong ambilkan piring."
    },
    {
      "speaker": "Pembicara B",
      "role": "Orang yang diminta mengambil benda",
      "side": "b",
      "jp": "どのおさらですか。",
      "romaji": "Dono osara desu ka.",
      "id": "Piring yang mana?"
    },
    {
      "speaker": "Pembicara A",
      "role": "Orang yang menunjukkan benda",
      "side": "a",
      "jp": "そのおさらです。",
      "romaji": "Sono osara desu.",
      "id": "Piring yang itu."
    },
    {
      "speaker": "Pembicara B",
      "role": "Orang yang mengambil benda",
      "side": "b",
      "jp": "ああ、これですか。はい、どうぞ。",
      "romaji": "Aa, kore desu ka. Hai, douzo.",
      "id": "Oh, yang ini? Baik, silakan."
    },
    {
      "speaker": "Pembicara A",
      "role": "Orang yang meminta bantuan mengambil benda",
      "side": "a",
      "jp": "ありがとうございます。",
      "romaji": "Arigatou gozaimasu.",
      "id": "Terima kasih."
    },
    {
      "speaker": "Pembicara A",
      "role": "Orang yang meminta garam",
      "side": "a",
      "jp": "アンナさん、しおをとってください。",
      "romaji": "Anna-san, shio o totte kudasai.",
      "id": "Anna, tolong ambilkan garam."
    },
    {
      "speaker": "Pembicara B",
      "role": "Orang yang diminta mengambil garam",
      "side": "b",
      "jp": "しおはどれですか。",
      "romaji": "Shio wa dore desu ka.",
      "id": "Garam yang mana?"
    },
    {
      "speaker": "Pembicara A",
      "role": "Orang yang menunjukkan garam",
      "side": "a",
      "jp": "それです。",
      "romaji": "Sore desu.",
      "id": "Yang itu."
    },
    {
      "speaker": "Pembicara B",
      "role": "Orang yang mengambil garam",
      "side": "b",
      "jp": "ああ、これですか。はい、どうぞ。",
      "romaji": "Aa, kore desu ka. Hai, douzo.",
      "id": "Oh, yang ini? Baik, silakan."
    },
    {
      "speaker": "Pembicara A",
      "role": "Orang yang menerima garam",
      "side": "a",
      "jp": "どうも。",
      "romaji": "Doumo.",
      "id": "Terima kasih."
    }
  ],
  "sections": [
    {
      "code": "POINT 1",
      "kotobaNote": "Kata tunjuk この, その, dan あの digunakan sebelum kata benda untuk menunjukkan benda berdasarkan jaraknya dari pembicara dan lawan bicara. Untuk menanyakan benda yang mana, gunakan どの sebelum kata benda. Contohnya digunakan ketika memilih piring, gelas, atau benda lain.",
      "kotoba": [
        ["この", "kono", "Ini (sebelum kata benda)"],
        ["その", "sono", "Itu (sebelum kata benda)"],
        ["あの", "ano", "Itu di sana (sebelum kata benda)"],
        ["どの", "dono", "Yang mana (sebelum kata benda)"],
        ["おさら", "osara", "Piring"],
        ["いす", "isu", "Kursi"],
        ["フォーク", "fooku", "Garpu"],
        ["はし", "hashi", "Sumpit"],
        ["スプーン", "supuun", "Sendok"],
        ["グラス", "gurasu", "Gelas"]
      ],
      "bunpou": {
        "pattern": "どの + kata benda + ですか。／この・その・あの + kata benda + です。",
        "desc": "Pola どのNですか digunakan untuk menanyakan benda yang mana dari beberapa pilihan. Jawabannya dapat menggunakan このNです, そのNです, atau あのNです. この menunjukkan benda dekat pembicara, その menunjukkan benda dekat lawan bicara atau benda yang sedang dibicarakan, sedangkan あの menunjukkan benda yang jauh dari keduanya. Kata tunjuk ini harus diikuti kata benda.",
        "exampleJp": "どのおさらですか。そのおさらです。",
        "exampleId": "Piring yang mana? Piring yang itu.",
        "breakdown": [
          "どの = Kata tunjuk untuk menanyakan benda yang mana dan harus diikuti kata benda.",
          "おさら = Piring.",
          "ですか = Bentuk pertanyaan sopan.",
          "その = Menunjukkan benda yang berada dekat lawan bicara atau yang sedang dibicarakan.",
          "です = Bentuk pernyataan sopan."
        ]
      }
    },
    {
      "code": "POINT 2",
      "kotobaNote": "Kata tunjuk これ, それ, dan あれ digunakan untuk menunjukkan benda tanpa menyebutkan nama bendanya. Untuk menanyakan benda yang mana, gunakan pola Nはどれですか. Pola ini dapat digunakan untuk mengenali benda seperti garam, gula, telepon genggam, dan teh.",
      "kotoba": [
        ["これ", "kore", "Ini"],
        ["それ", "sore", "Itu"],
        ["あれ", "are", "Itu di sana"],
        ["どれ", "dore", "Yang mana"],
        ["しお", "shio", "Garam"],
        ["さとう", "satou", "Gula"],
        ["けいたいでんわ", "keitai denwa", "Telepon genggam"],
        ["おちゃ", "ocha", "Teh"],
        ["しょうゆ", "shouyu", "Kecap asin"],
        ["ボトル", "botoru", "Botol"],
        ["コップ", "koppu", "Cangkir atau gelas"]
      ],
      "bunpou": {
        "pattern": "Kata benda + は + どれですか。／これ・それ・あれ + です。",
        "desc": "Pola Nはどれですか digunakan untuk menanyakan benda yang mana dari beberapa pilihan. Jawaban menggunakan これ, それ, atau あれ tanpa menambahkan kata benda setelahnya. これ menunjukkan benda dekat pembicara, それ menunjukkan benda dekat lawan bicara atau yang sedang dibicarakan, sedangkan あれ menunjukkan benda yang jauh dari keduanya.",
        "exampleJp": "しおはどれですか。それです。",
        "exampleId": "Garam yang mana? Yang itu.",
        "breakdown": [
          "しお = Garam.",
          "は = Penanda topik pembicaraan.",
          "どれ = Menanyakan benda yang mana dari beberapa pilihan.",
          "ですか = Bentuk pertanyaan sopan.",
          "それ = Menunjukkan benda yang dekat lawan bicara atau yang sedang dibicarakan.",
          "です = Bentuk pernyataan sopan."
        ]
      }
    }
  ],
  "coreKotoba": [
    [1, "この", "kono", "Ini (sebelum kata benda)"],
    [2, "その", "sono", "Itu (sebelum kata benda)"],
    [3, "あの", "ano", "Itu di sana (sebelum kata benda)"],
    [4, "どの", "dono", "Yang mana (sebelum kata benda)"],
    [5, "どれ", "dore", "Yang mana"],
    [6, "これ", "kore", "Ini"],
    [7, "それ", "sore", "Itu"],
    [8, "あれ", "are", "Itu di sana"],
    [9, "おさら", "osara", "Piring"],
    [10, "いす", "isu", "Kursi"],
    [11, "フォーク", "fooku", "Garpu"],
    [12, "はし", "hashi", "Sumpit"],
    [13, "スプーン", "supuun", "Sendok"],
    [14, "グラス", "gurasu", "Gelas"],
    [15, "しお", "shio", "Garam"],
    [16, "さとう", "satou", "Gula"],
    [17, "けいたいでんわ", "keitai denwa", "Telepon genggam"],
    [18, "おちゃ", "ocha", "Teh"],
    [19, "しょうゆ", "shouyu", "Kecap asin"],
    [20, "ボトル", "botoru", "Botol"],
    [21, "とります", "torimasu", "Mengambil"],
    [22, "あらいます", "araimasu", "Mencuci"],
    [23, "ならびます", "narabimasu", "Berbaris atau berjajar"]
  ],
  "notes": [
    "POINT 1 menggunakan どの sebelum kata benda untuk menanyakan benda yang mana.",
    "どの tidak dapat berdiri sendiri dan harus diikuti kata benda, misalnya どのおさら.",
    "この digunakan untuk benda yang dekat dengan pembicara.",
    "その digunakan untuk benda yang dekat dengan lawan bicara atau yang sedang dibicarakan.",
    "あの digunakan untuk benda yang jauh dari pembicara dan lawan bicara.",
    "POINT 2 menggunakan どれ untuk menanyakan benda yang mana tanpa menyebutkan nama bendanya.",
    "これ menunjukkan benda yang dekat dengan pembicara.",
    "それ menunjukkan benda yang dekat dengan lawan bicara atau yang sedang dibicarakan.",
    "あれ menunjukkan benda yang jauh dari pembicara dan lawan bicara.",
    "どの dan どれ sama-sama berarti yang mana, tetapi penggunaannya berbeda. どの harus diikuti kata benda, sedangkan どれ dapat berdiri sendiri.",
    "Pola おさらをとってください berarti tolong ambilkan piring.",
    "Bentuk とって berasal dari kata kerja とります dan digunakan dalam permintaan sopan dengan ください.",
    "Kata tunjuk pada kedua pola dapat digunakan ketika memilih benda dalam beberapa pilihan.",
    "Contoh kosakata benda dalam materi ini meliputi piring, kursi, garpu, sumpit, sendok, gelas, garam, gula, telepon genggam, teh, kecap asin, dan botol."
  ],
  "summaryTable": [
    ["Menanyakan benda yang mana dengan menyebutkan nama bendanya", "どの + kata benda + ですか", "Benda yang mana?"],
    ["Menunjukkan benda dengan menyebutkan namanya", "この・その・あの + kata benda + です", "Benda ini, itu, atau itu di sana."],
    ["Menanyakan benda tanpa menyebutkan nama bendanya", "Kata benda + は + どれですか", "Benda tersebut yang mana?"],
    ["Menunjukkan benda tanpa menyebutkan namanya", "これ・それ・あれ + です", "Ini, itu, atau itu di sana."],
    ["Meminta seseorang mengambil benda", "Kata benda + を + とってください", "Tolong ambilkan benda tersebut."]
  ],
  "takeaways": [
    "Gunakan どの + kata benda untuk bertanya benda yang mana dengan menyebutkan nama bendanya.",
    "Gunakan どれ untuk bertanya benda yang mana tanpa menyebutkan nama bendanya.",
    "この dan これ menunjukkan benda yang dekat dengan pembicara.",
    "その dan それ menunjukkan benda yang dekat dengan lawan bicara atau yang sedang dibicarakan.",
    "あの dan あれ menunjukkan benda yang jauh dari pembicara dan lawan bicara.",
    "どの harus diikuti kata benda, sedangkan どれ dapat berdiri sendiri.",
    "Gunakan ～をとってください untuk meminta seseorang mengambilkan sesuatu dengan sopan.",
    "Pahami jarak benda dari pembicara dan lawan bicara agar dapat memilih kata tunjuk yang tepat."
  ]
},
{
  "id": "l7-9",
  "title": "パーティーでなにをしていますか",
  "subtitle": "Menyatakan Kegiatan yang Sedang Berlangsung — だい7か(9) POINT 1 & かいわ",
  "situation": "Saat menghadiri pesta di rumah teman, seseorang mencari Daniel dan bertanya kepada temannya di mana ia berada. Temannya menjelaskan bahwa Daniel sedang merokok di sana. Setelah itu, Daniel diajak mengambil foto bersama dan menyetujui ajakan tersebut.",
  "kaiwa": [
    {
      "speaker": "Pembicara A",
      "role": "Orang yang mencari Daniel",
      "side": "a",
      "jp": "あれ、ダニエルさんはどこにいますか。",
      "romaji": "Are, Danieru-san wa doko ni imasu ka.",
      "id": "Eh, Daniel ada di mana?"
    },
    {
      "speaker": "Pembicara B",
      "role": "Teman yang menjelaskan keberadaan Daniel",
      "side": "b",
      "jp": "あそこにいます。ダニエルさんはあそこでたばこをすっていますよ。",
      "romaji": "Asoko ni imasu. Danieru-san wa asoko de tabako o sutte imasu yo.",
      "id": "Dia ada di sana. Daniel sedang merokok di sana."
    },
    {
      "speaker": "Pembicara A",
      "role": "Orang yang mengajak Daniel berfoto",
      "side": "a",
      "jp": "ダニエルさん、いっしょにしゃしんをとりませんか。",
      "romaji": "Danieru-san, issho ni shashin o torimasen ka.",
      "id": "Daniel, maukah kita mengambil foto bersama?"
    },
    {
      "speaker": "Pembicara B",
      "role": "Daniel yang menerima ajakan",
      "side": "b",
      "jp": "いいですね。",
      "romaji": "Ii desu ne.",
      "id": "Boleh juga."
    }
  ],
  "sections": [
    {
      "code": "POINT 1",
      "kotobaNote": "Kosakata tentang kegiatan di pesta, seperti merokok, bernyanyi, bermain alat musik, menelepon, dan berbicara. Materi utama membahas pola kata kerja bentuk て + います untuk menyatakan kegiatan yang sedang berlangsung. Pola ini digunakan untuk menjelaskan apa yang sedang dilakukan seseorang saat ini.",
      "kotoba": [
        ["すいます", "suimasu", "Mengisap"],
        ["うたいます", "utaimasu", "Bernyanyi"],
        ["ひきます", "hikimasu", "Memainkan alat musik"],
        ["かけます", "kakemasu", "Menelepon"],
        ["はなします", "hanashimasu", "Berbicara"],
        ["だいどころ", "daidokoro", "Dapur"],
        ["でんわ", "denwa", "Telepon"],
        ["たばこ", "tabako", "Rokok"],
        ["うた", "uta", "Lagu"],
        ["ギター", "gitaa", "Gitar"],
        ["ソファー", "sofaa", "Sofa"],
        ["あらいます", "araimasu", "Mencuci"],
        ["とります", "torimasu", "Mengambil atau memotret"],
        ["おしえます", "oshiemasu", "Mengajarkan atau memberi tahu"],
        ["おきます", "okimasu", "Bangun tidur"],
        ["きます", "kimasu", "Datang"],
        ["あそびます", "asobimasu", "Bermain"],
        ["べんきょうします", "benkyou shimasu", "Belajar"],
        ["てつだいます", "tetsudaimasu", "Membantu"],
        ["のみます", "nomimasu", "Minum"],
        ["ききます", "kikimasu", "Mendengarkan"],
        ["おさら", "osara", "Piring"],
        ["しゃしん", "shashin", "Foto"],
        ["しょくじ", "shokuji", "Makan atau kegiatan makan"]
      ],
      "bunpou": {
        "pattern": "Kata kerja bentuk て + います",
        "desc": "Pola ～ています digunakan untuk menyatakan kegiatan yang sedang berlangsung saat ini. Caranya adalah mengubah kata kerja ke bentuk て, kemudian menambahkan います. Contohnya, すいます berubah menjadi すって, lalu menjadi すっています yang berarti sedang mengisap. Untuk menjelaskan lokasi seseorang melakukan kegiatan, gunakan pola tempat + で + kegiatan. Bentuk negatif pertanyaan ～ませんか juga dapat digunakan untuk mengajak seseorang melakukan sesuatu.",
        "exampleJp": "ダニエルさんはあそこでたばこをすっています。",
        "exampleId": "Daniel sedang merokok di sana.",
        "breakdown": [
          "ダニエルさん = Daniel.",
          "は = Penanda topik pembicaraan.",
          "あそこ = Di sana, tempat yang jauh dari pembicara dan lawan bicara.",
          "で = Penanda tempat berlangsungnya suatu kegiatan.",
          "たばこ = Rokok.",
          "を = Penanda objek kegiatan.",
          "すって = Bentuk て dari kata kerja すいます.",
          "います = Membentuk ungkapan kegiatan yang sedang berlangsung."
        ]
      }
    }
  ],
  "coreKotoba": [
    [1, "すいます", "suimasu", "Mengisap"],
    [2, "うたいます", "utaimasu", "Bernyanyi"],
    [3, "ひきます", "hikimasu", "Memainkan alat musik"],
    [4, "かけます", "kakemasu", "Menelepon"],
    [5, "はなします", "hanashimasu", "Berbicara"],
    [6, "だいどころ", "daidokoro", "Dapur"],
    [7, "でんわ", "denwa", "Telepon"],
    [8, "たばこ", "tabako", "Rokok"],
    [9, "うた", "uta", "Lagu"],
    [10, "ギター", "gitaa", "Gitar"],
    [11, "ソファー", "sofaa", "Sofa"],
    [12, "あらいます", "araimasu", "Mencuci"],
    [13, "とります", "torimasu", "Mengambil atau memotret"],
    [14, "おしえます", "oshiemasu", "Mengajarkan atau memberi tahu"],
    [15, "おきます", "okimasu", "Bangun tidur"],
    [16, "きます", "kimasu", "Datang"],
    [17, "あそびます", "asobimasu", "Bermain"],
    [18, "べんきょうします", "benkyou shimasu", "Belajar"],
    [19, "てつだいます", "tetsudaimasu", "Membantu"],
    [20, "のみます", "nomimasu", "Minum"],
    [21, "ききます", "kikimasu", "Mendengarkan"],
    [22, "おさら", "osara", "Piring"],
    [23, "しゃしん", "shashin", "Foto"],
    [24, "しょくじ", "shokuji", "Makan atau kegiatan makan"]
  ],
  "notes": [
    "Pola utama materi ini adalah kata kerja bentuk て + います untuk menyatakan kegiatan yang sedang berlangsung.",
    "Untuk membuat bentuk ～ています, ubah kata kerja ke bentuk て terlebih dahulu, kemudian tambahkan います.",
    "すいます berubah menjadi すって, sehingga bentuk sedang berlangsungnya adalah すっています.",
    "うたいます berubah menjadi うたって, sehingga menjadi うたっています.",
    "ひきます berubah menjadi ひいて, sehingga menjadi ひいています.",
    "かけます berubah menjadi かけて, sehingga menjadi かけています.",
    "はなします berubah menjadi はなして, sehingga menjadi はなしています.",
    "あらいます berubah menjadi あらって, sehingga menjadi あらっています.",
    "ききます berubah menjadi きいて, sehingga menjadi きいています.",
    "Jika ingin menyebutkan lokasi kegiatan, gunakan pola tempat + で + kata kerja bentuk て + います.",
    "Contoh: だいどころでおさらをあらっています berarti sedang mencuci piring di dapur.",
    "Pola ～ています dapat digunakan untuk menjelaskan kegiatan seseorang, seperti sedang bernyanyi, bermain gitar, menelepon, berbicara, atau merokok.",
    "どこにいますか digunakan untuk menanyakan keberadaan seseorang.",
    "あそこにいます berarti seseorang berada di sana.",
    "～ませんか dapat digunakan untuk mengajak seseorang melakukan sesuatu dengan sopan.",
    "しゃしんをとりませんか berarti maukah kita mengambil foto?",
    "いいですね merupakan ungkapan untuk menyetujui atau menyambut baik suatu ajakan.",
    "Materi latihan pada halaman 11–12 mengubah kalimat kegiatan biasa menjadi bentuk sedang berlangsung.",
    "Latihan percakapan pada halaman 13–16 menggunakan nama orang dan kegiatan berbeda untuk menjelaskan apa yang sedang dilakukan seseorang."
  ],
  "summaryTable": [
    ["Menyatakan kegiatan yang sedang berlangsung", "Kata kerja bentuk て + います", "Sedang melakukan sesuatu."],
    ["Menyatakan sedang merokok", "たばこをすっています", "Sedang merokok."],
    ["Menyatakan sedang mencuci piring", "おさらをあらっています", "Sedang mencuci piring."],
    ["Menyebutkan lokasi kegiatan", "Tempat + で + kata kerja bentuk て + います", "Sedang melakukan kegiatan di suatu tempat."],
    ["Menanyakan keberadaan seseorang", "Orang + は + どこにいますか", "Orang tersebut ada di mana?"],
    ["Menjelaskan keberadaan seseorang", "Tempat + にいます", "Berada di suatu tempat."],
    ["Mengajak seseorang melakukan sesuatu", "Kata kerja bentuk ます tanpa ます + ませんか", "Maukah melakukan sesuatu bersama?"],
    ["Menyetujui ajakan", "いいですね", "Boleh juga atau ide bagus."]
  ],
  "takeaways": [
    "Gunakan kata kerja bentuk て + います untuk menyatakan kegiatan yang sedang berlangsung.",
    "Ubah kata kerja ke bentuk て sebelum menambahkan います.",
    "Gunakan partikel で untuk menunjukkan tempat berlangsungnya kegiatan.",
    "Gunakan どこにいますか untuk menanyakan keberadaan seseorang.",
    "Gunakan ～ています untuk menjelaskan apa yang sedang dilakukan seseorang.",
    "Gunakan ～ませんか untuk mengajak seseorang melakukan kegiatan bersama dengan sopan.",
    "いいですね dapat digunakan untuk menyambut baik atau menyetujui ajakan.",
    "Latih perubahan kata kerja ke bentuk て agar dapat menggunakan pola ～ています dengan benar."
  ]
},
{
  id: "l7-10",
  title: "パーティーでてつだいましょうか",
  subtitle: "Menawarkan Bantuan dan Menanyakan Pelaku Kegiatan — だい7か(10) POINT 1 & 2 & かいわ",
  situation: "Di rumah teman sedang diadakan pesta. Seseorang menawarkan bantuan kepada Paku untuk mengambil foto. Dalam percakapan lain, mereka membicarakan siapa yang membuat kue dan siapa yang melakukan berbagai kegiatan selama pesta.",
  kaiwa: [
    {
      speaker: "Pembicara A",
      role: "Orang yang menawarkan bantuan kepada Paku",
      side: "a",
      jp: "パクさん、しゃしんをとりましょうか。",
      romaji: "Paku-san, shashin o torimashou ka.",
      id: "Paku, mau saya bantu mengambil foto?"
    },
    {
      speaker: "Pembicara B",
      role: "Paku yang menerima tawaran bantuan",
      side: "b",
      jp: "あ、ありがとうございます。",
      romaji: "A, arigatou gozaimasu.",
      id: "Ah, terima kasih."
    },
    {
      speaker: "Pembicara A",
      role: "Orang yang menerima permintaan Paku",
      side: "a",
      jp: "おねがいします。",
      romaji: "Onegaishimasu.",
      id: "Tolong, ya."
    },
    {
      speaker: "Pembicara A",
      role: "Orang yang bertanya tentang pembuat kue",
      side: "a",
      jp: "だれがこのケーキをつくりましたか。",
      romaji: "Dare ga kono keeki o tsukurimashita ka.",
      id: "Siapa yang membuat kue ini?"
    },
    {
      speaker: "Pembicara B",
      role: "Orang yang menjawab pertanyaan",
      side: "b",
      jp: "アンナさんがつくりました。",
      romaji: "Anna-san ga tsukurimashita.",
      id: "Anna yang membuatnya."
    },
    {
      speaker: "Pembicara A",
      role: "Orang yang menanggapi jawaban",
      side: "a",
      jp: "へえ。",
      romaji: "Hee.",
      id: "Oh, begitu."
    }
  ],
  sections: [
    {
      code: "POINT 1",
      kotobaNote: "Pola untuk menawarkan bantuan atau menawarkan diri melakukan sesuatu kepada orang lain. Biasanya digunakan dalam situasi ketika kita ingin membantu, misalnya mengambilkan makanan, membawa barang, mencuci gelas, atau membuka dan menutup jendela.",
      kotoba: [
        ["まど", "mado", "Jendela"],
        ["あけます", "akemasu", "Membuka"],
        ["しめます", "shimemasu", "Menutup"],
        ["もちます", "mochimasu", "Membawa atau memegang"],
        ["もってきます", "mottekimasu", "Membawakan atau mengambilkan"],
        ["とります", "torimasu", "Mengambil atau memotret"],
        ["あらいます", "araimasu", "Mencuci"],
        ["てつだいます", "tetsudaimasu", "Membantu"],
        ["りょうり", "ryouri", "Masakan"],
        ["おさら", "osara", "Piring"],
        ["コップ", "koppu", "Gelas"],
        ["フォーク", "fooku", "Garpu"],
        ["かばん", "kaban", "Tas"],
        ["しゃしん", "shashin", "Foto"],
        ["ケーキ", "keeki", "Kue"]
      ],
      bunpou: {
        pattern: "Kata kerja bentuk ます tanpa ます + ましょうか",
        desc: "Pola ～ましょうか digunakan untuk menawarkan bantuan atau menawarkan diri melakukan sesuatu. Caranya adalah menghilangkan ます dari bentuk kata kerja ます, kemudian menambahkan ましょうか. Pola ini dapat diterjemahkan sebagai 'Mau saya ...?' atau 'Perlu saya ...?'. Contohnya, とります menjadi とりましょうか yang berarti 'Mau saya ambilkan?'.",
        exampleJp: "パクさん、しゃしんをとりましょうか。",
        exampleId: "Paku, mau saya bantu mengambil foto?",
        breakdown: [
          "パクさん = Paku, nama orang yang diajak bicara.",
          "しゃしん = Foto.",
          "を = Penanda objek kegiatan.",
          "とり = Bentuk kata kerja とります tanpa ます.",
          "ましょうか = Ungkapan untuk menawarkan bantuan atau mengajak melakukan sesuatu."
        ]
      }
    },
    {
      code: "POINT 2",
      kotobaNote: "Pola untuk menanyakan siapa yang melakukan suatu kegiatan dan menyebutkan orang yang melakukannya. Partikel が digunakan setelah nama orang atau kata tanya だれ untuk menandai pelaku kegiatan. Pola ini dapat digunakan untuk menanyakan siapa yang membuat makanan, membawa barang, mengambil foto, memainkan alat musik, atau bernyanyi.",
      kotoba: [
        ["だれ", "dare", "Siapa"],
        ["つくります", "tsukurimasu", "Membuat"],
        ["もってきます", "mottekimasu", "Membawa atau membawakan"],
        ["とります", "torimasu", "Mengambil atau memotret"],
        ["ひきます", "hikimasu", "Memainkan alat musik"],
        ["うたいます", "utaimasu", "Bernyanyi"],
        ["ビール", "biiru", "Bir"],
        ["うた", "uta", "Lagu"],
        ["ケーキ", "keeki", "Kue"],
        ["アンナさん", "Anna-san", "Anna"],
        ["ワンさん", "Wan-san", "Wang"],
        ["パクさん", "Paku-san", "Paku"],
        ["メアリーさん", "Mearii-san", "Mary"],
        ["カルロスさん", "Karurosu-san", "Carlos"]
      ],
      bunpou: {
        pattern: "だれが + objek + kata kerja",
        desc: "Pola だれが digunakan untuk menanyakan siapa yang melakukan suatu kegiatan. Jawabannya menggunakan nama orang yang diikuti partikel が, kemudian kata kerja yang sesuai. Partikel が menandai pelaku kegiatan. Jika kegiatan sudah selesai, kata kerja dapat menggunakan bentuk lampau ～ました. Jika kegiatan sedang berlangsung, gunakan bentuk ～ています.",
        exampleJp: "だれがこのケーキをつくりましたか。アンナさんがつくりました。",
        exampleId: "Siapa yang membuat kue ini? Anna yang membuatnya.",
        breakdown: [
          "だれ = Siapa.",
          "が = Penanda subjek atau pelaku kegiatan.",
          "この = Ini, digunakan sebelum kata benda.",
          "ケーキ = Kue.",
          "を = Penanda objek kegiatan.",
          "つくりました = Bentuk lampau sopan dari つくります, artinya telah membuat.",
          "アンナさん = Anna.",
          "が = Menandai Anna sebagai pelaku kegiatan."
        ]
      }
    }
  ],
  coreKotoba: [
    [1, "まど", "mado", "Jendela"],
    [2, "あけます", "akemasu", "Membuka"],
    [3, "しめます", "shimemasu", "Menutup"],
    [4, "もちます", "mochimasu", "Membawa atau memegang"],
    [5, "もってきます", "mottekimasu", "Membawakan atau mengambilkan"],
    [6, "とります", "torimasu", "Mengambil atau memotret"],
    [7, "あらいます", "araimasu", "Mencuci"],
    [8, "てつだいます", "tetsudaimasu", "Membantu"],
    [9, "りょうり", "ryouri", "Masakan"],
    [10, "おさら", "osara", "Piring"],
    [11, "コップ", "koppu", "Gelas"],
    [12, "フォーク", "fooku", "Garpu"],
    [13, "かばん", "kaban", "Tas"],
    [14, "しゃしん", "shashin", "Foto"],
    [15, "ケーキ", "keeki", "Kue"],
    [16, "だれ", "dare", "Siapa"],
    [17, "つくります", "tsukurimasu", "Membuat"],
    [18, "ひきます", "hikimasu", "Memainkan alat musik"],
    [19, "うたいます", "utaimasu", "Bernyanyi"],
    [20, "ビール", "biiru", "Bir"],
    [21, "うた", "uta", "Lagu"]
  ],
  notes: [
    "Materi ini memiliki dua pola utama, yaitu ～ましょうか untuk menawarkan bantuan dan だれが untuk menanyakan pelaku kegiatan.",
    "Untuk membentuk ～ましょうか, hilangkan ます dari kata kerja bentuk ます, lalu tambahkan ましょうか.",
    "とります menjadi とりましょうか, artinya mau saya ambilkan atau bantu ambil?",
    "もってきます menjadi もってきましょうか, artinya mau saya bawakan?",
    "あらいます menjadi あらいましょうか, artinya mau saya cucikan?",
    "あけます menjadi あけましょうか, artinya mau saya bukakan?",
    "もちます menjadi もちましょうか, artinya mau saya bawakan atau pegangkan?",
    "しめます menjadi しめましょうか, artinya mau saya tutupkan?",
    "Ungkapan ～ましょうか merupakan tawaran bantuan. Orang yang menerima tawaran dapat menjawab ありがとうございます dan おねがいします.",
    "だれが digunakan untuk menanyakan siapa yang melakukan suatu kegiatan.",
    "Jawaban untuk pertanyaan だれが biasanya menyebutkan nama pelaku diikuti partikel が.",
    "Contoh: アンナさんがつくりました berarti Anna yang membuatnya.",
    "Gunakan bentuk lampau ～ました untuk kegiatan yang sudah selesai.",
    "Gunakan bentuk ～ています untuk kegiatan yang sedang berlangsung.",
    "Pada latihan halaman 16, pola だれが digunakan untuk menanyakan siapa yang membawa bir, mengambil foto, dan sedang bernyanyi.",
    "Pada latihan halaman 19–22, pola yang sama digunakan untuk menanyakan siapa yang membawa barang, mengambil foto, memainkan alat musik, dan bernyanyi."
  ],
  summaryTable: [
    ["Menawarkan bantuan", "Kata kerja bentuk ます tanpa ます + ましょうか", "Mau saya ...? / Perlu saya ...?"],
    ["Menawarkan mengambil foto", "しゃしんをとりましょうか", "Mau saya bantu mengambil foto?"],
    ["Menawarkan membawa barang", "かばんをもちましょうか", "Mau saya bawakan tasnya?"],
    ["Menawarkan mencuci gelas", "コップをあらいましょうか", "Mau saya cuci gelasnya?"],
    ["Menanyakan pelaku kegiatan", "だれが + objek + kata kerja", "Siapa yang melakukan ...?"],
    ["Menyebutkan pelaku kegiatan", "Nama orang + が + kata kerja", "Orang tersebut yang melakukan ..."],
    ["Menanyakan pelaku kegiatan lampau", "だれが + objek + kata kerja bentuk ましたか", "Siapa yang telah melakukan ...?"],
    ["Menjawab kegiatan lampau", "Nama orang + が + kata kerja bentuk ました", "Orang tersebut yang telah melakukan ..."]
  ],
  takeaways: [
    "Gunakan ～ましょうか untuk menawarkan bantuan secara sopan.",
    "Bentuk ～ましょうか dibuat dengan menghilangkan ます dari kata kerja bentuk ます, lalu menambahkan ましょうか.",
    "Gunakan ありがとうございます untuk berterima kasih atas tawaran bantuan.",
    "Gunakan おねがいします ketika menerima tawaran dan meminta bantuan.",
    "Gunakan だれが untuk menanyakan siapa yang melakukan suatu kegiatan.",
    "Gunakan partikel が setelah nama orang untuk menandai pelaku kegiatan.",
    "Gunakan kata kerja bentuk ～ました untuk menjelaskan kegiatan yang telah selesai.",
    "Gunakan kata kerja bentuk ～ています untuk menjelaskan kegiatan yang sedang berlangsung."
  ]
},
{
  id: "l7-11",
  title: "パーティーでたべものやのみものをすすめます",
  subtitle: "Menanyakan Ketersediaan dan Menawarkan Makanan atau Minuman — だい7か(11) POINT 4 & かいわ",
  situation: "Di pesta rumah teman, seseorang menanyakan apakah bir masih tersedia. Setelah mengetahui bir sudah habis, temannya menawarkan minuman lain sebagai pilihan. Percakapan ini melatih cara menanyakan ketersediaan makanan atau minuman dan menawarkan alternatif.",
  kaiwa: [
    {
      speaker: "Pembicara A",
      role: "Tamu yang menanyakan ketersediaan bir",
      side: "a",
      jp: "ワンさん、ビールはまだありますか。",
      romaji: "Wan-san, biiru wa mada arimasu ka.",
      id: "Wang, apakah bir masih ada?"
    },
    {
      speaker: "Pembicara B",
      role: "Tamu yang menjawab dan menawarkan minuman lain",
      side: "b",
      jp: "すみません。もうありません。ちゅうごくのおさけはどうですか。",
      romaji: "Sumimasen. Mou arimasen. Chuugoku no osake wa dou desu ka.",
      id: "Maaf, sudah tidak ada. Bagaimana kalau minuman khas Tiongkok?"
    },
    {
      speaker: "Pembicara A",
      role: "Tamu yang menerima tawaran minuman lain",
      side: "a",
      jp: "そうですか。あ、はい。ありがとうございます。",
      romaji: "Sou desu ka. A, hai. Arigatou gozaimasu.",
      id: "Oh, begitu. Ah, baik. Terima kasih."
    }
  ],
  sections: [
    {
      code: "POINT 4",
      kotobaNote: "Ungkapan untuk menanyakan apakah makanan atau minuman masih tersedia, menjawab bahwa sesuatu masih ada atau sudah habis, serta menawarkan pilihan lain. Materi ini menggunakan まだ untuk menyatakan masih dan もう untuk menyatakan sudah.",
      kotoba: [
        ["ピザ", "piza", "Pizza"],
        ["まだ", "mada", "Masih"],
        ["もう", "mou", "Sudah"],
        ["たくさん", "takusan", "Banyak"],
        ["すこし", "sukoshi", "Sedikit"],
        ["ごはん", "gohan", "Nasi"],
        ["カレー", "karee", "Kari"],
        ["ビール", "biiru", "Bir"],
        ["おちゃ", "ocha", "Teh"],
        ["ケーキ", "keeki", "Kue"],
        ["すし", "sushi", "Sushi"],
        ["サラダ", "sarada", "Salad"],
        ["おさけ", "osake", "Minuman beralkohol"],
        ["ちゅうごく", "chuugoku", "Tiongkok"],
        ["あります", "arimasu", "Ada atau tersedia"],
        ["ありません", "arimasen", "Tidak ada atau tidak tersedia"],
        ["どうですか", "dou desu ka", "Bagaimana?"]
      ],
      bunpou: {
        pattern: "N は まだ ありますか。／はい、まだ あります。／いいえ、もう ありません。",
        desc: "Pola ini digunakan untuk menanyakan apakah suatu benda, makanan, atau minuman masih tersedia. Jika masih tersedia, jawab dengan はい、まだあります. Jika sudah habis atau tidak tersedia lagi, jawab dengan いいえ、もうありません. Kata まだ berarti masih, sedangkan もう berarti sudah. Untuk menawarkan pilihan lain, gunakan pola N は どうですか yang berarti 'Bagaimana kalau ...?'.",
        exampleJp: "ビールはまだありますか。すみません。もうありません。ワインはどうですか。",
        exampleId: "Apakah bir masih ada? Maaf, sudah tidak ada. Bagaimana kalau anggur?",
        breakdown: [
          "ビール = Bir, benda yang ditanyakan ketersediaannya.",
          "は = Penanda topik pembicaraan.",
          "まだ = Masih.",
          "ありますか = Apakah ada atau tersedia?",
          "すみません = Maaf.",
          "もう = Sudah.",
          "ありません = Tidak ada atau tidak tersedia.",
          "ワイン = Anggur.",
          "どうですか = Bagaimana? Digunakan untuk menawarkan pilihan lain."
        ]
      }
    }
  ],
  coreKotoba: [
    [1, "ピザ", "piza", "Pizza"],
    [2, "まだ", "mada", "Masih"],
    [3, "もう", "mou", "Sudah"],
    [4, "たくさん", "takusan", "Banyak"],
    [5, "すこし", "sukoshi", "Sedikit"],
    [6, "ごはん", "gohan", "Nasi"],
    [7, "カレー", "karee", "Kari"],
    [8, "ビール", "biiru", "Bir"],
    [9, "おちゃ", "ocha", "Teh"],
    [10, "ケーキ", "keeki", "Kue"],
    [11, "すし", "sushi", "Sushi"],
    [12, "サラダ", "sarada", "Salad"],
    [13, "おさけ", "osake", "Minuman beralkohol"],
    [14, "ちゅうごく", "chuugoku", "Tiongkok"],
    [15, "あります", "arimasu", "Ada atau tersedia"],
    [16, "ありません", "arimasen", "Tidak ada atau tidak tersedia"],
    [17, "どうですか", "dou desu ka", "Bagaimana?"]
  ],
  notes: [
    "Materi utama pada PDF ini adalah POINT 4, yaitu menanyakan ketersediaan makanan atau minuman dan menawarkan pilihan lain.",
    "Gunakan pola N はまだありますか untuk menanyakan apakah sesuatu masih tersedia.",
    "Jawaban はい、まだあります berarti ya, masih ada.",
    "Jawaban いいえ、もうありません berarti tidak, sudah tidak ada.",
    "まだ berarti masih dan digunakan ketika sesuatu masih tersedia atau masih berlangsung.",
    "もう berarti sudah dan pada pola もうありません menunjukkan sesuatu sudah habis atau tidak tersedia lagi.",
    "Gunakan どうですか untuk menawarkan pilihan lain atau menanyakan pendapat tentang suatu pilihan.",
    "Ungkapan すみません dapat digunakan untuk menyampaikan permintaan maaf ketika sesuatu sudah tidak tersedia.",
    "Ungkapan ありがとうございます digunakan untuk mengucapkan terima kasih setelah menerima tawaran.",
    "たくさん berarti banyak, sedangkan すこし berarti sedikit. Keduanya dapat digunakan untuk menjelaskan jumlah makanan atau minuman yang tersedia.",
    "Halaman 2–3 mengulang materi sebelumnya tentang menawarkan bantuan dan menanyakan siapa yang membuat sesuatu, sehingga tidak dibuat menjadi pola baru dalam objek ini.",
    "Daftar kosakata makanan dan minuman terdapat pada halaman 4–5, sedangkan contoh percakapan dan pola ketersediaan terdapat pada halaman 8–12."
  ],
  summaryTable: [
    ["Menanyakan ketersediaan", "N はまだありますか", "Apakah ... masih ada?"],
    ["Menjawab bahwa sesuatu masih tersedia", "はい、まだあります", "Ya, masih ada."],
    ["Menjawab bahwa sesuatu sudah habis", "いいえ、もうありません", "Tidak, sudah tidak ada."],
    ["Menawarkan pilihan lain", "N はどうですか", "Bagaimana kalau ...?"],
    ["Menyatakan jumlah banyak", "たくさんあります", "Ada banyak."],
    ["Menyatakan jumlah sedikit", "すこしあります", "Ada sedikit."]
  ],
  takeaways: [
    "Gunakan N はまだありますか untuk menanyakan apakah makanan atau minuman masih tersedia.",
    "Gunakan はい、まだあります untuk menjawab bahwa sesuatu masih ada.",
    "Gunakan いいえ、もうありません untuk menjawab bahwa sesuatu sudah habis.",
    "Ingat perbedaan まだ yang berarti masih dan もう yang berarti sudah.",
    "Gunakan N はどうですか untuk menawarkan makanan atau minuman alternatif.",
    "Gunakan たくさん untuk menyatakan jumlah banyak dan すこし untuk menyatakan jumlah sedikit.",
    "Gunakan ありがとうございます untuk berterima kasih ketika menerima tawaran."
  ]
},
{
  id: "l7-kotoba",
  isKotobaCard: true,
  kind: "kotoba",
  title: "Kotoba List (ことばリスト) — Video 1 s/d 12",
  subtitle: "Daftar kosakata per video · だい7か",
  focus: "Kumpulan kosakata penting Lesson 7 lengkap dengan bacaan kana, romaji, arti, dan audio.",
  sections: [
    {
      code: "MATERI VIDEO 1 TENTANG POSISI DAN TEMPAT",
      kotobaNote: "",
      kotoba: [
        ["こうばん", "kouban", "Pos polisi"],
        ["ばすてい", "basutei", "Tempat pemberhentian bus"],
        ["となり", "tonari", "Samping"],
        ["なか", "naka", "Dalam"],
        ["そと", "soto", "Luar"],
        ["まえ", "mae", "Depan"],
        ["うしろ", "ushiro", "Belakang"],
        ["よこ", "yoko", "Sebelah"],
        ["した", "shita", "Bawah"],
        ["うえ", "ue", "Atas"],
        ["あいだ", "aida", "Di antara"],
        ["てーぶる", "teeburu", "Meja"],
        ["き", "ki", "Pohon"],
        ["ちかく", "chikaku", "Dekat"],
        ["こんびに", "konbini", "Minimarket"],
        ["ほんや", "honya", "Toko buku"],
        ["きっさてん", "kissaten", "Kafe"],
        ["はなや", "hanaya", "Toko bunga"],
        ["すーぱー", "suupaa", "Supermarket"],
        ["としょかん", "toshokan", "Perpustakaan"],
        ["ゆうびんきょく", "yuubinkyoku", "Kantor pos"]
      ]
    },
    {
      code: "MATERI VIDEO 2 TENTANG BENDA DAN TEMPAT UMUM",
      kotobaNote: "",
      kotoba: [
        ["じどうはんばいき", "jidouhanbaiki", "Mesin penjual otomatis"],
        ["ぽすと", "posuto", "Kotak pos"],
        ["います", "imasu", "Ada (Benda hidup)"],
        ["もしもし", "moshi moshi", "Halo (Di telepon)"],
        ["こうえん", "kouen", "Taman"],
        ["えき", "eki", "Stasiun"],
        ["びょういん", "byouin", "Rumah sakit"]
      ]
    },
    {
      code: "MATERI VIDEO 3 TENTANG HEWAN DAN TEMPAT KEUANGAN",
      kotobaNote: "",
      kotoba: [
        ["いぬ", "inu", "Anjing"],
        ["ぎんこう", "ginkou", "Bank"]
      ]
    },
    {
      code: "MATERI VIDEO 4 TENTANG PERALATAN RUMAH DAN KEGIATAN",
      kotobaNote: "",
      kotoba: [
        ["しお", "shio", "Garam"],
        ["おさら", "osara", "Piring"],
        ["こっぷ", "koppu", "Gelas"],
        ["いす", "isu", "Kursi"],
        ["れいぞうこ", "reizouko", "Kulkas"],
        ["てつだいます", "tetsudaimasu", "Membantu"],
        ["あらいます", "araimasu", "Mencuci"],
        ["かきます", "kakimasu", "Menulis"],
        ["いれます", "iremasu", "Memasukkan"],
        ["だします", "dashimasu", "Mengeluarkan"],
        ["かします", "kashimasu", "Meminjamkan"],
        ["とります", "torimasu", "Mengambil"],
        ["おきます", "okimasu", "Meletakkan"],
        ["つかいます", "tsukaimasu", "Menggunakan"],
        ["ききます", "kikimasu", "Mendengar / Bertanya"],
        ["もっていきます", "motteikimasu", "Membawa pergi"],
        ["しにます", "shinimasu", "Mati"]
      ]
    },
    {
      code: "MATERI VIDEO 5 TENTANG PERALATAN MAKAN DAN MEMOTONG",
      kotobaNote: "",
      kotoba: [
        ["すぷーん", "supuun", "Sendok"],
        ["ないふ", "naifu", "Pisau"],
        ["ふぉーく", "fooku", "Garpu"],
        ["はし", "hashi", "Sumpit"],
        ["きります", "kirimasu", "Memotong"],
        ["にく", "niku", "Daging"],
        ["かみ", "kami", "Kertas"],
        ["はさみ", "hasami", "Gunting"],
        ["て", "te", "Tangan"]
      ]
    },
    {
      code: "MATERI VIDEO 6 TENTANG MEMASAK DAN KEGIATAN BELAJAR",
      kotobaNote: "",
      kotoba: [
        ["でんしれんじ", "denshirenji", "Microwave"],
        ["かんじ", "kanji", "Kanji"],
        ["ききます", "kikimasu", "Bertanya"],
        ["おしえます", "oshiemasu", "Memberitahu"],
        ["すみませんが", "sumimasen ga", "Maaf, tapi.."],
        ["つくります", "tsukurimasu", "Membuat"],
        ["やさい", "yasai", "Sayuran"],
        ["よみます", "yomimasu", "Membaca"],
        ["かれー", "karee", "Kari"],
        ["りょうり", "ryouri", "Masakan"],
        ["すーぷ", "suupu", "Sup"]
      ]
    },
    {
      code: "MATERI VIDEO 7 TENTANG KATA PENUNJUK DAN KECAP",
      kotobaNote: "",
      kotoba: [
        ["どの", "dono", "Yang mana"],
        ["どれ", "dore", "Yang mana"],
        ["しょうゆ", "shouyu", "Kecap"],
        ["この", "kono", "Ini"],
        ["その", "sono", "Itu"],
        ["あの", "ano", "Itu (Jauh)"],
        ["これ", "kore", "Ini"],
        ["それ", "sore", "Itu"],
        ["あれ", "are", "Itu (Jauh)"]
      ]
    },
    {
      code: "MATERI VIDEO 8 TENTANG KOSAKATA TAMBAHAN",
      kotobaNote: "PDF tidak mencantumkan daftar kosakata untuk Video 8.",
      kotoba: []
    },
    {
      code: "MATERI VIDEO 9 TENTANG KEGIATAN DAN PERALATAN TELEPON",
      kotobaNote: "",
      kotoba: [
        ["すいます", "suimasu", "Menghisap (rokok)"],
        ["うたいます", "utaimasu", "Menyanyi"],
        ["ひきます", "hikimasu", "Memainkan alat musik (petik)"],
        ["かけます", "kakemasu", "Mengangkat (Telepon)"],
        ["はなします", "hanashimasu", "Berbicara"],
        ["だいどころ", "daidokoro", "Dapur"],
        ["でんわ", "denwa", "Telepon"],
        ["うた", "uta", "Lagu"],
        ["ぎたー", "gitaa", "Gitar"],
        ["そふぁー", "sofaa", "Sofa"],
        ["たばこ", "tabako", "Rokok"]
      ]
    },
    {
      code: "MATERI VIDEO 10 TENTANG JENDELA DAN KEGIATAN MEMBAWA",
      kotobaNote: "",
      kotoba: [
        ["まど", "mado", "Jendela"],
        ["あけます", "akemasu", "Membuka"],
        ["しめます", "shimemasu", "Menutup"],
        ["もちます", "mochimasu", "Membawa"],
        ["もってきます", "mottekimasu", "Membawa (datang)"],
        ["かばん", "kaban", "Tas"]
      ]
    },
    {
      code: "MATERI VIDEO 11 TENTANG MAKANAN DAN MINUMAN",
      kotobaNote: "",
      kotoba: [
        ["もう", "mou", "Sudah"],
        ["ごはん", "gohan", "Nasi"],
        ["こうちゃ", "koucha", "Teh"],
        ["けーき", "keeki", "Kue"],
        ["さらだ", "sarada", "Salad"],
        ["すし", "sushi", "Sushi"],
        ["つめたい", "tsumetai", "Dingin (barang)"],
        ["まだ", "mada", "Belum"],
        ["びーる", "biiru", "Bir"],
        ["ぴざ", "piza", "Pizza"]
      ]
    },
    {
      code: "MATERI VIDEO 12 TENTANG KOSAKATA TAMBAHAN",
      kotobaNote: "PDF tidak mencantumkan daftar kosakata untuk Video 12.",
      kotoba: []
    }
  ]
}
];
