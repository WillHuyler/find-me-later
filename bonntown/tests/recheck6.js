const H = require('./harness');
(async () => {
  const { b, page } = await H.launch();
  const ev = (f, a) => page.evaluate(f, a); const wait = (ms) => page.waitForTimeout(ms);
  const until = async (fn, ms) => { const end = Date.now() + ms; let v; while (Date.now() < end) { v = await ev(fn); if (v) return v; await wait(100); } return v; };
  await page.waitForFunction(() => window.BT && BT.qa, null, { timeout: 90000 });
  await H.tap(page, '.bt-title [data-a="play"]'); await wait(1500);
  for (const mode of ['stick', 'finger']) {
    await ev((mode) => { const G = BT.qa.game; if (G.player.car) { G.player.car.speed = 0; G.exitCar(); } BT.qa.app.save.settings.controls = mode; BT.ui.applySettings(); const c = G.cars[0]; BT.qa.teleport(c.x - 2.5, c.z); }, mode); await wait(800);
    await ev(() => { const G = BT.qa.game; G.enterCar(G.cars[0]); }); await wait(600);
    for (let k = 0; k < 2; k++) {
      await ev(() => { const c = BT.qa.game.player.car; c.speed = 0; }); await wait(300);
      const g = await H.center(page, '.bt-pedal.gas'); let max = 0;
      const pr = H.touchHold(page, [[g[0], g[1], 0, 0]], 4000);
      const end = Date.now() + 4200; while (Date.now() < end) { max = Math.max(max, await ev(() => BT.qa.game.player.car.speed)); await wait(150); }
      await pr; console.log('V04', mode, 'run', k + 1, max > 5 ? 'PASS' : 'FAIL', 'top speed', max.toFixed(1));
      await wait(1500);
    }
  }
  // G03 with a car first
  for (let k = 0; k < 2; k++) {
    await ev(() => { const G = BT.qa.game, pl = BT.qa.world.plaza; BT.qa.app.save.settings.controls = 'stick'; if (G.mission) G.endMission && G.endMission(); if (!G.player.car) G.enterCar(G.cars[0]); BT.qa.teleport(pl.cx, pl.cz + 8); G.startStunts(); const c = G.player.car; c.ry = -Math.PI / 2; c.x = pl.cx + 40; c.z = pl.cz; c.y = 0.2; c.speed = 0; G.cam.yaw = c.ry; for (const o of G.allCars()) if (o !== c && Math.abs(o.z - pl.cz) < 6 && o.x > pl.cx - 30 && o.x < pl.cx + 45) { o.x = pl.cx; o.z = pl.cz - 40; o.speed = 0; } }).catch(e => console.log('setup', e.message));
    await wait(300);
    const g = await H.center(page, '.bt-pedal.gas'); const pr = H.touchHold(page, [[g[0], g[1], 0, 0]], 7000);
    await until(() => BT.qa.game.mission && BT.qa.game.mission.score > 0, 9000); await pr;
    const r = await ev(() => [BT.qa.game.mission ? BT.qa.game.mission.score : -1, BT.qa.game.player.car && BT.qa.game.player.car.boosts]);
    console.log('G03 run', k + 1, r[0] > 0 ? 'PASS' : 'FAIL', JSON.stringify(r));
  }
  console.log('errors', JSON.stringify((await ev(() => BT.qa.stats())).errors));
  await b.close();
})().catch(e => { console.log('FAIL', e.message); process.exit(1); });
