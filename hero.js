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

  function refresh() {
    const a = auth();
    set("nhName", "Halo, " + ((a && a.name) || "Tamu"));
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
