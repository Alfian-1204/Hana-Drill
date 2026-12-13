/* Ganti emoji antarmuka jadi Font Awesome saat tampil. Emoji karakter tidak disentuh. */
(function(){
'use strict';
const MAP={'🌸':'spa','✿':'spa','💡':'lightbulb','✨':'wand-magic-sparkles','💬':'comment','🗑':'trash','✓':'check','✅':'circle-check','⭐':'star','🔊':'volume-high','🏷':'tag','📖':'book-open','✕':'xmark','🎯':'bullseye','⚠':'triangle-exclamation','⚙':'gear','🔁':'repeat','🔄':'rotate','🎬':'clapperboard','📝':'pen-to-square','🔒':'lock','🔐':'lock','🔑':'key','🏆':'trophy','👑':'crown','🧩':'puzzle-piece','⛩':'torii-gate','🎧':'headphones','🔥':'fire','📐':'ruler-combined','⏳':'hourglass-half','📚':'book','📓':'book','🎁':'gift','✏':'pencil','✍':'pen','👤':'user','🌙':'moon','☀':'sun','🗓':'calendar-days','📅':'calendar','📆':'calendar','▶':'play','⏹':'stop','🎵':'music','📤':'share-from-square','🎲':'dice','🔎':'magnifying-glass','🔍':'magnifying-glass','🔘':'circle-dot','🎉':'champagne-glasses','🌱':'seedling','🌿':'leaf','🍃':'leaf','⌨':'keyboard','🔢':'list-ol','💾':'floppy-disk','📍':'location-dot','📌':'thumbtack','🥇':'medal','🥈':'medal','🥉':'medal','🚪':'door-open','📜':'scroll','🧠':'brain','💌':'envelope','❤':'heart','💖':'heart','💕':'heart','🎮':'gamepad'};
const MEDAL={'🥇':'#e0a800','🥈':'#98a2b3','🥉':'#b87333'};
const RE=new RegExp('('+Object.keys(MAP).join('|')+')\uFE0F?','gu');
const SKIP='script,style,textarea,input,select,option,title,#mascotAvatar,.ico-em,.uico,.pin-avatar,.set-session-av,#profCurAvatar,#pinTargetIcon,.hist-av';
/* Phoenix = emoji gabungan 🐦+ZWJ+🔥. HP lama tidak punya gambarnya, jadi dipakai 🦅 sebagai pengganti tampilan (data akun tidak diubah). */
const PHX='\uD83D\uDC26\u200D\uD83D\uDD25',PHX_FB='\uD83E\uDD85';
const phxOK=(function(){try{const c=document.createElement('canvas').getContext('2d');c.font='32px sans-serif';const w=function(t){return c.measureText(t).width};const a=w(PHX),b=w('\uD83D\uDC26');return !(b>0)||a<b*1.5}catch(_){return true}})();
function swap(node){
 const el=node.parentElement;let text=node.nodeValue;
 if(!el||el.namespaceURI!=='http://www.w3.org/1999/xhtml')return;
 if(!phxOK&&text.indexOf(PHX)>=0&&!el.closest('script,style,textarea,input,select,option,title')){node.nodeValue=text=text.split(PHX).join(PHX_FB)}
 if(el.closest(SKIP))return;
 // 🌸 yang berdiri sendirian dianggap ikon karakter user
 if(el.textContent.trim()==='🌸')return;
 RE.lastIndex=0;
 if(!RE.test(text))return;
 const frag=document.createDocumentFragment();
 let last=0,m,hit=false;
 RE.lastIndex=0;
 while((m=RE.exec(text))){
  const s0=m.index,e0=s0+m[0].length;
  // bagian dari emoji gabungan (ZWJ), misalnya 🐦‍🔥: jangan diganti
  if(text[s0-1]==='\u200D'||text[e0]==='\u200D')continue;
  if(s0>last)frag.append(text.slice(last,s0));
  const icon=document.createElement('i');
  icon.className='fa-solid fa-'+MAP[m[1]];
  if(MEDAL[m[1]])icon.style.color=MEDAL[m[1]];
  frag.append(icon);
  last=e0;hit=true;
 }
 if(!hit)return;
 if(last<text.length)frag.append(text.slice(last));
 node.replaceWith(frag);
}
function scan(root){
 if(root.nodeType===3)return swap(root);
 if(root.nodeType!==1)return;
 const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),list=[];
 while(w.nextNode())list.push(w.currentNode);
 list.forEach(swap);
}
scan(document.body);
new MutationObserver(ms=>ms.forEach(m=>m.type==='characterData'?swap(m.target):m.addedNodes.forEach(scan)))
 .observe(document.body,{childList:true,subtree:true,characterData:true});
})();
