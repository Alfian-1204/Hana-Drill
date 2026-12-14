/* Hana Drill — data Lesson 4
   Isi: kosakata (V), materi (M), pola kalimat, kaiwa, dan soal tambahan.
   VERSI TES: baru berisi Materi 1. Akan dilengkapi setelah materi lain selesai. */
window.HANA=window.HANA||{V:{},M:{},PATTERNS:{},KAIWA:{},EXTRA:{}};

/* kosakata (kotoba): [Jepang, kana, Indonesia] */
HANA.V[4]=[
["町","まち","Kota"],
["国","くに","Negara"],
["場所","ばしょ","Letak / tempat"],
["北","きた","Utara"],
["南","みなみ","Selatan"],
["東","ひがし","Timur"],
["西","にし","Barat"],
["真ん中","まんなか","Tengah"],
["どこ","どこ","Di mana"],
["どちら","どちら","Di mana / yang mana (sopan)"],
["そうですか","そうですか","Oh, begitu"]
];

/* materi */
HANA.M[4]={
"focus":"Menanyakan negara asal, menyebutkan kota, dan menjelaskan letak kota berdasarkan arah mata angin.",
"emoji":"🧭",
"desc":"Materi 1 · Negara dan letak kota.",
"items":[
["1 · Letak kota dalam negara","アユタヤはタイのまんなかです。","Ayutthaya terletak di tengah Thailand.","S + は + N1 + の + N2 + です menjelaskan letak kota; の menghubungkan nama negara dengan posisi."],
["1 · Menanyakan negara asal","ナタポンさんのおくにはどちらですか。","Negara asal Natapon di mana?","どちら menanyakan negara asal dengan bentuk sopan; どこ menanyakan lokasi atau bagian suatu negara."],
["1 · Arah mata angin","ほっかいどうはにほんのきたです。","Hokkaido terletak di utara Jepang.","Arah mata angin: きた (utara), みなみ (selatan), ひがし (timur), にし (barat); まんなか berarti tengah."]
]
};

/* pola kalimat */
HANA.PATTERNS["4"]=[
["アユタヤ ＿＿ タイのまんなかです。",["は"],"は menandai topik kalimat."],
["アユタヤはタイ ＿＿ まんなかです。",["の"],"の menghubungkan nama negara dengan posisi."],
["アユタヤはタイのまんなか ＿＿。",["です"],"です mengakhiri kalimat secara sopan."]
];

/* kaiwa */
HANA.KAIWA["4"]=[
["A: ナタポンさんのおくには ＿＿ ですか。\nB: タイです。",["どちら"],"どちら menanyakan negara asal dengan bentuk sopan."],
["A: アユタヤは ＿＿ ですか。\nB: アユタヤはタイのまんなかです。",["どこ"],"どこ menanyakan lokasi suatu tempat."],
["A: タイの ＿＿ ですか。\nB: アユタヤです。",["どこ"],"どこ menanyakan bagian suatu negara."]
];

/* soal tambahan (belum dipakai: SOAL_TAMBAHAN_AKTIF=false di tambahan.js) */
HANA.EXTRA["4"]={
"items":{},
"pola":[],
"kaiwa":[]
};
