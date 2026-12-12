/* Hana Drill — segarkan.js
   Tombol "Bersihkan Cache" di Pengaturan: ambil ulang semua file aplikasi versi terbaru.
   Login, pilihan warna, sampul, dan data akun TIDAK dihapus. */
(function () {
  "use strict";
  var modal = document.getElementById("profileModal");
  if (!modal) return;

  /* kartu dibuat di sini dan ditaruh di bawah form (sebelum tombol Simpan); dipasang ulang kalau skrip lain menyusun ulang popup */
  var card = document.createElement("div");
  card.id = "segarCard";
  card.style.cssText = "display:block!important;margin:0 0 14px;padding:14px;border-radius:18px;border:2px solid var(--line);background:var(--s2);text-align:left";
  card.innerHTML =
    '<b style="display:block;font-size:13.5px;color:var(--ink)">🧹 Bersihkan Cache</b>' +
    '<span id="segarInfo" style="display:block;margin:4px 0 10px;font-size:11.5px;line-height:1.5;color:var(--muted)">Ambil versi aplikasi terbaru. Login, warna, sampul, dan data akunmu tetap aman.</span>' +
    '<button type="button" id="segarBtn" style="display:block;width:100%;padding:11px;border-radius:12px;background:transparent;color:var(--pink2);border:2px solid var(--pink2);font-weight:900">Bersihkan &amp; Muat Ulang</button>';
  /* pemisah: garis - label - garis, di atas kartu */
  var divider = document.createElement("div");
  divider.id = "segarDivider";
  divider.setAttribute("aria-hidden", "true");
  divider.style.cssText = "display:flex!important;align-items:center;gap:10px;margin:18px 0 14px;padding:0";
  divider.innerHTML =
    '<span style="flex:1;height:2px;border-radius:2px;background:var(--line)"></span>' +
    '<span style="font-size:10.5px;font-weight:900;letter-spacing:.14em;color:var(--muted);text-transform:uppercase">Perawatan Aplikasi</span>' +
    '<span style="flex:1;height:2px;border-radius:2px;background:var(--line)"></span>';
  var btn = card.querySelector("#segarBtn"), info = card.querySelector("#segarInfo");

  /* cari catatan "PIN lama wajib diisi..." lalu naik sampai sejajar dengan tombol Simpan */
  function findNoteAnchor(save) {
    var form = document.getElementById("profileForm") || modal, hit = null;
    form.querySelectorAll("*").forEach(function (el) {
      if (el === card || card.contains(el)) return;
      if (el.textContent.indexOf("PIN lama wajib") < 0) return;
      if (!hit || hit.contains(el)) hit = el; /* ambil elemen paling dalam */
    });
    while (hit && hit.parentNode && hit.parentNode !== save.parentNode) hit = hit.parentNode;
    return hit && hit.parentNode === save.parentNode ? hit : null;
  }

  /* elemen kosong di antara kartu dan tombol Simpan (penyebab ruang kosong) dirapatkan */
  function tightenGap(save) {
    var e = card.nextElementSibling;
    while (e && e !== save) {
      if (e.id !== "profErr" && !e.textContent.trim() && !e.querySelector("input,button,img,svg,canvas,select,textarea")) {
        e.style.setProperty("height", "auto", "important");
        e.style.setProperty("min-height", "0", "important");
        e.style.setProperty("margin", "0", "important");
        e.style.setProperty("padding", "0", "important");
      }
      e = e.nextElementSibling;
    }
  }

  function place() {
    /* garis + kartu ditaruh tepat setelah catatan PIN, sebelum tombol "Simpan Perubahan Pengaturan" */
    var save = document.getElementById("profSaveBtn");
    if (save && save.parentNode) {
      var anchor = findNoteAnchor(save);
      var inPlace = anchor
        ? anchor.nextElementSibling === divider && divider.nextElementSibling === card
        : card.nextElementSibling === save && divider.nextElementSibling === card;
      if (!inPlace) {
        if (anchor) {
          save.parentNode.insertBefore(divider, anchor.nextSibling);
          save.parentNode.insertBefore(card, divider.nextSibling);
        } else {
          save.parentNode.insertBefore(divider, save);
          save.parentNode.insertBefore(card, save);
        }
      }
      tightenGap(save);
      return;
    }
    if (modal.contains(card)) return;
    var box = modal.querySelector(".modal-card") || modal;
    box.appendChild(divider);
    box.appendChild(card);
  }
  place();
  new MutationObserver(place).observe(modal, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });

  function fileList() {
    var urls = [location.href.split("#")[0]];
    document.querySelectorAll('script[src],link[rel="stylesheet"]').forEach(function (el) {
      urls.push(el.src || el.href);
    });
    /* gambar & file lain yang sudah dipakai halaman ini */
    try { performance.getEntriesByType("resource").forEach(function (e) { urls.push(e.name); }); } catch (_) {}
    return urls.filter(function (u, i) {
      return u.indexOf(location.origin + "/") === 0 && urls.indexOf(u) === i;
    });
  }

  btn.addEventListener("click", function () {
    if (!navigator.onLine) { info.textContent = "Kamu lagi offline. Sambungkan internet dulu ya."; return; }
    btn.disabled = true;
    info.textContent = "Membersihkan cache…";
    var clearCaches = window.caches
      ? caches.keys().then(function (ks) { return Promise.all(ks.map(function (k) { return caches.delete(k); })); })
      : Promise.resolve();
    clearCaches
      .catch(function () {})
      .then(function () {
        info.textContent = "Mengambil versi terbaru…";
        /* cache:"reload" = ambil dari server dan timpa salinan lama di browser */
        return Promise.all(fileList().map(function (u) {
          return fetch(u, { cache: "reload" }).catch(function () {});
        }));
      })
      .then(function () { location.reload(); });
  });
})();
