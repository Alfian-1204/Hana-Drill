/* Hana Drill — data Lesson 1
   Isi: kosakata (V), materi (M), pola kalimat, kaiwa, dan soal tambahan.
   Untuk menambah lesson baru, salin file ini jadi lesson2.js lalu ganti nomor & isinya. */
window.HANA=window.HANA||{V:{},M:{},PATTERNS:{},KAIWA:{},EXTRA:{}};

/* kosakata (kotoba): [Jepang, kana, Indonesia] */
HANA.V[1]=[
["名刺","めいし","Kartu nama"],
["握手","あくしゅ","Jabat tangan"],
["私","わたし","Saya"],
["名前","なまえ","Nama"],
["はじめまして","はじめまして","Perkenalkan"],
["すみません","すみません","Maaf / Permisi"],
["あのう","あのう","Anu / pembuka halus"],
["よろしくおねがいします","よろしくおねがいします","Mohon bantuannya"],
["こちらこそ","こちらこそ","Saya juga / sama-sama"],
["こちらこそよろしくおねがいします","こちらこそよろしくおねがいします","Mohon bantuannya juga"],
["日本","にほん","Jepang"],
["教師","きょうし","Guru"],
["会社員","かいしゃいん","Pegawai perusahaan"],
["社員","しゃいん","Karyawan"],
["～さん","～さん","Sapaan Pak / Bu / Tuan / Nyonya"],
["そうですか","そうですか","Oh begitu"],
["お仕事","おしごと","Pekerjaan"],
["学生","がくせい","Pelajar"],
["先生","せんせい","Guru"],
["～月","～がつ","Bulan"],
["～日","～にち／か","Hari / tanggal"],
["いつ","いつ","Kapan"],
["はい","はい","Ya"],
["いいえ","いいえ","Tidak"],
["高校","こうこう","SMA"],
["大学","だいがく","Universitas"],
["日本語学校","にほんごがっこう","Sekolah bahasa Jepang"],
["～歳","～さい","Tahun usia"],
["誕生日","たんじょうび","Hari ulang tahun"],
["趣味","しゅみ","Hobi"],
["スポーツ","スポーツ","Olahraga"],
["サッカー","サッカー","Sepak bola"],
["テニス","テニス","Tenis"],
["水泳","すいえい","Renang"],
["映画","えいが","Film"],
["音楽","おんがく","Musik"],
["読書","どくしょ","Membaca"],
["旅行","りょこう","Jalan-jalan / traveling"],
["料理","りょうり","Memasak"],
["何","なん／なに","Apa"]
];

/* materi */
HANA.M[1]={
"focus":"Perkenalan diri, asal negara, pekerjaan, status, afiliasi, usia, ulang tahun, dan hobi.",
"emoji":"🌸",
"desc":"Materi 1–7, 9, dan 10 · Perkenalan serta informasi diri.",
"items":[
["1 · Perkenalan diri","わたしはアルフィアンです。","Saya Alfian.","わたしは + nama + です digunakan untuk memperkenalkan diri secara sopan."],
["2 · Asal negara","インドネシアじんです。","Saya orang Indonesia.","Nama negara + じん + です menyatakan kewarganegaraan."],
["3 · Pekerjaan","おしごとはなんですか。","Apa pekerjaan Anda?","おしごとはなんですか digunakan untuk menanyakan pekerjaan."],
["4 · Positif dan negatif","わたしはがくせいじゃありません。","Saya bukan pelajar.","Kata benda + じゃありません membentuk pernyataan negatif sopan."],
["5 · Afiliasi dengan の","わたしはにほんごがっこうのがくせいです。","Saya murid sekolah bahasa Jepang.","の menghubungkan institusi dengan status atau afiliasi."],
["6 · Menanyakan usia","アルフィアンさんはなんさいですか。","Alfian, berapa usia Anda?","なんさい digunakan untuk menanyakan usia; jawaban memakai angka usia + さい + です."],
["7 · Ulang tahun","たんじょうびはじゅうにがつようかです。","Ulang tahun saya tanggal 8 bulan 12.","Jawaban menyebutkan bulan terlebih dahulu lalu tanggal."],
["9 · Hobi","しゅみはりょこうです。","Hobi saya jalan-jalan.","しゅみはなんですか menanyakan hobi; jawaban memakai しゅみは + hobi + です."],
["10 · Dua hobi dan juga","しゅみはりょこうとえいがです。","Hobi saya jalan-jalan dan menonton film.","と menghubungkan dua hobi; も berarti juga."]
]
};

/* pola kalimat */
HANA.PATTERNS["1"]=[
["わたし ＿＿ アルフィアン です。",["は"],"は menandai topik atau hal yang sedang dibicarakan。"],
["インドネシア ＿＿ です。",["じん"],"じん ditambahkan pada nama negara untuk menyatakan kewarganegaraan。"],
["わたしは にほんごがっこう ＿＿ がくせいです。",["の"],"の menghubungkan nama institusi dengan status atau afiliasi。"],
["わたしは がくせい ＿＿ ありません。",["じゃ"],"じゃありません membentuk pernyataan negatif sopan。"],
["しゅみは りょこう ＿＿ えいがです。",["と"],"と menghubungkan dua kata benda."]
];

/* kaiwa */
HANA.KAIWA["1"]=[
["A: はじめまして。わたしはパクです。よろしくおねがいします。\nB: ＿＿。わたしはカルロスです。",["こちらこそ"],"こちらこそ digunakan untuk membalas ungkapan よろしくおねがいします。"],
["A: おしごとはなんですか。\nB: わたしは ＿＿ です。",["きょうし","せんせい"],"きょうし dan せんせい sama-sama dapat menyatakan guru sesuai kosakata lesson。"],
["A: おなまえはなんですか。\nB: わたしは ＿＿ です。",["アルフィアン"],"Pola perkenalan nama menggunakan わたしは + nama + です。"]
];

/* soal tambahan */
HANA.EXTRA["1"]={
"items":{
"1 · Perkenalan diri":[
["わたしはカルロスです。","Saya Carlos.","わたしは + nama + です dipakai untuk memperkenalkan diri secara sopan."],
["はじめまして。わたしはワンです。","Perkenalkan. Saya Wan.","はじめまして dipakai saat pertama kali bertemu, lalu dilanjutkan dengan わたしは + nama + です。"],
["はじめまして。わたしはダニエルです。よろしくおねがいします。","Perkenalkan. Saya Daniel. Mohon bantuannya.","Perkenalan ditutup dengan よろしくおねがいします (mohon bantuannya)."],
["おなまえはなんですか。","Siapa nama Anda?","おなまえ adalah bentuk sopan dari なまえ (nama); なんですか menanyakan \"apa\".",["Apa nama Anda?","Siapa namamu?"]]
],
"2 · Asal negara":[
["ワンさんはにほんじんですか。","Apakah Wan orang Jepang?","Kalimat + か membentuk pertanyaan sopan; ～さん dipakai setelah nama orang lain."],
["はい、にほんじんです。","Ya, saya orang Jepang.","はい berarti \"ya\"; negara + じん + です menyatakan kewarganegaraan."],
["いいえ、インドネシアじんです。","Tidak, saya orang Indonesia.","いいえ berarti \"tidak\"; lalu sebutkan kewarganegaraan yang benar."]
],
"3 · Pekerjaan":[
["わたしはかいしゃいんです。","Saya pegawai perusahaan.","わたしは + pekerjaan + です menyatakan pekerjaan. かいしゃいん = pegawai perusahaan.",["Saya karyawan perusahaan."]],
["わたしはきょうしです。","Saya guru.","わたしは + pekerjaan + です menyatakan pekerjaan. きょうし = guru.",["Saya seorang guru."]],
["ダニエルさんはしゃいんです。","Daniel adalah karyawan.","Nama + さんは + pekerjaan + です menyatakan pekerjaan orang lain. しゃいん = karyawan.",["Daniel karyawan."]]
],
"4 · Positif dan negatif":[
["わたしはきょうしじゃありません。","Saya bukan guru.","Kata benda + じゃありません membentuk pernyataan negatif sopan."],
["ワンさんはかいしゃいんじゃありません。","Wan bukan pegawai perusahaan.","Kata benda + じゃありません membentuk pernyataan negatif sopan."],
["ダニエルさんはにほんじんじゃありません。","Daniel bukan orang Jepang.","Kata benda + じゃありません membentuk pernyataan negatif sopan."]
],
"5 · Afiliasi dengan の":[
["わたしはだいがくのがくせいです。","Saya pelajar universitas.","の menghubungkan institusi (だいがく) dengan status (がくせい).",["Saya mahasiswa.","Saya mahasiswa universitas."]],
["わたしはこうこうのがくせいです。","Saya pelajar SMA.","の menghubungkan institusi (こうこう = SMA) dengan status (がくせい).",["Saya siswa SMA."]],
["わたしはにほんごがっこうのせんせいです。","Saya guru sekolah bahasa Jepang.","の menghubungkan institusi dengan pekerjaan atau status. せんせい = guru."]
],
"6 · Menanyakan usia":[
["ワンさんはなんさいですか。","Wan, berapa usia Anda?","なんさい digunakan untuk menanyakan usia.",["Wan, berapa umur Anda?"]],
["ダニエルさんはなんさいですか。","Daniel, berapa usia Anda?","なんさい digunakan untuk menanyakan usia.",["Daniel, berapa umur Anda?"]],
["わたしはにじゅうごさいです。","Saya 25 tahun.","Jawaban usia memakai angka + さい + です. にじゅうご = 25.",["Saya berusia 25 tahun.","Usia saya 25 tahun.","Umur saya 25 tahun."]],
["ワンさんはにじゅうさんさいです。","Wan berusia 23 tahun.","Usia orang lain: nama + さんは + angka + さい + です. にじゅうさん = 23.",["Wan 23 tahun.","Usia Wan 23 tahun."]]
],
"7 · Ulang tahun":[
["たんじょうびはいつですか。","Kapan ulang tahun Anda?","いつ = kapan. Jawaban menyebut bulan lebih dulu lalu tanggal.",["Kapan hari ulang tahun Anda?","Kapan ulang tahunmu?"]],
["たんじょうびはごがつここのかです。","Ulang tahun saya tanggal 9 bulan 5.","Bulan lebih dulu (ごがつ = bulan 5), lalu tanggal (ここのか = tanggal 9)."],
["たんじょうびはさんがつよっかです。","Ulang tahun saya tanggal 4 bulan 3.","Bulan lebih dulu (さんがつ = bulan 3), lalu tanggal (よっか = tanggal 4)."],
["たんじょうびはくがついつかです。","Ulang tahun saya tanggal 5 bulan 9.","Bulan lebih dulu (くがつ = bulan 9), lalu tanggal (いつか = tanggal 5)."]
],
"9 · Hobi":[
["しゅみはえいがです。","Hobi saya film.","しゅみは + hobi + です menyatakan hobi. えいが = film.",["Hobi saya menonton film."]],
["しゅみはサッカーです。","Hobi saya sepak bola.","しゅみは + hobi + です menyatakan hobi. サッカー = sepak bola."],
["しゅみはすいえいです。","Hobi saya renang.","しゅみは + hobi + です menyatakan hobi. すいえい = renang."],
["しゅみはなんですか。","Apa hobi Anda?","しゅみはなんですか digunakan untuk menanyakan hobi.",["Apa hobimu?"]]
],
"10 · Dua hobi":[
["しゅみはえいがとどくしょです。","Hobi saya film dan membaca.","と menghubungkan dua hobi."],
["しゅみはすいえいとサッカーです。","Hobi saya renang dan sepak bola.","と menghubungkan dua hobi."],
["しゅみはりょこうとおんがくです。","Hobi saya jalan-jalan dan musik.","と menghubungkan dua hobi."],
["ワンさんもがくせいです。","Wan juga pelajar.","も menggantikan は dan berarti \"juga\"."]
]
},
"pola":[
["おしごと ＿＿ なんですか。",["は"],"は menandai topik; おしごとはなんですか menanyakan pekerjaan."],
["わたしは にほん ＿＿ です。",["じん"],"じん ditambahkan pada nama negara untuk menyatakan kewarganegaraan."],
["わたしは だいがく ＿＿ がくせいです。",["の"],"の menghubungkan institusi dengan status atau afiliasi."],
["ワンさんは かいしゃいん ＿＿ ありません。",["じゃ"],"じゃありません membentuk pernyataan negatif sopan."],
["しゅみは すいえい ＿＿ サッカーです。",["と"],"と menghubungkan dua kata benda."],
["わたしはがくせいです。ワンさん ＿＿ がくせいです。 (juga)",["も"],"も berarti \"juga\" dan menggantikan は."],
["アルフィアンさんは なんさい ＿＿ か。",["です"],"です melengkapi pertanyaan sopan tentang usia: なんさいですか。"]
],
"kaiwa":[
["A: ワンさんはにほんじんですか。\nB: ＿＿、わたしはインドネシアじんです。",["いいえ"],"いいえ dipakai untuk menjawab \"tidak\", lalu sebutkan kewarganegaraan yang benar."],
["A: アルフィアンさんはがくせいですか。\nB: はい、わたしは ＿＿ です。",["がくせい"],"Pertanyaan ya/tidak dijawab dengan はい + kalimat lengkap."],
["A: しゅみはなんですか。\nB: しゅみは ＿＿ です。 (jalan-jalan)",["りょこう"],"りょこう = jalan-jalan / traveling."],
["A: たんじょうびはいつですか。\nB: たんじょうびは ＿＿ です。 (tanggal 4 bulan 3)",["さんがつよっか"],"Sebut bulan lebih dulu (さんがつ), lalu tanggal (よっか)."]
]
};
