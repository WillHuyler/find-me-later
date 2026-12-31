// Frame rate in the test browser (software graphics, so far slower than a phone): realistic people on, then off.
const H = require('./harness');
(async () => {
  for (const noAra of [false, true]) {
    const { b, page } = await H.launch({ noAra, realtimeCap: true });
    const ev = (f, a) => page.evaluate(f, a);
    await page.waitForFunction(() => window.BT && BT.qa, null, { timeout: 120000 });
    await ev(() => BT.qa.app.play()); await page.waitForTimeout(3000);
    const a = await ev(() => [BT.qa.app.engine.frame, performance.now()]); await page.waitForTimeout(6000); const c = await ev(() => [BT.qa.app.engine.frame, performance.now()]);
    const info = await ev(() => { const r = BT.qa.app.engine.renderer.info; return { tris: r.render.triangles, calls: r.render.calls, q: BT.qa.app.engine.qName || BT.qa.app.engine.quality, ara: !!BT.qa.game.rig.ara }; });
    console.log(noAra ? 'older figures ' : 'realistic people', 'fps', ((c[0] - a[0]) / ((c[1] - a[1]) / 1000)).toFixed(1), JSON.stringify(info));
    await b.close();
  }
})().catch(e => { console.log('FAIL', e.message); process.exit(1); });
