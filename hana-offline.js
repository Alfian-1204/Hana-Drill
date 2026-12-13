/* Hana Drill — hana-offline.js (v1.1)
   Cek dasar saat Gemini gagal. Berdiri sendiri: catatan-bunpou.js tidak diubah.
   Cara kerja: menyadap permintaan ke model Gemini TERAKHIR. Kalau gagal dan ada
   kesalahan yang dikenali, hasil cek lokal dikirim dengan format jawaban Gemini.
   Kalau tidak ada yang dikenali, error asli diteruskan (tidak dianggap "benar"). */
(function(){
'use strict';

/* Harus sama dengan model TERAKHIR di GEMINI_MODELS (catatan-bunpou.js) */
const MODEL_TERAKHIR='gemini-flash-lite-latest';

const I_ADJ='(?:おいしい|たのしい|むずかしい|やさしい|おおきい|ちいさい|あたらしい|ふるい|たかい|やすい|あつい|さむい|いそがしい|おもしろい|ながい|みじかい|とおい|ちかい|大きい|小さい|新しい|古い|高い|安い|暑い|寒い|楽しい|難しい|忙しい|面白い)';
const NA_ADJ='(?:きれい|しずか|にぎやか|ゆうめい|しんせつ|げんき|べんり|静か|有名|親切|元気|便利)';
const BENDA='(?:ひと|はな|まち|ところ|へや|ほん|せんせい|人|花|町|所|部屋|本|先生)';
const TEMPAT='(?:がっこう|うち|いえ|としょかん|レストラン|きょうしつ|かいしゃ|こうえん|へや|みせ|学校|家|図書館|教室|会社|公園|部屋|店)';
const AKSI='(?:べんきょうし|勉強し|たべ|食べ|のみ|飲み|はたらき|働き|よみ|読み|あそび|遊び)';
const P='\\s*';

/* [pola, jenis, alasan, fungsi perbaikan] */
const ATURAN=[
 ['を'+P+'(あります|います)','partikel','Keberadaan benda atau orang memakai が, bukan を.',m=>'が'+m[1]],
 ['を'+P+'(すき|好き|きらい|嫌い|じょうず|上手|へた|下手|ほしい|欲しい|わかり|分かり)','partikel','Kata ini biasanya memakai が untuk objeknya.',m=>'が'+m[1]],
 ['を'+P+'(いきます|行きます|きます|来ます|かえります|帰ります)','partikel','Tujuan pergi, datang, atau pulang memakai に atau へ.',m=>'に'+m[1]],
 ['('+TEMPAT+')'+P+'に'+P+'('+AKSI+')(ます|ました|ません)','partikel','Tempat melakukan kegiatan memakai で.',m=>m[1]+'で'+m[2]+m[3]],
 ['('+TEMPAT+')'+P+'で'+P+'(います)','partikel','Keberadaan di suatu tempat memakai に.',m=>m[1]+'に'+m[2]],
 ['('+I_ADJ+')'+P+'でした','bentuk_kata','Bentuk lampau kata sifat-i: い diganti かった, lalu です.',m=>m[1].slice(0,-1)+'かったです'],
 ['('+I_ADJ+')'+P+'(?:じゃ|では)'+P+'(?:ないです|ありません)','bentuk_kata','Bentuk negatif kata sifat-i: い diganti くないです.',m=>m[1].slice(0,-1)+'くないです'],
 ['かったでした','bentuk_kata','かった sudah menunjukkan lampau, jadi cukup diikuti です.',()=>'かったです'],
 ['いいかった','bentuk_kata','Bentuk lampau いい adalah よかった.',()=>'よかった'],
 ['いいくない','bentuk_kata','Bentuk negatif いい adalah よくない.',()=>'よくない'],
 ['('+NA_ADJ+')'+P+'('+BENDA+')','bentuk_kata','Kata sifat-na butuh な sebelum kata benda.',m=>m[1]+'な'+m[2]],
 ['をを|をが|はを|がを','partikel','Dua partikel ini tidak bisa dipakai berurutan. Pilih salah satu.',()=>'pilih satu partikel']
];

function cek(prompt){
 const salah=[];
 String(prompt).split('\n').forEach(baris=>{
  const b=/^(\d+)\| (.*)$/.exec(baris);
  if(!b)return;
  ATURAN.forEach(a=>{
   const re=new RegExp(a[0],'g');
   let m;
   while((m=re.exec(b[2]))){
    salah.push({kutipan:m[0],baris:+b[1],jenis:a[1],alasan:a[2],perbaikan:a[3](m)});
   }
  });
 });
 return salah;
}

function jawaban(init){
 try{
  const salah=cek(JSON.parse(init.body).contents[0].parts[0].text);
  if(!salah.length)return null;
  const baris=JSON.parse(init.body).contents[0].parts[0].text.split('\n').map(l=>/^(\d+)\| (.*\S.*)$/.exec(l)).filter(Boolean);
  const semuaSalah=baris.every(b=>salah.some(x=>x.baris===+b[1]));
  const hasil={
   verdict:semuaSalah?'salah':'sebagian',
   ringkasan:'🌙 Cek kilat Hana: baru pola dasar yang diperiksa, bagian lain belum tentu benar.',
   apresiasi:'',
   kesalahan:salah,
   saran:['Mau diperiksa lengkap? Besok tekan Ubah, ubah sedikit tulisanmu, lalu Periksa lagi.']
  };
  return new Response(JSON.stringify({candidates:[{content:{parts:[{text:JSON.stringify(hasil)}]}}]}),
   {status:200,headers:{'Content-Type':'application/json'}});
 }catch(_){return null}
}

const asli=window.fetch.bind(window);
window.fetch=async function(url,init){
 if(String(url).indexOf('/models/'+MODEL_TERAKHIR+':generateContent')<0)return asli(url,init);
 let res;
 try{res=await asli(url,init)}
 catch(e){
  const r=jawaban(init);
  if(r)return r;
  throw e;
 }
 if(res.status===429||res.status===404||res.status>=500)return jawaban(init)||res;
 return res;
};

/* ---------- Tolak pertanyaan saat tombol Periksa ditekan ---------- */
const TANYA=/^\s*(mana (yang|yg)|apa (bedanya|beda|perbedaan|artinya|arti)|apakah|gimana|bagaimana (cara|bilang)|kenapa|mengapa|boleh (tanya|nanya)|tolong (jelaskan|jelasin))(?![a-z])/i;
let toastTimer=0;
document.addEventListener('click',e=>{
 if(!(e.target.closest&&e.target.closest('#bnActions [data-act="saveCheck"]')))return;
 const ta=document.querySelector('#bnLive textarea.bn-body');
 /* baris bertanda ":" dianggap judul penjelasan, bukan pertanyaan */
 if(!ta||!ta.value.split('\n').some(l=>TANYA.test(l)&&l.indexOf(':')<0))return;
 e.stopPropagation();e.preventDefault();
 const t=document.getElementById('bnToast');
 if(!t)return;
 t.textContent='Tulis catatan bunpou-mu, bukan pertanyaan 🌸';
 t.classList.add('on');
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('on'),2600);
},true);

/* ---------- Ganti pesan teknis jadi suara Hana ---------- */
const PESAN=[
 [/Kuota harian/i,'Hana kelelahan hari ini 🌙 Besok kita lanjut lagi ya. Catatanmu sudah aman tersimpan.'],
 [/Kuota per menit/i,'Hana butuh napas sebentar 🍵 Coba lagi sekitar 1 menit ya.'],
 [/terhubung/i,'Hana tidak bisa dihubungi 📡 Cek internetmu ya.'],
 [/Gemini/i,'Hana lagi bingung 💭 Coba periksa lagi sebentar lagi ya.']
];
new MutationObserver(()=>{
 document.querySelectorAll('#bnNote .bn-notice.err').forEach(el=>{
  const p=PESAN.find(x=>x[0].test(el.textContent));
  if(p&&el.textContent!==p[1])el.textContent=p[1];
 });
}).observe(document.body||document.documentElement,{childList:true,subtree:true});
})();
