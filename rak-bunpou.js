/* Hana Drill — rak-bunpou.js (v1.0)
   Tambahan tampilan Buku Bunpou, tanpa mengubah catatan-bunpou.js / .css:
   1) lebih dari 8 catatan = dibagi per halaman, digeser kanan/kiri
   2) kartu filter tetap menempel di atas
   3) tombol Pengaturan API pindah ke kartu filter (khusus admin) */
(function(){
'use strict';
const PER_HALAMAN=8;

const css=document.createElement('style');
css.textContent=`
#bnPage #bnFilter{position:sticky;z-index:4;box-shadow:0 -16px 0 var(--bg),var(--shadow)}
.rk-hint{grid-column:1/-1;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;border-radius:18px;background:var(--grad);color:#fff;text-align:center}
.rk-hint b{display:block;font-size:14px;font-weight:900;line-height:1.4}
.rk-hint small{display:block;margin-top:2px;font-size:12px;font-weight:800;opacity:.92}
.rk-hint i{font-size:18px}
.rk-pages{grid-column:1/-1;display:flex;gap:20px;min-width:0;margin-left:-10px;overflow-x:auto;scroll-snap-type:x mandatory;overscroll-behavior-x:contain;scrollbar-width:none}
.rk-pages::-webkit-scrollbar{display:none}
.rk-page{flex:0 0 100%;box-sizing:border-box;scroll-snap-align:start;scroll-snap-stop:always;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-content:start;gap:22px 18px;padding:2px 6px 28px 10px}
.rk-key{flex:none;width:40px;height:40px;border:0;border-radius:50%;display:grid;place-items:center;cursor:pointer;color:#fff;background:var(--grad);font-size:15px}
`;
document.head.appendChild(css);

function halaman(box){
 if(box.querySelector('.rk-pages')||box.querySelectorAll('.bn-book').length<=PER_HALAMAN)return;
 const wadah=document.createElement('div');wadah.className='rk-pages';
 let hal=null,judul=null,isi=0;
 Array.from(box.children).forEach(el=>{
  if(el.classList.contains('bn-gh')){judul=el;el.remove();if(hal&&isi<PER_HALAMAN){hal.appendChild(el.cloneNode(true))}return}
  if(!el.classList.contains('bn-book'))return;
  if(!hal||isi===PER_HALAMAN){
   hal=document.createElement('div');hal.className='rk-page';wadah.appendChild(hal);isi=0;
   if(judul)hal.appendChild(judul.cloneNode(true));
  }
  hal.appendChild(el);isi++;
 });
 const total=wadah.children.length;
 const hint=document.createElement('div');hint.className='rk-hint';
 hint.innerHTML='<i class="fa-solid fa-angles-left"></i><span><b>Geser ke kanan atau kiri untuk membuka catatan lainnya</b><small>Halaman 1 dari '+total+'</small></span><i class="fa-solid fa-angles-right"></i>';
 wadah.addEventListener('scroll',()=>{
  const n=Math.round(wadah.scrollLeft/(wadah.clientWidth+20))+1;
  hint.querySelector('small').textContent='Halaman '+Math.min(total,Math.max(1,n))+' dari '+total;
 },{passive:true});
 box.prepend(hint,wadah);
}

function susun(){
 if(!document.body.classList.contains('bn-lock'))return;
 const box=document.getElementById('bnShelf'),filter=document.getElementById('bnFilter'),top=document.getElementById('bnTop');
 if(!box||!filter||!top)return;
 if(top.offsetHeight){const t=top.offsetHeight+'px';if(filter.style.top!==t)filter.style.top=t}
 halaman(box);
 const baris=box.querySelector('.bn-keyrow'),ada=filter.querySelector('.rk-key');
 const pindah=!!baris&&!filter.classList.contains('hidden');
 if(baris){const d=pindah?'none':'';if(baris.style.display!==d)baris.style.display=d}
 if(pindah&&!ada){
  const b=document.createElement('button');
  b.type='button';b.className='rk-key';b.setAttribute('aria-label','Pengaturan API Hana');
  b.innerHTML='<i class="fa-solid fa-key"></i>';
  b.onclick=()=>{const r=document.querySelector('#bnShelf .bn-keyrow');if(r)r.click()};
  filter.querySelector('.bn-fl-top').appendChild(b);
 }else if(!pindah&&ada)ada.remove();
}

new MutationObserver(susun).observe(document.body,{childList:true,subtree:true});
})();
