/* auth-baru.js — Hana Drill: tombol mata, titik PIN dinamis (4–6), animasi salah PIN, tutup splash. Muat PALING AKHIR. */
(function(){
 'use strict';
 var $=function(id){return document.getElementById(id)};

 /* Splash: tutup setelah halaman siap (minimal 900ms, maksimal 4 detik) */
 var t0=Date.now(),sp=$('hdSplash');
 function closeSplash(){
  if(!sp)return;var s=sp;sp=null;
  setTimeout(function(){s.classList.add('out');setTimeout(function(){s.remove()},600)},Math.max(0,900-(Date.now()-t0)));
 }
 if(document.readyState==='complete')closeSplash();else window.addEventListener('load',closeSplash);
 setTimeout(closeSplash,4000);

 /* Tombol mata untuk semua input password (juga yang dibuat belakangan) */
 function addEye(inp){
  if(inp.dataset.hdEye||inp.closest('.hd-pw'))return;
  inp.dataset.hdEye='1';
  var w=document.createElement('div');w.className='hd-pw';
  inp.parentNode.insertBefore(w,inp);w.appendChild(inp);
  var b=document.createElement('button');
  b.type='button';b.className='hd-eye';b.setAttribute('aria-label','Tampilkan PIN');
  b.innerHTML='<i class="fa-solid fa-eye"></i>';
  b.addEventListener('mousedown',function(e){e.preventDefault()});
  b.addEventListener('click',function(){
   var show=inp.type==='password';
   inp.type=show?'text':'password';
   b.classList.toggle('on',show);
   b.innerHTML='<i class="fa-solid '+(show?'fa-eye-slash':'fa-eye')+'"></i>';
   b.setAttribute('aria-label',show?'Sembunyikan PIN':'Tampilkan PIN');
  });
  w.appendChild(b);
 }
 function scan(){document.querySelectorAll('input[type=password]').forEach(addEye)}

 /* Titik PIN: tampil 4, bertambah sampai 6 mengikuti jumlah digit */
 function syncDots(){
  var inp=$('pinVerifyInput'),box=$('pinDots');if(!inp||!box)return;
  var n=Math.min(6,Math.max(4,inp.value.length));
  box.querySelectorAll('.pdot').forEach(function(d,i){d.classList.toggle('hd-off',i>=n)});
 }
 function bindPin(){
  var inp=$('pinVerifyInput');if(!inp||inp.dataset.hdDots)return;
  inp.dataset.hdDots='1';
  inp.addEventListener('input',syncDots);
  inp.setAttribute('placeholder','• • • •');
  syncDots();
  var step=$('authStepPin');
  if(step)new MutationObserver(function(){inp.type='password';var e=document.querySelector('#authStepPin .hd-eye');if(e){e.classList.remove('on');e.innerHTML='<i class="fa-solid fa-eye"></i>'}syncDots()}).observe(step,{attributes:true,attributeFilter:['class']});
  var err=$('pinVerifyErr');
  if(err)new MutationObserver(function(){
   if(err.textContent.trim()){var c=step;c.classList.remove('hd-shake');void c.offsetWidth;c.classList.add('hd-shake')}
  }).observe(err,{childList:true,characterData:true,subtree:true});
 }

 function init(){scan();bindPin()}
 init();
 new MutationObserver(init).observe(document.body,{childList:true,subtree:true});
})();
