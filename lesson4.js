/* Hana Drill — data Lesson 4
   Isi: kosakata (V), materi (M), pola kalimat, kaiwa, dan soal tambahan.
   Lengkap: Materi 1–9 dan 11–14 (sumber: materi4.js). */
window.HANA=window.HANA||{V:{},M:{},PATTERNS:{},KAIWA:{},EXTRA:{}};

/* kosakata (kotoba): [Jepang, kana, Indonesia] */
HANA.V[4]=[
/* video 1: arah & posisi */
["北","きた","Utara"],
["南","みなみ","Selatan"],
["東","ひがし","Timur"],
["西","にし","Barat"],
["真ん中","まんなか","Tengah"],
["国","くに","Negara"],
["場所","ばしょ","Letak / tempat"],
["どこ","どこ","Di mana"],
["どちら","どちら","Di mana / yang mana (sopan)"],
["そうですか","そうですか","Oh, begitu"],
/* video 2: waktu & durasi */
["どのくらい","どのくらい","Berapa lama"],
["～時間","～じかん","Jam (durasi)"],
["～分","～ふん／～ぷん","Menit"],
["くらい","くらい","Kira-kira / sekitar"],
/* video 3: transportasi */
["車","くるま","Mobil"],
["新幹線","しんかんせん","Kereta cepat / Shinkansen"],
["電車","でんしゃ","Kereta listrik / kereta api"],
["飛行機","ひこうき","Pesawat / pesawat terbang"],
["自転車","じてんしゃ","Sepeda"],
["バイク","バイク","Motor / sepeda motor"],
["駅","えき","Stasiun"],
["町","まち","Kota"],
["歩いて","あるいて","Dengan berjalan kaki / jalan kaki"],
/* video 4: tempat & karakteristik kota */
["お寺","おてら","Kuil Buddha"],
["ビル","ビル","Gedung"],
["川","かわ","Sungai"],
["人","ひと","Orang"],
["緑","みどり","Hijau / pepohonan / ruang hijau"],
["新しい","あたらしい","Baru"],
["古い","ふるい","Lama / tua"],
["大きい","おおきい","Besar"],
["小さい","ちいさい","Kecil"],
["高い","たかい","Tinggi / mahal"],
["低い","ひくい","Rendah / pendek"],
["多い","おおい","Banyak"],
["少ない","すくない","Sedikit (jumlah)"],
["しずか","しずか（な）","Tenang / sepi"],
["にぎやか","にぎやか（な）","Ramai"],
["きれい","きれい（な）","Indah / bersih / cantik"],
["山","やま","Gunung"],
/* video 5–7 */
["有名","ゆうめい（な）","Terkenal"],
["いい","いい","Bagus / baik"],
["教会","きょうかい","Gereja"],
["お城","おしろ","Istana / kastel"],
["神社","じんじゃ","Kuil Shinto"],
["所","ところ","Tempat"],
/* video 8–9 */
["温泉","おんせん","Pemandian air panas"],
["あります","あります","Ada"],
["そして","そして","Dan juga / selain itu"],
/* video 11: cuaca & musim */
["暑い","あつい","Panas"],
["寒い","さむい","Dingin (cuaca)"],
["暖かい","あたたかい","Hangat"],
["涼しい","すずしい","Sejuk"],
["天気がいい","てんきがいい","Cuacanya bagus"],
["天気が悪い","てんきがわるい","Cuacanya buruk"],
["一年中","いちねんじゅう","Sepanjang tahun / satu tahun penuh"],
["雪","ゆき","Salju"],
["雨","あめ","Hujan"],
["そうですね","そうですね","Iya, benar ya / iya ya"],
["ペキン","ペキン","Beijing"],
/* video 12–13 */
["とても","とても","Sangat"],
["少し","すこし","Sedikit (tingkat)"],
["あまり","あまり","Tidak terlalu"],
["プサン","プサン","Busan"],
["どう","どう","Bagaimana"],
/* video 14: rasa & suhu */
["冷たい","つめたい","Dingin (benda)"],
["おいしい","おいしい","Enak"],
["甘い","あまい","Manis"],
["辛い","からい","Pedas"],
["苦い","にがい","Pahit"],
["酸っぱい","すっぱい","Asam"],
["日","ひ","Hari"],
["サムゲタン","サムゲタン","Samgyetang"]
];

/* materi: [judul, Jepang, Indonesia, penjelasan] */
HANA.M[4]={
"focus":"Negara asal dan letak kota, durasi perjalanan dan transportasi, kata sifat untuk mendeskripsikan tempat, cuaca, serta rasa makanan.",
"emoji":"🧭",
"desc":"Negara, kota, perjalanan, cuaca, dan makanan.",
"items":[
["1 · Letak kota dalam negara","アユタヤはタイのまんなかです。","Ayutthaya terletak di tengah Thailand.","S + は + N1 + の + N2 + です menjelaskan letak kota; の menghubungkan nama negara dengan posisi."],
["1 · Menanyakan negara asal","ナタポンさんのおくにはどちらですか。","Negara asal Natapon di mana?","どちら menanyakan negara asal dengan bentuk sopan."],
["1 · Arah mata angin","ほっかいどうはにほんのきたです。","Hokkaido terletak di utara Jepang.","きた (utara), みなみ (selatan), ひがし (timur), にし (barat), まんなか (tengah)."],
["2 · Menanyakan durasi","とうきょうからアユタヤまでどのくらいですか。","Dari Tokyo sampai Ayutthaya berapa lama?","から = dari, まで = sampai, どのくらい = berapa lama."],
["2 · Perkiraan durasi","とうきょうからバンコクまでろくじかんくらいです。","Dari Tokyo sampai Bangkok kira-kira 6 jam.","くらい setelah durasi menyatakan perkiraan."],
["2 · Jam setengah","とうきょうからおおさかまでにじかんはんです。","Dari Tokyo sampai Osaka 2 jam setengah.","じかんはん menyatakan jam setengah."],
["3 · Naik pesawat","わたしのくにからにほんまでひこうきでにじかんです。","Dari negara saya sampai Jepang dengan pesawat 2 jam.","で menunjukkan alat transportasi."],
["3 · Naik bus","バンコクからアユタヤまでバスでいちじかんはんくらいです。","Dari Bangkok sampai Ayutthaya dengan bus kira-kira 1 jam 30 menit.","Tempat から + tempat まで + transportasi で + durasi + くらいです."],
["4 · Foto kota","これはわたしのまちのしゃしんです。","Ini adalah foto kota saya.","の menghubungkan わたし, まち, dan しゃしん."],
["4 · Banyak ruang hijau","わたしのまちはみどりがおおいです。","Di kota saya banyak ruang hijau.","N は N が おおいです menyatakan sesuatu berjumlah banyak."],
["5 · Negatif sifat-i","アユタヤはおおきくないです。","Ayutthaya tidak besar.","Sifat-i negatif: hilangkan い lalu tambahkan くないです."],
["5 · Negatif sifat-na","わたしのまちはにぎやかじゃありません。","Kota saya tidak ramai.","Sifat-na negatif: tambahkan じゃありません."],
["6 · Sifat-i + benda","ほうりゅうじはふるいおてらです。","Horyuji adalah kuil yang tua.","Sifat-i langsung diikuti kata benda."],
["6 · Sifat-na + benda","しずかなまちです。","Kota yang tenang.","Sifat-na memakai な sebelum kata benda."],
["7 · Menanyakan karakter","モスクワはどんなところですか。","Moskow itu tempat yang seperti apa?","どんな + kata benda menanyakan ciri atau karakter."],
["7 · Menjawab karakter","にぎやかなところです。","Tempat yang ramai.","Sifat-na + な + kata benda."],
["8 · Menanyakan keberadaan","まちになにがありますか。","Ada apa di kota?","に menunjukkan tempat, なに = apa."],
["8 · Ada gereja besar","モスクワにおおきいきょうかいがあります。","Di Moskow ada gereja yang besar.","Tempat に + benda が あります."],
["9 · Menambah deskripsi","スワンがわはおおきいです。そして、きれいです。","Sungai Swan besar. Dan juga indah.","そして menghubungkan dua sifat yang sejenis."],
["9 · Kontras","パースはおおきくないですが、いいまちです。","Perth tidak besar, tetapi kota yang bagus.","が berarti tetapi."],
["11 · Komentar cuaca","まいにちあついですね。","Setiap hari panas ya.","ね di akhir kalimat mengharapkan persetujuan."],
["11 · Cuaca dan waktu","ペキンははちがつあついですか。","Apakah Beijing panas pada bulan Agustus?","N は + keterangan waktu + kata sifat + ですか."],
["12 · Sangat","プサンははちがつ、とてもあついです。","Busan pada bulan Agustus sangat panas.","とても berarti sangat."],
["12 · Tidak terlalu","あまりあつくないです。","Tidak terlalu panas.","あまり wajib diikuti bentuk negatif."],
["13 · Menanyakan kesan","モスクワはどうですか。","Bagaimana dengan Moskow?","N はどうですか menanyakan keadaan atau kesan."],
["13 · Cuaca Moskow","モスクワははちがつ、あまりあつくないです。","Moskow pada bulan Agustus tidak terlalu panas.","あまり + bentuk negatif berarti tidak terlalu."],
["14 · Rasa makanan","サムゲタンはとてもおいしいです。","Samgyetang sangat enak.","N は とても + kata sifat + です."],
["14 · Jenis makanan","サムゲタンはとりにくのスープです。","Samgyetang adalah sup daging ayam.","の menghubungkan とりにく dengan スープ."],
["14 · Makanan musim panas","なつになにをたべますか。","Pada musim panas makan apa?","に menandai waktu, を menandai objek."]
]
};

/* pola kalimat: [soal, [jawaban], penjelasan] */
HANA.PATTERNS["4"]=[
["アユタヤ ＿＿ タイのまんなかです。",["は"],"は menandai topik kalimat."],
["アユタヤはタイ ＿＿ まんなかです。",["の"],"の menghubungkan nama negara dengan posisi."],
["とうきょう ＿＿ バンコクまでろくじかんです。\n(Dari Tokyo)",["から"],"から berarti dari."],
["とうきょうからバンコク ＿＿ ろくじかんです。\n(Sampai Bangkok)",["まで"],"まで berarti sampai."],
["バンコクからアユタヤまでバス ＿＿ いちじかんはんです。\n(Dengan bus)",["で"],"で menunjukkan alat transportasi."],
["いちじかん ＿＿ です。\n(Kira-kira 1 jam)",["くらい"],"くらい menyatakan perkiraan."],
["わたしのまちはみどり ＿＿ おおいです。",["が"],"が menandai hal yang jumlahnya dijelaskan."],
["わたしのまちはみどりが ＿＿ です。\n(Sedikit)",["すくない"],"すくない berarti sedikit."],
["おおき ＿＿ です。\n(Tidak besar)",["くない"],"Sifat-i negatif berakhiran くないです."],
["にぎやか ＿＿ 。\n(Tidak ramai)",["じゃありません"],"Sifat-na negatif memakai じゃありません."],
["しずか ＿＿ まちです。",["な"],"Sifat-na memakai な sebelum kata benda."],
["ふる ＿＿ おてらです。\n(Kuil yang tua)",["い"],"Sifat-i langsung diikuti kata benda."],
["モスクワは ＿＿ ところですか。\n(Tempat yang seperti apa?)",["どんな"],"どんな menanyakan karakter."],
["モスクワ ＿＿ おおきいきょうかいがあります。",["に"],"に menandai tempat keberadaan."],
["おしろが ＿＿ 。\n(Ada kastel)",["あります"],"あります dipakai untuk benda tidak hidup."],
["かわはおおきいです。 ＿＿ 、きれいです。\n(Dan juga)",["そして"],"そして menambahkan deskripsi sejenis."],
["パースはおおきくないです ＿＿ 、いいまちです。\n(Tetapi)",["が"],"が berarti tetapi."],
["まいにちあついです ＿＿ 。\n(Ya, mengharap persetujuan)",["ね"],"ね mengharapkan persetujuan."],
["＿＿ あついです。\n(Sangat panas)",["とても"],"とても berarti sangat."],
["＿＿ さむくないです。\n(Tidak terlalu dingin)",["あまり"],"あまり diikuti bentuk negatif."],
["モスクワは ＿＿ ですか。\n(Bagaimana?)",["どう"],"どう berarti bagaimana."],
["サムゲタンはとりにく ＿＿ スープです。",["の"],"の menghubungkan dua kata benda."],
["なつになに ＿＿ たべますか。",["を"],"を menandai objek."]
];

/* kaiwa: [soal, [jawaban], penjelasan] */
HANA.KAIWA["4"]=[
["A: ナタポンさんのおくには ＿＿ ですか。\nB: タイです。",["どちら"],"どちら menanyakan negara asal dengan sopan."],
["A: タイの ＿＿ ですか。\nB: アユタヤです。",["どこ"],"どこ menanyakan bagian suatu negara."],
["A: とうきょうからアユタヤまで ＿＿ ですか。\nB: ろくじかんくらいです。",["どのくらい"],"どのくらい menanyakan lama perjalanan."],
["A: これ、わたしのまちのしゃしんです。\nB: へえ、 ＿＿ ですね。\n(Indah)",["きれい"],"きれい berarti indah."],
["A: アユタヤはおおきいですか。\nB: いいえ。 ＿＿ です。\n(Tidak besar)",["おおきくない"],"おおきい menjadi おおきくない."],
["A: これは ＿＿ ですか。\nB: これはほうりゅうじです。",["なん"],"なんですか menanyakan nama benda atau tempat."],
["A: モスクワは ＿＿ ところですか。\nB: にぎやかなところです。",["どんな"],"どんな menanyakan karakter tempat."],
["A: まちになにがありますか。\nB: おしろが ＿＿ 。",["あります"],"あります menyatakan ada."],
["A: どんなおしろですか。\nB: ＿＿ おしろです。\n(Besar)",["おおきい"],"Sifat-i langsung diikuti kata benda."],
["A: パースはおおきいまちですか。\nB: いいえ。おおきくないです ＿＿ 、いいまちです。",["が"],"が menyatakan kontras."],
["A: まいにちあついですね。\nB: ＿＿ 。\n(Iya, benar ya)",["そうですね"],"そうですね menyetujui komentar."],
["A: ペキンは ＿＿ あついですか。\n(Bulan Agustus)\nB: はい、あついです。",["はちがつ"],"はちがつ berarti bulan Agustus."],
["A: Bさんのくにもあついですか。\nB: はい、 ＿＿ あついです。\n(Sangat)",["とても"],"とても berarti sangat."],
["A: モスクワは ＿＿ ですか。\nB: はちがつ、あまりあつくないです。",["どう"],"どうですか menanyakan keadaan."],
["A: かんこくであついひ、なにを ＿＿ か。\nB: サムゲタンをたべます。",["たべます"],"たべます berarti makan."],
["A: サムゲタンは ＿＿ ですか。\nB: とりにくのスープです。",["なん"],"なんですか berarti apa itu."]
];

/* soal tambahan (belum dipakai: SOAL_TAMBAHAN_AKTIF=false di tambahan.js) */
HANA.EXTRA["4"]={
"items":{},
"pola":[],
"kaiwa":[]
};
