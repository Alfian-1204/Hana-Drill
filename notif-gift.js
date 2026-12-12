/* Hana Drill — notif-gift.js
   Notifikasi KOTOBA GIFT (menggantikan notifikasi klasemen lama di tombol lonceng 🔔).
   - Ada kiriman kotoba baru  -> lonceng dapat badge angka + bergoyang pelan.
   - Tidak ada kiriman baru   -> lonceng tampil biasa (tanpa badge).
   - Tap lonceng -> bottom sheet notifikasi: pengirim, kotoba, bacaan, arti, pesan, tag, waktu.
   File ini mandiri: data diambil langsung dari Firebase (kotobaGifts/<akun>) dan memakai
   penanda "sudah dibaca" yang sama dengan kotoba-pribadi.js, jadi badge tab Kotoba Saya ikut sinkron.
   Harus dimuat PALING AKHIR (setelah hero.js). */
(function () {
  "use strict";

  var FB_URL =
    "https://hana-drill-default-rtdb.asia-southeast1.firebasedatabase.app";
  var SEEN_PREFIX = "hana_kotoba_gifts_seen_v1_";
  var DISMISSED_PREFIX = "hana_kotoba_gifts_dismissed_v1_";
  var POLL_MS = 45000;

  var bell = document.getElementById("nhBell");
  if (!bell || !bell.parentNode) return;

  /* Buang semua handler lama di tombol lonceng (notifikasi klasemen), lalu pasang yang baru */
  var clone = bell.cloneNode(true);
  bell.parentNode.replaceChild(clone, bell);
  bell = clone;
  Array.prototype.forEach.call(
    bell.querySelectorAll(".nh-badge,#nhBadge"),
    function (n) {
      n.remove();
    }
  );
  bell.setAttribute("aria-label", "Notifikasi");

  /* ===== Helper akun & penyimpanan ===== */
  function normalizeKey(raw) {
    return (
      String(raw || "")
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9_-]/g, "_") || "guest"
    );
  }

  function pickUser(raw) {
    if (!raw) return null;
    if (typeof raw === "string") {
      var s = raw.trim();
      if (!s || s === "null" || s === "undefined") return null;
      try {
        raw = JSON.parse(s);
      } catch (_) {
        return s.length <= 40 ? { key: s } : null;
      }
    }
    if (!raw || typeof raw !== "object") return null;
    var u = raw.user || raw.account || raw.profile || raw.currentUser || raw;
    var k = u && (u.key || u.id || u.username || u.name);
    return k ? { key: k } : null;
  }

  function userKey() {
    var u = null;
    try {
      u =
        pickUser(sessionStorage.getItem("hana_auth_v7")) ||
        pickUser(localStorage.getItem("hana_auth_v7"));
    } catch (_) {}
    return u ? normalizeKey(u.key) : "guest";
  }

  function readSet(prefix, key) {
    try {
      var a = JSON.parse(localStorage.getItem(prefix + key) || "[]");
      return new Set(Array.isArray(a) ? a : []);
    } catch (_) {
      return new Set();
    }
  }

  function writeSet(prefix, key, set) {
    try {
      localStorage.setItem(prefix + key, JSON.stringify(Array.from(set)));
    } catch (_) {}
  }

  /* ===== State ===== */
  var gifts = [];
  var owner = "";
  var loaded = false;
  var failed = false;
  var pending = null;
  var freshIds = new Set();

  function unread() {
    var key = userKey();
    if (key === "guest" || owner !== key) return [];
    var seen = readSet(SEEN_PREFIX, key);
    return gifts.filter(function (g) {
      return !seen.has(g.giftId);
    });
  }

  /* ===== Ambil kiriman dari Firebase ===== */
  function fetchGifts() {
    var key = userKey();
    if (key === "guest") {
      gifts = [];
      owner = key;
      loaded = true;
      failed = false;
      paint();
      return Promise.resolve();
    }
    if (pending) return pending;

    var ctrl = typeof AbortController === "function" ? new AbortController() : null;
    var timer = setTimeout(function () {
      if (ctrl) ctrl.abort();
    }, 7000);

    pending = fetch(
      FB_URL + "/kotobaGifts/" + encodeURIComponent(key) + ".json",
      { signal: ctrl ? ctrl.signal : undefined }
    )
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (raw) {
        if (userKey() !== key) return; /* akun berganti saat menunggu */
        var dismissed = readSet(DISMISSED_PREFIX, key);
        var list = [];
        if (raw && typeof raw === "object") {
          Object.keys(raw).forEach(function (id) {
            var g = raw[id] || {};
            if (!g.jp || !g.idMean) return;
            var gid = g.giftId || id;
            if (dismissed.has(gid)) return;
            list.push(Object.assign({}, g, { giftId: gid }));
          });
        }
        list.sort(function (a, b) {
          return (b.sentAt || 0) - (a.sentAt || 0);
        });
        gifts = list;
        owner = key;
        loaded = true;
        failed = false;
      })
      .catch(function () {
        failed = true;
        if (owner !== key) {
          gifts = [];
          owner = key;
        }
      })
      .then(function () {
        clearTimeout(timer);
        pending = null;
        paint();
        if (isOpen()) renderSheet();
      });

    return pending;
  }

  /* ===== Badge lonceng ===== */
  function paint() {
    var n = unread().length;
    var b = bell.querySelector(".hg-badge");
    bell.classList.toggle("hg-has", n > 0);
    if (!n) {
      if (b) b.remove();
      bell.setAttribute("aria-label", "Notifikasi");
      return;
    }
    if (!b) {
      b = document.createElement("span");
      b.className = "hg-badge";
      bell.appendChild(b);
    }
    var txt = n > 9 ? "9+" : String(n);
    if (b.textContent !== txt) b.textContent = txt;
    bell.setAttribute("aria-label", "Notifikasi, " + n + " kiriman baru");
  }

  function announce(count) {
    window.__hanaUnreadGifts = count;
    try {
      document.dispatchEvent(
        new CustomEvent("hana:gifts", { detail: { count: count } })
      );
    } catch (_) {}
  }

  function markRead() {
    var key = userKey();
    if (key === "guest" || owner !== key) return;
    var seen = readSet(SEEN_PREFIX, key);
    var changed = false;
    gifts.forEach(function (g) {
      if (!seen.has(g.giftId)) {
        seen.add(g.giftId);
        changed = true;
      }
    });
    if (changed) {
      writeSet(SEEN_PREFIX, key, seen);
      announce(0);
    }
    paint();
  }

  /* ===== Util tampilan ===== */
  function h(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null && text !== "") e.textContent = text;
    return e;
  }

  function initial(name) {
    var s = String(name || "").trim();
    if (!s) return "🎁";
    return Array.from(s)[0].toUpperCase();
  }

  function ago(t) {
    if (!t) return "";
    var d = Date.now() - t;
    if (d < 0) d = 0;
    var m = Math.floor(d / 60000);
    if (m < 1) return "Baru saja";
    if (m < 60) return m + " menit lalu";
    var j = Math.floor(m / 60);
    if (j < 24) return j + " jam lalu";
    var hr = Math.floor(j / 24);
    if (hr < 7) return hr + " hari lalu";
    try {
      return new Date(t).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short"
      });
    } catch (_) {
      return "";
    }
  }

  function speak(text) {
    try {
      if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window))
        return;
      speechSynthesis.cancel();
      var clean = String(text || "")
        .replace(/[～〜~＿_]/g, "")
        .trim();
      if (!clean) return;
      var u = new SpeechSynthesisUtterance(clean);
      u.lang = "ja-JP";
      u.rate = 0.88;
      speechSynthesis.speak(u);
    } catch (_) {}
  }

  /* ===== Gaya ===== */
  function ensureStyles() {
    if (document.getElementById("hgStyle")) return;
    var st = document.createElement("style");
    st.id = "hgStyle";
    st.textContent =
      "#nhBell{position:relative;}" +
      "#nhBell .nh-badge,#nhBell #nhBadge{display:none!important;}" +
      ".hg-badge{position:absolute;top:-4px;right:-4px;min-width:20px;height:20px;padding:0 5px;box-sizing:border-box;border-radius:999px;display:grid;place-items:center;background:linear-gradient(135deg,#ff7a98,#e0446e);color:#fff;font-size:10.5px;font-weight:900;line-height:1;font-family:inherit;border:2px solid #fff;box-shadow:0 4px 10px rgba(224,68,110,.5);pointer-events:none;animation:hgPop .4s cubic-bezier(.2,1.4,.4,1) both;}" +
      "@keyframes hgPop{from{transform:scale(0);}to{transform:scale(1);}}" +
      ".hg-has i{display:inline-block;transform-origin:50% 8%;animation:hgRing 3s ease-in-out infinite;}" +
      "@keyframes hgRing{0%,58%,100%{transform:rotate(0);}63%{transform:rotate(15deg);}68%{transform:rotate(-13deg);}73%{transform:rotate(9deg);}78%{transform:rotate(-6deg);}83%{transform:rotate(3deg);}}" +
      "@media(prefers-reduced-motion:reduce){.hg-has i,.hg-badge,.hg-card{animation:none!important;}}" +
      /* overlay + sheet */
      ".hg-shade{position:fixed;inset:0;z-index:10050;display:flex;align-items:flex-end;justify-content:center;background:rgba(24,12,34,.5);-webkit-backdrop-filter:blur(5px);backdrop-filter:blur(5px);opacity:0;visibility:hidden;transition:opacity .22s,visibility .22s;}" +
      ".hg-shade.open{opacity:1;visibility:visible;}" +
      ".hg-sheet{position:relative;width:min(100%,470px);max-height:86vh;max-height:86dvh;display:flex;flex-direction:column;overflow:hidden;box-sizing:border-box;padding-top:10px;border-radius:30px 30px 0 0;color:var(--ink,#33253a);font-family:inherit;text-align:left;background:radial-gradient(circle at 92% 0%,color-mix(in srgb,var(--pink,#ed78a8) 22%,transparent),transparent 46%),linear-gradient(170deg,var(--s,#fff) 55%,color-mix(in srgb,var(--pink,#ed78a8) 8%,var(--s,#fff)));border:1.5px solid color-mix(in srgb,var(--pink,#ed78a8) 34%,var(--line,#eadde6));border-bottom:0;box-shadow:0 -16px 40px rgba(24,10,36,.28);transform:translateY(36px);transition:transform .32s cubic-bezier(.2,.9,.3,1);}" +
      ".hg-shade.open .hg-sheet{transform:none;}" +
      '.hg-sheet:after{content:"通";position:absolute;right:14px;bottom:70px;font-size:96px;font-weight:900;color:var(--pink2,#e0558f);opacity:.06;pointer-events:none;line-height:1;}' +
      ".hg-grab{width:44px;height:5px;border-radius:9px;background:var(--line,#eadde6);margin:0 auto 10px;flex:none;}" +
      ".hg-head{display:flex;align-items:center;gap:12px;padding:4px 16px 12px;flex:none;}" +
      ".hg-hanko{flex:none;width:46px;height:46px;border-radius:16px;display:grid;place-items:center;font-size:19px;color:#fff;background:var(--grad,linear-gradient(135deg,#ed78a8,#8b7cf0));box-shadow:0 8px 16px color-mix(in srgb,var(--pink2,#e0558f) 30%,transparent);}" +
      ".hg-head-txt{flex:1;min-width:0;}" +
      ".hg-eyebrow{font-size:9.5px;font-weight:900;letter-spacing:.1em;color:var(--purple,#8b7cf0);}" +
      ".hg-head h3{margin:1px 0 0;font-size:19px;font-weight:900;line-height:1.2;color:var(--ink,#33253a);}" +
      ".hg-sub{margin-top:2px;font-size:11.5px;font-weight:700;color:var(--muted,#8d7b93);}" +
      ".hg-x{flex:none;width:36px;height:36px;border-radius:13px;display:grid;place-items:center;background:var(--s2,#f7f0f5);border:1px solid var(--line,#eadde6);color:var(--ink,#33253a);font-size:13px;}" +
      ".hg-body{flex:1 1 auto;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;display:grid;gap:10px;align-content:start;padding:2px 14px 14px;}" +
      ".hg-sec{font-size:10px;font-weight:900;letter-spacing:.09em;color:var(--pink2,#e0558f);padding:4px 4px 0;}" +
      /* kartu kiriman */
      ".hg-card{position:relative;padding:12px 13px 13px;border-radius:22px;background:var(--s2,#f7f0f5);border:1.5px solid var(--line,#eadde6);animation:hgIn .38s cubic-bezier(.2,.9,.3,1) both;animation-delay:calc(var(--i,0) * 55ms);}" +
      "@keyframes hgIn{from{opacity:0;transform:translateY(14px);}to{opacity:1;transform:none;}}" +
      ".hg-card.new{background:linear-gradient(135deg,color-mix(in srgb,var(--pink,#ed78a8) 15%,var(--s,#fff)),color-mix(in srgb,var(--purple,#8b7cf0) 11%,var(--s,#fff)));border-color:color-mix(in srgb,var(--pink2,#e0558f) 45%,var(--line,#eadde6));box-shadow:0 8px 18px color-mix(in srgb,var(--pink2,#e0558f) 16%,transparent);}" +
      ".hg-top{display:flex;align-items:center;gap:10px;margin-bottom:10px;}" +
      ".hg-av{flex:none;width:36px;height:36px;border-radius:50%;display:grid;place-items:center;font-size:15px;font-weight:900;color:#fff;background:var(--grad,linear-gradient(135deg,#ed78a8,#8b7cf0));box-shadow:0 4px 10px color-mix(in srgb,var(--pink2,#e0558f) 26%,transparent);}" +
      ".hg-who{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px;}" +
      ".hg-who b{font-size:13px;font-weight:900;color:var(--ink,#33253a);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}" +
      ".hg-who small{font-size:10.5px;font-weight:700;color:var(--muted,#8d7b93);}" +
      ".hg-meta{flex:none;display:flex;flex-direction:column;align-items:flex-end;gap:3px;}" +
      ".hg-meta time{font-size:10px;font-weight:800;color:var(--muted,#8d7b93);white-space:nowrap;}" +
      ".hg-new{font-size:9px;font-weight:900;letter-spacing:.08em;padding:2px 8px;border-radius:999px;color:#fff;background:linear-gradient(135deg,#ff7a98,#e0446e);}" +
      ".hg-word{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:11px 12px;border-radius:17px;background:var(--s,#fff);border:1px solid var(--line,#eadde6);}" +
      ".hg-word-main{min-width:0;}" +
      ".hg-jp{font-size:22px;font-weight:900;line-height:1.3;color:var(--ink,#33253a);word-break:break-word;}" +
      ".hg-read{font-size:12px;font-weight:700;color:var(--purple,#8b7cf0);margin-top:1px;}" +
      ".hg-mean{font-size:13.5px;font-weight:800;color:var(--ink,#33253a);margin-top:5px;line-height:1.35;word-break:break-word;}" +
      ".hg-say{flex:none;width:40px;height:40px;border-radius:14px;display:grid;place-items:center;font-size:16px;background:color-mix(in srgb,var(--pink,#ed78a8) 16%,var(--s,#fff));border:1.5px solid color-mix(in srgb,var(--pink2,#e0558f) 32%,var(--line,#eadde6));color:var(--ink,#33253a);}" +
      ".hg-say:active{transform:scale(.92);}" +
      ".hg-bub{margin-top:9px;padding:8px 12px;border-radius:15px 15px 15px 4px;font-size:12px;font-weight:700;line-height:1.45;color:var(--ink,#33253a);background:color-mix(in srgb,var(--purple,#8b7cf0) 11%,var(--s,#fff));border:1px solid color-mix(in srgb,var(--purple,#8b7cf0) 28%,var(--line,#eadde6));word-break:break-word;}" +
      ".hg-note{margin-top:8px;font-size:11.5px;font-weight:500;line-height:1.45;color:var(--muted,#8d7b93);word-break:break-word;}" +
      ".hg-tag{display:inline-flex;align-items:center;gap:6px;margin-top:9px;max-width:100%;padding:3px 11px 3px 4px;border-radius:999px;font-size:10.5px;font-weight:900;color:var(--pink2,#e0558f);background:var(--s,#fff);border:1px solid color-mix(in srgb,var(--pink,#ed78a8) 34%,var(--line,#eadde6));}" +
      ".hg-tag i{font-style:normal;width:22px;height:22px;border-radius:50%;display:grid;place-items:center;font-size:12px;background:var(--s2,#f7f0f5);border:1px solid var(--line,#eadde6);flex:none;}" +
      ".hg-tag span{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}" +
      /* kosong / memuat / gagal */
      ".hg-state{display:grid;justify-items:center;gap:6px;text-align:center;padding:34px 20px 30px;}" +
      ".hg-state-ico{width:78px;height:78px;border-radius:26px;display:grid;place-items:center;font-size:36px;background:linear-gradient(145deg,color-mix(in srgb,var(--pink,#ed78a8) 22%,var(--s,#fff)),color-mix(in srgb,var(--purple,#8b7cf0) 18%,var(--s,#fff)));border:1.5px dashed color-mix(in srgb,var(--pink2,#e0558f) 42%,var(--line,#eadde6));margin-bottom:6px;}" +
      ".hg-state b{font-size:15px;font-weight:900;color:var(--ink,#33253a);}" +
      ".hg-state small{font-size:12px;font-weight:700;line-height:1.5;color:var(--muted,#8d7b93);max-width:270px;}" +
      ".hg-retry{margin-top:8px;padding:9px 18px;border-radius:14px;font-size:12px;font-weight:900;color:#fff;background:var(--grad,linear-gradient(135deg,#ed78a8,#8b7cf0));}" +
      ".hg-skel{height:150px;border-radius:22px;background:linear-gradient(100deg,var(--s2,#f7f0f5) 30%,color-mix(in srgb,var(--pink,#ed78a8) 12%,var(--s,#fff)) 50%,var(--s2,#f7f0f5) 70%);background-size:220% 100%;border:1.5px solid var(--line,#eadde6);animation:hgShine 1.3s linear infinite;}" +
      "@keyframes hgShine{from{background-position:120% 0;}to{background-position:-120% 0;}}" +
      /* footer */
      ".hg-foot{flex:none;padding:10px 14px calc(14px + env(safe-area-inset-bottom));border-top:1px solid var(--line,#eadde6);background:color-mix(in srgb,var(--s,#fff) 88%,transparent);}" +
      ".hg-open{width:100%;display:flex;align-items:center;justify-content:center;gap:8px;padding:13px 16px;border-radius:18px;font-size:14px;font-weight:900;color:#fff;background:var(--grad,linear-gradient(135deg,#ed78a8,#8b7cf0));box-shadow:0 8px 18px color-mix(in srgb,var(--pink2,#e0558f) 32%,transparent);}" +
      ".hg-open:active{transform:scale(.98);}";
    document.head.appendChild(st);
  }

  /* ===== Sheet ===== */
  function isOpen() {
    var s = document.getElementById("hgSheet");
    return !!(s && s.classList.contains("open"));
  }

  function ensureSheet() {
    if (document.getElementById("hgSheet")) return;
    ensureStyles();

    var shade = document.createElement("div");
    shade.id = "hgSheet";
    shade.className = "hg-shade";
    shade.setAttribute("role", "dialog");
    shade.setAttribute("aria-modal", "true");
    shade.setAttribute("aria-labelledby", "hgTitle");

    shade.innerHTML =
      '<div class="hg-sheet">' +
      '<div class="hg-grab"></div>' +
      '<div class="hg-head">' +
      '<span class="hg-hanko"><i class="fa-solid fa-bell"></i></span>' +
      '<div class="hg-head-txt">' +
      '<div class="hg-eyebrow">通知 · NOTIFIKASI</div>' +
      '<h3 id="hgTitle">Kotoba Gift 🎁</h3>' +
      '<div class="hg-sub" id="hgSub"></div>' +
      "</div>" +
      '<button type="button" class="hg-x" id="hgClose" aria-label="Tutup"><i class="fa-solid fa-xmark"></i></button>' +
      "</div>" +
      '<div class="hg-body" id="hgBody"></div>' +
      '<div class="hg-foot" id="hgFoot">' +
      '<button type="button" class="hg-open" id="hgOpen"><i class="fa-solid fa-book-bookmark"></i> Buka Kotoba Saya</button>' +
      "</div>" +
      "</div>";

    document.body.appendChild(shade);

    shade.addEventListener("click", function (e) {
      if (e.target === shade) closeSheet();
    });
    document.getElementById("hgClose").onclick = closeSheet;

    document.getElementById("hgOpen").onclick = function () {
      closeSheet();
      setTimeout(function () {
        var tab = document.querySelector('.hn-item[data-tab="kotoba"]');
        if (tab) {
          tab.click();
          return;
        }
        if (typeof window.openMyKotoba === "function") window.openMyKotoba();
      }, 200);
    };

    document.getElementById("hgBody").addEventListener("click", function (e) {
      var say = e.target.closest("[data-say]");
      if (say) {
        speak(say.getAttribute("data-say"));
        return;
      }
      if (e.target.closest("[data-retry]")) {
        failed = false;
        renderSheet();
        fetchGifts();
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && isOpen()) closeSheet();
    });
  }

  function stateBox(ico, title, text, retry) {
    var s = h("div", "hg-state");
    s.appendChild(h("div", "hg-state-ico", ico));
    s.appendChild(h("b", "", title));
    s.appendChild(h("small", "", text));
    if (retry) {
      var b = h("button", "hg-retry", "Coba lagi");
      b.type = "button";
      b.setAttribute("data-retry", "1");
      s.appendChild(b);
    }
    return s;
  }

  function giftCard(g, isNew, idx) {
    var c = h("article", "hg-card" + (isNew ? " new" : ""));
    c.style.setProperty("--i", String(Math.min(idx, 8)));

    var top = h("div", "hg-top");
    top.appendChild(h("span", "hg-av", initial(g.fromName)));
    var who = h("div", "hg-who");
    who.appendChild(h("b", "", g.fromName || "Teman Hana Drill"));
    who.appendChild(h("small", "", "mengirim kotoba untukmu"));
    top.appendChild(who);
    var meta = h("div", "hg-meta");
    if (isNew) meta.appendChild(h("span", "hg-new", "BARU"));
    meta.appendChild(h("time", "", ago(g.sentAt)));
    top.appendChild(meta);
    c.appendChild(top);

    var word = h("div", "hg-word");
    var main = h("div", "hg-word-main");
    main.appendChild(h("div", "hg-jp", g.jp));
    if (g.reading) main.appendChild(h("div", "hg-read", g.reading));
    main.appendChild(h("div", "hg-mean", g.idMean));
    word.appendChild(main);
    var say = h("button", "hg-say", "🔊");
    say.type = "button";
    say.setAttribute("data-say", g.jp);
    say.setAttribute("aria-label", "Dengar " + g.jp);
    word.appendChild(say);
    c.appendChild(word);

    if (g.giftNote) c.appendChild(h("div", "hg-bub", "💌 “" + g.giftNote + "”"));
    if (g.note) c.appendChild(h("div", "hg-note", "💬 " + g.note));

    var tag = h("span", "hg-tag");
    tag.appendChild(h("i", "", g.sourceIcon || "🏷️"));
    tag.appendChild(h("span", "", g.source || "Lainnya"));
    c.appendChild(tag);

    return c;
  }

  function renderSheet() {
    var body = document.getElementById("hgBody");
    var sub = document.getElementById("hgSub");
    var foot = document.getElementById("hgFoot");
    if (!body) return;

    var key = userKey();
    var list = owner === key ? gifts : [];
    var nNew = list.filter(function (g) {
      return freshIds.has(g.giftId);
    }).length;

    body.textContent = "";
    if (foot) foot.style.display = list.length ? "" : "none";

    if (key === "guest") {
      if (sub) sub.textContent = "Login dulu untuk melihat kiriman";
      body.appendChild(
        stateBox(
          "🔐",
          "Belum login",
          "Masuk ke akunmu dulu supaya kotoba gift dari temanmu bisa muncul di sini."
        )
      );
      return;
    }

    if (!list.length) {
      if (!loaded && !failed) {
        if (sub) sub.textContent = "Memeriksa kiriman…";
        body.appendChild(h("div", "hg-skel"));
        body.appendChild(h("div", "hg-skel"));
        return;
      }
      if (failed) {
        if (sub) sub.textContent = "Tidak bisa terhubung";
        body.appendChild(
          stateBox(
            "📡",
            "Gagal memuat kiriman",
            "Cek koneksi internetmu, lalu coba lagi.",
            true
          )
        );
        return;
      }
      if (sub) sub.textContent = "Belum ada kiriman";
      body.appendChild(
        stateBox(
          "🎁",
          "Belum ada notifikasi",
          "Kalau temanmu mengirim kotoba lewat tombol 📤, kirimannya akan muncul di sini."
        )
      );
      return;
    }

    if (sub)
      sub.textContent = nNew
        ? nNew + " kiriman baru · " + list.length + " total"
        : list.length + " kiriman diterima";

    var fresh = list.filter(function (g) {
      return freshIds.has(g.giftId);
    });
    var older = list.filter(function (g) {
      return !freshIds.has(g.giftId);
    });
    var both = fresh.length && older.length;
    var idx = 0;

    if (both) body.appendChild(h("div", "hg-sec", "✨ BARU"));
    fresh.forEach(function (g) {
      body.appendChild(giftCard(g, true, idx++));
    });
    if (both) body.appendChild(h("div", "hg-sec", "SEBELUMNYA"));
    older.slice(0, 40).forEach(function (g) {
      body.appendChild(giftCard(g, false, idx++));
    });
  }

  function openSheet() {
    ensureSheet();
    freshIds = new Set(
      unread().map(function (g) {
        return g.giftId;
      })
    );
    renderSheet();
    document.getElementById("hgSheet").classList.add("open");
    document.getElementById("hgBody").scrollTop = 0;
    markRead();

    fetchGifts().then(function () {
      if (!isOpen()) return;
      unread().forEach(function (g) {
        freshIds.add(g.giftId);
      });
      renderSheet();
      markRead();
    });
  }

  function closeSheet() {
    var s = document.getElementById("hgSheet");
    if (s) s.classList.remove("open");
    try {
      speechSynthesis.cancel();
    } catch (_) {}
  }

  /* ===== Pasang ===== */
  ensureStyles();
  bell.addEventListener("click", openSheet);

  document.addEventListener("hana:gifts", function (e) {
    var c = e && e.detail && e.detail.count;
    if (typeof c === "number" && c > unread().length) {
      fetchGifts();
      return;
    }
    paint();
  });

  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible" && navigator.onLine) fetchGifts();
  });

  /* cek kiriman baru selama app terbuka (dilewati saat halaman Kotoba Saya tampil) */
  setInterval(function () {
    if (document.visibilityState !== "visible" || !navigator.onLine) return;
    var kp = document.getElementById("myKotobaScreen");
    if (kp && kp.classList.contains("active")) return;
    fetchGifts();
  }, POLL_MS);

  /* ganti akun / keluar: reset daftar */
  var lastKey = userKey();
  setInterval(function () {
    var k = userKey();
    if (k === lastKey) return;
    lastKey = k;
    gifts = [];
    owner = "";
    loaded = false;
    failed = false;
    freshIds = new Set();
    paint();
    if (isOpen()) renderSheet();
    fetchGifts();
  }, 2500);

  window.hanaNotif = { open: openSheet, refresh: fetchGifts };

  paint();
  setTimeout(fetchGifts, 400);
})();
