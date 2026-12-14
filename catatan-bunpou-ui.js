/* Hana Drill — lapisan UI Catatan Bunpou. Muat SETELAH catatan-bunpou.js */
(function(){
'use strict';
const L='\u2062',R='\u2063'; /* penanda tak terlihat di awal baris; tanpa penanda = rata kiri-kanan */
const TAB='\u2003\u2003'; /* satu "tab" = dua em-space, tidak ikut terlipat oleh HTML */
const PH='Tulis bunpou atau catatan Jepang lainnya…';
const svg=d=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+d+'</svg>';
const PIC=svg('<path d="M3 5c5-2 13-1 18 0 1 4 0 10-1 14-6 1-12 0-17 0-1-5-1-9 0-14zM4 17l5-6 4 5 3-3 4 4"/><circle cx="16" cy="9" r="1.5"/>');
const AL=[['l','Rata kiri','M4 6h16M4 10h10M4 14h16M4 18h10'],['r','Rata kanan','M4 6h16M10 10h10M4 14h16M10 18h10'],['j','Rata kiri kanan','M4 6h16M4 10h16M4 14h16M4 18h16']];
/* undo / redo / tab ada di baris atas card toolbar */
const QK='<div class="bn-qk">'
 +'<button type="button" data-qk="undo" aria-label="Urungkan">'+svg('<path d="M9 14L4 9l5-5M4 9h10.500a5.500 5.500 0 0 1 0 11H11"/>')+'</button>'
 +'<button type="button" data-qk="redo" aria-label="Ulangi">'+svg('<path d="M15 14l5-5-5-5M20 9H9.500a5.500 5.500 0 0 0 0 11H13"/>')+'</button>'
 +'<button type="button" data-qk="tab" aria-label="Tab (geser teks ke kanan)">'+svg('<path d="M3 12h13M12 7l5 5-5 5M21 5v14"/>')+'</button>'
 +'</div>';
const ALH=AL.map(a=>'<button type="button" class="bn-fb bn-al" data-al="'+a[0]+'" aria-label="'+a[1]+'">'+svg('<path d="'+a[2]+'"/>')+'</button>').join('');
const TG='<button type="button" class="bn-fmtt" aria-label="Kecilkan toolbar">'
 +'<span class="bn-ic-down">'+svg('<path d="M6 9l6 6 6-6"/>')+'</span>'
 +'<span class="bn-ic-gear">'+svg('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>')+'</span>'
 +'</button>';
const HEAD='<div class="bn-fmthead">'+QK+'<span class="bn-fmtsep"></span>'+ALH+TG+'</div>';
const q=s=>document.querySelector(s);
const editor=()=>q('#bnLive .bn-body[contenteditable="true"]');
const changed=ed=>ed.dispatchEvent(new Event('input',{bubbles:true}));

/* status card toolbar: dikecilkan atau tidak (diingat antar sesi). Awal pertama = dikecilkan, jadi Simpan & Periksa langsung terlihat */
let min=true;
try{const sv=localStorage.getItem('hdFmtMin');if(sv!==null)min=sv==='1'}catch(_){}

/* pesan singkat */
let tt=0;
function toast(m){
 let t=q('.bn-toast');
 if(!t){t=document.createElement('div');t.className='bn-toast';document.body.appendChild(t)}
 t.textContent=m;t.classList.add('on');
 clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2400);
}

function alignLines(){
 document.querySelectorAll('#bnPage .bn-body>div,#bnPage .bn-text>div').forEach(d=>{
  const c=d.textContent.replace(/^\u2003+/,'').charAt(0),a=c===L?'left':c===R?'right':'';
  if(d.style.textAlign!==a)d.style.textAlign=a;
 });
}
function setAlign(v){
 const ed=editor(),sel=getSelection();
 if(!ed||!sel.rangeCount)return;
 const rg=sel.getRangeAt(0);
 [...ed.children].forEach(d=>{
  if(d.tagName==='FIGURE'||!rg.intersectsNode(d))return;
  const w=document.createTreeWalker(d,NodeFilter.SHOW_TEXT);
  let n=w.nextNode();if(!n)return;
  const first=n;
  while(n){for(let i=n.length-1;i>=0;i--)if(n.data[i]===L||n.data[i]===R)n.deleteData(i,1);n=w.nextNode()}
  if(v!=='j')first.insertData(0,v==='l'?L:R);
 });
 changed(ed);alignLines();
}

/* ===== placeholder singkat ===== */
function placeholder(){
 const ed=editor();if(!ed)return;
 for(let n=ed,i=0;n&&n.id!=='bnPage'&&i<4;n=n.parentElement,i++){
  [...n.attributes].forEach(a=>{if(/^Tulis bunpou/i.test(a.value)&&a.value!==PH)n.setAttribute(a.name,PH)});
 }
 const pl=q('#bnLive .bn-ph,#bnLive [class*="placeholder"]');
 if(pl&&/^Tulis bunpou/i.test(pl.textContent)&&pl.textContent!==PH)pl.textContent=PH;
}

/* ===== jumlah karakter: isi stabilo mengikuti pemakaian, merah saat hampir penuh ===== */
function meter(){
 const c=q('#bnLive .bn-count')||q('#bnPage .bn-count');if(!c)return;
 const m=/(\d+)\s*\/\s*(\d+)/.exec(c.textContent);if(!m)return;
 const a=+m[1],b=+m[2]||1,p=Math.min(100,Math.round(a/b*100))+'%',lv=a/b>=.9?'hi':'';
 if(c.style.getPropertyValue('--p')!==p)c.style.setProperty('--p',p);
 if((c.dataset.lv||'')!==lv){if(lv)c.dataset.lv=lv;else delete c.dataset.lv}
}

/* ===== riwayat undo/redo (disimpan per kertas yang sedang diedit) ===== */
const H={ed:null,idx:-1,s:[],i:0,t:0,busy:false};
const shot=ed=>{
 const c=ed.cloneNode(true);
 c.querySelectorAll('.bn-shape').forEach(x=>x.remove());
 c.querySelectorAll('.bn-free').forEach(x=>x.classList.remove('bn-free'));
 return c.innerHTML;
};
function hist(){
 const ed=editor();
 if(!ed){H.ed=null;return}
 const idx=[...document.querySelectorAll('#bnStage .bn-paper')].indexOf(ed.closest('.bn-paper'));
 if(H.ed!==ed||H.idx!==idx){clearTimeout(H.t);H.t=0;H.ed=ed;H.idx=idx;H.s=[shot(ed)];H.i=0}
}
function paint(){
 const u=q('#bnPage .bn-qk [data-qk="undo"]'),r=q('#bnPage .bn-qk [data-qk="redo"]');
 if(u)u.classList.toggle('off',H.i<=0);
 if(r)r.classList.toggle('off',H.i>=H.s.length-1);
}
function commit(){
 clearTimeout(H.t);H.t=0;
 const ed=editor();if(!ed||ed!==H.ed)return;
 const h=shot(ed);
 if(h!==H.s[H.i]){
  H.s.length=H.i+1;H.s.push(h);
  if(H.s.length>80)H.s.shift();
  H.i=H.s.length-1;
 }
 paint();
}
function go(d){
 commit();
 const ed=editor();if(!ed||ed!==H.ed)return;
 const n=H.i+d;if(n<0||n>=H.s.length)return;
 H.i=n;H.busy=true;
 ed.innerHTML=H.s[n];
 layers();
 document.querySelectorAll('#bnPage figure.bn-fig').forEach(size);
 ed.focus();
 const r=document.createRange(),s=getSelection();
 r.selectNodeContents(ed);r.collapse(false);s.removeAllRanges();s.addRange(r);
 changed(ed);H.busy=false;
 alignLines();paint();
}
const undo=()=>go(-1),redo=()=>go(1);

/* ===== tab ===== */
function indent(){
 const ed=editor();if(!ed)return;
 ed.focus();
 if(!document.execCommand('insertText',false,TAB)){
  const sel=getSelection();
  if(sel.rangeCount){const r=sel.getRangeAt(0);r.deleteContents();const t=document.createTextNode(TAB);r.insertNode(t);r.setStartAfter(t);r.collapse(true);sel.removeAllRanges();sel.addRange(r);changed(ed)}
 }
}
document.addEventListener('keydown',e=>{
 const ed=editor();if(!ed||!ed.contains(e.target))return;
 if(e.key==='Tab'&&!e.ctrlKey&&!e.altKey&&!e.metaKey){e.preventDefault();indent();return}
 if((e.ctrlKey||e.metaKey)&&!e.altKey){
  const k=e.key.toLowerCase();
  if(k==='z'){e.preventDefault();e.shiftKey?redo():undo()}
  else if(k==='y'){e.preventDefault();redo()}
 }
},true);
document.addEventListener('beforeinput',()=>{const ed=editor();if(ed&&ed===H.ed&&!H.t&&!H.busy)commit()},true);

/* ===== reset warna teks: tombol "tanpa warna" benar-benar menghapus warna ===== */
function isClear(b){
 if(!b.closest('#bnFmt')||b.classList.contains('bn-al')||b.closest('.bn-fmthead'))return false;
 const a=[...b.attributes].filter(x=>x.name!=='style').map(x=>x.name+'='+x.value).join(' ');
 return /col|warna/i.test(a)&&(/none|clear|reset|default|tanpa|hapus|inherit/i.test(a)||/=(\s|$)/.test(a));
}
function stripColor(){
 const ed=editor(),sel=getSelection();
 if(!ed||!sel.rangeCount)return;
 const rg=sel.getRangeAt(0);if(rg.collapsed)return;
 let hit=false;
 ed.querySelectorAll('[color],[style*="color"],[data-c],[data-color]').forEach(n=>{
  if(n.closest('figure')||!rg.intersectsNode(n))return;
  ['color','data-c','data-color'].forEach(k=>n.removeAttribute(k));
  n.style.removeProperty('color');
  if(!n.getAttribute('style'))n.removeAttribute('style');
  if(/^(SPAN|FONT)$/.test(n.tagName)&&!n.attributes.length)n.replaceWith(...n.childNodes);
  hit=true;
 });
 if(hit)changed(ed);
}
document.addEventListener('click',e=>{
 const b=e.target.closest('#bnFmt button');
 if(b&&isClear(b))setTimeout(stripColor,40);
},true);

/* gambar baru langsung terbuka (bisa diatur), lalu terkunci saat tap di luar */
const seenEd=new WeakMap();
let adding=false;
function freshFigs(){
 const ed=editor();if(!ed)return;
 let s=seenEd.get(ed);
 if(!s){s=new WeakSet();seenEd.set(ed,s);adding=false}
 ed.querySelectorAll('figure.bn-fig:not(.bn-layer)').forEach(f=>{
  if(s.has(f))return;
  s.add(f);
  if(adding){f.classList.add('bn-free');adding=false}
 });
}

/* ===== card toolbar: kecil/besar. Terbuka = Simpan & Periksa sembunyi; dikecilkan = muncul lagi.
   Card selalu ada selama kertas bisa diedit (tidak lagi bergantung pada blok teks) ===== */
const vis=el=>{
 if(!el)return false;
 const s=getComputedStyle(el);
 if(s.display==='none'||s.visibility==='hidden')return false;
 const r=el.getBoundingClientRect();
 return r.width>0&&r.height>0;
};
const hideEl=(el,v)=>{
 if(v){if(el.dataset.bnh!=='1')el.dataset.bnh='1'}
 else if(el.dataset.bnh)delete el.dataset.bnh;
};
function setMin(v){
 min=v;
 try{localStorage.setItem('hdFmtMin',v?'1':'0')}catch(_){}
 syncFmt();
}
function syncFmt(){
 const pageEl=q('#bnPage.open');
 if(!pageEl)return;
 const fmt=q('#bnFmt'),ed=editor();
 /* card hanya ada saat ada kertas yang bisa diketik */
 const has=!!(fmt&&ed);
 if(pageEl.classList.contains('bn-hased')!==has)pageEl.classList.toggle('bn-hased',has);
 if(!has){document.querySelectorAll('#bnPage [data-bnh]').forEach(el=>hideEl(el,false));return}
 if(fmt.classList.contains('bn-min')!==min)fmt.classList.toggle('bn-min',min);
 const tg=fmt.querySelector('.bn-fmtt');
 if(tg){
  const lb=min?'Buka toolbar':'Kecilkan toolbar';
  if(tg.getAttribute('aria-label')!==lb)tg.setAttribute('aria-label',lb);
 }
 /* cari tombol Simpan & Periksa (lewat teksnya) */
 const bs=[...document.querySelectorAll('#bnPage button')].filter(b=>/^(Simpan|Periksa)$/.test(b.textContent.trim())&&!b.closest('#bnFmt,#bnConfirm'));
 const set=new Set(bs),targets=new Set(),page=q('#bnPage');
 bs.forEach(b=>{
  const p=b.parentElement;
  targets.add(p&&p!==page&&!p.contains(fmt)&&[...p.children].every(c=>set.has(c))?p:b);
 });
 const hide=!min&&vis(fmt);
 document.querySelectorAll('#bnPage [data-bnh]').forEach(el=>{if(!hide||!targets.has(el))hideEl(el,false)});
 if(hide)targets.forEach(el=>hideEl(el,true));
 /* posisi tombol pengaturan melayang: tepat di atas tombol Simpan/Periksa */
 if(min&&vis(fmt)){
  const vv=window.visualViewport,edge=vv?vv.offsetTop+vv.height:innerHeight;
  let base=edge;
  targets.forEach(el=>{const r=el.getBoundingClientRect();if(r.height>0&&r.top<edge&&r.top<base)base=r.top});
  const t=Math.max(90,Math.round(base-54-12))+'px';
  if(fmt.style.getPropertyValue('--bn-fab-t')!==t)fmt.style.setProperty('--bn-fab-t',t);
 }
}
if(window.visualViewport)['resize','scroll'].forEach(t=>visualViewport.addEventListener(t,syncFmt));
addEventListener('resize',syncFmt);
document.addEventListener('focusin',()=>setTimeout(syncFmt,80));
document.addEventListener('focusout',()=>setTimeout(syncFmt,160));
setInterval(syncFmt,400);

function decorate(){
 const page=q('#bnPage');if(!page)return;
 const fmt=q('#bnFmt');
 if(fmt&&!fmt.querySelector('.bn-fmthead'))fmt.insertAdjacentHTML('afterbegin',HEAD);
 const help=q('#bnLive .bn-help');
 if(help&&editor()&&!q('#bnLive .bn-pic'))help.insertAdjacentHTML('beforebegin','<button type="button" class="bn-pic" aria-label="Tambah gambar">'+PIC+'</button>');
 document.querySelectorAll('#bnLive .bn-body .bn-pol').forEach(p=>{
  if(!p.querySelector('.bn-rep'))p.insertAdjacentHTML('beforeend','<button type="button" class="bn-rep" aria-label="Ganti gambar">'+svg('<path d="M20 11a8 8 0 0 0-15-3M4 4v4h4M4 13a8 8 0 0 0 15 3M20 20v-4h-4"/>')+'</button><span class="bn-size" aria-label="Tarik untuk ubah ukuran">'+svg('<path d="M9 20l11-11M15 20l5-5"/>')+'</span>');
 });
 const h2=q('#bnLive .bn-help');
 if(h2&&!q('#bnLive .bn-kertas'))h2.insertAdjacentHTML('afterend','<button type="button" class="bn-kertas" aria-label="Pilih kertas">'+svg('<path d="M5 3h10l4 4v14H5zM15 3v4h4M8 11h8M8 15h6"/>')+'</button>');
 const k=paperNow();if(page.dataset.paper!==k)page.dataset.paper=k;
 const kb=q('#bnLive .bn-kertas');
 if(kb&&editor()&&!q('#bnLive .bn-coret'))kb.insertAdjacentHTML('afterend','<button type="button" class="bn-coret" aria-label="Coretan penanda">'+svg('<path d="M3 20C8 8 12 18 20 5M13 5h7v7"/>')+'</button>');
 layers();
 document.querySelectorAll('#bnPage figure.bn-fig').forEach(size);
 mark();
 alignLines();snap();
 placeholder();meter();freshFigs();hist();paint();syncFmt();
}
/* tinggi kertas = kelipatan tinggi baris, supaya baris bawah tidak terpotong */
function snap(){
 const s=q('#bnStage');if(!s||!s.clientHeight)return;
 const h=Math.floor((s.clientHeight-2)/32)*32+2+'px';
 document.querySelectorAll('#bnStage .bn-paper').forEach(p=>{if(p.style.height!==h)p.style.height=h});
}
document.addEventListener('mousedown',e=>{if(e.target.closest('.bn-pic,.bn-rep,.bn-al,.bn-kertas,.bn-coret,.bn-qk button,.bn-fmtt'))e.preventDefault()},true);
document.addEventListener('click',e=>{
 if(e.target.closest('.bn-size')||Date.now()<quiet&&e.target.closest('.bn-pol')){e.preventDefault();e.stopPropagation();return}
 const tg=e.target.closest('.bn-fmtt');
 if(tg){e.preventDefault();e.stopPropagation();setMin(!min);return}
 const qk=e.target.closest('.bn-qk button');
 if(qk){e.preventDefault();e.stopPropagation();({undo,redo,tab:indent})[qk.dataset.qk]();return}
 const t=e.target.closest('.bn-pic,.bn-rep,.bn-al,.bn-kertas,.bn-coret');if(!t)return;
 e.preventDefault();e.stopPropagation();
 if(t.classList.contains('bn-kertas'))return papers();
 if(t.classList.contains('bn-coret'))return shapes();
 const ed=editor();if(!ed)return;
 if(t.classList.contains('bn-al'))return setAlign(t.dataset.al);
 if(t.classList.contains('bn-rep')){target=t.parentNode.querySelector('img');pick.value='';pick.click();return}
 if(t.classList.contains('bn-pic'))adding=true;
 const sel=getSelection();
 if(!sel.rangeCount||!ed.contains(sel.anchorNode)){
  ed.focus();
  const r=document.createRange();r.selectNodeContents(ed.lastElementChild||ed);r.collapse(false);
  sel.removeAllRanges();sel.addRange(r);
 }
 q('#bnFmt [data-f="image"]').click();
},true);
/* ukuran & posisi disimpan di dalam data gambar, jadi ikut tersimpan */
const num=(h,k)=>{const m=new RegExp(';'+k+'=(-?[\\d.]+)').exec(h);return m?+m[1]:null};
const get=src=>{const h=src.slice(0,src.indexOf(','));return {r:h.includes(';side=r'),w:num(h,'w')||36,h:num(h,'h'),x:num(h,'x'),y:num(h,'y')}};
const put=(src,o)=>'data:image/jpeg'+(o.r?';side=r':'')+['w','h','x','y'].map(k=>o[k]==null?'':';'+k+'='+o[k]).join('')+';base64,'+src.slice(src.indexOf(',')+1);
const css=(el,k,v)=>{if(el.style.getPropertyValue(k)!==v)el.style.setProperty(k,v,'important')};
function size(f){
 const img=f.querySelector('img'),p=f.querySelector('.bn-pol');if(!img||!p||f.classList.contains('bn-layer'))return;
 const o=get(img.getAttribute('src'));
 css(f,'width',o.w+'%');
 if(o.h){css(img,'height',o.h+'px');css(img,'object-fit','fill')}
 else if(!img.complete||!img.naturalWidth){img.addEventListener('load',()=>size(f),{once:true});return}
 const y=o.y||0,full=p.offsetHeight+14;
 if(o.x!=null){
  const right=o.x+o.w/2>50;
  css(f,'float',right?'right':'left');
  css(f,'margin-left',right?'10px':o.x+'%');
  css(f,'margin-right',right?Math.max(0,100-o.x-o.w)+'%':'10px');
 }
 css(f,'margin-top',y+'px');
 css(f,'shape-outside','inset('+y+'px 0 0 0) margin-box');
 if(p.offsetHeight)css(f,'height',(Math.ceil((y+full)/32)*32-y)+'px');
}
let target=null,drag=null,quiet=0;
const pick=document.createElement('input');pick.type='file';pick.accept='image/*';pick.hidden=true;document.body.appendChild(pick);
pick.onchange=()=>{
 const file=pick.files[0],img=target,ed=editor();if(!file||!img||!ed)return;
 const url=URL.createObjectURL(file),im=new Image();
 im.onload=()=>{
  const k=Math.min(1,800/Math.max(im.width,im.height)),c=document.createElement('canvas');
  c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);
  const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);
  URL.revokeObjectURL(url);
  img.setAttribute('src',put(c.toDataURL('image/jpeg',.72),get(img.getAttribute('src'))));
  changed(ed);img.addEventListener('load',()=>size(img.closest('figure')),{once:true});
 };
 im.src=url;
};

/* ===== KUNCI: gambar & coretan terkunci sejak awal.
   Tahan ~0,4 detik pada item untuk membuka kunci; ketuk di luar item untuk mengunci lagi ===== */
let lp=null;
const lockAll=keep=>document.querySelectorAll('#bnLive .bn-free,#bnLive .bn-shape.on').forEach(x=>{if(x!==keep)x.classList.remove('bn-free','on')});
function hitShape(e){
 for(const d of document.querySelectorAll('#bnLive .bn-body .bn-shape')){
  const f=d.closest('figure'),m=read(f.querySelector('img'))[+d.dataset.i];if(!m)continue;
  const r=d.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,a=-m.a*Math.PI/180;
  const dx=e.clientX-cx,dy=e.clientY-cy;
  const lx=dx*Math.cos(a)-dy*Math.sin(a),ly=dx*Math.sin(a)+dy*Math.cos(a),P=16;
  if(Math.abs(lx)>m.w/2+P||Math.abs(ly)>m.h/2+P)continue;
  if(!turns(m.k)&&Math.abs(lx)<m.w/2-P&&Math.abs(ly)<m.h/2-P)continue; /* bentuk berongga: hanya tepinya */
  return d;
 }
 return null;
}
function unlock(el){
 lp=null;quiet=Date.now()+600;
 lockAll(el);
 el.classList.add(el.classList.contains('bn-shape')?'on':'bn-free');
 if(navigator.vibrate)navigator.vibrate(25);
 toast('Terbuka: geser atau ubah ukuran. Ketuk di luar untuk mengunci');
}
document.addEventListener('pointerdown',e=>{
 if(lp){clearTimeout(lp.t);lp=null}
 if(!editor())return;
 const free=e.target.closest('#bnLive .bn-body figure.bn-free,#bnLive .bn-body .bn-shape.on');
 lockAll(free);
 if(free||e.target.closest('button'))return;
 const el=e.target.closest('#bnLive .bn-body figure.bn-fig:not(.bn-layer)')||hitShape(e);
 if(!el)return;
 lp={id:e.pointerId,x:e.clientX,y:e.clientY,t:setTimeout(()=>unlock(el),400)};
},true);
document.addEventListener('pointermove',e=>{
 if(lp&&e.pointerId===lp.id&&Math.hypot(e.clientX-lp.x,e.clientY-lp.y)>10){clearTimeout(lp.t);lp=null}
},true);
['pointerup','pointercancel'].forEach(t=>document.addEventListener(t,e=>{
 if(lp&&e.pointerId===lp.id){clearTimeout(lp.t);lp=null}
},true));
document.addEventListener('contextmenu',e=>{if(e.target.closest('#bnLive .bn-pol,#bnLive .bn-shape'))e.preventDefault()},true);

/* tarik pegangan = ubah ukuran; geser badan gambar ke samping = pindah kiri/kanan (hanya saat terbuka) */
document.addEventListener('pointerdown',e=>{
 const p=e.target.closest('#bnLive .bn-body .bn-pol');
 if(!p||e.target.closest('button'))return;
 const f=p.closest('figure');
 if(!f||!f.classList.contains('bn-free'))return;
 e.stopPropagation();e.preventDefault();
 const img=p.querySelector('img'),o=get(img.getAttribute('src')),ed=editor();
 const a=ed.getBoundingClientRect(),r=p.getBoundingClientRect();
 drag={id:e.pointerId,px:e.clientX,py:e.clientY,img,o,f,ed,w:o.w,h:img.offsetHeight,
  x:(r.left-a.left)/a.width*100,y:Math.max(0,r.top-a.top-8),res:!!e.target.closest('.bn-size'),moved:false};
},true);
document.addEventListener('pointermove',e=>{
 const d=drag;if(!d||e.pointerId!==d.id)return;
 const dx=e.clientX-d.px,dy=e.clientY-d.py,full=d.ed.clientWidth,o=d.o;
 if(!d.moved&&Math.abs(dx)<4&&Math.abs(dy)<4)return;
 d.moved=true;
 if(d.res){
  const left=o.x!=null?o.x+o.w/2>50:o.r;
  o.w=Math.round(Math.max(18,Math.min(100,d.w+(left?-dx:dx)/full*100)));
  o.h=Math.round(Math.max(40,Math.min(700,d.h+dy)));
  if(o.x!=null)o.x=left?Math.max(0,+(d.x+d.w-o.w).toFixed(1)):Math.min(o.x,100-o.w);
 }else{
  if(d.ed.firstElementChild!==d.f)d.ed.insertBefore(d.f,d.ed.firstChild);
  o.x=+Math.max(0,Math.min(100-o.w,d.x+dx/full*100)).toFixed(1);
  o.y=Math.round(Math.max(0,d.y+dy));
 }
 d.img.setAttribute('src',put(d.img.getAttribute('src'),o));size(d.f);
},true);
function drop(e){
 const d=drag;if(!d||e.pointerId!==d.id)return;drag=null;
 if(!d.moved)return;
 quiet=Date.now()+400;
 if(editor())changed(d.ed);
}
document.addEventListener('pointerup',drop,true);
document.addEventListener('pointercancel',drop,true);
/* stabilo judul selebar tulisan */
function mark(){
 const t=q('#bnLive input.bn-title');if(!t)return;
 const g=document.createElement('canvas').getContext('2d'),c=getComputedStyle(t);
 g.font=c.fontWeight+' '+c.fontSize+' '+c.fontFamily;
 t.style.setProperty('--tw',Math.min(t.clientWidth,g.measureText(clean(t.value)||t.placeholder).width+18)+'px');
}
document.addEventListener('input',e=>{
 if(e.target.matches&&e.target.matches('input.bn-title'))mark();
 const ed=editor();
 if(ed&&e.target===ed&&ed===H.ed&&!H.busy){clearTimeout(H.t);H.t=setTimeout(commit,350)}
});
/* kertas per catatan: disimpan sebagai penanda tak terlihat di akhir judul */
const P='\u2064',clean=v=>v.split(P).join('');
function paperNow(){
 const t=q('#bnLive .bn-title');
 const v=t?(t.value!==undefined?t.value:t.textContent.replace('~ lanjutan ~','')):'';
 return String(Math.min(3,v.split(P).length-1));
}
const NAMES=['Buku garis','HVS polos','Garis mint','Sakura lucu'];
const X='<button type="button" class="bn-x" data-k="x" aria-label="Tutup">'+svg('<path d="M6 6l12 12M18 6L6 18"/>')+'</button>';
function modal(html,onPick){
 const c=q('#bnConfirm');
 c.innerHTML='<div class="bn-cbox bn-sheet">'+X+html+'</div>';
 c.classList.add('open');
 c.onclick=e=>{
  const b=e.target.closest('[data-k]');
  if(!b&&e.target!==c)return;
  if(b&&b.dataset.k!=='x'&&onPick(b)===false)return;
  c.classList.remove('open');c.innerHTML='';
 };
}
function papers(){
 const now=paperNow();
 modal('<h3>Pilih kertas</h3><p>Hanya untuk catatan ini.</p><div class="bn-papers">'+NAMES.map((n,i)=>'<button type="button" data-k="'+i+'"'+(now==i?' class="on"':'')+'><i data-paper="'+i+'"></i>'+n+'</button>').join('')+'</div>',b=>{
  const t=q('#bnLive input.bn-title');
  if(!t)return warn('Geser ke kertas 1 untuk mengganti kertas');
  if(!clean(t.value).trim())return warn('Isi judul dulu ya, baru pilih kertas');
  t.value=clean(t.value)+P.repeat(+b.dataset.k);
  t.dispatchEvent(new Event('input',{bubbles:true}));
  q('#bnPage').dataset.paper=b.dataset.k;
 });
}
function warn(m){const p=q('#bnConfirm p');if(p){p.textContent=m;p.className='bn-warn'}return false}

/* ===== coretan penanda: semua bentuk di satu kertas disimpan dalam SATU slot gambar ===== */
const HEAD_SVG='data:image/svg+xml;marks,';
const SHAPES={panah:'M4 50H94M70 14L96 50L70 86',garis:'M3 50C20 35 35 65 50 50S80 35 97 50',lingkar:'M52 6C85 4 99 28 95 53C91 84 66 96 42 93C15 89 3 70 6 45C10 18 30 5 68 10',kotak:'M7 9L93 6L95 92L5 94L8 5',bintang:'M50 4L62 36L96 38L69 59L79 94L50 74L21 94L31 59L4 38L38 36Z',centang:'M6 55L36 88L95 10'};
const TINTA=['#e03131','#f08c00','#2f9e44','#1c7ed6','#7048e8','#1f2933'];
const turns=k=>k==='panah'||k==='garis';
const shapeSvg=k=>'<svg viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path vector-effect="non-scaling-stroke" d="'+SHAPES[k]+'"/></svg>';
const read=img=>{try{return JSON.parse(decodeURIComponent(img.getAttribute('src').slice(HEAD_SVG.length)))}catch(_){return []}};
const pack=l=>HEAD_SVG+encodeURIComponent(JSON.stringify(l));
const place=(el,m)=>{el.style.cssText='left:'+m.x+'%;top:'+m.y+'px;width:'+m.w+'px;height:'+m.h+'px;color:'+m.c+';transform:translate(-50%,-50%) rotate('+m.a+'deg)'};
function layers(){
 document.querySelectorAll('#bnPage figure.bn-fig').forEach(f=>{
  const img=f.querySelector('img');
  if(!img||!img.getAttribute('src').startsWith(HEAD_SVG))return;
  if(!f.classList.contains('bn-layer'))f.classList.add('bn-layer');
  if(f.querySelector('.bn-shape'))return;
  const edit=!!f.closest('#bnLive .bn-body');
  read(img).forEach((m,i)=>{
   if(!SHAPES[m.k])return;
   const d=document.createElement('div');d.className='bn-shape';d.dataset.i=i;place(d,m);
   d.innerHTML=shapeSvg(m.k)+(edit?'<b data-s="del">×</b><b data-s="col">●</b><b data-s="res">⤡</b>':'');
   f.appendChild(d);
  });
 });
}
function save(f,list){
 const ed=editor();if(!ed)return;
 f.querySelectorAll('.bn-shape').forEach(x=>x.remove());
 if(list.length)f.querySelector('img').setAttribute('src',pack(list));else f.remove();
 changed(ed);layers();
}
let ink=TINTA[0];
function shapes(){
 modal('<h3>Coretan penanda</h3><p>Pilih warna, lalu bentuknya.</p><div class="bn-inks">'+TINTA.map(c=>'<button type="button" data-k="c" data-c="'+c+'" style="background:'+c+'"'+(c===ink?' class="on"':'')+' aria-label="Warna"></button>').join('')+'</div><div class="bn-shapes" style="color:'+ink+'">'+Object.keys(SHAPES).map(k=>'<button type="button" data-k="'+k+'" aria-label="'+k+'">'+shapeSvg(k)+'</button>').join('')+'</div>',b=>{
  if(b.dataset.k==='c'){
   ink=b.dataset.c;
   document.querySelectorAll('.bn-inks button').forEach(x=>x.classList.toggle('on',x===b));
   q('.bn-shapes').style.color=ink;return false;
  }
  const ed=editor();if(!ed)return warn('Coretan hanya bisa ditambah di kertas yang sedang diedit');
  let f=[...ed.querySelectorAll('figure')].find(x=>x.querySelector('img').getAttribute('src').startsWith(HEAD_SVG));
  if(!f){
   if(ed.querySelectorAll('figure').length>=5)return warn('Slot gambar penuh. Hapus satu gambar dulu');
   f=document.createElement('figure');f.className='bn-fig bn-layer';f.contentEditable='false';
   f.innerHTML='<span class="bn-pol"><img src="'+pack([])+'" alt=""></span>';
   ed.insertBefore(f,ed.firstChild);
  }
  const k=b.dataset.k,sc=ed.closest('.bn-psc'),list=read(f.querySelector('img'));
  list.push({k,c:ink,x:50,y:Math.round(Math.max(30,sc.scrollTop+140-ed.offsetTop)),w:turns(k)?110:90,h:turns(k)?34:70,a:0});
  save(f,list);
  /* coretan baru langsung terbuka supaya bisa diposisikan; terkunci saat tap di luar */
  const last=[...f.querySelectorAll('.bn-shape')].pop();
  if(last)last.classList.add('on');
 });
}
let sh=null;
document.addEventListener('pointerdown',e=>{
 const d=e.target.closest('#bnLive .bn-body .bn-shape.on');
 if(!d)return;
 e.stopPropagation();e.preventDefault();
 const f=d.closest('figure'),list=read(f.querySelector('img')),i=+d.dataset.i,m=list[i],act=e.target.dataset.s;
 if(act==='del'){list.splice(i,1);return save(f,list)}
 if(act==='col'){m.c=TINTA[(TINTA.indexOf(m.c)+1)%TINTA.length];place(d,m);f.querySelector('img').setAttribute('src',pack(list));return changed(editor())}
 sh={id:e.pointerId,d,f,list,m,res:act==='res',px:e.clientX,py:e.clientY,x:m.x,y:m.y,moved:false};
},true);
document.addEventListener('pointermove',e=>{
 const s=sh;if(!s||e.pointerId!==s.id)return;
 const m=s.m,full=editor().clientWidth;s.moved=true;
 if(s.res){
  const r=s.d.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);
  if(turns(m.k)){m.a=Math.round(Math.atan2(dy,dx)*180/Math.PI);m.w=Math.round(Math.max(30,Math.hypot(dx,dy)*2))}
  else{m.w=Math.round(Math.max(24,Math.abs(dx)*2));m.h=Math.round(Math.max(20,Math.abs(dy)*2))}
 }else{
  m.x=+Math.max(0,Math.min(100,s.x+(e.clientX-s.px)/full*100)).toFixed(1);
  m.y=Math.round(Math.max(0,s.y+e.clientY-s.py));
 }
 place(s.d,m);
},true);
function shDrop(e){
 const s=sh;if(!s||e.pointerId!==s.id)return;sh=null;
 if(s.moved){s.f.querySelector('img').setAttribute('src',pack(s.list));changed(editor())}
}
document.addEventListener('pointerup',shDrop,true);
document.addEventListener('pointercancel',shDrop,true);
let wait=0,ro=null;
new MutationObserver(()=>{
 if(wait)return;
 wait=requestAnimationFrame(()=>{
  wait=0;
  const s=q('#bnStage');
  if(s&&!ro&&window.ResizeObserver){ro=new ResizeObserver(snap);ro.observe(s)}
  if(q('#bnPage.open'))decorate();
 });
}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
})();
