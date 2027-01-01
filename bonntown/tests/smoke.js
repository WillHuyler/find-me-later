// Quick smoke test for CI: the game boots in a phone-sized browser, Play starts it, a tap walks the character, and nothing errors.
const H = require('./harness');
(async () => {
  const { b, page, logs } = await H.launch();
  const ev = (f, a) => page.evaluate(f, a); const wait = (ms) => page.waitForTimeout(ms);
  await page.waitForFunction(() => window.BT && BT.qa, null, { timeout: 120000 });
  await H.tap(page, '.bt-title [data-a="play"]'); await wait(2500);
  const s = await ev(() => BT.qa.stats());
  const p0 = await ev(() => [BT.qa.game.player.x, BT.qa.game.player.z]);
  await page.touchscreen.tap(195, 330);
  // the realistic people make software graphics (as on CI machines) slower, so give the walk up to 45 s of real time
  let moved = 0; const t0 = Date.now();
  while (Date.now() - t0 < 45000) { await wait(1000); const p1 = await ev(() => [BT.qa.game.player.x, BT.qa.game.player.z]); moved = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]); if (moved > 2) break; }
  const fps = await ev(() => { const E = BT.qa.app.engine; return E.fps ? +E.fps.toFixed(1) : null; });
  const errs = await ev(() => BT.qa.stats().errors);
  console.log('stage ' + s.w + 'x' + s.h + ', people loaded ' + (await ev(() => !!(BT.people && BT.people.ready))) + ', tap moved ' + moved.toFixed(1) + ' m in ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s, fps ' + fps + ', errors ' + JSON.stringify(errs));
  await b.close();
  const pass = s.h > 0 && moved > 2 && errs.length === 0;
  console.log(pass ? 'SMOKE PASS' : 'SMOKE FAIL'); if (!pass) { console.log(logs.slice(0, 20).join('\n')); process.exit(1); }
})().catch((e) => { console.log('SMOKE FAIL', e.message); process.exit(1); });
