/* Hana Drill — catatan-bunpou.js (v2.8) Buku Catatan Bunpou: catatan pribadi per akun (Firebase) + dikoreksi Hana (Gemini API). Dibuka lewat tombol melayang di beranda (#bunpouFab). Data tersimpan di Firebase: userBunpouNotes/{kunci-akun}/{id-catatan}. Satu catatan = satu buku. Isinya beberapa KERTAS bertinggi tetap (= tinggi layar HP). Satu kertas = satu "bagian" (sections) di Firebase: tulisanmu + koreksi Hana di bawahnya. Pindah kertas dengan geser kiri/kanan (animasi balik halaman). Struktur data Firebase TIDAK berubah, jadi catatan lama tetap aman. v2.2: MINIMIZE / LANJUT MENULIS. Tombol kompres di header kertas mengecilkan kertas ke tombol buku (FAB) tanpa menutup tulisan. Tombol buku lalu berubah jadi "Lanjut Menulis" (lencana pensil + kertas mengintip). Draf tersimpan otomatis di HP per akun (localStorage), jadi tetap ada walau aplikasi ditutup. Draf hilang kalau catatan disimpan, dibuang, atau dihapus. Tombol back HP saat ada tulisan = minimize (bukan buang). v2.5: animasi minimize/maximize dibuat mulus. Selama animasi: perubahan ukuran akibat keyboard diabaikan, animasi halaman utama dibekukan (body.bn-anim), history.back() & fokus keyboard ditunda sampai animasi selesai, dan penutupan animasi memakai event animationend (bukan hanya timer). Fitur lain TIDAK diubah. v2.6: (1) "Lanjutan" jadi teks tulisan tangan "~ lanjutan ~" (pudar + garis bawah bergelombang). (2) Tombol Ubah jadi tulisan pensil + garis bawah putus-putus, dikunci ke tinggi baris kertas. (3) Bohlam petunjuk jadi doodle di pojok kanan baris tanggal (tanpa lingkaran). (4) Editor mini: blok tulisan -> muncul bar format (tebal, miring, coret, warna, sisipkan gambar). (5) Gambar disisipkan di bawah baris yang diblok, ukuran sedang, diketuk = membesar. Gambar TIDAK dikirim ke Hana. (6) Klik Periksa pada tulisan tanpa huruf Jepang -> modal peringatan (Lanjutkan / Simpan sebagai catatan biasa). (7) Batas karakter 3000 -> 7000. Data baru per bagian (opsional, catatan lama tetap aman): fmt (rentang format) dan imgs (gambar). Aturan kuota Hana / model Gemini / prompt TIDAK diubah. v2.7: PERBAIKAN UI & INTERAKTIVITAS SAJA (aturan kuota Hana / model Gemini / prompt / struktur Firebase TIDAK diubah): (1) Gambar & coretan TERKUNCI otomatis. Ketuk sekali = terpilih (bisa digeser/ubah ukuran), ketuk di luar = terkunci lagi. (logika kunci ada di catatan-bunpou-ui.js; gambar baru otomatis terpilih supaya bisa langsung diatur) (2) Tombol Tab (indentasi) di pojok kiri bawah kertas. Tombol Tab di keyboard fisik juga berfungsi. (3) Placeholder isi kertas diperpendek. (4) Kertas penuh -> tulisan yang meluap otomatis pindah ke kertas berikutnya (animasi balik halaman yang sama). (5) Perbaikan: warna "tanpa warna" sekarang benar-benar menghapus warna (hijau tidak nyangkut lagi). (6) Undo & Redo (pojok kiri bawah kertas, di samping Tab). (7) Badge hitungan karakter didesain ulang (doodle + penanda sisa jatah). (8) Batas 10000 karakter berlaku untuk SEMUA kertas dalam satu catatan, bukan per kertas. v2.8: (1) Tombol hapus (tempat sampah) di pojok kanan atas SAMPUL buku = hapus seluruh buku beserta semua kertasnya (modal konfirmasi). (2) Tombol hapus di header halaman Edit Catatan = hapus HANYA kertas yang sedang dibuka (animasi kertas diremuk lalu dilempar ke kanan); tampil hanya kalau kertas itu sudah ada judul / isi, kalau masih kosong hanya ada tombol minimize. */
(function () {
  "use strict";

  /* ===================================================================== ⚙️ PENGATURAN — EDIT DI SINI ===================================================================== */

  /* 🔑 API KEY GEMINI: TIDAK ditulis di file ini (repo GitHub publik akan membocorkannya). Key dipasang SEKALI oleh admin (akun di ADMIN_KEYS) lewat halaman "Pengaturan API Hana" (otomatis terbuka kalau key belum ada, atau lewat tombol 🔑 di bawah daftar buku). Key disimpan di Firebase (hanaConfig/gemini), jadi semua akun otomatis memakainya. KEY_STORE hanya salinan cadangan di HP (supaya tetap jalan kalau Firebase sedang lambat). */
  const KEY_STORE = "hana_gemini_key_v1";

  /* 👑 ADMIN: akun yang boleh mengatur API key. Isi dengan KUNCI akun (nama login huruf kecil). Dicocokkan dengan nama login ATAU kunci akun (huruf besar/kecil, spasi, _ diabaikan). Boleh lebih dari satu. */
  const ADMIN_KEYS = ["alfian", "alfian ilato"];
  const KEY_PATH = "hanaConfig/gemini";

  /* Urutan model yang dicoba. Kalau yang pertama tidak ditemukan/kuota habis, lanjut ke berikutnya. Dua model pertama SAMA dengan yang dipakai Kotoba Pribadi (terbukti kuotanya longgar di key ini). */
  const GEMINI_MODELS = [
    "gemini-3.8-flash",
    "gemini-3.5-flash-lite",
    "gemini-flash-latest",
    "gemini-flash-lite-latest",
  ];

  /* true = tombol melayang langsung membuka catatan BARU (daftar catatan ada di tombol panah kembali ←) false = tombol melayang membuka daftar catatan dulu, lalu tekan "Buat Catatan" */
  const FAB_LANGSUNG_EDITOR = true;

  /* Batas karakter untuk SEMUA kertas dalam satu catatan (bukan per kertas) */
  const MAX_CHARS = 10000;
  const LIMIT_MSG =
    "Batas " + MAX_CHARS + " karakter untuk semua kertas tercapai 🌸";
  /* 🖼️ Gambar di kertas: jumlah maksimal per kertas, sisi terpanjang (px) dan kualitas JPEG setelah dikecilkan otomatis */
  const MAX_IMGS = 5;
  const IMG_MAX_PX = 800;
  const IMG_Q = 0.72;
  /* 🎨 Warna yang bisa dipilih di bar format */
  const PALET = ["#f03e3e", "#f76707", "#37b24d", "#339af0"];
  /* 📏 Jarak antar garis kertas (px). Makin besar = makin renggang. */
  const LN = 44;
  const MAX_PAGES = 60;
  const FLIP_MS = 520;
  const MIN_MS = 460; /* lama animasi minimize / maximize (ms) */
  const TAB_SPACES = 6; /* lebar satu "Tab" (jumlah spasi) */
  const HIST_MAX = 80; /* jumlah langkah Undo yang diingat per kertas */
  const DRAFT_KEY =
    "hana_bunpou_draft_v1"; /* draf kertas per akun, disimpan di HP */
  const DB_URL =
    "https://hana-drill-default-rtdb.asia-southeast1.firebasedatabase.app";
  const AUTH_KEY = "hana_auth_v7";

  /* ===================================================================== */

  const $ = (id) => document.getElementById(id);
  function getSharedKey() {
    try {
      return (localStorage.getItem(KEY_STORE) || "").trim();
    } catch (_) {
      return "";
    }
  }
  /* 🔑 KEY PRIBADI (opsional, per akun, hanya di HP ini, TIDAK dikirim ke Firebase). Kalau ada, dipakai lebih dulu daripada key bersama. */
  const KEY_PRIBADI = "hana_gemini_key_pribadi_v1";
  const myKeyName = () => {
    const a = getAuth();
    return a ? KEY_PRIBADI + "_" + normId(a.key) : "";
  };
  function getMyKey() {
    try {
      const n = myKeyName();
      return n ? (localStorage.getItem(n) || "").trim() : "";
    } catch (_) {
      return "";
    }
  }
  function setMyKey(v) {
    try {
      const n = myKeyName();
      if (n) localStorage.setItem(n, v);
    } catch (_) {}
  }
  function delMyKey() {
    try {
      const n = myKeyName();
      if (n) localStorage.removeItem(n);
    } catch (_) {}
  }
  function getKey() {
    return getMyKey() || getSharedKey();
  }
  function setKey(v) {
    try {
      localStorage.setItem(KEY_STORE, v);
    } catch (_) {}
  }
  function delKey() {
    try {
      localStorage.removeItem(KEY_STORE);
    } catch (_) {}
  }
  const coded = (msg, code) => {
    const e = new Error(msg);
    e.code = code;
    return e;
  };
  const esc = (s) =>
    String(s == null ? "" : s).replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        }[c])
    );

  const SYSTEM = `Kamu adalah "Hana", guru bahasa Jepang yang ramah, sabar, dan teliti. Seorang murid pemula (setara JLPT N5, orang Indonesia) menulis catatan BUNPOU (tata bahasa) di bukunya. Tugasmu: mengoreksi catatan itu seperti guru yang mengoreksi buku dengan stabilo. Yang diperiksa: 1) Kalimat/contoh bahasa Jepang: partikel (は, が, を, に, で, へ, と, も, の, か, dll.), bentuk kata kerja/kata sifat, urutan kata, pola kalimat, ejaan kana/kanji. 2) Terjemahan Indonesia dari kalimat contoh. 3) Penjelasan aturan/rumus yang ditulis murid (dalam bahasa Indonesia). Yang TIDAK dinilai: kerapian, gaya tulis, dan typo bahasa Indonesia yang tidak mengubah arti. Aturan: - Hanya tandai yang BENAR-BENAR salah secara tata bahasa atau makna. Kalimat yang benar tapi kurang natural BUKAN kesalahan: taruh di "saran". Jika ragu, jangan ditandai. - "kutipan" HARUS salinan persis (karakter per karakter) dari isi catatan, sependek mungkin tetapi cukup jelas (misal partikel yang salah beserta 1-3 kata di dekatnya). Jangan menyertakan nomor baris "n| ". - "baris" = nomor baris tempat kutipan berada. - "alasan": jelaskan kenapa salah dengan bahasa Indonesia sederhana (contoh: "を dipakai untuk objek langsung. Tempat melakukan kegiatan memakai で."). "perbaikan": bentuk yang benar. - verdict: "benar" (tidak ada kesalahan sama sekali), "sebagian" (ada beberapa kesalahan, sebagian benar), "salah" (kebanyakan salah), "bukan_bunpou" (isinya sama sekali bukan bahasa Jepang/tata bahasa). - Jika "benar": isi "apresiasi" dengan pujian hangat 1-2 kalimat yang menyebut hal spesifik yang sudah bagus, dan "kesalahan" harus []. - Jika ada kesalahan: "ringkasan" = 1-2 kalimat penyemangat yang jujur, tidak merendahkan. - Nada: hangat, suportif, bahasa Indonesia santai tapi sopan. Boleh satu-dua emoji 🌸. Keluarkan HANYA JSON valid (tanpa markdown) dengan bentuk: {"verdict":"benar|sebagian|salah|bukan_bunpou","ringkasan":"...","apresiasi":"...","kesalahan":[{"kutipan":"...","baris":1,"jenis":"partikel|bentuk_kata|urutan_kata|kosakata|terjemahan|penjelasan_aturan|penulisan|lainnya","alasan":"...","perbaikan":"..."}],"saran":["..."]}`;

  const JENIS = {
    partikel: "Partikel",
    bentuk_kata: "Bentuk kata",
    urutan_kata: "Urutan kata",
    kosakata: "Kosakata",
    terjemahan: "Terjemahan",
    penjelasan_aturan: "Penjelasan aturan",
    penulisan: "Penulisan",
    lainnya: "Lainnya",
  };
  const VM = {
    benar: { cls: "ok", emo: "🌸", t: "Benar semua! Sugoi!" },
    sebagian: {
      cls: "part",
      emo: "🖍️",
      t: "Hampir benar — ada yang perlu dirapikan",
    },
    salah: { cls: "bad", emo: "📝", t: "Masih perlu diperbaiki" },
    bukan_bunpou: { cls: "none", emo: "📖", t: "Ini bukan catatan bunpou" },
  };
  const PH_FIRST = "Tulis bunpou atau catatan Jepang lainnya…";
  const PH_NEXT = "Lanjutkan catatanmu di sini…";

  /* ---------- util ---------- */
  function getAuth() {
    try {
      const raw =
        sessionStorage.getItem(AUTH_KEY) || localStorage.getItem(AUTH_KEY);
      if (!raw) return null;
      const o = JSON.parse(raw);
      return o && o.key ? o : null;
    } catch (_) {
      return null;
    }
  }
  async function fb(path, method, body) {
    const c = new AbortController(),
      t = setTimeout(() => c.abort(), 12000);
    try {
      const r = await fetch(DB_URL + "/" + path + ".json", {
        method: method || "GET",
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: c.signal,
      });
      if (!r.ok) throw new Error("HTTP " + r.status);
      return await r.json();
    } finally {
      clearTimeout(t);
    }
  }
  const notePath = (key, id) =>
    "userBunpouNotes/" +
    encodeURIComponent(key) +
    (id ? "/" + encodeURIComponent(id) : "");
  const newId = () =>
    "n" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const fmtDate = (ts) => {
    try {
      return new Date(ts || Date.now()).toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    } catch (_) {
      return "";
    }
  };
  const fmtLong = (ts) => {
    try {
      return new Date(ts || Date.now()).toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      });
    } catch (_) {
      return "";
    }
  };
  const fmtTime = (ts) => {
    try {
      return new Date(ts || Date.now()).toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch (_) {
      return "";
    }
  };
  const dayMs = 86400000;
  const startOfDay = (ts) => {
    const d = new Date(ts);
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  };
  const daysAgo = (n) => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - n);
    return d.getTime();
  };
  const ymd = (d) =>
    d.getFullYear() +
    "-" +
    String(d.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(d.getDate()).padStart(2, "0");
  function parseDay(v, end) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || "");
    if (!m) return 0;
    return end
      ? new Date(+m[1], +m[2] - 1, +m[3], 23, 59, 59, 999).getTime()
      : new Date(+m[1], +m[2] - 1, +m[3]).getTime();
  }
  const shortDay = (v) => {
    const t = parseDay(v);
    if (!t) return "";
    try {
      return new Date(t).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
      });
    } catch (_) {
      return "";
    }
  };
  function dayLabel(k) {
    const diff = Math.round((startOfDay(Date.now()) - k) / dayMs);
    if (diff === 0) return "Hari ini";
    if (diff === 1) return "Kemarin";
    try {
      const d = new Date(k);
      return d.toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year:
          d.getFullYear() === new Date().getFullYear() ? undefined : "numeric",
      });
    } catch (_) {
      return "";
    }
  }
  const autoTitle = (body) => {
    const l = (body.split("\n").find((x) => x.trim()) || "").trim();
    return l
      ? l.length > 28
        ? l.slice(0, 28) + "…"
        : l
      : "Catatan tanpa judul";
  };
  const preview = (b) =>
    String(b || "")
      .replace(/\s*\n\s*/g, " ")
      .trim()
      .slice(0, 120);
  const activeScreenId = () => {
    const e = document.querySelector(".screen.active");
    return e ? e.id : "home";
  };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  /* ---------- API key bersama (Firebase) ---------- */
  const normId = (s) =>
    String(s == null ? "" : s)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "");
  const isAdmin = () => {
    const a = getAuth();
    if (!a) return false;
    const ids = [normId(a.key), normId(a.name)];
    return ADMIN_KEYS.some(
      (x) => ids.indexOf(normId(x)) >= 0 && normId(x) !== ""
    );
  };
  async function syncKey() {
    try {
      const v = await fb(KEY_PATH);
      const k =
        v && typeof v === "object" && typeof v.key === "string"
          ? v.key.trim()
          : "";
      if (k) setKey(k);
      else delKey();
      return true;
    } catch (_) {
      return false;
    }
  }
  async function saveSharedKey(k) {
    const a = getAuth();
    await fb(KEY_PATH, "PUT", {
      key: k,
      updatedAt: Date.now(),
      by: a ? String(a.key) : "",
    });
    setKey(k);
  }
  async function removeSharedKey() {
    await fb(KEY_PATH, "DELETE");
    delKey();
  }

  /* ---------- tombol buku di beranda: pastikan bentuknya benar walau index.html lama masih tersimpan di cache ---------- */
  (function () {
    const f = document.getElementById("bunpouFab");
    if (f && !f.querySelector(".bn-fab-back"))
      f.innerHTML =
        '<span class="bn-fab-back"></span><span class="bn-fab-pages"></span><span class="bn-fab-ribbon"></span><span class="bn-fab-cover"><span class="bn-fab-lab"><small>文法</small><b>Catatan<br>Bunpou</b></span></span>';
  })();

  /* ---------- bersihkan hasil Gemini (juga dipakai saat membaca dari Firebase) ---------- */
  function cleanReview(r) {
    r = r && typeof r === "object" ? r : {};
    const V = ["benar", "sebagian", "salah", "bukan_bunpou"];
    const str = (x, max) =>
      String(x == null ? "" : x)
        .trim()
        .slice(0, max || 600);
    const arr = (x) =>
      Array.isArray(x) ? x : x && typeof x === "object" ? Object.values(x) : [];
    const out = {
      verdict: V.includes(r.verdict) ? r.verdict : "sebagian",
      ringkasan: str(r.ringkasan, 500),
      apresiasi: str(r.apresiasi, 500),
      kesalahan: [],
      saran: [],
    };
    arr(r.kesalahan)
      .slice(0, 25)
      .forEach((k) => {
        if (!k || typeof k !== "object") return;
        const q = str(k.kutipan, 200),
          alasan = str(k.alasan, 600),
          fix = str(k.perbaikan, 300);
        if (!q && !alasan) return;
        out.kesalahan.push({
          kutipan: q,
          baris: parseInt(k.baris, 10) || 0,
          jenis: JENIS[k.jenis] ? k.jenis : "lainnya",
          alasan: alasan,
          perbaikan: fix,
        });
      });
    arr(r.saran)
      .slice(0, 5)
      .forEach((s) => {
        const t = str(s, 300);
        if (t) out.saran.push(t);
      });
    if (out.verdict === "benar" && out.kesalahan.length)
      out.verdict = "sebagian";
    return out;
  }

  /* ---------- v2.6: format teks (tebal, miring, coret, warna) & gambar per bagian ---------- */
  const toArr = (x) =>
    Array.isArray(x)
      ? x
      : x && typeof x === "object"
      ? Object.keys(x)
          .sort((a, b) => a - b)
          .map((k) => x[k])
      : [];
  function cleanFmt(x, len) {
    const out = [];
    toArr(x)
      .slice(0, 600)
      .forEach((f) => {
        if (!f || typeof f !== "object") return;
        const s = parseInt(f.s, 10);
        let e = parseInt(f.e, 10);
        if (!(s >= 0) || !(e > s)) return;
        if (len != null) {
          if (s >= len) return;
          if (e > len) e = len;
        }
        const o = { s: s, e: e };
        if (f.b) o.b = 1;
        if (f.i) o.i = 1;
        if (f.x) o.x = 1;
        if (f.c != null) {
          const c = parseInt(f.c, 10);
          if (c >= 0 && c < PALET.length) o.c = c;
        }
        if (o.b || o.i || o.x || o.c != null) out.push(o);
      });
    return out;
  }
  function cleanImgs(x, len) {
    const out = [];
    toArr(x)
      .slice(0, MAX_IMGS)
      .forEach((m) => {
        if (
          !m ||
          typeof m !== "object" ||
          typeof m.src !== "string" ||
          m.src.indexOf("data:image/") !== 0
        )
          return;
        let at = parseInt(m.at, 10);
        if (!(at >= 0)) at = 0;
        if (len != null && at > len) at = len;
        out.push({ at: at, src: m.src });
      });
    return out;
  }
  const colorNorm = (v) => {
    try {
      if (!v) return "";
      const d = document.createElement("span");
      d.style.color = v;
      return d.style.color || "";
    } catch (_) {
      return "";
    }
  };
  let PALET_RGB = null;
  const paletRgb = () => PALET_RGB || (PALET_RGB = PALET.map(colorNorm));

  /* ---------- model catatan: banyak bagian (sections) dalam satu kertas ---------- */
  const joinBody = (secs) =>
    secs
      .map((s) => s.text)
      .filter((t) => String(t).trim())
      .join("\n\n");
  function normSections(v) {
    let secs = [];
    const raw = v.sections;
    const arr = Array.isArray(raw)
      ? raw
      : raw && typeof raw === "object"
      ? Object.keys(raw)
          .sort((a, b) => a - b)
          .map((k) => raw[k])
      : [];
    arr.forEach((x) => {
      if (
        x &&
        typeof x === "object" &&
        typeof x.text === "string" &&
        x.text.trim()
      )
        secs.push({
          title: typeof x.title === "string" ? x.title : "",
          text: x.text,
          review: x.review ? cleanReview(x.review) : null,
          reviewedAt: +x.reviewedAt || 0,
          more: typeof x.more === "string" ? x.more : "",
          stale: !!x.stale,
          fmt: cleanFmt(x.fmt, x.text.length),
          imgs: cleanImgs(x.imgs, x.text.length),
        });
    });
    /* catatan lama (satu isi + satu review) otomatis jadi satu bagian */
    if (!secs.length && typeof v.body === "string" && v.body.trim()) {
      const ok = v.review && v.reviewedBody === v.body;
      secs = [
        {
          text: v.body,
          review: ok ? cleanReview(v.review) : null,
          reviewedAt: ok ? +v.reviewedAt || 0 : 0,
          fmt: [],
          imgs: [],
        },
      ];
    }
    return secs;
  }
  function normNote(id, v) {
    if (!v || typeof v !== "object") return null;
    const secs = normSections(v);
    if (!secs.length) return null;
    return {
      id: id,
      title: String(v.title || ""),
      body: joinBody(secs),
      createdAt: +v.createdAt || 0,
      updatedAt: +v.updatedAt || 0,
      sections: secs,
    };
  }
  const secTitle = (n, i) => {
    for (let k = i; k > 0; k--)
      if (n.sections[k] && n.sections[k].title) return n.sections[k].title;
    return n.title || "";
  };
  const merged = (s) => {
    const m = String(s.more || "").replace(/\s+$/, ""),
      t = String(s.text || "").replace(/\s+$/, "");
    return m.trim() ? (t ? t + "\n" : "") + m : t;
  };
  const perlu = (s) => !s.review || !!s.stale || !!String(s.more || "").trim();
  const JEDA_MS = 3000; /* jeda sebelum request dikirim; 0 = langsung */
  let batal = null;
  const dibatalkan = () => coded("Dibatalkan", "CANCEL");
  const cloneNote = (n) =>
    Object.assign({}, n, {
      sections: (n.sections || []).map((s) => Object.assign({}, s)),
    });
  const dbSections = (n) =>
    n.sections
      .filter((s) => String(s.text).trim())
      .map((s) => {
        const o = { text: s.text };
        if (String(s.more || "").trim()) o.more = s.more;
        if (s.stale) o.stale = true;
        if (s.title) o.title = s.title;
        if (s.fmt && s.fmt.length) o.fmt = s.fmt;
        if (s.imgs && s.imgs.length) o.imgs = s.imgs;
        if (s.review) {
          o.review = s.review;
          o.reviewedAt = s.reviewedAt || 0;
        }
        return o;
      });
  const dbNote = (n) => ({
    title: n.title,
    body: n.body,
    createdAt: n.createdAt,
    updatedAt: n.updatedAt,
    sections: dbSections(n),
  });
  const toSaved = (n) =>
    Object.assign({}, n, {
      body: joinBody(n.sections.map((s) => ({ text: merged(s) }))),
      sections: n.sections
        .filter((s) => merged(s).trim())
        .map((s) => ({
          title: s.title || "",
          text: String(s.text).trim() ? s.text : merged(s),
          more: String(s.text).trim() ? s.more || "" : "",
          stale: !!s.stale,
          review: s.review || null,
          reviewedAt: s.reviewedAt || 0,
          fmt: s.fmt || [],
          imgs: s.imgs || [],
        })),
    });
  function ensureDraft(n) {
    const l = n.sections[n.sections.length - 1];
    if (!l || (l.review && !l.editing))
      n.sections.push({ text: "", review: null });
  }

  /* ---------- Gemini ---------- */
  function buildPrompt(note) {
    const lines = note.body
      .split("\n")
      .map((l, i) => i + 1 + "| " + l)
      .join("\n");
    return (
      "Judul catatan: " +
      (note.title || "-") +
      '\n\nIsi catatan (setiap baris diberi nomor "n| " di depannya; nomor itu BUKAN bagian dari catatan):\n' +
      lines
    );
  }
  async function callGemini(model, prompt, maxTok) {
    const ctl = new AbortController(),
      t = setTimeout(() => ctl.abort(), 50000);
    const sig = batal && batal.signal,
      stop = () => ctl.abort();
    if (sig) sig.addEventListener("abort", stop);
    /* tanpa thinkingConfig (sama seperti Kotoba Pribadi); batas output longgar supaya JSON tidak terpotong */
    const gc = {
      responseMimeType: "application/json",
      temperature: 0.2,
      maxOutputTokens: maxTok || 8192,
    };
    try {
      const res = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/" +
          model +
          ":generateContent",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": getKey(),
          },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: SYSTEM }] },
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            generationConfig: gc,
          }),
          signal: ctl.signal,
        }
      );
      let data = null;
      try {
        data = await res.json();
      } catch (_) {}
      return { ok: res.ok, status: res.status, data: data };
    } finally {
      clearTimeout(t);
      if (sig) sig.removeEventListener("abort", stop);
    }
  }
  function parseGemini(data) {
    const c = data && data.candidates && data.candidates[0];
    if (!c) return null;
    const parts = (c.content && c.content.parts) || [];
    let txt = parts
      .filter((p) => p && !p.thought)
      .map((p) => p.text || "")
      .join("")
      .trim();
    txt = txt
      .replace(/^```(?:json)?/i, "")
      .replace(/```$/, "")
      .trim();
    try {
      return cleanReview(JSON.parse(txt));
    } catch (_) {}
    const m = txt.match(/\{[\s\S]*\}/);
    if (m) {
      try {
        return cleanReview(JSON.parse(m[0]));
      } catch (_) {}
    }
    return null;
  }
  async function askHana(note) {
    if (!getKey()) await syncKey();
    if (!getKey()) throw coded("API key belum dipasang.", "NOKEY");
    const prompt = buildPrompt(note);
    let lastErr = "",
      quotaErr = "",
      resynced = false;
    for (const model of GEMINI_MODELS) {
      let maxTok = 8192; /* kalau jawaban terpotong, percobaan ke-2 memakai batas lebih besar */
      for (let attempt = 0; attempt < 2; attempt++) {
        if (batal && batal.signal.aborted) throw dibatalkan();
        let r;
        try {
          r = await callGemini(model, prompt, maxTok);
        } catch (e) {
          if (batal && batal.signal.aborted) throw dibatalkan();
          lastErr =
            e && e.name === "AbortError"
              ? "Hana kelamaan mikir. Coba periksa lagi sebentar lagi."
              : "Tidak bisa terhubung ke Gemini. Cek koneksi internetmu.";
          break;
        }
        if (r.ok) {
          const parsed = parseGemini(r.data);
          if (parsed) return parsed;
          const br =
            r.data &&
            r.data.promptFeedback &&
            r.data.promptFeedback.blockReason;
          lastErr = br
            ? "Gemini menolak memeriksa catatan ini (" + br + ")."
            : "Jawaban Gemini tidak terbaca. Coba periksa lagi.";
          try {
            console.warn(
              "[Hana] jawaban tidak terbaca",
              model,
              r.data &&
                r.data.candidates &&
                r.data.candidates[0] &&
                r.data.candidates[0].finishReason
            );
          } catch (_) {}
          if (br) break;
          maxTok = 16384;
          continue;
        }
        const msg = (r.data && r.data.error && r.data.error.message) || "";
        try {
          console.warn("[Hana] Gemini", model, r.status, msg.slice(0, 200));
        } catch (_) {}
        if (r.status === 404) {
          lastErr = "Model " + model + " tidak ditemukan di akun Gemini-mu.";
          break;
        }
        if (r.status === 400 && /api key/i.test(msg)) {
          if (!resynced && !getMyKey()) {
            resynced = true;
            await syncKey();
            if (getKey()) continue;
          }
          throw coded(
            "API key tidak valid. Tempel ulang key yang benar.",
            "BADKEY"
          );
        }
        if (r.status === 401 || r.status === 403)
          throw coded(
            "Akses ke Gemini ditolak (" +
              r.status +
              "). Cek key-nya, pembatasan domain pada key, dan pastikan Generative Language API aktif.",
            "BADKEY"
          );
        if (r.status === 429) {
          const det = (r.data && r.data.error && r.data.error.details) || [];
          let delay = "",
            daily = false;
          det.forEach((d) => {
            if (!d) return;
            if (/RetryInfo/.test(d["@type"] || ""))
              delay = String(d.retryDelay || "");
            if (/QuotaFailure/.test(d["@type"] || ""))
              (d.violations || []).forEach((v) => {
                if (/PerDay/i.test(String(v.quotaId || ""))) daily = true;
              });
          });
          const sec = parseInt(delay, 10);
          quotaErr = daily
            ? "Kuota harian Gemini habis. Coba lagi besok, atau pasang API key dari project Google lain."
            : "Kuota per menit Gemini penuh. Tunggu" +
              (sec ? " sekitar " + sec + " detik" : " sekitar 1 menit") +
              " lalu coba lagi.";
          lastErr = quotaErr;
          break; /* langsung coba model berikutnya (kuota tiap model terpisah) */
        }
        if (r.status >= 500) {
          lastErr = "Server Gemini sedang sibuk. Coba lagi sebentar lagi.";
          await sleep(1500);
          continue;
        }
        lastErr =
          "Gemini menolak permintaan" + (msg ? ": " + msg.slice(0, 140) : ".");
        break;
      }
    }
    throw new Error(quotaErr || lastErr || "Gagal memeriksa catatan.");
  }

  /* ---------- tandai bagian salah (stabilo) ---------- */
  function locate(body, issues) {
    const lines = body.split("\n"),
      starts = [];
    let off = 0;
    lines.forEach((l) => {
      starts.push(off);
      off += l.length + 1;
    });
    const used = [];
    const overlaps = (a, b) => used.some((u) => a < u[1] && b > u[0]);
    const find = (from, to, q) => {
      let i = body.indexOf(q, from);
      while (i !== -1 && i + q.length <= to) {
        if (!overlaps(i, i + q.length)) return i;
        i = body.indexOf(q, i + 1);
      }
      return -1;
    };
    return issues.map((is) => {
      const q = (is.kutipan || "").trim();
      if (!q) return null;
      let pos = -1;
      const b = is.baris - 1;
      if (b >= 0 && b < lines.length)
        pos = find(starts[b], starts[b] + lines[b].length, q);
      if (pos < 0) pos = find(0, body.length, q);
      if (pos < 0) return null;
      used.push([pos, pos + q.length]);
      return [pos, pos + q.length];
    });
  }
  function markedHTML(body, issues, si) {
    const loc = locate(body, issues);
    const segs = [];
    loc.forEach((r, i) => {
      if (r) segs.push({ s: r[0], e: r[1], i: i });
    });
    segs.sort((a, b) => a.s - b.s);
    let h = "",
      p = 0;
    segs.forEach((g) => {
      h += esc(body.slice(p, g.s));
      h +=
        '<mark class="bn-mk" data-s="' +
        si +
        '" data-i="' +
        g.i +
        '">' +
        esc(body.slice(g.s, g.e)) +
        "<sup>" +
        (g.i + 1) +
        "</sup></mark>";
      p = g.e;
    });
    h += esc(body.slice(p));
    return { html: h, loc: loc };
  }

  /* ---------- v2.6: tulisan berformat + gambar -> HTML (satu baris = satu <div>) ---------- */
  const figHTML = (m, edit) =>
    '<figure class="bn-fig" contenteditable="false"><span class="bn-pol"><img src="' +
    esc(m.src) +
    '" alt="Gambar catatan" draggable="false">' +
    (edit
      ? '<button type="button" class="bn-fig-x" data-act="delImg" aria-label="Hapus gambar"><i class="fa-solid fa-xmark"></i></button>'
      : "") +
    "</span></figure>";
  /* s = {text,fmt,imgs}. mk = hasil markedHTML (opsional, untuk lingkaran merah dari Hana). edit = true untuk editor. */
  function richHTML(s, mk, edit, si) {
    const text = String(s.text || "");
    const fmt = s.fmt || [];
    const imgs = (s.imgs || [])
      .filter((m) => m && m.src)
      .map((m, i) => ({ m: m, i: i }))
      .sort((a, b) => a.m.at - b.m.at || a.i - b.i)
      .map((o) => o.m);
    const marks = [];
    if (mk)
      mk.loc.forEach((r, i) => {
        if (r) marks.push({ s: r[0], e: r[1], i: i });
      });
    marks.sort((a, b) => a.s - b.s);
    const lines = text.split("\n");
    let h = "",
      ls = 0,
      ip = 0,
      lastFig = false;
    const flush = (upto) => {
      while (ip < imgs.length && imgs[ip].at <= upto) {
        h += figHTML(imgs[ip], edit);
        ip++;
        lastFig = true;
      }
    };
    lines.forEach((ln) => {
      flush(ls);
      const a0 = ls,
        a1 = ls + ln.length;
      const pts = [a0, a1];
      fmt.forEach((f) => {
        if (f.s > a0 && f.s < a1) pts.push(f.s);
        if (f.e > a0 && f.e < a1) pts.push(f.e);
      });
      marks.forEach((m) => {
        if (m.s > a0 && m.s < a1) pts.push(m.s);
        if (m.e > a0 && m.e < a1) pts.push(m.e);
      });
      pts.sort((x, y) => x - y);
      const segs = [];
      for (let q = 0; q < pts.length - 1; q++) {
        const a = pts[q],
          b = pts[q + 1];
        if (b <= a) continue;
        let B = 0,
          I = 0,
          X = 0,
          C = -1;
        fmt.forEach((f) => {
          if (f.s < b && f.e > a) {
            if (f.b) B = 1;
            if (f.i) I = 1;
            if (f.x) X = 1;
            if (f.c != null) C = f.c;
          }
        });
        const mi = marks.findIndex((m) => m.s < b && m.e > a);
        let t = esc(text.slice(a, b));
        if (C >= 0) t = '<span style="color:' + PALET[C] + '">' + t + "</span>";
        if (I) t = "<i>" + t + "</i>";
        if (B) t = "<b>" + t + "</b>";
        if (X) t = "<s>" + t + "</s>";
        segs.push({ t: t, mi: mi });
      }
      let out = "";
      for (let q = 0; q < segs.length; ) {
        const sg = segs[q];
        if (sg.mi < 0) {
          out += sg.t;
          q++;
          continue;
        }
        let inner = "",
          r = q;
        while (r < segs.length && segs[r].mi === sg.mi) {
          inner += segs[r].t;
          r++;
        }
        const m = marks[sg.mi];
        out +=
          '<mark class="bn-mk" data-s="' +
          si +
          '" data-i="' +
          m.i +
          '">' +
          inner +
          (m.e <= a1 ? "<sup>" + (m.i + 1) + "</sup>" : "") +
          "</mark>";
        q = r;
      }
      h += "<div>" + (out || "<br>") + "</div>";
      lastFig = false;
      ls += ln.length + 1;
    });
    flush(Infinity);
    if (edit && lastFig) h += "<div><br></div>";
    return h;
  }
  /* baca isi editor (contenteditable) -> {text,fmt,imgs} */
  function parseEditor(root) {
    let text = "",
      started = false;
    const runs = [],
      imgs = [];
    const def = colorNorm(getComputedStyle(root).color);
    const prgb = paletRgb();
    const BLK = {
      DIV: 1,
      P: 1,
      LI: 1,
      UL: 1,
      OL: 1,
      H1: 1,
      H2: 1,
      H3: 1,
      H4: 1,
      H5: 1,
      H6: 1,
      BLOCKQUOTE: 1,
    };
    const isFig = (el) => el.classList && el.classList.contains("bn-fig");
    const isBlock = (el) => !!BLK[el.tagName];
    const startLine = () => {
      if (started) text += "\n";
      started = true;
    };
    const add = (t, st) => {
      if (!t) return;
      const s = text.length;
      text += t;
      if (!(st.b || st.i || st.x || st.c >= 0)) return;
      const last = runs[runs.length - 1];
      if (
        last &&
        last.e === s &&
        !!last.b === !!st.b &&
        !!last.i === !!st.i &&
        !!last.x === !!st.x &&
        (last.c == null ? -1 : last.c) === st.c
      ) {
        last.e = text.length;
        return;
      }
      const o = { s: s, e: text.length };
      if (st.b) o.b = 1;
      if (st.i) o.i = 1;
      if (st.x) o.x = 1;
      if (st.c >= 0) o.c = st.c;
      runs.push(o);
    };
    const style = (el, st) => {
      const o = { b: st.b, i: st.i, x: st.x, c: st.c };
      const t = el.tagName,
        sty = el.style || {};
      if (t === "B" || t === "STRONG") o.b = 1;
      if (t === "I" || t === "EM") o.i = 1;
      if (t === "S" || t === "STRIKE" || t === "DEL") o.x = 1;
      const fw = sty.fontWeight;
      if (fw && (fw === "bold" || parseInt(fw, 10) >= 600)) o.b = 1;
      if (sty.fontStyle === "italic") o.i = 1;
      const td = sty.textDecorationLine || sty.textDecoration;
      if (td && String(td).indexOf("line-through") >= 0) o.x = 1;
      const col = (t === "FONT" && el.getAttribute("color")) || sty.color || "";
      if (col) {
        const n = colorNorm(col),
          k = prgb.indexOf(n);
        o.c = n && n !== def && k >= 0 ? k : -1;
      }
      return o;
    };
    const cleanTxt = (t) =>
      String(t)
        .replace(/[\u200b\ufeff]/g, "")
        .replace(/\u00a0/g, " ");
    /* isi inline dalam satu baris */
    const inlineKids = (el, st) => {
      el.childNodes.forEach((ch) => {
        if (ch.nodeType === 3) {
          add(cleanTxt(ch.nodeValue), st);
          return;
        }
        if (ch.nodeType !== 1) return;
        if (ch.tagName === "BR") {
          if (ch.nextSibling) text += "\n";
          return;
        } /* <br> terakhir di baris = penanda baris kosong, bukan karakter */
        if (isFig(ch) || isBlock(ch)) return;
        inlineKids(ch, style(ch, st));
      });
    };
    const hasBlockKid = (el) => {
      for (let k = el.firstChild; k; k = k.nextSibling) {
        if (k.nodeType === 1 && (isBlock(k) || isFig(k))) return true;
      }
      return false;
    };
    const figure = (ch) => {
      const im = ch.querySelector("img");
      if (im && imgs.length < MAX_IMGS)
        imgs.push({
          at: started ? text.length + 1 : 0,
          src: im.getAttribute("src") || im.src,
        });
    };
    const walk = (node, st) => {
      let inl = false; /* sedang di baris inline yang tidak dibungkus <div> */
      node.childNodes.forEach((ch) => {
        if (
          ch.nodeType === 3 ||
          (ch.nodeType === 1 &&
            ch.tagName !== "BR" &&
            !isBlock(ch) &&
            !isFig(ch))
        ) {
          if (!inl) {
            startLine();
            inl = true;
          }
          if (ch.nodeType === 3) add(cleanTxt(ch.nodeValue), st);
          else inlineKids(ch, style(ch, st));
          return;
        }
        if (ch.nodeType !== 1) return;
        if (isFig(ch)) {
          inl = false;
          figure(ch);
          return;
        }
        if (ch.tagName === "BR") {
          if (!inl) startLine();
          inl = false;
          return;
        }
        inl = false;
        const st2 = style(ch, st);
        if (hasBlockKid(ch)) walk(ch, st2);
        else {
          startLine();
          inlineKids(ch, st2);
        }
      });
    };
    walk(root, { b: 0, i: 0, x: 0, c: -1 });
    return { text: text, fmt: runs, imgs: imgs };
  }

  /* ---------- state ---------- */
  let tickT = null,
    page = null,
    notes = [],
    loadedFor = "",
    cur = null,
    view = "list",
    dirty = false,
    busy = false,
    toastT = null,
    keyFrom = "list",
    keyNote = "";
  let pg = 0,
    flip = null,
    gest = null,
    noClickUntil = 0,
    lastH = 0;
  let minimized = false,
    minFor = "",
    minimizing = false,
    draftT = null,
    selT = 0;
  /* v2.7: undo/redo per kertas */
  let H = {},
    histT = 0,
    histSec = -1,
    hpool = new Map();
  let composing = false;
  const flt = { sort: "new", range: "all", from: "", to: "" };
  const st = {
    loading: false,
    loadErr: "",
    checking: false,
    idx: -1,
    err: "",
    needKey: false,
  };
  const SECTIONS = ["bnListV", "bnEditV", "bnKeyV", "bnBoot"];
  function showOnly(id) {
    SECTIONS.forEach((s) => {
      const e = $(s);
      if (e) e.classList.toggle("hidden", s !== id);
    });
    if (page) {
      page.classList.toggle("bn-edit", id === "bnEditV");
      page.classList.remove("bn-preview");
    }
  }

  /* ---------- bangun halaman ---------- */
  function filterHTML() {
    const chip = (v, ic, t) =>
      '<button type="button" class="bn-fchip" data-act="range" data-v="' +
      v +
      '"><i class="fa-solid ' +
      ic +
      '"></i>' +
      t +
      "</button>";
    return (
      '<div class="bn-filter hidden" id="bnFilter">' +
      '<div class="bn-fl-top">' +
      '<div class="bn-seg" id="bnSeg" data-v="new" role="group" aria-label="Urutkan catatan"><span class="bn-seg-thumb"></span>' +
      '<button type="button" data-act="sort" data-v="new"><i class="fa-solid fa-arrow-down-wide-short"></i>Terbaru</button>' +
      '<button type="button" data-act="sort" data-v="old"><i class="fa-solid fa-arrow-up-short-wide"></i>Terlama</button>' +
      "</div>" +
      '<div class="bn-fl-count" id="bnFlCount"></div>' +
      "</div>" +
      '<div class="bn-chips" id="bnChips">' +
      chip("all", "fa-layer-group", "Semua") +
      chip("today", "fa-sun", "Hari ini") +
      chip("7d", "fa-calendar-week", "7 hari") +
      chip("30d", "fa-calendar-days", "30 hari") +
      '<button type="button" class="bn-fchip" data-act="pick" data-v="custom"><i class="fa-solid fa-calendar-check"></i><span id="bnPickTxt">Pilih tanggal</span></button>' +
      "</div>" +
      "</div>"
    );
  }
  /* v2.8: card alat tulis (Tebal, Miring, Coret, Warna, Rata, Undo, Redo, Tab). Dibuka lewat tombol kecil di pojok kiri bawah kertas */
  function fmtBarHTML() {
    const sw = PALET.map(
      (c, i) =>
        '<button type="button" class="bn-fc" data-f="color" data-c="' +
        i +
        '" style="--sw:' +
        c +
        '" aria-label="Warna ' +
        ["merah", "oranye", "hijau", "biru"][i] +
        '"></button>'
    ).join("");
    const ic = (d) =>
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      d +
      "</svg>";
    return (
      '<div class="bn-fmt" id="bnFmt" role="toolbar" aria-label="Alat tulis">' +
      '<div class="bn-frow">' +
      '<div class="bn-fgrp">' +
      '<button type="button" class="bn-fb" data-f="bold" aria-label="Tebal"><b>B</b></button>' +
      '<button type="button" class="bn-fb" data-f="italic" aria-label="Miring"><i>I</i></button>' +
      '<button type="button" class="bn-fb" data-f="strike" aria-label="Coret"><s>S</s></button>' +
      "</div>" +
      '<div class="bn-fgrp">' +
      sw +
      '<button type="button" class="bn-fc none" data-f="color" data-c="-1" aria-label="Warna biasa"></button>' +
      "</div>" +
      "</div>" +
      '<div class="bn-frow">' +
      '<div class="bn-fgrp bn-al-slot"></div>' +
      '<div class="bn-fgrp">' +
      '<button type="button" class="bn-fb" data-f="undo" aria-label="Urungkan" disabled>' +
      ic(
        '<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>'
      ) +
      "</button>" +
      '<button type="button" class="bn-fb" data-f="redo" aria-label="Ulangi" disabled>' +
      ic(
        '<path d="M15 14l5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>'
      ) +
      "</button>" +
      '<button type="button" class="bn-fb" data-f="tab" aria-label="Tab (indentasi)">' +
      ic('<path d="M3 12h13M12 7l5 5-5 5M21 5v14"/>') +
      "</button>" +
      "</div>" +
      "</div>" +
      '<div class="bn-frow">' +
      '<div class="bn-fgrp bn-ins-slot"></div>' +
      '<div class="bn-fgrp">' +
      '<button type="button" class="bn-fb" data-f="image" aria-label="Sisipkan gambar di bawah baris ini"><i class="fa-regular fa-image"></i></button>' +
      '<button type="button" class="bn-fb bn-fmin" data-f="close" aria-label="Kecilkan alat tulis">' +
      ic('<path d="M20 4l-6 6M14 5v5h5M4 20l6-6M10 19v-5H5"/>') +
      "</button>" +
      "</div>" +
      "</div>" +
      "</div>"
    );
  }
  function build() {
    if (page) return;
    page = document.createElement("div");
    page.className = "bn-page";
    page.id = "bnPage";
    page.style.setProperty("--ln", LN + "px");
    page.setAttribute("role", "dialog");
    page.setAttribute("aria-modal", "true");
    page.setAttribute("aria-label", "Buku Catatan Bunpou");
    page.innerHTML =
      '<div class="bn-shell">' +
      '<header class="bn-top" id="bnTop">' +
      '<button type="button" class="bn-ibtn" id="bnBack" aria-label="Kembali"><i class="fa-solid fa-arrow-left"></i></button>' +
      '<div class="bn-ttl"><h2 id="bnHT">Buku Bunpou <span>文法</span></h2><small id="bnHS"></small></div>' +
      '<button type="button" class="bn-newbtn hidden" id="bnNewBtn" aria-label="Buat catatan baru"><span class="ic"><i class="fa-solid fa-pen-to-square"></i></span>Buat Catatan</button>' +
      '<button type="button" class="bn-ibtn bn-min hidden" id="bnMin" aria-label="Minimize kertas" title="Minimize"><i class="fa-solid fa-compress"></i></button>' +
      '<button type="button" class="bn-ibtn bn-del hidden" id="bnDel" aria-label="Hapus kertas ini" title="Hapus kertas ini"><i class="fa-solid fa-trash"></i></button>' +
      "</header>" +
      '<main class="bn-main" id="bnMain">' +
      '<section id="bnBoot" class="hidden"><div class="bn-boot"><span class="fl">🌸</span></div></section>' +
      '<section id="bnListV">' +
      filterHTML() +
      '<div class="bn-shelf" id="bnShelf"></div></section>' +
      '<section id="bnEditV" class="hidden">' +
      '<div class="bn-stage" id="bnStage"><div class="bn-live" id="bnLive"></div></div>' +
      '<div class="bn-note" id="bnNote"></div>' +
      '<div class="bn-pager" id="bnPager"></div>' +
      "</section>" +
      '<section id="bnKeyV" class="hidden"></section>' +
      '<div class="bn-actions" id="bnActions"></div>' +
      fmtBarHTML() +
      "</main>" +
      '<div class="bn-toast" id="bnToast"></div>' +
      '<div class="bn-think" id="bnThink"></div>' +
      '<div class="bn-confirm" id="bnConfirm"></div>' +
      '<div class="bn-light" id="bnLight"></div>' +
      '<input type="file" id="bnFile" accept="image/*" hidden>' +
      "</div>";
    document.body.appendChild(page);
    try {
      document.execCommand("defaultParagraphSeparator", false, "div");
    } catch (_) {}

    window.addEventListener("resize", fitViewport);
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", fitViewport);
      window.visualViewport.addEventListener("scroll", fitViewport);
    }
    $("bnBack").onclick = () => goBack(false);
    $("bnDel").onclick = askTearPaper;
    $("bnMin").onclick = () => minimizePage(false);
    $("bnNewBtn").onclick = startNew;

    /* ketikan di kertas (judul + isi) */
    $("bnStage").addEventListener("input", onEditInput);
    $("bnStage").addEventListener("focusin", (e) => {
      if (e.target.matches("input.bn-sub")) e.target.select();
    });
    $("bnStage").addEventListener("focusout", (e) => {
      const t = e.target;
      if (t.matches("input.bn-sub") && !t.value.trim() && cur)
        t.value = secTitle(cur, +t.dataset.s);
    });
    $("bnStage").addEventListener("beforeinput", onBeforeInput);
    $("bnStage").addEventListener("paste", onEditPaste);
    $("bnStage").addEventListener("keydown", onEditKey);
    $("bnStage").addEventListener("compositionstart", () => {
      composing = true;
    });
    $("bnStage").addEventListener("compositionend", () => {
      composing = false;
    });
    /* klik di area edit: Ubah, Coba Lagi, bohlam petunjuk, stabilo, gambar, undo/redo/tab */
    $("bnEditV").addEventListener("click", onEditClick);
    /* tombol undo/redo/tab: jaga supaya keyboard & kursor tidak hilang saat ditekan */
    $("bnEditV").addEventListener("mousedown", (e) => {
      if (e.target.closest && e.target.closest(".bn-qt")) e.preventDefault();
    });
    /* bar format + sisip gambar + gambar membesar */
    const fm = $("bnFmt");
    fm.addEventListener("mousedown", (e) => {
      e.preventDefault();
    }); /* jaga supaya blok tulisan & keyboard tidak hilang saat bar ditekan */
    fm.addEventListener("click", onFmtClick);
    document.addEventListener("selectionchange", onSelChange);
    $("bnFile").addEventListener("change", onPickImg);
    $("bnLight").addEventListener("click", closeLight);
    /* geser kiri/kanan = balik kertas */
    const stg = $("bnStage");
    stg.addEventListener("pointerdown", onPD);
    stg.addEventListener("pointermove", onPM);
    stg.addEventListener("pointerup", onPU);
    stg.addEventListener("pointercancel", onPC);

    $("bnActions").addEventListener("click", (e) => {
      const b = e.target.closest("[data-act]");
      if (!b) return;
      if (b.dataset.act === "save") saveCurrent(false);
      else if (b.dataset.act === "saveCheck") saveCurrent(true);
    });
    $("bnFilter").addEventListener("click", (e) => {
      const b = e.target.closest("[data-act]");
      if (!b) return;
      const a = b.dataset.act;
      if (a === "sort") flt.sort = b.dataset.v === "old" ? "old" : "new";
      else if (a === "range") {
        flt.range = b.dataset.v;
        flt.from = "";
        flt.to = "";
      } else if (a === "pick") {
        openDateSheet();
        return;
      }
      syncFilter();
      renderShelf();
    });
    $("bnShelf").addEventListener("click", (e) => {
      /* v2.8: tombol hapus di sampul didahulukan, supaya tidak ikut membuka buku */
      const dl = e.target.closest(".bn-bk-del");
      if (dl) {
        e.preventDefault();
        e.stopPropagation();
        if (!dl.closest(".bn-bk-out")) askDeleteBook(dl.dataset.id);
        return;
      }
      const bk = e.target.closest(".bn-book[data-id]");
      if (bk) {
        openNote(bk.dataset.id);
        return;
      }
      const b = e.target.closest("[data-act]");
      if (!b) return;
      const a = b.dataset.act;
      if (a === "new") startNew();
      else if (a === "resetf") {
        flt.range = "all";
        flt.from = "";
        flt.to = "";
        syncFilter();
        renderShelf();
      } else if (a === "openKey") openKeyView("list");
      else if (a === "retry") {
        const au = getAuth();
        if (au) loadNotes(au.key);
      } else if (a === "login") {
        closePage(false);
        setTimeout(() => {
          const p = $("profileBtn");
          if (p) p.click();
        }, 120);
      }
    });
    $("bnKeyV").addEventListener("click", onKeyViewClick);
  }
  /* ---------- ketikan & klik di kertas ---------- */
  const edEl = () => (page ? page.querySelector("#bnLive .bn-body") : null);
  /* taruh kursor di akhir tulisan editor */
  function focusEd(ed) {
    try {
      ed.focus({ preventScroll: true });
      let n = ed;
      while (n.lastChild) {
        const l = n.lastChild;
        if (l.nodeType === 3) {
          n = l;
          break;
        }
        if (
          l.tagName === "BR" ||
          (l.classList && l.classList.contains("bn-fig"))
        )
          break;
        n = l;
      }
      const r = document.createRange();
      if (n.nodeType === 3) r.setStart(n, n.nodeValue.length);
      else if (n.lastChild && n.lastChild.tagName === "BR")
        r.setStartBefore(n.lastChild);
      else r.setStart(n, n.childNodes.length);
      r.collapse(true);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(r);
    } catch (_) {}
  }
  function onEditInput(e) {
    if (!cur) return;
    const t = e.target;
    if (t && t.matches && t.matches("input.bn-title")) {
      cur.title = t.value;
      dirty = true;
      queueDraft();
      syncDel();
      return;
    }
    if (t && t.matches && t.matches("input.bn-sub")) {
      const i = +t.dataset.s,
        v = t.value.trim();
      const beda = !!v && v !== secTitle(cur, i - 1);
      cur.sections[i].title = beda ? v : "";
      pasJudul(t);
      t.nextElementSibling.classList.toggle("hidden", beda);
      dirty = true;
      queueDraft();
      syncDel();
      return;
    }
    if (t && t.classList && t.classList.contains("bn-more")) {
      cur.sections[+t.dataset.s].more = t.innerText;
      dirty = true;
      queueDraft();
      syncDel();
      return;
    }
    const ed = t && t.closest && t.closest(".bn-body");
    if (!ed) return;
    const it = e.inputType || "";
    /* ketikan biasa digabung jadi satu langkah undo; format, tempel, gambar, geser = satu langkah sendiri */
    syncSec(
      ed,
      !it ||
        /^(format|insertFromPaste|insertFromDrop|insertReplacementText|deleteByCut|history)/.test(
          it
        )
    );
  }
  /* karakter yang sudah terpakai di SEMUA kertas */
  const trimLen = (s) => merged(s || {}).length;
  const usedChars = () =>
    cur ? cur.sections.reduce((a, s) => a + trimLen(s), 0) : 0;
  const otherChars = (i) =>
    cur
      ? cur.sections.reduce((a, s, j) => a + (j === i ? 0 : trimLen(s)), 0)
      : 0;
  /* salin isi editor ke model catatan (teks polos + rentang format + gambar) */
  function syncSec(ed, discrete) {
    const i = +ed.dataset.s;
    const s = cur && cur.sections[i];
    if (!s) return;
    if (!H[i])
      H[i] = {
        st: [snapOf(s)],
        p: 0,
      }; /* kondisi sebelum perubahan pertama = titik awal undo */
    if (discrete && histT) {
      clearTimeout(histT);
      histT = 0;
      histCommit(histSec);
    }
    let m = parseEditor(ed);
    if (otherChars(i) + m.text.replace(/\s+$/, "").length > MAX_CHARS) {
      /* melebihi batas karakter (total semua kertas): batalkan ketikan terakhir */
      try {
        document.execCommand("undo");
      } catch (_) {}
      toast(LIMIT_MSG);
      m = parseEditor(ed);
    }
    if (s.review && m.text !== s.text) s.stale = true;
    s.text = m.text;
    s.fmt = m.fmt;
    s.imgs = m.imgs;
    dirty = true;
    queueDraft();
    ed.classList.toggle("empty", !String(m.text).trim() && !m.imgs.length);
    sizeEd(ed);
    updateCount();
    renderPager();
    syncDel();
    clearTimeout(histT);
    histSec = i;
    if (discrete) {
      histT = 0;
      histCommit(i);
    } else
      histT = setTimeout(() => {
        histT = 0;
        histCommit(i);
      }, 500);
    updateQt();
  }
  function onBeforeInput(e) {
    const ed = e.target.closest && e.target.closest(".bn-body");
    if (!ed || !cur) return;
    const it = e.inputType || "";
    if (it.indexOf("insert") !== 0 || it === "insertCompositionText") return;
    if (usedChars() >= MAX_CHARS) {
      e.preventDefault();
      toast(LIMIT_MSG);
    }
  }
  /* tempel selalu sebagai teks polos (format dari aplikasi lain dibuang) */
  function onEditPaste(e) {
    const ed = e.target.closest && e.target.closest(".bn-body");
    if (!ed || !cur) return;
    e.preventDefault();
    let t = "";
    try {
      t = (e.clipboardData || window.clipboardData).getData("text/plain") || "";
    } catch (_) {}
    t = String(t).replace(/\r\n?/g, "\n");
    const room = MAX_CHARS - usedChars();
    if (t.length > room) {
      t = t.slice(0, Math.max(0, room));
      toast(LIMIT_MSG);
    }
    if (t) {
      try {
        document.execCommand("insertText", false, t);
      } catch (_) {}
    }
  }
  /* tombol Tab di keyboard fisik */
  function onEditKey(e) {
    if (e.key !== "Tab" || e.shiftKey || e.ctrlKey || e.altKey || e.metaKey)
      return;
    const ed = e.target.closest && e.target.closest(".bn-body");
    if (!ed) return;
    e.preventDefault();
    doTab();
  }
  function onEditClick(e) {
    if (Date.now() < noClickUntil) return;
    const b = e.target.closest("[data-act]");
    if (b) {
      const a = b.dataset.act;
      if (a === "preview") {
        if (st.checking) return;
        if (document.activeElement) document.activeElement.blur();
        page.classList.toggle("bn-preview");
        renderPage();
      } else if (a === "help") showHint();
      else if (a === "tools") toggleTools(true);
      else if (a === "undo") histStep(-1);
      else if (a === "redo") histStep(1);
      else if (a === "tab") doTab();
      else if (a === "editSec") {
        const s = cur && cur.sections[+b.dataset.s];
        if (s) {
          s.editing = true;
          s.orig = s.text;
          renderPage();
          const ed = edEl();
          if (ed) focusEd(ed);
        }
      } else if (a === "recheck") {
        if (cur && cur.id) {
          if (dirty) saveCurrent(true);
          else runReviews();
        }
      } else if (a === "delImg") {
        const fig = b.closest(".bn-fig"),
          ed = edEl();
        if (fig && ed) {
          fig.remove();
          syncSec(ed, true);
          updateFmt();
        }
      }
      return;
    }
    const pol = e.target.closest(".bn-pol");
    if (pol) {
      openLight(pol.querySelector("img"));
      return;
    }
    const mk = e.target.closest(".bn-mk");
    if (mk) {
      flashEl(
        page.querySelector(
          '.bn-hn-i[data-s="' +
            mk.dataset.s +
            '"][data-i="' +
            mk.dataset.i +
            '"]'
        )
      );
      return;
    }
    const is = e.target.closest(".bn-hn-i");
    if (is)
      flashEl(
        page.querySelector(
          '.bn-mk[data-s="' + is.dataset.s + '"][data-i="' + is.dataset.i + '"]'
        )
      );
  }
  function fitViewport() {
    if (!isOpen()) return;
    /* selama animasi minimize/maximize, ukuran halaman DIBEKUKAN (keyboard yang menutup/membuka tidak boleh memicu layout ulang di tengah animasi) */
    if (minimizing || page.classList.contains("bn-restoring")) return;
    const vv = window.visualViewport;
    const kb = !!(vv && window.innerHeight - vv.height > 120);
    page.classList.toggle("bn-kbd", kb);
    /* keyboard terbuka: tinggi halaman mengikuti area yang terlihat, supaya kertas tetap pas di layar */
    if (kb) {
      page.style.bottom = "auto";
      page.style.top = Math.max(0, vv.offsetTop) + "px";
      page.style.height = vv.height + "px";
    } else {
      page.style.bottom = "";
      page.style.top = "";
      page.style.height = "";
    }
    if (view === "edit" && !flip) {
      const h = page.clientHeight;
      if (h !== lastH) {
        lastH = h;
        autosizeAll();
      }
    }
  }
  function flashEl(el) {
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    el.classList.remove("flash");
    void el.offsetWidth;
    el.classList.add("flash");
    setTimeout(() => el.classList.remove("flash"), 1200);
  }
  /* tinggi minimum editor = sisa tinggi kertas (kelipatan tinggi baris) */
  function sizeEd(ed) {
    const sc = ed.closest(".bn-psc");
    const s = cur && cur.sections[+ed.dataset.s];
    let mn = s && s.review ? LN : LN * 3;
    if (sc && !(s && s.review)) {
      ed.style.minHeight = "0px";
      const room = sc.clientHeight - ed.offsetTop - LN;
      mn = Math.max(mn, Math.floor(room / LN) * LN);
    }
    ed.style.minHeight = mn + "px";
  }
  function autosizeAll() {
    if (page) page.querySelectorAll("#bnLive .bn-body").forEach(sizeEd);
  }
  /* v2.7: badge hitungan karakter (total semua kertas) */
  const PEN_SVG =
    '<svg class="pen" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1.2-4.4L16.5 4.3a1.8 1.8 0 0 1 2.5 0l.7.7a1.8 1.8 0 0 1 0 2.5L8.4 18.8z"/><path d="M14.5 6.3l3.2 3.2"/></svg>';
  function updateCount() {
    const c = $("bnCount");
    if (!c) return;
    const used = usedChars();
    c.innerHTML =
      '<i class="bar"></i>' +
      PEN_SVG +
      '<b class="n">' +
      used +
      '</b><span class="m">/ ' +
      MAX_CHARS +
      "</span>";
    c.style.setProperty("--p", Math.min(1, used / MAX_CHARS).toFixed(3));
    c.classList.toggle("warn", used >= MAX_CHARS * 0.9);
  }
  function toast(msg) {
    const t = $("bnToast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("on");
    clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.remove("on"), 2600);
  }
  function ask(emo, title, desc, okText, onOk, cancelText, danger) {
    const c = $("bnConfirm");
    c.innerHTML =
      '<div class="bn-cbox"><div class="e">' +
      emo +
      "</div><h3>" +
      esc(title) +
      "</h3><p>" +
      esc(desc) +
      '</p><div class="row"><button type="button" class="bn-btn ghost" data-c="no">' +
      esc(cancelText || "Batal") +
      '</button><button type="button" class="bn-btn' +
      (danger ? " danger" : "") +
      '" data-c="ok">' +
      esc(okText) +
      "</button></div></div>";
    c.classList.add("open");
    c.onclick = (e) => {
      const b = e.target.closest("[data-c]");
      if (b && b.dataset.c === "ok") {
        closeConfirm();
        onOk();
      } else if ((b && b.dataset.c === "no") || e.target === c) closeConfirm();
    };
  }
  function closeConfirm() {
    const c = $("bnConfirm");
    if (c) {
      c.classList.remove("open");
      c.innerHTML = "";
    }
  }

  /* ---------- v2.7: UNDO / REDO (per kertas, tersimpan di memori selama catatan terbuka) ---------- */
  const intern = (v) => {
    let r = hpool.get(v);
    if (r === undefined) {
      hpool.set(v, v);
      r = v;
    }
    return r;
  };
  const snapOf = (s) => ({
    text: String(s.text || ""),
    fmt: (s.fmt || []).map((f) => Object.assign({}, f)),
    imgs: (s.imgs || []).map((m) => ({ at: m.at, src: intern(m.src) })),
  });
  function sameSnap(a, b) {
    if (a.text !== b.text || a.imgs.length !== b.imgs.length) return false;
    if (JSON.stringify(a.fmt) !== JSON.stringify(b.fmt)) return false;
    for (let i = 0; i < a.imgs.length; i++) {
      if (a.imgs[i].at !== b.imgs[i].at || a.imgs[i].src !== b.imgs[i].src)
        return false;
    }
    return true;
  }
  function resetHist() {
    clearTimeout(histT);
    histT = 0;
    histSec = -1;
    H = {};
    hpool = new Map();
    updateQt();
  }
  function histCommit(i) {
    const s = cur && cur.sections[i],
      h = H[i];
    if (!s || !h) return;
    const sn = snapOf(s);
    if (sameSnap(sn, h.st[h.p])) return;
    h.st.length =
      h.p + 1; /* langkah redo yang tersisa dibuang kalau ada perubahan baru */
    h.st.push(sn);
    if (h.st.length > HIST_MAX) h.st.shift();
    h.p = h.st.length - 1;
    updateQt();
  }
  function updateQt() {
    if (!page) return;
    const ed = edEl();
    const i = ed ? +ed.dataset.s : -1,
      h = H[i];
    const u = page.querySelector('#bnFmt [data-f="undo"]'),
      r = page.querySelector('#bnFmt [data-f="redo"]');
    const pend = !!histT && histSec === i;
    if (u) u.disabled = !(pend || (h && h.p > 0));
    if (r) r.disabled = !(h && !pend && h.p < h.st.length - 1);
  }
  function applySnap(i, sn) {
    const s = cur && cur.sections[i];
    if (!s) return;
    s.text = sn.text;
    s.fmt = sn.fmt.map((f) => Object.assign({}, f));
    s.imgs = sn.imgs.map((m) => ({ at: m.at, src: m.src }));
    const ed = edEl();
    if (ed && +ed.dataset.s === i) {
      ed.innerHTML = richHTML(s, null, true, i);
      ed.classList.toggle("empty", !String(s.text).trim() && !s.imgs.length);
      sizeEd(ed);
      focusEd(ed);
    }
    dirty = true;
    queueDraft();
    updateCount();
    renderPager();
    updateQt();
    updateFmt();
    syncDel();
  }
  function histStep(dir) {
    const ae = document.activeElement;
    /* judul = kolom input biasa, pakai undo/redo bawaan browser */
    if (ae && ae.matches && ae.matches("input.bn-title")) {
      try {
        document.execCommand(dir < 0 ? "undo" : "redo");
      } catch (_) {}
      return;
    }
    const ed = edEl();
    if (!ed || !cur || !ed.isContentEditable) return;
    const i = +ed.dataset.s;
    if (histT) {
      clearTimeout(histT);
      histT = 0;
      histCommit(histSec);
    }
    const h = H[i];
    if (!h) return;
    const np = h.p + dir;
    if (np < 0 || np >= h.st.length) return;
    h.p = np;
    applySnap(i, h.st[np]);
  }

  /* ---------- v2.7: TAB (indentasi) ---------- */
  function doTab() {
    const ed = edEl();
    if (!ed || !ed.isContentEditable) return;
    let x = selInEd();
    if (!x) {
      focusEd(ed);
      x = selInEd();
      if (!x) return;
    }
    if (!x.sel.isCollapsed) {
      try {
        x.sel.collapseToStart();
      } catch (_) {}
    } /* tulisan yang diblok tidak boleh tertimpa */
    try {
      document.execCommand(
        "insertText",
        false,
        new Array(TAB_SPACES + 1).join(" ")
      );
    } catch (_) {}
  }

  /* v2.8: pindah kertas otomatis DIHAPUS. Kertas hanya berpindah kalau user menggesernya sendiri */

  /* ---------- v2.6: bar format (tebal, miring, coret, warna, gambar) ---------- */
  function selInEd() {
    const ed = edEl();
    if (!ed) return null;
    const sel = window.getSelection();
    if (!sel || !sel.rangeCount) return null;
    const r = sel.getRangeAt(0);
    if (!ed.contains(r.commonAncestorContainer)) return null;
    return { sel: sel, ed: ed, r: r };
  }
  function onSelChange() {
    if (!page || !isOpen() || view !== "edit") return;
    clearTimeout(selT);
    selT = setTimeout(updateFmt, 60);
  }
  /* v2.8: card alat tulis dibuka / ditutup manual (tombol kecil di pojok kiri bawah kertas); selama terbuka menggantikan tombol Simpan/Periksa */
  function updateFmt() {
    if (!page) return;
    if (flip || minimizing)
      return; /* saat balik kertas / minimize, status card dibiarkan */
    const ed = view === "edit" && !st.checking ? edEl() : null;
    const on = !!(
      page.classList.contains("bn-fmt-on") &&
      ed &&
      ed.isContentEditable
    );
    page.classList.toggle("bn-fmt-on", on);
    if (!on) return;
    const q = (c) => {
      try {
        return document.queryCommandState(c);
      } catch (_) {
        return false;
      }
    };
    const map = {
      bold: q("bold"),
      italic: q("italic"),
      strike: q("strikeThrough"),
    };
    page.querySelectorAll("#bnFmt .bn-fb").forEach((b) => {
      if (b.dataset.f in map) b.classList.toggle("on", !!map[b.dataset.f]);
    });
    let cv = "";
    try {
      cv = colorNorm(document.queryCommandValue("foreColor"));
    } catch (_) {}
    const k = paletRgb().indexOf(cv);
    page.querySelectorAll("#bnFmt .bn-fc").forEach((b) => {
      const c = +b.dataset.c;
      b.classList.toggle("on", c >= 0 ? c === k : k < 0);
    });
  }
  function toggleTools(open) {
    if (!page) return;
    const ed = view === "edit" && !st.checking && !flip ? edEl() : null;
    if (open && !(ed && ed.isContentEditable)) return;
    page.classList.toggle("bn-fmt-on", !!open);
    updateQt();
    updateFmt();
    /* tinggi area kertas berubah (card lebih tinggi dari tombol) -> ukur ulang area tulis */
    [120, 380].forEach((ms) => setTimeout(autosizeAll, ms));
  }
  /* v2.7: hapus warna dari tulisan yang diblok (tanpa bergantung pada nilai warna bawaan) */
  const colored = (el) =>
    !!(
      el &&
      el.nodeType === 1 &&
      (el.tagName === "FONT" || el.tagName === "SPAN") &&
      (el.getAttribute("color") || (el.style && el.style.color))
    );
  function colorAnc(n, ed) {
    for (let p = n.parentNode; p && p !== ed; p = p.parentNode) {
      if (colored(p)) return p;
    }
    return null;
  }
  /* keluarkan satu node teks dari pembungkus warna (pembungkus dipecah jadi bagian sebelum & sesudahnya) */
  function isolate(anc, node) {
    const ra = document.createRange();
    ra.setStart(node, node.nodeValue.length);
    ra.setEnd(anc, anc.childNodes.length);
    const rb = document.createRange();
    rb.setStart(anc, 0);
    rb.setEnd(node, 0);
    const after = ra.extractContents(),
      before = rb.extractContents();
    const pre = anc.cloneNode(false),
      post = anc.cloneNode(false);
    pre.appendChild(before);
    post.appendChild(after);
    const p = anc.parentNode;
    if (pre.textContent) p.insertBefore(pre, anc);
    if (post.textContent) p.insertBefore(post, anc.nextSibling);
    while (anc.firstChild) p.insertBefore(anc.firstChild, anc);
    p.removeChild(anc);
  }
  function clearColor(ed) {
    /* 1) tandai tulisan yang diblok dengan warna penanda supaya browser memisahkannya dari tulisan lain */
    try {
      document.execCommand("foreColor", false, "#010203");
    } catch (_) {
      return;
    }
    const hit = [].slice
      .call(ed.querySelectorAll("font,span"))
      .filter(
        (el) =>
          colorNorm(
            el.getAttribute("color") || (el.style && el.style.color) || ""
          ) === "rgb(1, 2, 3)"
      );
    const texts = [];
    hit.forEach((el) => {
      const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
      let n;
      while ((n = w.nextNode())) texts.push(n);
    });
    /* 2) keluarkan tulisan itu dari SEMUA pembungkus warna (penanda maupun warna lama) */
    texts.forEach((n) => {
      let a,
        g = 0;
      while (g++ < 8 && (a = colorAnc(n, ed))) isolate(a, n);
    });
    if (!texts.length) return;
    try {
      const f = texts[0],
        l = texts[texts.length - 1],
        r = document.createRange(),
        sel = window.getSelection();
      r.setStart(f, 0);
      r.setEnd(l, l.nodeValue.length);
      sel.removeAllRanges();
      sel.addRange(r);
    } catch (_) {}
  }
  function onFmtClick(e) {
    const b = e.target.closest("[data-f]");
    if (!b) return;
    const f0 = b.dataset.f;
    if (f0 === "close") {
      toggleTools(false);
      return;
    }
    if (f0 === "undo") {
      histStep(-1);
      return;
    }
    if (f0 === "redo") {
      histStep(1);
      return;
    }
    if (f0 === "tab") {
      doTab();
      return;
    }
    const x = selInEd();
    if (!x) return;
    const f = b.dataset.f;
    try {
      document.execCommand("styleWithCSS", false, false);
    } catch (_) {}
    try {
      if (f === "bold") document.execCommand("bold");
      else if (f === "italic") document.execCommand("italic");
      else if (f === "strike") document.execCommand("strikeThrough");
      else if (f === "color") {
        const c = +b.dataset.c;
        if (c >= 0) document.execCommand("foreColor", false, PALET[c]);
        else clearColor(x.ed);
      } else if (f === "image") {
        startImgInsert(x);
        return;
      }
    } catch (_) {}
    syncSec(x.ed, true);
    updateFmt();
  }
  /* ---------- v2.6: sisipkan gambar di bawah baris yang diblok ---------- */
  function startImgInsert(x) {
    const ed = x.ed;
    const s = cur && cur.sections[+ed.dataset.s];
    if (!s) return;
    if ((s.imgs || []).length >= MAX_IMGS) {
      toast("Maksimal " + MAX_IMGS + " gambar per kertas 🌸");
      return;
    }
    let blk = x.r.endContainer;
    while (blk && blk.parentNode !== ed) blk = blk.parentNode;
    if (!blk) {
      toast("Blok dulu kalimat yang ingin diberi gambar 🌸");
      return;
    }
    /* blok yang berakhir tepat di awal baris berikutnya = gambar masuk di bawah baris sebelumnya */
    if (!x.sel.isCollapsed && x.r.endOffset === 0) {
      let c = x.r.endContainer,
        atStart = true;
      while (c && c !== blk) {
        if (c.previousSibling) {
          atStart = false;
          break;
        }
        c = c.parentNode;
      }
      if (
        atStart &&
        blk.previousElementSibling &&
        !blk.previousElementSibling.classList.contains("bn-fig")
      )
        blk = blk.previousElementSibling;
    }
    ed.querySelectorAll("[data-ins]").forEach((n) =>
      n.removeAttribute("data-ins")
    );
    if (blk.setAttribute) blk.setAttribute("data-ins", "1");
    const fi = $("bnFile");
    fi.value = "";
    fi.click();
  }
  function shrinkImg(file) {
    return new Promise((res, rej) => {
      const url = URL.createObjectURL(file);
      const im = new Image();
      im.onload = () => {
        try {
          let w = im.naturalWidth,
            h = im.naturalHeight;
          if (!w || !h) throw new Error("kosong");
          const k = Math.min(1, IMG_MAX_PX / Math.max(w, h));
          w = Math.max(1, Math.round(w * k));
          h = Math.max(1, Math.round(h * k));
          const c = document.createElement("canvas");
          c.width = w;
          c.height = h;
          const g = c.getContext("2d");
          g.fillStyle = "#fff";
          g.fillRect(0, 0, w, h);
          g.drawImage(im, 0, 0, w, h);
          URL.revokeObjectURL(url);
          res(c.toDataURL("image/jpeg", IMG_Q));
        } catch (err) {
          URL.revokeObjectURL(url);
          rej(err);
        }
      };
      im.onerror = () => {
        URL.revokeObjectURL(url);
        rej(new Error("gagal"));
      };
      im.src = url;
    });
  }
  async function onPickImg(e) {
    const f = e.target.files && e.target.files[0];
    const ed = edEl();
    const clear = () => {
      if (ed)
        ed.querySelectorAll("[data-ins]").forEach((n) =>
          n.removeAttribute("data-ins")
        );
    };
    if (!f || !ed) {
      clear();
      return;
    }
    if (!/^image\//.test(f.type || "")) {
      toast("Pilih file gambar ya 🌸");
      clear();
      return;
    }
    try {
      const src = await shrinkImg(f);
      const holder = document.createElement("div");
      holder.innerHTML = figHTML({ src: src }, true);
      const fig = holder.firstChild;
      fig.classList.add(
        "bn-sel"
      ); /* gambar baru langsung terpilih supaya bisa diatur; ketuk di luar = terkunci */
      const blk = ed.querySelector("[data-ins]");
      if (blk) {
        blk.removeAttribute("data-ins");
        blk.parentNode.insertBefore(fig, blk.nextSibling);
      } else ed.appendChild(fig);
      if (!fig.nextElementSibling) {
        const d = document.createElement("div");
        d.innerHTML = "<br>";
        ed.appendChild(d);
      }
      try {
        window.getSelection().removeAllRanges();
      } catch (_) {}
      syncSec(ed, true);
      updateFmt();
      try {
        fig.scrollIntoView({ block: "nearest", behavior: "smooth" });
      } catch (_) {}
    } catch (_) {
      clear();
      toast("Gambar tidak bisa dimuat. Coba gambar lain 🌸");
    }
  }
  /* ketuk gambar = membesar */
  function openLight(img) {
    const l = $("bnLight");
    if (!l || !img) return;
    l.innerHTML =
      '<img src="' +
      esc(img.getAttribute("src") || img.src) +
      '" alt="Gambar catatan"><span class="bn-light-x"><i class="fa-solid fa-xmark"></i></span>';
    l.classList.add("open");
  }
  function closeLight() {
    const l = $("bnLight");
    if (l) {
      l.classList.remove("open");
      l.innerHTML = "";
    }
  }
  /* peringatan: tulisan tanpa huruf Jepang kemungkinan bukan bunpou (dicek di HP, tidak memakai kuota Hana) */
  const looksBunpou = (t) =>
    /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff]/.test(String(t || ""));
  function askNotBunpou(onGo, onSaveOnly) {
    const c = $("bnConfirm");
    if (!c) return;
    c.innerHTML =
      '<div class="bn-cbox"><div class="e">🤔</div><h3>Ini sepertinya bukan bunpou</h3>' +
      "<p>Tulisanmu belum memuat bahasa Jepang. Kalau memang bukan bunpou, Hana tidak akan memeriksanya. Kalau kamu yakin ini bunpou, tekan Lanjutkan.</p>" +
      '<div class="col"><button type="button" class="bn-btn" data-c="go"><i class="fa-solid fa-wand-magic-sparkles"></i> Lanjutkan</button>' +
      '<button type="button" class="bn-btn ghost" data-c="save"><i class="fa-regular fa-floppy-disk"></i> Simpan sebagai catatan biasa</button>' +
      '<button type="button" class="bn-btn ghost" data-c="no">Kembali menulis</button></div></div>';
    c.classList.add("open");
    c.onclick = (e) => {
      const b = e.target.closest("[data-c]");
      if (b && b.dataset.c === "go") {
        closeConfirm();
        onGo();
      } else if (b && b.dataset.c === "save") {
        closeConfirm();
        onSaveOnly();
      } else if ((b && b.dataset.c === "no") || e.target === c) closeConfirm();
    };
  }

  /* ---------- DRAF: minimize & lanjut menulis ---------- */
  const draftKey = () => {
    const a = getAuth();
    return a && a.key ? String(a.key) : "";
  };
  function readDrafts() {
    try {
      return JSON.parse(localStorage.getItem(DRAFT_KEY) || "{}") || {};
    } catch (_) {
      return {};
    }
  }
  function writeDrafts(all) {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(all));
    } catch (_) {}
  }
  function getDraft() {
    const k = draftKey();
    if (!k) return null;
    const d = readDrafts()[k];
    return d && d.cur && Array.isArray(d.cur.sections) ? d : null;
  }
  const hasDraft = () => !!getDraft();
  const hasContent = (n) =>
    !!(
      n &&
      (String(n.title || "").trim() ||
        (n.sections || []).some((s) => String(s.text || "").trim()))
    );
  function putDraft() {
    if (!cur || view !== "edit") return;
    const k = draftKey();
    if (!k) return;
    const all = readDrafts();
    all[k] = { cur: cur, pg: pg, dirty: dirty, ts: Date.now() };
    writeDrafts(all);
    syncFab();
  }
  function dropStored() {
    const k = draftKey();
    if (!k) return;
    const all = readDrafts();
    if (all[k]) {
      delete all[k];
      writeDrafts(all);
    }
  }
  function clearDraft() {
    clearTimeout(draftT);
    dropStored();
    minimized = false;
    syncFab();
  }
  /* simpan otomatis sebentar setelah berhenti mengetik */
  function queueDraft() {
    clearTimeout(draftT);
    draftT = setTimeout(() => {
      if (!cur || view !== "edit") return;
      if (!cur.id && !hasContent(cur)) {
        dropStored();
        syncFab();
      } else putDraft();
    }, 500);
  }
  /* tombol buku (FAB) berubah jadi \"Lanjut Menulis\" selama ada draf */
  function syncFab() {
    const f = $("bunpouFab");
    if (!f) return;
    const on = hasDraft() || minimized;
    if (!f.querySelector(".bn-fab-badge")) {
      f.insertAdjacentHTML("afterbegin", '<span class="bn-fab-paper"></span>');
      f.insertAdjacentHTML(
        "beforeend",
        '<span class="bn-fab-badge"><i class="fa-solid fa-pen"></i></span>'
      );
    }
    f.classList.toggle("bnf-draft", on);
    const b = f.querySelector(".bn-fab-lab b"),
      sm = f.querySelector(".bn-fab-lab small");
    const tag = on ? "1" : "0";
    if (b && b.dataset.d !== tag) {
      b.dataset.d = tag;
      b.innerHTML = on ? "Lanjut<br>Menulis" : "Catatan<br>Bunpou";
    }
    if (sm && sm.dataset.d !== tag) {
      sm.dataset.d = tag;
      sm.textContent = on ? "下書き" : "文法";
    }
    f.setAttribute(
      "aria-label",
      on ? "Lanjutkan menulis catatan Bunpou" : "Tambah catatan Bunpou baru"
    );
  }
  /* titik asal animasi = pusat tombol buku */
  function setFabOrigin() {
    if (!page) return;
    const f = $("bunpouFab");
    let x = window.innerWidth - 49,
      y = window.innerHeight * 0.62 + 54;
    if (f) {
      const l = parseFloat(f.style.left),
        t = parseFloat(f.style.top);
      if (isFinite(l) && isFinite(t)) {
        x = l + (f.offsetWidth || 82) / 2;
        y = t + (f.offsetHeight || 108) / 2;
      }
    }
    page.style.setProperty("--fx", Math.round(x) + "px");
    page.style.setProperty("--fy", Math.round(y) + "px");
  }
  function focusPaper(ms) {
    setTimeout(() => {
      try {
        if (!isOpen() || view !== "edit") return;
        const ed = edEl();
        if (ed && ed.isContentEditable) focusEd(ed);
      } catch (_) {}
    }, ms || 0);
  }
  /* kertas mengecil ke tombol buku, tulisan tetap aman */
  function minimizePage(fromHw) {
    if (!isOpen() || view !== "edit" || !cur || minimizing) return false;
    if (busy || st.checking || flip) {
      toast("Tunggu sebentar, Hana masih bekerja 🌸");
      return false;
    }
    closeConfirm();
    closeLight();
    minimizing = true;
    putDraft();
    minimized = true;
    minFor = draftKey();
    syncFab();
    setFabOrigin();
    try {
      if (document.activeElement && document.activeElement.blur)
        document.activeElement.blur();
    } catch (_) {}
    const body = document.body;
    body.classList.add(
      "bn-anim"
    ); /* bekukan animasi halaman utama selama kertas bergerak */
    page.classList.add("bn-minimizing");
    body.classList.remove("bn-lock");
    const f = $("bunpouFab");
    setTimeout(() => {
      if (f) {
        f.classList.add("bnf-pop");
        setTimeout(() => f.classList.remove("bnf-pop"), 900);
      }
    }, Math.round(MIN_MS * 0.6));
    let done = false,
      tm = 0;
    const fin = () => {
      if (done) return;
      done = true;
      clearTimeout(tm);
      page.removeEventListener("animationend", onEnd);
      page.classList.remove("open", "bn-minimizing", "bn-kbd", "bn-fmt-on");
      page.style.top = "";
      page.style.bottom = "";
      page.style.height =
        ""; /* ukuran dikembalikan; dihitung ulang saat dibuka lagi */
      body.classList.remove("bn-anim");
      if (!fromHw)
        popBn(); /* history.back() ditunda sampai animasi selesai supaya tidak menyendat */
      minimizing = false;
    };
    const onEnd = (ev) => {
      if (ev.target === page && /^bnMin/.test(ev.animationName || "")) fin();
    };
    page.addEventListener("animationend", onEnd);
    tm = setTimeout(
      fin,
      MIN_MS + 200
    ); /* cadangan kalau animationend tidak terkirim */
    return true;
  }
  /* kertas membesar dari tombol buku; kunci layar (bn-lock) dipasang setelah animasi selesai */
  function beginRestore() {
    let done = false,
      tm = 0;
    const body = document.body;
    body.classList.add("bn-anim");
    page.classList.add("bn-restoring");
    const end = () => {
      if (done) return;
      done = true;
      clearTimeout(tm);
      page.removeEventListener("animationend", onEnd);
      page.classList.remove("bn-restoring");
      body.classList.remove("bn-anim");
      if (isOpen()) {
        body.classList.add("bn-lock");
        fitViewport();
      }
    };
    const onEnd = (ev) => {
      if (ev.target === page && /^bnMax/.test(ev.animationName || "")) end();
    };
    page.addEventListener("animationend", onEnd);
    tm = setTimeout(end, MIN_MS + 220);
  }
  /* dialog keluar saat ada tulisan yang belum disimpan */
  function askLeave() {
    const c = $("bnConfirm");
    if (!c) return;
    c.innerHTML =
      '<div class="bn-cbox"><div class="e">📝</div><h3>Catatanmu belum disimpan</h3><p>Mau di-minimize dulu supaya bisa dilanjutkan nanti, atau dibuang saja?</p>' +
      '<div class="col"><button type="button" class="bn-btn" data-c="min"><i class="fa-solid fa-compress"></i> Minimize dulu</button>' +
      '<button type="button" class="bn-btn ghost" data-c="no">Lanjut menulis</button>' +
      '<button type="button" class="bn-btn danger" data-c="del"><i class="fa-regular fa-trash-can"></i> Buang</button></div></div>';
    c.classList.add("open");
    c.onclick = (e) => {
      const b = e.target.closest("[data-c]");
      if (b && b.dataset.c === "min") {
        closeConfirm();
        minimizePage(false);
      } else if (b && b.dataset.c === "del") {
        closeConfirm();
        dirty = false;
        showList();
      } else if ((b && b.dataset.c === "no") || e.target === c) closeConfirm();
    };
  }
  /* tombol buku: lanjutkan draf kalau ada, kalau tidak buat catatan baru */
  function startOrResume() {
    const d = getDraft();
    if (!d) {
      startNew();
      return;
    }
    cur = cloneNote(d.cur);
    if (!cur.sections.length) cur.sections = [{ text: "", review: null }];
    pg = Math.max(0, Math.min(+d.pg || 0, cur.sections.length - 1));
    dirty = !!d.dirty;
    st.err = "";
    st.checking = false;
    st.idx = -1;
    st.needKey = false;
    resetHist();
    showEdit();
    focusPaper(MIN_MS + 140);
  }

  /* ---------- riwayat tombol kembali HP ---------- */
  function pushBn() {
    try {
      history.pushState(
        { hanaScreen: activeScreenId(), bn: 1 },
        "",
        location.href
      );
    } catch (_) {}
  }
  const isOpen = () => !!(page && page.classList.contains("open"));
  window.__bnHandleBack = function () {
    if (!isOpen()) return false;
    goBack(true);
    return true;
  };

  /* tutup entri riwayat milik buku TANPA memicu navigasi lain (mis. menu bawah yang melempar ke Beranda saat tombol kembali ditekan di halaman Bunpou / Partikel / dst). Tombol buku sekarang ada di semua halaman. */
  let swallowPop = 0;
  function popBn() {
    try {
      if (history.state && history.state.bn) {
        swallowPop = 1;
        history.back();
        setTimeout(() => {
          swallowPop = 0;
        }, 700);
      }
    } catch (_) {
      swallowPop = 0;
    }
  }
  /* Penjaga tombol kembali. Halaman detail (Partikel, Bunpou, Kotoba Dasar) menutup dirinya pada SETIAP popstate selagi terbuka, jadi penjaga ini harus jalan lebih dulu dari mereka: index.html memasang pengait awal (window.__bnPopGuard) sebelum semua file lain, lalu isinya diisi di sini. */
  window.__bnPopGuard = function (e) {
    if (swallowPop) {
      swallowPop = 0;
      e.stopImmediatePropagation();
      return;
    }
    if (minimizing) {
      e.stopImmediatePropagation();
      return;
    }
    if (isOpen()) {
      e.stopImmediatePropagation();
      goBack(true);
    } /* tombol back HP saat buku terbuka */
  };
  window.addEventListener(
    "popstate",
    window.__bnPopGuard,
    true
  ); /* cadangan kalau pengait awal belum ada */

  /* ---------- buka / tutup halaman ---------- */
  async function openPage() {
    if (minimizing) return;
    build();
    const a0 = getAuth();
    const fromMem = !!(
      minimized &&
      cur &&
      view === "edit" &&
      a0 &&
      minFor === a0.key
    );
    if (!fromMem) minimized = false;
    const animate = fromMem || hasDraft();
    if (animate) {
      /* buku "membesar" jadi kertas dari posisi tombol */
      setFabOrigin();
      beginRestore();
    }
    page.classList.add("open");
    if (!animate) document.body.classList.add("bn-lock");
    fitViewport();
    pushBn();
    setTimeout(fitViewport, 80);
    setTimeout(fitViewport, 400);
    if (fromMem) {
      minimized = false;
      syncFab();
      showEdit();
      focusPaper(MIN_MS + 140);
      return;
    }
    const a = getAuth();
    if (!a) {
      view = "list";
      st.loading = false;
      showList();
      return;
    }
    if (loadedFor !== a.key) {
      notes = [];
      loadedFor = "";
    }
    if (isAdmin()) {
      /* admin: pastikan status API key terbaru dulu. Kalau belum ada, langsung ke halaman pengaturan API */
      view = "boot";
      showOnly("bnBoot");
      renderHead();
      renderBar();
      await Promise.race([syncKey(), sleep(2500)]);
      if (!isOpen()) return;
      if (!getKey()) {
        keyNote =
          "API key Hana belum dipasang. Pasang sekali di sini, lalu semua akun bisa memakai fitur koreksi.";
        openKeyView("auto");
        loadNotes(a.key, true);
        return;
      }
    } else {
      syncKey();
    }
    if (FAB_LANGSUNG_EDITOR) {
      startOrResume();
      loadNotes(a.key, true);
    } else {
      showList();
      await loadNotes(a.key);
    }
  }
  function closePage(fromHw) {
    if (!page) return;
    closeConfirm();
    closeLight();
    page.classList.remove("open", "bn-fmt-on");
    document.body.classList.remove("bn-lock");
    abortFlip();
    thinkHide();
    cur = null;
    dirty = false;
    pg = 0;
    resetHist();
    if (!fromHw) popBn();
  }
  function goBack(fromHw) {
    const stay = () => {
      if (fromHw && isOpen()) pushBn();
    };
    if ($("bnLight").classList.contains("open")) {
      closeLight();
      stay();
      return;
    }
    if ($("bnConfirm").classList.contains("open")) {
      closeConfirm();
      stay();
      return;
    }
    if (view === "key") {
      if (keyFrom === "edit" && cur) {
        showEdit();
      } else if (keyFrom === "auto") {
        FAB_LANGSUNG_EDITOR ? startOrResume() : showList();
      } else showList();
      stay();
      return;
    }
    if (view === "edit") {
      if (dirty) {
        /* tombol back HP: aman, kertas di-minimize (bukan dibuang). Tombol ←: tanya dulu */
        if (fromHw) {
          if (!minimizePage(true)) stay();
          return;
        }
        askLeave();
        return;
      }
      showList();
      stay();
      return;
    }
    closePage(fromHw);
  }

  /* ---------- daftar catatan (rak buku) ---------- */
  async function loadNotes(key, silent) {
    st.loading = true;
    st.loadErr = "";
    if (!silent && view === "list") renderShelf();
    try {
      const data = await fb(notePath(key));
      const list =
        data && typeof data === "object"
          ? Object.keys(data)
              .map((k) => normNote(k, data[k]))
              .filter(Boolean)
          : [];
      const a = getAuth();
      if (a && a.key === key) {
        if (cur && cur.id && !list.some((x) => x.id === cur.id)) {
          const sv = toSaved(cloneNote(cur));
          if (sv.sections.length) list.push(sv);
        }
        list.sort((x, y) => (y.updatedAt || 0) - (x.updatedAt || 0));
        notes = list;
        loadedFor = key;
      }
    } catch (_) {
      st.loadErr = "Gagal memuat catatan. Cek koneksi internetmu.";
    }
    st.loading = false;
    if (view === "list") renderShelf();
    renderHead();
  }
  function upsert(n) {
    const c = toSaved(cloneNote(n));
    const i = notes.findIndex((x) => x.id === c.id);
    if (i >= 0) notes[i] = c;
    else notes.unshift(c);
    notes.sort((x, y) => (y.updatedAt || 0) - (x.updatedAt || 0));
  }
  function chipHTML(n) {
    const secs = n.sections || [];
    const done = secs.filter((s) => s.review);
    if (!done.length)
      return '<span class="bn-chip none"><i class="fa-regular fa-clock"></i> Belum diperiksa</span>';
    if (secs.some((s) => !s.review))
      return '<span class="bn-chip stale"><i class="fa-solid fa-rotate"></i> Ada bagian baru</span>';
    if (done.every((s) => s.review.verdict === "bukan_bunpou"))
      return '<span class="bn-chip none"><i class="fa-solid fa-book-open"></i> Bukan bunpou</span>';
    const total = done.reduce((a, s) => a + s.review.kesalahan.length, 0);
    if (total === 0)
      return '<span class="bn-chip ok"><i class="fa-solid fa-circle-check"></i> Benar</span>';
    if (done.every((s) => s.review.verdict === "salah"))
      return '<span class="bn-chip bad"><i class="fa-solid fa-circle-xmark"></i> Perlu perbaikan</span>';
    return (
      '<span class="bn-chip part"><i class="fa-solid fa-highlighter"></i> ' +
      total +
      " perlu diperbaiki</span>"
    );
  }
  /* ---------- filter tanggal & waktu ---------- */
  const noteTs = (n) => n.updatedAt || n.createdAt || 0;
  function rangeBounds() {
    if (flt.range === "today") return [daysAgo(0), Infinity];
    if (flt.range === "7d") return [daysAgo(6), Infinity];
    if (flt.range === "30d") return [daysAgo(29), Infinity];
    if (flt.range === "custom") {
      const a = parseDay(flt.from),
        b = parseDay(flt.to, true);
      return [a || 0, b || Infinity];
    }
    return [0, Infinity];
  }
  function visibleNotes() {
    const r = rangeBounds();
    const l = notes.filter((n) => {
      const t = noteTs(n);
      return t >= r[0] && t <= r[1];
    });
    l.sort((x, y) =>
      flt.sort === "old" ? noteTs(x) - noteTs(y) : noteTs(y) - noteTs(x)
    );
    return l;
  }
  function rangeLabel() {
    const a = shortDay(flt.from),
      b = shortDay(flt.to);
    if (a && b) return a === b ? a : a + " – " + b;
    if (a) return "Sejak " + a;
    if (b) return "Sampai " + b;
    return "Pilih tanggal";
  }
  function syncFilter() {
    const f = $("bnFilter");
    if (!f) return;
    f.classList.toggle("hidden", !(getAuth() && notes.length));
    const seg = $("bnSeg");
    if (seg) seg.dataset.v = flt.sort;
    f.querySelectorAll('[data-act="sort"]').forEach((b) =>
      b.classList.toggle("on", b.dataset.v === flt.sort)
    );
    f.querySelectorAll(".bn-fchip").forEach((b) =>
      b.classList.toggle("on", b.dataset.v === flt.range)
    );
    const pt = $("bnPickTxt");
    if (pt)
      pt.textContent = flt.range === "custom" ? rangeLabel() : "Pilih tanggal";
    const c = $("bnFlCount");
    if (c)
      c.innerHTML =
        flt.range === "all"
          ? "<b>" + notes.length + "</b> catatan"
          : "<b>" + visibleNotes().length + "</b> dari " + notes.length;
  }
  function openDateSheet() {
    const c = $("bnConfirm");
    if (!c) return;
    const today = ymd(new Date());
    c.innerHTML =
      '<div class="bn-cbox bn-dsheet"><div class="e">🗓️</div><h3>Pilih tanggal</h3><p>Tampilkan catatan yang terakhir diubah pada rentang tanggal ini.</p>' +
      '<div class="bn-dfs"><label><span>Dari</span><input type="date" id="bnDFrom" max="' +
      today +
      '" value="' +
      esc(flt.from) +
      '"></label>' +
      '<label><span>Sampai</span><input type="date" id="bnDTo" max="' +
      today +
      '" value="' +
      esc(flt.to) +
      '"></label></div>' +
      '<div class="bn-dq"><button type="button" data-q="today">Hari ini</button><button type="button" data-q="yest">Kemarin</button><button type="button" data-q="week">Minggu ini</button><button type="button" data-q="month">Bulan ini</button></div>' +
      '<div class="row"><button type="button" class="bn-btn ghost" data-c="no">Batal</button><button type="button" class="bn-btn" data-c="apply">Terapkan</button></div></div>';
    c.classList.add("open");
    c.onclick = (e) => {
      const q = e.target.closest("[data-q]");
      if (q) {
        const now = new Date(),
          fr = $("bnDFrom"),
          to = $("bnDTo");
        if (!fr || !to) return;
        let a = new Date(now),
          b = new Date(now);
        if (q.dataset.q === "yest") {
          a.setDate(a.getDate() - 1);
          b = new Date(a);
        } else if (q.dataset.q === "week") {
          a.setDate(a.getDate() - ((a.getDay() + 6) % 7));
        } else if (q.dataset.q === "month") {
          a = new Date(now.getFullYear(), now.getMonth(), 1);
        }
        fr.value = ymd(a);
        to.value = ymd(b);
        return;
      }
      const b = e.target.closest("[data-c]");
      if (b && b.dataset.c === "apply") {
        let f = ($("bnDFrom") || {}).value || "",
          t = ($("bnDTo") || {}).value || "";
        if (f && t && f > t) {
          const x = f;
          f = t;
          t = x;
        }
        flt.from = f;
        flt.to = t;
        flt.range = f || t ? "custom" : "all";
        closeConfirm();
        syncFilter();
        renderShelf();
      } else if ((b && b.dataset.c === "no") || e.target === c) closeConfirm();
    };
  }
  function bookHTML(n, i) {
    return (
      '<div class="bn-book c' +
      (i % 4) +
      '" data-id="' +
      esc(n.id) +
      '" style="animation-delay:' +
      Math.min(i, 8) * 0.05 +
      's">' +
      '<button type="button" class="bn-bookbtn">' +
      '<span class="bn-cover">' +
      '<span class="bn-rings"><i></i><i></i><i></i></span>' +
      '<span class="bn-lab"><b class="bn-bk-t">' +
      esc(n.title || "Tanpa judul") +
      '</b><span class="bn-bk-p">' +
      esc(preview(n.body)) +
      "</span></span>" +
      '<span class="bn-bk-m">' +
      chipHTML(n) +
      "<small>" +
      esc(fmtDate(noteTs(n))) +
      " · " +
      esc(fmtTime(noteTs(n))) +
      "</small></span>" +
      "</span>" +
      "</button>" +
      /* v2.8: tombol hapus buku, tombol SENDIRI (bukan di dalam tombol buku) supaya klik hapus tidak membuka buku */
      '<button type="button" class="bn-bk-del" data-id="' +
      esc(n.id) +
      '" aria-label="Hapus buku ' +
      esc(n.title || "tanpa judul") +
      '" title="Hapus buku"><i class="fa-solid fa-trash-can"></i></button>' +
      "</div>"
    );
  }
  function renderShelf() {
    const box = $("bnShelf");
    if (!box) return;
    syncFilter();
    const a = getAuth();
    if (!a) {
      box.innerHTML =
        '<div class="bn-empty"><div class="e">🔐</div><h3>Login dulu ya</h3><p>Catatan bunpou disimpan pribadi di akunmu. Login dulu supaya catatanmu aman dan hanya kamu yang bisa melihatnya.</p><button type="button" class="bn-btn" data-act="login"><i class="fa-solid fa-right-to-bracket"></i> Login Sekarang</button></div>';
      return;
    }
    const keyRow = isAdmin()
      ? '<button type="button" class="bn-keyrow" data-act="openKey"><span class="ic"><i class="fa-solid fa-key"></i></span><span><b>Pengaturan API Hana</b><small>' +
        (getSharedKey()
          ? "Key terpasang · tap untuk mengganti"
          : "Key belum dipasang · tap untuk memasang") +
        '</small></span><i class="fa-solid fa-chevron-right go"></i></button>'
      : '<button type="button" class="bn-keyrow" data-act="openKey"><span class="ic"><i class="fa-solid fa-key"></i></span><span><b>Key Pribadi (opsional)</b><small>' +
        (getMyKey()
          ? "Memakai key pribadimu · tap untuk mengubah"
          : "Memakai key bersama · tap untuk pasang key sendiri") +
        '</small></span><i class="fa-solid fa-chevron-right go"></i></button>';
    if (st.loading && !notes.length) {
      box.innerHTML =
        '<div class="bn-skel"></div><div class="bn-skel" style="animation-delay:.1s"></div><div class="bn-skel" style="animation-delay:.2s"></div><div class="bn-skel" style="animation-delay:.3s"></div>' +
        keyRow;
      return;
    }
    if (st.loadErr && !notes.length) {
      box.innerHTML =
        '<div class="bn-empty"><div class="e">📡</div><h3>Catatan belum termuat</h3><p>' +
        esc(st.loadErr) +
        '</p><button type="button" class="bn-btn" data-act="retry"><i class="fa-solid fa-rotate"></i> Coba Lagi</button></div>' +
        keyRow;
      return;
    }
    if (!notes.length) {
      box.innerHTML =
        '<div class="bn-empty"><div class="e">📖</div><h3>Bukumu masih kosong</h3><p>Tulis catatan bunpou pertamamu. Setelah disimpan, Hana akan mengoreksinya seperti guru yang menandai bukumu dengan stabilo.</p><button type="button" class="bn-btn" data-act="new"><i class="fa-solid fa-pen-to-square"></i> Buat Catatan</button></div>' +
        keyRow;
      return;
    }
    const list = visibleNotes();
    if (!list.length) {
      box.innerHTML =
        '<div class="bn-empty"><div class="e">🔎</div><h3>Tidak ada catatan di sini</h3><p>Belum ada catatan pada rentang waktu yang kamu pilih. Coba rentang lain atau tampilkan semuanya.</p><button type="button" class="bn-btn" data-act="resetf"><i class="fa-solid fa-rotate-left"></i> Tampilkan Semua</button></div>' +
        keyRow;
      return;
    }
    /* kelompokkan per hari */
    const groups = [];
    list.forEach((n) => {
      const k = startOfDay(noteTs(n)),
        g = groups[groups.length - 1];
      if (g && g.k === k) g.items.push(n);
      else groups.push({ k: k, items: [n] });
    });
    let h = "",
      idx = 0;
    groups.forEach((g) => {
      h +=
        '<div class="bn-gh"><span><i class="fa-regular fa-calendar"></i>' +
        esc(dayLabel(g.k)) +
        "</span><em></em><small>" +
        g.items.length +
        " catatan</small></div>";
      g.items.forEach((n) => {
        h += bookHTML(n, idx++);
      });
    });
    box.innerHTML = h + keyRow;
  }

  /* ---------- navigasi tampilan ---------- */
  function renderHead() {
    const ht = $("bnHT"),
      hs = $("bnHS");
    if (!ht) return;
    const nb = $("bnNewBtn"),
      del = $("bnDel");
    if (view === "list") {
      ht.innerHTML = "Buku Bunpou <span>文法</span>";
      hs.textContent = getAuth()
        ? notes.length
          ? notes.length + " catatan · khusus akunmu"
          : "Catatan pribadi · dikoreksi Hana"
        : "Login untuk mulai menulis";
      nb.classList.toggle("hidden", !getAuth());
      del.classList.add("hidden");
    } else if (view === "edit") {
      ht.innerHTML =
        (cur && cur.id ? "Edit Catatan" : "Catatan Baru") +
        " <span>文法</span>";
      hs.textContent = "Khusus bunpou · dikoreksi Hana";
      nb.classList.add("hidden");
      del.classList.toggle("hidden", !paperHasContent(pg));
    } else if (view === "key") {
      ht.innerHTML = "Pengaturan API <span>🔑</span>";
      hs.textContent = isAdmin()
        ? "Khusus akun Alfian"
        : "Opsional · key pribadi";
      nb.classList.add("hidden");
      del.classList.add("hidden");
    } else {
      ht.innerHTML = "Buku Bunpou <span>文法</span>";
      hs.textContent = "";
      nb.classList.add("hidden");
      del.classList.add("hidden");
    }
    const mb = $("bnMin");
    if (mb) mb.classList.toggle("hidden", view !== "edit");
  }
  function renderBar() {
    const bar = $("bnActions");
    if (!bar) return;
    const mb = $("bnMin");
    if (mb) mb.disabled = view === "edit" && (busy || st.checking);
    if (view !== "edit") {
      bar.innerHTML = "";
      bar.classList.add("hidden");
      return;
    }
    bar.classList.remove("hidden");
    bar.innerHTML =
      '<button type="button" class="bn-btn ghost" data-act="save"><i class="fa-regular fa-floppy-disk"></i> Simpan</button>' +
      '<button type="button" class="bn-btn" data-act="saveCheck"><i class="fa-solid fa-wand-magic-sparkles"></i> Periksa</button>';
    bar
      .querySelectorAll(".bn-btn")
      .forEach((b) => (b.disabled = busy || st.checking));
  }
  function showList() {
    abortFlip();
    clearDraft();
    closeLight();
    view = "list";
    cur = null;
    dirty = false;
    pg = 0;
    resetHist();
    showOnly("bnListV");
    if (page) page.classList.remove("bn-fmt-on");
    renderShelf();
    renderHead();
    renderBar();
    page.scrollTop = 0;
  }
  function showEdit() {
    view = "edit";
    showOnly("bnEditV");
    renderHead();
    renderPaper();
    renderBar();
    page.scrollTop = 0;
  }
  function startNew() {
    if (!getAuth()) {
      showList();
      return;
    }
    clearDraft();
    cur = {
      id: null,
      title: "",
      body: "",
      createdAt: 0,
      sections: [{ text: "", review: null }],
    };
    pg = 0;
    dirty = false;
    st.err = "";
    st.checking = false;
    st.idx = -1;
    st.needKey = false;
    resetHist();
    showEdit();
    try {
      const ed = edEl();
      if (ed) focusEd(ed);
    } catch (_) {}
  }
  function openNote(id) {
    const n = notes.find((x) => x.id === id);
    if (!n) return;
    cur = cloneNote(n);
    pg = 0;
    dirty = false;
    st.err = "";
    st.checking = false;
    st.idx = -1;
    st.needKey = false;
    resetHist();
    showEdit();
  }

  /* ---------- kertas: satu kertas = tulisan + koreksi Hana, tinggi tetap sepanjang layar ---------- */
  const canAdd = () =>
    !!(
      cur &&
      !page.classList.contains("bn-preview") &&
      cur.sections.length < MAX_PAGES &&
      String((cur.sections[cur.sections.length - 1] || {}).text || "").trim()
    );
  const canNext = () => !!(cur && (pg < cur.sections.length - 1 || canAdd()));
  function renderPaper() {
    renderPage();
  }
  function renderPage() {
    if (!cur) return;
    const n = cur.sections.length;
    if (pg > n - 1) pg = n - 1;
    if (pg < 0) pg = 0;
    const live = $("bnLive");
    if (!live) return;
    live.style.transition = "";
    live.style.transform = "";
    live.innerHTML = pageHTML(pg, !page.classList.contains("bn-preview"));
    renderNote();
    live.querySelectorAll("input.bn-sub").forEach(pasJudul);
    autosizeAll();
    updateCount();
    renderPager();
    updateFmt();
    updateQt();
    syncDel();
  }
  /* v2.8: tombol kecil di pojok kiri bawah kertas; ketuk = buka card alat tulis */
  const QT_HTML =
    '<button type="button" class="bn-qt" data-act="tools" aria-label="Buka alat tulis" title="Alat tulis"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5.7c3.6-.3 6.5 2.5 6.4 6.1-.1 3.7-3 6.6-6.5 6.5-3.5-.1-6.3-3-6.2-6.4.1-3.4 2.6-6.3 6.3-6.2z"/><path d="M12 9.6c1.3-.1 2.4 1 2.4 2.3 0 1.3-1.1 2.4-2.4 2.4-1.3 0-2.4-1.1-2.3-2.4.1-1.3 1-2.3 2.3-2.3z"/><path stroke-width="2.4" d="M19.3 11.6L22.5 11.5M16.8 17.5L18.7 19.7M12.4 19.3L12.5 22.2M6.5 16.8L4.1 18.9M4.7 12.4L1.8 12.5M7.2 6.5L5.3 4.3M11.6 4.7L11.5 1.5M17.5 7.2L19.7 5.3"/></svg></button>';
  /* isi satu kertas. live=true: bisa diketik. live=false: salinan statis (untuk animasi balik halaman) */
  function pageHTML(i, live) {
    const s = cur.sections[i];
    if (!s) return '<div class="bn-paper"></div>';
    const ph = i === 0 ? PH_FIRST : PH_NEXT;
    const editable = live && !(s.review && !s.editing);
    const judul = secTitle(cur, i);
    let h = '<div class="bn-paper"><div class="bn-psc">';
    h +=
      '<div class="bn-date"><i class="fa-regular fa-calendar"></i><span>' +
      esc(fmtLong(cur.createdAt)) +
      '</span><button type="button" class="bn-help" data-act="help" aria-label="Petunjuk dari Hana">' +
      '<svg viewBox="0 0 26 30" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path class="bl" d="M13 3.4c-4.6 0-7.9 3.2-7.9 7.3 0 2.5 1.2 4.1 2.7 5.6 1 1 1.5 1.9 1.5 3.4h7.4c0-1.5.5-2.4 1.5-3.4 1.5-1.5 2.7-3.1 2.7-5.6 0-4.1-3.3-7.3-7.9-7.3z"/>' +
      '<path d="M10.1 22.6h5.8M10.9 26h4.2"/><path d="M10.4 11.2c.2-1.4 1.1-2.3 2.6-2.5" opacity=".65"/>' +
      '<path d="M2.4 8.2l2 1M23.6 8.2l-2 1M13 .7v1.4"/></svg></button></div>';
    if (i === 0) {
      h += live
        ? '<input id="bnTitle" class="bn-title" maxlength="60" autocomplete="off" placeholder="Judul (mis. Partikel を dan で)" aria-label="Judul catatan" value="' +
          esc(cur.title || "") +
          '">'
        : '<div class="bn-title">' +
          (cur.title
            ? esc(cur.title)
            : '<span class="ph">Judul (mis. Partikel を dan で)</span>') +
          "</div>";
    } else {
      h +=
        '<div class="bn-title cont">' +
        (live
          ? '<input class="bn-cont-t bn-sub" maxlength="60" autocomplete="off" aria-label="Judul kertas ini" placeholder="Tanpa judul" data-s="' +
            i +
            '" value="' +
            esc(judul) +
            '">'
          : '<span class="bn-cont-t">' +
            esc(judul || "Tanpa judul") +
            "</span>") +
        '<span class="bn-cont-tag' +
        (s.title ? " hidden" : "") +
        '">~ lanjutan ~</span></div>';
    }
    if (s.review && (!s.editing || !live)) {
      const mk = markedHTML(s.text, s.review.kesalahan, i);
      h +=
        '<div class="bn-text"' +
        (live ? ' data-act="editSec" data-s="' + i + '"' : "") +
        ">" +
        richHTML(s, mk, false, i) +
        '</div><div class="bn-gap"></div>' +
        hanaTextHTML(s, i, mk) +
        (live
          ? '<div class="bn-more" contenteditable="plaintext-only" spellcheck="false" data-s="' +
            i +
            '" data-ph="Tulis lagi di sini…">' +
            esc(s.more || "") +
            "</div>"
          : s.more
          ? '<div class="bn-text">' + esc(s.more) + "</div>"
          : "");
    } else if (live) {
      const empty = !String(s.text || "").trim() && !(s.imgs || []).length;
      h +=
        '<div class="bn-body' +
        (empty ? " empty" : "") +
        '" data-s="' +
        i +
        '" data-ph="' +
        esc(ph) +
        '" contenteditable="' +
        (st.checking ? "false" : "true") +
        '" role="textbox" aria-multiline="true" aria-label="Isi catatan" spellcheck="false">' +
        richHTML(s, null, true, i) +
        "</div>" +
        (s.review
          ? '<div class="bn-gap"></div>' +
            hanaTextHTML(s, i, markedHTML(s.text, s.review.kesalahan, i)) +
            '<div class="bn-more" contenteditable="plaintext-only" spellcheck="false" data-s="' +
            i +
            '" data-ph="Tulis lagi di sini…">' +
            esc(s.more || "") +
            "</div>"
          : "");
    } else {
      h +=
        '<div class="bn-text">' +
        (String(s.text).trim()
          ? richHTML(s, null, false, i)
          : '<span class="ph">' + esc(ph) + "</span>") +
        "</div>";
    }
    h +=
      "</div>" +
      (live ? '<div class="bn-count" id="bnCount"></div>' : "") +
      (editable ? QT_HTML : "") +
      "</div>";
    return h;
  }
  /* lebar kolom judul = selebar tulisannya, supaya "~ lanjutan ~" menempel */
  function pasJudul(t) {
    const g = document.createElement("canvas").getContext("2d"),
      c = getComputedStyle(t);
    g.font = c.fontWeight + " " + c.fontSize + " " + c.fontFamily;
    const teks = t.value || t.placeholder;
    const jarak = parseFloat(c.letterSpacing) || 0;
    t.style.width =
      Math.ceil(g.measureText(teks).width + jarak * teks.length + 4) + "px";
  }
  function renderNote() {
    const el = $("bnNote");
    if (!el) return;
    let h = "";
    if (st.err) h += '<div class="bn-notice err">⚠️ ' + esc(st.err) + "</div>";
    if (st.needKey && !isAdmin()) h += waitKeyHTML();
    el.innerHTML = h;
  }
  function renderPager() {
    const el = $("bnPager");
    if (!el || !cur) return;
    const n = cur.sections.length,
      add = canAdd() && pg === n - 1;
    let d = "";
    if (n <= 9) {
      for (let i = 0; i < n; i++)
        d += "<i" + (i === pg ? ' class="on"' : "") + "></i>";
      if (add) d += '<i class="plus"></i>';
    }
    const lab = add
      ? "Kertas " + (pg + 1) + " · geser ke kiri untuk kertas baru"
      : "Kertas " + (pg + 1) + " dari " + n;
    el.innerHTML =
      '<div class="bn-dots">' +
      d +
      '</div><div class="bn-plab">' +
      esc(lab) +
      "</div>";
  }
  /* petunjuk kecil (ikon bohlam di kertas) -> modal */
  function showHint() {
    const c = $("bnConfirm");
    if (!c) return;
    c.innerHTML =
      '<div class="bn-cbox"><div class="e">🪄</div><h3>Hana siap mengoreksi</h3>' +
      '<p style="margin-bottom:12px">Tulis dulu di kertas, lalu tekan Periksa. Hana menandai bagian yang salah dengan stabilo langsung di kertasmu. Kertas penuh? Tulisan otomatis lanjut ke kertas berikutnya, atau geser kertas ke kiri untuk kertas baru dan ke kanan untuk kembali. Blok tulisan untuk membuka editor: tebal, miring, coret, warna, atau sisipkan gambar di bawahnya (gambar tidak dibaca Hana). Gambar dan coretan otomatis terkunci: ketuk sekali untuk mengaturnya, ketuk di luar untuk mengunci lagi. Di pojok kiri bawah kertas ada Undo, Redo, dan Tab.</p>' +
      '<div class="tags"><span>Partikel</span><span>Bentuk kata</span><span>Urutan kata</span><span>Terjemahan</span><span>Penjelasan aturan</span></div>' +
      '<button type="button" class="bn-btn" data-c="no" style="width:100%;min-height:46px">Mengerti</button></div>';
    c.classList.add("open");
    c.onclick = (e) => {
      const b = e.target.closest("[data-c]");
      if ((b && b.dataset.c === "no") || e.target === c) closeConfirm();
    };
  }
  /* modal "Hana sedang mengoreksi tulisanmu…" */
  function thinkShow(sub) {
    const t = $("bnThink");
    if (!t) return;
    t.innerHTML =
      '<div class="bn-tbox bn-hx">' +
      '<svg class="bn-hx-art" viewBox="0 0 200 120" aria-hidden="true">' +
      '<path class="kertas" d="M30 10h140l-3 102H33z"/>' +
      '<path class="garis" d="M45 42h110M45 66h110M45 90h110"/>' +
      '<text x="52" y="38">ぶんぽう を</text><text x="52" y="62">べんきょう する</text>' +
      '<path class="merah m1" pathLength="1" d="M48 20C90 12 148 18 146 32S60 52 46 38 52 20 70 18"/>' +
      '<path class="merah m2" pathLength="1" d="M52 70q12-6 24 0t24 0 24 0 24 0"/>' +
      '<path class="merah m3" pathLength="1" d="M118 92l12 12 28-30"/></svg>' +
      "<h3>Hana sedang mengoreksi tulisanmu…</h3>" +
      '<p><span id="bnThinkPg">' +
      esc(sub || "Mohon tunggu sebentar ya") +
      '</span><b id="bnThinkSec" style="margin-left:6px"></b></p><div class="bn-hx-bar"><span></span></div>' +
      '<button type="button" class="bn-hx-stop"><i class="fa-solid fa-circle-xmark"></i> Batalkan</button></div>';
    t.querySelector(".bn-hx-stop").onclick = () => {
      if (batal) batal.abort();
    };
    t.classList.add("open");
  }
  function thinkSub(txt) {
    const e = $("bnThinkPg");
    if (e) e.textContent = txt;
  }
  function thinkHide() {
    const t = $("bnThink");
    if (t) {
      t.classList.remove("open");
      t.innerHTML = "";
    }
  }
  function waitKeyHTML() {
    return '<div class="bn-notice">🌙 Hana belum siap memeriksa karena API key belum dipasang atau perlu diperbarui. Minta Alfian memasangnya dulu (atau pasang key pribadimu lewat tombol Key Pribadi di daftar buku), lalu tekan Coba Lagi. Catatanmu sudah aman tersimpan.<div style="text-align:center;margin-top:10px"><button type="button" class="bn-btn small" data-act="recheck"><i class="fa-solid fa-rotate"></i> Coba Lagi</button></div></div>';
  }
  const VTAG = {
    benar: ["ok", "✓ BENAR"],
    sebagian: ["part", "HAMPIR BENAR"],
    salah: ["bad", "✗ SALAH"],
    bukan_bunpou: ["none", "BUKAN BUNPOU"],
  };
  /* koreksi Hana ditulis sebagai teks biasa di baris-baris kertas, seperti guru menulis di buku */
  function hanaTextHTML(s, i, mk) {
    const r = s.review;
    const vt = VTAG[r.verdict] || VTAG.sebagian;
    const msg =
      r.verdict === "benar"
        ? r.apresiasi ||
          r.ringkasan ||
          "Catatanmu rapi dan tepat. Pertahankan ya! 🌸"
        : r.ringkasan || "";
    let h = '<div class="bn-hn">';
    h += '<div class="bn-hn-h"><b>🖍️ Koreksi Hana</b></div>';
    h +=
      '<div class="bn-hn-v"><span class="bn-tag ' +
      vt[0] +
      '">' +
      vt[1] +
      "</span>" +
      esc(msg) +
      "</div>";
    r.kesalahan.forEach((k, j) => {
      h += '<div class="bn-hn-i" data-s="' + i + '" data-i="' + j + '">';
      h +=
        '<div class="bn-hn-w"><span class="n">' +
        (j + 1) +
        ".</span>" +
        (k.kutipan ? "<s>" + esc(k.kutipan) + "</s>" : "") +
        '<span class="bn-tag bad">✗ SALAH</span></div>';
      if (k.perbaikan)
        h +=
          '<div class="bn-hn-f"><mark class="bn-yl">' +
          esc(k.perbaikan) +
          '</mark><span class="bn-tag ok">✓ BENAR</span></div>';
      h +=
        '<div class="bn-hn-c"><span class="lbl">💬 Catatan Hana (' +
        esc(JENIS[k.jenis] || "Lainnya") +
        "):</span> " +
        esc(k.alasan) +
        (mk.loc[j] ? "" : " <em>(tidak bisa ditandai di teks)</em>") +
        "</div>";
      h += "</div>";
    });
    if (r.saran.length) {
      h +=
        '<div class="bn-hn-c nopad"><span class="lbl">💡 Saran Hana:</span></div>';
      r.saran.forEach((x) => {
        h += '<div class="bn-hn-c">• ' + esc(x) + "</div>";
      });
    }
    return h + "</div>";
  }

  /* ---------- balik kertas: geser kiri/kanan ---------- */
  function onPD(e) {
    if (flip || st.checking || !cur || view !== "edit") return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    gest = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      mode: "",
      dir: "",
      flipping: false,
      samples: [[e.clientX, Date.now()]],
      mouse: e.pointerType === "mouse",
      onTa: !!(
        e.target.closest &&
        e.target.closest(
          'textarea,input,[contenteditable="true"],[contenteditable="plaintext-only"]'
        )
      ),
    };
  }
  function onPM(e) {
    const g = gest;
    if (!g || e.pointerId !== g.id) return;
    const dx = e.clientX - g.x,
      dy = e.clientY - g.y;
    if (!g.mode) {
      if (Math.abs(dx) < 9 && Math.abs(dy) < 9) return;
      if (Math.abs(dx) > Math.abs(dy) * 1.25 && !(g.mouse && g.onTa)) {
        g.mode = "h";
        try {
          $("bnStage").setPointerCapture(e.pointerId);
        } catch (_) {}
        noClickUntil = Date.now() + 400;
        g.dir = dx < 0 ? "next" : "prev";
        g.flipping = beginFlip(g.dir);
      } else {
        gest = null;
        return;
      }
    }
    g.samples.push([e.clientX, Date.now()]);
    if (g.samples.length > 6) g.samples.shift();
    if (flip && g.flipping) {
      const W = Math.max(200, $("bnStage").clientWidth * 0.85);
      const p = flip.dir === "next" ? -dx / W : 1 - dx / W;
      setP(Math.min(1, Math.max(0, p)));
    } else {
      /* tidak bisa pindah (kertas pertama / kertas terakhir masih kosong): efek karet */
      const lv = $("bnLive");
      if (lv) {
        lv.style.transition = "none";
        lv.style.transform =
          "translateX(" + Math.max(-34, Math.min(34, dx * 0.25)) + "px)";
      }
    }
  }
  function releaseGest(e, cancel) {
    const g = gest;
    if (!g || e.pointerId !== g.id) return;
    gest = null;
    try {
      $("bnStage").releasePointerCapture(e.pointerId);
    } catch (_) {}
    if (g.mode !== "h") return;
    const dx = e.clientX - g.x;
    let v = 0;
    if (g.samples.length > 1) {
      const a = g.samples[0],
        b = g.samples[g.samples.length - 1],
        dt = b[1] - a[1];
      if (dt > 0) v = (b[0] - a[0]) / dt;
    }
    if (flip && g.flipping) {
      const toward = flip.dir === "next" ? flip.p : 1 - flip.p;
      const vt = flip.dir === "next" ? -v : v;
      endFlip(!cancel && (vt > 0.45 || (toward > 0.33 && vt > -0.25)));
    } else {
      const lv = $("bnLive");
      if (lv) {
        lv.style.transition = "transform .28s cubic-bezier(.2,.9,.3,1)";
        lv.style.transform = "";
      }
      if (!cancel && g.dir === "next" && dx < -40 && !canNext())
        toast("Tulis dulu di kertas ini, baru bisa ke kertas baru 🌸");
    }
  }
  const onPU = (e) => releaseGest(e, false);
  const onPC = (e) => releaseGest(e, true);

  function beginFlip(dir) {
    if (flip || !cur) return false;
    const stage = $("bnStage"),
      live = $("bnLive");
    if (!stage || !live) return false;
    let created = false;
    if (dir === "prev" && pg <= 0) return false;
    if (dir === "next" && pg >= cur.sections.length - 1) {
      if (!canAdd()) return false;
      cur.sections.push({ text: "", review: null });
      created = true;
    }
    const from = pg,
      to = dir === "next" ? pg + 1 : pg - 1;
    const sc0 = live.querySelector(".bn-psc"),
      top0 = sc0 ? sc0.scrollTop : 0;
    try {
      const ae = document.activeElement;
      if (ae && ae.blur && page.contains(ae)) ae.blur();
    } catch (_) {}
    const lead = dir === "next" ? from : to,
      base = dir === "next" ? to : from;
    const leaf = document.createElement("div");
    leaf.className = "bn-leaf";
    const cast = document.createElement("div");
    cast.className = "bn-cast";
    leaf.innerHTML =
      '<div class="face front">' +
      pageHTML(lead, false) +
      '<i class="sh"></i></div><div class="face back"><div class="bn-paper bn-back"></div><i class="sh"></i></div>';
    live.style.transition = "";
    live.style.transform = "";
    live.innerHTML = pageHTML(base, false);
    stage.appendChild(cast);
    stage.appendChild(leaf);
    if (dir === "next") {
      const p = leaf.querySelector(".front .bn-psc");
      if (p) p.scrollTop = top0;
    } else {
      const p = live.querySelector(".bn-psc");
      if (p) p.scrollTop = top0;
    }
    flip = {
      dir: dir,
      from: from,
      to: to,
      created: created,
      leaf: leaf,
      cast: cast,
      fsh: leaf.querySelector(".front .sh"),
      bsh: leaf.querySelector(".back .sh"),
      p: dir === "next" ? 0 : 1,
      settling: false,
      done: false,
      tm: 0,
      focus: false,
    };
    setP(flip.p);
    return true;
  }
  /* p = 0 (kertas rata) … 1 (kertas terbalik penuh ke kiri) */
  function setP(p) {
    const f = flip;
    if (!f) return;
    f.p = p;
    const a = 180 * p;
    f.leaf.style.transform = "rotateY(" + -a + "deg)";
    f.fsh.style.opacity = a < 90 ? String((a / 90) * 0.5) : "0";
    f.bsh.style.opacity = a > 90 ? String((1 - (a - 90) / 90) * 0.45) : "0";
    f.cast.style.opacity = String(Math.sin(Math.PI * p) * 0.5);
  }
  function endFlip(commit) {
    const f = flip;
    if (!f || f.settling) return;
    f.settling = true;
    const target = commit
      ? f.dir === "next"
        ? 1
        : 0
      : f.dir === "next"
      ? 0
      : 1;
    const ms = Math.round(FLIP_MS * (0.55 + 0.45 * Math.abs(target - f.p)));
    const tr = " " + ms + "ms cubic-bezier(.32,.62,.24,1)";
    f.leaf.style.transition = "transform" + tr;
    [f.fsh, f.bsh, f.cast].forEach((x) => {
      x.style.transition = "opacity" + tr;
    });
    void f.leaf.offsetWidth;
    setP(target);
    const fin = () => {
      if (f.done) return;
      f.done = true;
      clearTimeout(f.tm);
      if (flip !== f) return;
      try {
        f.leaf.remove();
        f.cast.remove();
      } catch (_) {}
      flip = null;
      if (commit) pg = f.to;
      else if (f.created) cur.sections.pop();
      renderPage();
      /* kertas baru (digeser / otomatis karena penuh): kursor langsung di akhir tulisan */
      if (commit && (f.created || f.focus)) {
        try {
          const ed = edEl();
          if (ed) {
            focusEd(ed);
          }
        } catch (_) {}
      }
    };
    f.leaf.addEventListener("transitionend", (ev) => {
      if (ev.target === f.leaf && ev.propertyName === "transform") fin();
    });
    f.tm = setTimeout(fin, ms + 140);
  }
  function abortFlip() {
    const f = flip;
    if (!f) return;
    clearTimeout(f.tm);
    f.done = true;
    try {
      f.leaf.remove();
      f.cast.remove();
    } catch (_) {}
    if (f.created && cur && cur.sections.length > 1) cur.sections.pop();
    flip = null;
  }

  /* ---------- simpan, periksa, hapus ---------- */
  /* check=false -> Simpan: hanya menyimpan + toast. check=true -> Periksa: simpan lalu Hana mengoreksi. skipWarn=true -> lewati peringatan "sepertinya bukan bunpou" (dipakai setelah user menekan Lanjutkan). */
  async function saveCurrent(check, skipWarn) {
    if (busy || st.checking || flip || !cur) return;
    const a = getAuth();
    if (!a) {
      toast("Login dulu ya 🌸");
      return;
    }
    const title = String(cur.title || "").trim();
    const saved = [];
    const curBlank = !String((cur.sections[pg] || {}).text || "").trim();
    let np = 0;
    cur.sections.forEach((s, i) => {
      if (!merged(s).trim()) return;
      /* koreksi lama tetap disimpan sampai ada hasil periksa baru */
      const kosong = !String(s.text).trim(),
        text = kosong ? merged(s) : s.text;
      const review = s.review || null,
        at = s.reviewedAt || 0;
      saved.push({
        title: s.title || "",
        text: text,
        more: kosong ? "" : s.more || "",
        stale: !!s.stale,
        review: review,
        reviewedAt: at,
        fmt: cleanFmt(s.fmt, text.length),
        imgs: cleanImgs(s.imgs, text.length),
      });
      if (i <= pg) np = saved.length - 1;
    });
    if (!saved.length) {
      toast(
        title
          ? "Isi catatannya masih kosong. Tulis di kertas, di bawah judul 🌸"
          : "Tulis dulu catatan bunpou-mu 🌸"
      );
      try {
        const ed = edEl();
        if (ed) ed.focus();
      } catch (_) {}
      return;
    }
    /* Periksa pada tulisan tanpa huruf Jepang: tanya dulu, supaya kuota Hana tidak terbuang */
    if (check && !skipWarn) {
      const need = saved.filter(perlu);
      if (need.length && !need.some((s) => looksBunpou(merged(s)))) {
        askNotBunpou(
          () => saveCurrent(true, true),
          () => saveCurrent(false)
        );
        return;
      }
    }
    busy = true;
    renderBar();
    const now = Date.now();
    const id = cur.id || newId();
    const body = joinBody(saved.map((s) => ({ text: merged(s) })));
    const n = {
      id: id,
      title: title || autoTitle(body),
      body: body,
      createdAt: cur.createdAt || now,
      updatedAt: now,
      sections: saved,
    };
    try {
      await fb(notePath(a.key, id), "PUT", dbNote(n));
    } catch (_) {
      busy = false;
      renderBar();
      toast("Gagal menyimpan. Cek koneksi internetmu.");
      return;
    }
    cur = cloneNote(n);
    resetHist();
    if (curBlank) {
      cur.sections.push({ text: "", review: null });
      pg = cur.sections.length - 1;
    } else pg = Math.max(0, Math.min(np, cur.sections.length - 1));
    upsert(n);
    loadedFor = a.key;
    dirty = false;
    busy = false;
    st.err = "";
    st.needKey = false;
    clearDraft();
    renderHead();
    const need = cur.sections.some((s) => merged(s).trim() && perlu(s));
    if (check) {
      if (need) {
        await runReviews();
      } else {
        toast("Semua tulisanmu sudah diperiksa Hana ✓");
        renderPage();
        renderBar();
      }
    } else {
      toast("Catatan berhasil disimpan ✓");
      renderPage();
      renderBar();
    }
  }
  async function runReviews() {
    if (!cur || !cur.id || st.checking) return;
    const a = getAuth();
    if (!a) return;
    const target = cur;
    const todo = [];
    target.sections.forEach((s, i) => {
      if (merged(s).trim() && perlu(s)) todo.push(i);
    });
    if (!todo.length) {
      renderPage();
      renderBar();
      return;
    }
    st.checking = true;
    st.err = "";
    st.needKey = false;
    renderPage();
    renderBar();
    batal = new AbortController();
    const sig = batal.signal;
    thinkShow(
      todo.length > 1
        ? "Kertas 1 dari " + todo.length
        : "Hana membaca catatanmu dengan teliti"
    );
    let keyProblem = null;
    if (JEDA_MS) {
      const teks = $("bnThinkPg").textContent,
        box = $("bnThink").querySelector(".bn-hx");
      box.classList.add("jeda");
      box.style.setProperty("--jeda", JEDA_MS + "ms");
      for (let d = Math.ceil(JEDA_MS / 1000); d > 0 && !sig.aborted; d--) {
        thinkSub("Dikirim dalam " + d + "… masih bisa batal tanpa pakai kuota");
        await Promise.race([
          sleep(1000),
          new Promise((r) => sig.addEventListener("abort", r, { once: true })),
        ]);
      }
      box.classList.remove("jeda");
      thinkSub(teks);
    }
    const t0 = Date.now();
    clearInterval(tickT);
    tickT = setInterval(() => {
      const e = $("bnThinkSec");
      if (e) e.textContent = Math.round((Date.now() - t0) / 1000) + " dtk";
    }, 1000);
    for (let k = 0; k < todo.length; k++) {
      const i = todo[k];
      if (todo.length > 1)
        thinkSub("Kertas " + (k + 1) + " dari " + todo.length);
      const s = target.sections[i];
      if (sig.aborted) break;
      try {
        const r = await askHana({
          title: secTitle(target, i),
          body: merged(s),
        });
        if (sig.aborted) break;
        if (String(s.more || "").trim()) {
          s.text = merged(s);
          s.more = "";
        }
        s.stale = false;
        s.review = r;
        s.reviewedAt = Date.now();
        s.editing = false;
        delete s.orig;
        fb(notePath(a.key, target.id), "PATCH", {
          sections: dbSections(target),
          body: joinBody(target.sections.map((x) => ({ text: merged(x) }))),
          updatedAt: Date.now(),
        }).catch(() => {
          if (isOpen()) toast("Hasil periksa gagal disimpan ke akun");
        });
      } catch (e) {
        if (e && e.code === "CANCEL") break;
        if (e && (e.code === "NOKEY" || e.code === "BADKEY")) {
          keyProblem = e;
        } else st.err = (e && e.message) || "Gagal memeriksa catatan.";
        break;
      }
    }
    clearInterval(tickT);
    st.checking = false;
    st.idx = -1;
    thinkHide();
    batal = null;
    if (sig.aborted) toast("Pemeriksaan dibatalkan");
    upsert(target);
    if (keyProblem) {
      if (isAdmin()) {
        keyNote =
          keyProblem.code === "BADKEY"
            ? keyProblem.message
            : "API key belum dipasang. Pasang dulu, lalu Hana langsung memeriksa catatanmu.";
        if (cur === target && isOpen()) {
          openKeyView("edit");
          return;
        }
      } else {
        st.needKey = true;
        st.err =
          keyProblem.code === "BADKEY"
            ? getMyKey()
              ? "Key pribadimu bermasalah. Buka Key Pribadi di daftar buku untuk memperbaikinya, atau hapus supaya memakai key bersama."
              : "API key Hana bermasalah. Minta Alfian memperbarui key-nya."
            : "";
      }
    }
    if (cur === target && view === "edit") {
      renderPage();
      renderBar();
    }
  }
  /* ---------- v2.8: HAPUS KERTAS (robek satu kertas) & HAPUS BUKU (tombol di sampul) ---------- */
  /* penanda tak terlihat di akhir judul (jenis kertas, ditulis catatan-bunpou-ui.js) */
  const PAPER_MARK = "\u2064";
  const TEAR_MS = 1200; /* lama animasi kertas diremuk & dibuang */
  let tearing = false;
  /* kertas ke-i "ada isinya" kalau punya judul, tulisan, tulisan lanjutan, atau gambar */
  function paperHasContent(i) {
    const s = cur && cur.sections[i];
    if (!s) return false;
    if (
      String(s.text || "").trim() ||
      String(s.more || "").trim() ||
      (s.imgs || []).length
    )
      return true;
    return i === 0
      ? !!String(cur.title || "")
          .split(PAPER_MARK)
          .join("")
          .trim()
      : !!String(s.title || "").trim();
  }
  /* ada kertas LAIN (selain ke-i) yang berisi? */
  const hasOtherPaper = (i) =>
    !!cur &&
    cur.sections.some(
      (s, j) => j !== i && (merged(s).trim() || (s.imgs || []).length)
    );
  /* tombol hapus hanya tampil di kertas yang sudah ada judul / isinya. Kertas kosong: hanya tombol minimize */
  function syncDel() {
    const d = $("bnDel");
    if (!d) return;
    d.classList.toggle("hidden", !(view === "edit" && paperHasContent(pg)));
  }
  /* buang kertas ke-i dari model. Kalau kertas pertama (pemilik judul) yang dibuang, judul diteruskan ke kertas berikutnya */
  function dropSection(n, i) {
    if (i === 0 && n.sections.length > 1) {
      const old = String(n.title || "");
      const mk = old.split(PAPER_MARK).length - 1;
      const next = n.sections[1];
      n.title =
        (String(next.title || "").trim() || old.split(PAPER_MARK).join("")) +
        PAPER_MARK.repeat(mk);
      next.title = "";
    }
    n.sections.splice(i, 1);
  }
  /* simpan catatan ke Firebase (cara & bentuk data sama persis dengan tombol Simpan) */
  async function saveNoteRemote(key, nc) {
    const now = Date.now();
    const sv = toSaved(cloneNote(nc));
    const secs = sv.sections.map((s) =>
      Object.assign({}, s, {
        fmt: cleanFmt(s.fmt, String(s.text).length),
        imgs: cleanImgs(s.imgs, String(s.text).length),
      })
    );
    const body = joinBody(secs.map((s) => ({ text: merged(s) })));
    const title = String(nc.title || "").trim();
    const n = {
      id: nc.id,
      title: title || autoTitle(body),
      body: body,
      createdAt: nc.createdAt || now,
      updatedAt: now,
      sections: secs,
    };
    await fb(notePath(key, nc.id), "PUT", dbNote(n));
    return n;
  }
  /* tombol hapus di header: hapus HANYA kertas yang sedang dibuka */
  function askTearPaper() {
    if (!cur || view !== "edit" || tearing) return;
    if (busy || st.checking || flip) {
      toast("Tunggu sebentar, Hana masih bekerja 🌸");
      return;
    }
    if (!paperHasContent(pg)) return;
    const last = !hasOtherPaper(pg);
    const judul =
      String(cur.title || "")
        .split(PAPER_MARK)
        .join("")
        .trim() || "tanpa judul";
    ask(
      "📄",
      "Hapus kertas ini?",
      last
        ? cur.id
          ? "Ini kertas terakhir di catatan “" +
            judul +
            "”, jadi seluruh catatan beserta hasil koreksinya ikut dihapus permanen."
          : "Semua tulisan di kertas ini akan dibuang dan tidak bisa dikembalikan."
        : "Kertas " +
            (pg + 1) +
            " akan dirobek dan dihapus permanen beserta hasil koreksinya. Kertas lain di catatan ini tidak ikut terhapus.",
      "Ya, Hapus",
      doTearPaper,
      "Batal",
      true
    );
  }
  async function doTearPaper() {
    if (!cur || view !== "edit" || tearing || busy || st.checking || flip)
      return;
    const a = getAuth();
    if (!a) {
      toast("Login dulu ya 🌸");
      return;
    }
    const ref = cur,
      i = pg;
    if (!ref.sections[i]) return;
    const saved = !!ref.id,
      id = ref.id,
      last = !hasOtherPaper(i);
    let n = null;
    /* 1) catatan yang sudah tersimpan: hapus di Firebase DULU. Kalau gagal, tidak ada yang berubah */
    if (saved) {
      busy = true;
      renderBar();
      try {
        if (last) await fb(notePath(a.key, id), "DELETE");
        else {
          const nc = cloneNote(ref);
          dropSection(nc, i);
          n = await saveNoteRemote(a.key, nc);
        }
      } catch (_) {
        busy = false;
        renderBar();
        toast("Gagal menghapus kertas. Cek koneksi internetmu.");
        return;
      }
      busy = false;
      if (last) notes = notes.filter((x) => x.id !== id);
      else upsert(n);
      clearDraft();
      /* kalau user sempat keluar dari catatan ini selama menunggu, datanya sudah beres: tidak perlu animasi */
      if (cur !== ref || view !== "edit") {
        if (view === "list") renderShelf();
        renderHead();
        renderBar();
        return;
      }
    }
    /* 2) salinan kertas yang akan diremuk (dibuat SEBELUM isinya diganti) */
    const stage = $("bnStage"),
      live = $("bnLive"),
      lp = live ? live.querySelector(".bn-paper") : null;
    const calm = !!(
      window.matchMedia &&
      matchMedia("(prefers-reduced-motion: reduce)").matches
    );
    let ghost = null;
    if (stage && lp && !calm) {
      try {
        const ae = document.activeElement;
        if (ae && ae.blur && page.contains(ae)) ae.blur();
      } catch (_) {}
      ghost = document.createElement("div");
      ghost.className = "bn-tear";
      ghost.innerHTML = pageHTML(i, false);
      const gp = ghost.querySelector(".bn-paper");
      if (gp) {
        gp.style.height = lp.style.height;
        gp.insertAdjacentHTML("beforeend", '<i class="bn-wrinkle"></i>');
      }
      const sc0 = live.querySelector(".bn-psc");
      stage.appendChild(ghost);
      const sc1 = ghost.querySelector(".bn-psc");
      if (sc0 && sc1) sc1.scrollTop = sc0.scrollTop;
    }
    /* 3) ganti isi catatan di belakang kertas yang diremuk */
    if (last) {
      ref.title = "";
      ref.sections = [{ text: "", review: null }];
      pg = 0;
      dirty = false;
      if (!saved) clearDraft();
    } else {
      dropSection(ref, i);
      pg = Math.min(i, ref.sections.length - 1);
      if (saved) dirty = false;
      else {
        dirty = true;
        queueDraft();
      }
    }
    resetHist();
    renderPage();
    renderHead();
    renderBar();
    /* 4) animasi: kertas diremuk jadi bola, lalu dilempar ke kanan */
    const fin = () => {
      if (ghost) {
        try {
          ghost.remove();
        } catch (_) {}
      }
      if (page) page.classList.remove("bn-tearing");
      tearing = false;
      if (saved && last && view === "edit") {
        showList();
        toast("Kertas terakhir dihapus, catatan ikut dihapus");
      }
    };
    if (!(saved && last)) toast("Kertas dihapus");
    if (ghost) {
      tearing = true;
      page.classList.add("bn-tearing");
      const gp = ghost.querySelector(".bn-paper");
      void ghost.offsetWidth;
      if (gp) gp.classList.add("bn-crumple");
      setTimeout(fin, TEAR_MS);
    } else fin();
  }

  /* tombol hapus di sampul buku: hapus SELURUH buku beserta semua kertasnya */
  function askDeleteBook(id) {
    const n = notes.find((x) => x.id === id);
    if (!n) return;
    ask(
      "🗑️",
      "Hapus buku ini?",
      "Buku “" +
        String(n.title || "tanpa judul")
          .split(PAPER_MARK)
          .join("") +
        "” beserta semua kertas dan hasil koreksinya akan dihapus permanen dari akunmu.",
      "Ya, Hapus",
      () => doDeleteBook(id),
      "Batal",
      true
    );
  }
  async function doDeleteBook(id) {
    const a = getAuth();
    if (!a) return;
    try {
      await fb(notePath(a.key, id), "DELETE");
    } catch (_) {
      toast("Gagal menghapus. Cek koneksi internetmu.");
      return;
    }
    /* kalau buku ini sedang jadi draf (minimize), drafnya ikut dibuang supaya tidak hidup lagi */
    const dr = getDraft();
    if (dr && dr.cur && dr.cur.id === id) clearDraft();
    const el = document.querySelector(
      '#bnShelf .bn-book[data-id="' +
        (window.CSS && CSS.escape ? CSS.escape(id) : id) +
        '"]'
    );
    const calm = !!(
      window.matchMedia &&
      matchMedia("(prefers-reduced-motion: reduce)").matches
    );
    const finish = () => {
      notes = notes.filter((x) => x.id !== id);
      if (view === "list") renderShelf();
      renderHead();
      toast("Buku dihapus");
    };
    if (el && !calm) {
      el.classList.add("bn-bk-out");
      setTimeout(finish, 420);
    } else finish();
  }

  /* ---------- halaman Pengaturan API Hana (khusus admin) ---------- */
  function openKeyView(from) {
    if (!getAuth()) return;
    keyFrom = from || "list";
    view = "key";
    showOnly("bnKeyV");
    renderHead();
    renderBar();
    renderKeyView();
    page.scrollTop = 0;
    syncKey().then(() => {
      if (view !== "key") return;
      const inp = $("bnKeyIn");
      if (!inp || !inp.value) renderKeyView();
    });
  }
  function renderMyKeyView() {
    const box = $("bnKeyV");
    if (!box) return;
    const has = !!getMyKey();
    box.innerHTML =
      '<div class="bn-kv">' +
      '<div class="bn-kv-hero"><div class="bn-kv-orb"><i class="fa-solid fa-key"></i></div>' +
      "<h3>Key Pribadi (opsional)</h3>" +
      "<p>Hana sudah bisa memeriksa catatanmu memakai key bersama. Kalau mau jatah koreksi sendiri, pasang API key dari akun Google-mu.</p>" +
      '<span class="bn-kv-st ' +
      (has ? "ok" : "neutral") +
      '"><i></i>' +
      (has ? "Memakai key pribadimu" : "Memakai key bersama") +
      "</span>" +
      "</div>" +
      '<ol class="bn-kv-steps">' +
      '<li><span class="n">1</span><div><b>Buka Google AI Studio</b><small><a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">aistudio.google.com/apikey</a></small></div></li>' +
      '<li><span class="n">2</span><div><b>Buat API key</b><small>Login pakai akun Google-mu, tekan “Create API key”, lalu salin hasilnya.</small></div></li>' +
      '<li><span class="n">3</span><div><b>Tempel di bawah</b><small>Tekan Simpan. Key ini hanya dipakai untuk akunmu.</small></div></li>' +
      "</ol>" +
      '<div class="bn-kv-card">' +
      '<label for="bnKeyIn">' +
      (has ? "GANTI KEY PRIBADI" : "KEY PRIBADI") +
      "</label>" +
      '<div class="bn-kv-in"><input id="bnKeyIn" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="' +
      (has ? "Tempel key baru untuk mengganti…" : "Tempel API key di sini…") +
      '">' +
      '<button type="button" data-act="eye" aria-label="Tampilkan key"><i class="fa-regular fa-eye"></i></button>' +
      '<button type="button" data-act="paste" aria-label="Tempel dari clipboard"><i class="fa-regular fa-clipboard"></i></button></div>' +
      '<button type="button" class="bn-btn" data-act="saveKey"><i class="fa-solid fa-floppy-disk"></i> Simpan Key Pribadi</button>' +
      (has
        ? '<button type="button" class="bn-linkbtn" data-act="delKey">Hapus key pribadi (pakai key bersama)</button>'
        : "") +
      "</div>" +
      '<p class="bn-kv-note">🔒 Key pribadi hanya disimpan di HP ini, tidak dikirim ke Firebase maupun GitHub. Kalau ganti HP atau menghapus data browser, pasang lagi.</p>' +
      "</div>";
  }
  function renderKeyView() {
    const box = $("bnKeyV");
    if (!box) return;
    if (!isAdmin()) {
      renderMyKeyView();
      return;
    }
    const has = !!getSharedKey();
    box.innerHTML =
      '<div class="bn-kv">' +
      '<div class="bn-kv-hero"><div class="bn-kv-orb"><i class="fa-solid fa-key"></i></div>' +
      "<h3>" +
      (has ? "API Key Hana" : "Pasang API Key Hana") +
      "</h3>" +
      "<p>Hana memeriksa catatan lewat Google Gemini. Pasang key sekali saja, lalu semua akun otomatis bisa memakai fitur koreksi.</p>" +
      '<span class="bn-kv-st ' +
      (has ? "ok" : "") +
      '"><i></i>' +
      (has ? "Key sudah terpasang" : "Key belum dipasang") +
      "</span>" +
      "</div>" +
      (keyNote
        ? '<div class="bn-notice err">⚠️ ' + esc(keyNote) + "</div>"
        : "") +
      '<ol class="bn-kv-steps">' +
      '<li><span class="n">1</span><div><b>Buka Google AI Studio</b><small><a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">aistudio.google.com/apikey</a></small></div></li>' +
      '<li><span class="n">2</span><div><b>Buat API key</b><small>Tekan “Create API key”, lalu salin hasilnya.</small></div></li>' +
      '<li><span class="n">3</span><div><b>Tempel di bawah</b><small>Tekan Simpan. Key dipakai semua akun.</small></div></li>' +
      "</ol>" +
      '<div class="bn-kv-card">' +
      '<label for="bnKeyIn">' +
      (has ? "GANTI API KEY" : "API KEY GEMINI") +
      "</label>" +
      '<div class="bn-kv-in"><input id="bnKeyIn" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="' +
      (has ? "Tempel key baru untuk mengganti…" : "Tempel API key di sini…") +
      '">' +
      '<button type="button" data-act="eye" aria-label="Tampilkan key"><i class="fa-regular fa-eye"></i></button>' +
      '<button type="button" data-act="paste" aria-label="Tempel dari clipboard"><i class="fa-regular fa-clipboard"></i></button></div>' +
      '<button type="button" class="bn-btn" data-act="saveKey"><i class="fa-solid fa-floppy-disk"></i> Simpan Key</button>' +
      (has
        ? '<button type="button" class="bn-linkbtn" data-act="delKey">Hapus key untuk semua akun</button>'
        : "") +
      "</div>" +
      '<p class="bn-kv-note">🔒 Halaman ini hanya muncul untuk akun Alfian. Key disimpan di Firebase, tidak ditulis di kode GitHub.</p>' +
      "</div>";
  }
  function onKeyViewClick(e) {
    const b = e.target.closest("[data-act]");
    if (!b) return;
    const a = b.dataset.act;
    const inp = $("bnKeyIn");
    if (a === "eye" && inp) {
      const show = inp.type === "password";
      inp.type = show ? "text" : "password";
      b.innerHTML = show
        ? '<i class="fa-regular fa-eye-slash"></i>'
        : '<i class="fa-regular fa-eye"></i>';
    } else if (a === "paste" && inp) {
      if (navigator.clipboard && navigator.clipboard.readText) {
        navigator.clipboard
          .readText()
          .then((t) => {
            inp.value = (t || "").trim();
            inp.focus();
          })
          .catch(() => toast("Tidak bisa membaca clipboard. Tempel manual ya"));
      } else toast("Tempel manual ya (tekan lama di kolom)");
    } else if (a === "saveKey") {
      const v = ((inp || {}).value || "").trim();
      if (v.length < 20 || /\s/.test(v)) {
        toast("Key kelihatannya belum benar. Tempel ulang ya");
        return;
      }
      b.disabled = true;
      const adm = isAdmin();
      const doSave = adm
        ? saveSharedKey(v)
        : Promise.resolve().then(() => {
            setMyKey(v);
            if (getMyKey() !== v) throw new Error("simpan");
          });
      doSave
        .then(() => {
          keyNote = "";
          st.needKey = false;
          st.err = "";
          toast(
            adm
              ? "API key tersimpan untuk semua akun ✓"
              : "Key pribadi tersimpan ✓"
          );
          if (keyFrom === "edit" && cur) {
            showEdit();
            if (cur.id) runReviews();
          } else renderKeyView();
        })
        .catch(() => {
          b.disabled = false;
          toast(
            adm
              ? "Gagal menyimpan key. Cek koneksi dan aturan Firebase (hanaConfig)."
              : "Gagal menyimpan key di HP ini."
          );
        });
    } else if (a === "delKey") {
      if (isAdmin()) {
        removeSharedKey()
          .then(() => {
            keyNote = "";
            renderKeyView();
            toast("API key dihapus untuk semua akun");
          })
          .catch(() => toast("Gagal menghapus key."));
      } else {
        delMyKey();
        renderKeyView();
        toast("Key pribadi dihapus. Memakai key bersama");
      }
    }
  }

  /* ---------- tombol buku mengikuti status draf + simpan draf saat aplikasi ditinggal ---------- */
  syncFab();
  setTimeout(syncFab, 600);
  setTimeout(syncFab, 2000);
  setInterval(syncFab, 2500);
  const keepDraft = () => {
    if (isOpen() && view === "edit" && cur && dirty) {
      clearTimeout(draftT);
      putDraft();
    }
  };
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") keepDraft();
  });
  window.addEventListener("pagehide", keepDraft);

  /* ---------- pasang tombol melayang ---------- */
  document.addEventListener("click", (e) => {
    if (e.target.closest && e.target.closest("#bunpouFab")) openPage();
  });
})();