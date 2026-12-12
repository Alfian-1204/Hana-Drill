/* Hana Drill — custom-warna.js
   Pengelola Custom Warna per akun (Sakura Classic, Monokrom Slate, Langit Biru).
   Pilihan warna sekarang ada di popup tombol 🎨 pada hero (#nhColorModal).
   Tersinkron ke Firebase Realtime Database (players/{key}/themeVariant) + cache lokal.
   Saat keluar akun (logout), tampilan kembali ke Sakura Classic; saat login lagi,
   warna akun langsung dimuat otomatis walaupun cache browser pernah dibersihkan. */
(function(){
 'use strict';

 const AUTH_KEY = 'hana_auth_v7';
 const CACHE_PREFIX = 'hana_theme_variant_v1_';
 const VALID_VARIANTS = ['sakura', 'mono', 'sky'];

 let selectedVariant = 'sakura';
 let syncedForKey = '';

 function getAuth(){
  try{
   const raw = sessionStorage.getItem(AUTH_KEY) || localStorage.getItem(AUTH_KEY);
   if(!raw) return null;
   const obj = JSON.parse(raw);
   return (obj && obj.key) ? obj : null;
  }catch(_){
   return null;
  }
 }

 function saveAuthMirror(authObj){
  if(!authObj || !authObj.key) return;
  try{
   const str = JSON.stringify(authObj);
   sessionStorage.setItem(AUTH_KEY, str);
   localStorage.setItem(AUTH_KEY, str);
  }catch(_){}
 }

 function applyThemeVariant(variant){
  const v = VALID_VARIANTS.includes(variant) ? variant : 'sakura';
  selectedVariant = v;
  // 'sky' (Langit Biru) memakai dasar aturan Monokrom (class theme-mono) + class theme-sky untuk warna palet langit
  const isSky = (v === 'sky');
  const isMono = (v === 'mono') || isSky;
  document.documentElement.classList.toggle('theme-mono', isMono);
  document.documentElement.classList.toggle('theme-sky', isSky);
  if(document.body){
   document.body.classList.toggle('theme-mono', isMono);
   document.body.classList.toggle('theme-sky', isSky);
  }
  if(typeof window.syncThemeColor === 'function'){
   window.syncThemeColor();
  }
  syncPickerCards(v);
 }

 function syncPickerCards(variant){
  const cards = document.querySelectorAll('#themeVariantList [data-tvar]');
  cards.forEach(btn => {
   btn.classList.toggle('sel', btn.dataset.tvar === variant);
  });
 }

 function getCachedVariant(key){
  if(!key) return 'sakura';
  try{
   const v = localStorage.getItem(CACHE_PREFIX + key);
   if(VALID_VARIANTS.includes(v)) return v;
  }catch(_){}
  const auth = getAuth();
  if(auth && auth.key === key && VALID_VARIANTS.includes(auth.themeVariant)){
   return auth.themeVariant;
  }
  return 'sakura';
 }

 function setCachedVariant(key, variant){
  if(!key) return;
  const v = VALID_VARIANTS.includes(variant) ? variant : 'sakura';
  try{
   localStorage.setItem(CACHE_PREFIX + key, v);
  }catch(_){}
  const auth = getAuth();
  if(auth && auth.key === key){
   auth.themeVariant = v;
   saveAuthMirror(auth);
  }
 }

 function getFirebaseDb(){
  try{
   if(window.firebase && firebase.apps && firebase.apps.length && typeof firebase.database === 'function'){
    return firebase.database();
   }
  }catch(_){}
  return window.HanaDB || null;
 }

 function pullVariantFromCloud(key){
  if(!key) return;
  const db = getFirebaseDb();
  if(!db) return;
  try{
   db.ref('players/' + key + '/themeVariant').once('value').then(snap => {
    const val = snap && snap.val ? snap.val() : null;
    const resolved = VALID_VARIANTS.includes(val) ? val : getCachedVariant(key);
    setCachedVariant(key, resolved);
    /* warna lama yang baru ada di perangkat ini ikut disimpan ke akun */
    if(!VALID_VARIANTS.includes(val) && resolved !== 'sakura'){
     try{ db.ref('players/' + key + '/themeVariant').set(resolved).catch(()=>{}); }catch(_){}
    }
    const cur = getAuth();
    if(cur && cur.key === key){
     applyThemeVariant(resolved);
    }
   }).catch(()=>{});
  }catch(_){}
 }

 function pushVariantToCloud(key, variant){
  if(!key) return Promise.resolve();
  const v = VALID_VARIANTS.includes(variant) ? variant : 'sakura';
  setCachedVariant(key, v);
  const db = getFirebaseDb();
  if(!db) return Promise.resolve();
  try{
   return db.ref('players/' + key + '/themeVariant').set(v).catch(()=>{});
  }catch(_){
   return Promise.resolve();
  }
 }

 function attachRealtimeListener(key){
  if(!key || syncedForKey === key) return;
  const db = getFirebaseDb();
  if(!db) return;
  syncedForKey = key;
  try{
   db.ref('players/' + key + '/themeVariant').on('value', snap => {
    const cur = getAuth();
    if(!cur || cur.key !== key) return;
    const val = snap && snap.val ? snap.val() : null;
    if(VALID_VARIANTS.includes(val)){
     setCachedVariant(key, val);
     // Jangan menimpa pratinjau yang sedang dipilih di popup Custom Warna
     const colorModal = document.getElementById('nhColorModal');
     if(!colorModal || !colorModal.classList.contains('open')){
      applyThemeVariant(val);
     }
    }
   });
  }catch(_){}
 }

 function syncWithCurrentSession(forceCloud){
  const auth = getAuth();
  if(!auth || !auth.key){
   syncedForKey = '';
   applyThemeVariant('sakura');
   return;
  }
  const localVal = getCachedVariant(auth.key);
  applyThemeVariant(localVal);
  attachRealtimeListener(auth.key);
  if(forceCloud){
   pullVariantFromCloud(auth.key);
  }
 }

 // Tampilkan kartu pilihan hanya jika sudah login (warna disimpan per akun)
 function refreshPickerUI(){
  const logged = !!getAuth();
  const list = document.getElementById('themeVariantList');
  const note = document.getElementById('nhThemeLogin');
  const save = document.getElementById('nhThemeSave');
  if(list) list.classList.toggle('hidden', !logged);
  if(note) note.classList.toggle('hidden', logged);
  if(save) save.classList.toggle('hidden', !logged);
 }

 function savedVariantNow(){
  const auth = getAuth();
  return (auth && auth.key) ? getCachedVariant(auth.key) : 'sakura';
 }

 function bindThemePicker(){
  // Klik kartu = pratinjau langsung (belum tersimpan)
  document.addEventListener('click', e => {
   const card = e.target.closest('#themeVariantList [data-tvar]');
   if(card){
    const nextVar = card.dataset.tvar;
    if(VALID_VARIANTS.includes(nextVar)) applyThemeVariant(nextVar);
    return;
   }
   // Tombol Simpan: simpan ke Firebase + cache, lalu tutup popup
   if(e.target.closest('#nhThemeSave')){
    const auth = getAuth();
    if(!auth || !auth.key) return;
    pushVariantToCloud(auth.key, selectedVariant);
    const m = document.getElementById('nhColorModal');
    if(m) m.classList.remove('open');
   }
  });

  // Popup dibuka: tampilkan warna tersimpan. Popup ditutup tanpa simpan (Batal / X / luar kotak): kembalikan.
  const modal = document.getElementById('nhColorModal');
  if(modal){
   new MutationObserver(() => {
    applyThemeVariant(savedVariantNow());
    if(modal.classList.contains('open')) refreshPickerUI();
   }).observe(modal, { attributes: true, attributeFilter: ['class'] });
  }
  refreshPickerUI();
  syncPickerCards(selectedVariant);
 }

 // Pantau perubahan sesi login / logout secara real-time
 let lastAuthSnapshot = '';
 function watchAuthState(){
  const auth = getAuth();
  const snap = auth ? (auth.key + '|' + (auth.name || '')) : '';
  if(snap !== lastAuthSnapshot){
   lastAuthSnapshot = snap;
   syncWithCurrentSession(true);
  }
 }

 // Inisialisasi awal (popup ada di bawah script ini, jadi tunggu DOM selesai dibaca)
 syncWithCurrentSession(true);
 if(document.readyState === 'loading'){
  document.addEventListener('DOMContentLoaded', bindThemePicker);
 }else{
  bindThemePicker();
 }

 // Tunggu Firebase siap jika belum terinisialisasi saat script pertama jalan
 let bootTries = 0;
 const bootTimer = setInterval(() => {
  bootTries++;
  const auth = getAuth();
  if(auth && auth.key && getFirebaseDb()){
   pullVariantFromCloud(auth.key);
   attachRealtimeListener(auth.key);
   clearInterval(bootTimer);
  }else if(bootTries > 25){
   clearInterval(bootTimer);
  }
 }, 300);

 setInterval(watchAuthState, 500);
 window.addEventListener('storage', e => {
  if(e && (e.key === AUTH_KEY || (e.key && e.key.startsWith(CACHE_PREFIX)))){
   watchAuthState();
  }
 });

 // Ekspor helper global jika dibutuhkan
 window.__hanaCustomWarna = {
  apply: applyThemeVariant,
  sync: () => syncWithCurrentSession(true)
 };
})();
