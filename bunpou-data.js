/* Hana Drill — bunpou-data.js
   Data materi Bunpou (tata bahasa): pola kalimat (sumber: catatan Notion "POLA KALIMAT") + soal Rakit Bunpou.
   Dipakai oleh bunpou.js. Teks Jepang memakai hiragana/katakana (tanpa kanji).

   ===== TOPICS (kartu di tab "Pola Kalimat") =====
   tile   : tulisan di kotak besar kartu
   flow   : baris balok di bagian "Susunan". Tiap baris { label, plus:true|false, items:[{k, t}] }
            k = peran (S / P / O / V / K) → menentukan warna balok, t = teks di dalam balok
   elems  : daftar unsur [{k, name, simple, ex}] (boleh kosong)
   parse  : kalimat yang "dibedah" [{ lang:"id"|"jp", chunks:[{t, k, rom, arti}], rom, arti }]
   notes  : catatan penting (boleh berisi <b>…</b>)
   rakit  : id paket Rakit yang dibuka dari tombol "Latihan" di akhir halaman

   ===== QUESTIONS (soal Rakit Bunpou) =====
   q(paket, soalIndonesia, potongan, romaji, partikelJebakan, [kalimatAlternatifYangJugaBenar])
   potongan = [kata, partikel|null, alasan, arti, akhiran]  (akhiran contoh "、")
   Partikel menempel pada kata di depannya. Kata kerja / predikat = potongan terakhir (tanpa partikel). */
(function () {
  "use strict";

  const PARTICLES = ["は", "が", "を", "に", "で", "と", "から", "まで", "より", "へ", "の", "も"];

  const TOPICS = [
    {
      id: "spok",
      tile: "SPOK",
      name: "Susunan kalimat Indonesia",
      tag: "Bahasa kita",
      gist: "Kalimat Indonesia disusun: <b>siapa</b> → <b>ngapain</b> → <b>apa</b> → <b>di mana / kapan</b>.",
      baby: "Bayangkan kalimat itu kereta api. Gerbong pertama <b>S</b> (siapa), lalu <b>P</b> (ngapain), lalu <b>O</b> (apa yang kena aksi), dan gerbong terakhir <b>K</b> (info tambahan, misalnya tempat atau waktu).",
      memo: "Urutan Indonesia: <b>S → P → O → K</b>. Kata kerja ada di <b>tengah</b>.",
      flow: [
        { label: "Bahasa Indonesia", plus: false, items: [{ k: "S", t: "Saya" }, { k: "P", t: "membaca" }, { k: "O", t: "buku" }, { k: "K", t: "di rumah" }] }
      ],
      elems: [
        { k: "S", name: "Subjek", simple: "Siapa yang melakukan", ex: "Saya" },
        { k: "P", name: "Predikat", simple: "Ngapain (tindakan atau keadaan)", ex: "membaca" },
        { k: "O", name: "Objek", simple: "Yang kena aksi", ex: "buku" },
        { k: "K", name: "Keterangan", simple: "Info tambahan: tempat atau waktu", ex: "di rumah" }
      ],
      parse: [
        {
          lang: "id",
          chunks: [{ t: "Saya", k: "S" }, { t: "membaca", k: "P" }, { t: "buku", k: "O" }, { t: "di rumah", k: "K" }],
          arti: "Saya membaca buku di rumah."
        }
      ],
      notes: ["<b>S, P, O</b> adalah inti kalimat. <b>K</b> cuma info tambahan, jadi boleh tidak ada."],
      rakit: "p1"
    },
    {
      id: "sov",
      tile: "SOV",
      name: "Susunan kalimat Jepang",
      tag: "Bahasa Jepang",
      gist: "Kalimat Jepang urutannya <b>S → O → V</b>: siapa, apa, lalu <b>kata kerja di paling belakang</b>.",
      baby: "Di Jepang, kata kerja itu “penutup” kalimat. Sebut dulu siapa dan apa-nya, baru terakhir bilang ngapain. Seperti bercerita: “Saya… buku… baca.”",
      memo: "Kata kerja = <b>penutup</b>. Selalu taruh di ujung.",
      flow: [
        { label: "Bahasa Jepang", plus: false, items: [{ k: "S", t: "わたしは" }, { k: "O", t: "ほんを" }, { k: "V", t: "よみます" }] }
      ],
      elems: [
        { k: "S", name: "Subject (Subjek)", simple: "Siapa yang melakukan", ex: "わたしは" },
        { k: "O", name: "Object (Objek)", simple: "Yang kena aksi", ex: "ほんを" },
        { k: "V", name: "Verb (Kata kerja)", simple: "Tindakan yang dilakukan, selalu di akhir", ex: "よみます" }
      ],
      parse: [
        {
          lang: "jp",
          chunks: [
            { t: "わたしは", k: "S", rom: "Watashi wa", arti: "Saya (topik)" },
            { t: "ほんを", k: "O", rom: "Hon o", arti: "Buku (objek)" },
            { t: "よみます", k: "V", rom: "Yomimasu", arti: "Membaca" }
          ],
          rom: "Watashi wa hon o yomimasu.",
          arti: "Saya membaca buku."
        }
      ],
      notes: [
        "Subjek boleh dihilangkan kalau konteksnya sudah jelas.",
        "Partikel kecil seperti <b>は</b> (wa) dan <b>を</b> (o) itu “label” yang menandai tugas tiap kata.",
        "Kata kerja hampir selalu berada di <b>akhir</b> kalimat."
      ],
      rakit: "p1"
    },
    {
      id: "beda",
      tile: "VS",
      name: "Indonesia vs Jepang",
      tag: "Perbedaan utama",
      gist: "Bedanya cuma satu: kata kerja <b>pindah ke belakang</b> objek.",
      baby: "Indonesia: “Saya <b>makan</b> nasi” (kata kerja di tengah). Jepang: “Saya nasi <b>makan</b>” (kata kerja di ujung). Itu kuncinya!",
      memo: "Jangan terjemahkan kata per kata mengikuti urutan Indonesia.",
      flow: [
        { label: "Bahasa Indonesia", plus: false, items: [{ k: "S", t: "Saya" }, { k: "P", t: "membaca" }, { k: "O", t: "buku" }] },
        { label: "Bahasa Jepang", plus: false, items: [{ k: "S", t: "わたしは" }, { k: "O", t: "ほんを" }, { k: "V", t: "よみます" }] }
      ],
      elems: [],
      parse: [
        {
          lang: "id",
          chunks: [{ t: "Saya", k: "S" }, { t: "makan", k: "P" }, { t: "nasi", k: "O" }],
          arti: "Predikat berada sebelum objek."
        },
        {
          lang: "jp",
          chunks: [
            { t: "わたしは", k: "S", rom: "Watashi wa", arti: "Saya" },
            { t: "ごはんを", k: "O", rom: "Gohan o", arti: "Nasi" },
            { t: "たべます", k: "V", rom: "Tabemasu", arti: "Makan" }
          ],
          rom: "Watashi wa gohan o tabemasu.",
          arti: "Kata kerja berada setelah objek."
        }
      ],
      notes: ["Pola <b>SOV</b> adalah pola dasar. Bukan satu-satunya susunan yang bisa dipakai."],
      rakit: "p1"
    },
    {
      id: "rumus",
      tile: "式",
      name: "Rumus sederhana",
      tag: "Contekan cepat",
      gist: "Cukup hafal dua rumus ini, lalu tukar posisi kata kerja.",
      baby: "Indonesia pakai <b>S + P + O</b>. Jepang pakai <b>S + O + V</b>. Kamu tinggal memindahkan kata kerja ke ujung.",
      memo: "Indonesia: kata kerja di <b>tengah</b>. Jepang: kata kerja di <b>ujung</b>.",
      flow: [
        { label: "Bahasa Indonesia", plus: true, items: [{ k: "S", t: "S" }, { k: "P", t: "P" }, { k: "O", t: "O" }] },
        { label: "Bahasa Jepang", plus: true, items: [{ k: "S", t: "S" }, { k: "O", t: "O" }, { k: "V", t: "V" }] }
      ],
      elems: [],
      parse: [
        {
          lang: "id",
          chunks: [{ t: "Saya", k: "S" }, { t: "makan", k: "P" }, { t: "nasi", k: "O" }],
          arti: "Saya makan nasi."
        },
        {
          lang: "jp",
          chunks: [
            { t: "わたしは", k: "S", rom: "Watashi wa", arti: "Saya" },
            { t: "ごはんを", k: "O", rom: "Gohan o", arti: "Nasi" },
            { t: "たべます", k: "V", rom: "Tabemasu", arti: "Makan" }
          ],
          rom: "Watashi wa gohan o tabemasu.",
          arti: "Saya makan nasi."
        }
      ],
      notes: ["Kunci utamanya: jangan menerjemahkan kata demi kata mengikuti urutan Indonesia. Pahami dulu <b>tugas</b> tiap kata dan partikel."],
      rakit: "p1"
    }
  ];

  const PAKETS = [
    { id: "p1", n: 1, title: "Dasar", desc: "Topik, subjek, dan objek", parts: ["は", "が", "を"] },
    { id: "p2", n: 2, title: "Tempat, waktu & cara", desc: "Kapan, di mana, dan pakai apa", parts: ["に", "で", "へ"] },
    { id: "p3", n: 3, title: "Hubungan kata", desc: "Dan, bersama, milik, dan juga", parts: ["と", "の", "も"] },
    { id: "p4", n: 4, title: "Awal, akhir & banding", desc: "Mulai, sampai, dan lebih dari", parts: ["から", "まで", "より"] },
    { id: "mix", n: 5, title: "Campur aduk", desc: "10 soal acak dari semua paket", parts: ["は", "が", "に", "で", "…"], mix: 10 }
  ];

  function q(pk, id, c, rom, extra, alts) {
    return { pk: pk, id: id, c: c, rom: rom, extra: extra || [], alts: alts || [] };
  }

  const QUESTIONS = [
    /* ---------- Paket 1: は · が · を ---------- */
    q("p1", "Saya makan nasi.",
      [["わたし", "は", "Memperkenalkan topik cerita: “saya”.", "saya"], ["ごはん", "を", "Nasi adalah benda yang kena aksi makan.", "nasi"], ["たべます", null, "", "makan"]],
      "Watashi wa gohan o tabemasu.", ["が", "に"]),
    q("p1", "Saya membaca buku.",
      [["わたし", "は", "Memperkenalkan topik cerita: “saya”.", "saya"], ["ほん", "を", "Buku adalah benda yang kena aksi membaca.", "buku"], ["よみます", null, "", "membaca"]],
      "Watashi wa hon o yomimasu.", ["が", "も"]),
    q("p1", "Siapa yang datang?",
      [["だれ", "が", "Kata tanya (siapa / apa) yang jadi subjek selalu memakai が.", "siapa"], ["きましたか", null, "", "datang (tanya)"]],
      "Dare ga kimashita ka.", ["は", "を"]),
    q("p1", "Oh, ada kucing! (baru terlihat)",
      [["ねこ", "が", "Hal baru yang baru muncul atau terlihat dikenalkan dengan が.", "kucing"], ["います", null, "", "ada"]],
      "Neko ga imasu.", ["は", "を"]),
    q("p1", "Saya suka kucing.",
      [["わたし", "は", "Topik cerita: “saya”.", "saya"], ["ねこ", "が", "Hal yang disukai memakai が bersama すき.", "kucing"], ["すきです", null, "", "suka"]],
      "Watashi wa neko ga suki desu.", ["を", "も"]),
    q("p1", "Teman menonton film.",
      [["ともだち", "は", "Topik cerita: “teman”.", "teman"], ["えいが", "を", "Film adalah benda yang kena aksi menonton.", "film"], ["みます", null, "", "menonton"]],
      "Tomodachi wa eiga o mimasu.", ["が", "に"]),

    /* ---------- Paket 2: に · で · へ ---------- */
    q("p2", "Saya bangun jam tujuh.",
      [["わたし", "は", "Topik cerita: “saya”.", "saya"], ["しちじ", "に", "Waktu yang pas (jam tertentu) memakai に.", "jam tujuh"], ["おきます", null, "", "bangun"]],
      "Watashi wa shichiji ni okimasu.", ["で", "へ"]),
    q("p2", "Saya belajar di perpustakaan.",
      [["わたし", "は", "Topik cerita: “saya”.", "saya"], ["としょかん", "で", "Belajar itu kegiatan, jadi tempatnya pakai で.", "perpustakaan"], ["べんきょうします", null, "", "belajar"]],
      "Watashi wa toshokan de benkyou shimasu.", ["に", "を"]),
    q("p2", "Saya pergi ke Jepang.",
      [["わたし", "は", "Topik cerita: “saya”.", "saya"], ["にほん", "へ", "へ menunjukkan arah tujuan. (に juga boleh untuk kata kerja gerak.)", "Jepang"], ["いきます", null, "", "pergi"]],
      "Watashi wa Nihon e ikimasu.", ["に", "で"], ["わたし は にほん に いきます"]),
    q("p2", "Ada buku di atas meja.",
      [["つくえ", "の", "の menghubungkan dua benda: bagian atas milik meja.", "meja"], ["うえ", "に", "Tempat sesuatu berada memakai に.", "atas"], ["ほん", "が", "Benda yang baru disebut keberadaannya memakai が.", "buku"], ["あります", null, "", "ada (benda)"]],
      "Tsukue no ue ni hon ga arimasu.", ["で", "は"]),
    q("p2", "Saya pergi naik bus.",
      [["わたし", "は", "Topik cerita: “saya”.", "saya"], ["バス", "で", "Kendaraan atau alat memakai で.", "bus"], ["いきます", null, "", "pergi"]],
      "Watashi wa basu de ikimasu.", ["に", "へ"]),
    q("p2", "Saya makan di restoran.",
      [["わたし", "は", "Topik cerita: “saya”.", "saya"], ["レストラン", "で", "Makan itu kegiatan di suatu tempat, jadi pakai で.", "restoran"], ["ごはん", "を", "Nasi adalah benda yang kena aksi makan.", "nasi"], ["たべます", null, "", "makan"]],
      "Watashi wa resutoran de gohan o tabemasu.", ["に", "が"]),
    q("p2", "Saya pulang ke rumah.",
      [["わたし", "は", "Topik cerita: “saya”.", "saya"], ["うち", "へ", "へ menunjukkan arah menuju rumah. (に juga boleh.)", "rumah"], ["かえります", null, "", "pulang"]],
      "Watashi wa uchi e kaerimasu.", ["に", "で"], ["わたし は うち に かえります"]),

    /* ---------- Paket 3: と · の · も ---------- */
    q("p3", "Saya beli roti dan telur.",
      [["パン", "と", "と menyambung dua benda: artinya “dan”.", "roti"], ["たまご", "を", "Telur adalah benda yang kena aksi membeli.", "telur"], ["かいます", null, "", "membeli"]],
      "Pan to tamago o kaimasu.", ["に", "も"]),
    q("p3", "Saya menonton film bersama teman.",
      [["ともだち", "と", "Orang yang ikut melakukan bersama memakai と.", "teman"], ["えいが", "を", "Film adalah benda yang kena aksi menonton.", "film"], ["みます", null, "", "menonton"]],
      "Tomodachi to eiga o mimasu.", ["に", "で"]),
    q("p3", "Ini tas saya.",
      [["これ", "は", "Menunjuk topik: “ini”.", "ini"], ["わたし", "の", "の mengikat pemilik dan bendanya. Pemilik dulu, benda kemudian.", "saya"], ["かばんです", null, "", "adalah tas"]],
      "Kore wa watashi no kaban desu.", ["が", "も"]),
    q("p3", "Saya juga pelajar.",
      [["わたし", "も", "も artinya “juga” dan menggantikan は.", "saya"], ["がくせいです", null, "", "adalah pelajar"]],
      "Watashi mo gakusei desu.", ["は", "が"]),
    q("p3", "Ini buku bahasa Jepang.",
      [["これ", "は", "Menunjuk topik: “ini”.", "ini"], ["にほんご", "の", "の menjelaskan jenis bukunya: buku bahasa Jepang.", "bahasa Jepang"], ["ほんです", null, "", "adalah buku"]],
      "Kore wa nihongo no hon desu.", ["が", "も"]),
    q("p3", "Saya suka kucing maupun anjing.",
      [["ねこ", "も", "も artinya “maupun / juga” dan ditaruh di setiap benda.", "kucing"], ["いぬ", "も", "も kedua untuk benda yang kedua.", "anjing"], ["すきです", null, "", "suka"]],
      "Neko mo inu mo suki desu.", ["は", "と"], ["いぬ も ねこ も すきです"]),

    /* ---------- Paket 4: から · まで · より ---------- */
    q("p4", "Bekerja dari jam sembilan sampai jam lima.",
      [["くじ", "から", "から = garis start: mulai dari jam sembilan.", "jam sembilan"], ["ごじ", "まで", "まで = garis finis: berhenti sampai jam lima.", "jam lima"], ["はたらきます", null, "", "bekerja"]],
      "Kuji kara goji made hatarakimasu.", ["に", "で"]),
    q("p4", "Saya datang dari Indonesia.",
      [["わたし", "は", "Topik cerita: “saya”.", "saya"], ["インドネシア", "から", "Asal atau titik awal memakai から.", "Indonesia"], ["きました", null, "", "datang"]],
      "Watashi wa Indoneshia kara kimashita.", ["まで", "に"]),
    q("p4", "Karena dingin, saya pakai mantel.",
      [["さむいです", "から", "Di belakang kalimat, から artinya “karena”.", "dingin", "、"], ["コート", "を", "Mantel adalah benda yang kena aksi dipakai.", "mantel"], ["きます", null, "", "memakai"]],
      "Samui desu kara, kooto o kimasu.", ["まで", "に"]),
    q("p4", "Saya berjalan sampai stasiun.",
      [["わたし", "は", "Topik cerita: “saya”.", "saya"], ["えき", "まで", "まで = garis finis: berjalan sampai stasiun.", "stasiun"], ["あるきます", null, "", "berjalan"]],
      "Watashi wa eki made arukimasu.", ["から", "に"]),
    q("p4", "Kereta lebih cepat daripada bus.",
      [["でんしゃ", "は", "Topik cerita: “kereta”.", "kereta"], ["バス", "より", "より ditempel di pihak yang kalah: “daripada bus”.", "bus"], ["はやいです", null, "", "cepat"]],
      "Densha wa basu yori hayai desu.", ["が", "から"], ["バス より でんしゃ は はやいです"]),
    q("p4", "Hari ini lebih dingin daripada kemarin.",
      [["きょう", "は", "Topik cerita: “hari ini”.", "hari ini"], ["きのう", "より", "より = “daripada kemarin”, ditempel di pihak yang kalah.", "kemarin"], ["さむいです", null, "", "dingin"]],
      "Kyou wa kinou yori samui desu.", ["が", "まで"])
  ];

  window.HANA_BUNPOU = { PARTICLES: PARTICLES, TOPICS: TOPICS, PAKETS: PAKETS, QUESTIONS: QUESTIONS };
})();
