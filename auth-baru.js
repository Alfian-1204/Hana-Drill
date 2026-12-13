/* auth-baru.js v3 — Hana Drill: tombol mata, titik PIN dinamis (4–6), mode "Buat Akun", animasi salah PIN, tutup splash. Muat PALING AKHIR. */
(function(){
 'use strict';
 var $=function(id){return document.getElementById(id)};
 function setCls(el,c,on){if(el&&el.classList.contains(c)!==on)el.classList.toggle(c,on)}

 /* Splash: tutup setelah halaman siap (minimal 900ms, maksimal 4 detik) */
 var t0=Date.now(),sp=$('hdSplash');
 function closeSplash(){
  if(!sp)return;var s=sp;sp=null;
  setTimeout(function(){s.classList.add('out');setTimeout(function(){s.remove()},600)},Math.max(0,900-(Date.now()-t0)));
 }
 if(document.readyState==='complete')closeSplash();else window.addEventListener('load',closeSplash);
 setTimeout(closeSplash,4000);

 /* Ikon mata digambar sebagai background input (tanpa membungkus / memindah elemen,
    jadi layout grid di halaman profil tidak berubah). Tap area kanan input = tampil/sembunyi. */
 function eyeSvg(color){
  return 'url("data:image/svg+xml,'+encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='"+color+"' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z'/><circle cx='12' cy='12' r='3'/><path d='M3 3l18 18'/></svg>")+'")';
 }
 function themeColor(inp){
  var v=getComputedStyle(inp).getPropertyValue('--pink2').trim();
  return v||'#e0568f';
 }
 function setEye(inp,show){
  inp.type=show?'text':'password';
  inp.classList.toggle('hd-show',show);
  if(show)inp.style.setProperty('background-image',eyeSvg(themeColor(inp)),'important');
  else inp.style.removeProperty('background-image');
 }
 function addEye(inp){
  if(inp.dataset.hdEye)return;
  inp.dataset.hdEye='1';inp.classList.add('hd-pwi');
  inp.addEventListener('click',function(e){
   var r=inp.getBoundingClientRect();
   if(e.clientX<r.right-48)return;
   setEye(inp,inp.type==='password');
  });
 }
 function scan(){document.querySelectorAll('input[type=password]').forEach(addEye)}

 /* Titik PIN: tampil 4, bertambah sampai 6 mengikuti jumlah digit */
 function syncDots(){
  var inp=$('pinVerifyInput'),box=$('pinDots');if(!inp||!box)return;
  var n=Math.min(6,Math.max(4,inp.value.length));
  box.querySelectorAll('.pdot').forEach(function(d,i){setCls(d,'hd-off',i>=n)});
 }
 function bindPin(){
  var inp=$('pinVerifyInput');if(!inp||inp.dataset.hdDots)return;
  inp.dataset.hdDots='1';
  inp.addEventListener('input',syncDots);
  inp.setAttribute('placeholder','• • • •');
  syncDots();
  var step=$('authStepPin');
  if(step)new MutationObserver(function(){
   setEye(inp,false);syncDots();
  }).observe(step,{attributes:true,attributeFilter:['class']});
  var err=$('pinVerifyErr');
  if(err)new MutationObserver(function(){
   if(err.textContent.trim()&&step){step.classList.remove('hd-shake');void step.offsetWidth;step.classList.add('hd-shake')}
  }).observe(err,{childList:true,characterData:true,subtree:true});
 }

 /* Mode "Buat Akun": saat form daftar terbuka, daftar akun & judul Login disembunyikan
    supaya jelas ini halaman membuat akun baru. */
 var regBound=false;
 function syncReg(){
  var rb=$('regBox'),pick=$('authStepPick'),m=$('playerModal');
  if(!rb||!pick||!m)return;
  var on=!rb.classList.contains('hidden')&&!pick.classList.contains('hidden');
  var was=pick.classList.contains('hd-reg');
  setCls(pick,'hd-reg',on);setCls(m,'hd-reg',on);
  if(on&&!was){var mc=m.querySelector('.modal-card');if(mc)mc.scrollTop=0}
 }
 function bindReg(){
  if(regBound)return;
  var rb=$('regBox'),pick=$('authStepPick');if(!rb||!pick)return;
  regBound=true;
  var o=new MutationObserver(syncReg);
  o.observe(rb,{attributes:true,attributeFilter:['class']});
  o.observe(pick,{attributes:true,attributeFilter:['class']});
  var back=$('hdRegBack');
  if(back)back.addEventListener('click',function(){var t=$('toggleRegBtn');if(t)t.click()});
  syncReg();
 }

/* Jarak kartu Bersihkan Cache ke tombol Simpan dirapatkan jadi ±14px */
 var gapT=0;
 function fixGap(){
  var save=$('profSaveBtn'),card=$('segarCard');
  if(!save||!card||!save.offsetParent)return;
  save.style.removeProperty('margin-top');
  var base=parseFloat(getComputedStyle(save).marginTop)||0;
  var gap=save.getBoundingClientRect().top-card.getBoundingClientRect().bottom;
  if(gap>24)save.style.setProperty('margin-top',(base-(gap-14))+'px','important');
 }
 function queueGap(){clearTimeout(gapT);gapT=setTimeout(fixGap,340)}
 var gapBound=false;
 function bindGap(){
  var pm=$('profileModal');if(!pm||gapBound)return;gapBound=true;
  new MutationObserver(queueGap).observe(pm,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
  window.addEventListener('resize',queueGap);
 }

 /* Akun BARU: buang sisa data di HP ini dari akun lama yang namanya sama.
    Berjalan sebelum tombol "Buat Akun" diproses papan.js. */
 function clearOldData(){
  var name=String(($('regName')||{}).value||'').trim().slice(0,20);
  var pin=String(($('regPin')||{}).value||'').trim();
  var pin2=String(($('regPin2')||{}).value||'').trim();
  var list=$('pList');
  if(!name||pin.length<4||pin!==pin2||!list)return;
  /* daftar akun belum termuat / gagal dimuat: jangan hapus apa pun */
  if([].some.call(list.children,function(c){return !c.classList.contains('ucard')}))return;
  /* sama dengan keyOf() di papan.js */
  var key=name.toLowerCase().replace(/[.$#\[\]\/\s\u0000-\u001f]+/g,'_')||'pemain';
  /* akun dengan nama ini masih ada: datanya jangan disentuh */
  if([].some.call(list.querySelectorAll('.ucard'),function(c){return c.getAttribute('data-k')===key}))return;
  var nk=key.replace(/[^a-z0-9_-]/g,'_');
  [
   'hana_user_kotoba_v1_'+nk,
   'hana_kotoba_gifts_seen_v1_'+nk,
   'hana_kotoba_gifts_dismissed_v1_'+nk,
   'hana_kotoba_hidden_tags_v1_'+nk,
   'hana_custom_tags_'+nk,
   'hana_theme_variant_v1_'+key,
   'hana_cover_v1_'+key,
   'hana_gemini_key_pribadi_v1_'+key.replace(/[^a-z0-9]+/g,'')
  ].forEach(function(k){try{localStorage.removeItem(k)}catch(_){}});
 }
 document.addEventListener('click',function(e){
  if(e.target.closest&&e.target.closest('#regSubmit'))clearOldData();
 },true);

 function init(){scan();bindPin();bindReg();bindGap()}
 init();
 new MutationObserver(init).observe(document.body,{childList:true,subtree:true});
})();
