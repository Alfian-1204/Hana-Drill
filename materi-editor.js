/* Hana Drill — materi-editor.js
   Editor halaman materi: judul & subjudul, tabel (tambah / pindah / hapus baris dan kolom),
   serta format teks (B, I, S, warna). Mengambil alih toolbar edit dari materi-ui.js. */
(function(){
const DB='https://hana-drill-default-rtdb.asia-southeast1.firebasedatabase.app/readerEdits/';
const V1_LOCAL='hana_drill_reader_edits_v1_';
const V2_LOCAL='hana_drill_reader_edits_v2_';
const COLORS=[['Merah','#ef4146'],['Oranye','#f76808'],['Hijau','#38b24d'],['Biru','#3399ee']];
const $=id=>document.getElementById(id);

let st=null;          /* halaman materi yang sedang terbuka */
let editing=false;
let lastRange=null;
let activeCell=null;

/* ---------- AKUN & PENYIMPANAN ---------- */
function user(){
  try{return JSON.parse(sessionStorage.getItem('hana_auth_v7')||localStorage.getItem('hana_auth_v7')||'null')}catch(_){return null}
}
function canEdit(){
  const a=user();
  if(!a)return false;
  return [a.key||a.id,a.name].some(x=>String(x||'').trim().toLowerCase()==='alfian');
}
async function db(path,method,body){
  const ctrl=new AbortController(),t=setTimeout(()=>ctrl.abort(),9000);
  try{
    const r=await fetch(DB+path+'.json',{method:method||'GET',body:body?JSON.stringify(body):undefined,signal:ctrl.signal});
    if(!r.ok)throw new Error('HTTP '+r.status);
    return await r.json();
  }finally{clearTimeout(t)}
}
function readLocal(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch(_){return null}}
function writeLocal(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}}
function hash(s){let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return String(h)}

/* buang elemen / atribut berbahaya sebelum HTML dari database dipasang */
function sanitize(html){
  const doc=new DOMParser().parseFromString('<body>'+html+'</body>','text/html');
  doc.body.querySelectorAll('script,style,iframe,object,embed,link,meta,base,form,input,textarea,img,svg,math,video,audio').forEach(e=>e.remove());
  doc.body.querySelectorAll('*').forEach(el=>{
    [...el.attributes].forEach(a=>{
      const n=a.name.toLowerCase();
      if(n.startsWith('on')||n==='href'||n==='src'||n==='srcdoc'||n==='action'||n==='formaction')el.removeAttribute(a.name);
    });
  });
  return doc.body.innerHTML;
}
function cleanHtml(box){
  const c=box.cloneNode(true);
  c.querySelectorAll('[contenteditable]').forEach(e=>e.removeAttribute('contenteditable'));
  c.querySelectorAll('.me-cell').forEach(e=>e.classList.remove('me-cell'));
  c.querySelectorAll('.playing,.reveal,.hide-rom,.hide-id').forEach(e=>e.classList.remove('playing','reveal','hide-rom','hide-id'));
  return sanitize(c.innerHTML);
}
const boxes=()=>[...$('readerDetailView').querySelectorAll(':scope > .rd-box')];
const snapshot=()=>({title:$('readerTitle').textContent,sub:$('readerSub').textContent,html:boxes().map(cleanHtml)});
function restore(s){
  $('readerTitle').textContent=s.title;
  $('readerSub').textContent=s.sub;
  boxes().forEach((b,i)=>{if(s.html[i]!=null&&cleanHtml(b)!==s.html[i])b.innerHTML=s.html[i]});
}
function applyData(d){
  if(!st||!d||d.sig!==st.sig)return false;
  if(d.updatedAt===st.stamp)return true;
  st.stamp=d.updatedAt;
  restore({
    title:d.title!=null?d.title:st.base.title,
    sub:d.sub!=null?d.sub:st.base.sub,
    html:st.base.html.map((h,i)=>d.blocks&&d.blocks['b'+i]!=null?sanitize(d.blocks['b'+i]):h)
  });
  return true;
}

/* ---------- PASANG KE HALAMAN ---------- */
function info(text){const e=document.querySelector('.me-info');if(e)e.textContent=text}
function buttons(){
  const bar=document.querySelector('.hana-edit-toolbar[data-me]');
  if(!bar)return;
  const ok=canEdit()&&st&&st.ready;
  [['start',ok&&!editing],['save',ok&&editing],['cancel',ok&&editing]].forEach(([k,on])=>{
    const b=bar.querySelector('[data-me-'+k+']');
    b.disabled=!on;b.style.opacity=on?'1':'0.55';
  });
}
function identify(){
  const m=$('readerSub').textContent.match(/Lesson\s+(\d+)\s*·\s*(?:Materi\s+(\d+)|Kotoba)/);
  if(!m)return null;
  const lesson=+m[1],list=(window.HANA&&HANA.GUIDE&&HANA.GUIDE[lesson])||[];
  const idx=m[2]?+m[2]-1:list.findIndex(t=>t.isKotobaCard||t.kind==='kotoba');
  if(!list[idx])return null;
  return {lesson:lesson,idx:idx,sig:hash(JSON.stringify(list[idx]))};
}
async function setup(oldBar){
  stopEdit();
  const id=identify();
  const bar=document.createElement('div');
  bar.className='hana-edit-toolbar';
  bar.setAttribute('data-me','1');
  bar.innerHTML='<span class="me-info">⏳ Memuat…</span><div class="hana-edit-actions">'+
    '<button type="button" class="hana-edit-btn primary" data-me-start>✏️ Edit Konten</button>'+
    '<button type="button" class="hana-edit-btn primary" data-me-save>💾 Simpan</button>'+
    '<button type="button" class="hana-edit-btn cancel" data-me-cancel>↶ Batal</button></div>';
  oldBar.replaceWith(bar);
  if(!id){bar.remove();return}
  const me=st=Object.assign(id,{bar:bar,ready:false,stamp:null});
  buttons();
  bar.querySelector('[data-me-start]').onclick=startEdit;
  bar.querySelector('[data-me-save]').onclick=save;
  bar.querySelector('[data-me-cancel]').onclick=()=>{restore(st.before);stopEdit();info('↶ Perubahan dibatalkan')};

  /* lepas kunci editor lama agar sinkron lama tidak menimpa, sambil tetap membawa editan lama */
  const keyed={};
  $('readerDetailView').querySelectorAll('[data-hana-edit-key]').forEach(el=>{
    keyed[el.getAttribute('data-hana-edit-key')]=el;
    el.removeAttribute('data-hana-edit-key');
  });
  let old=readLocal(V1_LOCAL+me.lesson+'_'+me.idx);
  try{
    const r=await db('L'+me.lesson+'_M'+me.idx);
    if(r)old=r.values||r;
  }catch(_){}
  if(st!==me||!bar.isConnected)return;
  Object.keys(keyed).forEach(k=>{
    const el=keyed[k];
    el.replaceWith(document.createTextNode(old&&typeof old[k]==='string'?old[k]:el.textContent));
  });
  boxes().forEach(b=>b.normalize());
  me.base=snapshot();
  applyData(readLocal(V2_LOCAL+me.lesson+'_'+me.idx));
  await pull();
  if(st!==me||!bar.isConnected)return;
  me.ready=true;
  buttons();
  info(canEdit()?'🔄 Sinkron 2 arah aktif (Alfian & pasangan)':'🔒 Mode edit & simpan khusus akun Alfian');
}
async function pull(){
  const me=st;
  if(!me||editing||!me.base||!me.bar.isConnected)return;
  try{
    const d=await db('L'+me.lesson+'_M'+me.idx+'_v2');
    if(st!==me||editing||!me.bar.isConnected||!d)return;
    if(applyData(d))writeLocal(V2_LOCAL+me.lesson+'_'+me.idx,d);
  }catch(_){}
}

/* ---------- MODE EDIT ---------- */
function startEdit(){
  if(!canEdit()||!st||!st.ready)return;
  editing=true;
  st.before=snapshot();
  [$('readerTitle'),$('readerSub')].concat(boxes()).forEach(e=>{e.setAttribute('contenteditable','true');e.setAttribute('spellcheck','false')});
  boxes().forEach(b=>b.querySelectorAll('button,.rd-tbl,.kw-tools').forEach(e=>e.setAttribute('contenteditable','false')));
  boxes().forEach(b=>b.querySelectorAll('.rd-tbl th,.rd-tbl td').forEach(editableCell));
  document.body.classList.add('me-editing');
  panel();
  buttons();
  info('✏️ Mode edit aktif · Ketuk teks atau sel tabel');
}
function stopEdit(){
  editing=false;lastRange=null;activeCell=null;
  document.querySelectorAll('#reader [contenteditable]').forEach(e=>e.removeAttribute('contenteditable'));
  document.querySelectorAll('.me-cell').forEach(e=>e.classList.remove('me-cell'));
  document.body.classList.remove('me-editing');
  const p=$('mePanel');
  if(p){p.classList.remove('open');setTimeout(()=>{if(!editing)p.remove()},280)}
  buttons();
}
async function save(){
  if(!canEdit()||!st||!editing)return;
  const me=st,now=snapshot(),a=user();
  const data={sig:me.sig,blocks:{},updatedAt:Date.now(),updatedBy:(a&&a.name)||'Alfian'};
  if(now.title!==me.base.title)data.title=now.title;
  if(now.sub!==me.base.sub)data.sub=now.sub;
  now.html.forEach((h,i)=>{if(h!==me.base.html[i])data.blocks['b'+i]=h});
  me.stamp=data.updatedAt;
  writeLocal(V2_LOCAL+me.lesson+'_'+me.idx,data);
  stopEdit();
  info('⏳ Menyimpan…');
  try{
    await db('L'+me.lesson+'_M'+me.idx+'_v2','PUT',data);
    info('✓ Tersimpan & tersinkron ke Firebase');
  }catch(_){
    info('⚠️ Tersimpan lokal · Gagal sync Firebase');
  }
}

/* ---------- TABEL ---------- */
function editableCell(c){
  if(c.querySelector('button'))return;
  c.setAttribute('contenteditable','true');
  c.setAttribute('spellcheck','false');
}
/* tandai kolom Jepang agar audio tetap benar setelah kolom dipindah */
function markJapanese(table){
  const heads=[...table.querySelectorAll('thead th')];
  const i=heads.findIndex(h=>h.textContent.trim().toUpperCase()==='JEPANG');
  if(i<0||table.querySelector('[data-jp]'))return;
  [...table.rows].forEach(r=>{if(r.cells[i])r.cells[i].setAttribute('data-jp','1')});
}
function emptyCell(like){
  const c=like.cloneNode(false);
  c.removeAttribute('data-jp');
  c.classList.remove('me-cell');
  if(like.querySelector('button')){
    const b=like.querySelector('button').cloneNode(true);
    b.setAttribute('data-say','');
    c.removeAttribute('contenteditable');
    c.appendChild(b);
  }else{
    c.innerHTML='<br>';
    c.setAttribute('contenteditable','true');
  }
  return c;
}
function tableAction(act){
  const cell=activeCell;
  if(!cell||!cell.isConnected){info('👆 Ketuk dulu salah satu sel tabel');return}
  const row=cell.parentElement,table=cell.closest('table'),body=row.parentElement,col=cell.cellIndex;
  markJapanese(table);
  const inHead=body.tagName==='THEAD';
  if(act==='row-add'){
    const src=inHead?table.tBodies[0].rows[0]:row;
    if(!src)return;
    const n=src.cloneNode(false);
    [...src.cells].forEach(c=>{const e=emptyCell(c);if(c.hasAttribute('data-jp'))e.setAttribute('data-jp','1');n.appendChild(e)});
    if(inHead)table.tBodies[0].prepend(n);else row.after(n);
  }else if(act==='row-up'){
    if(!inHead&&row.previousElementSibling)body.insertBefore(row,row.previousElementSibling);
  }else if(act==='row-down'){
    if(!inHead&&row.nextElementSibling)body.insertBefore(row.nextElementSibling,row);
  }else if(act==='row-del'){
    if(!inHead&&body.rows.length>1){row.remove();activeCell=null}
  }else if(act==='col-add'){
    [...table.rows].forEach(r=>{
      const c=r.cells[col];if(!c)return;
      const n=c.cloneNode(false);
      n.removeAttribute('data-jp');n.classList.remove('me-cell');
      n.setAttribute('contenteditable','true');
      n.innerHTML=r.parentElement.tagName==='THEAD'?'KOLOM':'<br>';
      c.after(n);
    });
  }else if(act==='col-left'||act==='col-right'){
    const to=col+(act==='col-left'?-1:1);
    if(to<0||to>=row.cells.length)return;
    [...table.rows].forEach(r=>{
      const a=r.cells[col],b=r.cells[to];if(!a||!b)return;
      if(act==='col-left')r.insertBefore(a,b);else r.insertBefore(b,a);
    });
  }else if(act==='col-del'){
    if(row.cells.length>1){[...table.rows].forEach(r=>{if(r.cells[col])r.deleteCell(col)});activeCell=null}
  }
}

/* ---------- PANEL BAWAH: FORMAT TEKS + TABEL ---------- */
function keepSelection(){
  const s=getSelection();
  if(!editing||!s.rangeCount)return;
  const n=s.anchorNode,el=n&&(n.nodeType===1?n:n.parentElement);
  if(el&&el.closest('#readerDetailView [contenteditable="true"]'))lastRange=s.getRangeAt(0).cloneRange();
}
function format(cmd,value){
  if(!lastRange||lastRange.collapsed){info('👆 Blok dulu teks yang mau diubah');return}
  const s=getSelection();
  s.removeAllRanges();s.addRange(lastRange);
  document.execCommand('styleWithCSS',false,true);
  if(cmd==='nocolor'){
    document.execCommand('foreColor',false,'#010203');
    $('readerDetailView').querySelectorAll('[style*="rgb(1, 2, 3)"]').forEach(e=>e.style.removeProperty('color'));
  }else document.execCommand(cmd,false,value||null);
  keepSelection();
}
function panel(){
  let p=$('mePanel');
  if(p)p.remove();
  p=document.createElement('div');
  p.id='mePanel';
  const t=(a,l,n)=>'<button type="button" data-t="'+a+'" aria-label="'+n+'">'+l+'</button>';
  p.innerHTML=
    '<div class="me-fmt">'+
      '<button type="button" data-f="bold" aria-label="Tebal"><b>B</b></button>'+
      '<button type="button" data-f="italic" aria-label="Miring"><i style="font-family:serif">I</i></button>'+
      '<button type="button" data-f="strikeThrough" aria-label="Coret"><s>S</s></button>'+
      '<span class="me-gap"></span>'+
      COLORS.map(c=>'<button type="button" class="me-dot" data-f="foreColor" data-v="'+c[1]+'" aria-label="'+c[0]+'" style="background:'+c[1]+'"></button>').join('')+
      '<button type="button" class="me-dot me-none" data-f="nocolor" aria-label="Hapus warna"></button>'+
    '</div>'+
    '<div class="me-tbl" hidden>'+
      '<div><span>Baris</span>'+t('row-add','＋','Tambah baris')+t('row-up','↑','Naikkan baris')+t('row-down','↓','Turunkan baris')+t('row-del','🗑','Hapus baris')+'</div>'+
      '<div><span>Kolom</span>'+t('col-add','＋','Tambah kolom')+t('col-left','←','Geser kolom ke kiri')+t('col-right','→','Geser kolom ke kanan')+t('col-del','🗑','Hapus kolom')+'</div>'+
    '</div>';
  p.addEventListener('pointerdown',e=>e.preventDefault());
  p.addEventListener('mousedown',e=>e.preventDefault());
  p.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.dataset.f)format(b.dataset.f,b.dataset.v);
    else{tableAction(b.dataset.t);showTableTools()}
  });
  document.body.appendChild(p);
  requestAnimationFrame(()=>requestAnimationFrame(()=>p.classList.add('open')));
  keyboardOffset();
}
function showTableTools(){
  document.querySelectorAll('.me-cell').forEach(e=>e.classList.remove('me-cell'));
  const t=document.querySelector('#mePanel .me-tbl');
  if(!t)return;
  t.hidden=!(activeCell&&activeCell.isConnected);
  if(!t.hidden)activeCell.classList.add('me-cell');
}
function keyboardOffset(){
  const p=$('mePanel'),v=window.visualViewport;
  if(p&&v)p.style.bottom=Math.max(0,window.innerHeight-v.height-v.offsetTop)+'px';
}
if(window.visualViewport){
  visualViewport.addEventListener('resize',keyboardOffset);
  visualViewport.addEventListener('scroll',keyboardOffset);
}

document.addEventListener('selectionchange',keepSelection);
document.addEventListener('click',e=>{
  if(!editing||e.target.closest('#mePanel,.hana-edit-toolbar'))return;
  const c=e.target.closest('#readerDetailView .rd-tbl th,#readerDetailView .rd-tbl td');
  activeCell=c||null;
  showTableTools();
},true);

/* audio di tabel: baca kolom Jepang walaupun posisinya sudah dipindah */
window.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('#readerDetailView .rd-mini-say');
  if(!b||!('speechSynthesis' in window))return;
  const jp=b.closest('tr').querySelector('[data-jp]');
  if(!jp)return;
  e.stopPropagation();
  const u=new SpeechSynthesisUtterance(jp.textContent.replace(/[～〜~＿_]/g,'').split('／')[0].trim());
  u.lang='ja-JP';u.rate=0.88;
  speechSynthesis.cancel();speechSynthesis.speak(u);
},true);

/* ---------- TAMPILAN ---------- */
const css=document.createElement('style');
css.textContent=
'.me-info{display:block;margin-bottom:8px;font-size:13px;font-weight:700}'+
'body.me-editing{padding-bottom:230px}'+
'body.me-editing .hana-nav,body.me-editing #bunpouFab{display:none!important}'+
'body.me-editing #readerTitle,body.me-editing #readerSub{outline:2px dashed #8ea2b9;outline-offset:3px;border-radius:6px}'+
'body.me-editing .rd-tbl [contenteditable="true"]{min-width:64px}'+
'.rd-tbl .me-cell{outline:3px solid #3399ee;outline-offset:-3px}'+
'#mePanel{position:fixed;left:0;right:0;bottom:0;z-index:99999;margin:0 auto;max-width:520px;padding:0 12px calc(12px + env(safe-area-inset-bottom,0px));transform:translateY(130%);transition:transform .28s ease}'+
'#mePanel.open{transform:none}'+
'#mePanel>div{background:#f5f8fb;border:2.5px solid #1c2a4a;box-shadow:4px 4px 0 rgba(28,42,74,.25);color:#1c2a4a}'+
'#mePanel .me-fmt{display:flex;align-items:center;gap:4px;padding:10px;border-radius:24px}'+
'#mePanel button{border:0;background:transparent;color:#1c2a4a;cursor:pointer;padding:0;touch-action:manipulation}'+
'#mePanel .me-fmt button{width:36px;height:36px;font-size:19px;border-radius:12px;flex:0 1 36px}'+
'#mePanel button:active{transform:scale(.9)}'+
'#mePanel .me-gap{flex:1}'+
'#mePanel .me-fmt .me-dot{width:28px;height:28px;flex:0 0 28px;border-radius:50%;border:3px solid rgba(255,255,255,.55);box-shadow:2px 3px 0 rgba(28,42,74,.22)}'+
'#mePanel .me-fmt .me-none{background:linear-gradient(135deg,transparent 43%,#d62828 43% 57%,transparent 57%),#dde4ec;border:2.5px solid #1c2a4a}'+
'#mePanel .me-tbl{margin-top:10px;padding:8px 10px;border-radius:20px}'+
'#mePanel .me-tbl[hidden]{display:none}'+
'#mePanel .me-tbl>div{display:flex;align-items:center;gap:6px;margin:4px 0}'+
'#mePanel .me-tbl span{width:48px;font-size:12px;font-weight:700}'+
'#mePanel .me-tbl button{flex:1;height:38px;font-size:18px;font-weight:700;border-radius:12px;background:#dde4ec}';
document.head.appendChild(css);

/* pasang editor setiap kali materi-ui.js menampilkan detail materi */
function watch(){
  const d=$('readerDetailView');
  if(!d)return;
  const old=d.querySelector('.hana-edit-toolbar:not([data-me])');
  if(old){setup(old);return}
  if(editing&&(!st.bar.isConnected||!$('reader').classList.contains('active'))){stopEdit()}
}
new MutationObserver(watch).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});

setInterval(()=>{
  const r=$('reader');
  if(r&&r.classList.contains('active')&&document.visibilityState!=='hidden')pull();
},6000);
})();
