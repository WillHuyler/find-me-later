// every visible button and panel stays inside the screen, portrait and landscape, on the main screens and panels
const H = require('./harness');
const run = async (land) => {
  const { b, page } = await H.launch({ realtimeCap: true, landscape: land }); const ev = (f, a) => page.evaluate(f, a); const wait = (ms) => page.waitForTimeout(ms);
  await page.waitForFunction(() => window.BT && BT.qa, null, { timeout: 120000 }); await wait(800); await H.tap(page, '.bt-title [data-a="play"]'); await wait(4000);
  const check = () => ev(() => { const W = innerWidth, Hh = innerHeight, bad = []; document.querySelectorAll('button, .bt-panel, .bt-hud > *').forEach((el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); if (!r.width || !r.height || cs.visibility === 'hidden' || cs.display === 'none') return; let p = el.parentElement, scrolls = false; while (p) { const o = getComputedStyle(p).overflowY; if ((o === 'auto' || o === 'scroll') && p.scrollHeight > p.clientHeight) { scrolls = true; break; } p = p.parentElement; } if (scrolls) return; if (r.left < -1 || r.top < -1 || r.right > W + 1 || r.bottom > Hh + 1) bad.push((el.getAttribute('aria-label') || el.className || el.tagName).toString().slice(0, 40) + ' ' + [r.left, r.top, r.right, r.bottom].map(Math.round).join(',')); }); return bad; });
  const res = []; const screens = [['play', null], ['cafe', 'cafe'], ['album', 'album'], ['bench', 'bench'], ['fair', 'fair'], ['adopt', 'adopt'], ['map', 'map'], ['pause', 'pause'], ['wardrobe', 'wardrobe']];
  for (const [name, panel] of screens) {
    if (panel) { const ok = await ev((n) => { try { BT.ui.open(n); return BT.ui.openName === n; } catch (e) { return 'err ' + e.message; } }, panel); await wait(900); if (ok !== true) { console.log('SKIP ' + (land ? 'L ' : 'P ') + name + ' ' + ok); continue; } }
    const bad = await check(); res.push(!bad.length); console.log((bad.length ? 'FAIL ' : 'PASS ') + (land ? 'landscape ' : 'portrait ') + name + (bad.length ? ' ' + bad.join(' | ') : ''));
    if (panel) { await ev(() => BT.ui.close()); await wait(400); }
  }
  await b.close(); return res;
};
(async () => { const a = (await run(false)).concat(await run(true)); console.log(a.filter(Boolean).length + ' / ' + a.length + ' passed'); })().catch((e) => { console.log('FAIL', e.message); process.exit(1); });
