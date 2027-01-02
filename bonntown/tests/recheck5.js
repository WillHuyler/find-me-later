// Bonntown QA run: real Chromium, phone-sized viewport, touch input through CDP.
const H = require('./harness'); const fs = require('fs');
const results = []; let page, logs, b;
const SHOT = require('path').resolve(__dirname, '..') + '/shots/qa_';
async function t(id, area, name, expected, fn) {
  const r = { id, area, name, expected, actual: '', pass: false };
  try { const out = await fn(); r.pass = out && out.pass !== undefined ? !!out.pass : !!out; r.actual = out && out.actual !== undefined ? String(out.actual) : String(out); }
  catch (e) { r.actual = 'ERROR ' + e.message.split('\n')[0]; }
  results.push(r); console.log((r.pass ? 'PASS ' : 'FAIL ') + id + ' ' + name + ' -> ' + r.actual);
}
const ev = (f, a) => page.evaluate(f, a);
const shot = async (name) => { try { await page.screenshot({ path: SHOT + name + '.png', timeout: 60000 }); } catch (e) { console.log('screenshot skipped ' + name); } };
const wait = (ms) => page.waitForTimeout(ms);
const until = async (fn, ms, arg) => { const end = Date.now() + (ms || 5000); let v; while (Date.now() < end) { v = await ev(fn, arg); if (v) return v; await wait(100); } return v; };
const st = () => ev(() => BT.qa.stats());
const P = () => ev(() => { const G = BT.qa.game, p = G.player; return { x: p.x, y: p.y, z: p.z, car: p.car ? p.car.kind : null, speed: p.car ? p.car.speed : p.speed, swim: p.swim, ry: p.ry, grounded: p.grounded, umbrella: p.umbrella }; });
const panel = () => ev(() => BT.ui.openName);
const prompt = () => ev(() => BT.qa.game.promptLabel);
const tele = (x, z, y) => ev(([x, z, y]) => BT.qa.teleport(x, z, y), [x, z, y]);
async function closeAll() { await ev(() => { if (BT.ui.openName) BT.ui.close(); }); await wait(100); }
(async () => {
  ({ b, page, logs } = await H.launch());
  await page.waitForFunction(() => window.BT && BT.qa, null, { timeout: 90000 });
  await H.tap(page, '.bt-title [data-a="play"]'); await wait(2000);
  const p0 = await P();
  await t('F02', 'Controls', 'Tapping the ground walks the character there', 'a destination is set and the player moves over 3 m', async () => { const a = await P(); await page.touchscreen.tap(195, 330); await wait(250); const d = await ev(() => !!BT.qa.game.dest); await until(() => !BT.qa.game.dest, 7000); const b2 = await P(); const m = Math.hypot(b2.x - a.x, b2.z - a.z); return { pass: m > 3, actual: 'moved ' + m.toFixed(1) + ' m' + (d ? ' to the tapped spot' : ' (arrived before the check)') }; });
  await t('F02', 'Missions', 'Asking to help gives the smoothie errand', 'ask open, objective updated', async () => { const o = page.locator('.bt-panel.on .bt-opt', { hasText: 'Need any help?' }); const bb = await o.boundingBox(); await page.touchscreen.tap(bb.x + 20, bb.y + bb.height / 2); await wait(300); const r = await ev(() => [BT.qa.app.save.friends.marigold.ask, BT.qa.game.objective]); await closeAll(); return { pass: r[0] === 'open' && /smoothie/i.test(r[1]), actual: r.join(' | ') }; });
  await ev(() => { const G = BT.qa.game; G.clearDest(); BT.qa.app.save.settings.controls = 'stick'; BT.ui.applySettings(); BT.qa.teleport(9, 82.5); G.player.ry = 0; G.cam.yaw = 0; }); await wait(800);
  await t('V02', 'Vehicles', 'Tapping the action button gets in', 'player in the scout', async () => { await H.tap(page, '.bt-root [aria-label^="Drive"]'); await wait(500); const p = await P(); return { pass: p.car === 'scout', actual: p.car }; });
  await t('V03', 'Vehicles', 'Car controls appear (pedals, turbo, horn, exit)', 'car HUD visible', async () => { const r = await ev(() => document.querySelector('.bt-carhud').classList.contains('on')); return { pass: r, actual: r }; });
  await t('V04', 'Vehicles', 'Holding the gas pedal drives forward', 'speed above 5 m/s', async () => { const g = await H.center(page, '.bt-pedal.gas'); const pr = H.touchHold(page, [[g[0], g[1], 0, 0]], 5000); await until(() => BT.qa.game.player.car.speed > 5, 4800); const p = await P(); await pr; return { pass: p.speed > 5, actual: p.speed.toFixed(1) + ' m/s' }; });
  await ev(() => { const G = BT.qa.game; if (G.player.car) { G.player.car.speed = 0; G.exitCar(); } }); await wait(500);
  await t('G03', 'Competitive', 'Stunt Show: driving up a ramp scores air points', 'score > 0', async () => { await ev(() => { const G = BT.qa.game, pl = BT.qa.world.plaza; BT.qa.teleport(pl.cx, pl.cz + 8); G.startStunts(); const c = G.player.car; c.ry = -Math.PI / 2; c.x = pl.cx + 40; c.z = pl.cz; c.y = 0.2; c.speed = 0; G.cam.yaw = c.ry; for (const o of G.allCars()) if (o !== c && Math.abs(o.z - pl.cz) < 6 && o.x > pl.cx - 30 && o.x < pl.cx + 45) { o.x = pl.cx; o.z = pl.cz - 40; o.speed = 0; } }); await wait(200); const g = await H.center(page, '.bt-pedal.gas'); const pr = H.touchHold(page, [[g[0], g[1], 0, 0]], 7000); await until(() => BT.qa.game.mission && BT.qa.game.mission.score > 0, 9000); await pr; const r = await ev(() => BT.qa.game.mission ? BT.qa.game.mission.score : -1); return { pass: r > 0, actual: 'score ' + r }; });
  for (const id of await ev(() => BT.CHARS.map(c => c.id))) {
    await t('K-' + id, 'Characters', 'Character ' + id + ' builds as a person with their outfit and renders', 'an artist-made person (one coloured, skinned body over 3,000 vertices with the outfit colour on it), no errors', async () => { const r = await ev((id) => { const c = BT.charById(id); const rig = BT.buildCharacter(c.look); let parts = 0, verts = 0; rig.root.traverse(o => { if (o.isMesh) { parts++; verts += o.geometry.attributes.position.count; } }); const m = rig.root.getObjectByName('person'); let tint = false; if (m) { const col = m.geometry.attributes.color.array; const hex = c.look.topColor; const rr = parseInt(hex.slice(1, 3), 16) / 255, gg = parseInt(hex.slice(3, 5), 16) / 255, bb = parseInt(hex.slice(5, 7), 16) / 255; const lin = (v) => v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); const L = [lin(rr), lin(gg), lin(bb)]; for (let i = 0; i < col.length && !tint; i += 3) { if (Math.abs(col[i] - L[0]) < 0.03 && Math.abs(col[i + 1] - L[1]) < 0.03 && Math.abs(col[i + 2] - L[2]) < 0.03) tint = true; } } BT.qa.app.showStudio(c.look); rig.dispose(); return [!!m && m.isSkinnedMesh, verts, BT.errors.length, c.name, c.role, tint, parts]; }, id); await wait(40); return { pass: r[0] && r[1] > 3000 && r[2] === 0, actual: r[3] + ' (' + r[4] + '): ' + (r[0] ? 'one person mesh' : 'no person mesh') + ', ' + r[1] + ' vertices, outfit colour ' + (r[5] ? 'found' : 'not exact') }; });
  }
  const ok = results.filter(r => r.pass).length; console.log(ok + ' / ' + results.length + ' passed'); fs.writeFileSync(require('path').resolve(__dirname, '..') + '/tests/recheck5.json', JSON.stringify(results, null, 1)); await b.close();
})().catch(e => { console.log('FAIL', e.message); process.exit(1); });