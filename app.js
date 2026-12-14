/* Hana Drill — app.js
   Inti aplikasi: halaman lesson, pengaturan ujian, kuis, hasil evaluasi, mode siang/malam.
   Data soal ada di lesson1.js, lesson2.js, ... (harus dimuat SEBELUM file ini). */
const V=HANA.V;
const M=HANA.M;
const $=id=>document.getElementById(id);let lesson=1,kind="kotoba",cfg={count:"5",dir:"idjp",order:"ordered",type:"typing",hint:"on"},pool=[],answers=[],pos=0,last={};
const shuffle=a=>{let b=a.slice();for(let i=b.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};
function show(id){document.querySelectorAll(".screen").forEach(x=>x.classList.remove("active"));$(id).classList.add("active");window.scrollTo({top:0,behavior:"smooth"})}
/* jumlah materi di card = jumlah kartu di "Baca Materi" (materi*.js); cadangan: items di lesson*.js */
function materiCount(n){const g=HANA.GUIDE&&HANA.GUIDE[n];return g&&g.length?g.length:M[n].items.length}
/* materi*.js dimuat SETELAH app.js, jadi angka di card diperbarui begitu semua script selesai dimuat */
document.addEventListener("DOMContentLoaded",()=>document.querySelectorAll("[data-mc]").forEach(el=>el.textContent=materiCount(+el.dataset.mc)+" materi"));
function renderHome(){$("lessonGrid").innerHTML=Object.keys(M).map(Number).filter(n=>n>=1&&n<=12&&V[n]).sort((a,b)=>a-b).map(n=>'<button class="lesson" data-lesson="'+n+'" style="--tint:'+["#ffe0ed","#e3e9ff","#dcf4e9","#fff0da","#e0f1fb","#ffe3e2","#eef6df","#dcf5f3","#f5e3f8","#fbf3d4","#e4e9fb","#ffe4ea"][n-1]+'"><div class="ltop"><span class="lico">'+M[n].emoji+'</span><span class="lnum">LESSON 0'+n+'</span></div><h3>Lesson '+n+'</h3><p>'+M[n].desc+'</p><div class="meta"><span class="pill">'+V[n].length+' kosakata</span><span class="pill" data-mc="'+n+'">'+materiCount(n)+' materi</span></div><span class="open">Pilih lesson →</span></button>').join("");document.querySelectorAll("[data-lesson]").forEach(b=>b.onclick=()=>openLesson(+b.dataset.lesson));var _l=Object.keys(M).map(Number).filter(n=>n>=1&&n<=12&&V[n]),_m=_l.length?Math.max.apply(null,_l):0,_a=document.getElementById("hanaLessonMax"),_b=document.getElementById("hanaLessonNext");if(_a)_a.textContent=_m;if(_b)_b.textContent=Math.min(_m+1,12)}
function openLesson(n){lesson=n;let oldKind=kind;kind="materi";let materiTotal=sourcePool().length;kind=oldKind;$("lessonTitle").textContent="LESSON "+n;$("lessonFocus").textContent=M[n].focus;$("lessonEmoji").textContent=M[n].emoji;$("bannerTitle").textContent="Lesson "+n;$("bannerDesc").textContent=M[n].desc;$("kotobaCount").textContent=V[n].length+" kosakata · Isian ketikan";$("materiCount").textContent=materiTotal+" soal unik · Isian / Pilihan ganda";$("setup").classList.add("hidden");show("lesson")}
function choose(k){kind=k;cfg={count:"5",dir:"idjp",order:"ordered",type:"typing",hint:"on"};$("setup").classList.remove("hidden");$("setupTitle").textContent=k==="kotoba"?"⚙️ Atur Ujian Kotoba":"⚙️ Atur Ujian Materi";$("typeField").classList.toggle("hidden",k==="kotoba");document.querySelectorAll("[data-hint]").forEach(x=>x.classList.toggle("sel",x.dataset.hint===cfg.hint));$("hintModeHelp").textContent="Petunjuk menampilkan panduan cara menjawab di tiap soal. Pilih Tanpa Petunjuk kalau kamu sudah percaya diri!";let total=k==="kotoba"?V[lesson].length:sourcePool().length;$("counts").innerHTML=["5","10","20","all"].map(v=>'<button class="choice '+(v==="5"?"sel":"")+'" data-count="'+v+'">'+(v==="all"?"Semua":v+" soal")+'</button>').join("");$("countHelp").textContent="Tersedia "+total+" soal unik pada bank "+(k==="kotoba"?"kosakata":"materi")+" lesson ini. Pilihan jumlah menyesuaikan bank soal.";bindChoices();$("setup").scrollIntoView({behavior:"smooth",block:"start"})}
function bindChoices(){document.querySelectorAll("[data-count]").forEach(b=>b.onclick=()=>{cfg.count=b.dataset.count;document.querySelectorAll("[data-count]").forEach(x=>x.classList.toggle("sel",x===b))});document.querySelectorAll("[data-dir]").forEach(b=>b.onclick=()=>{cfg.dir=b.dataset.dir;document.querySelectorAll("[data-dir]").forEach(x=>x.classList.toggle("sel",x===b))});document.querySelectorAll("[data-order]").forEach(b=>b.onclick=()=>{cfg.order=b.dataset.order;document.querySelectorAll("[data-order]").forEach(x=>x.classList.toggle("sel",x===b));$("orderHelp").textContent=cfg.order==="ordered"?"Urut mengikuti susunan materi dan kosakata sumber. Cocok untuk mengecek cakupan secara sistematis.":"Acak mencampur soal dari seluruh cakupan lesson. Cocok untuk menguji ingatan tanpa bergantung pada urutan sumber."});document.querySelectorAll("[data-type]").forEach(b=>b.onclick=()=>{cfg.type=b.dataset.type;document.querySelectorAll("[data-type]").forEach(x=>x.classList.toggle("sel",x===b));let total=sourcePool().length;$("countHelp").textContent="Tersedia "+total+" soal unik pada bank materi lesson ini. Pola Kalimat dan Kaiwa hanya dihitung pada mode Ketikan."});document.querySelectorAll("[data-hint]").forEach(b=>b.onclick=()=>{cfg.hint=b.dataset.hint;document.querySelectorAll("[data-hint]").forEach(x=>x.classList.toggle("sel",x===b));$("hintModeHelp").textContent=cfg.hint==="on"?"Petunjuk menampilkan panduan cara menjawab di tiap soal. Pilih Tanpa Petunjuk kalau kamu sudah percaya diri!":"Mode Tanpa Petunjuk aktif! Kotak petunjuk disembunyikan — tunjukkan kemampuan murnimu!"})}
const PATTERNS=HANA.PATTERNS;
const KAIWA=HANA.KAIWA;
function sourcePool(){
 if(kind==="kotoba")return V[lesson].map((v,i)=>({tag:"KOTOBA",source:"Kosakata "+(i+1),jp:v[0],kana:v[1],id:v[2],explain:"Kosakata ini tercantum pada daftar Kotoba Lesson "+lesson+". Cocokkan bentuk hiragana/katakana dengan arti Indonesianya."}));
 let base=M[lesson].items.map(v=>({tag:"MATERI",source:v[0],jp:v[1],kana:v[1],id:v[2],explain:v[3]}));
 if(lesson===1){
  const replaceBy=(prefix,variants,label)=>{const old=base.find(x=>x.source.startsWith(prefix));if(!old)return;const at=base.indexOf(old);base.splice(at,1,...variants.map((v,i)=>({...old,source:label+" · Variasi "+(i+1),jp:v.jp,kana:v.jp,id:v.id})));};
  replaceBy("1 ·",[{jp:"わたしはアルフィアンです。",id:"Saya Alfian."},{jp:"わたしはワンです。",id:"Saya Wan."},{jp:"わたしはダニエルです。",id:"Saya Daniel."}],"1 · Perkenalan diri");
  replaceBy("2 ·",[{jp:"インドネシアじんです。",id:"Saya orang Indonesia."},{jp:"にほんじんです。",id:"Saya orang Jepang."}],"2 · Asal negara");
  replaceBy("9 ·",[{jp:"しゅみはりょこうです。",id:"Hobi saya jalan-jalan."},{jp:"しゅみはおんがくです。",id:"Hobi saya musik."},{jp:"しゅみはどくしょです。",id:"Hobi saya membaca."}],"9 · Hobi");
  replaceBy("10 ·",[{jp:"しゅみはりょこうとえいがです。",id:"Hobi saya jalan-jalan dan menonton film."},{jp:"しゅみはサッカーとテニスです。",id:"Hobi saya sepak bola dan tenis."},{jp:"しゅみはおんがくとりょうりです。",id:"Hobi saya musik dan memasak."}],"10 · Dua hobi");
 }
 if(cfg.type==="typing"){
  (PATTERNS[lesson]||[]).forEach((x,i)=>base.push({tag:"POLA KALIMAT",source:"Pola Kalimat "+(i+1),blank:x[0],answers:x[1],explain:x[2],special:true}));
  (KAIWA[lesson]||[]).forEach((x,i)=>base.push({tag:"KAIWA",source:"Kaiwa "+(i+1),blank:x[0],answers:x[1],explain:x[2],special:true}));
 }
 return base;
}
function build(){pool=sourcePool();if(kind==="materi"&&cfg.type==="typing"){let normal=pool.filter(q=>!q.special),patterns=pool.filter(q=>q.tag==="POLA KALIMAT"),kaiwa=pool.filter(q=>q.tag==="KAIWA"),mixed=[];for(let i=0;i<Math.max(normal.length,patterns.length,kaiwa.length);i++){if(normal[i])mixed.push(normal[i]);if(patterns[i])mixed.push(patterns[i]);if(kaiwa[i])mixed.push(kaiwa[i])}pool=mixed}if(cfg.order==="random")pool=shuffle(pool);let count=cfg.count==="all"?pool.length:Math.min(+cfg.count,pool.length);pool=pool.slice(0,count);answers=pool.map(()=>({value:"",chosen:"",options:null}));pos=0;last={lesson:lesson,kind:kind,cfg:Object.assign({},cfg)};$("quizTitle").textContent=kind==="kotoba"?"Ujian Kotoba":"Ujian Materi";$("quizMeta").textContent="Lesson "+lesson+" · "+(cfg.dir==="idjp"?"Indonesia → Jepang":"Jepang → Indonesia")+" · "+(cfg.order==="ordered"?"Urut":"Acak")+" · "+(cfg.type==="typing"?"Mengetik":"Pilihan ganda")+" · "+(cfg.hint==="on"?"Pakai Petunjuk":"Tanpa Petunjuk");renderQ();show("quiz")}
function norm(s){return String(s||"").toLowerCase().normalize("NFKC").replace(/[。、．・.,!?:"'’「」『』()\[\]〜~\-\s]/g,"")}
function opts(q){let f=cfg.dir==="idjp"?"kana":"id",right=cfg.dir==="idjp"?(q.kana||q.jp):q.id;let others=sourcePool().filter(x=>norm(x[f]||x.jp)!==norm(right));let distract=shuffle([...new Set(others.map(x=>x[f]||x.jp).filter(Boolean))]).slice(0,3);return shuffle([right].concat(distract))}
function renderQ(){
 let q=pool[pos],a=answers[pos],toJP=cfg.dir==="idjp";
 $("progressText").textContent="SOAL "+(pos+1)+" / "+pool.length;
 $("answeredText").textContent="Terjawab: "+answers.filter(x=>x.value||x.chosen).length;
 $("progressFill").style.width=((pos+1)/pool.length*100)+"%";
 $("qTag").textContent=q.tag+(q.special?"":" · "+(toJP?"INDONESIA → JEPANG":"JEPANG → INDONESIA"));
 $("qPromptLbl").textContent=q.tag==="KAIWA"?"PERCAKAPAN SOAL":(q.tag==="POLA KALIMAT"?"KALIMAT SOAL":"SOAL");
 $("prompt").textContent=q.special?q.blank:(toJP?q.id:(q.kana||q.jp));
 $("prompt").style.whiteSpace="pre-line";

 const showHint=cfg.hint!=="off";
 $("qExplainBox").classList.toggle("hidden",!showHint);
 const hintText=q.special?(q.tag==="POLA KALIMAT"?"Lengkapi bagian kosong dengan partikel atau unsur kalimat yang tepat. Ketik jawaban dalam hiragana/katakana.":"Lengkapi percakapan berdasarkan konteks. Ketik jawaban dalam hiragana/katakana."):(kind==="kotoba"?(toJP?"Ketik kosakata Jepang yang sesuai.":"Ketik arti dalam bahasa Indonesia."):(toJP?"Tuliskan ungkapan bahasa Jepang yang sesuai dengan arti ini.":"Terjemahkan pola/ungkapan ini ke bahasa Indonesia."));
 $("hint").innerHTML='<span class="petunjuk-tag">💡 PETUNJUK :</span> '+esc(hintText);

 $("typing").classList.toggle("hidden",cfg.type!=="typing");
 $("options").classList.toggle("hidden",cfg.type!=="mcq");
 if(cfg.type==="typing"){$("answer").value=a.value;$("answer").placeholder=q.special?"Ketik bagian yang kosong…":(toJP?"Ketik dalam bahasa Jepang…":"Ketik dalam bahasa Indonesia…")}
 else{if(!a.options)a.options=opts(q);$("options").innerHTML=a.options.map(o=>'<button class="opt '+(a.chosen===o?"chosen":"")+'" data-opt="'+encodeURIComponent(o)+'">'+o+'</button>').join("");document.querySelectorAll("[data-opt]").forEach(b=>b.onclick=()=>{a.chosen=decodeURIComponent(b.dataset.opt);renderQ()})}
 $("prev").disabled=pos===0;$("next").textContent=pos===pool.length-1?"Selesai & Evaluasi ✓":"Next →"
}
function save(){if(cfg.type==="typing")answers[pos].value=$("answer").value.trim()}
function next(){save();if(pos<pool.length-1){pos++;renderQ()}else finish()}
/* variasi kunci: "A／B", "A / B", dan keterangan dalam kurung boleh tidak diketik */
function variants(s){s=String(s||"");let bare=s.replace(/\s*[（(][^（）()]*[）)]/g,"");return [s,bare].concat(bare.split(/[\/／]/)).filter(x=>norm(x))}
/* ubah kanji hasil konversi keyboard (mis. 私, 名前) menjadi kana sesuai daftar kotoba */
let KANJI=null;
function toKana(s){if(!KANJI)KANJI=Object.values(V).flat().filter(v=>/[一-龯]/.test(v[0])).map(v=>[v[0].replace(/[～〜]/g,""),v[1].replace(/[～〜]/g,"").split("／")[0]]).filter(v=>v[0].length>1||v[0]==="私").sort((a,b)=>b[0].length-a[0].length);return KANJI.reduce((t,v)=>t.split(v[0]).join(v[1]),String(s))}
function correct(q,a){let val=cfg.type==="typing"?a.value:a.chosen;if(!val)return false;let toJP=cfg.dir==="idjp",keys;
 if(q.special)keys=q.answers||[];
 else if(toJP){keys=[q.kana,q.jp];if(q.tag==="KOTOBA")V[lesson].forEach(v=>{if(v[2]===q.id)keys.push(v[0],v[1])})}
 else keys=[q.id].concat(q.alt||[]);
 let accepted=keys.flatMap(variants).map(norm),tries=[norm(val)];if(toJP||q.special)tries.push(norm(toKana(val)));
 return tries.some(t=>t&&accepted.includes(t))}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function finish(){save();let n=pool.length,ok=pool.filter((q,i)=>correct(q,answers[i])).length,p=Math.round(ok/n*100);$("score").textContent=p+"%";$("resultTitle").textContent=p>=90?"すばらしい！ Luar biasa!":p>=70?"Bagus! Terus pertahankan!":p>=50?"Awal yang baik! Terus berlatih!":"Jangan menyerah, latihan lagi ya!";$("resultMessage").textContent="Kamu menjawab benar "+ok+" dari "+n+" soal. Pelajari pembahasan untuk memperkuat pemahaman.";$("resultSub").textContent="Lesson "+lesson+" · "+(kind==="kotoba"?"Ujian Kotoba":"Ujian Materi")+" · "+(cfg.hint==="on"?"Pakai Petunjuk":"Tanpa Petunjuk");$("correct").textContent=ok;$("wrong").textContent=n-ok;$("total").textContent=n;$("reviews").innerHTML=pool.map((q,i)=>{let good=correct(q,answers[i]),user=cfg.type==="typing"?answers[i].value:answers[i].chosen,right=q.special?(q.answers||[]).join(" / "):(cfg.dir==="idjp"?(q.kana||q.jp):q.id),prompt=q.special?q.blank:(cfg.dir==="idjp"?q.id:(q.kana||q.jp));return '<article class="review"><div class="rtop"><span>SOAL '+(i+1)+' · '+esc(q.source)+'</span><span class="'+(good?"good":"bad")+'">'+(good?"✓ BENAR":"✕ SALAH")+'</span></div><h4 style="white-space:pre-line">'+esc(prompt)+'</h4><p>Jawabanmu: <b class="user-answer">'+(user?esc(user):"— belum dijawab —")+'</b></p><p>Jawaban benar: <b class="good">'+esc(right)+'</b></p><div class="explain"><b>📖 Pembahasan</b><br>'+esc(q.explain)+'</div></article>'}).join("");show("result")}
$("kotobaBtn").onclick=()=>choose("kotoba");$("materiBtn").onclick=()=>choose("materi");$("begin").onclick=build;$("prev").onclick=()=>{save();if(pos>0){pos--;renderQ()}};$("next").onclick=next;$("answer").addEventListener("input",()=>answers[pos].value=$("answer").value);function openExitModal(){$("exitModal").classList.add("open");$("stayExam").focus()}function closeExitModal(){$("exitModal").classList.remove("open")}$("quit").onclick=openExitModal;$("stayExam").onclick=closeExitModal;$("leaveExam").onclick=()=>{closeExitModal();show("lesson")};$("exitModal").addEventListener("click",e=>{if(e.target===$("exitModal"))closeExitModal()});document.addEventListener("keydown",e=>{if(e.key==="Escape"&&$("exitModal").classList.contains("open"))closeExitModal()});$("resultHome").onclick=()=>show("home");$("homebtn").onclick=()=>{if($("quiz").classList.contains("active"))openExitModal();else show("home")};$("browse").onclick=()=>$("lessonGrid").scrollIntoView({behavior:"smooth"});document.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>show(b.dataset.go));

function syncThemeColor(){const night=document.body.classList.contains("night");const isMono=document.body.classList.contains("theme-mono");document.documentElement.classList.toggle("night",night);document.documentElement.classList.toggle("theme-mono",isMono);const tc=isMono?(night?"#131a22":"#f2f5f9"):(night?"#17152a":"#fff7fb");const m=document.querySelector('meta[name="theme-color"]');if(m)m.content=tc;const lb=document.getElementById("liveBadge");if(lb&&lb.dataset.sync)lb.style.background=tc}
window.syncThemeColor=syncThemeColor;

/* TERAPKAN CUSTOM WARNA PER AKUN SECARA INSTAN */
(function initSavedVariant(){
 try{
  const rawAuth=localStorage.getItem('hana_auth_v7')||sessionStorage.getItem('hana_auth_v7')||'null';
  const auth=JSON.parse(rawAuth);
  if(auth&&auth.key){
   const cached=localStorage.getItem('hana_theme_variant_v1_'+auth.key)||auth.themeVariant||'sakura';
   if(cached==='mono'){
    document.documentElement.classList.add('theme-mono');
    document.body.classList.add('theme-mono');
   }
  }
 }catch(_){}
})();

/* AUTO-SYNC LIGHT/NIGHT MODE DENGAN SISTEM HP + OVERRIDE MANUAL */
(function initThemeSync(){
 const THEME_KEY='hana_theme_pref_v7';
 const mq=window.matchMedia?window.matchMedia('(prefers-color-scheme: dark)'):null;
 const applyNight=(isNight)=>{
  document.body.classList.toggle('night',!!isNight);
  if($('theme'))$('theme').textContent=isNight?'☀️':'🌙';
  syncThemeColor();
 };
 let savedPref=null;
 try{savedPref=localStorage.getItem(THEME_KEY)}catch(_){}
 if(savedPref==='dark'||savedPref==='light'){
  applyNight(savedPref==='dark');
 }else{
  applyNight(!!(mq&&mq.matches));
 }
 if(mq){
  const onSysChange=e=>{
   let curPref=null;
   try{curPref=localStorage.getItem(THEME_KEY)}catch(_){}
   if(curPref!=='dark'&&curPref!=='light'){
    applyNight(!!e.matches);
   }
  };
  if(mq.addEventListener)mq.addEventListener('change',onSysChange);
  else if(mq.addListener)mq.addListener(onSysChange);
 }
 $('theme').onclick=()=>{
  const nextNight=!document.body.classList.contains('night');
  applyNight(nextNight);
  try{localStorage.setItem(THEME_KEY,nextNight?'dark':'light')}catch(_){}
  pushPref(nextNight?'dark':'light');
 };

 /* SIMPAN PILIHAN SIANG/MALAM KE AKUN (players/{key}/themePref) AGAR TIDAK HILANG SAAT CACHE DIHAPUS */
 const authKey=()=>{try{const a=JSON.parse(sessionStorage.getItem('hana_auth_v7')||localStorage.getItem('hana_auth_v7')||'null');return a&&a.key?a.key:''}catch(_){return ''}};
 const cloud=k=>window.HanaDB?window.HanaDB.ref('players/'+k+'/themePref'):null;
 function pushPref(v){
  const k=authKey(),r=k&&cloud(k);
  if(r){try{r.set(v).catch(()=>{})}catch(_){}}
 }
 let syncedKey='';
 function pullPref(){
  const k=authKey();
  if(!k){syncedKey='';return}
  if(k===syncedKey||!window.HanaDB)return;
  syncedKey=k;
  try{
   cloud(k).once('value').then(snap=>{
    if(authKey()!==k)return;
    const v=snap&&snap.val?snap.val():null;
    if(v==='dark'||v==='light'){
     try{localStorage.setItem(THEME_KEY,v)}catch(_){}
     applyNight(v==='dark');
    }else{
     /* belum ada di akun: kirim pilihan yang sudah ada di perangkat ini */
     let loc=null;try{loc=localStorage.getItem(THEME_KEY)}catch(_){}
     if(loc==='dark'||loc==='light')pushPref(loc);
    }
   }).catch(()=>{syncedKey=''});
  }catch(_){syncedKey=''}
 }
 pullPref();
 setInterval(pullPref,700);
})();

renderHome();

/* muat editor materi (judul, tabel, format teks) */
(function(){const s=document.createElement("script");s.src="materi-editor.js?v=1";document.body.appendChild(s)})();
