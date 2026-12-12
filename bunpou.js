/* Hana Drill — bunpou.js
   Halaman "Bunpou" (dibuka dari kartu Bunpou di beranda). Dipasang ke #bnHost di #bunpouScreen.
   - Pola Kalimat : kartu belajar pola kalimat (S-P-O-K, S-O-V, perbedaan, rumus) dengan bahasa gampang.
   - Rakit Bunpou : latihan menyusun kalimat Jepang dari kepingan kata + partikel, lengkap pembahasan salah/benar.
                    Pembahasan: pilihan user = MERAH, jawaban benar = BIRU (terbaca di mode siang & malam).
   Progres tersimpan per akun: cache lokal + Firebase Realtime Database (players/{key}/bunpou).
   Butuh: bunpou-data.js (window.HANA_BUNPOU). Memakai partikel-data.js (window.HANA_PARTIKEL) bila ada,
   untuk nama partikel & "cara ingat" di pembahasan. */
(function () {
  "use strict";

  const D = window.HANA_BUNPOU;
  if (!D || !D.TOPICS) return;
  const TOPICS = D.TOPICS;
  const PAKETS = D.PAKETS;
  const PSET = new Set(D.PARTICLES);
  const PD = (window.HANA_PARTIKEL && window.HANA_PARTIKEL.PARTICLES) || [];

  const AUTH_KEY = "hana_auth_v7";
  const CACHE_PREFIX = "hana_bunpou_v1_";
  const JPF = '"Noto Sans JP","Hiragino Sans","Yu Gothic",sans-serif';

  const $ = (id) => document.getElementById(id);
  const esc = (s) =>
    String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fa = (n) => '<i class="fa-solid fa-' + n + '" aria-hidden="true"></i>';
  const topicById = (id) => TOPICS.find((t) => t.id === id);
  const paketById = (id) => PAKETS.find((p) => p.id === id);
  const pInfo = (ch) => PD.find((p) => p.ch === ch) || { ch: ch, name: "Partikel", memo: "" };

  /* ---------- Soal: normalisasi ---------- */
  const QUESTIONS = D.QUESTIONS.map((r) => {
    const chunks = r.c.map((a) => ({ w: a[0], p: a[1] || null, why: a[2] || "", arti: a[3] || "", sfx: a[4] || "" }));
    const tokens = [];
    chunks.forEach((c) => {
      tokens.push(c.w);
      if (c.p) tokens.push(c.p);
    });
    const alts = (r.alts || []).map((s) => s.split(" ").join("|"));
    if (chunks.length > 2 && chunks[0].w === "わたし" && chunks[0].p === "は") alts.push(tokens.slice(2).join("|"));
    return { pk: r.pk, id: r.id, rom: r.rom, extra: r.extra || [], chunks: chunks, tokens: tokens, key: tokens.join("|"), alts: alts };
  });

  /* ======================= STATE & SYNC ======================= */
  let state = { done: {}, rakit: {} };
  let curKey = "";
  let listenRef = null;
  let tab = "lib";

  function getAuth() {
    try {
      const raw = sessionStorage.getItem(AUTH_KEY) || localStorage.getItem(AUTH_KEY);
      if (!raw) return null;
      const o = JSON.parse(raw);
      return o && o.key ? o : null;
    } catch (_) {
      return null;
    }
  }
  function getDb() {
    try {
      if (window.firebase && firebase.apps && firebase.apps.length && typeof firebase.database === "function") return firebase.database();
    } catch (_) {}
    return window.HanaDB || null;
  }
  const cacheKey = (k) => CACHE_PREFIX + (k || "guest");
  function loadCache(k) {
    try {
      const v = JSON.parse(localStorage.getItem(cacheKey(k)) || "null");
      if (v && typeof v === "object") return { done: v.done || {}, rakit: v.rakit || {} };
    } catch (_) {}
    return { done: {}, rakit: {} };
  }
  function saveCache() {
    try {
      localStorage.setItem(cacheKey(curKey), JSON.stringify(state));
    } catch (_) {}
  }
  function detachListener() {
    try {
      if (listenRef) listenRef.off();
    } catch (_) {}
    listenRef = null;
  }
  function attachListener(k) {
    detachListener();
    const db = getDb();
    if (!db || !k) return;
    try {
      listenRef = db.ref("players/" + k + "/bunpou");
      let firstSnap = true;
      listenRef.on("value", (snap) => {
        const cur = getAuth();
        if (!cur || cur.key !== k) return;
        const v = (snap && snap.val && snap.val()) || {};
        state = { done: v.done || {}, rakit: v.rakit || {} };
        if (firstSnap) {
          /* progres lama yang baru ada di perangkat ini ikut dikirim ke akun (tidak menghapus apa pun) */
          firstSnap = false;
          const loc = loadCache(k);
          Object.keys(loc.done || {}).forEach((id) => {
            if (!state.done[id]) {
              state.done[id] = 1;
              fbSet("done/" + id, true);
            }
          });
          Object.keys(loc.rakit || {}).forEach((id) => {
            if ((loc.rakit[id] || 0) > (state.rakit[id] || 0)) {
              state.rakit[id] = loc.rakit[id];
              fbSet("rakit/" + id, loc.rakit[id]);
            }
          });
        }
        saveCache();
        renderMain();
        refreshOverlayStatus();
      });
    } catch (_) {}
  }
  let syncedOnce = false;
  function syncSession() {
    const a = getAuth();
    const k = a ? a.key : "";
    if (!syncedOnce || k !== curKey) {
      syncedOnce = true;
      curKey = k;
      state = loadCache(k);
      detachListener();
      renderMain();
      refreshOverlayStatus();
    }
    if (k && !listenRef) attachListener(k);
  }
  function fbSet(path, val) {
    if (!curKey) return;
    const db = getDb();
    if (!db) return;
    try {
      db.ref("players/" + curKey + "/bunpou/" + path).set(val).catch(() => {});
    } catch (_) {}
  }
  function setDone(id, on) {
    if (on) state.done[id] = 1;
    else delete state.done[id];
    saveCache();
    fbSet("done/" + id, on ? true : null);
    renderMain();
    refreshOverlayStatus();
  }
  function setRakit(id, score) {
    if ((state.rakit[id] || 0) >= score) return;
    state.rakit[id] = score;
    saveCache();
    fbSet("rakit/" + id, score);
    renderMain();
  }
  const doneCount = () => TOPICS.filter((t) => state.done[t.id]).length;
  const paketTotal = (p) => (p.mix ? p.mix : QUESTIONS.filter((q) => q.pk === p.id).length);
  const rakitDoneCount = () => PAKETS.filter((p) => (state.rakit[p.id] || 0) >= paketTotal(p)).length;

  /* ======================= SUARA ======================= */
  let playToken = 0;
  function stopSpeech() {
    playToken++;
    try {
      speechSynthesis.cancel();
    } catch (_) {}
    document.querySelectorAll("#bnOverlay .playing").forEach((b) => b.classList.remove("playing"));
  }
  function speakOne(text, onEnd) {
    try {
      if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
        if (onEnd) onEnd();
        return;
      }
      const u = new SpeechSynthesisUtterance(String(text || "").trim());
      u.lang = "ja-JP";
      u.rate = 0.88;
      if (onEnd) {
        u.onend = onEnd;
        u.onerror = onEnd;
      }
      speechSynthesis.speak(u);
    } catch (_) {
      if (onEnd) onEnd();
    }
  }

  /* ======================= STYLE ======================= */
  function ensureStyles() {
    if ($("bnStyle")) return;
    const st = document.createElement("style");
    st.id = "bnStyle";
    st.textContent = `
#bnHost,#bnOverlay{--bn-red:#b42318;--bn-red-bg:rgba(220,38,38,.12);--bn-red-ln:rgba(220,38,38,.55);--bn-blue:#1d4ed8;--bn-blue-bg:rgba(37,99,235,.12);--bn-blue-ln:rgba(37,99,235,.55);--r-s:#e8890c;--r-p:#7c5cdb;--r-v:#7c5cdb;--r-o:#2f9e6b;--r-k:#1b9aaa;}
html.night #bnHost,body.night #bnHost,html.night #bnOverlay,body.night #bnOverlay{--bn-red:#ff9a9a;--bn-red-bg:rgba(255,107,107,.2);--bn-red-ln:rgba(255,138,138,.72);--bn-blue:#9bbcff;--bn-blue-bg:rgba(110,160,255,.22);--bn-blue-ln:rgba(150,185,255,.78);}
.bn-wrap{max-width:720px;margin:0 auto;padding-bottom:10px;}
.k-S{--c:var(--r-s);}.k-P{--c:var(--r-p);}.k-V{--c:var(--r-v);}.k-O{--c:var(--r-o);}.k-K{--c:var(--r-k);}

/* ---------- Merah / biru (pembahasan) ---------- */
.bn-r,.bn-b{display:inline-block;padding:0 5px;margin:0 1px;border-radius:7px;font-weight:900;line-height:1.35;}
.bn-r{color:var(--bn-red);background:var(--bn-red-bg);box-shadow:inset 0 -2.5px 0 var(--bn-red-ln);}
.bn-b{color:var(--bn-blue);background:var(--bn-blue-bg);box-shadow:inset 0 -2.5px 0 var(--bn-blue-ln);}
.bn-b.bn-miss{outline:2px solid var(--bn-blue-ln);outline-offset:1px;}

/* ---------- Hero ---------- */
.bn-hero{position:relative;overflow:hidden;padding:20px 16px 16px;margin-bottom:12px;border-radius:30px;border:2px solid color-mix(in srgb,var(--pink2) 34%,var(--line));background:radial-gradient(circle at 92% 8%,color-mix(in srgb,var(--pink) 28%,transparent),transparent 55%),linear-gradient(150deg,var(--s) 35%,color-mix(in srgb,var(--pink) 14%,var(--s)));box-shadow:0 14px 30px color-mix(in srgb,var(--pink2) 16%,transparent);}
.bn-wm{position:absolute;right:8px;bottom:-24px;font-family:${JPF};font-size:140px;font-weight:900;line-height:1;color:var(--pink2);opacity:.1;pointer-events:none;}
.bn-hero-row{position:relative;z-index:1;display:flex;align-items:center;gap:13px;}
.bn-hanko{flex:none;width:62px;height:62px;border-radius:21px;display:grid;place-items:center;background:var(--s);border:1.5px solid color-mix(in srgb,var(--pink2) 40%,var(--line));box-shadow:0 8px 16px color-mix(in srgb,var(--pink2) 20%,transparent);animation:bnFloat 3.6s ease-in-out infinite;}
.bn-hanko b{font-family:${JPF};font-size:32px;font-weight:900;color:var(--pink2);}
.bn-hero h2{margin:0;font-size:24px;font-weight:900;line-height:1.15;color:var(--ink);}
.bn-hero h2 small{font-family:${JPF};font-size:14px;font-weight:800;color:var(--pink2);margin-left:6px;}
.bn-hero p{margin:4px 0 0;font-size:12.5px;line-height:1.55;font-weight:600;color:var(--muted);}
.bn-prog{position:relative;z-index:1;margin-top:15px;padding:12px 14px;border-radius:20px;background:color-mix(in srgb,var(--s) 88%,transparent);border:1.5px dashed color-mix(in srgb,var(--pink2) 40%,transparent);}
.bn-prog-top{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11px;font-weight:900;letter-spacing:.06em;color:var(--ink);}
.bn-prog-top span{color:var(--pink2);font-size:12px;letter-spacing:0;}
.bn-bar{height:11px;margin-top:8px;border-radius:999px;background:color-mix(in srgb,var(--pink) 16%,var(--s2));overflow:hidden;}
.bn-bar i{display:block;height:100%;width:0;border-radius:999px;background:var(--grad);transition:width .7s cubic-bezier(.2,.9,.3,1);}
.bn-stats{position:relative;z-index:1;display:flex;flex-wrap:wrap;gap:6px 16px;margin-top:12px;font-size:11.5px;font-weight:800;color:var(--ink);}
.bn-stats span{display:inline-flex;align-items:center;gap:6px;}
.bn-stats i{color:var(--pink2);}

/* ---------- Tab ---------- */
.bn-tabs{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:14px;padding:5px;border-radius:20px;background:var(--s2);border:1.5px solid var(--line);}
.bn-tabs button{display:flex;align-items:center;justify-content:center;gap:7px;padding:11px 8px;border-radius:15px;font-size:13px;font-weight:900;color:var(--muted);background:transparent;transition:color .2s,background .25s,transform .15s;}
.bn-tabs button:active{transform:scale(.97);}
.bn-tabs button.on{color:#fff;background:var(--grad);box-shadow:0 8px 18px color-mix(in srgb,var(--pink2) 30%,transparent);}

.bn-pane{animation:bnUp .4s cubic-bezier(.2,.9,.3,1) both;}
.bn-head{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;}
.bn-head h3{margin:0;font-size:20px;font-weight:900;color:var(--ink);display:flex;align-items:center;gap:9px;}
.bn-head h3 i{color:var(--pink2);font-size:18px;}
.bn-hint{margin:6px 0 12px;font-size:12px;font-weight:600;line-height:1.55;color:var(--muted);}

/* ---------- Kartu pola (Perpustakaan) ---------- */
.bn-grid{display:grid;grid-template-columns:1fr 1fr;gap:11px;}
.bn-card{--c:color-mix(in srgb,var(--pink) var(--m,50%),var(--purple));position:relative;display:flex;flex-direction:column;gap:10px;min-height:138px;padding:13px;border-radius:24px;text-align:left;color:var(--ink);background:var(--s);border:2px solid color-mix(in srgb,var(--c) 38%,var(--line));box-shadow:0 8px 18px color-mix(in srgb,var(--c) 12%,transparent);transition:transform .18s;animation:bnUp .45s cubic-bezier(.2,.9,.3,1) var(--d,0s) backwards;}
.bn-card:active{transform:scale(.97);}
.bn-card.ok{border-color:color-mix(in srgb,var(--good,#278c68) 55%,var(--line));}
.bn-card-tile{min-width:58px;height:54px;padding:0 12px;align-self:flex-start;border-radius:17px;display:grid;place-items:center;background:color-mix(in srgb,var(--c) 12%,var(--s2));border:1.5px solid color-mix(in srgb,var(--c) 40%,var(--line));}
.bn-card-tile b{font-family:${JPF};font-size:21px;font-weight:900;line-height:1;color:color-mix(in srgb,var(--c) 70%,var(--ink));letter-spacing:.02em;}
.bn-card-b b{display:block;font-size:14px;font-weight:900;line-height:1.3;color:var(--ink);}
.bn-card-b small{display:block;margin-top:3px;font-size:11px;font-weight:800;color:var(--muted);}
.bn-tick{position:absolute;right:10px;top:10px;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font-size:12px;color:#fff;background:var(--good,#278c68);animation:bnPop .4s cubic-bezier(.2,1.4,.4,1) both;}

/* ---------- Paket Rakit ---------- */
.bn-intro{display:flex;gap:12px;align-items:flex-start;margin:4px 0 14px;padding:13px 14px;border-radius:20px;background:var(--s2);border:1.5px solid var(--line);}
.bn-intro>i{flex:none;margin-top:2px;font-size:20px;color:var(--pink2);}
.bn-intro p{margin:0;font-size:12.8px;font-weight:600;line-height:1.65;color:var(--ink);}
.bn-pks{display:grid;gap:10px;}
.bn-pk{display:flex;align-items:center;gap:13px;width:100%;padding:13px 14px;border-radius:22px;text-align:left;color:var(--ink);background:var(--s);border:2px solid var(--line);transition:transform .15s;animation:bnUp .45s cubic-bezier(.2,.9,.3,1) var(--d,0s) backwards;}
.bn-pk:active{transform:scale(.98);}
.bn-pk.full{border-color:color-mix(in srgb,var(--good,#278c68) 55%,var(--line));}
.bn-pk-n{flex:none;width:44px;height:44px;border-radius:15px;display:grid;place-items:center;font-size:18px;font-weight:900;color:color-mix(in srgb,var(--pink2) 62%,var(--ink));background:color-mix(in srgb,var(--pink2) 16%,var(--s2));border:1.5px solid color-mix(in srgb,var(--pink2) 45%,var(--line));}
.bn-pk-b{min-width:0;flex:1;}
.bn-pk-b b{display:block;font-size:15px;font-weight:900;color:var(--ink);}
.bn-pk-b small{display:block;margin-top:2px;font-size:11.5px;font-weight:700;color:var(--muted);}
.bn-pk-p{margin-top:6px;font-family:${JPF};font-size:15px;font-weight:900;letter-spacing:.14em;color:color-mix(in srgb,var(--pink2) 62%,var(--ink));}
.bn-pk-s{flex:none;text-align:right;font-size:11px;font-weight:900;color:var(--muted);}
.bn-pk-s b{display:block;font-size:17px;color:var(--ink);}
.bn-pk.full .bn-pk-s b{color:var(--good,#278c68);}

/* ---------- Overlay ---------- */
#bnOverlay{position:fixed;inset:0;z-index:10003;display:none;flex-direction:column;background:var(--bg);color:var(--ink);}
#bnOverlay.open{display:flex;animation:bnIn .26s cubic-bezier(.2,.9,.3,1) both;}
.bn-top{flex:none;display:flex;align-items:center;gap:12px;padding:calc(10px + env(safe-area-inset-top)) 14px 10px;background:color-mix(in srgb,var(--bg) 90%,transparent);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border-bottom:1.5px solid var(--line);}
.bn-back{flex:none;padding:9px 14px;border-radius:15px;font-size:12.5px;font-weight:900;background:var(--s);color:var(--ink);border:1.5px solid var(--line);white-space:nowrap;}
.bn-top-t{min-width:0;}
.bn-top-t b{display:block;font-size:15px;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.bn-top-t small{display:block;font-size:10.5px;font-weight:800;color:var(--muted);}
.bn-scroll{flex:1;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;padding:0 14px calc(40px + env(safe-area-inset-bottom));scroll-behavior:smooth;}
.bn-dwrap{max-width:720px;margin:0 auto;padding-top:12px;}

.bn-dhero{position:relative;overflow:hidden;padding:18px 16px;margin-bottom:12px;border-radius:30px;border:2px solid color-mix(in srgb,var(--pink2) 34%,var(--line));background:radial-gradient(circle at 92% 8%,color-mix(in srgb,var(--pink) 28%,transparent),transparent 55%),linear-gradient(150deg,var(--s) 35%,color-mix(in srgb,var(--pink) 14%,var(--s)));box-shadow:0 14px 30px color-mix(in srgb,var(--pink2) 16%,transparent);}
.bn-dhero .bn-wm{font-size:150px;bottom:-30px;}
.bn-dhero-row{position:relative;z-index:1;display:flex;align-items:center;gap:14px;}
.bn-bigtile{flex:none;min-width:84px;height:84px;padding:0 12px;border-radius:26px;display:grid;place-items:center;background:var(--s);border:2px solid color-mix(in srgb,var(--pink2) 40%,var(--line));box-shadow:0 10px 22px color-mix(in srgb,var(--pink2) 22%,transparent);animation:bnFloat 3.6s ease-in-out infinite;}
.bn-bigtile b{font-family:${JPF};font-size:30px;font-weight:900;line-height:1;color:var(--pink2);letter-spacing:.02em;}
.bn-bigtile b.one{font-size:44px;}
.bn-dhero h2{margin:0;font-size:22px;font-weight:900;line-height:1.2;color:var(--ink);}
.bn-dhero-sub{margin-top:4px;font-size:12.5px;font-weight:800;color:var(--pink2);}
.bn-status{position:relative;z-index:1;display:inline-flex;align-items:center;gap:7px;margin-top:14px;padding:6px 12px;border-radius:999px;font-size:11px;font-weight:900;color:var(--muted);background:var(--s);border:1.5px solid var(--line);}
.bn-status.ok{color:#fff;background:var(--good,#278c68);border-color:transparent;}

.bn-toc{position:sticky;top:0;z-index:6;display:flex;gap:7px;overflow-x:auto;margin:0 -14px 10px;padding:9px 14px;background:var(--bg);border-bottom:1.5px solid var(--line);scrollbar-width:none;}
.bn-toc::-webkit-scrollbar{display:none;}
.bn-toc button{flex:none;display:inline-flex;align-items:center;gap:6px;padding:7px 13px;border-radius:999px;font-size:11.5px;font-weight:800;white-space:nowrap;color:var(--ink);background:var(--s);border:1.5px solid color-mix(in srgb,var(--pink2) 28%,var(--line));transition:background .25s,color .25s,transform .15s;}
.bn-toc button:active{transform:scale(.95);}
.bn-toc button.on{background:var(--grad);color:#fff;border-color:transparent;box-shadow:0 6px 14px color-mix(in srgb,var(--pink2) 28%,transparent);}

.bn-sec{margin-bottom:14px;padding:15px 14px 14px;border-radius:26px;background:var(--s);border:1.5px solid color-mix(in srgb,var(--pink2) 24%,var(--line));box-shadow:var(--shadow);scroll-margin-top:58px;animation:bnUp .45s cubic-bezier(.2,.9,.3,1) both;}
.bn-sec-hd{display:flex;align-items:center;gap:10px;margin-bottom:11px;}
.bn-sec-ico{flex:none;width:38px;height:38px;border-radius:13px;display:grid;place-items:center;font-size:16px;color:var(--pink2);background:color-mix(in srgb,var(--pink) 14%,var(--s2));border:1.5px solid color-mix(in srgb,var(--pink2) 30%,var(--line));}
.bn-sec-hd h3{margin:0;font-size:16.5px;font-weight:900;color:var(--ink);}
.bn-sub{margin:14px 2px 7px;font-size:10.5px;font-weight:900;letter-spacing:.14em;color:var(--muted);}

/* Intinya */
.bn-gist{padding:14px 15px;border-radius:20px;font-size:14.5px;font-weight:800;line-height:1.65;color:var(--ink);background:color-mix(in srgb,var(--pink2) 12%,var(--s2));border:1.5px solid color-mix(in srgb,var(--pink2) 36%,var(--line));border-left-width:5px;}
.bn-gist b,.bn-baby b,.bn-memo b,.bn-notes b{color:var(--pink2);font-family:${JPF};}
.bn-baby{position:relative;margin:14px 0 0;padding:13px 14px;border-radius:20px;background:var(--s2);border:1.5px dashed color-mix(in srgb,var(--pink2) 42%,transparent);}
.bn-baby-lbl{display:flex;align-items:center;gap:7px;margin-bottom:6px;font-size:10.5px;font-weight:900;letter-spacing:.12em;color:var(--pink2);}
.bn-baby p{margin:0;font-size:13.5px;line-height:1.75;font-weight:600;color:var(--ink);}
.bn-memo{display:flex;align-items:flex-start;gap:12px;margin-top:12px;padding:12px 13px;border-radius:19px;background:var(--s2);border:1.5px solid color-mix(in srgb,var(--pink2) 26%,var(--line));}
.bn-memo>i{flex:none;margin-top:2px;font-size:22px;color:var(--pink2);}
.bn-memo small{display:block;font-size:10px;font-weight:900;letter-spacing:.12em;color:var(--pink2);}
.bn-memo div{font-size:13px;font-weight:700;line-height:1.55;color:var(--ink);}

/* Susunan: balok peran */
.bn-flow{margin-bottom:12px;}
.bn-flow-l{margin:0 2px 7px;font-size:11px;font-weight:900;letter-spacing:.1em;color:var(--muted);text-transform:uppercase;}
.bn-chain{display:flex;flex-wrap:wrap;align-items:center;gap:8px;}
.bn-blk{--c:var(--r-s);display:inline-flex;flex-direction:column;align-items:center;gap:1px;padding:7px 12px 8px;min-width:54px;border-radius:15px;color:color-mix(in srgb,var(--c) 52%,var(--ink));background:color-mix(in srgb,var(--c) 17%,var(--s));border:1.5px solid color-mix(in srgb,var(--c) 58%,var(--line));}
.bn-blk b{font-family:${JPF};font-size:17px;font-weight:900;line-height:1.35;}
.bn-blk em{font-style:normal;font-size:9.5px;font-weight:900;letter-spacing:.14em;opacity:.85;}
.bn-chain .sep{font-size:13px;font-weight:900;color:var(--muted);}
.bn-el{display:flex;align-items:center;gap:12px;margin-top:9px;padding:10px 12px;border-radius:18px;background:var(--s2);border:1.5px solid var(--line);}
.bn-el-k{--c:var(--r-s);flex:none;width:44px;height:44px;border-radius:14px;display:grid;place-items:center;font-size:20px;font-weight:900;color:color-mix(in srgb,var(--c) 52%,var(--ink));background:color-mix(in srgb,var(--c) 17%,var(--s));border:1.5px solid color-mix(in srgb,var(--c) 58%,var(--line));}
.bn-el-b b{display:block;font-size:13.5px;font-weight:900;color:var(--ink);}
.bn-el-b small{display:block;margin-top:1px;font-size:12px;font-weight:600;line-height:1.45;color:var(--muted);}
.bn-el-b span{font-family:${JPF};font-weight:800;}

/* Bedah kalimat */
.bn-parse{position:relative;margin-bottom:11px;padding:12px;border-radius:20px;background:var(--s2);border:1.5px solid var(--line);}
.bn-parse:last-child{margin-bottom:0;}
.bn-parse-l{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:9px;font-size:10.5px;font-weight:900;letter-spacing:.14em;color:var(--muted);}
.bn-snd{flex:none;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;font-size:14px;color:var(--pink2);background:var(--s);border:1.5px solid color-mix(in srgb,var(--pink2) 30%,var(--line));}
.bn-snd.playing,.bn-parse.playing{box-shadow:0 0 0 3px color-mix(in srgb,var(--pink2) 45%,transparent);}
.bn-pchain{display:flex;flex-wrap:wrap;gap:8px;}
.bn-pblk{--c:var(--r-s);display:flex;flex-direction:column;gap:2px;padding:9px 12px 9px;border-radius:15px;background:color-mix(in srgb,var(--c) 14%,var(--s));border:1.5px solid color-mix(in srgb,var(--c) 52%,var(--line));border-top:4px solid color-mix(in srgb,var(--c) 75%,var(--line));}
.bn-pblk em{font-style:normal;font-size:9.5px;font-weight:900;letter-spacing:.14em;color:color-mix(in srgb,var(--c) 55%,var(--ink));}
.bn-pblk b{font-family:${JPF};font-size:18px;font-weight:900;line-height:1.35;color:var(--ink);}
.bn-pblk.id b{font-family:inherit;font-size:15px;}
.bn-pblk span{font-size:11.5px;font-weight:700;line-height:1.35;color:var(--muted);}
.bn-pblk span.r{color:color-mix(in srgb,var(--c) 48%,var(--ink));}
.bn-pfull{margin-top:11px;padding-top:10px;border-top:1px dashed color-mix(in srgb,var(--pink2) 30%,var(--line));}
.bn-pfull .jp{font-family:${JPF};font-size:clamp(17px,5vw,20px);font-weight:800;line-height:1.5;color:var(--ink);}
.bn-pfull .rom{margin-top:2px;font-size:12.5px;font-weight:700;color:var(--muted);}
.bn-pfull .ar{margin-top:3px;font-size:13px;font-weight:800;color:var(--pink2);}

/* Catatan */
.bn-notes{margin:2px 0 0;padding:0;list-style:none;counter-reset:bnn;}
.bn-notes li{position:relative;counter-increment:bnn;padding:1px 0 16px 42px;font-size:13.2px;line-height:1.7;font-weight:600;color:var(--ink);}
.bn-notes li:last-child{padding-bottom:0;}
.bn-notes li:before{content:counter(bnn);position:absolute;left:0;top:-1px;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;font-size:12px;font-weight:900;color:var(--pink2);background:color-mix(in srgb,var(--pink) 14%,var(--s2));border:1.5px solid color-mix(in srgb,var(--pink2) 34%,var(--line));}
.bn-notes li:after{content:"";position:absolute;left:13px;top:33px;bottom:5px;width:2px;border-radius:2px;background:color-mix(in srgb,var(--pink2) 24%,var(--line));}
.bn-notes li:last-child:after{display:none;}

/* CTA latihan */
.bn-cta{display:flex;align-items:center;gap:13px;width:100%;padding:14px;border-radius:20px;text-align:left;color:var(--ink);background:var(--s2);border:2px solid color-mix(in srgb,var(--pink2) 40%,var(--line));transition:transform .15s;}
.bn-cta:active{transform:scale(.985);}
.bn-cta>i:first-child{flex:none;width:44px;height:44px;border-radius:15px;display:grid;place-items:center;font-size:18px;color:var(--pink2);background:var(--s);border:1.5px solid color-mix(in srgb,var(--pink2) 35%,var(--line));}
.bn-cta b{display:block;font-size:14px;font-weight:900;}
.bn-cta small{display:block;margin-top:2px;font-size:11.8px;font-weight:700;color:var(--muted);}
.bn-cta>i:last-child{margin-left:auto;color:var(--pink2);}

.bn-done{width:100%;margin:2px 0 12px;padding:15px 16px;border-radius:20px;font-size:14.5px;font-weight:900;color:#fff;background:var(--grad);box-shadow:0 10px 22px color-mix(in srgb,var(--pink2) 30%,transparent);transition:transform .15s;}
.bn-done:active{transform:scale(.98);}
.bn-done.ok{background:var(--good,#278c68);box-shadow:0 10px 22px color-mix(in srgb,var(--good,#278c68) 30%,transparent);}
.bn-pn{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-bottom:10px;}
.bn-pn button{padding:12px 10px;border-radius:16px;font-size:12.5px;font-weight:900;color:var(--ink);background:var(--s);border:1.5px solid var(--line);}
.bn-pn button:disabled{opacity:.35;}
.bn-end{margin:8px 0 0;text-align:center;font-size:11.5px;font-weight:800;color:var(--muted);line-height:1.6;}

/* ---------- Rakit: soal ---------- */
.bn-qp{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;font-size:11px;font-weight:900;letter-spacing:.06em;color:var(--muted);}
.bn-qdots{display:flex;gap:5px;}
.bn-qdots i{width:22px;height:6px;border-radius:999px;background:var(--line);}
.bn-qdots i.cur{background:var(--pink2);}
.bn-qdots i.ok{background:var(--good,#278c68);}
.bn-qdots i.bad{background:var(--bn-red);}
.bn-ask{padding:16px 15px;border-radius:22px;background:var(--s);border:1.5px solid color-mix(in srgb,var(--pink2) 28%,var(--line));}
.bn-ask small{display:flex;align-items:center;gap:7px;font-size:10.5px;font-weight:900;letter-spacing:.12em;color:var(--muted);}
.bn-ask p{margin:7px 0 0;font-size:clamp(19px,5.6vw,23px);font-weight:900;line-height:1.4;color:var(--ink);}
.bn-tray{display:flex;flex-wrap:wrap;align-content:flex-start;gap:8px;min-height:84px;margin-top:12px;padding:12px;border-radius:20px;background:var(--s2);border:2px dashed color-mix(in srgb,var(--pink2) 42%,var(--line));}
.bn-tray-empty{width:100%;padding:18px 0;text-align:center;font-size:12px;font-weight:700;color:var(--muted);}
.bn-bank{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;}
.bn-tile{min-width:48px;display:flex;flex-direction:column;align-items:center;gap:1px;padding:8px 13px 7px;border-radius:14px;color:var(--ink);background:var(--s);border:1.5px solid var(--line);box-shadow:0 3px 0 color-mix(in srgb,var(--pink2) 18%,var(--line));transition:transform .12s,box-shadow .12s,opacity .2s;}
.bn-tile:active{transform:translateY(2px) scale(.97);box-shadow:none;}
.bn-tile .jp{font-family:${JPF};font-size:19px;font-weight:900;line-height:1.35;}
.bn-tile .id{font-size:10px;font-weight:700;color:var(--muted);}
.bn-tile.prt{background:color-mix(in srgb,var(--purple) 14%,var(--s));border-color:color-mix(in srgb,var(--purple) 52%,var(--line));box-shadow:0 3px 0 color-mix(in srgb,var(--purple) 26%,var(--line));}
.bn-tile.prt .jp{font-size:22px;color:color-mix(in srgb,var(--purple) 55%,var(--ink));}
.bn-tile.used{opacity:.2;pointer-events:none;box-shadow:none;}
.bn-tray .bn-tile:disabled{pointer-events:none;}
.bn-act{display:flex;gap:8px;margin-top:14px;}
.bn-act button{flex:1;display:flex;align-items:center;justify-content:center;gap:8px;padding:13px 10px;border-radius:15px;font-size:13px;font-weight:900;color:var(--ink);background:var(--s);border:1.5px solid var(--line);}
.bn-act button.go{flex:1.6;color:#fff;background:var(--grad);border-color:transparent;box-shadow:0 8px 18px color-mix(in srgb,var(--pink2) 26%,transparent);}
.bn-act button:disabled{opacity:.4;box-shadow:none;}

/* ---------- Rakit: pembahasan ---------- */
.bn-res{margin-top:14px;padding:14px;border-radius:24px;background:var(--s);border:2px solid var(--line);animation:bnUp .35s cubic-bezier(.2,.9,.3,1) both;}
.bn-res.ok{border-color:color-mix(in srgb,var(--good,#278c68) 62%,var(--line));}
.bn-res.bad{border-color:var(--bn-red-ln);}
.bn-res-hd{display:flex;align-items:center;gap:11px;}
.bn-res-hd>i{font-size:26px;}
.bn-res.ok .bn-res-hd>i{color:var(--good,#278c68);}
.bn-res.bad .bn-res-hd>i{color:var(--bn-red);}
.bn-res-hd b{display:block;font-size:17px;font-weight:900;color:var(--ink);}
.bn-res-hd small{display:block;margin-top:1px;font-size:12px;font-weight:700;color:var(--muted);}
.bn-sent{display:flex;align-items:center;gap:10px;padding:12px 13px;border-radius:17px;background:var(--s2);border:1.5px solid var(--line);}
.bn-sent .jp{flex:1;min-width:0;font-family:${JPF};font-size:clamp(18px,5.4vw,22px);font-weight:800;line-height:1.75;color:var(--ink);overflow-wrap:anywhere;}
.bn-sent.user{border-color:var(--bn-red-ln);}
.bn-sent.right{border-color:var(--bn-blue-ln);}
.bn-sent.user .tag,.bn-sent.right .tag{display:none;}
.bn-lab{display:flex;align-items:center;gap:7px;margin:14px 2px 6px;font-size:10.5px;font-weight:900;letter-spacing:.14em;}
.bn-lab.u{color:var(--bn-red);}
.bn-lab.c{color:var(--bn-blue);}
.bn-lab.w{color:var(--muted);}
.bn-rom{margin:7px 3px 0;font-size:12.5px;font-weight:700;color:var(--muted);}
.bn-arti{margin:2px 3px 0;font-size:13.5px;font-weight:800;color:var(--ink);}
.bn-why{display:flex;gap:12px;align-items:flex-start;margin-top:10px;padding:12px;border-radius:18px;background:var(--s2);border:1.5px solid var(--line);}
.bn-swap{flex:none;display:flex;flex-direction:column;align-items:center;gap:3px;padding-top:2px;}
.bn-swap .bn-r,.bn-swap .bn-b{font-family:${JPF};font-size:21px;padding:2px 9px;}
.bn-swap i{font-size:11px;color:var(--muted);}
.bn-why-t{min-width:0;font-size:12.8px;font-weight:600;line-height:1.65;color:var(--ink);}
.bn-why-t>b{font-family:${JPF};font-size:14px;font-weight:900;}
.bn-why-t>small{font-size:11.5px;font-weight:700;color:var(--muted);margin-left:4px;}
.bn-why-t p{margin:4px 0 0;}
.bn-why-t .r{font-weight:800;color:var(--ink);}
.bn-why-t .m{margin-top:6px;padding-top:6px;border-top:1px dashed color-mix(in srgb,var(--pink2) 28%,var(--line));font-size:12px;color:var(--muted);}
.bn-why-t .m b{color:var(--pink2);font-family:${JPF};}
.bn-why.order .bn-swap{font-size:20px;color:var(--pink2);}
.bn-legend{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:12px;font-size:11.5px;font-weight:700;color:var(--muted);}
.bn-alt{margin-top:10px;font-size:12px;font-weight:700;color:var(--muted);}
.bn-alt b{color:var(--ink);}
.bn-next{display:flex;gap:8px;margin-top:14px;}
.bn-next button{flex:1;display:flex;align-items:center;justify-content:center;gap:8px;padding:13px 10px;border-radius:15px;font-size:13px;font-weight:900;color:var(--ink);background:var(--s);border:1.5px solid var(--line);}
.bn-next button.go{color:#fff;background:var(--grad);border-color:transparent;box-shadow:0 8px 18px color-mix(in srgb,var(--pink2) 26%,transparent);}
.bn-fin{text-align:center;padding:6px 0 2px;}
.bn-fin-s{font-size:48px;font-weight:900;line-height:1;color:var(--pink2);}
.bn-fin h4{margin:8px 0 4px;font-size:17px;font-weight:900;color:var(--ink);}
.bn-fin p{margin:0;font-size:12.8px;line-height:1.6;color:var(--muted);font-weight:600;}

.bn-petal{position:fixed;z-index:10010;pointer-events:none;font-size:20px;animation:bnFall 1.3s ease-out forwards;}
.bn-toast{position:fixed;left:50%;bottom:calc(30px + env(safe-area-inset-bottom));transform:translateX(-50%) translateY(20px);z-index:10011;padding:11px 18px;border-radius:999px;font-size:12.5px;font-weight:900;color:#fff;background:color-mix(in srgb,var(--ink) 90%,#000);box-shadow:0 10px 24px #0005;opacity:0;pointer-events:none;transition:.28s;}
.bn-toast.show{opacity:1;transform:translateX(-50%) translateY(0);}

@keyframes bnIn{from{opacity:0;transform:translateY(18px);}to{opacity:1;transform:none;}}
@keyframes bnUp{from{opacity:0;transform:translateY(14px);}to{opacity:1;transform:none;}}
@keyframes bnFloat{0%,100%{transform:translateY(0);}50%{transform:translateY(-4px);}}
@keyframes bnPop{from{transform:scale(0);}to{transform:scale(1);}}
@keyframes bnFall{0%{opacity:1;transform:translate(0,0) rotate(0);}100%{opacity:0;transform:translate(var(--dx,0),var(--dy,-120px)) rotate(var(--r,200deg));}}
@media(max-width:380px){.bn-grid{gap:9px;}.bn-card{padding:11px;}}
@media(prefers-reduced-motion:reduce){#bnOverlay.open,.bn-card,.bn-pk,.bn-sec,.bn-pane,.bn-hanko,.bn-bigtile,.bn-res{animation:none!important;}.bn-petal{display:none;}}
`;
    document.head.appendChild(st);
  }

  /* ======================= HALAMAN UTAMA ======================= */
  function libHtml() {
    const mix = [100, 60, 20, 80];
    const cards = TOPICS.map((t, i) => {
      const ok = !!state.done[t.id];
      return (
        '<button type="button" class="bn-card' + (ok ? " ok" : "") + '" data-bn-open="' + t.id + '" style="--m:' + mix[i % mix.length] + "%;--d:" + (i * 0.05).toFixed(2) + 's">' +
        (ok ? '<span class="bn-tick">' + fa("check") + "</span>" : "") +
        '<span class="bn-card-tile"><b>' + esc(t.tile) + "</b></span>" +
        '<span class="bn-card-b"><b>' + esc(t.name) + "</b><small>" + esc(t.tag) + " · " + (ok ? "Sudah dipahami" : "Belum dipelajari") + "</small></span></button>"
      );
    }).join("");
    return (
      '<div class="bn-pane">' +
      '<div class="bn-head"><h3>' + fa("book-open") + "Pola Kalimat</h3></div>" +
      '<p class="bn-hint">Ketuk kartu untuk belajar satu pola dengan bahasa gampang. Semuanya diringkas dari catatan Notion.</p>' +
      '<div class="bn-grid">' + cards + "</div></div>"
    );
  }

  function rakitHtml() {
    const cards = PAKETS.map((p, i) => {
      const total = paketTotal(p);
      const sc = state.rakit[p.id];
      const full = sc != null && sc >= total;
      return (
        '<button type="button" class="bn-pk' + (full ? " full" : "") + '" data-bn-pkt="' + p.id + '" style="--d:' + (i * 0.05).toFixed(2) + 's">' +
        '<span class="bn-pk-n">' + p.n + "</span>" +
        '<span class="bn-pk-b"><b>' + esc(p.title) + "</b><small>" + esc(p.desc) + '</small><div class="bn-pk-p">' + esc(p.parts.join(" ")) + "</div></span>" +
        '<span class="bn-pk-s"><b>' + (sc != null ? sc + "/" + total : "–/" + total) + "</b>" + (full ? "tuntas" : "terbaik") + "</span></button>"
      );
    }).join("");
    return (
      '<div class="bn-pane">' +
      '<div class="bn-head"><h3>' + fa("puzzle-piece") + "Rakit Bunpou</h3></div>" +
      '<p class="bn-hint">Susun kepingan kata menjadi kalimat Jepang yang tepat.</p>' +
      '<div class="bn-intro">' + fa("lightbulb") + "<p>Kamu diberi kalimat Indonesia. Ketuk kepingan kata <b>dan partikelnya</b> sesuai urutan. Awas, ada <b>partikel jebakan</b>! Kalau salah, kamu dapat pembahasan: pilihanmu <span class=\"bn-r\">merah</span>, jawaban benar <span class=\"bn-b\">biru</span>.</p></div>" +
      '<div class="bn-pks">' + cards + "</div></div>"
    );
  }

  function renderMain() {
    const host = $("bnHost");
    if (!host) return;
    ensureStyles();
    const d = doneCount();
    const pct = Math.round((d / TOPICS.length) * 100);
    const scroller = document.scrollingElement || document.documentElement;
    const keep = scroller ? scroller.scrollTop : 0;
    host.innerHTML =
      '<div class="bn-wrap">' +
      '<section class="bn-hero"><span class="bn-wm">文</span>' +
      '<div class="bn-hero-row"><span class="bn-hanko"><b>文</b></span><div><h2>Bunpou<small>文法</small></h2><p>Pahami susunan kalimat Jepang dengan bahasa gampang, lalu latih merakitnya.</p></div></div>' +
      '<div class="bn-prog"><div class="bn-prog-top"><b>PENGUASAAN BUNPOU</b><span>' + d + " / " + TOPICS.length + ' dipahami</span></div><div class="bn-bar"><i style="width:' + pct + '%"></i></div></div>' +
      '<div class="bn-stats"><span>' + fa("star") + d + " dipahami</span><span>" + fa("puzzle-piece") + rakitDoneCount() + "/" + PAKETS.length + " rakit tuntas</span><span>" + fa("book") + TOPICS.length + " pola</span></div>" +
      "</section>" +
      '<div class="bn-tabs"><button type="button" data-bn-tab="lib"' + (tab === "lib" ? ' class="on"' : "") + ">" + fa("book-open") + 'Pola Kalimat</button><button type="button" data-bn-tab="rakit"' + (tab === "rakit" ? ' class="on"' : "") + ">" + fa("puzzle-piece") + "Rakit Bunpou</button></div>" +
      (tab === "lib" ? libHtml() : rakitHtml()) +
      "</div>";
    if (scroller) scroller.scrollTop = keep;
    updateHomeCard();
  }

  function updateHomeCard() {
    try {
      const sub = document.querySelector('.hs-card[data-hs="bunpou"] .hs-sub');
      if (sub) sub.innerHTML = "Pola Kalimat &amp; Rakit Bunpou · <b>" + TOPICS.length + "</b> pola";
    } catch (_) {}
  }

  function onHostClick(e) {
    const t = e.target.closest("[data-bn-tab]");
    if (t) {
      tab = t.getAttribute("data-bn-tab");
      renderMain();
      return;
    }
    const o = e.target.closest("[data-bn-open]");
    if (o) {
      openTopic(o.getAttribute("data-bn-open"));
      return;
    }
    const p = e.target.closest("[data-bn-pkt]");
    if (p) openPaket(p.getAttribute("data-bn-pkt"));
  }

  /* ======================= OVERLAY ======================= */
  let curView = null; /* {type:"t"|"r", id} */
  let qz = null;
  let bnPushed = false;

  function ensureOverlay() {
    let ov = $("bnOverlay");
    if (ov) return ov;
    ov = document.createElement("div");
    ov.id = "bnOverlay";
    ov.setAttribute("role", "dialog");
    ov.setAttribute("aria-modal", "true");
    document.body.appendChild(ov);
    ov.onclick = onOverlayClick;
    return ov;
  }
  function toast(msg) {
    let t = $("bnToast");
    if (!t) {
      t = document.createElement("div");
      t.id = "bnToast";
      t.className = "bn-toast";
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove("show"), 2200);
  }
  function burst(el) {
    try {
      if (window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches) return;
      const r = el.getBoundingClientRect();
      const em = ["🌸", "✨", "🎉", "🌸", "⭐"];
      for (let i = 0; i < 14; i++) {
        const s = document.createElement("span");
        s.className = "bn-petal";
        s.textContent = em[i % em.length];
        s.style.left = r.left + r.width * (0.1 + Math.random() * 0.8) + "px";
        s.style.top = r.top + r.height / 2 + "px";
        s.style.setProperty("--dx", (Math.random() * 160 - 80).toFixed(0) + "px");
        s.style.setProperty("--dy", (-60 - Math.random() * 140).toFixed(0) + "px");
        s.style.setProperty("--r", (Math.random() * 360 - 180).toFixed(0) + "deg");
        document.body.appendChild(s);
        setTimeout(() => s.remove(), 1400);
      }
    } catch (_) {}
  }

  /* ---------- Detail pola kalimat ---------- */
  const roleBlk = (k, txt, small) =>
    '<span class="bn-blk k-' + k + '"><b>' + esc(txt) + "</b><em>" + esc(small || k) + "</em></span>";

  function flowHtml(t) {
    return t.flow
      .map((row) => {
        const sep = row.plus ? '<span class="sep">+</span>' : '<span class="sep">' + fa("arrow-right") + "</span>";
        return (
          '<div class="bn-flow"><div class="bn-flow-l">' + esc(row.label) + '</div><div class="bn-chain">' +
          row.items.map((it) => roleBlk(it.k, it.t)).join(sep) +
          "</div></div>"
        );
      })
      .join("");
  }
  function elemsHtml(t) {
    return (t.elems || [])
      .map(
        (e) =>
          '<div class="bn-el"><span class="bn-el-k k-' + e.k + '">' + esc(e.k) + '</span><div class="bn-el-b"><b>' + esc(e.name) + "</b><small>" + esc(e.simple) + " · <span>" + esc(e.ex) + "</span></small></div></div>"
      )
      .join("");
  }
  function parseHtml(t) {
    return t.parse
      .map((s) => {
        const jp = s.lang === "jp";
        const say = jp ? s.chunks.map((c) => c.t).join(" ") : "";
        const blocks = s.chunks
          .map(
            (c) =>
              '<span class="bn-pblk k-' + c.k + (jp ? "" : " id") + '"><em>' + esc(c.k) + "</em><b>" + esc(c.t) + "</b>" +
              (jp ? "<span>" + esc(c.rom) + '</span><span class="r">' + esc(c.arti) + "</span>" : "") +
              "</span>"
          )
          .join("");
        return (
          '<div class="bn-parse"' + (jp ? ' data-bn-say="' + esc(say) + '"' : "") + '><div class="bn-parse-l"><span>' + (jp ? "BAHASA JEPANG" : "BAHASA INDONESIA") + "</span>" +
          (jp ? '<span class="bn-snd">' + fa("volume-high") + "</span>" : "") + "</div>" +
          '<div class="bn-pchain">' + blocks + "</div>" +
          (jp
            ? '<div class="bn-pfull"><div class="jp">' + esc(say) + "。</div><div class=\"rom\">" + esc(s.rom) + '</div><div class="ar">' + esc(s.arti) + "</div></div>"
            : '<div class="bn-pfull"><div class="ar">' + esc(s.arti) + "</div></div>") +
          "</div>"
        );
      })
      .join("");
  }

  function topicHtml(t) {
    const idx = TOPICS.indexOf(t);
    const prev = TOPICS[idx - 1];
    const next = TOPICS[idx + 1];
    const ok = !!state.done[t.id];
    const secs = [
      ["bnS0", "bullseye", "Intinya"],
      ["bnS1", "cubes", "Susunan"],
      ["bnS2", "magnifying-glass", "Bedah"],
      ["bnS3", "lightbulb", "Catatan"],
      ["bnS4", "puzzle-piece", "Latihan"]
    ];
    const toc = secs.map((s) => '<button type="button" data-bn-goto="' + s[0] + '">' + fa(s[1]) + s[2] + "</button>").join("");
    return (
      '<div class="bn-top"><button type="button" class="bn-back" data-bn-close="1">← Pola Kalimat</button>' +
      '<div class="bn-top-t"><b>' + esc(t.name) + "</b><small>" + esc(t.tag) + "</small></div></div>" +
      '<div class="bn-scroll" id="bnScroll"><div class="bn-dwrap">' +
      '<section class="bn-dhero"><span class="bn-wm">文</span><div class="bn-dhero-row"><span class="bn-bigtile"><b class="' + (t.tile.length === 1 ? "one" : "") + '">' + esc(t.tile) + "</b></span>" +
      "<div><h2>" + esc(t.name) + '</h2><div class="bn-dhero-sub">Pola ' + (idx + 1) + " dari " + TOPICS.length + "</div></div></div>" +
      '<span class="bn-status' + (ok ? " ok" : "") + '" id="bnStatus">' + (ok ? fa("check") + " Sudah dipahami" : fa("book-open") + " Belum dipelajari") + "</span></section>" +
      '<div class="bn-toc">' + toc + "</div>" +
      /* Intinya */
      '<section class="bn-sec" id="bnS0"><div class="bn-sec-hd"><span class="bn-sec-ico">' + fa("bullseye") + "</span><h3>Intinya</h3></div>" +
      '<div class="bn-gist">' + t.gist + "</div>" +
      '<div class="bn-baby"><div class="bn-baby-lbl">' + fa("baby") + "BAHASA GAMPANGNYA</div><p>" + t.baby + "</p></div>" +
      '<div class="bn-memo">' + fa("brain") + "<div><small>CARA INGAT</small>" + t.memo + "</div></div></section>" +
      /* Susunan */
      '<section class="bn-sec" id="bnS1"><div class="bn-sec-hd"><span class="bn-sec-ico">' + fa("cubes") + "</span><h3>Susunan</h3></div>" +
      flowHtml(t) + elemsHtml(t) + "</section>" +
      /* Bedah */
      '<section class="bn-sec" id="bnS2"><div class="bn-sec-hd"><span class="bn-sec-ico">' + fa("magnifying-glass") + "</span><h3>Bedah kalimat</h3></div>" +
      parseHtml(t) + "</section>" +
      /* Catatan */
      '<section class="bn-sec" id="bnS3"><div class="bn-sec-hd"><span class="bn-sec-ico">' + fa("lightbulb") + "</span><h3>Catatan penting</h3></div><ol class=\"bn-notes\">" +
      t.notes.map((n) => "<li>" + n + "</li>").join("") + "</ol></section>" +
      /* Latihan */
      '<section class="bn-sec" id="bnS4"><div class="bn-sec-hd"><span class="bn-sec-ico">' + fa("puzzle-piece") + "</span><h3>Latihan</h3></div>" +
      '<button type="button" class="bn-cta" data-bn-pkt="' + esc(t.rakit || "p1") + '">' + fa("puzzle-piece") + "<div><b>Coba Rakit Bunpou</b><small>Susun kalimat Jepang dari kepingan kata</small></div>" + fa("arrow-right") + "</button></section>" +
      '<button type="button" class="bn-done' + (ok ? " ok" : "") + '" id="bnDoneBtn" data-bn-done="' + t.id + '">' + (ok ? "✓ Sudah dipahami (ketuk untuk batalkan)" : "✓ Tandai sudah dipahami") + "</button>" +
      '<div class="bn-pn"><button type="button" ' + (prev ? 'data-bn-open="' + prev.id + '"' : "disabled") + ">← " + (prev ? esc(prev.tile) : "") + '</button><button type="button" ' + (next ? 'data-bn-open="' + next.id + '"' : "disabled") + ">" + (next ? esc(next.tile) : "") + " →</button></div>" +
      '<p class="bn-end">がんばろう！<br>Tap kalimat Jepang untuk mendengar pengucapannya.</p>' +
      "</div></div>"
    );
  }

  /* ---------- Rakit: logika ---------- */
  function shuffle(a) {
    const r = a.slice();
    for (let i = r.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = r[i];
      r[i] = r[j];
      r[j] = t;
    }
    return r;
  }
  function pickQuestions(p) {
    if (p.mix) return shuffle(QUESTIONS).slice(0, Math.min(p.mix, QUESTIONS.length));
    return QUESTIONS.filter((q) => q.pk === p.id);
  }
  function makeBank(q) {
    const artiOf = {};
    q.chunks.forEach((c) => (artiOf[c.w] = c.arti));
    const items = q.tokens.concat(q.extra).map((t, i) => ({ id: "t" + i, t: t, prt: PSET.has(t), arti: PSET.has(t) ? "" : artiOf[t] || "" }));
    let bank = shuffle(items);
    for (let n = 0; n < 5 && bank.map((x) => x.t).join("|").indexOf(q.key) === 0; n++) bank = shuffle(items);
    return bank;
  }
  function startQuiz(p) {
    const list = pickQuestions(p);
    qz = { p: p, list: list, i: 0, score: 0, res: [], bank: null, tray: [], checked: false, out: null };
    nextBank();
  }
  function nextBank() {
    const q = qz.list[qz.i];
    qz.bank = q ? makeBank(q) : null;
    qz.tray = [];
    qz.checked = false;
    qz.out = null;
  }
  function toChunks(tokens) {
    const out = [];
    tokens.forEach((t) => {
      if (PSET.has(t)) {
        const last = out[out.length - 1];
        if (last && last.w && !last.p) last.p = t;
        else out.push({ w: "", p: t });
      } else out.push({ w: t, p: null });
    });
    return out;
  }
  function sentHtml(chunks, marks) {
    let h = "";
    const n = chunks.length;
    chunks.forEach((c, i) => {
      h += esc(c.w || "");
      if (c.p) {
        const m = marks && marks[i];
        h += m ? '<span class="bn-' + (m === "r" ? "r" : "b" + (m === "miss" ? " bn-miss" : "")) + '">' + esc(c.p) + "</span>" : esc(c.p);
      }
      if (c.sfx) h += esc(c.sfx);
      else if (i < n - 1) h += " ";
    });
    return h + "。";
  }
  const speakText = (chunks) => chunks.map((c) => (c.w || "") + (c.p || "") + (c.sfx || "")).join(" ");

  function evaluate(q, tokens) {
    const key = tokens.join("|");
    if (key === q.key) return { ok: true, alt: false };
    if (q.alts.indexOf(key) >= 0) return { ok: true, alt: true };
    return { ok: false, diag: diagnose(q, tokens) };
  }

  function diagnose(q, tokens) {
    const uc = toChunks(tokens);
    const cc = q.chunks;
    const markU = uc.map(() => "");
    const markC = cc.map((c) => (c.p ? "b" : ""));
    const issues = [];
    cc.forEach((c, ci) => {
      const ui = uc.findIndex((u) => u.w === c.w);
      if (ui < 0) {
        issues.push({ t: "missing", c: c });
        if (c.p) markC[ci] = "miss";
        return;
      }
      const u = uc[ui];
      if (c.p) {
        if (u.p === c.p) markU[ui] = "b";
        else {
          markC[ci] = "miss";
          if (u.p) {
            markU[ui] = "r";
            issues.push({ t: "swap", c: c, u: u });
          } else issues.push({ t: "nopart", c: c, u: u });
        }
      } else if (u.p) {
        markU[ui] = "r";
        issues.push({ t: "extra", c: c, u: u });
      }
    });
    uc.forEach((u, ui) => {
      if (!u.w && u.p) {
        markU[ui] = "r";
        issues.push({ t: "orphan", u: u });
      }
    });
    const cw = cc.map((c) => c.w);
    const uw = uc.map((u) => u.w).filter((w) => w && cw.indexOf(w) >= 0);
    const cwf = cw.filter((w) => uw.indexOf(w) >= 0);
    const orderBad = uw.join("|") !== cwf.join("|");
    if (orderBad) issues.push({ t: "order" });
    return { uc: uc, markU: markU, markC: markC, issues: issues, orderBad: orderBad };
  }

  function issueHtml(q, it) {
    const arti = (c) => (c && c.arti ? "<small>(" + esc(c.arti) + ")</small>" : "");
    const memo = (ch) => {
      const m = pInfo(ch).memo;
      return m ? '<div class="m">' + fa("brain") + " Cara ingat: " + m + "</div>" : "";
    };
    if (it.t === "swap") {
      return (
        '<div class="bn-why"><div class="bn-swap"><span class="bn-r">' + esc(it.u.p) + "</span>" + fa("arrow-down") + '<span class="bn-b">' + esc(it.c.p) + "</span></div>" +
        '<div class="bn-why-t"><b>' + esc(it.c.w) + "</b>" + arti(it.c) +
        "<p>Kamu memakai <span class=\"bn-r\">" + esc(it.u.p) + "</span> (" + esc(pInfo(it.u.p).name) + "). Yang tepat <span class=\"bn-b\">" + esc(it.c.p) + "</span> (" + esc(pInfo(it.c.p).name) + ").</p>" +
        '<p class="r">' + esc(it.c.why) + "</p>" + memo(it.c.p) + "</div></div>"
      );
    }
    if (it.t === "nopart") {
      return (
        '<div class="bn-why"><div class="bn-swap"><span class="bn-b">' + esc(it.c.p) + '</span></div><div class="bn-why-t"><b>' + esc(it.c.w) + "</b>" + arti(it.c) +
        '<p>Setelah kata ini seharusnya ada <span class="bn-b">' + esc(it.c.p) + "</span>, tapi belum kamu pasang.</p>" +
        '<p class="r">' + esc(it.c.why) + "</p>" + memo(it.c.p) + "</div></div>"
      );
    }
    if (it.t === "extra") {
      return (
        '<div class="bn-why"><div class="bn-swap"><span class="bn-r">' + esc(it.u.p) + '</span></div><div class="bn-why-t"><b>' + esc(it.c.w) + "</b>" + arti(it.c) +
        '<p>Kata ini <b>tidak</b> perlu partikel. Kamu menambahkan <span class="bn-r">' + esc(it.u.p) + "</span> di belakangnya.</p>" +
        '<p class="r">Kata kerja atau predikat menutup kalimat, jadi tidak diberi partikel.</p></div></div>'
      );
    }
    if (it.t === "orphan") {
      return (
        '<div class="bn-why"><div class="bn-swap"><span class="bn-r">' + esc(it.u.p) + '</span></div><div class="bn-why-t"><b>Partikel berdiri sendiri</b>' +
        '<p class="r">Partikel harus menempel di belakang kata yang ditandainya, bukan di awal atau berderet dengan partikel lain.</p></div></div>'
      );
    }
    if (it.t === "missing") {
      return (
        '<div class="bn-why"><div class="bn-swap"><span class="bn-b">' + esc(it.c.p || "…") + '</span></div><div class="bn-why-t"><b>' + esc(it.c.w) + "</b>" + arti(it.c) +
        "<p>Bagian ini belum kamu pakai.</p>" + (it.c.why ? '<p class="r">' + esc(it.c.why) + "</p>" : "") + "</div></div>"
      );
    }
    if (it.t === "order") {
      return (
        '<div class="bn-why order"><div class="bn-swap">' + fa("arrows-left-right") + '</div><div class="bn-why-t"><b>Urutan belum pas</b>' +
        '<p class="r">Pola Jepang: <b>S → O → V</b>. Kata kerja ada di ujung. Susunan yang benar: ' + q.chunks.map((c) => esc(c.w + (c.p || ""))).join(" → ") + "</p></div></div>"
      );
    }
    return "";
  }

  function resultHtml(q, out) {
    const speak = '<button type="button" class="bn-snd" data-bn-say="' + esc(speakText(q.chunks)) + '" aria-label="Dengarkan">' + fa("volume-high") + "</button>";
    const allB = q.chunks.map((c) => (c.p ? "b" : ""));
    const right =
      '<div class="bn-sent right"><div class="jp">' + sentHtml(q.chunks, out.ok ? allB : out.diag.markC) + "</div>" + speak + "</div>" +
      '<div class="bn-rom">' + esc(q.rom) + '</div><div class="bn-arti">' + esc(q.id) + "</div>";
    if (out.ok) {
      return (
        '<div class="bn-res ok"><div class="bn-res-hd">' + fa("circle-check") + "<div><b>Tepat!</b><small>Susunan dan partikelmu sudah benar.</small></div></div>" +
        '<div class="bn-lab c">' + fa("circle-check") + "KALIMAT JEPANGNYA</div>" + right +
        (out.alt ? '<div class="bn-alt">Cara lain yang juga benar: <b>' + esc(sentHtml(q.chunks, null).replace(/。$/, "")) + "</b></div>" : "") +
        "</div>"
      );
    }
    const d = out.diag;
    const n = d.issues.length || 1;
    const userSent = d.uc.length ? sentHtml(d.uc, d.markU) : "(belum menyusun apa pun)";
    return (
      '<div class="bn-res bad"><div class="bn-res-hd">' + fa("circle-xmark") + "<div><b>Belum tepat</b><small>" + n + " hal yang perlu diperbaiki</small></div></div>" +
      '<div class="bn-lab u">' + fa("user") + "JAWABANMU</div>" +
      '<div class="bn-sent user"><div class="jp">' + userSent + "</div></div>" +
      '<div class="bn-lab c">' + fa("circle-check") + "JAWABAN YANG BENAR</div>" + right +
      '<div class="bn-lab w">' + fa("circle-question") + "KENAPA SALAH?</div>" +
      (d.issues.map((it) => issueHtml(q, it)).join("") || '<div class="bn-why"><div class="bn-why-t"><p class="r">Susunanmu belum sama dengan jawaban yang benar. Cocokkan lagi urutan kata dan partikelnya.</p></div></div>') +
      '<div class="bn-legend"><span><span class="bn-r">Merah</span> = pilihanmu yang keliru</span><span><span class="bn-b">Biru</span> = partikel yang benar</span></div></div>'
    );
  }

  function tileHtml(it, attr, disabled, used) {
    return (
      '<button type="button" class="bn-tile' + (it.prt ? " prt" : "") + (used ? " used" : "") + '" ' + attr + '="' + it.id + '"' + (disabled ? " disabled" : "") + '><span class="jp">' + esc(it.t) + "</span>" +
      (it.arti ? '<span class="id">' + esc(it.arti) + "</span>" : "") + "</button>"
    );
  }

  function quizHtml() {
    const total = qz.list.length;
    const dots =
      '<div class="bn-qdots">' +
      qz.list.map((_, i) => '<i class="' + (i < qz.res.length ? (qz.res[i] ? "ok" : "bad") : i === qz.i ? "cur" : "") + '"></i>').join("") +
      "</div>";
    if (qz.i >= total) {
      const sc = qz.score;
      const msg =
        sc === total ? ["Sempurna!", "Semua kalimat tersusun benar. Partikelmu sudah tajam."] : sc >= total - 1 ? ["Hampir sempurna!", "Tinggal sedikit lagi. Ulangi untuk memantapkan partikel yang tadi meleset."] : ["Tetap semangat!", "Baca lagi pola kalimat dan catatan partikel, lalu coba rakit ulang."];
      return (
        '<div class="bn-qp"><span>HASIL RAKIT</span>' + dots + "</div>" +
        '<div class="bn-sec" style="animation:none"><div class="bn-fin"><div class="bn-fin-s">' + sc + " / " + total + "</div><h4>" + msg[0] + "</h4><p>" + msg[1] + "</p></div>" +
        '<div class="bn-next"><button type="button" data-bn-close="1">' + fa("list") + 'Daftar</button><button type="button" class="go" data-bn-retry="1">' + fa("rotate-right") + "Ulangi</button></div></div>"
      );
    }
    const q = qz.list[qz.i];
    const trayItems = qz.tray.map((id) => qz.bank.find((b) => b.id === id)).filter(Boolean);
    const tray =
      '<div class="bn-tray">' +
      (trayItems.length ? trayItems.map((it) => tileHtml(it, "data-bn-untile", qz.checked, false)).join("") : '<div class="bn-tray-empty">' + fa("hand-pointer") + " Ketuk kepingan di bawah untuk menyusun kalimat</div>") +
      "</div>";
    let h =
      '<div class="bn-qp"><span>SOAL ' + (qz.i + 1) + " / " + total + "</span>" + dots + "</div>" +
      '<div class="bn-ask"><small>' + fa("language") + "TULISKAN DALAM BAHASA JEPANG</small><p>" + esc(q.id) + "</p></div>" + tray;
    if (!qz.checked) {
      h +=
        '<div class="bn-bank">' + qz.bank.map((it) => tileHtml(it, "data-bn-tile", false, qz.tray.indexOf(it.id) >= 0)).join("") + "</div>" +
        '<div class="bn-act"><button type="button" data-bn-clear="1"' + (qz.tray.length ? "" : " disabled") + ">" + fa("eraser") + 'Hapus</button><button type="button" class="go" data-bn-check="1"' + (qz.tray.length >= 2 ? "" : " disabled") + ">" + fa("check") + "Cek jawaban</button></div>";
    } else {
      h += resultHtml(q, qz.out) +
        '<div class="bn-next"><button type="button" class="go" data-bn-qnext="1">' + (qz.i + 1 >= total ? "Lihat hasil" : "Lanjut") + " " + fa("arrow-right") + "</button></div>";
    }
    return h;
  }
  function paintQuiz() {
    const el = $("bnQuiz");
    if (el) el.innerHTML = quizHtml();
  }

  function paketViewHtml(p) {
    return (
      '<div class="bn-top"><button type="button" class="bn-back" data-bn-close="1">← Rakit Bunpou</button>' +
      '<div class="bn-top-t"><b>Paket ' + p.n + " · " + esc(p.title) + "</b><small>" + esc(p.parts.join(" ")) + "</small></div></div>" +
      '<div class="bn-scroll" id="bnScroll"><div class="bn-dwrap"><div id="bnQuiz"></div></div></div>'
    );
  }

  /* ---------- Scroll-spy ---------- */
  let spy = null;
  function bindSpy() {
    spy = null;
    const sc = $("bnScroll");
    const ov = $("bnOverlay");
    if (!sc || !ov) return;
    const toc = ov.querySelector(".bn-toc");
    if (!toc) return;
    const btns = Array.from(toc.querySelectorAll("[data-bn-goto]"));
    if (!btns.length) return;
    const my = { sc: sc, toc: toc, btns: btns, idx: -1, lock: 0, raf: 0 };
    spy = my;
    setSpy(0, true);
    sc.addEventListener(
      "scroll",
      () => {
        if (my.raf) return;
        my.raf = requestAnimationFrame(() => {
          my.raf = 0;
          if (Date.now() < my.lock) return;
          updateSpy();
        });
      },
      { passive: true }
    );
  }
  function updateSpy() {
    if (!spy) return;
    const top = spy.sc.getBoundingClientRect().top;
    let a = 0;
    spy.btns.forEach((b, i) => {
      const el = $(b.getAttribute("data-bn-goto"));
      if (el && el.getBoundingClientRect().top - top <= 120) a = i;
    });
    if (spy.sc.scrollTop + spy.sc.clientHeight >= spy.sc.scrollHeight - 4) a = spy.btns.length - 1;
    setSpy(a);
  }
  function setSpy(i, force) {
    if (!spy || (!force && i === spy.idx)) return;
    spy.idx = i;
    spy.btns.forEach((b, j) => b.classList.toggle("on", j === i));
    const b = spy.btns[i];
    try {
      spy.toc.scrollTo({ left: b.offsetLeft - (spy.toc.clientWidth - b.offsetWidth) / 2, behavior: "smooth" });
    } catch (_) {}
  }

  /* ---------- Buka / tutup ---------- */
  function pushHistory() {
    try {
      if (!bnPushed && window.history && typeof window.history.pushState === "function") {
        window.history.pushState({ __hanaBunpou: true }, "", window.location.href);
        bnPushed = true;
      }
    } catch (_) {}
  }
  function showOverlay(html) {
    ensureStyles();
    const ov = ensureOverlay();
    stopSpeech();
    ov.innerHTML = html;
    ov.classList.add("open");
    const sc = $("bnScroll");
    if (sc) sc.scrollTop = 0;
    bindSpy();
    pushHistory();
  }
  function openTopic(id) {
    const t = topicById(id);
    if (!t) return;
    curView = { type: "t", id: id };
    qz = null;
    showOverlay(topicHtml(t));
  }
  function openPaket(id) {
    const p = paketById(id);
    if (!p) return;
    curView = { type: "r", id: id };
    startQuiz(p);
    showOverlay(paketViewHtml(p));
    paintQuiz();
  }
  function closeOverlay(viaButton) {
    stopSpeech();
    if (viaButton && bnPushed) {
      try {
        window.history.back();
        return;
      } catch (_) {
        bnPushed = false;
      }
    }
    const ov = $("bnOverlay");
    if (ov) ov.classList.remove("open");
    curView = null;
    qz = null;
  }
  window.addEventListener(
    "popstate",
    (e) => {
      const ov = $("bnOverlay");
      if (bnPushed && ov && ov.classList.contains("open")) {
        bnPushed = false;
        e.stopImmediatePropagation();
        stopSpeech();
        ov.classList.remove("open");
        curView = null;
        qz = null;
      } else if (bnPushed) {
        bnPushed = false;
      }
    },
    true
  );

  function refreshOverlayStatus() {
    if (!curView || curView.type !== "t") return;
    const ok = !!state.done[curView.id];
    const st = $("bnStatus");
    if (st) {
      st.classList.toggle("ok", ok);
      st.innerHTML = ok ? fa("check") + " Sudah dipahami" : fa("book-open") + " Belum dipelajari";
    }
    const b = $("bnDoneBtn");
    if (b) {
      b.classList.toggle("ok", ok);
      b.textContent = ok ? "✓ Sudah dipahami (ketuk untuk batalkan)" : "✓ Tandai sudah dipahami";
    }
  }

  function onOverlayClick(e) {
    const ov = $("bnOverlay");
    if (e.target.closest("[data-bn-close]")) {
      closeOverlay(true);
      return;
    }
    const go = e.target.closest("[data-bn-goto]");
    if (go) {
      const t = $(go.getAttribute("data-bn-goto"));
      if (spy) {
        spy.lock = Date.now() + 900;
        setSpy(spy.btns.indexOf(go));
      }
      if (t) t.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    const say = e.target.closest("[data-bn-say]");
    if (say) {
      const txt = say.getAttribute("data-bn-say");
      stopSpeech();
      say.classList.add("playing");
      speakOne(txt, () => say.classList.remove("playing"));
      return;
    }
    const dn = e.target.closest("[data-bn-done]");
    if (dn) {
      const id = dn.getAttribute("data-bn-done");
      const on = !state.done[id];
      setDone(id, on);
      if (on) {
        burst(dn);
        const left = TOPICS.length - doneCount();
        toast(left === 0 ? "🎉 Semua pola sudah dipahami!" : "🌸 Tersimpan! Sisa " + left + " pola");
      }
      return;
    }
    const op = e.target.closest("[data-bn-open]");
    if (op) {
      openTopic(op.getAttribute("data-bn-open"));
      return;
    }
    const pk = e.target.closest("[data-bn-pkt]");
    if (pk) {
      openPaket(pk.getAttribute("data-bn-pkt"));
      return;
    }

    /* ---- Rakit ---- */
    if (!qz) return;
    const tile = e.target.closest("[data-bn-tile]");
    if (tile && !qz.checked) {
      const id = tile.getAttribute("data-bn-tile");
      if (qz.tray.indexOf(id) < 0) qz.tray.push(id);
      paintQuiz();
      return;
    }
    const un = e.target.closest("[data-bn-untile]");
    if (un && !qz.checked) {
      const id = un.getAttribute("data-bn-untile");
      qz.tray = qz.tray.filter((x) => x !== id);
      paintQuiz();
      return;
    }
    if (e.target.closest("[data-bn-clear]") && !qz.checked) {
      qz.tray = [];
      paintQuiz();
      return;
    }
    if (e.target.closest("[data-bn-check]") && !qz.checked) {
      const q = qz.list[qz.i];
      const tokens = qz.tray.map((id) => qz.bank.find((b) => b.id === id).t);
      const out = evaluate(q, tokens);
      qz.out = out;
      qz.checked = true;
      qz.res.push(out.ok);
      if (out.ok) qz.score++;
      paintQuiz();
      try {
        const r = ov.querySelector(".bn-res");
        if (r) r.scrollIntoView({ behavior: "smooth", block: "nearest" });
      } catch (_) {}
      return;
    }
    if (e.target.closest("[data-bn-qnext]")) {
      qz.i++;
      if (qz.i >= qz.list.length) {
        setRakit(qz.p.id, qz.score);
        if (qz.score === qz.list.length) burst(e.target.closest("[data-bn-qnext]"));
      }
      nextBank();
      paintQuiz();
      const sc = $("bnScroll");
      if (sc) sc.scrollTop = 0;
      return;
    }
    if (e.target.closest("[data-bn-retry]")) {
      startQuiz(qz.p);
      paintQuiz();
      const sc = $("bnScroll");
      if (sc) sc.scrollTop = 0;
    }
  }

  /* ======================= PEMASANGAN ======================= */
  function mount() {
    const screen = $("bunpouScreen");
    if (!screen) return;
    let host = $("bnHost");
    if (!host) {
      host = document.createElement("div");
      host.id = "bnHost";
      screen.appendChild(host);
      const empty = screen.querySelector(".hn-empty");
      if (empty) empty.style.display = "none";
    }
    if (!host.__bnBound) {
      host.__bnBound = true;
      host.addEventListener("click", onHostClick);
    }
    ensureStyles();
    curKey = "";
    syncSession();
    renderMain();
  }
  function init() {
    mount();
    setInterval(syncSession, 1000);
    window.addEventListener("storage", (e) => {
      if (e && (e.key === AUTH_KEY || (e.key && e.key.indexOf(CACHE_PREFIX) === 0))) syncSession();
    });
  }
  window.__bunpouLoaded = "1.0";
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
