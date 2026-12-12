/* Hana Drill — jlpt-n5.js (v1.0)
   Halaman latihan JLPT N5. Soal TIDAK disalin ke repo ini: diambil saat dibuka dari
   github.com/HosnainRafi/jlpt-n5-resource-pack (sumber asli: minnanihongo.com). */
(function(){
'use strict';
const layar=document.getElementById('jlptScreen');
if(!layar)return;
const BASE='https://raw.githubusercontent.com/HosnainRafi/jlpt-n5-resource-pack/81957944f9a026fa710c7e9b5cc84a72164b91f6/minnanihongo-n5-quizzes/';
const urut=(a,b)=>Array.from({length:b-a+1},(_,i)=>{const n=a+i;return n<7?'0'+n:String(n)});
const KAT={
 grammar:{nama:'Tata Bahasa',jp:'文法',ikon:'fa-pen-nib',paket:urut(1,26)},
 vocabulary:{nama:'Kosakata',jp:'語彙',ikon:'fa-book',paket:urut(2,24)},
 kanji:{nama:'Kanji',jp:'漢字',ikon:'fa-language',paket:urut(1,19)}
};
const SIMPAN='hana_jlpt_n5_v1';
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function nilai(){try{return JSON.parse(localStorage.getItem(SIMPAN))||{}}catch(_){return {}}}
function catat(k,v){try{const n=nilai();if(!(n[k]>=v))n[k]=v;localStorage.setItem(SIMPAN,JSON.stringify(n))}catch(_){}}

const css=document.createElement('style');
css.textContent=`
#jlptScreen{color:var(--ink);padding-top:calc(12px + env(safe-area-inset-top))}
.jl-hero{padding:22px 18px;border-radius:26px;background:var(--grad);color:#fff;margin-bottom:14px}
.jl-hero h1{margin:0 0 8px;font-size:26px;font-weight:900}
.jl-hero p{margin:0;font-size:13.5px;line-height:1.6;font-weight:600}
.jl-box{display:flex;align-items:center;gap:14px;width:100%;margin-bottom:10px;padding:14px;border-radius:20px;border:1.5px solid var(--line);background:var(--s);color:var(--ink);font:inherit;text-align:left;cursor:pointer}
.jl-box>i{width:42px;height:42px;flex:none;display:grid;place-items:center;border-radius:14px;background:var(--grad);color:#fff}
.jl-box b{display:block;font-size:15px}.jl-box small{color:var(--muted);font-weight:700}
.jl-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.jl-grid button{min-height:64px;border-radius:16px;border:1.5px solid var(--line);background:var(--s);color:var(--ink);font:900 16px inherit}
.jl-grid small{display:block;font-size:11px;color:var(--muted)}
.jl-back{margin:0 0 12px;padding:9px 16px;border-radius:999px;border:1.5px solid var(--line);background:var(--s);color:var(--ink);font:800 13px inherit}
.jl-q{padding:20px 16px;border-radius:22px;background:var(--s);border:1.5px solid var(--line);font-size:19px;line-height:1.8;font-weight:700;margin-bottom:12px}
.jl-o{display:block;width:100%;margin-bottom:9px;padding:14px;border-radius:16px;border:2px solid var(--line);background:var(--s);color:var(--ink);font:700 16px inherit;text-align:left}
.jl-o.ok{border-color:var(--good);background:color-mix(in srgb,var(--good) 18%,var(--s))}
.jl-o.no{border-color:var(--bad);background:color-mix(in srgb,var(--bad) 18%,var(--s))}
.jl-next{width:100%;padding:15px;border:0;border-radius:999px;background:var(--grad);color:#fff;font:900 15px inherit}
.jl-note{margin:14px 6px;font-size:11.5px;line-height:1.6;color:var(--muted);text-align:center}
`;
document.head.appendChild(css);

let kat='',paket='',soal=[],no=0,benar=0,tiket=0;
const tombol=(a,t)=>'<button type="button" class="jl-back" data-a="'+a+'"><i class="fa-solid fa-arrow-left"></i> '+t+'</button>';
function beranda(){
 tiket++;
 layar.innerHTML='<div class="jl-hero"><h1>JLPT N5</h1><p>Tempat latihan buat persiapan JLPT N5, level paling dasar. Pilih kategori, pilih paket, lalu jawab soalnya. Jawaban benar langsung kelihatan.</p></div>'+
  Object.keys(KAT).map(k=>'<button type="button" class="jl-box" data-a="kat" data-v="'+k+'"><i class="fa-solid '+KAT[k].ikon+'"></i><span><b>'+KAT[k].nama+' · '+KAT[k].jp+'</b><small>'+KAT[k].paket.length+' paket latihan</small></span></button>').join('')+
  '<p class="jl-note">Sumber soal: minnanihongo.com, lewat repo HosnainRafi/jlpt-n5-resource-pack. Hak milik pemilik aslinya. Untuk belajar pribadi, butuh internet.</p>';
}
function daftar(){
 tiket++;
 const n=nilai();
 layar.innerHTML=tombol('home','JLPT N5')+'<div class="jl-grid">'+KAT[kat].paket.map((p,i)=>{
  const s=n[kat+p];
  return '<button type="button" data-a="paket" data-v="'+p+'">'+(i+1)+'<small>'+(s==null?'belum':s+'%')+'</small></button>';
 }).join('')+'</div>';
}
async function muat(){
 const t=++tiket;
 layar.innerHTML=tombol('list','Daftar paket')+'<div class="jl-q">Memuat soal…</div>';
 try{
  const r=await fetch(BASE+kat+'/jlpt-n5-'+kat+'-exercise-'+paket+'.json');
  if(!r.ok)throw 0;
  const d=await r.json();
  if(t!==tiket)return;
  soal=d.questions;no=0;benar=0;tampil();
 }catch(_){
  if(t===tiket)layar.innerHTML=tombol('list','Daftar paket')+'<div class="jl-q">Soal gagal dimuat. Cek internet, lalu buka paketnya lagi.</div>';
 }
}
function tampil(){
 const q=soal[no];
 if(!q){
  const s=Math.round(benar/soal.length*100);
  catat(kat+paket,s);
  layar.innerHTML=tombol('list','Daftar paket')+'<div class="jl-q" style="text-align:center">Selesai!<br><span style="font-size:44px">'+s+'%</span><br>Benar '+benar+' dari '+soal.length+'</div><button type="button" class="jl-next" data-a="paket" data-v="'+paket+'">Ulangi</button>';
  return;
 }
 layar.innerHTML=tombol('list','Daftar paket')+'<p class="jl-note">Soal '+(no+1)+' dari '+soal.length+'</p><div class="jl-q">'+esc(q.prompt)+'</div>'+
  q.choices.map((c,i)=>'<button type="button" class="jl-o" data-a="jawab" data-v="'+i+'">'+esc(c)+'</button>').join('');
}
layar.addEventListener('click',e=>{
 const b=e.target.closest('[data-a]');if(!b)return;
 const a=b.dataset.a,v=b.dataset.v;
 if(a==='home')beranda();
 else if(a==='kat'){kat=v;daftar()}
 else if(a==='list')daftar();
 else if(a==='paket'){paket=v;muat()}
 else if(a==='lanjut'){no++;tampil();window.scrollTo(0,0)}
 else if(a==='jawab'&&!layar.querySelector('[data-a="lanjut"]')){
  const q=soal[no],ok=q.choices[+v]===q.correct_answer;
  if(ok)benar++;else b.classList.add('no');
  layar.querySelectorAll('.jl-o').forEach(x=>{if(q.choices[+x.dataset.v]===q.correct_answer)x.classList.add('ok')});
  layar.insertAdjacentHTML('beforeend','<button type="button" class="jl-next" data-a="lanjut">Lanjut</button>');
 }
});
beranda();
})();
