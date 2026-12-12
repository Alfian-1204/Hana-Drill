/* Hana Drill — segarkan.js
   Tombol "Bersihkan Cache" di Pengaturan: ambil ulang semua file aplikasi versi terbaru.
   Login, pilihan warna, sampul, dan data akun TIDAK dihapus. */
(function () {
  "use strict";
  var modal = document.getElementById("profileModal");
  if (!modal) return;

  /* kartu dibuat di sini dan ditaruh di bawah kartu sesi; dipasang ulang kalau skrip lain menyusun ulang popup */
  var card = document.createElement("div");
  card.id = "segarCard";
  card.style.cssText = "display:block!important;margin:0 0 14px;padding:14px;border-radius:18px;border:2px solid var(--line);background:var(--s2);text-align:left";
  card.innerHTML =
    '<b style="display:block;font-size:13.5px;color:var(--ink)">🧹 Bersihkan Cache</b>' +
    '<span id="segarInfo" style="display:block;margin:4px 0 10px;font-size:11.5px;line-height:1.5;color:var(--muted)">Ambil versi aplikasi terbaru. Login, warna, sampul, dan data akunmu tetap aman.</span>' +
    '<button type="button" id="segarBtn" style="display:block;width:100%;padding:11px;border-radius:12px;background:var(--pink2);color:var(--s);font-weight:900">Bersihkan &amp; Muat Ulang</button>';
  var btn = card.querySelector("#segarBtn"), info = card.querySelector("#segarInfo");

  function place() {
    if (modal.contains(card)) return;
    var out = document.getElementById("setLogoutBtn");
    var session = out && out.closest(".set-session-card");
    var box = modal.querySelector(".modal-card") || modal;
    if (session && session.parentNode) session.parentNode.insertBefore(card, session.nextSibling);
    else box.appendChild(card);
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
