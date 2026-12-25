/* Hana Drill — papan.js
   Login & PIN, pengaturan akun, klasemen, papan nilai, riwayat (Firebase). */
/* ===== HANA DRILL v7.11 ===== */
(function(){
const DB='https://hana-drill-default-rtdb.asia-southeast1.firebasedatabase.app';
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const keyOf=n=>n.trim().toLowerCase().replace(/[.$#\[\]\/\s\u0000-\u001f]+/g,'_')||'pemain';
const ptsOf=e=>typeof e.ok==='number'?e.ok:Math.round((e.pct||0)*(e.n||0)/100);
const noHint=e=>e.usedHint===false?1:0;
const cmp=(a,b)=>(ptsOf(a)-ptsOf(b))||((a.pct||0)-(b.pct||0))||(noHint(a)-noHint(b));
/* hasil terbaik satu pemain di satu ujian, dihitung dari seluruh riwayatnya */
function bestOf(node,logs){
 const list=(logs||Object.values((node&&node.logs)||{})).filter(x=>x&&typeof x.pct==='number');
 if(node&&typeof node.pct==='number')list.push(Object.assign({},node,{qType:node.bestQType||'typing'}));
 return list.reduce((b,x)=>!b||cmp(x,b)>0?x:b,null);
}
const MED=['🥇','🥈','🥉'];
const CHARACTERS=[
 {ic:'🦊',nm:'Rubah'},
 {ic:'🐱',nm:'Kucing'},
 {ic:'🐰',nm:'Kelinci'},
 {ic:'🐼',nm:'Panda'},
 {ic:'🐻',nm:'Beruang'},
 {ic:'🐨',nm:'Koala'},
 {ic:'🐯',nm:'Harimau'},
 {ic:'🦁',nm:'Singa'},
 {ic:'🐸',nm:'Kodok'},
 {ic:'🐧',nm:'Penguin'},
 {ic:'🌸',nm:'Sakura'},
 {ic:'👑',nm:'Mahkota'},
 {ic:'🦄',nm:'Unicorn'},
 {ic:'🐢',nm:'Kura-kura'},
 {ic:'🐈',nm:'Neko'},
 {ic:'🐑',nm:'Domba'},
 {ic:'🐲',nm:'Naga'},
 {ic:'🐉',nm:'Ryu'},
 {ic:'🐦‍🔥',nm:'Phoenix'},
 {ic:'🦢',nm:'Angsa'},
 {ic:'🕊️',nm:'Merpati'},
 {ic:'🦚',nm:'Merak'},
 {ic:'🐣',nm:'Anak Ayam'}
];
let customQuestions=null;

function normalizeLogItems(rawItems){
 if(!rawItems)return [];
 const arr=Array.isArray(rawItems)?rawItems:Object.values(rawItems);
 return arr.filter(it=>it&&typeof it==='object'&&it.q&&typeof it.q==='object').map(it=>({
  q:Object.assign({},it.q),
  user:it.user||'',
  ok:!!it.ok
 }));
}

function detectQTypeKey(qType,modeStr){
 const raw=String(qType||'').toLowerCase();
 if(raw==='listen'||raw==='dengar'||/dengar/i.test(modeStr||''))return 'listen';
 if(raw==='mcq'||/pilihan\s*ganda/i.test(modeStr||''))return 'mcq';
 return 'typing';
}

function qTypeLabel(tKey){
 if(tKey==='listen')return '🎧 Dengar';
 if(tKey==='mcq')return '🔘 Pilihan Ganda';
 return '⌨️ Mengetik';
}

async function fb(path,method,body){
 const c=new AbortController(),t=setTimeout(()=>c.abort(),9500);
 try{
  const r=await fetch(DB+'/'+path+'.json',{method:method||'GET',body:body===undefined?undefined:JSON.stringify(body),signal:c.signal});
  if(!r.ok)throw new Error('HTTP '+r.status);
  return await r.json()
 }finally{clearTimeout(t)}
}

async function hashPin(pin,salt){
 const raw=String(salt||'')+':'+String(pin||'');
 if(window.crypto&&crypto.subtle){
  const buf=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw));
  return [...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,'0')).join('')
 }
 let h=2166136261;
 for(let i=0;i<raw.length;i++){h^=raw.charCodeAt(i);h=Math.imul(h,16777619)}
 return 'f1_'+(h>>>0).toString(16)
}

const tt=document.createElement('div');tt.className='toast';document.body.appendChild(tt);let tm;
const toast=m=>{tt.textContent=m;tt.classList.add('on');clearTimeout(tm);tm=setTimeout(()=>tt.classList.remove('on'),2600)};

let celebTimer=null;
function celebrate(icon,title,desc){
 $('celebIcon').textContent=icon||'🌸';
 $('celebTitle').textContent=title||'Berhasil!';
 $('celebDesc').textContent=desc||'';
 $('celebOverlay').classList.add('open');
 if(typeof window.__hanaBurst==='function')window.__hanaBurst();
 clearTimeout(celebTimer);
 celebTimer=setTimeout(()=>$('celebOverlay').classList.remove('open'),1350);
}
$('celebOverlay').onclick=()=>$('celebOverlay').classList.remove('open');

/* (Floating button "Tentang Hana" + modalnya dihapus; diganti Catatan Bunpou di catatan-bunpou.js) */

const fmtDateTime=ts=>{
 try{
  const d=new Date(ts||Date.now());
  return d.toLocaleDateString('id-ID',{day:'2-digit',month:'short',year:'numeric'})+' · '+d.toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'});
 }catch(e){return ''}
};

function hintBadgeHTML(usedHint){
 const noHint=usedHint===false||usedHint==='off';
 return noHint
  ?'<span class="hint-tag off">🔥 Tanpa Petunjuk</span>'
  :'<span class="hint-tag on">💡 Pakai Petunjuk</span>';
}

/* ---------- AUTO-DETECT INSTALLED PWA & HIDE INSTALL BUTTON WHEN INSTALLED ---------- */
(function setupPWA(){
 const btn=$('installBtn');
 const isInstalledNow=()=>{
  try{
   const dm=['standalone','fullscreen','minimal-ui'].some(m=>window.matchMedia('(display-mode:'+m+')').matches);
   const iosStandalone=window.navigator.standalone===true;
   const fromTwa=document.referrer&&document.referrer.indexOf('android-app://')===0;
   const savedFlag=localStorage.getItem('hana_installed')==='1';
   if(dm||iosStandalone||fromTwa){
    try{localStorage.setItem('hana_installed','1')}catch(_){}
    return true;
   }
   return savedFlag;
  }catch(e){return false}
 };
 let deferredPrompt=null;
 const syncInstallBtn=()=>{
  if(!btn)return;
  btn.classList.toggle('hidden',isInstalledNow());
 };
 syncInstallBtn();
 try{
  const iconSvg="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 512 512'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0' stop-color='%23ffd3e6'/%3E%3Cstop offset='1' stop-color='%23dcd1ff'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='512' height='512' rx='120' fill='url(%23g)'/%3E%3Ctext x='256' y='330' font-size='260' text-anchor='middle'%3E%F0%9F%8C%B8%3C/text%3E%3C/svg%3E";
  const manifest={
   name:"Hana Drill — Belajar Bahasa Jepang",
   short_name:"Hana Drill",
   description:"Latihan bahasa Jepang Lesson 1–12",
   start_url:location.href,
   scope:location.href.replace(/[^/]*$/,''),
   display:"standalone",
   orientation:"portrait",
   background_color:"#fff7fb",
   theme_color:"#fff7fb",
   icons:[{src:iconSvg,sizes:"512x512",type:"image/svg+xml",purpose:"any maskable"}]
  };
  const mUrl=URL.createObjectURL(new Blob([JSON.stringify(manifest)],{type:'application/manifest+json'}));
  const link=document.createElement('link');link.rel='manifest';link.href=mUrl;document.head.appendChild(link);

  if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost')){
   const swCode="const C='hana-drill-v7';self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||!e.request.url.startsWith(self.location.origin))return;e.respondWith(fetch(e.request).then(res=>{const cp=res.clone();caches.open(C).then(c=>c.put(e.request,cp)).catch(()=>{});return res}).catch(()=>caches.match(e.request)))});";
   const swUrl=URL.createObjectURL(new Blob([swCode],{type:'application/javascript'}));
   navigator.serviceWorker.register(swUrl).catch(()=>{});
  }

  window.addEventListener('beforeinstallprompt',e=>{
   e.preventDefault();
   deferredPrompt=e;
   if(isInstalledNow()){btn.classList.add('hidden');return}
   btn.classList.remove('hidden');
  });
  if(btn){
   btn.onclick=async()=>{
    if(isInstalledNow()){syncInstallBtn();return}
    if(deferredPrompt){
     deferredPrompt.prompt();
     const res=await deferredPrompt.userChoice.catch(()=>null);
     deferredPrompt=null;
     if(res&&res.outcome==='accepted'){
      try{localStorage.setItem('hana_installed','1')}catch(e){}
      syncInstallBtn();
     }
    }else{
     toast('Buka menu browser (⋮) → Install app / Tambah ke Layar Utama');
    }
   };
  }
  window.addEventListener('appinstalled',()=>{
   deferredPrompt=null;
   try{localStorage.setItem('hana_installed','1')}catch(e){}
   syncInstallBtn();
  });
  try{window.matchMedia('(display-mode: standalone)').addEventListener('change',syncInstallBtn)}catch(e){}
 }catch(e){}
})();

/* ---------- NAVIGASI TOMBOL KEMBALI FISIK HP (HISTORY / POPSTATE) ---------- */
(function initHardwareBack(){
 if(!window.history||!window.history.pushState)return;
 const activeScreenId=()=>{
  const el=document.querySelector('.screen.active');
  return el?el.id:'home';
 };
 let ignorePop=false;

 const pushStateFor=(scr)=>{
  try{
   const curState=window.history.state||{};
   if(curState.hanaScreen===scr)return;
   window.history.pushState({hanaScreen:scr,ts:Date.now()},'','#'+scr);
  }catch(_){}
 };

 try{
  window.history.replaceState({hanaScreen:activeScreenId(),root:true},'',location.pathname+location.search+'#'+activeScreenId());
 }catch(_){}

 const _origShow=window.show;
 window.show=function(id){
  const prev=activeScreenId();
  const res=_origShow.apply(this,arguments);
  if(!ignorePop&&id&&id!==prev){
   pushStateFor(id);
  }
  return res;
 };

 const closeTopModal=()=>{
  if(typeof window.__bnHandleBack==='function'&&window.__bnHandleBack())return true;
  const modals=['scoreInfoModal','delLogModal','profileModal','playerModal','lbModal','unfillModal','exitModal'];
  for(let i=0;i<modals.length;i++){
   const m=$(modals[i]);
   if(m&&m.classList.contains('open')){
    m.classList.remove('open');
    return true;
   }
  }
  const setupEl=$('setup');
  if(setupEl&&!setupEl.classList.contains('hidden')){
   setupEl.classList.add('hidden');
   return true;
  }
  return false;
 };

 window.addEventListener('popstate',()=>{
  if(closeTopModal()){
   pushStateFor(activeScreenId());
   return;
  }
  const cur=activeScreenId();
  if(cur==='quiz'){
   pushStateFor('quiz');
   if(typeof openExitModal==='function')openExitModal();
   return;
  }
  if(cur==='lesson'||cur==='result'){
   ignorePop=true;
   try{window.show('home')}finally{ignorePop=false}
   pushStateFor('home');
   return;
  }
  pushStateFor('home');
 });
})();

/* ---------- INFO CARA HITUNG POIN ---------- */
const closeInfo=()=>$('scoreInfoModal').classList.remove('open');
document.querySelectorAll('[data-score-info]').forEach(b=>b.onclick=()=>$('scoreInfoModal').classList.add('open'));
$('scoreInfoClose').onclick=$('scoreInfoOk').onclick=closeInfo;
$('scoreInfoModal').addEventListener('click',e=>{if(e.target===$('scoreInfoModal'))closeInfo()});

/* ---------- AUTH STATE, HERO MASCOT USER & PENGATURAN MODAL ---------- */
let me=null,playersCache={},selectedIcon='🦊',profIcon='🦊',targetUser=null,lastMascotOwner='';
try{const s=JSON.parse(sessionStorage.getItem('hana_auth_v7')||'null');if(s&&s.key&&s.name)me=s}catch(e){}

function profileOf(key,entry){
 const p=(playersCache&&playersCache[key])||{};
 const isMe=me&&me.key===key;
 const name=(isMe&&me.name)||p.name||(entry&&entry.name)||key;
 const icon=(isMe&&me.icon)||p.icon||(entry&&entry.icon)||'🌸';
 return {name:name,icon:icon};
}

function syncHeroMascot(logged,curProf){
 const avEl=$('mascotAvatar');
 if(logged){
  const nm=curProf.name;
  if(avEl)avEl.textContent=curProf.icon||'🦊';
  window.__mascotPhrases=[
   'がんばろう、'+nm+'！',
   'すごいね、'+nm+'！',
   'いっしょにがんばろう、'+nm+' 🌸',
   'きっとできるよ、'+nm+'！',
   'きょうもよくがんばったね、'+nm+'！',
   'Tap aku lagi、'+nm+'~'
  ];
  const ownerKey=me.key+'|'+curProf.icon+'|'+nm;
  if(lastMascotOwner!==ownerKey){
   lastMascotOwner=ownerKey;
   if(typeof window.__sayMascot==='function')window.__sayMascot(true);
  }
 }else{
  if(avEl)avEl.textContent='🦊';
  window.__mascotPhrases=[
   'がんばろう！',
   '一歩ずつ、がんばろう 🌸',
   'すごい！その調子！',
   '今日もいっしょに練習しよう！',
   'きっとできるよ！',
   'Tap aku lagi~'
  ];
  if(lastMascotOwner!=='guest'){
   lastMascotOwner='guest';
   if(typeof window.__sayMascot==='function')window.__sayMascot(true);
  }
 }
}

function logoutCurrentUser(showMsg){
 me=null;
 try{sessionStorage.removeItem('hana_auth_v7')}catch(e){}
 syncSessionUI();
 renderLiveBoard();
 if($('lbModal').classList.contains('open'))render();
 if(showMsg!==false)toast('🚪 Kamu sudah keluar dari akun');
}

function syncSessionUI(){
 const logged=!!(me&&me.key&&me.name);
 const curProf=logged?profileOf(me.key,me):{name:'Belum Login',icon:'👤'};
 $('profileBtn').textContent='⚙️';
 if($('setSessionAv'))$('setSessionAv').textContent=logged?curProf.icon:'👤';
 if($('setSessionName'))$('setSessionName').textContent=logged?curProf.name:'Belum Login';
 syncHeroMascot(logged,curProf);
 $('lbMe').innerHTML=logged
  ?'<div class="lb-chip"><span class="lb-chip-ico">'+esc(curProf.icon)+'</span><div class="lb-chip-body"><span class="lb-chip-lbl">Akun aktif</span><span class="lb-chip-name">'+esc(curProf.name)+'</span></div><span class="lb-chip-dot"></span></div>'
  :'<div class="lb-chip guest"><span class="lb-chip-ico">👤</span><div class="lb-chip-body"><span class="lb-chip-lbl">Status</span><span class="lb-chip-name">Belum login</span></div><span class="lb-chip-dot"></span></div>';
}

function renderRegIcons(){
 renderIconPickerInto('iconGrid',selectedIcon,function(v){selectedIcon=v;renderRegIcons()});
}

function renderIconPickerInto(containerId,currentVal,onPick){
 const el=$(containerId);
 if(!el)return;
 const prevScroll=el.scrollLeft;
 el.innerHTML=CHARACTERS.map(ch=>'<button type="button" class="ico-opt'+(ch.ic===currentVal?' sel':'')+'" data-ic="'+esc(ch.ic)+'" title="'+esc(ch.nm)+'"><span class="ico-em">'+ch.ic+'</span><span class="ico-nm">'+esc(ch.nm)+'</span></button>').join('');
 el.scrollLeft=prevScroll;
 el.querySelectorAll('.ico-opt').forEach(b=>b.onclick=()=>{
  onPick(b.dataset.ic);
  const picked=el.querySelector('.ico-opt.sel');
  if(picked&&picked.scrollIntoView)picked.scrollIntoView({behavior:'smooth',inline:'nearest',block:'nearest'});
 });
}

function showPickStep(forcePickMode){
 $('authStepPick').classList.remove('hidden');
 $('authStepPin').classList.add('hidden');
 const isSwitch=!!me&&!forcePickMode;
 $('authModeBadge').textContent=isSwitch?'🔄 HALAMAN GANTI AKUN':'🔐 HALAMAN LOGIN';
 $('authModeBadge').classList.toggle('switch',isSwitch);
 $('authPickTitle').textContent=isSwitch?'Ganti Akun Pemain':'Login Hana Drill';
 $('authPickDesc').textContent=isSwitch
  ?'Pilih akun lain untuk berpindah pemain, atau buat akun baru.'
  :'Tap akun terdaftar untuk memasukkan PIN, atau buat akun baru.';
 $('pLogout').classList.toggle('hidden',!me);
}

function showPinStep(userObj){
 targetUser=userObj;
 $('authStepPick').classList.add('hidden');
 $('authStepPin').classList.remove('hidden');
 const isSwitch=!!me;
 $('authModeBadge').textContent=isSwitch?'🔑 VERIFIKASI PIN · GANTI AKUN':'🔑 VERIFIKASI PIN · LOGIN';
 $('authModeBadge').classList.toggle('switch',isSwitch);
 $('pinTargetIcon').textContent=userObj.icon||'🌸';
 $('pinTargetName').textContent=userObj.name;
 $('pinTargetSub').textContent=userObj.hasPin
  ?'Masukkan Hana PIN untuk masuk ke akun '+userObj.name
  :'Akun ini belum punya PIN. Ketik 4–6 digit PIN baru untuk menguncinya.';
 $('pinVerifyBtn').innerHTML=userObj.hasPin?'<i class="fa-solid fa-lock-open"></i><span>Buka Akun</span>':'<i class="fa-solid fa-shield-halved"></i><span>Simpan PIN & Masuk</span>';
 $('pinVerifyInput').value='';
 $('pinVerifyErr').textContent='';
 updatePinDots('');
 setTimeout(()=>$('pinVerifyInput').focus(),90);
}

function updatePinDots(val){
 const len=String(val||'').length;
 $('pinDots').querySelectorAll('.pdot').forEach((d,i)=>d.classList.toggle('fill',i<len));
}
$('pinVerifyInput').addEventListener('input',e=>{
 $('pinVerifyErr').textContent='';
 updatePinDots(e.target.value);
});

async function openPlayer(forcePickMode){
 $('regBox').classList.add('hidden');
 $('regErr').textContent='';
 showPickStep(!!forcePickMode);
 $('playerModal').classList.add('open');
 $('pList').innerHTML='<div style="grid-column:1/-1;text-align:center;font-size:12px;color:var(--muted);padding:10px">⏳ Memuat daftar akun…</div>';
 renderRegIcons();
 try{
  playersCache=(await fb('players','GET'))||{};
  const keys=Object.keys(playersCache);
  if(!keys.length){
   $('pList').innerHTML='';
   $('regBox').classList.remove('hidden');
  }else{
   $('pList').innerHTML=keys.map(k=>{
    const p=playersCache[k]||{};
    const nm=p.name||k;
    const ic=p.icon||'🌸';
    const isCur=me&&me.key===k;
    return '<button type="button" class="ucard'+(isCur?' active':'')+'" data-k="'+esc(k)+'"><div class="uico">'+esc(ic)+'</div><div class="uname">'+esc(nm)+'</div><div class="utag">'+(isCur?'● Sedang aktif':(p.pinHash?'🔒 Terkunci PIN':'✨ Atur PIN'))+'</div></button>';
   }).join('');
   $('pList').querySelectorAll('.ucard').forEach(b=>b.onclick=()=>{
    const k=b.dataset.k,p=playersCache[k]||{};
    showPinStep({key:k,name:p.name||k,icon:p.icon||'🌸',hasPin:!!p.pinHash,pinHash:p.pinHash||''});
   });
  }
 }catch(e){
  playersCache={};
  $('pList').innerHTML='<div style="grid-column:1/-1;text-align:center;font-size:12px;color:var(--bad)">Gagal memuat akun. Cek internet.</div>';
 }
}

$('toggleRegBtn').onclick=()=>{
 $('regBox').classList.toggle('hidden');
 $('regErr').textContent='';
 if(!$('regBox').classList.contains('hidden'))$('regName').focus();
};
$('pinBackBtn').onclick=()=>showPickStep(false);
$('authClose').onclick=()=>$('playerModal').classList.remove('open');

$('pinVerifyBtn').onclick=async()=>{
 if(!targetUser)return;
 const pin=String($('pinVerifyInput').value||'').trim();
 if(pin.length<4){$('pinVerifyErr').textContent='PIN minimal 4 karakter/digit.';$('pinVerifyInput').focus();return}
 const h=await hashPin(pin,targetUser.key);
 if(targetUser.hasPin){
  if(h!==targetUser.pinHash){
   $('pinVerifyErr').textContent='PIN salah! Coba lagi.';
   $('pinVerifyInput').value='';updatePinDots('');$('pinVerifyInput').focus();
   return;
  }
 }else{
  await fb('players/'+targetUser.key,'PATCH',{name:targetUser.name,icon:targetUser.icon,pinHash:h,updatedAt:Date.now()}).catch(()=>{});
 }
 const wasLogged=!!me;
 me={key:targetUser.key,name:targetUser.name,icon:targetUser.icon};
 try{sessionStorage.setItem('hana_auth_v7',JSON.stringify(me))}catch(e){}
 $('playerModal').classList.remove('open');
 syncSessionUI();
 renderLiveBoard();
 celebrate(me.icon,wasLogged?'Akun Diganti!':'Login Berhasil!',me.name+' siap latihan 🌸');
};
$('pinVerifyInput').addEventListener('keydown',e=>{if(e.key==='Enter')$('pinVerifyBtn').click()});

$('regSubmit').onclick=async()=>{
 const name=String($('regName').value||'').trim().slice(0,20);
 const pin=String($('regPin').value||'').trim();
 const pin2=String($('regPin2').value||'').trim();
 if(!name){$('regErr').textContent='Isi nama pemain dulu.';$('regName').focus();return}
 const k=keyOf(name);
 if(playersCache[k]&&playersCache[k].pinHash){
  $('regErr').textContent='Nama ini sudah terdaftar. Klik kartunya di atas untuk login.';
  return;
 }
 if(pin.length<4){$('regErr').textContent='PIN minimal 4 digit/karakter.';$('regPin').focus();return}
 if(pin!==pin2){$('regErr').textContent='Konfirmasi PIN tidak cocok.';$('regPin2').focus();return}
 const h=await hashPin(pin,k);
 const payload={name:name,icon:selectedIcon,pinHash:h,updatedAt:Date.now()};
 await fb('players/'+k,'PATCH',payload).catch(()=>{});
 playersCache[k]=payload;
 me={key:k,name:name,icon:selectedIcon};
 try{sessionStorage.setItem('hana_auth_v7',JSON.stringify(me))}catch(e){}
 $('playerModal').classList.remove('open');
 syncSessionUI();
 renderLiveBoard();
 celebrate(selectedIcon,'Akun Dibuat!','Selamat datang, '+name+' 🌸');
};

$('pLogout').onclick=()=>{
 $('playerModal').classList.remove('open');
 logoutCurrentUser(true);
};

$('setLogoutBtn').onclick=()=>{
 $('profileModal').classList.remove('open');
 logoutCurrentUser(true);
};

/* ---------- SINKRONISASI NAMA & IKON KE DATA SKOR & RIWAYAT ---------- */
async function syncScoresProfile(playerKey,newName,newIcon){
 try{
  const scoresAll=await fb('scores','GET');
  if(!scoresAll||typeof scoresAll!=='object')return;
  const patchMap={};
  Object.keys(scoresAll).forEach(bd=>{
   const boardObj=scoresAll[bd];
   if(boardObj&&boardObj[playerKey]&&typeof boardObj[playerKey]==='object'){
    patchMap['scores/'+bd+'/'+playerKey+'/name']=newName;
    patchMap['scores/'+bd+'/'+playerKey+'/icon']=newIcon;
    const logs=boardObj[playerKey].logs;
    if(logs&&typeof logs==='object'){
     Object.keys(logs).forEach(lid=>{
      patchMap['scores/'+bd+'/'+playerKey+'/logs/'+lid+'/name']=newName;
      patchMap['scores/'+bd+'/'+playerKey+'/logs/'+lid+'/icon']=newIcon;
     });
    }
   }
  });
  if(Object.keys(patchMap).length){
   await fb('','PATCH',patchMap);
  }
 }catch(e){}
}

/* ---------- PENGATURAN MODAL (UBAH NAMA, IKON & PASSWORD/PIN) ---------- */
function renderProfIcons(){
 renderIconPickerInto('profIconGrid',profIcon,function(v){
  profIcon=v;
  $('profCurAvatar').textContent=v;
  renderProfIcons();
 });
}

async function openProfile(){
 $('profErr').textContent='';
 $('profOldPin').value='';$('profNewPin').value='';$('profNewPin2').value='';
 if(!me){
  $('profileNeedLogin').classList.remove('hidden');
  $('profileForm').classList.add('hidden');
  $('profileModal').classList.add('open');
  return;
 }
 $('profileNeedLogin').classList.add('hidden');
 $('profileForm').classList.remove('hidden');
 try{
  const p=await fb('players/'+me.key,'GET');
  if(p){
   playersCache[me.key]=p;
   me.name=p.name||me.name;
   me.icon=p.icon||me.icon;
   try{sessionStorage.setItem('hana_auth_v7',JSON.stringify(me))}catch(e){}
  }
 }catch(e){}
 profIcon=me.icon||'🌸';
 $('setSessionAv').textContent=profIcon;
 $('setSessionName').textContent=me.name;
 $('profCurAvatar').textContent=profIcon;
 $('profCurName').textContent=me.name;
 $('profNameInput').value=me.name;
 renderProfIcons();
 $('profileModal').classList.add('open');
}

$('profileBtn').onclick=openProfile;
$('profileClose').onclick=()=>$('profileModal').classList.remove('open');
$('profileGoLogin').onclick=()=>{$('profileModal').classList.remove('open');openPlayer(false)};

$('profSaveBtn').onclick=async()=>{
 if(!me)return;
 const newName=String($('profNameInput').value||'').trim().slice(0,20);
 const oldPin=String($('profOldPin').value||'').trim();
 const newPin=String($('profNewPin').value||'').trim();
 const newPin2=String($('profNewPin2').value||'').trim();
 if(!newName){$('profErr').textContent='Nama tidak boleh kosong.';$('profNameInput').focus();return}

 let curPlayer=playersCache[me.key]||{};
 try{const fresh=await fb('players/'+me.key,'GET');if(fresh)curPlayer=fresh}catch(e){}

 let nextPinHash=curPlayer.pinHash||'';
 if(newPin||newPin2){
  if(newPin.length<4){$('profErr').textContent='PIN baru minimal 4 karakter/digit.';$('profNewPin').focus();return}
  if(newPin!==newPin2){$('profErr').textContent='Konfirmasi PIN baru tidak cocok.';$('profNewPin2').focus();return}
  if(curPlayer.pinHash){
   if(!oldPin){$('profErr').textContent='Masukkan PIN saat ini untuk mengubah PIN.';$('profOldPin').focus();return}
   const oldH=await hashPin(oldPin,me.key);
   if(oldH!==curPlayer.pinHash){$('profErr').textContent='PIN saat ini salah!';$('profOldPin').focus();return}
  }
  nextPinHash=await hashPin(newPin,me.key);
 }

 const payload={name:newName,icon:profIcon,pinHash:nextPinHash,updatedAt:Date.now()};
 await fb('players/'+me.key,'PATCH',payload).catch(()=>{});
 playersCache[me.key]=Object.assign({},curPlayer,payload);
 me={key:me.key,name:newName,icon:profIcon};
 try{sessionStorage.setItem('hana_auth_v7',JSON.stringify(me))}catch(e){}

 await syncScoresProfile(me.key,newName,profIcon);

 $('profileModal').classList.remove('open');
 syncSessionUI();
 renderLiveBoard();
 if($('lbModal').classList.contains('open'))render();
 celebrate(profIcon,'Pengaturan Disimpan!',newName+' · Perubahan tersimpan');
};

$('openLbHomeBtn').onclick=()=>openLb();

/* ---------- SIMPAN SKOR & RIWAYAT (TERMASUK SNAPSHOT BUTIR SOAL & JENIS SOAL) ---------- */
function note(){
 let n=$('fbNote');
 if(!n){n=document.createElement('div');n.id='fbNote';const rb=$('result').querySelector('.resultbox');rb.after(n)}
 return n
}

function summarizeSessionTopic(){
 const tags=[...new Set((pool||[]).map(q=>q.source||q.tag).filter(Boolean))];
 if(!tags.length)return 'Seluruh bank soal';
 if(tags.length<=2)return tags.join(' · ');
 return tags.slice(0,2).join(' · ')+' (+'+(tags.length-2)+' lagi)';
}

function cloneQuestionForLog(q){
 if(!q||typeof q!=='object')return null;
 return {
  tag:q.tag||'',
  source:q.source||'',
  jp:q.jp||'',
  kana:q.kana||'',
  id:q.id||'',
  blank:q.blank||'',
  answers:Array.isArray(q.answers)?q.answers.slice():undefined,
  explain:q.explain||'',
  special:!!q.special,
  alt:Array.isArray(q.alt)?q.alt.slice():undefined
 };
}

function buildQuestionSnapshot(){
 return (pool||[]).map((q,i)=>{
  const ansObj=answers[i]||{};
  const userVal=cfg.type==='typing'?(ansObj.value||''):(ansObj.chosen||'');
  const isOk=!!correct(q,ansObj);
  return {
   q:cloneQuestionForLog(q),
   user:userVal,
   ok:isOk
  };
 });
}

async function record(){
 const ok=+$('correct').textContent||0,n=+$('total').textContent||0;
 if(!n)return;
 const pct=Math.round(ok/n*100),nt=note();
 if(!me){
  nt.innerHTML='Skor <b>tidak tersimpan</b> karena belum login.<br><button class="fbbtn" id="fbPick">Login Sekarang</button>';
  $('fbPick').onclick=()=>openPlayer(false);
  return;
 }
 nt.textContent='⏳ Menyimpan nilai & riwayat…';
 const prof=profileOf(me.key,me);
 const board='L'+lesson+'_'+kind,L=lesson,K=kind,nowTs=Date.now();
 const topic=summarizeSessionTopic();
 const usedHint=cfg.hint!=='off';
 const qTypeKey=cfg.listen?'listen':(cfg.type==='mcq'?'mcq':'typing');
 const modeLabel=(cfg.listen?'Dengar':cfg.type==='mcq'?'Pilihan ganda':'Mengetik')+' · '+(cfg.dir==='idjp'?'ID→JP':'JP→ID');
 const snapshot=buildQuestionSnapshot();
 const logEntry={
  name:prof.name,
  icon:prof.icon,
  playerKey:me.key,
  lesson:L,
  kind:K,
  qType:qTypeKey,
  topic:topic,
  mode:modeLabel,
  cfg:Object.assign({},cfg),
  items:snapshot,
  usedHint:usedHint,
  pct:pct,
  ok:ok,
  n:n,
  at:nowTs
 };
 try{
  const all=await fb('scores/'+board,'GET')||{};
  const mine=all[me.key]||{},prev=bestOf(mine),has=!!prev;
  const cur={pct:pct,ok:ok,n:n,usedHint:usedHint};
  const better=!has||cmp(cur,prev)>0;
  const upd={name:prof.name,icon:prof.icon,last:pct,lastAt:nowTs,lastTopic:topic,lastHint:usedHint,lastQType:qTypeKey,plays:(mine.plays||0)+1};
  if(better)Object.assign(upd,{pct:pct,ok:ok,n:n,at:nowTs,topic:topic,meta:modeLabel,usedHint:usedHint,bestQType:qTypeKey});
  await fb('scores/'+board+'/'+me.key,'PATCH',upd);
  await fb('scores/'+board+'/'+me.key+'/logs','POST',logEntry);

  const myBest=better?cur:prev;
  let rival=null;
  Object.keys(all).forEach(k=>{if(k===me.key)return;const e=bestOf(all[k]);if(e&&(!rival||cmp(e,rival)>0))rival=Object.assign({},e,{playerKey:k})});
  let h=better
   ?(has?'🏆 <b>Rekor baru!</b> '+ok+' poin (sebelumnya '+ptsOf(prev)+' poin)':'🏆 <b>Tersimpan:</b> '+ok+' poin')
   :'✅ <b>'+ok+' poin</b> tercatat di riwayat ('+esc(fmtDateTime(nowTs))+').';
  h+=' · '+(usedHint?'<b>Pakai Petunjuk</b>':'<b>Tanpa Petunjuk 🔥</b>');
  if(rival){
   const rProf=profileOf(rival.playerKey||'',rival);
   const c=cmp(myBest,rival),rn=esc(rProf.name||'Lawan');
   h+='<br>'+(c>0?'🔥 Kamu unggul dari <b>'+rn+'</b> ('+ptsOf(rival)+' poin)!':c<0?'😤 <b>'+rn+'</b> masih memimpin ('+ptsOf(rival)+' poin). Kejar!':'🤝 Seri dengan <b>'+rn+'</b>!');
  }
  h+='<br><button class="fbbtn" id="fbOpen">🏆 Lihat Papan Nilai</button>';
  nt.innerHTML=h;$('fbOpen').onclick=()=>openLb(L,K);
  renderLiveBoard();
 }catch(e){
  nt.innerHTML='⚠️ Gagal menyimpan nilai. Cek koneksi.<br><button class="fbbtn" id="fbRetry">Coba lagi</button>';
  $('fbRetry').onclick=record
 }
}
const _fin=window.finish;
window.finish=function(){
 customQuestions=null;
 const r=_fin.apply(this,arguments);
 try{if($('result').classList.contains('active'))record()}catch(e){}
 return r
};

/* ---------- ULANGI SOAL DARI PAPAN RIWAYAT (SEMUA / YANG SALAH) ---------- */
const _origBuild=window.build;
window.build=function(){
 if(Array.isArray(customQuestions)&&customQuestions.length){
  const list=customQuestions.map(q=>Object.assign({},q));
  customQuestions=null;
  pool=list;
  answers=pool.map(()=>({value:"",chosen:"",options:null}));
  pos=0;
  last={lesson:lesson,kind:kind,cfg:Object.assign({},cfg)};
  if(typeof window.__resetQuizNav==='function')window.__resetQuizNav();
  $("quizTitle").textContent=kind==="kotoba"?"Ujian Kotoba":"Ujian Materi";
  $("quizMeta").textContent="Lesson "+lesson+" · "+(cfg.dir==="idjp"?"Indonesia → Jepang":"Jepang → Indonesia")+" · "+(cfg.order==="ordered"?"Urut":"Acak")+" · "+(cfg.listen?"Dengar":cfg.type==="typing"?"Mengetik":"Pilihan ganda")+" · "+(cfg.hint==="on"?"Pakai Petunjuk":"Tanpa Petunjuk");
  renderQ();
  show("quiz");
  return;
 }
 return _origBuild.apply(this,arguments);
};
$('begin').onclick=window.build;

function fallbackBankForLog(entry){
 const l=+entry.lesson||1;
 const k=entry.kind==='kotoba'?'kotoba':'materi';
 const prevL=lesson,prevK=kind,prevCfg=Object.assign({},cfg);
 lesson=l;kind=k;cfg.type='typing';cfg.listen=false;
 let list=[];
 try{list=sourcePool().slice()}catch(_){list=[]}
 lesson=prevL;kind=prevK;cfg=prevCfg;
 const targetCount=Math.min(Math.max(+entry.n||5,1),list.length);
 return list.slice(0,targetCount).map(q=>({q:cloneQuestionForLog(q),user:'',ok:false}));
}

function replayFromLog(entry,mode){
 const l=+entry.lesson||1;
 const k=entry.kind==='kotoba'?'kotoba':'materi';
 const savedCfg=entry.cfg&&typeof entry.cfg==='object'?Object.assign({},entry.cfg):{};
 const items=normalizeLogItems(entry.items);
 const sourceItems=items.length?items:fallbackBankForLog(entry);

 let selected=[];
 if(mode==='wrong'){
  selected=sourceItems.filter(it=>!it.ok&&it.q).map(it=>it.q);
  if(!selected.length){
   toast('🎉 Tidak ada soal salah pada sesi ini!');
   return;
  }
 }else{
  selected=sourceItems.filter(it=>it.q).map(it=>it.q);
  if(!selected.length){
   toast('⚠️ Soal pada riwayat ini tidak tersedia.');
   return;
  }
 }

 $('lbModal').classList.remove('open');
 lesson=l;
 kind=k;
 cfg={
  count:String(selected.length),
  dir:savedCfg.dir==='jpid'?'jpid':'idjp',
  order:'ordered',
  type:savedCfg.type==='mcq'?'mcq':'typing',
  hint:entry.usedHint===false||savedCfg.hint==='off'?'off':'on',
  listen:!!savedCfg.listen
 };
 customQuestions=selected;
 window.build();
 if(cfg.listen&&$('quizMeta')){
  $('quizMeta').textContent=$('quizMeta').textContent.replace('Mengetik','Dengar');
 }
 toast(mode==='wrong'
  ?'🎯 Mengulang '+selected.length+' soal yang salah!'
  :'🔁 Mengulang '+selected.length+' soal dari riwayat!');
}

/* ---------- HAPUS PAPAN RIWAYAT + RECALCULATE REKOR TERBAIK AKUN ---------- */
let pendingDeleteLog=null;

function openDeleteLogModal(info){
 pendingDeleteLog=info;
 const label=info&&info.topic?' ('+info.topic+')':'';
 $('delLogDesc').innerHTML='Papan riwayat <b>'+esc((info&&info.lessonLabel)||'')+esc(label)+'</b> akan dihapus permanen dari akunmu dan skor terbaik akan disesuaikan otomatis.';
 $('delLogModal').classList.add('open');
}

function closeDeleteLogModal(){
 pendingDeleteLog=null;
 $('delLogModal').classList.remove('open');
}

$('cancelDelLog').onclick=closeDeleteLogModal;
$('delLogModal').addEventListener('click',e=>{if(e.target===$('delLogModal'))closeDeleteLogModal()});

$('confirmDelLog').onclick=async()=>{
 if(!pendingDeleteLog||!me)return;
 const {board,logId,playerKey}=pendingDeleteLog;
 const targetKey=playerKey||me.key;
 closeDeleteLogModal();
 toast('🗑️ Menghapus riwayat…');
 try{
  await fb('scores/'+board+'/'+targetKey+'/logs/'+logId,'DELETE');
  const remObj=(await fb('scores/'+board+'/'+targetKey+'/logs','GET'))||{};
  const remList=Object.values(remObj).filter(Boolean);
  const prevNode=(await fb('scores/'+board+'/'+targetKey,'GET'))||{};
  const prof=profileOf(targetKey,prevNode);

  if(!remList.length){
   await fb('scores/'+board+'/'+targetKey,'DELETE');
  }else{
   remList.sort((a,b)=>(a.at||0)-(b.at||0));
   let best=remList[0];
   for(let i=1;i<remList.length;i++){
    if(cmp(remList[i],best)>0)best=remList[i];
   }
   const latest=remList[remList.length-1];
   const patchedNode={
    name:prof.name,
    icon:prof.icon,
    pct:best.pct,
    ok:best.ok||0,
    n:best.n||0,
    at:best.at||Date.now(),
    topic:best.topic||'',
    meta:best.mode||'',
    usedHint:best.usedHint!==false,
    bestQType:best.qType||'typing',
    last:latest.pct,
    lastAt:latest.at||Date.now(),
    lastTopic:latest.topic||'',
    lastHint:latest.usedHint!==false,
    lastQType:latest.qType||'typing',
    plays:remList.length
   };
   await fb('scores/'+board+'/'+targetKey,'PATCH',patchedNode);
  }
  toast('✅ Riwayat terhapus & papan diperbarui!');
  renderLiveBoard();
  if($('lbModal').classList.contains('open'))render();
 }catch(e){
  toast('⚠️ Gagal menghapus riwayat. Cek koneksi.');
 }
};

/* ---------- BANTER / LEDEKAN RINGKAS PER JALUR (AKU / KAMU + GAYA "BOS") ---------- */
function buildBanterCard(rows,catLabel,qTypeKey,myKey){
 const activeRows=rows.filter(r=>typeof r.pct==='number');
 if(!activeRows.length)return '';
 const top=activeRows[0];
 const second=activeRows[1]||null;
 const topProf=profileOf(top.key,top);
 const topName=topProf.name;
 const topIsMe=!!(myKey&&top.key===myKey);
 const myRow=myKey?activeRows.find(r=>r.key===myKey):null;
 const gap=second?(ptsOf(top)-ptsOf(second)):100;

 const linePool=(tKey,role)=>{
  if(tKey==='listen'){
   if(role==='me_lead'){
    return gap<=2
     ?'Kuping aman, suara masuk semua—masih Aku di depan, Bos, wleee~ 🎧'
     :'Dengar jelas, skor aman—jalur ini Aku pegang dulu, Bos~ 😎';
   }
   if(role==='tight')return 'Selisih tipis di Dengar, Bos! Jangan sampai lengah ya~';
   return 'Di Dengar Bos '+topName+' lagi di depan—ayo Kamu kejar!';
  }
  if(tKey==='mcq'){
   if(role==='me_lead'){
    return gap<=2
     ?'Opsi aman, poin melaju—Aku masih mimpin nih, Bos, wleee~ 🔘'
     :'Sekali klik langsung kena—jalur ini masih milik Aku, Bos~ 😎';
   }
   if(role==='tight')return 'Ketat banget di Pilihan Ganda, Bos! Beda dikit doang nih!';
   return 'Di Pilihan Ganda Bos '+topName+' masih unggul—ayo Kamu susul!';
  }
  if(tKey==='typing'){
   if(role==='me_lead'){
    return gap<=2
     ?'Jari aman, ejaan aman—takhta masih Aku dudukin, Bos, wleee~ ⌨️'
     :'Ngetik lancar, posisi aman—Aku masih di atas angin, Bos~ 😎';
   }
   if(role==='tight')return 'Skor Mengetik nempel ketat nih, Bos! Siap-siap adu cepat!';
   return 'Di Mengetik Bos '+topName+' masih mimpin—ayo Kamu balas, Bos!';
  }
  if(role==='me_lead')return 'Papan jalur ini masih Aku pegang, Bos—siap Kamu tantang? wleee~ 👑';
  if(role==='tight')return 'Persaingan ketat banget di jalur ini, Bos! Ayo Kamu gas!';
  return 'Di jalur ini Bos '+topName+' masih di depan—ayo Kamu kejar!';
 };

 let role='chase';
 if(topIsMe)role='me_lead';
 else if(myRow&&ptsOf(top)-ptsOf(myRow)<=3)role='tight';

 const quote=linePool(qTypeKey,role);
 const tagLbl=qTypeKey==='all'?(catLabel+' · SEMUA'):(catLabel+' · '+qTypeLabel(qTypeKey).toUpperCase());

 return '<div class="banter-card">'
  +'<div class="banter-head"><span>👑 '+esc(tagLbl)+'</span><span>'+esc(topProf.icon)+' '+esc(topName)+' ('+ptsOf(top)+' poin)</span></div>'
  +'<div class="banter-who">'+esc(topName)+' memimpin dengan '+ptsOf(top)+' poin</div>'
  +'<p class="banter-quote">"'+esc(quote)+'"</p>'
  +'</div>';
}

/* ---------- KLASEMEN TERKINI DI BERANDA ---------- */
async function renderLiveBoard(){
 const leaderEl=$('liveLeader'),gridEl=$('liveGrid'),badgeEl=$('liveBadge');
 if(!leaderEl||!gridEl)return;
 try{
  const allScores=(await fb('scores','GET'))||{};
  if(badgeEl){badgeEl.textContent='LIVE';badgeEl.dataset.sync='1';syncThemeColor()}
  const map={};
  Object.keys(allScores).forEach(bd=>{
   const users=allScores[bd]||{};
   Object.keys(users).forEach(uk=>{
    const e=users[uk],best=e&&bestOf(e);
    if(!best)return;
    const prof=profileOf(uk,e);
    const r=map[uk]||(map[uk]={key:uk,name:prof.name,icon:prof.icon,ok:0,n:0,plays:0,exams:0});
    r.ok+=ptsOf(best);r.n+=best.n||0;r.exams++;
    r.plays+=Object.keys(e.logs||{}).length||e.plays||1;
    r.pct=r.n?Math.round(r.ok/r.n*100):0;
   });
  });
  Object.keys(playersCache).forEach(uk=>{
   const prof=profileOf(uk,playersCache[uk]);
   if(map[uk]){map[uk].name=prof.name;map[uk].icon=prof.icon}
  });

  const rows=Object.values(map).sort(cmp).reverse();
  if(!rows.length){
   leaderEl.innerHTML='Belum ada nilai tercatat. Mulai latihan di lesson mana pun untuk mengisi klasemen!';
   gridEl.innerHTML='';
   return;
  }

  const top=rows[0];
  const isTopMe=!!(me&&top.key===me.key);
  const lead='👑 <b>'+esc(top.name)+'</b> memimpin dengan <b>'+top.ok+' poin</b>.';
  if(me&&isTopMe){
   leaderEl.innerHTML=lead+' Kamu di posisi <b>#1</b>! Pertahankan tahtamu!';
  }else if(me){
   const myRow=rows.find(r=>r.key===me.key);
   leaderEl.innerHTML=lead+(myRow?' Posisimu: <b>#'+(rows.indexOf(myRow)+1)+' ('+myRow.ok+' poin)</b>.':' Selesaikan ujian untuk masuk papan!');
  }else{
   leaderEl.innerHTML=lead+' Login untuk mencatat poinmu!';
  }

  gridEl.innerHTML=rows.slice(0,6).map((r,idx)=>{
   const rank=idx+1;
   const isMe=!!(me&&r.key===me.key);
   const badge=MED[idx]||('#'+rank);
   return '<div class="live-card'+(rank===1?' top1':'')+(isMe?' me-card':'')+'">'
    +'<div class="live-left">'
    +'<div class="live-rank">'+badge+'</div>'
    +'<div class="live-ico">'+esc(r.icon||'🌸')+'</div>'
    +'<div class="live-info">'
    +'<div class="lname">'+esc(r.name)+(isMe?' <span style="font-size:10.5px;color:var(--purple)">(Kamu)</span>':'')+'</div>'
    +'<div class="lmeta">Akurasi '+r.pct+'% · '+r.exams+' ujian</div>'
    +'</div></div>'
    +'<div class="lpts">'+r.ok+'<small>poin</small></div>'
    +'</div>';
  }).join('');
 }catch(e){
  if(badgeEl)badgeEl.textContent='OFFLINE';
  leaderEl.innerHTML='Tidak dapat memuat klasemen saat ini.';
  gridEl.innerHTML='';
 }
}

/* ---------- MODAL 🏆 PAPAN NILAI (HANA SCOREBOARD + FILTER JENIS SOAL + RIWAYAT) ---------- */
let lbMode='board',lbLesson=1,lbKind='kotoba',lbQType='all';
const qTypeOptionsForKind=k=>k==='kotoba'
 ?[['all','Semua'],['typing','⌨️ Mengetik'],['listen','🎧 Dengar']]
 :[['all','Semua'],['typing','⌨️ Mengetik'],['mcq','🔘 Pilihan Ganda'],['listen','🎧 Dengar']];

function qTypeFilterButtonsHTML(k){
 const opts=qTypeOptionsForKind(k);
 if(!opts.some(x=>x[0]===lbQType))lbQType='all';
 return opts.map(x=>'<button class="choice'+(lbQType===x[0]?' sel':'')+'" data-qtype="'+x[0]+'">'+x[1]+'</button>').join('');
}

function renderLbControls(){
 $('lbModes').innerHTML='<button class="'+(lbMode==='board'?'sel':'')+'" data-lbm="board">🏆 Papan Skor</button><button class="'+(lbMode==='mine'?'sel':'')+'" data-lbm="mine">📜 Riwayatku</button>';
 $('lbTabs').innerHTML=Object.keys(V).map(Number).filter(n=>n>=1&&n<=12&&V[n]&&V[n].length).sort((x,y)=>x-y).map(n=>'<button class="choice'+(lbLesson===n?' sel':'')+'" data-lbl="'+n+'">Lesson '+n+'</button>').join('');
 $('lbKinds').innerHTML='<button class="choice'+(lbKind==='kotoba'?' sel':'')+'" data-lbk="kotoba">📚 Kotoba</button><button class="choice'+(lbKind==='materi'?' sel':'')+'" data-lbk="materi">📝 Materi</button>';
 $('lbQTypes').innerHTML=qTypeFilterButtonsHTML(lbKind);
}

function bestEntryForQType(uKey,uNode,allLogs,qTypeKey){
 const prof=profileOf(uKey,uNode);
 const userLogs=allLogs.filter(lg=>lg.playerKey===uKey);
 if(qTypeKey==='all'){
  const top=bestOf(uNode,userLogs);
  if(!top)return null;
  return Object.assign({},top,{key:uKey,name:prof.name,icon:prof.icon,plays:userLogs.length||uNode.plays||1});
 }
 const matched=userLogs.filter(lg=>detectQTypeKey(lg.qType,lg.mode)===qTypeKey);
 if(!matched.length)return null;
 let best=matched[0];
 matched.forEach(lg=>{if(cmp(lg,best)>0)best=lg});
 return Object.assign({},best,{key:uKey,name:prof.name,icon:prof.icon,qType:qTypeKey,plays:matched.length});
}

async function openLb(l,k){
 lbMode='board';
 if(l)lbLesson=+l;if(k)lbKind=k;lbQType='all';
 syncSessionUI();
 renderLbControls();
 $('lbModal').classList.add('open');
 render()
}

async function render(){
 const box=$('lbList'),banterEl=$('lbBanter');
 box.innerHTML='<div class="lbempty">⏳ Memuat data…</div>';
 banterEl.innerHTML='';
 try{
  playersCache=(await fb('players','GET'))||{};
  const board='L'+lbLesson+'_'+lbKind;
  const d=(await fb('scores/'+board,'GET'))||{};
  const catLabel=lbKind==='kotoba'?'KOTOBA':'MATERI';

  const allLogs=[];
  Object.keys(d).forEach(k=>{
   const u=d[k]||{};
   const prof=profileOf(k,u);
   if(u.logs&&typeof u.logs==='object'){
    Object.keys(u.logs).forEach(lid=>{
     const lg=u.logs[lid];
     if(!lg||typeof lg.pct!=='number')return;
     allLogs.push(Object.assign({},lg,{
      id:lid,
      playerKey:lg.playerKey||k,
      board:board,
      lesson:lg.lesson||lbLesson,
      kind:lg.kind||lbKind,
      qType:detectQTypeKey(lg.qType,lg.mode),
      name:prof.name,
      icon:prof.icon
     }));
    });
   }
  });

  if(lbMode==='board'){
   const rows=[];
   Object.keys(d).forEach(k=>{
    const u=d[k];
    if(!u)return;
    const picked=bestEntryForQType(k,u,allLogs,lbQType);
    if(picked)rows.push(picked);
   });
   rows.sort(cmp).reverse();
   if(!rows.length){
    banterEl.innerHTML='';
    box.innerHTML='<div class="lbempty">Belum ada nilai pada <b>Lesson '+lbLesson+' · '+catLabel+'</b>'+(lbQType!=='all'?' ('+esc(qTypeLabel(lbQType))+')':'')+'.</div>';
    return;
   }
   banterEl.innerHTML=buildBanterCard(rows,catLabel,lbQType,me&&me.key);
   box.innerHTML=rows.map((r,i)=>{
    const isMe=!!(me&&r.key===me.key);
    const rank=i+1;
    const detailLine=(r.topic||r.meta||'Latihan ujian')+(lbQType!=='all'?' · '+qTypeLabel(lbQType):'');
    return '<div class="hist-card board-card'+(rank===1?' top1':'')+(isMe?' me':'')+'">'
     +'<div class="hist-top">'
     +'<div class="hist-user"><span class="lbrank-pill">'+(MED[i]||('#'+rank))+'</span><span class="hist-av">'+esc(r.icon||'🌸')+'</span><span class="hist-who">'+esc(r.name)+(isMe?' <span style="font-size:10.5px;color:var(--purple)">(Kamu)</span>':'')+'</span></div>'
     +'<div class="hist-score pts">'+ptsOf(r)+' <em>poin</em><small>'+(r.n?ptsOf(r)+'/'+r.n+' · '+r.pct+'%':r.pct+'%')+'</small></div>'
     +'</div>'
     +'<div class="hist-box"><div class="hist-lesson">Lesson '+lbLesson+' · Ujian '+catLabel+'</div><div class="hist-detail">'+esc(detailLine)+'</div></div>'
     +'<div class="hist-foot"><div class="hist-meta-left"><span>'+(r.at?esc(fmtDateTime(r.at)):'Rekor terbaik')+'</span></div><div class="hist-meta-right">'+(r.plays?'<span>'+r.plays+'x main</span>':'')+(typeof r.usedHint!=='undefined'?hintBadgeHTML(r.usedHint):'')+'</div></div>'
     +'</div>';
   }).join('');
   return;
  }

  banterEl.innerHTML='';
  if(!me){
   box.innerHTML='<div class="lbempty">Kamu belum login.<br><button class="sbtn pri" style="margin-top:8px" id="lbNeedLoginBtn">Login untuk melihat Riwayatku</button></div>';
   const btn=$('lbNeedLoginBtn');
   if(btn)btn.onclick=()=>{$('lbModal').classList.remove('open');openPlayer(false)};
   return;
  }

  const mineLogs=allLogs.filter(lg=>lg.playerKey===me.key).sort((a,b)=>(b.at||0)-(a.at||0));
  if(!mineLogs.length){
   box.innerHTML='<div class="lbempty">Belum ada riwayat latihan pada <b>Lesson '+lbLesson+' · '+catLabel+'</b>.</div>';
   return;
  }
  const chronLogs=mineLogs.slice().sort((a,b)=>(a.at||0)-(b.at||0));
  const attemptNoById={};
  chronLogs.forEach((lg,idx)=>{attemptNoById[lg.id]=idx+1});
  const totalAttempts=mineLogs.length;
  const myProf=profileOf(me.key,me);

  box.innerHTML=mineLogs.map(lg=>{
   const items=normalizeLogItems(lg.items);
   const wrongCount=items.length
    ?items.filter(it=>!it.ok).length
    :Math.max(0,(lg.n||0)-(lg.ok||0));
   const attNum=attemptNoById[lg.id]||1;
   const isRepeat=attNum>1;
   const attBadge=isRepeat
    ?'<span class="attempt-badge repeat">🔁 Percobaan ke-'+attNum+'</span>'
    :'<span class="attempt-badge once">✨ Percobaan ke-1</span>';
   const lessonLbl='Lesson '+(lg.lesson||lbLesson)+' · Ujian '+((lg.kind||lbKind)==='kotoba'?'Kotoba':'Materi');
   const replayPayload=encodeURIComponent(JSON.stringify(lg));
   const delPayload=encodeURIComponent(JSON.stringify({
    board:lg.board||board,
    logId:lg.id,
    playerKey:me.key,
    lessonLabel:lessonLbl,
    topic:lg.topic||lg.mode||''
   }));
   return '<div class="hist-card">'
    +'<div class="hist-top">'
    +'<div class="hist-user"><span class="hist-av">'+esc(myProf.icon)+'</span><span class="hist-who">'+esc(myProf.name)+'</span></div>'
    +'<div class="hist-score">'+lg.pct+'%<small>'+(typeof lg.ok==='number'&&typeof lg.n==='number'?lg.ok+'/'+lg.n+' benar':'')+'</small></div>'
    +'</div>'
    +'<div class="hist-box"><div class="hist-lesson">'+esc(lessonLbl)+'</div><div class="hist-detail">'+esc((lg.topic||'Latihan ujian')+(lg.mode?' · '+lg.mode:''))+'</div></div>'
    +'<div class="hist-foot"><div class="hist-meta-left"><span>'+esc(fmtDateTime(lg.at))+'</span>'+attBadge+'</div><div class="hist-meta-right">'+hintBadgeHTML(lg.usedHint)+'</div></div>'
    +'<div class="hist-actions">'
    +'<button type="button" class="hact-btn all" data-replay-all="'+replayPayload+'"><span class="hico">🔁</span><span>Ulangi Semua</span></button>'
    +'<button type="button" class="hact-btn wrong'+(wrongCount===0?' soft-disabled':'')+'" data-replay-wrong="'+replayPayload+'"><span class="hico">🎯</span><span>Ulangi Salah ('+wrongCount+')</span></button>'
    +'<button type="button" class="hact-btn del" data-del-log="'+delPayload+'" title="Hapus riwayat"><span class="hico">🗑️</span><span>Hapus</span></button>'
    +'</div>'
    +'</div>';
  }).join('');

  box.querySelectorAll('[data-replay-all]').forEach(btn=>{
   btn.onclick=()=>{
    try{replayFromLog(JSON.parse(decodeURIComponent(btn.dataset.replayAll)),'all')}catch(_){}
   };
  });
  box.querySelectorAll('[data-replay-wrong]').forEach(btn=>{
   btn.onclick=()=>{
    try{replayFromLog(JSON.parse(decodeURIComponent(btn.dataset.replayWrong)),'wrong')}catch(_){}
   };
  });
  box.querySelectorAll('[data-del-log]').forEach(btn=>{
   btn.onclick=()=>{
    try{openDeleteLogModal(JSON.parse(decodeURIComponent(btn.dataset.delLog)))}catch(_){}
   };
  });
 }catch(e){
  box.innerHTML='<div class="lbempty">Gagal memuat papan nilai. Cek koneksi internet.</div>';
 }
}

$('lbClose').onclick=()=>$('lbModal').classList.remove('open');
$('lbRefresh').onclick=render;
$('lbModes').onclick=e=>{const b=e.target.closest('[data-lbm]');if(!b)return;lbMode=b.dataset.lbm;renderLbControls();render()};
$('lbTabs').onclick=e=>{const b=e.target.closest('[data-lbl]');if(!b)return;lbLesson=+b.dataset.lbl;renderLbControls();render()};
$('lbKinds').onclick=e=>{const b=e.target.closest('[data-lbk]');if(!b)return;lbKind=b.dataset.lbk;lbQType='all';renderLbControls();render()};
$('lbQTypes').onclick=e=>{const b=e.target.closest('[data-qtype]');if(!b)return;lbQType=b.dataset.qtype;renderLbControls();render()};

/* ---------- AUTO-UPDATE KLASEMEN & PAPAN NILAI (cek tiap 15 detik) ---------- */
let boardSig='',boardBusy=false;
async function autoRefreshBoard(){
 const open=$('lbModal').classList.contains('open'),grid=$('liveGrid');
 if(boardBusy||document.hidden||!(open||(grid&&grid.getClientRects().length)))return;
 boardBusy=true;
 try{
  const data=await Promise.all([fb('scores','GET'),fb('players','GET')]);
  const sig=JSON.stringify(data);
  if(sig!==boardSig){
   boardSig=sig;
   playersCache=data[1]||{};
   await renderLiveBoard();
   if($('lbModal').classList.contains('open')&&lbMode==='board')await render();
  }
 }catch(_){}
 boardBusy=false;
}
setInterval(autoRefreshBoard,15000);
document.addEventListener('visibilitychange',autoRefreshBoard);
window.__hanaRefreshBoard=renderLiveBoard;
syncSessionUI();
renderLiveBoard();
})();
