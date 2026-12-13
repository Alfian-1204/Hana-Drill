/* Hana Drill — admin.js (v1.0)
   Panel Admin: admin bisa mengeluarkan (kick) akun pemain beserta SEMUA datanya dari Firebase.
   - Tombol "Panel Admin" muncul di halaman Klasemen, hanya untuk akun admin (ADMIN_KEYS).
   - Data yang dihapus: players, scores (semua papan), userKotoba, kotobaGifts (kiriman masuk),
     userBunpouNotes, covers, hanaConfig/kotobaTags, presence.
   - HP akun yang dikeluarkan otomatis keluar (logout) dalam ±30 detik, lalu muncul pemberitahuan.
   Dimuat otomatis oleh hero.js. Gaya (CSS) ada di file ini, tidak perlu file CSS tambahan. */
(function () {
  "use strict";

  /* ===== PENGATURAN ===== */
  /* Akun admin: isi dengan KUNCI akun atau NAMA akun (huruf kecil, tanpa spasi/simbol). Boleh lebih dari satu. */
  var ADMIN_KEYS = ["alfian", "alfianilato"];
  var CHECK_MS = 30000;

  var DB = "https://hana-drill-default-rtdb.asia-southeast1.firebasedatabase.app";
  var AUTH_KEY = "hana_auth_v7";
  var NOTICE_KEY = "hana_kicked_notice";

  var $ = function (id) { return document.getElementById(id); };
  var enc = encodeURIComponent;
  var esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var normId = function (s) { return String(s == null ? "" : s).toLowerCase().replace(/[^a-z0-9]+/g, ""); };
  /* sama dengan normalizeKey() di kotoba-pribadi.js */
  var normKey = function (s) {
    return String(s || "").trim().toLowerCase().replace(/[^a-z0-9_-]/g, "_") || "guest";
  };
  /* sama dengan id presence di hero.js */
  var presId = function (s) {
    return String(s || "").toLowerCase().replace(/[^a-z0-9_-]/g, "_").slice(0, 40);
  };

  function getAuth() {
    try {
      var o = JSON.parse(sessionStorage.getItem(AUTH_KEY) || localStorage.getItem(AUTH_KEY) || "null");
      return o && o.key ? o : null;
    } catch (_) { return null; }
  }
  /* Sama seperti cek admin di catatan-bunpou.js: cocok kalau KUNCI akun atau NAMA akun ada di ADMIN_KEYS.
     (Kunci tidak berubah walau nama diganti, jadi nama dicek juga supaya akunmu tetap dikenali.) */
  function isAdmin() {
    var a = getAuth();
    if (!a) return false;
    return ADMIN_KEYS.indexOf(normId(a.key)) >= 0 || ADMIN_KEYS.indexOf(normId(a.name)) >= 0;
  }

  function api(path, method, body, qs) {
    var c = new AbortController();
    var t = setTimeout(function () { c.abort(); }, 15000);
    return fetch(DB + "/" + path + ".json" + (qs || ""), {
      method: method || "GET",
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: c.signal
    }).then(function (r) {
      clearTimeout(t);
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    }, function (e) { clearTimeout(t); throw e; });
  }

  /* ===== GAYA ===== */
  var css = document.createElement("style");
  css.textContent =
    ".adm-entry{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:14px 0 0;padding:13px 15px;border-radius:22px;border:1.5px dashed color-mix(in srgb,var(--pink2) 45%,var(--line));background:linear-gradient(135deg,color-mix(in srgb,var(--pink) 12%,var(--s)),color-mix(in srgb,var(--purple) 10%,var(--s)))}" +
    ".adm-entry b{display:block;font-size:14px;font-weight:900;color:var(--ink)}" +
    ".adm-entry small{display:block;margin-top:2px;font-size:11.5px;font-weight:700;color:var(--muted)}" +
    ".adm-btn{flex:none;padding:10px 16px;border:0;border-radius:14px;background:var(--grad);color:#fff;font:inherit;font-size:13px;font-weight:900;box-shadow:0 6px 14px color-mix(in srgb,var(--pink2) 28%,transparent)}" +
    ".adm-btn:disabled{opacity:.5}" +
    ".adm-shade{position:fixed;inset:0;z-index:10020;display:none;align-items:center;justify-content:center;padding:18px;background:rgba(12,8,24,.58)}" +
    ".adm-shade.open{display:flex}.adm-shade.adm-front{z-index:10021}" +
    ".adm-card{width:100%;max-width:400px;max-height:86vh;max-height:86dvh;overflow-y:auto;padding:16px;border-radius:26px;background:var(--s);color:var(--ink);border:1.5px solid color-mix(in srgb,var(--pink) 34%,var(--line));box-shadow:0 22px 44px rgba(12,8,24,.4)}" +
    ".adm-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:8px}" +
    ".adm-pill{padding:5px 12px;border-radius:999px;background:var(--grad);color:#fff;font-size:10.5px;font-weight:900;letter-spacing:.07em}" +
    ".adm-x{width:34px;height:34px;border-radius:12px;border:1px solid var(--line);background:var(--s2);color:var(--ink);font-size:13px;font-weight:900}" +
    ".adm-sub{margin:0 0 12px;font-size:12px;font-weight:700;line-height:1.5;color:var(--muted)}" +
    ".adm-list{display:grid;gap:8px}" +
    ".adm-row{display:flex;align-items:center;gap:11px;padding:10px 11px;border-radius:18px;border:1.5px solid var(--line);background:var(--s2)}" +
    ".adm-av{flex:none;width:42px;height:42px;border-radius:50%;display:grid;place-items:center;font-size:22px;line-height:1;background:var(--s);border:2px solid color-mix(in srgb,var(--pink2) 40%,var(--line))}" +
    ".adm-info{flex:1;min-width:0}" +
    ".adm-info b{display:block;font-size:14px;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
    ".adm-info small{display:block;margin-top:2px;font-size:11px;font-weight:700;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
    ".adm-me{flex:none;font-size:10.5px;font-weight:900;padding:4px 10px;border-radius:999px;background:color-mix(in srgb,var(--purple) 15%,var(--s));color:var(--purple)}" +
    ".adm-kick{flex:none;padding:8px 12px;border-radius:12px;border:1.5px solid color-mix(in srgb,var(--bad) 45%,var(--line));background:color-mix(in srgb,var(--bad) 11%,var(--s));color:var(--bad);font:inherit;font-size:12px;font-weight:900}" +
    ".adm-empty{padding:18px 8px;text-align:center;font-size:12.5px;font-weight:700;color:var(--muted)}" +
    ".adm-refresh{display:block;width:100%;margin-top:12px;padding:11px;border-radius:14px;border:1.5px solid var(--line);background:var(--s2);color:var(--ink);font:inherit;font-size:12.5px;font-weight:800}" +
    ".adm-box{width:100%;max-width:360px;max-height:88vh;max-height:88dvh;overflow-y:auto;padding:20px 18px 16px;border-radius:26px;text-align:center;background:var(--s);color:var(--ink);border:1.5px solid color-mix(in srgb,var(--bad) 40%,var(--line));box-shadow:0 22px 44px rgba(12,8,24,.45)}" +
    ".adm-box .e{font-size:40px;line-height:1}" +
    ".adm-box h3{margin:8px 0 6px;font-size:18px;font-weight:900}" +
    ".adm-box p{margin:0 0 8px;font-size:12.5px;font-weight:600;line-height:1.5;color:var(--muted)}" +
    ".adm-box ul{margin:0 0 12px;padding:10px 12px 10px 28px;text-align:left;border-radius:14px;background:var(--s2);border:1px solid var(--line);font-size:12px;font-weight:700;line-height:1.55}" +
    ".adm-box label{display:block;text-align:left;margin:0 2px 6px;font-size:11.5px;font-weight:800;color:var(--muted)}" +
    ".adm-box input{width:100%;box-sizing:border-box;padding:12px 14px;border-radius:14px;border:1.5px solid var(--line);background:var(--s2);color:var(--ink);font:inherit;font-size:14px;font-weight:700}" +
    ".adm-box input:focus{outline:0;border-color:var(--bad);box-shadow:0 0 0 4px color-mix(in srgb,var(--bad) 18%,transparent)}" +
    ".adm-err{min-height:16px;margin:6px 0 4px;font-size:12px;font-weight:800;color:var(--bad);text-align:center}" +
    ".adm-acts{display:grid;grid-template-columns:1fr 1.3fr;gap:10px;margin-top:6px}" +
    ".adm-acts button{padding:13px 8px;border-radius:15px;font:inherit;font-size:13px;font-weight:900;border:1.5px solid var(--line);background:var(--s2);color:var(--ink)}" +
    ".adm-acts .go{border:0;color:#fff;background:linear-gradient(100deg,#e0556f,#c84d68)}" +
    ".adm-acts .go:disabled{opacity:.4}" +
    ".adm-acts .ok{border:0;color:#fff;background:var(--grad);grid-column:1/-1}" +
    ".adm-toast{position:fixed;left:50%;bottom:92px;transform:translateX(-50%);z-index:10030;max-width:min(90vw,360px);padding:10px 15px;border-radius:16px;background:#2b1c36;color:#fff;font-size:12px;font-weight:800;line-height:1.4;text-align:center;box-shadow:0 12px 28px rgba(24,10,36,.3)}";
  document.head.appendChild(css);

  function toast(msg) {
    var t = document.createElement("div");
    t.className = "adm-toast";
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 3400);
  }

  /* ===== PANEL ADMIN ===== */
  var panel = null, confirmBox = null, rowsCache = [];

  function ago(t) {
    if (!t) return "belum pernah terlihat";
    var age = Math.max(0, Date.now() - t);
    if (age < 180000) return "aktif sekarang";
    var m = Math.floor(age / 60000);
    if (m < 60) return m + " menit lalu";
    var h = Math.floor(m / 60);
    if (h < 24) return h + " jam lalu";
    if (h < 48) return "kemarin";
    return Math.floor(h / 24) + " hari lalu";
  }

  function ensurePanel() {
    if (panel) return panel;
    panel = document.createElement("div");
    panel.className = "adm-shade";
    panel.id = "admShade";
    panel.innerHTML =
      '<div class="adm-card">' +
      '<div class="adm-head"><span class="adm-pill">👑 PANEL ADMIN</span><button type="button" class="adm-x" id="admClose" aria-label="Tutup">✕</button></div>' +
      '<p class="adm-sub">Keluarkan akun dari Hana Drill. Akun dan semua datanya dihapus permanen, dan HP pemiliknya otomatis keluar dalam ±30 detik.</p>' +
      '<div class="adm-list" id="admList"></div>' +
      '<button type="button" class="adm-refresh" id="admRefresh">↻ Muat ulang</button>' +
      "</div>";
    document.body.appendChild(panel);
    panel.addEventListener("click", function (e) {
      if (e.target === panel || e.target.closest("#admClose")) { panel.classList.remove("open"); return; }
      if (e.target.closest("#admRefresh")) { loadList(); return; }
      var b = e.target.closest("[data-kick]");
      if (b) {
        var k = b.getAttribute("data-kick");
        var row = rowsCache.filter(function (r) { return r.key === k; })[0];
        if (row) openConfirm(row);
      }
    });
    return panel;
  }

  function loadList() {
    var box = $("admList");
    if (!box) return;
    box.innerHTML = '<div class="adm-empty">⏳ Memuat daftar akun…</div>';
    Promise.all([api("players"), api("presence").catch(function () { return {}; })]).then(function (res) {
      var players = res[0] || {}, pres = res[1] || {};
      var me = getAuth();
      rowsCache = Object.keys(players).map(function (k) {
        var p = players[k] || {};
        return { key: k, name: String(p.name || k), icon: String(p.icon || "🌸"), t: (pres[presId(k)] || {}).t || 0 };
      }).sort(function (a, b) { return a.name.localeCompare(b.name, "id"); });

      /* presence yatim (akunnya sudah tidak ada) dibersihkan diam-diam */
      var ids = {};
      Object.keys(players).forEach(function (k) { ids[presId(k)] = 1; });
      var ghost = {};
      Object.keys(pres).forEach(function (id) { if (!ids[id]) ghost[id] = null; });
      if (Object.keys(ghost).length) api("presence", "PATCH", ghost).catch(function () {});

      if (!rowsCache.length) { box.innerHTML = '<div class="adm-empty">Belum ada akun terdaftar.</div>'; return; }
      box.innerHTML = rowsCache.map(function (r) {
        var self = !!me && r.key === me.key;
        return '<div class="adm-row"><span class="adm-av">' + esc(r.icon) + '</span>' +
          '<div class="adm-info"><b>' + esc(r.name) + '</b><small>@' + esc(r.key) + " · " + esc(ago(r.t)) + "</small></div>" +
          (self ? '<span class="adm-me">Kamu</span>' : '<button type="button" class="adm-kick" data-kick="' + esc(r.key) + '">Keluarkan</button>') +
          "</div>";
      }).join("");
    }).catch(function () {
      box.innerHTML = '<div class="adm-empty">Gagal memuat akun. Cek koneksi internetmu.</div>';
    });
  }

  function openPanel() {
    ensurePanel().classList.add("open");
    loadList();
  }

  /* ===== KONFIRMASI + HAPUS ===== */
  function closeConfirm() { if (confirmBox) confirmBox.classList.remove("open"); }

  function openConfirm(row) {
    if (!confirmBox) {
      confirmBox = document.createElement("div");
      confirmBox.className = "adm-shade adm-front";
      document.body.appendChild(confirmBox);
    }
    confirmBox.innerHTML =
      '<div class="adm-box"><div class="e">🚪</div><h3>Keluarkan ' + esc(row.name) + "?</h3>" +
      "<p>Ini tidak bisa dibatalkan. Yang dihapus permanen dari Firebase:</p>" +
      "<ul><li>Akun, ikon, dan PIN</li><li>Skor & riwayat semua lesson</li><li>Kotoba pribadi & tag</li><li>Catatan Bunpou</li><li>Sampul, warna, dan kiriman kotoba yang masuk</li><li>Status aktif</li></ul>" +
      '<label for="admConfirmIn">Ketik <b>' + esc(row.name) + "</b> untuk melanjutkan</label>" +
      '<input id="admConfirmIn" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Nama akun…">' +
      '<div class="adm-err" id="admErr"></div>' +
      '<div class="adm-acts"><button type="button" id="admNo">Batal</button><button type="button" class="go" id="admGo" disabled>🚪 Keluarkan</button></div></div>';
    confirmBox.classList.add("open");
    var inp = $("admConfirmIn"), go = $("admGo");
    var want = row.name.trim().toLowerCase();
    inp.oninput = function () { go.disabled = inp.value.trim().toLowerCase() !== want; };
    $("admNo").onclick = closeConfirm;
    confirmBox.onclick = function (e) { if (e.target === confirmBox && !go.dataset.busy) closeConfirm(); };
    go.onclick = function () {
      if (inp.value.trim().toLowerCase() !== want) return;
      go.dataset.busy = "1";
      go.disabled = true;
      $("admNo").disabled = true;
      go.textContent = "⏳ Menghapus…";
      kickUser(row.key).then(function () {
        closeConfirm();
        toast("🚪 " + row.name + " sudah dikeluarkan. HP-nya akan logout otomatis.");
        loadList();
      }).catch(function (e) {
        delete go.dataset.busy;
        go.disabled = false;
        $("admNo").disabled = false;
        go.textContent = "🚪 Coba Lagi";
        $("admErr").textContent = "Gagal menghapus: " + ((e && e.message) || "cek koneksi dan rules Firebase") + ".";
      });
    };
    setTimeout(function () { try { inp.focus(); } catch (_) {} }, 120);
  }

  function kickUser(key) {
    var me = getAuth();
    if (!isAdmin()) return Promise.reject(new Error("bukan admin"));
    if (!key) return Promise.reject(new Error("akun tidak valid"));
    if (me && me.key === key) return Promise.reject(new Error("akun sendiri tidak bisa dikeluarkan"));
    var nk = normKey(key);
    return api("scores", "GET", undefined, "?shallow=true").then(function (boards) {
      var patch = {};
      patch["players/" + key] = null;
      Object.keys(boards || {}).forEach(function (b) { patch["scores/" + b + "/" + key] = null; });
      [key, nk].forEach(function (k) {
        patch["userKotoba/" + k] = null;
        patch["kotobaGifts/" + k] = null;
        patch["hanaConfig/kotobaTags/" + k] = null;
      });
      patch["userBunpouNotes/" + key] = null;
      patch["covers/" + key] = null;
      patch["presence/" + presId(key)] = null;
      return api("", "PATCH", patch);
    }).then(function () {
      return api("players/" + enc(key), "GET", undefined, "?shallow=true");
    }).then(function (left) {
      if (left !== null) throw new Error("akun masih tersisa di database");
    });
  }

  /* ===== TOMBOL MASUK DI HALAMAN KLASEMEN ===== */
  function ensureEntry() {
    var host = $("klasemen");
    var ex = $("admEntry");
    if (!isAdmin()) { if (ex) ex.remove(); return; }
    if (!host || ex) return;
    var d = document.createElement("div");
    d.className = "adm-entry";
    d.id = "admEntry";
    d.innerHTML = '<div><b>👑 Panel Admin</b><small>Kelola & keluarkan akun pemain</small></div><button type="button" class="adm-btn" id="admOpen">Buka</button>';
    host.appendChild(d);
    $("admOpen").onclick = openPanel;
  }

  /* ===== SISI PEMAIN: otomatis keluar kalau akunnya sudah dihapus admin ===== */
  var dead = 0, checking = false;

  function removedLocal(a) {
    try { localStorage.setItem(NOTICE_KEY, String(a.name || a.key)); } catch (_) {}
    try { sessionStorage.removeItem(AUTH_KEY); } catch (_) {}
    try { localStorage.removeItem(AUTH_KEY); } catch (_) {}
    var nk = normKey(a.key);
    [
      "hana_user_kotoba_v1_" + nk,
      "hana_kotoba_gifts_seen_v1_" + nk,
      "hana_kotoba_gifts_dismissed_v1_" + nk,
      "hana_kotoba_hidden_tags_v1_" + nk,
      "hana_custom_tags_" + nk,
      "hana_theme_variant_v1_" + a.key,
      "hana_cover_v1_" + a.key,
      "hana_gemini_key_pribadi_v1_" + normId(a.key)
    ].forEach(function (k) { try { localStorage.removeItem(k); } catch (_) {} });
    location.reload();
  }

  function alive() {
    var a = getAuth();
    if (!a || isAdmin() || checking || document.hidden || !navigator.onLine) return;
    checking = true;
    api("players/" + enc(a.key), "GET", undefined, "?shallow=true").then(function (v) {
      checking = false;
      if (v !== null) { dead = 0; return; }
      dead++;
      /* butuh 2 kali berturut-turut supaya gangguan sesaat tidak ikut mengeluarkan akun */
      if (dead >= 2) removedLocal(a);
      else setTimeout(alive, 6000);
    }).catch(function () { checking = false; });
  }

  function showNotice() {
    var name = "";
    try { name = localStorage.getItem(NOTICE_KEY) || ""; localStorage.removeItem(NOTICE_KEY); } catch (_) {}
    if (!name) return;
    var m = document.createElement("div");
    m.className = "adm-shade adm-front open";
    m.innerHTML = '<div class="adm-box" style="border-color:var(--line)"><div class="e">🌸</div><h3>Akunmu dikeluarkan</h3><p>Akun <b>' + esc(name) + '</b> telah dikeluarkan oleh admin Hana Drill, jadi kamu logout otomatis. Kalau ini keliru, hubungi admin.</p><div class="adm-acts"><button type="button" class="ok" id="admNoticeOk">Mengerti</button></div></div>';
    document.body.appendChild(m);
    m.querySelector("#admNoticeOk").onclick = function () { m.remove(); };
  }

  function init() {
    showNotice();
    ensureEntry();
    setInterval(ensureEntry, 1500);
    setTimeout(alive, 4000);
    setInterval(alive, CHECK_MS);
    document.addEventListener("visibilitychange", function () { if (!document.hidden) alive(); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  window.HanaAdmin = { open: openPanel };
})();
