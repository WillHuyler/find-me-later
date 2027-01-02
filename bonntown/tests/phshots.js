// Before/after pictures for the Poly Haven upgrade: the café patio, the boutique, the beach house, the Pet Rescue, a car and the fair's bandstand.
const H = require('./harness');
(async () => { const { b, page, logs } = await H.launch({ realtimeCap: true }); const ev = (f, a) => page.evaluate(f, a); const wait = (ms) => page.waitForTimeout(ms);
  const dir = process.env.SHOTS, pre = process.env.PRE || 'before';
  const shot = async (n) => { try { await page.screenshot({ path: dir + '/' + pre + '_' + n + '.png', timeout: 180000 }); console.log('shot ' + n); } catch (e) { console.log('no shot ' + n); } };
  await page.waitForFunction(() => window.BT && BT.qa, null, { timeout: 120000 }); await wait(800); await H.tap(page, '.bt-title [data-a="play"]'); await wait(5000);
  await ev(() => { const s = BT.qa.app.save; s.settings.timeLock = 'day'; s.cafe = s.cafe || {}; s.cafe.shifts = 3; if (BT.qa.game.refreshFair) BT.qa.game.refreshFair(true); });
  const put = (x, z, yaw, pitch, dist, ref) => ev(([x, z, yaw, pitch, dist, ref]) => { const G = BT.qa.game; G.player.x = x; G.player.z = z; G.player.y = G.W.groundAt(x, z, ref === undefined ? 40 : ref); G.cam.yaw = yaw; G.cam.pitch = pitch; if (dist) G.cam.dist = dist; }, [x, z, yaw, pitch, dist, ref]);
  const c = await ev(() => { const W = BT.qa.game.W; return { cafe: W.cafe, shelter: W.shelter, lg: W.libertyGreen, lot: W.homeLot }; });
  await put(c.cafe.x - 4, c.cafe.z + 5, Math.PI * 0.85, 0.3, 7); await wait(6000); await shot('cafe');
  await put(c.shelter.x + 2, c.shelter.door - 6, Math.PI, 0.3); await wait(5000); await shot('rescue');
  await put(c.lg.cx - 10, c.lg.cz + 26, Math.PI * 0.75, 0.3); await wait(5000); await shot('fair');
  await put(c.lot.cx + 1, c.lot.cz + 1, Math.PI * 0.8, 0.45, 4, 1); await wait(5000); await shot('home');
  const car = await ev(() => { const G = BT.qa.game, k = G.cars[0]; return { x: k.x, z: k.z }; }); await put(car.x + 3, car.z + 3, Math.PI * 1.25, 0.25, 5); await wait(4000); await shot('car');
  await ev(() => { const G = BT.qa.game; G.player.x = G.W.boutiqueDoor.x; G.player.z = G.W.boutiqueDoor.z + 1; }); await wait(1200);
  await ev(() => BT.qa.game.enterBoutique()); await wait(4000); await ev(() => { BT.qa.game.cam.pitch = 0.35; }); await wait(3000); await shot('boutique');
  console.log('calls ' + JSON.stringify(await ev(() => BT.qa.stats().calls)) + ' errors ' + JSON.stringify(await ev(() => BT.qa.stats().errors)));
  await b.close(); })().catch((e) => { console.log('FAIL', e.message); process.exit(1); });
