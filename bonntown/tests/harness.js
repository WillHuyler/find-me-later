// Shared test harness: real Chromium (SwiftShader WebGL), phone-sized, touch enabled.
// Install with `npm ci` in this folder. BT_CHROME can point at a Chromium build; otherwise Playwright's own is used.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const NM = path.resolve(__dirname, '..', 'node_modules');
const THREE_JS = fs.readFileSync(path.join(NM, 'three/build/three.module.min.js'));
const CHROME_ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', '--disable-gpu-vsync', '--disable-frame-rate-limit'];
exports.launch = async function (opts) {
  opts = opts || {};
  const b = await chromium.launch({ executablePath: process.env.BT_CHROME || undefined, args: CHROME_ARGS, headless: true });
  const vp = opts.landscape ? { width: 844, height: 390 } : { width: 390, height: 844 };
  const ctx = await b.newContext({ viewport: opts.viewport || vp, hasTouch: true, isMobile: !opts.desktop, deviceScaleFactor: opts.dpr || 2 });
  if (opts.save) await ctx.addInitScript((s) => { localStorage.setItem('bonntown.save.v1', s); }, opts.save);
  if (!opts.realtimeCap) await ctx.addInitScript(() => { window.BT_MAX_CATCHUP = 2; });
  const page = await ctx.newPage();
  const logs = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') logs.push(m.type() + ': ' + m.text()); });
  page.on('pageerror', (e) => logs.push('pageerror: ' + e.message));
  await page.route('https://cdn.jsdelivr.net/**', (r) => {
    const u = r.request().url(); const m = u.match(/@pmndrs\/assets@[^/]+\/(hdri\/[a-z_]+\.exr\.js)/);
    const body = m ? fs.readFileSync(path.join(NM, '@pmndrs/assets', m[1]), 'utf8') : THREE_JS;
    return r.fulfill({ status: 200, contentType: 'application/javascript', headers: { 'access-control-allow-origin': '*' }, body });
  });
  // serve dist/ from a pretend web address, so the game can fetch its model files like it does online
  await page.route('https://bonntown.test/**', (r) => {
    const u = new URL(r.request().url()); const f = require('path').resolve(__dirname, '..') + '/dist' + decodeURIComponent(u.pathname);
    if (opts.noAra && /\/assets\/kids\//.test(u.pathname)) return r.fulfill({ status: 404, body: 'not found' });
    if (opts.noPolyHaven && /\/assets\/polyhaven\//.test(u.pathname)) return r.fulfill({ status: 404, body: 'not found' });
    if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: 'not found' });
    const type = f.endsWith('.html') ? 'text/html' : f.endsWith('.glb') ? 'model/gltf-binary' : f.endsWith('.webp') ? 'image/webp' : f.endsWith('.js') ? 'application/javascript' : 'application/octet-stream';
    return r.fulfill({ status: 200, contentType: type, body: fs.readFileSync(f) });
  });
  await page.goto('https://bonntown.test/index.html');
  return { b, ctx, page, logs };
};
// a real touch drag through CDP (generates touch + pointer events like a finger)
exports.drag = async function (page, x0, y0, x1, y1, ms, hold) {
  const cdp = await page.context().newCDPSession(page);
  const steps = Math.max(2, Math.round((ms || 300) / 16));
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y: y0, id: 1 }] });
  for (let i = 1; i <= steps; i++) { const t = i / steps; await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x0 + (x1 - x0) * t, y: y0 + (y1 - y0) * t, id: 1 }] }); await page.waitForTimeout(16); }
  if (hold) await page.waitForTimeout(hold);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await cdp.detach();
};
// hold a finger at one point (for pedals and the joystick held still)
exports.touchHold = async function (page, points, ms) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: points.map((p, i) => ({ x: p[0], y: p[1], id: i + 1 })) });
  const end = Date.now() + ms; while (Date.now() < end) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: points.map((p, i) => ({ x: p[0] + (p[2] || 0), y: p[1] + (p[3] || 0), id: i + 1 })) }); await page.waitForTimeout(50); }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await cdp.detach();
};
exports.center = async function (page, sel) { const loc = page.locator(sel).first(); try { await loc.scrollIntoViewIfNeeded({ timeout: 3000 }); } catch (e) { } const r = await loc.boundingBox(); if (!r) throw new Error('not visible: ' + sel); return [r.x + r.width / 2, r.y + r.height / 2]; };
exports.tap = async function (page, sel) { const [x, y] = await exports.center(page, sel); await page.touchscreen.tap(x, y); };
