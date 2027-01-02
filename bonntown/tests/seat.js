const H = require('./harness');
(async () => {
  const { b, page } = await H.launch();
  const ev = (f, a) => page.evaluate(f, a);
  await page.waitForFunction(() => window.BT && BT.qa, null, { timeout: 90000 });
  await H.tap(page, '.bt-title [data-a="play"]'); await page.waitForTimeout(1500);
  for (const id of process.argv.slice(2)) {
    const r = await ev((id) => { const G = BT.qa.game; if (G.player.car) G.exitCar(); BT.qa.app.setCharacter(id); const c = G.cars[0]; G.enterCar(c, true); G.rig.anim(0.1, { mode: 'sit' }); G.rig.root.updateMatrixWorld(true);
      const out = { id, vis: G.rig.root.visible, parent: G.rig.root.parent && G.rig.root.parent.name };
      let hb = null; G.rig.root.traverse(o => { if (o.isBone && /^Head$/i.test(o.name)) hb = o; });
      const v = new hb.position.constructor(); hb.getWorldPosition(v); const cv = new hb.position.constructor(); c.mesh.body.getWorldPosition(cv);
      out.headAboveCar = +(v.y - cv.y).toFixed(2); out.headFwd = +(v.z - cv.z).toFixed(2); out.seatY = c.mesh.seatY; out.bodyScale = c.mesh.body.scale.x; return out; }, id).catch(e => e.message);
    console.log(JSON.stringify(r));
  }
  const G2 = await ev(() => { const c = BT.qa.game.cars[0], E = BT.qa.app.engine; BT.qa.game.updateCamera = function(){}; E.camera.position.set(c.x + 3.5, 2.6, c.z + 2.5); E.camera.lookAt(c.x, 1.1, c.z); return 1; });
  await page.waitForTimeout(800); await page.screenshot({ path: require('path').resolve(__dirname, '..') + '/shots/seat.png', timeout: 200000 });
  await b.close();
})();
