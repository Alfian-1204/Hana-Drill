/* Hana Drill — bunpou-fab.js (v1.2) Membuat tombol buku "Catatan Bunpou" (#bunpouFab) bisa digeser bebas. - Default: menempel di sisi KANAN layar. - Geser (drag) ke mana saja; saat dilepas otomatis menempel ke sisi kiri/kanan terdekat (jadi bisa di atas-kiri, atas-kanan, bawah-kiri, bawah-kanan, atau di tengah sisi). - Posisi disimpan per akun di localStorage, jadi aplikasi dibuka lagi = posisi sama. - Tidak mengubah logika buka/tutup buku (itu tetap di catatan-bunpou.js). v1.1: disesuaikan dengan aturan asli style.css (tombol hanya tampil di Home) dan nav-bawah.css (data-screen, menu bawah, mode keyboard). */
(function () {
  "use strict";

  /* ⚙️ PENGATURAN */
  const FAB_SEMUA_HALAMAN = false; /* false = buku hanya tampil di Beranda (aturan asli). true = tampil di semua halaman kecuali saat ujian */
  const MARGIN = 8; /* jarak dari tepi layar (px) */
  const TOP_MIN = 10; /* batas paling atas (px) */
  const DEF_SIDE = "r"; /* sisi awal: 'r' = kanan, 'l' = kiri */
  const DEF_Y = 0.62; /* tinggi awal: 0 = paling atas, 1 = paling bawah */
  const STORE = "hana_bunpou_fab_pos_v1";
  const AUTH_KEY = "hana_auth_v7";
  const DRAG_PX = 8;

  const fab = document.getElementById("bunpouFab");
  if (!fab) return;

  /* ---------- CSS tambahan (disuntik dari sini, file CSS lama tidak diubah) ---------- */
  const css = document.createElement("style");
  css.textContent =
    "#bunpouFab.hana-fab{position:fixed!important;right:auto!important;bottom:auto!important;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;" +
    "transition:left .28s cubic-bezier(.3,.9,.3,1),top .28s cubic-bezier(.3,.9,.3,1)!important}" +
    "#bunpouFab.bnf-drag{transition:none!important;animation:none!important;filter:drop-shadow(0 16px 18px rgba(0,0,0,.35));scale:1.07}" +
    (FAB_SEMUA_HALAMAN
      ? 'body:not([data-screen="quiz"]):not(.hn-kb):not(.bn-lock) #bunpouFab.hana-fab{display:block!important}'
      : "");
  document.head.appendChild(css);

  /* ---------- penyimpanan posisi (per akun) ---------- */
  function authKey() {
    try {
      const raw =
        sessionStorage.getItem(AUTH_KEY) || localStorage.getItem(AUTH_KEY);
      const o = raw ? JSON.parse(raw) : null;
      return o && o.key ? String(o.key) : "_tamu";
    } catch (_) {
      return "_tamu";
    }
  }
  function readAll() {
    try {
      return JSON.parse(localStorage.getItem(STORE) || "{}") || {};
    } catch (_) {
      return {};
    }
  }
  function loadPos() {
    const p = readAll()[authKey()];
    if (p && (p.side === "l" || p.side === "r") && typeof p.y === "number")
      return { side: p.side, y: Math.min(1, Math.max(0, p.y)) };
    return { side: DEF_SIDE, y: DEF_Y };
  }
  function savePos(p) {
    try {
      const all = readAll();
      all[authKey()] = p;
      localStorage.setItem(STORE, JSON.stringify(all));
    } catch (_) {}
  }

  /* ---------- hitung & pasang posisi ---------- */
  let pos = loadPos();
  let lastAuth = authKey();
  let dragging = false;

  function bounds() {
    const w = fab.offsetWidth || 82,
      h = fab.offsetHeight || 108;
    const vw = window.innerWidth,
      vh = window.innerHeight;
    const nav = document.getElementById("hanaNav");
    let limit = vh - 14;
    if (nav && getComputedStyle(nav).display !== "none") {
      const r = nav.getBoundingClientRect();
      if (r.height > 0 && r.top > 0 && r.top < vh)
        limit = r.top - 8; /* di atas menu bawah */
    }
    const minTop = TOP_MIN;
    const maxTop = Math.max(minTop, limit - h);
    return { w: w, h: h, vw: vw, vh: vh, minTop: minTop, maxTop: maxTop };
  }
  function put(left, top) {
    fab.style.setProperty("left", Math.round(left) + "px", "important");
    fab.style.setProperty("top", Math.round(top) + "px", "important");
    fab.style.setProperty("right", "auto", "important");
    fab.style.setProperty("bottom", "auto", "important");
  }
  function apply() {
    if (dragging) return;
    const b = bounds();
    const top = b.minTop + pos.y * (b.maxTop - b.minTop);
    const left = pos.side === "l" ? MARGIN : b.vw - b.w - MARGIN;
    put(left, top);
  }

  /* ---------- geser (drag) ---------- */
  let g = null,
    justDragged = false;
  fab.addEventListener("pointerdown", function (e) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const r = fab.getBoundingClientRect();
    g = {
      id: e.pointerId,
      sx: e.clientX,
      sy: e.clientY,
      ox: e.clientX - r.left,
      oy: e.clientY - r.top,
      moved: false,
    };
  });
  fab.addEventListener("pointermove", function (e) {
    if (!g || e.pointerId !== g.id) return;
    if (!g.moved) {
      if (
        Math.abs(e.clientX - g.sx) < DRAG_PX &&
        Math.abs(e.clientY - g.sy) < DRAG_PX
      )
        return;
      g.moved = true;
      dragging = true;
      try {
        fab.setPointerCapture(e.pointerId);
      } catch (_) {}
      fab.classList.add("bnf-drag");
    }
    const b = bounds();
    const left = Math.min(b.vw - b.w - 2, Math.max(2, e.clientX - g.ox));
    const top = Math.min(b.maxTop, Math.max(b.minTop, e.clientY - g.oy));
    put(left, top);
    e.preventDefault();
  });
  function endDrag(e) {
    if (!g || e.pointerId !== g.id) return;
    const moved = g.moved;
    g = null;
    if (!moved) return;
    try {
      fab.releasePointerCapture(e.pointerId);
    } catch (_) {}
    fab.classList.remove("bnf-drag");
    dragging = false;
    /* tempel ke sisi terdekat, simpan */
    const b = bounds(),
      r = fab.getBoundingClientRect();
    const side = r.left + b.w / 2 < b.vw / 2 ? "l" : "r";
    const span = b.maxTop - b.minTop;
    const y =
      span > 0 ? Math.min(1, Math.max(0, (r.top - b.minTop) / span)) : 0;
    pos = { side: side, y: y };
    savePos(pos);
    apply();
    /* cegah klik "nyasar" yang membuka buku setelah selesai menggeser */
    justDragged = true;
    setTimeout(function () {
      justDragged = false;
    }, 350);
  }
  fab.addEventListener("pointerup", endDrag);
  fab.addEventListener("pointercancel", endDrag);
  fab.addEventListener("contextmenu", function (e) {
    e.preventDefault();
  });

  /* klik sesudah drag diblokir (fase capture di window, jalan sebelum handler catatan-bunpou.js) */
  window.addEventListener(
    "click",
    function (e) {
      if (justDragged && e.target.closest && e.target.closest("#bunpouFab")) {
        e.stopImmediatePropagation();
        e.preventDefault();
      }
    },
    true
  );

  /* ---------- jaga posisi tetap benar ---------- */
  let rt = 0;
  const later = function () {
    clearTimeout(rt);
    rt = setTimeout(apply, 80);
  };
  window.addEventListener("resize", later);
  window.addEventListener("orientationchange", function () {
    setTimeout(apply, 250);
  });
  window.addEventListener("pageshow", apply);
  /* pindah halaman / keyboard tutup-buka (class & data-screen di <body> berubah) → hitung ulang */
  try {
    new MutationObserver(later).observe(document.body, {
      attributes: true,
      attributeFilter: ["class", "data-screen"],
    });
  } catch (_) {}
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState !== "visible") return;
    const a = authKey();
    if (a !== lastAuth) {
      lastAuth = a;
      pos = loadPos();
    }
    apply();
  });
  /* ganti akun (login/logout) tanpa reload */
  setInterval(function () {
    const a = authKey();
    if (a !== lastAuth) {
      lastAuth = a;
      pos = loadPos();
      apply();
    }
  }, 2000);

  apply();
  setTimeout(
    apply,
    500
  ); /* menu bawah baru terpasang → hitung ulang batas bawah */
  setTimeout(apply, 1500);
})();