/* Hana Drill — tambahan.js
   Lapisan tambahan di atas app.js. Urutan blok jangan diubah.
   Tiap blok dibungkus try/catch supaya error di satu blok tidak menghentikan blok lain. */

/* SAKLAR SOAL TAMBAHAN (blok 3)
   false = perilaku sama persis seperti Hana_Drill_v3.html sebelum dipecah (blok ini dulu error sintaks, jadi tidak pernah jalan).
   true  = aktifkan variasi soal & jawaban alternatif dari data EXTRA di lesson1-3.js (bank soal Materi jauh lebih banyak). */
var SOAL_TAMBAHAN_AKTIF=false;

/* ===== 1. efek visual, kelopak, carousel lesson, kuis & hasil ===== */
try{
(function(){
const mk=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const $$=s=>[...document.querySelectorAll(s)];
const rnd=(a,b)=>a+Math.random()*(b-a);
const petal=(host,o)=>{o=o||{};const p=mk('i','petal');p.style.cssText='left:'+rnd(0,100)+'%;--sz:'+rnd(10,20)+'px;--d:'+rnd(o.min||9,o.max||17)+'s;--dl:'+(o.delay?rnd(0,o.delay):-rnd(0,15))+'s';host.appendChild(p)};
const layer=mk('div');layer.id='petals';document.body.prepend(layer);
for(let i=0;i<14;i++)petal(layer);
const burst=()=>{const h=mk('div');h.style.cssText='position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:9998';for(let i=0;i<44;i++)petal(h,{min:2.6,max:5,delay:1.2});document.body.appendChild(h);setTimeout(()=>h.remove(),7000)};
window.__hanaBurst=burst;
document.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;for(let i=0;i<6;i++){const s=mk('span','spark',['✨','🌸','💖'][i%3]),a=rnd(0,6.28),r=rnd(24,58);s.style.cssText='left:'+e.clientX+'px;top:'+e.clientY+'px;--x:'+Math.cos(a)*r+'px;--y:'+Math.sin(a)*r+'px';document.body.appendChild(s);setTimeout(()=>s.remove(),700)}});
const nV=Object.values(V).reduce((a,b)=>a+b.length,0),nM=Object.values(M).reduce((a,b)=>a+b.items.length,0);
$('hstats').innerHTML=[[Object.keys(M).length,'Lesson aktif'],[nV,'Kosakata'],[nM,'Materi']].map(x=>'<div class="hstat"><b>'+x[0]+'</b>'+x[1]+'</div>').join('');

window.__mascotPhrases=['がんばろう！','一歩ずつ、がんばろう 🌸','すごい！その調子！','今日もいっしょに練習しよう！','きっとできるよ！','Tap aku lagi~'];
window.__mascotIdx=0;
let autoMascotTimer=null;
function scheduleMascotAuto(){
 clearInterval(autoMascotTimer);
 autoMascotTimer=setInterval(()=>{
  if(!$('home')||!$('home').classList.contains('active'))return;
  if(typeof window.__sayMascot==='function')window.__sayMascot(false);
 },4200);
}
window.__sayMascot=function(resetIdx){
 const b=$('bubble'),m=$('mascot'),list=window.__mascotPhrases||['がんばろう！'];
 if(!b||!m)return;
 if(resetIdx)window.__mascotIdx=0;
 else window.__mascotIdx=(window.__mascotIdx+1)%list.length;
 b.textContent=list[window.__mascotIdx];
 b.classList.remove('pop');m.classList.remove('hop');void b.offsetWidth;b.classList.add('pop');m.classList.add('hop');
};
$('mascot').onclick=()=>{
 window.__sayMascot(false);
 scheduleMascotAuto();
};
scheduleMascotAuto();

const app=document.querySelector('.app'),setup=$('setup'),shade=mk('div');shade.id='sheetShade';app.appendChild(shade);
const cb=mk('button','sclose','✕');cb.setAttribute('aria-label','Tutup pengaturan');setup.prepend(cb);
const closeSheet=()=>setup.classList.add('hidden');
cb.onclick=shade.onclick=closeSheet;
let sheetTimers=[],lastTapY=0;
['pointerdown','touchstart','click'].forEach(ev=>document.addEventListener(ev,e=>{try{const t=(e.touches&&e.touches[0])||e;if(typeof t.clientY==='number')lastTapY=t.clientY}catch(_){}},true));
const SHEET_PROPS=['animation','transform','top','bottom','max-height'];
function fixSheet(){try{
 if(setup.classList.contains('hidden'))return;
 const ih=window.innerHeight||document.documentElement.clientHeight,sh=(window.screen&&screen.height)||0;
 setup.style.animation='none';setup.style.transform='translateX(-50%)';
 const r=setup.getBoundingClientRect(),base=sh||ih;
 const oversized=sh>0&&ih>sh+80;
 const offscreen=r.top>=ih-60||r.bottom>ih+4||r.height<200;
 if(oversized){
  const H=Math.min(setup.scrollHeight,Math.round(base*.62));
  const top=Math.max(8,Math.min(lastTapY-H*.5,ih-H-8));
  setup.style.maxHeight=H+'px';setup.style.bottom='auto';setup.style.top=top+'px';
 }else if(offscreen){
  setup.style.maxHeight=Math.round(base*.85)+'px';setup.style.top='auto';setup.style.bottom='0';
 }
}catch(e){}}
new MutationObserver(()=>{const on=!setup.classList.contains('hidden');shade.classList.toggle('on',on);document.body.style.overflow=on?'hidden':'';if(!on)$$('.exam').forEach(e=>e.classList.remove('picked'));
 sheetTimers.forEach(clearTimeout);sheetTimers=[];SHEET_PROPS.forEach(k=>setup.style.removeProperty(k));
 if(on){sheetTimers=[60,350,800].map(ms=>setTimeout(fixSheet,ms))}
}).observe(setup,{attributes:true,attributeFilter:['class']});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!setup.classList.contains('hidden'))closeSheet()});
const _choose=choose;window.choose=function(k){_choose(k);$('kotobaBtn').classList.toggle('picked',k==='kotoba');$('materiBtn').classList.toggle('picked',k==='materi')};
const _show=show;window.show=function(id){closeSheet();_show(id)};
const qn=mk('div','qnav');qn.id='qnav';$('quiz').insertBefore(qn,document.querySelector('#quiz .qcard'));
let lastPos=-1;
window.__resetQuizNav=function(){lastPos=-1};
const done=i=>!!(answers[i]&&(answers[i].value||answers[i].chosen));
const _rq=renderQ;window.renderQ=function(){_rq();
  qn.innerHTML=pool.map((q,i)=>'<button class="qdot'+(i===pos?' cur':'')+(done(i)?' done':'')+'" data-i="'+i+'" aria-label="Soal '+(i+1)+'">'+(i+1)+'</button>').join('');
  const c=qn.querySelector('.cur');if(c)qn.scrollLeft=c.offsetLeft-qn.clientWidth/2+c.offsetWidth/2;
  if(pos!==lastPos){const card=document.querySelector('#quiz .qcard');card.classList.remove('qin');void card.offsetWidth;card.classList.add('qin');lastPos=pos}
  const q=pool[pos],kai=q.tag==='KAIWA';document.querySelector('#quiz .qcard').classList.toggle('kaiwa',kai);if(kai){$('prompt').innerHTML=chatHTML(q.blank);fillBlank(answers[pos].value)}};
qn.onclick=e=>{const b=e.target.closest('.qdot');if(!b)return;save();pos=+b.dataset.i;renderQ()};
$('answer').addEventListener('input',()=>{const d=qn.children[pos];if(d)d.classList.toggle('done',!!$('answer').value.trim())});
const _build=build;window.build=function(){lastPos=-1;_build()};$('begin').onclick=window.build;
const rb=document.querySelector('.resultbox'),ring=mk('div','ring'),rm=mk('div','rmascot');
ring.appendChild($('score'));rb.insertBefore(ring,$('resultTitle'));rb.prepend(rm);
const fl=mk('div','filters','<button class="fbtn on" data-f="all">Semua</button><button class="fbtn" data-f="bad">Salah</button><button class="fbtn" data-f="ok">Benar</button>');$('reviews').before(fl);
fl.onclick=e=>{const b=e.target.closest('.fbtn');if(!b)return;fl.querySelectorAll('.fbtn').forEach(x=>x.classList.toggle('on',x===b));$('reviews').dataset.f=b.dataset.f};
const _fin=finish;window.finish=function(){_fin();
  const p=parseInt($('score').textContent)||0;let t0=null;
  const step=ts=>{t0=t0||ts;const k=Math.min((ts-t0)/1100,1),e=1-Math.pow(1-k,3);$('score').textContent=Math.round(p*e)+'%';ring.style.setProperty('--p',p*e);if(k<1)requestAnimationFrame(step)};
  ring.style.setProperty('--p',0);$('score').textContent='0%';requestAnimationFrame(step);
  rm.textContent=p>=90?'🏆':p>=70?'🎉':p>=50?'🌱':'💪';if(p>=70)setTimeout(burst,350);
  $$('#reviews .review').forEach((a,i)=>{const q=pool[i],ok=!!a.querySelector('.rtop .good'),u=cfg.type==='typing'?answers[i].value:answers[i].chosen,toJP=cfg.dir==='idjp',kw=q.tag==='KAIWA',
    right=q.special?(q.answers||[]).join(' / '):(toJP?(q.kana||q.jp):q.id),prompt=q.special?q.blank:(toJP?q.id:(q.kana||q.jp));
    a.className='review '+(ok?'ok':'no open');a.style.animationDelay=Math.min(i,8)*60+'ms';
    a.innerHTML='<div class="rh"><span class="rnum">'+(i+1)+'</span><div class="rmeta">'+esc(q.source)+'</div><span class="rstat">'+(ok?'🎉 Benar':'💭 Salah')+'</span></div><div class="rb"><div class="rq'+(kw?' kw':'')+'">'+(kw?chatHTML(q.blank,u,ok?'ok':'no'):esc(prompt))+'</div>'
      +'<div class="ans '+(ok?'ok':'no')+(u?'':' empty')+'"><i>'+(ok?'✓':'✕')+'</i><div><small>Jawabanmu</small><b>'+(u?esc(u):'— belum dijawab —')+'</b></div></div>'
      +(ok?'':'<div class="ans ok"><i>✓</i><div><small>Jawaban benar</small><b>'+esc(right)+'</b></div></div>')
      +'<button class="tog"><span class="t1">💡 Lihat pembahasan</span><span class="t2">Tutup pembahasan</span><em>▾</em></button><div class="xwrap"><div class="explain"><div class="xin"><span class="bulb">💡</span><div>'+esc(q.explain)+'</div></div></div></div></div>';
    a.querySelector('.rh').onclick=a.querySelector('.tog').onclick=()=>a.classList.toggle('open')});
  fl.querySelectorAll('.fbtn').forEach(x=>x.classList.toggle('on',x.dataset.f==='all'));$('reviews').dataset.f='all'};
function chatHTML(t,fill,st){const out=[];String(t).split('\n').forEach(l=>{const m=l.match(/^([A-Za-z])\s*[:：]\s*(.*)$/);if(m)out.push({w:m[1].toUpperCase(),t:m[2]});else if(out.length)out[out.length-1].t+=' '+l.trim();else out.push({w:'A',t:l})});
  return '<div class="chat">'+out.map(x=>{const b=x.w==='B',bl=fill?'<span class="blank filled '+st+'">'+esc(fill)+'</span>':'<span class="blank">？</span>';return '<div class="msg '+(b?'b':'a')+'"><div class="av">'+(b?'🦊':'🧑')+'</div><div class="bub"><span class="who">'+x.w+'</span>'+esc(x.t).replace(/＿+/g,bl)+(b?'<span class="tick">✓✓</span>':'')+'</div></div>'}).join('')+'</div>'}
function fillBlank(v){$$('#prompt .blank').forEach(b=>{b.textContent=v||'？';b.classList.toggle('filled',!!v)})}
$('answer').addEventListener('input',()=>fillBlank($('answer').value.trim()));
$$('.lesson').forEach(c=>{const t=M[+c.dataset.lesson].items.map(i=>i[0].replace(/^\d+\s*·\s*/,'')),h=t.map(x=>'<span class="tag">'+x+'</span>').join('');
  c.appendChild(mk('div','tags','<div class="track" style="--t:'+t.length*3.2+'s">'+h+h+'</div>'));
  const g=e=>{const r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)/r.width*100+'%');c.style.setProperty('--my',(e.clientY-r.top)/r.height*100+'%')};
  c.addEventListener('pointermove',g);c.addEventListener('pointerdown',g);c.addEventListener('pointerleave',()=>{c.style.removeProperty('--mx');c.style.removeProperty('--my')})});
{const grid=$('lessonGrid'),cards=$$('.lesson'),act=cards.length,icons=cards.map(c=>c.querySelector('.lico').textContent);
grid.classList.add('carousel');
cards.forEach(c=>c.appendChild(mk('div','lfocus','🎯 '+M[+c.dataset.lesson].focus)));
const pick=mk('div','lpick');pick.id='lpick';
pick.innerHTML=Array.from({length:12},(_,i)=>{const n=i+1,ok=n<=act;return '<button class="pn '+(ok?'l'+n:'lock')+'" data-n="'+n+'" aria-label="Lesson '+n+(ok?'':' (terkunci)')+'"><b>'+n+'</b><small>'+(ok?icons[i]:'🔒')+'</small></button>'}).join('');
$('home').querySelector('.head').after(pick);
grid.after(mk('div','lhint','👈 Geser kartu atau tap nomor lesson 👉'));
const tt=mk('div','toast');document.body.appendChild(tt);let tm;
const toast=m=>{tt.textContent=m;tt.classList.add('on');clearTimeout(tm);tm=setTimeout(()=>tt.classList.remove('on'),2200)};
let cur=0,lock=false;const dist=()=>cards[1].offsetLeft-cards[0].offsetLeft;
const setOn=i=>{cur=i;[...pick.children].forEach((b,k)=>b.classList.toggle('on',k===i));const b=pick.children[i];pick.scrollTo({left:b.offsetLeft-pick.clientWidth/2+b.offsetWidth/2,behavior:'smooth'})};
const go=(i,smooth)=>{grid.scrollTo({left:i*dist(),behavior:smooth?'smooth':'auto'});setOn(i)};
grid.addEventListener('scroll',()=>{if(lock||!grid.clientWidth)return;const d=dist();if(!d)return;const i=Math.max(0,Math.min(act-1,Math.round(grid.scrollLeft/d)));if(i!==cur)setOn(i)},{passive:true});
pick.onclick=e=>{const b=e.target.closest('.pn');if(!b)return;const n=+b.dataset.n;if(n>act){b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake');toast('🔒 Lesson '+n+' segera hadir — menunggu materi sumbernya');return}go(n-1,true)};
const _s2=window.show;window.show=function(id){_s2(id);if(id==='home'){lock=true;requestAnimationFrame(()=>{go(cur,false);requestAnimationFrame(()=>lock=false)})}};
requestAnimationFrame(()=>go(0,false))}
})();
}catch(err){console.error("[Hana tambahan] blok 1 gagal:",err)}

/* ===== 2. mode dengar (suara Jepang) ===== */
try{
(function(){
const TTS={
 ok:('speechSynthesis' in window)&&('SpeechSynthesisUtterance' in window),voice:null,checked:false,t:0,u:null,
 pick(){try{const v=speechSynthesis.getVoices()||[];if(v.length){this.checked=true;this.voice=v.find(x=>/^ja([-_]|$)/i.test(x.lang))||null}}catch(e){}},
 clean(t){return String(t||'').replace(/[～〜~＿_]/g,'').split('／')[0].trim()},
 cancel(){clearTimeout(this.t);try{if(this.ok)speechSynthesis.cancel()}catch(e){}const b=document.querySelector('#prompt .lbig');if(b)b.classList.remove('playing')},
 say(text,rate){
  if(!this.ok)return;this.cancel();
  this.t=setTimeout(()=>{try{
   const u=new SpeechSynthesisUtterance(this.clean(text)),big=document.querySelector('#prompt .lbig'),note=document.querySelector('#prompt .lnote');
   u.lang='ja-JP';if(this.voice)u.voice=this.voice;u.rate=rate;u.pitch=1;
   u.onstart=()=>{if(big)big.classList.add('playing')};
   u.onend=()=>{if(big)big.classList.remove('playing')};
   u.onerror=ev=>{if(big)big.classList.remove('playing');if(note&&ev&&ev.error&&ev.error!=='canceled'&&ev.error!=='interrupted')note.textContent='Suara Jepang tidak bisa diputar di perangkat ini. Pastikan data bahasa Jepang di Google Text-to-speech sudah terpasang.'};
   this.u=u;speechSynthesis.speak(u)}catch(e){}},70)}
};
if(TTS.ok){TTS.pick();try{speechSynthesis.onvoiceschanged=()=>TTS.pick()}catch(e){}}

const lb=document.getElementById('listenBtn'),typeBtns=()=>[...document.querySelectorAll('[data-type]')];
const typeHelp=document.getElementById('typeHelp'),mcqBtn=document.querySelector('[data-type="mcq"]'),lhelp=document.getElementById('listenHelp');
const HELP_MATERI=typeHelp.textContent;
function syncListenUI(){lb.classList.toggle('sel',!!cfg.listen);lhelp.classList.toggle('hidden',!cfg.listen)}
lb.addEventListener('click',()=>{
 cfg.listen=true;cfg.type='typing';typeBtns().forEach(x=>x.classList.remove('sel'));syncListenUI();
 const total=sourcePool().length;
 $('countHelp').textContent='Tersedia '+total+' soal unik pada bank '+(kind==='kotoba'?'kosakata':'materi')+' lesson ini. Mode Dengar memutar suara Jepang dari perangkatmu.'});
typeBtns().forEach(b=>b.addEventListener('click',()=>{cfg.listen=false;syncListenUI()}));
const _ch=window.choose;window.choose=function(k){
 _ch(k);cfg.listen=false;
 $('typeField').classList.remove('hidden');
 mcqBtn.classList.toggle('hidden',k==='kotoba');
 typeHelp.textContent=k==='kotoba'?'Ujian Kotoba mendukung Mengetik dan Dengar. Pilihan ganda hanya tersedia pada Ujian Materi.':HELP_MATERI+' Dengar memutar suara Jepang lalu kamu menjawabnya.';
 typeBtns().forEach(x=>x.classList.toggle('sel',x.dataset.type==='typing'));syncListenUI()};
const _sp=window.sourcePool;window.sourcePool=function(){const r=_sp();return cfg.listen?r.filter(x=>!x.special):r};
const _co=window.correct;window.correct=function(q,a){
 if(_co(q,a))return true;
 if(cfg.listen&&cfg.dir==='idjp'&&!q.special&&a&&a.value){const v=norm(a.value);return String(q.kana||q.jp).split('／').some(x=>norm(x)===v)}
 return false};
const _rq=window.renderQ;window.renderQ=function(){
 TTS.cancel();_rq();
 if(!cfg.listen)return;
 const q=pool[pos];if(!q)return;const toJP=cfg.dir==='idjp';
 $('qTag').textContent='DENGAR · '+(toJP?'KETIK YANG KAMU DENGAR':'KETIK ARTINYA');
 $('answer').placeholder=toJP?'Ketik dalam bahasa Jepang…':'Ketik dalam bahasa Indonesia…';
 if(!TTS.ok){
  if(cfg.hint!=='off')$('hint').innerHTML='<span class="petunjuk-tag">💡 PETUNJUK :</span> Suara tidak didukung di aplikasi ini, jadi soal ditampilkan sebagai teks. Buka file ini di Chrome untuk memakai mode Dengar.';
  return;
 }
 if(cfg.hint!=='off'){
  $('hint').innerHTML='<span class="petunjuk-tag">💡 PETUNJUK :</span> '+esc(toJP?'Dengarkan lalu ketik kata/kalimat Jepang yang kamu dengar (hiragana/katakana).':'Dengarkan lalu ketik artinya dalam bahasa Indonesia.');
 }
 const noVoice=TTS.checked&&!TTS.voice;
 $('prompt').innerHTML='<div class="listenbox"><button type="button" class="lbig" data-speak="normal" aria-label="Putar audio">🔊</button><button type="button" class="lslow" data-speak="slow">🐢 Putar pelan</button><div class="lcap">Ketuk untuk memutar ulang sebanyak yang kamu mau</div><div class="lnote">'+(noVoice?'Suara bahasa Jepang belum terpasang di perangkat ini. Pasang data bahasa Jepang di pengaturan Text-to-speech.':'')+'</div></div>';
 setTimeout(()=>{if(cfg.listen&&pool[pos]===q)TTS.say(q.kana||q.jp,.85)},350)};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-speak]');if(!b||!cfg.listen)return;const q=pool[pos];if(q)TTS.say(q.kana||q.jp,b.dataset.speak==='slow'?.5:.85)});
const _bd=window.build;window.build=function(){_bd();if(cfg.listen)$('quizMeta').textContent=$('quizMeta').textContent.replace('Mengetik','Dengar')};$('begin').onclick=window.build;
const _sh=window.show;window.show=function(id){TTS.cancel();_sh(id)};
})();
}catch(err){console.error("[Hana tambahan] blok 2 gagal:",err)}

/* ===== 3. soal tambahan & variasi jawaban ===== */
try{
if(SOAL_TAMBAHAN_AKTIF){
(function(){
const EXTRA=HANA.EXTRA;
const gkey=s=>String(s).split(' · Variasi')[0];
const _sp=window.sourcePool;
window.sourcePool=function(){
 const r=_sp();
 if(kind!=='materi')return r;
 const d=EXTRA[lesson];if(!d)return r;
 const groups=[],map={};
 r.filter(x=>!x.special).forEach(x=>{const k=gkey(x.source);if(!map[k]){map[k]=[];groups.push(k)}map[k].push(x)});
 Object.keys(d.items||{}).forEach(k=>{
  if(!map[k]){map[k]=[];groups.push(k)}
  const base=map[k].length;
  d.items[k].forEach((e,i)=>map[k].push({tag:'MATERI',source:k+' · Variasi '+(base+i+1),jp:e[0],kana:e[0],id:e[1],explain:e[2],alt:e[3]||[]}))
 });
 groups.forEach(k=>{map[k]=shuffle(map[k])});
 const out=[];let more=true,i=0;
 while(more){more=false;groups.forEach(k=>{if(map[k][i]){out.push(map[k][i]);more=true}});i++}
 const sp=r.filter(x=>x.special);
 if(sp.length){
  const p=sp.filter(x=>x.tag==='POLA KALIMAT'),k=sp.filter(x=>x.tag==='KAIWA'),pb=p.length,kb=k.length;
  (d.pola||[]).forEach((e,j)=>p.push({tag:'POLA KALIMAT',source:'Pola Kalimat '+(pb+j+1),blank:e[0],answers:e[1],explain:e[2],special:true}));
  (d.kaiwa||[]).forEach((e,j)=>k.push({tag:'KAIWA',source:'Kaiwa '+(kb+j+1),blank:e[0],answers:e[1],explain:e[2],special:true}));
  return out.concat(shuffle(p),shuffle(k));
 }
 return out;
};
const strip=s=>norm(s).replace(/\./g,'');
const _co=window.correct;
window.correct=function(q,a){
 if(_co(q,a))return true;
 if(q.special||cfg.dir!=='jpid')return false;
 const val=cfg.type==='typing'?a.value:a.chosen;if(!val)return false;
 const v=strip(val);
 return [q.id].concat(q.alt||[]).some(x=>strip(x)===v)
};
})();
}
}catch(err){console.error("[Hana tambahan] blok 3 gagal:",err)}

/* ===== 4. fokus keyboard saat mengetik ===== */
try{
(function(){
const ans=document.getElementById('answer'),quiz=document.getElementById('quiz');
if(!ans||!quiz)return;
let keep=false,t=0;
const typingOn=()=>quiz.classList.contains('active')&&typeof cfg!=='undefined'&&cfg&&cfg.type==='typing';
const hold=e=>{
 const el=e.target&&e.target.closest?e.target.closest('#next,#prev,.qdot'):null;
 if(!el)return;
 if(document.activeElement===ans&&typingOn()){keep=true;e.preventDefault();clearTimeout(t);t=setTimeout(()=>{keep=false},1500)}
};
document.addEventListener('pointerdown',hold,true);
document.addEventListener('mousedown',hold,true);
const _rq=window.renderQ;
window.renderQ=function(){
 _rq.apply(this,arguments);
 if(keep&&typingOn()){keep=false;try{ans.focus({preventScroll:true})}catch(e){ans.focus()}}
 else keep=false
};
const _fin=window.finish;
window.finish=function(){
 const r=_fin.apply(this,arguments);
 keep=false;
 if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();
 return r
};
})();
}catch(err){console.error("[Hana tambahan] blok 4 gagal:",err)}

/* ===== 5. peringatan soal kosong ===== */
try{
(function(){
const quiz=document.getElementById('quiz'),ans=document.getElementById('answer'),md=document.getElementById('unfillModal');
const msg=document.getElementById('unfillMessage');
let force=false,list=[];
const empties=()=>{const r=[];for(let i=0;i<pool.length;i++){const a=answers[i];if(!(a&&(a.value||a.chosen)))r.push(i)}return r};
const closeM=()=>md.classList.remove('open');
const openM=e=>{
 list=e;
 const nums=e.map(i=>i+1),shown=nums.slice(0,8).join(', ')+(nums.length>8?' … dan '+(nums.length-8)+' lainnya':'');
 msg.innerHTML='Ada <b>'+e.length+'</b> soal yang belum dijawab. Mau dicek dulu, atau langsung selesai? Soal kosong akan dihitung salah.<span class="ufnums">Soal no. '+shown+'</span>';
 const nav=document.getElementById('qnav');if(nav)nav.classList.add('warn');
 if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();
 md.classList.add('open');
};
const _fin=window.finish;
window.finish=function(){
 if(!force&&quiz.classList.contains('active')){const e=empties();if(e.length){openM(e);return}}
 return _fin.apply(this,arguments)
};
document.getElementById('unfillCheck').onclick=()=>{
 const e=empties(),t=e.length?e[0]:list[0];
 closeM();
 if(typeof t==='number'){pos=t;renderQ();
  if(cfg.type==='typing'){try{ans.focus({preventScroll:true})}catch(x){ans.focus()}}}
};
document.getElementById('unfillFinish').onclick=()=>{closeM();force=true;try{window.finish()}finally{force=false}};
md.addEventListener('click',e=>{if(e.target===md)closeM()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&md.classList.contains('open'))closeM()});
const _sh=window.show;
window.show=function(id){closeM();if(id!=='quiz'){const nav=document.getElementById('qnav');if(nav)nav.classList.remove('warn')}return _sh.apply(this,arguments)};
})();
}catch(err){console.error("[Hana tambahan] blok 5 gagal:",err)}

/* ===== 6. badge progress lesson aktif ===== */
try{
/* PROGRESS LESSON AKTIF: otomatis dari jumlah lesson di bank materi (M), total target 12 */
(function(){
 var TOTAL=12,act=Object.keys(M).length,box=document.querySelector('.prog');
 if(!box)return;
 box.style.setProperty('--p',Math.round(act/TOTAL*100));
 box.querySelector('.prog-txt b').textContent=act+' / '+TOTAL;
})();
}catch(err){console.error("[Hana tambahan] blok 6 gagal:",err)}
