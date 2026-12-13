(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const auth = () => {
    try {
      return JSON.parse(
        sessionStorage.getItem("hana_auth_v7") ||
          localStorage.getItem("hana_auth_v7")
      );
    } catch (_) {
      return null;
    }
  };
  const set = (id, t) => {
    const e = $(id);
    if (e && e.textContent !== t) e.textContent = t;
  };

  /* Sapaan: baris Jepang kecil (sesuai jam) di atas "Selamat siang, Nama" */
  let greetKey = "";
  function renderGreeting(name) {
    const el = $("nhName");
    if (!el) return;
    const h = new Date().getHours();
    const jp = h >= 4 && h < 10 ? "おはよう" : h >= 10 && h < 18 ? "こんにちは" : "こんばんは";
    const id = h >= 4 && h < 11 ? "pagi" : h >= 11 && h < 15 ? "siang" : h >= 15 && h < 18 ? "sore" : "malam";
    const key = jp + "|" + id + "|" + name;
    if (key === greetKey) return;
    greetKey = key;
    el.textContent = "";
    const s = document.createElement("small");
    s.className = "nh-greet-jp";
    s.textContent = jp;
    const t = document.createElement("span");
    t.className = "nh-greet-main";
    t.textContent = "Selamat " + id + ", " + name;
    el.appendChild(s);
    el.appendChild(t);
  }

  function refresh() {
    const a = auth();
    renderGreeting((a && a.name) || "Tamu");
    const cards = [...($("liveGrid")?.children || [])];
    const i = cards.findIndex((c) => c.textContent.includes("(Kamu)"));
    const pts = i < 0 ? null : cards[i].textContent.match(/(\d+)\s*poin/i);
    set("nhRank", i < 0 ? "-" : "#" + (i + 1));
    set("nhPoints", pts ? pts[1] : "0");
    set("nhStatus", navigator.onLine ? "Online" : "Offline");
    const status = $("nhStatus");
    if (status && status.parentElement)
      status.parentElement.classList.toggle("off", !navigator.onLine);
  }

  /* Notifikasi Kotoba Gift sepenuhnya ditangani notif-gift.js. Jangan menyentuh #hnBadge di menu bawah dari file hero.js. */
  const palette = $("nhPalette");
  if (palette) {
    palette.addEventListener("click", function () {
      const modal = $("nhColorModal");
      if (modal) modal.classList.add("open");
    });
  }

  document.querySelectorAll(".nh-sheet").forEach((m) =>
    m.addEventListener("click", (e) => {
      if (e.target === m || e.target.closest("[data-close]"))
        m.classList.remove("open");
    })
  );
  refresh();
  setInterval(refresh, 1000);
})();

/* ===== Terakhir aktif: baris avatar kecil di kiri tombol "Mulai Belajar" =====
   - Selama aplikasi terlihat, waktu server Firebase dicatat ke presence/<id akun> tiap ±90 detik
   - Hijau "Aktif sekarang" kalau terakhir aktif < 3 menit, selain itu abu ("20 menit lalu", "3 jam lalu", "Kemarin")
   - Tanpa popup dan tanpa jam detail */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const body = document.querySelector(".nh-body");
  const browse = $("browse");
  if (!body || !browse) return;

  const HB_MS = 90000;
  const ACTIVE_MS = 3 * 60000;
  const MAX_ITEMS = 3;

  const row = document.createElement("div");
  row.className = "nh-pres";
  row.id = "nhPres";
  row.hidden = true;
  body.insertBefore(row, browse);

  const auth = () => {
    try {
      return JSON.parse(
        sessionStorage.getItem("hana_auth_v7") ||
          localStorage.getItem("hana_auth_v7")
      );
    } catch (_) {
      return null;
    }
  };

  /* identitas akun yang sedang login */
  function me() {
    const a = auth();
    if (!a || !a.name) return null;
    const raw = a.id || a.uid || a.key || a.name;
    const id = String(raw).toLowerCase().replace(/[^a-z0-9_-]/g, "_").slice(0, 40);
    let icon = a.icon || a.ico || a.avatar || "";
    if (!icon) {
      const m = $("mascotAvatar");
      icon = m ? (m.textContent || "").trim() : "";
    }
    return { id: id, name: String(a.name), icon: String(icon || "🦊") };
  }

  /* selisih jam HP dengan jam server Firebase */
  let offset = 0;
  let lastBeat = 0;
  let lastUser = "";
  let data = {};

  function beat() {
    const u = me();
    if (!u || !window.HanaDB || !navigator.onLine || document.hidden) return;
    if (Date.now() - lastBeat < 20000) return;
    lastBeat = Date.now();
    const r = window.HanaDB.ref("presence/" + u.id);
    r.set({ name: u.name, icon: u.icon, t: { ".sv": "timestamp" } })
      .then(function () { return r.once(); })
      .then(function (s) {
        const v = s.val();
        if (v && typeof v.t === "number") offset = v.t - Date.now();
      })
      .catch(function () {});
  }

  function ago(t) {
    const age = Math.max(0, Date.now() + offset - t);
    if (age < ACTIVE_MS) return { on: true, text: "Aktif sekarang" };
    const m = Math.floor(age / 60000);
    if (m < 60) return { on: false, text: m + " menit lalu" };
    const h = Math.floor(m / 60);
    if (h < 24) return { on: false, text: h + " jam lalu" };
    if (h < 48) return { on: false, text: "Kemarin" };
    return { on: false, text: Math.floor(h / 24) + " hari lalu" };
  }

  let drawn = "";
  function render() {
    const u = me();
    if (!u) {
      row.hidden = true;
      drawn = "";
      return;
    }
    const items = [{ self: true, name: u.name, icon: u.icon, on: true, text: "Aktif sekarang" }];
    const others = Object.keys(data || {})
      .filter(function (k) {
        const v = data[k];
        return k !== u.id && v && typeof v.t === "number" && v.name;
      })
      .map(function (k) { return data[k]; })
      .sort(function (a, b) { return b.t - a.t; });
    others.forEach(function (v) {
      if (items.length >= MAX_ITEMS) return;
      const g = ago(v.t);
      items.push({ name: String(v.name), icon: String(v.icon || "🙂"), on: g.on, text: g.text });
    });

    const key = JSON.stringify(items);
    row.hidden = false;
    if (key === drawn) return;
    drawn = key;
    row.textContent = "";
    items.forEach(function (it) {
      const box = document.createElement("div");
      box.className = "nh-pres-item";
      box.title = it.name;
      const av = document.createElement("span");
      av.className = "nh-pres-av" + (it.on ? " on" : "");
      av.appendChild(document.createTextNode(it.icon));
      av.appendChild(document.createElement("i"));
      box.appendChild(av);
      if (!it.self) {
        const col = document.createElement("span");
        col.className = "nh-pres-col";
        const nm = document.createElement("span");
        nm.className = "nh-pres-nm";
        nm.textContent = it.name;
        const tx = document.createElement("span");
        tx.className = "nh-pres-tx" + (it.on ? " on" : "");
        tx.textContent = it.text;
        col.appendChild(nm);
        col.appendChild(tx);
        box.appendChild(col);
      }
      row.appendChild(box);
    });
  }

  function tick() {
    const u = me();
    const k = u ? u.id : "";
    if (k !== lastUser) {
      lastUser = k;
      lastBeat = 0;
    }
    if (Date.now() - lastBeat >= HB_MS) beat();
    render();
  }

  if (window.HanaDB) {
    window.HanaDB.ref("presence").on("value", function (s) {
      data = s.val() || {};
      render();
    });
  }
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) beat();
  });
  window.addEventListener("online", beat);
  tick();
  setInterval(tick, 15000);
})();

/* ===== Warna status bar menyatu dengan sampul beranda ===== Ambil warna ujung atas gambar sampul (siang/malam), lalu pakai untuk <meta name="theme-color"> selama beranda tampil. Di halaman lain, warna lama dikembalikan. */
(function () {
  "use strict";
  const hero = document.querySelector(".newhero");
  const home = document.getElementById("home");
  const meta = document.querySelector('meta[name="theme-color"]');
  if (!hero || !home) return;

  /* HP yang menggambar halaman di belakang status bar (safe-area atas > 0) */
  try {
    const probe = document.createElement("div");
    probe.style.cssText =
      "position:fixed;top:0;left:0;width:0;height:0;visibility:hidden;padding-top:env(safe-area-inset-top)";
    document.body.appendChild(probe);
    const inset = parseFloat(getComputedStyle(probe).paddingTop) || 0;
    probe.remove();
    hero.classList.toggle("nh-edge", inset > 0);
  } catch (_) {}
  const edge = hero.classList.contains("nh-edge");

  let mine = "";
  let topColor = "";
  let sampledFor = "";
  let scrolled = false;
  /* beranda dianggap tampil hanya kalau halaman penuh (Buku Bunpou) tidak sedang menutupinya */
  const onHome = () =>
    home.classList.contains("active") &&
    !document.body.classList.contains("bn-lock");
  /* warna latar halaman yang sebenarnya (ikut tema Sakura/Monokrom dan siang/malam) */
  const pageBg = () =>
    getComputedStyle(document.body).getPropertyValue("--bg").trim() ||
    (meta ? meta.getAttribute("content") : "");
  const put = (v) => {
    if (!meta || !v) return;
    mine = v;
    if (meta.getAttribute("content") !== v) meta.setAttribute("content", v);
  };
  function apply() {
    if (edge) return put(pageBg());
    /* di beranda & belum di-scroll: warna sampul. Selain itu (halaman lain / beranda sudah di-scroll): sama dengan latar halaman */
    put(onHome() && topColor && !scrolled ? topColor : pageBg());
  }

  function sample() {
    const night = document.body.classList.contains("night");
    const custom = window.HanaCover ? window.HanaCover.src(night) : "";
    const key = custom || (night ? "night" : "light");
    if (sampledFor === key) return;
    sampledFor = key;
    const img = new Image();
    img.onload = function () {
      if (sampledFor !== key) return; /* sampul sudah diganti lagi */
      try {
        const w = 96,
          h = Math.max(
            8,
            Math.round((w * img.naturalHeight) / img.naturalWidth)
          );
        const cv = document.createElement("canvas");
        cv.width = w;
        cv.height = h;
        const cx = cv.getContext("2d", { willReadFrequently: true });
        cx.drawImage(img, 0, 0, w, h);
        /* gambar sekarang rata atas (background-size:100% auto), jadi pita paling atas gambar = yang terlihat. Pakai MEDIAN (bukan rata-rata) supaya warna langit yang dominan terambil, bukan campuran pink + biru */
        const rows = Math.max(2, Math.round(h * 0.06));
        const d = cx.getImageData(0, 0, w, Math.min(rows, h)).data;
        const ch = [[], [], []];
        for (let i = 0; i < d.length; i += 4) {
          ch[0].push(d[i]);
          ch[1].push(d[i + 1]);
          ch[2].push(d[i + 2]);
        }
        if (!ch[0].length) return;
        const med = (a) => {
          a.sort((x, y) => x - y);
          return a[a.length >> 1];
        };
        const hex =
          "#" + ch.map((a) => med(a).toString(16).padStart(2, "0")).join("");
        topColor = hex;
        hero.style.setProperty("--nh-top", hex);
        apply();
      } catch (_) {}
    };
    img.onerror = function () {
      sampledFor = "";
    };
    img.src = custom || (night ? "images/cover-night.webp" : "images/cover-light.webp");
  }

  /* kalau app.js mengganti theme-color, pasang ulang warna yang benar */
  if (meta) {
    new MutationObserver(function () {
      if (meta.getAttribute("content") === mine) return;
      apply();
    }).observe(meta, { attributes: true, attributeFilter: ["content"] });
  }
  new MutationObserver(function () {
    sample();
    apply();
  }).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  new MutationObserver(apply).observe(home, {
    attributes: true,
    attributeFilter: ["class"],
  });
  /* geser halaman: setelah sampul lewat, status bar ikut warna latar halaman */
  let tick = 0;
  window.addEventListener(
    "scroll",
    function () {
      if (tick) return;
      tick = requestAnimationFrame(function () {
        tick = 0;
        const y = window.scrollY || document.documentElement.scrollTop || 0;
        const s = y > hero.offsetWidth * 0.15;
        if (s !== scrolled) {
          scrolled = s;
          apply();
        }
      });
    },
    { passive: true }
  );
  /* sampul akun diganti (sampul.js) */
  document.addEventListener("hana-cover", function () {
    sample();
    apply();
  });
  sample();
  apply();
})();

/* ===== Panel Admin: muat admin.js (kick akun, hanya tampil untuk admin). File hilang = diabaikan ===== */
(function () {
  "use strict";
  const s = document.createElement("script");
  s.src = "admin.js?v=1";
  s.async = true;
  document.body.appendChild(s);
})();
