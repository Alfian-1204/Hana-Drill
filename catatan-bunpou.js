/* Hana Drill — catatan-bunpou.js (v3.5) Buku Catatan Bunpou: catatan pribadi per akun (Firebase) + dikoreksi Hana (Gemini API). Dibuka lewat tombol melayang di beranda (#bunpouFab). Data tersimpan di Firebase: userBunpouNotes/{kunci-akun}/{id-catatan}. Satu catatan = satu buku. Isinya beberapa KERTAS bertinggi tetap (= tinggi layar HP). Satu kertas = satu "bagian" (sections) di Firebase: tulisanmu + koreksi Hana di bawahnya. Pindah kertas dengan geser kiri/kanan (animasi balik halaman). Struktur data Firebase TIDAK berubah, jadi catatan lama tetap aman. v2.2: MINIMIZE / LANJUT MENULIS. Tombol kompres di header kertas mengecilkan kertas ke tombol buku (FAB) tanpa menutup tulisan. Tombol buku lalu berubah jadi "Lanjut Menulis" (lencana pensil + kertas mengintip). Draf tersimpan otomatis di HP per akun (localStorage), jadi tetap ada walau aplikasi ditutup. Draf hilang kalau catatan disimpan, dibuang, atau dihapus. Tombol back HP saat ada tulisan = minimize (bukan buang). v2.5: animasi minimize/maximize dibuat mulus. Selama animasi: perubahan ukuran akibat keyboard diabaikan, animasi halaman utama dibekukan (body.bn-anim), history.back() & fokus keyboard ditunda sampai animasi selesai, dan penutupan animasi memakai event animationend (bukan hanya timer). Fitur lain TIDAK diubah. v2.6: (1) "Lanjutan" jadi teks tulisan tangan "~ lanjutan ~" (pudar + garis bawah bergelombang). (2) Tombol Ubah jadi tulisan pensil + garis bawah putus-putus, dikunci ke tinggi baris kertas. (3) Bohlam petunjuk jadi doodle di pojok kanan baris tanggal (tanpa lingkaran). (4) Editor mini: blok tulisan -> muncul bar format (tebal, miring, coret, warna, sisipkan gambar). (5) Gambar disisipkan di bawah baris yang diblok, ukuran sedang, diketuk = membesar. Gambar TIDAK dikirim ke Hana. (6) Klik Periksa pada tulisan tanpa huruf Jepang -> modal peringatan (Lanjutkan / Simpan sebagai catatan biasa). (7) Batas karakter 3000 -> 7000. Data baru per bagian (opsional, catatan lama tetap aman): fmt (rentang format) dan imgs (gambar). Aturan kuota Hana / model Gemini / prompt TIDAK diubah. v2.7: PERBAIKAN UI & INTERAKTIVITAS SAJA (aturan kuota Hana / model Gemini / prompt / struktur Firebase TIDAK diubah): (1) Gambar & coretan TERKUNCI otomatis. Ketuk sekali = terpilih (bisa digeser/ubah ukuran), ketuk di luar = terkunci lagi. (logika kunci ada di catatan-bunpou-ui.js; gambar baru otomatis terpilih supaya bisa langsung diatur) (2) Tombol Tab (indentasi) di pojok kiri bawah kertas. Tombol Tab di keyboard fisik juga berfungsi. (3) Placeholder isi kertas diperpendek. (4) Kertas penuh -> tulisan yang meluap otomatis pindah ke kertas berikutnya (animasi balik halaman yang sama). (5) Perbaikan: warna "tanpa warna" sekarang benar-benar menghapus warna (hijau tidak nyangkut lagi). (6) Undo & Redo (pojok kiri bawah kertas, di samping Tab). (7) Badge hitungan karakter didesain ulang (doodle + penanda sisa jatah). (8) Batas 10000 karakter berlaku untuk SEMUA kertas dalam satu catatan, bukan per kertas. v2.8: (1) Tombol hapus (tempat sampah) di pojok kanan atas SAMPUL buku = hapus seluruh buku beserta semua kertasnya (modal konfirmasi). (2) Tombol hapus di header halaman Edit Catatan = hapus HANYA kertas yang sedang dibuka (animasi kertas diremuk lalu dilempar ke kanan); tampil hanya kalau kertas itu sudah ada judul / isi, kalau masih kosong hanya ada tombol minimize. v2.9: UI & ANIMASI SAJA (pengaturan kuota Gemini, model, urutan model, jeda kirim, dan struktur Firebase TIDAK diubah): (1) Modal "Hana sedang mengoreksi" punya tombol MINIMIZE (pojok kanan atas). Saat diminimize, kertas diberi label doodle kecil "Hana koreksi…" (hilang sendiri saat koreksi selesai); ketuk label itu untuk MAXIMIZE lagi dan lihat hitung mundur. Selama Hana bekerja (modal minimize / maximize) tombol Periksa dikunci. Kertas lain / catatan lain tetap bisa dibaca & dibuka, dan kalau selesai saat user ada di tempat lain muncul notifikasi kecil. (2) Koreksi Hana TETAP tersimpan di kertas tapi disembunyikan: kata/kalimat yang dikoreksi ditandai bentuk lonjong / kotak + ikon telapak kaki doodle (catatan kaki) di dalam baris. Ketuk ikon = modal koreksi yang rapi. (3) Teks Hana warna hitam (sama seperti tulisan user), merah hanya untuk subjudul. Pujian dipersingkat (1 kalimat) — kalimat pujian/ringkasan lama yang panjang otomatis dipotong di kertas. (4) Animasi kertas diremukkan & dilempar ditulis ulang: kertas diremas bergelombang jadi bola kusut (bidang lipatan + bayangan), lalu dilempar melengkung ke kanan sambil berputar. v3.0: UI & INTERAKSI SAJA (pengaturan kuota Gemini, model, urutan model, jeda kirim, prompt, dan struktur Firebase TIDAK diubah): (1) Kotak "Koreksi Hana" di kertas (label HAMPIR BENAR / BENAR, kalimat ringkasan, tombol "catatan kaki · saran" / "Lihat saran Hana") DIHAPUS. Bagian yang salah cukup ditandai lonjong / kotak + ikon telapak kaki (ketuk ikon = modal koreksi). Kalau semuanya benar, seluruh tulisan diberi tanda hijau dan ada satu ikon telapak kaki hijau di ujung tulisan. (2) Periksa hanya memeriksa KERTAS YANG SEDANG DIBUKA (kertas lain di buku yang sama tidak ikut dikirim ke Gemini), dan label doodle "Hana koreksi xx dtk" hanya muncul di kertas yang sedang diperiksa. v3.1: KONSISTENSI KOREKSI HANA (pengaturan kuota Gemini, model, urutan model, jeda kirim, temperature, dan SYSTEM prompt TIDAK diubah; rules Firebase TIDAK perlu diubah): (1) CACHE PER BARIS: tiap baris tulisan punya "sidik" (hash tanpa spasi). Baris yang tidak berubah TIDAK dikirim ulang ke Gemini dan vonisnya tetap sama persis. Kalau tidak ada baris baru, Periksa tidak memanggil Gemini sama sekali (hemat kuota). Hanya baris baru / yang diedit yang diminta diperiksa (satu request per kertas, seperti sebelumnya). (2) VALIDASI HASIL AI: koreksi dibuang kalau kutipannya tidak ada di tulisanmu, kalau "BENAR" hanya menghilangkan huruf di awal/akhir kutipan, atau kalau saran mengutip kalimat yang tidak pernah kamu tulis. (3) DUA LEVEL: SALAH = grammar/partikel/bentuk kata. SARAN = spasi dan gaya penulisan (perbedaan yang hanya spasi otomatis jadi saran, tidak pernah jadi SALAH). (4) RIWAYAT di modal Koreksi Hana: tab "Terbaru" dan "Riwayat" (sebelum → sesudah, tanggal, status sudah diperbaiki / belum). Disimpan di bagian kertas (lc dan hist) di dalam userBunpouNotes. (5) PENANDA KAKI MENEMPEL KE BARIS (bukan ke posisi teks): kalau kamu mengedit baris lain, penanda tidak bergeser; penanda yang barisnya sudah kamu ubah hilang dari kertas (tetap ada di Riwayat), dan tidak ada lagi ikon kaki nyasar di baris kosong. v3.2: PENGETATAN KOREKSI (model Gemini, urutan model, jeda kirim, temperature, dan jumlah request TIDAK diubah): (1) SYSTEM prompt ditambah 3 aturan: satu perbaikan saja (tanpa "atau"), jangan mengubah / memotong huruf atau kata murid yang sudah benar, dan label "urutan_kata" hanya untuk susunan kata yang benar-benar terbalik. (2) Filter kode: perbaikan yang hanya potongan dari kutipan dibuang (kasus おくに jadi くに), alternatif "(atau ...)" dipilih satu yang paling mirip dengan kutipan, dan koreksi berlabel urutan_kata yang bukan sekadar pertukaran posisi dibuang. (3) Cache v3.1 yang lama otomatis dibuang dan kertasnya ditandai perlu diperiksa ulang (lcv). v3.3: (1) Pesan ke Hana (bukan SYSTEM prompt) ditambah satu kalimat: periksa tiap baris satu per satu dan jangan lewatkan kesalahan partikel, supaya kesalahan seperti の/は tidak terlewat. (2) Kotak Saran tidak lagi mengulang isi kartu koreksi (saran yang memuat kutipan/perbaikan salah satu kartu dibuang). (3) Kalimat ringkasan dibuat lokal dari koreksi yang benar-benar lolos validasi, jadi selalu cocok dengan jumlah dan jenis kartu. Model, urutan model, jeda kirim, temperature, dan jumlah request TIDAK diubah. v3.4: UI & INTERAKSI SAMPUL SAJA (pengaturan kuota Gemini, model, urutan model, jeda kirim, temperature, prompt, dan isi kertas TIDAK diubah): (1) Tombol EDIT JUDUL BUKU di sampul: badge "Edit | Hapus" di pojok kanan atas sampul. Judul buku disimpan terpisah dari judul kertas (field opsional bookTitle di catatan; kalau kosong, sampul memakai judul kertas pertama seperti sebelumnya, jadi catatan lama tetap aman). Mengubah judul buku tidak mengubah tanggal catatan. (2) Tampilan sampul dirombak: buku bersampul kain dengan jilid spiral, label nama bertape, penanda kertas, dan bayangan halaman. CSS sampul disuntik lewat JS (BOOK_CSS), jadi tidak perlu mengubah file CSS. v3.5: Filter "potongan kutipan" dipersempit: koreksi hanya dibuang kalau yang dihapus adalah awalan sopan お / ご di depan kata (kasus おくに jadi くに). Penghapusan lain, mis. huruf kelebihan di ujung kata (がくせいい jadi がくせい), sekarang lolos dan tampil sebagai koreksi. */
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

  const SYSTEM = `Kamu adalah "Hana", guru bahasa Jepang yang ramah, sabar, dan teliti. Seorang murid pemula (setara JLPT N5, orang Indonesia) menulis catatan BUNPOU (tata bahasa) di bukunya. Tugasmu: mengoreksi catatan itu seperti guru yang mengoreksi buku dengan stabilo. Yang diperiksa: 1) Kalimat/contoh bahasa Jepang: partikel (は, が, を, に, で, へ, と, も, の, か, dll.), bentuk kata kerja/kata sifat, urutan kata, pola kalimat, ejaan kana/kanji. 2) Terjemahan Indonesia dari kalimat contoh. 3) Penjelasan aturan/rumus yang ditulis murid (dalam bahasa Indonesia). Yang TIDAK dinilai: kerapian, gaya tulis, dan typo bahasa Indonesia yang tidak mengubah arti. Aturan: - Hanya tandai yang BENAR-BENAR salah secara tata bahasa atau makna. Kalimat yang benar tapi kurang natural BUKAN kesalahan: taruh di "saran". Jika ragu, jangan ditandai. - "kutipan" HARUS salinan persis (karakter per karakter) dari isi catatan, sependek mungkin tetapi cukup jelas (misal partikel yang salah beserta 1-3 kata di dekatnya). Jangan menyertakan nomor baris "n| ". - "baris" = nomor baris tempat kutipan berada. - "alasan": jelaskan kenapa salah dengan bahasa Indonesia sederhana (contoh: "を dipakai untuk objek langsung. Tempat melakukan kegiatan memakai で."). "perbaikan": bentuk yang benar. - "perbaikan" HANYA SATU bentuk yang benar. Jangan memberi dua alternatif dan jangan memakai kata "atau". Tulis ulang kutipan itu dengan bagian yang salah saja yang diperbaiki. - Jangan mengubah, memotong, atau menambah huruf, kata, atau spasi murid yang sudah benar. Contoh: "おくに" (お国) sudah benar, jangan ditulis "くに". Soal spasi bukan kesalahan. - Pakai jenis "urutan_kata" HANYA kalau susunan kata benar-benar terbalik atau salah urutan. Kata yang belum ditulis dalam huruf Jepang (misal romaji seperti Sulawesi) termasuk "kosakata" atau "penulisan", bukan "urutan_kata". - verdict: "benar" (tidak ada kesalahan sama sekali), "sebagian" (ada beberapa kesalahan, sebagian benar), "salah" (kebanyakan salah), "bukan_bunpou" (isinya sama sekali bukan bahasa Jepang/tata bahasa). - Jika "benar": isi "apresiasi" dengan pujian singkat, cukup 1 kalimat pendek (maksimal 12 kata) yang hangat dan to the point, dan "kesalahan" harus []. - Jika ada kesalahan: "ringkasan" = 1 kalimat singkat penyemangat (maksimal 18 kata) yang jujur, tidak merendahkan. - Nada: hangat, suportif, bahasa Indonesia santai tapi sopan. Boleh satu-dua emoji 🌸. Keluarkan HANYA JSON valid (tanpa markdown) dengan bentuk: {"verdict":"benar|sebagian|salah|bukan_bunpou","ringkasan":"...","apresiasi":"...","kesalahan":[{"kutipan":"...","baris":1,"jenis":"partikel|bentuk_kata|urutan_kata|kosakata|terjemahan|penjelasan_aturan|penulisan|lainnya","alasan":"...","perbaikan":"..."}],"saran":["..."]}`;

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

  /* ---------- v2.9: ikon doodle + gaya tambahan (disuntik lewat JS, jadi tidak perlu mengubah file CSS) ---------- */
  /* telapak kaki doodle (catatan kaki) */
  const FP_SVG =
    '<svg viewBox="0 0 24 24" fill="currentColor" fill-opacity=".16" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5.6 13.2C5.2 10.8 8 9.9 11.6 10.1c3.4.2 6.6.5 7.4 2.8.6 1.8-.6 3.6-1.5 5.2-.9 1.6-1.2 3.4-2.6 4.3-1.9 1.2-4.9.8-6.4-.9-1.6-1.8-.6-4-1.6-5.6-.7-1.1-.8-1.6-1.7-2z"/><ellipse cx="7.6" cy="6.2" rx="2.3" ry="2.9"/><circle cx="12.4" cy="4.4" r="1.4"/><circle cx="15.8" cy="5.2" r="1.3"/><circle cx="18.6" cy="7.4" r="1.2"/><circle cx="20.4" cy="10.4" r="1"/></svg>';
  /* pensil doodle (tanda "sedang dikoreksi") */
  const NIB_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1.2-4.4L16.5 4.3a1.8 1.8 0 0 1 2.5 0l.7.7a1.8 1.8 0 0 1 0 2.5L8.4 18.8z"/><path d="M14.5 6.3l3.2 3.2"/></svg>';
  const HANA_CSS = ` .bn-page{--bn-red:#d9363e} /* ===== penanda kata / kalimat yang dikoreksi Hana ===== */ .bn-page mark.bn-mk{background:rgba(255,226,110,.2) none;color:inherit;padding:0 .3em;margin:0 .04em;border:2px solid rgba(217,54,62,.82);outline:0;box-shadow:none;border-radius:58% 42% 55% 45%/72% 62% 70% 60%;-webkit-box-decoration-break:clone;box-decoration-break:clone;cursor:pointer;text-decoration:none} .bn-page mark.bn-mk[data-k="b"]{border-color:rgba(60,88,214,.85);border-radius:5px 3px 6px 3px/3px 6px 3px 5px;background:rgba(150,170,255,.16) none} .bn-page mark.bn-mk[data-k="g"]{border-color:rgba(47,158,68,.88);border-radius:6px 4px 7px 4px/4px 7px 4px 6px;background:rgba(105,219,124,.18) none;padding:0 .22em;cursor:text} .bn-page mark.bn-mk::before,.bn-page mark.bn-mk::after{content:none!important;display:none!important} .bn-page mark.bn-mk sup{display:none} .bn-page .bn-fp{display:inline-block;position:relative;width:1.15em;height:1.15em;vertical-align:-.24em;margin:0 .14em 0 .1em;color:var(--bn-red);cursor:pointer;rotate:-10deg;-webkit-tap-highlight-color:transparent;animation:bnFpWig 4.2s ease-in-out infinite} .bn-page .bn-fp[data-k="b"]{color:#3c58d6} .bn-page .bn-fp[data-k="g"]{color:#2f9e44} .bn-page .bn-fp[data-k="g"] .bn-fpn{display:none} .bn-page .bn-fp svg{width:100%;height:100%;display:block;overflow:visible} .bn-page .bn-fp::after{content:"";position:absolute;inset:-12px -9px} .bn-page .bn-fp .bn-fpn{position:absolute;top:-.5em;right:-.55em;font-size:.58em;line-height:1;font-weight:800;color:inherit} .bn-page.bn-fresh .bn-fp{animation:bnFpPop .65s cubic-bezier(.2,1.4,.35,1) both,bnFpWig 4.2s ease-in-out .7s infinite} @keyframes bnFpPop{0%{transform:scale(0) translateY(8px);opacity:0}60%{transform:scale(1.35)}100%{transform:scale(1);opacity:1}} @keyframes bnFpWig{0%,84%,100%{transform:rotate(0)}88%{transform:rotate(-14deg)}92%{transform:rotate(9deg)}96%{transform:rotate(-4deg)}} /* ===== baris ikon telapak kaki di ujung tulisan (dipakai kalau tidak ada penanda di dalam tulisan) ===== */ .bn-page .bn-fnrow{display:flex;align-items:center;height:var(--ln,44px)} .bn-page .bn-fnrow .bn-fp{font-size:22px;margin:0 .1em} .bn-page .bn-hn-v{color:var(--bn-ink,#2b2f4a)} .bn-page .bn-fnbtn{display:inline-flex;align-items:center;gap:7px;height:30px;padding:0 13px 0 9px;border:1.8px dashed var(--bn-red);border-radius:999px;background:rgba(217,54,62,.06);color:var(--bn-ink,#2b2f4a);font-family:inherit;font-size:13px;font-weight:700;line-height:1;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:transform .15s,background .2s} .bn-page .bn-fnbtn svg{width:19px;height:19px;color:var(--bn-red);rotate:-10deg;flex:none} .bn-page .bn-fnbtn:active{transform:scale(.95);background:rgba(217,54,62,.14)} .bn-page .bn-fnbtn .go{opacity:.5;font-size:10px} /* ===== modal catatan kaki ===== */ .bn-page .bn-foot{position:absolute;inset:0;z-index:90;display:none;align-items:flex-end;justify-content:center;background:rgba(18,22,48,.52);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)} .bn-page .bn-foot.open{display:flex;animation:bnFoFade .22s ease both} .bn-fo-sheet{width:100%;max-width:540px;max-height:88%;display:flex;flex-direction:column;background:#fffdf7;color:#2b2f4a;border-radius:26px 26px 0 0;box-shadow:0 -14px 44px rgba(10,14,40,.38);overflow:hidden;padding-bottom:env(safe-area-inset-bottom,0px);animation:bnFoUp .4s cubic-bezier(.2,.9,.25,1) both;font-family:inherit} .bn-fo-h{display:flex;align-items:center;gap:12px;padding:16px 16px 12px;border-bottom:2px dashed rgba(217,54,62,.28);flex:none} .bn-fo-av{width:44px;height:44px;border-radius:50%;display:grid;place-items:center;background:rgba(217,54,62,.1);color:var(--bn-red);border:2px solid rgba(217,54,62,.4);flex:none} .bn-fo-av svg{width:26px;height:26px;rotate:-10deg} .bn-fo-t{flex:1;min-width:0} .bn-fo-t b{display:block;font-size:19px;line-height:1.15;color:var(--bn-red)} .bn-fo-t small{display:block;margin-top:3px;font-size:12.5px;opacity:.65} .bn-fo-x{width:38px;height:38px;border-radius:50%;border:0;background:rgba(43,47,74,.08);color:#2b2f4a;font-size:15px;display:grid;place-items:center;cursor:pointer;flex:none} .bn-fo-jump{display:flex;gap:8px;padding:10px 16px 0;overflow-x:auto;flex:none;-webkit-overflow-scrolling:touch} .bn-fo-jump button{position:relative;flex:none;height:34px;padding:0 12px 0 8px;border-radius:999px;border:1.6px solid rgba(217,54,62,.45);background:#fff;color:#2b2f4a;font-family:inherit;font-weight:800;font-size:13px;display:inline-flex;align-items:center;gap:5px;cursor:pointer} .bn-fo-jump button svg{width:17px;height:17px;color:var(--bn-red);rotate:-10deg} .bn-fo-body{position:relative;overflow-y:auto;padding:14px 16px 6px;-webkit-overflow-scrolling:touch;flex:1 1 auto;min-height:0} .bn-fo-sum{display:flex;align-items:flex-start;gap:10px;margin:0 0 14px} .bn-fo-sum p{margin:0;font-size:15.5px;line-height:1.55;color:#2b2f4a} .bn-fo-tag{display:inline-block;flex:none;padding:3px 10px;border-radius:999px;border:2px solid;font-size:11.5px;font-weight:800;letter-spacing:.4px;line-height:1.25;white-space:nowrap;transform:rotate(-2deg)} .bn-fo-tag.ok{color:#238636;border-color:#2f9e44;background:rgba(47,158,68,.08)} .bn-fo-tag.bad{color:#c92a2a;border-color:#e03131;background:rgba(224,49,49,.07)} .bn-fo-tag.part{color:#2b3f8f;border-color:#3b5bdb;background:rgba(59,91,219,.07)} .bn-fo-tag.none{color:#5f6377;border-color:#868e96;background:rgba(134,142,150,.1)} .bn-fo-card{background:#fff;border:1.5px solid #efdcdc;border-left:5px solid var(--bn-red);border-radius:16px;padding:12px 14px 13px;margin:0 0 12px;box-shadow:0 2px 0 rgba(217,54,62,.08)} .bn-fo-card[data-k="b"]{border-left-color:#3c58d6} .bn-fo-card.hl{animation:bnFoHl 1.3s ease .15s 1} .bn-fo-ch{display:flex;align-items:center;gap:8px;margin-bottom:9px} .bn-fo-no{width:26px;height:26px;border-radius:50%;background:var(--bn-red);color:#fff;font-weight:800;font-size:13px;display:grid;place-items:center;flex:none} .bn-fo-card[data-k="b"] .bn-fo-no{background:#3c58d6} .bn-fo-ty{padding:3px 10px;border-radius:999px;background:rgba(43,47,74,.08);font-size:12.5px;font-weight:700} .bn-fo-ch em{font-size:11.5px;opacity:.6} .bn-fo-r{display:flex;align-items:center;gap:10px;margin:7px 0;flex-wrap:wrap} .bn-fo-r s{font-size:18px;color:#c92a2a;text-decoration-thickness:2px;text-decoration-color:#e03131} .bn-fo-r mark{font-size:18px;font-weight:700;color:#2b2f4a;background:linear-gradient(transparent 12%,#ffe56b 12%,#ffe56b 92%,transparent 92%);padding:0 4px;border-radius:3px} .bn-fo-why{margin:10px 0 0;font-size:15px;line-height:1.6;color:#2b2f4a} .bn-fo-why b{color:var(--bn-red);font-weight:800} .bn-fo-sar{margin:4px 0 12px;padding:12px 14px;border-radius:16px;background:rgba(255,226,110,.2);border:1.5px dashed rgba(217,54,62,.4)} .bn-fo-sar b{display:block;color:var(--bn-red);font-weight:800;margin-bottom:6px} .bn-fo-sar ul{margin:0;padding-left:18px} .bn-fo-sar li{margin:4px 0;font-size:15px;line-height:1.55;color:#2b2f4a} .bn-fo-f{padding:10px 16px 14px;flex:none} .bn-fo-ok{width:100%;min-height:48px;border:0;border-radius:999px;background:#2b3a67;color:#fff;font-family:inherit;font-size:15px;font-weight:800;cursor:pointer;box-shadow:0 4px 0 #1b2547} .bn-fo-ok:active{transform:translateY(2px);box-shadow:0 2px 0 #1b2547} @keyframes bnFoUp{from{transform:translateY(100%)}to{transform:none}} @keyframes bnFoFade{from{opacity:0}to{opacity:1}} @keyframes bnFoHl{0%,100%{box-shadow:0 2px 0 rgba(217,54,62,.08),0 0 0 0 rgba(217,54,62,0)}40%{box-shadow:0 2px 0 rgba(217,54,62,.08),0 0 0 6px rgba(217,54,62,.28)}} /* ===== modal "Hana sedang mengoreksi": tombol minimize ===== */ .bn-page .bn-hx{position:relative} .bn-page .bn-hx-mn{position:absolute;top:10px;right:10px;width:36px;height:36px;border-radius:50%;border:2px solid #1f2a4d;background:rgba(255,255,255,.75);color:#1f2a4d;display:grid;place-items:center;font-size:13px;cursor:pointer;z-index:3;-webkit-tap-highlight-color:transparent;transition:transform .15s} .bn-page .bn-hx-mn:active{transform:scale(.9)} .bn-page .bn-think.bn-hid{display:none!important} /* ===== label doodle di kertas saat modal diminimize ===== */ .bn-page .bn-hx-chip{position:absolute;left:0;right:0;margin:auto;width:max-content;bottom:calc((var(--ln,44px) - 30px) / 2);z-index:6;display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 11px 0 8px;border:1.8px solid #2b2f4a;border-radius:14px 10px 15px 9px/10px 14px 9px 15px;background:#fff3a6;color:#2b2f4a;font-family:inherit;font-size:12px;font-weight:800;line-height:1;box-shadow:2px 3px 0 rgba(30,34,70,.28);cursor:pointer;rotate:-2deg;-webkit-tap-highlight-color:transparent;animation:bnChipIn .55s cubic-bezier(.2,1.3,.3,1) both} .bn-page .bn-hx-chip::before{content:"";position:absolute;top:-6px;left:14px;width:22px;height:9px;background:rgba(255,255,255,.75);border:1px solid rgba(43,47,74,.15);transform:rotate(-8deg)} .bn-page .bn-hx-chip svg{width:16px;height:16px;flex:none;transform-origin:15% 90%;animation:bnPen .9s ease-in-out infinite} .bn-page .bn-hx-chip .tm{font-weight:700;opacity:.62} .bn-page .bn-hx-chip.pop{animation:bnChipPop .55s cubic-bezier(.2,1.5,.3,1) both} .bn-page .bn-hx-chip:active{transform:scale(.94)} @keyframes bnChipIn{from{opacity:0;transform:translateY(10px) scale(.6)}to{opacity:1;transform:none}} @keyframes bnChipPop{0%{transform:scale(.5)}60%{transform:scale(1.18)}100%{transform:scale(1)}} @keyframes bnPen{0%,100%{transform:rotate(-10deg)}50%{transform:rotate(14deg) translateX(1px)}} /* ===== tanda "sedang dikoreksi" di tombol buku saat kertas diminimize ===== */ .hana-fab .bn-fab-hana{display:none} .hana-fab.bnf-hana .bn-fab-hana{display:grid;place-items:center;position:absolute;top:-8px;left:-8px;width:26px;height:26px;border-radius:50%;background:#fff3a6;border:2px solid #2b2f4a;color:#2b2f4a;z-index:7;box-shadow:1px 2px 0 rgba(30,34,70,.3)} .hana-fab .bn-fab-hana svg{width:14px;height:14px;transform-origin:15% 90%;animation:bnPen .9s ease-in-out infinite} /* ===== notifikasi kecil saat koreksi selesai & user ada di tempat lain ===== */ .bn-pill{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 10px);z-index:2147483000;display:flex;align-items:center;gap:10px;max-width:calc(100vw - 24px);padding:9px 14px 9px 10px;border:2px solid #2b2f4a;border-radius:18px;background:#fffdf0;color:#2b2f4a;box-shadow:0 5px 0 rgba(30,34,70,.22),0 12px 26px rgba(30,34,70,.25);transform:translate(-50%,-150%);opacity:0;pointer-events:none;transition:transform .5s cubic-bezier(.2,1.2,.3,1),opacity .3s;font-family:inherit;text-align:left;cursor:pointer;-webkit-tap-highlight-color:transparent} .bn-pill.on{transform:translate(-50%,0);opacity:1;pointer-events:auto} .bn-pill .ic{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:rgba(217,54,62,.1);color:#d9363e;flex:none} .bn-pill .ic svg{width:22px;height:22px;rotate:-10deg} .bn-pill .tx{display:flex;flex-direction:column;min-width:0} .bn-pill .tx b{font-size:14px;line-height:1.2} .bn-pill .tx small{font-size:12px;line-height:1.3;opacity:.7;overflow:hidden;text-overflow:ellipsis;white-space:nowrap} .bn-pill .go{font-size:11px;opacity:.5;flex:none} @media (prefers-reduced-motion:reduce){.bn-page .bn-fp,.bn-page .bn-hx-chip,.bn-page .bn-hx-chip svg,.hana-fab .bn-fab-hana svg{animation:none!important}} `;
  (function () {
    if (document.getElementById("bnHanaCss")) return;
    const s = document.createElement("style");
    s.id = "bnHanaCss";
    s.textContent = HANA_CSS;
    document.head.appendChild(s);
  })();

  /* v3.1: gaya tambahan untuk tab Terbaru / Riwayat di modal Koreksi Hana */
  const HIST_CSS = ` .bn-fo-jump[hidden],.bn-fo-pane[hidden]{display:none!important} .bn-fo-tabs{display:flex;gap:6px;padding:10px 16px 0;flex:none} .bn-fo-tabs button{flex:1;height:36px;border:1.6px solid rgba(217,54,62,.4);border-radius:999px;background:#fff;color:#2b2f4a;font-family:inherit;font-weight:800;font-size:13px;cursor:pointer;-webkit-tap-highlight-color:transparent} .bn-fo-tabs button.on{background:#d9363e;border-color:#d9363e;color:#fff} .bn-fo-tabs button i{font-style:normal;opacity:.75;margin-left:4px} .bn-fo-note{margin:0 0 12px;padding:10px 12px;border-radius:14px;background:rgba(59,91,219,.08);border:1.5px dashed rgba(59,91,219,.4);font-size:14px;line-height:1.5;color:#2b2f4a} .bn-fo-hi{background:#fff;border:1.5px solid #e6e3ee;border-left:5px solid #868e96;border-radius:16px;padding:11px 14px 12px;margin:0 0 12px} .bn-fo-hi[data-st="open"]{border-left-color:#d9363e} .bn-fo-hi[data-st="edit"]{border-left-color:#3c58d6} .bn-fo-hi[data-st="fixed"]{border-left-color:#2f9e44} .bn-fo-hi-top{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;flex-wrap:wrap} .bn-fo-st{font-size:12.5px;font-weight:800} .bn-fo-st.open{color:#c92a2a} .bn-fo-st.edit{color:#2b3f8f} .bn-fo-st.fixed{color:#238636} .bn-fo-hi-top small{font-size:11.5px;opacity:.6} .bn-fo-hi .bn-fo-why{font-size:14px;margin-top:6px} .bn-fo-hi-fix{display:block;margin-top:6px;font-size:12px;opacity:.65} `;
  (function () {
    if (document.getElementById("bnHistCss")) return;
    const s = document.createElement("style");
    s.id = "bnHistCss";
    s.textContent = HIST_CSS;
    document.head.appendChild(s);
  })();

  /* v3.4: gaya SAMPUL BUKU baru (rak buku) + badge "Edit | Hapus" + modal ubah judul buku. Semua kelas baru berawalan bk4- / bn-tb- / bn-ren-, jadi tidak bentrok dengan CSS lama. Warna sampul: ubah --k1 (terang), --k2 (tengah), --k3 (gelap) di bawah. */
  const BOOK_CSS = ` .bn-page .bn-shelf .bn-book.bk4{--k1:#6178a0;--k2:#42567e;--k3:#2d3e62;position:relative;display:flex;height:auto!important;min-height:0!important;aspect-ratio:auto!important;padding:0!important;margin-bottom:6px;background:none!important;border:0!important;box-shadow:none!important;border-radius:0!important;overflow:visible} .bn-page .bn-shelf .bn-book.bk4::before,.bn-page .bn-shelf .bn-book.bk4::after{content:none!important;display:none!important} .bn-page .bn-shelf .bn-book.bk4.c1{--k1:#3f5380;--k2:#2b3b60;--k3:#1b2646} .bn-page .bn-shelf .bn-book.bk4.c2{--k1:#5d6299;--k2:#42467a;--k3:#2c2f58} .bn-page .bn-shelf .bn-book.bk4.c3{--k1:#437489;--k2:#2e596c;--k3:#1d3e4f} .bk4 .bk4-open{all:unset;box-sizing:border-box;position:relative;display:flex;flex:1 1 auto;min-width:0;width:100%;cursor:pointer;isolation:isolate;border-radius:8px 20px 20px 8px;-webkit-tap-highlight-color:transparent;transition:transform .25s cubic-bezier(.2,.9,.3,1.2)} .bk4 .bk4-open:active{transform:scale(.97)} .bk4 .bk4-open:focus-visible{outline:3px solid #ffd43b;outline-offset:3px} /* tepi halaman di sisi kanan */ .bk4 .bk4-open::after{content:"";position:absolute;z-index:0;right:-6px;top:12px;bottom:10px;width:9px;border-radius:0 7px 7px 0;background:repeating-linear-gradient(180deg,#f7f8fc 0 2px,#cfd6e5 2px 3px);box-shadow:2px 3px 6px rgba(10,16,40,.28)} /* sampul kain */ .bk4 .bk4-cover{position:relative;z-index:1;flex:1 1 auto;min-width:0;display:flex;flex-direction:column;box-sizing:border-box;padding:54px 12px 12px 40px;min-height:0;overflow:hidden;border-radius:8px 20px 20px 8px;background:radial-gradient(120% 60% at 88% 0%,rgba(255,255,255,.24),transparent 62%),repeating-linear-gradient(135deg,rgba(255,255,255,.04) 0 2px,transparent 2px 6px),linear-gradient(160deg,var(--k1),var(--k2) 58%,var(--k3));box-shadow:0 16px 22px -12px rgba(16,24,52,.65),inset 0 1.5px 0 rgba(255,255,255,.22),inset -3px 0 0 rgba(0,0,0,.14)} /* jahitan di samping jilid */ .bk4 .bk4-cover::before{content:"";position:absolute;left:34px;top:10px;bottom:10px;border-left:2px dashed rgba(255,255,255,.34)} /* jilid + cincin spiral */ .bk4 .bk4-spine{position:absolute;z-index:3;left:0;top:0;bottom:0;width:30px;border-radius:8px 0 0 8px;background:linear-gradient(90deg,rgba(0,0,0,.34),rgba(255,255,255,.05) 60%,rgba(0,0,0,.16))} .bk4 .bk4-spine i{position:absolute;left:-12px;width:46px;height:14px;border-radius:99px;background:linear-gradient(180deg,#f6f8fb,#b4bccb 58%,#8c96ab);box-shadow:0 3px 4px rgba(10,16,40,.38)} .bk4 .bk4-spine i::after{content:"";position:absolute;right:8px;top:50%;width:11px;height:6px;margin-top:-3px;border-radius:50%;background:rgba(30,38,70,.62)} .bk4 .bk4-spine i:nth-child(1){top:14%} .bk4 .bk4-spine i:nth-child(2){top:47%} .bk4 .bk4-spine i:nth-child(3){top:80%} .bk4 .bk4-wm{position:absolute;z-index:0;right:-4px;bottom:34px;font-size:76px;line-height:1;font-weight:900;color:rgba(255,255,255,.075);writing-mode:vertical-rl;transform:rotate(-6deg);pointer-events:none;user-select:none} /* label nama bertape */ .bk4 .bk4-label{position:relative;z-index:2;display:flex;flex-direction:column;gap:7px;padding:15px 11px 11px;border-radius:12px 15px 13px 12px/14px 12px 15px 12px;background:#fffaf0;color:#2b2f4a;outline:2px dashed rgba(60,72,112,.24);outline-offset:-5px;box-shadow:0 3px 0 rgba(18,26,56,.28),0 10px 14px -6px rgba(8,14,38,.55);transform:rotate(-1.2deg)} .bk4 .bk4-tape{position:absolute;top:-10px;left:50%;width:48px;height:17px;margin-left:-24px;border-radius:2px;background:repeating-linear-gradient(45deg,rgba(255,222,120,.9) 0 5px,rgba(255,255,255,.6) 5px 10px);box-shadow:0 1px 3px rgba(0,0,0,.2);transform:rotate(-3deg)} .bk4 .bk4-meta{display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:10.5px;font-weight:800;line-height:1} .bk4 .bk4-meta em{font-style:normal;padding:3px 8px;border-radius:99px;background:var(--k2);color:#fff;letter-spacing:.3px} .bk4 .bk4-meta small{font-size:10.5px;font-weight:800;color:#5a6283;white-space:nowrap} .bk4 .bk4-t{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;word-break:break-word;font-size:16.5px;line-height:1.22;min-height:2.44em;font-weight:900;letter-spacing:.2px;color:#1f2748} .bk4 .bk4-rule{display:block;width:36px;height:3.5px;border-radius:4px;background:linear-gradient(90deg,var(--k1),var(--k3))} .bk4 .bk4-p{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;word-break:break-word;font-size:12.2px;line-height:1.42;min-height:2.84em;color:#4c5374} .bk4 .bk4-foot{position:relative;z-index:2;margin-top:auto;padding-top:12px;display:flex;flex-direction:column;align-items:flex-start;gap:6px} .bk4 .bk4-foot small{font-size:11.5px;font-weight:800;color:#fff;opacity:.92;text-shadow:0 1px 2px rgba(0,0,0,.35)} /* badge Edit | Hapus */ .bk4 .bk4-tools{position:absolute;z-index:6;top:8px;right:8px;display:flex;align-items:center;height:26px;padding:0 2px;border-radius:99px;background:rgba(255,255,255,.95);box-shadow:0 4px 10px rgba(8,14,38,.4),0 0 0 1.5px rgba(255,255,255,.5)} .bk4 .bk4-tools button{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;gap:4px;height:22px;padding:0 7px;border-radius:99px;font-size:10.5px;font-weight:800;line-height:1;color:#2b3f6b;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:transform .15s,background .15s} .bk4 .bk4-tools button i{font-size:9.5px} .bk4 .bk4-tools button:active{transform:scale(.92);background:rgba(43,63,107,.13)} .bk4 .bk4-tools button:focus-visible{outline:2px solid #3b5bdb} .bk4 .bk4-tools .bn-tb-del{color:#c92a2a} .bk4 .bk4-tools .bn-tb-del:active{background:rgba(201,42,42,.13)} .bk4 .bk4-tools .bk4-div{flex:none;width:1.5px;height:12px;border-radius:2px;background:rgba(43,47,74,.24)} @keyframes bk4Pop{0%{transform:rotate(-5deg) scale(.9)}55%{transform:rotate(1deg) scale(1.05)}100%{transform:rotate(-1.2deg) scale(1)}} .bk4 .bk4-label.bk4-pop{animation:bk4Pop .6s cubic-bezier(.2,1.3,.35,1)} /* modal ubah judul buku */ .bn-ren-in{display:block;width:100%;box-sizing:border-box;margin:4px 0 6px;padding:12px 14px;border:2px solid rgba(43,63,107,.3);border-radius:14px;background:#fff;color:#2b2f4a;font:inherit;font-size:16px;font-weight:800;text-align:left;outline:none} .bn-ren-in:focus{border-color:#3b5bdb;box-shadow:0 0 0 4px rgba(59,91,219,.18)} .bn-ren-hint{display:block;margin:0 2px 12px;font-size:12px;line-height:1.4;text-align:left;opacity:.68} @media (prefers-reduced-motion:reduce){.bk4 .bk4-open,.bk4 .bk4-label.bk4-pop{animation:none!important;transition:none!important}} `;
  (function () {
    if (document.getElementById("bnBookCss")) return;
    const s = document.createElement("style");
    s.id = "bnBookCss";
    s.textContent = BOOK_CSS;
    document.head.appendChild(s);
  })();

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
        const o = {
          kutipan: q,
          baris: parseInt(k.baris, 10) || 0,
          jenis: JENIS[k.jenis] ? k.jenis : "lainnya",
          alasan: alasan,
          perbaikan: fix,
        };
        /* v3.1: sidik baris tempat kesalahan ini berada (penanda menempel ke baris) */
        if (typeof k.h === "string" && k.h) o.h = k.h.slice(0, 24);
        out.kesalahan.push(o);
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

  /* v3.1: sidik baris. Spasi diabaikan, jadi hanya merapikan spasi TIDAK dianggap mengubah baris. */
  const strip = (t) => String(t == null ? "" : t).replace(/\s+/g, "");
  const lnHash = (t) => {
    const x = strip(t);
    let h = 5381;
    for (let i = 0; i < x.length; i++) h = ((h << 5) + h + x.charCodeAt(i)) | 0;
    return (h >>> 0).toString(36) + "-" + x.length.toString(36);
  };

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
  /* v3.1: cache koreksi per baris (lc) dan riwayat koreksi (hist) */
  function cleanLc(x) {
    const out = [];
    toArr(x)
      .slice(0, 300)
      .forEach((e) => {
        if (!e || typeof e !== "object" || typeof e.h !== "string" || !e.h)
          return;
        const o = { h: e.h.slice(0, 24), k: [], g: [] };
        toArr(e.k)
          .slice(0, 6)
          .forEach((k) => {
            if (!k || typeof k !== "object") return;
            const q = String(k.q == null ? "" : k.q)
              .trim()
              .slice(0, 200);
            if (!q) return;
            o.k.push({
              q: q,
              j: JENIS[k.j] ? k.j : "lainnya",
              a: String(k.a == null ? "" : k.a).slice(0, 600),
              f: String(k.f == null ? "" : k.f).slice(0, 300),
            });
          });
        toArr(e.g)
          .slice(0, 4)
          .forEach((t) => {
            const s = String(t == null ? "" : t)
              .trim()
              .slice(0, 300);
            if (s) o.g.push(s);
          });
        out.push(o);
      });
    return out;
  }
  /* v3.2: cache v3.1 yang lama (tanpa lcv=2) dibuang supaya vonis lama yang ngaco tidak menempel */
  const hasLc = (x) =>
    !!x && (Array.isArray(x.lc) || (x.lc && typeof x.lc === "object"));
  const oldLc = (x) => hasLc(x) && x.lcv !== 2;
  function cleanHist(x) {
    const out = [];
    toArr(x)
      .slice(0, 60)
      .forEach((e) => {
        if (!e || typeof e !== "object") return;
        const q = String(e.q == null ? "" : e.q).slice(0, 200);
        if (!q) return;
        out.push({
          q: q,
          f: String(e.f == null ? "" : e.f).slice(0, 300),
          j: JENIS[e.j] ? e.j : "lainnya",
          a: String(e.a == null ? "" : e.a).slice(0, 300),
          h: String(e.h || "").slice(0, 24),
          d: +e.d || 0,
          r: +e.r || 0,
          ok: e.ok ? 1 : 0,
        });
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
          stale: !!x.stale || !!(x.review && oldLc(x)),
          fmt: cleanFmt(x.fmt, x.text.length),
          imgs: cleanImgs(x.imgs, x.text.length),
          lc: oldLc(x) ? [] : cleanLc(x.lc),
          hist: oldLc(x) ? [] : cleanHist(x.hist),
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
          lc: [],
          hist: [],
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
      /* v3.4: judul BUKU (sampul), terpisah dari judul kertas. Kosong = pakai judul kertas pertama */
      bookTitle:
        typeof v.bookTitle === "string" ? v.bookTitle.trim().slice(0, 60) : "",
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
        if (s.lc && s.lc.length)
          o.lc = s.lc.map((e) => {
            const x = { h: e.h };
            if (e.k && e.k.length) x.k = e.k;
            if (e.g && e.g.length) x.g = e.g;
            return x;
          });
        if (s.hist && s.hist.length) o.hist = s.hist;
        if (o.lc) o.lcv = 2;
        return o;
      });
  const dbNote = (n) => {
    const o = {
      title: n.title,
      body: n.body,
      createdAt: n.createdAt,
      updatedAt: n.updatedAt,
      sections: dbSections(n),
    };
    /* v3.4: judul buku hanya ditulis kalau diisi (catatan lama tidak berubah bentuknya) */
    if (n.bookTitle) o.bookTitle = n.bookTitle;
    return o;
  };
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
          lc: s.lc || [],
          hist: s.hist || [],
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
    /* v3.1: kalau sebagian baris sudah pernah diperiksa (cache), Hana hanya diminta menilai baris baru. Baris lain tetap dikirim sebagai konteks. */
    const fokus =
      note.focus && note.focus.length
        ? "\n\nPERIKSA HANYA baris nomor: " +
          note.focus.join(", ") +
          '. Baris lain sudah diperiksa sebelumnya dan hanya sebagai konteks; jangan masukkan baris lain ke "kesalahan".'
        : "";
    return (
      "Judul catatan: " +
      (note.title || "-") +
      '\n\nIsi catatan (setiap baris diberi nomor "n| " di depannya; nomor itu BUKAN bagian dari catatan):\n' +
      lines +
      fokus +
      "\n\nPeriksa setiap baris yang diminta satu per satu, dan jangan lewatkan kesalahan partikel (は, の, が, を, に, で, へ, と, も, か) pada baris mana pun."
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

  /* ---------- v3.1: cache per baris, validasi hasil AI, riwayat ---------- */
  /* rencana pemeriksaan: baris mana yang sudah punya vonis tersimpan (cache) dan mana yang baru */
  function planCheck(text, lc) {
    const lines = String(text || "").split("\n");
    const map = new Map();
    (Array.isArray(lc) ? lc : []).forEach((e) => {
      if (e && e.h) map.set(e.h, e);
    });
    const hs = lines.map((l) => (l.trim() ? lnHash(l) : ""));
    const fresh = [],
      seen = new Set();
    hs.forEach((h, i) => {
      if (h && !map.has(h) && !seen.has(h)) {
        fresh.push(i);
        seen.add(h);
      }
    });
    return {
      lines: lines,
      hs: hs,
      map: map,
      fresh: fresh,
      uniq: new Set(hs.filter(Boolean)).size,
    };
  }
  /* v3.2: longest common subsequence (untuk memilih alternatif yang paling mirip dengan kutipan) */
  function lcsLen(a, b) {
    const m = a.length,
      n = b.length;
    let prev = new Array(n + 1).fill(0);
    for (let i = 1; i <= m; i++) {
      const cu = [0];
      for (let j = 1; j <= n; j++)
        cu[j] =
          a[i - 1] === b[j - 1]
            ? prev[j - 1] + 1
            : Math.max(prev[j], cu[j - 1]);
      prev = cu;
    }
    return prev[n];
  }
  /* kalau AI memberi beberapa alternatif ("... (atau ...)"), ambil SATU yang paling mirip dengan kutipan murid */
  function pickAlt(f, q) {
    if (!/\s+atau\s+|[（(]\s*atau\s+/i.test(f)) return f;
    const alts = f
      .split(/\s*[（(]\s*atau\s+|\s+atau\s+/i)
      .map((x) => x.replace(/[)）]\s*$/, "").trim())
      .filter(Boolean);
    if (!alts.length) return f;
    let best = alts[0],
      bs = -1e9;
    alts.forEach((x) => {
      const xs = strip(x);
      const sc = lcsLen(q, xs) * 1000 - xs.length;
      if (sc > bs) {
        bs = sc;
        best = x;
      }
    });
    return best;
  }
  const sortChars = (t) => Array.from(t).sort().join("");
  /* gabungkan cache + hasil AI yang sudah divalidasi menjadi satu review. ai = null kalau tidak ada baris baru (tanpa memanggil Gemini). */
  function buildReview(text, p, ai, prev, prevHist) {
    const lines = p.lines,
      hs = p.hs,
      tn = strip(text);
    const fresh = new Set(p.fresh);
    const nm = new Map();
    p.fresh.forEach((i) => nm.set(hs[i], { h: hs[i], k: [], g: [] }));
    /* saran yang mengutip kalimat yang tidak pernah ditulis murid = halusinasi, dibuang */
    const quotesOk = (t) => {
      const re = /['"‘“「『]([^'"’”」』]{3,})['"’”」』]/g;
      let m;
      while ((m = re.exec(t))) {
        const x = strip(m[1]).replace(/(\.\.\.|…)+$/, "");
        if (x.length >= 3 && tn.indexOf(x) < 0) return false;
      }
      return true;
    };
    if (ai && p.fresh.length) {
      (ai.kesalahan || []).forEach((e) => {
        const q = strip(e.kutipan);
        if (!q || !strip(e.alasan)) return;
        /* kutipan harus benar-benar ada di salah satu baris yang baru diperiksa */
        let li = -1;
        const b = (e.baris || 0) - 1;
        if (
          b >= 0 &&
          b < lines.length &&
          fresh.has(b) &&
          strip(lines[b]).indexOf(q) >= 0
        )
          li = b;
        else
          for (const i of p.fresh) {
            if (strip(lines[i]).indexOf(q) >= 0) {
              li = i;
              break;
            }
          }
        if (li < 0) return;
        const ent = nm.get(hs[li]);
        const f = pickAlt(String(e.perbaikan || "").trim(), q),
          fs = strip(f),
          qq = String(e.kutipan || "").trim();
        /* beda hanya di spasi = SARAN (gaya), bukan SALAH */
        if (fs && fs === q) {
          const g =
            "“" +
            qq +
            "” lebih rapi ditulis “" +
            f +
            "” (soal spasi / gaya penulisan, bukan salah).";
          if (ent.g.length < 3 && ent.g.indexOf(g) < 0) ent.g.push(g);
          return;
        }
        /* v3.4: "BENAR" yang hanya potongan dari kutipan DAN menghapus awalan sopan お / ご di depan kata (mis. おくには... jadi くに) = Hana mengubah kata kamu, dibuang. Penghapusan lain (mis. huruf kelebihan di ujung kata) sah. */
        if (fs && q.length > fs.length) {
          const ix = q.indexOf(fs);
          if (ix > 0 && /[おご]$/.test(q.slice(0, ix))) return;
        }
        /* label "urutan kata" harus benar-benar pertukaran posisi (huruf-hurufnya sama), kalau tidak labelnya ngawur, dibuang */
        if (e.jenis === "urutan_kata" && sortChars(q) !== sortChars(fs)) return;
        if (ent.k.length >= 4) return;
        if (ent.k.some((x) => strip(x.q) === q && strip(x.f) === fs)) return;
        ent.k.push({
          q: qq.slice(0, 200),
          j: e.jenis,
          a: e.alasan,
          f: f,
        });
      });
      const first = nm.get(hs[p.fresh[0]]);
      (ai.saran || []).forEach((t) => {
        if (!quotesOk(t)) return;
        if (first && first.g.length < 3 && first.g.indexOf(t) < 0)
          first.g.push(t);
      });
    }
    /* v3.3: saran yang hanya mengulang isi kartu koreksi (memuat kutipan atau perbaikan salah satu kartu) dibuang */
    const keptK = [];
    nm.forEach((ent) => ent.k.forEach((k) => keptK.push(k)));
    nm.forEach((ent) => {
      ent.g = ent.g.filter((t) => {
        const ts = strip(t);
        return !keptK.some(
          (k) =>
            (k.f && strip(k.f).length >= 2 && ts.indexOf(strip(k.f)) >= 0) ||
            (k.q && strip(k.q).length >= 3 && ts.indexOf(strip(k.q)) >= 0)
        );
      });
    });
    /* cache baru = hanya baris yang masih ada di tulisan */
    const lc = [],
      byH = new Map(),
      seenH = new Set();
    hs.forEach((h) => {
      if (!h || seenH.has(h)) return;
      seenH.add(h);
      const e = nm.get(h) || p.map.get(h);
      if (e) {
        lc.push(e);
        byH.set(h, e);
      }
    });
    const kes = [],
      sar = [];
    hs.forEach((h, i) => {
      if (!h) return;
      const e = byH.get(h);
      if (!e) return;
      (e.k || []).forEach((x) =>
        kes.push({
          kutipan: x.q,
          baris: i + 1,
          jenis: x.j,
          alasan: x.a,
          perbaikan: x.f,
          h: h,
        })
      );
    });
    lc.forEach((e) =>
      (e.g || []).forEach((t) => {
        if (sar.indexOf(t) < 0) sar.push(t);
      })
    );
    const full = !!ai && p.fresh.length >= p.uniq;
    const pv = prev && prev.verdict;
    let v;
    if (kes.length)
      v = (full ? ai.verdict : pv) === "salah" ? "salah" : "sebagian";
    else if (full && ai.verdict === "bukan_bunpou") v = "bukan_bunpou";
    else if (!ai && pv === "bukan_bunpou") v = "bukan_bunpou";
    else v = "benar";
    const pick = (a, b) => String(a || b || "").trim();
    /* v3.3: ringkasan dibuat dari koreksi yang benar-benar lolos validasi, supaya selalu cocok dengan kartu */
    const jl = [];
    kes.forEach((k) => {
      const l = (JENIS[k.jenis] || "Lainnya").toLowerCase();
      if (jl.indexOf(l) < 0) jl.push(l);
    });
    const ringkasan = kes.length
      ? v === "salah"
        ? "Masih ada " +
          kes.length +
          " bagian yang perlu diperbaiki (" +
          jl.join(", ") +
          "). Pelan-pelan ya, semangat! 🌸"
        : kes.length === 1
        ? "Hampir benar! Tinggal 1 bagian " +
          jl[0] +
          " yang perlu diperbaiki. Semangat! 🌸"
        : "Hampir benar! Ada " +
          kes.length +
          " bagian yang perlu diperbaiki (" +
          jl.join(", ") +
          "). Semangat! 🌸"
      : v === "bukan_bunpou"
      ? pick(ai && ai.ringkasan, prev && prev.ringkasan) ||
        "Ini sepertinya bukan catatan bunpou."
      : "";
    const apresiasi =
      !kes.length && v === "benar"
        ? pick(ai && ai.apresiasi, prev && prev.apresiasi) ||
          "Sugoi, tulisanmu sudah benar! 🌸"
        : "";
    const review = cleanReview({
      verdict: v,
      ringkasan: ringkasan,
      apresiasi: apresiasi,
      kesalahan: kes,
      saran: sar,
    });
    return {
      review: review,
      lc: lc,
      hist: updateHist(prevHist, review.kesalahan, text, Date.now()),
    };
  }
  /* riwayat: catat kesalahan baru; tandai "sudah diperbaiki" kalau tidak muncul lagi */
  function updateHist(prevHist, kes, text, now) {
    const hist = (prevHist || []).map((e) => Object.assign({}, e));
    const key = (q, f, h) =>
      strip(q) + "\u0001" + strip(f) + "\u0001" + (h || "");
    const curK = new Set(kes.map((k) => key(k.kutipan, k.perbaikan, k.h)));
    const tn = strip(text);
    hist.forEach((e) => {
      if (!e.r && !curK.has(key(e.q, e.f, e.h))) {
        e.r = now;
        e.ok = e.f && tn.indexOf(strip(e.f)) >= 0 ? 1 : 0;
      }
    });
    const open = new Set(
      hist.filter((e) => !e.r).map((e) => key(e.q, e.f, e.h))
    );
    kes.forEach((k) => {
      const kk = key(k.kutipan, k.perbaikan, k.h);
      if (open.has(kk)) return;
      open.add(kk);
      hist.push({
        q: String(k.kutipan || "").slice(0, 200),
        f: String(k.perbaikan || "").slice(0, 300),
        j: k.jenis,
        a: String(k.alasan || "").slice(0, 300),
        h: k.h || "",
        d: now,
        r: 0,
        ok: 0,
      });
    });
    while (hist.length > 40) {
      let i = hist.findIndex((e) => e.r);
      if (i < 0) i = 0;
      hist.splice(i, 1);
    }
    return hist;
  }
  function applyBuilt(s, text, b) {
    if (String(s.more || "").trim()) {
      s.text = text;
      s.more = "";
    }
    s.stale = false;
    s.review = b.review;
    s.lc = b.lc;
    s.hist = b.hist;
    s.reviewedAt = Date.now();
    s.editing = false;
    delete s.orig;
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
    return { html: h, loc: loc, iss: issues };
  }

  /* v3.1: cari kutipan di dalam satu baris, spasi diabaikan. Mengembalikan [awal, akhir] dalam tulisan penuh. */
  function findInLine(line, q, used, base) {
    const idx = [];
    let st = "";
    for (let i = 0; i < line.length; i++) {
      if (!/\s/.test(line[i])) {
        st += line[i];
        idx.push(i);
      }
    }
    const qs = strip(q);
    if (!qs) return null;
    let p = st.indexOf(qs);
    while (p >= 0) {
      const a = base + idx[p],
        b = base + idx[p + qs.length - 1] + 1;
      if (!used.some((u) => a < u[1] && b > u[0])) return [a, b];
      p = st.indexOf(qs, p + 1);
    }
    return null;
  }
  /* v3.1: daftar kesalahan yang MASIH berlaku di tulisan sekarang. Setiap kesalahan menempel ke barisnya lewat sidik baris (h): kalau barisnya sudah kamu ubah, kesalahannya tidak ditampilkan lagi di kertas (tetap ada di Riwayat). Penanda tidak lagi bergeser ke tempat lain. */
  function liveList(s) {
    const r = s && s.review;
    if (!r || !r.kesalahan.length) return [];
    const text = String(s.text || "");
    const lines = text.split("\n"),
      starts = [];
    let off = 0;
    lines.forEach((l) => {
      starts.push(off);
      off += l.length + 1;
    });
    const hs = lines.map((l) => (l.trim() ? lnHash(l) : ""));
    const used = [],
      out = [];
    r.kesalahan.forEach((k) => {
      const q = String(k.kutipan || "").trim();
      const b = (k.baris || 0) - 1;
      const cand = [];
      hs.forEach((h, i) => {
        if (!h) return;
        if (k.h) {
          if (h === k.h) cand.push(i);
        } else if (q && strip(lines[i]).indexOf(strip(q)) >= 0) cand.push(i);
      });
      if (!cand.length) return;
      cand.sort((x, y) => Math.abs(x - b) - Math.abs(y - b));
      let rng = null;
      for (const i of cand) {
        rng = findInLine(lines[i], q, used, starts[i]);
        if (rng) break;
      }
      /* kutipan tidak ketemu persis (mis. beda spasi): tandai seluruh baris itu, tetap di barisnya */
      if (!rng && k.h) {
        for (const i of cand) {
          const ln = lines[i];
          const a0 = ln.search(/\S/);
          if (a0 < 0) continue;
          const a = starts[i] + a0,
            e = starts[i] + ln.replace(/\s+$/, "").length;
          if (!used.some((u) => a < u[1] && e > u[0])) {
            rng = [a, e];
            break;
          }
        }
      }
      if (rng) used.push(rng);
      out.push({ k: k, rng: rng });
    });
    out.sort((x, y) =>
      x.rng && y.rng ? x.rng[0] - y.rng[0] : x.rng ? -1 : y.rng ? 1 : 0
    );
    return out;
  }

  /* v3.0: penanda untuk satu kertas. Kalau Hana bilang BENAR semua, seluruh tulisan (tanpa spasi di ujung) ditandai satu blok hijau; selain itu pakai penanda lonjong / kotak pada bagian yang salah. Kalau tulisan sudah berubah setelah diperiksa (stale), tanda hijau tidak dipasang supaya tidak menyesatkan. v3.1: penanda salah dihitung dari liveList (menempel ke baris). */
  function reviewMark(s, si) {
    const r = s.review;
    if (r && r.verdict === "benar" && !r.kesalahan.length) {
      const t = String(s.text || "");
      const a = t.search(/\S/);
      const b = t.replace(/\s+$/, "").length;
      if (!s.stale && a >= 0 && b > a)
        return { html: "", loc: [[a, b]], iss: [{ ok: 1 }] };
      return { html: "", loc: [], iss: [] };
    }
    const L = liveList(s);
    return {
      html: "",
      loc: L.map((x) => x.rng),
      iss: L.map((x) => x.k),
    };
  }

  /* v2.9: bentuk penanda (lonjong / kotak) dan ikon catatan kaki. v3.0: "g" = hijau (semua benar) */
  const shapeOf = (is) =>
    is && is.ok
      ? "g"
      : is &&
        (is.jenis === "partikel" ||
          is.jenis === "bentuk_kata" ||
          is.jenis === "kosakata")
      ? "o"
      : "b";
  const fpHTML = (i, si, is) =>
    '<span class="bn-fp" data-s="' +
    si +
    '" data-i="' +
    i +
    '" data-k="' +
    shapeOf(is) +
    '" role="button" aria-label="Catatan kaki ' +
    (i + 1) +
    '">' +
    FP_SVG +
    '<b class="bn-fpn">' +
    (i + 1) +
    "</b></span>";
  /* v3.1: tombol kecil berlabel di bawah tulisan untuk membuka modal koreksi + riwayat. Hanya muncul kalau TIDAK ada penanda di dalam tulisan (mis. semua baris yang dikoreksi sudah diubah, bukan bunpou, atau hanya ada saran). Tidak ada lagi ikon kaki polos di baris kosong. */
  function endFootHTML(s, si, mk) {
    const r = s.review;
    if (!r) return "";
    const loc = mk && mk.loc ? mk.loc : [];
    if (loc.some(Boolean)) return "";
    const adaIsi =
      r.verdict === "bukan_bunpou" ||
      r.saran.length ||
      r.kesalahan.length ||
      (s.hist && s.hist.length) ||
      (r.verdict === "benar" && !r.kesalahan.length);
    if (!adaIsi) return "";
    return (
      '<div class="bn-fnrow"><button type="button" class="bn-fnbtn" data-act="foot" data-s="' +
      si +
      '" data-i="-1" aria-label="Lihat koreksi dan riwayat Hana">' +
      FP_SVG +
      "<span>Lihat koreksi &amp; riwayat</span></button></div>"
    );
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
  /* s = {text,fmt,imgs}. mk = hasil reviewMark (opsional, untuk penanda dari Hana). edit = true untuk editor. */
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
        const is = mk.iss && mk.iss[m.i];
        out +=
          '<mark class="bn-mk" data-s="' +
          si +
          '" data-i="' +
          m.i +
          '" data-k="' +
          shapeOf(is) +
          '">' +
          inner +
          "</mark>" +
          (m.e <= a1 ? fpHTML(m.i, si, is) : "");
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
  /* v2.9: status koreksi Hana yang bisa diminimize */
  let thinkMin = false /* modal "Hana sedang mengoreksi" sedang diminimize */,
    thinkTime = "" /* teks waktu di label doodle */,
    checkId = "" /* id catatan yang sedang dikoreksi */,
    checkSec =
      -1 /* v3.0: nomor kertas yang sedang dikoreksi (hanya kertas ini yang diperiksa & diberi label) */,
    pillT = 0;
  const flt = { sort: "new", range: "all", from: "", to: "" };
  const st = {
    loading: false,
    loadErr: "",
    checking: false,
    idx: -1,
    err: "",
    needKey: false,
  };
  /* catatan yang sedang dibuka = catatan yang sedang dikoreksi Hana? (kalau iya, tulisannya dikunci sampai selesai) */
  const isLocked = () => !!(st.checking && cur && cur.id && cur.id === checkId);
  const calmMotion = () =>
    !!(
      window.matchMedia &&
      matchMedia("(prefers-reduced-motion: reduce)").matches
    );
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
      '<div class="bn-foot" id="bnFoot"></div>' +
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
    /* klik di area edit: Ubah, Coba Lagi, bohlam petunjuk, catatan kaki, gambar, undo/redo/tab */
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
    /* modal catatan kaki */
    $("bnFoot").addEventListener("click", (e) => {
      const el = $("bnFoot");
      if (e.target === el || e.target.closest("[data-fo]")) {
        closeFoot();
        return;
      }
      const tb = e.target.closest("[data-ftab]");
      if (tb) {
        switchFootTab(tb.dataset.ftab);
        return;
      }
      const j = e.target.closest("[data-jump]");
      if (j) jumpFoot(+j.dataset.jump);
    });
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
      /* v3.4: tombol EDIT judul buku di badge sampul, didahulukan supaya tidak ikut membuka buku */
      const ed = e.target.closest(".bn-tb-edit");
      if (ed) {
        e.preventDefault();
        e.stopPropagation();
        if (!ed.closest(".bn-bk-out")) askRenameBook(ed.dataset.id);
        return;
      }
      /* v2.8: tombol hapus di sampul didahulukan, supaya tidak ikut membuka buku. v3.4: tombol hapus kini ada di badge Edit | Hapus (kelas bn-tb-del) */
      const dl = e.target.closest(".bn-bk-del, .bn-tb-del");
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
    /* v2.9: ketuk kata yang ditandai / ikon telapak kaki = buka modal catatan kaki (didahulukan sebelum tombol lain). v3.0: tanda hijau (semua benar) tidak bisa diketuk, supaya ketuk pada tulisan tetap membuka mode ubah; yang membuka modal hanya ikon telapak kakinya. */
    const fpEl = e.target.closest(".bn-fp,.bn-mk");
    if (
      fpEl &&
      fpEl.dataset.s != null &&
      fpEl.dataset.i != null &&
      !(fpEl.matches && fpEl.matches('.bn-mk[data-k="g"]'))
    ) {
      openFoot(+fpEl.dataset.s, +fpEl.dataset.i);
      return;
    }
    const b = e.target.closest("[data-act]");
    if (b) {
      const a = b.dataset.act;
      if (a === "preview") {
        if (isLocked()) return;
        if (document.activeElement) document.activeElement.blur();
        page.classList.toggle("bn-preview");
        renderPage();
      } else if (a === "help") showHint();
      else if (a === "foot") openFoot(+b.dataset.s, +b.dataset.i);
      else if (a === "thinkMax") thinkMaximize();
      else if (a === "tools") toggleTools(true);
      else if (a === "undo") histStep(-1);
      else if (a === "redo") histStep(1);
      else if (a === "tab") doTab();
      else if (a === "editSec") {
        if (isLocked()) {
          toast("Hana masih mengoreksi catatan ini, tunggu sebentar ya 🌸");
          return;
        }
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
    const ed = view === "edit" && !isLocked() ? edEl() : null;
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
    const ed = view === "edit" && !isLocked() && !flip ? edEl() : null;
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
    /* v2.9: tanda doodle "Hana sedang mengoreksi" di tombol buku */
    if (!f.querySelector(".bn-fab-hana"))
      f.insertAdjacentHTML(
        "beforeend",
        '<span class="bn-fab-hana" aria-hidden="true">' + NIB_SVG + "</span>"
      );
    f.classList.toggle("bnf-hana", !!st.checking);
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
    if (busy || flip) {
      toast("Tunggu sebentar, Hana masih bekerja 🌸");
      return false;
    }
    closeConfirm();
    closeLight();
    closeFoot();
    /* v2.9: kalau Hana masih mengoreksi, modalnya ikut diminimize (koreksi tetap jalan di belakang) */
    if (st.checking) thinkSilentMin();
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
    closeFoot();
    page.classList.remove("open", "bn-fmt-on");
    document.body.classList.remove("bn-lock");
    abortFlip();
    /* v2.9: koreksi Hana yang sedang jalan TIDAK dihentikan; modalnya cukup disembunyikan */
    if (st.checking) thinkSilentMin();
    else thinkHide();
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
    if ($("bnFoot").classList.contains("open")) {
      closeFoot();
      stay();
      return;
    }
    /* v2.9: modal "Hana sedang mengoreksi" terbuka -> tombol kembali = minimize modal (koreksi tetap jalan) */
    if (thinkOpen()) {
      thinkMinimize();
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
  /* v3.4: judul yang tampil di sampul = judul BUKU (kalau sudah diisi), kalau belum = judul kertas pertama. Penanda jenis kertas yang tak terlihat dibuang. */
  const coverTitle = (n) =>
    String((n && (n.bookTitle || n.title)) || "Tanpa judul")
      .split(PAPER_MARK)
      .join("")
      .trim() || "Tanpa judul";
  /* v3.4: sampul buku baru. Struktur: .bn-book (kolom rak) > tombol buka (.bk4-open: jilid + sampul + label) + badge Edit | Hapus (.bk4-tools). Kelas c0..c3 tetap dipakai untuk variasi warna. */
  function bookHTML(n, i) {
    const t = coverTitle(n);
    const pcs = (n.sections || []).length || 1;
    return (
      '<div class="bn-book bk4 c' +
      (i % 4) +
      '" data-id="' +
      esc(n.id) +
      '" style="animation-delay:' +
      Math.min(i, 8) * 0.05 +
      's">' +
      '<button type="button" class="bk4-open" aria-label="Buka buku ' +
      esc(t) +
      '">' +
      '<span class="bk4-spine" aria-hidden="true"><i></i><i></i><i></i></span>' +
      '<span class="bk4-cover">' +
      '<span class="bk4-wm" aria-hidden="true">文法</span>' +
      '<span class="bk4-label">' +
      '<i class="bk4-tape" aria-hidden="true"></i>' +
      '<span class="bk4-meta"><em>文法</em><small>' +
      pcs +
      " kertas</small></span>" +
      '<b class="bk4-t">' +
      esc(t) +
      "</b>" +
      '<span class="bk4-rule" aria-hidden="true"></span>' +
      '<span class="bk4-p">' +
      esc(preview(n.body)) +
      "</span>" +
      "</span>" +
      '<span class="bk4-foot">' +
      chipHTML(n) +
      "<small>" +
      esc(fmtDate(noteTs(n))) +
      " · " +
      esc(fmtTime(noteTs(n))) +
      "</small></span>" +
      "</span>" +
      "</button>" +
      /* v3.4: badge Edit | Hapus. Keduanya tombol SENDIRI (bukan di dalam tombol buka) supaya ketukannya tidak ikut membuka buku */
      '<div class="bk4-tools" role="group" aria-label="Aksi buku">' +
      '<button type="button" class="bn-tb-edit" data-id="' +
      esc(n.id) +
      '" aria-label="Ubah judul buku ' +
      esc(t) +
      '" title="Ubah judul buku"><i class="fa-solid fa-pen"></i>Edit</button>' +
      '<i class="bk4-div" aria-hidden="true"></i>' +
      '<button type="button" class="bn-tb-del" data-id="' +
      esc(n.id) +
      '" aria-label="Hapus buku ' +
      esc(t) +
      '" title="Hapus buku"><i class="fa-solid fa-trash-can"></i>Hapus</button>' +
      "</div>" +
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
    if (mb) mb.disabled = view === "edit" && busy;
    if (view !== "edit") {
      bar.innerHTML = "";
      bar.classList.add("hidden");
      return;
    }
    bar.classList.remove("hidden");
    /* v2.9: selama Hana mengoreksi (modal minimize / maximize), tombol Periksa dikunci supaya tidak ditekan berulang kali */
    const chk = st.checking;
    bar.innerHTML =
      '<button type="button" class="bn-btn ghost" data-act="save"><i class="fa-regular fa-floppy-disk"></i> Simpan</button>' +
      '<button type="button" class="bn-btn" data-act="saveCheck">' +
      (chk
        ? '<i class="fa-solid fa-spinner fa-spin"></i> Dikoreksi…'
        : '<i class="fa-solid fa-wand-magic-sparkles"></i> Periksa') +
      "</button>";
    bar.querySelectorAll(".bn-btn").forEach((b) => {
      b.disabled = busy || (b.dataset.act === "saveCheck" ? chk : isLocked());
    });
  }
  function showList() {
    abortFlip();
    clearDraft();
    closeLight();
    closeFoot();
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
  /* v2.9: warna tulisan user dibaca sekali, dipakai untuk teks Hana supaya sama persis (hitam) */
  function syncInk() {
    try {
      if (!page) return;
      const el = page.querySelector("#bnLive .bn-text, #bnLive .bn-body");
      if (el) {
        const c = getComputedStyle(el).color;
        if (c) page.style.setProperty("--bn-ink", c);
      }
    } catch (_) {}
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
    syncInk();
    syncThinkChip();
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
    const lock = isLocked();
    const editable = live && !(s.review && !s.editing) && !lock;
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
          '"' +
          (lock ? " readonly" : "") +
          ">"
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
            '"' +
            (lock ? " readonly" : "") +
            ">"
          : '<span class="bn-cont-t">' +
            esc(judul || "Tanpa judul") +
            "</span>") +
        '<span class="bn-cont-tag' +
        (s.title ? " hidden" : "") +
        '">~ lanjutan ~</span></div>';
    }
    const moreEd = lock ? "false" : "plaintext-only";
    if (s.review && (!s.editing || !live)) {
      /* v3.0: tidak ada lagi kotak "Koreksi Hana" di bawah tulisan. Tanda ada di dalam tulisan (lonjong / kotak / hijau + ikon kaki) */
      const mk = reviewMark(s, i);
      h +=
        '<div class="bn-text"' +
        (live ? ' data-act="editSec" data-s="' + i + '"' : "") +
        ">" +
        richHTML(s, mk, false, i) +
        "</div>" +
        endFootHTML(s, i, mk) +
        (live
          ? '<div class="bn-more" contenteditable="' +
            moreEd +
            '" spellcheck="false" data-s="' +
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
        (lock ? "false" : "true") +
        '" role="textbox" aria-multiline="true" aria-label="Isi catatan" spellcheck="false">' +
        richHTML(s, null, true, i) +
        "</div>" +
        (s.review
          ? '<div class="bn-more" contenteditable="' +
            moreEd +
            '" spellcheck="false" data-s="' +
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
      '<p style="margin-bottom:12px">Tulis dulu di kertas, lalu tekan Periksa. Hana hanya memeriksa kertas yang sedang kamu buka, dan baris yang tidak berubah tidak diperiksa ulang supaya vonisnya tetap konsisten. Bagian yang salah ditandai lingkaran / kotak dan ikon telapak kaki; ketuk ikonnya untuk membaca koreksi lengkap dan riwayatnya. Kalau semuanya benar, seluruh tulisan diberi tanda hijau dengan satu ikon telapak kaki di ujungnya. Selagi Hana bekerja, modalnya bisa di-minimize supaya kamu bisa membaca kertas lain. Kertas penuh? Geser kertas ke kiri untuk kertas baru dan ke kanan untuk kembali. Blok tulisan untuk membuka editor: tebal, miring, coret, warna, atau sisipkan gambar di bawahnya (gambar tidak dibaca Hana). Gambar dan coretan otomatis terkunci: ketuk sekali untuk mengaturnya, ketuk di luar untuk mengunci lagi. Di pojok kiri bawah kertas ada Undo, Redo, dan Tab.</p>' +
      '<div class="tags"><span>Partikel</span><span>Bentuk kata</span><span>Urutan kata</span><span>Terjemahan</span><span>Penjelasan aturan</span></div>' +
      '<button type="button" class="bn-btn" data-c="no" style="width:100%;min-height:46px">Mengerti</button></div>';
    c.classList.add("open");
    c.onclick = (e) => {
      const b = e.target.closest("[data-c]");
      if ((b && b.dataset.c === "no") || e.target === c) closeConfirm();
    };
  }

  /* ---------- v2.9: modal "Hana sedang mengoreksi tulisanmu…" yang bisa di-MINIMIZE / MAXIMIZE ---------- */
  const thinkOpen = () => {
    const t = $("bnThink");
    return !!(
      t &&
      t.classList.contains("open") &&
      !t.classList.contains("bn-hid") &&
      !thinkMin
    );
  };
  function thinkShow(sub) {
    const t = $("bnThink");
    if (!t) return;
    thinkMin = false;
    t.classList.remove("bn-hid");
    t.innerHTML =
      '<div class="bn-tbox bn-hx">' +
      '<button type="button" class="bn-hx-mn" aria-label="Kecilkan, Hana tetap bekerja" title="Kecilkan"><i class="fa-solid fa-minus"></i></button>' +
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
    t.querySelector(".bn-hx-mn").onclick = thinkMinimize;
    t.classList.add("open");
  }
  function thinkSub(txt) {
    const e = $("bnThinkPg");
    if (e) e.textContent = txt;
  }
  function thinkHide() {
    const t = $("bnThink");
    thinkMin = false;
    thinkTime = "";
    if (t) {
      t.classList.remove("open", "bn-hid");
      t.innerHTML = "";
    }
    syncThinkChip();
  }
  /* sembunyikan modal tanpa animasi (dipakai saat kertas / buku ditutup atau di-minimize) */
  function thinkSilentMin() {
    const t = $("bnThink");
    if (!t || !st.checking) return;
    thinkMin = true;
    t.classList.add("bn-hid");
  }
  const CHIP_HTML =
    NIB_SVG + '<span class="tx">Hana koreksi</span><span class="tm"></span>';
  function updateChip() {
    const e = page && page.querySelector(".bn-hx-chip .tm");
    if (e) e.textContent = thinkTime;
  }
  function setThinkTime(v) {
    thinkTime = v;
    updateChip();
  }
  /* label doodle di kertas: hanya ada selama modal diminimize, catatan yang dibuka sedang dikoreksi, DAN kertas yang tampil adalah kertas yang sedang diperiksa (v3.0) */
  function syncThinkChip() {
    if (!page) return;
    const host = page.querySelector("#bnLive .bn-paper");
    const want = !!(host && thinkMin && isLocked() && pg === checkSec);
    page.querySelectorAll(".bn-hx-chip").forEach((c) => {
      if (!want || c.parentNode !== host) c.remove();
    });
    if (!want) return;
    if (!host.querySelector(".bn-hx-chip")) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "bn-hx-chip";
      b.setAttribute("data-act", "thinkMax");
      b.setAttribute("aria-label", "Lihat progres koreksi Hana");
      b.innerHTML = CHIP_HTML;
      host.appendChild(b);
      updateChip();
    }
  }
  function thinkMinimize() {
    const t = $("bnThink");
    if (!t || thinkMin || !st.checking) return;
    const box = t.querySelector(".bn-hx");
    thinkMin = true;
    syncThinkChip();
    const chip = page && page.querySelector(".bn-hx-chip");
    if (!box || !chip || calmMotion() || !box.animate) {
      t.classList.add("bn-hid");
      return;
    }
    const a = box.getBoundingClientRect(),
      c = chip.getBoundingClientRect();
    const dx = c.left + c.width / 2 - (a.left + a.width / 2),
      dy = c.top + c.height / 2 - (a.top + a.height / 2);
    const sc = Math.max(0.06, c.width / Math.max(1, a.width));
    chip.style.opacity = "0"; /* label muncul saat modal tiba di sana */
    const an = box.animate(
      [
        { transform: "translate(0,0) scale(1)", opacity: 1 },
        {
          transform: "translate(" + dx + "px," + dy + "px) scale(" + sc + ")",
          opacity: 0.1,
        },
      ],
      { duration: 420, easing: "cubic-bezier(.55,.05,.7,.3)", fill: "forwards" }
    );
    const bd = t.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 420,
      easing: "ease-in",
      fill: "forwards",
    });
    an.onfinish = () => {
      try {
        an.cancel();
        bd.cancel();
      } catch (_) {}
      if (thinkMin && st.checking) t.classList.add("bn-hid");
      chip.style.opacity = "";
      chip.classList.add("pop");
      setTimeout(() => chip.classList.remove("pop"), 650);
    };
  }
  function thinkMaximize() {
    const t = $("bnThink");
    if (!t || !thinkMin || !st.checking) return;
    const box = t.querySelector(".bn-hx");
    const chip = page && page.querySelector(".bn-hx-chip");
    const c = chip ? chip.getBoundingClientRect() : null;
    thinkMin = false;
    t.classList.remove("bn-hid");
    if (box && c && box.animate && !calmMotion()) {
      const a = box.getBoundingClientRect();
      const dx = c.left + c.width / 2 - (a.left + a.width / 2),
        dy = c.top + c.height / 2 - (a.top + a.height / 2);
      const sc = Math.max(0.06, c.width / Math.max(1, a.width));
      box.animate(
        [
          {
            transform: "translate(" + dx + "px," + dy + "px) scale(" + sc + ")",
            opacity: 0.1,
          },
          { transform: "translate(0,0) scale(1)", opacity: 1 },
        ],
        { duration: 480, easing: "cubic-bezier(.2,.9,.25,1.12)" }
      );
      t.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
    }
    syncThinkChip();
  }
  /* notifikasi kecil (di luar halaman buku) saat koreksi selesai dan user sedang di tempat lain */
  function hidePill() {
    const p = document.getElementById("bnPill");
    if (p) p.classList.remove("on");
    clearTimeout(pillT);
  }
  function notifyHana(title, msg, id) {
    let p = document.getElementById("bnPill");
    if (!p) {
      p = document.createElement("button");
      p.type = "button";
      p.id = "bnPill";
      p.className = "bn-pill";
      document.body.appendChild(p);
    }
    p.innerHTML =
      '<span class="ic">' +
      FP_SVG +
      '</span><span class="tx"><b>' +
      esc(title) +
      "</b><small>" +
      esc(msg) +
      '</small></span><i class="fa-solid fa-chevron-right go"></i>';
    p.onclick = () => {
      hidePill();
      openResult(id);
    };
    p.classList.remove("on");
    void p.offsetWidth;
    p.classList.add("on");
    clearTimeout(pillT);
    pillT = setTimeout(hidePill, 7000);
  }
  function openResult(id) {
    if (isOpen()) {
      if (view === "edit" && cur && cur.id === id) return;
      if (view === "edit" && dirty) {
        toast("Simpan dulu catatanmu yang sekarang ya 🌸");
        return;
      }
      if (notes.some((x) => x.id === id)) openNote(id);
      return;
    }
    if (minimized && cur && cur.id === id) {
      openPage();
      return;
    }
    openPage().then(() => {
      try {
        if (
          isOpen() &&
          view === "edit" &&
          !dirty &&
          cur &&
          !hasContent(cur) &&
          notes.some((x) => x.id === id)
        )
          openNote(id);
      } catch (_) {}
    });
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
  /* ---------- v2.9: modal catatan kaki (rincian koreksi Hana). v3.0: ringkasan di kertas dihapus, semua rincian hanya ada di modal ini. v3.1: tab Terbaru + Riwayat, hanya menampilkan kesalahan yang barisnya masih sama, SALAH dan SARAN dipisah. ---------- */
  function footHTML(s, si) {
    const r = s.review;
    const vt = VTAG[r.verdict] || VTAG.sebagian;
    const L = liveList(s);
    const n = L.length;
    const stale = !!s.stale;
    const hist = (s.hist || []).slice();
    const curH = new Set(
      String(s.text || "")
        .split("\n")
        .map((l) => (l.trim() ? lnHash(l) : ""))
        .filter(Boolean)
    );
    const hidden = Math.max(0, r.kesalahan.length - n);
    const full = String(
      (r.verdict === "benar" ? r.apresiasi || r.ringkasan : r.ringkasan) || ""
    ).trim();
    let sub;
    if (n) sub = n + " catatan kaki di kertas ini";
    else if (r.kesalahan.length) sub = "Baris yang dikoreksi sudah kamu ubah";
    else sub = "Tidak ada yang perlu diperbaiki";
    let h = '<div class="bn-fo-sheet" role="dialog" aria-label="Koreksi Hana">';
    h +=
      '<div class="bn-fo-h"><span class="bn-fo-av">' +
      FP_SVG +
      '</span><div class="bn-fo-t"><b>Koreksi Hana</b><small>' +
      esc(sub) +
      '</small></div><button type="button" class="bn-fo-x" data-fo="close" aria-label="Tutup"><i class="fa-solid fa-xmark"></i></button></div>';
    if (hist.length)
      h +=
        '<div class="bn-fo-tabs"><button type="button" class="on" data-ftab="now">Terbaru</button><button type="button" data-ftab="his">Riwayat<i>' +
        hist.length +
        "</i></button></div>";
    if (n > 1) {
      h += '<div class="bn-fo-jump">';
      L.forEach((x, j) => {
        h +=
          '<button type="button" data-jump="' +
          j +
          '">' +
          FP_SVG +
          (j + 1) +
          "</button>";
      });
      h += "</div>";
    }
    h += '<div class="bn-fo-body"><div class="bn-fo-pane" data-pane="now">';
    if (stale)
      h +=
        '<div class="bn-fo-note">Tulisanmu sudah berubah sejak diperiksa. Tekan <b>Periksa</b> untuk mengecek bagian yang baru; baris yang tidak berubah tetap memakai hasil yang sama.</div>';
    if (full && !stale)
      h +=
        '<div class="bn-fo-sum"><span class="bn-fo-tag ' +
        vt[0] +
        '">' +
        vt[1] +
        "</span><p>" +
        esc(full) +
        "</p></div>";
    L.forEach((x, j) => {
      const k = x.k;
      h +=
        '<article class="bn-fo-card" data-i="' +
        j +
        '" data-k="' +
        shapeOf(k) +
        '"><div class="bn-fo-ch"><span class="bn-fo-no">' +
        (j + 1) +
        '</span><span class="bn-fo-ty">' +
        esc(JENIS[k.jenis] || "Lainnya") +
        "</span>" +
        (x.rng ? "" : "<em>(tidak bisa ditandai di tulisan)</em>") +
        "</div>";
      if (k.kutipan)
        h +=
          '<div class="bn-fo-r"><span class="bn-fo-tag bad">✗ SALAH</span><s>' +
          esc(k.kutipan) +
          "</s></div>";
      if (k.perbaikan)
        h +=
          '<div class="bn-fo-r"><span class="bn-fo-tag ok">✓ BENAR</span><mark>' +
          esc(k.perbaikan) +
          "</mark></div>";
      h +=
        '<p class="bn-fo-why"><b>💬 Catatan Hana (' +
        esc(JENIS[k.jenis] || "Lainnya") +
        "):</b> " +
        esc(k.alasan) +
        "</p></article>";
    });
    if (hidden && n)
      h +=
        '<div class="bn-fo-note">' +
        hidden +
        " koreksi lain ada di baris yang sudah kamu ubah. Lihat di tab Riwayat.</div>";
    if (r.saran.length) {
      h +=
        '<div class="bn-fo-sar"><b>💡 Saran Hana (opsional, bukan salah):</b><ul>';
      r.saran.forEach((x) => {
        h += "<li>" + esc(x) + "</li>";
      });
      h += "</ul></div>";
    }
    h += "</div>";
    if (hist.length) {
      h += '<div class="bn-fo-pane" data-pane="his" hidden>';
      const rank = (e) => (e.r ? 1 : 0);
      hist.sort((a, b) =>
        rank(a) !== rank(b) ? rank(a) - rank(b) : (b.r || b.d) - (a.r || a.d)
      );
      hist.forEach((e) => {
        const stt = e.r ? "fixed" : curH.has(e.h) ? "open" : "edit";
        const lbl =
          stt === "fixed"
            ? "✓ Sudah diperbaiki"
            : stt === "open"
            ? "● Belum diperbaiki"
            : "✎ Baris diubah, belum dicek ulang";
        h +=
          '<article class="bn-fo-hi" data-st="' +
          stt +
          '"><div class="bn-fo-hi-top"><span class="bn-fo-st ' +
          stt +
          '">' +
          lbl +
          "</span><small>Ditemukan " +
          esc(fmtDate(e.d)) +
          "</small></div>" +
          '<div class="bn-fo-r"><span class="bn-fo-tag bad">SEBELUM</span><s>' +
          esc(e.q) +
          "</s></div>" +
          (e.f
            ? '<div class="bn-fo-r"><span class="bn-fo-tag ok">SESUDAH</span><mark>' +
              esc(e.f) +
              "</mark></div>"
            : "") +
          '<p class="bn-fo-why"><b>' +
          esc(JENIS[e.j] || "Lainnya") +
          ":</b> " +
          esc(e.a) +
          "</p>" +
          (e.r
            ? '<small class="bn-fo-hi-fix">Diperbaiki ' +
              esc(fmtDate(e.r)) +
              (e.ok ? " · sesuai saran Hana" : "") +
              "</small>"
            : "") +
          "</article>";
      });
      h += "</div>";
    }
    h +=
      '</div><div class="bn-fo-f"><button type="button" class="bn-fo-ok" data-fo="close">Mengerti 🌸</button></div></div>';
    return h;
  }
  function switchFootTab(t) {
    const el = $("bnFoot");
    if (!el) return;
    el.querySelectorAll("[data-ftab]").forEach((b) =>
      b.classList.toggle("on", b.dataset.ftab === t)
    );
    el.querySelectorAll(".bn-fo-pane").forEach((p) => {
      p.hidden = p.dataset.pane !== t;
    });
    const j = el.querySelector(".bn-fo-jump");
    if (j) j.hidden = t !== "now";
    const bd = el.querySelector(".bn-fo-body");
    if (bd) bd.scrollTop = 0;
  }
  function jumpFoot(j) {
    const el = $("bnFoot");
    if (!el) return;
    const body = el.querySelector(".bn-fo-body");
    const card = el.querySelector('.bn-fo-card[data-i="' + j + '"]');
    if (!body || !card) return;
    try {
      body.scrollTo({
        top: Math.max(0, card.offsetTop - 12),
        behavior: "smooth",
      });
    } catch (_) {
      body.scrollTop = Math.max(0, card.offsetTop - 12);
    }
    card.classList.remove("hl");
    void card.offsetWidth;
    card.classList.add("hl");
  }
  function openFoot(si, idx) {
    const s = cur && cur.sections[si];
    const el = $("bnFoot");
    if (!s || !s.review || !el) return;
    try {
      if (document.activeElement && document.activeElement.blur)
        document.activeElement.blur();
    } catch (_) {}
    el.innerHTML = footHTML(s, si);
    el.classList.add("open");
    if (idx >= 0) setTimeout(() => jumpFoot(idx), 120);
  }
  function closeFoot() {
    const el = $("bnFoot");
    if (el) {
      el.classList.remove("open");
      el.innerHTML = "";
    }
  }

  /* ---------- balik kertas: geser kiri/kanan ---------- */
  function onPD(e) {
    /* v2.9: kertas tetap bisa digeser / dibaca selama Hana mengoreksi */
    if (flip || !cur || view !== "edit") return;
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
      if (isLocked()) {
        toast("Tunggu Hana selesai mengoreksi dulu ya 🌸");
        return false;
      }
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
  /* check=false -> Simpan: hanya menyimpan + toast. check=true -> Periksa: simpan lalu Hana mengoreksi KERTAS YANG SEDANG DIBUKA saja (v3.0). skipWarn=true -> lewati peringatan "sepertinya bukan bunpou" (dipakai setelah user menekan Lanjutkan). */
  async function saveCurrent(check, skipWarn) {
    if (busy || flip || !cur) return;
    /* v2.9: selama Hana mengoreksi, Periksa dikunci; Simpan dikunci hanya untuk catatan yang sedang dikoreksi */
    if (st.checking && (check || (cur.id && cur.id === checkId))) {
      toast("Hana masih mengoreksi, tunggu sebentar ya 🌸");
      return;
    }
    const a = getAuth();
    if (!a) {
      toast("Login dulu ya 🌸");
      return;
    }
    const title = String(cur.title || "").trim();
    const saved = [];
    const curBlank = !String((cur.sections[pg] || {}).text || "").trim();
    let np = 0,
      chkIdx = -1; /* v3.0: nomor kertas aktif di dalam daftar yang disimpan */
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
        lc: s.lc || [],
        hist: s.hist || [],
      });
      if (i <= pg) np = saved.length - 1;
      if (i === pg) chkIdx = saved.length - 1;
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
    /* v3.0: Periksa di kertas yang masih kosong = tidak ada yang diperiksa (dan tidak memakai kuota) */
    if (check && chkIdx < 0) {
      toast(
        "Kertas ini masih kosong. Tulis dulu di kertas ini, lalu tekan Periksa 🌸"
      );
      return;
    }
    /* Periksa pada tulisan tanpa huruf Jepang: tanya dulu, supaya kuota Hana tidak terbuang */
    if (check && !skipWarn) {
      const cs = chkIdx >= 0 ? saved[chkIdx] : null;
      if (cs && perlu(cs) && !looksBunpou(merged(cs))) {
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
      /* v3.4: judul buku (sampul) ikut tersimpan, supaya tidak hilang saat catatan disimpan ulang */
      bookTitle: String(cur.bookTitle || "").trim(),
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
    /* v3.0: hanya kertas yang sedang dibuka yang dicek */
    const tgt = chkIdx >= 0 ? cur.sections[chkIdx] : null;
    const need = !!(tgt && merged(tgt).trim() && perlu(tgt));
    if (check) {
      if (need) {
        await runReviews(chkIdx);
      } else {
        toast("Kertas ini sudah diperiksa Hana ✓");
        renderPage();
        renderBar();
      }
    } else {
      toast("Catatan berhasil disimpan ✓");
      renderPage();
      renderBar();
    }
  }
  /* v3.0: onlyIdx = nomor kertas yang diperiksa. Kosong = kertas yang sedang dibuka. Kertas lain TIDAK ikut dikirim ke Gemini. v3.1: baris yang tidak berubah memakai hasil cache; kalau tidak ada baris baru, Gemini tidak dipanggil sama sekali. */
  async function runReviews(onlyIdx) {
    if (!cur || !cur.id || st.checking) return;
    const a = getAuth();
    if (!a) return;
    const target = cur;
    const only = onlyIdx == null ? pg : onlyIdx;
    const todo = [];
    const so = target.sections[only];
    if (so && merged(so).trim() && perlu(so)) {
      /* v3.1: tidak ada baris baru -> susun hasil dari cache, tanpa Gemini */
      const t1 = merged(so),
        p1 = planCheck(t1, so.lc);
      if (!p1.fresh.length && so.lc && so.lc.length) {
        applyBuilt(so, t1, buildReview(t1, p1, null, so.review, so.hist));
        upsert(target);
        fb(notePath(a.key, target.id), "PATCH", {
          sections: dbSections(target),
          body: joinBody(target.sections.map((x) => ({ text: merged(x) }))),
          updatedAt: Date.now(),
        }).catch(() => {
          if (isOpen()) toast("Hasil periksa gagal disimpan ke akun");
        });
        toast("Tidak ada baris baru, hasil koreksi tetap sama ✓");
        renderPage();
        renderBar();
        return;
      }
      todo.push(only);
    }
    if (!todo.length) {
      renderPage();
      renderBar();
      return;
    }
    st.checking = true;
    checkId = target.id;
    checkSec = only;
    st.err = "";
    st.needKey = false;
    thinkTime = "";
    renderPage();
    renderBar();
    syncFab();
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
        setThinkTime("kirim " + d + " dtk");
        await Promise.race([
          sleep(1000),
          new Promise((r) => sig.addEventListener("abort", r, { once: true })),
        ]);
      }
      box.classList.remove("jeda");
      thinkSub(teks);
    }
    const t0 = Date.now();
    setThinkTime("0 dtk");
    clearInterval(tickT);
    tickT = setInterval(() => {
      const sec = Math.round((Date.now() - t0) / 1000);
      const e = $("bnThinkSec");
      if (e) e.textContent = sec + " dtk";
      setThinkTime(sec + " dtk");
    }, 1000);
    for (let k = 0; k < todo.length; k++) {
      const i = todo[k];
      if (todo.length > 1)
        thinkSub("Kertas " + (k + 1) + " dari " + todo.length);
      const s = target.sections[i];
      if (sig.aborted) break;
      try {
        /* v3.1: hanya baris baru / yang diedit yang diminta diperiksa; baris lain memakai cache */
        const txt = merged(s);
        const pl = planCheck(txt, s.lc);
        let r = null;
        if (pl.fresh.length) {
          r = await askHana({
            title: secTitle(target, i),
            body: txt,
            focus:
              pl.fresh.length < pl.uniq ? pl.fresh.map((x) => x + 1) : null,
          });
          if (sig.aborted) break;
        }
        applyBuilt(s, txt, buildReview(txt, pl, r, s.review, s.hist));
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
    checkId = "";
    checkSec = -1;
    thinkHide();
    batal = null;
    syncFab();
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
    /* v2.9: kalau user sempat membuka catatan yang sama (objek berbeda) selagi menunggu, ambil hasilnya */
    const same = !!(cur && cur.id === target.id);
    if (same && cur !== target && !dirty) {
      const sv = notes.find((x) => x.id === target.id);
      if (sv) cur = cloneNote(sv);
    }
    const visible = !!(isOpen() && view === "edit" && same);
    const ok = !sig.aborted && !keyProblem && !st.err;
    if (ok) {
      if (visible) {
        /* user masih di kertas ini: ikon catatan kaki muncul dengan animasi */
        page.classList.add("bn-fresh");
        setTimeout(() => {
          if (page) page.classList.remove("bn-fresh");
        }, 1800);
        toast("Koreksi Hana sudah siap ✓");
      } else {
        notifyHana(
          "Koreksi Hana sudah siap",
          "Catatan “" + coverTitle(target) + "” sudah dikoreksi",
          target.id
        );
        if (minimized && cur) putDraft();
      }
    } else if (!sig.aborted && !visible && (st.err || keyProblem)) {
      notifyHana(
        "Hana belum bisa mengoreksi",
        st.err || "API key bermasalah. Buka catatannya untuk melihat detail.",
        target.id
      );
    }
    if (same && view === "edit") {
      renderPage();
      renderBar();
    } else if (view === "edit") renderBar();
  }
  /* ---------- v2.8: HAPUS KERTAS (robek satu kertas) & HAPUS BUKU (tombol di sampul) ---------- */
  /* penanda tak terlihat di akhir judul (jenis kertas, ditulis catatan-bunpou-ui.js) */
  const PAPER_MARK = "\u2064";
  const TEAR_MS = 1750; /* lama animasi kertas diremuk & dilempar */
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
      /* v3.4: judul buku ikut tersimpan */
      bookTitle: String(nc.bookTitle || "").trim(),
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
    if (busy || isLocked() || flip) {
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

  /* v2.9: ANIMASI KERTAS DIREMUKKAN & DILEMPAR (ditulis ulang, dijalankan lewat requestAnimationFrame). Tahap: (1) kertas diangkat sedikit, (2) diremas: tepinya bergerigi dan menyusut jadi bola, bidang lipatan + kerutan muncul di permukaan, bergoyang seperti diremas tangan, (3) bola memantul kecil (squash), (4) ditarik ke belakang lalu dilempar melengkung ke kanan sambil berputar dan mengecil. */
  function crumpleSVG(W, H, R) {
    const rnd = (a, b) => a + Math.random() * (b - a);
    const cols = 5,
      rows = Math.max(6, Math.round((cols * H) / W));
    const pt = [];
    for (let r = 0; r <= rows; r++) {
      pt[r] = [];
      for (let c = 0; c <= cols; c++) {
        const edgeX = c === 0 || c === cols,
          edgeY = r === 0 || r === rows;
        const x = (c * W) / cols + (edgeX ? 0 : rnd(-0.36, 0.36) * (W / cols));
        const y = (r * H) / rows + (edgeY ? 0 : rnd(-0.36, 0.36) * (H / rows));
        pt[r][c] = [x, y];
      }
    }
    const f = (n) => n.toFixed(1);
    const P = (a) => f(a[0]) + "," + f(a[1]);
    let s =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' +
      f(W) +
      " " +
      f(H) +
      '" preserveAspectRatio="none" width="100%" height="100%" style="display:block">';
    s +=
      '<defs><radialGradient id="bnCrG" gradientUnits="userSpaceOnUse" cx="' +
      f(W * 0.5 - R * 0.22) +
      '" cy="' +
      f(H * 0.5 - R * 0.28) +
      '" r="' +
      f(R * 1.15) +
      '"><stop offset="0" stop-color="#ffffff" stop-opacity=".55"/><stop offset=".5" stop-color="#ffffff" stop-opacity="0"/><stop offset="1" stop-color="#171b3a" stop-opacity=".42"/></radialGradient></defs>';
    s += '<rect width="' + f(W) + '" height="' + f(H) + '" fill="#e8e8eb"/>';
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const a = pt[r][c],
          b = pt[r][c + 1],
          d = pt[r + 1][c],
          e = pt[r + 1][c + 1];
        const tris =
          Math.random() < 0.5
            ? [
                [a, b, d],
                [b, e, d],
              ]
            : [
                [a, b, e],
                [a, e, d],
              ];
        tris.forEach((t) => {
          const light = Math.random() < 0.5;
          const op = light ? rnd(0.1, 0.38) : rnd(0.06, 0.26);
          s +=
            '<polygon points="' +
            P(t[0]) +
            " " +
            P(t[1]) +
            " " +
            P(t[2]) +
            '" fill="' +
            (light ? "#ffffff" : "#141836") +
            '" fill-opacity="' +
            op.toFixed(2) +
            '" stroke="#141836" stroke-opacity=".16" stroke-width="1.2" stroke-linejoin="round"/>';
        });
      }
    }
    for (let k = 0; k < 16; k++) {
      let x = rnd(0, W),
        y = rnd(0, H),
        d = "M" + f(x) + " " + f(y);
      const n = 2 + Math.floor(Math.random() * 3);
      for (let j = 0; j < n; j++) {
        x += rnd(-W * 0.22, W * 0.22);
        y += rnd(-H * 0.09, H * 0.09);
        d += "L" + f(x) + " " + f(y);
      }
      s +=
        '<path d="' +
        d +
        '" fill="none" stroke="#10132e" stroke-opacity=".2" stroke-width="1.4" stroke-linecap="round"/>' +
        '<path d="' +
        d +
        '" transform="translate(1.4 1.4)" fill="none" stroke="#ffffff" stroke-opacity=".5" stroke-width=".9" stroke-linecap="round"/>';
    }
    s +=
      '<rect width="' + f(W) + '" height="' + f(H) + '" fill="url(#bnCrG)"/>';
    return s + "</svg>";
  }
  function playCrumple(ghost, gp, done) {
    const W = gp.offsetWidth || 300,
      Hh = gp.offsetHeight || 500;
    const stage = ghost.parentNode;
    const SW = (stage && stage.clientWidth) || W;
    const cx = W / 2,
      cy = Hh / 2,
      R = Math.min(W, Hh) * 0.47;
    const sEnd = Math.max(0.09, Math.min(0.2, 27 / R));
    try {
      if (getComputedStyle(gp).position === "static")
        gp.style.position = "relative";
    } catch (_) {}
    gp.style.transformOrigin = "50% 50%";
    gp.style.willChange = "transform, clip-path, opacity";
    ghost.style.zIndex = "40";
    ghost.style.pointerEvents = "none";
    ghost.style.filter = "drop-shadow(0 5px 7px rgba(20,24,50,.26))";
    const ov = document.createElement("div");
    ov.className = "bn-cr";
    ov.style.cssText =
      "position:absolute;left:0;top:0;right:0;bottom:0;opacity:0;pointer-events:none;z-index:50";
    ov.innerHTML = crumpleSVG(W, Hh, R);
    gp.appendChild(ov);
    /* titik keliling kertas (sudut + 8 titik per sisi) -> dilelehkan jadi lingkaran bergerigi */
    const pts = [],
      per = 8;
    const corners = [
      [0, 0],
      [W, 0],
      [W, Hh],
      [0, Hh],
    ];
    for (let e = 0; e < 4; e++) {
      const a = corners[e],
        b = corners[(e + 1) % 4];
      for (let k = 0; k < per; k++) {
        const u = k / per;
        pts.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]);
      }
    }
    const N = pts.length;
    const noise = pts.map(() => ({
      a: Math.random() * 2 - 1,
      ph: Math.random() * 6.28,
    }));
    const poly = (p, tj) => {
      const amp = R * (0.13 * Math.sin(Math.PI * Math.min(1, p)) + 0.05 * p);
      let out = "";
      for (let k = 0; k < N; k++) {
        const x0 = pts[k][0],
          y0 = pts[k][1];
        const ang = Math.atan2(y0 - cy, x0 - cx);
        const bx = cx + Math.cos(ang) * R,
          by = cy + Math.sin(ang) * R;
        let x = x0 + (bx - x0) * p,
          y = y0 + (by - y0) * p;
        const n =
          (noise[k].a * 0.8 + Math.sin(tj * 9 + noise[k].ph) * 0.2) * amp;
        const dx = x - cx,
          dy = y - cy,
          L = Math.hypot(dx, dy) || 1;
        x += (dx / L) * n;
        y += (dy / L) * n;
        out += (k ? "," : "") + x.toFixed(1) + "px " + y.toFixed(1) + "px";
      }
      return "polygon(" + out + ")";
    };
    const cl = (u) => Math.max(0, Math.min(1, u));
    const io = (u) =>
      u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    const dxEnd = SW / 2 + 150,
      ARC = Hh * 0.13,
      FALL = Hh * 0.24;
    const T = TEAR_MS;
    let fin = false;
    const finish = () => {
      if (fin) return;
      fin = true;
      done();
    };
    const render = (t) => {
      let p = 0,
        x = 0,
        y = 0,
        r = 0,
        sx = 1,
        sy = 1,
        op = 1,
        ovo = 0;
      const tj = (t * T) / 1000;
      if (t < 0.07) {
        const u = io(t / 0.07);
        sx = sy = 1 + 0.025 * u;
        y = -5 * u;
        r = -0.8 * u;
      } else if (t < 0.46) {
        const u = (t - 0.07) / 0.39;
        p = cl(
          io(u) + 0.04 * Math.sin(u * Math.PI * 7) * Math.sin(u * Math.PI)
        );
        const s = 1.025 - (1.025 - sEnd) * Math.pow(p, 0.85);
        const q = Math.sin(u * Math.PI * 6) * (1 - u) * 0.07;
        sx = s * (1 + q);
        sy = s * (1 - q);
        r = -0.8 + Math.sin(u * Math.PI * 4) * (1 - u) * -7 + 22 * io(u);
        y = -5 * (1 - u) - 10 * Math.sin(u * Math.PI);
        ovo = cl(p * 1.8);
      } else if (t < 0.54) {
        const u = (t - 0.46) / 0.08;
        p = 1;
        ovo = 1;
        const k = Math.exp(-4 * u) * Math.sin(u * 15) * 0.2;
        sx = sEnd * (1 + k);
        sy = sEnd * (1 - k);
        r = 21.2;
      } else {
        const u = (t - 0.54) / 0.46;
        p = 1;
        ovo = 1;
        const wind = 0.14;
        if (u < wind) {
          const v = io(u / wind);
          x = -16 * v;
          y = -6 * v;
          r = 21.2 - 12 * v;
          sx = sy = sEnd * (1 + 0.08 * v);
        } else {
          const w = (u - wind) / (1 - wind);
          const wx = 0.6 * w + 0.4 * (1 - Math.pow(1 - w, 2));
          x = -16 + (dxEnd + 16) * wx;
          y = -6 - ARC * 4 * w * (1 - w) + FALL * w * w;
          r = 9.2 + 1260 * (1 - Math.pow(1 - w, 1.5));
          const s = sEnd * (1.08 + 0.14 * Math.sin(Math.PI * w) - 0.3 * w);
          sx = s * (1 + 0.1 * (1 - w));
          sy = s * (1 - 0.07 * (1 - w));
          op = w > 0.86 ? 1 - (w - 0.86) / 0.14 : 1;
        }
      }
      const cp = poly(p, tj);
      gp.style.clipPath = cp;
      gp.style.webkitClipPath = cp;
      gp.style.transform =
        "translate3d(" +
        x.toFixed(2) +
        "px," +
        y.toFixed(2) +
        "px,0) rotate(" +
        r.toFixed(2) +
        "deg) scale(" +
        sx.toFixed(4) +
        "," +
        sy.toFixed(4) +
        ")";
      gp.style.opacity = String(op);
      ov.style.opacity = String(ovo);
    };
    const t0 = performance.now();
    const frame = (now) => {
      if (fin) return;
      const t = Math.min(1, (now - t0) / T);
      render(t);
      if (t < 1) requestAnimationFrame(frame);
      else finish();
    };
    render(0);
    requestAnimationFrame(frame);
    setTimeout(finish, T + 600); /* cadangan kalau tab sempat di background */
  }

  async function doTearPaper() {
    if (!cur || view !== "edit" || tearing || busy || isLocked() || flip)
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
    const calm = calmMotion();
    let ghost = null,
      gp = null;
    if (stage && lp && !calm) {
      try {
        const ae = document.activeElement;
        if (ae && ae.blur && page.contains(ae)) ae.blur();
      } catch (_) {}
      ghost = document.createElement("div");
      ghost.className = "bn-tear";
      ghost.innerHTML = pageHTML(i, false);
      gp = ghost.querySelector(".bn-paper");
      if (gp) gp.style.height = lp.style.height;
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
    /* 4) animasi: kertas diremas jadi bola kusut, lalu dilempar melengkung ke kanan */
    let ended = false;
    const fin = () => {
      if (ended) return;
      ended = true;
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
    if (ghost && gp) {
      tearing = true;
      page.classList.add("bn-tearing");
      void ghost.offsetWidth;
      playCrumple(ghost, gp, fin);
      setTimeout(fin, TEAR_MS + 900);
    } else fin();
  }

  /* tombol hapus di sampul buku: hapus SELURUH buku beserta semua kertasnya */
  function askDeleteBook(id) {
    const n = notes.find((x) => x.id === id);
    if (!n) return;
    if (st.checking && id === checkId) {
      toast("Hana sedang mengoreksi buku ini, tunggu sebentar ya 🌸");
      return;
    }
    ask(
      "🗑️",
      "Hapus buku ini?",
      "Buku “" +
        coverTitle(n) +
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
    const calm = calmMotion();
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

  /* ---------- v3.4: UBAH JUDUL BUKU (tombol Edit di badge sampul). Judul buku disimpan di field opsional bookTitle, terpisah dari judul kertas. Kosong / sama dengan judul kertas pertama = sampul memakai judul kertas pertama. Tanggal catatan (updatedAt) TIDAK berubah. ---------- */
  function askRenameBook(id) {
    const n = notes.find((x) => x.id === id);
    const c = $("bnConfirm");
    if (!n || !c) return;
    if (st.checking && id === checkId) {
      toast("Hana sedang mengoreksi buku ini, tunggu sebentar ya 🌸");
      return;
    }
    c.innerHTML =
      '<div class="bn-cbox"><div class="e">✏️</div><h3>Ubah judul buku</h3>' +
      "<p>Ini judul sampul buku, bukan judul kertas di dalamnya.</p>" +
      '<input type="text" class="bn-ren-in" maxlength="60" autocomplete="off" aria-label="Judul buku" placeholder="Judul buku">' +
      '<small class="bn-ren-hint">Kosongkan untuk memakai judul kertas pertama.</small>' +
      '<div class="row"><button type="button" class="bn-btn ghost" data-c="no">Batal</button>' +
      '<button type="button" class="bn-btn" data-c="ok"><i class="fa-solid fa-floppy-disk"></i> Simpan</button></div></div>';
    c.classList.add("open");
    const inp = c.querySelector(".bn-ren-in");
    inp.value = coverTitle(n);
    const go = () => {
      const v = String(inp.value || "")
        .replace(/\s+/g, " ")
        .trim();
      closeConfirm();
      doRenameBook(id, v);
    };
    c.onclick = (e) => {
      const b = e.target.closest("[data-c]");
      if (b && b.dataset.c === "ok") go();
      else if ((b && b.dataset.c === "no") || e.target === c) closeConfirm();
    };
    inp.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        go();
      }
    });
    setTimeout(() => {
      try {
        inp.focus();
        inp.select();
      } catch (_) {}
    }, 60);
  }
  async function doRenameBook(id, v) {
    const a = getAuth();
    if (!a) return;
    const n0 = notes.find((x) => x.id === id);
    if (!n0) return;
    const paper = String(n0.title || "")
      .split(PAPER_MARK)
      .join("")
      .trim();
    /* sama dengan judul kertas pertama = tidak perlu judul buku khusus */
    const nv = v && v !== paper ? v.slice(0, 60) : "";
    if (nv === (n0.bookTitle || "")) return;
    try {
      await fb(notePath(a.key, id), "PATCH", { bookTitle: nv || null });
    } catch (_) {
      toast("Gagal menyimpan judul buku. Cek koneksi internetmu.");
      return;
    }
    const n = notes.find((x) => x.id === id);
    if (n) n.bookTitle = nv;
    if (cur && cur.id === id) cur.bookTitle = nv;
    /* perbarui tulisan di sampul langsung (tanpa menggambar ulang seluruh rak), lalu beri efek kecil pada label */
    const el = document.querySelector(
      '#bnShelf .bn-book[data-id="' +
        (window.CSS && CSS.escape ? CSS.escape(id) : id) +
        '"]'
    );
    if (el && n) {
      const t = coverTitle(n);
      const tt = el.querySelector(".bk4-t");
      if (tt) tt.textContent = t;
      const op = el.querySelector(".bk4-open");
      if (op) op.setAttribute("aria-label", "Buka buku " + t);
      const eb = el.querySelector(".bn-tb-edit");
      if (eb) eb.setAttribute("aria-label", "Ubah judul buku " + t);
      const db = el.querySelector(".bn-tb-del");
      if (db) db.setAttribute("aria-label", "Hapus buku " + t);
      const lb = el.querySelector(".bk4-label");
      if (lb) {
        lb.classList.remove("bk4-pop");
        void lb.offsetWidth;
        lb.classList.add("bk4-pop");
      }
    }
    toast("Judul buku diperbarui ✓");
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