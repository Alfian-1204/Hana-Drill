/* Hana Drill — jlpt-n5.js (v2.0)
   Soal TIDAK disalin ke repo ini: diambil saat dibuka dari github.com/HosnainRafi/jlpt-n5-resource-pack
   (sumber asli: nihonez.com & minnanihongo.com). */
(function(){
'use strict';
const layar=document.getElementById('jlptScreen');
if(!layar)return;
const BASE='https://raw.githubusercontent.com/HosnainRafi/jlpt-n5-resource-pack/81957944f9a026fa710c7e9b5cc84a72164b91f6/';
const urut=(a,b)=>Array.from({length:b-a+1},(_,i)=>{const n=a+i;return n<7?'0'+n:String(n)});
const UJIAN=[['mock-test-2010-2011','2010–2011'],['mock-test-december-2012','Des 2012'],['mock-test-july-2013','Jul 2013'],['mock-test-july-2017','Jul 2017'],['practice-workbook-vol2-2018','Workbook 2018'],['mock-test-december-2021','Des 2021'],['mock-test-july-2024','Jul 2024'],['mock-test-july-2025','Jul 2025'],['korean-practice-test-1-2026','Latihan 2026']];
const LATIH={grammar:['Tata Bahasa',urut(1,26)],vocabulary:['Kosakata',urut(2,24)],kanji:['Kanji',urut(1,19)]};
const BAGIAN=[['Kosakata','語彙','fa-book','#6d5ef0'],['Tata Bahasa & Baca','文法・読解','fa-pen-nib','#e0568f'],['Listening','聴解','fa-headphones','#0f9d8a']];
const SIMPAN='hana_jlpt_n5_v1';
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ruby=s=>s.replace(/[\[［]([^\]］|｜]+)[|｜]([^\]］]+)[\]］]/g,'<ruby>$1<rt>$2</rt></ruby>');
/* HTML dari repo dibersihkan: hanya tag aman, semua atribut dibuang */
function aman(h){
 const d=new DOMParser().parseFromString(String(h||'').replace(/\n/g,'<br>'),'text/html');
 const jalan=n=>Array.from(n.childNodes).map(c=>{
  if(c.nodeType===3)return ruby(esc(c.textContent));
  if(c.nodeType!==1||/^(SCRIPT|STYLE)$/.test(c.tagName))return '';
  let t=c.tagName.toLowerCase();
  if(/underline/.test(c.getAttribute('style')||''))t='u';
  if(t==='br')return '<br>';
  return /^(u|b|strong|ruby|rt|p|div|table|tbody|tr|td|th)$/.test(t)?'<'+t+'>'+jalan(c)+'</'+t+'>':jalan(c);
 }).join('');
 return jalan(d.body);
}
const md=s=>ruby(esc(s)).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\n/g,'<br>');
function nilai(){try{return JSON.parse(localStorage.getItem(SIMPAN))||{}}catch(_){return {}}}
function catat(k,v){try{const n=nilai();if(!(n[k]>=v))n[k]=v;localStorage.setItem(SIMPAN,JSON.stringify(n))}catch(_){}}

const css=document.createElement('style');
css.textContent=`
#jlptScreen{color:var(--ink);padding-top:calc(12px + env(safe-area-inset-top))}
.jl-hero{display:flex;align-items:center;gap:14px;padding:22px 18px;border-radius:28px;color:#fff;margin-bottom:16px;background:linear-gradient(130deg,#3b2f7a,#b0447f 55%,#0f8a86);background-size:220% 220%;animation:jlG 9s ease infinite alternate}
.jl-hero h1{margin:0 0 6px;font-size:28px;font-weight:900}.jl-hero p{margin:0;font-size:12.5px;line-height:1.6;font-weight:700}
.jl-ring{flex:none;width:86px;height:86px;border-radius:50%;display:grid;place-items:center;background:conic-gradient(#ffe08a calc(var(--p)*1%),rgba(255,255,255,.22) 0)}
.jl-ring span{width:68px;height:68px;border-radius:50%;display:grid;place-items:center;background:#2b2250;color:#fff;font-weight:900;font-size:19px}
.jl-h{margin:18px 4px 10px;font-size:15px;font-weight:900}
.jl-box{display:flex;align-items:center;gap:14px;width:100%;margin-bottom:10px;padding:15px;border-radius:22px;border:0;color:#fff;background:linear-gradient(120deg,var(--c),color-mix(in srgb,var(--c) 55%,#111));font:inherit;text-align:left;box-shadow:0 10px 20px color-mix(in srgb,var(--c) 30%,transparent);animation:jlUp .4s backwards}
.jl-box>i{width:44px;height:44px;flex:none;display:grid;place-items:center;border-radius:15px;background:rgba(255,255,255,.2);font-size:18px}
.jl-box b{display:block;font-size:15.5px}.jl-box small{font-weight:700;opacity:.85}
.jl-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.jl-grid button{min-height:68px;border-radius:18px;border:2px solid var(--line);background:var(--s);color:var(--ink);font:900 15px inherit;animation:jlUp .3s backwards}
.jl-grid small{display:block;margin-top:3px;font-size:11px;color:var(--muted)}
.jl-top{display:flex;align-items:center;gap:10px;margin-bottom:10px}
.jl-back{flex:none;width:40px;height:40px;border-radius:50%;border:1.5px solid var(--line);background:var(--s);color:var(--ink)}
.jl-bar{flex:1;height:12px;border-radius:99px;background:var(--line);overflow:hidden}.jl-bar i{display:block;height:100%;background:linear-gradient(90deg,#e0568f,#ffb347);transition:width .4s}
.jl-tag{font-weight:900;font-size:13px;white-space:nowrap}
.jl-card{padding:18px 16px;border-radius:22px;background:var(--s);border:1.5px solid var(--line);margin-bottom:12px;line-height:2;font-size:16px;overflow-x:auto;animation:jlUp .3s}
.jl-card img,.jl-img{display:block;max-width:100%;height:auto;margin:8px auto;border-radius:12px;background:#fff}
.jl-card rt{font-size:10px}
.jl-o{display:flex;gap:12px;align-items:center;width:100%;margin-bottom:9px;padding:13px;border-radius:18px;border:2px solid var(--line);background:var(--s);color:var(--ink);font:700 16px inherit;text-align:left}
.jl-o em{flex:none;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-size:13px;background:var(--line)}
.jl-o.ok{border-color:var(--good);background:color-mix(in srgb,var(--good) 20%,var(--s));animation:jlPop .4s}
.jl-o.no{border-color:var(--bad);background:color-mix(in srgb,var(--bad) 20%,var(--s));animation:jlShake .4s}
.jl-next{width:100%;margin:6px 0 10px;padding:15px;border:0;border-radius:999px;background:var(--grad);color:#fff;font:900 15px inherit}
.jl-why{font-size:13.5px;line-height:1.75;border-left:6px solid var(--good)}.jl-why.x{border-left-color:var(--bad)}
.jl-audio{position:sticky;top:8px;z-index:6;margin-bottom:10px;padding:8px;border-radius:18px;background:var(--s);border:1.5px solid var(--line)}.jl-audio audio{width:100%}
.jl-note{margin:14px 6px;font-size:11.5px;line-height:1.6;color:var(--muted);text-align:center}
.jl-conf{position:fixed;top:-20px;z-index:99;font-size:20px;pointer-events:none;animation:jlFall 2.4s ease-in forwards}
@keyframes jlG{to{background-position:100% 100%}}
@keyframes jlUp{from{opacity:0;transform:translateY(12px)}}
@keyframes jlPop{50%{transform:scale(1.04)}}
@keyframes jlShake{25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}
@keyframes jlFall{to{transform:translateY(105vh) rotate(540deg)}}
`;
document.head.appendChild(css);

let soal=[],jwb=[],no=0,combo=0,kunci='',judul='',asal='home',tiket=0,ac=null;
const atas=(a,isi)=>'<div class="jl-top"><button type="button" class="jl-back" data-a="'+a+'" aria-label="Kembali"><i class="fa-solid fa-arrow-left"></i></button>'+(isi||'')+'</div>';
function bunyi(ok){
 try{
  ac=ac||new AudioContext();
  const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;
  o.frequency.setValueAtTime(ok?660:200,t);if(ok)o.frequency.setValueAtTime(990,t+.1);
  g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.28);
  o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.3);
  if(navigator.vibrate)navigator.vibrate(ok?30:[60,40,60]);
 }catch(_){}
}
function beranda(){
 tiket++;asal='home';
 const v=Object.values(nilai()),rata=v.length?Math.round(v.reduce((a,b)=>a+b,0)/v.length):0;
 layar.innerHTML='<div class="jl-hero"><div class="jl-ring" style="--p:'+rata+'"><span>'+rata+'%</span></div><div><h1>JLPT N5</h1><p>Latihan ujian lengkap dengan gambar, audio, dan pembahasan. '+v.length+' latihan sudah kamu selesaikan.</p></div></div>'+
  '<div class="jl-h">Simulasi Ujian</div>'+BAGIAN.map((b,i)=>'<button type="button" class="jl-box" style="--c:'+b[3]+';animation-delay:'+i*.08+'s" data-a="bag" data-v="'+i+'"><i class="fa-solid '+b[2]+'"></i><span><b>'+b[0]+'</b><small>'+b[1]+' · '+UJIAN.length+' paket</small></span></button>').join('')+
  '<div class="jl-h">Latihan Cepat</div>'+Object.keys(LATIH).map(k=>'<button type="button" class="jl-box" style="--c:#4a5d7a" data-a="kat" data-v="'+k+'"><i class="fa-solid fa-bolt"></i><span><b>'+LATIH[k][0]+'</b><small>'+LATIH[k][1].length+' paket</small></span></button>').join('')+
  '<p class="jl-note">Sumber: nihonez.com dan minnanihongo.com lewat repo HosnainRafi/jlpt-n5-resource-pack. Hak milik pemilik aslinya, untuk belajar pribadi.</p>';
}
let pilihan={};
function daftar(p){
 tiket++;if(p)pilihan=p;asal='list';
 const n=nilai(),b=pilihan.b;
 const isi=b!=null?UJIAN.map((u,i)=>[u[1],'u'+b+u[0],i]):LATIH[pilihan.k][1].map((x,i)=>['Paket '+(i+1),pilihan.k+x,x]);
 layar.innerHTML=atas('home','<span class="jl-tag">'+(b!=null?BAGIAN[b][0]:LATIH[pilihan.k][0])+'</span>')+'<div class="jl-grid">'+isi.map((x,i)=>'<button type="button" style="animation-delay:'+Math.min(i,12)*.03+'s" data-a="paket" data-v="'+x[2]+'">'+x[0]+'<small>'+(n[x[1]]==null?'belum':(n[x[1]]>=80?'⭐ ':'')+n[x[1]]+'%')+'</small></button>').join('')+'</div>';
}
async function muat(v){
 const t=++tiket,b=pilihan.b;
 layar.innerHTML=atas('list')+'<div class="jl-card">Memuat soal…</div>';
 try{
  const slug=b!=null?'jlpt-n5-'+UJIAN[+v][0]:'';
  const r=await fetch(BASE+(b!=null?'jlpt-n5-tests/'+slug+'/test.json':'minnanihongo-n5-quizzes/'+pilihan.k+'/jlpt-n5-'+pilihan.k+'-exercise-'+v+'.json'));
  if(!r.ok)throw 0;
  const d=await r.json();
  if(t!==tiket)return;
  if(b!=null){
   let i=0,dengar=0;soal=[];
   d.sections.forEach((s,si)=>s.subsections.forEach(m=>{
    const n=m.question_to-m.question_from+1,url=m.category==='listening'?(d.listening_audio||[])[dengar++]:'';
    d.questions.slice(i,i+n).forEach(q=>{
     const skrip=q.listening_script?'<b>Naskah audio</b><br>'+aman(q.listening_script)+'<br>'+aman(q.listening_script_translation)+'<br>':'';
     if(si===b)soal.push({petunjuk:m.description,teks:q.html||q.text,bacaan:q.passage,gambar:q.images||[],pilih:q.options.map(o=>o.text||o.label),benar:+q.correct_answer-1,bahas:skrip+(q.explanation?md(q.explanation):''),audio:url,cadang:url?BASE+'jlpt-n5-tests/'+slug+'/audio/'+url.split('/').pop():''});
    });
    i+=n;
   }));
   kunci='u'+b+UJIAN[+v][0];judul=UJIAN[+v][1];
  }else{
   soal=d.questions.map(q=>({teks:q.prompt,gambar:[],pilih:q.choices,benar:q.choices.indexOf(q.correct_answer),bahas:q.explanation?'<b>Kalimat lengkap:</b><br>'+esc(q.explanation):''}));
   kunci=pilihan.k+v;judul=LATIH[pilihan.k][0];
  }
  jwb=[];no=0;combo=0;pilihan.v=v;tampil();
 }catch(_){
  if(t===tiket)layar.innerHTML=atas('list')+'<div class="jl-card">Soal gagal dimuat. Cek internet, lalu buka lagi.</div>';
 }
}
const isiSoal=q=>(q.bacaan?'<div class="jl-card">'+aman(q.bacaan)+'</div>':'')+'<div class="jl-card">'+aman(q.teks)+q.gambar.map(g=>/^https:\/\//.test(g)?'<img class="jl-img" src="'+esc(g)+'" alt="Gambar soal">':'').join('')+'</div>';
function tampil(){
 const q=soal[no];
 if(!q)return hasil();
 /* pemutar audio dibiarkan hidup selama mondai-nya sama, supaya tidak terputus */
 let pemutar=layar.querySelector('.jl-audio');
 if(pemutar&&pemutar.dataset.u!==q.audio)pemutar=null;
 layar.innerHTML=atas('list','<div class="jl-bar"><i style="width:'+(no/soal.length*100)+'%"></i></div><span class="jl-tag">'+(combo>1?'🔥'+combo+' · ':'')+(no+1)+'/'+soal.length+'</span>')+
  '<div id="jlA"></div>'+(q.petunjuk?'<p class="jl-note">'+aman(q.petunjuk)+'</p>':'')+isiSoal(q)+
  q.pilih.map((c,i)=>'<button type="button" class="jl-o" data-a="jawab" data-v="'+i+'"><em>'+(i+1)+'</em><span>'+ruby(esc(c))+'</span></button>').join('')+'<div id="jlB"></div>';
 if(q.audio){
  if(!pemutar){
   pemutar=document.createElement('div');pemutar.className='jl-audio';pemutar.dataset.u=q.audio;
   pemutar.innerHTML='<audio controls preload="none" src="'+esc(q.audio)+'"></audio>';
   const a=pemutar.firstChild;
   a.onerror=()=>{if(a.src!==q.cadang)a.src=q.cadang};
  }
  layar.querySelector('#jlA').replaceWith(pemutar);
 }
 window.scrollTo(0,0);
}
function bahas(i){
 const q=soal[i],ok=jwb[i]===q.benar;
 return '<div class="jl-card jl-why'+(ok?'':' x')+'"><b>'+(ok?'✅ Benar!':'❌ Belum tepat')+'</b><br>Jawabanmu: '+ruby(esc(q.pilih[jwb[i]]))+'<br>Kunci: <b>'+ruby(esc(q.pilih[q.benar]))+'</b><br><br>'+(q.bahas||'Sumber tidak menyediakan pembahasan.')+
  '<button type="button" class="jl-next" data-a="hana" data-v="'+i+'">🌸 Minta Hana jelaskan (Bahasa Indonesia)</button></div>';
}
async function tanyaHana(btn,i){
 const q=soal[i];btn.disabled=true;btn.textContent='Hana sedang berpikir…';
 try{
  let key=localStorage.getItem('hana_gemini_key_v1');
  if(!key)throw 0;
  const teks='Soal JLPT N5: '+q.teks+'\nBacaan/naskah: '+(q.bacaan||'')+' '+q.bahas+'\nPilihan: '+q.pilih.map((c,n)=>(n+1)+'. '+c).join(' | ')+'\nKunci: '+(q.benar+1)+'. Jawaban murid: '+(jwb[i]+1)+'.\nJelaskan dalam bahasa Indonesia santai untuk pemula, maksimal 120 kata: kenapa kunci benar dan kenapa tiap pilihan lain salah. Tanpa tabel dan tanpa judul.';
  const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify({contents:[{parts:[{text:teks}]}]})});
  if(!r.ok)throw 0;
  const d=await r.json();
  const out=d.candidates[0].content.parts.map(p=>p.text||'').join('');
  if(!out)throw 0;
  btn.outerHTML='<div><br>🌸 '+md(out)+'</div>';
 }catch(_){btn.disabled=false;btn.textContent='Hana lagi istirahat 🌙 Coba lagi nanti'}
}
function hasil(){
 const b=soal.filter((q,i)=>jwb[i]===q.benar).length,s=Math.round(b/soal.length*100);
 catat(kunci,s);
 layar.innerHTML=atas('list','<span class="jl-tag">'+esc(judul)+'</span>')+'<div class="jl-hero"><div class="jl-ring" style="--p:'+s+'"><span>'+s+'%</span></div><div><h1>'+(s>=80?'Sugoi! 🎉':s>=50?'Lumayan! 💪':'Ganbatte! 🌱')+'</h1><p>Benar '+b+', salah '+(soal.length-b)+' dari '+soal.length+' soal.</p></div></div><button type="button" class="jl-next" data-a="ulang">Ulangi paket ini</button><div class="jl-h">Pembahasan (ketuk nomor)</div><div class="jl-grid">'+
  soal.map((q,i)=>'<button type="button" data-a="lihat" data-v="'+i+'">'+(i+1)+'<small>'+(jwb[i]===q.benar?'✅':'❌')+'</small></button>').join('')+'</div><div id="jlB"></div>';
 window.scrollTo(0,0);
 if(s>=80)for(let i=0;i<24;i++){
  const c=document.createElement('span');c.className='jl-conf';c.textContent=['🌸','✨','🎉'][i%3];
  c.style.left=Math.random()*96+'vw';c.style.animationDelay=Math.random()*.8+'s';
  document.body.appendChild(c);setTimeout(()=>c.remove(),3500);
 }
}
layar.addEventListener('click',e=>{
 const b=e.target.closest('[data-a]');if(!b)return;
 const a=b.dataset.a,v=b.dataset.v;
 if(a==='home')beranda();
 else if(a==='bag')daftar({b:+v});
 else if(a==='kat')daftar({k:v});
 else if(a==='list')daftar();
 else if(a==='paket')muat(v);
 else if(a==='ulang')muat(pilihan.v);
 else if(a==='lanjut'){no++;tampil()}
 else if(a==='hana')tanyaHana(b,+v);
 else if(a==='lihat'){const x=layar.querySelector('#jlB');x.innerHTML=isiSoal(soal[+v])+bahas(+v);x.scrollIntoView({behavior:'smooth'})}
 else if(a==='jawab'&&jwb[no]===undefined){
  const q=soal[no],ok=+v===q.benar;
  jwb[no]=+v;combo=ok?combo+1:0;bunyi(ok);
  if(!ok)b.classList.add('no');
  const k=layar.querySelector('.jl-o[data-v="'+q.benar+'"]');if(k)k.classList.add('ok');
  layar.querySelector('#jlB').innerHTML=bahas(no)+'<button type="button" class="jl-next" data-a="lanjut">'+(no+1<soal.length?'Lanjut':'Lihat hasil')+' <i class="fa-solid fa-arrow-right"></i></button>';
 }
});
/* audio berhenti kalau pindah menu */
new MutationObserver(()=>{if(!layar.classList.contains('active'))layar.querySelectorAll('audio').forEach(a=>a.pause())}).observe(layar,{attributes:true,attributeFilter:['class']});
beranda();
})();
