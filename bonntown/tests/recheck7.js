const H = require('./harness');
(async () => {
  const { b, page } = await H.launch();
  const ev = (f, a) => page.evaluate(f, a); const wait = (ms) => page.waitForTimeout(ms);
  await page.waitForFunction(() => window.BT && BT.qa, null, { timeout: 90000 });
  await H.tap(page, '.bt-title [data-a="play"]'); await wait(1500);
  for (let k = 0; k < 2; k++) {
    const a = await ev(() => BT.qa.game.traffic.cars.map(c => [c.x, c.z])); await wait(1500);
    const b2 = await ev(() => BT.qa.game.traffic.cars.map(c => [c.x, c.z]));
    const moved = a.filter((p, i) => Math.hypot(p[0] - b2[i][0], p[1] - b2[i][1]) > 1).length;
    console.log('T01 run', k + 1, moved >= a.length - 2 ? 'PASS' : 'FAIL', moved + ' of ' + a.length, JSON.stringify(await ev(() => BT.qa.game.traffic.cars.map(c => +(c.speed || 0).toFixed(1)))));
    await wait(3000);
  }
  // hold to drive from the scout
  await ev(() => { const G = BT.qa.game; G.enterCar(G.cars[0]); }); await wait(600);
  for (let k = 0; k < 2; k++) {
    const P = () => ev(() => { const c = BT.qa.game.player.car; return [c.x, c.z, c.speed]; });
    const a = await P(); await H.touchHold(page, [[120, 420, 0, 0]], 3000); const b2 = await P(); await wait(2500); const c2 = await P();
    const m = Math.hypot(b2[0] - a[0], b2[1] - a[1]);
    console.log('FC05 run', k + 1, m > 10 && Math.abs(c2[2]) < 1 ? 'PASS' : 'FAIL', 'moved ' + m.toFixed(1) + ', speed after lift ' + Math.abs(c2[2]).toFixed(1));
  }
  console.log('errors', JSON.stringify((await ev(() => BT.qa.stats())).errors));
  await b.close();
})();
