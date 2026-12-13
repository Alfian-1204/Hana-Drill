/* Hana Drill — admin.js (v1.0)
   Panel Admin: admin bisa mengeluarkan (kick) akun pemain beserta SEMUA datanya dari Firebase.
   - Tombol "Kelola Semua Akun" muncul di Profil Saya, hanya untuk akun admin (ADMIN_KEYS).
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
  css.textContent = `
.adm-hide{display:none!important}
.adm-manage{display:inline-flex;align-items:center;gap:8px;padding:11px 18px;border:0;border-radius:999px;background:var(--grad);color:#fff;font:inherit;font-size:13px;font-weight:900;box-shadow:0 8px 18px color-mix(in srgb,var(--pink2) 35%,transparent)}
.adm-manage:active,.adm-kick:active,.adm-acts button:active,.adm-refresh:active{transform:scale(.96)}
.adm-shade{position:fixed;inset:0;z-index:10020;display:none;align-items:center;justify-content:center;padding:18px;background:rgba(12,8,24,.66);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}
.adm-shade.open{display:flex}.adm-shade.adm-front{z-index:10021}
.adm-card,.adm-box{width:100%;max-width:390px;max-height:88vh;max-height:88dvh;overflow-y:auto;border-radius:30px;background:var(--s);color:var(--ink);box-shadow:0 26px 60px rgba(8,4,18,.5);animation:admPop .28s cubic-bezier(.2,1.3,.4,1)}
@keyframes admPop{from{opacity:0;transform:translateY(22px) scale(.93)}}
.adm-hero{position:relative;padding:22px 18px 18px;text-align:center;color:#fff;background:var(--grad);overflow:hidden}
.adm-hero:before,.adm-hero:after{content:"";position:absolute;border-radius:50%;background:rgba(255,255,255,.13)}
.adm-hero:before{width:130px;height:130px;left:-42px;top:-48px}.adm-hero:after{width:100px;height:100px;right:-30px;bottom:-46px}
.adm-hero.danger{background:linear-gradient(135deg,#f0667f,#b8324f)}
.adm-medal{width:64px;height:64px;margin:0 auto 10px;display:grid;place-items:center;border-radius:22px;font-size:28px;background:rgba(255,255,255,.2);border:2px solid rgba(255,255,255,.45);transform:rotate(-5deg)}
.adm-hero h3{margin:0;font-size:20px;font-weight:900;color:#fff}
.adm-hero p{margin:5px 0 0;font-size:12px;font-weight:700;line-height:1.45;color:rgba(255,255,255,.9)}
.adm-x{position:absolute;z-index:1;right:13px;top:13px;width:36px;height:36px;border-radius:50%;border:0;background:rgba(255,255,255,.24);color:#fff;font-size:16px}
.adm-body{padding:14px}
.adm-stats{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px}
.adm-stats div{padding:10px;border-radius:18px;text-align:center;background:var(--s2);border:1px solid var(--line)}
.adm-stats b{display:block;font-size:22px;font-weight:900;line-height:1.1}
.adm-stats small{font-size:11px;font-weight:800;color:var(--muted)}
.adm-list{display:grid;gap:10px}
.adm-row{display:flex;align-items:center;gap:12px;padding:12px;border-radius:22px;border:1.5px solid var(--line);background:var(--s2)}
.adm-av{position:relative;flex:none;width:48px;height:48px;border-radius:17px;display:grid;place-items:center;font-size:25px;line-height:1;background:var(--s);box-shadow:0 0 0 2px color-mix(in srgb,var(--pink2) 45%,transparent)}
.adm-av.on:after{content:"";position:absolute;right:-4px;bottom:-4px;width:10px;height:10px;border-radius:50%;background:#2fbf71;border:2.5px solid var(--s)}
.adm-info{flex:1;min-width:0}
.adm-info b,.adm-info small{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.adm-info b{font-size:14.5px;font-weight:900}
.adm-info small{font-size:11px;font-weight:700;color:var(--muted)}
.adm-info em{display:inline-block;margin-top:4px;padding:2px 8px;border-radius:999px;font-size:10px;font-style:normal;font-weight:900;background:color-mix(in srgb,var(--muted) 14%,transparent);color:var(--muted)}
.adm-info em.on{background:rgba(47,191,113,.16);color:#1f9d5b}
.adm-me{flex:none;padding:7px 11px;border-radius:999px;font-size:11px;font-weight:900;color:#fff;background:var(--grad)}
.adm-kick{flex:none;width:52px;padding:8px 0;border:0;border-radius:16px;background:linear-gradient(140deg,#f0667f,#c23a58);color:#fff;font:inherit;font-size:9.5px;font-weight:900;box-shadow:0 6px 14px rgba(194,58,88,.35)}
.adm-kick i{display:block;margin-bottom:3px;font-size:16px}
.adm-empty{padding:18px 8px;text-align:center;font-size:12.5px;font-weight:700;color:var(--muted)}
.adm-refresh{display:block;width:100%;margin-top:12px;padding:13px;border-radius:999px;border:1.5px dashed color-mix(in srgb,var(--pink2) 55%,var(--line));background:transparent;color:var(--ink);font:inherit;font-size:13px;font-weight:900}
.adm-box{text-align:center}
.adm-box p{margin:0 0 12px;font-size:12.5px;font-weight:700;line-height:1.5;color:var(--muted)}
.adm-tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:14px}
.adm-tiles span{padding:10px 4px;border-radius:16px;background:var(--s2);border:1px solid var(--line);font-size:10.5px;font-weight:800;line-height:1.3}
.adm-tiles i{display:block;margin-bottom:5px;font-size:17px;color:#e0556f}
.adm-box label{display:block;margin-bottom:7px;font-size:12px;font-weight:800;color:var(--muted)}
.adm-box label b{padding:2px 9px;border-radius:8px;background:rgba(224,85,111,.15);color:#d0405e}
.adm-box input{width:100%;box-sizing:border-box;padding:13px;border-radius:999px;border:2px solid var(--line);background:var(--s2);color:var(--ink);font:inherit;font-size:15px;font-weight:800;text-align:center}
.adm-box input:focus{outline:0;border-color:#e0556f;box-shadow:0 0 0 4px rgba(224,85,111,.18)}
.adm-err{min-height:16px;margin:6px 0;font-size:12px;font-weight:800;color:var(--bad)}
.adm-acts{display:grid;grid-template-columns:1fr 1.3fr;gap:10px}
.adm-acts button{padding:14px 8px;border-radius:999px;border:1.5px solid var(--line);background:var(--s2);color:var(--ink);font:inherit;font-size:13px;font-weight:900}
.adm-acts .go{border:0;color:#fff;background:linear-gradient(135deg,#f0667f,#b8324f);box-shadow:0 8px 18px rgba(184,50,79,.35)}
.adm-acts .go:disabled{opacity:.4;box-shadow:none}
.adm-acts .ok{border:0;color:#fff;background:var(--grad);grid-column:1/-1}
.adm-toast{position:fixed;left:50%;bottom:92px;transform:translateX(-50%);z-index:10030;max-width:min(90vw,360px);padding:10px 15px;border-radius:16px;background:#2b1c36;color:#fff;font-size:12px;font-weight:800;line-height:1.4;text-align:center;box-shadow:0 12px 28px rgba(24,10,36,.3)}
.adm-badges{display:flex!important;flex-wrap:wrap;justify-content:center;align-items:center;gap:10px!important}
.adm-badges>.adm-manage,.adm-badges>.adm-chip{box-sizing:border-box;height:44px!important;min-height:0!important;margin:0!important;display:inline-flex!important;align-items:center!important;justify-content:center;gap:7px;line-height:1!important;white-space:nowrap}
.adm-badges>.adm-chip{padding:0 16px!important;font-size:13px!important}
.adm-badges>.adm-chip *{margin-top:0!important;margin-bottom:0!important;line-height:1!important}
.adm-shade .adm-hero p{margin:6px 0 0;color:#fff}
.adm-shade .adm-hero i,.adm-shade .adm-me i,.adm-shade .adm-kick i,.adm-manage i{color:#fff!important;-webkit-text-fill-color:#fff;opacity:1!important}
.adm-shade .adm-x{display:grid;place-items:center;padding:0;line-height:1}
.adm-shade .adm-kick{width:68px;padding:9px 2px;line-height:1.2}
.adm-shade .adm-box label{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:6px;margin:0 0 14px;line-height:1.4}
.adm-shade .adm-box input{height:52px;margin:0;box-shadow:none!important;outline:0!important}
.adm-shade .adm-box input:focus{border-color:#e0556f}
.adm-shade .adm-acts button{display:flex;align-items:center;justify-content:center;gap:7px;height:50px;padding:0 8px}
.adm-shade{-webkit-user-select:none;user-select:none}
.adm-shade input{-webkit-user-select:text;user-select:text}
.adm-shade .adm-kick{width:auto;height:36px;padding:0 13px;display:inline-flex;align-items:center;gap:6px;border-radius:999px;font-size:11.5px;white-space:nowrap;line-height:1}
.adm-shade .adm-kick i{display:inline-block;margin:0;font-size:12px}
.adm-shade .adm-me{display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 13px;background:rgba(47,191,113,.14);border:1.5px solid rgba(47,191,113,.45);color:#1f9d5b;line-height:1}
.adm-shade .adm-me i{color:#1f9d5b!important;-webkit-text-fill-color:#1f9d5b}
.adm-badges{flex-wrap:nowrap!important;gap:8px!important}
.adm-badges>.adm-manage{height:42px!important;padding:0 14px!important;font-size:12px!important;border-radius:14px}
.adm-badges>.adm-chip{height:32px!important;padding:0 10px!important;font-size:11px!important;border-radius:9px!important;box-shadow:none!important;pointer-events:none}
.adm-badges>.adm-chip.is-admin{background:rgba(232,163,23,.16)!important;border:1px dashed rgba(196,132,8,.65)!important;color:#a96f00!important}
.adm-badges>.adm-chip.is-admin *{color:#a96f00!important}
.adm-title{display:flex;align-items:center;gap:10px;margin:4px 0 12px;font-size:11px;font-weight:900;letter-spacing:.09em;text-transform:uppercase;color:var(--ink)}
.adm-title:before,.adm-title:after{content:"";flex:1;height:2px;border-radius:2px;background:linear-gradient(90deg,transparent,#e0556f)}
.adm-title:after{transform:scaleX(-1)}
.adm-shade .adm-box label{margin:0 0 10px;font-size:12.5px}
.adm-field{display:flex;align-items:center;gap:10px;height:54px;padding:0 15px;border-radius:17px;background:var(--s2);border:2px solid var(--line);transition:border-color .2s,box-shadow .2s}
.adm-field>i{flex:none;font-size:16px;color:var(--muted)}
.adm-field:focus-within{border-color:#e0556f;box-shadow:0 0 0 4px rgba(224,85,111,.14)}
.adm-shade .adm-box .adm-field input{flex:1;min-width:0;height:100%;padding:0;border:0;border-radius:0;background:transparent;text-align:left;font-size:15px}
.adm-field input::placeholder{color:var(--muted);opacity:.55;font-weight:700}
.adm-field>.adm-ok{opacity:0;color:#2fbf71}
.adm-field.match{border-color:#2fbf71;box-shadow:0 0 0 4px rgba(47,191,113,.16)}
.adm-field.match>.adm-ok{opacity:1}
.adm-badges>.adm-chip{height:42px!important;padding:0 14px!important;font-size:12px!important;border-radius:14px!important}
.adm-badges>.adm-chip.is-admin{background:rgba(34,170,100,.15)!important;border:1.5px dashed rgba(31,157,91,.7)!important;color:#178a4c!important}
.adm-badges>.adm-chip.is-admin *{color:#178a4c!important;-webkit-text-fill-color:#178a4c}
.adm-badges>.adm-chip:not(.is-admin){background:color-mix(in srgb,var(--pink2) 16%,var(--s))!important;border:1.5px solid color-mix(in srgb,var(--pink2) 60%,var(--line))!important;color:color-mix(in srgb,var(--pink2) 65%,var(--ink))!important}
.adm-badges>.adm-chip:not(.is-admin) *{color:inherit!important;-webkit-text-fill-color:currentColor}
.adm-shade .adm-row.self{position:relative;margin-top:8px;border:2px solid #2fbf71;background:linear-gradient(135deg,rgba(47,191,113,.2),rgba(47,191,113,.05)),var(--s);box-shadow:0 8px 20px rgba(47,191,113,.22)}
.adm-shade .adm-row.self:before{content:"ADMIN";position:absolute;top:-9px;left:18px;padding:3px 10px;border-radius:999px;background:#1f9d5b;color:#fff;font-size:9.5px;font-weight:900;letter-spacing:.1em;line-height:1.2}
.adm-shade .adm-row.self .adm-av{box-shadow:0 0 0 2.5px #2fbf71}`;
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
      '<div class="adm-hero"><button type="button" class="adm-x" id="admClose" aria-label="Tutup"><i class="fa-solid fa-xmark"></i></button>' +
      '<div class="adm-medal"><i class="fa-solid fa-crown"></i></div><h3>Panel Admin</h3>' +
      '<p>Akun yang dikeluarkan terhapus permanen dan HP-nya logout otomatis dalam ±30 detik.</p></div>' +
      '<div class="adm-body"><div class="adm-stats"><div><b id="admTotal">–</b><small>Total akun</small></div><div><b id="admOnline">–</b><small>Sedang aktif</small></div></div>' +
      '<div class="adm-list" id="admList"></div>' +
      '<button type="button" class="adm-refresh" id="admRefresh"><i class="fa-solid fa-rotate"></i> Muat ulang</button>' +
      "</div></div>";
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
      }).sort(function (a, b) {
        /* akun admin yang sedang login selalu paling atas, sisanya urut nama */
        var mine = function (r) { return me && r.key === me.key ? 1 : 0; };
        return mine(b) - mine(a) || a.name.localeCompare(b.name, "id");
      });

      /* presence yatim (akunnya sudah tidak ada) dibersihkan diam-diam */
      var ids = {};
      Object.keys(players).forEach(function (k) { ids[presId(k)] = 1; });
      var ghost = {};
      Object.keys(pres).forEach(function (id) { if (!ids[id]) ghost[id] = null; });
      if (Object.keys(ghost).length) api("presence", "PATCH", ghost).catch(function () {});

      var online = function (r) { return !!r.t && Date.now() - r.t < 180000; };
      $("admTotal").textContent = rowsCache.length;
      $("admOnline").textContent = rowsCache.filter(online).length;
      if (!rowsCache.length) { box.innerHTML = '<div class="adm-empty">Belum ada akun terdaftar.</div>'; return; }
      box.innerHTML = rowsCache.map(function (r) {
        var self = !!me && r.key === me.key, on = online(r) ? " on" : "";
        return '<div class="adm-row' + (self ? " self" : "") + '"><span class="adm-av' + on + '">' + esc(r.icon) + '</span>' +
          '<div class="adm-info"><b>' + esc(r.name) + '</b><small>@' + esc(r.key) + '</small><em class="' + on.trim() + '">' + esc(ago(r.t)) + "</em></div>" +
          (self ? '<span class="adm-me"><i class="fa-solid fa-circle-check"></i><span>Kamu</span></span>' : '<button type="button" class="adm-kick" data-kick="' + esc(r.key) + '"><i class="fa-solid fa-right-from-bracket"></i><span>Keluarkan</span></button>') +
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
    var tile = function (icon, text) { return '<span><i class="fa-solid ' + icon + '"></i>' + text + "</span>"; };
    confirmBox.innerHTML =
      '<div class="adm-box"><div class="adm-hero danger"><div class="adm-medal">' + esc(row.icon) + "</div><h3>Keluarkan " + esc(row.name) + "?</h3>" +
      "<p>Tindakan ini tidak bisa dibatalkan</p></div>" +
      '<div class="adm-body"><div class="adm-title"><span>Yang dihapus permanen</span></div><div class="adm-tiles">' +
      tile("fa-id-card", "Akun &amp; PIN") + tile("fa-trophy", "Skor &amp; riwayat") + tile("fa-book-bookmark", "Kotoba &amp; tag") +
      tile("fa-pen-to-square", "Catatan Bunpou") + tile("fa-palette", "Sampul &amp; warna") + tile("fa-gift", "Kiriman &amp; status") +
      "</div>" +
      '<div class="adm-title"><span>Konfirmasi</span></div>' +
      '<label for="admConfirmIn">Ketik nama akun <b>' + esc(row.name) + "</b></label>" +
      '<div class="adm-field"><i class="fa-solid fa-keyboard"></i>' +
      '<input id="admConfirmIn" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Tulis di sini"><i class="fa-solid fa-circle-check adm-ok"></i></div>' +
      '<div class="adm-err" id="admErr"></div>' +
      '<div class="adm-acts"><button type="button" id="admNo">Batal</button><button type="button" class="go" id="admGo" disabled><i class="fa-solid fa-user-xmark"></i> Keluarkan</button></div></div></div>';
    confirmBox.classList.add("open");
    var inp = $("admConfirmIn"), go = $("admGo");
    var want = row.name.trim().toLowerCase();
    inp.oninput = function () {
      go.disabled = inp.value.trim().toLowerCase() !== want;
      inp.parentElement.classList.toggle("match", !go.disabled);
    };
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

  /* ===== PROFIL SAYA: tombol "Kelola Semua Akun" + badge jenis akun ===== */
  var BADGE = /Akun (Pribadi|Admin)/;

  function ensureProfile() {
    var modal = $("profileModal");
    if (!modal) return;
    var el = [].filter.call(modal.querySelectorAll("*"), function (n) {
      return BADGE.test(n.textContent) && ![].some.call(n.children, function (c) { return BADGE.test(c.textContent); });
    })[0];
    if (!el) return;
    /* naik sampai baris badge (induk yang juga memuat badge jumlah Kotoba) */
    var chip = el;
    while (chip.parentElement && chip.parentElement !== modal && !/\d+\s*Kotoba/.test(chip.parentElement.textContent)) chip = chip.parentElement;
    var row = chip.parentElement;
    if (!row || row === modal) return;

    row.classList.add("adm-badges");
    chip.classList.add("adm-chip");
    chip.classList.toggle("is-admin", isAdmin());
    var admin = isAdmin(), label = admin ? "Akun Admin" : "Akun Pribadi";
    var walker = document.createTreeWalker(chip, NodeFilter.SHOW_TEXT), node;
    while ((node = walker.nextNode())) {
      var next = node.nodeValue.replace(BADGE, label);
      if (next !== node.nodeValue) node.nodeValue = next;
    }
    var icon = chip.querySelector("i");
    if (icon) {
      var from = admin ? "fa-lock" : "fa-user-shield", to = admin ? "fa-user-shield" : "fa-lock";
      if (icon.classList.contains(from)) icon.classList.replace(from, to);
    }

    var btn = $("admManage");
    if (admin && (!btn || btn.parentElement !== row)) {
      if (btn) btn.remove();
      btn = document.createElement("button");
      btn.type = "button";
      btn.className = "adm-manage";
      btn.id = "admManage";
      btn.innerHTML = '<i class="fa-solid fa-users-gear"></i> Kelola Semua Akun';
      btn.onclick = openPanel;
      row.insertBefore(btn, chip);
    } else if (!admin && btn) btn.remove();

    /* badge nama & jumlah Kotoba disembunyikan */
    [].forEach.call(row.children, function (c) {
      if (c !== chip && c.id !== "admManage" && !c.classList.contains("adm-hide")) c.classList.add("adm-hide");
    });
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
    ensureProfile();
    setInterval(ensureProfile, 1500);
    var pm = $("profileModal");
    if (pm) new MutationObserver(ensureProfile).observe(pm, { childList: true, subtree: true, characterData: true });
    setTimeout(alive, 4000);
    setInterval(alive, CHECK_MS);
    document.addEventListener("visibilitychange", function () { if (!document.hidden) alive(); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  window.HanaAdmin = { open: openPanel };
})();
