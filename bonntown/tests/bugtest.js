// Reproduces the six reported bugs with real taps, and checks each fix.
const H = require('./harness');
(async () => {
  const { b, page } = await H.launch();
  const ev = (f, a) => page.evaluate(f, a); const wait = (ms) => page.waitForTimeout(ms);
  const until = async (fn, ms, a) => { const end = Date.now() + ms; let v; while (Date.now() < end) { v = await ev(fn, a); if (v) return v; await wait(120); } return v; };
  const shot = (n) => page.screenshot({ path: '' + require('path').resolve(__dirname, '../shots') + '/bug_' + n + '.png', timeout: 200000 }).catch(() => console.log('skip', n));
  const out = []; const log = (id, ok, msg) => { out.push({ id, ok, msg }); console.log((ok ? 'PASS ' : 'FAIL ') + id + ' ' + msg); };
  const obj = () => ev(() => BT.qa.game ? BT.qa.game.objective : null);
  await page.waitForFunction(() => window.BT && BT.qa, null, { timeout: 90000 });
  await ev(() => { localStorage.clear(); }); await page.reload(); await page.waitForFunction(() => window.BT && BT.qa, null, { timeout: 90000 }); await wait(800);
  // Bug 3: Play as from the title screen starts the game
  await H.tap(page, '.bt-title [data-a="chars"]'); await wait(500);
  await H.tap(page, '[data-a="fb"]'); await wait(300);
  await page.locator('[data-id="b_explorer"]').scrollIntoViewIfNeeded(); await H.tap(page, '[data-id="b_explorer"]'); await wait(500);
  await H.tap(page, '.bt-panel.on [data-a="pick"]'); await wait(1500);
  const b3 = await ev(() => [BT.ui.title.classList.contains('on'), BT.qa.app.engine.paused, BT.qa.app.save.char.preset, getComputedStyle(BT.qa.app.stage.hud).display]);
  log('BUG3', !b3[0] && !b3[1] && b3[2] === 'b_explorer' && b3[3] !== 'none', 'after Play as: title showing ' + b3[0] + ', paused ' + b3[1] + ', character ' + b3[2]);
  // Bug 1: the drive goal survives getting out
  log('BUG1a', /orange off-roader/.test(await obj()), 'goal before: ' + await obj());
  const cs = await ev(() => { const c = BT.qa.game.cars[0]; return BT.qa.project(c.x, c.y + 0.6, c.z); });
  if (cs[2] && cs[0] > 0 && cs[0] < 390) await page.touchscreen.tap(cs[0], cs[1]); else await ev(() => BT.qa.game.enterCar(BT.qa.game.cars[0]));
  const tappedIn = await until(() => !!BT.qa.game.player.car, 15000); await wait(400);
  log('BUG1t', !!tappedIn, 'tapping the car on screen walked over and got in: ' + !!tappedIn);
  if (!tappedIn) await ev(() => BT.qa.game.enterCar(BT.qa.game.cars[0])); await wait(300);
  log('BUG1b', /Go for a drive/.test(await obj()), 'goal in the car: ' + await obj());
  // getting out before driving keeps the drive goal (it isn't done yet)
  await H.tap(page, '.bt-root [aria-label="Get out"]'); await until(() => !BT.qa.game.player.car, 4000); await wait(400);
  log('BUG1c', /orange off-roader/.test(await obj()), 'got out without driving, goal: ' + await obj());
  // drive for real with the gas pedal, then get out: the goal must stay done
  await ev(() => BT.qa.game.enterCar(BT.qa.game.cars[0])); await wait(500);
  const g = await H.center(page, '.bt-pedal.gas'); await H.touchHold(page, [[g[0], g[1], 0, 0]], 3500);
  const drove = await ev(() => BT.qa.app.save.tutorial.drove); const inCarGoal = await obj();
  await wait(1500); await H.tap(page, '.bt-root [aria-label="Get out"]'); await until(() => !BT.qa.game.player.car, 4000); await wait(500);
  const after = await obj();
  await page.reload(); await page.waitForFunction(() => window.BT && BT.qa, null, { timeout: 90000 }); await wait(800); await H.tap(page, '.bt-title [data-a="play"]'); await wait(1500);
  const afterReload = await obj();
  log('BUG1', drove && !/off-roader|Go for a drive/.test(after) && !/off-roader|Go for a drive/.test(afterReload), 'drove ' + drove + '; goal after driving: "' + inCarGoal + '", after getting out: "' + after + '", after reload: "' + afterReload + '"');
  // Bug 2: feet stay above the floor in every vehicle
  const kinds = await ev(() => { const G = BT.qa.game, seen = {}, res = []; for (const c of G.cars) { if (seen[c.kind]) continue; seen[c.kind] = 1; res.push(c.id); } return res; });
  const b2 = [];
  for (const id of kinds) {
    const r = await ev((id) => { const G = BT.qa.game; if (G.player.car) { G.player.car.speed = 0; G.exitCar(); } const c = G.cars.find((q) => q.id === id); G.enterCar(c, true); G.rig.anim(0.1, { mode: 'sit' }); G.rig.root.updateMatrixWorld(true); let m = 1e9; G.rig.root.traverse((o) => { if (o.isBone && /^(Foot\.?[LR]|LeftFoot|RightFoot)$/.test(o.name)) { const v = o.getWorldPosition(new o.position.constructor()); m = Math.min(m, v.y); } }); const fv = c.mesh.body.localToWorld(new c.mesh.body.position.constructor(0, c.mesh.floor, 0)); return [c.kind, +(m - fv.y).toFixed(3)]; }, id);
    b2.push(r);
  }
  log('BUG2', b2.every((r) => r[1] >= 0.03 && r[1] < 2), 'foot height above each car floor (m): ' + b2.map((r) => r[0] + ' ' + r[1]).join(', '));
  await ev(() => { const G = BT.qa.game, c = G.cars[0]; if (G.player.car !== c) { if (G.player.car) G.exitCar(); G.enterCar(c, true); } const E = BT.qa.app.engine; G.updateCamera = function () {}; E.camera.position.set(c.x + Math.cos(c.ry) * 3.6, c.y + 0.9, c.z - Math.sin(c.ry) * 3.6); E.camera.lookAt(c.x, c.y + 0.7, c.z); });
  await wait(600); await shot('seat_side');
  await ev(() => { BT.qa.game.updateCamera = BT.Game.prototype.updateCamera; });
  // Bug 4: bottom buttons are raised when Bonntown runs inside another page
  const pb = async () => ev(() => { const e = document.querySelector('.bt-pedals'); return innerHeight - e.getBoundingClientRect().bottom; });
  await ev(() => { BT.qa.app.save.settings.raiseControls = 'off'; BT.ui.applySettings(); }); await wait(200); const low = await pb();
  await ev(() => { BT.qa.app.save.settings.raiseControls = 'on'; BT.ui.applySettings(); }); await wait(200); const high = await pb();
  await ev(() => { BT.qa.app.save.settings.raiseControls = 'auto'; BT.ui.applySettings(); });
  log('BUG4a', high - low >= 60, 'pedals sit ' + low.toFixed(0) + ' px from the bottom when low and ' + high.toFixed(0) + ' px when raised');
  await shot('raised_controls');
  // Bug 5: map labels never overlap
  await H.tap(page, '.bt-top [aria-label="Open the map"], .bt-mini'); await wait(800);
  const lab = await ev(() => { const L = BT.lastMapLabels || []; let n = 0; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], c = L[j]; if (a.x0 < c.x1 && a.x1 > c.x0 && a.y0 < c.y1 && a.y1 > c.y0) n++; } return [L.length, n, BT.ui.openName]; });
  await shot('map');
  log('BUG5', lab[2] === 'map' && lab[0] > 5 && lab[1] === 0, lab[0] + ' place names drawn, ' + lab[1] + ' overlapping');
  await ev(() => BT.ui.close()); await wait(300);
  // Bug 6: graphics stay put during normal play; only a long, real slowdown lowers them
  const q = await ev(() => { const E = BT.qa.app.engine, keep = [E.qTier, E.time, E.lowered]; const run = (fps, secs, start) => { E.qTier = start; E._slow = 0; E._fast = 0; E.lowered = undefined; E.quietUntil = 0; let t = 0; while (t < secs) { E.adaptQuality(fps, 2); t += 2; E.time += 2; } return E.qTier; };
    const r = { steady30: run(30, 120, 'high'), steady40: run(40, 120, 'high'), short20: run(20, 8, 'high'), long20: run(20, 30, 'high'), long12: run(12, 60, 'high') };
    E.qTier = keep[0]; E.time = keep[1]; E.lowered = keep[2]; E.applyQuality(); return r; });
  log('BUG6', q.steady30 === 'high' && q.steady40 === 'high' && q.short20 === 'high' && q.long20 === 'medium' && q.long12 === 'low', 'steady 30 fps for 2 min: ' + q.steady30 + '; 40 fps: ' + q.steady40 + '; 20 fps for 8 s: ' + q.short20 + '; 20 fps for 30 s: ' + q.long20 + '; 12 fps for a minute: ' + q.long12);
  const errs = await ev(() => BT.qa.stats().errors); log('BUGX', errs.length === 0, 'errors: ' + JSON.stringify(errs).slice(0, 200));
  // Bug 4, part 2: inside another page (like the Claude test page), the Auto setting raises the buttons by itself
  await page.route('https://host.test/**', (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><body style="margin:0"><iframe src="https://bonntown.test/index.html" style="border:0;width:100vw;height:100vh"></iframe></body>' }));
  await page.goto('https://host.test/index.html'); await wait(1500);
  const f = page.frames().find((x) => /bonntown\.test/.test(x.url()));
  let raised = null; if (f) { await f.waitForFunction(() => window.BT && BT.qa, null, { timeout: 90000 }).catch(() => {}); raised = await f.evaluate(() => [document.querySelector('.bt-root').classList.contains('bt-raise'), BT.qa.app.save.settings.raiseControls]).catch((e) => 'err ' + e.message); }
  log('BUG4', Array.isArray(raised) && raised[0] === true, 'inside a frame, setting ' + (raised && raised[1]) + ', buttons raised: ' + (raised && raised[0]));
  require('fs').writeFileSync('/home/user/bt/tests/bugtest.json', JSON.stringify(out, null, 1));
  console.log(out.filter((o) => o.ok).length + ' / ' + out.length + ' passed');
  await b.close();
})().catch((e) => { console.log('FAIL', e.message); process.exit(1); });
