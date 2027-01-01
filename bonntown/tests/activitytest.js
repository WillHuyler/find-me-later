// Section 5: café shifts, puppies, photos, parts and the workbench, the Ridge Run and the Town Fair. Real taps on panels and buttons.
const H = require('./harness');
(async () => {
  const { b, page, logs } = await H.launch({ realtimeCap: true });
  const ev = (f, a) => page.evaluate(f, a); const wait = (ms) => page.waitForTimeout(ms);
  const res = []; const log = (id, ok, msg) => { res.push(!!ok); console.log((ok ? 'PASS ' : 'FAIL ') + id + ' ' + msg); };
  const dir = process.env.SHOTS || require('path').join(__dirname, '..', 'shots');
  const shot = async (n) => { try { await page.screenshot({ path: dir + '/' + n + '.png', timeout: 180000 }); } catch (e) { console.log('no shot ' + n); } };
  await page.waitForFunction(() => window.BT && BT.qa, null, { timeout: 120000 });
  await wait(800); await H.tap(page, '.bt-title [data-a="play"]'); await wait(3000);
  const put = (x, z, yaw) => ev(([x, z, yaw]) => { const G = BT.qa.game; G.player.x = x; G.player.z = z; G.player.y = G.W.groundAt(x, z, 40); if (yaw !== undefined) G.cam.yaw = yaw; G.cam.pitch = 0.25; }, [x, z, yaw]);
  const act = async () => { await page.waitForFunction(() => !!BT.qa.game.promptLabel, null, { timeout: 20000 }).catch(() => {}); const lab = await ev(() => BT.qa.game.promptLabel); if (!lab) return null; await H.tap(page, 'button[aria-label="' + lab.replace(/"/g, '\\"') + '"]'); await wait(900); return lab; };
  const A = () => ev(() => { const a = BT.qa.game.act; return { cafe: a.cafe, shelter: a.shelter, bench: a.bench, board: a.board, run: { start: a.run.start, posts: a.run.posts, end: a.run.end } }; });
  const a = await A();
  // AC01-03: a café shift, served by tapping the menu buttons to match each order, then Serve
  await put(a.cafe.x, a.cafe.z + 1.2, Math.PI); await wait(1200);
  let lab = await act();
  let open = await ev(() => BT.ui.openName);
  log('AC01', /café shift/.test(lab || '') && open === 'cafe', 'prompt "' + lab + '", panel ' + open);
  let served = 0, wrong = false;
  // serve one order wrong on purpose first, to check it asks to try again without ending the shift
  await H.tap(page, '.bt-panel.on [data-a="serve"]'); await wait(500);
  await H.tap(page, '.bt-panel.on [data-a="add_lemonade"]'); await H.tap(page, '.bt-panel.on [data-a="add_lemonade"]'); await H.tap(page, '.bt-panel.on [data-a="add_lemonade"]'); await H.tap(page, '.bt-panel.on [data-a="add_lemonade"]'); await wait(300); await H.tap(page, '.bt-panel.on [data-a="serve"]'); await wait(500);
  wrong = await ev(() => /Not quite/.test(document.querySelector('.bt-panel.on').innerText));
  for (let k = 0; k < 4; k++) { await H.tap(page, '.bt-panel.on [data-a="rm0"]'); await wait(250); }
  for (let k = 0; k < 5; k++) {
    const items = await ev(() => { const st = BT.qa.game.cafeSt; return st ? null : null; });
    const order = await ev(() => { const p = document.querySelector('.bt-panel.on'); const chips = [...p.querySelectorAll('.bt-body > .bt-row')[0].querySelectorAll('.bt-chip')].map((c) => c.textContent); return chips; });
    for (const name of order) { const id = await ev((n) => BT.CAFE_MENU.find((m) => m.name === n).id, name); await H.tap(page, '.bt-panel.on [data-a="add_' + id + '"]'); await wait(300); }
    await H.tap(page, '.bt-panel.on [data-a="serve"]'); await wait(500); served++;
  }
  const done = await ev(() => [document.querySelector('.bt-panel.on').innerText.slice(0, 160), BT.qa.app.save.cafe]);
  log('AC02', wrong, 'a wrong tray asks to try again');
  log('AC03', /Shift done/.test(done[0]) && done[1].shifts === 1 && done[1].tips > 0, 'served ' + served + ': ' + done[0].replace(/\n/g, ' | ') + ' save ' + JSON.stringify(done[1]));
  await shot('a_cafe');
  await H.tap(page, '.bt-panel.on [data-a="close"]'); await wait(600);
  // AP01-04: find a puppy, it follows, bring it to the Pet Rescue, adopt it
  const pup = await ev(() => { const p = BT.qa.game.act.pups[5]; return { x: p.x, z: p.z, name: p.name, id: p.id }; });
  await put(pup.x + 1.2, pup.z, -Math.PI / 2); await wait(1200);
  lab = await act();
  const carry = await ev(() => BT.qa.app.save.pets.carry);
  log('AP01', carry === pup.id && /Pick up/.test(lab || ''), 'prompt "' + lab + '", carrying ' + carry + ', objective: ' + await ev(() => BT.qa.game.objective));
  await put(pup.x + 6, pup.z, 0); await wait(2500);
  const gap = await ev(([id]) => { const G = BT.qa.game, p = G.act.pups.find((q) => q.id === id); return Math.hypot(p.x - G.player.x, p.z - G.player.z); }, [pup.id]);
  log('AP02', gap < 3.5, 'puppy stays close behind: ' + gap.toFixed(1) + ' m');
  await put(a.shelter.x, a.shelter.door - 1, 0); await wait(1500);
  lab = await act();
  const rescued = await ev(() => Object.keys(BT.qa.app.save.pets.rescued));
  log('AP03', rescued.includes(pup.id), 'prompt "' + lab + '", rescued ' + rescued.join(','));
  await ev(() => BT.ui.close()); await wait(800);
  lab = await act(); await wait(500);
  if (await ev(() => BT.ui.openName) === 'adopt') await H.tap(page, '.bt-panel.on [data-a="pick_' + pup.id + '"]'); await wait(800);
  log('AP04', (await ev(() => BT.qa.app.save.pets.adopted)) === pup.id, 'prompt "' + lab + '", adopted ' + await ev(() => BT.qa.app.save.pets.adopted));
  await shot('a_shelter');
  // AF01-03: camera: look at the lighthouse, tap Camera, tap the shutter, then open the album
  const lh = await ev(() => { const W = BT.qa.game.W; return { x: W.lighthouse.x, z: W.lighthouse.z }; });
  await put(lh.x, lh.z - 40, 0); await ev(() => { BT.qa.game.cam.pitch = 0.05; }); await wait(2500);
  await H.tap(page, 'button[aria-label="Camera"]'); await wait(800);
  log('AF01', (await ev(() => BT.ui.openName)) === 'camera', 'camera open');
  await H.tap(page, '.bt-panel.on [aria-label="Take a photo"]'); await wait(1200);
  const ph = await ev(() => [Object.keys(BT.qa.app.save.photos), BT.qa.game.lastPhoto]);
  log('AF02', ph[0].includes('lighthouse'), 'photos ' + ph[0].join(',') + ' (this shot: ' + ph[1] + ')');
  await shot('a_camera');
  await H.tap(page, '.bt-panel.on [data-a="album"]'); await wait(800);
  const alb = await ev(() => [BT.ui.openName, document.querySelectorAll('.bt-panel.on img').length, document.querySelector('.bt-panel.on h2').textContent]);
  log('AF03', alb[0] === 'album' && alb[1] >= 1, 'album ' + alb.join(' / '));
  await shot('a_album');
  await ev(() => BT.ui.close()); await wait(500);
  // AW01-02: collect parts by walking to them, then build the kite at the workbench by tapping
  const parts = await ev(() => BT.qa.game.act.parts.map((p) => [p.x, p.z, p.type]));
  for (const [x, z] of parts) { await put(x + 0.5, z, 0); await wait(500); }
  const inv = await ev(() => BT.qa.app.save.inv.parts);
  log('AW01', Object.values(inv).reduce((s, v) => s + v, 0) === parts.length, 'parts ' + JSON.stringify(inv));
  await put(a.bench.x, a.bench.z + 1.5, Math.PI); await wait(1200);
  lab = await act();
  if (await ev(() => BT.ui.openName) === 'bench') { await H.tap(page, '.bt-panel.on [data-a="make_kite"]'); await wait(800); }
  const built = await ev(() => BT.qa.app.save.inv.built);
  log('AW02', !!built.kite, 'prompt "' + lab + '", built ' + Object.keys(built).join(','));
  await ev(() => BT.ui.close()); await wait(800);
  log('AW03', await ev(() => BT.qa.game.act.kite.visible), 'kite flying above the player');
  // AR01-02: Ridge Run: start at the flag by tapping, then step onto each post and the finish platform
  await put(a.run.start.x, a.run.start.z + 1.4, Math.PI / 2); await wait(1200);
  lab = await act();
  log('AR01', (await ev(() => BT.qa.game.mission && BT.qa.game.mission.kind)) === 'run', 'prompt "' + lab + '"');
  for (const p of a.run.posts) { await ev(([x, z, y]) => { const P = BT.qa.game.player; P.x = x; P.z = z; P.y = y; P.vy = 0; }, [p.x, p.z, p.y]); await wait(400); }
  await ev(([x, z, y]) => { const P = BT.qa.game.player; P.x = x; P.z = z; P.y = y; }, [a.run.end.x, a.run.end.z, a.run.end.y]); await wait(1200);
  const run = await ev(() => [BT.qa.app.save.run, !BT.qa.game.mission]);
  log('AR02', run[1] && run[0].best > 0, 'ridge run ' + JSON.stringify(run[0]));
  await shot('a_ridgerun');
  await ev(() => BT.ui.close()); await wait(500);
  // AT01-02: the Town Fair board, and its parts going up as things are done
  await put(a.board.x, a.board.z + 1.5, Math.PI); await wait(1200);
  lab = await act();
  const fair = await ev(() => [BT.ui.openName, document.querySelector('.bt-panel.on') ? document.querySelector('.bt-panel.on').innerText.slice(0, 300) : '']);
  log('AT01', fair[0] === 'fair' && /bandstand/.test(fair[1]), 'board: ' + fair[1].replace(/\n/g, ' | ').slice(0, 200));
  await ev(() => BT.ui.close()); await wait(400);
  const vis = await ev(() => { const f = BT.qa.game.act.fair; return ['stage', 'tent', 'gallery', 'bunting', 'rides'].map((k) => k + ':' + f[k].visible).join(' '); });
  log('AT02', /rides:true/.test(vis) && /stage:false/.test(vis), 'fair parts after one invention and one shift: ' + vis);
  // AT03: finish the fair (test hook), go there at night, and see fireworks
  await ev(() => { const s = BT.qa.app.save; s.cafe.shifts = 3; ['pepper', 'maple', 'sunny'].forEach((id) => { s.pets.rescued[id] = 1; }); ['lighthouse', 'tower', 'portal', 'forge', 'fort'].forEach((id) => { s.photos[id] = 1; }); s.dist.courier = { honey: 1, almanac: 1, signal: 1 }; BT.qa.game.refreshFair(); BT.ui.close(); BT.qa.game.hours = 21; s.settings.timeLock = 'night'; });
  await put(a.board.x, a.board.z + 6, Math.PI); await wait(6000);
  const fw = await ev(() => [BT.qa.app.save.fair.open > 0, BT.qa.game.act.fireworks.length, BT.qa.game.act.fair.stage.visible]);
  log('AT03', fw[0] && fw[2], 'fair open ' + fw[0] + ', stage up ' + fw[2] + ', fireworks in the sky ' + fw[1]);
  await ev(() => BT.ui.close()); await wait(500); await shot('a_fair_night');
  // AX: save and reload keeps it all
  await ev(() => BT.qa.game.saveNow()); await page.reload(); await page.waitForFunction(() => window.BT && BT.qa, null, { timeout: 120000 }); await wait(800); await H.tap(page, '.bt-title [data-a="play"]'); await wait(3000);
  const back = await ev(() => { const s = BT.qa.app.save; return [s.cafe.shifts, s.pets.adopted, Object.keys(s.photos).length, Object.keys(s.inv.built).join(','), !!s.run.best, !!s.fair.open]; });
  log('AX1', back[0] >= 1 && back[1] && back[2] >= 1 && /kite/.test(back[3]) && back[4] && back[5], 'after reload: ' + JSON.stringify(back));
  log('AX2', (await ev(() => BT.qa.stats().errors)).length === 0, 'errors ' + JSON.stringify(await ev(() => BT.qa.stats().errors)) + ' ' + logs.filter((l) => /error/i.test(l)).slice(0, 4).join(' '));
  console.log(res.filter(Boolean).length + ' / ' + res.length + ' passed');
  await b.close();
})().catch((e) => { console.log('FAIL', e.message); process.exit(1); });
