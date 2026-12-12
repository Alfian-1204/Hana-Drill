/* Hana Drill — nav-bawah.js
   - Menu bawah: Home · Klasemen · Kotoba Saya · JLPT N5 · Setting
   - Kartu bertumpuk di beranda: Partikel → Bunpou → Kotoba Dasar (tombol next / geser, tombol Buka)
   - Tombol "← Beranda" di halaman baru + tombol back HP
   File mandiri: tidak mengubah logika file lain, hanya memanggil fungsi yang sudah ada
   (window.show, window.openMyKotoba, #profileBtn, window.__hanaRefreshBoard). */
(function () {
  "use strict";

  var $ = function (id) {
    return document.getElementById(id);
  };
  var nav = $("hanaNav");
  if (!nav) return;

  /* ---------------------------- pemetaan halaman -> tab ---------------------------- */
  var TAB_INDEX = { home: 0, klasemen: 1, kotoba: 2, jlpt: 3, setting: 4 };
  var SCREEN_TAB = {
    home: "home",
    lesson: "home",
    quiz: "home",
    result: "home",
    partikelScreen: "home",
    bunpouScreen: "home",
    kotobaDasarScreen: "home",
    klasemen: "klasemen",
    myKotobaScreen: "kotoba",
    jlptScreen: "jlpt",
  };
  /* halaman yang saat tombol back HP ditekan kembali ke beranda */
  var BACK_TO_HOME = {
    klasemen: 1,
    partikelScreen: 1,
    bunpouScreen: 1,
    kotobaDasarScreen: 1,
    jlptScreen: 1,
  };

  /* ---------------------------- menu & halaman JLPT N5 (isi: jlpt-n5.js) ---------------------------- */
  var setTab = nav.querySelector('.hn-item[data-tab="setting"]');
  var setIcon = nav.querySelectorAll(".hn-bi")[3];
  var app = document.querySelector(".app");
  if (setTab && setIcon && app && !$("jlptScreen")) {
    setTab.insertAdjacentHTML("beforebegin",
      '<button type="button" class="hn-item" data-tab="jlpt"><i class="fa-solid fa-graduation-cap"></i><span class="l">JLPT N5</span></button>');
    setIcon.insertAdjacentHTML("beforebegin", '<i class="hn-bi fa-solid fa-graduation-cap"></i>');
    var page = document.createElement("section");
    page.id = "jlptScreen";
    page.className = "screen";
    app.insertBefore(page, $("bunpouFab"));
    var js = document.createElement("script");
    js.src = "jlpt-n5.js?v=1.0";
    document.body.appendChild(js);
  }

  var items = [].slice.call(nav.querySelectorAll(".hn-item"));
  var bubbleIcons = [].slice.call(nav.querySelectorAll(".hn-bi"));
  var bar = $("hnBar");
  var bubble = $("hnBubble");

  function activeScreenId() {
    var el = document.querySelector(".screen.active");
    return el ? el.id : "home";
  }
  function isOpen(id) {
    var m = $(id);
    return !!(m && m.classList.contains("open"));
  }
  function currentTab() {
    if (isOpen("profileModal")) return "setting";
    return SCREEN_TAB[activeScreenId()] || "home";
  }

  /* ---------------------------- tampilan tab aktif ---------------------------- */
  var lastTab = null;
  function paint() {
    var tab = currentTab();
    var scr = activeScreenId();
    if (document.body.getAttribute("data-screen") !== scr)
      document.body.setAttribute("data-screen", scr);
    if (tab === lastTab) return;
    lastTab = tab;
    var idx = TAB_INDEX[tab];
    var x = idx * 20 + 10 + "%";
    if (bar) bar.style.setProperty("--hn-x", x);
    if (bubble) bubble.style.left = x;
    items.forEach(function (b) {
      var on = b.getAttribute("data-tab") === tab;
      b.classList.toggle("on", on);
      if (on) b.setAttribute("aria-current", "page");
      else b.removeAttribute("aria-current");
    });
    bubbleIcons.forEach(function (ic, i) {
      ic.classList.toggle("on", i === idx);
    });
  }
  var paintQueued = false;
  function schedulePaint() {
    if (paintQueued) return;
    paintQueued = true;
    requestAnimationFrame(function () {
      paintQueued = false;
      paint();
    });
  }

  /* ---------------------------- pindah halaman ---------------------------- */
  function go(id) {
    try {
      if (typeof window.show === "function") window.show(id);
    } catch (_) {}
    var sec = $(id);
    if (sec && !sec.classList.contains("active")) {
      document.querySelectorAll(".screen").forEach(function (s) {
        s.classList.remove("active");
      });
      sec.classList.add("active");
    }
    try {
      window.scrollTo(0, 0);
    } catch (_) {}
    paint();
  }
  function scrollTop() {
    try {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (_) {
      window.scrollTo(0, 0);
    }
  }

  function tapTab(tab) {
    var scr = activeScreenId();
    if (tab === "home") {
      if (scr === "home") scrollTop();
      else go("home");
    } else if (tab === "klasemen") {
      if (scr !== "klasemen") go("klasemen");
      else scrollTop();
      if (typeof window.__hanaRefreshBoard === "function") {
        try {
          window.__hanaRefreshBoard();
        } catch (_) {}
      }
    } else if (tab === "kotoba") {
      if (scr === "myKotobaScreen") {
        scrollTop();
      } else if (typeof window.openMyKotoba === "function") {
        window.openMyKotoba();
        paint();
      } else {
        go("myKotobaScreen");
      }
    } else if (tab === "jlpt") {
      if (scr === "jlptScreen") scrollTop();
      else go("jlptScreen");
    } else if (tab === "setting") {
      var b = $("profileBtn");
      if (b) b.click();
    }
  }

  nav.addEventListener("click", function (e) {
    var it = e.target.closest(".hn-item");
    if (it) {
      tapTab(it.getAttribute("data-tab"));
      return;
    }
    if (e.target.closest("#hnBubble")) tapTab(currentTab());
  });

  /* tombol "← Beranda" di halaman baru */
  document.addEventListener("click", function (e) {
    if (e.target.closest("[data-hn-back]")) go("home");
  });

  /* ---------------------------- sinkron saat halaman / modal berubah ---------------------------- */
  try {
    var origShow = window.show;
    if (typeof origShow === "function") {
      window.show = function () {
        var res = origShow.apply(this, arguments);
        schedulePaint();
        return res;
      };
    }
  } catch (_) {}

  try {
    new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var t = muts[i].target;
        if (t && (t.id === "profileModal" || (t.classList && t.classList.contains("screen")))) {
          schedulePaint();
          break;
        }
      }
    }).observe(document.body, {
      attributes: true,
      subtree: true,
      attributeFilter: ["class"],
    });
  } catch (_) {}

  /* ---------------------------- tombol back HP ---------------------------- */
  function anyOverlayOpen() {
    if (document.querySelector(".modal-shade.open, .nh-sheet.open")) return true;
    var setup = $("setup");
    return !!(setup && !setup.classList.contains("hidden"));
  }
  var overlayWasOpen = false;
  /* fase capture: jalan lebih dulu dari penutup modal milik papan.js */
  window.addEventListener(
    "popstate",
    function () {
      overlayWasOpen = anyOverlayOpen();
    },
    true
  );
  window.addEventListener("popstate", function () {
    if (overlayWasOpen) {
      overlayWasOpen = false;
      schedulePaint();
      return;
    }
    if (BACK_TO_HOME[activeScreenId()]) go("home");
    else schedulePaint();
  });

  /* ---------------------------- sembunyikan menu saat keyboard terbuka ---------------------------- */
  var TEXTY = /^(INPUT|TEXTAREA|SELECT)$/;
  var NOTEXT = /^(checkbox|radio|button|submit|range|color|file)$/;
  document.addEventListener("focusin", function (e) {
    var t = e.target;
    if (t && TEXTY.test(t.tagName) && !NOTEXT.test(t.type || ""))
      document.body.classList.add("hn-kb");
  });
  document.addEventListener("focusout", function () {
    setTimeout(function () {
      var a = document.activeElement;
      if (!a || !TEXTY.test(a.tagName) || NOTEXT.test(a.type || ""))
        document.body.classList.remove("hn-kb");
    }, 120);
  });

  /* ---------------------------- badge kiriman kotoba baru ---------------------------- */
  var badge = $("hnBadge");
  function setBadge(n) {
    if (!badge) return;
    n = +n || 0;
    badge.textContent = n > 9 ? "9+" : String(n);
    badge.hidden = n <= 0;
  }
  document.addEventListener("hana:gifts", function (e) {
    setBadge(e && e.detail ? e.detail.count : 0);
  });
  setBadge(window.__hanaUnreadGifts || 0);

  /* ---------------------------- kartu bertumpuk di beranda ---------------------------- */
  var stack = $("hsStack");
  if (stack) {
    var cards = [].slice.call(stack.querySelectorAll(".hs-card"));
    var n = cards.length;
    var cur = 0;
    var busy = false;

    var info = window.__kotobaDasarInfo;
    if (info) {
      var sub = stack.querySelector('[data-hs="kotodasar"] .hs-sub');
      if (sub)
        sub.innerHTML =
          info.topics + " topik · <b>" + info.words + "</b> kotoba";
    }

    var layout = function () {
      cards.forEach(function (c, i) {
        var p = (i - cur + n) % n;
        c.style.setProperty("--p", p);
        c.classList.toggle("is-front", p === 0);
        c.setAttribute("aria-hidden", p === 0 ? "false" : "true");
        [].forEach.call(c.querySelectorAll("button"), function (b) {
          b.tabIndex = p === 0 ? 0 : -1;
        });
      });
    };
    layout();

    var next = function () {
      if (busy || n < 2) return;
      busy = true;
      var out = cards[cur];
      out.classList.add("fly");
      cur = (cur + 1) % n;
      layout();
      setTimeout(function () {
        out.classList.add("notrans");
        out.classList.remove("fly");
        void out.offsetWidth;
        out.classList.remove("notrans");
        busy = false;
      }, 380);
    };
    var prev = function () {
      if (busy || n < 2) return;
      cur = (cur - 1 + n) % n;
      layout();
    };

    stack.addEventListener("click", function (e) {
      if (e.target.closest("[data-hs-next]")) {
        next();
        return;
      }
      if (e.target.closest("[data-hs-open]")) {
        var card = e.target.closest(".hs-card");
        var target = card && card.getAttribute("data-open");
        if (target) go(target);
      }
    });

    var sx = 0,
      sy = 0,
      touching = false;
    stack.addEventListener(
      "touchstart",
      function (e) {
        if (!e.touches || e.touches.length !== 1) return;
        touching = true;
        sx = e.touches[0].clientX;
        sy = e.touches[0].clientY;
      },
      { passive: true }
    );
    stack.addEventListener(
      "touchend",
      function (e) {
        if (!touching) return;
        touching = false;
        var t = e.changedTouches && e.changedTouches[0];
        if (!t) return;
        var dx = t.clientX - sx;
        var dy = t.clientY - sy;
        if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.3) return;
        if (dx < 0) next();
        else prev();
      },
      { passive: true }
    );
  }

  /* tombol install PWA pindah ke sampul (header dihapus); papan.js tetap bisa mengaturnya */
  var ib = $("installBtn");
  var tools = document.querySelector(".nh-tools");
  if (ib && tools && ib.parentNode !== tools) tools.appendChild(ib);

  paint();
})();
