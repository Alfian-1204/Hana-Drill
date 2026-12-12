/* Hana Drill — data Lesson 2
   Isi: kosakata (V), materi (M), pola kalimat, kaiwa, dan soal tambahan.
   Untuk menambah lesson baru, salin file ini jadi lesson3.js lalu ganti nomor & isinya. */
window.HANA=window.HANA||{V:{},M:{},PATTERNS:{},KAIWA:{},EXTRA:{}};

/* kosakata (kotoba): [Jepang, kana, Indonesia] */
HANA.V[2]=[
["喫煙所","きつえんじょ","Tempat merokok"],
["トイレ","トイレ","Toilet"],
["喫茶店","きっさてん","Kafe / kedai kopi"],
["スーパー","スーパー","Supermarket"],
["100円ショップ","ひゃくえんショップ","Toko 100 yen"],
["レストラン","レストラン","Restoran"],
["地下","ちか","Basement"],
["くつ","くつ","Sepatu"],
["本","ほん","Buku"],
["ケーキ","ケーキ","Kue"],
["パン","パン","Roti"],
["店員","てんいん","Pelayan toko"],
["～階","～かい","Lantai"],
["～屋","～や","Toko"],
["くつ屋","くつや","Toko sepatu"],
["ここ","ここ","Di sini"],
["そこ","そこ","Di situ"],
["あそこ","あそこ","Di sana"],
["どこ","どこ","Di mana"],
["インフォメーション","インフォメーション","Pusat informasi"],
["エスカレーター","エスカレーター","Eskalator"],
["エレベーター","エレベーター","Lift"],
["レジ","レジ","Kasir"],
["ATM","エーティーエム","ATM"],
["どうもありがとうございます","どうもありがとうございます","Terima kasih banyak"],
["カメラ","カメラ","Kamera"],
["携帯電話","けいたいでんわ","Telepon genggam"],
["電子辞書","でんしじしょ","Kamus elektronik"],
["パソコン","パソコン","Komputer / laptop"],
["消しゴム","けしゴム","Penghapus"],
["ペン","ペン","Pulpen"],
["トイレットペーパー","トイレットペーパー","Tisu toilet"],
["油","あぶら","Minyak"],
["米","こめ","Beras"],
["卵","たまご","Telur"],
["水","みず","Air"],
["いらっしゃいませ","いらっしゃいませ","Selamat datang"],
["これ","これ","Ini"],
["それ","それ","Itu (dekat lawan bicara)"],
["あれ","あれ","Itu (jauh)"],
["～円","～えん","Yen"],
["いくら","いくら","Berapa harganya"],
["この","この","Ini (diikuti kata benda)"],
["その","その","Itu (diikuti kata benda)"],
["あの","あの","Itu (jauh, diikuti kata benda)"],
["Tシャツ","ティーシャツ","T-shirt"],
["肉","にく","Daging"],
["鶏肉","とりにく","Daging ayam"],
["牛肉","ぎゅうにく","Daging sapi"],
["豚肉","ぶたにく","Daging babi"],
["魚","さかな","Ikan"],
["スープ","スープ","Sup"],
["とんかつ","とんかつ","Tonkatsu"],
["イチゴ","イチゴ","Stroberi"],
["リンゴ","リンゴ","Apel"],
["野菜","やさい","Sayur"],
["～語","～ご","Bahasa"],
["英語","えいご","Bahasa Inggris"],
["お茶","おちゃ","Teh hijau"],
["紅茶","こうちゃ","Teh hitam"],
["ワイン","ワイン","Wine"],
["ビール","ビール","Bir"],
["アメリカ","アメリカ","Amerika"],
["ドイツ","ドイツ","Jerman"],
["フランス","フランス","Prancis"],
["インド","インド","India"],
["日本","にほん","Jepang"],
["インドネシア","インドネシア","Indonesia"],
["韓国","かんこく","Korea"],
["カレー","カレー","Kari"],
["コーヒー","コーヒー","Kopi"],
["ごはん／ライス","ごはん／ライス","Nasi"],
["ジュース","ジュース","Jus"],
["～つ","～つ","Kata bantu hitung"],
["注文","ちゅうもん","Pesanan / memesan"],
["財布","さいふ","Dompet"],
["ごちそうさまでした","ごちそうさまでした","Terima kasih atas hidangannya"],
["かばん","かばん","Tas"],
["時計","とけい","Jam"]
];

/* materi */
HANA.M[2]={
"focus":"Menanyakan lantai, lokasi tempat/barang, harga, meminta barang, bahan masakan, asal produk, pesanan, dan kepemilikan.",
"emoji":"🏯",
"desc":"Materi 1–6 dan 8–11 · Tempat, belanja, makanan, serta kepemilikan.",
"items":[
["1 · Menanyakan lantai","サカイでんきはなんかいですか。","Toko Sakai berada di lantai berapa?","Nama tempat + は + なんかいですか menanyakan lantai. Jawaban contoh: よんかいです (lantai empat)."],
["2 · Lokasi tempat","エスカレーターはどこですか。","Eskalator berada di mana?","Nama tempat + は + どこですか. Jawaban lokasi dapat memakai ここ, そこ, atau あそこ."],
["3 · Lokasi barang secara sopan","カメラはどちらですか。","Kamera berada di mana?","どちら menanyakan lokasi dengan bentuk lebih sopan; こちら, そちら, あちら menunjukkan lokasi."],
["4 · Menanyakan harga","これはいくらですか。","Ini harganya berapa?","これ + は + いくらですか menanyakan harga; jawaban angka + えん + です."],
["5 · Kata tunjuk + benda","あのティーシャツはいくらですか。","T-shirt itu harganya berapa?","この・その・あの harus diikuti kata benda; あの menunjuk benda yang jauh."],
["6 · Meminta barang","それをください。","Tolong berikan yang itu.","Kata benda + をください digunakan untuk meminta barang dengan sopan."],
["8 · Bahan masakan","とんかつはぶたにくのりょうりです。","Tonkatsu adalah masakan dari daging babi.","Nama masakan + は + bahan + の + りょうりです menyatakan bahan masakan."],
["9 · Asal negara barang","それはアメリカのビールです。","Itu adalah bir dari Amerika.","Nama negara + の + kata benda + です menyatakan asal produk."],
["10 · Memesan makanan","カレーをひとつください。","Tolong satu kari.","Kata benda + を + jumlah (～つ) + ください digunakan untuk memesan."],
["11 · Kepemilikan","これはだれのさいふですか。","Ini dompet milik siapa?","だれの menanyakan pemilik; nama pemilik + の + benda menyatakan kepemilikan."]
]
};

/* pola kalimat */
HANA.PATTERNS["2"]=[
["これは ＿＿ ですか。",["いくら"],"いくら digunakan untuk menanyakan harga。"],
["＿＿ ティーシャツはいくらですか。",["あの"],"あの menunjuk benda yang jauh dan diikuti kata benda。"],
["それ ＿＿ ください。",["を"],"を menandai benda yang diminta sebelum ください。"],
["とんかつは ぶたにく ＿＿ りょうりです。",["の"],"の menghubungkan bahan dengan kata りょうり。"],
["これは だれ ＿＿ さいふですか。",["の"],"だれの digunakan untuk menanyakan pemilik."]
];

/* kaiwa */
HANA.KAIWA["2"]=[
["A: これはいくらですか。\nB: ＿＿ です。 (100 yen)",["ひゃくえん"],"Harga dijawab dengan angka + えん + です。"],
["A: すみません。カレーをください。\nB: はい。カレーを ＿＿。",["ひとつ"],"～つ digunakan sebagai kata bantu hitung; satu adalah ひとつ。"],
["A: これはだれのさいふですか。\nB: わたし ＿＿ さいふです。",["の"],"わたしのさいふ berarti dompet milik saya。"]
];

/* soal tambahan */
HANA.EXTRA["2"]={
"items":{
"1 · Menanyakan lantai":[
["レストランはなんかいですか。","Restoran berada di lantai berapa?","Nama tempat + は + なんかいですか menanyakan lantai."],
["くつやはなんかいですか。","Toko sepatu berada di lantai berapa?","Nama tempat + は + なんかいですか menanyakan lantai. くつや = toko sepatu."],
["レストランはごかいです。","Restoran berada di lantai lima.","Jawaban lantai: angka + かい + です. ごかい = lantai lima.",["Restoran berada di lantai 5.","Restoran ada di lantai lima.","Restoran ada di lantai 5."]],
["くつやはにかいです。","Toko sepatu berada di lantai dua.","Jawaban lantai: angka + かい + です. にかい = lantai dua.",["Toko sepatu berada di lantai 2.","Toko sepatu ada di lantai dua.","Toko sepatu ada di lantai 2."]]
],
"2 · Lokasi tempat":[
["トイレはどこですか。","Toilet berada di mana?","Nama tempat + は + どこですか menanyakan lokasi."],
["エレベーターはどこですか。","Lift berada di mana?","Nama tempat + は + どこですか menanyakan lokasi."],
["レジはどこですか。","Kasir berada di mana?","Nama tempat + は + どこですか menanyakan lokasi. レジ = kasir."],
["インフォメーションはあそこです。","Pusat informasi berada di sana.","あそこ = di sana (jauh dari pembicara dan lawan bicara).",["Pusat informasi ada di sana."]],
["トイレはここです。","Toilet berada di sini.","ここ = di sini (dekat pembicara).",["Toilet ada di sini."]]
],
"3 · Lokasi barang secara sopan":[
["でんしじしょはどちらですか。","Kamus elektronik berada di mana?","どちら menanyakan lokasi dengan bentuk lebih sopan."],
["けいたいでんわはどちらですか。","Telepon genggam berada di mana?","どちら menanyakan lokasi dengan bentuk lebih sopan."],
["パソコンはあちらです。","Komputer berada di sebelah sana.","あちら = arah/tempat di sana (bentuk sopan dari あそこ).",["Komputer ada di sebelah sana.","Laptop berada di sebelah sana."]],
["くつはこちらです。","Sepatu berada di sebelah sini.","こちら = arah/tempat di sini (bentuk sopan dari ここ).",["Sepatu ada di sebelah sini."]]
],
"4 · Menanyakan harga":[
["それはいくらですか。","Itu harganya berapa?","それ + は + いくらですか menanyakan harga benda yang dekat lawan bicara."],
["あれはいくらですか。","Itu di sana harganya berapa?","あれ + は + いくらですか menanyakan harga benda yang jauh.",["Itu yang jauh harganya berapa?"]],
["ごひゃくえんです。","Harganya 500 yen.","Jawaban harga: angka + えん + です. ごひゃく = 500."],
["せんえんです。","Harganya 1000 yen.","Jawaban harga: angka + えん + です. せん = 1000."]
],
"5 · Kata tunjuk + benda":[
["このかばんはいくらですか。","Tas ini harganya berapa?","この harus diikuti kata benda dan menunjuk benda yang dekat pembicara."],
["このとけいはいくらですか。","Jam ini harganya berapa?","この harus diikuti kata benda dan menunjuk benda yang dekat pembicara."],
["あのくつはいくらですか。","Sepatu di sana itu harganya berapa?","あの harus diikuti kata benda; あの menunjuk benda yang jauh.",["Sepatu itu harganya berapa?","Sepatu yang di sana harganya berapa?"]],
["そのペンはいくらですか。","Pulpen yang itu harganya berapa?","その harus diikuti kata benda; その menunjuk benda yang dekat lawan bicara.",["Pulpen itu harganya berapa?"]]
],
"6 · Meminta barang":[
["これをください。","Tolong berikan yang ini.","Kata benda + をください digunakan untuk meminta barang dengan sopan."],
["ペンをください。","Tolong berikan pulpen.","Kata benda + をください digunakan untuk meminta barang dengan sopan."],
["けしゴムをください。","Tolong berikan penghapus.","Kata benda + をください digunakan untuk meminta barang dengan sopan."],
["みずをください。","Tolong berikan air.","Kata benda + をください digunakan untuk meminta barang dengan sopan."]
],
"8 · Bahan masakan":[
["カレーはぎゅうにくのりょうりです。","Kari adalah masakan dari daging sapi.","Nama masakan + は + bahan + の + りょうりです menyatakan bahan masakan."],
["スープはやさいのりょうりです。","Sup adalah masakan dari sayur.","Nama masakan + は + bahan + の + りょうりです menyatakan bahan masakan."],
["これはとりにくのりょうりです。","Ini adalah masakan dari daging ayam.","Bahan + の + りょうりです menyatakan bahan masakan."],
["それはさかなのりょうりです。","Itu adalah masakan dari ikan.","Bahan + の + りょうりです menyatakan bahan masakan."]
],
"9 · Asal negara barang":[
["これはドイツのビールです。","Ini adalah bir dari Jerman.","Nama negara + の + kata benda + です menyatakan asal produk."],
["それはフランスのワインです。","Itu adalah wine dari Prancis.","Nama negara + の + kata benda + です menyatakan asal produk.",["Itu adalah anggur dari Prancis."]],
["これはインドのカレーです。","Ini adalah kari dari India.","Nama negara + の + kata benda + です menyatakan asal produk."],
["これはにほんのおちゃです。","Ini adalah teh hijau dari Jepang.","Nama negara + の + kata benda + です menyatakan asal produk."],
["それはインドネシアのコーヒーです。","Itu adalah kopi dari Indonesia.","Nama negara + の + kata benda + です menyatakan asal produk."]
],
"10 · Memesan makanan":[
["コーヒーをふたつください。","Tolong dua kopi.","Kata benda + を + jumlah (～つ) + ください digunakan untuk memesan. ふたつ = dua."],
["ジュースをみっつください。","Tolong tiga jus.","Kata benda + を + jumlah (～つ) + ください digunakan untuk memesan. みっつ = tiga."],
["ケーキをひとつください。","Tolong satu kue.","Kata benda + を + jumlah (～つ) + ください digunakan untuk memesan. ひとつ = satu."],
["パンをふたつください。","Tolong dua roti.","Kata benda + を + jumlah (～つ) + ください digunakan untuk memesan. ふたつ = dua."]
],
"11 · Kepemilikan":[
["これはだれのかばんですか。","Ini tas milik siapa?","だれの menanyakan pemilik; だれの + benda = benda milik siapa."],
["これはだれのとけいですか。","Ini jam milik siapa?","だれの menanyakan pemilik; だれの + benda = benda milik siapa."],
["これはワンさんのかばんです。","Ini tas milik Wan.","Nama pemilik + の + benda menyatakan kepemilikan."],
["これはわたしのとけいです。","Ini jam saya.","わたしの + benda = benda milik saya.",["Ini jam milik saya."]]
]
},
"pola":[
["くつやは ＿＿ かいですか。",["なん"],"なんかい digunakan untuk menanyakan lantai."],
["トイレは ＿＿ ですか。",["どこ"],"どこ digunakan untuk menanyakan lokasi."],
["＿＿ かばんはいくらですか。 (ini)",["この"],"この menunjuk benda yang dekat pembicara dan harus diikuti kata benda."],
["ペン ＿＿ ください。",["を"],"を menandai benda yang diminta sebelum ください。"],
["カレーは ぎゅうにく ＿＿ りょうりです。",["の"],"の menghubungkan bahan dengan りょうり。"],
["これは ドイツ ＿＿ ビールです。",["の"],"Nama negara + の + kata benda menyatakan asal produk."],
["コーヒーを ＿＿ ください。 (dua)",["ふたつ"],"ふたつ = dua (kata bantu hitung ～つ)."],
["これは ワンさん ＿＿ かばんです。",["の"],"の menyatakan kepemilikan: pemilik + の + benda."]
],
"kaiwa":[
["A: すみません。トイレはどこですか。\nB: トイレは ＿＿ です。 (di sana)",["あそこ"],"あそこ = di sana (jauh dari pembicara dan lawan bicara)."],
["A: すみません。これはいくらですか。\nB: ＿＿ です。 (500 yen)",["ごひゃくえん"],"Harga dijawab dengan angka + えん + です。"],
["A: レストランはなんかいですか。\nB: ごかい ＿＿。",["です"],"Jawaban lantai: angka + かい + です。"],
["A: これはだれのかばんですか。\nB: ワンさん ＿＿ かばんです。",["の"],"だれの menanyakan pemilik; jawab dengan nama pemilik + の."]
]
};
