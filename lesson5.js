/* Hana Drill — data Lesson 5
   Isi: kosakata (V), materi (M), pola kalimat, kaiwa, dan soal tambahan.
   Untuk menambah lesson baru, salin file ini jadi lesson6.js lalu ganti isinya. */
window.HANA=window.HANA||{V:{},M:{},PATTERNS:{},KAIWA:{},EXTRA:{}};

/* kosakata (kotoba): [Jepang, kana, Indonesia] */
HANA.V[5]=[
["昨日","きのう","Kemarin"],
["家","いえ","Rumah"],
["部屋","へや","Kamar"],
["デパート","デパート","Department store"],
["ゲーム","ゲーム","Game"],
["友達","ともだち","Teman"],
["会います","あいます","Bertemu"],
["買い物します","かいものします","Belanja"],
["洗濯します","せんたくします","Mencuci"],
["掃除します","そうじします","Bersih-bersih"],
["週末","しゅうまつ","Akhir pekan"],
["どこか","どこか","Ke suatu tempat"],
["作ります","つくります","Membuat"],
["食事します","しょくじします","Makan"],
["美術館","びじゅつかん","Museum seni"],
["家族","かぞく","Keluarga"],
["恋人","こいびと","Kekasih"],
["ルームメイト","ルームメイト","Teman sekamar"],
["一人で","ひとりで","Sendirian"],
["今日","きょう","Hari ini"],
["明日","あした","Besok"],
["あさって","あさって","Besok lusa"],
["先週","せんしゅう","Minggu lalu"],
["おととい","おととい","Kemarin lusa"],
["それから","それから","Lalu"],
["今週","こんしゅう","Minggu ini"],
["来週","らいしゅう","Minggu depan"],
["高い","たかい","Mahal"],
["安い","やすい","Murah"],
["気持ちがいい","きもちがいい","Perasaannya nyaman"],
["楽しい","たのしい","Menyenangkan"],
["暇","ひま","Senggang"],
["忙しい","いそがしい","Sibuk"],
["難しい","むずかしい","Sulit"],
["大変","たいへん","Melelahkan"],
["簡単","かんたん","Mudah"],
["今朝","けさ","Tadi pagi"],
["先月","せんげつ","Bulan lalu"],
["去年","きょねん","Tahun lalu"],
["天気","てんき","Cuaca"],
["服","ふく","Baju"],
["登ります","のぼります","Naik"],
["入ります","はいります","Masuk"],
["晩ご飯","ばんごはん","Makan malam"],
["風邪","かぜ","Angin / Flu"],
["どうして","どうして","Kenapa"],
["～から","～から","Karena"],
["今度","こんど","Selanjutnya"],
["自転車","じてんしゃ","Sepeda"],
["欲しい","ほしい","Ingin (benda)"],
["好き","すき","Suka"],
["嫌い","きらい","Benci"],
["アニメ","アニメ","Anime"],
["景色","けしき","Pemandangan"],
["写真","しゃしん","Foto"],
["撮ります","とります","Mengambil"],
["絵","え","Gambar"],
["借ります","かります","Meminjam"],
["新宿","しんじゅく","Shinjuku"]
];

/* materi */
HANA.M[5]={
"focus":"Menceritakan kegiatan hari libur di masa lampau, kesan, alasan, kesukaan, keinginan, dan tujuan pergi.",
"emoji":"🗓️",
"desc":"Materi 1–10 dan 12–14 · Kegiatan hari libur dan kesan.",
"items":[
["1 · Kegiatan masa lampau","きのう、べんきょうしました。","Kemarin, saya belajar.","Kata kerja ます diubah menjadi ました untuk kegiatan lampau positif。"],
["2 · Menanyakan tempat yang dikunjungi","アンナさんは どこかへ いきましたか。","Anna, apakah kamu pergi ke suatu tempat?","どこか berarti suatu tempat; jawab はい + tempat + へ + いきました。"],
["2 · Tidak pergi ke mana pun","いいえ、どこへも いきませんでした。","Tidak, saya tidak pergi ke mana pun.","どこへも dipakai dengan negatif lampau; ません menjadi ませんでした。"],
["3 · Kegiatan bersama orang lain","わたしは ともだちと サッカーを しました。","Saya bermain sepak bola bersama teman.","と menunjukkan orang yang menemani; sendirian memakai ひとりで。"],
["4 · Urutan kegiatan","ともだちと かいものを しました。それから、レストランで しょくじを しました。","Saya berbelanja bersama teman. Setelah itu, saya makan di restoran.","それから diletakkan di awal kalimat kedua untuk menyambung kegiatan berurutan。"],
["4 · Menanyakan durasi","どのくらい しましたか。よじかんくらい しました。","Berapa lama kamu melakukannya? Sekitar empat jam.","どのくらい menanyakan durasi; くらい menyatakan perkiraan。"],
["5 · Kesan positif lampau","きのうの パーティーは たのしかったです。","Pesta kemarin menyenangkan.","Kata sifat イ: い diganti かったです。いい menjadi よかったです。"],
["6 · Kesan negatif lampau","きのうの テストは かんたんじゃありませんでした。","Ujian kemarin tidak mudah.","Kata sifat ナ dan kata benda negatif lampau memakai じゃありませんでした。"],
["7 · Menanyakan kesan","えいがは どうでしたか。とても おもしろかったです。","Bagaimana filmnya? Sangat menarik.","どうでしたか menanyakan kesan masa lalu。"],
["8 · Kegiatan dan kesan","よる9じまで はたらきました。いそがしかったです。","Saya bekerja sampai jam 9 malam. Sangat sibuk.","Gabungkan kata kerja ました dengan kesan memakai kata sifat lampau。"],
["9 · Menanyakan alasan","どうして かいませんでしたか。たかかったですから。","Kenapa tidak membeli? Karena mahal.","どうして menanyakan alasan; から menyatakan sebab。"],
["10 · Keinginan terhadap benda","わたしは パソコンが ほしいです。","Saya ingin komputer.","Benda yang diinginkan memakai が + ほしいです; negatif ほしくないです。"],
["12 · Suka dan tidak suka","わたしは りょこうが すきです。","Saya suka bepergian.","Hal yang disukai atau tidak disukai ditandai が + すきです / きらいです。"],
["13 · Keinginan melakukan kegiatan","おおさかへ いきたいです。","Saya ingin pergi ke Osaka.","Vます diubah menjadi Vたいです untuk keinginan melakukan sesuatu。"],
["14 · Pergi untuk melakukan kegiatan","しんじゅくへ えいがを みに いきます。","Saya pergi ke Shinjuku untuk menonton film.","Vます tanpa ます + に + いきます menyatakan tujuan pergi。"]
]
};

/* pola kalimat */
HANA.PATTERNS["5"]=[
["きのう、べんきょう ＿＿。",["しました"],"Kegiatan lampau positif memakai ました。"],
["ともだちの いえへ ＿＿。",["いきました"],"いきます menjadi いきました untuk pergi di masa lampau。"],
["こうえん ＿＿ バーベキューを しました。",["で"],"で menunjukkan tempat berlangsungnya kegiatan。"],
["アンナさんは どこか ＿＿ いきましたか。",["へ"],"へ menandai arah atau tujuan pergi。"],
["いいえ、どこへも ＿＿。",["いきませんでした"],"どこへも dipakai dengan negatif lampau ませんでした。"],
["うちで テレビを ＿＿。",["みました"],"みます menjadi みました untuk kegiatan lampau。"],
["わたしは ともだち ＿＿ サッカーを しました。",["と"],"と menunjukkan orang yang melakukan kegiatan bersama。"],
["ひとり ＿＿ びじゅつかんへ いきました。",["で"],"ひとりで berarti sendirian。"],
["ともだちと かいものを しました。＿＿、レストランで しょくじを しました。",["それから"],"それから berarti setelah itu。"],
["どのくらい ＿＿。",["しましたか"],"どのくらい しましたか menanyakan lama kegiatan。"],
["よじかん ＿＿ しました。",["くらい"],"くらい menyatakan perkiraan jumlah waktu。"],
["きのうの パーティーは ＿＿。",["たのしかったです"],"たのしい menjadi たのしかったです pada bentuk lampau positif。"],
["おすしは おいし ＿＿ です。",["かった"],"Kata sifat イ lampau positif: い diganti かったです。"],
["きのうの パーティーは たのしく ＿＿ です。",["なかった"],"Kata sifat イ lampau negatif: い diganti くなかったです。"],
["きのうの テストは かんたんじゃ ＿＿。",["ありませんでした"],"Kata sifat ナ lampau negatif memakai じゃありませんでした。"],
["けさは あめ ＿＿。",["でした"],"Kata benda lampau positif memakai でした。"],
["きのうの テストは かんたん ＿＿。",["でした"],"Kata sifat ナ lampau positif memakai でした。"],
["えいがは ＿＿ でしたか。",["どう"],"どうでしたか menanyakan kesan masa lalu。"],
["よる9じまで はたらきました。いそがし ＿＿ です。",["かった"],"いそがしい menjadi いそがしかったです。"],
["＿＿ かいませんでしたか。",["どうして"],"どうして menanyakan alasan。"],
["たかかったです ＿＿、かいませんでした。",["から"],"から menyatakan sebab。"],
["わたしは パソコン ＿＿ ほしいです。",["が"],"Benda yang diinginkan ditandai が。"],
["わたしは かばんが ほしく ＿＿。",["ないです"],"Negatif: ほしくないです。"],
["わたしは りょこう ＿＿ すきです。",["が"],"Hal yang disukai ditandai が。"],
["たばこが すきじゃ ＿＿。",["ありません"],"すきじゃありません berarti tidak suka。"],
["おおさかへ いき ＿＿ です。",["たい"],"Vます diubah menjadi Vたいです untuk menyatakan ingin。"],
["しんじゅくへ えいがを み ＿＿ いきます。",["に"],"Vます tanpa ます + に + いきます menyatakan tujuan pergi。"]
];

/* kaiwa */
HANA.KAIWA["5"]=[
["A: にちようび なにを しましたか。\nB: こうえんに ＿＿。こうえんで バーベキューを しました。",["いきました"],"いきました adalah bentuk lampau positif dari いきます。"],
["A: アンナさんは どこかへ いきましたか。\nB: はい。シブヤへ いきました。シブヤで えいがを ＿＿。",["みました"],"みました menyatakan kegiatan menonton di masa lampau。"],
["A: しゅうまつ どこかへ いきましたか。\nB: いいえ、どこへも ＿＿。うちで テレビを みました。",["いきませんでした"],"Negatif lampau dari いきます adalah いきませんでした。"],
["A: マルコさんは きのう、なにを しましたか。\nB: わたしは ともだち ＿＿ サッカーを しました。",["と"],"と menunjukkan orang yang melakukan kegiatan bersama。"],
["A: ワンさんは なにを しましたか。\nB: ともだちと かいものを しました。＿＿、レストランで しょくじを しました。",["それから"],"それから menyambung kegiatan berikutnya。"],
["A: どのくらい しましたか。\nB: よじかんくらい ＿＿。",["しました"],"しました menyatakan sudah melakukan kegiatan。"],
["A: りょこうは たのしかったですか。\nB: いいえ、たのしく ＿＿ です。",["なかった"],"たのしくなかったです adalah negatif lampau kata sifat イ。"],
["A: えいがは どうでしたか。\nB: とても おもしろ ＿＿ です。",["かった"],"おもしろい menjadi おもしろかったです。"],
["A: しごとは たいへんでしたか。\nB: はい、たいへん ＿＿。",["でした"],"Kata sifat ナ lampau positif memakai でした。"],
["A: どうして かいませんでしたか。\nB: たかかったです ＿＿。",["から"],"から menjelaskan alasan atau sebab。"],
["A: こんどの やすみに なにを しますか。\nB: パソコン ＿＿ ほしいですから、さかいでんきへ いきます。",["が"],"Benda yang diinginkan ditandai が。"],
["A: ダニエルさんは りょこうが すきですか。\nB: はい、＿＿。",["すきです"],"Jawaban positif: はい、すきです。"],
["A: こんどの やすみに おおさかへ いきます。\nB: おおさかですか。わたしも おおさかへ ＿＿。",["いきたいです"],"いきたいです berarti ingin pergi。"],
["A: マリヤムさんは こんどの やすみに どこかへ いきますか。\nB: はい。しぶやへ えいがを ＿＿ いきます。",["みに"],"みに + いきます menyatakan pergi untuk menonton。"]
];

/* soal tambahan (belum dipakai: SOAL_TAMBAHAN_AKTIF=false di tambahan.js) */
HANA.EXTRA["5"]={
"items":{},
"pola":[],
"kaiwa":[]
};
