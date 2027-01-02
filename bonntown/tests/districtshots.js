// Section 4 pictures and the map check: each district from the player's view, then the full map by a real tap.
const H = require('./harness');
(async () => {
  const { b, page, logs } = await H.launch({ realtimeCap: true });
  const ev = (f, a) => page.evaluate(f, a); const wait = (ms) => page.waitForTimeout(ms);
  const dir = process.env.SHOTS || require('path').join(__dirname, '..', 'shots');
  const shot = async (n) => { try { await page.screenshot({ path: dir + '/' + n + '.png', timeout: 180000 }); console.log('shot ' + n); } catch (e) { console.log('no shot ' + n + ': ' + e.message.split('\n')[0]); } };
  await page.waitForFunction(() => window.BT && BT.qa, null, { timeout: 120000 });
  await wait(800); await H.tap(page, '.bt-title [data-a="play"]'); await wait(2500);
  const put = (x, z, yaw, pitch) => ev(([x, z, yaw, pitch]) => { const G = BT.qa.game; G.player.x = x; G.player.z = z; G.player.y = G.W.groundAt(x, z, 40); G.cam.yaw = yaw; G.cam.pitch = pitch; }, [x, z, yaw, pitch]);
  const views = [['d_oldtown', -325, -8, Math.PI, 0.25], ['d_maple', -290, -300, -Math.PI / 2, 0.3], ['d_ridge', -20, -300, Math.PI, 0.25], ['d_speedway', 300, -236, Math.PI, 0.35], ['d_harbor', 300, 96, Math.PI / 4, 0.25]];
  for (const [n, x, z, yaw, p] of views) { await put(x, z, yaw, p); await wait(5000); await shot(n); }
  await put(20, 0, 0, 0.3); await wait(1500);
  await H.tap(page, 'button[aria-label="Map"]'); await wait(3000);
  const labels = await ev(() => (BT.lastMapLabels || []).length);
  const later = await ev(() => document.body.innerText.includes('(later)'));
  await shot('d_map');
  console.log((labels > 10 && !later ? 'PASS' : 'FAIL') + ' D14 map labels drawn ' + labels + ', "(later)" shown ' + later);
  console.log('errors ' + JSON.stringify(await ev(() => BT.qa.stats().errors)));
  await b.close();
})().catch((e) => { console.log('FAIL', e.message); process.exit(1); });
