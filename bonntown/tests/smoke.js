// Quick smoke test for CI: the game boots in a phone-sized browser, Play starts it, a tap walks the character, and nothing errors.
const H = require('./harness');
(async () => {
  const { b, page, logs } = await H.launch();
  const ev = (f, a) => page.evaluate(f, a); const wait = (ms) => page.waitForTimeout(ms);
  await page.waitForFunction(() => window.BT && BT.qa, null, { timeout: 120000 });
  await H.tap(page, '.bt-title [data-a="play"]'); await wait(2500);
  const s = await ev(() => BT.qa.stats());
  const p0 = await ev(() => [BT.qa.game.player.x, BT.qa.game.player.z]);
  await page.touchscreen.tap(195, 330); await wait(4000);
  const p1 = await ev(() => [BT.qa.game.player.x, BT.qa.game.player.z]);
  const moved = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
  const errs = await ev(() => BT.qa.stats().errors);
  console.log('stage ' + s.w + 'x' + s.h + ', people loaded ' + (await ev(() => !!(BT.people && BT.people.ready))) + ', tap moved ' + moved.toFixed(1) + ' m, errors ' + JSON.stringify(errs));
  await b.close();
  const pass = s.h > 0 && moved > 2 && errs.length === 0;
  console.log(pass ? 'SMOKE PASS' : 'SMOKE FAIL'); if (!pass) { console.log(logs.slice(0, 20).join('\n')); process.exit(1); }
})().catch((e) => { console.log('SMOKE FAIL', e.message); process.exit(1); });
