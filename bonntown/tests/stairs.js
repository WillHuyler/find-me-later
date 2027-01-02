// The lookout stairs on Revolution Ridge, climbed by a real finger hold, with more time than districttest gives.
const H = require('./harness');
(async () => { const { b, page } = await H.launch({ realtimeCap: true }); const ev = (f, a) => page.evaluate(f, a); const wait = (ms) => page.waitForTimeout(ms);
  await page.waitForFunction(() => window.BT && BT.qa, null, { timeout: 120000 }); await wait(800); await H.tap(page, '.bt-title [data-a="play"]'); await wait(3000);
  const L = await ev(() => { const W = BT.qa.game.W; return { x: W.lookout.x, z: W.lookout.z, y: W.lookout.y }; });
  await ev(([x, z]) => { const G = BT.qa.game; G.player.x = x; G.player.z = z; G.player.y = G.W.groundAt(x, z, 40); G.cam.yaw = Math.PI / 2; G.cam.pitch = 0.3; }, [L.x - 14, L.z]); await wait(1500);
  const trace = []; let top = 0;
  for (let i = 0; i < 5; i++) { await H.touchHold(page, [[195, 300]], 4000); top = Math.max(top, await ev(() => BT.qa.game.player.y)); trace.push(await ev(() => [BT.qa.game.player.x.toFixed(1), BT.qa.game.player.y.toFixed(1), (BT.qa.stats().fps || 0).toFixed(1)].join('/'))); }
  console.log((top > L.y - 0.5 ? 'PASS' : 'FAIL') + ' D09b lookout deck ' + L.y.toFixed(1) + ', highest ' + top.toFixed(1) + ', trace x/y/fps: ' + trace.join(' '));
  await b.close(); })().catch((e) => { console.log('FAIL', e.message); process.exit(1); });
