/* Hana Drill — lapisan UI Catatan Bunpou. Muat SETELAH catatan-bunpou.js */
(function(){
'use strict';
const L='\u2062',R='\u2063'; /* penanda tak terlihat di awal baris; tanpa penanda = rata kiri-kanan */
const svg=d=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+d+'</svg>';
const PIC=svg('<path d="M3 5c5-2 13-1 18 0 1 4 0 10-1 14-6 1-12 0-17 0-1-5-1-9 0-14zM4 17l5-6 4 5 3-3 4 4"/><circle cx="16" cy="9" r="1.5"/>');
const AL=[['l','Rata kiri','M4 6h16M4 10h10M4 14h16M4 18h10'],['r','Rata kanan','M4 6h16M10 10h10M4 14h16M10 18h10'],['j','Rata kiri kanan','M4 6h16M4 10h16M4 14h16M4 18h16']];
const q=s=>document.querySelector(s);
const editor=()=>q('#bnLive .bn-body[contenteditable="true"]');
const changed=ed=>ed.dispatchEvent(new Event('input',{bubbles:true}));

function alignLines(){
 document.querySelectorAll('#bnPage .bn-body>div,#bnPage .bn-text>div').forEach(d=>{
  const c=d.textContent.charAt(0),a=c===L?'left':c===R?'right':'';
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
function decorate(){
 const page=q('#bnPage');if(!page)return;
 const fmt=q('#bnFmt');
 if(fmt&&!fmt.querySelector('.bn-al')){
  fmt.insertAdjacentHTML('beforeend',AL.map(a=>'<button type="button" class="bn-fb bn-al" data-al="'+a[0]+'" aria-label="'+a[1]+'">'+svg('<path d="'+a[2]+'"/>')+'</button>').join(''));
 }
 const help=q('#bnLive .bn-help');
 if(help&&editor()&&!q('#bnLive .bn-pic'))help.insertAdjacentHTML('beforebegin','<button type="button" class="bn-pic" aria-label="Tambah gambar">'+PIC+'</button>');
 document.querySelectorAll('#bnLive .bn-body .bn-pol').forEach(p=>{
  if(!p.querySelector('.bn-rep'))p.insertAdjacentHTML('beforeend','<button type="button" class="bn-rep" aria-label="Ganti gambar">'+svg('<path d="M20 11a8 8 0 0 0-15-3M4 4v4h4M4 13a8 8 0 0 0 15 3M20 20v-4h-4"/>')+'</button><span class="bn-size" aria-label="Tarik untuk ubah ukuran">'+svg('<path d="M9 20l11-11M15 20l5-5"/>')+'</span>');
 });
 const h2=q('#bnLive .bn-help');
 if(h2&&!q('#bnLive .bn-kertas'))h2.insertAdjacentHTML('afterend','<button type="button" class="bn-kertas" aria-label="Pilih kertas">'+svg('<path d="M5 3h10l4 4v14H5zM15 3v4h4M8 11h8M8 15h6"/>')+'</button>');
 const k=paperNow();if(page.dataset.paper!==k)page.dataset.paper=k;
 document.querySelectorAll('#bnPage figure.bn-fig').forEach(size);
 mark();
 alignLines();snap();
}
/* tinggi kertas = kelipatan tinggi baris, supaya baris bawah tidak terpotong */
function snap(){
 const s=q('#bnStage');if(!s||!s.clientHeight)return;
 const h=Math.floor((s.clientHeight-2)/32)*32+2+'px';
 document.querySelectorAll('#bnStage .bn-paper').forEach(p=>{if(p.style.height!==h)p.style.height=h});
}
document.addEventListener('mousedown',e=>{if(e.target.closest('.bn-pic,.bn-rep,.bn-al,.bn-kertas'))e.preventDefault()},true);
document.addEventListener('click',e=>{
 if(e.target.closest('.bn-size')||Date.now()<quiet&&e.target.closest('.bn-pol')){e.preventDefault();e.stopPropagation();return}
 const t=e.target.closest('.bn-pic,.bn-rep,.bn-al,.bn-kertas');if(!t)return;
 e.preventDefault();e.stopPropagation();
 if(t.classList.contains('bn-kertas'))return papers();
 const ed=editor();if(!ed)return;
 if(t.classList.contains('bn-al'))return setAlign(t.dataset.al);
 if(t.classList.contains('bn-rep')){target=t.parentNode.querySelector('img');pick.value='';pick.click();return}
 const sel=getSelection();
 if(!sel.rangeCount||!ed.contains(sel.anchorNode)){
  ed.focus();
  const r=document.createRange();r.selectNodeContents(ed.lastElementChild||ed);r.collapse(false);
  sel.removeAllRanges();sel.addRange(r);
 }
 q('#bnFmt [data-f="image"]').click();
},true);
/* ukuran & posisi disimpan di dalam data gambar, jadi ikut tersimpan */
const get=src=>{const h=src.slice(0,src.indexOf(','));return {r:h.includes(';side=r'),w:+(/;w=(\d+)/.exec(h)||[0,36])[1]}};
const put=(src,o)=>'data:image/jpeg'+(o.r?';side=r':'')+';w='+o.w+';base64,'+src.slice(src.indexOf(',')+1);
function size(f){
 const img=f.querySelector('img'),p=f.querySelector('.bn-pol');if(!img||!p)return;
 if(!img.complete||!img.naturalWidth){img.addEventListener('load',()=>size(f),{once:true});return}
 const o=get(img.getAttribute('src'));
 f.style.width=o.w+'%';
 if(p.offsetHeight)f.style.height=Math.ceil((p.offsetHeight+14)/32)*32+'px';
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
/* tarik pegangan = ubah ukuran; geser badan gambar ke samping = pindah kiri/kanan */
document.addEventListener('pointerdown',e=>{
 const p=e.target.closest('#bnLive .bn-body .bn-pol');
 if(!p||e.target.closest('button'))return;
 e.stopPropagation();e.preventDefault();
 const img=p.querySelector('img'),o=get(img.getAttribute('src'));
 drag={id:e.pointerId,x:e.clientX,img,o,w:o.w,f:p.closest('figure'),full:editor().clientWidth,res:!!e.target.closest('.bn-size'),moved:false};
},true);
document.addEventListener('pointermove',e=>{
 if(!drag||e.pointerId!==drag.id)return;
 const dx=e.clientX-drag.x;if(Math.abs(dx)>6)drag.moved=true;
 if(drag.res){
  drag.o.w=Math.round(Math.max(22,Math.min(100,drag.w+(drag.o.r?-dx:dx)/drag.full*100)));
  drag.img.setAttribute('src',put(drag.img.getAttribute('src'),drag.o));size(drag.f);
 }
},true);
function drop(e){
 const d=drag;if(!d||e.pointerId!==d.id)return;drag=null;
 if(!d.moved)return;
 quiet=Date.now()+400;
 const dx=e.clientX-d.x,ed=editor();if(!ed)return;
 if(!d.res&&Math.abs(dx)>40){d.o.r=dx>0;d.img.setAttribute('src',put(d.img.getAttribute('src'),d.o))}
 changed(ed);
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
document.addEventListener('input',e=>{if(e.target.matches('input.bn-title'))mark()});
/* kertas per catatan: disimpan sebagai penanda tak terlihat di akhir judul */
const P='\u2064',clean=v=>v.split(P).join('');
function paperNow(){
 const t=q('#bnLive .bn-title');
 const v=t?(t.value!==undefined?t.value:t.textContent.replace('~ lanjutan ~','')):'';
 return String(Math.min(3,v.split(P).length-1));
}
const NAMES=['Buku garis','HVS polos','Garis mint','Sakura lucu'];
function papers(){
 const c=q('#bnConfirm'),now=paperNow();
 c.innerHTML='<div class="bn-cbox"><h3>Pilih kertas</h3><p>Hanya untuk catatan ini.</p><div class="bn-papers">'+NAMES.map((n,i)=>'<button type="button" data-k="'+i+'"'+(now==i?' class="on"':'')+'><i data-paper="'+i+'"></i>'+n+'</button>').join('')+'</div><button type="button" class="bn-btn ghost" data-k="x">Tutup</button></div>';
 c.classList.add('open');
 c.onclick=e=>{
  const b=e.target.closest('[data-k]');
  if(!b&&e.target!==c)return;
  if(b&&b.dataset.k!=='x'){
   let t=q('#bnLive input.bn-title');
   if(!t){alertMsg('Geser ke kertas 1 untuk mengganti kertas');return}
   if(!clean(t.value).trim()){alertMsg('Isi judul dulu ya, baru pilih kertas');return}
   t.value=clean(t.value)+P.repeat(+b.dataset.k);
   t.dispatchEvent(new Event('input',{bubbles:true}));
   q('#bnPage').dataset.paper=b.dataset.k;
  }
  c.classList.remove('open');c.innerHTML='';
 };
}
function alertMsg(m){const p=q('#bnConfirm p');if(p)p.textContent=m}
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
