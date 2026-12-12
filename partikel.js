/* Hana Drill — partikel.js
   Halaman "Partikel" (dibuka dari kartu Partikel di beranda). Dipasang ke #ptHost di #partikelScreen.
   - Perpustakaan Partikel : daftar 12 partikel, tiap kartu membuka halaman belajar (fungsi, pola, contoh,
                             catatan, Kaiwa bersuara dengan partikel yang dibahas ditandai MERAH).
   - Laboratorium Partikel : perbandingan partikel yang sering tertukar + Tes Cepat interaktif.
   Warna 100% mengikuti tema pilihan user (variabel --pink, --pink2, --purple, --s, --ink, dst.).
   Progres tersimpan per akun: cache lokal + Firebase Realtime Database (players/{key}/partikel).
   Butuh: partikel-data.js (window.HANA_PARTIKEL) */
(function () {
  "use strict";

  const DATA = window.HANA_PARTIKEL;
  if (!DATA || !DATA.PARTICLES) return;
  const PARTICLES = DATA.PARTICLES;
  const LABS = DATA.LABS;

  const AUTH_KEY = "hana_auth_v7";
  const CACHE_PREFIX = "hana_partikel_v1_";

  const $ = (id) => document.getElementById(id);
  const esc = (s) =>
    String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  /* {…} = partikel yang dibahas → ditandai merah */
  const hl = (s) => esc(s).replace(/\{([^}]*)\}/g, '<span class="pt-hl">$1</span>');
  const plain = (s) => String(s || "").replace(/[{}]/g, "").replace(/[〜～]/g, "").trim();
  const partById = (id) => PARTICLES.find((p) => p.id === id);
  const labById = (id) => LABS.find((l) => l.id === id);

  /* ======================= STATE & SYNC ======================= */
  let state = { done: {}, lab: {} };
  let curKey = "";
  let listenRef = null;
  let tab = "lib";
  let filter = "all";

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
      if (v && typeof v === "object") return { done: v.done || {}, lab: v.lab || {} };
    } catch (_) {}
    return { done: {}, lab: {} };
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
      listenRef = db.ref("players/" + k + "/partikel");
      let firstSnap = true;
      listenRef.on("value", (snap) => {
        const cur = getAuth();
        if (!cur || cur.key !== k) return;
        const v = (snap && snap.val && snap.val()) || {};
        state = { done: v.done || {}, lab: v.lab || {} };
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
          Object.keys(loc.lab || {}).forEach((id) => {
            if ((loc.lab[id] || 0) > (state.lab[id] || 0)) {
              state.lab[id] = loc.lab[id];
              fbSet("lab/" + id, loc.lab[id]);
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
    /* Firebase bisa siap belakangan: coba pasang listener sampai berhasil */
    if (k && !listenRef) attachListener(k);
  }

  function fbSet(path, val) {
    if (!curKey) return;
    const db = getDb();
    if (!db) return;
    try {
      db.ref("players/" + curKey + "/partikel/" + path).set(val).catch(() => {});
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
  function setLab(id, score) {
    if ((state.lab[id] || 0) >= score) return;
    state.lab[id] = score;
    saveCache();
    fbSet("lab/" + id, score);
    renderMain();
  }

  const doneCount = () => PARTICLES.filter((p) => state.done[p.id]).length;
  const labDoneCount = () => LABS.filter((l) => (state.lab[l.id] || 0) >= l.quiz.length).length;

  /* ======================= SUARA ======================= */
  let playToken = 0;
  function stopSpeech() {
    playToken++;
    try {
      speechSynthesis.cancel();
    } catch (_) {}
    document.querySelectorAll("#ptOverlay .pt-bub.playing").forEach((b) => b.classList.remove("playing"));
    document.querySelectorAll("#ptOverlay .pt-say-row.playing,#ptOverlay .pt-use.playing,#ptOverlay .pt-ctr.playing").forEach((b) => b.classList.remove("playing"));
    document.querySelectorAll("#ptOverlay .pt-bar-play.on").forEach((b) => {
      b.classList.remove("on");
      b.textContent = "▶️ Putar Semua";
    });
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
    if ($("ptStyle")) return;
    const st = document.createElement("style");
    st.id = "ptStyle";
    st.textContent = `
.pt-wrap{max-width:720px;margin:0 auto;padding-bottom:10px;}
.pt-jpf{font-family:"Noto Sans JP","Hiragino Sans","Yu Gothic",sans-serif;}

/* ---------- Hero ---------- */
.pt-hero{position:relative;overflow:hidden;padding:20px 16px 16px;margin-bottom:12px;border-radius:30px;border:2px solid color-mix(in srgb,var(--pink2) 34%,var(--line));background:radial-gradient(circle at 92% 8%,color-mix(in srgb,var(--pink) 28%,transparent),transparent 55%),linear-gradient(150deg,var(--s) 35%,color-mix(in srgb,var(--pink) 14%,var(--s)));box-shadow:0 14px 30px color-mix(in srgb,var(--pink2) 16%,transparent);}
.pt-wm{position:absolute;right:8px;bottom:-24px;font-family:"Noto Sans JP","Hiragino Sans",sans-serif;font-size:140px;font-weight:900;line-height:1;color:var(--pink2);opacity:.1;pointer-events:none;}
.pt-hero-row{position:relative;z-index:1;display:flex;align-items:center;gap:13px;}
.pt-hanko{flex:none;width:62px;height:62px;border-radius:21px;display:grid;place-items:center;background:linear-gradient(145deg,var(--s),color-mix(in srgb,var(--pink) 24%,var(--s)));border:1.5px solid color-mix(in srgb,var(--pink2) 40%,var(--line));box-shadow:0 8px 16px color-mix(in srgb,var(--pink2) 20%,transparent);animation:ptFloat 3.6s ease-in-out infinite;}
.pt-hanko b{font-family:"Noto Sans JP","Hiragino Sans",sans-serif;font-size:32px;font-weight:900;color:var(--pink2);}
.pt-hero h2{margin:0;font-size:24px;font-weight:900;line-height:1.15;color:var(--ink);}
.pt-hero h2 small{font-family:"Noto Sans JP",sans-serif;font-size:14px;font-weight:800;color:var(--pink2);margin-left:6px;}
.pt-hero p{margin:4px 0 0;font-size:12.5px;line-height:1.55;font-weight:600;color:var(--muted);}
.pt-prog{position:relative;z-index:1;margin-top:15px;padding:12px 14px;border-radius:20px;background:color-mix(in srgb,var(--s) 88%,transparent);border:1.5px dashed color-mix(in srgb,var(--pink2) 40%,transparent);}
.pt-prog-top{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11px;font-weight:900;letter-spacing:.06em;color:var(--ink);}
.pt-prog-top span{color:var(--pink2);font-size:12px;letter-spacing:0;}
.pt-bar{height:11px;margin-top:8px;border-radius:999px;background:color-mix(in srgb,var(--pink) 16%,var(--s2));overflow:hidden;}
.pt-bar i{display:block;height:100%;width:0;border-radius:999px;background:var(--grad);transition:width .7s cubic-bezier(.2,.9,.3,1);}
.pt-chips{position:relative;z-index:1;display:flex;flex-wrap:wrap;gap:7px;margin-top:11px;}
.pt-chips span{padding:6px 11px;border-radius:999px;font-size:11px;font-weight:800;color:var(--ink);background:var(--s);border:1.5px solid var(--line);}

/* ---------- Tab ---------- */
.pt-tabs{position:relative;display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:14px;padding:5px;border-radius:20px;background:var(--s2);border:1.5px solid var(--line);}
.pt-tabs button{position:relative;padding:11px 8px;border-radius:15px;font-size:13px;font-weight:900;color:var(--muted);background:transparent;transition:color .2s,background .25s,box-shadow .25s,transform .15s;}
.pt-tabs button:active{transform:scale(.97);}
.pt-tabs button.on{color:#fff;background:var(--grad);box-shadow:0 8px 18px color-mix(in srgb,var(--pink2) 30%,transparent);}

/* ---------- Header pane ---------- */
.pt-pane{animation:ptUp .4s cubic-bezier(.2,.9,.3,1) both;}
.pt-sec-head{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;}
.pt-sec-head h3{margin:0;font-size:20px;font-weight:900;color:var(--ink);display:flex;align-items:center;gap:8px;}
.pt-pill{padding:6px 12px;border-radius:999px;font-size:10px;font-weight:900;letter-spacing:.08em;color:var(--pink2);background:color-mix(in srgb,var(--pink) 14%,var(--s2));border:1px solid color-mix(in srgb,var(--pink2) 24%,var(--line));}
.pt-hint{margin:6px 0 12px;font-size:12px;font-weight:600;line-height:1.55;color:var(--muted);}
.pt-filter{display:flex;gap:7px;margin-bottom:12px;overflow-x:auto;scrollbar-width:none;}
.pt-filter::-webkit-scrollbar{display:none;}
.pt-filter button{flex:none;padding:7px 14px;border-radius:999px;font-size:11.5px;font-weight:800;color:var(--ink);background:var(--s);border:1.5px solid var(--line);}
.pt-filter button.on{color:#fff;background:var(--grad);border-color:transparent;}

/* ---------- Kartu Perpustakaan ---------- */
.pt-grid{display:grid;grid-template-columns:1fr 1fr;gap:11px;}
.pt-card{--c:color-mix(in srgb,var(--pink) var(--m,50%),var(--purple));position:relative;overflow:hidden;display:flex;flex-direction:column;gap:9px;min-height:132px;padding:12px;border-radius:24px;text-align:left;color:var(--ink);border:2px solid color-mix(in srgb,var(--c) 38%,var(--line));background:var(--s);box-shadow:0 8px 18px color-mix(in srgb,var(--c) 14%,transparent);transition:transform .18s,box-shadow .18s;animation:ptUp .45s cubic-bezier(.2,.9,.3,1) var(--d,0s) backwards;}
.pt-card:active{transform:scale(.97);}
.pt-card.ok{border-color:color-mix(in srgb,var(--good,#278c68) 55%,var(--line));}
.pt-card .pt-tile{width:54px;height:54px;border-radius:17px;display:grid;place-items:center;background:color-mix(in srgb,var(--c) 12%,var(--s2));border:1.5px solid color-mix(in srgb,var(--c) 40%,var(--line));box-shadow:0 5px 12px color-mix(in srgb,var(--c) 22%,transparent);}
.pt-card .pt-tile b{font-family:"Noto Sans JP","Hiragino Sans",sans-serif;font-size:27px;font-weight:900;color:var(--c);line-height:1;}
.pt-card .pt-tile b.long{font-size:20px;}
.pt-card-b b{display:block;font-size:14px;font-weight:900;line-height:1.3;color:var(--ink);}
.pt-card-b small{display:block;margin-top:3px;font-size:11px;font-weight:800;color:var(--muted);}
.pt-card .pt-tick{position:absolute;right:10px;top:10px;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font-size:13px;font-weight:900;color:#fff;background:var(--good,#278c68);box-shadow:0 4px 10px #0003;animation:ptPop .4s cubic-bezier(.2,1.4,.4,1) both;}

/* ---------- Kartu Lab ---------- */
.pt-lab-card{--c:color-mix(in srgb,var(--pink) var(--m,50%),var(--purple));position:relative;overflow:hidden;display:flex;flex-direction:column;gap:6px;min-height:120px;padding:14px;border-radius:24px;text-align:left;color:var(--ink);border:2px solid color-mix(in srgb,var(--c) 38%,var(--line));background:var(--s);box-shadow:0 8px 18px color-mix(in srgb,var(--c) 14%,transparent);transition:transform .18s;animation:ptUp .45s cubic-bezier(.2,.9,.3,1) var(--d,0s) backwards;}
.pt-lab-card:active{transform:scale(.97);}
.pt-lab-ico{font-size:22px;line-height:1;}
.pt-lab-card h4{margin:2px 0 0;font-family:"Noto Sans JP","Hiragino Sans",sans-serif;font-size:16px;font-weight:900;line-height:1.4;color:var(--ink);}
.pt-lab-card small{margin-top:auto;font-size:11px;font-weight:700;color:var(--muted);}
.pt-lab-card .pt-score{position:absolute;right:10px;top:10px;padding:3px 9px;border-radius:999px;font-size:10px;font-weight:900;color:color-mix(in srgb,var(--pink2) 60%,var(--ink));background:color-mix(in srgb,var(--pink2) 18%,var(--s));border:1px solid color-mix(in srgb,var(--pink2) 45%,var(--line));}
.pt-lab-card .pt-score.full{color:#fff;background:var(--good,#278c68);border-color:transparent;}

/* ---------- Overlay ---------- */
#ptOverlay{position:fixed;inset:0;z-index:10003;display:none;flex-direction:column;background:var(--bg);color:var(--ink);}
#ptOverlay.open{display:flex;animation:ptIn .26s cubic-bezier(.2,.9,.3,1) both;}
.pt-top{flex:none;display:flex;align-items:center;gap:12px;padding:calc(10px + env(safe-area-inset-top)) 14px 10px;background:color-mix(in srgb,var(--bg) 90%,transparent);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border-bottom:1.5px solid var(--line);}
.pt-back{flex:none;padding:9px 14px;border-radius:15px;font-size:12.5px;font-weight:900;background:var(--s);color:var(--ink);border:1.5px solid var(--line);white-space:nowrap;}
.pt-top-t{min-width:0;}
.pt-top-t b{display:block;font-size:15px;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.pt-top-t small{display:block;font-size:10.5px;font-weight:800;color:var(--muted);}
.pt-scroll{flex:1;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;padding:0 14px calc(40px + env(safe-area-inset-bottom));scroll-behavior:smooth;}
.pt-dwrap{max-width:720px;margin:0 auto;padding-top:12px;}

.pt-dhero{position:relative;overflow:hidden;padding:18px 16px;margin-bottom:12px;border-radius:30px;border:2px solid color-mix(in srgb,var(--pink2) 34%,var(--line));background:radial-gradient(circle at 92% 8%,color-mix(in srgb,var(--pink) 28%,transparent),transparent 55%),linear-gradient(150deg,var(--s) 35%,color-mix(in srgb,var(--pink) 14%,var(--s)));box-shadow:0 14px 30px color-mix(in srgb,var(--pink2) 16%,transparent);}
.pt-dhero .pt-wm{font-size:150px;bottom:-30px;}
.pt-dhero-row{position:relative;z-index:1;display:flex;align-items:center;gap:14px;}
.pt-bigtile{flex:none;min-width:84px;height:84px;padding:0 10px;border-radius:26px;display:grid;place-items:center;background:var(--s);border:2px solid color-mix(in srgb,var(--pink2) 40%,var(--line));box-shadow:0 10px 22px color-mix(in srgb,var(--pink2) 22%,transparent);animation:ptFloat 3.6s ease-in-out infinite;}
.pt-bigtile b{font-family:"Noto Sans JP","Hiragino Sans",sans-serif;font-size:46px;font-weight:900;line-height:1;color:var(--pink2);}
.pt-bigtile b.long{font-size:32px;}
.pt-dhero h2{margin:0;font-size:23px;font-weight:900;line-height:1.2;color:var(--ink);}
.pt-dhero-jp{margin-top:4px;font-size:13px;font-weight:800;color:var(--pink2);}
.pt-dhero-jp small{font-size:11px;color:var(--muted);margin-left:5px;}
.pt-status{position:relative;z-index:1;display:inline-flex;align-items:center;gap:6px;margin-top:14px;padding:6px 12px;border-radius:999px;font-size:11px;font-weight:900;color:var(--muted);background:var(--s);border:1.5px solid var(--line);}
.pt-status.ok{color:#fff;background:var(--good,#278c68);border-color:transparent;}

.pt-toc{position:sticky;top:0;z-index:6;display:flex;gap:7px;overflow-x:auto;margin:0 -14px 10px;padding:9px 14px;background:var(--bg);border-bottom:1.5px solid var(--line);scrollbar-width:none;}
.pt-toc::-webkit-scrollbar{display:none;}
.pt-toc button{flex:none;padding:7px 13px;border-radius:999px;font-size:11.5px;font-weight:800;white-space:nowrap;color:var(--ink);background:var(--s);border:1.5px solid color-mix(in srgb,var(--pink2) 28%,var(--line));transition:background .25s,color .25s,box-shadow .25s,transform .15s;}
.pt-toc button:active{transform:scale(.95);}
.pt-toc button.on{background:var(--grad);color:#fff;border-color:transparent;box-shadow:0 6px 14px color-mix(in srgb,var(--pink2) 28%,transparent);}

/* ---------- Fungsi (bahasa gampang) ---------- */
.pt-gist{position:relative;overflow:hidden;display:flex;align-items:center;gap:13px;padding:14px;border-radius:22px;color:#fff;background:var(--grad);box-shadow:0 10px 22px color-mix(in srgb,var(--pink2) 28%,transparent);}
.pt-gist:after{content:"";position:absolute;right:-26px;top:-30px;width:100px;height:100px;border-radius:50%;background:#ffffff1f;}
.pt-gist-tile{flex:none;min-width:56px;height:56px;padding:0 8px;border-radius:18px;display:grid;place-items:center;font-family:"Noto Sans JP","Hiragino Sans",sans-serif;font-size:30px;font-weight:900;color:var(--pink2);background:#fff;box-shadow:0 6px 14px #0003;}
.pt-gist-tile.long{font-size:21px;}
.pt-gist small{display:block;font-size:10px;font-weight:900;letter-spacing:.14em;opacity:.85;}
.pt-gist p{position:relative;z-index:1;margin:3px 0 0;font-size:14.5px;font-weight:800;line-height:1.55;}
.pt-gist p b{font-family:"Noto Sans JP","Hiragino Sans",sans-serif;font-size:1.12em;}
.pt-baby{position:relative;margin:14px 0 0;padding:13px 14px 13px;border-radius:20px;background:color-mix(in srgb,var(--pink) 10%,var(--s2));border:1.5px dashed color-mix(in srgb,var(--pink2) 42%,transparent);}
.pt-baby:before{content:"";position:absolute;left:26px;top:-8px;width:14px;height:14px;transform:rotate(45deg);background:color-mix(in srgb,var(--pink) 10%,var(--s2));border-left:1.5px dashed color-mix(in srgb,var(--pink2) 42%,transparent);border-top:1.5px dashed color-mix(in srgb,var(--pink2) 42%,transparent);}
.pt-baby-lbl{display:inline-block;margin-bottom:6px;padding:3px 10px;border-radius:999px;font-size:10px;font-weight:900;letter-spacing:.08em;color:var(--pink2);background:var(--s);border:1px solid color-mix(in srgb,var(--pink2) 26%,var(--line));}
.pt-baby p{margin:0;font-size:13.5px;line-height:1.75;font-weight:600;color:var(--ink);}
.pt-baby p b{color:var(--pink2);font-family:"Noto Sans JP","Hiragino Sans",sans-serif;}
.pt-sub-lbl{margin:16px 2px 8px;font-size:11px;font-weight:900;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);}
.pt-uses{display:grid;gap:9px;}
.pt-use{position:relative;display:grid;grid-template-columns:auto 1fr auto;gap:11px;align-items:center;width:100%;text-align:left;padding:11px 12px;border-radius:19px;color:var(--ink);background:var(--s2);border:1.5px solid var(--line);overflow:hidden;transition:transform .12s,box-shadow .2s;animation:ptUp .45s cubic-bezier(.2,.9,.3,1) var(--d,0s) backwards;}
.pt-use:before{content:"";position:absolute;left:0;top:10px;bottom:10px;width:4px;border-radius:0 6px 6px 0;background:var(--grad);}
.pt-use:active{transform:scale(.985);}
.pt-use.playing{box-shadow:0 0 0 3px color-mix(in srgb,var(--pink2) 45%,transparent);}
.pt-use-ic{position:relative;width:44px;height:44px;border-radius:15px;display:grid;place-items:center;font-size:22px;background:var(--s);border:1.5px solid color-mix(in srgb,var(--pink2) 28%,var(--line));}
.pt-use-ic .fa-solid{font-size:19px;line-height:1;color:var(--pink2);}
.pt-use-ic .pt-use-n{position:absolute;right:-5px;top:-5px;width:18px;height:18px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-size:10px;font-weight:900;color:#fff;background:var(--pink2);}
.pt-use-b{min-width:0;}
.pt-use-b b{display:block;font-size:13px;font-weight:900;color:var(--ink);}
.pt-use-jp{display:block;margin-top:2px;font-family:"Noto Sans JP","Hiragino Sans",sans-serif;font-size:15.5px;font-weight:800;line-height:1.5;}
.pt-use-b small{display:block;margin-top:1px;font-size:11.8px;font-weight:700;color:var(--muted);line-height:1.45;}
.pt-use-snd{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;font-size:13px;background:var(--s);border:1.5px solid color-mix(in srgb,var(--pink2) 28%,var(--line));}
.pt-memo{display:flex;align-items:center;gap:11px;margin-top:12px;padding:12px 13px;border-radius:19px;background:linear-gradient(120deg,color-mix(in srgb,var(--pink) 14%,var(--s)),color-mix(in srgb,var(--purple) 10%,var(--s)));border:1.5px solid color-mix(in srgb,var(--pink2) 26%,var(--line));}
.pt-memo>span{flex:none;font-size:26px;}
.pt-memo small{display:block;font-size:10px;font-weight:900;letter-spacing:.12em;color:var(--pink2);}
.pt-memo div{font-size:13px;font-weight:700;line-height:1.55;color:var(--ink);}
.pt-memo div b{color:var(--pink2);font-family:"Noto Sans JP","Hiragino Sans",sans-serif;}
.pt-formal{margin-top:12px;border-radius:16px;background:var(--s2);border:1.5px solid var(--line);overflow:hidden;}
.pt-formal summary{cursor:pointer;list-style:none;padding:10px 13px;font-size:12px;font-weight:900;color:var(--muted);}
.pt-formal summary::-webkit-details-marker{display:none;}
.pt-formal[open] summary{color:var(--pink2);}
.pt-formal p{margin:0;padding:0 13px 12px;font-size:12.8px;line-height:1.7;font-weight:600;color:var(--ink);}

.pt-sec{margin-bottom:14px;padding:15px 14px 14px;border-radius:26px;background:var(--s);border:1.5px solid color-mix(in srgb,var(--pink2) 24%,var(--line));box-shadow:var(--shadow);scroll-margin-top:58px;animation:ptUp .45s cubic-bezier(.2,.9,.3,1) both;}
.pt-sec-hd{display:flex;align-items:center;gap:10px;margin-bottom:8px;}
.pt-sec-ico{flex:none;width:38px;height:38px;border-radius:13px;display:grid;place-items:center;font-size:20px;background:color-mix(in srgb,var(--pink) 14%,var(--s2));border:1.5px solid color-mix(in srgb,var(--pink2) 30%,var(--line));}
.pt-sec-hd h3{margin:0;font-size:16.5px;font-weight:900;color:var(--ink);}
.pt-txt{margin:0;font-size:13.5px;line-height:1.7;font-weight:500;color:var(--ink);}
.pt-txt b{color:var(--pink2);font-family:"Noto Sans JP","Hiragino Sans",sans-serif;}

.pt-say-row{display:grid;grid-template-columns:1fr auto;gap:6px 10px;align-items:center;width:100%;margin-bottom:8px;text-align:left;padding:12px 13px;border-radius:18px;color:var(--ink);background:linear-gradient(135deg,color-mix(in srgb,var(--pink) 10%,var(--s)),color-mix(in srgb,var(--purple) 8%,var(--s)));border:1.5px solid color-mix(in srgb,var(--pink2) 28%,var(--line));transition:transform .12s,box-shadow .2s;}
.pt-say-row:active{transform:scale(.985);}
.pt-say-row.playing{box-shadow:0 0 0 3px color-mix(in srgb,var(--pink2) 45%,transparent);}
.pt-say-jp{font-family:"Noto Sans JP","Hiragino Sans",sans-serif;font-size:clamp(16px,4.8vw,20px);font-weight:800;line-height:1.5;}
.pt-say-rom{font-size:12px;font-weight:700;color:var(--muted);grid-column:1;}
.pt-say-id{font-size:13px;font-weight:800;color:var(--pink2);grid-column:1;}
.pt-say-ic{grid-row:1 / span 3;grid-column:2;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;font-size:15px;background:var(--s);border:1.5px solid color-mix(in srgb,var(--pink2) 30%,var(--line));}
/* ---------- Pola penggunaan ---------- */
.pt-pats{display:grid;gap:10px;}
.pt-pat{position:relative;overflow:hidden;padding:12px 14px 14px 17px;border-radius:20px;background:var(--s2);border:1.5px solid var(--line);}
.pt-pat:before{content:"";position:absolute;left:0;top:12px;bottom:12px;width:4px;border-radius:0 6px 6px 0;background:var(--grad);}
.pt-pat-l{margin-bottom:9px;font-size:10px;font-weight:900;letter-spacing:.16em;color:var(--muted);}
.pt-pat-f{display:flex;flex-wrap:wrap;align-items:center;gap:8px 9px;}
.pt-pat-w{padding:2px 1px 4px;font-size:14px;font-weight:800;line-height:1.35;color:var(--ink);border-bottom:2px dotted color-mix(in srgb,var(--pink2) 55%,transparent);}
.pt-pat-w em{font-style:normal;font-weight:900;color:var(--pink2);font-family:"Noto Sans JP","Hiragino Sans","Yu Gothic",sans-serif;}
.pt-pat-p{min-width:42px;height:42px;padding:0 9px;border-radius:14px;display:grid;place-items:center;font-family:"Noto Sans JP","Hiragino Sans","Yu Gothic",sans-serif;font-size:22px;font-weight:900;line-height:1;color:color-mix(in srgb,var(--pink2) 55%,var(--ink));background:color-mix(in srgb,var(--pink2) 20%,var(--s));border:1.5px solid color-mix(in srgb,var(--pink2) 55%,var(--line));}
.pt-pat-plus{font-size:17px;font-weight:700;line-height:1;color:var(--muted);opacity:.65;}

/* ---------- Catatan penting ---------- */
.pt-notes{margin:2px 0 0;padding:0;list-style:none;counter-reset:ptn;}
.pt-notes li{position:relative;counter-increment:ptn;padding:1px 0 16px 42px;font-size:13.2px;line-height:1.7;font-weight:600;color:var(--ink);}
.pt-notes li:last-child{padding-bottom:0;}
.pt-notes li:before{content:counter(ptn);position:absolute;left:0;top:-1px;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;font-size:12px;font-weight:900;color:var(--pink2);background:color-mix(in srgb,var(--pink) 14%,var(--s2));border:1.5px solid color-mix(in srgb,var(--pink2) 34%,var(--line));}
.pt-notes li:after{content:"";position:absolute;left:13px;top:33px;bottom:5px;width:2px;border-radius:2px;background:color-mix(in srgb,var(--pink2) 24%,var(--line));}
.pt-notes li:last-child:after{display:none;}
.pt-notes li b{color:var(--pink2);font-family:"Noto Sans JP","Hiragino Sans","Yu Gothic",sans-serif;}

/* ---------- Kaiwa ---------- */
.pt-chat-card{margin-bottom:14px;border-radius:28px;overflow:hidden;background:var(--s);border:2px solid color-mix(in srgb,var(--pink2) 32%,var(--line));box-shadow:var(--shadow);scroll-margin-top:58px;}
.pt-chat-bar{display:flex;align-items:center;gap:11px;padding:12px 14px;color:#fff;background:linear-gradient(110deg,color-mix(in srgb,var(--pink2) 88%,#000),color-mix(in srgb,var(--pink2) 55%,var(--purple)));}
.pt-avs{display:flex;flex:none;}
.pt-avs span{width:38px;height:38px;border-radius:50%;display:grid;place-items:center;font-size:21px;background:#fff;border:2.5px solid #ffffffcc;box-shadow:0 3px 8px #0003;}
.pt-avs span+span{margin-left:-11px;}
.pt-chat-bar .tt{min-width:0;flex:1;}
.pt-chat-bar .tt b{display:block;font-size:14px;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.pt-chat-bar .tt small{display:flex;align-items:center;gap:5px;font-size:10.5px;font-weight:700;opacity:.92;}
.pt-chat-bar .tt small:before{content:"";width:7px;height:7px;border-radius:50%;background:#7dffb4;box-shadow:0 0 0 3px #7dffb433;}
.pt-bar-play{flex:none;padding:8px 12px;border-radius:999px;font-size:11.5px;font-weight:900;color:#2b2b2b;background:#fff;border:0;box-shadow:0 4px 10px #0003;}
.pt-bar-play.on{background:#ffe3e8;}
.pt-sit{margin:0;padding:11px 14px;font-size:12px;font-weight:700;line-height:1.55;color:var(--ink);background:color-mix(in srgb,var(--pink) 10%,var(--s2));border-bottom:1.5px dashed color-mix(in srgb,var(--pink2) 30%,var(--line));}
.pt-sit b{color:var(--pink2);}
.pt-focus{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:10px 14px 0;background:var(--s);font-size:11.5px;font-weight:800;color:var(--muted);}
.pt-focus .pt-chip-hl{font-family:"Noto Sans JP",sans-serif;font-size:16px;font-weight:900;padding:2px 12px;border-radius:999px;color:#e11d48;background:rgba(225,29,72,.12);border:1.5px solid rgba(225,29,72,.45);}
.pt-tools{display:flex;align-items:center;gap:7px;flex-wrap:wrap;padding:10px 14px 0;background:var(--s);}
.pt-tgl{padding:6px 12px;border-radius:999px;font-size:11px;font-weight:900;background:var(--s);color:var(--muted);border:1.5px solid var(--line);}
.pt-tgl.on{background:var(--grad);color:#fff;border-color:transparent;}
.pt-tools small{flex-basis:100%;font-size:10.5px;font-weight:700;color:var(--muted);}
.pt-chat{--w:color-mix(in srgb,var(--pink2) 14%,transparent);position:relative;display:flex;flex-direction:column;gap:13px;margin-top:10px;padding:16px 10px 20px;background-image:radial-gradient(circle at 50% 100%,transparent 0 44%,var(--w) 45% 49%,transparent 50% 61%,var(--w) 62% 66%,transparent 67%),radial-gradient(circle at 50% 100%,transparent 0 44%,var(--w) 45% 49%,transparent 50% 61%,var(--w) 62% 66%,transparent 67%),linear-gradient(180deg,color-mix(in srgb,var(--pink) 9%,var(--s2)),color-mix(in srgb,var(--purple) 9%,var(--s2)));background-size:34px 17px,34px 17px,auto;background-position:0 0,17px 8.5px,0 0;}
.pt-day{align-self:center;padding:4px 13px;border-radius:999px;font-size:10.5px;font-weight:900;letter-spacing:.06em;color:var(--muted);background:color-mix(in srgb,var(--s) 90%,transparent);border:1px solid var(--line);}
.pt-row{display:flex;align-items:flex-end;gap:8px;max-width:94%;animation:ptMsg .45s cubic-bezier(.2,.9,.3,1) var(--d,0s) backwards;}
.pt-row.a{align-self:flex-start;}
.pt-row.b{align-self:flex-end;flex-direction:row-reverse;}
.pt-av{flex:none;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;font-size:22px;background:var(--s);border:2.5px solid var(--purple);box-shadow:0 3px 8px #0002;}
.pt-row.b .pt-av{border-color:var(--pink2);}
.pt-bub{position:relative;min-width:0;padding:8px 12px 7px;border-radius:19px;cursor:pointer;box-shadow:0 2px 6px #0002;overflow-wrap:anywhere;transition:box-shadow .25s,transform .25s;}
.pt-bub:before{content:"";position:absolute;bottom:0;width:13px;height:15px;background:inherit;}
.pt-row.a .pt-bub{background:var(--s);color:var(--ink);border-bottom-left-radius:4px;}
.pt-row.a .pt-bub:before{left:-8px;clip-path:polygon(100% 0,100% 100%,0 100%);}
.pt-row.b .pt-bub{background:color-mix(in srgb,var(--pink) 24%,var(--s));color:var(--ink);border-bottom-right-radius:4px;}
.pt-row.b .pt-bub:before{right:-8px;clip-path:polygon(0 0,0 100%,100% 100%);}
.pt-who{font-size:11px;font-weight:900;margin-bottom:2px;color:var(--purple);}
.pt-row.b .pt-who{color:var(--pink2);text-align:right;}
.pt-jp{font-family:"Noto Sans JP","Hiragino Sans","Yu Gothic",sans-serif;font-size:clamp(17px,5vw,21px);font-weight:700;line-height:1.6;}
.pt-rom{margin-top:3px;font-size:12.5px;font-weight:700;line-height:1.5;color:var(--purple);}
.pt-row.b .pt-rom{color:var(--pink2);}
.pt-id{margin-top:5px;padding-top:5px;font-size:12.5px;line-height:1.5;color:var(--muted);border-top:1px dashed color-mix(in srgb,var(--muted) 38%,transparent);}
.pt-meta{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:5px;}
.pt-snd{display:inline-flex;align-items:center;justify-content:center;min-width:32px;height:26px;padding:0 9px;border-radius:999px;font-size:12px;line-height:1;background:color-mix(in srgb,var(--pink) 14%,var(--s2));border:1px solid color-mix(in srgb,var(--pink2) 28%,var(--line));}
.pt-time{font-size:10px;font-weight:800;color:var(--muted);letter-spacing:.02em;white-space:nowrap;}
.pt-tk{color:#34a8e8;letter-spacing:-3px;margin-left:3px;}
.pt-bub.playing{transform:scale(1.015);box-shadow:0 0 0 3px color-mix(in srgb,var(--pink2) 50%,transparent),0 8px 20px color-mix(in srgb,var(--pink2) 28%,transparent);}
.pt-chat.hide-rom .pt-rom{display:none;}
.pt-chat.hide-id .pt-id{display:none;}
.pt-chat.hide-rom .pt-bub.reveal .pt-rom,.pt-chat.hide-id .pt-bub.reveal .pt-id{display:block;}

/* ---------- Penanda MERAH ---------- */
.pt-hl{color:#e11d48;background:rgba(225,29,72,.12);box-shadow:inset 0 -2.5px 0 rgba(225,29,72,.6);border-radius:6px;padding:0 3px;margin:0 1px;font-weight:900;}
html.night .pt-hl,body.night .pt-hl{color:#ff8fa3;background:rgba(255,107,129,.2);box-shadow:inset 0 -2.5px 0 rgba(255,143,163,.7);}
.pt-bub.playing .pt-hl{animation:ptGlow .9s ease-in-out infinite;}
.pt-chat.nohl .pt-hl{color:inherit;background:none;box-shadow:none;padding:0;margin:0;font-weight:inherit;}

/* ---------- Tombol selesai & navigasi ---------- */
.pt-done{position:relative;width:100%;margin:2px 0 12px;padding:15px 16px;border-radius:20px;font-size:14.5px;font-weight:900;color:#fff;background:var(--grad);box-shadow:0 10px 22px color-mix(in srgb,var(--pink2) 30%,transparent);transition:transform .15s;}
.pt-done:active{transform:scale(.98);}
.pt-done.ok{background:var(--good,#278c68);box-shadow:0 10px 22px color-mix(in srgb,var(--good,#278c68) 30%,transparent);}
.pt-pn{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-bottom:10px;}
.pt-pn button{padding:12px 10px;border-radius:16px;font-size:12.5px;font-weight:900;color:var(--ink);background:var(--s);border:1.5px solid var(--line);}
.pt-pn button:disabled{opacity:.35;}
.pt-end{margin:8px 0 0;text-align:center;font-size:11.5px;font-weight:800;color:var(--muted);line-height:1.6;}
.pt-petal{position:fixed;z-index:10010;pointer-events:none;font-size:20px;animation:ptFall 1.3s ease-out forwards;}
.pt-toast{position:fixed;left:50%;bottom:calc(30px + env(safe-area-inset-bottom));transform:translateX(-50%) translateY(20px);z-index:10011;padding:11px 18px;border-radius:999px;font-size:12.5px;font-weight:900;color:#fff;background:color-mix(in srgb,var(--ink) 90%,#000);box-shadow:0 10px 24px #0005;opacity:0;pointer-events:none;transition:.28s;}
.pt-toast.show{opacity:1;transform:translateX(-50%) translateY(0);}

/* ---------- Lab ---------- */
.pt-vs{position:relative;z-index:1;display:flex;align-items:center;justify-content:center;gap:12px;}
.pt-vs .pt-bigtile{min-width:76px;height:76px;}
.pt-vs .pt-bigtile.r b{color:var(--purple);}
.pt-vs .pt-bigtile.r{border-color:color-mix(in srgb,var(--purple) 42%,var(--line));}
.pt-vs-x{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;font-size:12px;font-weight:900;color:#fff;background:var(--grad);box-shadow:0 6px 14px color-mix(in srgb,var(--pink2) 30%,transparent);animation:ptPulse 2s ease-in-out infinite;}
.pt-lab-title{position:relative;z-index:1;margin:13px 0 0;text-align:center;font-size:12px;font-weight:900;letter-spacing:.1em;color:var(--pink2);}
.pt-cmp{display:grid;gap:9px;}
.pt-cmp-h{display:grid;grid-template-columns:1fr 1fr;gap:8px;}
.pt-cmp-h span{padding:9px 10px;border-radius:14px;text-align:center;font-family:"Noto Sans JP","Hiragino Sans","Yu Gothic",sans-serif;font-size:17px;font-weight:900;color:color-mix(in srgb,var(--pink2) 55%,var(--ink));background:color-mix(in srgb,var(--pink2) 20%,var(--s));border:1.5px solid color-mix(in srgb,var(--pink2) 55%,var(--line));}
.pt-cmp-h span.r{color:color-mix(in srgb,var(--purple) 55%,var(--ink));background:color-mix(in srgb,var(--purple) 20%,var(--s));border:1.5px solid color-mix(in srgb,var(--purple) 55%,var(--line));}
.pt-cmp-row{padding:10px;border-radius:18px;background:var(--s2);border:1.5px solid var(--line);}
.pt-cmp-a{margin-bottom:7px;font-size:10.5px;font-weight:900;letter-spacing:.07em;text-transform:uppercase;color:var(--muted);}
.pt-cmp-c{display:grid;grid-template-columns:1fr 1fr;gap:8px;}
.pt-cmp-c div{padding:9px 10px;border-radius:13px;font-size:12.2px;line-height:1.55;font-weight:700;color:var(--ink);background:var(--s);border-top:3px solid var(--pink2);}
.pt-cmp-c div.r{border-top-color:var(--purple);}
.pt-ctr{display:grid;grid-template-columns:auto 1fr auto;gap:6px 11px;align-items:center;width:100%;margin-bottom:8px;text-align:left;padding:11px 12px;border-radius:18px;color:var(--ink);background:var(--s2);border:1.5px solid var(--line);}
.pt-ctr:active{transform:scale(.985);}
.pt-ctr.playing{box-shadow:0 0 0 3px color-mix(in srgb,var(--pink2) 45%,transparent);}
.pt-ctr-b{grid-row:1 / span 3;width:38px;height:38px;border-radius:13px;display:grid;place-items:center;font-family:"Noto Sans JP",sans-serif;font-size:19px;font-weight:900;color:color-mix(in srgb,var(--pink2) 55%,var(--ink));background:color-mix(in srgb,var(--pink2) 20%,var(--s));border:1.5px solid color-mix(in srgb,var(--pink2) 55%,var(--line));}
.pt-ctr-b.r{color:color-mix(in srgb,var(--purple) 55%,var(--ink));background:color-mix(in srgb,var(--purple) 20%,var(--s));border:1.5px solid color-mix(in srgb,var(--purple) 55%,var(--line));}
.pt-ctr .pt-say-ic{grid-row:1 / span 3;grid-column:3;}
.pt-ctr .pt-say-jp,.pt-ctr .pt-say-rom,.pt-ctr .pt-say-id{grid-column:2;}
.pt-mis .x{font-family:"Noto Sans JP",sans-serif;font-size:14.5px;font-weight:800;color:var(--bad,#c84d68);text-decoration:line-through;text-decoration-thickness:2px;}
.pt-mis{margin-bottom:12px;padding:12px;border-radius:22px;background:var(--s2);border:1.5px solid var(--line);}
.pt-mis:last-child{margin-bottom:0;}
.pt-mis-box{--c:var(--bad,#c84d68);padding:11px 13px 12px;border-radius:16px;background:var(--s);border:1.5px solid color-mix(in srgb,var(--c) 55%,var(--line));}
.pt-mis-box.good{--c:var(--good,#278c68);}
.pt-mis-tag{display:flex;align-items:center;gap:7px;margin-bottom:7px;font-size:10.5px;font-weight:900;letter-spacing:.16em;color:color-mix(in srgb,var(--c) 72%,var(--ink));}
.pt-mis-tag .fa-solid{font-size:14px;letter-spacing:0;color:var(--c);}
.pt-mis-jp{display:block;font-family:"Noto Sans JP","Hiragino Sans","Yu Gothic",sans-serif;font-size:17px;font-weight:800;line-height:1.55;color:var(--ink);overflow-wrap:anywhere;}
.pt-mis-box.bad .pt-mis-jp{opacity:.85;text-decoration:line-through;text-decoration-color:var(--c);text-decoration-thickness:2px;}
.pt-mis-box.good .pt-mis-jp{font-weight:900;}
.pt-mis-rom{margin-top:3px;font-size:12.5px;font-weight:700;line-height:1.5;color:var(--ink);opacity:.78;}
.pt-mis-id{margin-top:7px;padding-top:7px;border-top:1px dashed color-mix(in srgb,var(--c) 40%,var(--line));font-size:13px;font-weight:800;line-height:1.5;color:color-mix(in srgb,var(--c) 70%,var(--ink));}
.pt-mis-ctx{display:block;margin-top:3px;font-size:11.5px;font-weight:700;font-style:italic;line-height:1.45;color:var(--muted);}
.pt-mk{display:inline-block;padding:0 4px;margin:0 1px;border-radius:7px;font-weight:900;line-height:1.35;text-decoration:none;}
.pt-mk.bad{color:#e11d48;background:rgba(225,29,72,.14);box-shadow:inset 0 -2.5px 0 rgba(225,29,72,.65);}
.pt-mk.good{color:#15803d;background:rgba(22,163,74,.15);box-shadow:inset 0 -2.5px 0 rgba(22,163,74,.65);}
html.night .pt-mk.bad,body.night .pt-mk.bad{color:#ff8fa3;background:rgba(255,107,129,.22);box-shadow:inset 0 -2.5px 0 rgba(255,143,163,.75);}
html.night .pt-mk.good,body.night .pt-mk.good{color:#86efac;background:rgba(74,222,128,.2);box-shadow:inset 0 -2.5px 0 rgba(134,239,172,.75);}
.pt-mis-arrow{display:flex;justify-content:center;padding:6px 0;font-size:12px;color:var(--muted);}
.pt-mis-why{display:flex;align-items:flex-start;gap:9px;margin-top:11px;padding:0 3px;}
.pt-mis-why .fa-solid{flex:none;margin-top:2px;font-size:14px;color:var(--pink2);}
.pt-mis-why p{margin:0;font-size:12.6px;font-weight:600;line-height:1.6;color:var(--ink);}

/* ---------- Tes Cepat ---------- */
.pt-qp{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:9px;font-size:11px;font-weight:900;letter-spacing:.06em;color:var(--muted);}
.pt-qdots{display:flex;gap:5px;}
.pt-qdots i{width:22px;height:6px;border-radius:999px;background:var(--line);}
.pt-qdots i.cur{background:var(--pink2);}
.pt-qdots i.ok{background:var(--good,#278c68);}
.pt-qdots i.bad{background:var(--bad,#c84d68);}
.pt-qbox{padding:16px 14px;border-radius:20px;text-align:center;background:linear-gradient(135deg,color-mix(in srgb,var(--pink) 10%,var(--s)),color-mix(in srgb,var(--purple) 8%,var(--s)));border:1.5px dashed color-mix(in srgb,var(--pink2) 40%,transparent);}
.pt-qjp{font-family:"Noto Sans JP","Hiragino Sans",sans-serif;font-size:clamp(19px,5.6vw,24px);font-weight:800;line-height:1.7;color:var(--ink);}
.pt-blank{display:inline-block;min-width:44px;padding:0 8px;margin:0 3px;border-radius:10px;font-weight:900;color:var(--pink2);background:color-mix(in srgb,var(--pink) 16%,var(--s));border-bottom:3px solid var(--pink2);}
.pt-blank.fill{color:#fff;background:var(--pink2);}
.pt-blank.fill.bad{background:var(--bad,#c84d68);border-color:var(--bad,#c84d68);}
.pt-qrom{margin-top:4px;font-size:12px;font-weight:700;color:var(--muted);}
.pt-opts{display:grid;gap:8px;margin-top:11px;}
.pt-opt{padding:13px 12px;border-radius:16px;font-family:"Noto Sans JP",sans-serif;font-size:17px;font-weight:900;color:var(--ink);background:var(--s);border:2px solid var(--line);transition:transform .12s,border-color .15s,background .15s;}
.pt-opt:active{transform:scale(.97);}
.pt-opt.ok{color:#fff;background:var(--good,#278c68);border-color:var(--good,#278c68);}
.pt-opt.bad{color:#fff;background:var(--bad,#c84d68);border-color:var(--bad,#c84d68);animation:ptShake .35s;}
.pt-opt:disabled:not(.ok):not(.bad){opacity:.5;}
.pt-fb{margin-top:11px;padding:12px 13px;border-radius:16px;font-size:12.8px;line-height:1.65;font-weight:600;color:var(--ink);background:color-mix(in srgb,var(--pink) 9%,var(--s2));border:1.5px solid color-mix(in srgb,var(--pink2) 22%,var(--line));animation:ptUp .3s both;}
.pt-fb b{color:var(--pink2);}
.pt-qact{display:flex;gap:8px;margin-top:10px;}
.pt-qact button{flex:1;padding:12px 10px;border-radius:15px;font-size:12.5px;font-weight:900;color:var(--ink);background:var(--s);border:1.5px solid var(--line);}
.pt-qact button.go{color:#fff;background:var(--grad);border-color:transparent;}
.pt-res{text-align:center;padding:6px 0;}
.pt-res-s{font-size:46px;font-weight:900;line-height:1;color:var(--pink2);}
.pt-res h4{margin:6px 0 4px;font-size:16px;font-weight:900;}
.pt-res p{margin:0;font-size:12.5px;line-height:1.6;color:var(--muted);font-weight:600;}

@keyframes ptIn{from{opacity:0;transform:translateY(18px);}to{opacity:1;transform:none;}}
@keyframes ptUp{from{opacity:0;transform:translateY(14px);}to{opacity:1;transform:none;}}
@keyframes ptMsg{from{opacity:0;transform:translateY(12px) scale(.96);}to{opacity:1;transform:none;}}
@keyframes ptFloat{0%,100%{transform:translateY(0);}50%{transform:translateY(-4px);}}
@keyframes ptPop{from{transform:scale(0);}to{transform:scale(1);}}
@keyframes ptPulse{0%,100%{transform:scale(1);}50%{transform:scale(1.12);}}
@keyframes ptGlow{0%,100%{box-shadow:inset 0 -2.5px 0 rgba(225,29,72,.6),0 0 0 0 rgba(225,29,72,.5);}50%{box-shadow:inset 0 -2.5px 0 rgba(225,29,72,.9),0 0 0 5px rgba(225,29,72,0);}}
@keyframes ptShake{0%,100%{transform:translateX(0);}25%{transform:translateX(-5px);}75%{transform:translateX(5px);}}
@keyframes ptFall{0%{opacity:1;transform:translate(0,0) rotate(0);}100%{opacity:0;transform:translate(var(--dx,0),var(--dy,-120px)) rotate(var(--r,200deg));}}
@media(max-width:380px){.pt-grid{gap:9px;}.pt-card{padding:10px;}.pt-card-b b{font-size:13px;}}
@media(prefers-reduced-motion:reduce){#ptOverlay.open,.pt-row,.pt-card,.pt-lab-card,.pt-sec,.pt-pane,.pt-hanko,.pt-bigtile,.pt-vs-x,.pt-bub.playing .pt-hl{animation:none!important;}.pt-petal{display:none;}}
`;
    document.head.appendChild(st);
  }

  /* ======================= HALAMAN UTAMA ======================= */
  const longCls = (ch) => (ch.length > 1 ? " long" : "");

  function libHtml() {
    const list = PARTICLES.filter((p) => (filter === "done" ? state.done[p.id] : filter === "todo" ? !state.done[p.id] : true));
    const mix = [100, 72, 44, 16, 86, 58, 30, 0];
    const cards = list
      .map((p, i) => {
        const idx = PARTICLES.indexOf(p);
        const ok = !!state.done[p.id];
        return (
          '<button type="button" class="pt-card' + (ok ? " ok" : "") + '" data-pt-open="' + p.id + '" style="--m:' + mix[idx % mix.length] + "%;--d:" + (i * 0.04).toFixed(2) + 's">' +
          (ok ? '<span class="pt-tick">✓</span>' : "") +
          '<span class="pt-tile"><b class="' + longCls(p.ch).trim() + '">' + esc(p.ch) + "</b></span>" +
          '<span class="pt-card-b"><b>' + esc(p.name) + "</b><small>" + esc(p.rom) + " · " + (ok ? "Sudah dipahami" : "Belum dipelajari") + "</small></span>" +
          "</button>"
        );
      })
      .join("");
    return (
      '<div class="pt-pane">' +
      '<div class="pt-sec-head"><h3>📖 Perpustakaan Partikel</h3><span class="pt-pill">' + PARTICLES.length + " KARTU BELAJAR</span></div>" +
      '<p class="pt-hint">Ketuk kartu untuk membuka halaman belajar khusus partikel tersebut.</p>' +
      '<div class="pt-filter">' +
      [["all", "Semua"], ["todo", "Belum dipelajari"], ["done", "Sudah dipahami"]]
        .map((f) => '<button type="button" data-pt-filter="' + f[0] + '"' + (filter === f[0] ? ' class="on"' : "") + ">" + f[1] + "</button>")
        .join("") +
      "</div>" +
      (cards ? '<div class="pt-grid">' + cards + "</div>" : '<p class="pt-hint" style="text-align:center;padding:26px 0">Belum ada kartu di filter ini. Semangat! 🌸</p>') +
      "</div>"
    );
  }

  function labHtml() {
    const mix = [100, 60, 20, 80, 40, 0];
    const cards = LABS.map((l, i) => {
      const L = partById(l.l);
      const R = partById(l.r);
      const sc = state.lab[l.id];
      const full = sc >= l.quiz.length;
      return (
        '<button type="button" class="pt-lab-card" data-pt-lab="' + l.id + '" style="--m:' + mix[i % mix.length] + "%;--d:" + (i * 0.05).toFixed(2) + 's">' +
        (sc != null ? '<span class="pt-score' + (full ? " full" : "") + '">' + (full ? "✓ " : "") + sc + "/" + l.quiz.length + "</span>" : "") +
        '<span class="pt-lab-ico">🔎</span>' +
        "<h4>" + esc(L.ch) + " (" + esc(L.rom) + ") vs " + esc(R.ch) + " (" + esc(R.rom) + ")</h4>" +
        "<small>Ketuk untuk membuka analisis</small></button>"
      );
    }).join("");
    return (
      '<div class="pt-pane">' +
      '<div class="pt-sec-head"><h3>🔬 Laboratorium Partikel</h3><span class="pt-pill">BANDINGKAN &amp; TEMUKAN</span></div>' +
      '<p class="pt-hint">Pilih pasangan partikel untuk membuka laporan investigasi: perbedaan, contoh, kesalahan umum, dan tes cepat.</p>' +
      '<div class="pt-grid">' + cards + "</div></div>"
    );
  }

  function renderMain() {
    const host = $("ptHost");
    if (!host) return;
    ensureStyles();
    const d = doneCount();
    const pct = Math.round((d / PARTICLES.length) * 100);
    const scroller = document.scrollingElement || document.documentElement;
    const keep = scroller ? scroller.scrollTop : 0;
    host.innerHTML =
      '<div class="pt-wrap">' +
      '<section class="pt-hero"><span class="pt-wm">助</span>' +
      '<div class="pt-hero-row"><span class="pt-hanko"><b>は</b></span><div><h2>Partikel<small>助詞</small></h2><p>Kenali fungsi partikel, pahami perbedaannya, lalu gunakan dalam percakapan.</p></div></div>' +
      '<div class="pt-prog"><div class="pt-prog-top"><b>PENGUASAAN PARTIKEL</b><span>' + d + " / " + PARTICLES.length + " dipahami</span></div>" +
      '<div class="pt-bar"><i id="ptBarFill" style="width:' + pct + '%"></i></div></div>' +
      '<div class="pt-chips"><span>⭐ ' + d + " dipahami</span><span>🔬 " + labDoneCount() + "/" + LABS.length + " lab tuntas</span><span>📚 " + PARTICLES.length + " partikel</span></div>" +
      "</section>" +
      '<div class="pt-tabs"><button type="button" data-pt-tab="lib"' + (tab === "lib" ? ' class="on"' : "") + '>📖 Perpustakaan</button><button type="button" data-pt-tab="lab"' + (tab === "lab" ? ' class="on"' : "") + ">🔬 Laboratorium</button></div>" +
      (tab === "lib" ? libHtml() : labHtml()) +
      "</div>";
    if (scroller) scroller.scrollTop = keep;
    updateHomeCard();
  }

  function updateHomeCard() {
    try {
      const sub = document.querySelector('.hs-card[data-hs="partikel"] .hs-sub');
      if (sub) sub.innerHTML = "Perpustakaan &amp; Laboratorium · <b>" + PARTICLES.length + "</b> kartu";
    } catch (_) {}
  }

  function onHostClick(e) {
    const t = e.target.closest("[data-pt-tab]");
    if (t) {
      tab = t.getAttribute("data-pt-tab");
      renderMain();
      return;
    }
    const f = e.target.closest("[data-pt-filter]");
    if (f) {
      filter = f.getAttribute("data-pt-filter");
      renderMain();
      return;
    }
    const o = e.target.closest("[data-pt-open]");
    if (o) {
      openParticle(o.getAttribute("data-pt-open"));
      return;
    }
    const l = e.target.closest("[data-pt-lab]");
    if (l) openLab(l.getAttribute("data-pt-lab"));
  }

  /* ======================= OVERLAY ======================= */
  let curView = null; /* {type:"p"|"l", id} */
  let quiz = null;
  let ptPushed = false;

  function ensureOverlay() {
    let ov = $("ptOverlay");
    if (ov) return ov;
    ov = document.createElement("div");
    ov.id = "ptOverlay";
    ov.setAttribute("role", "dialog");
    ov.setAttribute("aria-modal", "true");
    document.body.appendChild(ov);
    ov.onclick = onOverlayClick;
    return ov;
  }

  function toast(msg) {
    let t = $("ptToast");
    if (!t) {
      t = document.createElement("div");
      t.id = "ptToast";
      t.className = "pt-toast";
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
        s.className = "pt-petal";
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

  /* ---------- Kaiwa ---------- */
  function kaiwaHtml(p) {
    const k = p.kaiwa;
    let minute = 20;
    const bubbles = k.lines
      .map((ln, i) => {
        const isB = ln[0] === "b";
        minute += 1;
        return (
          '<div class="pt-row ' + ln[0] + '" style="--d:' + (i * 0.12).toFixed(2) + 's">' +
          '<div class="pt-av">' + (isB ? "👩" : "👨") + "</div>" +
          '<div class="pt-bub" data-say="' + esc(plain(ln[1])) + '">' +
          '<div class="pt-who">' + (isB ? "Pembicara B" : "Pembicara A") + "</div>" +
          '<div class="pt-jp">' + hl(ln[1]) + "</div>" +
          '<div class="pt-rom">' + hl(ln[2]) + "</div>" +
          '<div class="pt-id">' + esc(ln[3]) + "</div>" +
          '<div class="pt-meta"><span class="pt-snd">🔊</span><span class="pt-time">10.' + minute + (isB ? '<span class="pt-tk">✓✓</span>' : "") + "</span></div>" +
          "</div></div>"
        );
      })
      .join("");
    return (
      '<section class="pt-chat-card" id="ptKaiwa">' +
      '<div class="pt-chat-bar"><div class="pt-avs"><span>👨</span><span>👩</span></div>' +
      '<div class="tt"><b>Kaiwa · ' + esc(k.title) + "</b><small>Pembicara A &amp; B</small></div>" +
      '<button type="button" class="pt-bar-play" data-pt-playall="1">▶️ Putar Semua</button></div>' +
      '<p class="pt-sit"><b>🎬 Situasi:</b> ' + esc(k.sit) + "</p>" +
      '<div class="pt-focus">Partikel yang dibahas: <span class="pt-chip-hl">' + esc(p.ch) + "</span> ditandai merah</div>" +
      '<div class="pt-tools">' +
      '<button type="button" class="pt-tgl on" data-pt-tgl="hl">Sorot</button>' +
      '<button type="button" class="pt-tgl on" data-pt-tgl="rom">Romaji</button>' +
      '<button type="button" class="pt-tgl on" data-pt-tgl="id">Arti</button>' +
      "<small>Tap bubble untuk mendengar suara. Kalau romaji / arti dimatikan, tap bubble untuk mengintip.</small></div>" +
      '<div class="pt-chat"><div class="pt-day">HARI INI</div>' + bubbles + "</div></section>"
    );
  }

  function playAll(ov, btn) {
    stopSpeech();
    const my = ++playToken;
    const bubs = Array.from(ov.querySelectorAll(".pt-bub"));
    if (!bubs.length) return;
    btn.classList.add("on");
    btn.textContent = "⏹️ Berhenti";
    let i = 0;
    const next = () => {
      bubs.forEach((b) => b.classList.remove("playing"));
      if (my !== playToken) return;
      if (i >= bubs.length) {
        btn.classList.remove("on");
        btn.textContent = "▶️ Putar Semua";
        return;
      }
      const b = bubs[i++];
      b.classList.add("playing");
      try {
        b.scrollIntoView({ behavior: "smooth", block: "center" });
      } catch (_) {}
      speakOne(b.getAttribute("data-say"), () => setTimeout(next, 260));
    };
    next();
  }

  /* ---------- Sorot partikel yang dibahas (merah) di kalimat contoh / pembanding ---------- */
  function hlJp(str, ch) {
    const after = "[\\s、。？！]" + (ch === "まで" ? "|に(?=[\\s、。？！])" : "");
    return esc(str).replace(new RegExp("([^\\s、。？！])(" + ch + ")(?=" + after + ")", "g"), '$1<span class="pt-hl">$2</span>');
  }
  function hlRom(str, rom) {
    return esc(str).replace(new RegExp("(^|\\s)(" + String(rom).toLowerCase() + ")(?=[\\s.,?!]|$)", "gi"), '$1<span class="pt-hl">$2</span>');
  }

  /* ---------- Ikon badge "Kapan dipakai?" (Font Awesome, supaya tampil di semua perangkat) ---------- */
  const USE_FA = {
    "👆": "hand-point-up", "🏷": "tag", "⚖": "scale-balanced", "🔦": "bullseye", "✨": "wand-magic-sparkles", "❤": "heart",
    "🥤": "glass-water", "📺": "tv", "🚶": "person-walking", "⏰": "clock", "📍": "location-dot", "🏠": "house",
    "🎁": "gift", "🎪": "masks-theater", "🚌": "bus", "🥢": "utensils", "🍞": "bread-slice", "👫": "user-group",
    "💬": "comments", "🏁": "flag-checkered", "🌏": "earth-asia", "💡": "lightbulb", "⏳": "hourglass-half",
    "📏": "ruler-horizontal", "🚨": "triangle-exclamation", "🌡": "temperature-half", "➡": "arrow-right",
    "🏡": "house-chimney", "🚪": "door-open", "👜": "bag-shopping", "📘": "book", "🙋": "hand", "🤝": "handshake", "🙅": "ban"
  };
  function useIcon(emo) {
    const k = String(emo || "").replace(/\uFE0F/g, "").trim();
    const fa = USE_FA[k];
    return fa ? '<i class="fa-solid fa-' + fa + '" aria-hidden="true"></i>' : esc(emo);
  }

  /* ---------- Pola penggunaan ---------- */
  function patFlow(x, ch) {
    return String(x)
      .split(" + ")
      .map((t) => {
        t = t.trim();
        if (t === ch) return '<span class="pt-pat-p">' + esc(ch) + "</span>";
        return '<span class="pt-pat-w">' + esc(t).split(esc(ch)).join("<em>" + esc(ch) + "</em>") + "</span>";
      })
      .join('<span class="pt-pat-plus">+</span>');
  }
  function patternsHtml(p) {
    return (
      '<div class="pt-pats">' +
      p.patterns.map((x, i) => '<div class="pt-pat"><div class="pt-pat-l">POLA ' + (i + 1) + '</div><div class="pt-pat-f">' + patFlow(x, p.ch) + "</div></div>").join("") +
      "</div>"
    );
  }

  /* ---------- Kesalahan umum (Lab): pisahkan keterangan di dalam tanda kurung ---------- */
  function splitNote(str) {
    const m = String(str || "").match(/^([\s\S]*?)\s*[（(]([^()（）]+)[)）]\s*$/);
    return m ? { main: m[1], note: m[2] } : { main: String(str || ""), note: "" };
  }
  /* Cari bagian yang beda antara kalimat salah & benar (partikelnya), lalu bungkus dengan penanda */
  function diffParts(wrong, right) {
    let off = 0;
    const lab = right.match(/^([A-Za-z]):\s/);
    if (lab) {
      const ix = wrong.lastIndexOf(lab[0]);
      if (ix > 0) off = ix;
    }
    const head = wrong.slice(0, off);
    const a = wrong.slice(off);
    const b = right;
    let i = 0;
    while (i < a.length && i < b.length && a[i] === b[i]) i++;
    let j = 0;
    while (j < a.length - i && j < b.length - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++;
    const parts = (str, other) => {
      let mid = str.slice(i, str.length - j);
      let pre = str.slice(0, i);
      let suf = str.slice(str.length - j);
      if (!mid) {
        if (suf) {
          mid = suf.charAt(0);
          suf = suf.slice(1);
        } else if (pre) {
          mid = pre.charAt(pre.length - 1);
          pre = pre.slice(0, -1);
        }
      }
      return { pre: pre, mid: mid, suf: suf };
    };
    return { head: head, w: parts(a, b), r: parts(b, a) };
  }
  function markHtml(head, o, cls) {
    return esc(head) + esc(o.pre) + (o.mid ? '<span class="pt-mk ' + cls + '">' + esc(o.mid) + "</span>" : "") + esc(o.suf);
  }
  function mistakeHtml(m) {
    const w = splitNote(m[0]);
    const r = splitNote(m[1]);
    const df = diffParts(w.main, r.main);
    const box = (cls, icon, label, o, rom, id, html) =>
      '<div class="pt-mis-box ' + cls + '"><div class="pt-mis-tag"><i class="fa-solid ' + icon + '" aria-hidden="true"></i>' + label + "</div>" +
      '<span class="pt-mis-jp">' + html + "</span>" +
      (o.note ? '<span class="pt-mis-ctx">' + esc(o.note) + "</span>" : "") +
      (rom ? '<div class="pt-mis-rom">' + esc(rom) + "</div>" : "") +
      (id ? '<div class="pt-mis-id">' + esc(id) + "</div>" : "") +
      "</div>";
    return (
      '<article class="pt-mis">' +
      box("bad", "fa-circle-xmark", "SALAH", w, m[3], "", markHtml(df.head, df.w, "bad")) +
      '<div class="pt-mis-arrow"><i class="fa-solid fa-arrow-down" aria-hidden="true"></i></div>' +
      box("good", "fa-circle-check", "BENAR", r, m[4], m[5], markHtml("", df.r, "good")) +
      '<div class="pt-mis-why"><i class="fa-solid fa-lightbulb" aria-hidden="true"></i><p>' + esc(m[2]) + "</p></div>" +
      "</article>"
    );
  }

  /* ---------- Fungsi: penjelasan bahasa gampang ---------- */
  function funHtml(p) {
    const uses = (p.uses || [])
      .map(
        (u, i) =>
          '<button type="button" class="pt-use" data-pt-say="' + esc(plain(u[2])) + '" style="--d:' + (i * 0.07).toFixed(2) + 's">' +
          '<span class="pt-use-ic">' + useIcon(u[0]) + '<i class="pt-use-n">' + (i + 1) + "</i></span>" +
          '<span class="pt-use-b"><b>' + esc(u[1]) + '</b><span class="pt-use-jp">' + hl(u[2]) + "</span><small>" + esc(u[3]) + "</small></span>" +
          '<span class="pt-use-snd">🔊</span></button>'
      )
      .join("");
    return (
      '<section class="pt-sec" id="ptS0"><div class="pt-sec-hd"><span class="pt-sec-ico">🎯</span><h3>Fungsi</h3></div>' +
      '<div class="pt-gist"><span class="pt-gist-tile' + (p.ch.length > 1 ? " long" : "") + '">' + esc(p.ch) + "</span><div><small>INTINYA</small><p>" + (p.gist || esc(p.fun)) + "</p></div></div>" +
      (p.baby ? '<div class="pt-baby"><span class="pt-baby-lbl">🍼 BAHASA GAMPANGNYA</span><p>' + p.baby + "</p></div>" : "") +
      (uses ? '<div class="pt-sub-lbl">Kapan dipakai? (tap untuk mendengar)</div><div class="pt-uses">' + uses + "</div>" : "") +
      (p.memo ? '<div class="pt-memo"><span>🧠</span><div><small>CARA INGAT</small>' + p.memo + "</div></div>" : "") +
      '<details class="pt-formal"><summary>📚 Lihat penjelasan baku</summary><p>' + esc(p.fun) + "</p></details>" +
      "</section>"
    );
  }

  /* ---------- Detail partikel ---------- */
  function particleHtml(p) {
    const idx = PARTICLES.indexOf(p);
    const prev = PARTICLES[idx - 1];
    const next = PARTICLES[idx + 1];
    const ok = !!state.done[p.id];
    const toc =
      '<button type="button" data-pt-goto="ptS0">🎯 Fungsi</button>' +
      '<button type="button" data-pt-goto="ptS1">🧩 Pola</button>' +
      '<button type="button" data-pt-goto="ptS2">🌸 Contoh</button>' +
      '<button type="button" data-pt-goto="ptS3">💡 Catatan</button>' +
      '<button type="button" data-pt-goto="ptKaiwa">💬 Kaiwa</button>';
    return (
      '<div class="pt-top"><button type="button" class="pt-back" data-pt-close="1">← Perpustakaan</button>' +
      '<div class="pt-top-t"><b>' + esc(p.name) + "</b><small>" + esc(p.ch) + " · " + esc(p.rom) + " · じょし</small></div></div>" +
      '<div class="pt-scroll" id="ptScroll"><div class="pt-dwrap">' +
      '<section class="pt-dhero"><span class="pt-wm">' + esc(p.ch.charAt(0)) + "</span>" +
      '<div class="pt-dhero-row"><span class="pt-bigtile"><b class="' + longCls(p.ch).trim() + '">' + esc(p.ch) + "</b></span>" +
      "<div><h2>" + esc(p.name) + '</h2><div class="pt-dhero-jp">' + esc(p.rom) + " · じょし<small>Partikel " + (idx + 1) + " dari " + PARTICLES.length + "</small></div></div></div>" +
      '<span class="pt-status' + (ok ? " ok" : "") + '" id="ptStatus">' + (ok ? "✓ Sudah dipahami" : "📖 Belum dipelajari") + "</span></section>" +
      '<div class="pt-toc">' + toc + "</div>" +
      funHtml(p) +
      '<section class="pt-sec" id="ptS1"><div class="pt-sec-hd"><span class="pt-sec-ico">🧩</span><h3>Pola penggunaan</h3></div>' +
      patternsHtml(p) +
      "</section>" +
      '<section class="pt-sec" id="ptS2"><div class="pt-sec-hd"><span class="pt-sec-ico">🌸</span><h3>Contoh kalimat</h3></div>' +
      p.ex
        .map(
          (x) =>
            '<button type="button" class="pt-say-row" data-pt-say="' + esc(plain(x[0])) + '"><span class="pt-say-jp">' + hlJp(x[0], p.ch) + '</span><span class="pt-say-ic">🔊</span><span class="pt-say-rom">' + hlRom(x[1], p.rom) + '</span><span class="pt-say-id">' + esc(x[2]) + "</span></button>"
        )
        .join("") +
      "</section>" +
      '<section class="pt-sec" id="ptS3"><div class="pt-sec-hd"><span class="pt-sec-ico">💡</span><h3>Catatan penting</h3></div><ul class="pt-notes">' +
      p.notes.map((n) => "<li><span>" + n + "</span></li>").join("") +
      "</ul></section>" +
      kaiwaHtml(p) +
      '<button type="button" class="pt-done' + (ok ? " ok" : "") + '" id="ptDoneBtn" data-pt-done="' + p.id + '">' + (ok ? "✓ Sudah dipahami (ketuk untuk batalkan)" : "✓ Tandai sudah dipahami") + "</button>" +
      '<div class="pt-pn"><button type="button" ' + (prev ? 'data-pt-open="' + prev.id + '"' : "disabled") + ">← " + (prev ? esc(prev.ch) : "") + '</button><button type="button" ' + (next ? 'data-pt-open="' + next.id + '"' : "disabled") + ">" + (next ? esc(next.ch) : "") + " →</button></div>" +
      '<p class="pt-end">がんばろう！🌸<br>Tap contoh kalimat atau bubble untuk mendengar pengucapannya.</p>' +
      "</div></div>"
    );
  }

  /* ---------- Detail Lab ---------- */
  function fillSentence(q) {
    let s = q.q.replace(/\(.*?\)/g, "").replace(/\b[AB]:\s*/g, "").replace(/[ABＡＢ]:/g, "");
    const a = q.opts[q.ans];
    if (/…/.test(a)) {
      const parts = a.split("…").map((x) => x.trim());
      let i = 0;
      s = s.replace(/_{4}/g, () => parts[Math.min(i++, parts.length - 1)]);
    } else if (/benar/.test(a)) {
      s = s.replace(/_{4}/g, q.opts[0]);
    } else {
      s = s.replace(/_{4}/g, a);
    }
    return s.replace(/\s+/g, " ").trim();
  }

  function quizHtml() {
    const lab = quiz.lab;
    const total = lab.quiz.length;
    const dots =
      '<div class="pt-qdots">' +
      lab.quiz
        .map((_, i) => '<i class="' + (i < quiz.res.length ? (quiz.res[i] ? "ok" : "bad") : i === quiz.i ? "cur" : "") + '"></i>')
        .join("") +
      "</div>";
    if (quiz.i >= total) {
      const sc = quiz.score;
      const msg =
        sc === total ? ["🌸 Sempurna!", "Kamu sudah paham perbedaan pasangan ini. Hebat!"] : sc >= total - 1 ? ["✨ Hampir sempurna!", "Tinggal sedikit lagi. Baca ulang bagian yang masih meragukan, lalu coba lagi."] : ["💪 Tetap semangat!", "Baca lagi tabel perbandingan dan kesalahan umum di atas, lalu ulangi tes ini."];
      return (
        '<div class="pt-qp"><span>HASIL TES CEPAT</span>' + dots + "</div>" +
        '<div class="pt-res"><div class="pt-res-s">' + sc + " / " + total + "</div><h4>" + msg[0] + "</h4><p>" + msg[1] + "</p></div>" +
        '<div class="pt-qact"><button type="button" class="go" data-pt-qretry="1">↻ Ulangi Tes</button></div>'
      );
    }
    const q = lab.quiz[quiz.i];
    const answered = quiz.picked != null;
    const good = answered && quiz.picked === q.ans;
    const pickedTxt = answered ? q.opts[quiz.picked] : "";
    let parts;
    if (/…/.test(pickedTxt)) parts = pickedTxt.split("…").map((x) => x.trim());
    else if (/benar/.test(pickedTxt)) parts = [q.opts[0] + " / " + q.opts[1]];
    else parts = [pickedTxt];
    let bi = 0;
    const jp = esc(q.q).replace(/_{4}/g, function () {
      const txt = answered ? parts[Math.min(bi++, parts.length - 1)] : "　?　";
      return '<span class="pt-blank' + (answered ? " fill" + (good ? "" : " bad") : "") + '">' + esc(txt) + "</span>";
    });
    return (
      '<div class="pt-qp"><span>SOAL ' + (quiz.i + 1) + " / " + total + "</span>" + dots + "</div>" +
      '<div class="pt-qbox"><div class="pt-qjp">' + jp + '</div><div class="pt-qrom">' + esc(q.rom) + "</div></div>" +
      '<div class="pt-opts">' +
      q.opts
        .map((o, i) => {
          let c = "pt-opt";
          if (answered) c += i === q.ans ? " ok" : i === quiz.picked ? " bad" : "";
          return '<button type="button" class="' + c + '" data-pt-opt="' + i + '"' + (answered ? " disabled" : "") + ">" + esc(o) + "</button>";
        })
        .join("") +
      "</div>" +
      (answered
        ? '<div class="pt-fb"><b>' + (good ? "✅ Tepat!" : "❌ Belum tepat.") + "</b> " + esc(q.why) + "</div>" +
          '<div class="pt-qact"><button type="button" data-pt-qsay="1">🔊 Dengar</button><button type="button" class="go" data-pt-qnext="1">' + (quiz.i + 1 >= total ? "Lihat Hasil →" : "Lanjut →") + "</button></div>"
        : "")
    );
  }

  function paintQuiz() {
    const el = $("ptQuiz");
    if (el) el.innerHTML = quizHtml();
  }

  function labViewHtml(lab) {
    const L = partById(lab.l);
    const R = partById(lab.r);
    const idx = LABS.indexOf(lab);
    const prev = LABS[idx - 1];
    const next = LABS[idx + 1];
    const lbl = (x) => x.ch + " (" + x.rom + ")";
    const pair = (x) => {
      const a = partById(x.l);
      const b = partById(x.r);
      return a.ch + " vs " + b.ch;
    };
    return (
      '<div class="pt-top"><button type="button" class="pt-back" data-pt-close="1">← Laboratorium</button>' +
      '<div class="pt-top-t"><b>' + esc(lbl(L)) + " vs " + esc(lbl(R)) + "</b><small>Laporan Investigasi Partikel</small></div></div>" +
      '<div class="pt-scroll" id="ptScroll"><div class="pt-dwrap">' +
      '<section class="pt-dhero"><span class="pt-wm">験</span>' +
      '<div class="pt-vs"><span class="pt-bigtile"><b class="' + longCls(L.ch).trim() + '">' + esc(L.ch) + '</b></span><span class="pt-vs-x">VS</span><span class="pt-bigtile r"><b class="' + longCls(R.ch).trim() + '">' + esc(R.ch) + "</b></span></div>" +
      '<div class="pt-lab-title">🔬 LAB REPORT · ' + esc(L.rom) + " VS " + esc(R.rom) + "</div></section>" +
      '<div class="pt-toc"><button type="button" data-pt-goto="ptL0">🔎 Ringkasan</button><button type="button" data-pt-goto="ptL1">⚖️ Perbedaan</button><button type="button" data-pt-goto="ptL2">🧪 Contoh</button><button type="button" data-pt-goto="ptL3">🚫 Kesalahan</button><button type="button" data-pt-goto="ptL4">🎯 Tes Cepat</button></div>' +
      '<section class="pt-sec" id="ptL0"><div class="pt-sec-hd"><span class="pt-sec-ico">🔎</span><h3>Ringkasan</h3></div><p class="pt-txt">' + lab.sum + "</p></section>" +
      '<section class="pt-sec" id="ptL1"><div class="pt-sec-hd"><span class="pt-sec-ico">⚖️</span><h3>Tabel perbedaan</h3></div><div class="pt-cmp">' +
      '<div class="pt-cmp-h"><span>' + esc(L.ch) + '</span><span class="r">' + esc(R.ch) + "</span></div>" +
      lab.rows.map((r) => '<div class="pt-cmp-row"><div class="pt-cmp-a">' + esc(r[0]) + '</div><div class="pt-cmp-c"><div>' + esc(r[1]) + '</div><div class="r">' + esc(r[2]) + "</div></div></div>").join("") +
      "</div></section>" +
      '<section class="pt-sec" id="ptL2"><div class="pt-sec-hd"><span class="pt-sec-ico">🧪</span><h3>Kalimat pembanding</h3></div>' +
      lab.contrast
        .map((c) => {
          const part = c.side === "l" ? L : R;
          return (
            '<button type="button" class="pt-ctr" data-pt-say="' + esc(plain(c.jp)) + '"><span class="pt-ctr-b ' + (c.side === "r" ? "r" : "") + '">' + esc(part.ch) + '</span><span class="pt-say-jp">' + hlJp(c.jp, part.ch) + '</span><span class="pt-say-ic">🔊</span><span class="pt-say-rom">' + hlRom(c.rom, part.rom) + '</span><span class="pt-say-id">' + esc(c.id) + "</span></button>"
          );
        })
        .join("") +
      "</section>" +
      '<section class="pt-sec" id="ptL3"><div class="pt-sec-hd"><span class="pt-sec-ico">🚫</span><h3>Kesalahan umum</h3></div>' +
      lab.mistakes.map(mistakeHtml).join("") +
      "</section>" +
      '<section class="pt-sec" id="ptL4"><div class="pt-sec-hd"><span class="pt-sec-ico">🎯</span><h3>Tes Cepat</h3></div><div id="ptQuiz"></div></section>' +
      '<div class="pt-pn"><button type="button" ' + (prev ? 'data-pt-lab="' + prev.id + '"' : "disabled") + ">← " + (prev ? esc(pair(prev)) : "") + '</button><button type="button" ' + (next ? 'data-pt-lab="' + next.id + '"' : "disabled") + ">" + (next ? esc(pair(next)) : "") + " →</button></div>" +
      '<p class="pt-end">がんばろう！🔬<br>Tap kalimat untuk mendengar pengucapannya.</p>' +
      "</div></div>"
    );
  }

  /* ---------- Scroll-spy: tab navigasi mengikuti bagian yang sedang dibaca ---------- */
  let spy = null;
  function bindSpy() {
    spy = null;
    const sc = $("ptScroll");
    const ov = $("ptOverlay");
    if (!sc || !ov) return;
    const toc = ov.querySelector(".pt-toc");
    if (!toc) return;
    const btns = Array.from(toc.querySelectorAll("[data-pt-goto]"));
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
      const el = $(b.getAttribute("data-pt-goto"));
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
      if (!ptPushed && window.history && typeof window.history.pushState === "function") {
        window.history.pushState({ __hanaPartikel: true }, "", window.location.href);
        ptPushed = true;
      }
    } catch (_) {}
  }

  function showOverlay(html) {
    ensureStyles();
    const ov = ensureOverlay();
    stopSpeech();
    ov.innerHTML = html;
    ov.classList.add("open");
    const sc = $("ptScroll");
    if (sc) sc.scrollTop = 0;
    bindSpy();
    pushHistory();
  }

  function openParticle(id) {
    const p = partById(id);
    if (!p) return;
    curView = { type: "p", id: id };
    quiz = null;
    showOverlay(particleHtml(p));
  }

  function openLab(id) {
    const lab = labById(id);
    if (!lab) return;
    curView = { type: "l", id: id };
    quiz = { lab: lab, i: 0, score: 0, picked: null, res: [] };
    showOverlay(labViewHtml(lab));
    paintQuiz();
  }

  function closeOverlay(viaButton) {
    stopSpeech();
    if (viaButton && ptPushed) {
      try {
        window.history.back();
        return;
      } catch (_) {
        ptPushed = false;
      }
    }
    const ov = $("ptOverlay");
    if (ov) ov.classList.remove("open");
    curView = null;
    quiz = null;
  }

  window.addEventListener(
    "popstate",
    (e) => {
      const ov = $("ptOverlay");
      if (ptPushed && ov && ov.classList.contains("open")) {
        ptPushed = false;
        e.stopImmediatePropagation();
        stopSpeech();
        ov.classList.remove("open");
        curView = null;
        quiz = null;
      } else if (ptPushed) {
        ptPushed = false;
      }
    },
    true
  );

  /* status "dipahami" di overlay ikut berubah (mis. sinkron dari perangkat lain) */
  function refreshOverlayStatus() {
    if (!curView || curView.type !== "p") return;
    const ok = !!state.done[curView.id];
    const st = $("ptStatus");
    if (st) {
      st.classList.toggle("ok", ok);
      st.textContent = ok ? "✓ Sudah dipahami" : "📖 Belum dipelajari";
    }
    const b = $("ptDoneBtn");
    if (b) {
      b.classList.toggle("ok", ok);
      b.textContent = ok ? "✓ Sudah dipahami (ketuk untuk batalkan)" : "✓ Tandai sudah dipahami";
    }
  }

  function onOverlayClick(e) {
    const ov = $("ptOverlay");

    if (e.target.closest("[data-pt-close]")) {
      closeOverlay(true);
      return;
    }
    const go = e.target.closest("[data-pt-goto]");
    if (go) {
      const t = $(go.getAttribute("data-pt-goto"));
      if (spy) {
        spy.lock = Date.now() + 900;
        setSpy(spy.btns.indexOf(go));
      }
      if (t) t.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    const tgl = e.target.closest("[data-pt-tgl]");
    if (tgl) {
      const chat = ov.querySelector(".pt-chat");
      const key = tgl.getAttribute("data-pt-tgl");
      const on = !tgl.classList.contains("on");
      tgl.classList.toggle("on", on);
      if (chat) chat.classList.toggle(key === "hl" ? "nohl" : "hide-" + key, !on);
      return;
    }
    const pa = e.target.closest("[data-pt-playall]");
    if (pa) {
      if (pa.classList.contains("on")) stopSpeech();
      else playAll(ov, pa);
      return;
    }
    const bub = e.target.closest(".pt-bub");
    if (bub) {
      bub.classList.toggle("reveal");
      stopSpeech();
      bub.classList.add("playing");
      speakOne(bub.getAttribute("data-say"), () => bub.classList.remove("playing"));
      return;
    }
    const say = e.target.closest("[data-pt-say]");
    if (say) {
      stopSpeech();
      say.classList.add("playing");
      speakOne(say.getAttribute("data-pt-say"), () => say.classList.remove("playing"));
      return;
    }
    const dn = e.target.closest("[data-pt-done]");
    if (dn) {
      const id = dn.getAttribute("data-pt-done");
      const on = !state.done[id];
      setDone(id, on);
      if (on) {
        burst(dn);
        const left = PARTICLES.length - doneCount();
        toast(left === 0 ? "🎉 Semua partikel sudah dipahami!" : "🌸 Tersimpan! Sisa " + left + " partikel");
      }
      return;
    }
    const op = e.target.closest("[data-pt-open]");
    if (op) {
      openParticle(op.getAttribute("data-pt-open"));
      return;
    }
    const lb = e.target.closest("[data-pt-lab]");
    if (lb) {
      openLab(lb.getAttribute("data-pt-lab"));
      return;
    }

    /* ---- Tes Cepat ---- */
    if (!quiz) return;
    const opt = e.target.closest("[data-pt-opt]");
    if (opt && quiz.picked == null) {
      const q = quiz.lab.quiz[quiz.i];
      quiz.picked = parseInt(opt.getAttribute("data-pt-opt"), 10);
      const good = quiz.picked === q.ans;
      if (good) quiz.score++;
      quiz.res.push(good);
      paintQuiz();
      return;
    }
    if (e.target.closest("[data-pt-qsay]")) {
      stopSpeech();
      speakOne(fillSentence(quiz.lab.quiz[quiz.i]));
      return;
    }
    if (e.target.closest("[data-pt-qnext]")) {
      quiz.i++;
      quiz.picked = null;
      if (quiz.i >= quiz.lab.quiz.length) {
        setLab(quiz.lab.id, quiz.score);
        if (quiz.score === quiz.lab.quiz.length) burst(e.target.closest("[data-pt-qnext]"));
      }
      paintQuiz();
      return;
    }
    if (e.target.closest("[data-pt-qretry]")) {
      quiz.i = 0;
      quiz.score = 0;
      quiz.picked = null;
      quiz.res = [];
      paintQuiz();
    }
  }

  /* ======================= PEMASANGAN ======================= */
  function mount() {
    const screen = $("partikelScreen");
    if (!screen) return;
    let host = $("ptHost");
    if (!host) {
      host = document.createElement("div");
      host.id = "ptHost";
      screen.appendChild(host);
      const empty = screen.querySelector(".hn-empty");
      if (empty) empty.style.display = "none";
    }
    if (!host.__ptBound) {
      host.__ptBound = true;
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

  window.__partikelLoaded = "1.0";

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
