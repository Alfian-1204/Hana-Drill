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
  if(!p.querySelector('.bn-side'))p.insertAdjacentHTML('beforeend','<button type="button" class="bn-side" aria-label="Pindah gambar kiri atau kanan">⇆</button>');
 });
 alignLines();snap();
}
/* tinggi kertas = kelipatan tinggi baris, supaya baris bawah tidak terpotong */
function snap(){
 const s=q('#bnStage');if(!s||!s.clientHeight)return;
 const h=Math.floor((s.clientHeight-2)/44)*44+2+'px';
 document.querySelectorAll('#bnStage .bn-paper').forEach(p=>{if(p.style.height!==h)p.style.height=h});
}
document.addEventListener('mousedown',e=>{if(e.target.closest('.bn-pic,.bn-side,.bn-al'))e.preventDefault()},true);
document.addEventListener('click',e=>{
 const t=e.target.closest('.bn-pic,.bn-side,.bn-al');if(!t)return;
 e.preventDefault();e.stopPropagation();
 const ed=editor();if(!ed)return;
 if(t.classList.contains('bn-al'))return setAlign(t.dataset.al);
 if(t.classList.contains('bn-side')){
  /* posisi disimpan di dalam data gambar, jadi ikut tersimpan ke Firebase */
  const img=t.parentNode.querySelector('img'),src=img.getAttribute('src');
  img.setAttribute('src',src.includes(';side=r;')?src.replace(';side=r;',';'):src.replace(';base64,',';side=r;base64,'));
  return changed(ed);
 }
 const sel=getSelection();
 if(!sel.rangeCount||!ed.contains(sel.anchorNode)){
  ed.focus();
  const r=document.createRange();r.selectNodeContents(ed.lastElementChild||ed);r.collapse(false);
  sel.removeAllRanges();sel.addRange(r);
 }
 q('#bnFmt [data-f="image"]').click();
},true);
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
