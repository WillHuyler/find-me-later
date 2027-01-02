// renders a lineup of characters side by side, for a look at the people
const H = require('./harness');
(async () => {
  const { b, page } = await H.launch({ landscape: true });
  const ev = (f, a) => page.evaluate(f, a);
  await page.waitForFunction(() => window.BT && BT.qa, null, { timeout: 90000 });
  await H.tap(page, '.bt-title [data-a="play"]'); await page.waitForTimeout(1500);
  const ids = process.argv.slice(2);
  await ev((ids) => {
    const G = BT.qa.game, E = BT.qa.app.engine, P = G.player; G.updateCamera = function () {};
    window._line = [];
    ids.forEach((id, i) => { const c = BT.charById(id); const r = BT.buildCharacter(Object.assign({}, c.look)); r.root.position.set(P.x - (ids.length - 1) * 0.45 + i * 0.9, P.y, P.z); r.root.rotation.y = Math.PI; E.scene.add(r.root); r.anim(0.5, { mode: 'idle' }); window._line.push(r); });
    G.rig.root.visible = false;
    E.camera.position.set(P.x, P.y + 1.15, P.z - 4.6); E.camera.lookAt(P.x, P.y + 0.95, P.z); E.camera.fov = 40; E.camera.updateProjectionMatrix(); BT.qa.app.stage.hud.style.visibility = 'hidden';
  }, ids).catch(e => console.log('ERR', e.message));
  await page.waitForTimeout(1500);
  await page.screenshot({ path: require('path').resolve(__dirname, '..') + '/shots/lineup.png', timeout: 240000 });
  await b.close();
})();
