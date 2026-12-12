/* Hana Drill — kotoba-dasar.js
   Halaman "Kotoba Dasar" (angka, usia, tanggal, bulan, tahun, hari), dibuka dari kartu di beranda.
   Dipasang ke #kdHost (section #kotobaDasarScreen di index.html).
   Setiap topik: penjelasan singkat -> kaiwa bubble chat (A 👨 / B 👩, Jepang + romaji + arti) -> tabel & rumus. */
(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const esc = (s) =>
    String(s == null ? "" : s).replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        }[c])
    );

  /* Baris data: a = kolom kecil (angka/arti), h = hiragana, r = romaji, n = catatan, s = bentuk khusus */
  const r = (a, h, rom, n, s) => ({
    a: String(a),
    h: h,
    r: rom,
    n: n || "",
    s: !!s,
  });

  const COLS = ["Angka", "Hiragana", "Romaji"];
  const COLS_ID = ["Arti", "Hiragana", "Romaji"];

  /* ======================= DATA MATERI ======================= */
  const TOPICS = [
    /* ---------- 01 ANGKA ---------- */
    {
      id: "angka",
      no: "01",
      emoji: "🔢",
      kanji: "数",
      ac: "#e0689a",
      title: "Kotoba Angka",
      jp: "すうじ・かず",
      rom: "suuji · kazu",
      desc: "Angka 0–10, belasan, puluhan, ratusan, ribuan sampai ratusan juta.",
      chips: ["いち", "に", "さん", "ひゃく", "せん", "いちまん"],
      intro: {
        term: "すうじ",
        termRom: "suuji",
        termId: "angka / lambang bilangan",
        paras: [
          "Angka atau bilangan disebut <b>すうじ (suuji)</b>, sedangkan jumlah atau banyaknya sesuatu disebut <b>かず (kazu)</b>. Berhitung disebut <b>かぞえる (kazoeru)</b>.",
          "Untuk menanyakan nomor (telepon, kamar, dll.) pakai <b>なんばん (nanban)</b>. Untuk menanyakan jumlah benda pakai <b>いくつ (ikutsu)</b>.",
        ],
      },
      kaiwa: {
        title: "Menanyakan Nomor Telepon",
        sit: "Dua orang bertukar nomor telepon sambil menyebut angka satu per satu.",
        lines: [
          [
            "a",
            "すみません、でんわばんごうは なんばんですか。",
            "Sumimasen, denwa bangou wa nanban desu ka.",
            "Permisi, nomor teleponnya nomor berapa?",
          ],
          [
            "b",
            "ゼロきゅうゼロの いちにさんよんの ごろくななはちです。",
            "Zero kyuu zero no ichi ni san yon no go roku nana hachi desu.",
            "090-1234-5678.",
          ],
          [
            "a",
            "すみません、もういちど おねがいします。",
            "Sumimasen, mou ichido onegai shimasu.",
            "Maaf, tolong sekali lagi.",
          ],
          [
            "b",
            "はい。ゼロ、きゅう、ゼロ。いち、に、さん、よん。ご、ろく、なな、はち。",
            "Hai. Zero, kyuu, zero. Ichi, ni, san, yon. Go, roku, nana, hachi.",
            "Baik. 0, 9, 0. 1, 2, 3, 4. 5, 6, 7, 8.",
          ],
          [
            "a",
            "ありがとうございます。",
            "Arigatou gozaimasu.",
            "Terima kasih.",
          ],
          ["b", "どういたしまして。", "Douitashimashite.", "Sama-sama."],
        ],
      },
      sections: [
        {
          type: "rows",
          emoji: "1️⃣",
          title: "Angka 0–10",
          lead: "Dasar dari semua angka. Beberapa angka punya dua cara baca.",
          cols: COLS,
          rows: [
            r(0, "ゼロ / れい", "zero / rei", "れい lebih formal"),
            r(1, "いち", "ichi"),
            r(2, "に", "ni"),
            r(3, "さん", "san"),
            r(4, "よん / し", "yon / shi", "Lebih sering よん"),
            r(5, "ご", "go"),
            r(6, "ろく", "roku"),
            r(7, "なな / しち", "nana / shichi", "Lebih sering なな"),
            r(8, "はち", "hachi"),
            r(9, "きゅう / く", "kyuu / ku", "Lebih sering きゅう"),
            r(10, "じゅう", "juu"),
          ],
        },
        {
          type: "rows",
          emoji: "🔟",
          title: "Belasan 11–19",
          lead: "Rumus: じゅう (10) + angka satuan.",
          cols: COLS,
          rows: [
            r(11, "じゅういち", "juuichi"),
            r(12, "じゅうに", "juuni"),
            r(13, "じゅうさん", "juusan"),
            r(14, "じゅうよん", "juuyon", "Boleh じゅうし"),
            r(15, "じゅうご", "juugo"),
            r(16, "じゅうろく", "juuroku"),
            r(17, "じゅうなな / じゅうしち", "juunana / juushichi"),
            r(18, "じゅうはち", "juuhachi"),
            r(19, "じゅうきゅう / じゅうく", "juukyuu / juuku"),
          ],
        },
        {
          type: "rows",
          emoji: "2️⃣",
          title: "Puluhan 20–90",
          lead: "Rumus: angka satuan + じゅう (10).",
          cols: COLS,
          rows: [
            r(20, "にじゅう", "nijuu"),
            r(30, "さんじゅう", "sanjuu"),
            r(40, "よんじゅう", "yonjuu"),
            r(50, "ごじゅう", "gojuu"),
            r(60, "ろくじゅう", "rokujuu"),
            r(70, "ななじゅう", "nanajuu", "Boleh しちじゅう"),
            r(80, "はちじゅう", "hachijuu"),
            r(90, "きゅうじゅう", "kyuujuu"),
          ],
        },
        {
          type: "rows",
          emoji: "💯",
          title: "Ratusan",
          lead: "Rumus: angka + ひゃく. Perhatikan perubahan bunyi pada 300, 600, dan 800.",
          cols: COLS,
          rows: [
            r(100, "ひゃく", "hyaku", "Tanpa いち"),
            r(200, "にひゃく", "nihyaku"),
            r(300, "さんびゃく", "sanbyaku", "ひゃく → びゃく", 1),
            r(400, "よんひゃく", "yonhyaku"),
            r(500, "ごひゃく", "gohyaku"),
            r(600, "ろっぴゃく", "roppyaku", "ろっ + ぴゃく", 1),
            r(700, "ななひゃく", "nanahyaku"),
            r(800, "はっぴゃく", "happyaku", "はっ + ぴゃく", 1),
            r(900, "きゅうひゃく", "kyuuhyaku"),
          ],
        },
        {
          type: "rows",
          emoji: "🪙",
          title: "Ribuan",
          lead: "Rumus: angka + せん. Perubahan bunyi pada 3.000 dan 8.000.",
          cols: COLS,
          rows: [
            r("1.000", "せん", "sen", "いっせん juga boleh"),
            r("2.000", "にせん", "nisen"),
            r("3.000", "さんぜん", "sanzen", "せん → ぜん", 1),
            r("4.000", "よんせん", "yonsen"),
            r("5.000", "ごせん", "gosen"),
            r("6.000", "ろくせん", "rokusen"),
            r("7.000", "ななせん", "nanasen"),
            r("8.000", "はっせん", "hassen", "はっ + せん", 1),
            r("9.000", "きゅうせん", "kyuusen"),
          ],
        },
        {
          type: "rows",
          emoji: "🏯",
          title: "Puluhan Ribu ke Atas",
          lead: "Bahasa Jepang menghitung per 10.000 (まん), bukan per 1.000.",
          cols: COLS,
          rows: [
            r("10.000", "いちまん", "ichiman", "Wajib pakai いち", 1),
            r("50.000", "ごまん", "goman"),
            r("100.000", "じゅうまん", "juuman"),
            r("1.000.000", "ひゃくまん", "hyakuman"),
            r("10.000.000", "せんまん", "senman"),
            r("100.000.000", "いちおく", "ichioku", "Wajib pakai いち", 1),
          ],
        },
        {
          type: "rule",
          emoji: "🧩",
          title: "Rumus Menggabungkan Angka",
          formula: "Ribuan + Ratusan + Puluhan + Satuan",
          lead: "Sebut dari angka terbesar ke terkecil, tanpa kata sambung.",
          cols: COLS,
          rows: [
            r(21, "にじゅういち", "nijuuichi"),
            r(34, "さんじゅうよん", "sanjuuyon"),
            r(58, "ごじゅうはち", "gojuuhachi"),
            r(99, "きゅうじゅうきゅう", "kyuujuukyuu"),
            r(125, "ひゃくにじゅうご", "hyaku nijuu go"),
            r(348, "さんびゃくよんじゅうはち", "sanbyaku yonjuu hachi"),
            r("1.500", "せんごひゃく", "sen gohyaku"),
            r("2.026", "にせんにじゅうろく", "nisen nijuuroku"),
          ],
        },
        {
          type: "tips",
          emoji: "💡",
          title: "Catatan Penting",
          items: [
            "<b>ひゃく</b> dan <b>せん</b> tidak perlu diawali いち. Tapi <b>10.000 wajib いちまん</b>.",
            "Angka <b>4 (し)</b> dan <b>9 (く)</b> mirip bunyi 死 (mati) dan 苦 (susah), jadi orang lebih suka <b>よん</b> dan <b>きゅう</b>.",
            "Saat menyebut nomor telepon, angka 0 dibaca <b>ゼロ</b>, 4 dibaca <b>よん</b>, 7 dibaca <b>なな</b>.",
          ],
        },
      ],
    },

    /* ---------- 02 USIA ---------- */
    {
      id: "usia",
      no: "02",
      emoji: "🎂",
      kanji: "歳",
      ac: "#8b7cf0",
      title: "Kotoba Usia",
      jp: "ねんれい・さい",
      rom: "nenrei · sai",
      desc: "Usia 1–100 tahun, bentuk khusus はたち (20 tahun), dan rumus angka + さい.",
      chips: ["いっさい", "じゅっさい", "はたち ⭐", "にじゅうごさい"],
      intro: {
        term: "ねんれい",
        termRom: "nenrei",
        termId: "usia / umur (bentuk formal)",
        paras: [
          "Usia atau umur disebut <b>ねんれい (nenrei)</b> dalam bahasa formal, dan <b>とし (toshi)</b> dalam percakapan sehari-hari. Untuk menyebut jumlah tahun usia dipakai penghitung <b>さい (sai)</b>.",
          "Menanyakan usia: <b>なんさいですか</b> (biasa) atau <b>おいくつですか</b> (lebih sopan). Jawabnya: <b>〜さいです</b>.",
        ],
      },
      kaiwa: {
        title: "Saling Bertanya Usia",
        sit: "Dua orang berkenalan dan saling menanyakan usia, lalu menyebut usia adik berumur 20 tahun.",
        lines: [
          [
            "a",
            "アルフィアンさん、なんさいですか。",
            "Arufuian-san, nansai desu ka.",
            "Alfian, usiamu berapa tahun?",
          ],
          [
            "b",
            "にじゅうごさいです。あなたは なんさいですか。",
            "Nijuugosai desu. Anata wa nansai desu ka.",
            "25 tahun. Kalau kamu, usia berapa?",
          ],
          [
            "a",
            "わたしは にじゅうはっさいです。",
            "Watashi wa nijuuhassai desu.",
            "Saya 28 tahun.",
          ],
          [
            "b",
            "そうですか。わたしの いもうとは はたちです。",
            "Sou desu ka. Watashi no imouto wa hatachi desu.",
            "Oh begitu. Adik perempuan saya berusia 20 tahun.",
          ],
          [
            "a",
            "へえ、はたちですか。わかいですね。",
            "Hee, hatachi desu ka. Wakai desu ne.",
            "Wah, 20 tahun ya. Masih muda ya.",
          ],
          [
            "b",
            "はい、だいがくせいです。",
            "Hai, daigakusei desu.",
            "Iya, dia seorang mahasiswi.",
          ],
        ],
      },
      sections: [
        {
          type: "rows",
          emoji: "🍼",
          title: "Usia 1–10 Tahun",
          lead: "Perhatikan perubahan bunyi pada 1, 8, dan 10 (っ).",
          cols: COLS,
          rows: [
            r(1, "いっさい", "issai", "いち → いっ"),
            r(2, "にさい", "nisai"),
            r(3, "さんさい", "sansai"),
            r(4, "よんさい", "yonsai", "Bukan しさい"),
            r(5, "ごさい", "gosai"),
            r(6, "ろくさい", "rokusai"),
            r(7, "ななさい", "nanasai"),
            r(8, "はっさい", "hassai", "はち → はっ"),
            r(9, "きゅうさい", "kyuusai"),
            r(10, "じゅっさい", "jussai", "じゅう → じゅっ"),
          ],
        },
        {
          type: "rows",
          emoji: "🧒",
          title: "Usia 11–20 Tahun",
          lead: "Rumus: じゅう + angka + さい. Usia 20 punya sebutan khusus.",
          cols: COLS,
          rows: [
            r(11, "じゅういっさい", "juuissai"),
            r(12, "じゅうにさい", "juunisai"),
            r(13, "じゅうさんさい", "juusansai"),
            r(14, "じゅうよんさい", "juuyonsai"),
            r(15, "じゅうごさい", "juugosai"),
            r(16, "じゅうろくさい", "juurokusai"),
            r(17, "じゅうななさい", "juunanasai"),
            r(18, "じゅうはっさい", "juuhassai"),
            r(19, "じゅうきゅうさい", "juukyuusai"),
            r(20, "はたち", "hatachi", "Sebutan khusus usia 20", 1),
          ],
        },
        {
          type: "spot",
          emoji: "⭐",
          title: "Sebutan Khusus: Usia 20 Tahun",
          big: "はたち",
          rom: "hatachi",
          text: "Usia <b>20 tahun</b> tidak disebut にじゅうさい, tetapi <b>はたち (hatachi)</b>. Di Jepang usia 20 adalah usia dewasa, dirayakan lewat upacara <b>せいじんしき (seijinshiki)</b>. Bentuk <b>にじゅっさい</b> juga dipakai pada konteks resmi, tetapi はたち paling umum.",
        },
        {
          type: "rule",
          emoji: "📐",
          title: "Rumus Membentuk Usia",
          formula: "Angka + さい (SAI)",
          lead: "Untuk menyebut usia selain bentuk khusus, gunakan: <b>Angka + さい</b>. Contoh:",
          cols: ["Usia", "Hiragana", "Romaji"],
          rows: [
            r(21, "にじゅういっさい", "nijuuissai"),
            r(22, "にじゅうにさい", "nijuunisai"),
            r(25, "にじゅうごさい", "nijuugosai"),
            r(28, "にじゅうはっさい", "nijuuhassai"),
            r(29, "にじゅうきゅうさい", "nijuukyuusai"),
            r(31, "さんじゅういっさい", "sanjuuissai"),
            r(35, "さんじゅうごさい", "sanjuugosai"),
          ],
        },
        {
          type: "rows",
          emoji: "🧑",
          title: "Usia 21–30 Tahun",
          lead: "Pola sama: にじゅう + angka + さい.",
          cols: COLS,
          rows: [
            r(21, "にじゅういっさい", "nijuuissai"),
            r(22, "にじゅうにさい", "nijuunisai"),
            r(23, "にじゅうさんさい", "nijuusansai"),
            r(24, "にじゅうよんさい", "nijuuyonsai"),
            r(25, "にじゅうごさい", "nijuugosai"),
            r(26, "にじゅうろくさい", "nijuurokusai"),
            r(27, "にじゅうななさい", "nijuunanasai"),
            r(28, "にじゅうはっさい", "nijuuhassai"),
            r(29, "にじゅうきゅうさい", "nijuukyuusai"),
            r(30, "さんじゅっさい", "sanjussai", "Boleh さんじっさい"),
          ],
        },
        {
          type: "rows",
          emoji: "👨",
          title: "Usia 31–40 Tahun",
          lead: "Pola sama: さんじゅう + angka + さい.",
          cols: COLS,
          rows: [
            r(31, "さんじゅういっさい", "sanjuuissai"),
            r(32, "さんじゅうにさい", "sanjuunisai"),
            r(33, "さんじゅうさんさい", "sanjuusansai"),
            r(34, "さんじゅうよんさい", "sanjuuyonsai"),
            r(35, "さんじゅうごさい", "sanjuugosai"),
            r(36, "さんじゅうろくさい", "sanjuurokusai"),
            r(37, "さんじゅうななさい", "sanjuunanasai"),
            r(38, "さんじゅうはっさい", "sanjuuhassai"),
            r(39, "さんじゅうきゅうさい", "sanjuukyuusai"),
            r(40, "よんじゅっさい", "yonjussai"),
          ],
        },
        {
          type: "rows",
          emoji: "🧓",
          title: "Kelipatan 10 sampai 100",
          lead: "Kelipatan 10 memakai じゅっ (っ) sebelum さい.",
          cols: COLS,
          rows: [
            r(20, "はたち", "hatachi", "Bentuk khusus", 1),
            r(30, "さんじゅっさい", "sanjussai"),
            r(40, "よんじゅっさい", "yonjussai"),
            r(50, "ごじゅっさい", "gojussai"),
            r(60, "ろくじゅっさい", "rokujussai"),
            r(70, "ななじゅっさい", "nanajussai"),
            r(80, "はちじゅっさい", "hachijussai"),
            r(90, "きゅうじゅっさい", "kyuujussai"),
            r(100, "ひゃくさい", "hyakusai"),
          ],
        },
        {
          type: "rows",
          emoji: "💬",
          title: "Bertanya & Menjawab Usia",
          lead: "Pola kalimat yang paling sering dipakai.",
          cols: ["Arti", "Jepang", "Romaji"],
          rows: [
            r("Usia berapa? (biasa)", "なんさいですか", "nansai desu ka"),
            r("Usia berapa? (sopan)", "おいくつですか", "oikutsu desu ka"),
            r(
              "Saya 25 tahun",
              "わたしは にじゅうごさいです",
              "watashi wa nijuugosai desu"
            ),
            r(
              "Adik saya 20 tahun",
              "いもうとは はたちです",
              "imouto wa hatachi desu"
            ),
          ],
        },
        {
          type: "rows",
          emoji: "🎯",
          title: "Kelompok Usia (〜だい)",
          lead: "Dipakai untuk menyebut rentang usia: puluhan tahun.",
          cols: ["Arti", "Hiragana", "Romaji"],
          rows: [
            r("Usia 10-an", "じゅうだい", "juudai"),
            r("Usia 20-an", "にじゅうだい", "nijuudai"),
            r("Usia 30-an", "さんじゅうだい", "sanjuudai"),
          ],
        },
        {
          type: "tips",
          emoji: "💡",
          title: "Catatan Penting",
          items: [
            "Perubahan bunyi: <b>いっさい</b> (1), <b>はっさい</b> (8), <b>じゅっさい</b> (10), dan semua kelipatan 10.",
            "4 tahun dibaca <b>よんさい</b>, 7 tahun <b>ななさい</b>, 9 tahun <b>きゅうさい</b>.",
            "Untuk orang yang lebih tua atau belum akrab, pakai <b>おいくつですか</b>.",
          ],
        },
      ],
    },

    /* ---------- 03 TANGGAL ---------- */
    {
      id: "tanggal",
      no: "03",
      emoji: "📅",
      kanji: "日",
      ac: "#46b88e",
      title: "Kotoba Tanggal",
      jp: "ひにち・にち",
      rom: "hinichi · nichi",
      desc: "Tanggal 1–31 dengan bacaan khusus ついたち, ふつか, はつか, dan seterusnya.",
      chips: ["ついたち", "ふつか", "とおか", "はつか ⭐"],
      intro: {
        term: "ひにち",
        termRom: "hinichi",
        termId: "tanggal / hari dalam bulan",
        paras: [
          "Tanggal disebut <b>ひにち (hinichi)</b> atau <b>ひづけ (hizuke)</b>. Tanggal dibentuk dari <b>angka + にち (nichi)</b>.",
          "Tapi tanggal <b>1–10, 14, 20, dan 24</b> punya bacaan khusus yang harus dihafal. Menanyakan tanggal: <b>なんにちですか</b>.",
        ],
      },
      kaiwa: {
        title: "Menanyakan Tanggal",
        sit: "Dua orang membicarakan tanggal hari ini, besok, dan hari ulang tahun.",
        lines: [
          [
            "a",
            "きょうは なんがつ なんにちですか。",
            "Kyou wa nangatsu nannichi desu ka.",
            "Hari ini bulan berapa, tanggal berapa?",
          ],
          [
            "b",
            "じゅうにがつ とおかです。",
            "Juunigatsu tooka desu.",
            "Tanggal 10 Desember.",
          ],
          [
            "a",
            "あしたは なんにちですか。",
            "Ashita wa nannichi desu ka.",
            "Besok tanggal berapa?",
          ],
          ["b", "じゅういちにちです。", "Juuichinichi desu.", "Tanggal 11."],
          [
            "a",
            "たんじょうびは いつですか。",
            "Tanjoubi wa itsu desu ka.",
            "Ulang tahunmu kapan?",
          ],
          [
            "b",
            "じゅうにがつ はつかです。",
            "Juunigatsu hatsuka desu.",
            "Tanggal 20 Desember.",
          ],
        ],
      },
      sections: [
        {
          type: "rows",
          emoji: "🌱",
          title: "Tanggal 1–10",
          lead: "Semuanya bacaan khusus. Wajib dihafal satu per satu.",
          cols: ["Tanggal", "Hiragana", "Romaji"],
          rows: [
            r(1, "ついたち", "tsuitachi", "", 1),
            r(2, "ふつか", "futsuka", "", 1),
            r(3, "みっか", "mikka", "", 1),
            r(4, "よっか", "yokka", "", 1),
            r(5, "いつか", "itsuka", "", 1),
            r(6, "むいか", "muika", "", 1),
            r(7, "なのか", "nanoka", "", 1),
            r(8, "ようか", "youka", "", 1),
            r(9, "ここのか", "kokonoka", "", 1),
            r(10, "とおか", "tooka", "", 1),
          ],
        },
        {
          type: "rows",
          emoji: "🌿",
          title: "Tanggal 11–20",
          lead: "Pola: angka + にち. Pengecualian: 14 dan 20.",
          cols: ["Tanggal", "Hiragana", "Romaji"],
          rows: [
            r(11, "じゅういちにち", "juuichinichi"),
            r(12, "じゅうににち", "juuninichi"),
            r(13, "じゅうさんにち", "juusannichi"),
            r(14, "じゅうよっか", "juuyokka", "Bentuk khusus", 1),
            r(15, "じゅうごにち", "juugonichi"),
            r(16, "じゅうろくにち", "juurokunichi"),
            r(17, "じゅうしちにち", "juushichinichi"),
            r(18, "じゅうはちにち", "juuhachinichi"),
            r(19, "じゅうくにち", "juukunichi"),
            r(20, "はつか", "hatsuka", "Bentuk khusus", 1),
          ],
        },
        {
          type: "rows",
          emoji: "🌳",
          title: "Tanggal 21–31",
          lead: "Pola sama. Pengecualian: 24.",
          cols: ["Tanggal", "Hiragana", "Romaji"],
          rows: [
            r(21, "にじゅういちにち", "nijuuichinichi"),
            r(22, "にじゅうににち", "nijuuninichi"),
            r(23, "にじゅうさんにち", "nijuusannichi"),
            r(24, "にじゅうよっか", "nijuuyokka", "Bentuk khusus", 1),
            r(25, "にじゅうごにち", "nijuugonichi"),
            r(26, "にじゅうろくにち", "nijuurokunichi"),
            r(27, "にじゅうしちにち", "nijuushichinichi"),
            r(28, "にじゅうはちにち", "nijuuhachinichi"),
            r(29, "にじゅうくにち", "nijuukunichi"),
            r(30, "さんじゅうにち", "sanjuunichi"),
            r(31, "さんじゅういちにち", "sanjuuichinichi"),
          ],
        },
        {
          type: "rule",
          emoji: "📐",
          title: "Rumus Menyebut Tanggal",
          formula: "Angka + にち (NICHI)",
          lead: "Selain tanggal khusus (1–10, 14, 20, 24), gunakan <b>angka + にち</b>. Urutan menulis tanggal di Jepang: <b>tahun → bulan → tanggal</b>.",
          cols: ["Tanggal", "Jepang", "Romaji"],
          rows: [
            r(
              "10 Des 2026",
              "にせんにじゅうろくねん じゅうにがつ とおか",
              "nisen nijuurokunen juunigatsu tooka"
            ),
            r("1 Januari", "いちがつ ついたち", "ichigatsu tsuitachi"),
            r("20 Mei", "ごがつ はつか", "gogatsu hatsuka"),
            r("24 Agustus", "はちがつ にじゅうよっか", "hachigatsu nijuuyokka"),
          ],
        },
        {
          type: "rows",
          emoji: "🕰️",
          title: "Kata Penunjuk Hari",
          lead: "Kata yang sering muncul bersama tanggal.",
          cols: COLS_ID,
          rows: [
            r("Kemarin dulu", "おととい", "ototoi"),
            r("Kemarin", "きのう", "kinou"),
            r("Hari ini", "きょう", "kyou"),
            r("Besok", "あした", "ashita"),
            r("Lusa", "あさって", "asatte"),
            r("Setiap hari", "まいにち", "mainichi"),
          ],
        },
        {
          type: "tips",
          emoji: "💡",
          title: "Catatan Penting",
          items: [
            "Tanggal 1–10 berakhiran <b>か (ka)</b> (kecuali ついたち), 11–31 berakhiran <b>にち</b>.",
            "Tanggal 14 dan 24 sama-sama <b>よっか</b>, tanggal 20 <b>はつか</b>.",
            'Menanyakan tanggal: <b>なんにち</b>. Menanyakan "kapan": <b>いつ</b>.',
          ],
        },
      ],
    },

    /* ---------- 04 BULAN ---------- */
    {
      id: "bulan",
      no: "04",
      emoji: "🌙",
      kanji: "月",
      ac: "#e8964a",
      title: "Kotoba Bulan",
      jp: "つき・がつ",
      rom: "tsuki · gatsu",
      desc: "Nama bulan Januari–Desember, bulan khusus しがつ, しちがつ, くがつ, dan lama bulan.",
      chips: ["いちがつ", "しがつ ⭐", "しちがつ ⭐", "くがつ ⭐"],
      intro: {
        term: "つき",
        termRom: "tsuki",
        termId: "bulan",
        paras: [
          "Bulan disebut <b>つき (tsuki)</b>. Untuk nama bulan dalam kalender dipakai <b>angka + がつ (gatsu)</b>, misalnya <b>いちがつ</b> = Januari.",
          "Hati-hati: bulan <b>4, 7, dan 9</b> punya bacaan khusus. Menanyakan bulan: <b>なんがつですか</b>.",
        ],
      },
      kaiwa: {
        title: "Membicarakan Bulan",
        sit: "Dua orang menanyakan bulan ulang tahun dan bulan ini.",
        lines: [
          [
            "a",
            "たんじょうびは なんがつですか。",
            "Tanjoubi wa nangatsu desu ka.",
            "Ulang tahunmu bulan berapa?",
          ],
          [
            "b",
            "しがつです。あなたは？",
            "Shigatsu desu. Anata wa?",
            "Bulan April. Kalau kamu?",
          ],
          [
            "a",
            "わたしは くがつです。",
            "Watashi wa kugatsu desu.",
            "Saya bulan September.",
          ],
          [
            "b",
            "こんげつは なんがつですか。",
            "Kongetsu wa nangatsu desu ka.",
            "Bulan ini bulan berapa?",
          ],
          ["a", "じゅうにがつです。", "Juunigatsu desu.", "Bulan Desember."],
          [
            "b",
            "らいげつは いちがつですね。",
            "Raigetsu wa ichigatsu desu ne.",
            "Bulan depan Januari ya.",
          ],
        ],
      },
      sections: [
        {
          type: "rows",
          emoji: "🗓️",
          title: "12 Nama Bulan",
          lead: "Rumus: angka + がつ. Bulan 4, 7, dan 9 adalah pengecualian.",
          cols: ["Bulan", "Hiragana", "Romaji"],
          rows: [
            r("1 · Januari", "いちがつ", "ichigatsu"),
            r("2 · Februari", "にがつ", "nigatsu"),
            r("3 · Maret", "さんがつ", "sangatsu"),
            r("4 · April", "しがつ", "shigatsu", "Bukan よんがつ", 1),
            r("5 · Mei", "ごがつ", "gogatsu"),
            r("6 · Juni", "ろくがつ", "rokugatsu"),
            r("7 · Juli", "しちがつ", "shichigatsu", "Bukan ななかつ", 1),
            r("8 · Agustus", "はちがつ", "hachigatsu"),
            r("9 · September", "くがつ", "kugatsu", "Bukan きゅうがつ", 1),
            r("10 · Oktober", "じゅうがつ", "juugatsu"),
            r("11 · November", "じゅういちがつ", "juuichigatsu"),
            r("12 · Desember", "じゅうにがつ", "juunigatsu"),
          ],
        },
        {
          type: "rule",
          emoji: "📐",
          title: "Rumus Menyebut Bulan",
          formula: "Angka + がつ (GATSU)",
          lead: "Gunakan <b>angka + がつ</b>. Pengecualian pada angka 4 (し), 7 (しち), dan 9 (く).",
          cols: ["Bulan", "Hiragana", "Romaji"],
          rows: [
            r("Bulan ke-1", "いちがつ", "ichigatsu"),
            r("Bulan ke-4", "しがつ", "shigatsu", "", 1),
            r("Bulan ke-12", "じゅうにがつ", "juunigatsu"),
          ],
        },
        {
          type: "rows",
          emoji: "⏳",
          title: "Lama Waktu (〜かげつ)",
          lead: "Untuk menyebut berapa bulan lamanya, pakai angka + かげつ.",
          cols: ["Lama", "Hiragana", "Romaji"],
          rows: [
            r("1 bulan", "いっかげつ", "ikkagetsu"),
            r("2 bulan", "にかげつ", "nikagetsu"),
            r("3 bulan", "さんかげつ", "sankagetsu"),
            r("4 bulan", "よんかげつ", "yonkagetsu"),
            r("5 bulan", "ごかげつ", "gokagetsu"),
            r("6 bulan", "ろっかげつ", "rokkagetsu"),
            r("7 bulan", "ななかげつ", "nanakagetsu"),
            r(
              "8 bulan",
              "はっかげつ / はちかげつ",
              "hakkagetsu / hachikagetsu"
            ),
            r("9 bulan", "きゅうかげつ", "kyuukagetsu"),
            r("10 bulan", "じゅっかげつ", "jukkagetsu"),
            r("12 bulan", "じゅうにかげつ", "juunikagetsu"),
          ],
        },
        {
          type: "rows",
          emoji: "🔁",
          title: "Kata Terkait Bulan",
          lead: "Dipakai sehari-hari untuk menyebut bulan relatif.",
          cols: COLS_ID,
          rows: [
            r("Bulan lalu", "せんげつ", "sengetsu"),
            r("Bulan ini", "こんげつ", "kongetsu"),
            r("Bulan depan", "らいげつ", "raigetsu"),
            r("Setiap bulan", "まいつき", "maitsuki"),
          ],
        },
        {
          type: "rows",
          emoji: "🌸",
          title: "Empat Musim",
          lead: "Pelengkap yang sering muncul bersama nama bulan.",
          cols: COLS_ID,
          rows: [
            r("Musim semi", "はる", "haru"),
            r("Musim panas", "なつ", "natsu"),
            r("Musim gugur", "あき", "aki"),
            r("Musim dingin", "ふゆ", "fuyu"),
          ],
        },
        {
          type: "tips",
          emoji: "💡",
          title: "Catatan Penting",
          items: [
            "Hafalkan tiga pengecualian: <b>しがつ</b> (4), <b>しちがつ</b> (7), <b>くがつ</b> (9).",
            "Bedakan <b>〜がつ</b> (nama bulan kalender) dengan <b>〜かげつ</b> (lamanya berapa bulan).",
          ],
        },
      ],
    },

    /* ---------- 05 TAHUN ---------- */
    {
      id: "tahun",
      no: "05",
      emoji: "🎍",
      kanji: "年",
      ac: "#4a9fdf",
      title: "Kotoba Tahun",
      jp: "とし・ねん",
      rom: "toshi · nen",
      desc: "Menyebut tahun kalender, lama tahun, kata tahun lalu & depan, dan nama era Jepang.",
      chips: ["ことし", "きょねん", "らいねん", "よねん ⭐"],
      intro: {
        term: "とし",
        termRom: "toshi",
        termId: "tahun",
        paras: [
          "Tahun disebut <b>とし (toshi)</b>, dan sebagai penghitung dipakai <b>ねん (nen)</b>. Rumusnya: <b>angka + ねん</b>.",
          "Untuk tahun kalender, sebut seluruh angkanya, misalnya 2026 = <b>にせん にじゅうろくねん</b>. Menanyakan tahun: <b>なんねんですか</b>.",
        ],
      },
      kaiwa: {
        title: "Menanyakan Tahun Lahir",
        sit: "Dua orang menanyakan tahun kelahiran, lalu menghitung usia mereka.",
        lines: [
          [
            "a",
            "なんねんうまれですか。",
            "Nannen umare desu ka.",
            "Lahir tahun berapa?",
          ],
          [
            "b",
            "にせんいちねんうまれです。",
            "Nisen ichinen umare desu.",
            "Saya lahir tahun 2001.",
          ],
          [
            "a",
            "わたしは せんきゅうひゃくきゅうじゅうはちねんうまれです。",
            "Watashi wa sen kyuuhyaku kyuujuuhachinen umare desu.",
            "Saya lahir tahun 1998.",
          ],
          [
            "b",
            "じゃあ、ことし にじゅうはっさいですね。",
            "Jaa, kotoshi nijuuhassai desu ne.",
            "Kalau begitu, tahun ini kamu 28 tahun ya.",
          ],
          [
            "a",
            "はい。らいねんは にじゅうきゅうさいです。",
            "Hai. Rainen wa nijuukyuusai desu.",
            "Ya. Tahun depan 29 tahun.",
          ],
          [
            "b",
            "わたしは らいねん にじゅうろくさいです。",
            "Watashi wa rainen nijuurokusai desu.",
            "Saya tahun depan 26 tahun.",
          ],
        ],
      },
      sections: [
        {
          type: "rule",
          emoji: "📐",
          title: "Rumus Menyebut Tahun",
          formula: "Angka + ねん (NEN)",
          lead: "Lama tahun memakai <b>angka + ねん</b>. Perhatikan pengecualian untuk 4 tahun (よねん).",
          cols: ["Lama", "Hiragana", "Romaji"],
          rows: [
            r("1 tahun", "いちねん", "ichinen"),
            r("2 tahun", "にねん", "ninen"),
            r("3 tahun", "さんねん", "sannen"),
            r("4 tahun", "よねん", "yonen", "Bukan よんねん", 1),
            r("5 tahun", "ごねん", "gonen"),
            r("6 tahun", "ろくねん", "rokunen"),
            r("7 tahun", "ななねん / しちねん", "nananen / shichinen"),
            r("8 tahun", "はちねん", "hachinen"),
            r("9 tahun", "きゅうねん", "kyuunen"),
            r("10 tahun", "じゅうねん", "juunen"),
          ],
        },
        {
          type: "rows",
          emoji: "🗓️",
          title: "Menyebut Tahun Kalender",
          lead: "Sebut semua angka dari ribuan sampai satuan, lalu tambah ねん.",
          cols: ["Tahun", "Hiragana", "Romaji"],
          rows: [
            r(
              1998,
              "せんきゅうひゃくきゅうじゅうはちねん",
              "sen kyuuhyaku kyuujuuhachinen"
            ),
            r(2000, "にせんねん", "nisen nen"),
            r(2001, "にせんいちねん", "nisen ichinen", "いち wajib disebut"),
            r(2020, "にせんにじゅうねん", "nisen nijuunen"),
            r(2024, "にせんにじゅうよねん", "nisen nijuuyonen", "よねん", 1),
            r(2025, "にせんにじゅうごねん", "nisen nijuugonen"),
            r(2026, "にせんにじゅうろくねん", "nisen nijuurokunen"),
            r(2027, "にせんにじゅうななねん", "nisen nijuunananen"),
          ],
        },
        {
          type: "rows",
          emoji: "🔁",
          title: "Kata Terkait Tahun",
          lead: "Kata tahun relatif yang sering dipakai.",
          cols: COLS_ID,
          rows: [
            r("Tahun sebelum lalu", "おととし", "ototoshi"),
            r("Tahun lalu", "きょねん", "kyonen"),
            r("Tahun ini", "ことし", "kotoshi"),
            r("Tahun depan", "らいねん", "rainen"),
            r("Dua tahun lagi", "さらいねん", "sarainen"),
            r("Setiap tahun", "まいとし / まいねん", "maitoshi / mainen"),
          ],
        },
        {
          type: "rows",
          emoji: "⛩️",
          title: "Era Jepang (ねんごう)",
          lead: "Jepang juga menghitung tahun berdasarkan era kaisar. れいわはちねん = 2026.",
          cols: ["Era", "Hiragana", "Romaji"],
          rows: [
            r("Reiwa (2019–sekarang)", "れいわ", "reiwa"),
            r("Heisei (1989–2019)", "へいせい", "heisei"),
            r("Shouwa (1926–1989)", "しょうわ", "shouwa"),
          ],
        },
        {
          type: "tips",
          emoji: "💡",
          title: "Catatan Penting",
          items: [
            "4 tahun dibaca <b>よねん</b>, bukan よんねん. Begitu juga tahun yang berakhiran 4.",
            "Pada tahun kalender, angka satu tetap disebut: 2001 = <b>にせんいちねん</b>.",
            '<b>うまれ</b> berarti "kelahiran": <b>なんねんうまれ</b> = lahir tahun berapa.',
          ],
        },
      ],
    },

    /* ---------- 06 HARI ---------- */
    {
      id: "hari",
      no: "06",
      emoji: "🗓️",
      kanji: "曜",
      ac: "#e0556f",
      title: "Kotoba Hari",
      jp: "ようび",
      rom: "youbi",
      desc: "Nama tujuh hari dalam seminggu dan kata minggu: minggu lalu, ini, dan depan.",
      chips: ["げつようび", "かようび", "どようび", "にちようび"],
      intro: {
        term: "ようび",
        termRom: "youbi",
        termId: "hari (dalam seminggu)",
        paras: [
          "Nama hari dibentuk dari <b>unsur + ようび (youbi)</b>. Unsurnya adalah bulan, api, air, kayu, emas, tanah, dan matahari.",
          "Menanyakan hari: <b>なんようびですか</b>. Seminggu disebut <b>しゅう (shuu)</b>.",
        ],
      },
      kaiwa: {
        title: "Menanyakan Hari",
        sit: "Dua orang menanyakan hari ini, besok, dan hari libur.",
        lines: [
          [
            "a",
            "きょうは なんようびですか。",
            "Kyou wa nanyoubi desu ka.",
            "Hari ini hari apa?",
          ],
          ["b", "もくようびです。", "Mokuyoubi desu.", "Hari Kamis."],
          [
            "a",
            "あしたは なんようびですか。",
            "Ashita wa nanyoubi desu ka.",
            "Besok hari apa?",
          ],
          ["b", "きんようびです。", "Kinyoubi desu.", "Hari Jumat."],
          [
            "a",
            "どようびは やすみですか。",
            "Doyoubi wa yasumi desu ka.",
            "Apakah hari Sabtu libur?",
          ],
          ["b", "はい、やすみです。", "Hai, yasumi desu.", "Ya, libur."],
        ],
      },
      sections: [
        {
          type: "rows",
          emoji: "📆",
          title: "Tujuh Hari dalam Seminggu",
          lead: "Rumus: unsur + ようび.",
          cols: COLS_ID,
          rows: [
            r("Senin", "げつようび", "getsuyoubi", "げつ = bulan (月)"),
            r("Selasa", "かようび", "kayoubi", "か = api (火)"),
            r("Rabu", "すいようび", "suiyoubi", "すい = air (水)"),
            r("Kamis", "もくようび", "mokuyoubi", "もく = kayu (木)"),
            r("Jumat", "きんようび", "kinyoubi", "きん = emas (金)"),
            r("Sabtu", "どようび", "doyoubi", "ど = tanah (土)"),
            r("Minggu", "にちようび", "nichiyoubi", "にち = matahari (日)"),
          ],
        },
        {
          type: "rows",
          emoji: "🔁",
          title: "Kata Terkait Minggu",
          lead: "Kata minggu relatif dan akhir pekan.",
          cols: COLS_ID,
          rows: [
            r("Minggu lalu", "せんしゅう", "senshuu"),
            r("Minggu ini", "こんしゅう", "konshuu"),
            r("Minggu depan", "らいしゅう", "raishuu"),
            r("Setiap minggu", "まいしゅう", "maishuu"),
            r("Akhir pekan", "しゅうまつ", "shuumatsu"),
          ],
        },
        {
          type: "tips",
          emoji: "💡",
          title: "Catatan Penting",
          items: [
            "Hafalkan urutan unsur: <b>bulan, api, air, kayu, emas, tanah, matahari</b>.",
            'Menanyakan hari: <b>なんようび</b>. Menanyakan "kapan" secara umum: <b>いつ</b>.',
          ],
        },
      ],
    },
  ];

  /* ======================= UTIL ======================= */
  const topicById = (id) => TOPICS.find((t) => t.id === id);

  function countRows(t) {
    return t.sections.reduce((n, s) => n + (s.rows ? s.rows.length : 0), 0);
  }

  function sayText(h) {
    return String(h || "")
      .split("/")[0]
      .replace(/[〜～]/g, "")
      .trim();
  }

  let playToken = 0;

  function stopSpeech() {
    playToken++;
    try {
      speechSynthesis.cancel();
    } catch (_) {}
    document
      .querySelectorAll("#kdOverlay .kd-bub.playing")
      .forEach((b) => b.classList.remove("playing"));
    document.querySelectorAll("#kdOverlay .kd-bar-play.on").forEach((b) => {
      b.classList.remove("on");
      b.textContent = "▶️ Putar Semua";
    });
  }

  function speakOne(text, onEnd) {
    try {
      if (
        !("speechSynthesis" in window) ||
        !("SpeechSynthesisUtterance" in window)
      ) {
        if (onEnd) onEnd();
        return;
      }
      const u = new SpeechSynthesisUtterance(String(text || "").trim());
      u.lang = "ja-JP";
      u.rate = 0.88;
      if (onEnd) {
        u.onend = onEnd;
        u.onerror = onEnd;
      }
      speechSynthesis.speak(u);
    } catch (_) {
      if (onEnd) onEnd();
    }
  }

  /* ======================= STYLE ======================= */
  function ensureStyles() {
    if ($("kdStyle")) return;
    const st = document.createElement("style");
    st.id = "kdStyle";
    st.textContent = `
/* ---------- Hub (kartu besar di bawah header Kotoba Saya) ---------- */
.kd-hub{margin:0 0 16px;}
.kd-hub-head{position:relative;overflow:hidden;margin:0 0 12px;padding:20px 16px 13px;border-radius:6px 6px 22px 22px;background:linear-gradient(180deg,color-mix(in srgb,var(--pink) 11%,var(--s2)),var(--s2));border:1.5px solid color-mix(in srgb,var(--pink2) 30%,var(--line));}
.kd-hub-head:before{content:"";position:absolute;left:0;right:0;top:0;height:10px;background:repeating-linear-gradient(90deg,var(--pink2) 0 calc(20% - 3px),transparent calc(20% - 3px) 20%);opacity:.85;}
.kd-hub-head:after{content:"基";position:absolute;right:10px;bottom:-16px;font-size:68px;font-weight:900;color:var(--pink2);opacity:.07;pointer-events:none;line-height:1;}
.kd-hub-title{margin:0;font-size:19px;font-weight:900;color:var(--ink);display:flex;align-items:center;gap:8px;flex-wrap:wrap;}
.kd-hub-pill{font-size:10px;font-weight:900;letter-spacing:.08em;padding:3px 9px;border-radius:999px;background:var(--grad);color:#fff;}
.kd-hub-sub{margin:5px 0 0;font-size:12px;font-weight:700;color:var(--muted);line-height:1.5;}
.kd-grid{display:grid;grid-template-columns:1fr;gap:13px;}
@media(min-width:700px){.kd-grid{grid-template-columns:1fr 1fr;}}
.kd-card{--ac:#ed78a8;position:relative;overflow:hidden;display:flex;flex-direction:column;gap:9px;width:100%;min-height:196px;padding:17px 16px 15px 24px;border-radius:30px;text-align:left;color:var(--ink);border:2px solid color-mix(in srgb,var(--ac) 38%,var(--line));background:radial-gradient(color-mix(in srgb,var(--ac) 22%,transparent) 1px,transparent 1.6px) 0 0/16px 16px,radial-gradient(circle at 94% 10%,color-mix(in srgb,var(--ac) 26%,transparent),transparent 54%),linear-gradient(155deg,var(--s) 38%,color-mix(in srgb,var(--ac) 13%,var(--s)));box-shadow:0 12px 26px color-mix(in srgb,var(--ac) 18%,transparent),inset 0 1px 0 #ffffff77;transition:transform .18s,box-shadow .18s,border-color .18s;}
.kd-card:before{content:"";position:absolute;left:10px;top:20px;bottom:20px;width:4px;border-radius:999px;background:linear-gradient(180deg,var(--ac),color-mix(in srgb,var(--ac) 40%,#9d76c9));}
.kd-card:active{transform:scale(.985);}
.kd-wm{position:absolute;right:8px;bottom:-14px;font-family:"Noto Sans JP","Hiragino Sans","Yu Gothic",sans-serif;font-size:118px;font-weight:900;line-height:1;color:var(--ac);opacity:.14;pointer-events:none;-webkit-text-stroke:2px var(--ac);}
.kd-card-top{position:relative;z-index:1;display:flex;align-items:center;gap:11px;}
.kd-hanko{flex:none;width:50px;height:50px;border-radius:17px;display:grid;place-items:center;font-size:26px;line-height:1;background:linear-gradient(145deg,#fff,color-mix(in srgb,var(--ac) 24%,#fff));border:1.5px solid color-mix(in srgb,var(--ac) 40%,var(--line));box-shadow:0 6px 14px color-mix(in srgb,var(--ac) 22%,transparent);}
html.night .kd-hanko,body.night .kd-hanko{background:linear-gradient(145deg,#352c4e,color-mix(in srgb,var(--ac) 26%,#241f3a));}
.kd-no{display:inline-block;font-size:10px;font-weight:900;letter-spacing:.1em;color:#fff;padding:3px 10px;border-radius:999px;background:linear-gradient(100deg,var(--ac),color-mix(in srgb,var(--ac) 60%,#000));}
.kd-card-ttl{position:relative;z-index:1;}
.kd-card-ttl h3{margin:0;font-size:21px;font-weight:900;line-height:1.2;color:var(--ink);}
.kd-card-jp{margin-top:2px;font-size:13px;font-weight:800;color:color-mix(in srgb,var(--ac) 70%,var(--ink));font-family:"Noto Sans JP","Hiragino Sans",sans-serif;}
.kd-card-jp small{font-size:11px;font-weight:700;color:var(--muted);margin-left:5px;}
.kd-card-desc{position:relative;z-index:1;margin:0;font-size:12px;font-weight:600;line-height:1.55;color:var(--muted);max-width:92%;}
.kd-chips{position:relative;z-index:1;display:flex;flex-wrap:wrap;gap:6px;}
.kd-chip{font-family:"Noto Sans JP","Hiragino Sans",sans-serif;font-size:12px;font-weight:800;padding:4px 10px;border-radius:999px;color:var(--ink);background:color-mix(in srgb,var(--ac) 12%,var(--s2));border:1px dashed color-mix(in srgb,var(--ac) 40%,transparent);}
.kd-card-foot{position:relative;z-index:1;display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:auto;padding-top:9px;border-top:1px dashed color-mix(in srgb,var(--ac) 38%,transparent);}
.kd-count{font-size:11px;font-weight:800;color:var(--muted);}
.kd-go{font-size:12px;font-weight:900;color:#fff;padding:8px 14px;border-radius:999px;background:linear-gradient(100deg,var(--ac),color-mix(in srgb,var(--ac) 55%,#9d76c9));box-shadow:0 6px 14px color-mix(in srgb,var(--ac) 32%,transparent);}

/* ---------- Overlay detail ---------- */
#kdOverlay{position:fixed;inset:0;z-index:10003;display:none;flex-direction:column;background:var(--bg);color:var(--ink);}
#kdOverlay.open{display:flex;animation:kdIn .26s cubic-bezier(.2,.9,.3,1) both;}
@keyframes kdIn{from{opacity:0;transform:translateY(18px);}to{opacity:1;transform:none;}}
.kd-top{flex:none;display:flex;align-items:center;gap:12px;padding:calc(10px + env(safe-area-inset-top)) 14px 10px;background:color-mix(in srgb,var(--bg) 90%,transparent);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border-bottom:1.5px solid var(--line);}
.kd-back{flex:none;padding:9px 14px;border-radius:15px;font-size:12.5px;font-weight:900;background:var(--s);color:var(--ink);border:1.5px solid var(--line);white-space:nowrap;}
.kd-top-t{min-width:0;}
.kd-top-t b{display:block;font-size:15px;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.kd-top-t small{display:block;font-size:10.5px;font-weight:800;color:var(--muted);}
.kd-scroll{flex:1;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;padding:12px 14px calc(34px + env(safe-area-inset-bottom));scroll-behavior:smooth;}
.kd-wrap{--ac:#ed78a8;max-width:720px;margin:0 auto;}

.kd-hero{position:relative;overflow:hidden;padding:20px 16px 18px;margin-bottom:12px;border-radius:30px;border:2px solid color-mix(in srgb,var(--ac) 40%,var(--line));background:radial-gradient(circle at 92% 8%,color-mix(in srgb,var(--ac) 30%,transparent),transparent 55%),linear-gradient(150deg,var(--s) 35%,color-mix(in srgb,var(--ac) 15%,var(--s)));box-shadow:0 14px 30px color-mix(in srgb,var(--ac) 18%,transparent);}
.kd-hero .kd-wm{font-size:150px;bottom:-26px;right:6px;}
.kd-hero-row{position:relative;z-index:1;display:flex;align-items:center;gap:13px;}
.kd-hero .kd-hanko{width:62px;height:62px;border-radius:21px;font-size:33px;}
.kd-hero h2{margin:0;font-size:24px;font-weight:900;line-height:1.15;}
.kd-hero-jp{margin-top:3px;font-size:14px;font-weight:800;color:color-mix(in srgb,var(--ac) 70%,var(--ink));font-family:"Noto Sans JP","Hiragino Sans",sans-serif;}
.kd-hero-jp small{font-size:11px;color:var(--muted);margin-left:5px;}
.kd-intro{position:relative;z-index:1;margin-top:15px;padding:13px 14px;border-radius:20px;background:color-mix(in srgb,var(--s) 86%,transparent);border:1.5px dashed color-mix(in srgb,var(--ac) 42%,transparent);}
.kd-intro-lbl{font-size:10px;font-weight:900;letter-spacing:.1em;color:var(--ac);margin-bottom:6px;}
.kd-term{display:flex;align-items:baseline;flex-wrap:wrap;gap:7px;margin-bottom:6px;}
.kd-term b{font-family:"Noto Sans JP","Hiragino Sans",sans-serif;font-size:28px;font-weight:900;color:var(--ink);line-height:1.2;}
.kd-term span{font-size:12.5px;font-weight:800;color:color-mix(in srgb,var(--ac) 70%,var(--ink));}
.kd-term i{font-style:normal;font-size:12px;font-weight:700;color:var(--muted);}
.kd-intro p{margin:6px 0 0;font-size:13px;line-height:1.7;color:var(--ink);font-weight:500;}
.kd-intro p b{color:var(--ac);font-family:"Noto Sans JP","Hiragino Sans",sans-serif;}

.kd-toc{display:flex;gap:7px;overflow-x:auto;padding:2px 2px 10px;margin-bottom:2px;scrollbar-width:none;}
.kd-toc::-webkit-scrollbar{display:none;}
.kd-toc button{flex:none;padding:7px 13px;border-radius:999px;font-size:11.5px;font-weight:800;white-space:nowrap;color:var(--ink);background:var(--s);border:1.5px solid color-mix(in srgb,var(--ac) 30%,var(--line));}
.kd-toc button.kaiwa{background:linear-gradient(100deg,var(--ac),color-mix(in srgb,var(--ac) 55%,#9d76c9));color:#fff;border-color:transparent;}

/* ---------- Kaiwa bubble chat ---------- */
.kd-chat-card{margin-bottom:14px;border-radius:28px;overflow:hidden;background:var(--s);border:2px solid color-mix(in srgb,var(--ac) 34%,var(--line));box-shadow:var(--shadow);}
.kd-chat-bar{display:flex;align-items:center;gap:11px;padding:12px 14px;color:#fff;background:linear-gradient(110deg,color-mix(in srgb,var(--ac) 82%,#000),color-mix(in srgb,var(--ac) 52%,#9d76c9));}
.kd-avs{display:flex;flex:none;}
.kd-avs span{width:38px;height:38px;border-radius:50%;display:grid;place-items:center;font-size:21px;background:#fff;border:2.5px solid #ffffffcc;box-shadow:0 3px 8px #0003;}
.kd-avs span+span{margin-left:-11px;}
.kd-chat-bar .tt{min-width:0;flex:1;}
.kd-chat-bar .tt b{display:block;font-size:14px;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.kd-chat-bar .tt small{display:flex;align-items:center;gap:5px;font-size:10.5px;font-weight:700;opacity:.92;}
.kd-chat-bar .tt small:before{content:"";width:7px;height:7px;border-radius:50%;background:#7dffb4;box-shadow:0 0 0 3px #7dffb433;}
.kd-bar-play{flex:none;padding:8px 12px;border-radius:999px;font-size:11.5px;font-weight:900;color:var(--ink);background:#fff;border:0;box-shadow:0 4px 10px #0003;}
.kd-bar-play.on{background:#ffe3ef;}
.kd-sit{position:relative;margin:0;padding:11px 14px 11px;font-size:12px;font-weight:700;line-height:1.55;color:var(--ink);background:linear-gradient(180deg,color-mix(in srgb,var(--ac) 10%,var(--s2)),var(--s2));border-bottom:1.5px dashed color-mix(in srgb,var(--ac) 32%,var(--line));}
.kd-sit b{color:var(--ac);}
.kd-tools{display:flex;align-items:center;gap:7px;flex-wrap:wrap;padding:10px 14px 0;background:var(--s);}
.kd-tgl{padding:6px 12px;border-radius:999px;font-size:11px;font-weight:900;background:var(--s);color:var(--muted);border:1.5px solid var(--line);}
.kd-tgl.on{background:linear-gradient(100deg,var(--ac),color-mix(in srgb,var(--ac) 55%,#9d76c9));color:#fff;border-color:transparent;}
.kd-tools small{flex-basis:100%;font-size:10.5px;font-weight:700;color:var(--muted);}
.kd-chat{--kd-wave:color-mix(in srgb,var(--ac) 16%,transparent);position:relative;display:flex;flex-direction:column;gap:13px;margin-top:10px;padding:16px 10px 20px;background-image:radial-gradient(circle at 50% 100%,transparent 0 44%,var(--kd-wave) 45% 49%,transparent 50% 61%,var(--kd-wave) 62% 66%,transparent 67%),radial-gradient(circle at 50% 100%,transparent 0 44%,var(--kd-wave) 45% 49%,transparent 50% 61%,var(--kd-wave) 62% 66%,transparent 67%),linear-gradient(180deg,color-mix(in srgb,var(--ac) 9%,var(--s2)),color-mix(in srgb,var(--purple) 9%,var(--s2)));background-size:34px 17px,34px 17px,auto;background-position:0 0,17px 8.5px,0 0;}
.kd-day{align-self:center;padding:4px 13px;border-radius:999px;font-size:10.5px;font-weight:900;letter-spacing:.06em;color:var(--muted);background:color-mix(in srgb,var(--s) 90%,transparent);border:1px solid var(--line);}
.kd-row{display:flex;align-items:flex-end;gap:8px;max-width:94%;animation:kdMsg .45s cubic-bezier(.2,.9,.3,1) var(--d,0s) backwards;}
.kd-row.a{align-self:flex-start;}
.kd-row.b{align-self:flex-end;flex-direction:row-reverse;}
@keyframes kdMsg{from{opacity:0;transform:translateY(14px) scale(.93);}to{opacity:1;transform:none;}}
.kd-av{flex:none;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;font-size:22px;background:var(--s);border:2.5px solid var(--purple);box-shadow:0 3px 8px #0002;}
.kd-row.b .kd-av{border-color:var(--pink2);}
.kd-bub{position:relative;min-width:0;padding:8px 12px 7px;border-radius:19px;cursor:pointer;box-shadow:0 2px 6px #0002;overflow-wrap:anywhere;transition:box-shadow .25s,transform .25s;}
.kd-bub:before{content:"";position:absolute;bottom:0;width:13px;height:15px;background:inherit;}
.kd-row.a .kd-bub{background:var(--s);color:var(--ink);border-bottom-left-radius:4px;}
.kd-row.a .kd-bub:before{left:-8px;clip-path:polygon(100% 0,100% 100%,0 100%);}
.kd-row.b .kd-bub{background:#d9fdd3;color:#1d2b1f;border-bottom-right-radius:4px;}
.kd-row.b .kd-bub:before{right:-8px;clip-path:polygon(0 0,0 100%,100% 100%);}
html.night .kd-row.b .kd-bub,body.night .kd-row.b .kd-bub{background:#1f5c3c;color:#eafff0;}
.kd-who{font-size:11px;font-weight:900;margin-bottom:2px;color:var(--purple);}
.kd-row.b .kd-who{color:#128c4a;text-align:right;}
html.night .kd-row.b .kd-who,body.night .kd-row.b .kd-who{color:#9ce8c6;}
.kd-jp{font-family:"Noto Sans JP","Hiragino Sans","Yu Gothic",sans-serif;font-size:clamp(17px,5vw,21px);font-weight:700;line-height:1.55;letter-spacing:0;}
.kd-rom{margin-top:3px;font-size:12.5px;font-weight:700;line-height:1.5;color:var(--purple);}
.kd-row.b .kd-rom{color:#0f7a43;}
html.night .kd-row.b .kd-rom,body.night .kd-row.b .kd-rom{color:#b6f1d1;}
.kd-id{margin-top:5px;padding-top:5px;font-size:12.5px;line-height:1.5;color:var(--muted);border-top:1px dashed color-mix(in srgb,var(--muted) 38%,transparent);}
.kd-row.b .kd-id{color:#3f5b46;}
html.night .kd-row.b .kd-id,body.night .kd-row.b .kd-id{color:#cfeedd;}
.kd-meta{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:5px;}
.kd-say{display:inline-flex;align-items:center;justify-content:center;min-width:32px;height:26px;padding:0 9px;border-radius:999px;font-size:12px;line-height:1;background:color-mix(in srgb,var(--ac) 14%,var(--s2));color:var(--ink);border:1px solid color-mix(in srgb,var(--ac) 30%,var(--line));}
.kd-row.b .kd-say{background:#ffffff80;border-color:#0001;}
.kd-time{font-size:10px;font-weight:800;color:var(--muted);letter-spacing:.02em;white-space:nowrap;}
.kd-row.b .kd-time{color:#4d7a5a;}
.kd-tick{color:#34a8e8;letter-spacing:-3px;margin-left:3px;}
.kd-bub.playing{transform:scale(1.015);box-shadow:0 0 0 3px color-mix(in srgb,var(--ac) 50%,transparent),0 8px 20px color-mix(in srgb,var(--ac) 30%,transparent);}
.kd-chat.hide-rom .kd-rom{display:none;}
.kd-chat.hide-id .kd-id{display:none;}
.kd-chat.hide-rom .kd-bub.reveal .kd-rom,.kd-chat.hide-id .kd-bub.reveal .kd-id{display:block;}

/* ---------- Seksi materi ---------- */
.kd-sec{margin-bottom:14px;padding:15px 14px 14px;border-radius:26px;background:var(--s);border:1.5px solid color-mix(in srgb,var(--ac) 26%,var(--line));box-shadow:var(--shadow);scroll-margin-top:12px;}
.kd-sec-hd{display:flex;align-items:center;gap:10px;margin-bottom:6px;}
.kd-sec-ico{flex:none;width:38px;height:38px;border-radius:13px;display:grid;place-items:center;font-size:20px;background:color-mix(in srgb,var(--ac) 14%,var(--s2));border:1.5px solid color-mix(in srgb,var(--ac) 32%,var(--line));}
.kd-sec-hd h3{margin:0;font-size:16.5px;font-weight:900;color:var(--ink);line-height:1.25;}
.kd-lead{margin:2px 0 11px;font-size:12.5px;line-height:1.65;font-weight:600;color:var(--muted);}
.kd-lead b{color:var(--ac);font-family:"Noto Sans JP","Hiragino Sans",sans-serif;}
.kd-formula{margin:2px 0 10px;padding:12px 14px;text-align:center;border-radius:18px;font-family:"Noto Sans JP","Hiragino Sans",sans-serif;font-size:20px;font-weight:900;color:#fff;background:linear-gradient(110deg,var(--ac),color-mix(in srgb,var(--ac) 55%,#9d76c9));box-shadow:0 8px 18px color-mix(in srgb,var(--ac) 30%,transparent);}
.kd-tbl{display:grid;gap:6px;}
.kd-th,.kd-tr{display:grid;grid-template-columns:62px minmax(0,1.3fr) minmax(0,1fr);gap:8px;align-items:center;}
.kd-th{padding:0 10px 2px;font-size:10px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);}
.kd-tr{width:100%;text-align:left;padding:9px 11px;border-radius:15px;background:var(--s2);border:1.5px solid var(--line);color:var(--ink);transition:transform .12s,border-color .12s;}
.kd-tr:active{transform:scale(.985);border-color:var(--ac);}
.kd-tr.sp{background:linear-gradient(110deg,color-mix(in srgb,#f5b942 20%,var(--s)),color-mix(in srgb,var(--ac) 10%,var(--s)));border-color:color-mix(in srgb,#e5a93c 60%,var(--line));box-shadow:0 5px 12px #e5a93c22;}
.kd-c1{font-size:12px;font-weight:900;color:var(--ac);line-height:1.3;overflow-wrap:anywhere;}
.kd-c2{font-family:"Noto Sans JP","Hiragino Sans","Yu Gothic",sans-serif;font-size:16px;font-weight:800;line-height:1.45;overflow-wrap:anywhere;}
.kd-c3{font-size:12px;font-weight:700;color:var(--purple);line-height:1.4;overflow-wrap:anywhere;}
.kd-star{display:inline-block;margin-left:6px;padding:1px 7px;border-radius:999px;font-style:normal;font-size:9.5px;font-weight:900;color:#7a4b00;background:#ffe3a6;vertical-align:middle;font-family:ui-rounded,system-ui,sans-serif;}
.kd-n{display:block;margin-top:2px;font-style:normal;font-size:10.5px;font-weight:700;color:var(--muted);font-family:ui-rounded,system-ui,sans-serif;}
.kd-spot{position:relative;overflow:hidden;margin-bottom:14px;padding:18px 16px;text-align:center;border-radius:28px;border:2px solid #e5a93c;background:linear-gradient(135deg,#fffdf4 0%,#fff0f6 55%,#f3efff 100%);box-shadow:0 12px 26px #d9942629;}
html.night .kd-spot,body.night .kd-spot{background:linear-gradient(135deg,rgba(245,185,66,.18),rgba(236,111,164,.14),rgba(139,124,240,.14));}
.kd-spot:after{content:"特";position:absolute;right:10px;bottom:-18px;font-size:92px;font-weight:900;color:#e5a93c;opacity:.14;pointer-events:none;line-height:1;}
.kd-spot-badge{display:inline-block;margin-bottom:8px;padding:4px 12px;border-radius:999px;font-size:10.5px;font-weight:900;letter-spacing:.06em;color:#2b1638;background:linear-gradient(90deg,#f5b942,#ec6fa4);}
.kd-spot-big{font-family:"Noto Sans JP","Hiragino Sans",sans-serif;font-size:46px;font-weight:900;line-height:1.2;color:var(--ink);}
.kd-spot-rom{font-size:14px;font-weight:800;color:var(--purple);margin-bottom:8px;}
.kd-spot p{position:relative;z-index:1;margin:6px 0 0;font-size:12.5px;line-height:1.7;font-weight:600;color:var(--ink);text-align:left;}
.kd-spot-say{position:relative;z-index:1;margin:6px 0 4px;padding:8px 16px;border-radius:999px;font-size:12px;font-weight:900;color:#fff;background:var(--grad);}
.kd-tips{margin:0;padding:0;list-style:none;display:grid;gap:8px;}
.kd-tips li{display:flex;gap:9px;padding:10px 12px;border-radius:15px;font-size:12.5px;line-height:1.65;font-weight:600;color:var(--ink);background:linear-gradient(135deg,#fff7d6,#ffeaf3);border:1.5px solid #ffe1a8;}
.kd-tips li:before{content:"✦";flex:none;color:var(--ac);font-weight:900;}
html.night .kd-tips li,body.night .kd-tips li{background:linear-gradient(135deg,#3b3253,#4a3250);border-color:#6b5584;color:#f6eaf5;}
.kd-tips li b{color:var(--ac);font-family:"Noto Sans JP","Hiragino Sans",sans-serif;}
.kd-end{margin:6px 0 0;text-align:center;font-size:11.5px;font-weight:800;color:var(--muted);line-height:1.6;}
@media(max-width:380px){.kd-th,.kd-tr{grid-template-columns:54px minmax(0,1.25fr) minmax(0,1fr);gap:6px;}.kd-c2{font-size:15px;}}
@media(prefers-reduced-motion:reduce){#kdOverlay.open,.kd-row{animation:none!important;}}
`;
    document.head.appendChild(st);
  }

  /* ======================= HUB ======================= */
  function buildHub() {
    const hub = document.createElement("section");
    hub.id = "kdHub";
    hub.className = "kd-hub";
    hub.innerHTML =
      '<div class="kd-hub-head">' +
      '<h2 class="kd-hub-title">🎌 Kotoba Dasar <span class="kd-hub-pill">基本語彙</span></h2>' +
      '<p class="kd-hub-sub">Angka, usia, tanggal, bulan, tahun, dan hari. Tiap kartu dibuka dengan penjelasan singkat, kaiwa bubble chat, lalu tabel dan rumus.</p>' +
      "</div>" +
      '<div class="kd-grid">' +
      TOPICS.map(
        (t) =>
          '<button type="button" class="kd-card" data-kd-open="' +
          esc(t.id) +
          '" style="--ac:' +
          t.ac +
          '">' +
          '<span class="kd-wm">' +
          esc(t.kanji) +
          "</span>" +
          '<div class="kd-card-top"><span class="kd-hanko">' +
          t.emoji +
          '</span><span class="kd-no">' +
          esc(t.no) +
          " · " +
          esc(t.kanji) +
          "</span></div>" +
          '<div class="kd-card-ttl"><h3>' +
          esc(t.title) +
          '</h3><div class="kd-card-jp">' +
          esc(t.jp) +
          "<small>" +
          esc(t.rom) +
          "</small></div></div>" +
          '<p class="kd-card-desc">' +
          esc(t.desc) +
          "</p>" +
          '<div class="kd-chips">' +
          t.chips
            .map((c) => '<span class="kd-chip">' + esc(c) + "</span>")
            .join("") +
          "</div>" +
          '<div class="kd-card-foot"><span class="kd-count">📖 ' +
          countRows(t) +
          " kotoba · 💬 kaiwa " +
          t.kaiwa.lines.length +
          ' bubble</span><span class="kd-go">Mulai belajar →</span></div>' +
          "</button>"
      ).join("") +
      "</div>";

    hub.onclick = (e) => {
      const card = e.target.closest("[data-kd-open]");
      if (card) openTopic(card.getAttribute("data-kd-open"));
    };
    return hub;
  }

  function mount() {
    /* Hub dipasang di halaman "Kotoba Dasar" (#kdHost di index.html), dibuka dari kartu beranda */
    const host = $("kdHost");
    if (!host) return;
    const old = $("kdHub");
    if (old && old.parentNode === host) return;
    ensureStyles();
    if (old) old.remove();
    host.appendChild(buildHub());
  }

  /* ======================= DETAIL ======================= */
  function ensureOverlay() {
    let ov = $("kdOverlay");
    if (ov) return ov;
    ov = document.createElement("div");
    ov.id = "kdOverlay";
    ov.setAttribute("role", "dialog");
    ov.setAttribute("aria-modal", "true");
    document.body.appendChild(ov);

    ov.onclick = (e) => {
      if (e.target.closest("[data-kd-close]")) {
        closeOverlay(true);
        return;
      }

      const toc = e.target.closest("[data-kd-goto]");
      if (toc) {
        const target = $(toc.getAttribute("data-kd-goto"));
        if (target)
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }

      const tgl = e.target.closest("[data-kd-tgl]");
      if (tgl) {
        const chat = ov.querySelector(".kd-chat");
        const key = tgl.getAttribute("data-kd-tgl");
        const on = !tgl.classList.contains("on");
        tgl.classList.toggle("on", on);
        if (chat) chat.classList.toggle("hide-" + key, !on);
        return;
      }

      const playAllBtn = e.target.closest("[data-kd-playall]");
      if (playAllBtn) {
        if (playAllBtn.classList.contains("on")) {
          stopSpeech();
          return;
        }
        playAllLines(ov, playAllBtn);
        return;
      }

      const bub = e.target.closest(".kd-bub");
      if (bub) {
        bub.classList.toggle("reveal");
        stopSpeech();
        bub.classList.add("playing");
        speakOne(bub.getAttribute("data-say"), () =>
          bub.classList.remove("playing")
        );
        return;
      }

      const row = e.target.closest("[data-kd-say]");
      if (row) {
        stopSpeech();
        speakOne(row.getAttribute("data-kd-say"));
      }
    };
    return ov;
  }

  function playAllLines(ov, btn) {
    stopSpeech();
    const my = ++playToken;
    const bubs = Array.from(ov.querySelectorAll(".kd-bub"));
    if (!bubs.length) return;
    btn.classList.add("on");
    btn.textContent = "⏹️ Berhenti";
    let i = 0;
    const next = () => {
      bubs.forEach((b) => b.classList.remove("playing"));
      if (my !== playToken) return;
      if (i >= bubs.length) {
        btn.classList.remove("on");
        btn.textContent = "▶️ Putar Semua";
        return;
      }
      const b = bubs[i++];
      b.classList.add("playing");
      try {
        b.scrollIntoView({ behavior: "smooth", block: "center" });
      } catch (_) {}
      speakOne(b.getAttribute("data-say"), () => setTimeout(next, 260));
    };
    next();
  }

  function rowsTable(cols, rows) {
    return (
      '<div class="kd-tbl">' +
      '<div class="kd-th"><span>' +
      esc(cols[0]) +
      "</span><span>" +
      esc(cols[1]) +
      "</span><span>" +
      esc(cols[2]) +
      "</span></div>" +
      rows
        .map(
          (x) =>
            '<button type="button" class="kd-tr' +
            (x.s ? " sp" : "") +
            '" data-kd-say="' +
            esc(sayText(x.h)) +
            '">' +
            '<span class="kd-c1">' +
            esc(x.a) +
            "</span>" +
            '<span class="kd-c2">' +
            esc(x.h) +
            (x.s ? '<i class="kd-star">⭐ khusus</i>' : "") +
            (x.n ? '<em class="kd-n">' + esc(x.n) + "</em>" : "") +
            "</span>" +
            '<span class="kd-c3">' +
            esc(x.r) +
            "</span>" +
            "</button>"
        )
        .join("") +
      "</div>"
    );
  }

  function sectionHtml(s, idx) {
    const id = "kdSec" + idx;
    if (s.type === "spot") {
      return (
        '<div class="kd-spot" id="' +
        id +
        '">' +
        '<span class="kd-spot-badge">⭐ ' +
        esc(s.title) +
        "</span>" +
        '<div class="kd-spot-big">' +
        esc(s.big) +
        "</div>" +
        '<div class="kd-spot-rom">' +
        esc(s.rom) +
        "</div>" +
        '<button type="button" class="kd-spot-say" data-kd-say="' +
        esc(s.big) +
        '">🔊 Dengar</button>' +
        "<p>" +
        s.text +
        "</p>" +
        "</div>"
      );
    }

    let body = "";
    if (s.type === "tips") {
      body =
        '<ul class="kd-tips">' +
        s.items.map((t) => "<li><span>" + t + "</span></li>").join("") +
        "</ul>";
    } else {
      body =
        (s.type === "rule" && s.formula
          ? '<div class="kd-formula">' + esc(s.formula) + "</div>"
          : "") +
        (s.lead ? '<p class="kd-lead">' + s.lead + "</p>" : "") +
        rowsTable(s.cols || COLS, s.rows || []);
    }

    return (
      '<section class="kd-sec" id="' +
      id +
      '">' +
      '<div class="kd-sec-hd"><span class="kd-sec-ico">' +
      (s.emoji || "📖") +
      "</span><h3>" +
      esc(s.title) +
      "</h3></div>" +
      body +
      "</section>"
    );
  }

  function kaiwaHtml(t) {
    const k = t.kaiwa;
    let minute = 20;
    const bubbles = k.lines
      .map((ln, i) => {
        const who = ln[0];
        minute += 1;
        const time = "10." + (minute < 10 ? "0" + minute : minute);
        const isB = who === "b";
        return (
          '<div class="kd-row ' +
          who +
          '" style="--d:' +
          (i * 0.12).toFixed(2) +
          's">' +
          '<div class="kd-av">' +
          (isB ? "👩" : "👨") +
          "</div>" +
          '<div class="kd-bub" data-say="' +
          esc(sayText(ln[1])) +
          '">' +
          '<div class="kd-who">' +
          (isB ? "Pembicara B" : "Pembicara A") +
          "</div>" +
          '<div class="kd-jp">' +
          esc(ln[1]) +
          "</div>" +
          '<div class="kd-rom">' +
          esc(ln[2]) +
          "</div>" +
          '<div class="kd-id">' +
          esc(ln[3]) +
          "</div>" +
          '<div class="kd-meta"><span class="kd-say">🔊</span><span class="kd-time">' +
          time +
          (isB ? '<span class="kd-tick">✓✓</span>' : "") +
          "</span></div>" +
          "</div>" +
          "</div>"
        );
      })
      .join("");

    return (
      '<section class="kd-chat-card" id="kdKaiwa">' +
      '<div class="kd-chat-bar">' +
      '<div class="kd-avs"><span>👨</span><span>👩</span></div>' +
      '<div class="tt"><b>Kaiwa · ' +
      esc(k.title) +
      "</b><small>Pembicara A &amp; B</small></div>" +
      '<button type="button" class="kd-bar-play" data-kd-playall="1">▶️ Putar Semua</button>' +
      "</div>" +
      '<p class="kd-sit"><b>🎬 Situasi:</b> ' +
      esc(k.sit) +
      "</p>" +
      '<div class="kd-tools">' +
      '<button type="button" class="kd-tgl on" data-kd-tgl="rom">Romaji</button>' +
      '<button type="button" class="kd-tgl on" data-kd-tgl="id">Arti</button>' +
      "<small>Tap bubble untuk mendengar suara. Kalau romaji / arti dimatikan, tap bubble untuk mengintip.</small>" +
      "</div>" +
      '<div class="kd-chat">' +
      '<div class="kd-day">HARI INI</div>' +
      bubbles +
      "</div>" +
      "</section>"
    );
  }

  function detailHtml(t) {
    const toc =
      '<button type="button" class="kaiwa" data-kd-goto="kdKaiwa">💬 Kaiwa</button>' +
      t.sections
        .map(
          (s, i) =>
            '<button type="button" data-kd-goto="kdSec' +
            i +
            '">' +
            (s.emoji || "📖") +
            " " +
            esc(s.title) +
            "</button>"
        )
        .join("");

    /* Judul label "APA ITU ...?" diambil dari intro.termId (bagian sebelum "/" atau "(") */
    const termLabel = String(t.intro.termId || t.title)
      .split("(")[0]
      .split("/")[0]
      .trim()
      .toUpperCase();

    return (
      '<div class="kd-top">' +
      '<button type="button" class="kd-back" data-kd-close="1">← Kotoba Saya</button>' +
      '<div class="kd-top-t"><b>' +
      esc(t.title) +
      "</b><small>" +
      esc(t.jp) +
      " · " +
      esc(t.rom) +
      "</small></div>" +
      "</div>" +
      '<div class="kd-scroll" id="kdScroll"><div class="kd-wrap" style="--ac:' +
      t.ac +
      '">' +
      '<section class="kd-hero">' +
      '<span class="kd-wm">' +
      esc(t.kanji) +
      "</span>" +
      '<div class="kd-hero-row"><span class="kd-hanko">' +
      t.emoji +
      "</span><div><h2>" +
      esc(t.title) +
      '</h2><div class="kd-hero-jp">' +
      esc(t.jp) +
      "<small>" +
      esc(t.rom) +
      "</small></div></div></div>" +
      '<div class="kd-intro">' +
      '<div class="kd-intro-lbl">📖 APA ITU ' +
      esc(termLabel) +
      "?</div>" +
      '<div class="kd-term"><b>' +
      esc(t.intro.term) +
      "</b><span>" +
      esc(t.intro.termRom) +
      "</span><i>= " +
      esc(t.intro.termId) +
      "</i></div>" +
      t.intro.paras.map((p) => "<p>" + p + "</p>").join("") +
      "</div>" +
      "</section>" +
      '<div class="kd-toc">' +
      toc +
      "</div>" +
      kaiwaHtml(t) +
      t.sections.map(sectionHtml).join("") +
      '<p class="kd-end">がんばろう！🌸<br>Tap baris tabel atau bubble untuk mendengar pengucapannya.</p>' +
      "</div></div>"
    );
  }

  let kdPushed = false;

  function openTopic(id) {
    const t = topicById(id);
    if (!t) return;
    ensureStyles();
    const ov = ensureOverlay();
    stopSpeech();
    ov.innerHTML = detailHtml(t);
    ov.classList.add("open");
    const sc = $("kdScroll");
    if (sc) sc.scrollTop = 0;

    try {
      if (
        !kdPushed &&
        window.history &&
        typeof window.history.pushState === "function"
      ) {
        window.history.pushState(
          { __hanaKotobaDasar: true },
          "",
          window.location.href
        );
        kdPushed = true;
      }
    } catch (_) {}
  }

  function closeOverlay(viaButton) {
    stopSpeech();
    if (viaButton && kdPushed) {
      /* popstate handler yang menutup overlay, supaya riwayat browser tetap rapi */
      try {
        window.history.back();
        return;
      } catch (_) {
        kdPushed = false;
      }
    }
    const ov = $("kdOverlay");
    if (ov) ov.classList.remove("open");
  }

  /* Tombol back HP: tutup overlay saja, jangan sampai ikut keluar dari halaman Kotoba Saya */
  window.addEventListener(
    "popstate",
    (e) => {
      const ov = $("kdOverlay");
      if (kdPushed && ov && ov.classList.contains("open")) {
        kdPushed = false;
        e.stopImmediatePropagation();
        stopSpeech();
        ov.classList.remove("open");
      } else if (kdPushed) {
        kdPushed = false;
      }
    },
    true
  );

  /* ======================= PEMASANGAN ======================= */
  function init() {
    mount();
  }

  /* Info ringkas untuk kartu beranda (dibaca nav-bawah.js) */
  window.__kotobaDasarInfo = {
    topics: TOPICS.length,
    words: TOPICS.reduce((n, t) => n + countRows(t), 0),
  };

  window.__kotobaDasarLoaded = "1.3";

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
