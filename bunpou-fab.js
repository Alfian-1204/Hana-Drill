/* Hana Drill — bunpou-fab.js (v2.1)
   Membuat tombol buku "Catatan Bunpou" (#bunpouFab) bisa digeser bebas.
   - Default: menempel di sisi KANAN layar.
   - Geser (drag) ke mana saja; saat dilepas otomatis menempel ke sisi kiri/kanan terdekat (jadi bisa di atas-kiri, atas-kanan, bawah-kiri, bawah-kanan, atau di tengah sisi).
   - Posisi disimpan per akun di localStorage, jadi aplikasi dibuka lagi = posisi sama.
   - Tidak mengubah logika buka/tutup buku (itu tetap di catatan-bunpou.js).
   v1.1: disesuaikan dengan aturan asli style.css (tombol hanya tampil di Home) dan nav-bawah.css (data-screen, menu bawah, mode keyboard).
   v1.6: - tombol buku tampil di SEMUA halaman (kecuali saat ujian, keyboard terbuka, atau buku sedang terbuka)
         - klik 1x = buka buku
         - klik 2x di halaman selain Beranda = buku hilang & pindah ke Beranda (muncul lagi saat kembali ke Beranda)
         - klik 2x di Beranda = buku hilang sebentar (sekitar 1 detik) lalu muncul lagi
         - klik 3x di tempat buku tadi berada (saat buku sedang hilang) = buku muncul lagi di halaman itu
   v1.7: (1) klik 3x hanya MEMUNCULKAN buku, tidak ikut membuka catatan (ketukan ke-3 yang 'jatuh' ke tombol setelah buku muncul sekarang diabaikan). Membuka catatan tetap klik 1x.
         (2) (diganti di v1.8)
   v1.8: tombol buku sekarang tampil di halaman DETAIL partikel (#ptOverlay) dan detail bunpou (#bnOverlay).
         Penyebab sebelumnya: kedua halaman detail itu overlay layar penuh dengan z-index 10003, jadi menutupi tombol buku.
         Sekarang saat halaman detail terbuka, tombol buku dinaikkan ke z-index FAB_Z_DETAIL (di atas overlay, di bawah toast & halaman catatan).
         z-index tombol di halaman lain TIDAK diubah (z-index global 9000 dari v1.7 dibuang).
   v1.9: penaikan z-index sekarang lewat JS (tidak bergantung CSS :has) + dicek berkala, dan celah 'overlay baru dibuat' ditutup. Ada mode diagnosa: tambahkan ?fabdebug=1 di alamat aplikasi.
   v2.0: detail Kotoba Dasar (#kdOverlay) ikut ditangani seperti detail partikel / bunpou.
   v2.1: (1) klik 3x untuk memunculkan buku lagi sekarang bisa di MANA SAJA di layar (bukan hanya di tempat buku tadi),
             kecuali ketukan pada tombol / link / kolom isian / area tulis, dan saat halaman catatan terbuka (lihat TRIPLE_DI_MANA_SAJA).
         (2) ukuran tombol buku bisa diatur lewat satu angka: FAB_SCALE (0.8 = 80%). Isi 1 untuk ukuran asli. */
(function () {
  "use strict";

  /* ⚙️ PENGATURAN */
  const FAB_SEMUA_HALAMAN = true; /* false = buku hanya tampil di Beranda (aturan asli). true = tampil di semua halaman kecuali saat ujian */
  const MARGIN = 8; /* jarak dari tepi layar (px) */
  const TOP_MIN = 10; /* batas paling atas (px) */
  const DEF_SIDE = "r"; /* sisi awal: 'r' = kanan, 'l' = kiri */
  const DEF_Y = 0.62; /* tinggi awal: 0 = paling atas, 1 = paling bawah */
  const STORE = "hana_bunpou_fab_pos_v1";
  const AUTH_KEY = "hana_auth_v7";
  const DRAG_PX = 8;
  const TAP_WAIT = 280; /* ms: jeda menunggu ketukan ke-2 sebelum klik 1x dianggap "buka buku" */
  const HOME_HIDE_MS = 1000; /* ms: lama buku hilang kalau diklik 2x di Beranda */
  const TRIPLE_GAP = 450; /* ms: jarak maksimum antar ketukan pada klik 3x */
  const TRIPLE_DI_MANA_SAJA = true; /* true = klik 3x di mana saja memunculkan buku lagi (ketukan pada tombol/link/kolom isian tidak dihitung). false = hanya di sekitar tempat buku tadi (cara lama) */
  const FAB_SCALE = 0.8; /* ukuran tombol buku: 1 = asli, 0.85 / 0.8 / 0.75 = lebih kecil. Di bawah 0.75 tulisan cover jadi terlalu kecil */
  const ZONE_PAD = 16; /* px: area ketuk klik 3x = ukuran tombol + jarak ini di sekelilingnya */
  const REVIVE_CLICK_GUARD = 600; /* ms: setelah buku muncul lewat klik 3x, klik pada tombol diabaikan (supaya tidak ikut membuka) */
  const FAB_Z_DETAIL = 10005; /* z-index tombol buku HANYA saat halaman detail partikel / bunpou terbuka (overlay mereka = 10003, toast = 10011, halaman catatan = 100000). Isi 0 untuk mematikan */

  const fab = document.getElementById("bunpouFab");
  if (!fab) return;

  /* ---------- CSS tambahan (disuntik dari sini, file CSS lama tidak diubah) ---------- */
  const css = document.createElement("style");
  css.textContent =
    "#bunpouFab.hana-fab{position:fixed!important;right:auto!important;bottom:auto!important;scale:" + FAB_SCALE + ";touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;" +
    "transition:left .28s cubic-bezier(.3,.9,.3,1),top .28s cubic-bezier(.3,.9,.3,1),opacity .22s ease,scale .22s ease!important}" +
    "#bunpouFab.bnf-drag{transition:none!important;animation:none!important;filter:drop-shadow(0 16px 18px rgba(0,0,0,.35));scale:" + FAB_SCALE * 1.07 + "}" +
    /* buku "hilang": transparan & tidak bisa disentuh, sentuhan lewat ke layar di bawahnya */
    "#bunpouFab.hana-fab.bnf-away{opacity:0!important;scale:" + FAB_SCALE * 0.6 + "!important;pointer-events:none!important}" +
    /* hentakan saat muncul lagi: versi sendiri supaya tidak melompat ke ukuran asli */
    "@keyframes bnfPopS{0%{scale:" + FAB_SCALE + "}35%{scale:" + FAB_SCALE * 1.22 + "}65%{scale:" + FAB_SCALE * 0.95 + "}100%{scale:" + FAB_SCALE + "}}" +
    "body #bunpouFab.hana-fab.bnf-pop{animation-name:float,bnfPopS}" +
    (FAB_SEMUA_HALAMAN
      ? 'body:not([data-screen="quiz"]):not(.hn-kb):not(.bn-lock) #bunpouFab.hana-fab{display:block!important}'
      : "") +
    /* halaman detail partikel / detail bunpou (hanya tampilan detail: ada #ptStatus / #bnStatus; layar kuis Rakit & Lab tidak ikut) */
    (FAB_Z_DETAIL > 0
      ? "body:has(#ptOverlay.open #ptStatus) #bunpouFab.hana-fab,body:has(#bnOverlay.open #bnStatus) #bunpouFab.hana-fab,body:has(#kdOverlay.open) #bunpouFab.hana-fab{z-index:" +
        FAB_Z_DETAIL +
        "!important}"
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
    const w = (fab.offsetWidth || 82) * FAB_SCALE,
      h = (fab.offsetHeight || 108) * FAB_SCALE;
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
    /* left/top = posisi tampilan (visual). Tombol diskalakan dari tengahnya, jadi kotak layout digeser sebesar selisihnya */
    left -= ((fab.offsetWidth || 82) * (1 - FAB_SCALE)) / 2;
    top -= ((fab.offsetHeight || 108) * (1 - FAB_SCALE)) / 2;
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

  /* ---------- v1.6: klik 1x / 2x / 3x ---------- */
  let taps = 0,
    tapT = 0,
    homeT = 0,
    dismissed = false /* buku "pindah ke Beranda" (disembunyikan di halaman selain Beranda) */,
    hideGuard = 0,
    reviveGuard = 0; /* sampai kapan klik pada tombol diabaikan setelah buku muncul lewat klik 3x */
  const isAway = function () {
    return fab.classList.contains("bnf-away");
  };
  const isHome = function () {
    const h = document.getElementById("home");
    return !!(h && h.classList.contains("active"));
  };
  function hideBook() {
    clearTimeout(homeT);
    fab.classList.add("bnf-away");
    fab.setAttribute("aria-hidden", "true");
    hideGuard = Date.now() + 350; /* ketukan sisa dari klik 2x tidak dihitung sebagai klik 3x */
    zt.n = 0;
    if (isHome()) {
      /* di Beranda: hilang sebentar lalu muncul lagi */
      dismissed = false;
      homeT = setTimeout(reviveBook, HOME_HIDE_MS);
    } else {
      /* di halaman lain: hilang, muncul lagi saat kembali ke Beranda */
      dismissed = true;
    }
  }
  function reviveBook() {
    clearTimeout(homeT);
    dismissed = false;
    if (!isAway()) return;
    fab.classList.remove("bnf-away");
    fab.removeAttribute("aria-hidden");
    fab.classList.add("bnf-pop");
    setTimeout(function () {
      fab.classList.remove("bnf-pop");
    }, 900);
  }

  /* klik pada tombol: ditahan sebentar untuk membedakan 1x (buka buku) dan 2x (hilang) */
  window.addEventListener(
    "click",
    function (e) {
      if (!(e.target && e.target.closest && e.target.closest("#bunpouFab")))
        return;
      if (e._bnfReplay) return; /* klik 1x yang diteruskan ke catatan-bunpou.js */
      e.stopImmediatePropagation();
      e.preventDefault();
      if (isAway()) return;
      if (Date.now() < reviveGuard) return; /* ketukan ke-3 yang baru memunculkan buku: jangan dihitung / jangan buka */
      taps++;
      clearTimeout(tapT);
      if (taps >= 2) {
        taps = 0;
        hideBook();
        return;
      }
      tapT = setTimeout(function () {
        taps = 0;
        const ev = new MouseEvent("click", {
          bubbles: true,
          cancelable: true,
          view: window,
        });
        ev._bnfReplay = true;
        fab.dispatchEvent(ev);
      }, TAP_WAIT);
    },
    true
  );

  /* klik 3x (selagi buku hilang) = buku muncul lagi (v2.1: di mana saja; lihat TRIPLE_DI_MANA_SAJA).
     Hanya "mendengarkan": ketukan tetap diteruskan ke layar di bawahnya. */
  const zt = { n: 0, t: 0 };
  let pd = null;
  function inZone(x, y) {
    const r = fab.getBoundingClientRect();
    return (
      x >= r.left - ZONE_PAD &&
      x <= r.right + ZONE_PAD &&
      y >= r.top - ZONE_PAD &&
      y <= r.bottom + ZONE_PAD
    );
  }
  /* ketukan yang TIDAK dihitung untuk klik 3x: pada tombol / link / kolom isian / area tulis, atau saat halaman catatan terbuka */
  function blockedTap(t) {
    if (document.body.classList.contains("bn-lock") || document.querySelector(".bn-page.open")) return true;
    const el = t && t.closest ? t : t && t.parentElement;
    if (!el || !el.closest) return false;
    return !!el.closest(
      'button,a,input,textarea,select,label,summary,[role="button"],[contenteditable="true"],[contenteditable=""],[data-open],[data-go],[data-tab],[onclick]'
    );
  }
  window.addEventListener(
    "pointerdown",
    function (e) {
      pd = isAway()
        ? { id: e.pointerId, x: e.clientX, y: e.clientY, t: Date.now(), tg: e.target }
        : null;
    },
    true
  );
  window.addEventListener(
    "pointerup",
    function (e) {
      const p = pd;
      pd = null;
      if (!p || e.pointerId !== p.id || !isAway()) return;
      const now = Date.now();
      /* hanya ketukan singkat tanpa bergeser (bukan scroll / tahan lama) */
      if (Math.hypot(e.clientX - p.x, e.clientY - p.y) > 10 || now - p.t > 400) {
        zt.n = 0;
        return;
      }
      if (now < hideGuard) return;
      if (TRIPLE_DI_MANA_SAJA) {
        if (blockedTap(p.tg) || blockedTap(e.target)) {
          zt.n = 0;
          return;
        }
      } else if (!inZone(e.clientX, e.clientY)) {
        zt.n = 0;
        return;
      }
      if (now - zt.t > TRIPLE_GAP) zt.n = 0;
      zt.n++;
      zt.t = now;
      if (zt.n >= 3) {
        zt.n = 0;
        reviveGuard = Date.now() + REVIVE_CLICK_GUARD;
        taps = 0;
        clearTimeout(tapT);
        reviveBook();
      }
    },
    true
  );

  /* kembali ke Beranda = buku yang "pindah ke Beranda" muncul lagi */
  try {
    const home = document.getElementById("home");
    if (home)
      new MutationObserver(function () {
        if (dismissed && isHome()) reviveBook();
      }).observe(home, { attributes: true, attributeFilter: ["class"] });
  } catch (_) {}

  /* ---------- v1.9: pastikan tombol tidak ketutup halaman detail ---------- */
  /* Tidak bergantung pada CSS :has() maupun pada waktu overlay dibuat: dicek berkala + tiap overlay berubah.
     Saat detail partikel / bunpou terbuka: (1) z-index tombol dinaikkan lewat style langsung,
     (2) kalau masih ketutup (misal pembungkus .app punya lapisan sendiri) tombol dipindah ke <body>. */
  const DETAIL_SEL = "#ptOverlay.open #ptStatus,#bnOverlay.open #bnStatus,#kdOverlay.open";
  function syncDetail() {
    if (!FAB_Z_DETAIL) return;
    const open = !!document.querySelector(DETAIL_SEL);
    if (!open) {
      if (fab.style.getPropertyValue("z-index")) fab.style.removeProperty("z-index");
      return;
    }
    if (fab.style.getPropertyValue("z-index") !== String(FAB_Z_DETAIL))
      fab.style.setProperty("z-index", String(FAB_Z_DETAIL), "important");
    if (fab.parentNode === document.body || isAway()) return;
    const r = fab.getBoundingClientRect();
    const el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    if (el && !fab.contains(el)) {
      document.body.appendChild(fab);
      apply();
    }
  }
  function watchOverlay(id) {
    const o = document.getElementById(id);
    if (!o || o._bnfWatch) return;
    o._bnfWatch = 1;
    new MutationObserver(function () {
      setTimeout(syncDetail, 30);
      setTimeout(syncDetail, 400);
    }).observe(o, { attributes: true, attributeFilter: ["class"] });
    setTimeout(syncDetail, 30); /* overlay baru dibuat & langsung terbuka: perubahan class pertama belum terpantau */
    setTimeout(syncDetail, 400);
  }
  try {
    watchOverlay("ptOverlay");
    watchOverlay("bnOverlay");
    watchOverlay("kdOverlay");
    /* ketiga overlay dibuat belakangan oleh partikel.js / bunpou.js */
    new MutationObserver(function () {
      watchOverlay("ptOverlay");
      watchOverlay("bnOverlay");
      watchOverlay("kdOverlay");
    }).observe(document.body, { childList: true });
  } catch (_) {}
  setInterval(syncDetail, 400); /* jaring pengaman */

  /* ---------- mode diagnosa: buka aplikasi dengan ?fabdebug=1 di alamatnya ---------- */
  try {
    if (/[?&]fabdebug/.test(location.search)) {
      const dbg = document.createElement("div");
      dbg.style.cssText =
        "position:fixed;left:4px;right:4px;top:4px;z-index:2147483000;pointer-events:none;background:rgba(0,0,0,.82);color:#7CFC8A;font:10px/1.35 monospace;padding:5px 7px;border-radius:8px;white-space:pre-wrap;word-break:break-all";
      document.body.appendChild(dbg);
      const d = function (n) {
        return n ? n.tagName.toLowerCase() + (n.id ? "#" + n.id : "") + (n.className && n.className.baseVal === undefined ? "." + String(n.className).trim().split(/\s+/).join(".") : "") : "-";
      };
      setInterval(function () {
        const cs = getComputedStyle(fab),
          r = fab.getBoundingClientRect();
        const el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        dbg.textContent =
          "FAB display=" + cs.display + " vis=" + cs.visibility + " op=" + cs.opacity + " z=" + cs.zIndex + " pos=" + cs.position +
          "\nrect=" + Math.round(r.left) + "," + Math.round(r.top) + " " + Math.round(r.width) + "x" + Math.round(r.height) +
          " parent=" + d(fab.parentNode) + " away=" + isAway() +
          "\nbody=" + document.body.className + " screen=" + document.body.getAttribute("data-screen") +
          "\ndetailOpen=" + !!document.querySelector(DETAIL_SEL) + " has=" + (window.CSS && CSS.supports && CSS.supports("selector(:has(*))")) +
          "\ntopElemAtFab=" + d(el);
      }, 500);
    }
  } catch (_) {}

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
