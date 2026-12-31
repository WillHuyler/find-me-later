// The sea, shore and sky at midday, sunset and night.
const H = require('./harness');
(async () => {
  const { b, page, logs } = await H.launch({ landscape: true });
  const ev = (f, a) => page.evaluate(f, a);
  await page.waitForFunction(() => window.BT && BT.qa, null, { timeout: 120000 });
  await H.tap(page, '.bt-title [data-a="play"]'); await page.waitForTimeout(1500);
  const tag = process.argv[2] || 'now';
  for (const [h, n] of [[12, 'noon'], [18.6, 'sunset'], [22, 'night']]) {
    await ev((hh) => { const G = BT.qa.game, P = G.player; P.x = 20; P.z = 128; P.y = 0.5; P.ry = 0; G.hours = hh; G.save.hours = hh; G.cam.yaw = 0; G.cam.pitch = 0.18; G.cam.dist = 7; }, h);
    await page.waitForTimeout(2500);
    await page.screenshot({ path: '' + require('path').resolve(__dirname, '../shots') + '/sea_' + tag + '_' + n + '.png', timeout: 120000 });
  }
  console.log(JSON.stringify((await ev(() => BT.qa.stats())).errors), logs.filter(l => /error|shader|program/i.test(l)).slice(0, 8));
  await b.close();
})().catch(e => { console.log('FAIL', e.message); process.exit(1); });
