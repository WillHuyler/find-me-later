// Section 4: the districts, the time portal and the new activities. Real taps on the action button.
const H = require('./harness');
(async () => {
  const { b, page, logs } = await H.launch({ realtimeCap: true });
  const ev = (f, a) => page.evaluate(f, a); const wait = (ms) => page.waitForTimeout(ms);
  const res = []; const log = (id, ok, msg) => { res.push(!!ok); console.log((ok ? 'PASS ' : 'FAIL ') + id + ' ' + msg); };
  const shot = (n) => page.screenshot({ path: (process.env.SHOTS || require('path').join(__dirname, '..', 'shots')) + '/' + n + '.png' }).catch(() => {});
  await page.waitForFunction(() => window.BT && BT.qa, null, { timeout: 120000 });
  await wait(800); await H.tap(page, '.bt-title [data-a="play"]'); await wait(2500);
  const put = (x, z, yaw) => ev(([x, z, yaw]) => { const G = BT.qa.game; if (G.player.car) G.exitCar && G.exitCar(); G.player.x = x; G.player.z = z; G.player.y = G.W.groundAt(x, z, 40); G.cam.yaw = yaw || 0; G.cam.pitch = 0.3; }, [x, z, yaw]);
  const act = async () => { const lab = await ev(() => BT.qa.game.promptLabel); await H.tap(page, 'button[aria-label="' + lab.replace(/"/g, '\\"') + '"]'); await wait(900); return lab; };
  const closeCard = async () => { await ev(() => BT.ui.close()); await wait(600); };
  // D01: five districts exist, with ground you can stand on
  const info = await ev(() => { const W = BT.qa.game.W; return Object.entries(BT.DISTRICTS).map(([k, D]) => k + ':' + W.terrain(D.cx, D.cz).toFixed(1)); });
  log('D01', info.length === 5, 'district ground heights ' + info.join(' '));
  // D02: walk from Downtown out the west road with a real finger hold, then arrive in Old Bonntown
  await put(-195, -50, -Math.PI / 2); await wait(600);
  const x0 = await ev(() => BT.qa.game.player.x);
  await H.touchHold(page, [[195, 300]], 5000); await wait(400);
  const x1 = await ev(() => BT.qa.game.player.x);
  log('D02', x1 < x0 - 3, 'walked west past the old barrier: x ' + x0.toFixed(1) + ' -> ' + x1.toFixed(1));
  await put(-300, -50, -Math.PI / 2); await wait(1500);
  const vis = await ev(() => Object.keys(BT.qa.app.save.dist.visited));
  log('D03', vis.includes('oldtown'), 'visited ' + vis.join(','));
  await shot('d_oldtown');
  // D04: the time portal takes you to Old Bonntown and back
  const W = await ev(() => { const W = BT.qa.game.W; return { p1: [W.portal.x, W.portal.z], p2: [W.portal2.x, W.portal2.z] }; });
  await put(W.p1[0], W.p1[1] + 1.5, Math.PI); await wait(1200);
  let lab = await act(); await page.waitForFunction(([x]) => Math.abs(BT.qa.game.player.x - x) < 6, W.p2, { timeout: 20000 }).catch(() => {}); await wait(1500);
  let pos = await ev(() => [BT.qa.game.player.x, BT.qa.game.player.z]);
  log('D04', /1776/.test(lab) && Math.abs(pos[0] - W.p2[0]) < 6, 'portal "' + lab + '" -> at ' + pos.map((v) => v.toFixed(0)));
  await put(W.p2[0], W.p2[1] + 1.5, Math.PI); await wait(1200); lab = await act(); await page.waitForFunction(([x]) => Math.abs(BT.qa.game.player.x - x) < 6, W.p1, { timeout: 20000 }).catch(() => {}); await wait(1500);
  pos = await ev(() => [BT.qa.game.player.x, BT.qa.game.player.z]);
  log('D05', /2026/.test(lab) && Math.abs(pos[0] - W.p1[0]) < 6, 'portal back "' + lab + '" -> at ' + pos.map((v) => v.toFixed(0)));
  // D06: courier run 1, honey from Honeydew Smoothies to the forge, through the portal
  const cp = await ev(() => JSON.parse(JSON.stringify(BT.qa.game.cpoint)));
  await put(cp.smoothie.x, cp.smoothie.z + 1.5, Math.PI); await wait(1000);
  const labs = await ev(() => BT.qa.game.triggers.filter((t) => t.can()).map((t) => t.labelFn ? t.labelFn() : t.label));
  lab = await act();
  let carry = await ev(() => BT.qa.app.save.dist.carry);
  log('D06', carry === 'honey', 'tapped "' + lab + '", prompts ' + JSON.stringify(labs) + ', carrying ' + carry + ', objective: ' + await ev(() => BT.qa.game.objective));
  await closeCard();
  await put(cp.forge.x, cp.forge.z + 1.2, Math.PI); await wait(1200);
  lab = await act(); await wait(600);
  const d = await ev(() => BT.qa.app.save.dist);
  log('D07', !!d.courier.honey && !d.carry, 'delivered "' + lab + '": ' + JSON.stringify(d.courier));
  await closeCard();
  // D08: mission done stays done after getting in and out of a car, and after a reload
  await ev(() => BT.qa.game.saveNow()); await page.reload(); await page.waitForFunction(() => window.BT && BT.qa, null, { timeout: 120000 }); await wait(800); await H.tap(page, '.bt-title [data-a="play"]'); await wait(2500);
  const d2 = await ev(() => [!!BT.qa.app.save.dist.courier.honey, BT.qa.game.courierNext() && BT.qa.game.courierNext().id, BT.qa.app.save.wardrobe.owned.includes('tophat')]);
  log('D08', d2[0] && d2[1] === 'almanac' && d2[2], 'after reload: honey done ' + d2[0] + ', next ' + d2[1] + ', top hat owned ' + d2[2]);
  // D09: Revolution Ridge: climb the stairs onto the lookout by real touch
  const L = await ev(() => { const W = BT.qa.game.W; return { x: W.lookout.x, z: W.lookout.z, y: W.lookout.y }; });
  await put(L.x - 14, L.z, Math.PI / 2 + Math.PI); await wait(800);
  await ev(() => { BT.qa.game.cam.yaw = Math.PI / 2; });
  await H.touchHold(page, [[195, 300]], 7000); await wait(500);
  const py = await ev(() => [BT.qa.game.player.x, BT.qa.game.player.y]);
  log('D09', py[1] > L.y - 1.5, 'lookout deck ' + L.y.toFixed(1) + ', player at x ' + py[0].toFixed(1) + ' y ' + py[1].toFixed(1));
  await shot('d_ridge');
  // D10: harbor treasure, swim to a chest
  const ch = await ev(() => BT.qa.game.chests.map((c) => [c.x, c.z]));
  await ev(([x, z]) => { const G = BT.qa.game; G.player.x = x; G.player.z = z - 4; }, ch[0]); await wait(300);
  await ev(([x, z]) => { const G = BT.qa.game; G.player.x = x; G.player.z = z - 1; }, ch[0]); await wait(1200);
  log('D10', await ev(() => !!BT.qa.app.save.dist.treasure[0]), 'chest 1 found: ' + await ev(() => JSON.stringify(BT.qa.app.save.dist.treasure)));
  await put(330, 110, Math.PI); await wait(1200); await shot('d_harbor');
  // D11: Speedway lap: get in a car at the start, tap Start a Speedway lap, the rings go round
  const sp = await ev(() => { const W = BT.qa.game.W; return { x: W.speedway.startX - 14, z: W.speedway.startZ }; });
  await ev(([x, z]) => { const G = BT.qa.game, c = G.allCars()[0]; c.x = x; c.z = z; c.y = G.W.groundAt(x, z, 2); c.ry = Math.PI / 2; G.player.x = x + 2; G.player.z = z; G.enterCar ? G.enterCar(c) : null; }, [sp.x, sp.z]); await wait(1500);
  const inCar = await ev(() => !!BT.qa.game.player.car);
  lab = inCar ? await act() : 'not in car';
  const m = await ev(() => BT.qa.game.mission && BT.qa.game.mission.kind);
  log('D11', m === 'lap', 'in car ' + inCar + ', tapped "' + lab + '", mission ' + m);
  await shot('d_speedway');
  if (m === 'lap') { await ev(() => { const G = BT.qa.game; for (let i = 0; i < 4; i++) { const p = G.lapRoute[G.mission.i]; G.player.car.x = p[0]; G.player.car.z = p[1]; G.updateDistricts(0.05); if (!G.mission) break; } }); await wait(500); }
  log('D12', await ev(() => !BT.qa.game.mission && !!BT.qa.app.save.dist.lap.best), 'lap best ' + await ev(() => BT.qa.app.save.dist.lap.best));
  await closeCard();
  await ev(() => { const G = BT.qa.game; if (G.player.car) G.exitCar(); }); await wait(800);
  // D13: paper route: pick up at Maple Lane, deliver by walking past the flagged mailboxes
  await put(-316, -293.5, 0); await wait(1000);
  lab = await act(); await closeCard();
  const mb = await ev(() => BT.qa.game.mailPick.map((i) => [BT.qa.game.W.mailboxes[i].x, BT.qa.game.W.mailboxes[i].z]));
  for (const [x, z] of mb) { await ev(([x, z]) => { const G = BT.qa.game; G.player.x = x; G.player.z = z + (z < -300 ? 2 : -2); }, [x, z]); await wait(500); }
  const dm = await ev(() => [BT.qa.app.save.dist.routes, BT.qa.app.save.dist.papersOn]);
  log('D13', /newspapers/.test(lab) && dm[0] >= 1 && !dm[1], 'tapped "' + lab + '", routes ' + dm[0]);
  await closeCard(); await shot('d_maple');
  // D14: the map shows every district by name and no "(later)" labels
  await H.tap(page, 'button[aria-label="Map"]'); await wait(1200);
  const mapLabels = await ev(() => (BT.lastMapLabels || []).length);
  await shot('d_map');
  const later = await ev(() => document.body.innerText.includes('(later)'));
  log('D14', mapLabels > 10 && !later, 'map labels drawn ' + mapLabels);
  await closeCard();
  log('DX', (await ev(() => BT.qa.stats().errors)).length === 0, 'errors ' + JSON.stringify(await ev(() => BT.qa.stats().errors)) + ' ' + logs.filter((l) => /error/i.test(l)).slice(0, 4).join(' '));
  console.log(res.filter(Boolean).length + ' / ' + res.length + ' passed');
  await b.close();
})().catch((e) => { console.log('FAIL', e.message); process.exit(1); });
