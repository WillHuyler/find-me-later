// Realistic people moving: walking by touch, swimming, sitting in a car, and the spy's tricorn.
const H = require('./harness');
(async () => {
  const { b, page, logs } = await H.launch({});
  const ev = (f, a) => page.evaluate(f, a);
  await page.waitForFunction(() => window.BT && BT.qa, null, { timeout: 120000 });
  await H.tap(page, '.bt-title [data-a="play"]'); await page.waitForTimeout(2000);
  console.log('hat on spy', await ev(() => !!BT.qa.game.rig.hat));
  // walk: hold a finger ahead
  const x0 = await ev(() => BT.qa.game.player.x), z0 = await ev(() => BT.qa.game.player.z);
  await H.touchHold(page, [[195, 360]], 1600);
  console.log('walked m', await ev(([x, z]) => Math.hypot(BT.qa.game.player.x - x, BT.qa.game.player.z - z).toFixed(1), [x0, z0]), 'anim', await ev(() => BT.qa.game.rig.cur && BT.qa.game.rig.cur.getClip().name));
  await page.screenshot({ path: '' + require('path').resolve(__dirname, '../shots') + '/ara_walk.png', timeout: 120000 });
  // swim
  await ev(() => { const G = BT.qa.game, P = G.player; P.x = 0; P.z = 175; P.y = -0.3; G.cam.yaw = P.ry + 0.8; G.cam.pitch = 0.3; G.cam.dist = 5; });
  await Promise.all([H.touchHold(page, [[195, 360]], 2500), page.waitForTimeout(1800).then(() => page.screenshot({ path: '' + require('path').resolve(__dirname, '../shots') + '/ara_swim_move.png', timeout: 120000 }))]);
  console.log('swim mode', await ev(() => BT.qa.game.player.swim), 'anim', await ev(() => BT.qa.game.rig.cur && BT.qa.game.rig.cur.getClip().name));
  await page.screenshot({ path: '' + require('path').resolve(__dirname, '../shots') + '/ara_swim.png', timeout: 120000 });
  // car
  await ev(() => { const G = BT.qa.game; const c = G.cars.find((q) => q.id.startsWith('motors_')) || G.cars[0]; G.player.x = c.x + 2; G.player.z = c.z; G.player.y = 0.16; G.player.swim = false; G.enterCar(c); });
  await page.waitForTimeout(1500);
  await ev(() => { const G = BT.qa.game; G.cam.yaw = G.player.car.ry + 1.4; G.cam.pitch = 0.2; G.cam.dist = 4; });
  await page.waitForTimeout(800);
  await page.screenshot({ path: '' + require('path').resolve(__dirname, '../shots') + '/ara_car.png', timeout: 120000 });
  console.log(JSON.stringify((await ev(() => BT.qa.stats())).errors), logs.filter(l => /error/i.test(l)).slice(0, 8));
  await b.close();
})().catch(e => { console.log('FAIL', e.message); process.exit(1); });
