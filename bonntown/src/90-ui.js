/* ===== BONNTOWN interface: title, characters and creator, HUD, map, The Honeydew,
   friends, cipher, cards, settings and pause. Built for thumbs first.
   Every button uses one tap handler that ignores scroll drags and never relies on a
   synthetic click; every closed panel is display:none so nothing invisible blocks play. ===== */

BT.ICONS = {
  camera: '<path d="M4 8h4l2-3h4l2 3h4v11H4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="13.5" r="3.5" fill="none" stroke="currentColor" stroke-width="2"/>',
  pause: '<path d="M7 5h3v14H7zM14 5h3v14h-3z"/>', map: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  radio: '<path d="M4 9h16v11H4zM7 9l9-5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="9" cy="14.5" r="2.5"/><path d="M14 13h4M14 16h4" stroke="currentColor" stroke-width="2"/>',
  jump: '<path d="M12 4l7 8h-4v8H9v-8H5z"/>', run: '<path d="M13 4a2 2 0 110 4 2 2 0 010-4zM9 21l2-6-3-3 2-4 4 2 3 1v2l-4-1 2 4-2 1-2 4zM5 13l3-1" fill="currentColor"/>',
  car: '<path d="M5 11l2-5h10l2 5h1v6h-2v2h-3v-2H9v2H6v-2H4v-6zM7.5 11h9l-1.2-3H8.7z"/>', exit: '<path d="M10 4h9v16h-9v-2h7V6h-7zM4 12l5-4v3h7v2H9v3z"/>',
  talk: '<path d="M4 5h16v11H9l-5 4z"/>', door: '<path d="M6 3h12v18H6zM14 12h2"/><circle cx="15" cy="12" r="1.2" fill="#fff"/>', up: '<path d="M12 4l7 8h-5v8h-4v-8H5z"/>',
  cup: '<path d="M7 7h10l-1.5 13h-7zM6 5h12v2H6zM13 2l2 3"/>', star: '<path d="M12 3l2.6 6 6.4.5-5 4.2 1.6 6.3L12 16.6 6.4 20l1.6-6.3-5-4.2 6.4-.5z"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 017-2.5A4 4 0 0119 10c0 5.6-7 10-7 10z"/>', shirt: '<path d="M8 3l4 2 4-2 5 4-3 3-2-1v12H8V9l-2 1-3-3z"/>',
  paint: '<path d="M4 4h14v6H4zM18 7h2v6h-8v3h-2v-5h8z"/><path d="M10 16h2v5h-2z"/>', flag: '<path d="M5 3h2v18H5zM7 4h12l-3 4 3 4H7z"/>', search: '<circle cx="10" cy="10" r="6" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M14.5 14.5L20 20" stroke="currentColor" stroke-width="2.5"/>',
  horn: '<path d="M3 10h4l6-4v12l-6-4H3zM16 8c2 2 2 6 0 8M18.5 5.5c3.5 3.5 3.5 9.5 0 13" fill="none" stroke="currentColor" stroke-width="2"/>', turbo: '<path d="M13 2L5 13h6l-2 9 9-12h-6z"/>',
  gas: '<path d="M7 3h10l2 18H5z"/>', sl: '<path d="M15 4L7 12l8 8z"/>', sr: '<path d="M9 4l8 8-8 8z"/>', brake: '<rect x="5" y="9" width="14" height="10" rx="2"/>', close: '<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
  back: '<path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>', play: '<path d="M7 4l13 8-13 8z"/>', next: '<path d="M5 5l9 7-9 7zM15 5h3v14h-3z"/>', prev: '<path d="M19 5l-9 7 9 7zM6 5h3v14H6z"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="1.5"/>', gear: '<path d="M12 8a4 4 0 100 8 4 4 0 000-8zm8.5 5.5l-2 .4-.6 1.5 1.2 1.7-1.8 1.8-1.7-1.2-1.5.6-.4 2h-2.6l-.4-2-1.5-.6-1.7 1.2-1.8-1.8 1.2-1.7-.6-1.5-2-.4v-2.6l2-.4.6-1.5-1.2-1.7 1.8-1.8 1.7 1.2 1.5-.6.4-2h2.6l.4 2 1.5.6 1.7-1.2 1.8 1.8-1.2 1.7.6 1.5 2 .4z"/>',
  honey: '<path d="M12 2l8 4.6v9.2L12 20.4 4 15.8V6.6z"/>', person: '<circle cx="12" cy="7" r="4"/><path d="M4 21c0-5 4-7 8-7s8 2 8 7z"/>', home: '<path d="M3 11l9-8 9 8v10h-6v-6H9v6H3z"/>'
};
const ic = (n, cls) => '<svg class="bt-ic ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">' + (BT.ICONS[n] || BT.ICONS.star) + '</svg>';
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

BT.CSS = `
.bt-root{--bt-sab:env(safe-area-inset-bottom);position:fixed;inset:0;overflow:hidden;background:#0b1230;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;font-family:"Avenir Next","Trebuchet MS","Segoe UI",system-ui,sans-serif;color:#fff;z-index:9000;-webkit-tap-highlight-color:transparent}
.bt-canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.bt-touch{position:absolute;inset:0}
.bt-hud{position:absolute;inset:0;pointer-events:none}
.bt-hud>*{pointer-events:auto}
.bt-ic{width:26px;height:26px;display:block}
.bt-btn{appearance:none;border:0;cursor:pointer;font:inherit;color:#fff;background:rgba(20,26,48,.55);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-radius:999px;display:flex;align-items:center;justify-content:center;gap:8px;min-width:52px;min-height:52px;box-shadow:0 4px 14px rgba(0,0,0,.25),inset 0 0 0 1.5px rgba(255,255,255,.22);transition:transform .08s,background .15s;touch-action:manipulation}
.bt-btn.on,.bt-btn:active{transform:scale(.93);background:rgba(255,255,255,.3)}
.bt-btn:focus-visible{outline:3px solid #ffd23c;outline-offset:2px}
.bt-top{position:absolute;top:calc(10px + env(safe-area-inset-top));right:calc(10px + env(safe-area-inset-right));display:flex;gap:8px}
.bt-mini{position:absolute;top:calc(10px + env(safe-area-inset-top));left:calc(10px + env(safe-area-inset-left));width:118px;height:118px;border-radius:50%;overflow:hidden;box-shadow:0 4px 16px rgba(0,0,0,.35),0 0 0 3px rgba(255,255,255,.75);background:#7fb8d8;cursor:pointer}
.bt-mini canvas{width:100%;height:100%;display:block}
.bt-count{position:absolute;top:calc(134px + env(safe-area-inset-top));left:calc(12px + env(safe-area-inset-left));display:flex;align-items:center;gap:6px;background:rgba(20,26,48,.55);backdrop-filter:blur(8px);padding:6px 12px 6px 8px;border-radius:999px;font-weight:700;font-size:15px}
.bt-count .bt-ic{color:#ffc21a;width:20px;height:20px}
.bt-obj{position:absolute;top:calc(12px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);max-width:min(52vw,420px);background:rgba(255,255,255,.92);color:#1e2230;font-weight:700;font-size:14px;padding:9px 16px;border-radius:999px;box-shadow:0 4px 16px rgba(0,0,0,.25);text-align:center;line-height:1.25;pointer-events:none}
.bt-portrait .bt-obj{top:calc(64px + env(safe-area-inset-top));max-width:62vw;left:auto;right:10px;transform:none;font-size:13px}
.bt-act{position:absolute;right:calc(16px + env(safe-area-inset-right));bottom:calc(18px + var(--bt-sab));display:grid;grid-template-columns:auto auto;grid-template-rows:auto auto;gap:12px;align-items:end;justify-items:end}
.bt-act .bt-big{width:84px;height:84px;background:rgba(255,194,26,.88);color:#1e2230;box-shadow:0 6px 20px rgba(0,0,0,.3),inset 0 0 0 3px rgba(255,255,255,.5)}
.bt-act .bt-big .bt-ic{width:36px;height:36px}
.bt-act .bt-mid{width:66px;height:66px}
.bt-actlabel{position:absolute;right:calc(16px + env(safe-area-inset-right));bottom:calc(196px + var(--bt-sab));background:rgba(255,194,26,.95);color:#1e2230;font-weight:800;font-size:15px;padding:10px 16px;border-radius:14px;max-width:46vw;box-shadow:0 4px 16px rgba(0,0,0,.25);pointer-events:none}
.bt-actlabel:empty{display:none}
.bt-carhud{position:absolute;left:0;right:0;bottom:0;pointer-events:none;display:none}
.bt-carhud.on{display:block}
.bt-carhud>*{pointer-events:auto}
.bt-pedals{position:absolute;right:calc(14px + env(safe-area-inset-right));bottom:calc(16px + var(--bt-sab));display:flex;gap:12px;align-items:flex-end}
.bt-pedal{width:76px;height:108px;border-radius:22px}
.bt-steer{position:absolute;left:calc(14px + env(safe-area-inset-left));bottom:calc(16px + var(--bt-sab));display:flex;gap:14px}
.bt-steer .bt-btn{width:84px;height:84px;border-radius:50%;background:rgba(30,40,60,.55)}
.bt-steer .bt-btn.on{background:rgba(255,210,60,.8)}
.bt-steer .bt-ic{width:40px;height:40px}
.bt-pedal.gas{background:rgba(70,200,120,.75)}.bt-pedal.brake{background:rgba(232,74,74,.7);height:84px}
.bt-carbtns{position:absolute;right:calc(14px + env(safe-area-inset-right));bottom:calc(136px + var(--bt-sab));display:flex;flex-direction:row-reverse;align-items:center;gap:10px}
.bt-turbo{position:relative}.bt-turbo svg.ring{position:absolute;inset:-4px;width:calc(100% + 8px);height:calc(100% + 8px);transform:rotate(-90deg)}
.bt-speed{position:absolute;left:calc(22px + env(safe-area-inset-left));bottom:calc(112px + var(--bt-sab));font-weight:800;font-size:30px;text-shadow:0 2px 8px rgba(0,0,0,.5);pointer-events:none;text-align:center;line-height:1}
.bt-speed small{display:block;font-size:12px;opacity:.85;font-weight:700;letter-spacing:.1em}
.bt-np{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(64px + var(--bt-sab));background:rgba(20,26,48,.6);backdrop-filter:blur(8px);padding:6px 14px;border-radius:999px;font-size:13px;white-space:nowrap;max-width:70vw;overflow:hidden;text-overflow:ellipsis;pointer-events:none}
.bt-np:empty{display:none}
.bt-toasts{position:absolute;top:calc(64px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);display:flex;flex-direction:column;gap:6px;align-items:center;pointer-events:none;width:min(90vw,460px)}
.bt-portrait .bt-toasts{top:calc(160px + env(safe-area-inset-top))}
.bt-toast{background:rgba(20,26,48,.82);padding:9px 16px;border-radius:14px;font-size:14px;font-weight:600;text-align:center;animation:bttoast .25s ease-out;box-shadow:0 4px 14px rgba(0,0,0,.3)}
.bt-toast.big{background:linear-gradient(135deg,#ff6fae,#ffb347);font-size:17px;font-weight:800}
@keyframes bttoast{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:none}}
.bt-pop{position:absolute;left:50%;top:34%;transform:translate(-50%,-50%);font-size:40px;font-weight:900;color:#ffd23c;text-shadow:0 3px 0 #b8202a,0 6px 18px rgba(0,0,0,.4);pointer-events:none;white-space:nowrap;animation:btpop 1.2s ease-out forwards}
@keyframes btpop{0%{opacity:0;transform:translate(-50%,-30%) scale(.6)}15%{opacity:1;transform:translate(-50%,-50%) scale(1.1)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-80%) scale(1)}}
.bt-stick{position:absolute;width:128px;height:128px;border-radius:50%;background:rgba(255,255,255,.14);box-shadow:inset 0 0 0 2px rgba(255,255,255,.35);display:none;pointer-events:none;z-index:2}
.bt-knob{position:absolute;left:36px;top:36px;width:56px;height:56px;border-radius:50%;background:rgba(255,255,255,.75);box-shadow:0 3px 10px rgba(0,0,0,.25)}
.bt-drive .bt-np{bottom:auto;top:calc(214px + env(safe-area-inset-top))}
.bt-drive .bt-hint{bottom:calc(196px + var(--bt-sab))}
.bt-building .bt-act,.bt-building .bt-actlabel,.bt-building .bt-hint,.bt-building .bt-np,.bt-building .bt-obj,.bt-building .bt-carhud{display:none!important}
.bt-buildpad{position:absolute;inset:0;display:none;touch-action:none;z-index:4;pointer-events:auto}
.bt-building .bt-top,.bt-building .bt-mini,.bt-building .bt-count,.bt-building .bt-toasts{z-index:6}
.bt-building .bt-buildpad{display:block}
.bt-buildbar{position:absolute;left:0;right:0;bottom:0;display:none;z-index:20;pointer-events:auto;background:linear-gradient(160deg,rgba(255,255,255,.96),rgba(246,240,255,.96));color:#1e2230;border-radius:22px 22px 0 0;box-shadow:0 -8px 30px rgba(0,0,0,.3);padding:10px 10px calc(10px + var(--bt-sab));gap:8px;flex-direction:column}
.bt-building .bt-buildbar{display:flex}
.bt-buildbar .row{display:flex;gap:8px;overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none;padding:2px}
.bt-buildbar .row::-webkit-scrollbar{display:none}
.bt-buildbar .bt-chip{flex:0 0 auto;min-height:46px;padding:10px 13px;font-size:14px}
.bt-buildbar .bt-chip.tool{background:#1e2230;color:#fff}
.bt-buildbar .bt-chip.tool.sel{background:#6a4ad8}
.bt-buildbar .bt-chip.done{background:#2fb88a;color:#fff;margin-left:auto}
.bt-buildbar .bt-sw{flex:0 0 auto;width:40px;height:40px}
.bt-buildbar .bt-sw.sel{box-shadow:0 0 0 3px #6a4ad8}
.bt-buildbar .cnt{font-size:12px;opacity:.65;align-self:center;white-space:nowrap}
.bt-root.bt-raise{--bt-sab:calc(env(safe-area-inset-bottom) + 64px)}
.bt-root:not(.bt-portrait) .bt-buildbar{left:auto;width:min(52vw,520px);border-radius:22px 0 0 0}
.bt-hint{position:absolute;left:calc(24px + env(safe-area-inset-left));bottom:calc(40px + var(--bt-sab));font-size:13px;font-weight:700;opacity:.9;pointer-events:none;text-shadow:0 2px 6px rgba(0,0,0,.6);max-width:40vw}
.bt-panel{position:absolute;inset:0;display:none;align-items:center;justify-content:center;background:rgba(8,12,28,.55);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);z-index:35;padding:calc(12px + env(safe-area-inset-top)) calc(12px + env(safe-area-inset-right)) calc(12px + var(--bt-sab)) calc(12px + env(safe-area-inset-left))}
.bt-panel.on{display:flex}
.bt-panel.clear{background:transparent;backdrop-filter:none;-webkit-backdrop-filter:none;pointer-events:none}
.bt-panel.clear .bt-card,.bt-panel.clear .bt-sheet{pointer-events:auto}
.bt-card{background:linear-gradient(160deg,rgba(255,255,255,.97),rgba(246,240,255,.97));color:#1e2230;border-radius:26px;box-shadow:0 20px 60px rgba(0,0,0,.4);width:min(560px,100%);max-height:100%;display:flex;flex-direction:column;overflow:hidden}
.bt-card h2{margin:0;font-size:22px;font-weight:900;letter-spacing:.01em}
.bt-card h3{margin:14px 0 8px;font-size:15px;font-weight:800;color:#6a4ad8;text-transform:uppercase;letter-spacing:.06em}
.bt-head{display:flex;align-items:center;gap:10px;padding:16px 16px 10px 20px}
.bt-head h2{flex:1}
.bt-body{padding:4px 20px 20px;overflow-y:auto;-webkit-overflow-scrolling:touch;touch-action:pan-y;font-size:16px;line-height:1.45}
.bt-x{background:#efe8ff;color:#4a3a8a;box-shadow:none;min-width:48px;min-height:48px}
.bt-row{display:flex;flex-wrap:wrap;gap:8px}
.bt-chip{appearance:none;border:0;font:inherit;cursor:pointer;background:#efe8ff;color:#2a2050;border-radius:14px;padding:12px 14px;min-height:48px;font-weight:700;font-size:15px;touch-action:manipulation}
.bt-chip.sel{background:#6a4ad8;color:#fff;box-shadow:0 0 0 3px #ffd23c}
.bt-chip:active{transform:scale(.96)}
.bt-sw{width:48px;height:48px;border-radius:50%;border:0;cursor:pointer;box-shadow:inset 0 0 0 2px rgba(0,0,0,.12);touch-action:manipulation}
.bt-sw.sel{box-shadow:0 0 0 3px #fff,0 0 0 6px #6a4ad8}
.bt-go{appearance:none;border:0;font:inherit;cursor:pointer;background:linear-gradient(135deg,#ff6fae,#ff9a3d);color:#fff;font-weight:900;font-size:18px;border-radius:18px;padding:16px 22px;min-height:56px;box-shadow:0 6px 18px rgba(255,111,174,.4);touch-action:manipulation}
.bt-go.alt{background:#efe8ff;color:#4a3a8a;box-shadow:none}
.bt-go:active{transform:scale(.97)}
.bt-real{background:#e4f3ff;border-left:5px solid #2f8ad8;border-radius:12px;padding:10px 12px;margin-top:12px;font-size:14px}
.bt-real b,.bt-story b{display:block;font-size:12px;letter-spacing:.08em;text-transform:uppercase;margin-bottom:2px}
.bt-story{background:#ffe8f3;border-left:5px solid #ff6fae;border-radius:12px;padding:10px 12px;margin-top:10px;font-size:14px}
.bt-title{position:absolute;inset:0;display:none;flex-direction:column;align-items:center;justify-content:space-between;padding:calc(30px + env(safe-area-inset-top)) 20px calc(26px + var(--bt-sab));z-index:30;background:linear-gradient(180deg,rgba(10,16,40,.35),rgba(10,16,40,0) 40%,rgba(10,16,40,.55))}
.bt-title.on{display:flex}
.bt-presents{font-size:13px;letter-spacing:.32em;font-weight:800;opacity:.92;text-align:center}
.bt-logo{font-size:min(17vw,104px);font-weight:900;letter-spacing:.02em;line-height:.9;text-align:center;background:linear-gradient(180deg,#fff6c8,#ffc21a 45%,#ff7a3d);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 6px 0 #b8402a) drop-shadow(0 12px 24px rgba(0,0,0,.4));margin-top:8px}
.bt-sub{font-weight:800;letter-spacing:.18em;font-size:12px;opacity:.95;margin-top:10px;text-align:center}
.bt-credit{font-size:14px;font-weight:700;opacity:.95;text-align:center;margin-top:6px}
.bt-tbtns{display:flex;flex-direction:column;gap:12px;width:min(340px,86vw)}
.bt-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
.bt-cc{appearance:none;border:0;font:inherit;text-align:left;cursor:pointer;background:#f4efff;border-radius:16px;padding:10px 12px;min-height:64px;color:#1e2230;touch-action:manipulation}
.bt-cc b{display:block;font-size:15px}.bt-cc span{font-size:12px;color:#6a5a8a;font-weight:700}
.bt-cc.sel{background:#6a4ad8;color:#fff}.bt-cc.sel span{color:#e8deff}
.bt-sheet{position:absolute;left:0;right:0;bottom:0;display:none;z-index:25;max-height:56%;background:linear-gradient(160deg,rgba(255,255,255,.97),rgba(246,240,255,.97));color:#1e2230;border-radius:26px 26px 0 0;box-shadow:0 -10px 40px rgba(0,0,0,.35);flex-direction:column;padding-bottom:var(--bt-sab)}
.bt-sheet.on{display:flex}
.bt-root:not(.bt-portrait) .bt-sheet{left:auto;top:0;width:min(46vw,470px);max-height:none;border-radius:26px 0 0 26px}
.bt-dialog .bt-card{align-self:flex-end;margin-bottom:6px}
.bt-hearts{color:#ff4a8a;font-size:15px;letter-spacing:1px}
.bt-opt{appearance:none;border:0;font:inherit;cursor:pointer;display:block;width:100%;text-align:left;background:#efe8ff;color:#2a2050;border-radius:14px;padding:13px 16px;margin-top:8px;font-weight:700;font-size:15px;min-height:50px;touch-action:manipulation}
.bt-opt.hot{background:#ffd23c}
.bt-cipher{font-family:"Courier New",monospace;font-size:22px;font-weight:900;letter-spacing:.12em;text-align:center;padding:12px;background:#f8f0dc;border-radius:12px;color:#5a3a22;word-break:break-word}
.bt-dec{font-family:"Courier New",monospace;font-size:20px;font-weight:900;letter-spacing:.1em;text-align:center;padding:12px;border-radius:12px;background:#1e2230;color:#9bff3d;margin-top:10px;word-break:break-word}
.bt-shift{display:flex;align-items:center;justify-content:center;gap:16px;margin-top:12px;font-size:22px;font-weight:900}
.bt-alb{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:10px}
.bt-albb{appearance:none;border:0;padding:0;background:none;cursor:pointer;border-radius:14px;overflow:hidden;box-shadow:0 4px 12px rgba(0,0,0,.2);touch-action:manipulation;aspect-ratio:1}
.bt-albb canvas{width:100%;height:100%;display:block}
.bt-albb.sel{box-shadow:0 0 0 4px #ffd23c}
.bt-np2{display:flex;gap:12px;align-items:center;background:#1e2230;color:#fff;border-radius:18px;padding:10px;margin:8px 0}
.bt-np2 canvas{width:64px;height:64px;border-radius:10px}
.bt-np2 .t{flex:1;min-width:0}.bt-np2 .t b{display:block;font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.bt-np2 .t span{font-size:13px;opacity:.8}
.bt-np2 .bt-btn{min-width:46px;min-height:46px;background:rgba(255,255,255,.15)}
.bt-range{width:100%;height:44px;accent-color:#6a4ad8}
.bt-mapc{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
.bt-mapui{position:absolute;top:calc(10px + env(safe-area-inset-top));left:10px;right:10px;display:flex;justify-content:space-between;align-items:flex-start;pointer-events:none}
.bt-mapui>*{pointer-events:auto}
.bt-maplegend{background:rgba(255,255,255,.92);color:#1e2230;border-radius:16px;padding:10px 14px;font-size:13px;font-weight:700;max-width:60vw}
.bt-fade{position:absolute;inset:0;background:#0b1230;opacity:0;pointer-events:none;transition:opacity .3s;z-index:40}
.bt-fade.on{opacity:1;pointer-events:auto}
.bt-fps{position:absolute;left:50%;top:2px;transform:translateX(-50%);font-size:11px;opacity:.7;pointer-events:none}
.bt-tip{position:absolute;left:50%;bottom:calc(140px + var(--bt-sab));transform:translateX(-50%);background:rgba(20,26,48,.75);padding:8px 14px;border-radius:999px;font-size:13px;font-weight:700;display:none}
.bt-big-text .bt-body,.bt-big-text .bt-opt,.bt-big-text .bt-chip{font-size:19px}.bt-big-text .bt-obj,.bt-big-text .bt-toast{font-size:17px}
.bt-load{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 40%,#2a3a8a,#0b1230);z-index:50;gap:14px;font-weight:800}
.bt-bar{width:220px;height:10px;border-radius:5px;background:rgba(255,255,255,.2);overflow:hidden}.bt-bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#ffd23c,#ff6fae);transition:width .2s}
`;

/* one reliable tap handler: pointerdown + pointerup on the same element, small movement only */
/* Ghost-click guard: a touch tap fires pointerup, and the browser then sends a click to
   whatever is under the finger. If the tap closed a panel, that click would land on the
   screen behind it. So for a moment after any handled tap, stray clicks are swallowed. */
BT._lastTap = { ts: -1e9, el: null };
if (!BT._ghostGuard) {
  BT._ghostGuard = true;
  // event timestamps are compared (not "now"), so this still works when a slow frame delays the click
  document.addEventListener('click', (e) => {
    const L = BT._lastTap; if (!L.el) return;
    const fromTap = e.timeStamp - L.ts < 800 && e.timeStamp >= L.ts - 50;
    if (fromTap && !(e.target.closest && e.target.closest('a[data-ext]'))) { e.stopPropagation(); e.preventDefault(); }
  }, true);
}
BT.tap = function (el, fn) {
  let down = null;
  el.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, id: e.pointerId }; e.stopPropagation(); });
  el.addEventListener('pointerup', (e) => { if (!down || down.id !== e.pointerId) return; const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y); down = null; e.stopPropagation(); if (moved > 12) return; BT._lastTap = { ts: e.timeStamp, el }; fn(e); });
  el.addEventListener('pointercancel', () => { down = null; });
  // keyboard and assistive tech send a click with no pointerup before it
  el.addEventListener('click', (e) => { e.stopPropagation(); fn(e); });
};
/* hold buttons (jump, sprint, pedals) */
BT.hold = function (el, onDown, onUp) {
  const ids = new Set();
  el.addEventListener('pointerdown', (e) => { ids.add(e.pointerId); try { el.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ } el.classList.add('on'); onDown(); e.preventDefault(); e.stopPropagation(); });
  const up = (e) => { if (!ids.has(e.pointerId)) return; ids.delete(e.pointerId); if (!ids.size) { el.classList.remove('on'); onUp && onUp(); } e.stopPropagation(); };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('lostpointercapture', up);
  el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { onDown(); setTimeout(() => onUp && onUp(), 150); } });
};

BT.UI = function (app) {
  const U = this, root = app.stage.wrap, hud = app.stage.hud;
  U.app = app; U.panels = {}; U.openName = null;
  const h = (html) => { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstChild; };
  U.h = h;
  if (!document.getElementById('bt-css')) { const st = document.createElement('style'); st.id = 'bt-css'; st.textContent = BT.CSS; document.head.appendChild(st); }

  /* ---------- HUD ---------- */
  U.mini = h('<div class="bt-mini" role="button" aria-label="Open the map"><canvas width="236" height="236"></canvas></div>');
  U.count = h('<div class="bt-count" aria-live="polite">' + ic('honey') + '<span>0</span></div>');
  U.obj = h('<div class="bt-obj" aria-live="polite" style="display:none"></div>');
  U.top = h('<div class="bt-top"></div>');
  U.bRadio = h('<button class="bt-btn" aria-label="The Honeydew radio">' + ic('radio') + '</button>');
  U.bMap = h('<button class="bt-btn" aria-label="Map">' + ic('map') + '</button>');
  U.bPause = h('<button class="bt-btn" aria-label="Pause">' + ic('pause') + '</button>');
  U.bCam = h('<button class="bt-btn" aria-label="Camera">' + ic('camera') + '</button>');
  U.top.append(U.bCam, U.bRadio, U.bMap, U.bPause);
  U.act = h('<div class="bt-act"></div>');
  U.bSprint = h('<button class="bt-btn bt-mid" aria-label="Sprint">' + ic('run') + '</button>');
  U.bJump = h('<button class="bt-btn bt-mid" aria-label="Jump">' + ic('jump') + '</button>');
  U.bAction = h('<button class="bt-btn bt-big" aria-label="Action">' + ic('car') + '</button>');
  U.act.append(h('<span></span>'), U.bJump, U.bSprint, U.bAction);
  U.actLabel = h('<div class="bt-actlabel"></div>');
  U.carhud = h('<div class="bt-carhud"></div>');
  U.pedals = h('<div class="bt-pedals"></div>');
  U.bBrake = h('<button class="bt-btn bt-pedal brake" aria-label="Brake and reverse">' + ic('brake') + '</button>');
  U.bGas = h('<button class="bt-btn bt-pedal gas" aria-label="Gas">' + ic('gas') + '</button>');
  U.pedals.append(U.bBrake, U.bGas);
  U.steerPad = h('<div class="bt-steer"></div>');
  U.bLeft = h('<button class="bt-btn" aria-label="Steer left">' + ic('sl') + '</button>');
  U.bRight = h('<button class="bt-btn" aria-label="Steer right">' + ic('sr') + '</button>');
  U.steerPad.append(U.bLeft, U.bRight);
  U.carbtns = h('<div class="bt-carbtns"></div>');
  U.bTurbo = h('<button class="bt-btn bt-mid bt-turbo" aria-label="Turbo">' + ic('turbo') + '<svg class="ring" viewBox="0 0 36 36"><circle cx="18" cy="18" r="16" fill="none" stroke="#ffd23c" stroke-width="3" stroke-dasharray="100.5" stroke-dashoffset="0"/></svg></button>');
  U.bHorn = h('<button class="bt-btn" aria-label="Horn">' + ic('horn') + '</button>');
  U.bExit = h('<button class="bt-btn" aria-label="Get out">' + ic('exit') + '</button>');
  U.carbtns.append(U.bTurbo, U.bHorn, U.bExit);
  U.speed = h('<div class="bt-speed">0<small>MPH</small></div>');
  U.np = h('<div class="bt-np"></div>');
  U.carhud.append(U.pedals, U.steerPad, U.carbtns, U.speed);
  U.toasts = h('<div class="bt-toasts" aria-live="polite"></div>');
  U.hint = h('<div class="bt-hint"></div>');
  U.fps = h('<div class="bt-fps"></div>');
  U.tip = h('<div class="bt-tip">Turn your phone sideways for a bigger view</div>');
  hud.append(U.mini, U.count, U.obj, U.top, U.act, U.actLabel, U.carhud, U.np, U.toasts, U.hint, U.fps, U.tip);
  /* ---------- build mode: a tap pad over the view and a bar of pieces ---------- */
  U.buildpad = h('<div class="bt-buildpad" aria-label="Your Lot: tap to place, drag to look around"></div>');
  U.buildbar = h('<div class="bt-buildbar" role="toolbar" aria-label="Build tools"></div>');
  hud.append(U.buildpad, U.buildbar);
  U.bcat = 'build';
  U.renderBuild = function () {
    const G = app.game, b = G && G.building; if (!b) return;
    const items = BT.HOME_ITEMS.filter((i) => i.cat === U.bcat), def = b.sel && BT.homeItem(b.sel);
    const showSw = b.tool === 'paint' || (def && def.paint);
    U.buildbar.innerHTML =
      '<div class="row">' + [['build', 'Build'], ['furn', 'Furniture'], ['garden', 'Garden']].map(([k, n]) => '<button class="bt-chip' + (U.bcat === k ? ' sel' : '') + '" data-bc="' + k + '">' + n + '</button>').join('') + '<span class="cnt">' + G.home.items.length + ' / ' + BT.HOME_MAX + '</span><button class="bt-chip done" data-bt="done">Done</button></div>' +
      '<div class="row">' + items.map((i) => '<button class="bt-chip' + (b.sel === i.t && b.tool === 'place' ? ' sel' : '') + '" data-bi="' + i.t + '">' + i.name + '</button>').join('') + '</div>' +
      (showSw ? '<div class="row">' + BT.HOME_COLORS.map((c) => '<button class="bt-sw' + (b.c === c ? ' sel' : '') + '" style="background:' + c + '" data-bcol="' + c + '" aria-label="Colour ' + c + '"></button>').join('') + '</div>' : '') +
      '<div class="row"><button class="bt-chip tool" data-bt="turn">Turn</button><button class="bt-chip tool' + (b.tool === 'paint' ? ' sel' : '') + '" data-bt="paint">Paint</button><button class="bt-chip tool' + (b.tool === 'remove' ? ' sel' : '') + '" data-bt="remove">Remove</button><button class="bt-chip tool" data-bt="undo"' + (b.undo.length ? '' : ' disabled style="opacity:.45"') + '>Undo</button><button class="bt-chip tool" data-bt="zin" aria-label="Zoom in">+</button><button class="bt-chip tool" data-bt="zout" aria-label="Zoom out">−</button></div>';
    U.buildbar.querySelectorAll('[data-bc]').forEach((e) => BT.tap(e, () => { U.bcat = e.dataset.bc; U.renderBuild(); }));
    U.buildbar.querySelectorAll('[data-bi]').forEach((e) => BT.tap(e, () => { G.selectBuild(e.dataset.bi); app.audio.sfx('ui'); U.renderBuild(); }));
    U.buildbar.querySelectorAll('[data-bcol]').forEach((e) => BT.tap(e, () => { b.c = e.dataset.bcol; if (b.sel) G.setGhost(b.sel); U.renderBuild(); }));
    U.buildbar.querySelectorAll('[data-bt]').forEach((e) => BT.tap(e, () => {
      const t = e.dataset.bt;
      if (t === 'turn') { b.r = (b.r + 1) % 4; if (b.ghost) b.ghost.rotation.y = -b.r * Math.PI / 2; app.audio.sfx('click'); }
      else if (t === 'paint') { b.tool = b.tool === 'paint' ? 'place' : 'paint'; if (b.tool === 'paint') { b.sel = null; G.setGhost(null); if (!b.c) b.c = BT.HOME_COLORS[1]; BT.bus.emit('toast', { text: 'Pick a colour, then tap a wall, floor or piece of furniture.', key: 'painttip' }); } }
      else if (t === 'remove') { b.tool = b.tool === 'remove' ? 'place' : 'remove'; if (b.tool === 'remove') { b.sel = null; G.setGhost(null); } }
      else if (t === 'undo') G.buildUndo();
      else if (t === 'zin') b.dist = clamp(b.dist - 5, 8, 60);
      else if (t === 'zout') b.dist = clamp(b.dist + 5, 8, 60);
      else if (t === 'done') { G.stopBuild(); return; }
      U.renderBuild();
    }));
  };
  // the pad: a tap places or picks; a drag turns the view; two fingers zoom
  {
    const pad = U.buildpad, pts = new Map(); let down = null, pinch0 = 0, dist0 = 0;
    const ray = new THREE.Raycaster(), v2 = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hitP = new THREE.Vector3();
    const toWorld = (cx, cy) => { const G = app.game, E = app.engine, r = E.stage.canvas.getBoundingClientRect(); v2.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1); ray.setFromCamera(v2, E.camera); plane.constant = -G.W.homeLot.y; return ray.ray.intersectPlane(plane, hitP) ? hitP : null; };
    pad.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); try { pad.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ } pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pts.size === 1) down = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, moved: false, id: e.pointerId }; else { down = null; const a = [...pts.values()]; pinch0 = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y); dist0 = app.game.building ? app.game.building.dist : 30; } });
    pad.addEventListener('pointermove', (e) => {
      const G = app.game, b = G && G.building; if (!b) return;
      if (pts.has(e.pointerId)) pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 2) { const a = [...pts.values()]; const d = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y); if (pinch0 > 10) b.dist = clamp(dist0 * pinch0 / d, 8, 60); return; }
      if (down && e.pointerId === down.id) { const dx = e.clientX - down.lx, dy = e.clientY - down.ly; if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 12) down.moved = true; if (down.moved) { b.yaw -= dx * 0.006; b.pitch = clamp(b.pitch + dy * 0.004, 0.45, 1.35); } down.lx = e.clientX; down.ly = e.clientY; return; }
      if (e.pointerType === 'mouse' && b.sel) { const p = toWorld(e.clientX, e.clientY); if (p) G.moveGhost(p.x, p.z); }
    });
    const up = (e) => {
      const G = app.game, b = G && G.building; const wasTap = down && e.pointerId === down.id && !down.moved; pts.delete(e.pointerId); if (down && e.pointerId === down.id) down = null; if (!b || !wasTap) return;
      const p = toWorld(e.clientX, e.clientY); if (!p) return; G.buildTap(p.x, p.z, ray); U.renderBuild();
    };
    pad.addEventListener('pointerup', up); pad.addEventListener('pointercancel', (e) => { pts.delete(e.pointerId); down = null; });
  }
  BT.bus.on('build', (e) => { root.classList.toggle('bt-building', !!e.on); if (e.on) { U.bcat = 'build'; U.renderBuild(); } else U.buildbar.innerHTML = ''; });
  U.fadeEl = h('<div class="bt-fade"></div>'); root.appendChild(U.fadeEl);

  const I = app.input;
  BT.hold(U.bJump, () => I.press('jump'));
  BT.hold(U.bSprint, () => I.hold('sprint', true), () => I.hold('sprint', false));
  BT.tap(U.bAction, () => I.press('action'));
  BT.hold(U.bGas, () => I.hold('gas', true), () => I.hold('gas', false));
  BT.hold(U.bBrake, () => I.hold('brake', true), () => I.hold('brake', false));
  BT.hold(U.bLeft, () => I.hold('steerL', true), () => I.hold('steerL', false));
  BT.hold(U.bRight, () => I.hold('steerR', true), () => I.hold('steerR', false));
  BT.tap(U.bTurbo, () => I.press('boost'));
  BT.tap(U.bHorn, () => I.press('horn'));
  BT.tap(U.bExit, () => I.press('exit'));
  BT.tap(U.bPause, () => U.toggle('pause'));
  BT.tap(U.bMap, () => U.toggle('map'));
  BT.tap(U.bCam, () => { if (U.openName === 'camera') U.close(); else if (app.game && !app.game.player.car) app.game.openCamera(); });
  BT.tap(U.mini, () => U.toggle('map'));
  BT.tap(U.bRadio, () => U.toggle('radio'));

  U.toast = function (o) {
    if (o.key) { if (U._tk && U._tk[o.key] && performance.now() - U._tk[o.key] < 4000) return; (U._tk = U._tk || {})[o.key] = performance.now(); }
    const t = h('<div class="bt-toast' + (o.big ? ' big' : '') + '"></div>'); t.textContent = o.text;
    U.toasts.appendChild(t); while (U.toasts.children.length > 3) U.toasts.firstChild.remove();
    setTimeout(() => t.remove(), o.big ? 3200 : 2600);
  };
  BT.bus.on('toast', (o) => { if (o.quiet && U.openName) return; U.toast(o); });
  BT.bus.on('objective', (o) => { U.obj.style.display = o ? 'block' : 'none'; U.obj.textContent = o || ''; });
  BT.bus.on('prompt', (p) => {
    const g = app.game; const inCar = g && g.player.car;
    U.actLabel.textContent = p.label && !inCar ? p.label : p.label && inCar && p.label !== 'Get out' ? p.label : '';
    U.bAction.innerHTML = ic(p.icon || (inCar ? 'exit' : 'jump'));
    U.bAction.style.visibility = p.label ? 'visible' : 'hidden';
    U.bAction.style.display = inCar && (!p.label || p.label === 'Get out') ? 'none' : ''; // the car already has its own Get out button
    U.bAction.setAttribute('aria-label', p.label || 'Action');
  });
  BT.bus.on('mode', (m) => { const car = m === 'car'; U.carhud.classList.toggle('on', car); root.classList.toggle('bt-drive', car); U.act.style.display = car ? 'none' : ''; U.updateHint(); if (car) { U.carbtns.appendChild(U.bAction); U.bAction.classList.remove('bt-big'); U.bAction.classList.add('bt-mid'); } else { U.act.appendChild(U.bAction); U.bAction.classList.add('bt-big'); U.bAction.classList.remove('bt-mid'); } });
  BT.bus.on('hud', () => U.updateCount());
  BT.bus.on('stuntpop', (p) => { const t = h('<div class="bt-pop"></div>'); t.textContent = '+' + p.pts + (p.spins ? ' SPIN x' + p.spins + '!' : ' AIR!'); hud.appendChild(t); setTimeout(() => t.remove(), 1300); });
  BT.bus.on('radio', (r) => { U.np.textContent = r ? '\u266A The Honeydew: ' + r.title + ' by ' + r.artist : ''; if (U.openName === 'radio') U.renderRadio(); });
  BT.bus.on('fps', (f) => { U.fps.textContent = app.save.settings.showFps ? Math.round(f) + ' fps, ' + app.engine.qTier : ''; });
  BT.bus.on('resize', () => { U.tip.style.display = app.engine.w < app.engine.h && !app.save.tutorial.rotateTip && app.game && !U.title.classList.contains('on') ? 'block' : 'none'; clearTimeout(U._tipT); U._tipT = setTimeout(() => { U.tip.style.display = 'none'; }, 6000); if (U.openName === 'map') U.drawMap(); });
  U.updateHint = function () { const g = app.game; if (!g) return; const car = g.player.car; U.hint.textContent = app.input.lastKind === 'keyboard' ? (car ? 'WASD drive, Space turbo, Q get out' : 'WASD move, drag to look, Space jump, E action') : (app.save.settings.controls || 'finger') === 'finger' ? (car ? (app.save.tutorial.drove ? '' : 'Hold your finger where you want to drive. Lift it to stop.') : app.save.tutorial.moved ? '' : 'Tap where to walk, or hold your finger down to lead the way. Two fingers turn the camera.') : car ? (app.save.tutorial.drove ? '' : 'Arrows steer. Green pedal goes, red pedal stops.') : app.save.tutorial.moved ? '' : 'Drag on the left to walk, on the right to look around'; };
  U.updateCount = function () { const g = app.game; if (!g) return; U.count.querySelector('span').textContent = Object.keys(app.save.honeycombs).length + ' / ' + g.honey.length; };

  /* ---------- panels ---------- */
  U.panel = function (name, cls) { const p = h('<div class="bt-panel ' + (cls || '') + '" role="dialog" aria-modal="true"></div>'); root.appendChild(p); U.panels[name] = p; return p; };
  U.open = function (name, arg) {
    if (U.openName && U.openName !== name) U.close(true);
    U.openName = name; const p = U.panels[name] || U.build(name);
    p.classList.add('on'); U.render(name, arg);
    const pausing = ['pause', 'map', 'settings', 'chars', 'creator', 'help', 'cipher', 'confirm', 'gears', 'journal', 'cafe', 'adopt', 'album', 'bench', 'fair'].includes(name);
    if (pausing) app.engine.setPaused(true, 'menu');
    app.audio.sfx('ui');
  };
  U.close = function (silent) {
    if (!U.openName) return; const p = U.panels[U.openName]; if (p) p.classList.remove('on');
    const was = U.openName; U.openName = null;
    if (was === 'chars' || was === 'creator' || was === 'wardrobe') app.hideStudio();
    if (!U.title.classList.contains('on')) app.engine.setPaused(false);
    if (!silent) app.audio.sfx('ui');
  };
  U.toggle = function (name) { if (U.openName === name) U.close(); else U.open(name); };
  U.blocking = function () { return !!U.openName && U.openName !== 'radio' && U.openName !== 'camera' || U.title.classList.contains('on'); };
  U.fade = function (fn) { U.fadeEl.classList.add('on'); setTimeout(() => { try { fn(); } catch (e) { BT.logError('fade', e); } setTimeout(() => U.fadeEl.classList.remove('on'), 120); }, 320); };
  U.build = function (name) {
    const p = U.panel(name, name === 'dialog' ? 'bt-dialog' : name === 'radio' || name === 'camera' ? 'clear' : '');
    return p;
  };
  const card = (title, body, opts) => '<div class="bt-card" style="' + ((opts && opts.style) || '') + '"><div class="bt-head">' + (opts && opts.back ? '<button class="bt-btn bt-x" data-a="back" aria-label="Back">' + ic('back') + '</button>' : '') + '<h2>' + title + '</h2>' + (opts && opts.noClose ? '' : '<button class="bt-btn bt-x" data-a="close" aria-label="Close">' + ic('close') + '</button>') + '</div><div class="bt-body">' + body + '</div></div>';
  U.wire = function (p, handlers) { p.querySelectorAll('[data-a]').forEach((el) => BT.tap(el, () => { const a = el.getAttribute('data-a'); if (a === 'close') U.close(); else if (handlers && handlers[a]) handlers[a](el); else if (a === 'back') U.open(U.backTo || 'pause'); })); };

  U.render = function (name, arg) {
    const p = U.panels[name]; const g = app.game, s = app.save;
    if (name === 'pause') {
      p.innerHTML = card('Paused', '<div class="bt-tbtns" style="width:100%">' +
        '<button class="bt-go" data-a="resume">Keep playing</button>' +
        '<button class="bt-go alt" data-a="chars">' + 'Characters and wardrobe</button>' +
        '<button class="bt-go alt" data-a="map">Map</button>' +
        '<button class="bt-go alt" data-a="journal">The Liberty Letters</button>' +
        '<button class="bt-go alt" data-a="radio">The Honeydew radio</button>' +
        '<button class="bt-go alt" data-a="settings">Settings</button>' +
        '<button class="bt-go alt" data-a="help">How to play</button>' +
        '<button class="bt-go alt" data-a="home">Back to the boardwalk</button>' +
        (app.onExit ? '<button class="bt-go alt" data-a="quit">Save and exit to the arcade</button>' : '') +
        '</div><p style="font-size:13px;color:#6a5a8a;margin-top:14px">Saved automatically. ' + U.progressLine() + '</p>');
      U.wire(p, { resume: () => U.close(), chars: () => { U.backTo = 'pause'; U.open('chars'); }, map: () => U.open('map'), radio: () => U.open('radio'), settings: () => { U.backTo = 'pause'; U.open('settings'); }, help: () => U.open('help'), journal: () => g && g.openJournal(), home: () => { U.close(); app.respawn(); }, quit: () => app.exit() });
    }
    if (name === 'help') {
      p.innerHTML = card('How to play', ((app.save.settings.controls || 'finger') === 'finger' ? '<p><b>Walk:</b> tap the spot you want to go to, or hold your finger on the screen and your character follows it. <b>Look around:</b> drag with two fingers.</p><p><b>Tap a car</b> to walk over and get in. <b>Tap a friend</b> to go and say hi.</p><p><b>Drive:</b> hold your finger where you want the car to go. Lift your finger to stop. The arrow buttons and pedals work too.</p><p>Prefer a joystick? Choose Stick and buttons under Settings, Controls.</p>' : '<p><b>Walk:</b> drag your thumb on the left side of the screen. <b>Look:</b> drag on the right side.</p><p><b>Driving:</b> steer with the arrow buttons on the left (or drag the stick), green pedal to go, red pedal to stop and reverse.</p>') + '<p><b>Jump</b> with the arrow button, <b>run faster</b> by holding the runner button.</p><p>The big yellow button does whatever is nearby: drive a car, talk to a friend, open a door, ride the elevator. The lightning button is turbo.</p><p><b>Collect</b> the golden honeycombs hidden all over Downtown, find secrets, make friends, and tune in to The Honeydew.</p><p>Falling from somewhere high? Your umbrella pops open. Nobody gets hurt in Bonntown.</p><p>Keyboard: WASD or arrows, mouse to look, Space jump, Shift run, E action, M map, R radio, Esc pause. Controllers work too.</p><p style="font-size:12px;color:#6a5a8a">Thank you: the people were built with ara3d from free MakeHuman characters. Their movements come from the CMU Graphics Lab Motion Capture Database (mocap.cs.cmu.edu), created with funding from NSF EIA-0196217.</p>', { back: true });
      U.backTo = 'pause'; U.wire(p);
    }
    if (name === 'settings') U.renderSettings();
    if (name === 'chars') U.renderChars();
    if (name === 'creator' || name === 'wardrobe') U.renderCreator(name);
    if (name === 'map') U.renderMap();
    if (name === 'radio') U.renderRadio();
    if (name === 'dialog') U.renderDialog(arg);
    if (name === 'cipher') U.renderCipher(arg);
    if (name === 'card') U.renderCard(arg);
    if (name === 'motors') U.renderMotors();
    if (name === 'confirm') { p.innerHTML = card(arg.title, '<p>' + esc(arg.text) + '</p><div class="bt-row" style="margin-top:12px"><button class="bt-go" data-a="yes">' + esc(arg.yes) + '</button><button class="bt-go alt" data-a="no">Cancel</button></div>'); U.wire(p, { yes: () => { U.close(); arg.fn(); }, no: () => U.open(arg.back || 'settings') }); }
  };
  U.progressLine = function () { const s = app.save, g = app.game; if (!g) return ''; const hc = Object.keys(s.honeycombs).length, eg = Object.keys(s.eggs).length; return hc + ' of ' + g.honey.length + ' honeycombs, ' + eg + ' secrets found.'; };

  /* ---------- dialog with friends ---------- */
  U.renderDialog = function (d) {
    const p = U.panels.dialog; U.dlg = d;
    const hearts = '\u2665'.repeat(Math.min(10, d.hearts || 0)) + '\u2661'.repeat(10 - Math.min(10, d.hearts || 0));
    p.innerHTML = card(esc(d.name) + ' <span class="bt-hearts" aria-label="' + (d.hearts || 0) + ' of 10 hearts">' + hearts + '</span>', '<p class="bt-dtext">' + esc(d.text) + '</p><div class="bt-opts">' + d.options.map((o, i) => '<button class="bt-opt' + (i === 0 && /smoothie|letter|scored/i.test(o.text) ? ' hot' : '') + '" data-a="o' + i + '">' + esc(o.text) + '</button>').join('') + '<button class="bt-opt" data-a="bye">See you later!</button></div>');
    const hs = {}; d.options.forEach((o, i) => { hs['o' + i] = () => { const r = o.fn(); if (r === null) return; const fr = app.save.friends[d.friendId]; d.hearts = fr ? fr.hearts : d.hearts; d.text = r; d.options = d.options.filter((x) => x !== o); U.renderDialog(d); }; });
    hs.bye = () => U.close();
    U.wire(p, hs);
  };

  /* ---------- cipher wheel ---------- */
  U.renderCipher = function (a) {
    const p = U.panels.cipher; const enc = (t, k) => t.replace(/[A-Z]/g, (c) => String.fromCharCode(((c.charCodeAt(0) - 65 + k + 26) % 26) + 65));
    a.shift = a.shift || 0; a.coded = a.coded || enc(a.plain, a.key);
    const dec = enc(a.coded, -a.shift);
    const solved = a.shift === a.key;
    p.innerHTML = card('Crack the code', '<p>Keeper Wren holds the letter up to the light. "Every letter has been moved along the alphabet. Turn the wheel until the words make sense!"</p><div class="bt-cipher">' + a.coded + '</div><div class="bt-shift"><button class="bt-btn bt-x" data-a="minus" aria-label="Turn back">' + ic('prev') + '</button><span>Shift ' + a.shift + '</span><button class="bt-btn bt-x" data-a="plus" aria-label="Turn forward">' + ic('next') + '</button></div><div class="bt-dec">' + dec + '</div>' + (solved ? '<div style="text-align:center;margin-top:14px"><button class="bt-go" data-a="done">That\'s it! It makes sense!</button></div>' : '<p style="font-size:13px;color:#6a5a8a;text-align:center">Hint: try a small number. Julius Caesar liked this one.</p>'), { noClose: false });
    U.wire(p, { minus: () => { a.shift = (a.shift + 25) % 26; app.audio.sfx('click'); U.renderCipher(a); }, plus: () => { a.shift = (a.shift + 1) % 26; app.audio.sfx('click'); U.renderCipher(a); }, done: () => { U.close(); a.onSolve(); } });
  };

  /* ---------- info cards with clearly marked history and story ---------- */
  U.renderCard = function (a) {
    const p = U.panels.card;
    p.innerHTML = card(esc(a.title), '<p>' + esc(a.text) + '</p>' + (a.real ? '<div class="bt-real"><b>Real history</b>' + esc(BT.cap(a.real.replace(/^Real history:\s*/, ''))) + '</div>' : '') + (a.story ? '<div class="bt-story"><b>Bonntown story (made up)</b>' + esc(BT.cap(a.story.replace(/^Bonntown story \(made up\):\s*/, ''))) + '</div>' : '') + '<div style="margin-top:14px"><button class="bt-go" data-a="ok">' + (a.kind === 'win' ? 'Yay!' : 'Got it') + '</button></div>');
    U.wire(p, { ok: () => U.close() });
  };

  /* ---------- settings ---------- */
  U.renderSettings = function () {
    const p = U.panels.settings, st = app.save.settings;
    const seg = (key, opts) => '<div class="bt-row">' + opts.map(([v, l]) => '<button class="bt-chip' + (st[key] === v ? ' sel' : '') + '" data-a="set" data-k="' + key + '" data-v="' + v + '">' + l + '</button>').join('') + '</div>';
    const tog = (key, l) => '<button class="bt-chip' + (st[key] ? ' sel' : '') + '" data-a="tog" data-k="' + key + '">' + l + (st[key] ? ': on' : ': off') + '</button>';
    p.innerHTML = card('Settings', '<h3>Sound</h3><label>Music <input class="bt-range" type="range" min="0" max="1" step="0.05" value="' + st.music + '" data-r="music"></label><label>Sound effects <input class="bt-range" type="range" min="0" max="1" step="0.05" value="' + st.sfx + '" data-r="sfx"></label>' +
      '<h3>Controls</h3>' + seg('controls', [['finger', 'Finger: tap or hold where to go'], ['stick', 'Stick and buttons']]) +
      '<h3>Button height</h3>' + seg('raiseControls', [['auto', 'Auto'], ['on', 'Raised'], ['off', 'Low']]) + '<p style="font-size:12px;color:#6a5a8a">Raised lifts the bottom buttons above anything the page puts on top of the game. Auto raises them when Bonntown runs inside another page.</p>' +
      '<h3>Graphics</h3>' + seg('quality', [['auto', 'Auto'], ['low', 'Low'], ['medium', 'Medium'], ['high', 'High']]) +
      '<h3>Comfort</h3><div class="bt-row">' + tog('reduceMotion', 'Reduce motion') + tog('bigText', 'Bigger text') + tog('invertY', 'Invert camera') + tog('radioOnFoot', 'Radio on foot') + tog('showFps', 'Show speed meter') + '</div><label>Camera speed <input class="bt-range" type="range" min="0.4" max="2" step="0.1" value="' + st.camSpeed + '" data-r="camSpeed"></label>' +
      '<h3>Challenge</h3>' + seg('difficulty', [['relaxed', 'Relaxed (no timers)'], ['normal', 'Normal']]) +
      '<h3>World</h3>' + seg('timeLock', [['cycle', 'Day and night'], ['day', 'Always day'], ['sunset', 'Sunset'], ['night', 'Night']]) + seg('weather', [['auto', 'Changing weather'], ['clear', 'Sunny'], ['rain', 'Rain']]) +
      '<h3>Save</h3><button class="bt-chip" data-a="reset">Start Bonntown over</button><p style="font-size:12px;color:#6a5a8a">Bonntown keeps its own save, so this never touches any other game in the arcade.</p>', { back: true });
    U.wire(p, {
      set: (el) => { st[el.dataset.k] = el.dataset.v; if (el.dataset.k === 'raiseControls') U.applySettings(); if (el.dataset.k === 'quality') { app.engine.qTier = st.quality === 'auto' ? 'medium' : st.quality; app.engine.applyQuality(); } U.renderSettings(); },
      tog: (el) => { st[el.dataset.k] = !st[el.dataset.k]; U.applySettings(); U.renderSettings(); },
      reset: () => U.open('confirm', { title: 'Start over?', text: 'This clears your Bonntown honeycombs, friends, outfits and secrets. It can\'t be undone.', yes: 'Yes, start over', fn: () => app.resetAll() })
    });
    p.querySelectorAll('[data-r]').forEach((r) => { r.addEventListener('pointerdown', (e) => e.stopPropagation()); r.addEventListener('input', () => { st[r.dataset.r] = parseFloat(r.value); app.audio.setVolumes(); }); });
  };
  U.applySettings = function () { const st = app.save.settings; root.classList.toggle('bt-big-text', !!st.bigText); let framed = false; try { framed = window.self !== window.top; } catch (e) { framed = true; } root.classList.toggle('bt-raise', st.raiseControls === 'on' || ((st.raiseControls || 'auto') === 'auto' && framed)); app.audio.setVolumes(); };

  /* ---------- character select ---------- */
  U.charFilter = 'g';
  U.renderChars = function () {
    const p = U.panels.chars, s = app.save;
    p.classList.add('clear');
    const list = BT.CHARS.filter((c) => c.g === U.charFilter);
    const cur = U.pending || s.char.preset;
    const c = BT.charById(cur), perk = BT.PERKS[c.perk];
    p.innerHTML = '<div class="bt-sheet on" style="position:absolute"><div class="bt-head"><h2>Choose your character</h2><button class="bt-btn bt-x" data-a="close" aria-label="Close">' + ic('close') + '</button></div><div class="bt-body">' +
      '<div class="bt-row" style="margin-bottom:10px"><button class="bt-chip' + (U.charFilter === 'g' ? ' sel' : '') + '" data-a="fg">20 girls</button><button class="bt-chip' + (U.charFilter === 'b' ? ' sel' : '') + '" data-a="fb">20 boys</button></div>' +
      '<div style="background:#fff;border-radius:16px;padding:10px 12px;margin-bottom:10px"><b style="font-size:17px">' + esc(c.name) + '</b><br><span style="color:#6a4ad8;font-weight:800">' + esc(c.role) + '</span><p style="margin:6px 0;font-style:italic">"' + esc(c.line) + '"</p><span style="font-size:14px"><b>' + perk.n + ':</b> ' + perk.d + '</span>' + (BT.lifeOf(c.id) ? (() => { const L = BT.lifeOf(c.id), A = (s.lives || {})[c.id]; return '<p style="margin:6px 0 2px;font-size:13px;line-height:1.35"><b>' + esc(L.pers) + '.</b> ' + esc(L.story) + '</p><span style="font-size:13px;line-height:1.35"><b>Favorite spot:</b> ' + esc(BT.SPOTS[L.spot]) + ' · <b>Best friends:</b> ' + esc(L.friends.map((f) => BT.charById(f).name).join(' and ')) + (A && A.stage >= 2 ? ' · <b>Adventure:</b> done' : '') + '</span>'; })() : '') + '</div>' +
      '<div class="bt-grid">' + list.map((q) => '<button class="bt-cc' + (q.id === cur ? ' sel' : '') + '" data-a="c" data-id="' + q.id + '"><b>' + esc(q.name) + '</b><span>' + esc(q.role.replace('The ', '')) + '</span></button>').join('') + '</div><p style="font-size:13px;color:#6a5a8a;margin-top:12px">Every character can try every job in Bonntown, whoever you pick.</p>' +
      // Play as stays in reach at the bottom of the sheet while you scroll through the characters
      '<div class="bt-row" style="position:sticky;bottom:0;z-index:2;background:#fbf8ff;padding:10px 0 4px;box-shadow:0 -8px 12px -8px rgba(30,34,48,.25)"><button class="bt-go" data-a="pick">Play as ' + esc(BT.shortName(c.name)) + '</button><button class="bt-go alt" data-a="edit">Customize</button></div></div></div>';
    app.showStudio(c.look);
    U.wire(p, { fg: () => { U.charFilter = 'g'; U.renderChars(); }, fb: () => { U.charFilter = 'b'; U.renderChars(); }, c: (el) => { const bd = p.querySelector('.bt-body'), y = bd ? bd.scrollTop : 0; U.pending = el.dataset.id; U.renderChars(); const bd2 = p.querySelector('.bt-body'); if (bd2) bd2.scrollTop = y; app.audio.sfx('click'); }, pick: () => { app.setCharacter(U.pending || s.char.preset, null); U.pending = null; U.close(); if (U.title.classList.contains('on')) app.play(); }, edit: () => { app.setCharacter(U.pending || s.char.preset, null, true); U.pending = null; U.open('creator'); } });
  };

  /* ---------- creator and wardrobe: changes show on the character immediately ---------- */
  U.ctab = 'hair';
  U.renderCreator = function (mode) {
    const p = U.panels[mode]; const g = app.game, s = app.save;
    p.classList.add('clear');
    const look = g.look;
    const owned = s.wardrobe.owned;
    const palette = BT.PALETTE.concat(g.perk === 'style' ? BT.PALETTE_EXTRA : []).concat(owned.includes('crown') ? ['#d4af37'] : []);
    const tabs = mode === 'wardrobe' ? [['top', 'Tops'], ['bottom', 'Bottoms'], ['shoes', 'Shoes'], ['hat', 'Hats'], ['acc', 'Extras'], ['hair', 'Hair']] : [['name', 'Name'], ['skin', 'Skin'], ['hair', 'Hair'], ['eyes', 'Eyes'], ['top', 'Tops'], ['bottom', 'Bottoms'], ['shoes', 'Shoes'], ['hat', 'Hats'], ['acc', 'Extras']];
    // realistic characters keep their own outfit shapes and hairstyle: colours, hats and glasses change
    const isAra = !!(look.model && BT.ARA.ready && !BT.ARA.failed[look.model] && BT.CHARS.some((c) => c.id === look.model));
    const baseLook = isAra ? BT.charById(look.model).look : null;
    if (isAra) { const ei = tabs.findIndex((t) => t[0] === 'eyes'); if (ei >= 0) tabs.splice(ei, 1); }
    if (!tabs.find((t) => t[0] === U.ctab)) U.ctab = tabs[0][0];
    const sw = (key, cols) => '<div class="bt-row" style="margin-top:8px">' + cols.map((c) => '<button class="bt-sw' + (look[key] === c ? ' sel' : '') + '" style="background:' + c + '" data-a="col" data-k="' + key + '" data-v="' + c + '" aria-label="Color"></button>').join('') + '</div>';
    const ch = (key, opts) => '<div class="bt-row">' + opts.map(([v, l]) => { const locked = !!(BT.LOCKS[key] && BT.LOCKS[key][v]) && !owned.includes(v) && look[key] !== v && BT.charById(s.char.preset).look[key] !== v; return '<button class="bt-chip' + (look[key] === v ? ' sel' : '') + '" data-a="opt" data-k="' + key + '" data-v="' + v + '"' + (locked ? ' data-lock="1"' : '') + '>' + l + (locked ? ' (locked)' : '') + '</button>'; }).join('') + '</div>';
    let body = '';
    const t = U.ctab;
    if (t === 'name') body = '<p>What should Bonntown call you?</p><input type="text" maxlength="16" value="' + esc(s.char.name || BT.charById(s.char.preset).name.split(' ')[0]) + '" style="width:100%;font:inherit;font-size:20px;padding:12px;border-radius:14px;border:2px solid #c8b8e8" aria-label="Character name" data-in="name"><p style="font-size:12px;color:#6a5a8a">Names stay on this device only.</p>';
    if (t === 'skin') body = sw('skin', BT.SKIN);
    if (t === 'hair') body = ch('hair', BT.HAIRS) + sw('hairColor', BT.HAIRC);
    const ownRole = isAra ? BT.charById(look.model).role.replace('The ', 'the ') : '';
    if (isAra && t === 'hair') body = '<p>Hairstyle: ' + esc(ownRole) + '\'s own. Pick a hair color.</p>' + sw('hairColor', BT.HAIRC);
    if (t === 'eyes') body = sw('eyes', BT.EYEC);
    if (t === 'top') body = (isAra ? '<p>Outfit: ' + esc(ownRole) + '\'s own. Pick its colors.</p>' : ch('top', BT.TOPS)) + '<h3>Main color</h3>' + sw('topColor', palette) + '<h3>Trim color</h3>' + sw('topColor2', palette);
    if (t === 'bottom') body = (isAra ? '' : ch('bottom', BT.BOTTOMS)) + sw('bottomColor', palette);
    if (t === 'shoes') body = sw('shoes', palette);
    if (t === 'hat') body = ch('hat', BT.HATS) + sw('hatColor', palette);
    if (t === 'acc') body = isAra ? ch('acc', (['none', 'glasses', 'shades'].includes(baseLook.acc) ? [] : [[baseLook.acc, 'Their own extras']]).concat([['none', 'Nothing'], ['glasses', 'Glasses'], ['shades', 'Sunglasses']])) : ch('acc', BT.ACCS) + sw('accColor', palette);
    p.innerHTML = '<div class="bt-sheet on" style="position:absolute"><div class="bt-head"><h2>' + (mode === 'wardrobe' ? 'Boutique wardrobe' : 'Make your character') + '</h2><button class="bt-btn bt-x" data-a="close" aria-label="Done">' + ic('close') + '</button></div><div class="bt-body"><div class="bt-row" style="margin-bottom:10px">' + tabs.map(([k, l]) => '<button class="bt-chip' + (U.ctab === k ? ' sel' : '') + '" data-a="tab" data-v="' + k + '">' + l + '</button>').join('') + '</div>' + body + '<div class="bt-row" style="margin-top:14px"><button class="bt-go" data-a="done">Looks great!</button><button class="bt-go alt" data-a="random">Surprise me</button></div></div></div>';
    app.showStudio(look);
    U.wire(p, {
      tab: (el) => { U.ctab = el.dataset.v; U.renderCreator(mode); },
      col: (el) => { look[el.dataset.k] = el.dataset.v; app.applyLook(); U.renderCreator(mode); },
      opt: (el) => { if (el.dataset.lock) { const how = BT.LOCKS[el.dataset.k] && BT.LOCKS[el.dataset.k][el.dataset.v]; U.toast({ text: how ? 'Unlock it: ' + how + '.' : 'Keep exploring to unlock it.' }); return; } look[el.dataset.k] = el.dataset.v; app.applyLook(); U.renderCreator(mode); },
      done: () => U.close(),
      random: () => { const r = BT.RNG(Date.now() & 0xffff); const nl = BT.randomLook(r); for (const k of mode === 'wardrobe' ? ['top', 'topColor', 'topColor2', 'bottom', 'bottomColor', 'shoes', 'hat', 'hatColor', 'acc', 'accColor'] : Object.keys(nl)) if (!(k === 'acc' && nl[k] === 'cape')) look[k] = nl[k]; app.applyLook(); U.renderCreator(mode); }
    });
    const inp = p.querySelector('[data-in="name"]'); if (inp) { inp.addEventListener('pointerdown', (e) => e.stopPropagation()); inp.addEventListener('input', () => { s.char.name = inp.value.replace(/[^\p{L}\p{N} '\-]/gu, '').slice(0, 16); }); }
  };

  /* ---------- Bonntown Motors ---------- */
  U.renderMotors = function () {
    const p = U.panels.motors, g = app.game, s = app.save;
    const cars = g.cars.filter((c) => c.id.startsWith('motors_'));
    const gold = Object.keys(s.honeycombs).length >= 10;
    p.innerHTML = card('Bonntown Motors', '<p>Every car here is free to drive. Pick a paint color and hop in!</p>' + cars.map((c) => '<h3>' + esc(c.spec.name) + ' <span style="text-transform:none;color:#6a5a8a;font-weight:700">' + esc(c.spec.kind) + '</span></h3><div class="bt-row">' + c.spec.colors.concat(gold ? ['#d4af37'] : []).map((col) => '<button class="bt-sw' + (c.color === col ? ' sel' : '') + '" style="background:' + col + '" data-a="paint" data-id="' + c.id + '" data-v="' + col + '" aria-label="Paint"></button>').join('') + '</div>').join('') + (gold ? '' : '<p style="font-size:13px;color:#6a5a8a">Find 10 golden honeycombs to unlock Honeycomb Gold paint.</p>'));
    U.wire(p, { paint: (el) => { const c = g.cars.find((q) => q.id === el.dataset.id); c.setColor(el.dataset.v); s.carColorPicks[c.kind] = el.dataset.v; app.audio.sfx('click'); U.renderMotors(); } });
  };

  /* ---------- The Honeydew radio ---------- */
  U.renderRadio = function () {
    const p = U.panels.radio || U.build('radio'); const s = app.save, R = app.radio;
    const al = s.radio.album, tr = s.radio.track;
    p.innerHTML = '<div class="bt-sheet on" style="position:absolute"><div class="bt-head"><h2>The Honeydew</h2><button class="bt-btn bt-x" data-a="close" aria-label="Close">' + ic('close') + '</button></div><div class="bt-body">' +
      '<p style="margin:0 0 6px;font-size:13px;color:#6a5a8a;font-weight:800;letter-spacing:.08em">ORIGINAL MUSIC FROM THE HONEYNEWT SYSTEM: 10 ALBUMS</p>' +
      '<div class="bt-np2"><span class="art"></span><div class="t"><b>' + (R.playing ? esc(BT.ALBUMS[al].tracks[tr]) : 'Radio off') + '</b><span>' + esc(BT.ALBUMS[al].artist) + ', ' + esc(BT.ALBUMS[al].title) + '</span></div><button class="bt-btn" data-a="prev" aria-label="Previous song">' + ic('prev') + '</button><button class="bt-btn" data-a="pp" aria-label="' + (R.playing ? 'Stop' : 'Play') + '">' + ic(R.playing ? 'stop' : 'play') + '</button><button class="bt-btn" data-a="next" aria-label="Next song">' + ic('next') + '</button></div>' +
      '<div class="bt-alb">' + BT.ALBUMS.map((a, i) => '<button class="bt-albb' + (i === al ? ' sel' : '') + '" data-a="alb" data-i="' + i + '" aria-label="' + esc(a.title + ' by ' + a.artist) + '"></button>').join('') + '</div>' +
      '<h3>Songs on ' + esc(BT.ALBUMS[al].title) + '</h3>' + BT.ALBUMS[al].tracks.map((t, i) => '<button class="bt-opt' + (i === tr && R.playing ? ' hot' : '') + '" data-a="trk" data-i="' + i + '">' + (i + 1) + '. ' + esc(t) + '</button>').join('') +
      '<h3>Volume</h3><input class="bt-range" type="range" min="0" max="1" step="0.05" value="' + s.settings.music + '" data-r="music" aria-label="Music volume">' +
      '<h3>Your own music</h3><p style="font-size:14px;margin-top:0">Want songs by your favorite real artists? This opens your own music app, outside Bonntown.</p><div class="bt-row"><a class="bt-chip" href="https://music.apple.com/" target="_blank" rel="noopener noreferrer" data-ext="1">Open Apple Music</a><a class="bt-chip" href="https://open.spotify.com/" target="_blank" rel="noopener noreferrer" data-ext="1">Open Spotify</a></div>' +
      '<p style="font-size:12px;color:#6a5a8a">All Honeydew songs and artists are made up for Bonntown and composed by the game as it plays.</p></div></div>';
    const art = BT.albumArt(al, 128); art.style.cssText = 'width:64px;height:64px;border-radius:10px'; p.querySelector('.art').replaceWith(art);
    p.querySelectorAll('.bt-albb').forEach((b) => b.appendChild(BT.albumArt(+b.dataset.i, 160)));
    p.querySelectorAll('[data-ext]').forEach((a) => a.addEventListener('pointerdown', (e) => e.stopPropagation()));
    const r = p.querySelector('[data-r]'); r.addEventListener('pointerdown', (e) => e.stopPropagation()); r.addEventListener('input', () => { s.settings.music = parseFloat(r.value); app.audio.setVolumes(); });
    const ensure = () => { app.audio.unlock(); R.on = true; s.radio.on = true; };
    U.wire(p, { prev: () => { ensure(); R.next(-1); }, next: () => { ensure(); R.next(1); }, pp: () => { ensure(); if (R.playing) { R.stop(); R.on = false; s.radio.on = false; } else R.play(al, tr); U.renderRadio(); }, alb: (el) => { ensure(); R.play(+el.dataset.i, 0); }, trk: (el) => { ensure(); R.play(al, +el.dataset.i); } });
  };

  /* ---------- the map ---------- */
  U.renderMap = function () {
    const p = U.panels.map;
    p.style.background = '#0b1230'; p.style.padding = '0';
    p.innerHTML = '<canvas class="bt-mapc"></canvas><div class="bt-mapui"><div class="bt-maplegend">Bonntown. Tap anywhere to drop a waypoint.<br><span style="color:#2d5a3a">The time portal on Liberty Green leads to Old Bonntown, 1776.</span></div><button class="bt-btn" data-a="close" aria-label="Close map">' + ic('close') + '</button></div>';
    U.wire(p);
    const c = p.querySelector('canvas');
    BT.tap(c, (e) => { const r = c.getBoundingClientRect(); const w = U.mapXf; if (!w) return; const x = (e.clientX - r.left - w.ox) / w.k, z = (e.clientY - r.top - w.oz) / w.k; app.game.userWaypoint = { x, z, label: 'Your waypoint' }; if (!app.game.mission) app.game.waypoint = app.game.userWaypoint; app.audio.sfx('click'); U.drawMap(); });
    U.drawMap();
  };
  U.drawMap = function () {
    const p = U.panels.map; if (!p) return; const c = p.querySelector('canvas'); if (!c) return;
    const r = c.getBoundingClientRect(); const dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = Math.max(10, r.width * dpr); c.height = Math.max(10, r.height * dpr);
    const g = c.getContext('2d'); g.scale(dpr, dpr);
    const W = app.world, B = { minx: -420, maxx: 432, minz: -400, maxz: 260 };
    const k = Math.min(r.width / (B.maxx - B.minx), r.height / (B.maxz - B.minz)) * 0.95;
    const ox = r.width / 2 - ((B.minx + B.maxx) / 2) * k, oz = r.height / 2 - ((B.minz + B.maxz) / 2) * k;
    U.mapXf = { k, ox, oz };
    BT.drawMapLayer(g, W, app.game, k, ox, oz, r.width, r.height, true);
  };

  /* ---------- title screen ---------- */
  U.title = h('<div class="bt-title"><div><div class="bt-presents">ORANGE BEACH GAMES PRESENTS</div><div class="bt-logo">BONNTOWN</div><div class="bt-sub">APEX DEFINITIVE EDITION \u00b7 DOWNTOWN 2026</div><div class="bt-credit">Created by Chloe, Founder and Creative Director</div></div><div class="bt-tbtns"><button class="bt-go" data-a="play">Play</button><button class="bt-go alt" data-a="chars">Choose your character</button><button class="bt-go alt" data-a="settings">Settings</button></div></div>');
  root.appendChild(U.title);
  U.showTitle = function () { U.title.classList.add('on'); hud.style.display = 'none'; };
  U.hideTitle = function () { U.title.classList.remove('on'); hud.style.display = ''; };
  U.title.querySelectorAll('[data-a]').forEach((el) => BT.tap(el, () => {
    app.audio.unlock();
    const a = el.dataset.a;
    if (a === 'play') app.play();
    if (a === 'chars') { U.backTo = null; U.open('chars'); }
    if (a === 'settings') { U.backTo = null; U.open('settings'); }
  }));
};

BT.UI.prototype.dialog = function (d) { this.open('dialog', d); };
BT.UI.prototype.cipher = function (plain, key, onSolve) { this.open('cipher', { plain, key, onSolve }); };
BT.cap = (t) => t ? t.charAt(0).toUpperCase() + t.slice(1) : t;
BT.UI.prototype.card = function (title, text, kind, real, story) { this.open('card', { title, text, kind, real, story }); };

/* map drawing, shared by the minimap and the full map */
BT.drawMapLayer = function (g, W, G, k, ox, oz, w, h, full) {
  const X = (x) => ox + x * k, Z = (z) => oz + z * k, k0 = k;
  const R = full ? [0, 0, w, h] : [-600, -600, 600, 600];
  g.fillStyle = '#7fc06a'; g.fillRect(R[0], R[1], R[2] - R[0], R[3] - R[1]);
  // sea and sand
  g.fillStyle = '#f2e0b0'; g.fillRect(R[0], Z(W.boardwalk.z1), R[2] - R[0], Math.max(0, R[3] - Z(W.boardwalk.z1)));
  g.fillStyle = '#3fa8d0'; g.fillRect(R[0], Z(146), R[2] - R[0], Math.max(0, R[3] - Z(146)));
  // roads
  g.strokeStyle = '#5a5e66'; g.lineWidth = Math.max(2, BT.WORLD.ROAD * k); g.lineCap = 'square';
  for (const z of BT.WORLD.Z) { g.beginPath(); g.moveTo(X(BT.WORLD.X[0]), Z(z)); g.lineTo(X(BT.WORLD.X[5]), Z(z)); g.stroke(); }
  for (const x of BT.WORLD.X) { g.beginPath(); g.moveTo(X(x), Z(BT.WORLD.Z[0])); g.lineTo(X(x), Z(BT.WORLD.Z[4])); g.stroke(); }
  // the districts around Downtown: their ground, roads, the speedway and the docks
  if (W.farRoads) {
    g.fillStyle = '#e4d8c4'; for (const k of ['oldtown', 'maple', 'harbor']) { const D = BT.DISTRICTS[k]; g.fillRect(X(D.x0), Z(D.z0), (D.x1 - D.x0) * k0, (D.z1 - D.z0) * k0); }
    g.fillStyle = '#5f9a4e'; { const D = BT.DISTRICTS.ridge; g.fillRect(X(D.x0), Z(D.z0), (D.x1 - D.x0) * k0, (D.z1 - D.z0) * k0); }
    for (const r of W.farRoads) { g.strokeStyle = r.trail ? '#d8c49a' : '#5a5e66'; g.lineWidth = Math.max(2, r.w * k); g.beginPath(); r.pts.forEach((p, i) => (i ? g.lineTo(X(p[0]), Z(p[1])) : g.moveTo(X(p[0]), Z(p[1])))); g.stroke(); }
    if (W.speedwayPath) { g.strokeStyle = '#3a3e46'; g.lineWidth = Math.max(3, W.speedway.TW * k); g.beginPath(); W.speedwayPath.forEach((p, i) => (i ? g.lineTo(X(p[0]), Z(p[1])) : g.moveTo(X(p[0]), Z(p[1])))); g.stroke(); }
    if (W.docks) { g.fillStyle = '#c89a6a'; for (const d of W.docks) g.fillRect(X(d.x - 3), Z(d.z0), 6 * k, (d.z1 - d.z0) * k); }
  }
  // blocks and buildings
  for (const b of W.blocks) { g.fillStyle = '#e8e2d6'; g.fillRect(X(b.x0 - 4), Z(b.z0 - 4), (b.x1 - b.x0 + 8) * k, (b.z1 - b.z0 + 8) * k); }
  const lg = W.blocks.find((q) => q.i === 2 && q.j === 2); g.fillStyle = '#8fd07a'; g.fillRect(X(lg.x0), Z(lg.z0), (lg.x1 - lg.x0) * k, (lg.z1 - lg.z0) * k);
  for (const l of W.lots) { g.fillStyle = l.kind === 'home' ? '#8fd86a' : l.kind === 'landmark' ? '#ffb347' : l.kind === 'shop' ? '#ff9ac8' : l.h > 30 ? '#9aa6c0' : '#c8bfd8'; g.fillRect(X(l.x0), Z(l.z0), (l.x1 - l.x0) * k, (l.z1 - l.z0) * k); }
  // boardwalk, pier, jetty
  g.fillStyle = '#c89a6a'; g.fillRect(X(BT.WORLD.X[0]), Z(W.boardwalk.z0), (BT.WORLD.X[5] - BT.WORLD.X[0]) * k, 10 * k);
  const P = BT.WORLD.PIER; g.fillRect(X(P.x - P.w / 2), Z(P.z0 + 6), P.w * k, (P.z1 - P.z0) * k); g.fillRect(X(P.x - 15), Z(P.z1 + 6), 30 * k, 26 * k);
  g.fillStyle = '#9a948c'; g.fillRect(X(BT.WORLD.JETTY.x - 2), Z(BT.WORLD.JETTY.z0), 4 * k, (BT.WORLD.JETTY.z1 - BT.WORLD.JETTY.z0) * k);
  if (full) {
    const icons = { hall: '#b8402a', portal: '#38c8ff', elevator: '#2f8ad8', stunt: '#ff8a3d', motors: '#2fb6d8', shop: '#ff6fae', cafe: '#e8a23a', smoothie: '#7ad04a', ferris: '#c04ad8', lighthouse: '#e84a4a', forge: '#b8402a', fort: '#2d5a3a', home: '#7ad04a', harbor: '#2f6ad8', speedway: '#ff8a3d' };
    g.font = 'bold 12px "Avenir Next", system-ui, sans-serif'; g.textAlign = 'center';
    const boxes = []; const hit = (b) => boxes.some((q) => b.x0 < q.x1 && b.x1 > q.x0 && b.y0 < q.y1 && b.y1 > q.y0);
    for (const p of W.pois) { const c = icons[p.kind] || '#333'; g.fillStyle = c; g.beginPath(); g.arc(X(p.x), Z(p.z), 7, 0, 6.28); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); boxes.push({ x0: X(p.x) - 8, x1: X(p.x) + 8, y0: Z(p.z) - 8, y1: Z(p.z) + 8 }); }
    // names: try above, below, right and left of each pin, and leave a name out only if every spot is taken
    for (const p of W.pois) {
      const t = p.name.replace(/ \(.*\)/, ''), w = g.measureText(t).width + 8, h = 16, px = X(p.x), pz = Z(p.z);
      const spots = [[px - w / 2, pz - 11 - h], [px - w / 2, pz + 10], [px + 10, pz - h / 2], [px - 10 - w, pz - h / 2]];
      for (const [x0, y0] of spots) { const bx = { x0, x1: x0 + w, y0, y1: y0 + h }; if (hit(bx)) continue; boxes.push(bx); g.fillStyle = 'rgba(255,255,255,.82)'; g.fillRect(x0, y0, w, h); g.fillStyle = '#1e2230'; g.fillText(t, x0 + w / 2, y0 + 12); break; }
    }
    g.font = 'bold 14px "Avenir Next", system-ui, sans-serif'; g.fillStyle = 'rgba(30,34,48,.75)';
    for (const k in BT.DISTRICTS) { const D = BT.DISTRICTS[k], t = D.name, w2 = g.measureText(t).width + 10, x0 = X((D.x0 + D.x1) / 2) - w2 / 2, y0 = Z(D.z0) + 4, bx = { x0, x1: x0 + w2, y0, y1: y0 + 18 }; if (hit(bx)) continue; boxes.push(bx); g.fillText(t, x0 + w2 / 2, y0 + 14); }
    g.font = 'bold 12px "Avenir Next", system-ui, sans-serif';
    BT.lastMapLabels = boxes.filter((q) => q.x1 - q.x0 > 17);
    // honeycombs found are not shown; unfound ones are a secret, except a count
    g.fillStyle = 'rgba(30,34,48,.7)'; g.font = 'bold 13px "Avenir Next", system-ui, sans-serif';
  }
  // waypoint
  if (G && G.waypoint) { const wx = X(G.waypoint.x), wz = Z(G.waypoint.z); g.fillStyle = '#ffd23c'; g.strokeStyle = '#1e2230'; g.lineWidth = 2; g.beginPath(); g.moveTo(wx, wz); g.lineTo(wx - 7, wz - 16); g.lineTo(wx + 7, wz - 16); g.closePath(); g.fill(); g.stroke(); }
  // player arrow
  if (G) { const P2 = G.player, px = X(P2.car ? P2.car.x : P2.x), pz = Z(P2.car ? P2.car.z : P2.z), a = P2.car ? P2.car.ry : P2.ry; g.save(); g.translate(px, pz); g.rotate(-a + Math.PI); g.fillStyle = '#ff3a6a'; g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, -10); g.lineTo(7, 8); g.lineTo(0, 4); g.lineTo(-7, 8); g.closePath(); g.fill(); g.stroke(); g.restore(); }
};

/* minimap: rotates with the camera */
BT.drawMinimap = function (canvas, W, G) {
  const g = canvas.getContext('2d'), w = canvas.width, h = canvas.height;
  const P = G.player, px = P.car ? P.car.x : P.x, pz = P.car ? P.car.z : P.z;
  const k = 1.4;
  g.save(); g.translate(w / 2, h / 2); g.rotate(G.cam.yaw + Math.PI);
  BT.drawMapLayer(g, W, null, k, -px * k, -pz * k, 0, 0, false);
  g.restore();
  // repaint background outside the drawn area is handled by the layer's fills; draw the player and waypoint arrow
  if (G.waypoint) {
    const dx = G.waypoint.x - px, dz = G.waypoint.z - pz, ang = Math.atan2(dx, dz) - G.cam.yaw;
    const d = Math.min(w * 0.42, Math.hypot(dx, dz) * k);
    const x = w / 2 - Math.sin(ang) * d, y = h / 2 - Math.cos(ang) * d;
    g.fillStyle = '#ffd23c'; g.strokeStyle = '#1e2230'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 10, 0, 6.28); g.fill(); g.stroke();
  }
  g.save(); g.translate(w / 2, h / 2); g.rotate(-(P.car ? P.car.ry : P.ry) + G.cam.yaw); g.fillStyle = '#ff3a6a'; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -14); g.lineTo(10, 11); g.lineTo(0, 5); g.lineTo(-10, 11); g.closePath(); g.fill(); g.stroke(); g.restore();
};
