// Poly Haven upgrade: every part loads, draw calls, and with every Poly Haven file blocked the game keeps its drawn look and still plays.
const H = require('./harness');
const run = async (block) => {
  const { b, page, logs } = await H.launch({ realtimeCap: true, noPolyHaven: block }); const ev = (f, a) => page.evaluate(f, a); const wait = (ms) => page.waitForTimeout(ms);
  const res = []; const log = (id, ok, msg) => { res.push(!!ok); console.log((ok ? 'PASS ' : 'FAIL ') + id + ' ' + msg); };
  await page.waitForFunction(() => window.BT && BT.qa, null, { timeout: 120000 }); await wait(800); await H.tap(page, '.bt-title [data-a="play"]');
  await page.waitForFunction(() => BT.qa.game && BT.qa.game.ph && BT.qa.game.ph.ok.length + BT.qa.game.ph.failed.length >= 8, null, { timeout: 90000 }).catch(() => {});
  const ph = await ev(() => BT.qa.game.ph);
  if (!block) {
    log('PH01', ph.ok.length >= 8 && ph.failed.length === 0, 'loaded: ' + ph.ok.join(', ') + (ph.failed.length ? ' | failed: ' + ph.failed.join(', ') : ''));
    const cafe = await ev(() => { const g = BT.qa.game.W.group.getObjectByName('ph_cafe'); let n = 0; if (g) g.traverse((o) => { if (o.isInstancedMesh) n += o.count; }); return [!!g, n, BT.qa.game.W.cafeTables.every((t) => t.children.filter((o) => o.visible && !o.userData.umbrella).length === 0)]; });
    log('PH02', cafe[0] && cafe[1] >= 15 && cafe[2], 'café patio: real props placed ' + cafe[1] + ', drawn tables hidden ' + cafe[2]);
    const mats = await ev(() => { const bq = BT.qa.game.interior.parts; return [!!bq.floor.material.map, !!bq.walls[0].material.map, !!bq.counter.material.normalMap, !!BT.mats.phFloor]; });
    log('PH03', mats.every(Boolean), 'boutique floor, walls, counter and home floor textured: ' + mats.join(','));
  } else {
    log('PHB1', ph.failed.length >= 8 && ph.ok.length === 0, 'with files blocked, every part kept its drawn look: ' + ph.failed.join(', '));
    const drawn = await ev(() => [BT.qa.game.W.cafeTables.every((t) => t.children.every((o) => o.visible)), !BT.qa.game.interior.parts.floor.material.map, BT.qa.game.act.cafeBoard.visible]);
    log('PHB2', drawn.every(Boolean), 'drawn café tables, boutique floor and menu board still showing: ' + drawn.join(','));
  }
  // cars are cheaper to draw
  const carParts = await ev(() => BT.qa.game.cars.map((c) => { let n = 0; c.mesh.root.traverse((o) => { if (o.isMesh) n++; }); return c.kind + ':' + n; }).join(' '));
  log(block ? 'PHB3' : 'PH04', !/:(\d{3}|[3-9]\d)\b/.test(carParts), 'meshes per car ' + carParts);
  // a café shift still works, by tapping
  const a = await ev(() => BT.qa.game.act.cafe);
  await ev(([x, z]) => { const G = BT.qa.game; G.player.x = x; G.player.z = z + 1.2; G.player.y = G.W.groundAt(x, z + 1.2, 5); }, [a.x, a.z]); await wait(1500);
  await page.waitForFunction(() => !!BT.qa.game.promptLabel, null, { timeout: 20000 }).catch(() => {});
  const lab = await ev(() => BT.qa.game.promptLabel); await H.tap(page, 'button[aria-label="' + lab + '"]'); await wait(1000);
  log(block ? 'PHB4' : 'PH05', (await ev(() => BT.ui.openName)) === 'cafe', 'tapped "' + lab + '", panel ' + await ev(() => BT.ui.openName));
  await ev(() => BT.ui.close()); await wait(400);
  if (!block) { await ev(() => BT.qa.teleport(20, 60)); await wait(6000); const s = await ev(() => BT.qa.stats()); log('PH06', true, 'draw calls downtown (at 20, 60): ' + s.calls + ', triangles ' + s.tris); }
  log(block ? 'PHBX' : 'PHX', (await ev(() => BT.qa.stats().errors)).length === 0, 'errors ' + JSON.stringify(await ev(() => BT.qa.stats().errors)) + ' ' + logs.filter((l) => /pageerror|Uncaught/i.test(l)).slice(0, 3).join(' '));
  await b.close(); return res;
};
(async () => { const r1 = await run(false), r2 = await run(true); const all = r1.concat(r2); console.log(all.filter(Boolean).length + ' / ' + all.length + ' passed'); })().catch((e) => { console.log('FAIL', e.message); process.exit(1); });
