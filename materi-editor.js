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
let hist=[],hpos=0,htimer=null;   /* undo / redo */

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
  c.querySelectorAll('.me-cell,.me-drag,.me-press').forEach(e=>e.classList.remove('me-cell','me-drag','me-press'));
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
  makeEditable();
  hist=[JSON.stringify(snapshot())];hpos=0;
  document.body.classList.add('me-editing');
  panel();
  historyButtons();
  buttons();
  info('✏️ Mode edit aktif · Ketuk teks atau sel tabel');
}
function makeEditable(){
  [$('readerTitle'),$('readerSub')].concat(boxes()).forEach(e=>{e.setAttribute('contenteditable','true');e.setAttribute('spellcheck','false')});
  boxes().forEach(b=>b.querySelectorAll('button,.rd-tbl,.kw-tools').forEach(e=>e.setAttribute('contenteditable','false')));
  boxes().forEach(b=>b.querySelectorAll('.rd-tbl th,.rd-tbl td').forEach(editableCell));
}

/* ---------- UNDO / REDO ---------- */
function commit(){
  clearTimeout(htimer);htimer=null;
  if(!editing)return;
  const now=JSON.stringify(snapshot());
  if(now===hist[hpos])return;
  hist=hist.slice(0,hpos+1);
  hist.push(now);
  if(hist.length>100)hist.shift();
  hpos=hist.length-1;
  historyButtons();
}
function travel(step){
  commit();
  const to=hpos+step;
  if(to<0||to>=hist.length)return;
  hpos=to;
  if(document.activeElement)document.activeElement.blur();
  getSelection().removeAllRanges();
  restore(JSON.parse(hist[hpos]));
  makeEditable();
  lastRange=null;activeCell=null;
  showTableTools();
  historyButtons();
}
function historyButtons(){
  const u=document.querySelector('#mePanel [data-h="-1"]'),r=document.querySelector('#mePanel [data-h="1"]');
  if(u)u.disabled=hpos<=0&&!htimer;
  if(r)r.disabled=hpos>=hist.length-1;
}
document.addEventListener('input',e=>{
  if(!editing||!e.target.closest||!e.target.closest('#reader'))return;
  clearTimeout(htimer);
  htimer=setTimeout(commit,500);
  historyButtons();
});

function stopEdit(){
  clearTimeout(htimer);htimer=null;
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
  }else if(act==='col-del'){
    if(row.cells.length>1){[...table.rows].forEach(r=>{if(r.cells[col])r.deleteCell(col)});activeCell=null}
  }
}

/* ---------- TEKAN LAMA LALU GESER BARIS / KOLOM ---------- */
let drag=null;
function moveColumn(table,from,to){
  [...table.rows].forEach(r=>{
    const a=r.cells[from],b=r.cells[to];if(!a||!b)return;
    if(to<from)r.insertBefore(a,b);else r.insertBefore(a,b.nextSibling);
  });
}
function paint(){
  document.querySelectorAll('.me-drag').forEach(e=>e.classList.remove('me-drag'));
  if(!drag||!drag.on)return;
  const c=drag.cell,row=c.parentElement;
  let list=[c];
  if(drag.axis==='row')list=[...row.cells];
  if(drag.axis==='col')list=[...c.closest('table').rows].map(r=>r.cells[c.cellIndex]).filter(Boolean);
  list.forEach(e=>e.classList.add('me-drag'));
}
function endDrag(){
  if(!drag)return;
  clearTimeout(drag.timer);
  const done=drag.on,cell=drag.cell;
  cell.closest('table').classList.remove('me-press');
  drag=null;
  paint();
  document.body.classList.remove('me-dragging');
  if(done){activeCell=cell.isConnected?cell:null;showTableTools();commit()}
}
document.addEventListener('touchstart',e=>{
  endDrag();
  if(!editing||e.touches.length!==1)return;
  const cell=e.target.closest&&e.target.closest('#readerDetailView .rd-tbl th,#readerDetailView .rd-tbl td');
  if(!cell||e.target.closest('button'))return;
  const p=e.touches[0],table=cell.closest('table');
  table.classList.add('me-press');
  drag={cell:cell,x:p.clientX,y:p.clientY,on:false,axis:null};
  drag.timer=setTimeout(()=>{
    if(!drag)return;
    drag.on=true;
    markJapanese(table);
    if(document.activeElement)document.activeElement.blur();
    getSelection().removeAllRanges();
    document.body.classList.add('me-dragging');
    if(navigator.vibrate)navigator.vibrate(30);
    paint();
  },350);
},{passive:true});
document.addEventListener('touchmove',e=>{
  if(!drag)return;
  const p=e.touches[0],dx=p.clientX-drag.x,dy=p.clientY-drag.y;
  if(!drag.on){if(Math.hypot(dx,dy)>8)endDrag();return}
  e.preventDefault();
  const cell=drag.cell,row=cell.parentElement,table=cell.closest('table'),inHead=row.parentElement.tagName==='THEAD';
  if(!drag.axis){
    if(Math.hypot(dx,dy)<12)return;
    drag.axis=inHead||Math.abs(dx)>Math.abs(dy)?'col':'row';
    paint();
  }
  if(drag.axis==='row'){
    if(p.clientY<170)scrollBy(0,-12);else if(p.clientY>innerHeight-110)scrollBy(0,12);
  }else{
    const wrap=table.parentElement;
    if(p.clientX<50)wrap.scrollLeft-=12;else if(p.clientX>innerWidth-50)wrap.scrollLeft+=12;
  }
  const hit=document.elementFromPoint(p.clientX,p.clientY),over=hit&&hit.closest('th,td');
  if(!over||over.closest('table')!==table)return;
  const box=over.getBoundingClientRect();
  if(drag.axis==='row'){
    const target=over.parentElement;
    if(target===row||target.parentElement!==row.parentElement)return;
    const down=target.sectionRowIndex>row.sectionRowIndex,mid=box.top+box.height/2;
    if(down&&p.clientY>mid)target.after(row);
    else if(!down&&p.clientY<mid)target.before(row);
  }else{
    const from=cell.cellIndex,to=over.cellIndex,mid=box.left+box.width/2;
    if(from===to)return;
    if((to>from&&p.clientX>mid)||(to<from&&p.clientX<mid))moveColumn(table,from,to);
  }
},{passive:false});
document.addEventListener('touchend',e=>{if(drag&&drag.on&&e.cancelable)e.preventDefault();endDrag()},{passive:false});
document.addEventListener('touchcancel',endDrag);
document.addEventListener('contextmenu',e=>{if(editing&&e.target.closest&&e.target.closest('.rd-tbl'))e.preventDefault()});

/* ---------- PANEL BAWAH: SATU CARD ---------- */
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
  commit();
}
function panel(){
  let p=$('mePanel');
  if(p)p.remove();
  p=document.createElement('div');
  p.id='mePanel';
  const t=(a,l,n)=>'<button type="button" data-t="'+a+'" aria-label="'+n+'">'+l+'</button>';
  const sep=l=>'<div class="me-sep"><span>'+l+'</span></div>';
  p.innerHTML='<div class="me-card">'+
    sep('✏️ Teks')+
    '<div class="me-fmt">'+
      '<button type="button" data-f="bold" aria-label="Tebal"><b>B</b></button>'+
      '<button type="button" data-f="italic" aria-label="Miring"><i style="font-family:serif">I</i></button>'+
      '<button type="button" data-f="strikeThrough" aria-label="Coret"><s>S</s></button>'+
      '<span class="me-gap"></span>'+
      COLORS.map(c=>'<button type="button" class="me-dot" data-f="foreColor" data-v="'+c[1]+'" aria-label="'+c[0]+'" style="background:'+c[1]+'"></button>').join('')+
      '<button type="button" class="me-dot me-none" data-f="nocolor" aria-label="Hapus warna"></button>'+
    '</div>'+
    sep('▦ Tabel')+
    '<div class="me-row me-tbl">'+t('row-add','＋ Baris','Tambah baris')+t('row-del','🗑 Baris','Hapus baris')+t('col-add','＋ Kolom','Tambah kolom')+t('col-del','🗑 Kolom','Hapus kolom')+'</div>'+
    '<small class="me-hint">Tekan lama sel, lalu geser untuk memindah</small>'+
    sep('⟲ Riwayat')+
    '<div class="me-row"><button type="button" data-h="-1">↶ Undo</button><button type="button" data-h="1">↷ Redo</button></div>'+
  '</div>';
  p.addEventListener('pointerdown',e=>e.preventDefault());
  p.addEventListener('mousedown',e=>e.preventDefault());
  p.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.dataset.h)travel(+b.dataset.h);
    else if(b.dataset.f)format(b.dataset.f,b.dataset.v);
    else{tableAction(b.dataset.t);showTableTools();commit()}
  });
  document.body.appendChild(p);
  requestAnimationFrame(()=>requestAnimationFrame(()=>p.classList.add('open')));
  keyboardOffset();
  showTableTools();
}
function showTableTools(){
  document.querySelectorAll('.me-cell').forEach(e=>e.classList.remove('me-cell'));
  const ok=!!(activeCell&&activeCell.isConnected);
  document.querySelectorAll('#mePanel .me-tbl button').forEach(b=>b.disabled=!ok);
  if(ok)activeCell.classList.add('me-cell');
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
'body.me-editing{padding-bottom:310px}'+
'body.me-editing .hana-nav,body.me-editing #bunpouFab{display:none!important}'+
'body.me-editing #readerTitle,body.me-editing #readerSub{outline:2px dashed #8ea2b9;outline-offset:3px;border-radius:6px}'+
'body.me-editing .rd-tbl [contenteditable="true"]{min-width:64px}'+
'.rd-tbl .me-cell{outline:3px solid #3399ee;outline-offset:-3px}'+
'#mePanel{position:fixed;left:0;right:0;bottom:0;z-index:99999;margin:0 auto;max-width:520px;padding:0 12px calc(12px + env(safe-area-inset-bottom,0px));transform:translateY(130%);transition:transform .28s ease}'+
'#mePanel.open{transform:none}'+
'#mePanel .me-card{background:#f5f8fb;border:2.5px solid #1c2a4a;box-shadow:4px 4px 0 rgba(28,42,74,.25);color:#1c2a4a;border-radius:24px;padding:4px 10px 10px}'+
'#mePanel .me-sep{display:flex;align-items:center;gap:8px;margin:4px 0;font-size:11px;font-weight:800;letter-spacing:.5px}'+
'#mePanel .me-sep:before,#mePanel .me-sep:after{content:"";flex:1;border-top:2px dashed #b8c4d4}'+
'#mePanel .me-sep span{padding:1px 10px;border-radius:99px;background:#dde4ec}'+
'#mePanel button{border:0;background:transparent;color:#1c2a4a;cursor:pointer;padding:0;touch-action:manipulation}'+
'#mePanel button:active{transform:scale(.92)}'+
'#mePanel button:disabled{opacity:.35}'+
'#mePanel .me-fmt{display:flex;align-items:center;gap:4px}'+
'#mePanel .me-fmt button{width:36px;height:34px;font-size:19px;flex:0 1 36px}'+
'#mePanel .me-gap{flex:1}'+
'#mePanel .me-fmt .me-dot{width:27px;height:27px;flex:0 0 27px;border-radius:50%;border:3px solid rgba(255,255,255,.55);box-shadow:2px 3px 0 rgba(28,42,74,.22)}'+
'#mePanel .me-fmt .me-none{background:linear-gradient(135deg,transparent 43%,#d62828 43% 57%,transparent 57%),#dde4ec;border:2.5px solid #1c2a4a}'+
'#mePanel .me-row{display:flex;gap:6px}'+
'#mePanel .me-row button{flex:1;height:36px;font-size:12.5px;font-weight:800;border-radius:12px;background:#dde4ec;white-space:nowrap}'+
'#mePanel .me-hint{display:block;text-align:center;font-size:10.5px;margin-top:4px;opacity:.7}'+
'body.me-dragging #mePanel{transform:translateY(130%)}'+
'.rd-tbl.me-press,.rd-tbl.me-press *{-webkit-user-select:none!important;user-select:none!important;-webkit-touch-callout:none}'+
'.rd-tbl .me-drag{background:#cfe6fb!important;outline:2px dashed #3399ee;outline-offset:-2px}';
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
