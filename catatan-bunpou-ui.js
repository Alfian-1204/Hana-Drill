/* Hana Drill — lapisan UI Catatan Bunpou (v2.8). Muat SETELAH catatan-bunpou.js v2.8: gambar & coretan TERKUNCI otomatis. Ketuk sekali pada gambar = membuka modal gambar. Tekan lama pada gambar / coretan = masuk mode edit (muncul pegangan, bisa digeser / diubah ukurannya). Ketuk di luar = terkunci lagi. Selama terkunci, sentuhan / geseran kertas tidak mengubah posisinya. Gambar / coretan yang baru ditambahkan langsung terpilih supaya bisa diatur dulu. */
(function () {
  "use strict";
  const L = "\u2062",
    R =
      "\u2063"; /* penanda tak terlihat di awal baris; tanpa penanda = rata kiri-kanan */
  const svg = (d) =>
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
    d +
    "</svg>";
  const PIC = svg(
    '<path d="M3 5c5-2 13-1 18 0 1 4 0 10-1 14-6 1-12 0-17 0-1-5-1-9 0-14zM4 17l5-6 4 5 3-3 4 4"/><circle cx="16" cy="9" r="1.5"/>'
  );
  const AL = [
    ["l", "Rata kiri", "M4 6h16M4 10h10M4 14h16M4 18h10"],
    ["r", "Rata kanan", "M4 6h16M10 10h10M4 14h16M10 18h10"],
    ["j", "Rata kiri kanan", "M4 6h16M4 10h16M4 14h16M4 18h16"],
  ];
  const q = (s) => document.querySelector(s);
  const editor = () => q('#bnLive .bn-body[contenteditable="true"]');
  const changed = (ed) =>
    ed.dispatchEvent(new Event("input", { bubbles: true }));

  function alignLines() {
    document
      .querySelectorAll("#bnPage .bn-body>div,#bnPage .bn-text>div")
      .forEach((d) => {
        const c = d.textContent.charAt(0),
          a = c === L ? "left" : c === R ? "right" : "";
        if (d.style.textAlign !== a) d.style.textAlign = a;
      });
  }
  function setAlign(v) {
    const ed = editor(),
      sel = getSelection();
    if (!ed || !sel.rangeCount) return;
    const rg = sel.getRangeAt(0);
    [...ed.children].forEach((d) => {
      if (d.tagName === "FIGURE" || !rg.intersectsNode(d)) return;
      const w = document.createTreeWalker(d, NodeFilter.SHOW_TEXT);
      let n = w.nextNode();
      if (!n) return;
      const first = n;
      while (n) {
        for (let i = n.length - 1; i >= 0; i--)
          if (n.data[i] === L || n.data[i] === R) n.deleteData(i, 1);
        n = w.nextNode();
      }
      if (v !== "j") first.insertData(0, v === "l" ? L : R);
    });
    changed(ed);
    alignLines();
  }
  function decorate() {
    const page = q("#bnPage");
    if (!page) return;
    const fmt = q("#bnFmt");
    if (fmt && !fmt.querySelector(".bn-al")) {
      (fmt.querySelector(".bn-al-slot") || fmt).insertAdjacentHTML(
        "beforeend",
        AL.map(
          (a) =>
            '<button type="button" class="bn-fb bn-al" data-al="' +
            a[0] +
            '" aria-label="' +
            a[1] +
            '">' +
            svg('<path d="' + a[2] + '"/>') +
            "</button>"
        ).join("")
      );
    }
    const help = q("#bnLive .bn-help");
    if (help && editor() && !q("#bnLive .bn-pic"))
      help.insertAdjacentHTML(
        "beforebegin",
        '<button type="button" class="bn-pic" aria-label="Tambah gambar">' +
          PIC +
          "</button>"
      );
    document.querySelectorAll("#bnLive .bn-body .bn-pol").forEach((p) => {
      if (!p.querySelector(".bn-rep"))
        p.insertAdjacentHTML(
          "beforeend",
          '<button type="button" class="bn-rep" aria-label="Ganti gambar">' +
            svg(
              '<path d="M20 11a8 8 0 0 0-15-3M4 4v4h4M4 13a8 8 0 0 0 15 3M20 20v-4h-4"/>'
            ) +
            '</button><span class="bn-size" aria-label="Tarik untuk ubah ukuran">' +
            svg('<path d="M9 20l11-11M15 20l5-5"/>') +
            "</span>"
        );
    });
    const h2 = q("#bnLive .bn-help");
    if (h2 && !q("#bnLive .bn-kertas"))
      h2.insertAdjacentHTML(
        "afterend",
        '<button type="button" class="bn-kertas" aria-label="Pilih kertas">' +
          svg('<path d="M5 3h10l4 4v14H5zM15 3v4h4M8 11h8M8 15h6"/>') +
          "</button>"
      );
    const k = paperNow();
    if (page.dataset.paper !== k) page.dataset.paper = k;
    const kb = q("#bnLive .bn-kertas");
    if (kb && editor() && !q("#bnLive .bn-coret"))
      kb.insertAdjacentHTML(
        "afterend",
        '<button type="button" class="bn-coret" aria-label="Coretan penanda">' +
          svg('<path d="M3 20C8 8 12 18 20 5M13 5h7v7"/>') +
          "</button>"
      );
    layers();
    document.querySelectorAll("#bnPage figure.bn-fig").forEach(size);
    mark();
    alignLines();
    snap();
  }
  /* tinggi kertas = kelipatan tinggi baris, supaya baris bawah tidak terpotong */
  function snap() {
    const s = q("#bnStage");
    if (!s || !s.clientHeight) return;
    const h = Math.floor((s.clientHeight - 2) / 32) * 32 + 2 + "px";
    document.querySelectorAll("#bnStage .bn-paper").forEach((p) => {
      if (p.style.height !== h) p.style.height = h;
    });
  }
  document.addEventListener(
    "mousedown",
    (e) => {
      if (e.target.closest(".bn-pic,.bn-rep,.bn-al,.bn-kertas,.bn-coret"))
        e.preventDefault();
    },
    true
  );
  document.addEventListener(
    "click",
    (e) => {
      /* gambar terkunci: ketuk sekali = modal gambar (diteruskan ke catatan-bunpou.js). Gambar sedang diedit / baru selesai ditekan lama: klik diabaikan */
      const inPol = e.target.closest("#bnLive .bn-body .bn-pol"),
        inFig = inPol && inPol.closest("figure");
      if (swallow && (inPol || e.target.closest("#bnLive .bn-shape"))) {
        swallow = false;
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      if (
        e.target.closest(".bn-size") ||
        (inPol &&
          inFig &&
          inFig.classList.contains("bn-sel") &&
          !e.target.closest("button")) ||
        (Date.now() < quiet && e.target.closest(".bn-pol"))
      ) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      const t = e.target.closest(".bn-pic,.bn-rep,.bn-al,.bn-kertas,.bn-coret");
      if (!t) return;
      e.preventDefault();
      e.stopPropagation();
      if (t.classList.contains("bn-kertas")) return papers();
      if (t.classList.contains("bn-coret")) return shapes();
      const ed = editor();
      if (!ed) return;
      if (t.classList.contains("bn-al")) return setAlign(t.dataset.al);
      if (t.classList.contains("bn-rep")) {
        target = t.parentNode.querySelector("img");
        pick.value = "";
        pick.click();
        return;
      }
      const sel = getSelection();
      if (!sel.rangeCount || !ed.contains(sel.anchorNode)) {
        ed.focus();
        const r = document.createRange();
        r.selectNodeContents(ed.lastElementChild || ed);
        r.collapse(false);
        sel.removeAllRanges();
        sel.addRange(r);
      }
      q('#bnFmt [data-f="image"]').click();
    },
    true
  );
  /* ukuran & posisi disimpan di dalam data gambar, jadi ikut tersimpan */
  const num = (h, k) => {
    const m = new RegExp(";" + k + "=(-?[\\d.]+)").exec(h);
    return m ? +m[1] : null;
  };
  const get = (src) => {
    const h = src.slice(0, src.indexOf(","));
    return {
      r: h.includes(";side=r"),
      w: num(h, "w") || 36,
      h: num(h, "h"),
      x: num(h, "x"),
      y: num(h, "y"),
    };
  };
  const put = (src, o) =>
    "data:image/jpeg" +
    (o.r ? ";side=r" : "") +
    ["w", "h", "x", "y"]
      .map((k) => (o[k] == null ? "" : ";" + k + "=" + o[k]))
      .join("") +
    ";base64," +
    src.slice(src.indexOf(",") + 1);
  const css = (el, k, v) => {
    if (el.style.getPropertyValue(k) !== v)
      el.style.setProperty(k, v, "important");
  };
  function size(f) {
    const img = f.querySelector("img"),
      p = f.querySelector(".bn-pol");
    if (!img || !p || f.classList.contains("bn-layer")) return;
    const o = get(img.getAttribute("src"));
    css(f, "width", o.w + "%");
    if (o.h) {
      css(img, "height", o.h + "px");
      css(img, "object-fit", "fill");
    } else if (!img.complete || !img.naturalWidth) {
      img.addEventListener("load", () => size(f), { once: true });
      return;
    }
    const y = o.y || 0,
      full = p.offsetHeight + 14;
    if (o.x != null) {
      const right = o.x + o.w / 2 > 50;
      css(f, "float", right ? "right" : "left");
      css(f, "margin-left", right ? "10px" : o.x + "%");
      css(
        f,
        "margin-right",
        right ? Math.max(0, 100 - o.x - o.w) + "%" : "10px"
      );
    }
    css(f, "margin-top", y + "px");
    css(f, "shape-outside", "inset(" + y + "px 0 0 0) margin-box");
    if (p.offsetHeight)
      css(f, "height", Math.ceil((y + full) / 32) * 32 - y + "px");
  }
  let target = null,
    drag = null,
    quiet = 0,
    swallow = false;
  const pick = document.createElement("input");
  pick.type = "file";
  pick.accept = "image/*";
  pick.hidden = true;
  document.body.appendChild(pick);
  pick.onchange = () => {
    const file = pick.files[0],
      img = target,
      ed = editor();
    if (!file || !img || !ed) return;
    const url = URL.createObjectURL(file),
      im = new Image();
    im.onload = () => {
      const k = Math.min(1, 800 / Math.max(im.width, im.height)),
        c = document.createElement("canvas");
      c.width = Math.round(im.width * k);
      c.height = Math.round(im.height * k);
      const g = c.getContext("2d");
      g.fillStyle = "#fff";
      g.fillRect(0, 0, c.width, c.height);
      g.drawImage(im, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      img.setAttribute(
        "src",
        put(c.toDataURL("image/jpeg", 0.72), get(img.getAttribute("src")))
      );
      changed(ed);
      img.addEventListener("load", () => size(img.closest("figure")), {
        once: true,
      });
    };
    im.src = url;
  };

  /* ===== KUNCI: gambar & coretan terkunci. Tekan lama = mode edit. Ketuk di luar = terkunci lagi ===== */
  const SELQ = "#bnLive .bn-fig.bn-sel,#bnLive .bn-shape.on";
  const HOLD_MS = 450;
  function unsel() {
    document
      .querySelectorAll(SELQ)
      .forEach((x) => x.classList.remove("bn-sel", "on"));
  }
  let tap = null,
    lp = 0;
  function endHold() {
    clearTimeout(lp);
    lp = 0;
    tap = null;
    document
      .querySelectorAll(".bn-hold")
      .forEach((x) => x.classList.remove("bn-hold"));
  }
  document.addEventListener(
    "pointerdown",
    (e) => {
      swallow = false;
      const item =
        e.target.closest &&
        e.target.closest("#bnLive .bn-body .bn-pol,#bnLive .bn-body .bn-shape");
      const was = document.querySelector(SELQ);
      if (was && !(item && (was === item || was.contains(item))))
        unsel(); /* ketuk di luar = kunci lagi */
      endHold();
      if (!item) return;
      const isShape = item.classList.contains("bn-shape");
      const el = isShape ? item : item.closest("figure");
      if (!el) return;
      if (!el.classList.contains(isShape ? "on" : "bn-sel")) {
        /* masih terkunci: tunggu tekan lama. Geseran kertas / scroll tetap jalan normal (geseran membatalkan tekan lama) */
        tap = {
          id: e.pointerId,
          x: e.clientX,
          y: e.clientY,
          el: el,
          shape: isShape,
        };
        el.classList.add("bn-hold");
        lp = setTimeout(() => {
          const t = tap;
          if (!t) return;
          endHold();
          unsel();
          t.el.classList.add(t.shape ? "on" : "bn-sel");
          swallow = true;
          quiet = Date.now() + 400;
          try {
            navigator.vibrate && navigator.vibrate(18);
          } catch (_) {}
        }, HOLD_MS);
        return;
      }
      if (isShape) startShape(e, item);
      else startImg(e, item);
    },
    true
  );
  document.addEventListener(
    "pointermove",
    (e) => {
      const t = tap;
      if (!t || e.pointerId !== t.id) return;
      if (Math.hypot(e.clientX - t.x, e.clientY - t.y) > 8) endHold();
    },
    true
  );
  document.addEventListener(
    "pointerup",
    (e) => {
      if (tap && e.pointerId === tap.id) endHold();
    },
    true
  );
  document.addEventListener(
    "pointercancel",
    () => {
      endHold();
    },
    true
  );
  /* tekan lama pada gambar / coretan jangan memunculkan menu bawaan HP */
  document.addEventListener(
    "contextmenu",
    (e) => {
      if (
        e.target.closest &&
        e.target.closest("#bnLive .bn-body .bn-pol,#bnLive .bn-body .bn-shape")
      )
        e.preventDefault();
    },
    true
  );

  /* gambar terpilih: tarik pegangan = ubah ukuran; geser badan gambar ke samping = pindah kiri/kanan */
  function startImg(e, p) {
    if (e.target.closest("button")) return;
    e.stopPropagation();
    e.preventDefault();
    const img = p.querySelector("img"),
      o = get(img.getAttribute("src")),
      ed = editor(),
      f = p.closest("figure");
    if (!ed) return;
    const a = ed.getBoundingClientRect(),
      r = p.getBoundingClientRect();
    drag = {
      id: e.pointerId,
      px: e.clientX,
      py: e.clientY,
      img,
      o,
      f,
      ed,
      w: o.w,
      h: img.offsetHeight,
      x: ((r.left - a.left) / a.width) * 100,
      y: Math.max(0, r.top - a.top - 8),
      res: !!e.target.closest(".bn-size"),
      moved: false,
    };
  }
  document.addEventListener(
    "pointermove",
    (e) => {
      const d = drag;
      if (!d || e.pointerId !== d.id) return;
      const dx = e.clientX - d.px,
        dy = e.clientY - d.py,
        full = d.ed.clientWidth,
        o = d.o;
      if (!d.moved && Math.abs(dx) < 4 && Math.abs(dy) < 4) return;
      d.moved = true;
      if (d.res) {
        const left = o.x != null ? o.x + o.w / 2 > 50 : o.r;
        o.w = Math.round(
          Math.max(18, Math.min(100, d.w + ((left ? -dx : dx) / full) * 100))
        );
        o.h = Math.round(Math.max(40, Math.min(700, d.h + dy)));
        if (o.x != null)
          o.x = left
            ? Math.max(0, +(d.x + d.w - o.w).toFixed(1))
            : Math.min(o.x, 100 - o.w);
      } else {
        if (d.ed.firstElementChild !== d.f)
          d.ed.insertBefore(d.f, d.ed.firstChild);
        o.x = +Math.max(
          0,
          Math.min(100 - o.w, d.x + (dx / full) * 100)
        ).toFixed(1);
        o.y = Math.round(Math.max(0, d.y + dy));
      }
      d.img.setAttribute("src", put(d.img.getAttribute("src"), o));
      size(d.f);
    },
    true
  );
  function drop(e) {
    const d = drag;
    if (!d || e.pointerId !== d.id) return;
    drag = null;
    if (!d.moved) return;
    quiet = Date.now() + 400;
    if (editor()) changed(d.ed);
  }
  document.addEventListener("pointerup", drop, true);
  document.addEventListener("pointercancel", drop, true);
  /* stabilo judul selebar tulisan */
  function mark() {
    const t = q("#bnLive input.bn-title");
    if (!t) return;
    const g = document.createElement("canvas").getContext("2d"),
      c = getComputedStyle(t);
    g.font = c.fontWeight + " " + c.fontSize + " " + c.fontFamily;
    t.style.setProperty(
      "--tw",
      Math.min(
        t.clientWidth,
        g.measureText(clean(t.value) || t.placeholder).width + 18
      ) + "px"
    );
  }
  document.addEventListener("input", (e) => {
    if (e.target.matches("input.bn-title")) mark();
  });
  /* kertas per catatan: disimpan sebagai penanda tak terlihat di akhir judul */
  const P = "\u2064",
    clean = (v) => v.split(P).join("");
  function paperNow() {
    const t = q("#bnLive .bn-title");
    const v = t
      ? t.value !== undefined
        ? t.value
        : t.textContent.replace("~ lanjutan ~", "")
      : "";
    return String(Math.min(3, v.split(P).length - 1));
  }
  const NAMES = ["Buku garis", "HVS polos", "Garis mint", "Sakura lucu"];
  const X =
    '<button type="button" class="bn-x" data-k="x" aria-label="Tutup">' +
    svg('<path d="M6 6l12 12M18 6L6 18"/>') +
    "</button>";
  function modal(html, onPick) {
    const c = q("#bnConfirm");
    c.innerHTML = '<div class="bn-cbox bn-sheet">' + X + html + "</div>";
    c.classList.add("open");
    c.onclick = (e) => {
      const b = e.target.closest("[data-k]");
      if (!b && e.target !== c) return;
      if (b && b.dataset.k !== "x" && onPick(b) === false) return;
      c.classList.remove("open");
      c.innerHTML = "";
    };
  }
  function papers() {
    const now = paperNow();
    modal(
      '<h3>Pilih kertas</h3><p>Hanya untuk catatan ini.</p><div class="bn-papers">' +
        NAMES.map(
          (n, i) =>
            '<button type="button" data-k="' +
            i +
            '"' +
            (now == i ? ' class="on"' : "") +
            '><i data-paper="' +
            i +
            '"></i>' +
            n +
            "</button>"
        ).join("") +
        "</div>",
      (b) => {
        const t = q("#bnLive input.bn-title");
        if (!t) return warn("Geser ke kertas 1 untuk mengganti kertas");
        if (!clean(t.value).trim())
          return warn("Isi judul dulu ya, baru pilih kertas");
        t.value = clean(t.value) + P.repeat(+b.dataset.k);
        t.dispatchEvent(new Event("input", { bubbles: true }));
        q("#bnPage").dataset.paper = b.dataset.k;
      }
    );
  }
  function warn(m) {
    const p = q("#bnConfirm p");
    if (p) {
      p.textContent = m;
      p.className = "bn-warn";
    }
    return false;
  }

  /* ===== coretan penanda: semua bentuk di satu kertas disimpan dalam SATU slot gambar ===== */
  const HEAD = "data:image/svg+xml;marks,";
  const SHAPES = {
    panah: "M4 50H94M70 14L96 50L70 86",
    garis: "M3 50C20 35 35 65 50 50S80 35 97 50",
    lingkar:
      "M52 6C85 4 99 28 95 53C91 84 66 96 42 93C15 89 3 70 6 45C10 18 30 5 68 10",
    kotak: "M7 9L93 6L95 92L5 94L8 5",
    bintang: "M50 4L62 36L96 38L69 59L79 94L50 74L21 94L31 59L4 38L38 36Z",
    centang: "M6 55L36 88L95 10",
  };
  const TINTA = [
    "#e03131",
    "#f08c00",
    "#2f9e44",
    "#1c7ed6",
    "#7048e8",
    "#1f2933",
  ];
  const turns = (k) => k === "panah" || k === "garis";
  const shapeSvg = (k) =>
    '<svg viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path vector-effect="non-scaling-stroke" d="' +
    SHAPES[k] +
    '"/></svg>';
  const read = (img) => {
    try {
      return JSON.parse(
        decodeURIComponent(img.getAttribute("src").slice(HEAD.length))
      );
    } catch (_) {
      return [];
    }
  };
  const pack = (l) => HEAD + encodeURIComponent(JSON.stringify(l));
  const place = (el, m) => {
    el.style.cssText =
      "left:" +
      m.x +
      "%;top:" +
      m.y +
      "px;width:" +
      m.w +
      "px;height:" +
      m.h +
      "px;color:" +
      m.c +
      ";transform:translate(-50%,-50%) rotate(" +
      m.a +
      "deg)";
  };
  function layers() {
    document.querySelectorAll("#bnPage figure.bn-fig").forEach((f) => {
      const img = f.querySelector("img");
      if (!img || !img.getAttribute("src").startsWith(HEAD)) return;
      if (!f.classList.contains("bn-layer")) f.classList.add("bn-layer");
      if (f.querySelector(".bn-shape")) return;
      const edit = !!f.closest("#bnLive .bn-body");
      read(img).forEach((m, i) => {
        if (!SHAPES[m.k]) return;
        const d = document.createElement("div");
        d.className = "bn-shape";
        d.dataset.i = i;
        place(d, m);
        d.innerHTML =
          shapeSvg(m.k) +
          (edit
            ? '<b data-s="del">×</b><b data-s="col">●</b><b data-s="res">⤡</b>'
            : "");
        f.appendChild(d);
      });
    });
  }
  function save(f, list) {
    const ed = editor();
    if (!ed) return;
    f.querySelectorAll(".bn-shape").forEach((x) => x.remove());
    if (list.length) f.querySelector("img").setAttribute("src", pack(list));
    else f.remove();
    changed(ed);
    layers();
  }
  let ink = TINTA[0];
  function shapes() {
    modal(
      '<h3>Coretan penanda</h3><p>Pilih warna, lalu bentuknya.</p><div class="bn-inks">' +
        TINTA.map(
          (c) =>
            '<button type="button" data-k="c" data-c="' +
            c +
            '" style="background:' +
            c +
            '"' +
            (c === ink ? ' class="on"' : "") +
            ' aria-label="Warna"></button>'
        ).join("") +
        '</div><div class="bn-shapes" style="color:' +
        ink +
        '">' +
        Object.keys(SHAPES)
          .map(
            (k) =>
              '<button type="button" data-k="' +
              k +
              '" aria-label="' +
              k +
              '">' +
              shapeSvg(k) +
              "</button>"
          )
          .join("") +
        "</div>",
      (b) => {
        if (b.dataset.k === "c") {
          ink = b.dataset.c;
          document
            .querySelectorAll(".bn-inks button")
            .forEach((x) => x.classList.toggle("on", x === b));
          q(".bn-shapes").style.color = ink;
          return false;
        }
        const ed = editor();
        if (!ed)
          return warn(
            "Coretan hanya bisa ditambah di kertas yang sedang diedit"
          );
        let f = [...ed.querySelectorAll("figure")].find((x) =>
          x.querySelector("img").getAttribute("src").startsWith(HEAD)
        );
        if (!f) {
          if (ed.querySelectorAll("figure").length >= 5)
            return warn("Slot gambar penuh. Hapus satu gambar dulu");
          f = document.createElement("figure");
          f.className = "bn-fig bn-layer";
          f.contentEditable = "false";
          f.innerHTML =
            '<span class="bn-pol"><img src="' + pack([]) + '" alt=""></span>';
          ed.insertBefore(f, ed.firstChild);
        }
        const k = b.dataset.k,
          sc = ed.closest(".bn-psc"),
          list = read(f.querySelector("img"));
        list.push({
          k,
          c: ink,
          x: 50,
          y: Math.round(Math.max(30, sc.scrollTop + 140 - ed.offsetTop)),
          w: turns(k) ? 110 : 90,
          h: turns(k) ? 34 : 70,
          a: 0,
        });
        save(f, list);
        /* coretan baru langsung terpilih supaya bisa diposisikan; ketuk di luar = terkunci */
        unsel();
        const nd = f.querySelector(
          '.bn-shape[data-i="' + (list.length - 1) + '"]'
        );
        if (nd) nd.classList.add("on");
      }
    );
  }
  /* coretan terpilih: geser = pindah, pegangan = ubah ukuran / putar, titik = ganti warna, × = hapus */
  let sh = null;
  function startShape(e, d) {
    e.stopPropagation();
    e.preventDefault();
    const f = d.closest("figure"),
      list = read(f.querySelector("img")),
      i = +d.dataset.i,
      m = list[i],
      act = e.target.dataset ? e.target.dataset.s : undefined;
    if (!m) return;
    if (act === "del") {
      list.splice(i, 1);
      return save(f, list);
    }
    if (act === "col") {
      m.c = TINTA[(TINTA.indexOf(m.c) + 1) % TINTA.length];
      place(d, m);
      f.querySelector("img").setAttribute("src", pack(list));
      return changed(editor());
    }
    sh = {
      id: e.pointerId,
      d,
      f,
      list,
      m,
      res: act === "res",
      px: e.clientX,
      py: e.clientY,
      x: m.x,
      y: m.y,
      moved: false,
    };
  }
  document.addEventListener(
    "pointermove",
    (e) => {
      const s = sh;
      if (!s || e.pointerId !== s.id) return;
      const m = s.m,
        full = editor().clientWidth;
      s.moved = true;
      if (s.res) {
        const r = s.d.getBoundingClientRect(),
          dx = e.clientX - (r.left + r.width / 2),
          dy = e.clientY - (r.top + r.height / 2);
        if (turns(m.k)) {
          m.a = Math.round((Math.atan2(dy, dx) * 180) / Math.PI);
          m.w = Math.round(Math.max(30, Math.hypot(dx, dy) * 2));
        } else {
          m.w = Math.round(Math.max(24, Math.abs(dx) * 2));
          m.h = Math.round(Math.max(20, Math.abs(dy) * 2));
        }
      } else {
        m.x = +Math.max(
          0,
          Math.min(100, s.x + ((e.clientX - s.px) / full) * 100)
        ).toFixed(1);
        m.y = Math.round(Math.max(0, s.y + e.clientY - s.py));
      }
      place(s.d, m);
    },
    true
  );
  function shDrop(e) {
    const s = sh;
    if (!s || e.pointerId !== s.id) return;
    sh = null;
    if (s.moved) {
      s.f.querySelector("img").setAttribute("src", pack(s.list));
      changed(editor());
    }
  }
  document.addEventListener("pointerup", shDrop, true);
  document.addEventListener("pointercancel", shDrop, true);
  let wait = 0,
    ro = null;
  new MutationObserver(() => {
    if (wait) return;
    wait = requestAnimationFrame(() => {
      wait = 0;
      const s = q("#bnStage");
      if (s && !ro && window.ResizeObserver) {
        ro = new ResizeObserver(snap);
        ro.observe(s);
      }
      if (q("#bnPage.open")) decorate();
    });
  }).observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["class"],
  });
})();