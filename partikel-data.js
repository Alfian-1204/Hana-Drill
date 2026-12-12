/* Hana Drill — partikel-data.js
   Data materi Partikel: 12 partikel (Perpustakaan Partikel) + 6 perbandingan (Laboratorium Partikel).
   Dipakai oleh partikel.js. Semua teks Jepang memakai hiragana/katakana (tanpa kanji).
   Format baris kaiwa: [pembicara "a"/"b", Jepang, Romaji, Arti]
   Tanda {…} pada teks Jepang/romaji = bagian partikel yang sedang dibahas (otomatis ditandai MERAH di kaiwa). */
(function () {
  "use strict";

  const PARTICLES = [
    {
      id: "wa", ch: "は", name: "Penanda topik", rom: "WA",
      fun: "Menunjukkan topik atau sesuatu yang sedang dibicarakan dalam sebuah kalimat.",
      patterns: ["Kata benda + は + keterangan"],
      ex: [
        ["わたしは インドネシアじんです。", "Watashi wa Indoneshia-jin desu.", "Saya orang Indonesia."],
        ["これは ほんです。", "Kore wa hon desu.", "Ini adalah buku."],
        ["あしたは やすみです。", "Ashita wa yasumi desu.", "Besok libur."]
      ],
      notes: [
        "Ditulis <b>は</b>, tetapi dibaca <b>WA</b> ketika menjadi partikel.",
        "Menunjukkan <b>topik</b>, bukan selalu pelaku tindakan.",
        "Bisa dipakai untuk membandingkan: <b>コーヒーは</b> のみますが、<b>おちゃは</b> のみません (kopi minum, tapi teh tidak)."
      ],
      kaiwa: {
        title: "Perkenalan Diri",
        sit: "Dua orang baru bertemu dan saling memperkenalkan diri.",
        lines: [
          ["a", "はじめまして。わたし{は} サラです。", "Hajimemashite. Watashi {wa} Sara desu.", "Salam kenal. Saya Sara."],
          ["b", "はじめまして。わたし{は} アリです。", "Hajimemashite. Watashi {wa} Ari desu.", "Salam kenal. Saya Ari."],
          ["a", "アリさん{は} がくせいですか。", "Ari-san {wa} gakusei desu ka.", "Apakah Ari seorang pelajar?"],
          ["b", "はい、わたし{は} がくせいです。サラさん{は}？", "Hai, watashi {wa} gakusei desu. Sara-san {wa}?", "Ya, saya pelajar. Kalau Sara?"],
          ["a", "わたし{は} せんせいです。", "Watashi {wa} sensei desu.", "Saya guru."],
          ["b", "そうですか。よろしく おねがいします。", "Sou desu ka. Yoroshiku onegai shimasu.", "Begitu ya. Mohon bantuannya."]
        ]
      }
    },
    {
      id: "ga", ch: "が", name: "Penanda subjek", rom: "GA",
      fun: "Menandai pelaku atau subjek yang ditekankan atau baru muncul. Juga dipakai bersama kata seperti すき (suka), じょうず (pandai), dan あります / います (ada).",
      patterns: ["Subjek + が + predikat", "Hal yang disukai + が + すきです"],
      ex: [
        ["ねこが います。", "Neko ga imasu.", "Ada kucing."],
        ["わたしが やります。", "Watashi ga yarimasu.", "Saya yang akan mengerjakannya."],
        ["ねこが すきです。", "Neko ga suki desu.", "Saya suka kucing."]
      ],
      notes: [
        "Kata tanya <b>だれ</b> (siapa) dan <b>なに</b> (apa) sebagai subjek memakai <b>が</b>: だれ<b>が</b> きましたか。",
        "<b>が</b> menjawab pertanyaan \"siapa / apa yang ...?\", sedangkan <b>は</b> menjawab \"bagaimana dengan ...?\"",
        "Dipakai dengan <b>すき</b>, <b>きらい</b>, <b>じょうず</b>, <b>へた</b>, <b>わかります</b>, dan <b>あります</b>."
      ],
      kaiwa: {
        title: "Siapa yang Membuat Kue?",
        sit: "Dua teman membicarakan siapa yang membuat kue.",
        lines: [
          ["a", "だれ{が} ケーキを つくりましたか。", "Dare {ga} keeki o tsukurimashita ka.", "Siapa yang membuat kue?"],
          ["b", "サラさん{が} つくりました。", "Sara-san {ga} tsukurimashita.", "Sara yang membuatnya."],
          ["a", "サラさんは ケーキ{が} すきですか。", "Sara-san wa keeki {ga} suki desu ka.", "Apakah Sara suka kue?"],
          ["b", "はい、ケーキ{が} だいすきです。", "Hai, keeki {ga} daisuki desu.", "Ya, dia suka sekali kue."],
          ["a", "あそこに ケーキやさん{が} ありますよ。", "Asoko ni keekiya-san {ga} arimasu yo.", "Di sana ada toko kue lho."],
          ["b", "いいですね。いきましょう。", "Ii desu ne. Ikimashou.", "Bagus ya. Ayo pergi."]
        ]
      }
    },
    {
      id: "o", ch: "を", name: "Objek langsung", rom: "O",
      fun: "Menandai objek yang dikenai tindakan oleh kata kerja.",
      patterns: ["Objek + を + kata kerja"],
      ex: [
        ["みずを のみます。", "Mizu o nomimasu.", "Saya minum air."],
        ["にほんごを べんきょうします。", "Nihongo o benkyou shimasu.", "Saya belajar bahasa Jepang."],
        ["えいがを みます。", "Eiga o mimasu.", "Saya menonton film."]
      ],
      notes: [
        "Ditulis <b>を</b>, tetapi dibaca <b>O</b>. Huruf を hampir hanya dipakai sebagai partikel.",
        "Dipakai sebelum <b>kata kerja yang membutuhkan objek</b> (makan, minum, melihat, membeli, dll.).",
        "Juga menandai tempat yang dilalui pada kata kerja gerak: こうえん<b>を</b> さんぽします (berjalan-jalan di taman)."
      ],
      kaiwa: {
        title: "Sarapan Pagi",
        sit: "Dua orang membicarakan kebiasaan sarapan mereka.",
        lines: [
          ["a", "まいあさ なに{を} のみますか。", "Mai asa nani {o} nomimasu ka.", "Setiap pagi minum apa?"],
          ["b", "コーヒー{を} のみます。", "Koohii {o} nomimasu.", "Saya minum kopi."],
          ["a", "あさごはんに なに{を} たべますか。", "Asagohan ni nani {o} tabemasu ka.", "Sarapan makan apa?"],
          ["b", "パン{を} たべます。それから、たまご{を} たべます。", "Pan {o} tabemasu. Sorekara, tamago {o} tabemasu.", "Saya makan roti. Lalu makan telur."],
          ["a", "まいにち テレビ{を} みますか。", "Mainichi terebi {o} mimasu ka.", "Apakah tiap hari menonton TV?"],
          ["b", "いいえ、ニュース{を} ききます。", "Iie, nyuusu {o} kikimasu.", "Tidak, saya mendengarkan berita."]
        ]
      }
    },
    {
      id: "ni", ch: "に", name: "Tujuan, waktu, keberadaan", rom: "NI",
      fun: "Menunjukkan waktu yang tepat, tujuan perjalanan, tempat keberadaan sesuatu, dan penerima suatu tindakan.",
      patterns: ["Waktu + に + kata kerja", "Tempat + に + いきます", "Tempat + に + あります / います"],
      ex: [
        ["しちじに おきます。", "Shichiji ni okimasu.", "Saya bangun jam tujuh."],
        ["がっこうに いきます。", "Gakkou ni ikimasu.", "Saya pergi ke sekolah."],
        ["つくえの うえに ほんが あります。", "Tsukue no ue ni hon ga arimasu.", "Ada buku di atas meja."]
      ],
      notes: [
        "Waktu spesifik (jam, hari, tanggal, bulan) memakai <b>に</b>. Kata seperti <b>きょう</b>, <b>あした</b>, <b>いま</b> tidak memakai に.",
        "<b>に</b> menandai tempat <b>keberadaan</b> (ada / berada), bukan tempat kegiatan. Untuk kegiatan pakai <b>で</b>.",
        "Juga menandai penerima: ともだち<b>に</b> あげます (memberi kepada teman)."
      ],
      kaiwa: {
        title: "Jadwal Harian",
        sit: "Dua orang membicarakan jam bangun dan berangkat sekolah.",
        lines: [
          ["a", "まいあさ なんじ{に} おきますか。", "Mai asa nanji {ni} okimasu ka.", "Setiap pagi bangun jam berapa?"],
          ["b", "ろくじ{に} おきます。", "Rokuji {ni} okimasu.", "Saya bangun jam enam."],
          ["a", "なんじ{に} がっこう{に} いきますか。", "Nanji {ni} gakkou {ni} ikimasu ka.", "Jam berapa pergi ke sekolah?"],
          ["b", "しちじはん{に} いきます。", "Shichiji han {ni} ikimasu.", "Saya pergi jam tujuh tiga puluh."],
          ["a", "きょうしつ{に} だれが いますか。", "Kyoushitsu {ni} dare ga imasu ka.", "Di kelas ada siapa?"],
          ["b", "ともだちが います。", "Tomodachi ga imasu.", "Ada teman-teman."]
        ]
      }
    },
    {
      id: "de", ch: "で", name: "Tempat, cara, dan alat", rom: "DE",
      fun: "Menunjukkan tempat berlangsungnya suatu kegiatan, alat atau cara yang dipakai, dan bahan.",
      patterns: ["Tempat + で + kata kerja kegiatan", "Alat / kendaraan + で + kata kerja"],
      ex: [
        ["としょかんで べんきょうします。", "Toshokan de benkyou shimasu.", "Saya belajar di perpustakaan."],
        ["バスで いきます。", "Basu de ikimasu.", "Saya pergi naik bus."],
        ["はしで たべます。", "Hashi de tabemasu.", "Saya makan dengan sumpit."]
      ],
      notes: [
        "<b>で</b> = tempat <b>kegiatan</b> berlangsung. <b>に</b> = tempat <b>keberadaan</b>.",
        "Kendaraan memakai <b>で</b>: でんしゃ<b>で</b>, バス<b>で</b>, くるま<b>で</b>. Berjalan kaki: あるいて.",
        "Bahasa yang dipakai juga pakai で: にほんご<b>で</b> はなします (berbicara dalam bahasa Jepang)."
      ],
      kaiwa: {
        title: "Tempat Belajar",
        sit: "Dua orang membicarakan tempat belajar dan cara pergi ke sana.",
        lines: [
          ["a", "いつも どこ{で} にほんごを べんきょうしますか。", "Itsumo doko {de} nihongo o benkyou shimasu ka.", "Biasanya belajar bahasa Jepang di mana?"],
          ["b", "としょかん{で} べんきょうします。", "Toshokan {de} benkyou shimasu.", "Saya belajar di perpustakaan."],
          ["a", "としょかんに なん{で} いきますか。", "Toshokan ni nan {de} ikimasu ka.", "Pergi ke perpustakaan naik apa?"],
          ["b", "バス{で} いきます。", "Basu {de} ikimasu.", "Saya naik bus."],
          ["a", "ペン{で} かきますか。", "Pen {de} kakimasu ka.", "Apakah menulis dengan pulpen?"],
          ["b", "いいえ、えんぴつ{で} かきます。", "Iie, enpitsu {de} kakimasu.", "Bukan, saya menulis dengan pensil."]
        ]
      }
    },
    {
      id: "to", ch: "と", name: "Dengan, bersama, dan", rom: "TO",
      fun: "Menghubungkan benda (\"dan\") atau menunjukkan teman yang melakukan sesuatu bersama (\"dengan\").",
      patterns: ["Benda A + と + Benda B", "Orang + と + kata kerja"],
      ex: [
        ["パンと たまごを かいます。", "Pan to tamago o kaimasu.", "Saya membeli roti dan telur."],
        ["ともだちと えいがを みます。", "Tomodachi to eiga o mimasu.", "Saya menonton film bersama teman."],
        ["せんせいと はなしました。", "Sensei to hanashimashita.", "Saya berbicara dengan guru."]
      ],
      notes: [
        "<b>と</b> untuk daftar <b>lengkap</b> (hanya itu). Untuk contoh yang belum lengkap dipakai <b>や</b>.",
        "<b>と</b> = pasangan yang <b>ikut melakukan</b> tindakan. Untuk bilang \"sendirian\" pakai <b>ひとりで</b>.",
        "Bisa ditambah <b>いっしょに</b> agar maknanya makin jelas: ともだちと <b>いっしょに</b> いきます."
      ],
      kaiwa: {
        title: "Rencana Hari Minggu",
        sit: "Dua teman membicarakan rencana hari Minggu.",
        lines: [
          ["a", "にちようびは だれ{と} でかけますか。", "Nichiyoubi wa dare {to} dekakemasu ka.", "Hari Minggu pergi dengan siapa?"],
          ["b", "ともだち{と} でかけます。", "Tomodachi {to} dekakemasu.", "Saya pergi dengan teman."],
          ["a", "なにを かいますか。", "Nani o kaimasu ka.", "Mau membeli apa?"],
          ["b", "ふく{と} くつを かいます。", "Fuku {to} kutsu o kaimasu.", "Saya membeli baju dan sepatu."],
          ["a", "ひるごはんも ともだち{と} たべますか。", "Hirugohan mo tomodachi {to} tabemasu ka.", "Makan siang juga dengan teman?"],
          ["b", "いいえ、かぞく{と} たべます。", "Iie, kazoku {to} tabemasu.", "Tidak, saya makan dengan keluarga."]
        ]
      }
    },
    {
      id: "kara", ch: "から", name: "Dari, sejak, karena", rom: "KARA",
      fun: "Menunjukkan titik awal waktu atau tempat (dari / sejak), asal sesuatu, dan alasan (karena).",
      patterns: ["Titik awal + から", "Kalimat alasan + から、kalimat hasil"],
      ex: [
        ["くじから はじまります。", "Kuji kara hajimarimasu.", "Mulai dari jam sembilan."],
        ["インドネシアから きました。", "Indoneshia kara kimashita.", "Saya datang dari Indonesia."],
        ["さむいですから、コートを きます。", "Samui desu kara, kooto o kimasu.", "Karena dingin, saya memakai mantel."]
      ],
      notes: [
        "Sering berpasangan dengan <b>まで</b>: <b>A から B まで</b> (dari A sampai B).",
        "Untuk alasan, <b>から</b> diletakkan <b>setelah kalimat</b>: ~です<b>から</b>、~ (karena ..., maka ...).",
        "Untuk asal orang/barang: ~<b>から</b> きました (datang dari ...)."
      ],
      kaiwa: {
        title: "Jam Kerja dan Asal",
        sit: "Dua orang berkenalan di tempat kerja.",
        lines: [
          ["a", "しごとは なんじ{から} ですか。", "Shigoto wa nanji {kara} desu ka.", "Kerjanya mulai jam berapa?"],
          ["b", "くじ{から} ごじまでです。", "Kuji {kara} goji made desu.", "Dari jam sembilan sampai jam lima."],
          ["a", "どこ{から} きましたか。", "Doko {kara} kimashita ka.", "Anda datang dari mana?"],
          ["b", "インドネシア{から} きました。", "Indoneshia {kara} kimashita.", "Saya datang dari Indonesia."],
          ["a", "きょうは あついですね。", "Kyou wa atsui desu ne.", "Hari ini panas ya."],
          ["b", "ええ、あついです{から}、みずを のみましょう。", "Ee, atsui desu {kara}, mizu o nomimashou.", "Iya, karena panas, ayo minum air."]
        ]
      }
    },
    {
      id: "made", ch: "まで", name: "Sampai, hingga", rom: "MADE",
      fun: "Menunjukkan batas akhir waktu, tempat, atau jarak (sampai / hingga).",
      patterns: ["Batas akhir + まで", "A から B まで"],
      ex: [
        ["ごじまで はたらきます。", "Goji made hatarakimasu.", "Saya bekerja sampai jam lima."],
        ["えきまで あるきます。", "Eki made arukimasu.", "Saya berjalan sampai stasiun."],
        ["ここから えきまで ごふんです。", "Koko kara eki made gofun desu.", "Dari sini sampai stasiun lima menit."]
      ],
      notes: [
        "<b>まで</b> = kegiatan <b>berlangsung terus</b> sampai batas itu.",
        "<b>までに</b> = <b>paling lambat</b> pada batas itu: ごじ<b>までに</b> きてください (datanglah paling lambat jam lima).",
        "Biasanya berpasangan dengan <b>から</b>."
      ],
      kaiwa: {
        title: "Jam Buka Toko",
        sit: "Dua orang menanyakan jarak dan jam tutup toko.",
        lines: [
          ["a", "えき{まで} どのぐらい かかりますか。", "Eki {made} dono gurai kakarimasu ka.", "Sampai stasiun butuh berapa lama?"],
          ["b", "あるいて じゅっぷんぐらいです。", "Aruite juppun gurai desu.", "Jalan kaki sekitar sepuluh menit."],
          ["a", "みせは なんじ{まで} ですか。", "Mise wa nanji {made} desu ka.", "Tokonya buka sampai jam berapa?"],
          ["b", "じゅうじ{まで} です。", "Juuji {made} desu.", "Sampai jam sepuluh."],
          ["a", "ここから みせ{まで} とおいですか。", "Koko kara mise {made} tooi desu ka.", "Dari sini sampai toko jauh?"],
          ["b", "いいえ、ちかいですよ。", "Iie, chikai desu yo.", "Tidak, dekat kok."]
        ]
      }
    },
    {
      id: "yori", ch: "より", name: "Daripada, pembanding", rom: "YORI",
      fun: "Menunjukkan pembanding: sesuatu yang \"kalah\" dalam kalimat perbandingan (lebih ... daripada ...).",
      patterns: ["A は B より + kata sifat"],
      ex: [
        ["バスは でんしゃより おそいです。", "Basu wa densha yori osoi desu.", "Bus lebih lambat daripada kereta."],
        ["きょうは きのうより あついです。", "Kyou wa kinou yori atsui desu.", "Hari ini lebih panas daripada kemarin."],
        ["わたしは おにいさんより せが たかいです。", "Watashi wa oniisan yori se ga takai desu.", "Saya lebih tinggi daripada kakak laki-laki saya."]
      ],
      notes: [
        "Yang diletakkan sebelum <b>より</b> adalah pihak yang <b>dijadikan pembanding</b> (yang \"kalah\").",
        "Untuk bertanya mana yang lebih: A <b>と</b> B、<b>どちらが</b> ~ですか。",
        "Untuk \"paling\" pakai <b>いちばん</b>: いちばん はやい (paling cepat)."
      ],
      kaiwa: {
        title: "Naik Apa yang Lebih Cepat?",
        sit: "Dua orang membandingkan kendaraan dan cuaca.",
        lines: [
          ["a", "でんしゃと バス、どちらが はやいですか。", "Densha to basu, dochira ga hayai desu ka.", "Kereta dan bus, mana yang lebih cepat?"],
          ["b", "でんしゃは バス{より} はやいです。", "Densha wa basu {yori} hayai desu.", "Kereta lebih cepat daripada bus."],
          ["a", "バスと タクシー、どちらが たかいですか。", "Basu to takushii, dochira ga takai desu ka.", "Bus dan taksi, mana yang lebih mahal?"],
          ["b", "タクシーは バス{より} たかいです。", "Takushii wa basu {yori} takai desu.", "Taksi lebih mahal daripada bus."],
          ["a", "きょうは きのう{より} さむいですね。", "Kyou wa kinou {yori} samui desu ne.", "Hari ini lebih dingin daripada kemarin ya."],
          ["b", "ええ、ほんとうに さむいですね。", "Ee, hontou ni samui desu ne.", "Iya, benar-benar dingin."]
        ]
      }
    },
    {
      id: "e", ch: "へ", name: "Arah / menuju", rom: "E",
      fun: "Menunjukkan arah gerakan (pergi, datang, pulang menuju suatu tempat).",
      patterns: ["Tempat + へ + いきます / きます / かえります"],
      ex: [
        ["にほんへ いきます。", "Nihon e ikimasu.", "Saya pergi ke Jepang."],
        ["うちへ かえります。", "Uchi e kaerimasu.", "Saya pulang ke rumah."],
        ["ともだちの いえへ あそびに いきます。", "Tomodachi no ie e asobi ni ikimasu.", "Saya main ke rumah teman."]
      ],
      notes: [
        "Ditulis <b>へ</b>, tetapi dibaca <b>E</b> ketika menjadi partikel.",
        "Pada kata kerja gerak, <b>へ</b> sering bisa diganti <b>に</b> tanpa mengubah arti.",
        "<b>へ</b> tidak dipakai untuk keberadaan (あります / います). Untuk itu pakai <b>に</b>."
      ],
      kaiwa: {
        title: "Mau ke Mana?",
        sit: "Dua orang membicarakan tujuan hari ini dan rencana tahun depan.",
        lines: [
          ["a", "どこ{へ} いきますか。", "Doko {e} ikimasu ka.", "Mau pergi ke mana?"],
          ["b", "ぎんこう{へ} いきます。", "Ginkou {e} ikimasu.", "Saya pergi ke bank."],
          ["a", "そのあと、うち{へ} かえりますか。", "Sono ato, uchi {e} kaerimasu ka.", "Setelah itu, pulang ke rumah?"],
          ["b", "いいえ、デパート{へ} いきます。", "Iie, depaato {e} ikimasu.", "Tidak, saya pergi ke pusat perbelanjaan."],
          ["a", "らいねん にほん{へ} いきますか。", "Rainen Nihon {e} ikimasu ka.", "Tahun depan pergi ke Jepang?"],
          ["b", "はい、かぞくと いきます。", "Hai, kazoku to ikimasu.", "Ya, bersama keluarga."]
        ]
      }
    },
    {
      id: "no", ch: "の", name: "Kepemilikan / penghubung", rom: "NO",
      fun: "Menghubungkan dua kata benda: menunjukkan milik, asal, jenis, atau keterangan benda yang kedua.",
      patterns: ["Kata benda A + の + Kata benda B"],
      ex: [
        ["わたしの ほんです。", "Watashi no hon desu.", "Ini buku saya."],
        ["にほんごの せんせい", "Nihongo no sensei", "Guru bahasa Jepang"],
        ["インドネシアの たべもの", "Indoneshia no tabemono", "Makanan Indonesia"]
      ],
      notes: [
        "Urutannya <b>kebalikan</b> bahasa Indonesia: <b>わたしの ほん</b> (saya + buku), bukan \"buku saya\".",
        "Kata benda kedua boleh dihilangkan jika sudah jelas: これは わたし<b>の</b> です (ini milik saya).",
        "Bisa menyatakan jenis: にほんご<b>の</b> ほん (buku bahasa Jepang)."
      ],
      kaiwa: {
        title: "Tas Siapa Ini?",
        sit: "Dua orang menanyakan pemilik tas dan nama guru.",
        lines: [
          ["a", "これは だれ{の} かばんですか。", "Kore wa dare {no} kaban desu ka.", "Ini tas siapa?"],
          ["b", "わたし{の} かばんです。", "Watashi {no} kaban desu.", "Itu tas saya."],
          ["a", "それは なん{の} ほんですか。", "Sore wa nan {no} hon desu ka.", "Itu buku apa?"],
          ["b", "にほんご{の} ほんです。", "Nihongo {no} hon desu.", "Buku bahasa Jepang."],
          ["a", "せんせい{の} なまえは なんですか。", "Sensei {no} namae wa nan desu ka.", "Siapa nama guru itu?"],
          ["b", "たなかせんせいです。", "Tanaka sensei desu.", "Namanya Guru Tanaka."]
        ]
      }
    },
    {
      id: "mo", ch: "も", name: "Juga / pun", rom: "MO",
      fun: "Menambahkan arti \"juga\" atau \"pun\". Menggantikan は, が, atau を pada kalimat.",
      patterns: ["Topik + も + predikat", "A も B も ~ (A maupun B)"],
      ex: [
        ["わたしも がくせいです。", "Watashi mo gakusei desu.", "Saya juga pelajar."],
        ["コーヒーも のみます。", "Koohii mo nomimasu.", "Kopi juga saya minum."],
        ["ねこも いぬも すきです。", "Neko mo inu mo suki desu.", "Saya suka kucing maupun anjing."]
      ],
      notes: [
        "<b>も</b> <b>menggantikan</b> は, が, atau を (tidak ditumpuk): ✗ わたしはも → ✓ わたし<b>も</b>.",
        "Dengan partikel lain, <b>も</b> ditaruh sesudahnya: がっこう<b>にも</b>, ともだち<b>とも</b>, ここ<b>でも</b>.",
        "Pada kalimat negatif: ~<b>も</b> ~ません = \"juga tidak\"."
      ],
      kaiwa: {
        title: "Aku Juga!",
        sit: "Dua orang menemukan banyak kesamaan.",
        lines: [
          ["a", "わたしは がくせいです。", "Watashi wa gakusei desu.", "Saya pelajar."],
          ["b", "わたし{も} がくせいです。", "Watashi {mo} gakusei desu.", "Saya juga pelajar."],
          ["a", "コーヒー{も} のみますか。", "Koohii {mo} nomimasu ka.", "Apakah kamu juga minum kopi?"],
          ["b", "はい、コーヒー{も} こうちゃ{も} のみます。", "Hai, koohii {mo} koucha {mo} nomimasu.", "Ya, kopi maupun teh saya minum."],
          ["a", "いいですね。わたし{も} すきです。", "Ii desu ne. Watashi {mo} suki desu.", "Bagus ya. Saya juga suka."],
          ["b", "じゃあ、いっしょに のみましょう。", "Jaa, issho ni nomimashou.", "Kalau begitu, ayo minum bersama."]
        ]
      }
    }
  ];

  /* ===== LABORATORIUM: pasangan partikel yang sering tertukar =====
     rows: [aspek, isi kiri, isi kanan]
     contrast: [{ jp, rom, id, side: "l" | "r" }]
     mistakes: [salah, benar, alasan]
     quiz: { q, rom, opts:[…], ans:index, why } ; "____" = bagian kosong */
  const LABS = [
    {
      id: "wa-ga", l: "wa", r: "ga",
      sum: "<b>は</b> = \"tentang ini ...\" (topik yang sudah dikenal). <b>が</b> = \"yang melakukan / yang ada itu adalah ...\" (subjek yang baru atau ditekankan).",
      rows: [
        ["Fokus kalimat", "Topik: hal yang dibicarakan", "Subjek: pelaku / hal yang ditekankan"],
        ["Informasi", "Sudah diketahui bersama", "Baru atau penting"],
        ["Kata tanya (だれ, なに)", "Tidak dipakai sebagai subjek", "Wajib dipakai: だれが ~?"],
        ["Dipakai dengan", "Perkenalan, definisi, kontras", "すき, じょうず, あります, います"]
      ],
      contrast: [
        { jp: "サラさんは せんせいです。", rom: "Sara-san wa sensei desu.", id: "Sara itu guru. (membicarakan Sara)", side: "l" },
        { jp: "サラさんが せんせいです。", rom: "Sara-san ga sensei desu.", id: "Sara-lah yang guru. (bukan orang lain)", side: "r" },
        { jp: "だれが きましたか。", rom: "Dare ga kimashita ka.", id: "Siapa yang datang?", side: "r" }
      ],
      mistakes: [
        ["だれは きましたか。", "だれが きましたか。", "Kata tanya sebagai subjek memakai が."],
        ["ねこは います。(baru melihat kucing)", "ねこが います。", "Hal baru yang muncul dikenalkan dengan が."]
      ],
      quiz: [
        { q: "あそこに ねこ____ います。", rom: "Asoko ni neko ____ imasu.", opts: ["は", "が"], ans: 1, why: "Memperkenalkan sesuatu yang baru terlihat (ada kucing) memakai が." },
        { q: "わたし____ たなかです。(perkenalan diri)", rom: "Watashi ____ Tanaka desu.", opts: ["は", "が"], ans: 0, why: "Perkenalan diri membahas topik \"saya\", jadi memakai は." },
        { q: "だれ____ きましたか。", rom: "Dare ____ kimashita ka.", opts: ["は", "が"], ans: 1, why: "Kata tanya だれ sebagai subjek wajib memakai が." }
      ]
    },
    {
      id: "ni-de", l: "ni", r: "de",
      sum: "<b>に</b> = tempat <b>berada</b> / titik tujuan / waktu. <b>で</b> = tempat <b>kegiatan</b> berlangsung, alat, dan cara.",
      rows: [
        ["Tempat keberadaan (ada)", "に + あります / います", "Tidak dipakai"],
        ["Tempat kegiatan", "Tidak dipakai", "で + kata kerja kegiatan"],
        ["Waktu (jam, hari, tanggal)", "に", "Tidak dipakai"],
        ["Alat / kendaraan / cara", "Tidak dipakai", "で: バスで, はしで"]
      ],
      contrast: [
        { jp: "こうえんに ねこが います。", rom: "Kouen ni neko ga imasu.", id: "Ada kucing di taman. (keberadaan)", side: "l" },
        { jp: "こうえんで あそびます。", rom: "Kouen de asobimasu.", id: "Bermain di taman. (kegiatan)", side: "r" },
        { jp: "バスで がっこうに いきます。", rom: "Basu de gakkou ni ikimasu.", id: "Pergi ke sekolah naik bus. (alat + tujuan)", side: "r" }
      ],
      mistakes: [
        ["としょかんに べんきょうします。", "としょかんで べんきょうします。", "Belajar adalah kegiatan, jadi tempatnya pakai で."],
        ["バスに いきます。", "バスで いきます。", "Kendaraan adalah alat, jadi pakai で."]
      ],
      quiz: [
        { q: "つくえの うえ____ ほんが あります。", rom: "Tsukue no ue ____ hon ga arimasu.", opts: ["に", "で"], ans: 0, why: "あります menyatakan keberadaan, jadi tempatnya pakai に." },
        { q: "レストラン____ ごはんを たべます。", rom: "Resutoran ____ gohan o tabemasu.", opts: ["に", "で"], ans: 1, why: "Makan adalah kegiatan di suatu tempat, jadi pakai で." },
        { q: "でんしゃ____ かいしゃへ いきます。", rom: "Densha ____ kaisha e ikimasu.", opts: ["に", "で"], ans: 1, why: "Kendaraan sebagai alat memakai で." }
      ]
    },
    {
      id: "ni-e", l: "ni", r: "e",
      sum: "Pada kata kerja gerak, keduanya sering bisa dipertukarkan. <b>に</b> menekankan titik tujuan, <b>へ</b> menekankan arah. Tetapi <b>に</b> punya fungsi lain yang tidak dimiliki <b>へ</b>.",
      rows: [
        ["Kata kerja gerak (いく, くる, かえる)", "Boleh", "Boleh"],
        ["Waktu (しちじに)", "Dipakai", "Tidak dipakai"],
        ["Keberadaan (あります / います)", "Dipakai", "Tidak dipakai"],
        ["Penerima (あげます)", "Dipakai", "Tidak dipakai"],
        ["Cara baca", "ni", "e (ditulis へ)"]
      ],
      contrast: [
        { jp: "にほんに いきます。", rom: "Nihon ni ikimasu.", id: "Pergi ke Jepang. (titik tujuan)", side: "l" },
        { jp: "にほんへ いきます。", rom: "Nihon e ikimasu.", id: "Pergi ke Jepang. (arah menuju)", side: "r" },
        { jp: "しちじに おきます。", rom: "Shichiji ni okimasu.", id: "Bangun jam tujuh. (hanya に)", side: "l" }
      ],
      mistakes: [
        ["しちじへ おきます。", "しちじに おきます。", "Waktu spesifik hanya memakai に."],
        ["つくえの うえへ ほんが あります。", "つくえの うえに ほんが あります。", "Keberadaan hanya memakai に."]
      ],
      quiz: [
        { q: "しちじ____ おきます。", rom: "Shichiji ____ okimasu.", opts: ["に", "へ", "keduanya benar"], ans: 0, why: "Waktu spesifik hanya memakai に." },
        { q: "ともだち____ プレゼントを あげます。", rom: "Tomodachi ____ purezento o agemasu.", opts: ["に", "へ", "keduanya benar"], ans: 0, why: "Penerima tindakan ditandai に. へ tidak bisa." },
        { q: "にほん____ いきます。", rom: "Nihon ____ ikimasu.", opts: ["に", "へ", "keduanya benar"], ans: 2, why: "Pada kata kerja gerak, に dan へ sama-sama benar." }
      ]
    },
    {
      id: "kara-made", l: "kara", r: "made",
      sum: "<b>から</b> = titik <b>awal</b> (dari / sejak). <b>まで</b> = titik <b>akhir</b> (sampai). Keduanya sering dipakai berpasangan: <b>A から B まで</b>.",
      rows: [
        ["Waktu", "くじから: mulai jam sembilan", "ごじまで: sampai jam lima"],
        ["Tempat", "ここから: dari sini", "えきまで: sampai stasiun"],
        ["Alasan", "~ですから: karena ~", "Tidak dipakai"],
        ["Pasangan", "A から B まで", "A から B まで"]
      ],
      contrast: [
        { jp: "くじから ごじまで はたらきます。", rom: "Kuji kara goji made hatarakimasu.", id: "Bekerja dari jam sembilan sampai jam lima.", side: "l" },
        { jp: "ここから えきまで ごふんです。", rom: "Koko kara eki made gofun desu.", id: "Dari sini sampai stasiun lima menit.", side: "r" },
        { jp: "さむいですから、コートを きます。", rom: "Samui desu kara, kooto o kimasu.", id: "Karena dingin, saya pakai mantel. (から = alasan)", side: "l" }
      ],
      mistakes: [
        ["ごじから はたらきます。(maksud: sampai jam lima)", "ごじまで はたらきます。", "Batas akhir memakai まで."],
        ["さむいですまで、コートを きます。", "さむいですから、コートを きます。", "Alasan hanya memakai から."]
      ],
      quiz: [
        { q: "ごぜん くじから ごご ろくじ____ はたらきます。", rom: "Gozen kuji kara gogo rokuji ____ hatarakimasu.", opts: ["から", "まで"], ans: 1, why: "Batas akhir (sampai jam enam) memakai まで." },
        { q: "インドネシア____ きました。", rom: "Indoneshia ____ kimashita.", opts: ["から", "まで"], ans: 0, why: "Asal / titik awal memakai から." },
        { q: "さむいです____、コートを きます。", rom: "Samui desu ____, kooto o kimasu.", opts: ["から", "まで"], ans: 0, why: "Menyatakan alasan (karena) memakai から." }
      ]
    },
    {
      id: "wa-mo", l: "wa", r: "mo",
      sum: "<b>は</b> membahas topik biasa. <b>も</b> berarti \"juga\" atau \"pun\" dan <b>menggantikan</b> は (atau が / を), bukan ditumpuk di atasnya.",
      rows: [
        ["Makna", "Topik biasa", "Juga / pun"],
        ["Kalimat positif", "Aは ~です (A itu ~)", "Aも ~です (A juga ~)"],
        ["Kalimat negatif", "Aは ~ません (A tidak ~)", "Aも ~ません (A juga tidak ~)"],
        ["Pengulangan", "Membandingkan / kontras", "A も B も ~ (A maupun B)"]
      ],
      contrast: [
        { jp: "わたしは がくせいです。", rom: "Watashi wa gakusei desu.", id: "Saya pelajar.", side: "l" },
        { jp: "わたしも がくせいです。", rom: "Watashi mo gakusei desu.", id: "Saya juga pelajar.", side: "r" },
        { jp: "コーヒーも のみません。", rom: "Koohii mo nomimasen.", id: "Kopi pun tidak saya minum.", side: "r" }
      ],
      mistakes: [
        ["わたしはも がくせいです。", "わたしも がくせいです。", "も menggantikan は, tidak ditumpuk."],
        ["A: わたしは がくせいです。 B: わたしは がくせいです。(maksud: saya juga)", "B: わたしも がくせいです。", "Makna \"juga\" wajib memakai も."]
      ],
      quiz: [
        { q: "A: わたしは がくせいです。 B: わたし____ がくせいです。(saya juga)", rom: "B: Watashi ____ gakusei desu.", opts: ["は", "も"], ans: 1, why: "Makna \"juga\" memakai も." },
        { q: "これ____ ほんです。(memperkenalkan benda)", rom: "Kore ____ hon desu.", opts: ["は", "も"], ans: 0, why: "Tidak ada makna \"juga\", jadi memakai は." },
        { q: "ねこ____ いぬ____ すきです。(kucing maupun anjing)", rom: "Neko ____ inu ____ suki desu.", opts: ["は … は", "も … も"], ans: 1, why: "Pola A も B も = A maupun B." }
      ]
    },
    {
      id: "to-ni", l: "to", r: "ni",
      sum: "<b>と</b> = pihak yang <b>ikut melakukan</b> bersama (dua arah) dan penghubung \"dan\". <b>に</b> = pihak yang menjadi <b>sasaran / penerima</b> tindakan (satu arah).",
      rows: [
        ["Peran orang", "Rekan yang ikut melakukan", "Penerima / sasaran tindakan"],
        ["Kata kerja khas", "いっしょに いく, はなす, たべる", "あげる, でんわする, おしえる, ききます"],
        ["Arah tindakan", "Dua arah (bersama)", "Satu arah"],
        ["Menyambung benda", "Bisa: パンと たまご (roti dan telur)", "Tidak bisa"]
      ],
      contrast: [
        { jp: "ともだちと はなします。", rom: "Tomodachi to hanashimasu.", id: "Mengobrol dengan teman. (dua arah)", side: "l" },
        { jp: "ともだちに でんわします。", rom: "Tomodachi ni denwa shimasu.", id: "Menelepon teman. (satu arah)", side: "r" },
        { jp: "せんせいに ききます。", rom: "Sensei ni kikimasu.", id: "Bertanya kepada guru.", side: "r" }
      ],
      mistakes: [
        ["パンに たまごを かいます。", "パンと たまごを かいます。", "Penghubung \"dan\" memakai と."],
        ["ともだちと プレゼントを あげます。(maksud: memberi ke teman)", "ともだちに プレゼントを あげます。", "Penerima pemberian memakai に."]
      ],
      quiz: [
        { q: "せんせい____ しつもんします。(bertanya kepada guru)", rom: "Sensei ____ shitsumon shimasu.", opts: ["と", "に"], ans: 1, why: "Guru adalah sasaran pertanyaan, jadi memakai に." },
        { q: "かぞく____ りょこうします。(bersama keluarga)", rom: "Kazoku ____ ryokou shimasu.", opts: ["と", "に"], ans: 0, why: "Keluarga ikut bepergian bersama, jadi memakai と." },
        { q: "パン____ たまごを かいます。", rom: "Pan ____ tamago o kaimasu.", opts: ["と", "に"], ans: 0, why: "Menyambung dua benda (\"dan\") memakai と." }
      ]
    }
  ];

  /* ===== PENJELASAN "FUNGSI" BAHASA GAMPANG =====
     gist = intinya satu kalimat | baby = penjelasan bahasa bayi | memo = cara ingat
     uses = [emoji, judul, contoh Jepang ({…} = partikel, ditandai merah), arti] */
  const EZ = {
    wa: {
      gist: "<b>は</b> itu seperti jari yang menunjuk: “nah, yang mau kita bicarakan ini lho…”",
      baby: "Bayangkan kamu mau bercerita. Sebelum cerita, kamu tunjuk dulu bendanya: “Ini topiknya!” Nah, <b>は</b> itulah jarinya. Setelah ditunjuk, baru kamu kasih tahu isinya.",
      uses: [
        ["👆", "Menunjuk topik", "これ{は} ほんです。", "Ini (topiknya) adalah buku."],
        ["🏷️", "Perkenalan dan penjelasan", "わたし{は} アリです。", "Saya (topiknya) bernama Ari."],
        ["⚖️", "Membandingkan dua hal", "コーヒー{は} のみますが、おちゃは のみません。", "Kalau kopi, saya minum. Kalau teh, tidak."]
      ],
      memo: "Ditulis <b>は</b> tapi dibaca “<b>wa</b>”, bukan “ha”."
    },
    ga: {
      gist: "<b>が</b> itu seperti lampu sorot: “nah, <b>DIA</b> yang melakukannya!”",
      baby: "Kalau は menunjuk topik, <b>が</b> menyorot pelakunya. Dipakai saat ada hal baru yang muncul, atau saat kamu mau bilang “yang ini, bukan yang lain”.",
      uses: [
        ["🔦", "Menyorot pelaku", "だれ{が} きましたか。", "Siapa yang datang?"],
        ["✨", "Hal baru yang baru terlihat", "ねこ{が} います。", "Oh, ada kucing!"],
        ["❤️", "Suka, bisa, dan punya", "ケーキ{が} すきです。", "Saya suka kue."]
      ],
      memo: "Kalau ditanya “<b>siapa / apa yang</b> ...?”, jawabannya pakai <b>が</b>."
    },
    o: {
      gist: "<b>を</b> itu seperti panah ke benda: “nih, yang kena aksinya”.",
      baby: "Setiap kata kerja punya “korban”: yang diminum, dimakan, atau ditonton. <b>を</b> ditaruh persis di belakang korban itu, supaya jelas siapa yang kena aksi.",
      uses: [
        ["🥤", "Benda yang dikenai aksi", "みず{を} のみます。", "Saya minum air."],
        ["📺", "Hal yang dilakukan", "えいが{を} みます。", "Saya menonton film."],
        ["🚶", "Tempat yang dilewati", "こうえん{を} さんぽします。", "Saya jalan-jalan di taman."]
      ],
      memo: "Ditulis <b>を</b> tapi dibaca “<b>o</b>”. Biasanya tepat sebelum kata kerja."
    },
    ni: {
      gist: "<b>に</b> itu seperti pin di peta: “tepat di titik ini”.",
      baby: "<b>に</b> menancapkan pin. Pin di jam tertentu, pin di tempat tujuan, atau pin di tempat sesuatu berada. Intinya satu titik yang pasti.",
      uses: [
        ["⏰", "Waktu yang pas", "しちじ{に} おきます。", "Bangun pada jam tujuh."],
        ["📍", "Tujuan", "がっこう{に} いきます。", "Pergi ke sekolah."],
        ["🏠", "Tempat sesuatu berada", "つくえの うえ{に} ほんが あります。", "Ada buku di atas meja."],
        ["🎁", "Penerima", "ともだち{に} あげます。", "Memberi kepada teman."]
      ],
      memo: "Ada <b>titik yang pasti</b> (jam, tujuan, tempat ada) → <b>に</b>."
    },
    de: {
      gist: "<b>で</b> itu seperti panggung: “di sinilah aksinya terjadi!”",
      baby: "Kalau に itu tempat benda duduk diam, <b>で</b> itu tempat orang beraksi. Belajar, makan, bermain, semuanya terjadi di panggung <b>で</b>. Alat yang dipakai juga ikut pakai <b>で</b>.",
      uses: [
        ["🎪", "Tempat kegiatan", "としょかん{で} べんきょうします。", "Belajar di perpustakaan."],
        ["🚌", "Kendaraan atau alat", "バス{で} いきます。", "Pergi naik bus."],
        ["🥢", "Cara", "はし{で} たべます。", "Makan dengan sumpit."]
      ],
      memo: "Ada <b>kegiatan</b> → <b>で</b>. Cuma “ada / berada” → <b>に</b>."
    },
    to: {
      gist: "<b>と</b> itu seperti lem: “tempelkan dua hal jadi satu”.",
      baby: "<b>と</b> bisa menempelkan dua benda (roti <b>dan</b> telur), atau menempelkan kamu dengan temanmu (pergi <b>bersama</b> teman). Intinya: ada yang ikut.",
      uses: [
        ["🍞", "Dan (daftar lengkap)", "パン{と} たまごを かいます。", "Beli roti dan telur."],
        ["👫", "Bersama seseorang", "ともだち{と} えいがを みます。", "Nonton film bersama teman."],
        ["💬", "Lawan bicara", "せんせい{と} はなします。", "Bicara dengan guru."]
      ],
      memo: "Ada yang <b>ikut melakukan</b> aksi bersamamu → <b>と</b>."
    },
    kara: {
      gist: "<b>から</b> itu seperti garis start: “mulai dari sini!”",
      baby: "<b>から</b> adalah garis start. Bisa jam mulai, tempat asal, atau penyebab. Kalau ditaruh di belakang kalimat, artinya “karena itu, makanya…”.",
      uses: [
        ["🏁", "Mulai dari (waktu)", "くじ{から} はじまります。", "Mulai dari jam sembilan."],
        ["🌏", "Asal", "インドネシア{から} きました。", "Datang dari Indonesia."],
        ["💡", "Alasan", "さむいです{から}、コートを きます。", "Karena dingin, saya pakai mantel."]
      ],
      memo: "<b>から</b> = garis <b>start</b>, <b>まで</b> = garis <b>finis</b>."
    },
    made: {
      gist: "<b>まで</b> itu seperti garis finis: “berhenti sampai di sini”.",
      baby: "<b>まで</b> adalah garis finis. Kegiatan jalan terus sampai ketemu garis itu, lalu berhenti.",
      uses: [
        ["⏳", "Batas waktu", "ごじ{まで} はたらきます。", "Bekerja sampai jam lima."],
        ["📏", "Batas tempat", "えき{まで} あるきます。", "Berjalan sampai stasiun."],
        ["🚨", "Paling lambat (まで + に)", "ごじ{まで}に きてください。", "Datanglah paling lambat jam lima."]
      ],
      memo: "Pasangannya <b>から</b>: <b>A から B まで</b> = dari A sampai B."
    },
    yori: {
      gist: "<b>より</b> itu seperti timbangan: “yang ini kalah dari itu”.",
      baby: "Kalau membandingkan dua benda, <b>より</b> ditempel di benda yang <b>kalah</b>. Contoh “バス<b>より</b>” artinya “daripada bus”. Habis itu kamu sebut siapa yang menang: lebih cepat, lebih mahal, dan seterusnya.",
      uses: [
        ["⚖️", "Lebih … daripada …", "でんしゃは バス{より} はやいです。", "Kereta lebih cepat daripada bus."],
        ["🌡️", "Membandingkan keadaan", "きょうは きのう{より} さむいです。", "Hari ini lebih dingin daripada kemarin."]
      ],
      memo: "<b>より</b> menempel di pihak yang <b>kalah</b>."
    },
    e: {
      gist: "<b>へ</b> itu seperti tanda panah di jalan: “menuju ke sana”.",
      baby: "<b>へ</b> menunjukkan arah mana kamu bergerak. Mirip に, tapi <b>へ</b> lebih menekankan arahnya, bukan titik pastinya.",
      uses: [
        ["➡️", "Pergi menuju", "にほん{へ} いきます。", "Pergi ke Jepang."],
        ["🏡", "Pulang menuju", "うち{へ} かえります。", "Pulang ke rumah."],
        ["🚪", "Datang menuju", "ここ{へ} きてください。", "Tolong datang ke sini."]
      ],
      memo: "Ditulis <b>へ</b> (he) tapi dibaca “<b>e</b>”. Hanya untuk kata kerja gerak."
    },
    no: {
      gist: "<b>の</b> itu seperti tali pengikat: “ikat dua benda biar nyambung”.",
      baby: "<b>の</b> mengikat dua benda. Benda pertama menjelaskan benda kedua: punya siapa, soal apa, atau dari mana. Hati-hati, urutannya terbalik dari bahasa Indonesia.",
      uses: [
        ["👜", "Punya siapa", "わたし{の} かばんです。", "Tas saya."],
        ["📘", "Soal apa atau jenis apa", "にほんご{の} ほんです。", "Buku bahasa Jepang."],
        ["🌏", "Berasal dari mana", "インドネシア{の} たべものです。", "Makanan Indonesia."]
      ],
      memo: "Urutannya <b>pemilik dulu, benda kemudian</b>: わたし<b>の</b>ほん."
    },
    mo: {
      gist: "<b>も</b> itu seperti kata “<b>aku juga!</b>”",
      baby: "<b>も</b> adalah cara cepat bilang “juga”. Tinggal tukar は, が, atau を dengan <b>も</b>, dan kalimatmu langsung berarti “juga”.",
      uses: [
        ["🙋", "Juga", "わたし{も} がくせいです。", "Saya juga pelajar."],
        ["🤝", "A maupun B", "ねこ{も} いぬ{も} すきです。", "Suka kucing maupun anjing."],
        ["🙅", "Juga tidak", "コーヒー{も} のみません。", "Kopi pun tidak saya minum."]
      ],
      memo: "<b>も</b> <b>menggantikan</b> は / が / を, jangan ditumpuk."
    }
  };
  PARTICLES.forEach(function (p) {
    if (EZ[p.id]) Object.assign(p, EZ[p.id]);
  });

  /* ===== ROMAJI & ARTI untuk "Kesalahan umum" (Laboratorium) =====
     [romaji kalimat salah, romaji kalimat benar, arti kalimat benar] — urut sama dengan mistakes tiap lab */
  const MIS_EXTRA = {
    "wa-ga": [
      ["Dare wa kimashita ka.", "Dare ga kimashita ka.", "Siapa yang datang?"],
      ["Neko wa imasu.", "Neko ga imasu.", "Ada kucing."]
    ],
    "ni-de": [
      ["Toshokan ni benkyou shimasu.", "Toshokan de benkyou shimasu.", "Belajar di perpustakaan."],
      ["Basu ni ikimasu.", "Basu de ikimasu.", "Pergi naik bus."]
    ],
    "ni-e": [
      ["Shichiji e okimasu.", "Shichiji ni okimasu.", "Bangun jam tujuh."],
      ["Tsukue no ue e hon ga arimasu.", "Tsukue no ue ni hon ga arimasu.", "Ada buku di atas meja."]
    ],
    "kara-made": [
      ["Goji kara hatarakimasu.", "Goji made hatarakimasu.", "Bekerja sampai jam lima."],
      ["Samui desu made, kooto o kimasu.", "Samui desu kara, kooto o kimasu.", "Karena dingin, saya pakai mantel."]
    ],
    "wa-mo": [
      ["Watashi wa mo gakusei desu.", "Watashi mo gakusei desu.", "Saya juga pelajar."],
      ["A: Watashi wa gakusei desu. B: Watashi wa gakusei desu.", "B: Watashi mo gakusei desu.", "B: Saya juga pelajar."]
    ],
    "to-ni": [
      ["Pan ni tamago o kaimasu.", "Pan to tamago o kaimasu.", "Membeli roti dan telur."],
      ["Tomodachi to purezento o agemasu.", "Tomodachi ni purezento o agemasu.", "Memberi hadiah kepada teman."]
    ]
  };
  LABS.forEach(function (lab) {
    const ex = MIS_EXTRA[lab.id];
    if (!ex) return;
    lab.mistakes.forEach(function (m, i) {
      if (ex[i]) {
        m[3] = ex[i][0];
        m[4] = ex[i][1];
        m[5] = ex[i][2];
      }
    });
  });

  window.HANA_PARTIKEL = { PARTICLES: PARTICLES, LABS: LABS };
})();
