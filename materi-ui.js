/* Hana Drill — materi-ui.js (Kawaii Japanese Card Edition + Kaiwa Bubble Chat)
   Navigasi 2 tingkat: Daftar Materi (Kartu + Search + Pagination) -> Detail Materi. */
(function(){
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));
const reEsc = s => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const norm = s => String(s == null ? '' : s).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

const PER_PAGE = 4;

let currentLessonNum = 1;
let currentTopics = [];
let activeTopicIndex = null;

let rdQuery = '';
let rdScope = 'all';
let rdPage = 1;
let rdPages = 1;

let kwShowRom = true;
let kwShowId = true;
let kwSayToken = 0;

let readerHistoryDepth = 0;
let handlingPopState = false;
let hasDetailStateInStack = false;

const JP_NUMS = ['一','二','三','四','五','六','七','八','九','十','十一','十二'];
const KW_CIRCLED = ['①','②','③','④','⑤','⑥','⑦','⑧','⑨','⑩','⑪','⑫','⑬','⑭','⑮','⑯','⑰','⑱','⑲','⑳'];

const LESSON_COLORS = {
  1: '#ed78a8',
  2: '#8b7cf0',
  3: '#46b88e',
  4: '#f2a24b',
  5: '#4ea8de',
  6: '#e8645f',
  7: '#8cc152',
  8: '#2fb5b0',
  9: '#c76fd6',
  10: '#e7c04a',
  11: '#6f86e8',
  12: '#ee8aa0'
};

function lessonColor(n){
  return LESSON_COLORS[n] || '#cf6fb8';
}

const SCOPES = [
  { id: 'all', label: 'Semua' },
  { id: 'kotoba', label: '🌸 Kosakata' },
  { id: 'pola', label: '🧩 Pola' },
  { id: 'kaiwa', label: '💬 Kaiwa' }
];

const HIT_LABEL = {
  judul: 'Judul',
  pola: 'Pola',
  fokus: 'Fokus',
  situasi: 'Situasi',
  kotoba: 'Kotoba',
  contoh: 'Contoh',
  kaiwa: 'Kaiwa',
  ringkasan: 'Ringkasan',
  catatan: 'Catatan'
};

function isKotobaTopic(t){
  return !!(t && (t.isKotobaCard === true || t.kind === 'kotoba'));
}

function cleanTitle(rawTitle, idx){
  return String(rawTitle || ('Materi ' + (idx + 1)))
    .replace(/^materi\s*\d+\s*[·:\-–—]\s*/i, '')
    .trim();
}

function getShortTag(topic){
  if(topic.subtitle){
    return String(topic.subtitle).replace(/^はじめまして\s*[—\-–]\s*/i, '').trim();
  }

  const pats = (Array.isArray(topic.sections) ? topic.sections : [])
    .map(s => s && s.bunpou && s.bunpou.pattern)
    .filter(Boolean);

  if(pats.length) return pats[0];
  return 'Pola kalimat & kaiwa';
}

function speakJP(text, rate, onDone){
  const done = typeof onDone === 'function' ? onDone : function(){};

  try{
    if(!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)){
      done();
      return;
    }

    speechSynthesis.cancel();

    const clean = String(text || '').replace(/[～〜~＿_]/g, '').split('／')[0].trim();

    if(!clean){
      done();
      return;
    }

    const u = new SpeechSynthesisUtterance(clean);
    u.lang = 'ja-JP';
    u.rate = rate || 0.88;
    u.onend = done;
    u.onerror = done;

    const voices = speechSynthesis.getVoices ? (speechSynthesis.getVoices() || []) : [];
    const jpVoice = voices.find(v => /^ja([-_]|$)/i.test(v.lang));

    if(jpVoice) u.voice = jpVoice;

    speechSynthesis.speak(u);
  }catch(_){
    done();
  }
}

/* ---------- AUDIO: AMBIL TEKS TERBARU DARI TAMPILAN ---------- */

function getCurrentJapaneseText(button){
  if(!button) return '';

  const bubble = button.closest('.kw-bub');

  if(bubble){
    const jp = bubble.querySelector('.kw-jp');

    if(jp && jp.textContent.trim()){
      return jp.textContent.trim();
    }
  }

  const row = button.closest('.rd-tbl tbody tr');

  if(row){
    const japaneseCell = row.querySelector('td:nth-child(2)');

    if(japaneseCell && japaneseCell.textContent.trim()){
      return japaneseCell.textContent.trim();
    }
  }

  const bunpou = button.closest('.rd-bunpou');

  if(bunpou){
    const example = bunpou.querySelector('.hana-example .rd-ex > b');

    if(example && example.textContent.trim()){
      return example.textContent.trim();
    }
  }

  return button.getAttribute('data-say') || '';
}

function goScreen(id){
  if(typeof window.show === 'function'){
    window.show(id);
  }

  const sec = $(id);

  if(sec && !sec.classList.contains('active')){
    document.querySelectorAll('.screen').forEach(x => x.classList.remove('active'));
    sec.classList.add('active');
  }
}

function syncReaderHistory(level, lessonNum, topicIdx){
  if(handlingPopState) return;
  try{
    const stateObj = { hanaReader: true, level, lessonNum, topicIdx };
    if(level === 'list'){
      if(readerHistoryDepth === 0){
        history.pushState(stateObj, '', window.location.href);
        readerHistoryDepth = 1;
      }else{
        history.replaceState(stateObj, '', window.location.href);
      }
      hasDetailStateInStack = false;
    }else if(level === 'detail'){
      if(!hasDetailStateInStack){
        history.pushState(stateObj, '', window.location.href);
        readerHistoryDepth++;
        hasDetailStateInStack = true;
      }else{
        history.replaceState(stateObj, '', window.location.href);
      }
    }
  }catch(_){}
}

window.addEventListener('popstate', () => {
  const sec = $('reader');
  const isReaderActive = !!(sec && sec.classList.contains('active'));
  if(!isReaderActive) return;

  if(readerHistoryDepth > 0){
    readerHistoryDepth--;
  }

  handlingPopState = true;
  try{
    speechSynthesis.cancel();
  }catch(_){}

  if(activeTopicIndex !== null){
    hasDetailStateInStack = false;
    renderTopicList();
    try{
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }catch(_){}
  }else{
    hasDetailStateInStack = false;
    readerHistoryDepth = 0;
    stopReaderTwoWaySync();
    goScreen('lesson');
  }

  handlingPopState = false;
});

function ensureReaderScreen(){
  let sec = $('reader');

  if(!sec){
    const app = document.querySelector('.app');
    if(!app) return null;

    sec = document.createElement('section');
    sec.id = 'reader';
    sec.className = 'screen';

    const fab = $('hanaFab');

    if(fab) app.insertBefore(sec, fab);
    else app.appendChild(sec);
  }

  if(!$('readerListView') || !$('readerDetailView') || !$('readerBack')){
    sec.innerHTML =
      '<div class="backline">' +
        '<button type="button" class="back" id="readerBack">← Kembali</button>' +
        '<div><h1 class="stitle" id="readerTitle">📖 Daftar Materi</h1><p class="sub" id="readerSub"></p></div>' +
      '</div>' +
      '<div id="readerListView"></div>' +
      '<div id="readerDetailView"></div>' +
      '<div class="reader-cta-wrap"><button type="button" class="primary" id="readerToDrill">📝 Latihan Soal Materi Lesson Ini →</button></div>';
  }

  $('readerBack').onclick = () => {
    try{ speechSynthesis.cancel(); }catch(_){}

    if(readerHistoryDepth > 0){
      history.back();
      return;
    }

    if(activeTopicIndex !== null){
      hasDetailStateInStack = false;
      renderTopicList();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }else{
      stopReaderTwoWaySync();
      goScreen('lesson');
    }
  };

  $('readerToDrill').onclick = () => {
    try{ speechSynthesis.cancel(); }catch(_){}

    hasDetailStateInStack = false;
    readerHistoryDepth = 0;
    stopReaderTwoWaySync();
    goScreen('lesson');

    if(typeof window.choose === 'function'){
      window.choose('materi');
    }
  };

  return sec;
}

function ensureLessonCardBtn(){
  const exams = document.querySelector('#lesson .exams');
  if(!exams) return;

  let btn = $('bacaMateriBtn');

  if(!btn){
    btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'exam reader-card';
    btn.id = 'bacaMateriBtn';

    btn.innerHTML =
      '<div class="ico">📖</div>' +
      '<h3>Baca Materi</h3>' +
      '<p>Lihat ringkasan pola kalimat, kaiwa, dan kotoba inti per materi.</p>' +
      '<div class="foot" id="bacaMateriFoot">Daftar materi</div>';
  }

  if(exams.firstElementChild !== btn){
    exams.insertBefore(btn, exams.firstElementChild);
  }

  btn.onclick = () => openReader(typeof lesson === 'number' ? lesson : 1);
}

/* ---------- JUDUL HASIL EDIT DI DAFTAR MATERI ---------- */
/* kunci, hash, dan cek sig harus sama dengan materi-editor.js */
const EDIT_V2_LOCAL = 'hana_drill_reader_edits_v2_';

function editHash(s){
  let h = 5381;
  for(let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return String(h);
}

function readEdit(lessonNum, idx){
  try{
    return JSON.parse(localStorage.getItem(EDIT_V2_LOCAL + lessonNum + '_' + idx) || 'null');
  }catch(_){
    return null;
  }
}

function listTitle(t){
  const idx = currentTopics.indexOf(t);
  const d = readEdit(currentLessonNum, idx);
  if(d && d.title && d.title.trim() && d.sig === editHash(JSON.stringify(t))) return d.title;
  return t.title;
}

/* ambil editan dari Firebase (mis. diedit di HP lain), lalu segarkan daftar */
function syncListTitles(){
  const lessonNum = currentLessonNum;
  const topics = currentTopics;

  Promise.all(topics.map(async (t, idx) => {
    try{
      const d = await fbReaderRequest('readerEdits/L' + lessonNum + '_M' + idx + '_v2', 'GET');
      const old = readEdit(lessonNum, idx);
      if(!d || (old && old.updatedAt >= d.updatedAt)) return false;
      localStorage.setItem(EDIT_V2_LOCAL + lessonNum + '_' + idx, JSON.stringify(d));
      return true;
    }catch(_){
      return false;
    }
  })).then(changed => {
    if(changed.includes(true) && currentLessonNum === lessonNum && activeTopicIndex === null){
      updateList();
    }
  });
}

/* ---------- SEARCH ---------- */

function buildEntries(t){
  const E = [];

  const add = (cat, label, parts) => {
    const text = parts.filter(x => x != null && String(x).trim() !== '').join(' · ');
    if(text) E.push({ cat, label, text, n: norm(text) });
  };

  add('umum', 'judul', [listTitle(t)]);
  add('pola', 'pola', [t.subtitle]);
  add('umum', 'fokus', [t.focus]);
  add('umum', 'situasi', [t.situation]);

  (Array.isArray(t.coreKotoba) ? t.coreKotoba : []).forEach(r => {
    add('kotoba', 'kotoba', Array.isArray(r) ? r.slice(1) : [r]);
  });

  (Array.isArray(t.sections) ? t.sections : []).forEach(sec => {
    if(!sec) return;

    if(sec.code) add('kotoba', 'judul', [sec.code]);

    (Array.isArray(sec.kotoba) ? sec.kotoba : []).forEach(r => {
      add('kotoba', 'kotoba', Array.isArray(r) ? r : [r]);
    });

    const b = sec.bunpou;

    if(b){
      add('pola', 'pola', [b.pattern, b.desc]);
      add('pola', 'contoh', [b.exampleJp, b.exampleId]);

      (Array.isArray(b.breakdown) ? b.breakdown : []).forEach(x => {
        add('pola', 'pola', [x]);
      });
    }
  });

  (Array.isArray(t.kaiwa) ? t.kaiwa : []).forEach(k => {
    if(k) add('kaiwa', 'kaiwa', [k.jp, k.romaji, k.id]);
  });

  (Array.isArray(t.summaryTable) ? t.summaryTable : []).forEach(r => {
    add('pola', 'ringkasan', Array.isArray(r) ? r : [r]);
  });

  (Array.isArray(t.notes) ? t.notes : []).forEach(n => {
    add('umum', 'catatan', [n]);
  });

  (Array.isArray(t.takeaways) ? t.takeaways : []).forEach(n => {
    add('umum', 'catatan', [n]);
  });

  return E;
}

function matchTopic(t, tokens){
  let pool = buildEntries(t);

  if(rdScope !== 'all'){
    pool = pool.filter(e => e.cat === rdScope);
  }

  if(!pool.length) return null;

  const joined = pool.map(e => e.n).join(' | ');

  if(!tokens.every(k => joined.includes(k))) return null;

  return pool.find(e => tokens.every(k => e.n.includes(k)))
      || pool.find(e => e.n.includes(tokens[0]))
      || pool[0];
}

function filterTopics(){
  const all = currentTopics.map((t, idx) => ({ t, idx, hit: null }));
  const q = rdQuery.trim();

  let list = all;

  if(q){
    const tokens = norm(q).split(/\s+/).filter(Boolean);

    if(tokens.length){
      list = [];

      all.forEach(it => {
        const hit = matchTopic(it.t, tokens);

        if(hit){
          it.hit = hit;
          list.push(it);
        }
      });
    }
  }

  return list.sort((a, b) => {
    const ka = isKotobaTopic(a.t) ? 0 : 1;
    const kb = isKotobaTopic(b.t) ? 0 : 1;
    if(ka !== kb) return ka - kb;
    return a.idx - b.idx;
  });
}

function hl(text, q){
  const toks = q.trim().split(/\s+/).filter(Boolean).map(reEsc);

  if(!toks.length) return esc(text);

  const rx = new RegExp('(' + toks.join('|') + ')', 'gi');

  return String(text).split(rx).map((p, i) =>
    i % 2 ? '<mark>' + esc(p) + '</mark>' : esc(p)
  ).join('');
}

function snippet(text, q){
  const t = String(text);
  const tok = q.trim().split(/\s+/)[0] || '';
  const i = tok ? t.toLowerCase().indexOf(tok.toLowerCase()) : -1;

  let s = t;

  if(i > 28) s = '…' + t.slice(i - 20);
  if(s.length > 90) s = s.slice(0, 90) + '…';

  return hl(s, q);
}

/* ---------- RENDER KARTU ---------- */

function cardHtml(item, i){
  const { t, idx, hit } = item;
  const isKotoba = isKotobaTopic(t);
  const titleClean = cleanTitle(listTitle(t), idx);
  const kanji = isKotoba ? '語' : (JP_NUMS[idx] || (idx + 1));
  const shortTag = getShortTag(t);
  const secKotobaTotal = (Array.isArray(t.sections) ? t.sections : [])
    .reduce((sum, s) => sum + (Array.isArray(s && s.kotoba) ? s.kotoba.length : 0), 0);
  const kotobaTotal = isKotoba
    ? (secKotobaTotal || (Array.isArray(t.coreKotoba) ? t.coreKotoba.length : 0))
    : (Array.isArray(t.coreKotoba) ? t.coreKotoba.length : 0);
  const secTotal = Array.isArray(t.sections) ? t.sections.length : 0;
  const kaiwaTotal = Array.isArray(t.kaiwa) ? t.kaiwa.length : 0;
  const q = rdQuery.trim();

  const foot = (secTotal || kaiwaTotal)
    ? '<div class="rd-card-foot">' +
        (secTotal ? '<span>' + (isKotoba ? '🎬 ' : '🧩 ') + secTotal + (isKotoba ? ' materi video' : ' bagian') + '</span>' : '') +
        (kaiwaTotal ? '<span>💬 ' + kaiwaTotal + ' kalimat kaiwa</span>' : '') +
      '</div>'
    : '';

  const hitHtml = (hit && q)
    ? '<div class="rd-hit">🔎 <b>' + esc(HIT_LABEL[hit.label] || hit.label) + '</b>' + snippet(hit.text, q) + '</div>'
    : '';

  return (
    '<button type="button" class="rd-topic-card' + (isKotoba ? ' rd-kotoba-hero-card' : '') + '" data-open-idx="' + idx + '" style="--d:' + (i * 0.05) + 's">' +
      '<span class="rd-kanji-wm" aria-hidden="true">' + esc(kanji) + '</span>' +
      '<div class="rd-card-body">' +
        '<div class="rd-card-top">' +
          '<span class="rd-tnum">' + (isKotoba ? '🌸 ことばリスト · DAFTAR KOSAKATA' : ('第' + esc(kanji) + '話 · MATERI ' + (idx + 1))) + '</span>' +
          (kotobaTotal ? '<span class="rd-kcount">' + (isKotoba ? '✨ ' : '🌸 ') + kotobaTotal + ' kata</span>' : '') +
        '</div>' +
        '<div class="rd-ttitle">' + esc(titleClean) + '</div>' +
        '<div class="rd-tchip">' + esc(shortTag) + '</div>' +
        hitHtml +
        foot +
      '</div>' +
    '</button>'
  );
}

function pagerHtml(total){
  if(rdPages <= 1) return '';

  const nums = [];

  for(let p = 1; p <= rdPages; p++){
    nums.push(
      '<button type="button" class="rd-pg-num' + (p === rdPage ? ' on' : '') + '" data-rd-pg="' + p + '" aria-label="Halaman ' + p + '">' +
        esc(JP_NUMS[p - 1] || p) +
      '</button>'
    );
  }

  const from = (rdPage - 1) * PER_PAGE + 1;
  const to = Math.min(total, rdPage * PER_PAGE);

  return (
    '<nav class="rd-pager" aria-label="Halaman materi">' +
      '<button type="button" class="rd-pg-nav" data-rd-pg="prev"' + (rdPage <= 1 ? ' disabled' : '') + '>‹ 前へ</button>' +
      '<div class="rd-pg-nums">' + nums.join('') + '</div>' +
      '<button type="button" class="rd-pg-nav" data-rd-pg="next"' + (rdPage >= rdPages ? ' disabled' : '') + '>次へ ›</button>' +
    '</nav>' +
    '<div class="rd-pg-cap">⛩️ 第' + esc(JP_NUMS[rdPage - 1] || rdPage) + '頁 · ' + from + '–' + to + ' dari ' + total + ' materi</div>'
  );
}

function syncSearchUi(){
  const clr = $('rdClear');

  if(clr) clr.classList.toggle('hidden', !rdQuery);

  document.querySelectorAll('#readerListView [data-rd-scope]').forEach(b => {
    b.classList.toggle('on', b.getAttribute('data-rd-scope') === rdScope);
  });
}

function updateList(){
  const box = $('rdResults');
  if(!box) return;

  const items = filterTopics();
  const total = items.length;

  rdPages = Math.max(1, Math.ceil(total / PER_PAGE));

  if(rdPage > rdPages) rdPage = rdPages;
  if(rdPage < 1) rdPage = 1;

  const q = rdQuery.trim();
  const info = $('rdInfo');

  if(info){
    info.innerHTML = q
      ? (total
          ? '🔎 <b>' + total + '</b> materi cocok dengan “' + esc(q) + '”'
          : '')
      : '';
  }

  if(!total){
    box.innerHTML =
      '<div class="rd-empty">🍃 Belum ada materi yang cocok dengan “' + esc(q) + '”.<br>' +
      '<small>Coba kata lain (kana / romaji / arti) atau ganti kategori.</small><br>' +
      '<button type="button" class="rd-reset" data-rd-reset>Hapus pencarian</button></div>';

    syncSearchUi();
    return;
  }

  const slice = items.slice((rdPage - 1) * PER_PAGE, rdPage * PER_PAGE);

  box.innerHTML =
    '<div class="rd-topic-list">' + slice.map((it, i) => cardHtml(it, i)).join('') + '</div>' +
    pagerHtml(total);

  syncSearchUi();
}

function renderTopicList(){
  activeTopicIndex = null;
  stopReaderTwoWaySync();

  const listView = $('readerListView');
  const detailView = $('readerDetailView');

  if(!listView || !detailView) return;

  listView.style.setProperty('--rd-base', lessonColor(currentLessonNum));

  $('readerBack').textContent = '← Lesson ' + currentLessonNum;
  $('readerTitle').textContent = '⛩️ Daftar Materi · Lesson ' + currentLessonNum;

  detailView.style.display = 'none';
  detailView.innerHTML = '';
  listView.style.display = '';

  if(!Array.isArray(currentTopics) || !currentTopics.length){
    $('readerSub').textContent = 'Belum ada materi untuk lesson ini.';
    listView.innerHTML =
      '<div class="rd-empty">🌸 Materi Lesson ' + currentLessonNum + ' sedang disiapkan.</div>';
    return;
  }

  $('readerSub').textContent = currentTopics.length + ' kartu materi · Ketuk kartu untuk belajar';

  listView.innerHTML =
    '<div class="rd-search" id="rdTop">' +
      '<div class="rd-sbox">' +
        '<span class="rd-sico" aria-hidden="true">🔍</span>' +
        '<input type="search" id="rdSearch" class="rd-sinput" placeholder="Cari kosakata, pola, atau kaiwa…" ' +
          'autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" value="' + esc(rdQuery) + '">' +
        '<button type="button" class="rd-sclear hidden" id="rdClear" data-rd-clear aria-label="Hapus pencarian">✕</button>' +
      '</div>' +
      '<div class="rd-scopes">' +
        SCOPES.map(s => '<button type="button" class="rd-scope" data-rd-scope="' + s.id + '">' + s.label + '</button>').join('') +
      '</div>' +
      '<div class="rd-sinfo" id="rdInfo"></div>' +
    '</div>' +
    '<div id="rdResults"></div>';

  listView.oninput = e => {
    if(e.target && e.target.id === 'rdSearch'){
      rdQuery = e.target.value;
      rdPage = 1;
      updateList();
    }
  };

  listView.onclick = e => {
    const t = e.target;

    if(t.closest('[data-rd-clear]')){
      rdQuery = '';
      rdPage = 1;

      const inp = $('rdSearch');

      if(inp){
        inp.value = '';
        inp.focus();
      }

      updateList();
      return;
    }

    if(t.closest('[data-rd-reset]')){
      rdQuery = '';
      rdScope = 'all';
      rdPage = 1;

      const inp = $('rdSearch');
      if(inp) inp.value = '';

      updateList();
      return;
    }

    const sc = t.closest('[data-rd-scope]');

    if(sc){
      rdScope = sc.getAttribute('data-rd-scope') || 'all';
      rdPage = 1;
      updateList();
      return;
    }

    const pg = t.closest('[data-rd-pg]');

    if(pg){
      if(pg.disabled) return;

      const v = pg.getAttribute('data-rd-pg');

      if(v === 'prev') rdPage = Math.max(1, rdPage - 1);
      else if(v === 'next') rdPage = Math.min(rdPages, rdPage + 1);
      else rdPage = Number(v) || 1;

      updateList();

      const top = $('rdTop');
      if(top) top.scrollIntoView({ behavior: 'smooth', block: 'start' });

      return;
    }

    const card = t.closest('[data-open-idx]');
    if(!card) return;

    const idx = Number(card.getAttribute('data-open-idx'));

    if(!Number.isNaN(idx)) openTopicDetail(idx);
  };

  updateList();
}

/* ---------- KAIWA: BUBBLE CHAT ---------- */

function kaiwaChatHtml(topic){
  const list = (Array.isArray(topic.kaiwa) ? topic.kaiwa : []).filter(Boolean);

  if(!list.length) return '';

  const rows = list.map((k, i) => {
    const isB = k.side === 'b' || (!k.side && i % 2 === 1);
    const label = k.speaker || (isB ? 'Pembicara B' : 'Pembicara A');
    const avatar = isB ? '👩' : '🧑';
    const no = KW_CIRCLED[i] || String(i + 1);

    return (
      '<div class="kw-row ' + (isB ? 'b' : 'a') + '" style="--d:' + (i * 0.12).toFixed(2) + 's">' +
        '<div class="kw-av" aria-hidden="true">' + avatar + '</div>' +
        '<div class="kw-bub">' +
          '<div class="kw-who">' + esc(label) + '</div>' +
          '<div class="kw-jp">' + esc(k.jp) + '</div>' +
          (k.romaji ? '<div class="kw-rom">' + esc(k.romaji) + '</div>' : '') +
          (k.id ? '<div class="kw-id">' + esc(k.id) + '</div>' : '') +
          '<div class="kw-foot">' +
            '<span class="kw-no">' + esc(no) + '</span>' +
            '<button type="button" class="kw-say" data-say="' + esc(k.jp) + '" aria-label="Putar suara">' +
              '<span class="kw-say-ico">🔊</span>' +
              '<span class="kw-wave" aria-hidden="true"><i></i><i></i><i></i></span>' +
            '</button>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }).join('');

  const cls = (kwShowRom ? '' : ' hide-rom') + (kwShowId ? '' : ' hide-id');

  return (
    '<div class="kw-tools">' +
      '<button type="button" class="kw-tgl' + (kwShowRom ? ' on' : '') + '" data-kw-toggle="rom">Romaji</button>' +
      '<button type="button" class="kw-tgl' + (kwShowId ? ' on' : '') + '" data-kw-toggle="id">Arti</button>' +
      '<span class="kw-tip">Disembunyikan? Ketuk bubble untuk mengintip.</span>' +
    '</div>' +
    '<div class="kw-chat' + cls + '">' +
      '<div class="kw-date"><span>⛩️ 会話 · ' + list.length + ' pesan</span></div>' +
      rows +
      '<div class="kw-end"><span>✿ 終わり ✿</span></div>' +
    '</div>'
  );
}

/* ---------- EDITOR KONTEN MATERI + SINKRONISASI 2 ARAH FIREBASE ---------- */

const EDIT_STORAGE_PREFIX = 'hana_drill_reader_edits_v1_';
const FB_DB_URL = 'https://hana-drill-default-rtdb.asia-southeast1.firebasedatabase.app';
let readerEditMode = false;
let readerSyncTimer = null;

function getActiveSessionUser(){
  try{
    const raw = sessionStorage.getItem('hana_auth_v7') || localStorage.getItem('hana_auth_v7') || 'null';
    const auth = JSON.parse(raw);
    if(auth && typeof auth === 'object') return auth;
  }catch(_){}
  return null;
}

function canEditReaderContent(){
  const auth = getActiveSessionUser();
  if(!auth) return false;
  const k = String(auth.key || auth.id || '').trim().toLowerCase();
  const n = String(auth.name || '').trim().toLowerCase();
  return k === 'alfian' || n === 'alfian';
}

function readerEditKeyName(){
  return 'L' + currentLessonNum + '_M' + activeTopicIndex;
}

function readerEditStorageKey(){
  return EDIT_STORAGE_PREFIX + currentLessonNum + '_' + activeTopicIndex;
}

async function fbReaderRequest(path, method, body){
  const ctrl = new AbortController();
  const tid = setTimeout(() => ctrl.abort(), 9000);
  try{
    const res = await fetch(FB_DB_URL + '/' + path + '.json', {
      method: method || 'GET',
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: ctrl.signal
    });
    if(!res.ok) throw new Error('HTTP ' + res.status);
    return await res.json();
  }finally{
    clearTimeout(tid);
  }
}

function extractValuesMap(raw){
  if(!raw || typeof raw !== 'object') return {};
  if(raw.values && typeof raw.values === 'object') return raw.values;
  const clean = {};
  Object.keys(raw).forEach(k => {
    if(k !== 'updatedAt' && k !== 'updatedBy'){
      clean[k] = raw[k];
    }
  });
  return clean;
}

function applyValuesToDom(valuesMap, opts){
  const detail = $('readerDetailView');
  if(!detail) return;
  const map = valuesMap || {};

  detail.querySelectorAll('[data-hana-edit-key]').forEach(el => {
    const key = el.getAttribute('data-hana-edit-key');
    if(Object.prototype.hasOwnProperty.call(map, key)){
      if(!(opts && opts.skipFocused && document.activeElement === el)){
        el.textContent = map[key];
      }
    }
  });
}

async function pullRemoteReaderEdits(opts){
  if(activeTopicIndex === null || activeTopicIndex === undefined) return;
  const keyName = readerEditKeyName();
  try{
    const remote = await fbReaderRequest('readerEdits/' + keyName, 'GET');
    if(!remote || typeof remote !== 'object') return;

    const values = extractValuesMap(remote);
    try{
      localStorage.setItem(readerEditStorageKey(), JSON.stringify(values));
    }catch(_){}

    applyValuesToDom(values, opts);

    const detail = $('readerDetailView');
    const info = detail && detail.querySelector('.hana-edit-info');
    if(info && !readerEditMode && remote.updatedAt && canEditReaderContent()){
      const dt = new Date(remote.updatedAt);
      const jam = dt.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
      info.textContent = '🔄 Sinkron 2 arah aktif · ' + jam;
    }
  }catch(_){}
}

function startReaderTwoWaySync(){
  stopReaderTwoWaySync();
  readerSyncTimer = setInterval(() => {
    const sec = $('reader');
    const isVisible = sec && sec.classList.contains('active') && activeTopicIndex !== null;
    if(isVisible && !readerEditMode && document.visibilityState !== 'hidden'){
      pullRemoteReaderEdits({ skipFocused: true });
    }
  }, 4500);
}

function stopReaderTwoWaySync(){
  if(readerSyncTimer){
    clearInterval(readerSyncTimer);
    readerSyncTimer = null;
  }
}

document.addEventListener('visibilitychange', () => {
  if(document.visibilityState === 'visible'){
    const sec = $('reader');
    if(sec && sec.classList.contains('active') && activeTopicIndex !== null && !readerEditMode){
      pullRemoteReaderEdits({ skipFocused: true });
    }
  }
});

function decorateReaderText(){
  const detail = $('readerDetailView');
  if(!detail) return;

  const walker = document.createTreeWalker(detail, NodeFilter.SHOW_TEXT, {
    acceptNode(node){
      if(!node.nodeValue || !node.nodeValue.trim()){
        return NodeFilter.FILTER_REJECT;
      }

      const parent = node.parentElement;

      if(!parent || parent.closest('.hana-edit-toolbar')){
        return NodeFilter.FILTER_REJECT;
      }

      if(parent.closest('.rd-mini-say,.kw-say,.rd-say')){
        return NodeFilter.FILTER_REJECT;
      }

      if(parent.closest('script,style')){
        return NodeFilter.FILTER_REJECT;
      }

      if(parent.hasAttribute('data-hana-edit-key')){
        return NodeFilter.FILTER_REJECT;
      }

      return NodeFilter.FILTER_ACCEPT;
    }
  });

  const nodes = [];

  while(walker.nextNode()){
    nodes.push(walker.currentNode);
  }

  nodes.forEach((node, index) => {
    const span = document.createElement('span');

    span.className = 'hana-editable';
    span.setAttribute('data-hana-edit-key', String(index));
    span.textContent = node.nodeValue;

    node.parentNode.replaceChild(span, node);
  });

  try{
    const saved = JSON.parse(
      localStorage.getItem(readerEditStorageKey()) || '{}'
    );
    applyValuesToDom(saved);
  }catch(err){
    console.warn(
      'Hana Drill: perubahan materi lokal tidak dapat dibaca.',
      err
    );
  }

  pullRemoteReaderEdits();
  startReaderTwoWaySync();
}

function setReaderEditMode(enabled){
  const detail = $('readerDetailView');
  if(!detail) return;

  const allowed = canEditReaderContent();
  readerEditMode = Boolean(enabled && allowed);

  detail.classList.toggle('hana-edit-mode', readerEditMode);

  detail.querySelectorAll('[data-hana-edit-key]').forEach(el => {
    el.setAttribute(
      'contenteditable',
      readerEditMode ? 'true' : 'false'
    );
    el.setAttribute('spellcheck', 'false');
  });

  const editBtn = detail.querySelector('[data-hana-edit-start]');
  const saveBtn = detail.querySelector('[data-hana-edit-save]');
  const cancelBtn = detail.querySelector('[data-hana-edit-cancel]');
  const info = detail.querySelector('.hana-edit-info');

  if(editBtn){
    editBtn.disabled = !allowed;
    editBtn.style.opacity = readerEditMode ? '0.55' : '1';
  }
  if(saveBtn){
    saveBtn.disabled = !allowed || !readerEditMode;
    saveBtn.style.opacity = (!allowed || !readerEditMode) ? '0.55' : '1';
  }
  if(cancelBtn){
    cancelBtn.disabled = !allowed || !readerEditMode;
    cancelBtn.style.opacity = (!allowed || !readerEditMode) ? '0.55' : '1';
  }

  if(info){
    if(!allowed){
      info.textContent = '🔒 Mode edit & simpan khusus akun Alfian';
    }else{
      info.textContent = readerEditMode
        ? '✏️ Mode edit aktif · Ketuk teks untuk mengubah'
        : '🔄 Sinkron 2 arah aktif (Alfian & pasangan)';
    }
  }
}

async function saveReaderEdits(){
  if(!canEditReaderContent()){
    alert('Hanya akun Alfian yang dapat menyimpan perubahan materi.');
    return;
  }

  const detail = $('readerDetailView');
  if(!detail) return;

  const values = {};

  detail.querySelectorAll('[data-hana-edit-key]').forEach(el => {
    values[el.getAttribute('data-hana-edit-key')] = el.textContent;
  });

  const auth = getActiveSessionUser();
  const who = (auth && auth.name) ? auth.name : 'Alfian';

  const payload = {
    values: values,
    updatedAt: Date.now(),
    updatedBy: who
  };

  try{
    localStorage.setItem(
      readerEditStorageKey(),
      JSON.stringify(values)
    );
  }catch(err){
    alert(
      'Perubahan belum bisa disimpan. Periksa ruang penyimpanan browser/perangkat.'
    );
    console.error(err);
    return;
  }

  try{
    await fbReaderRequest('readerEdits/' + readerEditKeyName(), 'PUT', payload);
    setReaderEditMode(false);
    const info = detail.querySelector('.hana-edit-info');
    if(info){
      info.textContent = '✓ Tersimpan & tersinkron 2 arah ke Firebase';
    }
  }catch(err){
    setReaderEditMode(false);
    const info = detail.querySelector('.hana-edit-info');
    if(info){
      info.textContent = '⚠️ Tersimpan lokal · Gagal sync Firebase';
    }
    console.warn('Hana Drill: gagal sync ke Firebase:', err);
  }
}

function handleStartEditClick(e){
  if(e){
    e.preventDefault();
    e.stopPropagation();
  }
  if(!canEditReaderContent()){
    alert('Hanya akun Alfian yang dapat mengedit materi.');
    return;
  }
  setReaderEditMode(true);
}

function handleSaveEditClick(e){
  if(e){
    e.preventDefault();
    e.stopPropagation();
  }
  if(!canEditReaderContent()){
    alert('Hanya akun Alfian yang dapat menyimpan perubahan.');
    return;
  }
  saveReaderEdits();
}

function handleCancelEditClick(e){
  if(e){
    e.preventDefault();
    e.stopPropagation();
  }
  readerEditMode = false;
  openTopicDetail(activeTopicIndex, true);
}

function installReaderEditor(){
  const detail = $('readerDetailView');
  if(!detail) return;

  const existingBar = detail.querySelector('.hana-edit-toolbar');
  if(existingBar) existingBar.remove();

  decorateReaderText();

  const allowed = canEditReaderContent();

  detail.insertAdjacentHTML('afterbegin',
    '<div class="hana-edit-toolbar">' +
      '<span class="hana-edit-info">' +
        (allowed
          ? '🔄 Sinkron 2 arah aktif (Alfian & pasangan)'
          : '🔒 Mode edit & simpan khusus akun Alfian') +
      '</span>' +
      '<div class="hana-edit-actions">' +
        '<button type="button" class="hana-edit-btn primary" data-hana-edit-start>✏️ Edit Konten</button>' +
        '<button type="button" class="hana-edit-btn primary" data-hana-edit-save disabled>💾 Simpan</button>' +
        '<button type="button" class="hana-edit-btn cancel" data-hana-edit-cancel disabled>↶ Batal</button>' +
      '</div>' +
    '</div>'
  );

  const startBtn = detail.querySelector('[data-hana-edit-start]');
  const saveBtn = detail.querySelector('[data-hana-edit-save]');
  const cancelBtn = detail.querySelector('[data-hana-edit-cancel]');

  if(startBtn) startBtn.onclick = handleStartEditClick;
  if(saveBtn) saveBtn.onclick = handleSaveEditClick;
  if(cancelBtn) cancelBtn.onclick = handleCancelEditClick;

  setReaderEditMode(false);

  syncListTitles();
}

/* ---------- DETAIL MATERI ---------- */

function openTopicDetail(idx, skipHistoryPush){
  const topic = Array.isArray(currentTopics)
    ? currentTopics[idx]
    : null;

  if(!topic) return;

  activeTopicIndex = idx;
  const isKotoba = isKotobaTopic(topic);

  $('readerBack').textContent = '← Daftar Materi';
  $('readerTitle').textContent = cleanTitle(topic.title, idx);
  $('readerSub').textContent = isKotoba
    ? ('Lesson ' + currentLessonNum + ' · Kotoba List')
    : ('Lesson ' + currentLessonNum + ' · Materi ' + (idx + 1));

  const listView = $('readerListView');
  const detail = $('readerDetailView');

  if(listView) listView.style.display = 'none';
  if(!detail) return;

  detail.style.display = '';

  const kaiwaHtml = kaiwaChatHtml(topic);

  const sectionsHtml = (
    Array.isArray(topic.sections) ? topic.sections : []
  ).map(sec => {
    if(!sec) return '';

    const kRows = (
      Array.isArray(sec.kotoba) ? sec.kotoba : []
    ).map(r =>
      '<tr>' +
        '<td><button type="button" class="rd-mini-say" data-say="' +
          esc(r[0]) + '" title="Putar audio">🔊</button></td>' +
        '<td><b>' + esc(r[0]) + '</b></td>' +
        '<td>' + esc(r[1]) + '</td>' +
        '<td>' + esc(r[2]) + '</td>' +
      '</tr>'
    ).join('');

    const b = sec.bunpou || null;

    const bList = (
      b && Array.isArray(b.breakdown) ? b.breakdown : []
    ).map(item =>
      '<li>' + esc(item) + '</li>'
    ).join('');

    return (
      '<article class="rd-box">' +

        '<h3 class="rd-sec-title">' + (isKotoba ? '🎬 ' : '🧩 ') +
          esc(sec.code || 'POLA & KOSAKATA') +
        '</h3>' +

        (sec.kotobaNote
          ? '<p class="rd-muted">📚 ' + esc(sec.kotobaNote) + '</p>'
          : '') +

        (kRows ? (
          '<div class="rd-tbl-wrap">' +
            '<table class="rd-tbl">' +
              '<thead>' +
                '<tr>' +
                  '<th>AUDIO</th>' +
                  '<th>JEPANG</th>' +
                  '<th>ROMAJI</th>' +
                  '<th>ARTI</th>' +
                '</tr>' +
              '</thead>' +
              '<tbody>' + kRows + '</tbody>' +
            '</table>' +
          '</div>'
        ) : '') +

        (b ? (
          '<div class="rd-bunpou hana-bunpou-clean">' +

            '<div class="rd-bhead">' +
              '<span>🌿 BUNPOU · POLA KALIMAT</span>' +

              (b.exampleJp
                ? '<button type="button" class="rd-say" data-say="' +
                    esc(b.exampleJp) + '">🔊 Putar contoh</button>'
                : '') +

            '</div>' +

            (b.pattern
              ? '<section class="hana-bunpou-part hana-pattern">' +
                  '<span class="hana-part-label">🧩 POLA UTAMA</span>' +
                  '<div class="rd-pat">' + esc(b.pattern) + '</div>' +
                '</section>'
              : '') +

            (b.desc
              ? '<section class="hana-bunpou-part hana-explain">' +
                  '<span class="hana-part-label">💡 PENJELASAN</span>' +
                  '<p class="rd-p">' + esc(b.desc) + '</p>' +
                '</section>'
              : '') +

            (b.exampleJp
              ? '<section class="hana-bunpou-part hana-example">' +
                  '<span class="hana-part-label">✍️ CONTOH KALIMAT</span>' +
                  '<div class="rd-ex">' +
                    '<b>' + esc(b.exampleJp) + '</b>' +
                    (b.exampleId
                      ? '<div class="hana-example-meaning">' +
                          esc(b.exampleId) +
                        '</div>'
                      : '') +
                  '</div>' +
                '</section>'
              : '') +

            (bList
              ? '<section class="hana-bunpou-part hana-breakdown">' +
                  '<span class="hana-part-label">🔎 BEDAH POLA</span>' +
                  '<ul class="rd-list">' + bList + '</ul>' +
                '</section>'
              : '') +

          '</div>'
        ) : '') +

      '</article>'
    );
  }).join('');

  const coreRows = (
    Array.isArray(topic.coreKotoba) ? topic.coreKotoba : []
  ).map(r =>
    '<tr>' +
      '<td><button type="button" class="rd-mini-say" data-say="' +
        esc(r[1]) + '" title="Putar audio">🔊</button></td>' +
      '<td><b>' + esc(r[1]) + '</b></td>' +
      '<td>' + esc(r[2]) + '</td>' +
      '<td>' + esc(r[3]) + '</td>' +
    '</tr>'
  ).join('');

  const sumRows = (
    Array.isArray(topic.summaryTable) ? topic.summaryTable : []
  ).map(r =>
    '<tr>' +
      '<td>' + esc(r[0]) + '</td>' +
      '<td><b>' + esc(r[1]) + '</b></td>' +
      '<td>' + esc(r[2]) + '</td>' +
    '</tr>'
  ).join('');

  const notesHtml = (
    Array.isArray(topic.notes) ? topic.notes : []
  ).map(n =>
    '<li>' + esc(n) + '</li>'
  ).join('');

  const takeHtml = (
    Array.isArray(topic.takeaways) ? topic.takeaways : []
  ).map(t =>
    '<li>' + esc(t) + '</li>'
  ).join('');

  const hasKaiwaBlock = !!(topic.subtitle || topic.situation || kaiwaHtml);

  detail.innerHTML =
    (topic.focus ? (
      '<article class="rd-box rd-focus-box">' +
        '<div class="rd-mini-lbl">' + (isKotoba ? '🌸 RINGKASAN KOTOBA' : '🎯 FOKUS MATERI') + '</div>' +
        '<p class="rd-focus-txt">' + esc(topic.focus) + '</p>' +
      '</article>'
    ) : '') +

    (!isKotoba && hasKaiwaBlock ? (
      '<article class="rd-box rd-sit rd-chatbox">' +
        '<h3 class="rd-sec-title">💬 01 — KAIWA</h3>' +
        (topic.subtitle
          ? '<div class="rd-sit-badge">📍 ' + esc(topic.subtitle) + '</div>'
          : '') +
        (topic.situation
          ? '<div class="rd-sit-card kw-noren"><b>SITUASI:</b><p>' +
              esc(topic.situation) + '</p></div>'
          : '') +
        kaiwaHtml +
      '</article>'
    ) : '') +

    sectionsHtml +

    (coreRows ? (
      '<article class="rd-box">' +
        '<h3 class="rd-sec-title">🌸 KOTOBA INTI</h3>' +
        '<div class="rd-tbl-wrap">' +
          '<table class="rd-tbl">' +
            '<thead>' +
              '<tr>' +
                '<th>AUDIO</th>' +
                '<th>JEPANG</th>' +
                '<th>ROMAJI</th>' +
                '<th>ARTI</th>' +
              '</tr>' +
            '</thead>' +
            '<tbody>' + coreRows + '</tbody>' +
          '</table>' +
        '</div>' +
      '</article>'
    ) : '') +

    (notesHtml ? (
      '<article class="rd-box rd-note-warn">' +
        '<h3 class="rd-sec-title">💡 CATATAN PENTING</h3>' +
        '<ul class="rd-list">' + notesHtml + '</ul>' +
      '</article>'
    ) : '') +

    (sumRows ? (
      '<article class="rd-box">' +
        '<h3 class="rd-sec-title">📌 RINGKASAN CEPAT</h3>' +
        '<div class="rd-tbl-wrap">' +
          '<table class="rd-tbl">' +
            '<thead>' +
              '<tr>' +
                '<th>Fungsi</th>' +
                '<th>Pola / Ungkapan</th>' +
                '<th>Arti</th>' +
              '</tr>' +
            '</thead>' +
            '<tbody>' + sumRows + '</tbody>' +
          '</table>' +
        '</div>' +
      '</article>'
    ) : '') +

    (takeHtml ? (
      '<article class="rd-box rd-take">' +
        '<h3 class="rd-sec-title">🎯 INTI MATERI</h3>' +
        '<ul class="rd-list">' + takeHtml + '</ul>' +
      '</article>'
    ) : '');

  installReaderEditor();

  goScreen('reader');

  if(!skipHistoryPush){
    syncReaderHistory('detail', currentLessonNum, idx);
  }

  try{
    window.scrollTo(0, 0);
  }catch(_){}
}

function openReader(lessonNum){
  ensureReaderScreen();

  currentLessonNum = lessonNum || 1;

  currentTopics = (
    window.HANA &&
    HANA.GUIDE &&
    HANA.GUIDE[currentLessonNum]
  ) || [];

  rdQuery = '';
  rdScope = 'all';
  rdPage = 1;

  renderTopicList();
  goScreen('reader');
  syncReaderHistory('list', currentLessonNum, null);
}

function clearPlaying(){
  document.querySelectorAll('.kw-bub.playing').forEach(el => {
    el.classList.remove('playing');
  });
}

document.addEventListener('click', e => {

  const tg = e.target.closest('[data-kw-toggle]');

  if(tg){
    const kind = tg.getAttribute('data-kw-toggle');

    if(kind === 'rom'){
      kwShowRom = !kwShowRom;
    }else{
      kwShowId = !kwShowId;
    }

    const box = tg.closest('.rd-chatbox');
    const chat = box && box.querySelector('.kw-chat');

    if(chat){
      chat.classList.toggle('hide-rom', !kwShowRom);
      chat.classList.toggle('hide-id', !kwShowId);

      chat.querySelectorAll('.kw-bub.reveal').forEach(b => {
        b.classList.remove('reveal');
      });
    }

    if(box){
      box.querySelectorAll('[data-kw-toggle]').forEach(b => {
        const on = b.getAttribute('data-kw-toggle') === 'rom'
          ? kwShowRom
          : kwShowId;

        b.classList.toggle('on', on);
      });
    }

    return;
  }

  const b = e.target.closest('[data-say]');

  if(b){
    const bub = b.closest('.kw-bub');
    const my = ++kwSayToken;

    clearPlaying();

    if(bub){
      bub.classList.add('playing');
    }

    const japaneseText = getCurrentJapaneseText(b);

    speakJP(japaneseText, 0.88, () => {
      if(my === kwSayToken && bub){
        bub.classList.remove('playing');
      }
    });

    return;
  }

  const bubble = e.target.closest('.kw-bub');

  if(bubble){
    bubble.classList.toggle('reveal');
  }
});

const _openLesson = window.openLesson;

if(typeof _openLesson === 'function'){
  window.openLesson = function(n){

    _openLesson.apply(this, arguments);

    ensureLessonCardBtn();

    const list = (
      window.HANA &&
      HANA.GUIDE &&
      HANA.GUIDE[n]
    ) || [];

    const foot = $('bacaMateriFoot');

    if(foot){
      foot.textContent = list.length
        ? (list.length + ' materi · Ketuk buka')
        : 'Segera hadir';
    }
  };
}

ensureLessonCardBtn();

})();
