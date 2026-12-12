/* Hana Drill — sampul.js
   Sampul beranda per akun. Disimpan di Firebase Realtime Database: covers/{key}
   (bukan di GitHub, dan sengaja di luar "players" supaya klasemen tidak ikut mengunduh gambar).
   Mode gelap opsional: kalau kosong, dibuat otomatis dari gambar terang. */
(function () {
  "use strict";
  var AUTH_KEY = "hana_auth_v7", CACHE = "hana_cover_v1_", MAX_CHARS = 420000;
  var $ = function (id) { return document.getElementById(id); };
  var user = "", saved = null, draft = null, autoNight = { from: "", url: "" };

  function authKey() {
    try {
      var a = JSON.parse(sessionStorage.getItem(AUTH_KEY) || localStorage.getItem(AUTH_KEY) || "null");
      return a && a.key ? String(a.key) : "";
    } catch (_) { return ""; }
  }
  function readCache(k) {
    try { return JSON.parse(localStorage.getItem(CACHE + k) || "null"); } catch (_) { return null; }
  }
  function writeCache(k, v) {
    try {
      if (v) localStorage.setItem(CACHE + k, JSON.stringify(v));
      else localStorage.removeItem(CACHE + k);
    } catch (_) {}
  }
  function current() { return draft !== null ? draft : saved || {}; }

  function toast(msg) {
    var t = document.createElement("div");
    t.className = "cv-toast";
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 3200);
  }
  function loadImg(src) {
    return new Promise(function (ok, no) {
      var i = new Image();
      i.onload = function () { ok(i); };
      i.onerror = no;
      i.src = src;
    });
  }
  function encode(cv, q) {
    var u = cv.toDataURL("image/webp", q);
    return u.indexOf("data:image/webp") === 0 ? u : cv.toDataURL("image/jpeg", q);
  }
  /* kecilkan gambar supaya hemat kuota database */
  function compress(file) {
    var url = URL.createObjectURL(file);
    return loadImg(url).then(function (img) {
      URL.revokeObjectURL(url);
      var w = Math.min(1280, img.naturalWidth), q = 0.82, out = "";
      for (var n = 0; n < 7; n++) {
        var cv = document.createElement("canvas");
        cv.width = Math.round(w);
        cv.height = Math.round((w * img.naturalHeight) / img.naturalWidth);
        cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
        out = encode(cv, q);
        if (out.length <= MAX_CHARS) return out;
        w *= 0.85; q = Math.max(0.6, q - 0.05);
      }
      return out;
    });
  }
  /* versi malam otomatis dari gambar terang */
  function makeNight(src) {
    if (autoNight.from === src) return;
    autoNight = { from: src, url: "" };
    loadImg(src).then(function (img) {
      if (autoNight.from !== src) return;
      var cv = document.createElement("canvas");
      cv.width = img.naturalWidth; cv.height = img.naturalHeight;
      var x = cv.getContext("2d");
      x.drawImage(img, 0, 0);
      x.globalCompositeOperation = "multiply";
      x.fillStyle = "#56628f";
      x.fillRect(0, 0, cv.width, cv.height);
      autoNight.url = encode(cv, 0.82);
      render();
    }).catch(function () {});
  }

  /* dipakai hero.js untuk mengambil warna status bar. "" = sampul bawaan */
  function src(night) {
    var c = current();
    if (!c.light) return "";
    if (!night) return c.light;
    if (c.dark) return c.dark;
    makeNight(c.light);
    return autoNight.from === c.light && autoNight.url ? autoNight.url : c.light;
  }

  function render() {
    var night = document.body.classList.contains("night");
    var url = src(night);
    var el = document.querySelector(".nh-cover");
    if (el) {
      el.style.backgroundImage = url ? 'url("' + url + '")' : "";
      el.style.backgroundSize = url ? "cover" : "";
      el.style.backgroundPosition = url ? "center top" : "";
    }
    renderPicker();
    document.dispatchEvent(new Event("hana-cover"));
  }

  function renderPicker() {
    var box = $("cvPicker");
    if (!box) return;
    var c = current(), custom = !!c.light;
    box.classList.toggle("hidden", !user);
    if (custom && !c.dark) makeNight(c.light);
    $("cvDefault").classList.toggle("sel", !custom);
    $("cvCustom").classList.toggle("sel", custom);
    [["cvLight", c.light], ["cvDark", c.dark || (custom && autoNight.from === c.light ? autoNight.url : "")]].forEach(function (p) {
      var slot = $(p[0]);
      slot.style.backgroundImage = p[1] ? 'url("' + p[1] + '")' : "";
      slot.classList.toggle("has", !!p[1]);
    });
    $("cvDarkTag").textContent = c.dark ? "Gambarmu" : custom ? "Otomatis" : "Opsional";
  }

  function sync() {
    var k = authKey();
    if (k === user) return;
    user = k; draft = null;
    saved = k ? readCache(k) : null;
    render();
    if (!k || !window.HanaDB) return;
    /* cek penanda waktu dulu, gambar hanya diunduh kalau berubah */
    window.HanaDB.ref("covers/" + k + "/updatedAt").once().then(function (s) {
      var t = s.val();
      if (user !== k) return;
      if (!t) { if (saved) { saved = null; writeCache(k, null); render(); } return; }
      if (saved && saved.updatedAt === t) return;
      return window.HanaDB.ref("covers/" + k).once().then(function (s2) {
        if (user !== k) return;
        saved = s2.val(); writeCache(k, saved); render();
      });
    }).catch(function () {});
  }

  function save() {
    if (draft === null || !user) return;
    var k = user;
    /* tanpa gambar = tandai "bawaan" supaya perangkat lain ikut kembali */
    var data = { updatedAt: Date.now() };
    if (draft.light) { data.light = draft.light; if (draft.dark) data.dark = draft.dark; }
    var before = saved;
    saved = data; draft = null;
    writeCache(k, data); render();
    if (!window.HanaDB) return toast("Sampul hanya tersimpan di HP ini.");
    window.HanaDB.ref("covers/" + k).set(data)
      .then(function () { toast("Sampul tersimpan di akunmu 🌸"); })
      .catch(function () {
        if (user === k) { saved = before; writeCache(k, before); render(); }
        toast("Gagal menyimpan sampul. Cek internet atau aturan Firebase.");
      });
  }

  function pick(which) {
    var input = $("cvFile");
    input.dataset.which = which;
    input.value = "";
    input.click();
  }

  function init() {
    var modal = $("nhColorModal");
    if (!modal || !$("cvPicker")) return;
    $("cvDefault").addEventListener("click", function () { draft = {}; render(); });
    $("cvCustom").addEventListener("click", function () { if (!current().light) pick("light"); });
    $("cvLight").addEventListener("click", function () { pick("light"); });
    $("cvDark").addEventListener("click", function () {
      if (!current().light) return toast("Pilih gambar mode terang dulu ya.");
      pick("dark");
    });
    $("cvFile").addEventListener("change", function () {
      var f = this.files && this.files[0], which = this.dataset.which, owner = user;
      if (!f) return;
      compress(f).then(function (data) {
        if (owner !== user || !modal.classList.contains("open")) return;
        var c = current(), next = { light: c.light, dark: c.dark };
        next[which] = data;
        draft = next;
        render();
      }).catch(function () { toast("Gambar tidak bisa dibaca. Coba JPG atau PNG."); });
    });
    /* fase capture: jalan sebelum popup ditutup oleh custom-warna.js */
    document.addEventListener("click", function (e) {
      if (e.target.closest && e.target.closest("#nhThemeSave")) save();
    }, true);
    /* Batal / X / luar kotak: buang pratinjau */
    new MutationObserver(function () {
      if (!modal.classList.contains("open") && draft !== null) { draft = null; render(); }
      else renderPicker();
    }).observe(modal, { attributes: true, attributeFilter: ["class"] });
    new MutationObserver(function () {
      var n = document.body.classList.contains("night");
      if (n !== init.night) { init.night = n; render(); }
    }).observe(document.body, { attributes: true, attributeFilter: ["class"] });
    init.night = document.body.classList.contains("night");
    sync();
    setInterval(sync, 700);
  }

  window.HanaCover = { src: src };
  init();
})();
