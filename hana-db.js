/* Hana Drill — hana-db.js
   Penghubung ke Firebase Realtime Database lewat REST (cara yang sama dengan papan.js).
   Dipakai partikel.js, bunpou.js, dan custom-warna.js supaya progres & warna tersimpan di akun,
   walaupun cache browser dihapus. Menyediakan window.HanaDB.ref(path) dengan set / once / on / off. */
(function () {
  "use strict";
  var DB = "https://hana-drill-default-rtdb.asia-southeast1.firebasedatabase.app";
  var POLL_MS = 6000;
  var pending = 0;
  var lastWrite = 0;

  function url(path) {
    return DB + "/" + String(path).replace(/^\/+|\/+$/g, "") + ".json";
  }
  function getJson(path) {
    var c = new AbortController();
    var t = setTimeout(function () { c.abort(); }, 9500);
    return fetch(url(path), { signal: c.signal })
      .then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      })
      .then(function (v) { clearTimeout(t); return v; }, function (e) { clearTimeout(t); throw e; });
  }
  function snapOf(v) {
    return { val: function () { return v === undefined ? null : v; }, exists: function () { return v !== null && v !== undefined; } };
  }

  function ref(path) {
    var timer = 0;
    var cbs = [];
    var last;
    var first = true;
    var busy = false;

    function tick() {
      if (busy || !cbs.length) return;
      busy = true;
      getJson(path)
        .then(function (v) {
          busy = false;
          if (!cbs.length) return;
          /* jangan menimpa perubahan yang baru saja disimpan dari perangkat ini */
          if (pending > 0 || Date.now() - lastWrite < 4000) return;
          var s = JSON.stringify(v === undefined ? null : v);
          if (!first && s === last) return;
          first = false;
          last = s;
          var snap = snapOf(v);
          cbs.slice().forEach(function (f) { try { f(snap); } catch (_) {} });
        })
        .catch(function () { busy = false; });
    }

    return {
      set: function (val) {
        pending++;
        lastWrite = Date.now();
        var p = fetch(url(path), val === null || val === undefined ? { method: "DELETE" } : { method: "PUT", body: JSON.stringify(val) })
          .then(function (r) {
            if (!r.ok) throw new Error("HTTP " + r.status);
            return null;
          });
        var done = function () { pending = Math.max(0, pending - 1); lastWrite = Date.now(); };
        p.then(done, done);
        return p;
      },
      once: function () {
        return getJson(path).then(snapOf);
      },
      on: function (evt, cb) {
        if (evt !== "value" || typeof cb !== "function") return cb;
        cbs.push(cb);
        if (!timer) {
          tick();
          timer = setInterval(tick, POLL_MS);
        }
        return cb;
      },
      off: function () {
        cbs = [];
        if (timer) clearInterval(timer);
        timer = 0;
        first = true;
        last = undefined;
      }
    };
  }

  window.HanaDB = { ref: ref };
})();
