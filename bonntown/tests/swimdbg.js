const H = require('./harness');
(async () => {
  const { b, page } = await H.launch({});
  const ev = (f, a) => page.evaluate(f, a);
  await page.waitForFunction(() => window.BT && BT.qa, null, { timeout: 120000 });
  await H.tap(page, '.bt-title [data-a="play"]'); await page.waitForTimeout(1500);
  await ev(() => { const G = BT.qa.game, P = G.player; P.x = 0; P.z = 175; P.y = -0.3; });
  const probe = () => ev(() => { const G = BT.qa.game, P = G.player, r = G.rig, v = new r.bones.Head.position.constructor(); r.bones.Head.getWorldPosition(v); const hv = v.y; r.bones.Hips.getWorldPosition(v); return { swim: P.swim, py: +P.y.toFixed(2), sp: +P.speed.toFixed(2), clip: r.cur && r.cur.getClip().name, head: +hv.toFixed(2), hips: +v.y.toFixed(2), my: +r.model.position.y.toFixed(2), water: BT.WORLD.WATER_Y }; });
  console.log('still', JSON.stringify(await probe()));
  const p = H.touchHold(page, [[195, 360]], 2500); await page.waitForTimeout(1500); console.log('moving', JSON.stringify(await probe())); await p;
  await b.close();
})().catch(e => { console.log('FAIL', e.message); process.exit(1); });
