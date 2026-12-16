/* Hana Drill — rak-bunpou.js (v2.4)
   Tambahan tampilan Buku Bunpou, tanpa mengubah catatan-bunpou.js / .css:
   1) lebih dari 8 catatan = dibagi per halaman, digeser kanan/kiri
   2) kartu filter tetap menempel di atas
   3) v2.0 — tab Terbaru | Terlama | CARI (cari judul buku + isi/kata di dalam buku),
      tombol kunci (Pengaturan API) pindah ke samping tab,
      tombol Cadangan: BACKUP & RESTORE semua buku beserta isinya,
      ikon mata bawaan HP di kolom API Key dihilangkan.
   4) v2.3 — UI hasil pencarian dipercantik (kartu hasil, kata tersorot, tampilan awal & kosong).
   5) v2.4 — UI "Pencarian terakhir" dipercantik (panel kartu, ikon bulat, baris riwayat beranimasi).
      Logika pencarian, backup/restore, dan pengaturan kuota / model Gemini / prompt /
      struktur Firebase TIDAK diubah. */
(function(){
'use strict';
const PER_HALAMAN=8;
const DB_URL='https://hana-drill-default-rtdb.asia-southeast1.firebasedatabase.app';
const AUTH_KEY='hana_auth_v7';
const RECENT_KEY='hana_bunpou_cari_v1';
const LAST_KEY='hana_bunpou_bak_v1';
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const css=document.createElement('style');
css.textContent=`
#bnPage #bnFilter{position:sticky;z-index:4;box-shadow:var(--shadow)}
.rk-hint{grid-column:1/-1;text-align:center;padding:0 4px}
.rk-hint .j{display:flex;align-items:center;gap:10px;font-size:11px;font-weight:900;letter-spacing:.16em;text-transform:uppercase;color:var(--pink2)}
.rk-hint .j::before,.rk-hint .j::after{content:"";flex:1;height:1.5px;background:linear-gradient(90deg,transparent,var(--pink2))}
.rk-hint .j::after{transform:scaleX(-1)}
.rk-hint p{margin:6px 0 8px;font-size:13px;font-weight:800;color:var(--ink)}
.rk-hint p i{margin:0 8px;color:var(--pink2)}
.rk-dots{display:flex;justify-content:center;gap:6px}
.rk-dots i{width:7px;height:7px;border-radius:99px;background:var(--line);transition:width .25s}
.rk-dots i.on{width:22px;background:var(--grad)}
.rk-pages{grid-column:1/-1;display:flex;gap:20px;min-width:0;margin-left:-10px;overflow-x:auto;scroll-snap-type:x mandatory;overscroll-behavior-x:contain;scrollbar-width:none}
.rk-pages::-webkit-scrollbar{display:none}
.rk-page{flex:0 0 100%;box-sizing:border-box;scroll-snap-align:start;scroll-snap-stop:always;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-content:start;gap:22px 18px;padding:2px 6px 28px 10px}

/* ===== v2.0: baris atas filter (tab + kunci + cadangan) ===== */
#bnPage #bnFilter .bn-fl-top{display:none}
#bnPage .rk-top{display:flex;align-items:center;gap:8px}
#bnPage .rk-seg{position:relative;flex:1;min-width:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));padding:4px;border-radius:99px;border:1.5px solid var(--line);background:color-mix(in srgb,var(--ink) 5%,transparent)}
#bnPage .rk-thumb{position:absolute;top:4px;bottom:4px;left:4px;width:calc((100% - 8px)/3);border-radius:99px;background:var(--grad);box-shadow:0 4px 12px rgba(0,0,0,.2);transition:transform .38s cubic-bezier(.34,1.3,.5,1)}
#bnPage .rk-seg[data-t="old"] .rk-thumb{transform:translateX(100%)}
#bnPage .rk-seg[data-t="cari"] .rk-thumb{transform:translateX(200%)}
#bnPage .rk-seg button{position:relative;z-index:1;display:flex;align-items:center;justify-content:center;gap:4px;min-height:40px;padding:0 2px;border:0;border-radius:99px;background:none;font-family:inherit;font-size:12px;font-weight:900;color:var(--muted);cursor:pointer;white-space:nowrap;overflow:hidden;transition:color .25s;-webkit-tap-highlight-color:transparent}
#bnPage .rk-seg button i{font-size:11px}
#bnPage .rk-seg button.on{color:var(--rk-on,#fff)}
@media (max-width:350px){#bnPage .rk-seg button i{display:none}}
#bnPage .rk-ib{flex:none;width:42px;height:42px;border:0;border-radius:50%;display:grid;place-items:center;cursor:pointer;color:var(--rk-on,#fff);background:var(--grad);font-size:15px;box-shadow:0 4px 12px rgba(0,0,0,.18);-webkit-tap-highlight-color:transparent;transition:transform .15s}
#bnPage .rk-ib:active{transform:scale(.92)}
#bnPage .rk-ib.alt{color:inherit;background:color-mix(in srgb,var(--ink) 6%,transparent);border:1.5px solid var(--line);box-shadow:none}
#bnPage .rk-status{display:none;margin:9px 4px 0;font-size:11.5px;font-weight:800;color:var(--muted)}
#bnPage .rk-status.on{display:block}
#bnPage .rk-status i{margin-right:5px;color:var(--pink2)}

/* ===== pencarian (kolom ketik) ===== */
#bnPage .rk-search{display:grid;grid-template-rows:0fr;opacity:0;margin-top:0;visibility:hidden;pointer-events:none;transition:grid-template-rows .32s cubic-bezier(.3,.9,.3,1),opacity .24s,margin-top .32s,visibility 0s .32s}
#bnPage .rk-search.on{grid-template-rows:1fr;opacity:1;margin-top:10px;visibility:visible;pointer-events:auto;transition-delay:0s}
#bnPage .rk-sin{min-height:0;overflow:hidden;display:flex;align-items:center;gap:8px}
#bnPage .rk-sbox{flex:1;min-width:0;position:relative;display:flex;align-items:center;height:46px;border-radius:99px;border:1.5px solid var(--line);background:color-mix(in srgb,var(--ink) 4%,transparent);transition:border-color .2s}
#bnPage .rk-sbox:focus-within{border-color:var(--pink2)}
#bnPage .rk-sic{position:absolute;left:16px;top:50%;margin-top:-7px;font-size:14px;line-height:14px;color:var(--pink2);pointer-events:none}
#bnPage #rkQ{flex:1;min-width:0;height:100%;border:0;outline:0;border-radius:99px;background:transparent;color:inherit;font-family:inherit;font-size:15px;font-weight:700;padding:0 6px 0 41px;-webkit-appearance:none;appearance:none}
#bnPage #rkQ::placeholder{color:var(--muted);opacity:.85;font-weight:600}
#bnPage #rkQ::-webkit-search-cancel-button,#bnPage #rkQ::-webkit-search-decoration{display:none;-webkit-appearance:none}
#bnPage .rk-clr{flex:none;width:26px;height:26px;margin-right:10px;border:0;border-radius:50%;display:grid;place-items:center;cursor:pointer;font-size:11px;color:var(--muted);background:color-mix(in srgb,var(--ink) 12%,transparent);transform:scale(.3);opacity:0;pointer-events:none;transition:transform .2s,opacity .2s}
#bnPage .rk-sbox.has .rk-clr{transform:scale(1);opacity:1;pointer-events:auto}
#bnPage .rk-close{flex:none;height:46px;padding:0 14px 0 8px;border-radius:99px;border:1.5px solid var(--line);background:transparent;display:flex;align-items:center;gap:7px;font-family:inherit;font-size:12.5px;font-weight:900;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
#bnPage .rk-close i{width:28px;height:28px;display:grid;place-items:center;border-radius:50%;background:var(--grad);color:var(--rk-on,#fff);font-size:11px}

/* ===== v2.3: area hasil pencarian ===== */
#bnListV #rkRes{display:none;padding:14px 2px 28px}
#bnListV.rk-on #bnShelf{display:none}
#bnListV.rk-on #rkRes{display:block}
#bnListV.rk-on #bnChips{display:none}
#bnListV.rk-on #bnFilter #rkStatus{display:none!important}

/* ringkasan jumlah hasil */
.rk-rh{display:flex;align-items:center;gap:10px;margin:2px 4px 14px;padding:9px 10px 9px 14px;border-radius:99px;border:1.5px solid var(--line);background:color-mix(in srgb,var(--pink2) 9%,transparent);font-size:12.5px;font-weight:800;color:inherit;animation:rkIn .3s both}
.rk-rh>span{flex:none;display:flex;align-items:center;gap:7px}
.rk-rh>span i{color:var(--pink2);font-size:13px}
.rk-rh b{display:inline-grid;place-items:center;min-width:24px;height:24px;padding:0 7px;border-radius:99px;font-size:12.5px;font-weight:900;color:var(--rk-on,#fff);background:var(--grad)}
.rk-rh em{flex:1;height:0;border-top:1.5px dashed var(--line);min-width:6px}
.rk-rh small{flex:0 1 auto;font-size:11.5px;font-weight:900;max-width:44%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:4px 11px;border-radius:99px;background:color-mix(in srgb,var(--ink) 7%,transparent)}

/* kartu hasil */
.rk-card{display:flex;align-items:stretch;gap:13px;width:100%;box-sizing:border-box;text-align:left;font-family:inherit;color:inherit;cursor:pointer;margin:0 0 14px;padding:14px 12px 14px 14px;position:relative;border-radius:22px;border:1.5px solid var(--line);background:linear-gradient(160deg,color-mix(in srgb,var(--pink2) 9%,transparent),color-mix(in srgb,var(--ink) 3%,transparent) 55%);box-shadow:0 8px 20px rgba(0,0,0,.07);overflow:hidden;animation:rkIn .42s cubic-bezier(.2,.9,.3,1) both;-webkit-tap-highlight-color:transparent;transition:transform .18s,box-shadow .2s,border-color .2s}
.rk-card:active{transform:scale(.982);border-color:var(--pink2);box-shadow:0 3px 10px rgba(0,0,0,.1)}
.rk-card::before{content:"";position:absolute;right:-34px;top:-34px;width:110px;height:110px;border-radius:50%;background:var(--grad);opacity:.1;pointer-events:none}
.rk-bk{flex:none;position:relative;width:46px;height:58px;margin-top:1px;border-radius:7px 13px 13px 7px;display:grid;place-items:center;font-size:18px;color:var(--rk-on,#fff);background:var(--grad);box-shadow:0 6px 14px rgba(0,0,0,.2),inset 5px 0 0 rgba(255,255,255,.22)}
.rk-bk::after{content:"";position:absolute;left:5px;top:8px;bottom:8px;width:2px;border-radius:2px;background:rgba(255,255,255,.35)}
.rk-bk b{position:absolute;right:-7px;top:-7px;min-width:22px;height:22px;padding:0 5px;box-sizing:border-box;border-radius:99px;display:grid;place-items:center;font-size:11px;font-weight:900;line-height:1;color:var(--rk-on,#fff);background:var(--grad);border:2px solid var(--rk-surf,#fff);box-shadow:0 3px 8px rgba(0,0,0,.22)}
.rk-bd{flex:1;min-width:0;display:block}
.rk-ct{margin:0 0 8px;font-size:16px;font-weight:900;line-height:1.3;word-break:break-word}
.rk-tg{display:inline-flex;align-items:center;gap:5px;margin:0 0 8px;padding:3px 10px;border-radius:99px;font-size:10.5px;font-weight:900;color:var(--pink2);border:1.5px solid color-mix(in srgb,var(--pink2) 45%,transparent);background:color-mix(in srgb,var(--pink2) 10%,transparent)}
.rk-tg i{font-size:10px}
.rk-sn{display:block;margin:0 0 7px;padding:9px 11px;border-radius:13px;font-size:13px;font-weight:600;line-height:1.65;word-break:break-word;color:color-mix(in srgb,var(--ink) 80%,transparent);background:color-mix(in srgb,var(--ink) 5%,transparent);border-left:3px solid var(--pink2)}
.rk-pg{display:inline-block;margin-right:7px;padding:1px 9px;border-radius:99px;font-size:10px;font-weight:900;color:var(--rk-on,#fff);background:var(--grad);vertical-align:1px}
.rk-meta{display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin-top:9px;font-size:11px;font-weight:800;color:var(--muted)}
.rk-meta span{display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:99px;background:color-mix(in srgb,var(--ink) 6%,transparent)}
.rk-meta i{margin:0;font-size:10.5px;color:var(--pink2)}
.rk-arr{flex:none;align-self:center;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;font-size:12px;color:var(--pink2);background:color-mix(in srgb,var(--pink2) 12%,transparent);transition:transform .2s}
.rk-card:active .rk-arr{transform:translateX(3px)}
.rk-hl{color:inherit;font-weight:900;border-radius:4px;padding:0 2px;background:linear-gradient(transparent 38%,rgba(255,213,0,.62) 38%)}

/* tampilan awal & kosong */
.rk-empty{text-align:center;padding:26px 20px 10px}
.rk-eo{position:relative;width:86px;height:86px;margin:0 auto 16px;border-radius:50%;display:grid;place-items:center;font-size:33px;color:var(--rk-on,#fff);background:var(--grad);box-shadow:0 0 0 9px color-mix(in srgb,var(--pink2) 14%,transparent),0 0 0 19px color-mix(in srgb,var(--pink2) 7%,transparent),0 14px 28px rgba(0,0,0,.22);animation:rkFloat 3.4s ease-in-out infinite}
.rk-em{font-size:46px;line-height:1.1}
.rk-empty h3{margin:10px 0 6px;font-size:18px;font-weight:900}
.rk-empty p{margin:0 auto;max-width:290px;font-size:13px;font-weight:600;line-height:1.6;color:var(--muted)}
.rk-empty .rk-retry{margin-top:14px}
.rk-tips{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin:16px 0 0}
.rk-tips span{display:inline-flex;align-items:center;gap:6px;padding:7px 13px;border-radius:99px;font-size:12px;font-weight:800;border:1.5px solid var(--line);background:color-mix(in srgb,var(--ink) 4%,transparent)}
.rk-tips i{font-size:11px;color:var(--pink2)}

/* ===== v2.4: PENCARIAN TERAKHIR (panel kartu + baris riwayat) ===== */
.rk-rcw{position:relative;margin:26px 2px 0;padding:14px 12px 12px;border-radius:24px;border:1.5px solid var(--line);background:linear-gradient(160deg,color-mix(in srgb,var(--pink2) 9%,transparent),color-mix(in srgb,var(--ink) 3%,transparent) 60%);box-shadow:0 8px 20px rgba(0,0,0,.06);overflow:hidden;animation:rkIn .42s cubic-bezier(.2,.9,.3,1) both}
.rk-rcw::before{content:"";position:absolute;right:-40px;top:-40px;width:120px;height:120px;border-radius:50%;background:var(--grad);opacity:.09;pointer-events:none}
.rk-rc-h{position:relative;display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 0 12px}
.rk-rc-t{display:flex;align-items:center;gap:11px;min-width:0}
.rk-rc-o{flex:none;width:38px;height:38px;border-radius:13px;display:grid;place-items:center;font-size:15px;color:var(--rk-on,#fff);background:var(--grad);box-shadow:0 6px 14px rgba(0,0,0,.18)}
.rk-rc-tx{min-width:0;display:block}
.rk-rc-tx b{display:block;font-size:14.5px;font-weight:900;line-height:1.2}
.rk-rc-tx small{display:block;margin-top:2px;font-size:11.5px;font-weight:700;color:var(--muted)}
.rk-rc-x{flex:none;display:inline-flex;align-items:center;gap:6px;min-height:34px;padding:0 13px;border-radius:99px;border:1.5px solid var(--line);background:color-mix(in srgb,var(--ink) 5%,transparent);font-family:inherit;font-size:11.5px;font-weight:900;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:transform .15s,border-color .2s}
.rk-rc-x:active{transform:scale(.94);border-color:var(--pink2)}
.rk-rc-x i{font-size:11px}
.rk-chips{position:relative;display:flex;flex-direction:column;gap:8px}
.rk-rc{display:flex;align-items:center;gap:11px;width:100%;box-sizing:border-box;padding:8px 12px 8px 8px;border-radius:99px;border:1.5px solid var(--line);background:color-mix(in srgb,var(--ink) 4%,transparent);font-family:inherit;font-size:14px;font-weight:800;color:inherit;text-align:left;cursor:pointer;-webkit-tap-highlight-color:transparent;animation:rkIn .38s cubic-bezier(.2,.9,.3,1) both;transition:transform .15s,border-color .2s,background .2s}
.rk-rc:active{transform:scale(.97);border-color:var(--pink2);background:color-mix(in srgb,var(--pink2) 12%,transparent)}
.rk-rc-i{flex:none;width:32px;height:32px;border-radius:50%;display:grid;place-items:center;font-size:12px;color:var(--rk-on,#fff);background:var(--grad);box-shadow:0 4px 10px rgba(0,0,0,.16)}
.rk-rc-w{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rk-rc-a{flex:none;font-size:11px;opacity:.7}

.rk-sk{height:112px;margin:0 0 14px;border-radius:22px;background:color-mix(in srgb,var(--ink) 7%,transparent);animation:rkPulse 1.1s ease-in-out infinite}
.rk-btnx{min-height:44px;padding:0 20px;border:0;border-radius:99px;font-family:inherit;font-size:13px;font-weight:900;color:var(--rk-on,#fff);background:var(--grad);cursor:pointer}

/* ===== kartu pemulihan (saat belum ada buku) ===== */
#bnListV .rk-rescue{display:none;align-items:center;gap:12px;margin:14px 0 24px;padding:14px;border-radius:20px;border:1.5px dashed var(--line);background:color-mix(in srgb,var(--ink) 4%,transparent)}
#bnListV .rk-rescue.on{display:flex}
.rk-ic{flex:none;width:44px;height:44px;border-radius:14px;display:grid;place-items:center;color:var(--rk-on,#fff);background:var(--grad);font-size:18px}
.rk-tx{flex:1;min-width:0}
.rk-rescue .rk-tx b{display:block;font-size:14px;font-weight:900}
.rk-rescue .rk-tx small{display:block;margin-top:2px;font-size:12px;font-weight:600;color:var(--muted)}
.rk-rescue button{flex:none;min-height:40px;padding:0 16px;border:0;border-radius:99px;font-family:inherit;font-size:12.5px;font-weight:900;color:var(--rk-on,#fff);background:var(--grad);cursor:pointer}

/* ===== sheet cadangan ===== */
.rk-sheet{position:fixed;left:0;right:0;top:0;bottom:0;z-index:200;display:flex;align-items:flex-end;justify-content:center;background:rgba(10,14,24,.52);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);opacity:0;visibility:hidden;pointer-events:none;transition:opacity .25s,visibility 0s .4s}
.rk-sheet.on{opacity:1;visibility:visible;pointer-events:auto;transition-delay:0s}
.rk-shc{position:relative;width:100%;max-width:520px;max-height:92%;overflow-y:auto;box-sizing:border-box;padding:10px 18px calc(22px + env(safe-area-inset-bottom,0px));border-radius:28px 28px 0 0;background:var(--rk-surf,#fff);color:inherit;box-shadow:0 -12px 40px rgba(0,0,0,.3);transform:translateY(105%);transition:transform .42s cubic-bezier(.2,.9,.25,1)}
.rk-sheet.on .rk-shc{transform:none}
.rk-grab{width:44px;height:5px;margin:0 auto 6px;border-radius:9px;background:color-mix(in srgb,currentColor 22%,transparent)}
.rk-sx{position:absolute;right:14px;top:16px;width:36px;height:36px;border:0;border-radius:50%;display:grid;place-items:center;cursor:pointer;font-size:14px;color:inherit;background:color-mix(in srgb,currentColor 10%,transparent)}
.rk-sheet.busy .rk-sx{display:none}
.rk-hero{text-align:center;padding:14px 20px 4px}
.rk-orb{width:68px;height:68px;margin:0 auto 12px;border-radius:50%;display:grid;place-items:center;font-size:27px;color:var(--rk-on,#fff);background:var(--grad);box-shadow:0 0 0 8px color-mix(in srgb,var(--pink2) 16%,transparent),0 10px 24px rgba(0,0,0,.22)}
.rk-hero h3{margin:0 0 6px;font-size:19px;font-weight:900}
.rk-hero p{margin:0 auto;max-width:330px;font-size:13px;font-weight:600;line-height:1.6;color:var(--muted)}
.rk-hero.sm{padding:6px 44px 0}
.rk-hero.sm .rk-orb{width:52px;height:52px;margin-bottom:8px;font-size:21px;box-shadow:0 0 0 6px color-mix(in srgb,var(--pink2) 16%,transparent),0 8px 18px rgba(0,0,0,.2)}
.rk-hero.sm h3{margin:0;font-size:17px}
.rk-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:16px 0 14px}
.rk-stats div{padding:12px 6px;text-align:center;border-radius:16px;border:1.5px solid var(--line);background:color-mix(in srgb,currentColor 4%,transparent)}
.rk-stats b{display:block;font-size:21px;font-weight:900;line-height:1.1}
.rk-stats small{display:block;margin-top:3px;font-size:11px;font-weight:800;color:var(--muted)}
.rk-act{display:flex;align-items:center;gap:13px;width:100%;box-sizing:border-box;margin:0 0 10px;padding:14px;border-radius:18px;border:0;text-align:left;font-family:inherit;color:var(--rk-on,#fff);background:var(--grad);cursor:pointer;box-shadow:0 8px 20px rgba(0,0,0,.18);-webkit-tap-highlight-color:transparent;transition:transform .15s}
.rk-act:active{transform:scale(.985)}
.rk-act.alt{color:inherit;background:color-mix(in srgb,currentColor 4%,transparent);border:1.5px solid var(--line);box-shadow:none}
.rk-act .rk-ic{width:46px;height:46px;border-radius:15px;font-size:19px;background:color-mix(in srgb,var(--rk-on,#fff) 22%,transparent)}
.rk-act.alt .rk-ic{background:var(--grad)}
.rk-act .rk-tx b{display:block;font-size:15px;font-weight:900}
.rk-act .rk-tx small{display:block;margin-top:2px;font-size:12px;font-weight:600;opacity:.85}
.rk-go{flex:none;font-size:13px;opacity:.7}
.rk-fine{margin:12px 6px 0;text-align:center;font-size:11.5px;font-weight:700;line-height:1.6;color:var(--muted)}
.rk-busy{text-align:center;padding:26px 10px 8px}
.rk-spin{width:56px;height:56px;margin:0 auto 16px;border-radius:50%;border:5px solid color-mix(in srgb,currentColor 12%,transparent);border-top-color:var(--pink2);animation:rkSpin .8s linear infinite}
.rk-busy h3{margin:0 0 5px;font-size:17px;font-weight:900}
.rk-busy p{margin:0 0 16px;font-size:13px;font-weight:600;color:var(--muted)}
.rk-bar{height:9px;border-radius:9px;overflow:hidden;background:color-mix(in srgb,currentColor 10%,transparent)}
.rk-bar i{display:block;height:100%;width:0;border-radius:9px;background:var(--grad);transition:width .35s}
.rk-res{text-align:center;padding:18px 10px 6px}
.rk-ric{width:70px;height:70px;margin:0 auto 14px;border-radius:50%;display:grid;place-items:center;font-size:29px;color:#fff;background:linear-gradient(135deg,#f0506e,#d6336c);animation:rkPop .5s cubic-bezier(.3,1.5,.5,1) both}
.rk-ric.ok{background:linear-gradient(135deg,#34c38f,#16a085)}
.rk-res h3{margin:0 0 6px;font-size:18px;font-weight:900}
.rk-res p{margin:0 auto;max-width:320px;font-size:13px;font-weight:600;line-height:1.6;color:var(--muted)}
.rk-file{display:flex;align-items:center;gap:11px;margin:14px 0;padding:12px 14px;border-radius:16px;border:1.5px solid var(--line);background:color-mix(in srgb,currentColor 4%,transparent)}
.rk-file .rk-ic{width:40px;height:40px;border-radius:12px;font-size:16px}
.rk-file b{display:block;font-size:13px;font-weight:900;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rk-file small{display:block;margin-top:2px;font-size:11.5px;font-weight:700;color:var(--muted)}
.rk-sum{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:0 0 14px}
.rk-sum div{padding:10px 4px;text-align:center;border-radius:14px;border:1.5px solid var(--line)}
.rk-sum b{display:block;font-size:19px;font-weight:900}
.rk-sum small{display:block;margin-top:2px;font-size:10.5px;font-weight:800;color:var(--muted)}
.rk-lbl{margin:2px 4px 8px;font-size:12px;font-weight:900;color:var(--muted)}
.rk-mode{display:flex;gap:12px;align-items:flex-start;width:100%;box-sizing:border-box;margin:0 0 10px;padding:14px;border-radius:16px;border:1.5px solid var(--line);background:transparent;text-align:left;font-family:inherit;color:inherit;cursor:pointer;transition:border-color .2s,background .2s}
.rk-mode.sel{border-color:var(--pink2);background:color-mix(in srgb,var(--pink2) 10%,transparent)}
.rk-mode .rd{flex:none;width:20px;height:20px;margin-top:1px;border-radius:50%;border:2px solid var(--line);display:grid;place-items:center}
.rk-mode.sel .rd{border-color:var(--pink2)}
.rk-mode.sel .rd::after{content:"";width:10px;height:10px;border-radius:50%;background:var(--pink2)}
.rk-mb{flex:1;min-width:0;display:block}
.rk-mt{display:flex;align-items:center;flex-wrap:wrap;gap:8px;font-size:14.5px;font-weight:900;line-height:1.3}
.rk-mt em{font-style:normal;padding:2px 9px;border-radius:99px;font-size:10.5px;font-weight:900;color:var(--rk-on,#fff);background:var(--grad)}
.rk-md{display:block;margin-top:5px;font-size:12.5px;font-weight:600;line-height:1.55;color:var(--muted)}
.rk-mr{display:flex;flex-wrap:wrap;gap:6px;margin-top:9px}
.rk-chip{padding:4px 11px;border-radius:99px;font-size:11.5px;font-weight:800;border:1.5px solid var(--line);background:color-mix(in srgb,currentColor 5%,transparent)}
.rk-chip.warn{color:#d6336c;border-color:rgba(240,80,110,.4);background:rgba(240,80,110,.1)}
.rk-warn{margin:0 0 12px;padding:12px 14px;border-radius:14px;font-size:12.5px;font-weight:700;line-height:1.6;color:#d6336c;background:rgba(240,80,110,.1);border:1.5px solid rgba(240,80,110,.35)}
.rk-btn{width:100%;min-height:50px;margin:0 0 9px;border:0;border-radius:16px;display:flex;align-items:center;justify-content:center;gap:8px;font-family:inherit;font-size:14.5px;font-weight:900;color:var(--rk-on,#fff);background:var(--grad);cursor:pointer;box-shadow:0 8px 20px rgba(0,0,0,.18)}
.rk-btn.ghost{color:inherit;background:transparent;border:1.5px solid var(--line);box-shadow:none}
.rk-btn.danger{color:#fff;background:linear-gradient(135deg,#f0506e,#d6336c)}
.rk-btn:disabled{opacity:.45;cursor:default}

/* ikon di atas warna tema: warna dipaksa mengikuti --rk-on (otomatis terang/gelap sesuai tema) */
#bnPage .rk-seg button.on i,#bnPage .rk-ib:not(.alt) i,#bnPage .rk-orb i,#bnPage .rk-ic i,#bnPage .rk-eo i,#bnPage .rk-bk i,#bnPage .rk-rc-o i,#bnPage .rk-rc-i i{color:var(--rk-on,#fff)!important;-webkit-text-fill-color:var(--rk-on,#fff)!important;background:none!important}
#bnPage .rk-close i{background:var(--grad)!important;color:var(--rk-on,#fff)!important;-webkit-text-fill-color:var(--rk-on,#fff)!important}
#bnPage .rk-ric i{color:#fff!important;-webkit-text-fill-color:#fff!important;background:none!important}
#bnPage .rk-ib.alt i,#bnPage .rk-sic,#bnPage .rk-clr i,#bnPage .rk-rc-x i{color:inherit!important;-webkit-text-fill-color:currentColor!important;background:none!important}
#bnPage .rk-sic{color:var(--pink2)!important;-webkit-text-fill-color:var(--pink2)!important}
#bnPage .rk-rh>span i,#bnPage .rk-tg i,#bnPage .rk-meta i,#bnPage .rk-arr i,#bnPage .rk-tips i,#bnPage .rk-rc-a{color:var(--pink2)!important;-webkit-text-fill-color:var(--pink2)!important;background:none!important}
#bnPage #bnChips{margin-top:10px}

/* ===== kolom API: hilangkan ikon mata bawaan HP ===== */
#bnKeyIn[data-rk]{-webkit-text-security:disc}
#bnKeyIn.rk-show{-webkit-text-security:none}
#bnKeyIn::-ms-reveal,#bnKeyIn::-ms-clear{display:none}
#bnKeyIn::-webkit-credentials-auto-fill-button{visibility:hidden;display:none!important;pointer-events:none;position:absolute;right:0}

@keyframes rkIn{from{opacity:0;transform:translateY(12px) scale(.98)}to{opacity:1;transform:none}}
@keyframes rkSpin{to{transform:rotate(360deg)}}
@keyframes rkPop{from{transform:scale(.3);opacity:0}to{transform:scale(1);opacity:1}}
@keyframes rkPulse{0%,100%{opacity:.55}50%{opacity:1}}
@keyframes rkFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}
@media (prefers-reduced-motion:reduce){.rk-card,.rk-rh,.rk-eo,.rk-ric,.rk-spin,.rk-sk,.rk-rcw,.rk-rc{animation:none}.rk-shc,.rk-thumb{transition:none}}
`;
document.head.appendChild(css);

/* ===================================================================== util ===================================================================== */
const getAuth=()=>{try{const raw=sessionStorage.getItem(AUTH_KEY)||localStorage.getItem(AUTH_KEY);if(!raw)return null;const o=JSON.parse(raw);return o&&o.key?o:null}catch(_){return null}};
const basePath=k=>'userBunpouNotes/'+encodeURIComponent(k);
async function fb(path,method,body,ms){
 const c=new AbortController(),t=setTimeout(()=>c.abort(),ms||20000);
 try{
  const r=await fetch(DB_URL+'/'+path+'.json',{method:method||'GET',body:body===undefined?undefined:JSON.stringify(body),signal:c.signal});
  if(!r.ok)throw new Error('HTTP '+r.status);
  return await r.json();
 }finally{clearTimeout(t)}
}
const toArr=x=>Array.isArray(x)?x:x&&typeof x==='object'?Object.keys(x).sort((a,b)=>a-b).map(k=>x[k]):[];
function secsOf(v){
 const out=[];
 toArr(v&&v.sections).forEach(s=>{if(s&&typeof s==='object'&&typeof s.text==='string'&&s.text.trim())out.push(s)});
 if(!out.length&&v&&typeof v.body==='string'&&v.body.trim())out.push({text:v.body});
 return out;
}
const fmtD=ts=>{try{return new Date(ts||Date.now()).toLocaleDateString('id-ID',{day:'2-digit',month:'short',year:'numeric'})}catch(_){return ''}};
const fmtT=ts=>{try{return new Date(ts||Date.now()).toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'})}catch(_){return ''}};
const fmtBytes=n=>n<1024?n+' B':n<1048576?Math.round(n/1024)+' KB':(n/1048576).toFixed(1)+' MB';
const isOpen=()=>{const p=$('bnPage');return !!(p&&p.classList.contains('open'))};
let tT=0;
function toast(m){const t=$('bnToast');if(!t)return;t.textContent=m;t.classList.add('on');clearTimeout(tT);tT=setTimeout(()=>t.classList.remove('on'),2600)}
function repush(){try{history.pushState({hanaScreen:(document.querySelector('.screen.active')||{}).id||'home',bn:1},'',location.href)}catch(_){}}

/* ---------- normalisasi teks untuk pencarian (panjang teks tetap sama, supaya posisi cocok) ---------- */
function fold(s){
 s=String(s==null?'':s);
 let o='';
 for(let i=0;i<s.length;i++){
  const k=s.charCodeAt(i);
  if(k<128){o+=(k>=65&&k<=90)?String.fromCharCode(k+32):s[i];continue}
  let n=s[i];
  try{n=n.normalize('NFKC').toLowerCase()}catch(_){}
  if(n.length!==1){const l=s[i].toLowerCase();n=l.length===1?l:s[i]}
  const c=n.charCodeAt(0);
  if(c>=0x30A1&&c<=0x30F6)n=String.fromCharCode(c-0x60); /* katakana disamakan dengan hiragana */
  o+=n;
 }
 return o;
}
function count(ft,t){let c=0,p=ft.indexOf(t);while(p>=0){c++;p=ft.indexOf(t,p+t.length)}return c}
function ranges(ft,toks,a,b){
 const r=[];
 toks.forEach(t=>{let p=ft.indexOf(t,a);while(p>=0&&p<b){r.push([p,Math.min(b,p+t.length)]);p=ft.indexOf(t,p+t.length)}});
 r.sort((x,y)=>x[0]-y[0]);
 const m=[];
 r.forEach(x=>{const l=m[m.length-1];if(l&&x[0]<=l[1])l[1]=Math.max(l[1],x[1]);else m.push([x[0],x[1]])});
 return m;
}
function markHTML(text,ft,toks,a,b){
 let h='',p=a;
 ranges(ft,toks,a,b).forEach(r=>{h+=esc(text.slice(p,r[0]))+'<mark class="rk-hl">'+esc(text.slice(r[0],r[1]))+'</mark>';p=r[1]});
 return h+esc(text.slice(p,b));
}
const isLow=c=>c>=0xDC00&&c<=0xDFFF;
function snipHTML(s,toks){
 const ft=s.ft,L=ft.length;
 let f=-1;
 toks.forEach(t=>{const p=ft.indexOf(t);if(p>=0&&(f<0||p<f))f=p});
 if(f<0)return esc(s.text.slice(0,110));
 let a=Math.max(0,f-26),b=Math.min(L,f+84);
 if(a>0&&isLow(s.text.charCodeAt(a)))a--;
 if(b<L&&isLow(s.text.charCodeAt(b)))b++;
 return (a>0?'…':'')+markHTML(s.text,ft,toks,a,b)+(b<L?'…':'');
}

/* ===================================================================== data (Firebase) ===================================================================== */
let RAW=null,IDX=null;
async function getRaw(force,ttl){
 const a=getAuth();
 if(!a)throw new Error('login');
 if(!force&&RAW&&RAW.key===a.key&&Date.now()-RAW.ts<(ttl||60000))return RAW.data;
 const d=(await fb(basePath(a.key),'GET',undefined,60000))||{};
 RAW={key:a.key,ts:Date.now(),data:(typeof d==='object'?d:{})};
 IDX=null;
 return RAW.data;
}
function buildIndex(raw){
 return Object.keys(raw||{}).map(id=>{
  const v=raw[id];
  if(!v||typeof v!=='object')return null;
  const secs=secsOf(v);
  if(!secs.length)return null;
  const title=String(v.title||'');
  const ss=secs.map((s,i)=>{
   const more=typeof s.more==='string'&&s.more.trim()?s.more:'';
   const text=String(s.text)+(more?'\n'+more:'');
   const t=typeof s.title==='string'?s.title:'';
   return {i:i+1,text:text,ft:fold(text),tt:fold(t)};
  });
  const ft=fold(title);
  return {id:id,title:title,ft:ft,ts:(+v.updatedAt||+v.createdAt||0),secs:ss,all:ft+'\n'+ss.map(s=>s.tt).join('\n')+'\n'+ss.map(s=>s.ft).join('\n')};
 }).filter(Boolean);
}
function statsOf(raw){
 let books=0,pages=0,imgs=0;
 Object.keys(raw||{}).forEach(id=>{
  const v=raw[id];
  if(!v||typeof v!=='object')return;
  const s=secsOf(v);
  if(!s.length)return;
  books++;pages+=s.length;
  s.forEach(x=>{imgs+=toArr(x.imgs).length});
 });
 let size=0;
 try{size=new Blob([JSON.stringify(raw||{})]).size}catch(_){}
 return {books:books,pages:pages,imgs:imgs,size:size};
}
/* paksa catatan-bunpou.js memuat ulang daftar buku (memakai tombol "Coba Lagi" bawaannya) */
function refreshApp(){
 RAW=null;IDX=null;
 const sh=$('bnShelf');
 if(!sh)return;
 const b=document.createElement('button');
 b.setAttribute('data-act','retry');
 b.style.display='none';
 sh.appendChild(b);
 b.click();
 b.remove();
}

/* ===================================================================== halaman (pagination rak) ===================================================================== */
function halaman(box){
 if(box.querySelector('.rk-pages')||box.querySelectorAll('.bn-book').length<=PER_HALAMAN)return;
 const wadah=document.createElement('div');wadah.className='rk-pages';
 let hal=null,judul=null,isi=0;
 Array.from(box.children).forEach(el=>{
  if(el.classList.contains('bn-gh')){judul=el;el.remove();if(hal&&isi<PER_HALAMAN){hal.appendChild(el.cloneNode(true))}return}
  if(!el.classList.contains('bn-book'))return;
  if(!hal||isi===PER_HALAMAN){
   hal=document.createElement('div');hal.className='rk-page';wadah.appendChild(hal);isi=0;
   if(judul)hal.appendChild(judul.cloneNode(true));
  }
  hal.appendChild(el);isi++;
 });
 const total=wadah.children.length;
 const hint=document.createElement('div');hint.className='rk-hint';
 hint.innerHTML='<div class="j"></div><p><i class="fa-solid fa-chevron-left"></i>Geser untuk catatan lainnya<i class="fa-solid fa-chevron-right"></i></p><div class="rk-dots" aria-hidden="true">'+'<i></i>'.repeat(total)+'</div>';
 const tandai=()=>{
  const n=Math.min(total,Math.max(1,Math.round(wadah.scrollLeft/(wadah.clientWidth+20))+1));
  const teks='Halaman '+n+' dari '+total;
  const j=hint.querySelector('.j');if(j.textContent!==teks)j.textContent=teks;
  hint.querySelectorAll('.rk-dots i').forEach((d,i)=>d.classList.toggle('on',i===n-1));
 };
 wadah.addEventListener('scroll',tandai,{passive:true});
 tandai();
 box.prepend(hint,wadah);
}

/* ===================================================================== PENCARIAN ===================================================================== */
const S={on:false,q:'',loading:false,err:''};
let loadTok=0,dT=0;
const rcAll=()=>{try{return JSON.parse(localStorage.getItem(RECENT_KEY)||'{}')||{}}catch(_){return {}}};
function recents(){const a=getAuth();return a?(rcAll()[a.key]||[]):[]}
function saveRecent(q){
 q=String(q||'').trim();
 const a=getAuth();
 if(q.length<2||!a)return;
 const all=rcAll();
 const l=(all[a.key]||[]).filter(x=>x!==q);
 l.unshift(q);
 all[a.key]=l.slice(0,6);
 try{localStorage.setItem(RECENT_KEY,JSON.stringify(all))}catch(_){}
}
function clearRecents(){
 const a=getAuth();if(!a)return;
 const all=rcAll();delete all[a.key];
 try{localStorage.setItem(RECENT_KEY,JSON.stringify(all))}catch(_){}
}
function markSeg(t){
 const seg=$('rkSeg');if(!seg)return;
 seg.dataset.t=t;
 seg.querySelectorAll('button').forEach(b=>{const on=b.dataset.t===t;b.classList.toggle('on',on);b.setAttribute('aria-selected',on?'true':'false')});
}
function curSort(){const os=$('bnSeg');return os&&os.dataset.v==='old'?'old':'new'}
async function loadIdx(force){
 const tok=++loadTok;
 S.err='';
 if(!IDX||force){S.loading=true;if(!IDX)renderRes()}
 try{
  const raw=await getRaw(!!force,force?0:60000);
  if(tok!==loadTok)return;
  IDX=buildIndex(raw);
 }catch(_){
  if(tok!==loadTok)return;
  S.err='Gagal memuat catatan. Cek koneksi internetmu.';
 }
 S.loading=false;
 if(S.on)renderRes();
}
function refreshSearch(){if(S.on)loadIdx(true)}
function openSearch(){
 if(S.on)return;
 S.on=true;
 const lv=$('bnListV');if(lv)lv.classList.add('rk-on');
 const sr=$('rkSearch');if(sr)sr.classList.add('on');
 markSeg('cari');
 const pg=$('bnPage');if(pg)pg.scrollTop=0;
 renderRes();
 loadIdx(false);
 setTimeout(()=>{const q=$('rkQ');if(q&&S.on)q.focus()},330);
}
function closeSearch(silent){
 if(!S.on)return;
 S.on=false;S.q='';loadTok++;
 const q=$('rkQ');if(q){q.value='';q.blur()}
 const bx=$('rkSbox');if(bx)bx.classList.remove('has');
 const sr=$('rkSearch');if(sr)sr.classList.remove('on');
 const lv=$('bnListV');if(lv)lv.classList.remove('rk-on');
 if(!silent)markSeg(curSort());
}
function setSort(t){
 if(S.on)closeSearch(true);
 const o=document.querySelector('#bnSeg [data-act="sort"][data-v="'+t+'"]');
 if(o)o.click();
 markSeg(t);
}
function runSearch(q){
 const toks=Array.from(new Set(fold(q).split(/\s+/).filter(Boolean))).slice(0,6);
 if(!toks.length||!IDX)return [];
 const out=[];
 IDX.forEach(n=>{
  if(!toks.every(t=>n.all.indexOf(t)>=0))return;
  let th=0;toks.forEach(t=>{th+=count(n.ft,t)});
  let hits=th;
  const snips=[];
  n.secs.forEach(s=>{
   let c=0;toks.forEach(t=>{c+=count(s.ft,t)});
   hits+=c;
   if(c&&snips.length<2)snips.push({i:s.i,html:snipHTML(s,toks)});
  });
  if(!snips.length&&n.secs.length)snips.push({i:n.secs[0].i,html:esc(n.secs[0].text.replace(/\s*\n\s*/g,' ').slice(0,110))});
  out.push({
   id:n.id,ts:n.ts,pages:n.secs.length,hits:Math.min(hits,99),inTitle:th>0,
   score:(th?1000:0)+th*50+Math.min(hits,99),
   titleHtml:n.title?markHTML(n.title,n.ft,toks,0,n.title.length):'Tanpa judul',
   snips:snips
  });
 });
 out.sort((a,b)=>b.score-a.score||b.ts-a.ts);
 return out;
}
function renderRes(){
 const box=$('rkRes');if(!box||!S.on)return;
 if(S.loading&&!IDX){box.innerHTML='<div class="rk-sk"></div><div class="rk-sk" style="animation-delay:.12s"></div><div class="rk-sk" style="animation-delay:.24s"></div>';return}
 if(S.err&&!IDX){box.innerHTML='<div class="rk-empty"><div class="rk-em">📡</div><h3>Pencarian belum siap</h3><p>'+esc(S.err)+'</p><button type="button" class="rk-btnx rk-retry" data-rk="retry"><i class="fa-solid fa-rotate"></i> Coba Lagi</button></div>';return}
 const q=S.q.trim();
 if(!q){
  let h='<div class="rk-empty"><div class="rk-eo"><i class="fa-solid fa-magnifying-glass"></i></div><h3>Cari di semua bukumu</h3><p>Ketik judul buku atau kata dari isinya. Bisa kanji, kana, atau bahasa Indonesia.</p>'+
   '<div class="rk-tips"><span><i class="fa-solid fa-book"></i>Judul buku</span><span><i class="fa-solid fa-language"></i>Kanji &amp; kana</span><span><i class="fa-solid fa-feather-pointed"></i>Bahasa Indonesia</span></div></div>';
  const rc=recents();
  if(rc.length){
   h+='<section class="rk-rcw" aria-label="Pencarian terakhir">'+
    '<div class="rk-rc-h"><span class="rk-rc-t"><span class="rk-rc-o"><i class="fa-solid fa-clock-rotate-left"></i></span><span class="rk-rc-tx"><b>Pencarian terakhir</b><small>Ketuk untuk cari lagi</small></span></span>'+
    '<button type="button" class="rk-rc-x" data-rk="rcclear"><i class="fa-regular fa-trash-can"></i>Hapus</button></div>'+
    '<div class="rk-chips">'+rc.map((x,i)=>'<button type="button" class="rk-rc" data-q="'+esc(x)+'" style="animation-delay:'+(0.06+i*0.05)+'s"><span class="rk-rc-i"><i class="fa-solid fa-magnifying-glass"></i></span><span class="rk-rc-w">'+esc(x)+'</span><i class="fa-solid fa-chevron-right rk-rc-a"></i></button>').join('')+'</div></section>';
  }
  box.innerHTML=h;return;
 }
 const rs=runSearch(q);
 if(!rs.length){
  box.innerHTML='<div class="rk-empty"><div class="rk-eo"><i class="fa-solid fa-leaf"></i></div><h3>Tidak ada yang cocok</h3><p>Tidak ada buku dengan kata “'+esc(q)+'”. Coba kata lain yang lebih pendek.</p></div>';
  return;
 }
 let h='<div class="rk-rh"><span><i class="fa-solid fa-book-open"></i><b>'+rs.length+'</b> buku ditemukan</span><em></em><small>“'+esc(q)+'”</small></div>';
 rs.forEach((r,i)=>{
  h+='<button type="button" class="rk-card" data-id="'+esc(r.id)+'" style="animation-delay:'+(Math.min(i,8)*0.05)+'s">'+
   '<span class="rk-bk"><i class="fa-solid fa-book"></i><b>'+(i+1)+'</b></span>'+
   '<span class="rk-bd">'+
   '<h4 class="rk-ct">'+r.titleHtml+'</h4>'+
   (r.inTitle?'<span class="rk-tg"><i class="fa-solid fa-heading"></i>Cocok di judul</span>':'')+
   r.snips.map(s=>'<span class="rk-sn"><span class="rk-pg">Kertas '+s.i+'</span>'+s.html+'</span>').join('')+
   '<span class="rk-meta"><span><i class="fa-regular fa-calendar"></i>'+esc(fmtD(r.ts))+' · '+esc(fmtT(r.ts))+'</span><span><i class="fa-regular fa-file-lines"></i>'+r.pages+' kertas</span><span><i class="fa-solid fa-highlighter"></i>'+r.hits+' kecocokan</span></span>'+
   '</span><i class="fa-solid fa-chevron-right rk-arr"></i></button>';
 });
 box.innerHTML=h;
}
function openResult(id){
 saveRecent(S.q);
 const find=()=>document.querySelector('#bnShelf .bn-book[data-id="'+(window.CSS&&CSS.escape?CSS.escape(id):id)+'"]');
 let bk=find();
 if(!bk){
  const all=document.querySelector('#bnChips [data-act="range"][data-v="all"]');
  if(all)all.click();
  bk=find();
 }
 if(bk)bk.click();else toast('Buku belum termuat, coba lagi sebentar 🌸');
}
function onResClick(e){
 const c=e.target.closest('.rk-card[data-id]');
 if(c){openResult(c.dataset.id);return}
 const r=e.target.closest('.rk-rc[data-q]');
 if(r){const q=$('rkQ');if(q){q.value=r.dataset.q;S.q=r.dataset.q;$('rkSbox').classList.add('has');renderRes();q.blur()}return}
 const b=e.target.closest('[data-rk]');
 if(!b)return;
 if(b.dataset.rk==='rcclear'){clearRecents();renderRes()}
 else if(b.dataset.rk==='retry')loadIdx(true);
}

/* ===================================================================== CADANGAN (backup & restore) ===================================================================== */
const SH={on:false,st:'home',stats:null,mode:'merge',confirm:false,msg:'',pct:0,title:'',parsed:null,res:null,err:''};
const SAFEID=/^[A-Za-z0-9_-]{1,64}$/;
const lastBak=()=>{try{return JSON.parse(localStorage.getItem(LAST_KEY)||'null')}catch(_){return null}};
function surf(){
 const els=[$('bnFilter'),$('bnTop'),$('bnPage'),document.body,document.documentElement];
 for(const el of els){
  if(!el)continue;
  const m=/rgba?\(([^)]+)\)/.exec(getComputedStyle(el).backgroundColor||'');
  if(!m)continue;
  const p=m[1].split(',').map(x=>parseFloat(x));
  const al=p.length>3?p[3]:1;
  if(al>=0.95)return 'rgb('+p[0]+','+p[1]+','+p[2]+')';
 }
 const m=/rgba?\(([^)]+)\)/.exec(getComputedStyle($('bnPage')||document.body).color||'');
 if(m){const p=m[1].split(',').map(x=>parseFloat(x));if((p[0]*299+p[1]*587+p[2]*114)/1000>150)return '#202636'}
 return '#ffffff';
}
function ensureSheet(){
 if($('rkSheet'))return $('rkSheet');
 const pg=$('bnPage');if(!pg)return null;
 const sh=document.createElement('div');
 sh.id='rkSheet';sh.className='rk-sheet';
 sh.setAttribute('role','dialog');sh.setAttribute('aria-modal','true');sh.setAttribute('aria-labelledby','rkSTitle');
 sh.innerHTML='<div class="rk-shc" id="rkShc"><div class="rk-grab"></div><button type="button" class="rk-sx" data-rk="close" aria-label="Tutup"><i class="fa-solid fa-xmark"></i></button><div id="rkSb"></div><input type="file" id="rkFile" accept="application/json,.json,text/plain" hidden></div>';
 pg.appendChild(sh);
 sh.addEventListener('click',onSheetClick);
 $('rkFile').addEventListener('change',onFile);
 return sh;
}
function openSheet(){
 if(!getAuth()){toast('Login dulu ya 🌸');return}
 const sh=ensureSheet();if(!sh)return;
 calcOn();
 sh.style.setProperty('--rk-surf',surf());
 SH.on=true;SH.st='home';SH.mode='merge';SH.confirm=false;SH.parsed=null;SH.res=null;SH.err='';SH.stats=null;
 renderSheet();
 requestAnimationFrame(()=>sh.classList.add('on'));
 getRaw(false,30000).then(raw=>{SH.stats=statsOf(raw);if(SH.on&&SH.st==='home')renderSheet()}).catch(()=>{});
}
function closeSheet(force){
 const sh=$('rkSheet');
 if(!sh||!SH.on)return;
 if(SH.st==='busy'&&!force)return;
 SH.on=false;
 sh.classList.remove('on','busy');
}
function renderSheet(soft){
 const sb=$('rkSb'),sh=$('rkSheet');
 if(!sb||!sh)return;
 sh.classList.toggle('busy',SH.st==='busy');
 if(soft&&SH.st==='busy'){
  const bar=sb.querySelector('.rk-bar i'),m=sb.querySelector('.rk-bmsg');
  if(bar&&m){bar.style.width=SH.pct+'%';m.textContent=SH.msg;return}
 }
 sb.innerHTML=sheetHTML();
 const c=$('rkShc');if(c)c.scrollTop=0;
}
const hero=(ic,t,p,sm)=>'<div class="rk-hero'+(sm?' sm':'')+'"><div class="rk-orb"><i class="fa-solid '+ic+'"></i></div><h3 id="rkSTitle">'+t+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div>';
const fileChip=(name,sub)=>'<div class="rk-file"><span class="rk-ic"><i class="fa-solid fa-file-zipper"></i></span><span class="rk-tx"><b>'+esc(name)+'</b><small>'+sub+'</small></span></div>';
const modeCard=(m,sel,title,tag,desc,chips,warnLast)=>'<button type="button" class="rk-mode'+(sel?' sel':'')+'" data-rk="mode" data-m="'+m+'"><span class="rd"></span><span class="rk-mb"><span class="rk-mt">'+title+(tag?'<em>'+tag+'</em>':'')+'</span><span class="rk-md">'+desc+'</span><span class="rk-mr">'+chips.map((c,i)=>'<span class="rk-chip'+(warnLast&&i===chips.length-1?' warn':'')+'">'+c+'</span>').join('')+'</span></span></button>';
function sheetHTML(){
 if(SH.st==='busy')
  return '<div class="rk-busy"><div class="rk-spin"></div><h3 id="rkSTitle">'+esc(SH.title)+'</h3><p class="rk-bmsg">'+esc(SH.msg)+'</p><div class="rk-bar"><i style="width:'+SH.pct+'%"></i></div></div>';
 if(SH.st==='error')
  return '<div class="rk-res"><div class="rk-ric"><i class="fa-solid fa-triangle-exclamation"></i></div><h3 id="rkSTitle">Belum berhasil</h3><p>'+esc(SH.err)+'</p></div><div style="height:16px"></div><button type="button" class="rk-btn" data-rk="home"><i class="fa-solid fa-rotate-left"></i> Kembali</button><button type="button" class="rk-btn ghost" data-rk="close">Tutup</button>';
 if(SH.st==='doneBackup'){
  const r=SH.res;
  return '<div class="rk-res"><div class="rk-ric ok"><i class="fa-solid fa-check"></i></div><h3 id="rkSTitle">Cadangan siap!</h3><p>File sudah diunduh. Cek folder Download atau notifikasi unduhan di HP-mu.</p></div>'+
   fileChip(r.name,fmtBytes(r.size))+
   '<div class="rk-sum"><div><b>'+r.books+'</b><small>Buku</small></div><div><b>'+r.pages+'</b><small>Kertas</small></div><div><b>'+r.imgs+'</b><small>Gambar</small></div></div>'+
   (r.file&&navigator.canShare&&navigator.canShare({files:[r.file]})?'<button type="button" class="rk-btn ghost" data-rk="share"><i class="fa-solid fa-share-nodes"></i> Bagikan / simpan ke Drive</button>':'')+
   '<button type="button" class="rk-btn" data-rk="close">Selesai</button>';
 }
 if(SH.st==='doneRestore'){
  const r=SH.res;
  return '<div class="rk-res"><div class="rk-ric ok"><i class="fa-solid fa-check"></i></div><h3 id="rkSTitle">Buku berhasil dipulihkan</h3><p>Daftar bukumu sudah diperbarui.</p></div><div style="height:14px"></div>'+
   '<div class="rk-sum"><div><b>'+r.added+'</b><small>Buku baru</small></div><div><b>'+r.updated+'</b><small>Diperbarui</small></div><div><b>'+(r.removed||r.skipped)+'</b><small>'+(r.removedLabel)+'</small></div></div>'+
   '<button type="button" class="rk-btn" data-rk="close">Selesai</button>';
 }
 if(SH.st==='preview'){
  const P=SH.parsed,rep=SH.mode==='replace';
  const toWrite=P.newIds.length+P.updIds.length;
  const toDel=P.curIds.filter(id=>!(id in P.clean)).length;
  const nothing=!rep&&toWrite===0;
  let h=hero('fa-cloud-arrow-up','Pulihkan Buku','',true);
  h+=fileChip(P.name,fmtBytes(P.size)+(P.createdAt?' · dibuat '+esc(fmtD(P.createdAt)):'')+(P.account?' · '+esc(P.account):''));
  h+='<div class="rk-sum"><div><b>'+P.ids.length+'</b><small>Buku di file</small></div><div><b>'+P.newIds.length+'</b><small>Baru</small></div><div><b>'+P.updIds.length+'</b><small>Diperbarui</small></div></div>';
  h+='<p class="rk-fine" style="margin:-4px 0 16px"><b>Baru</b> = belum ada di akunmu. <b>Diperbarui</b> = versi di file lebih baru dari yang ada di akunmu.'+(P.bad?' '+P.bad+' data tidak valid dilewati.':'')+'</p>';
  h+='<div class="rk-lbl">Pilih cara memulihkan</div>';
  h+=modeCard('merge',!rep,'Gabungkan','Disarankan','Tambahkan buku yang belum ada dan perbarui yang versinya lebih lama. Buku lain di akunmu tidak dihapus.',['+'+P.newIds.length+' buku baru',P.updIds.length+' diperbarui']);
  h+=modeCard('replace',rep,'Ganti semuanya','','Akunmu dibuat sama persis dengan isi file. Buku yang tidak ada di file akan dihapus.',[P.ids.length+' ditulis',toDel+' dihapus'],toDel>0);
  if(nothing)h+='<p class="rk-fine" style="margin:0 0 12px">Semua buku di file ini sudah ada di akunmu dengan versi yang sama atau lebih baru.</p>';
  if(rep&&SH.confirm){
   h+='<div class="rk-warn"><i class="fa-solid fa-triangle-exclamation"></i> Buku yang tidak ada di file akan <b>dihapus permanen</b> dari akunmu. Disarankan buat cadangan dulu.</div>'+
    '<button type="button" class="rk-btn danger" data-rk="doRestore"><i class="fa-solid fa-trash-can"></i> Ya, ganti semuanya</button><button type="button" class="rk-btn ghost" data-rk="cancelConfirm">Batal</button>';
  }else{
   h+='<button type="button" class="rk-btn'+(rep?' danger':'')+'" data-rk="'+(rep?'askReplace':'doRestore')+'"'+(nothing?' disabled':'')+'><i class="fa-solid fa-cloud-arrow-up"></i> '+(rep?'Lanjut, ganti semuanya':'Pulihkan Sekarang')+'</button><button type="button" class="rk-btn ghost" data-rk="home">Pilih file lain</button>';
  }
  return h;
 }
 /* home */
 const s=SH.stats,n=k=>s?s[k]:'…',lb=lastBak();
 return hero('fa-box-archive','Cadangan Buku','Simpan semua buku Bunpou beserta isinya ke satu file, atau pulihkan dari file cadangan.')+
  '<div class="rk-stats"><div><b>'+n('books')+'</b><small>Buku</small></div><div><b>'+n('pages')+'</b><small>Kertas</small></div><div><b>'+n('imgs')+'</b><small>Gambar</small></div></div>'+
  '<button type="button" class="rk-act" data-rk="backup"><span class="rk-ic"><i class="fa-solid fa-cloud-arrow-down"></i></span><span class="rk-tx"><b>Buat Cadangan</b><small>Unduh semua buku jadi 1 file</small></span><i class="fa-solid fa-chevron-right rk-go"></i></button>'+
  '<button type="button" class="rk-act alt" data-rk="restore"><span class="rk-ic"><i class="fa-solid fa-cloud-arrow-up"></i></span><span class="rk-tx"><b>Pulihkan dari File</b><small>Pilih file cadangan (.json)</small></span><i class="fa-solid fa-chevron-right rk-go"></i></button>'+
  '<p class="rk-fine">Isi cadangan: judul, tulisan, format, gambar, dan hasil koreksi Hana. API key tidak ikut.'+(lb?'<br>Cadangan terakhir: '+esc(fmtD(lb.ts))+', '+esc(fmtT(lb.ts))+' · '+lb.count+' buku':'')+'</p>';
}
function onSheetClick(e){
 const sh=$('rkSheet');
 const b=e.target.closest('[data-rk]');
 if(!b){if(e.target===sh)closeSheet();return}
 const a=b.dataset.rk;
 if(a==='close')closeSheet();
 else if(a==='home'){SH.st='home';SH.parsed=null;SH.confirm=false;renderSheet();getRaw(false,30000).then(raw=>{SH.stats=statsOf(raw);if(SH.on&&SH.st==='home')renderSheet()}).catch(()=>{})}
 else if(a==='backup')doBackup();
 else if(a==='restore'){const f=$('rkFile');if(f){f.value='';f.click()}}
 else if(a==='mode'){SH.mode=b.dataset.m==='replace'?'replace':'merge';SH.confirm=false;renderSheet()}
 else if(a==='askReplace'){SH.confirm=true;renderSheet()}
 else if(a==='cancelConfirm'){SH.confirm=false;renderSheet()}
 else if(a==='doRestore')applyRestore();
 else if(a==='share'){
  const r=SH.res;
  if(r&&r.file&&navigator.share)navigator.share({files:[r.file],title:'Cadangan Buku Bunpou Hana Drill'}).catch(()=>{});
 }
}
function setBusy(title,msg,pct){SH.st='busy';SH.title=title;SH.msg=msg;SH.pct=pct;renderSheet()}
function failSheet(msg){SH.st='error';SH.err=msg;renderSheet()}

async function doBackup(){
 const a=getAuth();if(!a)return;
 setBusy('Membuat cadangan','Mengambil semua buku…',10);
 try{
  const raw=await getRaw(true);
  const notes={};
  Object.keys(raw).forEach(id=>{if(raw[id]&&typeof raw[id]==='object')notes[id]=raw[id]});
  const st=statsOf(notes);
  if(!st.books){failSheet('Belum ada buku untuk dicadangkan. Buat catatan dulu ya.');return}
  SH.pct=60;SH.msg='Menyusun file cadangan…';renderSheet(true);
  const now=Date.now();
  const payload={app:'hana-drill',type:'bunpou-backup',version:1,createdAt:now,account:{key:a.key,name:a.name||''},count:Object.keys(notes).length,notes:notes};
  const json=JSON.stringify(payload);
  const d=new Date(now),p2=n=>String(n).padStart(2,'0');
  const name='Hana-Bunpou-Cadangan-'+d.getFullYear()+p2(d.getMonth()+1)+p2(d.getDate())+'-'+p2(d.getHours())+p2(d.getMinutes())+'.json';
  const blob=new Blob([json],{type:'application/json'});
  let file=null;
  try{file=new File([blob],name,{type:'application/json'})}catch(_){}
  SH.pct=90;SH.msg='Mengunduh file…';renderSheet(true);
  const url=URL.createObjectURL(blob);
  const an=document.createElement('a');
  an.href=url;an.download=name;an.style.display='none';
  document.body.appendChild(an);an.click();
  setTimeout(()=>{an.remove();URL.revokeObjectURL(url)},5000);
  try{localStorage.setItem(LAST_KEY,JSON.stringify({ts:now,count:st.books}))}catch(_){}
  SH.res={name:name,size:blob.size,books:st.books,pages:st.pages,imgs:st.imgs,file:file};
  SH.pct=100;
  await new Promise(r=>setTimeout(r,350));
  SH.st='doneBackup';renderSheet();
 }catch(_){
  failSheet('Gagal mengambil buku dari akunmu. Cek koneksi internet lalu coba lagi.');
 }
}

function cleanNote(v){
 if(!v||typeof v!=='object')return null;
 const secsIn=toArr(v.sections);
 /* catatan lama (satu isi + satu review): diteruskan apa adanya */
 if(!secsIn.length){
  if(typeof v.body!=='string'||!v.body.trim())return null;
  const o={title:typeof v.title==='string'?v.title:'',body:v.body,createdAt:+v.createdAt||0,updatedAt:+v.updatedAt||0};
  if(v.review&&typeof v.review==='object'&&!Array.isArray(v.review)){o.review=v.review;o.reviewedBody=typeof v.reviewedBody==='string'?v.reviewedBody:'';o.reviewedAt=+v.reviewedAt||0}
  return o;
 }
 const secs=[];
 secsIn.forEach(s=>{
  if(!s||typeof s!=='object'||typeof s.text!=='string'||!s.text.trim())return;
  const o={text:s.text};
  if(typeof s.title==='string'&&s.title)o.title=s.title;
  if(typeof s.more==='string'&&s.more.trim())o.more=s.more;
  if(s.stale)o.stale=true;
  const fm=toArr(s.fmt).filter(f=>f&&typeof f==='object');
  if(fm.length)o.fmt=fm;
  const im=toArr(s.imgs).filter(m=>m&&typeof m==='object'&&typeof m.src==='string'&&m.src.indexOf('data:image/')===0).map(m=>({at:+m.at>=0?+m.at:0,src:m.src}));
  if(im.length)o.imgs=im;
  if(s.review&&typeof s.review==='object'&&!Array.isArray(s.review)){o.review=s.review;o.reviewedAt=+s.reviewedAt||0}
  secs.push(o);
 });
 if(!secs.length)return null;
 return {
  title:typeof v.title==='string'?v.title:'',
  body:typeof v.body==='string'&&v.body.trim()?v.body:secs.map(s=>s.text).join('\n\n'),
  createdAt:+v.createdAt||0,updatedAt:+v.updatedAt||0,sections:secs
 };
}
async function onFile(e){
 const f=e.target.files&&e.target.files[0];
 if(!f)return;
 const a=getAuth();if(!a)return;
 setBusy('Membaca file','Memeriksa isi cadangan…',12);
 try{
  if(f.size>60*1024*1024){failSheet('File terlalu besar (maksimal 60 MB).');return}
  const txt=await f.text();
  let data;
  try{data=JSON.parse(txt)}catch(_){failSheet('File ini bukan cadangan yang valid. Pilih file .json hasil Buat Cadangan.');return}
  if(!data||typeof data!=='object'||data.type!=='bunpou-backup'||!data.notes||typeof data.notes!=='object'){
   failSheet('File ini bukan cadangan Buku Bunpou Hana Drill.');return;
  }
  SH.pct=45;SH.msg='Mencocokkan dengan bukumu sekarang…';renderSheet(true);
  const clean={};let bad=0;
  Object.keys(data.notes).forEach(k=>{
   const n=cleanNote(data.notes[k]);
   if(!n){bad++;return}
   let id=k;
   if(!SAFEID.test(id)){id='n'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);}
   while(id in clean)id=id+'x';
   clean[id]=n;
  });
  const ids=Object.keys(clean);
  if(!ids.length){failSheet('Tidak ada buku yang bisa dibaca di file ini.');return}
  const cur=await getRaw(true);
  const curIds=Object.keys(cur).filter(id=>cur[id]&&typeof cur[id]==='object');
  const newIds=[],updIds=[],skipIds=[];
  ids.forEach(id=>{
   const c=cur[id];
   if(!c||typeof c!=='object')newIds.push(id);
   else if((clean[id].updatedAt||0)>(+c.updatedAt||0))updIds.push(id);
   else skipIds.push(id);
  });
  SH.parsed={name:f.name,size:f.size,createdAt:+data.createdAt||0,account:(data.account&&(data.account.name||data.account.key))||'',clean:clean,ids:ids,curIds:curIds,newIds:newIds,updIds:updIds,skipIds:skipIds,bad:bad};
  SH.mode='merge';SH.confirm=false;SH.st='preview';
  renderSheet();
 }catch(_){
  failSheet('Gagal membaca file atau terhubung ke akunmu. Coba lagi.');
 }
}
async function applyRestore(){
 const a=getAuth(),P=SH.parsed;
 if(!a||!P)return;
 const replace=SH.mode==='replace';
 const wr=replace?P.ids:P.newIds.concat(P.updIds);
 const del=replace?P.curIds.filter(id=>!(id in P.clean)):[];
 if(!wr.length&&!del.length){SH.st='home';renderSheet();return}
 SH.confirm=false;
 setBusy('Memulihkan buku','Menulis buku ke akunmu…',6);
 try{
  const chunks=[];
  let cur={},size=0,cnt=0;
  wr.forEach(id=>{
   const n=P.clean[id],len=JSON.stringify(n).length;
   if(cnt&&(size+len>1500000||cnt>=6)){chunks.push(cur);cur={};size=0;cnt=0}
   cur[id]=n;size+=len;cnt++;
  });
  if(cnt)chunks.push(cur);
  for(let i=0;i<chunks.length;i++){
   await fb(basePath(a.key),'PATCH',chunks[i],90000);
   SH.pct=Math.round(8+((i+1)/chunks.length)*(del.length?72:86));
   SH.msg='Menulis buku… ('+(i+1)+' dari '+chunks.length+')';
   renderSheet(true);
  }
  if(del.length){
   const o={};del.forEach(id=>{o[id]=null});
   SH.msg='Merapikan buku lama…';SH.pct=90;renderSheet(true);
   await fb(basePath(a.key),'PATCH',o,60000);
  }
  SH.pct=100;renderSheet(true);
  refreshApp();
  await new Promise(r=>setTimeout(r,400));
  SH.res={added:replace?(P.ids.length-P.updIds.length-P.skipIds.length):P.newIds.length,updated:replace?P.updIds.length+P.skipIds.length:P.updIds.length,skipped:P.skipIds.length,removed:del.length,removedLabel:replace?'Dihapus':'Dilewati'};
  if(replace){SH.res.added=P.newIds.length;SH.res.updated=P.updIds.length+P.skipIds.length}
  SH.st='doneRestore';renderSheet();
 }catch(_){
  refreshApp();
  failSheet('Pemulihan terhenti di tengah jalan (koneksi bermasalah). Buku yang sudah tertulis aman. Ulangi pemulihan dengan cara Gabungkan untuk melanjutkan.');
 }
}

/* warna teks/ikon di atas warna tema (--grad): otomatis putih atau gelap, mengikuti tema pilihan user */
let lastGrad='',onT=0;
function calcOn(){
 try{
  const g=(getComputedStyle(document.documentElement).getPropertyValue('--grad')||'').trim();
  if(!g||g===lastGrad)return;
  lastGrad=g;
  const toks=g.match(/#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)|hsla?\([^)]*\)/g)||[];
  if(!toks.length)return;
  const pr=document.createElement('i');
  pr.style.display='none';
  document.head.appendChild(pr);
  let sum=0,n=0;
  toks.forEach(t=>{
   pr.style.color='';pr.style.color=t;
   const m=/rgba?\(([^)]+)\)/.exec(getComputedStyle(pr).color||'');
   if(m){const p=m[1].split(/[,\s/]+/).map(x=>parseFloat(x));sum+=(p[0]*299+p[1]*587+p[2]*114)/1000;n++}
  });
  pr.remove();
  if(!n)return;
  document.documentElement.style.setProperty('--rk-on',(sum/n)>165?'#1a2233':'#ffffff');
 }catch(_){}
}
{
 const to=new MutationObserver(()=>{clearTimeout(onT);onT=setTimeout(calcOn,120)});
 const opt={attributes:true,attributeFilter:['class','style','data-theme','data-mode','data-tvar']};
 to.observe(document.documentElement,opt);
 if(document.body)to.observe(document.body,opt);
}
calcOn();

/* ===================================================================== pasang UI ke halaman Buku Bunpou ===================================================================== */
function ensureUI(filter,box){
 if($('rkTop'))return;
 const top=document.createElement('div');
 top.id='rkTop';top.className='rk-top';
 top.innerHTML=
  '<div class="rk-seg" id="rkSeg" data-t="new" role="tablist" aria-label="Urutkan atau cari catatan"><span class="rk-thumb"></span>'+
  '<button type="button" role="tab" data-t="new"><i class="fa-solid fa-arrow-down-wide-short"></i><span>Terbaru</span></button>'+
  '<button type="button" role="tab" data-t="old"><i class="fa-solid fa-arrow-up-short-wide"></i><span>Terlama</span></button>'+
  '<button type="button" role="tab" data-t="cari"><i class="fa-solid fa-magnifying-glass"></i><span>Cari</span></button></div>'+
  '<button type="button" class="rk-ib" id="rkKey" aria-label="Pengaturan API"><i class="fa-solid fa-key"></i></button>'+
  '<button type="button" class="rk-ib alt" id="rkBak" aria-label="Cadangan dan pulihkan buku"><i class="fa-solid fa-box-archive"></i></button>';
 const sr=document.createElement('div');
 sr.id='rkSearch';sr.className='rk-search';
 sr.innerHTML='<div class="rk-sin"><div class="rk-sbox" id="rkSbox"><i class="fa-solid fa-magnifying-glass rk-sic"></i>'+
  '<input id="rkQ" type="text" inputmode="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Cari judul atau isi buku…" aria-label="Cari catatan">'+
  '<button type="button" class="rk-clr" id="rkClr" aria-label="Hapus tulisan pencarian" tabindex="-1"><i class="fa-solid fa-xmark"></i></button></div>'+
  '<button type="button" class="rk-close" id="rkClose" aria-label="Tutup pencarian"><i class="fa-solid fa-chevron-up"></i><span>Tutup</span></button></div>';
 const stt=document.createElement('div');
 stt.id='rkStatus';stt.className='rk-status';
 filter.insertBefore(sr,filter.firstChild);
 filter.insertBefore(top,filter.firstChild);
 filter.appendChild(stt);

 const res=document.createElement('div');
 res.id='rkRes';res.setAttribute('aria-live','polite');
 box.insertAdjacentElement('afterend',res);
 const rescue=document.createElement('div');
 rescue.id='rkRescue';rescue.className='rk-rescue';
 rescue.innerHTML='<span class="rk-ic"><i class="fa-solid fa-box-archive"></i></span><span class="rk-tx"><b>Punya file cadangan?</b><small>Pulihkan semua buku Bunpou-mu dari sini</small></span><button type="button" data-rk="open">Pulihkan</button>';
 res.insertAdjacentElement('afterend',rescue);

 $('rkSeg').addEventListener('click',e=>{
  const b=e.target.closest('button[data-t]');
  if(!b)return;
  const t=b.dataset.t;
  if(t==='cari'){if(S.on){const q=$('rkQ');if(q)q.focus()}else openSearch();return}
  setSort(t);
 });
 $('rkKey').addEventListener('click',()=>{
  const r=document.querySelector('#bnShelf .bn-keyrow');
  if(r)r.click();else toast('Tunggu sebentar, lalu coba lagi 🌸');
 });
 $('rkBak').addEventListener('click',openSheet);
 rescue.addEventListener('click',e=>{if(e.target.closest('[data-rk="open"]'))openSheet()});
 const q=$('rkQ'),bx=$('rkSbox');
 q.addEventListener('input',()=>{
  S.q=q.value;bx.classList.toggle('has',!!q.value);
  clearTimeout(dT);dT=setTimeout(renderRes,130);
 });
 q.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();saveRecent(S.q);q.blur()}});
 $('rkClr').addEventListener('mousedown',e=>e.preventDefault());
 $('rkClr').addEventListener('click',()=>{q.value='';S.q='';bx.classList.remove('has');renderRes();q.focus()});
 $('rkClose').addEventListener('click',()=>closeSearch(false));
 res.addEventListener('click',onResClick);
 markSeg(curSort());
}

let lastVis=true;
function syncUI(filter,box){
 const hidden=filter.classList.contains('hidden');
 const row=box.querySelector('.bn-keyrow');
 if(row){const d=hidden?'':'none';if(row.style.display!==d)row.style.display=d}
 const resc=$('rkRescue');
 if(resc){const on=!!getAuth()&&hidden;if(resc.classList.contains('on')!==on)resc.classList.toggle('on',on)}
 if(hidden&&S.on)closeSearch(false);
 const seg=$('rkSeg');
 if(seg&&!S.on){const v=curSort();if(seg.dataset.t!==v)markSeg(v)}
 const oc=$('bnFlCount'),stt=$('rkStatus');
 if(oc&&stt){
  const f=/dari/.test(oc.textContent);
  const html=f?'<i class="fa-solid fa-filter"></i>'+oc.innerHTML+' catatan':'';
  if(stt.dataset.h!==html){stt.dataset.h=html;stt.innerHTML=html;stt.classList.toggle('on',f)}
 }
 const kb=$('rkKey');
 if(kb&&row){const l=(row.querySelector('b')||{}).textContent;if(l&&kb.getAttribute('aria-label')!==l)kb.setAttribute('aria-label',l)}
 const lv=$('bnListV'),vis=!!lv&&!lv.classList.contains('hidden');
 if(vis&&!lastVis&&S.on)refreshSearch();
 lastVis=vis;
}
/* kolom API Key: tanpa ikon mata bawaan HP (hanya ikon mata kustom yang tersisa) */
function keyFix(){
 const kv=$('bnKeyV');
 if(kv&&!kv.dataset.rk){
  kv.dataset.rk='1';
  kv.addEventListener('click',e=>{
   const b=e.target.closest&&e.target.closest('[data-act="eye"]'),inp=$('bnKeyIn');
   if(!b||!inp||!inp.dataset.rk)return;
   e.stopPropagation();
   const show=!inp.classList.contains('rk-show');
   inp.classList.toggle('rk-show',show);
   b.innerHTML=show?'<i class="fa-regular fa-eye-slash"></i>':'<i class="fa-regular fa-eye"></i>';
  },true);
 }
 const inp=$('bnKeyIn');
 if(inp&&!inp.dataset.rk){
  inp.dataset.rk='1';
  inp.type='text';
  inp.setAttribute('autocomplete','off');
  inp.setAttribute('autocorrect','off');
  inp.setAttribute('name','hana-gemini-token');
  inp.setAttribute('data-lpignore','true');
  inp.setAttribute('data-1p-ignore','true');
 }
}

function susun(){
 if(!isOpen()){if(S.on)closeSearch(true);if(SH.on)closeSheet(true)}
 if(!document.body.classList.contains('bn-lock'))return;
 const box=$('bnShelf'),filter=$('bnFilter'),top=$('bnTop');
 if(box&&filter&&top){
  if(top.offsetHeight){const t=top.offsetHeight+'px';if(filter.style.top!==t)filter.style.top=t}
  halaman(box);
  ensureUI(filter,box);
  syncUI(filter,box);
 }
 keyFix();
}

/* tombol kembali HP: tutup sheet / pencarian dulu, baru keluar dari buku */
const prevGuard=window.__bnPopGuard;
window.__bnPopGuard=function(e){
 if(SH.on&&isOpen()){e.stopImmediatePropagation();closeSheet();repush();return}
 if(S.on&&isOpen()){e.stopImmediatePropagation();closeSearch(false);repush();return}
 if(typeof prevGuard==='function')return prevGuard.apply(this,arguments);
};

new MutationObserver(susun).observe(document.body,{childList:true,subtree:true});
})();
