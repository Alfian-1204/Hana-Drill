/* Ganti emoji antarmuka jadi Font Awesome saat tampil. Emoji karakter tidak disentuh. */
(function(){
'use strict';
const MAP={'🌸':'spa','✿':'spa','💡':'lightbulb','✨':'wand-magic-sparkles','💬':'comment','🗑':'trash','✓':'check','✅':'circle-check','⭐':'star','🔊':'volume-high','🏷':'tag','📖':'book-open','✕':'xmark','🎯':'bullseye','⚠':'triangle-exclamation','⚙':'gear','🔁':'repeat','🔄':'rotate','🎬':'clapperboard','📝':'pen-to-square','🔒':'lock','🔐':'lock','🔑':'key','🏆':'trophy','👑':'crown','🧩':'puzzle-piece','⛩':'torii-gate','🎧':'headphones','🔥':'fire','📐':'ruler-combined','⏳':'hourglass-half','📚':'book','📓':'book','🎁':'gift','✏':'pencil','✍':'pen','👤':'user','🌙':'moon','☀':'sun','🗓':'calendar-days','📅':'calendar','📆':'calendar','▶':'play','⏹':'stop','🎵':'music','📤':'share-from-square','🎲':'dice','🔎':'magnifying-glass','🔍':'magnifying-glass','🔘':'circle-dot','🎉':'champagne-glasses','🌱':'seedling','🌿':'leaf','🍃':'leaf','⌨':'keyboard','🔢':'list-ol','💾':'floppy-disk','📍':'location-dot','📌':'thumbtack','🥇':'medal','🥈':'medal','🥉':'medal','🚪':'door-open','📜':'scroll','🧠':'brain','💌':'envelope','❤':'heart','💖':'heart','💕':'heart','🎮':'gamepad'};
const MEDAL={'🥇':'#e0a800','🥈':'#98a2b3','🥉':'#b87333'};
const RE=new RegExp('('+Object.keys(MAP).join('|')+')\uFE0F?','gu');
const SKIP='script,style,textarea,input,select,option,title,#mascotAvatar';
function swap(node){
 const el=node.parentElement,text=node.nodeValue;
 if(!el||el.closest(SKIP)||el.namespaceURI!=='http://www.w3.org/1999/xhtml')return;
 // 🌸 yang berdiri sendirian dianggap ikon karakter user
 if(el.textContent.trim()==='🌸')return;
 RE.lastIndex=0;
 if(!RE.test(text))return;
 const frag=document.createDocumentFragment();
 text.split(RE).forEach((part,i)=>{
  if(!part)return;
  if(i%2===0){frag.append(part);return}
  const icon=document.createElement('i');
  icon.className='fa-solid fa-'+MAP[part];
  if(MEDAL[part])icon.style.color=MEDAL[part];
  frag.append(icon);
 });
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
