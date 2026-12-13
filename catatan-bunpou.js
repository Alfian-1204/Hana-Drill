/* Hana Drill — catatan-bunpou.js (v2.1) Buku Catatan Bunpou: catatan pribadi per akun (Firebase) + dikoreksi Hana (Gemini API). Dibuka lewat tombol melayang di beranda (#bunpouFab). Data tersimpan di Firebase: userBunpouNotes/{kunci-akun}/{id-catatan}. Satu catatan = satu buku. Isinya beberapa KERTAS bertinggi tetap (= tinggi layar HP). Satu kertas = satu "bagian" (sections) di Firebase: tulisanmu + koreksi Hana di bawahnya. Pindah kertas dengan geser kiri/kanan (animasi balik halaman). Struktur data Firebase TIDAK berubah, jadi catatan lama tetap aman. */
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

  const MAX_CHARS = 3000;
  /* 📏 Jarak antar garis kertas (px). Makin besar = makin renggang. */
  const LN = 44;
  const MAX_PAGES = 60;
  const FLIP_MS = 520;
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
  const PH_FIRST =
    "Tulis bunpou-mu di sini… pola kalimat, contoh kalimat Jepang, artinya, dan penjelasanmu.";
  const PH_NEXT = "Kertas baru… tulis bunpou-mu di sini.";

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
          text: x.text,
          review: x.review ? cleanReview(x.review) : null,
          reviewedAt: +x.reviewedAt || 0,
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
  const cloneNote = (n) =>
    Object.assign({}, n, {
      sections: (n.sections || []).map((s) => Object.assign({}, s)),
    });
  const dbSections = (n) =>
    n.sections
      .filter((s) => String(s.text).trim())
      .map((s) => {
        const o = { text: s.text };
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
      body: joinBody(n.sections),
      sections: n.sections
        .filter((s) => String(s.text).trim())
        .map((s) => ({
          text: s.text,
          review: s.review || null,
          reviewedAt: s.reviewedAt || 0,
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
        let r;
        try {
          r = await callGemini(model, prompt, maxTok);
        } catch (e) {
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
    if (page) page.classList.toggle("bn-edit", id === "bnEditV");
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
      '<button type="button" class="bn-ibtn bn-del hidden" id="bnDel" aria-label="Hapus catatan"><i class="fa-solid fa-trash"></i></button>' +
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
      "</main>" +
      '<div class="bn-toast" id="bnToast"></div>' +
      '<div class="bn-think" id="bnThink"></div>' +
      '<div class="bn-confirm" id="bnConfirm"></div>' +
      "</div>";
    document.body.appendChild(page);

    window.addEventListener("resize", fitViewport);
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", fitViewport);
      window.visualViewport.addEventListener("scroll", fitViewport);
    }
    $("bnBack").onclick = () => goBack(false);
    $("bnDel").onclick = askDelete;
    $("bnNewBtn").onclick = startNew;

    /* ketikan di kertas (judul + isi) */
    $("bnStage").addEventListener("input", onEditInput);
    /* klik di area edit: Ubah, Coba Lagi, bohlam petunjuk, stabilo */
    $("bnEditV").addEventListener("click", onEditClick);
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
  function onEditInput(e) {
    if (!cur) return;
    const t = e.target;
    if (t && t.matches && t.matches("input.bn-title")) {
      cur.title = t.value;
      dirty = true;
      return;
    }
    const ta = t && t.closest && t.closest("textarea.bn-body");
    if (!ta) return;
    const s = cur.sections[+ta.dataset.s];
    if (!s) return;
    s.text = ta.value;
    dirty = true;
    sizeTa(ta);
    updateCount();
    renderPager();
  }
  function onEditClick(e) {
    if (Date.now() < noClickUntil) return;
    const b = e.target.closest("[data-act]");
    if (b) {
      const a = b.dataset.act;
      if (a === "help") showHint();
      else if (a === "editSec") {
        const s = cur && cur.sections[+b.dataset.s];
        if (s) {
          s.editing = true;
          s.orig = s.text;
          renderPage();
          const ta = page.querySelector("#bnLive textarea.bn-body");
          if (ta) {
            try {
              ta.focus();
            } catch (_) {}
          }
        }
      } else if (a === "recheck") {
        if (cur && cur.id) {
          if (dirty) saveCurrent(true);
          else runReviews();
        }
      }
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
  function sizeTa(ta) {
    ta.style.height = "auto";
    const sc = ta.closest(".bn-psc");
    let mn = LN * 3;
    if (sc) {
      const room = sc.clientHeight - ta.offsetTop - LN;
      mn = Math.max(mn, Math.floor(room / LN) * LN);
    }
    ta.style.height = Math.max(mn, Math.ceil(ta.scrollHeight / LN) * LN) + "px";
  }
  function autosizeAll() {
    if (page) page.querySelectorAll("#bnLive textarea.bn-body").forEach(sizeTa);
  }
  function updateCount() {
    const c = $("bnCount");
    if (!c) return;
    const ta = page.querySelector("#bnLive textarea.bn-body");
    c.textContent = ta ? ta.value.length + " / " + MAX_CHARS : "";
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

  /* ---------- buka / tutup halaman ---------- */
  async function openPage() {
    build();
    page.classList.add("open");
    document.body.classList.add("bn-lock");
    fitViewport();
    pushBn();
    setTimeout(fitViewport, 80);
    setTimeout(fitViewport, 400);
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
      startNew();
      loadNotes(a.key, true);
    } else {
      showList();
      await loadNotes(a.key);
    }
  }
  function closePage(fromHw) {
    if (!page) return;
    closeConfirm();
    page.classList.remove("open");
    document.body.classList.remove("bn-lock");
    abortFlip();
    thinkHide();
    cur = null;
    dirty = false;
    pg = 0;
    if (!fromHw) {
      try {
        if (history.state && history.state.bn) history.back();
      } catch (_) {}
    }
  }
  function goBack(fromHw) {
    const stay = () => {
      if (fromHw && isOpen()) pushBn();
    };
    if ($("bnConfirm").classList.contains("open")) {
      closeConfirm();
      stay();
      return;
    }
    if (view === "key") {
      if (keyFrom === "edit" && cur) {
        showEdit();
      } else if (keyFrom === "auto") {
        FAB_LANGSUNG_EDITOR ? startNew() : showList();
      } else showList();
      stay();
      return;
    }
    if (view === "edit") {
      if (dirty) {
        ask(
          "📝",
          "Buang perubahan?",
          "Catatanmu belum disimpan. Kalau keluar sekarang, perubahan terakhir akan hilang.",
          "Buang",
          () => {
            dirty = false;
            showList();
          },
          "Lanjut menulis",
          true
        );
        stay();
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
      '<button type="button" class="bn-book c' +
      (i % 4) +
      '" data-id="' +
      esc(n.id) +
      '" style="animation-delay:' +
      Math.min(i, 8) * 0.05 +
      's">' +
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
      "</button>"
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
      del.classList.toggle("hidden", !(cur && cur.id));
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
  }
  function renderBar() {
    const bar = $("bnActions");
    if (!bar) return;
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
    view = "list";
    cur = null;
    dirty = false;
    pg = 0;
    showOnly("bnListV");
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
    showEdit();
    try {
      const ta = page.querySelector("#bnLive textarea.bn-body");
      if (ta) ta.focus({ preventScroll: true });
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
    showEdit();
  }

  /* ---------- kertas: satu kertas = tulisan + koreksi Hana, tinggi tetap sepanjang layar ---------- */
  const canAdd = () =>
    !!(
      cur &&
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
    live.innerHTML = pageHTML(pg, true);
    renderNote();
    autosizeAll();
    updateCount();
    renderPager();
  }
  /* isi satu kertas. live=true: bisa diketik. live=false: salinan statis (untuk animasi balik halaman) */
  function pageHTML(i, live) {
    const s = cur.sections[i];
    if (!s) return '<div class="bn-paper"></div>';
    const ph = i === 0 ? PH_FIRST : PH_NEXT;
    let h = '<div class="bn-paper"><div class="bn-psc">';
    h +=
      '<div class="bn-date"><i class="fa-regular fa-calendar"></i><span>' +
      esc(fmtLong(cur.createdAt)) +
      '</span><button type="button" class="bn-help" data-act="help" aria-label="Petunjuk dari Hana"><i class="fa-solid fa-lightbulb"></i></button></div>';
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
        '<div class="bn-title cont"><span class="bn-cont-tag">Lanjutan</span>' +
        esc(cur.title || "Tanpa judul") +
        "</div>";
    }
    if (s.review && !s.editing) {
      const mk = markedHTML(s.text, s.review.kesalahan, i);
      h +=
        '<div class="bn-text">' +
        mk.html +
        '</div><div class="bn-gap"></div>' +
        hanaTextHTML(s, i, mk);
    } else if (live) {
      h +=
        '<textarea class="bn-body" data-s="' +
        i +
        '" maxlength="' +
        MAX_CHARS +
        '" spellcheck="false"' +
        (st.checking ? " readonly" : "") +
        ' placeholder="' +
        esc(ph) +
        '">' +
        esc(s.text) +
        "</textarea>";
    } else {
      h +=
        '<div class="bn-text">' +
        (String(s.text).trim()
          ? esc(s.text)
          : '<span class="ph">' + esc(ph) + "</span>") +
        "</div>";
    }
    h +=
      "</div>" +
      (live ? '<div class="bn-count" id="bnCount"></div>' : "") +
      "</div>";
    return h;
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
      '<p style="margin-bottom:12px">Tulis dulu di kertas, lalu tekan Periksa. Hana menandai bagian yang salah dengan stabilo langsung di kertasmu. Mau menulis lagi? Geser kertas ke kiri untuk kertas baru, geser ke kanan untuk kembali.</p>' +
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
      '<div class="bn-tbox"><div class="bn-orb"><span class="fl">🌸</span></div><h3>Hana sedang mengoreksi tulisanmu…</h3>' +
      '<p><span id="bnThinkPg">' +
      esc(sub || "Mohon tunggu sebentar ya") +
      '</span><b id="bnThinkSec" style="margin-left:6px"></b></p><div class="bn-bar"><i></i></div></div>';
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
    h +=
      '<div class="bn-hn-h"><b>🖍️ Koreksi Hana</b><button type="button" class="bn-mini" data-act="editSec" data-s="' +
      i +
      '"><i class="fa-solid fa-pen"></i> Ubah</button></div>';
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
      onTa: !!(e.target.closest && e.target.closest("textarea,input")),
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
      if (commit && f.created) {
        try {
          const ta = page.querySelector("#bnLive textarea.bn-body");
          if (ta) ta.focus({ preventScroll: true });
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
  /* check=false -> Simpan: hanya menyimpan + toast. check=true -> Periksa: simpan lalu Hana mengoreksi. */
  async function saveCurrent(check) {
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
      const text = String(s.text || "").replace(/\s+$/, "");
      if (!text.trim()) return;
      let review = s.review || null,
        at = s.reviewedAt || 0;
      if (s.editing && text !== s.orig) {
        review = null;
        at = 0;
      }
      saved.push({ text: text, review: review, reviewedAt: at });
      if (i <= pg) np = saved.length - 1;
    });
    if (!saved.length) {
      toast(
        title
          ? "Isi catatannya masih kosong. Tulis di kertas, di bawah judul 🌸"
          : "Tulis dulu catatan bunpou-mu 🌸"
      );
      try {
        const ta = page.querySelector("#bnLive textarea.bn-body");
        if (ta) ta.focus();
      } catch (_) {}
      return;
    }
    busy = true;
    renderBar();
    const now = Date.now();
    const id = cur.id || newId();
    const body = joinBody(saved);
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
    renderHead();
    const need = cur.sections.some((s) => String(s.text).trim() && !s.review);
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
      if (String(s.text).trim() && !s.review) todo.push(i);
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
    thinkShow(
      todo.length > 1
        ? "Kertas 1 dari " + todo.length
        : "Hana membaca catatanmu dengan teliti"
    );
    let keyProblem = null;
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
      try {
        const r = await askHana({ title: target.title, body: s.text });
        s.review = r;
        s.reviewedAt = Date.now();
        s.editing = false;
        delete s.orig;
        fb(notePath(a.key, target.id), "PATCH", {
          sections: dbSections(target),
          body: joinBody(target.sections),
          updatedAt: Date.now(),
        }).catch(() => {
          if (isOpen()) toast("Hasil periksa gagal disimpan ke akun");
        });
      } catch (e) {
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
  function askDelete() {
    if (!cur || !cur.id) return;
    ask(
      "🗑️",
      "Hapus catatan ini?",
      "Catatan “" +
        (cur.title || "tanpa judul") +
        "” beserta hasil koreksinya akan dihapus permanen dari akunmu.",
      "Ya, Hapus",
      doDelete,
      "Batal",
      true
    );
  }
  async function doDelete() {
    const a = getAuth();
    if (!a || !cur || !cur.id) return;
    const id = cur.id;
    try {
      await fb(notePath(a.key, id), "DELETE");
    } catch (_) {
      toast("Gagal menghapus. Cek koneksi internetmu.");
      return;
    }
    notes = notes.filter((x) => x.id !== id);
    dirty = false;
    showList();
    toast("Catatan dihapus");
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

  /* ---------- pasang tombol melayang ---------- */
  document.addEventListener("click", (e) => {
    if (e.target.closest && e.target.closest("#bunpouFab")) openPage();
  });
})();