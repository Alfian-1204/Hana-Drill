/* auth-baru.js v2 — Hana Drill: tombol mata, titik PIN dinamis (4–6), mode "Buat Akun", animasi salah PIN, tutup splash. Muat PALING AKHIR. */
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
 function addEye(inp){
  if(inp.dataset.hdEye)return;
  inp.dataset.hdEye='1';inp.classList.add('hd-pwi');
  inp.addEventListener('click',function(e){
   var r=inp.getBoundingClientRect();
   if(e.clientX<r.right-48)return;
   var show=inp.type==='password';
   inp.type=show?'text':'password';
   inp.classList.toggle('hd-show',show);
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
   inp.type='password';inp.classList.remove('hd-show');syncDots();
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

 function init(){scan();bindPin();bindReg()}
 init();
 new MutationObserver(init).observe(document.body,{childList:true,subtree:true});
})();
