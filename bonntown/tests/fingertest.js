const H = require('./harness');
(async () => {
  const { b, page } = await H.launch();
  const ev = (f, a) => page.evaluate(f, a); const wait = (ms) => page.waitForTimeout(ms);
  const until = async (fn, ms) => { const end = Date.now() + ms; let v; while (Date.now() < end) { v = await ev(fn); if (v) return v; await wait(100); } return v; };
  const shot = (n) => page.screenshot({ path: require('path').resolve(__dirname, '..') + '/shots/finger_' + n + '.png', timeout: 120000 }).catch(() => console.log('skip', n));
  await page.waitForFunction(() => window.BT && BT.qa, null, { timeout: 60000 });
  await H.tap(page, '.bt-title [data-a="play"]'); await wait(2000);
  const P = () => ev(() => { const p = BT.qa.game.player; return { x: +p.x.toFixed(1), z: +p.z.toFixed(1), car: p.car ? p.car.kind : null, sp: +(p.car ? p.car.speed : p.speed).toFixed(1), ry: p.car ? p.car.ry : p.ry }; });
  const p0 = await P(); console.log('start', JSON.stringify(p0), 'controls', await ev(() => BT.qa.app.save.settings.controls));
  await shot('start');
  // 1. tap a spot on the ground ahead: the character walks there
  await page.touchscreen.tap(195, 330); await wait(300);
  const dest = await ev(() => BT.qa.game.dest && { x: +BT.qa.game.dest.x.toFixed(1), z: +BT.qa.game.dest.z.toFixed(1) });
  await until(() => !BT.qa.game.dest, 6000);
  const p1 = await P(); console.log('tap-to-walk: dest', JSON.stringify(dest), 'now', JSON.stringify(p1), 'moved', Math.hypot(p1.x - p0.x, p1.z - p0.z).toFixed(1), 'm');
  // 2. hold a finger to the right: the character follows
  await H.touchHold(page, [[320, 600, 0, 0]], 2000);
  const p2 = await P(); console.log('hold-to-follow moved', Math.hypot(p2.x - p1.x, p2.z - p1.z).toFixed(1), 'm');
  // 3. tap the orange off-roader: walks there and gets in
  const scr = await ev(() => { const c = BT.qa.game.cars[0]; return BT.qa.project(c.x, c.y + 0.6, c.z); });
  console.log('car on screen at', scr.map(v => typeof v === 'number' ? v.toFixed(0) : v).join(','));
  if (scr[2] && scr[0] > 0 && scr[0] < 390 && scr[1] > 0 && scr[1] < 844) { await page.touchscreen.tap(scr[0], scr[1]); await until(() => !!BT.qa.game.player.car, 12000); }
  else { await ev(() => { const G = BT.qa.game, c = G.cars[0]; BT.qa.teleport(c.x - 3, c.z - 3); }); await wait(500); const s2 = await ev(() => { const c = BT.qa.game.cars[0]; return BT.qa.project(c.x, c.y + 0.6, c.z); }); await page.touchscreen.tap(s2[0], s2[1]); await until(() => !!BT.qa.game.player.car, 12000); }
  console.log('tap a car to get in:', (await P()).car);
  await wait(800); await shot('incar');
  // 4. hold a finger ahead-left: drive there; lift: stop
  const c0 = await P();
  await H.touchHold(page, [[120, 420, 0, 0]], 2500);
  const c1 = await P(); console.log('hold-to-drive: moved', Math.hypot(c1.x - c0.x, c1.z - c0.z).toFixed(1), 'm, turned', ((c1.ry - c0.ry) * 180 / Math.PI).toFixed(0), 'deg, speed at lift', c1.sp);
  await wait(2500); const c2 = await P(); console.log('after lifting the finger, speed', c2.sp);
  await shot('drive');
  console.log('errors', JSON.stringify((await ev(() => BT.qa.stats())).errors));
  await b.close();
})().catch(e => { console.log('FAIL', e.message); process.exit(1); });
