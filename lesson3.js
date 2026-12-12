/* Hana Drill — data Lesson 3
   Isi: kosakata (V), materi (M), pola kalimat, kaiwa, dan soal tambahan.
   Untuk menambah lesson baru, salin file ini jadi lesson4.js lalu ganti nomor & isinya. */
window.HANA=window.HANA||{V:{},M:{},PATTERNS:{},KAIWA:{},EXTRA:{}};

/* kosakata (kotoba): [Jepang, kana, Indonesia] */
HANA.V[3]=[
["今","いま","Sekarang"],
["～時","～じ","Jam"],
["～分","～ふん／ぷん","Menit"],
["～時半","～じはん","Setengah jam"],
["1時間半","いちじかんはん","Satu jam setengah"],
["午前","ごぜん","AM"],
["午後","ごご","PM"],
["昼","ひる","Siang"],
["銀行","ぎんこう","Bank"],
["体育館","たいいくかん","Gymnasium"],
["図書館","としょかん","Perpustakaan"],
["病院","びょういん","Rumah sakit"],
["時間","じかん","Waktu"],
["郵便局","ゆうびんきょく","Kantor pos"],
["授業","じゅぎょう","Kelas / pelajaran"],
["テスト","テスト","Ujian"],
["休み","やすみ","Libur"],
["スケジュール","スケジュール","Jadwal"],
["パーティー","パーティー","Pesta"],
["留学生","りゅうがくせい","Pelajar asing"],
["1年","いちねん","Satu tahun"],
["何","なん／なに","Apa"],
["飲みます","のみます","Minum"],
["食べます","たべます","Makan"],
["します","します","Melakukan"],
["見ます","みます","Melihat"],
["アルバイト","アルバイト","Kerja paruh waktu"],
["スキー","スキー","Ski"],
["バーベキュー","バーベキュー","Barbekyu"],
["花火","はなび","Kembang api"],
["お花見","おはなみ","Melihat bunga sakura / hanami"],
["お祭り","おまつり","Festival"],
["お酒","おさけ","Sake / alkohol"],
["お寿司","おすし","Sushi"],
["いいですね","いいですね","Bagus ya"],
["ホームステイ","ホームステイ","Homestay"],
["海","うみ","Laut"],
["公園","こうえん","Taman"],
["バス","バス","Bus"],
["富士山","ふじさん","Gunung Fuji"],
["帰ります","かえります","Pulang"],
["行きます","いきます","Pergi"],
["毎朝","まいあさ","Setiap pagi"],
["毎晩","まいばん","Setiap malam"],
["朝ごはん","あさごはん","Sarapan"],
["昼ごはん","ひるごはん","Makan siang"],
["コンビニ","コンビニ","Minimarket"],
["牛乳","ぎゅうにゅう","Susu sapi"],
["サラダ","サラダ","Salad"],
["新聞","しんぶん","Koran"],
["インターネット","インターネット","Internet"],
["読みます","よみます","Membaca"],
["勉強します","べんきょうします","Belajar"],
["聞きます","ききます","Mendengar"],
["CD","シーディー","CD"],
["卵","たまご","Telur"],
["春","はる","Musim semi"],
["夏","なつ","Musim panas"],
["秋","あき","Musim gugur"],
["冬","ふゆ","Musim dingin"],
["ゴールデンウィーク","ゴールデンウィーク","Golden Week"],
["夏休み","なつやすみ","Libur musim panas"],
["スキーをします","スキーをします","Bermain ski"],
["北海道","ほっかいどう","Hokkaido"],
["桜","さくら","Sakura"],
["お弁当","おべんとう","Bekal"],
["朝","あさ","Pagi"],
["夜","よる","Malam"],
["毎日","まいにち","Setiap hari"],
["何も","なにも","Tidak ... apa pun"],
["うち","うち","Rumah"],
["果物","くだもの","Buah"],
["チーズ","チーズ","Keju"],
["買います","かいます","Membeli"],
["寝ます","ねます","Tidur"],
["会社","かいしゃ","Kantor / perusahaan"],
["学校","がっこう","Sekolah"],
["起きます","おきます","Bangun"],
["来ます","きます","Datang"],
["テレビ","テレビ","Televisi"],
["DVD","ディーブイディー","DVD"],
["働きます","はたらきます","Bekerja"],
["どこへも","どこへも","Tidak ke mana-mana"],
["から","から","Dari"],
["まで","まで","Sampai"],
["なんじ","なんじ","Jam berapa"],
["なんの","なんの","Jenis apa / dari apa"],
["料理","りょうり","Masakan"],
["豚肉","ぶたにく","Daging babi"],
["英語","えいご","Bahasa Inggris"],
["ポーク","ポーク","Pork"],
["どこの","どこの","Dari mana"],
["ビール","ビール","Bir"],
["アメリカ","アメリカ","Amerika"],
["や","や","Dan (beberapa contoh)"],
["など","など","Dan lain-lain"]
];

/* materi */
HANA.M[3]={
"focus":"Menanyakan waktu, jadwal, kegiatan, tujuan pergi, rutinitas, waktu kegiatan, durasi, dan tidak pergi ke mana-mana.",
"emoji":"⏰",
"desc":"Materi 1–6 dan 8–12 · Waktu dan kegiatan sehari-hari.",
"items":[
["1 · Menanyakan jam","いま、くじです。","Sekarang jam 9.","Jawaban jam: angka + じ + です. くじ = jam 9."],
["2 · Jam operasional","なんじからなんじまでですか。","Dari jam berapa sampai jam berapa?","から menunjukkan awal (dari), まで menunjukkan batas akhir (sampai)."],
["3 · Kegiatan dan acara","なにをしますか。","Melakukan apa?","なにをしますか menanyakan kegiatan. Pola jawaban: kata benda + を + kata kerja."],
["4 · Tujuan pergi","どこへいきますか。","Pergi ke mana?","Tempat + へ + kata kerja gerak menyatakan tujuan; へ dibaca e sebagai partikel."],
["5 · Kegiatan negatif","いいえ、かえりません。","Tidak, saya tidak pulang.","Kata kerja ～ます berubah menjadi ～ません untuk bentuk negatif sopan."],
["6 · Tempat melakukan kegiatan","ほっかいどうでスキーをします。","Bermain ski di Hokkaido.","Tempat + で + aktivitas menunjukkan lokasi kegiatan; へ menunjukkan tujuan pergi."],
["8 · Rutinitas","まいにち、あさごはんをたべますか。","Apakah setiap hari makan sarapan?","Keterangan frekuensi seperti まいにち, まいあさ, まいばん menerangkan rutinitas."],
["9 · Beberapa benda dan tidak apa pun","パンやたまごなどをたべます。","Makan roti, telur, dan lainnya.","N1 や N2 など menyebut beberapa contoh benda; なにも + kata kerja negatif berarti tidak melakukan apa pun."],
["10 · Waktu kegiatan","まいにち8じはんにおきます。","Setiap hari bangun pukul 8.30.","Waktu spesifik + に + kata kerja menunjukkan kapan kegiatan dilakukan."],
["11 · Durasi kegiatan","くじからじゅうにじまでべんきょうします。","Belajar dari jam 9 sampai jam 12.","Waktu mulai + から + waktu selesai + まで + kata kerja."],
["12 · Tidak pergi ke mana-mana","どこへもいきません。","Tidak pergi ke mana-mana.","どこへも + kata kerja negatif menyatakan tidak pergi ke mana-mana."]
]
};

/* pola kalimat */
HANA.PATTERNS["3"]=[
["いま、なんじ ＿＿ か。",["です"],"です melengkapi pertanyaan sopan tentang waktu。"],
["なんじ ＿＿ なんじまでですか。",["から"],"から menunjukkan waktu awal atau 'dari'。"],
["どこ ＿＿ いきますか。",["へ"],"へ menandai arah atau tujuan pergi dan dibaca 'e'。"],
["ほっかいどう ＿＿ スキーをします。",["で"],"で menunjukkan tempat berlangsungnya aktivitas。"],
["まいにち8じはん ＿＿ おきます。",["に"],"に menandai waktu spesifik suatu kegiatan。"],
["どこへも ＿＿ ません。",["いき"],"Bentuk negatif sopan dari いきます adalah いきません。"]
];

/* kaiwa */
HANA.KAIWA["3"]=[
["A: いま、なんじですか。\nB: くじ ＿＿。",["です"],"Jawaban waktu menggunakan bilangan jam + じ + です。"],
["A: あさごはんをたべますか。\nB: はい、あさごはんを ＿＿。",["たべます"],"たべます adalah bentuk sopan kata kerja 'makan'。"],
["A: どこへいきますか。\nB: ぎんこう ＿＿ いきます。",["へ"],"へ menandai arah atau tujuan pergi。"]
];

/* soal tambahan */
HANA.EXTRA["3"]={
"items":{
"1 · Menanyakan jam":[
["いま、くじです。","Sekarang jam 9.","Jawaban jam: angka + じ + です. くじ = jam 9.",["Sekarang pukul 9."]],
["いま、じゅうにじはんです。","Sekarang jam 12.30.","～じはん = setengah jam; じゅうにじはん = jam 12.30.",["Sekarang pukul 12.30."]],
["いま、ごごさんじです。","Sekarang jam 3 PM.","ごご = PM (siang/sore); さんじ = jam 3.",["Sekarang jam 3 sore.","Sekarang pukul 3 sore.","Sekarang pukul 3 PM."]],
["いま、ごぜんろくじです。","Sekarang jam 6 AM.","ごぜん = AM (pagi); ろくじ = jam 6.",["Sekarang jam 6 pagi.","Sekarang pukul 6 pagi.","Sekarang pukul 6 AM."]]
],
"2 · Jam operasional":[
["としょかんはなんじからなんじまでですか。","Perpustakaan dari jam berapa sampai jam berapa?","から menunjukkan awal (dari), まで menunjukkan batas akhir (sampai)."],
["ぎんこうはくじからごじまでです。","Bank dari jam 9 sampai jam 5.","Waktu mulai + から + waktu selesai + まで + です."],
["ゆうびんきょくはくじからよじまでです。","Kantor pos dari jam 9 sampai jam 4.","Waktu mulai + から + waktu selesai + まで + です. よじ = jam 4."],
["たいいくかんはなんじまでですか。","Gymnasium sampai jam berapa?","まで menunjukkan batas akhir (sampai); なんじまで = sampai jam berapa."]
],
"3 · Kegiatan dan acara":[
["まいあさ、なにをしますか。","Setiap pagi melakukan apa?","なにをしますか menanyakan kegiatan. まいあさ = setiap pagi."],
["まいばん、なにをしますか。","Setiap malam melakukan apa?","なにをしますか menanyakan kegiatan. まいばん = setiap malam."],
["テレビをみます。","Menonton televisi.","Kata benda + を + kata kerja. みます = melihat/menonton.",["Melihat televisi.","Saya menonton televisi.","Saya melihat televisi."]],
["しんぶんをよみます。","Membaca koran.","Kata benda + を + kata kerja. よみます = membaca.",["Saya membaca koran."]]
],
"4 · Tujuan pergi":[
["ぎんこうへいきます。","Pergi ke bank.","Tempat + へ + kata kerja gerak menyatakan tujuan; へ dibaca \"e\".",["Saya pergi ke bank."]],
["としょかんへいきます。","Pergi ke perpustakaan.","Tempat + へ + kata kerja gerak menyatakan tujuan; へ dibaca \"e\".",["Saya pergi ke perpustakaan."]],
["うみへいきます。","Pergi ke laut.","Tempat + へ + kata kerja gerak menyatakan tujuan; へ dibaca \"e\".",["Saya pergi ke laut."]],
["コンビニへいきますか。","Apakah pergi ke minimarket?","Kalimat + か membentuk pertanyaan; へ menandai tujuan."]
],
"5 · Kegiatan negatif":[
["いいえ、いきません。","Tidak, saya tidak pergi.","Kata kerja ～ます berubah menjadi ～ません untuk bentuk negatif sopan."],
["いいえ、たべません。","Tidak, saya tidak makan.","Kata kerja ～ます berubah menjadi ～ません untuk bentuk negatif sopan."],
["いいえ、のみません。","Tidak, saya tidak minum.","Kata kerja ～ます berubah menjadi ～ません untuk bentuk negatif sopan."],
["いいえ、よみません。","Tidak, saya tidak membaca.","Kata kerja ～ます berubah menjadi ～ません untuk bentuk negatif sopan."]
],
"6 · Tempat melakukan kegiatan":[
["こうえんでバーベキューをします。","Melakukan barbekyu di taman.","Tempat + で + aktivitas menunjukkan lokasi kegiatan.",["Barbekyu di taman.","Berbarbekyu di taman."]],
["うみではなびをします。","Bermain kembang api di laut.","Tempat + で + aktivitas menunjukkan lokasi kegiatan. はなびをします = bermain kembang api.",["Melakukan kembang api di laut."]],
["コンビニでアルバイトをします。","Kerja paruh waktu di minimarket.","Tempat + で + aktivitas menunjukkan lokasi kegiatan.",["Melakukan kerja paruh waktu di minimarket.","Saya kerja paruh waktu di minimarket."]],
["としょかんでべんきょうします。","Belajar di perpustakaan.","Tempat + で + aktivitas menunjukkan lokasi kegiatan.",["Saya belajar di perpustakaan."]]
],
"8 · Rutinitas":[
["まいあさ、しんぶんをよみますか。","Apakah setiap pagi membaca koran?","Keterangan frekuensi seperti まいにち, まいあさ, まいばん menerangkan rutinitas."],
["まいばん、テレビをみますか。","Apakah setiap malam menonton televisi?","Keterangan frekuensi seperti まいにち, まいあさ, まいばん menerangkan rutinitas.",["Apakah setiap malam melihat televisi?"]],
["まいあさ、ぎゅうにゅうをのみます。","Setiap pagi minum susu sapi.","Keterangan frekuensi + kata benda + を + kata kerja.",["Setiap pagi minum susu."]],
["まいばん、うちでべんきょうします。","Setiap malam belajar di rumah.","Keterangan frekuensi + tempat + で + kata kerja. うち = rumah."]
],
"9 · Beberapa benda dan tidak apa pun":[
["おすしやサラダなどをたべます。","Makan sushi, salad, dan lainnya.","N1 や N2 など menyebut beberapa contoh benda."],
["くだものやチーズなどをたべます。","Makan buah, keju, dan lainnya.","N1 や N2 など menyebut beberapa contoh benda."],
["しんぶんやほんなどをよみます。","Membaca koran, buku, dan lainnya.","N1 や N2 など menyebut beberapa contoh benda."],
["なにもたべません。","Tidak makan apa pun.","なにも + kata kerja negatif berarti tidak melakukan apa pun."],
["なにもしません。","Tidak melakukan apa pun.","なにも + kata kerja negatif berarti tidak melakukan apa pun."]
],
"10 · Waktu kegiatan":[
["まいあさ、ろくじにおきます。","Setiap pagi bangun pukul 6.","Waktu spesifik + に + kata kerja menunjukkan kapan kegiatan dilakukan.",["Setiap pagi bangun jam 6."]],
["まいばん、じゅうじにねます。","Setiap malam tidur pukul 10.","Waktu spesifik + に + kata kerja menunjukkan kapan kegiatan dilakukan.",["Setiap malam tidur jam 10."]],
["まいにち、しちじはんにあさごはんをたべます。","Setiap hari makan sarapan pukul 7.30.","Waktu spesifik + に + kata kerja menunjukkan kapan kegiatan dilakukan.",["Setiap hari makan sarapan jam 7.30.","Setiap hari sarapan pukul 7.30."]],
["まいにち、くじにがっこうへいきます。","Setiap hari pergi ke sekolah pukul 9.","Waktu に + tujuan へ + kata kerja gerak.",["Setiap hari pergi ke sekolah jam 9."]],
["まいにち、なんじにおきますか。","Setiap hari bangun pukul berapa?","なんじに menanyakan waktu suatu kegiatan.",["Setiap hari bangun jam berapa?"]]
],
"11 · Durasi kegiatan":[
["くじからごじまではたらきます。","Bekerja dari jam 9 sampai jam 5.","Waktu mulai + から + waktu selesai + まで + kata kerja. はたらきます = bekerja.",["Saya bekerja dari jam 9 sampai jam 5."]],
["しちじからくじまでべんきょうします。","Belajar dari jam 7 sampai jam 9.","Waktu mulai + から + waktu selesai + まで + kata kerja.",["Saya belajar dari jam 7 sampai jam 9."]],
["はちじからじゅうじまでアルバイトをします。","Kerja paruh waktu dari jam 8 sampai jam 10.","Waktu mulai + から + waktu selesai + まで + kata kerja."],
["なんじからなんじまではたらきますか。","Bekerja dari jam berapa sampai jam berapa?","なんじからなんじまで menanyakan rentang waktu kegiatan."]
],
"12 · Tidak pergi ke mana-mana":[
["なつやすみはどこへもいきません。","Libur musim panas tidak pergi ke mana-mana.","どこへも + kata kerja negatif menyatakan tidak pergi ke mana-mana."],
["ゴールデンウィークはどこへもいきません。","Golden Week tidak pergi ke mana-mana.","どこへも + kata kerja negatif menyatakan tidak pergi ke mana-mana."],
["いいえ、どこへもいきません。","Tidak, saya tidak pergi ke mana-mana.","どこへも + kata kerja negatif menyatakan tidak pergi ke mana-mana."]
]
},
"pola":[
["としょかん ＿＿ いきます。 (tujuan, dibaca e)",["へ"],"へ menandai arah atau tujuan pergi dan dibaca \"e\"."],
["こうえん ＿＿ バーベキューをします。",["で"],"で menunjukkan tempat berlangsungnya aktivitas."],
["まいあさ ろくじ ＿＿ おきます。",["に"],"に menandai waktu spesifik suatu kegiatan."],
["パン ＿＿ たまごなどをたべます。",["や"],"N1 や N2 など menyebut beberapa contoh benda."],
["くじ ＿＿ ごじまではたらきます。",["から"],"から menunjukkan waktu awal atau \"dari\"."],
["テレビ ＿＿ みます。",["を"],"を menandai objek kata kerja."],
["なに ＿＿ たべません。 (tidak ... apa pun)",["も"],"なにも + kata kerja negatif berarti tidak melakukan apa pun."],
["いいえ、のみ ＿＿。",["ません"],"Bentuk negatif sopan dari のみます adalah のみません。"]
],
"kaiwa":[
["A: まいあさ、なんじにおきますか。\nB: ろくじ ＿＿ おきます。",["に"],"に menandai waktu spesifik suatu kegiatan."],
["A: どこでべんきょうしますか。\nB: としょかん ＿＿ べんきょうします。",["で"],"で menunjukkan tempat melakukan kegiatan."],
["A: ゴールデンウィークはどこへいきますか。\nB: どこへも ＿＿。",["いきません"],"どこへも harus diikuti kata kerja negatif."],
["A: なんじからなんじまではたらきますか。\nB: くじ ＿＿ ごじまでです。",["から"],"から = dari; まで = sampai."],
["A: いま、なんじですか。\nB: じゅうにじ ＿＿ です。 (12.30)",["はん"],"はん = setengah; じゅうにじはん = jam 12.30."]
]
};
