/* Hana Drill — bunpou-fab.js (v1.5)
   Membuat tombol buku "Catatan Bunpou" (#bunpouFab) bisa digeser bebas.
   - Default: menempel di sisi KANAN layar.
   - Geser (drag) ke mana saja; saat dilepas otomatis menempel ke sisi kiri/kanan terdekat
     (jadi bisa di atas-kiri, atas-kanan, bawah-kiri, bawah-kanan, atau di tengah sisi).
   - Posisi disimpan per akun di localStorage, jadi aplikasi dibuka lagi = posisi sama.
   - Tidak mengubah logika buka/tutup buku (itu tetap di catatan-bunpou.js).
   v1.1: disesuaikan dengan aturan asli style.css (tombol hanya tampil di Home) dan nav-bawah.css
         (data-screen, menu bawah, mode keyboard).
   v1.3: tombol buku tampil di SEMUA halaman (kecuali halaman ujian).
         - Klik 1x  = buka buku (ditunda sebentar untuk memastikan itu bukan klik 2x).
         - Klik 2x di Beranda = tombol hilang 1 detik, lalu kembali ke posisinya.
         - Klik 2x di halaman lain = tombol hilang dan "pindah" ke Beranda: tidak tampil di halaman
           lain sampai kamu kembali ke Beranda.
   v1.4: tombol ikut tampil di halaman detail (Susunan kalimat, kartu Partikel, Kotoba Dasar, dst).
         Halaman detail itu adalah lapisan layar penuh (#bnOverlay, #ptOverlay, #kdOverlay, z-index 10003)
         yang sebelumnya menutupi tombol (z-index 45). Saat salah satunya terbuka, tombol dinaikkan ke 10004.
   v1.5: tombol dipindahkan ke <body>. Sebelumnya tombol ada di dalam .app (z-index 2) sehingga naik ke
         10004 pun tetap kalah dari lapisan di <body>; setelah dipindah, z-index-nya benar-benar berlaku. */
(function(){
'use strict';

/* ⚙️ PENGATURAN */
const FAB_SEMUA_HALAMAN=true;  /* true = buku tampil di semua halaman kecuali saat ujian. false = hanya di Beranda (aturan lama) */
const OVERLAYS=['bnOverlay','ptOverlay','kdOverlay'];  /* id lapisan halaman detail */
const DBL_MS=280;              /* jeda (ms) untuk membedakan klik 1x dan klik 2x */
const HIDE_MS=1000;            /* lama tombol hilang saat klik 2x di Beranda (ms) */
const MARGIN=8;                /* jarak dari tepi layar (px) */
const TOP_MIN=10;              /* batas paling atas (px) */
const DEF_SIDE='r';            /* sisi awal: 'r' = kanan, 'l' = kiri */
const DEF_Y=0.62;              /* tinggi awal: 0 = paling atas, 1 = paling bawah */
const STORE='hana_bunpou_fab_pos_v1';
const AUTH_KEY='hana_auth_v7';
const DRAG_PX=8;

const fab=document.getElementById('bunpouFab');
if(!fab)return;
/* keluarkan dari .app (stacking context z-index 2) supaya bisa tampil di atas lapisan halaman detail */
if(fab.parentNode!==document.body)document.body.appendChild(fab);

/* ---------- CSS tambahan (disuntik dari sini, file CSS lama tidak diubah) ---------- */
const css=document.createElement('style');
css.textContent=
 '#bunpouFab.hana-fab{position:fixed!important;right:auto!important;bottom:auto!important;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;'+
 'transition:left .28s cubic-bezier(.3,.9,.3,1),top .28s cubic-bezier(.3,.9,.3,1)!important}'+
 '#bunpouFab.bnf-drag{transition:none!important;animation:none!important;filter:drop-shadow(0 16px 18px rgba(0,0,0,.35));scale:1.07}'+
 'body:not(.hn-kb):not(.bn-lock) #bunpouFab.hana-fab.bnf-on{display:inline-flex!important}'+
 'body #bunpouFab.hana-fab.bnf-off{display:none!important}'+
 'body #bunpouFab.hana-fab.bnf-up{z-index:10004!important}';
document.head.appendChild(css);

/* ---------- penyimpanan posisi (per akun) ---------- */
function authKey(){
 try{
  const raw=sessionStorage.getItem(AUTH_KEY)||localStorage.getItem(AUTH_KEY);
  const o=raw?JSON.parse(raw):null;
  return (o&&o.key)?String(o.key):'_tamu';
 }catch(_){return '_tamu'}
}
function readAll(){try{return JSON.parse(localStorage.getItem(STORE)||'{}')||{}}catch(_){return {}}}
function loadPos(){
 const p=readAll()[authKey()];
 if(p&&(p.side==='l'||p.side==='r')&&typeof p.y==='number')return {side:p.side,y:Math.min(1,Math.max(0,p.y))};
 return {side:DEF_SIDE,y:DEF_Y};
}
function savePos(p){
 try{const all=readAll();all[authKey()]=p;localStorage.setItem(STORE,JSON.stringify(all))}catch(_){}
}

/* ---------- hitung & pasang posisi ---------- */
let pos=loadPos();
let lastAuth=authKey();
let dragging=false;

function bounds(){
 const w=fab.offsetWidth||82,h=fab.offsetHeight||108;
 const vw=window.innerWidth,vh=window.innerHeight;
 const nav=document.getElementById('hanaNav');
 let limit=vh-14;
 if(nav&&getComputedStyle(nav).display!=='none'){
  const r=nav.getBoundingClientRect();
  if(r.height>0&&r.top>0&&r.top<vh)limit=r.top-8;   /* di atas menu bawah */
 }
 const minTop=TOP_MIN;
 const maxTop=Math.max(minTop,limit-h);
 return {w:w,h:h,vw:vw,vh:vh,minTop:minTop,maxTop:maxTop};
}
function put(left,top){
 fab.style.setProperty('left',Math.round(left)+'px','important');
 fab.style.setProperty('top',Math.round(top)+'px','important');
 fab.style.setProperty('right','auto','important');
 fab.style.setProperty('bottom','auto','important');
}
function apply(){
 if(dragging)return;
 const b=bounds();
 const top=b.minTop+pos.y*(b.maxTop-b.minTop);
 const left=pos.side==='l'?MARGIN:b.vw-b.w-MARGIN;
 put(left,top);
}

/* ---------- geser (drag) ---------- */
let g=null,justDragged=false;
fab.addEventListener('pointerdown',function(e){
 if(e.pointerType==='mouse'&&e.button!==0)return;
 const r=fab.getBoundingClientRect();
 g={id:e.pointerId,sx:e.clientX,sy:e.clientY,ox:e.clientX-r.left,oy:e.clientY-r.top,moved:false};
});
fab.addEventListener('pointermove',function(e){
 if(!g||e.pointerId!==g.id)return;
 if(!g.moved){
  if(Math.abs(e.clientX-g.sx)<DRAG_PX&&Math.abs(e.clientY-g.sy)<DRAG_PX)return;
  g.moved=true;dragging=true;
  try{fab.setPointerCapture(e.pointerId)}catch(_){}
  fab.classList.add('bnf-drag');
 }
 const b=bounds();
 const left=Math.min(b.vw-b.w-2,Math.max(2,e.clientX-g.ox));
 const top=Math.min(b.maxTop,Math.max(b.minTop,e.clientY-g.oy));
 put(left,top);
 e.preventDefault();
});
function endDrag(e){
 if(!g||e.pointerId!==g.id)return;
 const moved=g.moved;
 g=null;
 if(!moved)return;
 try{fab.releasePointerCapture(e.pointerId)}catch(_){}
 fab.classList.remove('bnf-drag');
 dragging=false;
 /* tempel ke sisi terdekat, simpan */
 const b=bounds(),r=fab.getBoundingClientRect();
 const side=(r.left+b.w/2)<b.vw/2?'l':'r';
 const span=b.maxTop-b.minTop;
 const y=span>0?Math.min(1,Math.max(0,(r.top-b.minTop)/span)):0;
 pos={side:side,y:y};
 savePos(pos);
 apply();
 /* cegah klik "nyasar" yang membuka buku setelah selesai menggeser */
 justDragged=true;
 setTimeout(function(){justDragged=false},350);
}
fab.addEventListener('pointerup',endDrag);
fab.addEventListener('pointercancel',endDrag);
fab.addEventListener('contextmenu',function(e){e.preventDefault()});

/* klik sesudah drag diblokir (fase capture di window, jalan sebelum handler catatan-bunpou.js) */
window.addEventListener('click',function(e){
 if(justDragged&&e.target.closest&&e.target.closest('#bunpouFab')){
  e.stopImmediatePropagation();e.preventDefault();
 }
},true);

/* ---------- tampil / sembunyi per halaman ---------- */
let gone=false;      /* sedang hilang 1 detik (klik 2x di Beranda) */
let parked=false;    /* klik 2x di halaman lain: tombol "pindah" ke Beranda */
let goneTimer=0;
function activeId(){
 const s=document.querySelector('.screen.active');
 return s&&s.id?s.id:'home';
}
const watched=new WeakSet();
function overlayOpen(){
 let open=false;
 OVERLAYS.forEach(function(oid){
  const o=document.getElementById(oid);
  if(!o)return;
  if(!watched.has(o)){   /* lapisan dibuat belakangan oleh file lain → pantau saat pertama kali ada */
   watched.add(o);
   try{new MutationObserver(refresh).observe(o,{attributes:true,attributeFilter:['class']})}catch(_){}
  }
  if(o.classList.contains('open'))open=true;
 });
 return open;
}
function refresh(){
 const id=activeId();
 if(id==='home')parked=false;
 const show=(FAB_SEMUA_HALAMAN?id!=='quiz':id==='home')&&!gone&&!(parked&&id!=='home');
 fab.classList.toggle('bnf-on',show);
 fab.classList.toggle('bnf-off',!show);
 fab.classList.toggle('bnf-up',overlayOpen());
}
function doubleTap(){
 if(activeId()==='home'){
  gone=true;refresh();
  clearTimeout(goneTimer);
  goneTimer=setTimeout(function(){gone=false;refresh();apply()},HIDE_MS);
 }else{
  parked=true;refresh();
 }
}

/* ---------- klik 1x = buka buku, klik 2x = sembunyikan ---------- */
let tapTimer=0,passClick=false;
window.addEventListener('click',function(e){
 if(!(e.target.closest&&e.target.closest('#bunpouFab')))return;
 if(passClick)return;
 e.stopImmediatePropagation();e.preventDefault();
 if(tapTimer){clearTimeout(tapTimer);tapTimer=0;doubleTap();return}
 tapTimer=setTimeout(function(){
  tapTimer=0;
  passClick=true;
  try{fab.click()}finally{passClick=false}   /* teruskan sebagai klik biasa → catatan-bunpou.js membuka buku */
 },DBL_MS);
},true);

/* ---------- jaga posisi tetap benar ---------- */
let rt=0;
const later=function(){clearTimeout(rt);rt=setTimeout(function(){refresh();apply()},80)};
window.addEventListener('resize',later);
window.addEventListener('orientationchange',function(){setTimeout(apply,250)});
window.addEventListener('pageshow',apply);
/* pindah halaman / keyboard tutup-buka (class & data-screen di <body> berubah) → hitung ulang */
try{new MutationObserver(later).observe(document.body,{attributes:true,attributeFilter:['class','data-screen']})}catch(_){}
/* lapisan detail baru ditambahkan ke <body> → langsung dipantau */
try{new MutationObserver(refresh).observe(document.body,{childList:true})}catch(_){}
/* ganti halaman (class "active" pada tiap .screen berubah) → perbarui tampil/sembunyi */
try{
 const so=new MutationObserver(refresh);
 document.querySelectorAll('.screen').forEach(function(s){so.observe(s,{attributes:true,attributeFilter:['class']})});
}catch(_){}
document.addEventListener('visibilitychange',function(){
 if(document.visibilityState!=='visible')return;
 const a=authKey();
 if(a!==lastAuth){lastAuth=a;pos=loadPos()}
 apply();
});
/* ganti akun (login/logout) tanpa reload */
setInterval(function(){
 const a=authKey();
 if(a!==lastAuth){lastAuth=a;pos=loadPos();apply()}
},2000);

refresh();
apply();
setTimeout(function(){refresh();apply()},500);   /* menu bawah baru terpasang → hitung ulang batas bawah */
setTimeout(function(){refresh();apply()},1500);
})();
