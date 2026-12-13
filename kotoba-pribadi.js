/* Hana Drill — kotoba-pribadi.js Catatan kosakata pribadi per user (akun + PIN), tersimpan lokal & sync Firebase. Revisi: Grid 2-2-1 Form Profil (tetap 2 kolom di HP), Hero & Pilihan Karakter Estetik, Ringkasan satu kartu terpadu, & Tombol Aksi Kartu Kotoba satu grup sejajar. Revisi Tag: kategori diganti TAG bebas tulis + ikon pilihan user (bernuansa Jepang), chip filter dinamis ikut nama & ikon tag, select tag kustom (bottom sheet) saat edit kartu, teks isi KONTEKS & CATATAN tidak bold. Data lama (string "Film / Anime" dst) tetap terbaca. Revisi Hapus Tag: tag bisa dihapus lewat sheet tag / tombol Kelola; kartu pada tag itu dipindah ke "Lainnya" (kotoba tidak ikut terhapus). Revisi Detail Kotoba: kartu daftar hanya menampilkan kata Jepang, bacaan & arti; tap kartu membuka modal detail (Konteks & Catatan, Contoh Ilustrasi Kaiwa, Cara Mengingat) dengan tombol tutup di pojok kanan atas. Revisi Edit Kartu: form edit punya judul "Edit Card <kata>", label tiap input, input/select/tombol lebih estetik, dan card tidak lagi meninggalkan ruang kosong di bagian bawah. */
(function () {
  const $ = (id) => document.getElementById(id);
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

  const FB_URL =
    "https://hana-drill-default-rtdb.asia-southeast1.firebasedatabase.app";
  const LOCAL_PREFIX = "hana_user_kotoba_v1_";
  const GIFT_SEEN_PREFIX = "hana_kotoba_gifts_seen_v1_";
  const GIFT_DISMISSED_PREFIX = "hana_kotoba_gifts_dismissed_v1_";
  const HIDDEN_TAGS_PREFIX = "hana_kotoba_hidden_tags_v1_";
  const HISTORY_TAG = { __hanaKotobaScreen: true };

  // ===== TAG: ikon bawaan untuk data lama + pilihan ikon =====
  const DEFAULT_TAG_ICON = "🏷️";
  const LEGACY_ICONS = {
    "film / anime": "🎬",
    "lagu / musik": "🎵",
    "sehari-hari": "💬",
    lainnya: "✨",
  };
  const DEFAULT_TAGS = [
    { name: "Pertanyaan", icon: "❓" },
    { name: "Pernyataan", icon: "📢" },
    { name: "Lainnya", icon: "✨" },
  ];
  const ICON_CHOICES = [
    "🌸",
    "🎌",
    "⛩️",
    "🏮",
    "🗾",
    "🎎",
    "🎴",
    "🀄",
    "🎋",
    "🎐",
    "🍡",
    "🍙",
    "🍣",
    "🍜",
    "🍵",
    "🦊",
    "🐱",
    "🐉",
    "🎬",
    "🎵",
    "🎤",
    "🎧",
    "🎸",
    "🎮",
    "📺",
    "📖",
    "📚",
    "📝",
    "💬",
    "💡",
    "✨",
    "⭐",
    "🌙",
    "🔥",
    "🌊",
    "🍁",
    "⛰️",
    "🚃",
    "✈️",
    "🛒",
    "🏫",
    "💼",
    "❤️",
    "💕",
    "😂",
    "🙏",
    "🧠",
    "🎯",
  ];

  let stateFilter = "all";
  let stateQuery = "";
  let itemsCache = [];
  let editingId = null;
  let pendingDeleteId = null;
  let pendingGiftItem = null;
  let detailItemId = null;
  let pushedHistory = false;
  let spotlightItem = null;
  let spotlightRevealed = false;
  let seenSpotlightIds = new Set();
  let tooltipTimer = null;
  let registeredUsersCache = [];
  let incomingGiftsCache = [];
  let profileActiveTab = "edit";

  // State tag (form tambah kotoba & sheet pilih tag)
  let formTagIcon = DEFAULT_TAG_ICON;
  let formIconTouched = false;
  let sheetCb = null;
  let sheetNewIcon = DEFAULT_TAG_ICON;
  let sheetNewTouched = false;
  let sheetCur = null;
  let pendingTagDel = null;

  function normalizeKey(raw) {
    return (
      String(raw || "")
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9_-]/g, "_") || "guest"
    );
  }

  // ===== Helper TAG =====
  function tagKey(name) {
    return String(name == null ? "" : name)
      .trim()
      .toLowerCase();
  }

  function cleanTagName(name) {
    return String(name == null ? "" : name)
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 24);
  }

  function firstGlyph(str) {
    const s = String(str || "").trim();
    if (!s) return "";
    try {
      if (typeof Intl !== "undefined" && Intl.Segmenter) {
        const seg = new Intl.Segmenter(undefined, { granularity: "grapheme" });
        for (const part of seg.segment(s)) return part.segment;
      }
    } catch (_) {}
    return Array.from(s)[0] || "";
  }

  function getItemTagName(it) {
    return cleanTagName(it && it.source) || "Lainnya";
  }

  function collectTagMap(list) {
    const map = new Map();
    (list || []).forEach((it) => {
      if (!it) return;
      const name = getItemTagName(it);
      const k = tagKey(name);
      let e = map.get(k);
      if (!e) {
        e = {
          key: k,
          name,
          icon: it.sourceIcon || LEGACY_ICONS[k] || DEFAULT_TAG_ICON,
          explicit: !!it.sourceIcon,
          count: 0,
        };
        map.set(k, e);
      } else if (!e.explicit && it.sourceIcon) {
        e.icon = it.sourceIcon;
        e.explicit = true;
      }
      e.count++;
    });
    return map;
  }

  function collectTagList(list) {
    return Array.from(collectTagMap(list).values()).sort(
      (a, b) => b.count - a.count || a.name.localeCompare(b.name, "id")
    );
  }

  // Tag bawaan yang sudah dihapus user (disembunyikan dari pilihan), disimpan per akun di perangkat
  function getHiddenTags() {
    try {
      const arr = JSON.parse(
        localStorage.getItem(HIDDEN_TAGS_PREFIX + getUserKey()) || "[]"
      );
      return new Set(Array.isArray(arr) ? arr : []);
    } catch (_) {
      return new Set();
    }
  }

  function saveHiddenTags(setObj) {
    try {
      localStorage.setItem(
        HIDDEN_TAGS_PREFIX + getUserKey(),
        JSON.stringify(Array.from(setObj))
      );
    } catch (_) {}
  }

  let tagsSyncedFor = "",
    editTag = null,
    addIcon = "🏷️";
  const tagStore = () => "hana_custom_tags_" + getUserKey();
  const tagPath = () =>
    "hanaConfig/kotobaTags/" + encodeURIComponent(getUserKey());
  function getCustomTags() {
    const key = getUserKey();
    if (tagsSyncedFor !== key) {
      tagsSyncedFor = key;
      fbPathRequest(tagPath(), "GET")
        .then((v) => {
          if (!Array.isArray(v)) return;
          try {
            localStorage.setItem(tagStore(), JSON.stringify(v));
          } catch (_) {}
          if ($("mkTagSheetList")) renderTagSheetList();
        })
        .catch(() => {});
    }
    try {
      return JSON.parse(localStorage.getItem(tagStore()) || "[]");
    } catch (_) {
      return [];
    }
  }
  function saveCustomTags(list) {
    try {
      localStorage.setItem(tagStore(), JSON.stringify(list));
    } catch (_) {}
    fbPathRequest(tagPath(), "PUT", list).catch(() => {});
  }
  function addCustomTag(name, icon) {
    const hidden = getHiddenTags();
    hidden.delete(tagKey(name));
    saveHiddenTags(hidden);
    saveCustomTags(
      getCustomTags()
        .filter((t) => tagKey(t.name) !== tagKey(name))
        .concat({ name, icon })
    );
  }

  // Tag yang ditawarkan sebagai pilihan cepat: tag yang sudah dipakai + tag bawaan yang belum ada
  function getTagOptions() {
    const used = collectTagList(itemsCache);
    const usedKeys = new Set(used.map((t) => t.key));
    const hiddenKeys = getHiddenTags();
    const custom = getCustomTags();
    const extra = custom
      .concat(
        DEFAULT_TAGS.filter(
          (d) => !custom.some((c) => tagKey(c.name) === tagKey(d.name))
        )
      )
      .filter(
        (t) => !usedKeys.has(tagKey(t.name)) && !hiddenKeys.has(tagKey(t.name))
      )
      .map((t) => ({
        key: tagKey(t.name),
        name: t.name,
        icon: t.icon,
        count: 0,
      }));
    return used.concat(extra);
  }

  function getItemIcon(it, map) {
    if (it && it.sourceIcon) return it.sourceIcon;
    const k = tagKey(getItemTagName(it));
    const m = map || collectTagMap(itemsCache);
    const e = m.get(k);
    return (e && e.icon) || LEGACY_ICONS[k] || DEFAULT_TAG_ICON;
  }

  function setHtmlIfChanged(el, html) {
    if (!el) return;
    if (el.__mkHtml !== html) {
      el.innerHTML = html;
      el.__mkHtml = html;
    }
  }

  function iconPaletteHtml(selected) {
    return (
      '<div class="mk-pal-grid">' +
      ICON_CHOICES.map(
        (em) =>
          '<button type="button" class="mk-pal-ico' +
          (em === selected ? " sel" : "") +
          '" data-mk-pick-ico="' +
          esc(em) +
          '">' +
          esc(em) +
          "</button>"
      ).join("") +
      "</div>" +
      '<div class="mk-pal-custom">' +
      '<input type="text" class="mk-inp mk-pal-inp" data-mk-pal-custom maxlength="12" placeholder="Atau ketik emoji sendiri…" autocomplete="off">' +
      '<button type="button" class="mk-pal-use" data-mk-pal-use>Pakai</button>' +
      "</div>"
    );
  }

  function parseCandidate(raw) {
    if (!raw) return null;
    if (typeof raw === "object") {
      const u =
        raw.user || raw.account || raw.profile || raw.currentUser || raw;
      if (
        u &&
        typeof u === "object" &&
        (u.key || u.id || u.name || u.username)
      ) {
        return {
          key: u.key || u.id || u.username || u.name,
          id: u.id || u.key || u.username || u.name,
          name: u.name || u.username || u.key || u.id,
        };
      }
      return null;
    }
    if (typeof raw === "string") {
      const s = raw.trim();
      if (!s || s === "null" || s === "undefined") return null;
      try {
        return parseCandidate(JSON.parse(s));
      } catch (_) {
        if (s.length <= 40) return { key: s, id: s, name: s };
      }
    }
    return null;
  }

  function getSessionUser() {
    const keys = [
      "hana_auth_v7",
      "hana_auth",
      "hana_session_v7",
      "hana_session",
      "hana_user_v7",
      "hana_user",
      "hana_account",
      "hana_current_user",
      "hana_profile",
      "hana_login_user",
    ];

    for (const store of [sessionStorage, localStorage]) {
      try {
        for (const k of keys) {
          const found = parseCandidate(store.getItem(k));
          if (found) return found;
        }
        for (let i = 0; i < store.length; i++) {
          const k = store.key(i) || "";
          if (/hana.*(auth|user|session|account|login|profile)/i.test(k)) {
            const found = parseCandidate(store.getItem(k));
            if (found) return found;
          }
        }
      } catch (_) {}
    }

    try {
      const sessNameEl = document.querySelector(
        "#profileForm .set-session-name"
      );
      const domName = ((sessNameEl && sessNameEl.textContent) || "").trim();
      if (domName && !/tamu|guest/i.test(domName)) {
        return { key: domName, id: domName, name: domName };
      }
    } catch (_) {}

    return null;
  }

  function getUserKey() {
    const u = getSessionUser();
    const rawKey = u ? u.key || u.id || u.name || "guest" : "guest";
    return normalizeKey(rawKey);
  }

  function getUserLabel() {
    const u = getSessionUser();
    return u ? u.name || u.key || u.id || "Akun Aktif" : "Tamu Lokal";
  }

  function loadLocal(customKey) {
    try {
      const keyToUse = customKey || getUserKey();
      const arr = JSON.parse(
        localStorage.getItem(LOCAL_PREFIX + keyToUse) || "[]"
      );
      return Array.isArray(arr) ? arr : [];
    } catch (_) {
      return [];
    }
  }

  function saveLocal(list, customKey) {
    try {
      const keyToUse = customKey || getUserKey();
      localStorage.setItem(LOCAL_PREFIX + keyToUse, JSON.stringify(list));
    } catch (_) {}
  }

  function getSeenGiftIds() {
    try {
      const arr = JSON.parse(
        localStorage.getItem(GIFT_SEEN_PREFIX + getUserKey()) || "[]"
      );
      return new Set(Array.isArray(arr) ? arr : []);
    } catch (_) {
      return new Set();
    }
  }

  function saveSeenGiftIds(setObj) {
    try {
      localStorage.setItem(
        GIFT_SEEN_PREFIX + getUserKey(),
        JSON.stringify(Array.from(setObj))
      );
    } catch (_) {}
  }

  function getDismissedGiftIds() {
    try {
      const arr = JSON.parse(
        localStorage.getItem(GIFT_DISMISSED_PREFIX + getUserKey()) || "[]"
      );
      return new Set(Array.isArray(arr) ? arr : []);
    } catch (_) {
      return new Set();
    }
  }

  function saveDismissedGiftIds(setObj) {
    try {
      localStorage.setItem(
        GIFT_DISMISSED_PREFIX + getUserKey(),
        JSON.stringify(Array.from(setObj))
      );
    } catch (_) {}
  }

  async function fbPathRequest(path, method, body) {
    const ctrl = new AbortController();
    const tid = setTimeout(() => ctrl.abort(), 6000);
    try {
      const res = await fetch(`${FB_URL}/${path}.json`, {
        method: method || "GET",
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: ctrl.signal,
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      return await res.json();
    } finally {
      clearTimeout(tid);
    }
  }

  async function fbRequest(method, body) {
    return fbPathRequest(
      `userKotoba/${encodeURIComponent(getUserKey())}`,
      method,
      body
    );
  }

  async function fetchRegisteredUsers() {
    const meKey = getUserKey();
    const map = new Map();

    try {
      const players = await fbPathRequest("players", "GET");
      if (players && typeof players === "object") {
        Object.keys(players).forEach((k) => {
          const val = players[k] || {};
          const rawId = val.key || val.id || k;
          const cleanKey = normalizeKey(rawId);
          const displayName = String(
            val.name || val.username || val.id || k
          ).trim();
          if (cleanKey && cleanKey !== "guest" && displayName) {
            map.set(cleanKey, {
              key: cleanKey,
              name: displayName,
              avatar: val.avatar || val.icon || "🌸",
            });
          }
        });
      }
    } catch (_) {}

    try {
      const kotobaRoot = await fbPathRequest("userKotoba", "GET");
      if (kotobaRoot && typeof kotobaRoot === "object") {
        Object.keys(kotobaRoot).forEach((k) => {
          const cleanKey = normalizeKey(k);
          if (cleanKey && cleanKey !== "guest" && !map.has(cleanKey)) {
            map.set(cleanKey, {
              key: cleanKey,
              name: k,
              avatar: "📓",
            });
          }
        });
      }
    } catch (_) {}

    registeredUsersCache = Array.from(map.values())
      .filter((u) => u.key !== meKey)
      .sort((a, b) => a.name.localeCompare(b.name, "id"));

    return registeredUsersCache;
  }

  async function syncIncomingGifts(silentOnly) {
    const meKey = getUserKey();
    if (!meKey || meKey === "guest") return;

    try {
      const rawGifts = await fbPathRequest(
        `kotobaGifts/${encodeURIComponent(meKey)}`,
        "GET"
      );
      if (!rawGifts || typeof rawGifts !== "object") {
        incomingGiftsCache = [];
        refreshSettingsGiftInfo();
        return;
      }

      const dismissedGifts = getDismissedGiftIds();
      const giftEntries = Object.keys(rawGifts)
        .map((gid) => {
          const g = rawGifts[gid] || {};
          return Object.assign({}, g, { giftId: g.giftId || gid });
        })
        .filter((g) => g && g.jp && g.idMean && !dismissedGifts.has(g.giftId));

      giftEntries.sort((a, b) => (b.sentAt || 0) - (a.sentAt || 0));
      incomingGiftsCache = giftEntries;

      if (giftEntries.length) {
        const currentList = silentOnly ? loadLocal(meKey) : itemsCache.slice();
        const existingIds = new Set(currentList.map((it) => it.id));
        let addedCount = 0;

        giftEntries.forEach((g) => {
          const itemId = "gift_" + g.giftId;
          if (!existingIds.has(itemId)) {
            currentList.unshift({
              id: itemId,
              jp: g.jp,
              reading: g.reading || "",
              source: g.source || "Lainnya",
              sourceIcon: g.sourceIcon || "",
              idMean: g.idMean,
              note: g.note || "",
              example: g.example || "",
              mnemonic: g.mnemonic || "",
              giftNote: g.giftNote || "",
              fromName: g.fromName || "Teman Hana Drill",
              fromKey: g.fromKey || "",
              giftId: g.giftId,
              isGifted: true,
              createdAt: g.sentAt || Date.now(),
            });
            existingIds.add(itemId);
            addedCount++;
          }
        });

        if (addedCount > 0) {
          saveLocal(currentList, meKey);
          if (!silentOnly) {
            itemsCache = currentList;
            renderListOnly();
          }
          refreshSettingsBadge();
          try {
            await fbPathRequest(
              `userKotoba/${encodeURIComponent(meKey)}`,
              "PUT",
              currentList
            );
          } catch (_) {}
        }
      }

      refreshSettingsGiftInfo();
    } catch (_) {}
  }

  async function syncFromCloud(silentBadgeOnly) {
    const activeKey = getUserKey();
    try {
      const data = await fbRequest("GET");
      if (Array.isArray(data)) {
        const cleanArr = data.filter(Boolean);
        saveLocal(cleanArr, activeKey);
        if (!silentBadgeOnly) itemsCache = cleanArr;
      } else if (data && typeof data === "object") {
        const arr = Object.keys(data)
          .map((k) => data[k])
          .filter(Boolean);
        arr.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        saveLocal(arr, activeKey);
        if (!silentBadgeOnly) itemsCache = arr;
      }
      refreshSettingsBadge();
      if (!silentBadgeOnly) renderListOnly();
    } catch (_) {}

    await syncIncomingGifts(!!silentBadgeOnly);
  }

  async function persistList(nextList) {
    itemsCache = nextList;
    saveLocal(itemsCache);
    seenSpotlightIds.clear();
    if (spotlightItem) {
      spotlightItem =
        itemsCache.find((it) => it.id === spotlightItem.id) || null;
      if (spotlightItem) seenSpotlightIds.add(spotlightItem.id);
    }
    refreshSettingsBadge();
    renderListOnly();
    try {
      await fbRequest("PUT", itemsCache);
    } catch (_) {}
  }

  function speakWord(text) {
    try {
      if (
        !("speechSynthesis" in window) ||
        !("SpeechSynthesisUtterance" in window)
      )
        return;
      speechSynthesis.cancel();
      const clean = String(text || "")
        .replace(/[～〜~＿_]/g, "")
        .trim();
      if (!clean) return;
      const u = new SpeechSynthesisUtterance(clean);
      u.lang = "ja-JP";
      u.rate = 0.88;
      speechSynthesis.speak(u);
    } catch (_) {}
  }

  function showScreen(id) {
    if (typeof window.show === "function") window.show(id);
    const sec = $(id);
    if (sec && !sec.classList.contains("active")) {
      document
        .querySelectorAll(".screen")
        .forEach((s) => s.classList.remove("active"));
      sec.classList.add("active");
    }
  }

  function openSettingsModal() {
    const pBtn = $("profileBtn");
    if (pBtn && typeof pBtn.click === "function") {
      pBtn.click();
      return;
    }
    const modal = $("profileModal");
    if (modal) modal.classList.add("open");
  }

  function closeSettingsModal() {
    const closeBtn = $("profileClose");
    if (closeBtn) closeBtn.click();
    const modal = $("profileModal");
    if (modal) modal.classList.remove("open");
  }

  function leaveMyKotobaTo(target) {
    try {
      speechSynthesis.cancel();
    } catch (_) {}
    editingId = null;
    pendingDeleteId = null;
    pendingGiftItem = null;
    spotlightItem = null;
    spotlightRevealed = false;
    seenSpotlightIds.clear();
    closeDeleteModal();
    closeGiftModal();
    closeDetailModal();
    closeTagSheet();
    closeTagDelModal();
    showScreen("home");
    if (target === "settings") {
      setTimeout(() => {
        openSettingsModal();
        refreshSettingsBadge();
        syncFromCloud(true);
      }, 60);
    }
  }

  function ensureDeleteModal() {
    let modal = $("mkDelModal");
    if (modal) return modal;

    modal = document.createElement("div");
    modal.id = "mkDelModal";
    modal.className = "modal-shade";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.style.zIndex = "10006";

    modal.innerHTML =
      '<div class="modal-card mk-del-card">' +
      '<div class="mk-del-badge">🗑️ KONFIRMASI HAPUS</div>' +
      '<div class="modal-flower">🌸</div>' +
      "<h3>Hapus kotoba ini?</h3>" +
      '<p id="mkDelPreview">Kotoba yang dipilih akan dihapus dari catatan pribadimu.</p>' +
      '<div class="modal-actions">' +
      '<button type="button" class="modal-stay" id="mkDelCancel">Batal</button>' +
      '<button type="button" class="mk-del-confirm" id="mkDelConfirm">🗑️ Ya, Hapus</button>' +
      "</div>" +
      "</div>";

    document.body.appendChild(modal);

    $("mkDelCancel").onclick = closeDeleteModal;
    modal.onclick = (e) => {
      if (e.target === modal) closeDeleteModal();
    };
    $("mkDelConfirm").onclick = async () => {
      if (!pendingDeleteId) return;
      const targetId = pendingDeleteId;
      pendingDeleteId = null;
      closeDeleteModal();
      const targetItem = itemsCache.find((it) => it.id === targetId);

      // Kotoba kiriman juga hidup di antrean kiriman (kotobaGifts). Kalau tidak ikut dihapus,
      // sinkronisasi berikutnya akan memasukkannya lagi ke daftar.
      if (
        targetItem &&
        (targetItem.isGifted || String(targetId).indexOf("gift_") === 0)
      ) {
        const giftId =
          targetItem.giftId || String(targetId).replace(/^gift_/, "");
        const dismissed = getDismissedGiftIds();
        dismissed.add(giftId);
        saveDismissedGiftIds(dismissed);
        incomingGiftsCache = incomingGiftsCache.filter(
          (g) => g && g.giftId !== giftId
        );
        refreshSettingsGiftInfo();
        try {
          await fbPathRequest(
            `kotobaGifts/${encodeURIComponent( getUserKey() )}/${encodeURIComponent(giftId)}`,
            "DELETE"
          );
        } catch (_) {}
      }

      const next = itemsCache.filter((it) => it.id !== targetId);
      await persistList(next);
      showToastTooltip("🗑️ Kotoba telah dihapus.", false);
    };

    return modal;
  }

  function openDeleteModal(item) {
    if (!item) return;
    pendingDeleteId = item.id;
    const modal = ensureDeleteModal();
    const prev = $("mkDelPreview");
    if (prev) {
      prev.innerHTML =
        "<b>" +
        esc(item.jp) +
        "</b>" +
        (item.reading
          ? ' <span style="opacity:.75;">(' + esc(item.reading) + ")</span>"
          : "") +
        " — <i>" +
        esc(item.idMean) +
        "</i><br>" +
        '<span style="font-size:11.5px;opacity:.8;">Tindakan ini akan menghapus kotoba dari akunmu.</span>';
    }
    modal.classList.add("open");
  }

  function closeDeleteModal() {
    const modal = $("mkDelModal");
    if (modal) modal.classList.remove("open");
  }

  function ensureGiftModal() {
    let modal = $("mkGiftModal");
    if (modal) return modal;

    modal = document.createElement("div");
    modal.id = "mkGiftModal";
    modal.className = "modal-shade";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.style.zIndex = "10007";

    modal.innerHTML =
      '<div class="modal-card mk-gift-card">' +
      '<div class="mk-gift-badge">📤 KIRIM KOTOBA KE USER</div>' +
      '<h3 style="margin-top:4px;">Bagikan Kotoba 🌸</h3>' +
      '<div id="mkGiftWordBox" class="mk-gift-word-box"></div>' +
      '<div class="mk-gift-field">' +
      '<label class="mk-gift-lbl" for="mkGiftTargetSelect">Pilih User Terdaftar</label>' +
      '<select id="mkGiftTargetSelect" class="mk-sel">' +
      '<option value="">Memuat daftar user…</option>' +
      "</select>" +
      "</div>" +
      '<div class="mk-gift-field">' +
      '<label class="mk-gift-lbl" for="mkGiftMsgInp">Pesan / Catatan Kiriman (Opsional)</label>' +
      '<input type="text" id="mkGiftMsgInp" class="mk-inp" placeholder="Cth: Nih kotoba bagus buat latihan ngobrol!">' +
      "</div>" +
      '<div class="modal-actions" style="margin-top:14px;">' +
      '<button type="button" class="modal-stay" id="mkGiftCancel">Batal</button>' +
      '<button type="button" class="mk-gift-send" id="mkGiftConfirm">📤 Kirim Sekarang</button>' +
      "</div>" +
      "</div>";

    document.body.appendChild(modal);

    $("mkGiftCancel").onclick = closeGiftModal;
    modal.onclick = (e) => {
      if (e.target === modal) closeGiftModal();
    };

    $("mkGiftConfirm").onclick = async () => {
      if (!pendingGiftItem) return;
      const sel = $("mkGiftTargetSelect");
      const msgInp = $("mkGiftMsgInp");
      const targetKey = sel ? sel.value : "";
      const targetUser = registeredUsersCache.find((u) => u.key === targetKey);

      if (!targetKey || !targetUser) {
        showToastTooltip("⚠️ Pilih user penerima terlebih dahulu!", false);
        return;
      }

      const giftId =
        "g_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6);
      const payload = {
        giftId,
        jp: pendingGiftItem.jp,
        reading: pendingGiftItem.reading || "",
        source: pendingGiftItem.source || "Lainnya",
        sourceIcon: getItemIcon(pendingGiftItem),
        idMean: pendingGiftItem.idMean,
        note: pendingGiftItem.note || "",
        example: pendingGiftItem.example || "",
        mnemonic: pendingGiftItem.mnemonic || "",
        giftNote: (msgInp && msgInp.value.trim()) || "",
        fromKey: getUserKey(),
        fromName: getUserLabel(),
        toKey: targetUser.key,
        toName: targetUser.name,
        sentAt: Date.now(),
      };

      const btn = $("mkGiftConfirm");
      if (btn) btn.disabled = true;

      try {
        await fbPathRequest(
          `kotobaGifts/${encodeURIComponent( targetUser.key )}/${encodeURIComponent(giftId)}`,
          "PUT",
          payload
        );
        pendingGiftItem = null;
        closeGiftModal();
        showToastTooltip(
          `🎁 Kotoba "${payload.jp}" berhasil dikirim ke ${targetUser.name}!`,
          true
        );
      } catch (_) {
        showToastTooltip(
          "⚠️ Gagal mengirim kotoba. Cek koneksi / rules Firebase.",
          false
        );
      } finally {
        if (btn) btn.disabled = false;
      }
    };

    return modal;
  }

  async function openGiftModal(item) {
    if (!item) return;
    pendingGiftItem = item;
    const modal = ensureGiftModal();
    const box = $("mkGiftWordBox");
    const msgInp = $("mkGiftMsgInp");
    const sel = $("mkGiftTargetSelect");

    if (box) {
      box.innerHTML =
        '<div style="font-size:18px;font-weight:900;color:var(--ink);">' +
        esc(item.jp) +
        (item.reading
          ? ' <span style="font-size:12px;font-weight:700;color:var(--purple);">(' +
            esc(item.reading) +
            ")</span>"
          : "") +
        "</div>" +
        '<div style="font-size:13px;font-weight:700;color:var(--muted);margin-top:2px;">' +
        esc(item.idMean) +
        "</div>";
    }
    if (msgInp) msgInp.value = "";
    if (sel) {
      sel.innerHTML = '<option value="">Memuat daftar user terdaftar…</option>';
    }

    modal.classList.add("open");

    const users = await fetchRegisteredUsers();
    if (sel) {
      if (!users.length) {
        sel.innerHTML =
          '<option value="">Belum ada user lain yang terdaftar</option>';
      } else {
        sel.innerHTML =
          '<option value="">-- Pilih user tujuan --</option>' +
          users
            .map(
              (u) =>
                '<option value="' +
                esc(u.key) +
                '">' +
                esc(u.avatar) +
                " " +
                esc(u.name) +
                " (@" +
                esc(u.key) +
                ")</option>"
            )
            .join("");
      }
    }
  }

  function closeGiftModal() {
    const modal = $("mkGiftModal");
    if (modal) modal.classList.remove("open");
  }

  // ===== MODAL DETAIL KOTOBA (muncul saat kartu di-tap) =====
  // Pola gelombang seigaiha (hiasan header). Warna isi & garis ikut tema lewat CSS variable.
  function seigaihaSvg() {
    const rows = [
      [-8, [16]],
      [0, [0, 32]],
      [8, [16]],
      [16, [0, 32]],
      [24, [16]],
    ];
    const radii = [16, 12, 8, 4];
    let circles = "";
    rows.forEach((row) => {
      row[1].forEach((cx) => {
        radii.forEach((r, i) => {
          circles +=
            '<circle cx="' +
            cx +
            '" cy="' +
            row[0] +
            '" r="' +
            r +
            '" style="fill:' +
            (i === 0 ? "var(--s)" : "none") +
            ';stroke:var(--mk-gold);stroke-width:1.1"/>';
        });
      });
    });
    return (
      '<svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
      '<defs><pattern id="mkSgPat" width="32" height="16" patternUnits="userSpaceOnUse">' +
      circles +
      "</pattern></defs>" +
      '<rect width="100%" height="100%" fill="url(#mkSgPat)"/>' +
      "</svg>"
    );
  }

  // Contoh kaiwa: baris berawalan "A:" / "B:" tampil sebagai dialog, baris lain tampil biasa
  function exampleHtml(text) {
    return String(text || "")
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean)
      .map((ln) => {
        const m = ln.match(/^([A-Za-zＡ-Ｚａ-ｚ])\s*[:：]\s*(.+)$/);
        return m
          ? '<div class="mk-dm-line"><span class="mk-dm-spk">' +
              esc(m[1].toUpperCase()) +
              '</span><span class="mk-dm-say">' +
              esc(m[2]) +
              "</span></div>"
          : '<div class="mk-dm-line plain"><span class="mk-dm-say">' +
              esc(ln) +
              "</span></div>";
      })
      .join("");
  }

  // ===== KAIWA & CARA MENGINGAT OTOMATIS + IMPOR KOTOBA LIST =====
  const clean = (t) =>
    String(t || "")
      .replace(/[～〜~\s]/g, "")
      .split(/[／/]/)[0];
  const guideEntries = (n) =>
    ((window.HANA && window.HANA.GUIDE) || {})[n] || [];
  const lessonNums = () =>
    Object.keys((window.HANA && window.HANA.GUIDE) || {});
  function lessonWords(n) {
    const map = new Map();
    guideEntries(n).forEach((e) =>
      (e.sections || []).forEach((sec) =>
        (sec.kotoba || []).forEach((k) => {
          if (!map.has(k[0]))
            map.set(k[0], {
              jp: k[0],
              reading: k[1],
              idMean: k[2],
              group: sec.code || e.title,
              title: e.title,
            });
        })
      )
    );
    return Array.from(map.values());
  }

  function mark(text, key) {
    const safe = esc(text || "");
    const k = esc(key || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return k
      ? safe.replace(new RegExp(k, "gi"), '<b class="mk-hl">$&</b>')
      : safe;
  }

  // ===== KAIWA HANA (tersimpan permanen di Firebase: kaiwaAI/) =====
  const AI_KEY = "hana_gemini_key";
  const AI_MODELS = ["gemini-3.8-flash", "gemini-3.5-flash-lite"];
  const kMem = {},
    kBusy = new Set(),
    kErr = {};
  const aiSig = (it) => it.jp + "|" + it.idMean;
  const kId = (it) =>
    btoa(unescape(encodeURIComponent(aiSig(it))))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=/g, "");
  const isOwner = () =>
    String(getUserLabel()).trim().toLowerCase() === "alfian";
  const localKey = () => {
    try {
      return localStorage.getItem(AI_KEY) || "";
    } catch (_) {
      return "";
    }
  };
  const noLabel = (t) =>
    String(t || "").replace(/^\s*(?:pembicara\s*)?[ABＡＢ]\s*[:：]\s*/i, "");
  function valid(a) {
    if (!a || !Array.isArray(a.lines) || a.lines.length < 2) return null;
    const lines = a.lines.slice(0, 2).map((l) =>
      Object.assign({}, l, {
        jp: noLabel(l.jp),
        romaji: noLabel(l.romaji),
        id: noLabel(l.id),
      })
    );
    return lines.every((l) => /[ぁ-んァ-ヶ一-龯]/.test(l.jp))
      ? Object.assign({}, a, { lines })
      : null;
  }

  async function callGemini(prompt, key, pick) {
    for (const model of AI_MODELS) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": key,
          },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: "application/json" },
          }),
        }
      );
      if (!res.ok) {
        if ([404, 429, 500, 503].includes(res.status)) continue;
        throw new Error(res.status);
      }
      const data = await res.json();
      const out = pick(
        JSON.parse(
          data.candidates[0].content.parts
            .filter((x) => !x.thought)
            .map((x) => x.text || "")
            .join("")
        )
      );
      if (out) return out;
    }
    throw new Error("sibuk");
  }

  const noteRule = `"konteks":{"fungsi":"arti dan fungsi/nuansa kata","kapan":"situasi dan lawan bicara yang tepat","catatan":"aturan pakai atau hal yang sering keliru"} Aturan konteks: bahasa Indonesia santai tapi akurat, masing-masing 1-2 kalimat, khusus tentang kotoba ini. Hanya tulis fakta tata bahasa dan pemakaian yang kamu yakin benar (standar buku N5); jangan mengarang asal-usul, aturan, atau contoh. Periksa ulang sebelum menjawab.`;
  const itemText = (it) =>
    `Kamu guru bahasa Jepang N5 untuk orang Indonesia. Kotoba: "${ it.jp }", bacaan "${it.reading || "-"}", arti "${it.idMean}".`;
  const hasNote = (o) => o && o.konteks && o.konteks.fungsi && o.konteks.kapan;

  const askGemini = (item, key) =>
    callGemini(
      `${itemText( item )} Buat percakapan 2 baris yang natural dan nyambung sebagai tanya-jawab (desu/masu), memakai kotoba sesuai arti dan jenis katanya. Field "jp" WAJIB huruf Jepang tanpa label pembicara; "romaji" WAJIB huruf latin semua. Balas JSON saja: {"lines":[{"jp":"","romaji":"","id":"","hl":"bagian jp berisi kotoba","hlro":"bagian romaji berisi kotoba"}],${ noteRule.split("\n")[0] }} ${noteRule.split("\n")[1]}`,
      key,
      (o) => (hasNote(o) ? valid(o) : null)
    );

  const askNote = (item, key) =>
    callGemini(
      `${itemText(item)} Balas JSON saja: {${noteRule.split("\n")[0]}} ${ noteRule.split("\n")[1] }`,
      key,
      (o) => (hasNote(o) ? o.konteks : null)
    );

  async function loadKaiwa(item) {
    const k = kId(item);
    if (kBusy.has(k)) return;
    kBusy.add(k);
    delete kErr[k];
    const refresh = () => {
      const fresh = itemsCache.find((it) => it.id === item.id);
      if (fresh && detailItemId === item.id) openDetailModal(fresh);
    };
    const save = (out) =>
      fbPathRequest("kaiwaAI/" + k, "PUT", out).catch(() =>
        showToastTooltip(
          "⚠️ Kaiwa belum tersimpan di Firebase (cek rules).",
          false
        )
      );
    const getKey = async () =>
      localKey() ||
      (await fbPathRequest("kaiwaAI/_key", "GET").catch(() => ""));
    try {
      let out = valid(
        await fbPathRequest("kaiwaAI/" + k, "GET").catch(() => null)
      );
      if (
        !out &&
        item.ai &&
        item.ai.sig === aiSig(item) &&
        (out = valid(item.ai))
      )
        await save(out);
      if (out) {
        kMem[k] = out;
        const key = !hasNote(out) && (await getKey());
        if (key) {
          refresh();
          try {
            out.konteks = await askNote(item, key);
            await save(out);
          } catch (_) {}
        }
      } else {
        const key = await getKey();
        if (!key) throw new Error("nokey");
        out = await askGemini(item, key);
        await save(out);
        kMem[k] = out;
      }
    } catch (e) {
      kErr[k] = String(e.message || e);
    }
    kBusy.delete(k);
    refresh();
  }

  function mark(text, key) {
    const safe = esc(text || "");
    const k = esc(key || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return k
      ? safe.replace(
          new RegExp(k, "gi"),
          '<b class="mk-hl" data-hx="word">$&</b>'
        )
      : safe;
  }

  const btnH = (act, label, cls) =>
    `<button type="button" class="hx-btn ${ cls || "" }" data-hx="${act}">${label}</button>`;
  const ico = (n) => `<i class="fa-solid fa-${n}"></i>`;

  function kaiwaHtml(item) {
    const k = kId(item),
      a = kMem[k],
      err = kErr[k];
    if (!a && !err) setTimeout(() => loadKaiwa(item), 0);
    if (!a && (kBusy.has(k) || !err))
      return '<div class="hx-load"><i class="spin">🌸</i><p>Hana sedang memproses kaiwa…</p><div><span></span><span></span><span></span></div></div>';
    if (err === "nokey")
      return `<div class="hx-load">${ico("lock")}<p>${ isOwner() ? "Kunci Hana belum dipasang. Pasang lewat Setelan Hana di Kotoba Saya." : "Hana belum bisa membuat kaiwa karena Alfian belum mengizinkan." }</p></div>`;
    if (!a)
      return `<div class="hx-load">${ico( "triangle-exclamation" )}<p>Hana belum berhasil membuat kaiwa.</p>${btnH( "retry", "Coba lagi" )}</div>`;
    const now = new Date();
    const time = (n) =>
      new Date(+now + n * 60000).toTimeString().slice(0, 5).replace(":", ".");
    const w = clean(item.jp),
      r = String(item.reading || "");
    const hit = (text, key, ai) =>
      mark(
        text,
        key && String(text).toLowerCase().includes(key.toLowerCase())
          ? key
          : String(ai || "").length <= key.length + 2
          ? ai
          : ""
      );
    return (
      '<div class="hx-chat"><span class="hx-day">HARI INI</span>' +
      a.lines
        .map(
          (l, i) =>
            `<div class="hx-row ${i ? "b" : "a"}"><span class="hx-ava">${ i ? "👩" : "👨" }</span><div class="hx-bub" data-i="${i}"><small>Pembicara ${ i ? "B" : "A" }</small><div class="hx-jp">${hit( l.jp, w, l.hl )}</div><div class="hx-ro">${hit( l.romaji, r, l.hlro )}</div><div class="hx-id">${esc( l.id )}</div><footer><button type="button" data-hx="say" data-i="${i}" aria-label="Putar">${ico( "volume-high" )}</button><time>${time(i)}${ i ? " ✓✓" : "" }</time></footer></div></div>`
        )
        .join("") +
      '</div><div class="hx-bar">' +
      btnH("all", ico("play") + " Putar semua", "pri") +
      btnH("hide", ico("language") + " Terjemahan") +
      "</div>"
    );
  }

  function openDetailModal(item) {
    if (!item) return;
    detailItemId = item.id;
    const modal = ensureDetailModal(),
      card = $("mkDmCard"),
      a = kMem[kId(item)];
    const extra = [item.giftNote]
      .filter(Boolean)
      .map((t) => `<p class="hx-note">📝 ${esc(t)}</p>`)
      .join("");
    card.innerHTML =
      `<div class="hx-hero"><span class="hx-wm">語</span><small>✦ KOTOBA HARI INI ✦</small><h2>${esc( item.jp )}</h2>` +
      (item.reading ? `<em>${esc(item.reading)}</em>` : "") +
      `<p>${esc(item.idMean)}</p><div><span>${esc(getItemIcon(item))} ${esc( getItemTagName(item) )}</span>${btnH("word", "🔊 Dengar")}</div></div>` +
      `<div class="hx-body"><div class="hx-head"><i class="fa-solid fa-comments"></i><div><h4>Kaiwa</h4><small>会話 · percakapan</small></div></div><div class="hx-sep"><span>✿</span></div>${kaiwaHtml( item )}` +
      (a && hasNote(a)
        ? `<div class="hx-head"><i class="fa-solid fa-note-sticky"></i><div><h4>Konteks &amp; Catatan</h4><small>使い方 · cara pakai</small></div></div><div class="hx-sep"><span>✿</span></div><div class="hx-memo">${[ ["comment-dots", "Fungsi", a.konteks.fungsi], ["clock", "Kapan dipakai", a.konteks.kapan], ["triangle-exclamation", "Catatan", a.konteks.catatan], ] .filter((x) => x[2]) .map( (x) => `<div class="hx-step">${ico(x[0])}<span><small>${ x[1] }</small><p>${esc(x[2])}</p></span></div>` ) .join("")}</div>`
        : a && kBusy.has(kId(item))
        ? '<div class="hx-load"><i class="spin">🌸</i><p>Hana sedang menyiapkan catatan…</p></div>'
        : "") +
      extra +
      "</div>";
    modal.classList.add("open");
  }

  function playLines(lines, from) {
    try {
      speechSynthesis.cancel();
      lines.forEach((l, n) => {
        const u = new SpeechSynthesisUtterance(l.jp);
        u.lang = "ja-JP";
        u.rate = 0.9;
        const el = () =>
          document.querySelector(`.hx-bub[data-i="${from + n}"]`);
        u.onstart = () => el() && el().classList.add("talk");
        u.onend = () => el() && el().classList.remove("talk");
        speechSynthesis.speak(u);
      });
    } catch (_) {}
  }

  function sheet(id, html) {
    let m = $(id);
    if (!m) {
      m = document.createElement("div");
      m.id = id;
      m.className = "modal-shade";
      m.style.zIndex = "10007";
      m.onclick = (e) => e.target === m && m.classList.remove("open");
      document.body.appendChild(m);
    }
    m.innerHTML = `<div class="hx-sheet">${html}</div>`;
    m.classList.add("open");
    return m;
  }

  async function openKey() {
    if (!isOwner()) return;
    const shared = await fbPathRequest("kaiwaAI/_key", "GET").catch(() => "");
    const m = sheet(
      "hxKey",
      `<div class="hx-top"><i class="fa-solid fa-key"></i><h3>Setelan Hana</h3><p>Kunci untuk membuat kaiwa</p></div><div class="hx-field">${ico( "lock" )}<input type="password" id="hxKeyInp" placeholder="API key Gemini" autocomplete="off" value="${esc( localKey() || shared || "" )}"><button type="button" id="hxEye" aria-label="Lihat">${ico( "eye" )}</button></div><button type="button" class="hx-toggle ${ shared ? "on" : "" }" id="hxShare" aria-pressed="${!!shared}"><span><b>${ico( "user-group" )} Izinkan akun lain</b><small>Key disimpan di Firebase dan bisa dibaca siapa pun yang tahu alamat database. Pakai key gratis tanpa billing.</small></span><em></em></button><div class="hx-bar">${btnH( "close", ico("xmark") + " Tutup" )}<button type="button" class="hx-btn pri" id="hxKeySave">${ico( "floppy-disk" )} Simpan</button></div>`
    );
    $("hxEye").onclick = () => {
      const x = $("hxKeyInp");
      x.type = x.type === "password" ? "text" : "password";
    };
    $("hxShare").onclick = () =>
      $("hxShare").setAttribute(
        "aria-pressed",
        $("hxShare").classList.toggle("on")
      );
    $("hxKeySave").onclick = async () => {
      const v = $("hxKeyInp").value.trim();
      try {
        localStorage.setItem(AI_KEY, v);
      } catch (_) {}
      try {
        await fbPathRequest(
          "kaiwaAI/_key",
          "PUT",
          $("hxShare").classList.contains("on") ? v : ""
        );
        m.classList.remove("open");
        showToastTooltip("✅ Setelan Hana tersimpan", true);
      } catch (_) {
        showToastTooltip("⚠️ Gagal simpan ke Firebase.", false);
      }
    };
  }

  async function openBulk() {
    const users = await fetchRegisteredUsers();
    const tags = Array.from(new Set(itemsCache.map(getItemTagName)));
    const inTag = (t) => itemsCache.filter((i) => getItemTagName(i) === t);
    const chosen = new Set();
    let to = null;
    const m = sheet("hxBulk", "");
    m.innerHTML = `<div class="mk-dm-wrap"><div class="mk-dm-frame"></div><div class="mk-dm-card"><div class="hx-gift"><i class="fa-solid fa-gift"></i><h3>Kirim Massal</h3><p>贈り物 · bagikan kotoba sekaligus</p></div><div class="hx-in"><div class="hx-step-t"><em>1</em><span>Pilih tag</span></div><button type="button" class="hx-tile all"><i class="fa-solid fa-layer-group"></i><span><b>Semua tag</b><small>${ itemsCache.length } kotoba</small></span><u></u></button>${tags .map( (t, n) => `<button type="button" class="hx-tile tg" data-n="${n}"><i>${esc( getItemIcon(inTag(t)[0]) )}</i><span><b>${esc(t)}</b><small>${ inTag(t).length } kotoba</small></span><u></u></button>` ) .join( "" )}<div class="hx-sep"><span>✿</span></div><div class="hx-step-t"><em>2</em><span>Kirim ke siapa?</span></div><div class="hx-users">${ users .map( (u, n) => `<button type="button" data-n="${n}"><i>${esc( u.avatar )}</i><b>${esc(u.name)}</b></button>` ) .join("") || "<p>Belum ada user lain.</p>" }</div></div><div class="hx-foot"><button type="button" class="hx-btn pri" id="hxSend"></button></div></div><button type="button" class="mk-dm-x" data-hx="close" aria-label="Tutup">✕</button></div>`;
    const tiles = Array.from(m.querySelectorAll(".tg"));
    const list = () => itemsCache.filter((i) => chosen.has(getItemTagName(i)));
    const paint = () => {
      tiles.forEach((b) =>
        b.classList.toggle("on", chosen.has(tags[+b.dataset.n]))
      );
      m.querySelector(".all").classList.toggle(
        "on",
        tags.length > 0 && chosen.size === tags.length
      );
      const n = list().length;
      $("hxSend").disabled = !n || !to;
      $("hxSend").innerHTML =
        ico("paper-plane") +
        (!n
          ? " Pilih tag dulu"
          : !to
          ? " Pilih penerima dulu"
          : ` Kirim ${n} kotoba ke ${esc(to.name)}`);
    };
    m.querySelector(".all").onclick = () => {
      const full = chosen.size === tags.length;
      chosen.clear();
      if (!full) tags.forEach((t) => chosen.add(t));
      paint();
    };
    tiles.forEach(
      (b) =>
        (b.onclick = () => {
          const t = tags[+b.dataset.n];
          if (!chosen.delete(t)) chosen.add(t);
          paint();
        })
    );
    const people = Array.from(m.querySelectorAll(".hx-users button"));
    people.forEach(
      (b) =>
        (b.onclick = () => {
          to = users[+b.dataset.n];
          people.forEach((x) => x.classList.toggle("on", x === b));
          paint();
        })
    );
    paint();
    $("hxSend").onclick = async () => {
      const data = {};
      list().forEach((it, n) => {
        const giftId = "g_" + Date.now() + "_" + n;
        data[giftId] = {
          giftId,
          jp: it.jp,
          reading: it.reading || "",
          source: it.source || "Lainnya",
          sourceIcon: getItemIcon(it),
          idMean: it.idMean,
          note: it.note || "",
          example: it.example || "",
          mnemonic: it.mnemonic || "",
          giftNote: "",
          fromKey: getUserKey(),
          fromName: getUserLabel(),
          toKey: to.key,
          toName: to.name,
          sentAt: Date.now(),
        };
      });
      $("hxSend").disabled = true;
      try {
        await fbPathRequest(
          "kotobaGifts/" + encodeURIComponent(to.key),
          "PATCH",
          data
        );
        m.classList.remove("open");
        showToastTooltip(
          `🎁 ${Object.keys(data).length} kotoba dikirim ke ${to.name}!`,
          true
        );
      } catch (_) {
        paint();
        showToastTooltip("⚠️ Gagal mengirim. Cek koneksi.", false);
      }
    };
  }

  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-hx]");
    if (!b) return;
    const act = b.getAttribute("data-hx");
    if (act === "close")
      return b.closest(".modal-shade").classList.remove("open");
    if (act === "manage") return openTagSheet(null, null);
    if (act === "bulk") return openBulk();
    if (act === "key") return openKey();
    const item = itemsCache.find((it) => it.id === detailItemId);
    if (!item) return;
    const a = kMem[kId(item)];
    if (act === "word") speakWord(item.jp);
    else if (act === "say") playLines([a.lines[+b.dataset.i]], +b.dataset.i);
    else if (act === "all") playLines(a.lines, 0);
    else if (act === "hide") $("mkDmCard").classList.toggle("hx-noid");
    else if (act === "retry") {
      delete kErr[kId(item)];
      openDetailModal(item);
    }
  });

  const picks = new Map();
  function openImport(lesson, group) {
    const nums = lessonNums();
    lesson = lesson || nums[0];
    group = group || "";
    const words = lessonWords(lesson),
      shown = words.filter((x) => !group || x.group === group);
    const owned = new Map(itemsCache.map((it) => [clean(it.jp), it]));
    const short = (g) => {
      const v = g.match(/VIDEO (\d+)/i);
      return v ? "Video " + v[1] : g;
    };
    const chips = (cls, arr, cur) =>
      `<div class="${cls}">${arr .map( (x) => `<button type="button" class="${ x[0] === cur ? "on" : "" }" data-v="${esc(x[0])}" title="${esc(x[0])}">${esc(x[1])}</button>` ) .join("")}</div>`;
    let m = $("hxImport");
    const top =
      m && m.classList.contains("open")
        ? m.querySelector(".mk-dm-card").scrollTop
        : 0;
    m = sheet("hxImport", "");
    m.innerHTML = `<div class="mk-dm-wrap"><div class="mk-dm-frame"></div><div class="mk-dm-card"><div class="hx-in"><div class="hx-top"><i class="fa-solid fa-book-open"></i><h3>Kotoba List</h3><p>Pilih kata untuk koleksimu</p></div><div class="hx-card">${chips( "hx-seg", nums.map((n) => [n, "Lesson " + n]), lesson )}<div class="hx-sep"><span>✿</span></div>${chips( "hx-tags", [["", "Semua"]].concat( Array.from(new Set(words.map((x) => x.group))).map((g) => [g, short(g)]) ), group )}</div><div class="hx-sep"><span>✿</span></div><div class="hx-count"><span><b>${ shown.length }</b> kata<small>${ shown.filter((x) => !owned.has(clean(x.jp))).length } belum dikoleksi</small></span><button type="button" id="hxAll">${ico( "check-double" )} Pilih semua</button></div>${shown .map((x, i) => { const o = owned.get(clean(x.jp)); return `<button type="button" class="hx-word ${ !o && picks.has(clean(x.jp)) ? "on" : "" }" data-i="${i}" ${o ? "disabled" : ""}><em></em><span><b>${esc( x.jp )} <i>${esc(x.reading)}</i></b><small>${esc(x.idMean)}</small></span>${ o ? `<u>Di koleksi · ${esc(getItemTagName(o))}</u>` : "" }</button>`; }) .join( "" )}</div><div class="hx-foot"><button type="button" class="hx-btn pri" id="hxAdd"></button></div></div><button type="button" class="mk-dm-x" data-hx="close" aria-label="Tutup">✕</button></div>`;
    m.querySelector(".mk-dm-card").scrollTop = top;
    m.querySelector(".hx-seg").onclick = (e) =>
      e.target.dataset.v && openImport(e.target.dataset.v);
    m.querySelector(".hx-tags").onclick = (e) =>
      e.target.dataset.v !== undefined &&
      openImport(lesson, e.target.dataset.v);
    const rows = Array.from(m.querySelectorAll(".hx-word"));
    const free = rows.filter((r) => !r.disabled);
    const count = () => {
      $("hxAdd").innerHTML =
        ico("plus") + " Tambahkan" + (picks.size ? ` (${picks.size})` : "");
    };
    const set = (r, on) => {
      const x = shown[+r.dataset.i];
      r.classList.toggle("on", on);
      if (on) picks.set(clean(x.jp), { x, lesson });
      else picks.delete(clean(x.jp));
      count();
    };
    count();
    $("hxAll").disabled = !free.length;
    free.forEach(
      (r) => (r.onclick = () => set(r, !r.classList.contains("on")))
    );
    $("hxAll").onclick = () => {
      const on = free.some((r) => !r.classList.contains("on"));
      free.forEach((r) => set(r, on));
    };
    $("hxAdd").onclick = () => picks.size && openPickTag(m);
  }

  function openPickTag(from) {
    let tag = "",
      newIcon = "🏷️";
    const opts = [["", "Ikut nama Lesson", "🌸"]].concat(
      getTagOptions()
        .filter((t) => !/^lesson \d+$/i.test(t.name))
        .map((t) => [t.name, t.name, t.icon])
    );
    const icons = Array.from(
      new Set(["🏷️", "❓", "📢", "💬"].concat(ICON_CHOICES))
    );
    const m = sheet("hxPick", "");
    m.innerHTML = `<div class="mk-dm-wrap"><div class="mk-dm-frame"></div><div class="mk-dm-card"><div class="hx-gift"><i class="fa-solid fa-tags"></i><h3>Pilih Tag</h3><p>${ picks.size } kotoba siap disimpan</p></div><div class="hx-in"><div class="hx-step-t"><em>1</em><span>Tag yang ada</span></div>${opts .map( (o, n) => `<button type="button" class="hx-tile tg ${ n ? "" : "on" }" data-n="${n}"><i>${esc(o[2])}</i><span><b>${esc( o[1] )}</b></span><u></u></button>` ) .join( "" )}<div class="hx-sep"><span>✿</span></div><div class="hx-step-t"><em>2</em><span>Atau buat tag baru</span></div><div class="hx-add"><div class="hx-add-row"><span id="hxPv">${newIcon}</span><input id="hxNewTag" maxlength="24" autocomplete="off" placeholder="Nama tag baru…"></div><div class="hx-icons">${icons .map( (x) => `<button type="button" data-ic="${x}" class="${ x === newIcon ? "on" : "" }">${x}</button>` ) .join( "" )}</div><div class="hx-emo"><input id="hxPickEmo" autocomplete="off" placeholder="Atau ketik emoji sendiri…"><button type="button" class="hx-btn pri" id="hxUse">Pakai</button></div></div></div><div class="hx-foot"><button type="button" class="hx-btn pri" id="hxOk"></button></div></div><button type="button" class="mk-dm-x" data-hx="close" aria-label="Tutup">✕</button></div>`;
    const tiles = Array.from(m.querySelectorAll(".tg"));
    const paint = () => {
      const typed = cleanTagName($("hxNewTag").value);
      tiles.forEach((b) =>
        b.classList.toggle("on", !typed && opts[+b.dataset.n][0] === tag)
      );
      $("hxOk").innerHTML =
        ico("check") + " Simpan ke " + esc(typed || tag || "Lesson");
    };
    const setIcon = (x) => {
      newIcon = x;
      $("hxPv").textContent = x;
      m.querySelectorAll("[data-ic]").forEach((b) =>
        b.classList.toggle("on", b.getAttribute("data-ic") === x)
      );
    };
    tiles.forEach(
      (b) =>
        (b.onclick = () => {
          tag = opts[+b.dataset.n][0];
          $("hxNewTag").value = "";
          paint();
        })
    );
    m.querySelector(".hx-icons").onclick = (e) => {
      const b = e.target.closest("[data-ic]");
      if (b) setIcon(b.getAttribute("data-ic"));
    };
    $("hxUse").onclick = () => {
      const raw = $("hxPickEmo").value.trim();
      if (raw)
        setIcon(
          window.Intl && Intl.Segmenter
            ? Array.from(new Intl.Segmenter().segment(raw))[0].segment
            : Array.from(raw)[0]
        );
    };
    $("hxNewTag").oninput = paint;
    paint();
    $("hxOk").onclick = async () => {
      const typed = cleanTagName($("hxNewTag").value);
      const name = typed || tag;
      const hit = getTagOptions().find((t) => t.key === tagKey(name));
      const icon = hit ? hit.icon : newIcon;
      if (typed && !hit) addCustomTag(typed, icon);
      const have = new Set(itemsCache.map((it) => clean(it.jp)));
      const add = Array.from(picks.values())
        .filter((p) => !have.has(clean(p.x.jp)))
        .map((p, i) => ({
          id: "kw_" + Date.now() + "_" + i,
          jp: p.x.jp,
          reading: p.x.reading,
          source: name ? (hit ? hit.name : name) : "Lesson " + p.lesson,
          sourceIcon: name ? icon : "🌸",
          idMean: p.x.idMean,
          note: "",
          example: "",
          mnemonic: "",
          createdAt: Date.now(),
        }));
      if (!add.length) return;
      picks.clear();
      m.classList.remove("open");
      from.classList.remove("open");
      await persistList([...add, ...itemsCache]);
      showToastTooltip(`🌸 ${add.length} kotoba ditambahkan!`, true);
    };
  }
  document.addEventListener("click", (e) => {
    if (e.target.closest("#mkImport")) {
      picks.clear();
      openImport();
    }
  });

  const clearTagErr = () =>
    setTimeout(() => {
      const inp = $("mkTagName");
      if (!inp || !inp.value.trim()) return;
      inp.classList.remove("hx-bad");
      if ($("hxTagErr")) $("hxTagErr").remove();
    }, 0);
  document.addEventListener("input", clearTagErr);
  document.addEventListener("click", clearTagErr);

  const autoCss = document.createElement("style");
  autoCss.textContent =
    ".mk-dm-card{padding:0!important}.mk-hl{color:#e11d48;background:linear-gradient(transparent 55%,#fecdd3 55%);cursor:pointer}.hx-hero{position:relative;overflow:hidden;text-align:center;padding:26px 18px 20px;color:#fff;background:linear-gradient(145deg,#1e2a47,#4c5f8c 60%,#c2668a)}.hx-hero h2{font-size:46px;margin:8px 0 0;color:#fff}.hx-hero em{display:block;opacity:.8}.hx-hero p{font-size:18px;font-weight:700;margin:6px 0 12px}.hx-hero small{letter-spacing:3px;font-size:10px}.hx-hero div{display:flex;gap:8px;justify-content:center;align-items:center}.hx-hero div span,.hx-hero .hx-btn{background:#ffffff26;color:#fff;border:1px solid #fff5;border-radius:99px;padding:7px 13px}.hx-wm{position:absolute;right:-10px;bottom:-30px;font-size:140px;opacity:.09}.hx-body{padding:4px 14px 20px;text-align:left}.hx-row{display:flex;gap:7px;margin:10px 0;animation:hxin .45s both}.hx-row.b{flex-direction:row-reverse;animation-delay:.35s}.hx-ava{font-size:26px}.hx-bub{max-width:82%;padding:10px 13px;border-radius:4px 18px 18px 18px;background:#fff;color:#111b21;box-shadow:0 4px 14px #0002;cursor:pointer;transition:transform .15s}.b .hx-bub{background:#d9fdd3;border-radius:18px 4px 18px 18px}.hx-bub:active{transform:scale(.97)}.hx-bub.talk{outline:3px solid #25d366;transform:scale(1.02)}.hx-jp{font-size:17px;font-weight:700}.hx-ro,.hx-bub small{font-size:12px;opacity:.65}.hx-id{font-size:13px}.hx-noid .hx-id{filter:blur(5px)}.hx-load{text-align:center;padding:18px}.hx-load i{display:inline-block;font-size:34px;font-style:normal;animation:hxspin 2s linear infinite}.hx-load i+p{font-weight:700}.hx-load span{display:inline-block;width:9px;height:9px;margin:3px;border-radius:50%;background:#e879a0;animation:hxdot .9s infinite alternate}.hx-load span:nth-child(2){animation-delay:.3s}.hx-load span:nth-child(3){animation-delay:.6s}.hx-memo{border-radius:18px;padding:14px;background:#fff6cf;color:#3b2f0b;transform:rotate(-.6deg);box-shadow:0 6px 16px #0002}.hx-eq{display:flex;gap:8px;align-items:center;justify-content:center;text-align:center}.hx-eq b{background:#fff;border-radius:12px;padding:8px 12px}.hx-eq i{font-size:22px;font-style:normal}.hx-note{font-size:13px}.hx-sheet{width:min(440px,94vw);max-height:86vh;overflow:auto;padding:18px;border-radius:26px;background:var(--s,#fff);color:inherit;text-align:left}.hx-sheet h3{margin:0 0 10px;text-align:center}.hx-btn{border:1px solid var(--line,#ccd);background:var(--s,#fff);color:inherit;border-radius:14px;padding:9px 13px;font:inherit;font-weight:700;cursor:pointer}.hx-btn.pri,.mk-duo button.pri{background:linear-gradient(135deg,#3d5370,#63789c);color:#fff;border:0}.hx-bar{display:flex;gap:8px;margin-top:12px}.hx-bar>*{flex:1}.hx-scroll{display:flex;gap:7px;overflow-x:auto;padding:4px 0}.hx-scroll button{white-space:nowrap;font-size:12px}.hx-list{max-height:36vh;overflow:auto}.hx-pick{display:flex;gap:11px;align-items:center;padding:10px 12px;margin:6px 0;border:1.5px solid var(--line,#ccd);border-radius:16px}.hx-pick input,.hx-chips input{accent-color:#3d5370;width:20px;height:20px;flex:none}.hx-pick:has(:checked){border-color:#3d5370;background:#3d537018}.hx-pick:has(:disabled){opacity:.5}.hx-pick small{display:block}.hx-inp{width:100%;box-sizing:border-box;padding:12px;border-radius:14px;border:1.5px solid var(--line,#ccd);background:transparent;color:inherit}.hx-chips{display:flex;flex-wrap:wrap;gap:7px}.hx-chips input{position:absolute;opacity:0}.hx-chips span{display:block;padding:9px 13px;border-radius:99px;border:1.5px solid var(--line,#ccd)}.hx-chips :checked+span{background:#3d5370;color:#fff}.mk-duo,.mk-tools{display:flex;gap:10px;margin-top:10px}.mk-duo button,.mk-tools button{flex:1;padding:12px 8px;font-size:13px}.mk-tools{margin:0 0 10px}.mk-hgrid{grid-auto-rows:auto!important}.mk-item{min-height:0!important;height:auto!important}.mk-learn{align-self:flex-end;margin:8px 0 0 auto;display:block;border:0;border-radius:99px;padding:7px 14px;font-weight:700;color:#fff;background:linear-gradient(135deg,#3d5370,#c2668a);cursor:pointer}.mk-tagbox-hint{font-weight:800!important}@keyframes hxin{from{opacity:0;transform:translateY(12px)}}@keyframes hxspin{to{transform:rotate(360deg)}}@keyframes hxdot{to{transform:translateY(-8px);opacity:.4}}";
  autoCss.textContent += ` .mk-hgrid{align-items:start}.mk-item{align-self:start;padding:10px 12px!important}.mk-item-bar{margin-bottom:6px}.mk-item-top{flex-wrap:nowrap;overflow:hidden;white-space:nowrap}.mk-read{overflow:hidden;text-overflow:ellipsis}.mk-foot{display:flex;align-items:center;gap:8px}.mk-foot .mk-mean{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mk-learn{margin:0;flex:none;padding:4px 11px;font-size:12px;background:transparent;color:inherit;border:1.5px solid var(--line);border-radius:9px} .mk-duo{flex:0 0 100%;width:100%;display:grid;grid-template-columns:1fr 1fr;gap:9px;order:9}.mk-duo button{height:44px;padding:0 6px;white-space:nowrap;font-size:clamp(12px,3.5vw,14px)} .hx-load>.fa-solid{font-size:30px;width:64px;height:64px;line-height:64px;border-radius:50%;background:var(--s2)}.hx-load i{animation:none}.hx-load i.spin{animation:hxspin 2s linear infinite} .hx-chat{margin:0 -6px;padding:10px 8px;border-radius:18px;background:var(--s2) radial-gradient(circle at 50% 100%,transparent 9px,#8898aa30 10px,transparent 11px,transparent 15px,#8898aa30 16px,transparent 17px) 0 0/34px 17px}.hx-day{display:table;margin:0 auto 8px;padding:3px 12px;border-radius:99px;background:var(--s);font-size:10px;font-weight:800} .hx-row{align-items:flex-end;margin:14px 0;gap:8px}.hx-row .hx-ava{flex:none;width:34px;height:34px;line-height:34px;text-align:center;border-radius:50%;background:var(--s);border:2.5px solid #3d5370;font-size:19px}.hx-row .hx-bub{flex:1;max-width:none;background:var(--s);color:inherit;border-radius:18px 18px 18px 3px;padding:11px 13px;cursor:default}.hx-row.b .hx-bub{background:color-mix(in srgb,#3d5370 16%,var(--s));border-radius:18px 18px 3px 18px}.hx-bub>small{display:block;font-weight:800;opacity:.75;margin-bottom:5px}.hx-row.b .hx-bub>small{text-align:right}.hx-jp{font-size:18px;line-height:1.8}.hx-ro{margin-top:6px;font-size:13px;line-height:1.7;opacity:.75}.hx-id{margin-top:8px;padding-top:8px;border-top:1.5px dashed var(--line);font-weight:700;line-height:1.6}.hx-bub footer{display:flex;justify-content:space-between;align-items:center;margin-top:9px}.hx-bub footer button{width:38px;height:30px;border-radius:99px;border:1.5px solid var(--line);background:var(--s2);color:inherit}.hx-bub time{font-size:10.5px;font-weight:700;opacity:.7}.hx-bub .mk-hl{display:inline-block;padding:0 5px;border-radius:7px;background:#e11d4820;border-bottom:3px solid #e11d4880;line-height:1.4} .hx-memo{transform:none;background:var(--s);color:inherit;border:1.5px solid var(--line);box-shadow:none;padding:6px 14px 14px}.hx-step{display:flex;gap:12px;align-items:center;padding:10px 0;border-bottom:1px dashed var(--line)}.hx-step>i{flex:none;width:36px;height:36px;line-height:36px;text-align:center;border-radius:11px;background:#3d5370;color:#fff}.hx-step small{display:block;font-size:11px;opacity:.65}.hx-step b{font-size:15px}.hx-memo p{margin:12px 0 0;line-height:1.65} .hx-top{text-align:center;margin-bottom:14px}.hx-top>i{width:52px;height:52px;line-height:52px;border-radius:17px;background:linear-gradient(135deg,#3d5370,#63789c);color:#fff;font-size:21px}.hx-top h3{margin:8px 0 0}.hx-top p{margin:2px 0;font-size:12px;opacity:.65} .hx-field{display:flex;align-items:center;gap:10px;padding:0 12px;border-radius:15px;background:var(--s2)}.hx-field input{flex:1;min-width:0;border:0;background:transparent;color:inherit;padding:14px 0;outline:0}.hx-field button{border:0;background:none;color:inherit;padding:8px} .hx-toggle{display:flex;gap:12px;align-items:center;width:100%;margin-top:10px;padding:13px;border:1.5px solid var(--line);border-radius:16px;background:none;color:inherit;text-align:left;font:inherit}.hx-toggle span{flex:1}.hx-toggle small{display:block;margin-top:4px;font-size:11px;opacity:.7}.hx-toggle em{flex:none;width:46px;height:26px;border-radius:99px;background:#aab4c2;position:relative}.hx-toggle em:after{content:"";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:.2s}.hx-toggle.on em{background:#22a06b}.hx-toggle.on em:after{left:23px} .hx-seg{display:flex;gap:4px;padding:4px;border-radius:14px;background:var(--s2)}.hx-seg button,.hx-tags button,.hx-count button{border:0;background:none;color:inherit;font:inherit;font-weight:700}.hx-seg button{flex:1;padding:9px 0;border-radius:11px}.hx-seg .on{background:#3d5370;color:#fff}.hx-tags{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}.hx-tags button{padding:5px 12px;border-radius:9px;border:1.5px solid var(--line);font-size:12px}.hx-tags .on{border-color:#3d5370;background:#3d537022}.hx-count{display:flex;justify-content:space-between;align-items:center;font-size:12px} .hx-word{display:flex;gap:11px;align-items:center;width:100%;padding:9px 4px;border:0;border-bottom:1px solid var(--line);background:none;color:inherit;text-align:left;font:inherit}.hx-word em{flex:none;width:20px;height:20px;border-radius:50%;border:2px solid #8ea2b9}.hx-word.on em{background:#3d5370;border-color:#3d5370;box-shadow:inset 0 0 0 4px #fff}.hx-word span{flex:1}.hx-word i{font-size:12px;opacity:.6}.hx-word small{display:block;font-size:12px}.hx-word u{text-decoration:none;font-size:10px;padding:2px 7px;border-radius:6px;background:var(--s2)} .hx-div{display:flex;align-items:center;gap:12px;margin:26px 4px}.hx-div>i{flex:1;height:3px;border-block:1px solid #8ea2b9}.hx-div>div{display:grid;justify-items:center;padding:10px 20px;border-radius:999px;background:linear-gradient(135deg,#1e2a47,#4c5f8c);color:#fff;box-shadow:0 0 0 4px var(--s),0 0 0 5.5px #8ea2b9,0 10px 24px #1e2a4740}.hx-div b{font-size:20px}.hx-div small{font-size:10px;opacity:.7;letter-spacing:2px} .mk-tag-inp.hx-bad{border-color:#e11d48!important;background:#e11d4812!important}#hxTagErr{color:#e11d48;font-size:12px;font-weight:700;margin:6px 2px}`;
  autoCss.textContent += ` .hx-div{gap:10px;margin:14px 4px}.hx-div>i{height:1px;border:0;background:linear-gradient(90deg,transparent,#8ea2b9,transparent)}.hx-div>span{display:flex;align-items:center;gap:7px;padding:5px 13px;border-radius:99px;background:linear-gradient(135deg,#1e2a47,#4c5f8c);color:#fff;font-size:12px;white-space:nowrap}.hx-div>span b{font-size:12px}.hx-div>span small{font-size:10px;opacity:.7} .hx-row.b .hx-bub{background:linear-gradient(145deg,#34496b,#4d6690);color:#fff;border:0}.hx-row.b .hx-id{border-top-color:#ffffff55}.hx-row.b footer button{background:#ffffff24;border-color:#ffffff55;color:#fff}.hx-row.b .mk-hl{color:#fff;background:#f4729955;border-bottom-color:#fda4c4}.hx-row.a .hx-bub{border:1px solid var(--line)} .hx-bub.talk{outline:0;transform:translateY(-2px);box-shadow:0 0 0 2px #f472b6,0 10px 26px #f472b655} .hx-card{padding:10px;border-radius:18px;border:1.5px solid var(--line);background:var(--s2)}.hx-card .hx-tags{margin:0}.hx-card .hx-tags button{background:var(--s)}.hx-card .hx-tags .on{background:#3d5370;color:#fff} .hx-sep{display:flex;align-items:center;gap:10px;margin:12px 6px;color:#c2668a;font-size:12px}.hx-sep:before,.hx-sep:after{content:"";flex:1;height:1px;background:var(--line)} .hx-count{padding:10px 12px;border-radius:16px;background:linear-gradient(135deg,#1e2a47,#4c5f8c);color:#fff;margin-bottom:4px}.hx-count b{font-size:22px;margin-right:4px}.hx-count small{display:block;font-size:10.5px;opacity:.75}.hx-count button{padding:8px 13px;border-radius:99px;background:#fff;color:#1e2a47}.hx-count button:disabled{opacity:.45} .hx-word:disabled{opacity:.45}.hx-word:disabled em{border-style:dashed;background:#8ea2b955}.hx-list{max-height:32vh}`;
  autoCss.textContent += ` .hx-head{display:flex;align-items:center;gap:13px;margin-top:20px}.hx-head>i{flex:none;width:46px;height:46px;line-height:46px;text-align:center;border-radius:15px;font-size:20px;color:#fff;background:var(--pink);box-shadow:0 6px 16px color-mix(in srgb,var(--pink) 40%,transparent)}.hx-head h4{margin:0;font-size:22px;font-weight:900;line-height:1.2}.hx-head small{font-size:11.5px;opacity:.65;letter-spacing:1px} .hx-body .hx-sep{margin:10px 2px 14px;color:var(--pink)}.hx-body .hx-sep:before,.hx-body .hx-sep:after{height:2px;border-radius:2px;background:linear-gradient(90deg,transparent,var(--pink))}.hx-body .hx-sep:after{background:linear-gradient(90deg,var(--pink),transparent)} .mk-dm-wrap .mk-dm-frame{background:linear-gradient(145deg,color-mix(in srgb,var(--pink) 45%,var(--s)),var(--pink) 50%,color-mix(in srgb,var(--pink) 45%,var(--s)))}.mk-dm-wrap .mk-dm-x{border-color:var(--pink)}`;
  autoCss.textContent += ` .hx-memo .hx-step:last-child{border-bottom:0}.hx-step p,.hx-memo .hx-step p{margin:2px 0 0;font-size:14px;line-height:1.6} .hx-now{display:flex;align-items:center;gap:10px;margin:14px 0 8px}.hx-now:after{content:"✿";flex:1;height:14px;line-height:14px;text-align:right;color:var(--pink);background:linear-gradient(var(--pink),var(--pink)) left center/calc(100% - 18px) 2px no-repeat} .hx-in{padding:20px 16px 8px}.hx-card .hx-seg{background:var(--s)}.hx-card .hx-sep{margin:10px 2px}.hx-foot{position:sticky;bottom:0;padding:10px 16px 14px;background:var(--s)}.hx-foot button{width:100%;padding:13px} .mk-spot-card .mk-spot-acts{flex-wrap:nowrap;gap:5px}.mk-spot-card .mk-spot-btn{flex:1 1 auto;min-width:0;white-space:nowrap;padding:8px 5px;font-size:clamp(10.5px,3vw,12px)}.mk-spot-card #mkSpotClose{flex:none;width:34px}`;
  autoCss.textContent += ` .hx-add{margin-bottom:4px;padding:13px;border-radius:20px;border:1.5px solid color-mix(in srgb,var(--pink) 55%,var(--line));background:linear-gradient(150deg,color-mix(in srgb,var(--pink) 16%,var(--s)),var(--s));box-shadow:0 8px 20px #0001}.hx-add>b{font-size:15px}.hx-add-row{display:flex;gap:9px;margin:10px 0}.hx-add-row span{flex:none;width:46px;line-height:46px;text-align:center;font-size:22px;border-radius:14px;background:var(--s2)}.hx-add-row input{flex:1;min-width:0;border-radius:14px;border:1.5px solid var(--line);background:var(--s);color:inherit;padding:0 12px;font:inherit}.hx-icons{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}.hx-icons button{height:36px;border-radius:11px;border:1.5px solid var(--line);background:var(--s);font-size:17px}.hx-icons .on{border-color:var(--pink);background:color-mix(in srgb,var(--pink) 28%,var(--s))} #hxTagAdd .hx-sep{color:var(--pink);font-weight:800;margin:14px 2px}.hx-edit{flex:none;width:44px;align-self:stretch;border-radius:16px;border:1.5px solid var(--line);background:var(--s2);color:inherit}`;
  autoCss.textContent += ` .hx-add .hx-icons{grid-template-columns:repeat(6,1fr);max-height:128px;overflow:auto}.hx-emo{display:flex;gap:8px;margin-top:9px}.hx-emo input{flex:1;min-width:0;border-radius:14px;border:1.5px solid var(--line);background:var(--s);color:inherit;padding:11px 12px;font:inherit} .hx-gift{text-align:center;padding:26px 16px 18px;color:#fff;background:linear-gradient(145deg,color-mix(in srgb,var(--pink) 55%,#111a30),var(--pink))}.hx-gift i{width:62px;height:62px;line-height:62px;border-radius:22px;background:#ffffff2e;font-size:28px;transform:rotate(-6deg)}.hx-gift h3{margin:10px 0 2px;color:#fff;font-size:23px}.hx-gift p{margin:0;font-size:11.5px;opacity:.85;letter-spacing:1px} .hx-step-t{display:flex;align-items:center;gap:9px;margin:0 0 10px;font-weight:900;font-size:16px}.hx-step-t em{width:26px;height:26px;line-height:26px;text-align:center;border-radius:9px;font-style:normal;font-size:13px;color:#fff;background:var(--pink)} .hx-tile{display:flex;align-items:center;gap:12px;width:100%;margin:0 0 8px;padding:10px 12px;border-radius:18px;border:1.5px solid var(--line);background:var(--s);color:inherit;text-align:left;font:inherit}.hx-tile>i{flex:none;width:40px;height:40px;line-height:40px;text-align:center;border-radius:13px;background:var(--s2);font-style:normal}.hx-tile>i.fa-solid{line-height:40px}.hx-tile span{flex:1}.hx-tile small{display:block;font-size:11.5px;opacity:.65}.hx-tile u{width:24px;height:24px;line-height:22px;text-align:center;border-radius:50%;border:2px solid var(--line);text-decoration:none;font-size:13px;font-weight:900}.hx-tile.on{border-color:var(--pink);background:color-mix(in srgb,var(--pink) 14%,var(--s))}.hx-tile.on u{background:var(--pink);border-color:var(--pink);color:#fff}.hx-tile.on u:before{content:"✓"} .hx-users{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.hx-users button{display:grid;justify-items:center;gap:6px;min-width:0;padding:12px 4px;border-radius:18px;border:1.5px solid var(--line);background:var(--s);color:inherit;font:inherit}.hx-users i{width:46px;height:46px;line-height:46px;border-radius:50%;background:var(--s2);font-style:normal;font-size:22px}.hx-users b{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px}.hx-users .on{border-color:var(--pink);background:color-mix(in srgb,var(--pink) 16%,var(--s));box-shadow:0 0 0 3px color-mix(in srgb,var(--pink) 25%,transparent)} #hxBulk .hx-foot button:disabled{opacity:.5}`;

  /* ===== TAMPILAN KARTU KOTOBA SAYA (kartu tegak bergaya kartu koleksi; warna mengikuti tema pilihan akun, aman untuk mode terang & malam). Hanya CSS: struktur & tombol tidak diubah ===== */
  autoCss.textContent += ` #mkList.mk-hgrid{counter-reset:kc;grid-template-rows:repeat(2,auto)!important;grid-auto-columns:minmax(188px,200px)!important;gap:16px 14px!important;align-items:stretch!important;padding:12px 10px 20px!important;scroll-snap-type:x proximity} #mkList .mk-item{counter-increment:kc;position:relative;display:flex!important;flex-direction:column!important;align-items:center;text-align:center;min-height:228px!important;height:auto!important;align-self:stretch!important;padding:0 0 12px!important;overflow:hidden;border-radius:26px!important;border:5px solid var(--s)!important;background-image:radial-gradient(color-mix(in srgb,var(--pink2) 16%,transparent) 1.3px,transparent 1.6px),linear-gradient(165deg,color-mix(in srgb,var(--pink) 46%,var(--s)) 0,color-mix(in srgb,var(--pink2) 22%,var(--s)) 100%)!important;background-size:15px 15px,100% 100%!important;box-shadow:0 0 0 1.5px color-mix(in srgb,var(--pink2) 38%,var(--line)),0 14px 26px color-mix(in srgb,var(--pink2) 22%,transparent),0 3px 6px color-mix(in srgb,var(--ink) 8%,transparent)!important;transition:transform .16s,box-shadow .16s} #mkList .mk-item:active{transform:scale(.97)} #mkList .mk-item::before{content:counter(kc,decimal-leading-zero);position:absolute;left:12px;top:9px;z-index:3;font:900 25px/1 Fredoka,"Noto Sans JP",sans-serif;letter-spacing:-.02em;color:color-mix(in srgb,var(--pink2) 72%,var(--ink))} #mkList .mk-item::after{content:"";position:absolute;left:-14%;right:-14%;bottom:0;height:134px;z-index:1;background:var(--grad);border-radius:50% 50% 0 0 / 28px 28px 0 0;pointer-events:none} #mkList .mk-item.gifted{background-image:radial-gradient(color-mix(in srgb,var(--purple) 18%,transparent) 1.3px,transparent 1.6px),linear-gradient(165deg,color-mix(in srgb,var(--purple) 40%,var(--s)) 0,color-mix(in srgb,var(--pink) 20%,var(--s)) 100%)!important} #mkList .mk-item.gifted::before{top:44px} #mkList .mk-item .mk-item-bar,#mkList .mk-item .mk-foot{display:contents} #mkList .mk-item .mk-gift-sender-tag{order:0;position:relative;z-index:3;width:calc(100% - 16px);margin:8px 8px 0;padding:3px 8px;box-sizing:border-box;text-align:center;font-size:10px} #mkList .mk-item .mk-bar-left{order:1;position:relative;z-index:3;flex:none;align-self:flex-end;width:auto;max-width:calc(100% - 62px);margin:10px 10px 0 auto;overflow:hidden} #mkList .mk-item.gifted .mk-bar-left{margin-top:8px} #mkList .mk-item .mk-cat-tag{max-width:100%;font-size:10px;padding:2px 9px 2px 3px;background:color-mix(in srgb,var(--s) 82%,transparent);backdrop-filter:blur(3px)} #mkList .mk-item .mk-cat-ico{width:19px;height:19px;font-size:11px} #mkList .mk-item .mk-item-top{order:2;position:relative;z-index:2;flex:1 1 auto;width:100%;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:4px 12px 8px;overflow:hidden;white-space:normal;flex-wrap:nowrap} #mkList .mk-item .mk-item-top::before{content:"";position:absolute;left:50%;top:46%;width:118px;height:118px;transform:translate(-50%,-50%);border-radius:50%;z-index:-1;background:radial-gradient(circle,color-mix(in srgb,var(--s) 70%,transparent) 0,color-mix(in srgb,var(--s) 36%,transparent) 58%,transparent 72%)} #mkList .mk-item .mk-jp{display:block;max-width:100%;font-size:clamp(23px,7vw,30px);line-height:1.22;font-weight:900;text-align:center;overflow-wrap:anywhere;color:var(--ink);text-shadow:0 2px 0 color-mix(in srgb,var(--pink2) 22%,transparent)} #mkList .mk-item .mk-read{display:block;max-width:100%;overflow:visible;white-space:normal;text-overflow:clip;font-size:12px;font-weight:800;text-align:center;color:color-mix(in srgb,var(--pink2) 60%,var(--ink))} #mkList .mk-item .mk-mean{order:3;position:relative;z-index:3;flex:none;width:100%;box-sizing:border-box;margin:0;padding:4px 14px 0;min-height:2.7em;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;white-space:normal;text-align:center;font-size:12.5px;line-height:1.35;font-weight:800;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.28)} #mkList .mk-item .mk-item-acts{order:4;position:relative;z-index:3;flex:none;margin:7px 0 0;padding:0;gap:6px;background:transparent;border:0;display:flex;justify-content:center} #mkList .mk-item .mk-act-btn{width:31px;height:31px;border-radius:50%;font-size:13px;border:1.5px solid rgba(255,255,255,.5);background:rgba(255,255,255,.2);color:#fff;box-shadow:0 2px 5px rgba(0,0,0,.14)} #mkList .mk-item .mk-act-del{background:rgba(239,68,68,.42)} #mkList .mk-item .mk-learn{order:5;position:relative;z-index:3;flex:none;display:block;width:calc(100% - 30px);margin:7px 15px 0!important;padding:6px 0!important;border:0!important;border-radius:999px!important;background:#fff!important;color:#243044!important;font-size:12.5px;font-weight:900;text-align:center;box-shadow:0 4px 10px rgba(0,0,0,.18)} #mkList .mk-item:has(.mk-edit-box){grid-column:span 2;align-items:stretch;text-align:left;min-height:0!important;padding:14px 12px 13px!important;transform:none;background-image:none!important;background-color:var(--s)!important} #mkList .mk-item:has(.mk-edit-box)::before,#mkList .mk-item:has(.mk-edit-box)::after{display:none}`;

  /* ===== TAMPILAN FORM EDIT KARTU (judul "Edit Card <kata>", label tiap input, input/select/tombol estetik, card menyesuaikan tinggi isi tanpa ruang kosong di bawah). Hanya berlaku untuk kartu yang sedang diedit (.mk-editing) ===== */
  autoCss.textContent += ` #mkList .mk-item.mk-editing{grid-column:span 2;display:block!important;align-self:start!important;height:auto!important;min-height:0!important;padding:0!important;text-align:left;overflow:hidden;border-radius:26px!important;border:1.5px solid color-mix(in srgb,var(--pink2) 36%,var(--line))!important;background-image:radial-gradient(circle at 100% 0,color-mix(in srgb,var(--pink) 22%,transparent),transparent 46%),linear-gradient(160deg,var(--s) 55%,color-mix(in srgb,var(--purple) 9%,var(--s)))!important;background-size:auto!important;background-color:var(--s)!important;box-shadow:0 14px 28px color-mix(in srgb,var(--pink2) 18%,transparent),0 3px 8px color-mix(in srgb,var(--ink) 8%,transparent)!important} #mkList .mk-item.mk-editing:active{transform:none} #mkList .mk-editing .mk-edit-box{position:relative;display:flex;flex-direction:column;gap:13px;padding:17px 16px 16px;overflow:hidden} #mkList .mk-editing .mk-edit-box::after{content:"編";position:absolute;right:8px;bottom:-14px;font-size:92px;font-weight:900;line-height:1;color:var(--pink2);opacity:.07;pointer-events:none} #mkList .mk-editing .mk-edit-box>*{position:relative;z-index:1} #mkList .mk-editing .mk-ed-head{display:flex;align-items:center;gap:12px} #mkList .mk-editing .mk-ed-ico{flex:none;width:44px;height:44px;border-radius:15px;display:grid;place-items:center;font-size:19px;line-height:1;background:var(--grad);box-shadow:0 8px 16px color-mix(in srgb,var(--pink2) 30%,transparent),inset 0 1px 0 #ffffff55} #mkList .mk-editing .mk-ed-ttl{min-width:0;flex:1} #mkList .mk-editing .mk-ed-ttl small{display:block;font-size:10px;font-weight:900;letter-spacing:.14em;color:var(--purple)} #mkList .mk-editing .mk-ed-ttl b{display:block;margin-top:2px;font-size:17px;font-weight:900;line-height:1.25;color:var(--ink);word-break:break-word} #mkList .mk-editing .mk-ed-ttl b em{font-style:normal;color:var(--pink2)} #mkList .mk-editing .mk-ed-sep{display:flex;align-items:center;gap:10px;color:var(--pink2);font-size:12px;line-height:1} #mkList .mk-editing .mk-ed-sep:before,#mkList .mk-editing .mk-ed-sep:after{content:"";flex:1;height:1.5px;border-radius:2px;background:linear-gradient(90deg,transparent,color-mix(in srgb,var(--pink2) 55%,var(--line)))} #mkList .mk-editing .mk-ed-sep:after{background:linear-gradient(90deg,color-mix(in srgb,var(--pink2) 55%,var(--line)),transparent)} #mkList .mk-editing .mk-ed-field{display:grid;gap:7px;min-width:0} #mkList .mk-editing .mk-ed-lbl{display:flex;align-items:center;gap:8px;margin:0;font-size:11px;font-weight:900;letter-spacing:.07em;color:var(--purple)} #mkList .mk-editing .mk-ed-lbl i{flex:none;width:22px;height:22px;border-radius:8px;display:grid;place-items:center;font-style:normal;font-size:11.5px;font-weight:900;color:var(--pink2);background:color-mix(in srgb,var(--pink) 16%,var(--s));border:1px solid color-mix(in srgb,var(--pink2) 32%,var(--line))} #mkList .mk-editing .mk-ed-field .mk-inp{height:50px;padding:0 15px;border-radius:17px;font-size:14.5px;font-weight:700;color:var(--ink);background:var(--s2);border:1.5px solid color-mix(in srgb,var(--pink2) 24%,var(--line));box-shadow:inset 0 2px 4px color-mix(in srgb,var(--ink) 5%,transparent)} #mkList .mk-editing .mk-ed-field .mk-inp:focus{outline:0;background:var(--s);border-color:var(--pink2);box-shadow:0 0 0 4px color-mix(in srgb,var(--pink) 22%,transparent)} #mkList .mk-editing .mk-ed-field .mk-inp::placeholder{font-weight:500;color:var(--muted)} #mkList .mk-editing .mk-dd-btn{min-height:52px;padding:6px 10px 6px 8px;border-radius:17px;border:1.5px solid color-mix(in srgb,var(--pink2) 36%,var(--line));background:linear-gradient(120deg,var(--s2),color-mix(in srgb,var(--pink) 10%,var(--s)));box-shadow:inset 0 2px 4px color-mix(in srgb,var(--ink) 5%,transparent);transition:transform .12s,box-shadow .18s} #mkList .mk-editing .mk-dd-btn:active{transform:scale(.99);box-shadow:0 0 0 4px color-mix(in srgb,var(--pink) 22%,transparent)} #mkList .mk-editing .mk-dd-txt{font-size:14.5px;font-weight:800} #mkList .mk-editing .mk-dd-chev{width:28px;height:28px;border-radius:50%;display:grid;place-items:center;font-size:11px;color:#fff;background:var(--grad);box-shadow:0 4px 9px color-mix(in srgb,var(--pink2) 28%,transparent)} #mkList .mk-editing .mk-ed-foot{display:grid;grid-template-columns:1fr 1.5fr;gap:10px;margin-top:3px} #mkList .mk-editing .mk-ed-foot button{height:50px;border-radius:17px;font-size:13.5px;font-weight:900;display:flex;align-items:center;justify-content:center;gap:7px;padding:0 10px;white-space:nowrap;transition:transform .12s} #mkList .mk-editing .mk-ed-foot button:active{transform:scale(.97)} #mkList .mk-editing .mk-ed-foot .mk-cancel-btn{background:var(--s2);color:var(--ink);border:1.5px solid var(--line)} #mkList .mk-editing .mk-ed-foot .mk-save-btn{border:0;color:#fff;background:var(--grad);box-shadow:0 10px 20px color-mix(in srgb,var(--pink2) 34%,transparent),inset 0 1px 0 #ffffff55}`;
  /* ===== TINGGI KARTU KONSISTEN: sebelumnya tinggi kartu mengikuti kartu terpanjang di barisnya (berubah saat filter tag / pencarian). Sekarang semua kartu koleksi tingginya dikunci sama. Kartu yang sedang diedit tetap auto. ===== */
  autoCss.textContent += ` #mkList .mk-item{height:300px!important;min-height:300px!important;align-self:start!important} #mkList .mk-item.mk-editing{height:auto!important;min-height:0!important}`;
  /* ===== SEARCH: sembunyikan tombol clear bawaan browser (x biru) supaya hanya ada satu tombol close (#mkSearchClr) ===== */
  autoCss.textContent += ` #mkSearch::-webkit-search-cancel-button,#mkSearch::-webkit-search-decoration,#mkSearch::-webkit-search-results-button,#mkSearch::-webkit-search-results-decoration{-webkit-appearance:none;appearance:none;display:none}#mkSearch::-ms-clear{display:none}`;
  document.head.appendChild(autoCss);

  function dmPanel(cls, icon, label, bodyHtml) {
    return (
      '<section class="mk-dm-panel ' +
      cls +
      '"><div class="mk-dm-lbl"><span class="mk-dm-dia">◆</span><span class="mk-dm-lico">' +
      icon +
      "</span><span>" +
      label +
      "</span></div>" +
      bodyHtml +
      "</section>"
    );
  }

  function ensureDetailModal() {
    let modal = $("mkDetailModal");
    if (modal) return modal;

    modal = document.createElement("div");
    modal.id = "mkDetailModal";
    modal.className = "modal-shade mk-dm-shade";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-label", "Detail kotoba");
    modal.style.zIndex = "10006";

    modal.innerHTML =
      '<div class="mk-dm-wrap">' +
      '<div class="mk-dm-frame"></div>' +
      '<div class="mk-dm-card" id="mkDmCard"></div>' +
      '<button type="button" class="mk-dm-x" id="mkDmClose" aria-label="Tutup" title="Tutup">✕</button>' +
      "</div>";

    document.body.appendChild(modal);

    $("mkDmClose").onclick = closeDetailModal;
    modal.onclick = (e) => {
      if (e.target === modal) closeDetailModal();
    };
    $("mkDmCard").onclick = (e) => {
      const s = e.target.closest("[data-mk-dm-say]");
      if (s) speakWord(s.getAttribute("data-mk-dm-say") || "");
    };
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal.classList.contains("open")) {
        closeDetailModal();
      }
    });

    return modal;
  }

  function closeDetailModal() {
    try {
      speechSynthesis.cancel();
    } catch (_) {}
    detailItemId = null;
    const modal = $("mkDetailModal");
    if (modal) modal.classList.remove("open");
  }

  // ===== SHEET PILIH TAG (select kustom, dipakai saat edit kartu) =====
  function ensureTagSheet() {
    let modal = $("mkTagSheet");
    if (modal) return modal;

    modal = document.createElement("div");
    modal.id = "mkTagSheet";
    modal.className = "modal-shade";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.style.zIndex = "10008";

    modal.innerHTML =
      '<div class="modal-card mk-sheet-card">' +
      '<div class="mk-sheet-grab"></div>' +
      '<div class="mk-sheet-head">' +
      "<div>" +
      '<div class="mk-sheet-badge" id="mkSheetTitle">🏷️ PILIH TAG · タグ</div>' +
      '<div class="mk-sheet-sub" id="mkSheetSub">Pilih tag yang sudah ada atau buat tag barumu sendiri</div>' +
      "</div>" +
      '<button type="button" class="mk-sheet-x" id="mkTagSheetClose" title="Tutup">✕</button>' +
      "</div>" +
      '<div id="hxTagAdd"></div>' +
      '<div class="mk-sheet-list" id="mkTagSheetList"></div>' +
      '<div class="mk-sheet-new" id="mkSheetNew">' +
      '<div class="mk-sheet-newlbl">✨ Buat tag baru</div>' +
      '<div class="mk-tag-row">' +
      '<button type="button" class="mk-tag-ico-btn" id="mkSheetIconBtn" title="Pilih ikon tag">🏷️</button>' +
      '<input type="text" id="mkSheetNewName" class="mk-inp mk-tag-inp" maxlength="24" autocomplete="off" placeholder="Tulis nama tag…">' +
      '<button type="button" class="mk-sheet-use" id="mkSheetNewUse">Pakai</button>' +
      "</div>" +
      '<div class="mk-icon-pal" id="mkSheetPal" style="display:none;"></div>' +
      "</div>" +
      "</div>";

    document.body.appendChild(modal);

    $("mkTagSheetClose").onclick = closeTagSheet;
    modal.onclick = (e) => {
      if (e.target === modal) closeTagSheet();
    };

    $("mkTagSheetList").onclick = (e) => {
      const del = e.target.closest("[data-mk-tagdel]");
      if (del) {
        openTagDelModal({
          key: del.getAttribute("data-mk-tagdel") || "",
          name: del.getAttribute("data-name") || "",
          icon: del.getAttribute("data-icon") || DEFAULT_TAG_ICON,
          count: parseInt(del.getAttribute("data-count") || "0", 10) || 0,
        });
        return;
      }
      const b = e.target.closest("[data-mk-opt]");
      if (!b || !sheetCb) return;
      const pick = {
        name: b.getAttribute("data-name") || "",
        icon: b.getAttribute("data-icon") || DEFAULT_TAG_ICON,
      };
      const cb = sheetCb;
      closeTagSheet();
      if (cb) cb(pick);
    };

    const applySheetIcon = (ic) => {
      if (!ic) return;
      sheetNewIcon = ic;
      sheetNewTouched = true;
      const btn = $("mkSheetIconBtn");
      if (btn) btn.textContent = ic;
      const pal = $("mkSheetPal");
      if (pal) pal.style.display = "none";
    };

    $("mkSheetIconBtn").onclick = () => {
      const pal = $("mkSheetPal");
      if (!pal) return;
      if (pal.style.display === "none") {
        pal.innerHTML = iconPaletteHtml(sheetNewIcon);
        pal.style.display = "block";
      } else {
        pal.style.display = "none";
      }
    };

    $("mkSheetPal").onclick = (e) => {
      const pick = e.target.closest("[data-mk-pick-ico]");
      if (pick) {
        applySheetIcon(pick.getAttribute("data-mk-pick-ico"));
        return;
      }
      const use = e.target.closest("[data-mk-pal-use]");
      if (use) {
        const inp = $("mkSheetPal").querySelector("[data-mk-pal-custom]");
        const g = firstGlyph(inp ? inp.value : "");
        if (g) applySheetIcon(g);
      }
    };

    $("mkSheetPal").onkeydown = (e) => {
      if (e.key === "Enter" && e.target.hasAttribute("data-mk-pal-custom")) {
        e.preventDefault();
        const g = firstGlyph(e.target.value);
        if (g) applySheetIcon(g);
      }
    };

    const applyNewTag = () => {
      const nameInp = $("mkSheetNewName");
      const name = cleanTagName(nameInp ? nameInp.value : "");
      if (!name) {
        showToastTooltip("⚠️ Tulis nama tag dulu ya.", false);
        return;
      }
      let icon = sheetNewIcon;
      if (!sheetNewTouched) {
        const hit = getTagOptions().find((o) => o.key === tagKey(name));
        if (hit) icon = hit.icon;
      }
      const cb = sheetCb;
      closeTagSheet();
      if (cb) cb({ name, icon });
    };

    $("mkSheetNewUse").onclick = applyNewTag;
    $("mkSheetNewName").onkeydown = (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        applyNewTag();
      }
    };

    return modal;
  }

  function renderTagAdd(value) {
    const box = $("hxTagAdd");
    if (!box) return;
    if (sheetCb) {
      box.innerHTML = "";
      return;
    }
    const name = value !== undefined ? value : editTag ? editTag.name : "";
    const icons = Array.from(
      new Set(["🏷️", "❓", "📢", "💬"].concat(ICON_CHOICES))
    );
    const scroll = box.querySelector(".hx-icons")
      ? box.querySelector(".hx-icons").scrollTop
      : 0;
    box.innerHTML = `<div class="hx-add"><b>${ editTag ? "✏️ Edit Tag" : "✨ Tambah Tag Baru" }</b><div class="hx-add-row"><span>${addIcon}</span><input id="hxTagName" maxlength="24" autocomplete="off" placeholder="Nama tag…" value="${esc( name )}"></div><div class="hx-icons">${icons .map( (i) => `<button type="button" data-tg="icon" data-icon="${i}" class="${ i === addIcon ? "on" : "" }">${i}</button>` ) .join( "" )}</div><div class="hx-emo"><input id="hxEmoji" autocomplete="off" placeholder="Atau ketik emoji sendiri…"><button type="button" class="hx-btn pri" data-tg="emoji">Pakai</button></div><div class="hx-bar">${ editTag ? '<button type="button" class="hx-btn" data-tg="cancel">✕ Batal</button>' : "" }<button type="button" class="hx-btn pri" data-tg="save">${ editTag ? "💾 Simpan Perubahan" : "➕ Tambah Tag" }</button></div></div><div class="hx-sep"><span>✿ Daftar Tag</span></div>`;
    box.querySelector(".hx-icons").scrollTop = scroll;
  }

  async function saveTagForm() {
    const name = cleanTagName($("hxTagName").value),
      old = editTag;
    if (!name) return showToastTooltip("⚠️ Nama tag wajib diisi.", false);
    const key = tagKey(name),
      oldKey = old ? tagKey(old.name) : "";
    if (key !== oldKey && getTagOptions().some((t) => t.key === key))
      return showToastTooltip("⚠️ Tag itu sudah ada.", false);
    if (old) {
      saveCustomTags(getCustomTags().filter((t) => tagKey(t.name) !== oldKey));
      if (key !== oldKey) {
        const hidden = getHiddenTags();
        hidden.add(oldKey);
        saveHiddenTags(hidden);
      }
    }
    addCustomTag(name, addIcon);
    if (old && itemsCache.some((it) => tagKey(getItemTagName(it)) === oldKey))
      await persistList(
        itemsCache.map((it) =>
          tagKey(getItemTagName(it)) === oldKey
            ? Object.assign({}, it, {
                source: name,
                sourceIcon: addIcon,
                updatedAt: Date.now(),
              })
            : it
        )
      );
    else renderListOnly();
    editTag = null;
    addIcon = "🏷️";
    renderTagAdd();
    renderTagSheetList();
    showToastTooltip(old ? "✅ Tag diperbarui" : "✅ Tag ditambahkan", true);
  }

  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-tg]");
    if (!b) return;
    const act = b.getAttribute("data-tg");
    if (act === "save") return saveTagForm();
    const typed = $("hxTagName") ? $("hxTagName").value : "";
    if (act === "icon") {
      addIcon = b.getAttribute("data-icon");
      return renderTagAdd(typed);
    }
    if (act === "emoji") {
      const raw = $("hxEmoji").value.trim();
      if (!raw) return;
      addIcon =
        window.Intl && Intl.Segmenter
          ? Array.from(new Intl.Segmenter().segment(raw))[0].segment
          : Array.from(raw)[0];
      return renderTagAdd(typed);
    }
    editTag = act === "edit" ? { name: b.getAttribute("data-name") } : null;
    addIcon = act === "edit" ? b.getAttribute("data-icon") : "🏷️";
    renderTagAdd();
    if (editTag) $("hxTagAdd").scrollIntoView({ block: "nearest" });
  });

  function renderTagSheetList() {
    const list = $("mkTagSheetList");
    if (!list) return;
    const cur = sheetCur;
    const ck = cur ? tagKey(cur.name) : "";

    let opts = getTagOptions().map((o) =>
      cur && o.key === ck
        ? Object.assign({}, o, { name: cur.name, icon: cur.icon })
        : o
    );
    if (cur && !opts.some((o) => o.key === ck)) {
      opts.unshift({ key: ck, name: cur.name, icon: cur.icon, count: 0 });
    }

    list.classList.toggle("mk-manage", !sheetCb);
    list.innerHTML = opts
      .map(
        (o) =>
          '<div class="mk-sheet-row">' +
          '<button type="button" class="mk-sheet-opt' +
          (o.key === ck ? " on" : "") +
          '" data-mk-opt="1" data-name="' +
          esc(o.name) +
          '" data-icon="' +
          esc(o.icon) +
          '">' +
          '<span class="mk-hanko">' +
          esc(o.icon) +
          "</span>" +
          '<span class="mk-sheet-opt-body">' +
          '<span class="mk-sheet-opt-name">' +
          esc(o.name) +
          "</span>" +
          '<span class="mk-sheet-opt-sub">' +
          (o.count ? o.count + " kata" : "Belum dipakai") +
          "</span>" +
          "</span>" +
          '<span class="mk-radio"></span>' +
          "</button>" +
          (sheetCb || o.key === "lainnya"
            ? ""
            : '<button type="button" class="hx-edit" data-tg="edit" data-name="' +
              esc(o.name) +
              '" data-icon="' +
              esc(o.icon) +
              '" aria-label="Edit tag">✏️</button>') +
          (sheetCb || (o.key === "lainnya" && !o.count)
            ? ""
            : '<button type="button" class="mk-sheet-del" data-mk-tagdel="' +
              esc(o.key) +
              '" data-name="' +
              esc(o.name) +
              '" data-icon="' +
              esc(o.icon) +
              '" data-count="' +
              o.count +
              '" title="Hapus tag">🗑️</button>') +
          "</div>"
      )
      .join("");
  }

  // cur = tag terpilih saat ini; cb = callback pilih tag. Tanpa cb, sheet dibuka dalam mode "Kelola Tag".
  function openTagSheet(cur, cb) {
    const modal = ensureTagSheet();
    sheetCb = cb || null;
    sheetNewIcon = DEFAULT_TAG_ICON;
    sheetNewTouched = false;

    sheetCur = cb
      ? {
          name: cleanTagName(cur && cur.name) || "Lainnya",
          icon: (cur && cur.icon) || DEFAULT_TAG_ICON,
        }
      : null;

    const manage = !cb;
    const title = $("mkSheetTitle");
    const sub = $("mkSheetSub");
    const newBox = $("mkSheetNew");
    if (title)
      title.textContent = manage
        ? "⚙️ KELOLA TAG · タグ管理"
        : "🏷️ PILIH TAG · タグ";
    if (sub)
      sub.textContent = manage
        ? 'Tap ✏️ untuk ubah, 🗑️ untuk hapus. Kotoba di tag itu dipindah ke "Lainnya", tidak ikut terhapus.'
        : "Ketuk tag tujuan. Tambah atau hapus tag lewat Kelola Tag.";
    if (newBox) newBox.style.display = "none";
    editTag = null;
    addIcon = "🏷️";
    renderTagAdd();

    renderTagSheetList();

    const nameInp = $("mkSheetNewName");
    if (nameInp) nameInp.value = "";
    const iconBtn = $("mkSheetIconBtn");
    if (iconBtn) iconBtn.textContent = sheetNewIcon;
    const pal = $("mkSheetPal");
    if (pal) {
      pal.style.display = "none";
      pal.innerHTML = "";
    }

    modal.classList.add("open");
    const list = $("mkTagSheetList");
    if (list) list.scrollTop = 0;
  }

  function closeTagSheet() {
    const modal = $("mkTagSheet");
    if (modal) modal.classList.remove("open");
    sheetCb = null;
    sheetCur = null;
  }

  // ===== HAPUS TAG =====
  function snapshotEditFields() {
    const first = document.querySelector('#mkList [data-f="jp"]');
    const card = first ? first.closest(".mk-item") : null;
    if (!card) return null;
    const g = (f) => {
      const el = card.querySelector('[data-f="' + f + '"]');
      return el ? el.value : "";
    };
    return {
      jp: g("jp"),
      reading: g("reading"),
      source: g("source"),
      sourceIcon: g("sourceIcon"),
      idMean: g("idMean"),
      note: g("note"),
      example: g("example"),
      mnemonic: g("mnemonic"),
    };
  }

  function restoreEditFields(snap, deletedKey) {
    if (!snap) return;
    const first = document.querySelector('#mkList [data-f="jp"]');
    const card = first ? first.closest(".mk-item") : null;
    if (!card) return;
    const setV = (f, v) => {
      const el = card.querySelector('[data-f="' + f + '"]');
      if (el) el.value = v;
    };
    ["jp", "reading", "idMean", "note", "example", "mnemonic"].forEach((f) =>
      setV(f, snap[f])
    );
    let src = snap.source;
    let ic = snap.sourceIcon;
    if (tagKey(src) === deletedKey) {
      src = "Lainnya";
      ic = LEGACY_ICONS["lainnya"];
    }
    setV("source", src);
    setV("sourceIcon", ic);
    const dIc = card.querySelector(".mk-dd-ico");
    const dTx = card.querySelector(".mk-dd-txt");
    if (dIc) dIc.textContent = ic;
    if (dTx) dTx.textContent = src;
  }

  function ensureTagDelModal() {
    let modal = $("mkTagDelModal");
    if (modal) return modal;

    modal = document.createElement("div");
    modal.id = "mkTagDelModal";
    modal.className = "modal-shade";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.style.zIndex = "10009";

    modal.innerHTML =
      '<div class="modal-card mk-del-card">' +
      '<div class="mk-del-badge">🏷️ HAPUS TAG</div>' +
      '<div class="modal-flower" id="mkTagDelIcon">🏷️</div>' +
      "<h3>Hapus tag ini?</h3>" +
      '<p id="mkTagDelPreview"></p>' +
      '<div class="modal-actions">' +
      '<button type="button" class="modal-stay" id="mkTagDelCancel">Batal</button>' +
      '<button type="button" class="mk-del-confirm" id="mkTagDelConfirm">🗑️ Ya, Hapus Tag</button>' +
      "</div>" +
      "</div>";

    document.body.appendChild(modal);

    $("mkTagDelCancel").onclick = closeTagDelModal;
    modal.onclick = (e) => {
      if (e.target === modal) closeTagDelModal();
    };
    $("mkTagDelConfirm").onclick = async () => {
      const info = pendingTagDel;
      pendingTagDel = null;
      closeTagDelModal();
      if (info) await performTagDelete(info);
    };

    return modal;
  }

  function openTagDelModal(info) {
    if (!info || !info.key) return;
    pendingTagDel = info;
    const modal = ensureTagDelModal();
    const ico = $("mkTagDelIcon");
    const prev = $("mkTagDelPreview");
    if (ico) ico.textContent = info.icon || DEFAULT_TAG_ICON;
    if (prev) {
      prev.innerHTML =
        "Tag <b>" +
        esc(info.name) +
        "</b> akan dihapus.<br>" +
        (info.count
          ? '<span style="font-size:11.5px;opacity:.85;">' +
            info.count +
            " kotoba di tag ini akan dipindah ke tag <b>Lainnya</b>. Kotobanya tidak ikut terhapus.</span>"
          : '<span style="font-size:11.5px;opacity:.85;">Tag ini belum dipakai oleh kotoba mana pun.</span>');
    }
    if (info.key === "lainnya" && prev)
      prev.innerHTML =
        "<b>" +
        info.count +
        " kotoba</b> di tag <b>Lainnya</b> akan <b>dihapus permanen</b> dari koleksimu.";
    modal.classList.add("open");
  }

  function closeTagDelModal() {
    const modal = $("mkTagDelModal");
    if (modal) modal.classList.remove("open");
  }

  async function performTagDelete(info) {
    const key = info.key;
    saveCustomTags(getCustomTags().filter((t) => tagKey(t.name) !== key));
    const snap = snapshotEditFields();

    if (key === "lainnya") {
      const gone = itemsCache.filter(
        (it) => tagKey(getItemTagName(it)) === key
      );
      const gifts = {},
        dismissed = getDismissedGiftIds();
      gone.forEach((it) => {
        if (!it.isGifted && String(it.id).indexOf("gift_") !== 0) return;
        const g = it.giftId || String(it.id).replace(/^gift_/, "");
        dismissed.add(g);
        gifts[g] = null;
      });
      saveDismissedGiftIds(dismissed);
      await persistList(itemsCache.filter((it) => !gone.includes(it)));
      if (Object.keys(gifts).length)
        await fbPathRequest(
          "kotobaGifts/" + encodeURIComponent(getUserKey()),
          "PATCH",
          gifts
        ).catch(() => {});
      renderTagSheetList();
      showToastTooltip(`🗑️ ${gone.length} kotoba dihapus`, true);
      return;
    }

    // Tag bawaan yang dihapus disembunyikan supaya tidak muncul lagi sebagai pilihan cepat
    if (DEFAULT_TAGS.some((t) => tagKey(t.name) === key)) {
      const hidden = getHiddenTags();
      hidden.add(key);
      saveHiddenTags(hidden);
    }

    let moved = 0;
    const next = itemsCache.map((it) => {
      if (tagKey(getItemTagName(it)) === key) {
        moved++;
        return Object.assign({}, it, {
          source: "Lainnya",
          sourceIcon: LEGACY_ICONS["lainnya"],
          updatedAt: Date.now(),
        });
      }
      return it;
    });

    if (moved) await persistList(next);
    else renderListOnly();

    restoreEditFields(snap, key);

    if (sheetCur && tagKey(sheetCur.name) === key) {
      sheetCur = { name: "Lainnya", icon: LEGACY_ICONS["lainnya"] };
    }
    renderTagSheetList();

    showToastTooltip(
      moved
        ? '🗑️ Tag "' +
            info.name +
            '" dihapus. ' +
            moved +
            " kotoba dipindah ke Lainnya."
        : '🗑️ Tag "' + info.name + '" dihapus.',
      true
    );
  }

  function showToastTooltip(msg, isSuccess) {
    ensureTooltipEl();
    const tip = $("mkSpotTooltip");
    if (!tip) return;
    tip.textContent = msg;
    tip.classList.toggle("ok", !!isSuccess);
    tip.classList.add("show");
    if (tooltipTimer) clearTimeout(tooltipTimer);
    tooltipTimer = setTimeout(() => {
      tip.classList.remove("show");
      tip.classList.remove("ok");
    }, 3200);
  }

  function ensureStyles() {
    if ($("mkCustomStyle")) return;
    const st = document.createElement("style");
    st.id = "mkCustomStyle";
    st.textContent =
      ".mk-header-box{position:relative;overflow:hidden;margin:8px 0 14px;padding:15px 16px;border-radius:26px;background:linear-gradient(135deg,color-mix(in srgb,var(--pink) 16%,var(--s)),color-mix(in srgb,var(--purple) 14%,var(--s)));border:1.5px solid color-mix(in srgb,var(--pink) 30%,var(--line));box-shadow:var(--shadow);}" +
      '.mk-header-box:before{content:"✿ 咲";position:absolute;right:14px;top:10px;font-size:13px;font-weight:900;color:var(--pink2);opacity:.55;pointer-events:none;}' +
      ".mk-title{margin:0;font-size:22px;font-weight:900;color:var(--ink);line-height:1.2;display:flex;align-items:center;gap:8px;}" +
      ".mk-jp-pill{font-size:10px;font-weight:900;letter-spacing:.08em;padding:3px 9px;border-radius:999px;background:var(--grad);color:#fff;}" +
      ".mk-sub{margin:4px 0 11px;font-size:12px;font-weight:700;color:var(--muted);}" +
      ".mk-stats-strip{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;}" +
      ".mk-stat-pills{display:flex;align-items:center;gap:6px;flex-wrap:wrap;}" +
      ".mk-stat-pill{font-size:11px;font-weight:800;padding:5px 10px;border-radius:999px;background:var(--s);color:var(--ink);border:1px solid var(--line);}" +
      ".mk-quiz-btn{padding:6px 12px;border-radius:999px;border:0;background:var(--grad);color:#fff;font-size:11.5px;font-weight:900;box-shadow:0 5px 12px color-mix(in srgb,var(--pink2) 28%,transparent);}" +
      /* Makeover "PROFIL SAYA" di dalam #profileModal */
      ".ps-title-badge{background:var(--grad)!important;color:#fff!important;border:0!important;letter-spacing:.06em!important;padding:5px 12px!important;}" +
      ".ps-tabs{display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:5px;margin:8px 0 12px;border-radius:18px;background:var(--s2);border:1.5px solid var(--line);}" +
      ".ps-tab-btn{padding:9px 10px;border-radius:13px;background:transparent;color:var(--muted);font-size:12px;font-weight:900;transition:all .18s;}" +
      ".ps-tab-btn.active{background:var(--grad);color:#fff;box-shadow:0 6px 14px color-mix(in srgb,var(--pink2) 28%,transparent);}" +
      /* Hero Karakter & Info Akun Dibungkus Frame Estetik */
      ".ps-hero-card{position:relative;overflow:hidden;padding:18px 14px 14px;margin:6px 0 12px;border-radius:26px;background:radial-gradient(circle at 88% 10%,color-mix(in srgb,var(--pink) 26%,transparent),transparent 52%),radial-gradient(circle at 10% 92%,color-mix(in srgb,var(--purple) 20%,transparent),transparent 55%),linear-gradient(150deg,color-mix(in srgb,var(--purple) 14%,var(--s)),var(--s));border:1.5px solid color-mix(in srgb,var(--pink) 36%,var(--line));box-shadow:var(--shadow);text-align:center;}" +
      '.ps-hero-card:before{content:"✿";position:absolute;left:14px;top:10px;font-size:16px;color:var(--pink2);opacity:.45;pointer-events:none;}' +
      '.ps-hero-card:after{content:"花";position:absolute;right:12px;bottom:-12px;font-size:70px;font-weight:900;color:var(--pink2);opacity:.07;pointer-events:none;line-height:1;}' +
      ".ps-hero-card .pin-avatar{position:relative;width:80px!important;height:80px!important;margin:0 auto 10px!important;border-radius:26px!important;background:linear-gradient(135deg,color-mix(in srgb,var(--pink) 28%,var(--s)),color-mix(in srgb,var(--purple) 26%,var(--s)))!important;border:2.5px solid color-mix(in srgb,var(--pink) 55%,#fff)!important;box-shadow:0 0 0 5px color-mix(in srgb,var(--pink) 14%,transparent),0 12px 24px color-mix(in srgb,var(--pink2) 24%,transparent)!important;display:grid!important;place-items:center!important;}" +
      ".ps-hero-pills{display:flex;justify-content:center;gap:6px;flex-wrap:wrap;margin-top:10px;position:relative;z-index:1;}" +
      ".ps-hero-pill{font-size:10.5px;font-weight:800;padding:4px 10px;border-radius:999px;background:var(--s);color:var(--ink);border:1px solid var(--line);}" +
      /* Ringkasan & Kotoba: SATU kartu terpadu, bagian dipisah garis tipis (bukan kotak-kotak terpisah) */
      ".ps-hub-card{margin:8px 0 12px;padding:0;border-radius:26px;overflow:hidden;background:linear-gradient(165deg,var(--s) 55%,color-mix(in srgb,var(--pink) 9%,var(--s)));border:1.5px solid color-mix(in srgb,var(--pink) 30%,var(--line));box-shadow:var(--shadow);display:block;}" +
      ".ps-hub-card .set-session-card{margin:0!important;border:0!important;border-radius:0!important;box-shadow:none!important;padding:13px 14px!important;background:linear-gradient(120deg,color-mix(in srgb,var(--pink) 13%,var(--s)),color-mix(in srgb,var(--purple) 11%,var(--s)))!important;}" +
      ".ps-hub-card #mkSettingsCard{border-top:1px solid var(--line)!important;background:transparent!important;}" +
      ".ps-hub-card .set-session-card .sbtn{padding:7px 12px;font-size:11.5px;white-space:nowrap;flex-shrink:0;}" +
      ".ps-hub-card .set-session-info{min-width:0;flex:1;}" +
      ".ps-hub-top{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:13px 14px;background:linear-gradient(120deg,color-mix(in srgb,var(--pink) 13%,var(--s)),color-mix(in srgb,var(--purple) 11%,var(--s)));}" +
      ".ps-hub-top button{padding:7px 12px!important;font-size:11.5px!important;flex-shrink:0;white-space:nowrap;}" +
      ".ps-hub-user{display:flex;align-items:center;gap:10px;min-width:0;}" +
      ".ps-hub-name{font-size:14px;font-weight:900;color:var(--ink);line-height:1.2;}" +
      ".ps-hub-st{font-size:11px;font-weight:700;color:var(--good);margin-top:2px;display:flex;align-items:center;gap:5px;}" +
      ".ps-hub-kotoba-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:13px 14px;border-top:1px solid var(--line);}" +
      ".ps-hub-kotoba-row > div:first-child{min-width:0;flex:1;}" +
      ".ps-hub-kotoba-row button{flex-shrink:0;white-space:nowrap;}" +
      ".ps-hub-k-title{font-size:13.5px;font-weight:900;color:var(--ink);}" +
      ".ps-hub-k-sub{font-size:11.5px;font-weight:700;color:var(--muted);margin-top:2px;}" +
      ".ps-hub-gift-box{padding:12px 14px 14px;border-top:1px dashed color-mix(in srgb,var(--pink) 40%,var(--line));background:color-mix(in srgb,var(--pink) 8%,var(--s));display:grid;gap:6px;}" +
      ".ps-hub-gift-hd{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12px;font-weight:900;color:var(--ink);}" +
      ".ps-hub-gift-pill{font-size:10px;font-weight:900;padding:2px 8px;border-radius:999px;background:var(--grad);color:#fff;}" +
      ".ps-hub-gift-item{font-size:11.5px;font-weight:700;color:var(--ink);padding:6px 0;border-bottom:1px dashed var(--line);line-height:1.4;}" +
      ".ps-hub-gift-acts{display:flex;gap:7px;margin-top:4px;}" +
      ".ps-hub-gift-acts button{flex:1;min-width:0;white-space:nowrap;}" +
      /* Pilihan Ikon Karakter (strip geser, kartu per karakter) & Form Grid 2-2-1 */
      ".ps-edit-wrap{display:grid;gap:12px;}" +
      ".ps-av-strip{padding:9px 9px 12px!important;margin:0!important;border-radius:20px;background:var(--s2);border:1.5px solid var(--line);}" +
      ".ps-2col-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 9px;align-items:start;}" +
      ".ps-field{display:grid;gap:5px;min-width:0;align-content:start;}" +
      ".ps-field .field-lbl{margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}" +
      ".ps-field .ainput{margin-bottom:0;min-width:0;width:100%;}" +
      ".ps-form-hint{grid-column:1 / -1;font-size:10.5px;font-weight:700;color:var(--muted);line-height:1.45;padding:8px 11px;border-radius:13px;background:var(--s2);border:1px dashed var(--line);}" +
      ".ps-full-row{grid-column:1 / -1;}" +
      ".ps-panel-hidden{display:none!important;}" +
      /* Card Spotlight Review Acak + Toast Tooltip */
      ".mk-spot-card{position:relative;margin-bottom:14px;padding:15px 16px;border-radius:26px;background:linear-gradient(145deg,color-mix(in srgb,var(--purple) 13%,var(--s)),var(--s));border:1.5px dashed color-mix(in srgb,var(--purple) 45%,var(--line));box-shadow:var(--shadow);}" +
      ".mk-spot-top{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;font-size:11px;font-weight:900;color:var(--purple);}" +
      ".mk-spot-jp{font-size:23px;font-weight:900;color:var(--ink);line-height:1.35;}" +
      ".mk-spot-ans{margin-top:8px;padding:10px 12px;border-radius:16px;background:var(--s2);border:1px solid var(--line);font-size:13px;font-weight:700;color:var(--ink);line-height:1.45;}" +
      ".mk-spot-acts{position:relative;display:flex;gap:7px;flex-wrap:wrap;align-items:center;margin-top:11px;}" +
      ".mk-spot-btn{padding:8px 12px;border-radius:13px;font-size:12px;font-weight:800;background:var(--s);color:var(--ink);border:1.5px solid var(--line);}" +
      ".mk-spot-btn.pri{background:var(--grad);color:#fff;border:0;box-shadow:0 6px 14px color-mix(in srgb,var(--pink2) 26%,transparent);}" +
      ".mk-spot-tip{position:fixed;left:50%;bottom:84px;transform:translate(-50%,8px);z-index:10010;max-width:min(90vw,370px);padding:10px 15px;border-radius:17px;background:linear-gradient(135deg,#2b1c36,#47244c);color:#fff;border:1.5px solid color-mix(in srgb,var(--pink) 55%,#fff);box-shadow:0 12px 28px rgba(24,10,36,.28);font-size:12px;font-weight:800;line-height:1.4;text-align:center;opacity:0;pointer-events:none;transition:opacity .2s,transform .2s;}" +
      ".mk-spot-tip.ok{background:linear-gradient(135deg,#23352f,#2d5446);border-color:color-mix(in srgb,#7ee0b6 65%,#fff);}" +
      ".mk-spot-tip.show{opacity:1;transform:translate(-50%,0);}" +
      /* Card Catat Kotoba Baru + Pratinjau Besar */
      ".mk-form-card{position:relative;overflow:hidden;background:radial-gradient(circle at 96% 10%,color-mix(in srgb,var(--pink) 18%,transparent),transparent 48%),linear-gradient(155deg,var(--s) 45%,color-mix(in srgb,var(--purple) 9%,var(--s)));border:1.5px solid color-mix(in srgb,var(--pink) 34%,var(--line));border-radius:28px;padding:16px;box-shadow:var(--shadow);margin-bottom:14px;}" +
      '.mk-form-card:after{content:"語";position:absolute;right:12px;bottom:-10px;font-size:74px;font-weight:900;color:var(--pink2);opacity:.08;pointer-events:none;line-height:1;}' +
      ".mk-form-top{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:11px;position:relative;z-index:1;}" +
      ".mk-form-title{font-size:14px;font-weight:900;color:var(--purple);display:flex;align-items:center;gap:6px;}" +
      ".mk-kawaii-tag{font-size:10px;font-weight:800;padding:3px 9px;border-radius:999px;background:var(--s2);color:var(--pink2);border:1px solid var(--line);}" +
      /* Card Pratinjau Kotoba Lebih Besar */
      ".mk-prev-card{position:relative;z-index:1;margin-bottom:12px;padding:14px 15px;border-radius:22px;background:linear-gradient(135deg,color-mix(in srgb,var(--pink) 14%,var(--s)),color-mix(in srgb,var(--purple) 12%,var(--s)));border:1.5px solid color-mix(in srgb,var(--pink) 36%,var(--line));box-shadow:inset 0 1px 0 color-mix(in srgb,#fff 55%,transparent),0 8px 18px color-mix(in srgb,var(--pink2) 12%,transparent);}" +
      ".mk-prev-top{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px;}" +
      ".mk-prev-lbl{font-size:10px;font-weight:900;letter-spacing:.07em;text-transform:uppercase;color:var(--pink2);}" +
      ".mk-prev-badges{display:flex;align-items:center;gap:6px;flex-wrap:wrap;}" +
      ".mk-prev-badge{font-size:11px;font-weight:800;padding:3px 9px;border-radius:999px;background:var(--s);color:var(--purple);border:1px solid var(--line);}" +
      ".mk-prev-body{display:flex;align-items:center;justify-content:space-between;gap:10px;}" +
      ".mk-prev-jp{font-size:24px;font-weight:900;color:var(--ink);line-height:1.3;word-break:break-word;}" +
      ".mk-prev-say{width:38px;height:38px;border-radius:13px;background:var(--s);color:var(--ink);border:1.5px solid var(--line);font-size:15px;display:grid;place-items:center;flex-shrink:0;}" +
      ".mk-prev-mean{margin-top:6px;font-size:14px;font-weight:800;color:var(--purple);line-height:1.35;}" +
      ".mk-prev-note{margin-top:8px;padding:8px 11px;border-radius:13px;background:color-mix(in srgb,var(--s) 82%,var(--s2));border:1px dashed color-mix(in srgb,var(--pink) 35%,var(--line));font-size:12px;color:var(--muted);line-height:1.45;}" +
      ".mk-grid{display:grid;gap:9px;position:relative;z-index:1;}" +
      ".mk-row-2{display:grid;grid-template-columns:1fr 1fr;gap:9px;}" +
      "@media(max-width:440px){.mk-row-2{grid-template-columns:1fr;}}" +
      ".mk-inp,.mk-sel,.mk-ta{width:100%;padding:11px 13px;border-radius:16px;border:1.5px solid var(--line);background:var(--s);color:var(--ink);font:inherit;font-size:13.5px;font-weight:600;transition:border-color .18s,box-shadow .18s;}" +
      ".mk-ta{min-height:78px;resize:vertical;line-height:1.45;}" +
      ".mk-inp:focus,.mk-sel:focus,.mk-ta:focus{outline:0;border-color:var(--pink);box-shadow:0 0 0 4px color-mix(in srgb,var(--pink) 18%,transparent);}" +
      ".mk-inp::placeholder,.mk-ta::placeholder{color:var(--muted);font-weight:500;font-size:12.5px;}" +
      ".mk-submit{width:100%;margin-top:3px;padding:13px 16px;border-radius:18px;border:0;background:var(--grad);color:#fff;font-size:14px;font-weight:900;box-shadow:0 8px 18px color-mix(in srgb,var(--pink2) 34%,transparent);}" +
      /* Card pembungkus Search & Filter */
      ".mk-toolbar-card{background:var(--s);border:1.5px solid var(--line);border-radius:24px;padding:13px;box-shadow:var(--shadow);margin-bottom:12px;display:grid;gap:10px;}" +
      ".mk-search-wrap{position:relative;display:flex;align-items:center;}" +
      ".mk-search-inp{width:100%;padding:11px 36px 11px 14px;border-radius:16px;border:1.5px solid var(--line);background:var(--s2);color:var(--ink);font:inherit;font-size:13.5px;font-weight:600;}" +
      ".mk-search-inp:focus{outline:0;border-color:var(--pink);background:var(--s);}" +
      ".mk-search-clr{position:absolute;right:8px;width:26px;height:26px;border-radius:999px;background:var(--s);border:1px solid var(--line);color:var(--muted);font-size:11px;font-weight:900;display:grid;place-items:center;}" +
      ".mk-filter-bar{display:flex;gap:7px;overflow-x:auto;padding:2px 2px 4px;scrollbar-width:none;}" +
      ".mk-filter-bar::-webkit-scrollbar{display:none;}" +
      ".mk-chip{flex:none;display:inline-flex;align-items:center;gap:6px;padding:6px 11px 6px 7px;border-radius:999px;border:1.5px solid var(--line);background:var(--s2);color:var(--ink);font-size:11.5px;font-weight:800;white-space:nowrap;}" +
      ".mk-chip.on{background:var(--grad);color:#fff;border-color:transparent;box-shadow:0 5px 12px color-mix(in srgb,var(--pink2) 28%,transparent);}" +
      ".mk-chip-ico{width:22px;height:22px;border-radius:50%;display:grid;place-items:center;font-size:12px;line-height:1;background:var(--s);border:1px solid color-mix(in srgb,var(--pink2) 30%,var(--line));flex:none;}" +
      ".mk-chip.on .mk-chip-ico{background:#ffffff33;border-color:#ffffff66;}" +
      ".mk-chip-n{font-style:normal;font-size:10px;font-weight:900;padding:1px 7px;border-radius:999px;background:color-mix(in srgb,var(--s) 75%,transparent);color:var(--muted);}" +
      ".mk-chip.on .mk-chip-n{background:#ffffff30;color:#fff;}" +
      /* Hint Scroll Kiri-Kanan + Grid 4 Baris/Kolom Horizontal */
      ".mk-scroll-hint{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 12px;margin-bottom:10px;border-radius:14px;background:color-mix(in srgb,var(--pink) 10%,var(--s));border:1px dashed color-mix(in srgb,var(--pink) 34%,var(--line));font-size:11.5px;font-weight:800;color:var(--purple);}" +
      ".mk-hgrid{display:grid;grid-template-rows:repeat(4,auto);grid-auto-flow:column;grid-auto-columns:minmax(285px,315px);gap:10px;overflow-x:auto;padding:2px 2px 12px;scroll-snap-type:x proximity;-webkit-overflow-scrolling:touch;}" +
      ".mk-hgrid::-webkit-scrollbar{height:6px;}" +
      ".mk-hgrid::-webkit-scrollbar-thumb{background:color-mix(in srgb,var(--pink) 45%,var(--line));border-radius:999px;}" +
      ".mk-hgrid::-webkit-scrollbar-track{background:var(--s2);border-radius:999px;}" +
      /* Card Kotoba: bar atas = kategori (kiri) + grup tombol aksi satu bagian (kanan), tidak pernah turun baris */
      ".mk-item{position:relative;scroll-snap-align:start;background:var(--s);border:1.5px solid var(--line);border-left:4px solid var(--pink);border-radius:22px;padding:12px 14px 13px;box-shadow:var(--shadow);display:flex;flex-direction:column;gap:0;min-width:0;}" +
      ".mk-item.gifted{border-left-color:var(--purple);background:linear-gradient(155deg,color-mix(in srgb,var(--purple) 7%,var(--s)),var(--s));}" +
      ".mk-gift-sender-tag{display:block;max-width:100%;margin-bottom:8px;padding:4px 10px;border-radius:999px;background:linear-gradient(120deg,color-mix(in srgb,var(--purple) 18%,var(--s2)),color-mix(in srgb,var(--pink) 16%,var(--s2)));border:1px solid color-mix(in srgb,var(--purple) 34%,var(--line));color:var(--purple);font-size:10.5px;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;box-sizing:border-box;}" +
      ".mk-item-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:nowrap;margin-bottom:8px;}" +
      ".mk-bar-left{flex:1 1 auto;min-width:0;overflow:hidden;}" +
      ".mk-item-top{display:flex;align-items:baseline;gap:6px;flex-wrap:wrap;}" +
      ".mk-jp{font-size:19px;font-weight:800;color:var(--ink);line-height:1.3;word-break:break-word;}" +
      ".mk-read{font-size:12px;font-weight:700;color:var(--purple);}" +
      ".mk-cat-tag{display:inline-flex;align-items:center;gap:6px;max-width:100%;padding:3px 11px 3px 4px;border-radius:999px;background:linear-gradient(120deg,color-mix(in srgb,var(--pink) 14%,var(--s2)),color-mix(in srgb,var(--purple) 12%,var(--s2)));color:var(--pink2);border:1px solid color-mix(in srgb,var(--pink) 32%,transparent);font-size:10.5px;font-weight:900;vertical-align:middle;}" +
      ".mk-cat-ico{width:22px;height:22px;border-radius:50%;display:grid;place-items:center;font-size:12px;line-height:1;background:var(--s);border:1px solid color-mix(in srgb,var(--pink2) 35%,var(--line));flex:none;}" +
      ".mk-cat-txt{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}" +
      ".mk-mean{font-size:13.5px;font-weight:800;color:var(--ink);margin-top:5px;line-height:1.35;word-break:break-word;}" +
      ".mk-note-card{width:100%;box-sizing:border-box;margin-top:8px;padding:8px 11px;border-radius:14px;background:linear-gradient(125deg,color-mix(in srgb,var(--pink) 9%,var(--s2)),color-mix(in srgb,var(--purple) 8%,var(--s2)));border:1px solid color-mix(in srgb,var(--pink) 26%,var(--line));border-left:3.5px solid var(--purple);}" +
      ".mk-note-lbl{font-size:9.5px;font-weight:900;letter-spacing:.06em;text-transform:uppercase;color:var(--purple);margin-bottom:2px;}" +
      ".mk-note-txt{font-size:12px;font-weight:400;color:var(--ink);line-height:1.45;word-break:break-word;}" +
      ".mk-item-acts{display:inline-flex;flex-direction:row;flex-wrap:nowrap;align-items:center;gap:2px;padding:3px;border-radius:15px;background:var(--s2);border:1.5px solid var(--line);flex-shrink:0;}" +
      ".mk-act-btn{width:30px;height:30px;border-radius:11px;display:inline-flex;align-items:center;justify-content:center;font-size:13px;font-weight:800;padding:0;margin:0;border:0;flex-shrink:0;transition:transform .12s;}" +
      ".mk-act-btn:active{transform:scale(.9);}" +
      ".mk-act-say{background:transparent;color:var(--ink);}" +
      ".mk-act-gift{background:color-mix(in srgb,var(--pink) 16%,var(--s));color:var(--pink2);}" +
      ".mk-act-edit{background:color-mix(in srgb,var(--purple) 14%,var(--s));color:var(--purple);}" +
      ".mk-act-del{background:color-mix(in srgb,var(--bad) 13%,var(--s));color:var(--bad);}" +
      ".mk-edit-box{display:grid;gap:7px;}" +
      ".mk-edit-foot{display:flex;justify-content:flex-end;gap:7px;margin-top:2px;}" +
      ".mk-save-btn{padding:7px 12px;border-radius:11px;background:var(--grad);color:#fff;font-size:11.5px;font-weight:900;}" +
      ".mk-cancel-btn{padding:7px 10px;border-radius:11px;background:var(--s2);color:var(--muted);border:1px solid var(--line);font-size:11.5px;font-weight:800;}" +
      /* ===== TAG: kotak tag di form, palet ikon, pilihan cepat ===== */
      ".mk-hanko{width:34px;height:34px;border-radius:12px;display:grid;place-items:center;font-size:18px;line-height:1;flex:none;background:linear-gradient(145deg,color-mix(in srgb,var(--pink) 24%,var(--s)),color-mix(in srgb,var(--purple) 18%,var(--s)));border:1.5px solid color-mix(in srgb,var(--pink2) 40%,var(--line));box-shadow:0 3px 8px color-mix(in srgb,var(--pink2) 18%,transparent),inset 0 1px 0 #ffffff88;}" +
      ".mk-tagbox{position:relative;overflow:hidden;padding:11px 12px 12px;border-radius:20px;background:linear-gradient(135deg,color-mix(in srgb,var(--pink) 9%,var(--s)),color-mix(in srgb,var(--purple) 8%,var(--s)));border:1.5px dashed color-mix(in srgb,var(--pink2) 38%,var(--line));}" +
      '.mk-tagbox:after{content:"札";position:absolute;right:10px;bottom:-14px;font-size:54px;font-weight:900;color:var(--pink2);opacity:.08;pointer-events:none;line-height:1;}' +
      ".mk-tagbox-top{position:relative;z-index:1;display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;}" +
      ".mk-tagbox-lbl{font-size:10.5px;font-weight:900;letter-spacing:.08em;color:var(--purple);}" +
      ".mk-tagbox-hint{font-size:10px;font-weight:800;color:var(--pink2);background:var(--s);border:1px solid var(--line);padding:2px 8px;border-radius:999px;}" +
      ".mk-tag-row{position:relative;z-index:1;display:flex;align-items:center;gap:8px;}" +
      ".mk-tag-ico-btn{flex:none;width:46px;height:46px;border-radius:16px;font-size:23px;line-height:1;display:grid;place-items:center;background:linear-gradient(145deg,color-mix(in srgb,var(--pink) 24%,var(--s)),color-mix(in srgb,var(--purple) 20%,var(--s)));border:1.5px solid color-mix(in srgb,var(--pink2) 45%,var(--line));box-shadow:0 5px 12px color-mix(in srgb,var(--pink2) 22%,transparent);}" +
      ".mk-tag-inp{flex:1;min-width:0;}" +
      ".mk-icon-pal{position:relative;z-index:1;margin-top:9px;padding:10px;border-radius:16px;background:var(--s);border:1.5px solid var(--line);}" +
      ".mk-pal-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(40px,1fr));gap:6px;max-height:158px;overflow-y:auto;padding:2px;}" +
      ".mk-pal-ico{height:40px;border-radius:13px;font-size:21px;line-height:1;display:grid;place-items:center;background:var(--s2);border:1.5px solid var(--line);}" +
      ".mk-pal-ico.sel{background:var(--grad);border-color:transparent;box-shadow:0 5px 12px color-mix(in srgb,var(--pink2) 30%,transparent);}" +
      ".mk-pal-custom{display:flex;gap:7px;margin-top:8px;}" +
      ".mk-pal-inp{flex:1;min-width:0;padding:9px 12px;font-size:13px;}" +
      ".mk-pal-use{flex:none;padding:0 14px;border-radius:14px;background:var(--grad);color:#fff;font-weight:900;font-size:12px;}" +
      ".mk-tag-quick{position:relative;z-index:1;display:flex;gap:6px;overflow-x:auto;padding:9px 1px 2px;scrollbar-width:none;}" +
      ".mk-tag-quick::-webkit-scrollbar{display:none;}" +
      ".mk-qtag{flex:none;display:inline-flex;align-items:center;gap:5px;padding:5px 11px 5px 6px;border-radius:999px;font-size:11px;font-weight:800;background:var(--s);color:var(--ink);border:1.5px solid var(--line);white-space:nowrap;}" +
      ".mk-qtag.on{background:var(--grad);color:#fff;border-color:transparent;box-shadow:0 4px 10px color-mix(in srgb,var(--pink2) 26%,transparent);}" +
      /* ===== TAG: select kustom di kartu (edit) ===== */
      ".mk-dd-wrap{min-width:0;}" +
      ".mk-dd-btn{width:100%;min-height:46px;display:flex;align-items:center;gap:9px;padding:6px 13px 6px 7px;border-radius:16px;border:1.5px solid color-mix(in srgb,var(--pink2) 34%,var(--line));background:linear-gradient(120deg,var(--s),color-mix(in srgb,var(--pink) 7%,var(--s)));color:var(--ink);text-align:left;}" +
      ".mk-dd-btn .mk-hanko{width:30px;height:30px;font-size:16px;border-radius:11px;}" +
      ".mk-dd-txt{flex:1;min-width:0;font-size:13.5px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}" +
      ".mk-dd-chev{flex:none;color:var(--pink2);font-size:12px;font-weight:900;}" +
      /* ===== TAG: bottom sheet pilih tag ===== */
      "#mkTagSheet{align-items:flex-end;padding:0;}" +
      ".mk-sheet-card{width:min(100%,460px);max-height:84vh;max-height:84dvh;overflow:auto;padding:10px 16px calc(18px + env(safe-area-inset-bottom));border-radius:28px 28px 0 0;text-align:left;border:1.5px solid color-mix(in srgb,var(--pink) 34%,var(--line));border-bottom:0;background:linear-gradient(165deg,var(--s) 50%,color-mix(in srgb,var(--pink) 8%,var(--s)));animation:mkSheetUp .3s cubic-bezier(.2,.9,.3,1) both;}" +
      "@keyframes mkSheetUp{from{opacity:.4;transform:translateY(40px);}to{opacity:1;transform:none;}}" +
      ".mk-sheet-grab{width:44px;height:5px;border-radius:9px;background:var(--line);margin:0 auto 10px;}" +
      ".mk-sheet-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;margin-bottom:12px;}" +
      ".mk-sheet-badge{display:inline-block;font-size:10.5px;font-weight:900;letter-spacing:.07em;padding:4px 11px;border-radius:999px;background:var(--grad);color:#fff;}" +
      ".mk-sheet-sub{margin-top:6px;font-size:11.5px;font-weight:700;color:var(--muted);line-height:1.4;}" +
      ".mk-sheet-x{flex:none;width:34px;height:34px;border-radius:12px;background:var(--s2);border:1px solid var(--line);color:var(--ink);font-size:13px;font-weight:900;}" +
      ".mk-sheet-list{display:grid;gap:8px;max-height:36vh;max-height:36dvh;overflow-y:auto;padding:2px 2px 6px;}" +
      ".mk-sheet-row{display:flex;align-items:stretch;gap:7px;}" +
      ".mk-sheet-row .mk-sheet-opt{flex:1;width:auto;min-width:0;}" +
      ".mk-sheet-del{flex:none;width:46px;border-radius:18px;font-size:16px;display:grid;place-items:center;background:color-mix(in srgb,var(--bad) 12%,var(--s));color:var(--bad);border:1.5px solid color-mix(in srgb,var(--bad) 32%,var(--line));}" +
      ".mk-manage .mk-radio{display:none;}" +
      ".mk-chip-manage{border-style:dashed;color:var(--purple);background:transparent;}" +
      ".mk-sheet-opt{width:100%;display:flex;align-items:center;gap:11px;padding:9px 13px 9px 9px;border-radius:18px;background:var(--s2);border:1.5px solid var(--line);color:var(--ink);text-align:left;}" +
      ".mk-sheet-opt.on{background:linear-gradient(120deg,color-mix(in srgb,var(--pink) 16%,var(--s)),color-mix(in srgb,var(--purple) 12%,var(--s)));border-color:var(--pink2);box-shadow:0 6px 14px color-mix(in srgb,var(--pink2) 20%,transparent);}" +
      ".mk-sheet-opt-body{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;}" +
      ".mk-sheet-opt-name{font-size:14px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}" +
      ".mk-sheet-opt-sub{font-size:10.5px;font-weight:700;color:var(--muted);}" +
      ".mk-radio{flex:none;width:22px;height:22px;border-radius:50%;border:2px solid color-mix(in srgb,var(--pink2) 45%,var(--line));background:transparent;}" +
      ".mk-sheet-opt.on .mk-radio{border-color:var(--pink2);background:radial-gradient(circle,var(--pink2) 0 42%,transparent 46%);}" +
      ".mk-sheet-new{margin-top:10px;padding:11px 12px 12px;border-radius:20px;background:linear-gradient(135deg,color-mix(in srgb,var(--pink) 9%,var(--s)),color-mix(in srgb,var(--purple) 8%,var(--s)));border:1.5px dashed color-mix(in srgb,var(--pink2) 38%,var(--line));}" +
      ".mk-sheet-newlbl{font-size:11px;font-weight:900;letter-spacing:.06em;color:var(--purple);margin-bottom:8px;}" +
      ".mk-sheet-use{flex:none;height:46px;padding:0 15px;border-radius:16px;background:var(--grad);color:#fff;font-weight:900;font-size:12.5px;box-shadow:0 6px 14px color-mix(in srgb,var(--pink2) 28%,transparent);}" +
      /* Modal Konfirmasi Hapus & Modal Kirim */
      ".mk-del-card,.mk-gift-card{max-width:380px;}" +
      ".mk-del-badge{display:inline-block;font-size:10px;font-weight:900;letter-spacing:.08em;padding:4px 10px;border-radius:999px;background:color-mix(in srgb,var(--bad) 14%,var(--s2));color:var(--bad);margin-bottom:6px;}" +
      ".mk-gift-badge{display:inline-block;font-size:10px;font-weight:900;letter-spacing:.08em;padding:4px 10px;border-radius:999px;background:color-mix(in srgb,var(--purple) 15%,var(--s2));color:var(--purple);margin-bottom:6px;}" +
      ".mk-gift-word-box{margin:10px 0 12px;padding:11px 13px;border-radius:16px;background:var(--s2);border:1.5px solid var(--line);text-align:left;}" +
      ".mk-gift-field{text-align:left;margin-bottom:10px;}" +
      ".mk-gift-lbl{display:block;font-size:11px;font-weight:800;color:var(--muted);margin-bottom:5px;}" +
      ".mk-gift-send{background:var(--grad);color:#fff;font-weight:900;border-radius:17px;padding:14px 10px;font-size:13px;}" +
      ".mk-del-confirm{background:linear-gradient(100deg,#e0556f,#c84d68);color:#fff;font-weight:900;border-radius:17px;padding:14px 10px;font-size:13px;}" +
      /* ===== Modal Detail Kotoba (tap kartu): bingkai emas, tombol tutup di pojok kanan atas ===== */
      ".mk-item[data-mk-open]{cursor:pointer;-webkit-tap-highlight-color:transparent;transition:transform .12s;}" +
      ".mk-item[data-mk-open]:active{transform:scale(.985);}" +
      ".mk-item[data-mk-open]:focus-visible{outline:3px solid color-mix(in srgb,var(--pink) 55%,transparent);outline-offset:2px;}" +
      ".mk-fld-lbl{display:block;margin:2px 2px -3px;font-size:10px;font-weight:900;letter-spacing:.07em;color:var(--purple);}" +
      ".mk-dm-shade{--mk-gold:color-mix(in srgb,#c9a24f 55%,transparent);}" +
      ".mk-dm-wrap{position:relative;display:flex;flex-direction:column;width:min(100%,400px);max-height:88vh;max-height:88dvh;filter:drop-shadow(0 22px 38px rgba(16,8,24,.38));animation:mkDmIn .22s cubic-bezier(.2,.9,.3,1) both;}" +
      "@keyframes mkDmIn{from{opacity:0;transform:translateY(14px) scale(.96);}to{opacity:1;transform:none;}}" +
      ".mk-dm-frame{position:absolute;inset:0;border-radius:30px;background:linear-gradient(145deg,#ecd9a2,#c49d4b 48%,#ead599);-webkit-mask:radial-gradient(circle at calc(100% - 26px) 26px,transparent 33.5px,#000 34.5px);mask:radial-gradient(circle at calc(100% - 26px) 26px,transparent 33.5px,#000 34.5px);}" +
      ".mk-dm-card{position:relative;flex:1 1 auto;min-height:0;margin:2.5px;border-radius:27.5px;background:var(--s);color:var(--ink);text-align:left;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;scrollbar-width:none;-webkit-mask:radial-gradient(circle at calc(100% - 23.5px) 23.5px,transparent 36px,#000 37px);mask:radial-gradient(circle at calc(100% - 23.5px) 23.5px,transparent 36px,#000 37px);}" +
      ".mk-dm-card::-webkit-scrollbar{display:none;}" +
      ".mk-dm-x{position:absolute;top:4px;right:4px;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;background:var(--s);color:var(--ink);border:2px solid #d4b366;box-shadow:0 4px 10px rgba(80,52,8,.18);font-size:15px;font-weight:900;line-height:1;z-index:2;}" +
      ".mk-dm-pat{position:absolute;left:0;right:0;top:0;height:190px;pointer-events:none;opacity:.6;-webkit-mask-image:linear-gradient(180deg,#000 10%,transparent 100%);mask-image:linear-gradient(180deg,#000 10%,transparent 100%);}" +
      ".mk-dm-head{position:relative;padding:18px 18px 6px;}" +
      ".mk-dm-eyebrow{padding-right:50px;font-size:10px;font-weight:900;letter-spacing:.12em;color:var(--muted);}" +
      ".mk-dm-jprow{display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 9px;margin-top:8px;padding-right:50px;}" +
      ".mk-dm-jp{font-size:30px;font-weight:900;line-height:1.25;color:var(--ink);word-break:break-word;}" +
      ".mk-dm-read{font-size:15px;font-weight:700;color:var(--purple);}" +
      ".mk-dm-mean{margin-top:4px;font-size:18px;font-weight:800;line-height:1.35;color:var(--ink);word-break:break-word;}" +
      ".mk-dm-chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:13px;}" +
      ".mk-dm-chip{display:inline-flex;align-items:center;gap:6px;max-width:100%;padding:7px 14px;border-radius:999px;font-size:12px;font-weight:800;}" +
      ".mk-dm-chip.fill{background:var(--purple);color:var(--s);}" +
      ".mk-dm-chip.fill span:last-child{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}" +
      ".mk-dm-chip.line{background:transparent;color:var(--ink);border:1.5px solid var(--line);}" +
      ".mk-dm-from{margin-top:11px;font-size:11.5px;font-weight:800;color:var(--purple);}" +
      ".mk-dm-body{position:relative;display:grid;gap:12px;padding:14px 18px 22px;}" +
      ".mk-dm-panel{padding:13px 15px 14px;border-radius:18px;background:color-mix(in srgb,var(--purple) 9%,var(--s));border:1px solid color-mix(in srgb,var(--purple) 20%,var(--line));border-left:4px solid var(--purple);}" +
      ".mk-dm-panel.p-kaiwa{background:color-mix(in srgb,var(--pink) 9%,var(--s));border-color:color-mix(in srgb,var(--pink) 22%,var(--line));border-left-color:var(--pink2);}" +
      ".mk-dm-panel.p-ingat{background:color-mix(in srgb,#d9b24f 11%,var(--s));border-color:color-mix(in srgb,#d9b24f 28%,var(--line));border-left-color:#c9a24f;}" +
      ".mk-dm-panel.p-gift{background:color-mix(in srgb,var(--s2) 70%,var(--s));border-left-color:var(--muted);}" +
      ".mk-dm-lbl{display:flex;align-items:center;gap:7px;margin-bottom:8px;font-size:10.5px;font-weight:900;letter-spacing:.09em;color:var(--muted);}" +
      ".mk-dm-dia{font-size:8px;color:var(--purple);}" +
      ".p-kaiwa .mk-dm-dia{color:var(--pink2);}.p-ingat .mk-dm-dia{color:#c9a24f;}" +
      ".mk-dm-lico{font-size:13px;line-height:1;}" +
      ".mk-dm-txt{font-size:14px;font-weight:400;line-height:1.6;color:var(--ink);white-space:pre-line;word-break:break-word;}" +
      ".mk-dm-dialog{display:grid;gap:8px;}" +
      ".mk-dm-line{display:flex;align-items:flex-start;gap:9px;}" +
      ".mk-dm-spk{flex:none;width:22px;height:22px;margin-top:1px;border-radius:50%;display:grid;place-items:center;background:var(--pink2);color:var(--s);font-size:11px;font-weight:900;}" +
      ".mk-dm-line:nth-child(even) .mk-dm-spk{background:var(--purple);}" +
      ".mk-dm-say{flex:1;min-width:0;font-size:14px;font-weight:400;line-height:1.55;color:var(--ink);word-break:break-word;}" +
      ".mk-dm-line.plain .mk-dm-say{padding-left:2px;}" +
      ".mk-dm-empty{padding:14px 15px;border-radius:18px;border:1.5px dashed var(--line);font-size:12.5px;font-weight:600;line-height:1.6;color:var(--muted);text-align:center;}" +
      ".mk-empty{background:var(--s);border:1.5px dashed var(--line);border-radius:22px;padding:24px 16px;text-align:center;color:var(--muted);font-size:13px;line-height:1.6;}";
    document.head.appendChild(st);
  }

  function ensureTooltipEl() {
    if ($("mkSpotTooltip")) return;
    const tip = document.createElement("div");
    tip.id = "mkSpotTooltip";
    tip.className = "mk-spot-tip";
    tip.setAttribute("role", "status");
    document.body.appendChild(tip);
  }

  function markQuickOn() {
    const quick = $("mkTagQuick");
    if (!quick) return;
    const nameEl = $("mkTagName");
    const cur = tagKey(nameEl ? nameEl.value : "");
    quick.querySelectorAll("[data-mk-qtag]").forEach((b) => {
      b.classList.toggle(
        "on",
        !!cur && tagKey(b.getAttribute("data-name")) === cur
      );
    });
  }

  function syncFormTagUi() {
    const btn = $("mkTagIconBtn");
    if (btn) btn.textContent = formTagIcon;
    updateLivePreview();
  }

  function updateLivePreview() {
    const jpEl = $("mkJp");
    const rdEl = $("mkReading");
    const tagEl = $("mkTagName");
    const idEl = $("mkId");
    const prevJp = $("mkPrevJp");
    const prevRd = $("mkPrevReading");
    const prevSrc = $("mkPrevSource");
    const prevId = $("mkPrevMean");
    if (!prevJp || !prevId) return;

    const jv = jpEl ? jpEl.value.trim() : "";
    const rv = rdEl ? rdEl.value.trim() : "";
    const tv = tagEl ? cleanTagName(tagEl.value) : "";
    const iv = idEl ? idEl.value.trim() : "";

    prevJp.textContent = jv || "きっかけ";
    if (prevRd) {
      prevRd.textContent = rv ? `(${rv})` : "(kikkake)";
    }
    if (prevSrc) {
      prevSrc.textContent = formTagIcon + " " + (tv || "Tag kotoba");
    }
    prevId.textContent = iv ? `✨ ${iv}` : "✨ Pratinjau arti kotoba di sini";
    markQuickOn();
  }

  function pickRandomSpotlight(fromNextButton) {
    ensureTooltipEl();
    if (!itemsCache.length) {
      spotlightItem = null;
      spotlightRevealed = false;
      seenSpotlightIds.clear();
      renderSpotlight();
      return;
    }

    if (itemsCache.length === 1) {
      const single = itemsCache[0];
      spotlightItem = single;
      seenSpotlightIds.add(single.id);
      if (fromNextButton) {
        showToastTooltip(
          "🌸 Kotoba sudah habis! Cuma ada 1 kotoba tersimpan—tambah lagi biar makin seru.",
          false
        );
      } else {
        spotlightRevealed = false;
      }
      renderSpotlight();
      return;
    }

    let remaining = itemsCache.filter((it) => !seenSpotlightIds.has(it.id));
    if (!remaining.length) {
      if (fromNextButton) {
        seenSpotlightIds.clear();
        if (spotlightItem) seenSpotlightIds.add(spotlightItem.id);
        remaining = itemsCache.filter((it) => !seenSpotlightIds.has(it.id));
        showToastTooltip(
          "✨ Kotoba sudah habis diputar! Mulai putaran baru dari awal ya.",
          false
        );
      } else {
        seenSpotlightIds.clear();
        remaining = itemsCache.slice();
      }
    }

    spotlightItem = remaining[Math.floor(Math.random() * remaining.length)];
    seenSpotlightIds.add(spotlightItem.id);
    spotlightRevealed = false;
    renderSpotlight();
  }

  function renderSpotlight() {
    const box = $("mkSpotlight");
    if (!box) return;
    if (!spotlightItem) {
      box.style.display = "none";
      box.innerHTML = "";
      return;
    }
    box.style.display = "block";
    box.innerHTML =
      '<div class="mk-spot-top">' +
      "<span>🎲 SPOTLIGHT REVIEW KOTOBA</span>" +
      "<span>" +
      esc(getItemIcon(spotlightItem)) +
      " " +
      esc(getItemTagName(spotlightItem)) +
      "</span>" +
      "</div>" +
      '<div class="mk-spot-jp">' +
      esc(spotlightItem.jp) +
      "</div>" +
      (spotlightRevealed
        ? '<div class="mk-spot-ans">' +
          (spotlightItem.reading
            ? "<b>Bacaan:</b> " + esc(spotlightItem.reading) + " · "
            : "") +
          "<b>Arti:</b> " +
          esc(spotlightItem.idMean) +
          (spotlightItem.isGifted && spotlightItem.fromName
            ? '<div style="margin-top:6px;font-size:11.5px;color:var(--purple);font-weight:800;">🎁 Kiriman dari ' +
              esc(spotlightItem.fromName) +
              "</div>"
            : "") +
          (spotlightItem.note
            ? '<div class="mk-note-card" style="margin-top:8px;"><div class="mk-note-lbl">💬 KONTEKS & CATATAN</div><div class="mk-note-txt">' +
              esc(spotlightItem.note) +
              "</div></div>"
            : "") +
          "</div>"
        : '<div class="mk-spot-ans" style="color:var(--muted);">Tap "Intip Arti" buat cek ingatanmu dulu!</div>') +
      '<div class="mk-spot-acts">' +
      '<button type="button" class="mk-spot-btn" id="mkSpotSay">🔊 Dengar</button>' +
      '<button type="button" class="mk-spot-btn" id="mkSpotReveal">' +
      (spotlightRevealed ? "🙈 Sembunyikan" : "👀 Intip Arti") +
      "</button>" +
      '<button type="button" class="mk-spot-btn pri" id="mkSpotNext">🎲 Kata Lain</button>' +
      '<button type="button" class="mk-spot-btn" id="mkSpotClose">✕</button>' +
      "</div>";

    $("mkSpotSay").onclick = () => speakWord(spotlightItem.jp);
    $("mkSpotReveal").onclick = () => {
      spotlightRevealed = !spotlightRevealed;
      renderSpotlight();
    };
    $("mkSpotNext").onclick = () => pickRandomSpotlight(true);
    $("mkSpotClose").onclick = () => {
      spotlightItem = null;
      spotlightRevealed = false;
      seenSpotlightIds.clear();
      renderSpotlight();
    };
  }

  function renderStats() {
    const strip = $("mkStatsStrip");
    if (!strip) return;
    const total = itemsCache.length;
    const tagList = collectTagList(itemsCache);
    const top = tagList[0];

    strip.innerHTML =
      '<div class="mk-stat-pills">' +
      '<span class="mk-stat-pill">📚 Total: ' +
      total +
      "</span>" +
      '<span class="mk-stat-pill">🏷️ ' +
      tagList.length +
      " tag</span>" +
      (isOwner()
        ? '<button type="button" class="mk-stat-pill" data-hx="key">⚙️ Setelan Hana</button>'
        : "") +
      "</div>" +
      '<div class="mk-duo"><button type="button" class="hx-btn" id="mkImport">📥 Kotoba List</button><button type="button" class="hx-btn pri" id="mkOpenSpotBtn">🎲 Latihan Acak</button></div>';

    const btn = $("mkOpenSpotBtn");
    if (btn) {
      btn.onclick = () => {
        if (!itemsCache.length) {
          showToastTooltip(
            "🌸 Belum ada kotoba tersimpan untuk latihan acak.",
            false
          );
          return;
        }
        seenSpotlightIds.clear();
        pickRandomSpotlight(false);
      };
    }
  }

  function ensureScreen() {
    ensureStyles();
    ensureDeleteModal();
    ensureGiftModal();
    ensureTagSheet();
    ensureDetailModal();
    ensureTooltipEl();
    let sec = $("myKotobaScreen");
    if (!sec) {
      const app = document.querySelector(".app") || document.body;
      sec = document.createElement("section");
      sec.id = "myKotobaScreen";
      sec.className = "screen";
      const fab = $("hanaFab");
      if (fab && fab.parentNode === app) app.insertBefore(sec, fab);
      else app.appendChild(sec);
    }

    formTagIcon = DEFAULT_TAG_ICON;
    formIconTouched = false;

    sec.innerHTML =
      '<div class="mk-header-box">' +
      '<h1 class="mk-title">📓 Kotoba Saya <span class="mk-jp-pill">語彙帳</span></h1>' +
      '<p class="mk-sub" id="mkUserSub"></p>' +
      '<div id="mkStatsStrip" class="mk-stats-strip"></div>' +
      "</div>" +
      '<div id="mkSpotlight" class="mk-spot-card" style="display:none;"></div>' +
      '<form id="mkForm" class="mk-form-card">' +
      '<div class="mk-form-top">' +
      '<div class="mk-form-title">✨ Catat Kotoba Baru</div>' +
      '<span class="mk-kawaii-tag">花・マイ語彙</span>' +
      "</div>" +
      '<div class="mk-prev-card">' +
      '<div class="mk-prev-top">' +
      '<span class="mk-prev-lbl">🌸 Pratinjau Kartu Kotoba</span>' +
      '<div class="mk-prev-badges">' +
      '<span class="mk-prev-badge" id="mkPrevReading">(kikkake)</span>' +
      '<span class="mk-prev-badge" id="mkPrevSource">🏷️ Tag kotoba</span>' +
      "</div>" +
      "</div>" +
      '<div class="mk-prev-body">' +
      '<div class="mk-prev-jp" id="mkPrevJp">きっかけ</div>' +
      '<button type="button" class="mk-prev-say" id="mkPrevSayBtn" title="Tes baca suara">🔊</button>' +
      "</div>" +
      '<div class="mk-prev-mean" id="mkPrevMean">✨ Pratinjau arti kotoba di sini</div>' +
      "</div>" +
      '<div class="mk-grid">' +
      '<div class="mk-row-2">' +
      '<input type="text" id="mkJp" class="mk-inp" placeholder="Kata Jepang (cth: きっかけ)" required>' +
      '<input type="text" id="mkReading" class="mk-inp" placeholder="Bacaan / romaji (cth: kikkake)">' +
      "</div>" +
      '<div class="mk-tagbox">' +
      '<div class="mk-tagbox-top">' +
      '<span class="mk-tagbox-lbl">🏷️ TAG KOTOBA · タグ</span>' +
      '<span class="mk-tagbox-hint">Tulis Bebas</span>' +
      "</div>" +
      '<div class="mk-tag-row">' +
      '<button type="button" class="mk-tag-ico-btn" id="mkTagIconBtn" title="Pilih ikon tag">' +
      DEFAULT_TAG_ICON +
      "</button>" +
      '<input type="text" id="mkTagName" class="mk-inp mk-tag-inp" maxlength="24" autocomplete="off" placeholder="Tulis tag… (cth: Anime, JLPT N5, Kerja)">' +
      "</div>" +
      '<div class="mk-icon-pal" id="mkIconPal" style="display:none;"></div>' +
      '<div class="hx-now"><span class="mk-tagbox-lbl">🔖 TAG SAAT INI · 現在</span></div><div class="mk-tag-quick" id="mkTagQuick"></div>' +
      "</div>" +
      '<input type="text" id="mkId" class="mk-inp" placeholder="Arti Indonesia (cth: pemicu)" required>' +
      '<input type="hidden" id="mkNote"><input type="hidden" id="mkExample"><input type="hidden" id="mkMnemonic">' +
      '<button type="submit" class="mk-submit">Simpan ke Kotoba Saya 🌸</button>' +
      "</div>" +
      "</form>" +
      '<div class="hx-div"><i></i><span>⛩️ <b>Koleksi Kotoba</b> <small>言葉の庭</small></span><i></i></div>' +
      '<div class="mk-toolbar-card">' +
      '<div class="mk-search-wrap">' +
      '<input type="search" id="mkSearch" class="mk-search-inp" placeholder="🔍 Cari kata Jepang, bacaan, arti, atau catatan…">' +
      '<button type="button" class="mk-search-clr" id="mkSearchClr" title="Bersihkan pencarian">✕</button>' +
      "</div>" +
      '<div id="mkFilters" class="mk-filter-bar"></div>' +
      "</div>" +
      '<div class="mk-tools"><button type="button" class="hx-btn" data-hx="manage">⚙️ Kelola Tag</button><button type="button" class="hx-btn pri" data-hx="bulk">🎁 Kirim Massal</button></div>' +
      '<div id="mkScrollHint" class="mk-scroll-hint" style="display:none;">' +
      "<span>↔ Geser kiri / kanan · Tekan Pelajari untuk detail</span>" +
      '<span id="mkFilteredCount"></span>' +
      "</div>" +
      '<div id="mkList" class="mk-hgrid"></div>';

    $("mkJp").oninput = updateLivePreview;
    $("mkReading").oninput = updateLivePreview;
    $("mkId").oninput = updateLivePreview;
    $("mkNote").oninput = updateLivePreview;

    // Nama tag: kalau cocok dengan tag yang sudah ada, ikon ikut otomatis (selama ikon belum dipilih manual)
    $("mkTagName").oninput = () => {
      if (!formIconTouched) {
        const k = tagKey($("mkTagName").value);
        const hit = k ? getTagOptions().find((o) => o.key === k) : null;
        formTagIcon = hit ? hit.icon : DEFAULT_TAG_ICON;
      }
      syncFormTagUi();
    };

    const setFormIcon = (ic) => {
      if (!ic) return;
      formTagIcon = ic;
      formIconTouched = true;
      const pal = $("mkIconPal");
      if (pal) pal.style.display = "none";
      syncFormTagUi();
    };

    $("mkTagIconBtn").onclick = () => {
      const pal = $("mkIconPal");
      if (!pal) return;
      if (pal.style.display === "none") {
        pal.innerHTML = iconPaletteHtml(formTagIcon);
        pal.style.display = "block";
      } else {
        pal.style.display = "none";
      }
    };

    $("mkIconPal").onclick = (e) => {
      const pick = e.target.closest("[data-mk-pick-ico]");
      if (pick) {
        setFormIcon(pick.getAttribute("data-mk-pick-ico"));
        return;
      }
      const use = e.target.closest("[data-mk-pal-use]");
      if (use) {
        const inp = $("mkIconPal").querySelector("[data-mk-pal-custom]");
        const g = firstGlyph(inp ? inp.value : "");
        if (g) setFormIcon(g);
      }
    };

    $("mkIconPal").onkeydown = (e) => {
      if (e.key === "Enter" && e.target.hasAttribute("data-mk-pal-custom")) {
        e.preventDefault();
        const g = firstGlyph(e.target.value);
        if (g) setFormIcon(g);
      }
    };

    $("mkTagQuick").onclick = (e) => {
      const b = e.target.closest("[data-mk-qtag]");
      if (!b) return;
      $("mkTagName").value = b.getAttribute("data-name") || "";
      formTagIcon = b.getAttribute("data-icon") || DEFAULT_TAG_ICON;
      formIconTouched = false;
      syncFormTagUi();
    };

    $("mkPrevSayBtn").onclick = () => {
      const val = ($("mkJp") && $("mkJp").value.trim()) || "きっかけ";
      speakWord(val);
    };

    $("mkForm").onsubmit = async (e) => {
      e.preventDefault();
      const jp = $("mkJp").value.trim();
      const reading = $("mkReading").value.trim();
      const rawTag = cleanTagName($("mkTagName").value);
      if (!rawTag) {
        const inp = $("mkTagName");
        inp.classList.add("hx-bad");
        if (!$("hxTagErr"))
          inp.parentElement.insertAdjacentHTML(
            "afterend",
            '<div id="hxTagErr"><i class="fa-solid fa-circle-exclamation"></i> Tag wajib diisi. Tulis tag atau pilih salah satu di bawah.</div>'
          );
        inp.focus();
        return;
      }
      const source = rawTag;
      const sourceIcon =
        rawTag || formIconTouched ? formTagIcon : LEGACY_ICONS["lainnya"];
      const idMean = $("mkId").value.trim();
      const note = $("mkNote").value.trim();
      const example = $("mkExample").value.trim();
      const mnemonic = $("mkMnemonic").value.trim();
      if (!jp || !idMean) return;

      const entry = {
        id: "kw_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
        jp,
        reading,
        source,
        sourceIcon,
        idMean,
        note,
        example,
        mnemonic,
        createdAt: Date.now(),
      };
      $("mkJp").value = "";
      $("mkReading").value = "";
      $("mkId").value = "";
      $("mkNote").value = "";
      $("mkExample").value = "";
      $("mkMnemonic").value = "";
      $("mkTagName").value = "";
      formTagIcon = DEFAULT_TAG_ICON;
      formIconTouched = false;
      syncFormTagUi();
      updateLivePreview();
      $("mkJp").focus();
      await persistList([entry, ...itemsCache]);
      showToastTooltip(
        `🌸 Kotoba "${jp}" berhasil disimpan ke Kotoba Saya!`,
        true
      );
    };

    $("mkSearch").oninput = (e) => {
      stateQuery = e.target.value.trim().toLowerCase();
      renderListOnly();
    };

    $("mkSearchClr").onclick = () => {
      const inp = $("mkSearch");
      if (inp) inp.value = "";
      stateQuery = "";
      renderListOnly();
    };

    $("mkFilters").onclick = (e) => {
      if (e.target.closest("[data-mk-manage]")) {
        openTagSheet(null, null);
        return;
      }
      const btn = e.target.closest("[data-mk-cat]");
      if (!btn) return;
      stateFilter = btn.getAttribute("data-mk-cat") || "all";
      renderListOnly();
    };

    $("mkList").onclick = async (e) => {
      const sayBtn = e.target.closest("[data-mk-say]");
      if (sayBtn) {
        speakWord(sayBtn.getAttribute("data-mk-say") || "");
        return;
      }

      const giftBtn = e.target.closest("[data-mk-gift]");
      if (giftBtn) {
        const targetId = giftBtn.getAttribute("data-mk-gift");
        const found = itemsCache.find((it) => it.id === targetId);
        if (found) openGiftModal(found);
        return;
      }

      // Select tag kustom (mode edit kartu)
      const tagBtn = e.target.closest("[data-mk-tagpick]");
      if (tagBtn) {
        const pickId = tagBtn.getAttribute("data-mk-tagpick");
        // Cari kartu edit yang masih hidup saat dipakai (daftar bisa ter-render ulang setelah hapus tag)
        const liveWrap = () => {
          const b = Array.from(
            document.querySelectorAll("#mkList [data-mk-tagpick]")
          ).find((x) => x.getAttribute("data-mk-tagpick") === pickId);
          return b ? b.closest(".mk-dd-wrap") : null;
        };
        const wrap0 = liveWrap();
        if (!wrap0) return;
        const src0 = wrap0.querySelector('[data-f="source"]');
        const ico0 = wrap0.querySelector('[data-f="sourceIcon"]');
        openTagSheet(
          {
            name: src0 ? src0.value : "",
            icon: ico0 ? ico0.value : DEFAULT_TAG_ICON,
          },
          (pick) => {
            const wrap = liveWrap();
            if (!wrap) return;
            const srcInp = wrap.querySelector('[data-f="source"]');
            const icoInp = wrap.querySelector('[data-f="sourceIcon"]');
            if (srcInp) srcInp.value = pick.name;
            if (icoInp) icoInp.value = pick.icon;
            const ic = wrap.querySelector(".mk-dd-ico");
            const tx = wrap.querySelector(".mk-dd-txt");
            if (ic) ic.textContent = pick.icon;
            if (tx) tx.textContent = pick.name;
          }
        );
        return;
      }

      const editBtn = e.target.closest("[data-mk-edit]");
      if (editBtn) {
        editingId = editBtn.getAttribute("data-mk-edit");
        renderListOnly();
        return;
      }

      const cancelEditBtn = e.target.closest("[data-mk-cancel-edit]");
      if (cancelEditBtn) {
        editingId = null;
        renderListOnly();
        return;
      }

      const saveEditBtn = e.target.closest("[data-mk-save-edit]");
      if (saveEditBtn) {
        const targetId = saveEditBtn.getAttribute("data-mk-save-edit");
        const card = saveEditBtn.closest(".mk-item");
        if (!card) return;
        const jp = (card.querySelector('[data-f="jp"]')?.value || "").trim();
        const reading = (
          card.querySelector('[data-f="reading"]')?.value || ""
        ).trim();
        const source =
          cleanTagName(card.querySelector('[data-f="source"]')?.value || "") ||
          "Lainnya";
        const sourceIcon =
          card.querySelector('[data-f="sourceIcon"]')?.value ||
          DEFAULT_TAG_ICON;
        const idMean = (
          card.querySelector('[data-f="idMean"]')?.value || ""
        ).trim();
        const note = (
          card.querySelector('[data-f="note"]')?.value || ""
        ).trim();
        const example = (
          card.querySelector('[data-f="example"]')?.value || ""
        ).trim();
        const mnemonic = (
          card.querySelector('[data-f="mnemonic"]')?.value || ""
        ).trim();
        if (!jp || !idMean) return;

        const next = itemsCache.map((it) =>
          it.id === targetId
            ? Object.assign({}, it, {
                jp,
                reading,
                source,
                sourceIcon,
                idMean,
                note,
                example,
                mnemonic,
                updatedAt: Date.now(),
              })
            : it
        );
        editingId = null;
        await persistList(next);
        showToastTooltip(
          `✨ Perubahan pada kotoba "${jp}" berhasil disimpan!`,
          true
        );
        return;
      }

      const delBtn = e.target.closest("[data-mk-del]");
      if (delBtn) {
        const targetId = delBtn.getAttribute("data-mk-del");
        const found = itemsCache.find((it) => it.id === targetId);
        if (found) openDeleteModal(found);
        return;
      }

      // Tap bagian kartu mana pun (selain tombol aksi di atas) -> buka modal detail
      const openCard = e.target.closest("[data-mk-open]");
      if (openCard) {
        const targetId = openCard.getAttribute("data-mk-open");
        const found = itemsCache.find((it) => it.id === targetId);
        if (found) openDetailModal(found);
      }
    };

    $("mkList").onkeydown = (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const card = e.target.closest && e.target.closest("[data-mk-open]");
      if (!card || e.target !== card) return;
      e.preventDefault();
      const found = itemsCache.find(
        (it) => it.id === card.getAttribute("data-mk-open")
      );
      if (found) openDetailModal(found);
    };
  }

  function renderListOnly() {
    const sub = $("mkUserSub");
    if (sub)
      sub.textContent = `Akun: ${getUserLabel()} · ${ itemsCache.length } kotoba tersimpan`;

    renderStats();
    renderSpotlight();

    const tagList = collectTagList(itemsCache);
    const tagMap = collectTagMap(itemsCache);

    // Kalau tag yang sedang difilter sudah tidak ada (diedit/dihapus), kembali ke "Semua"
    if (stateFilter !== "all" && !tagMap.has(stateFilter)) stateFilter = "all";

    // Chip filter (breadcrumb) dinamis: ikut nama & ikon tag
    setHtmlIfChanged(
      $("mkFilters"),
      '<button type="button" class="mk-chip" data-mk-cat="all">' +
        '<span class="mk-chip-ico">🌸</span><span>Semua</span><i class="mk-chip-n">' +
        itemsCache.length +
        "</i>" +
        "</button>" +
        tagList
          .map(
            (t) =>
              '<button type="button" class="mk-chip" data-mk-cat="' +
              esc(t.key) +
              '">' +
              '<span class="mk-chip-ico">' +
              esc(t.icon) +
              "</span><span>" +
              esc(t.name) +
              '</span><i class="mk-chip-n">' +
              t.count +
              "</i>" +
              "</button>"
          )
          .join("") +
        ""
    );

    // Pilihan cepat tag di form
    setHtmlIfChanged(
      $("mkTagQuick"),
      getTagOptions()
        .map(
          (o) =>
            '<button type="button" class="mk-qtag" data-mk-qtag="1" data-name="' +
            esc(o.name) +
            '" data-icon="' +
            esc(o.icon) +
            '">' +
            '<span class="mk-chip-ico">' +
            esc(o.icon) +
            "</span><span>" +
            esc(o.name) +
            "</span>" +
            "</button>"
        )
        .join("")
    );
    markQuickOn();

    document.querySelectorAll("#mkFilters [data-mk-cat]").forEach((btn) => {
      btn.classList.toggle(
        "on",
        btn.getAttribute("data-mk-cat") === stateFilter
      );
    });

    const box = $("mkList");
    const hint = $("mkScrollHint");
    const cntEl = $("mkFilteredCount");
    if (!box) return;

    const filtered = itemsCache.filter((it) => {
      const catOk =
        stateFilter === "all" || tagKey(getItemTagName(it)) === stateFilter;
      if (!catOk) return false;
      if (!stateQuery) return true;
      return [
        it.jp,
        it.reading,
        it.idMean,
        getItemTagName(it),
        it.note,
        it.example,
        it.mnemonic,
        it.fromName,
      ]
        .join(" ")
        .toLowerCase()
        .includes(stateQuery);
    });

    if (!filtered.length) {
      if (hint) hint.style.display = "none";
      box.className = "";
      box.innerHTML =
        '<div class="mk-empty">🌸 Belum ada kotoba yang cocok. Yuk catat kosakata baru yang kamu temukan!</div>';
      return;
    }

    box.className = "mk-hgrid";
    if (hint) {
      hint.style.display = "flex";
      if (cntEl) cntEl.textContent = `${filtered.length} kartu`;
    }

    box.innerHTML = filtered
      .map((it) => {
        const tagName = getItemTagName(it);
        const tagIcon = getItemIcon(it, tagMap);

        if (editingId === it.id) {
          return (
            '<div class="mk-item mk-editing">' +
            '<div class="mk-edit-box">' +
            '<div class="mk-ed-head">' +
            '<span class="mk-ed-ico">✏️</span>' +
            '<div class="mk-ed-ttl"><small>EDIT KARTU · 編集</small><b>Edit Card <em>' +
            esc(it.jp) +
            "</em></b></div>" +
            "</div>" +
            '<div class="mk-ed-sep"><span>✿</span></div>' +
            '<div class="mk-ed-field">' +
            '<label class="mk-ed-lbl"><i>語</i>Kata Jepang</label>' +
            '<input type="text" class="mk-inp" data-f="jp" value="' +
            esc(it.jp) +
            '" placeholder="Kata Jepang">' +
            "</div>" +
            '<div class="mk-ed-field">' +
            '<label class="mk-ed-lbl"><i>読</i>Bacaan / Romaji</label>' +
            '<input type="text" class="mk-inp" data-f="reading" value="' +
            esc(it.reading || "") +
            '" placeholder="Bacaan / romaji">' +
            "</div>" +
            '<div class="mk-ed-field">' +
            '<label class="mk-ed-lbl"><i>札</i>Tag Kotoba</label>' +
            '<div class="mk-dd-wrap">' +
            '<button type="button" class="mk-dd-btn" data-mk-tagpick="' +
            esc(it.id) +
            '" title="Pilih tag">' +
            '<span class="mk-hanko mk-dd-ico">' +
            esc(tagIcon) +
            "</span>" +
            '<span class="mk-dd-txt">' +
            esc(tagName) +
            "</span>" +
            '<span class="mk-dd-chev">▾</span>' +
            "</button>" +
            '<input type="hidden" data-f="source" value="' +
            esc(tagName) +
            '">' +
            '<input type="hidden" data-f="sourceIcon" value="' +
            esc(tagIcon) +
            '">' +
            "</div>" +
            "</div>" +
            '<div class="mk-ed-field">' +
            '<label class="mk-ed-lbl"><i>意</i>Arti Indonesia</label>' +
            '<input type="text" class="mk-inp" data-f="idMean" value="' +
            esc(it.idMean) +
            '" placeholder="Arti Indonesia">' +
            "</div>" +
            '<input type="hidden" data-f="note" value="' +
            esc(it.note || "") +
            '">' +
            '<input type="hidden" data-f="example" value="' +
            esc(it.example || "") +
            '">' +
            '<input type="hidden" data-f="mnemonic" value="' +
            esc(it.mnemonic || "") +
            '">' +
            '<div class="mk-ed-foot">' +
            '<button type="button" class="mk-cancel-btn" data-mk-cancel-edit="' +
            esc(it.id) +
            '">✕ Batal</button>' +
            '<button type="button" class="mk-save-btn" data-mk-save-edit="' +
            esc(it.id) +
            '">Simpan Perubahan ✓</button>' +
            "</div>" +
            "</div>" +
            "</div>"
          );
        }

        const giftBadgeHtml =
          it.isGifted && it.fromName
            ? '<div class="mk-gift-sender-tag">🎁 Kiriman dari ' +
              esc(it.fromName) +
              "</div>"
            : "";

        return (
          '<div class="mk-item' +
          (it.isGifted ? " gifted" : "") +
          '">' +
          giftBadgeHtml +
          '<div class="mk-item-bar">' +
          '<div class="mk-bar-left"><span class="mk-cat-tag"><span class="mk-cat-ico">' +
          esc(tagIcon) +
          '</span><span class="mk-cat-txt">' +
          esc(tagName) +
          "</span></span></div>" +
          '<div class="mk-item-acts">' +
          '<button type="button" class="mk-act-btn mk-act-say" data-mk-say="' +
          esc(it.jp) +
          '" title="Putar suara">🔊</button>' +
          '<button type="button" class="mk-act-btn mk-act-gift" data-mk-gift="' +
          esc(it.id) +
          '" title="Kirim ke user lain">📤</button>' +
          '<button type="button" class="mk-act-btn mk-act-edit" data-mk-edit="' +
          esc(it.id) +
          '" title="Edit kotoba">✏️</button>' +
          '<button type="button" class="mk-act-btn mk-act-del" data-mk-del="' +
          esc(it.id) +
          '" title="Hapus kotoba">🗑️</button>' +
          "</div>" +
          "</div>" +
          '<div class="mk-item-top">' +
          '<span class="mk-jp">' +
          esc(it.jp) +
          "</span>" +
          (it.reading
            ? '<span class="mk-read">(' + esc(it.reading) + ")</span>"
            : "") +
          "</div>" +
          '<div class="mk-foot"><div class="mk-mean">' +
          esc(it.idMean) +
          "</div>" +
          '<button type="button" class="mk-learn" data-mk-open="' +
          esc(it.id) +
          '">Pelajari ›</button></div>' +
          "</div>"
        );
      })
      .join("");
  }

  /* Kiriman kotoba baru: tidak lagi tampil di Setting. Jumlah yang belum dibaca dikirim ke tombol "Kotoba Saya" di menu bawah (nav-bawah.js) lewat event "hana:gifts". Begitu halaman Kotoba Saya terbuka, semua kiriman otomatis ditandai sudah dibaca. */
  function refreshSettingsGiftInfo() {
    const seenSet = getSeenGiftIds();
    const sec = $("myKotobaScreen");
    const onKotobaPage = !!(sec && sec.classList.contains("active"));
    if (onKotobaPage && incomingGiftsCache.length) {
      incomingGiftsCache.forEach((g) => {
        if (g && g.giftId) seenSet.add(g.giftId);
      });
      saveSeenGiftIds(seenSet);
    }
    const unread =
      getUserKey() === "guest"
        ? 0
        : incomingGiftsCache.filter(
            (g) => g && g.giftId && !seenSet.has(g.giftId)
          ).length;
    window.__hanaUnreadGifts = unread;
    try {
      document.dispatchEvent(
        new CustomEvent("hana:gifts", { detail: { count: unread } })
      );
    } catch (_) {}
  }

  function applyProfileTabVisibility() {
    const form = $("profileForm");
    if (!form) return;

    const isOverview = profileActiveTab === "overview";
    const tabOvBtn = $("psTabOverview");
    const tabEdBtn = $("psTabEdit");
    if (tabOvBtn) tabOvBtn.classList.toggle("active", isOverview);
    if (tabEdBtn) tabEdBtn.classList.toggle("active", !isOverview);

    const hubCard = $("psHubCard");
    const heroCard = $("psHeroCard");
    const editWrap = $("psEditWrap");

    if (hubCard) hubCard.classList.toggle("ps-panel-hidden", !isOverview);
    if (heroCard) heroCard.classList.toggle("ps-panel-hidden", isOverview);
    if (editWrap) editWrap.classList.toggle("ps-panel-hidden", isOverview);
  }

  function enhanceProfilSayaModal() {
    ensureStyles();
    const modal = $("profileModal");
    const form = $("profileForm");
    if (!modal || !form) return;

    const badge = modal.querySelector(".modal-badge, .auth-pill");
    if (badge) {
      badge.classList.add("ps-title-badge");
      badge.textContent = "🌸 PROFIL SAYA · マイプロフィール";
    }

    const authHead = form.querySelector(".auth-head");

    // Hero: blok avatar + nama + teks "Ubah nama..." dibungkus jadi satu kartu estetik
    if (authHead && !$("psHeroCard")) {
      authHead.id = "psHeroCard";
      authHead.classList.add("ps-hero-card");
      const pills = document.createElement("div");
      pills.id = "psHeroPills";
      pills.className = "ps-hero-pills";
      authHead.appendChild(pills);
    }

    if (!$("psEditWrap")) {
      const wrap = document.createElement("div");
      wrap.id = "psEditWrap";
      wrap.className = "ps-edit-wrap";

      const remaining = Array.from(form.children).filter(
        (el) =>
          !["psHeroCard", "psEditWrap"].includes(el.id) &&
          !el.classList.contains("set-session-card")
      );

      remaining.forEach((el) => wrap.appendChild(el));
      form.appendChild(wrap);

      const avPicker = $("profIconGrid");
      if (avPicker) avPicker.classList.add("ps-av-strip");

      // Grid 2-2-1: [Nama | PIN lama] [PIN baru | Ulangi PIN] lalu tombol Simpan sendiri
      const mkField = (id, labelText) => {
        const inp = $(id);
        if (!inp) return null;
        const box = document.createElement("div");
        box.className = "ps-field";
        let lbl = form.querySelector('label[for="' + id + '"]');
        if (!lbl) {
          lbl = document.createElement("label");
          lbl.className = "field-lbl";
          lbl.setAttribute("for", id);
        }
        lbl.textContent = labelText;
        box.appendChild(lbl);
        box.appendChild(inp);
        return box;
      };

      const fName = mkField("profNameInput", "Nama Baru");
      const fOld = mkField("profOldPin", "PIN Saat Ini");
      const fNew = mkField("profNewPin", "PIN Baru");
      const fNew2 = mkField("profNewPin2", "Ulangi PIN Baru");

      if (fName && fOld && fNew && fNew2 && avPicker) {
        const grid221 = document.createElement("div");
        grid221.id = "psFormGrid";
        grid221.className = "ps-2col-grid";
        grid221.appendChild(fName);
        grid221.appendChild(fOld);
        grid221.appendChild(fNew);
        grid221.appendChild(fNew2);

        const hint = document.createElement("div");
        hint.className = "ps-form-hint";
        hint.textContent =
          "🔒 PIN lama wajib diisi hanya kalau mau ganti PIN. Kosongkan PIN baru jika PIN tidak diubah.";
        grid221.appendChild(hint);

        avPicker.insertAdjacentElement("afterend", grid221);
      }
    }

    refreshSettingsBadge();
    refreshSettingsGiftInfo();
    applyProfileTabVisibility();
  }

  function refreshSettingsBadge() {
    const countEl = $("mkSettingsCount");
    if (countEl) {
      countEl.textContent = `${ loadLocal().length } kata tersimpan · ${getUserLabel()}`;
    }
    const heroPills = $("psHeroPills");
    if (heroPills) {
      heroPills.innerHTML =
        '<span class="ps-hero-pill">👤 ' +
        esc(getUserLabel()) +
        "</span>" +
        '<span class="ps-hero-pill">📓 ' +
        loadLocal().length +
        " Kotoba</span>" +
        '<span class="ps-hero-pill">🔐 Akun Pribadi</span>';
    }
  }

  function injectIntoSettings() {
    const form = $("profileForm");
    if (!form) return;

    try {
      enhanceProfilSayaModal();
    } catch (err) {
      console.warn("[kotoba-pribadi] makeover profil dilewati:", err);
    }
    refreshSettingsBadge();
    syncFromCloud(true);
  }

  function openMyKotoba() {
    ensureScreen();
    stateFilter = "all";
    stateQuery = "";
    seenSpotlightIds.clear();
    const sInp = $("mkSearch");
    if (sInp) sInp.value = "";
    itemsCache = loadLocal();
    updateLivePreview();
    renderListOnly();
    showScreen("myKotobaScreen");
    refreshSettingsGiftInfo();

    try {
      if (
        !pushedHistory &&
        window.history &&
        typeof window.history.pushState === "function"
      ) {
        window.history.pushState(HISTORY_TAG, "", window.location.href);
        pushedHistory = true;
      }
    } catch (_) {}

    syncFromCloud(false);
  }

  window.addEventListener("popstate", () => {
    const sec = $("myKotobaScreen");
    const isActive = !!(sec && sec.classList.contains("active"));
    pushedHistory = false;
    if (isActive) {
      leaveMyKotobaTo("home");
    }
  });

  window.openMyKotoba = openMyKotoba;

  // Pemicu makeover modal Pengaturan.
  // Tidak bergantung pada satu tombol ⚙️ tertentu (kalau tombolnya diganti/di-render ulang
  // oleh kode lain, listener langsung di tombol bisa hilang). Ada 2 jalur:
  // 1) klik di mana pun pada #profileBtn (event delegation di document)
  // 2) memantau #profileModal: begitu class "open" muncul, makeover dijalankan
  let profileModalWasOpen = false;
  let enhanceTimers = [];

  function scheduleProfileEnhance() {
    enhanceTimers.forEach(clearTimeout);
    enhanceTimers = [
      setTimeout(injectIntoSettings, 80),
      setTimeout(injectIntoSettings, 260),
      setTimeout(injectIntoSettings, 700),
    ];
  }

  function onProfileModalState() {
    const m = $("profileModal");
    const isOpen = !!(m && m.classList.contains("open"));
    if (isOpen && !profileModalWasOpen) {
      profileActiveTab = "edit";
      scheduleProfileEnhance();
    }
    profileModalWasOpen = isOpen;
  }

  function setupTrigger() {
    document.addEventListener(
      "click",
      (e) => {
        const t = e.target;
        if (t && t.closest && t.closest("#profileBtn")) {
          profileActiveTab = "edit";
          scheduleProfileEnhance();
        }
      },
      true
    );

    try {
      const mo = new MutationObserver((muts) => {
        for (const mu of muts) {
          if (mu.target && mu.target.id === "profileModal") {
            onProfileModalState();
            break;
          }
        }
      });
      mo.observe(document.body, {
        attributes: true,
        subtree: true,
        attributeFilter: ["class"],
      });
    } catch (_) {}

    // Kalau modal sudah terbuka saat script ini dimuat
    onProfileModalState();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", setupTrigger);
  } else {
    setupTrigger();
  }

  // Cek kiriman kotoba baru (untuk badge di menu bawah) saat app dibuka & saat kembali ke app
  function checkGiftsQuietly() {
    try {
      if (getUserKey() !== "guest") syncIncomingGifts(true);
    } catch (_) {}
  }
  setTimeout(checkGiftsQuietly, 1800);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") checkGiftsQuietly();
  });
})();