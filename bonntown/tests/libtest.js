// Plays the Liberty Letters through with real taps on the action button, dialog options, cards and gears.
// Long walks across town are skipped with the teleport hook; each step says when it uses it.
const H = require('./harness');
(async () => {
  const { b, page } = await H.launch();
  const ev = (f, a) => page.evaluate(f, a); const wait = (ms) => page.waitForTimeout(ms);
  const until = async (fn, ms, a) => { const end = Date.now() + ms; let v; while (Date.now() < end) { v = await ev(fn, a); if (v) return v; await wait(120); } return v; };
  const shot = (n) => page.screenshot({ path: require('path').resolve(__dirname, '..') + '/shots/lib_' + n + '.png', timeout: 200000 }).catch(() => console.log('skip shot', n));
  const st = () => ev(() => BT.qa.app.save.missions.liberty || 0);
  const prompt = () => ev(() => BT.qa.game.promptLabel);
  const act = async () => { await H.tap(page, '.bt-act .bt-big'); await wait(500); };
  const closeCard = async () => { if (await ev(() => BT.ui.openName === 'card')) { await H.tap(page, '.bt-panel.on [data-a="ok"]'); await wait(400); } };
  const tele = (x, z, y) => ev(([x, z, y]) => BT.qa.teleport(x, z, y), [x, z, y]);
  const out = [];
  const log = (id, ok, msg) => { out.push({ id, ok, msg }); console.log((ok ? 'PASS ' : 'FAIL ') + id + ' ' + msg); };
  await page.waitForFunction(() => window.BT && BT.qa, null, { timeout: 90000 });
  await H.tap(page, '.bt-title [data-a="play"]'); await wait(1500);
  // setup: the sealed-letter mission already done (hook), Wren met
  await ev(() => { const s = BT.qa.app.save; s.missions.letter = 'done'; s.friends.wren = { hearts: 3, met: true, last: Date.now(), ask: 'done' }; BT.qa.game.updateObjective(); });
  // 1. ask Wren about the old oak (teleport to her, then real taps)
  const wr = await ev(() => { const f = BT.qa.game.people.friends.wren; return [f.x, f.z]; });
  await tele(wr[0] + 1.5, wr[1] + 1.2); await wait(600);
  log('R01a', /Talk to Keeper/.test(await prompt()), 'prompt: ' + await prompt());
  await act();
  const opt = await ev(() => [...document.querySelectorAll('.bt-panel.on .bt-opt')].findIndex(b => /old oak/.test(b.textContent)));
  if (opt >= 0) { await H.tap(page, '.bt-panel.on [data-a="o' + opt + '"]'); await wait(400); }
  const reply = await ev(() => (document.querySelector('.bt-panel.on .bt-dtext') || {}).textContent || '');
  log('R01', (await st()) === 1 && /stump/.test(reply), 'Wren option found ' + (opt >= 0) + ', stage ' + await st());
  await H.tap(page, '.bt-panel.on [data-a="bye"]').catch(() => {}); await wait(300);
  log('R01b', /old oak/.test(await ev(() => BT.qa.game.objective || '')), 'objective: ' + await ev(() => BT.qa.game.objective));
  // 2. the plaque on the oak stump (teleport near it)
  const L = await ev(() => { const L = BT.qa.game.lib; return { oak: L.oak, hatch: L.hatch, harbor: L.harbor, start: L.watchStart, goal: L.watchGoal, orr: L.orr, lanterns: L.lanterns.map(l => ({ x: l.x, z: l.z })), gears: L.gears.map(g => ({ x: g.x, z: g.z, y: g.y })) }; });
  await tele(L.oak.x + 2.2, L.oak.z + 1.5); await wait(500);
  log('R02a', /plaque/.test(await prompt()), 'prompt: ' + await prompt());
  await act(); await shot('oak_card');
  const card = await ev(() => document.querySelector('.bt-panel.on') && document.querySelector('.bt-panel.on').innerText);
  log('R02', (await st()) === 2 && /real history/i.test(card) && /made up/i.test(card), 'stage ' + await st() + ', card shows real history and made-up story');
  await closeCard();
  // 3. down the hatch into the tunnel
  await tele(L.hatch.x + 1.2, L.hatch.z + 1); await wait(500);
  log('R03a', /hatch/.test(await prompt()), 'prompt: ' + await prompt());
  await act(); await until(() => BT.qa.game.inside === 'tunnel', 5000); await wait(800);
  log('R03', (await ev(() => [BT.qa.game.inside, BT.qa.world.group.visible, BT.qa.game.tunnel.g.visible].join(','))) === 'tunnel,false,true', 'inside tunnel, town hidden');
  await shot('tunnel');
  // walk with a finger tap toward the first corridor
  const p0 = await ev(() => [BT.qa.game.player.x, BT.qa.game.player.z]);
  const s0 = await ev(() => { const T = BT.qa.game.tunnel; for (const dx of [4, 3, 2, 6]) { const p = BT.qa.project(T.x + T.start.x + dx, 0, T.z + T.start.z); if (p[2] && p[0] > 20 && p[0] < 370 && p[1] > 260 && p[1] < 700) return p; } return BT.qa.project(T.x + T.start.x + 4, 0, T.z + T.start.z); });
  await page.touchscreen.tap(s0[0], s0[1]); await wait(2500);
  const p1 = await ev(() => [BT.qa.game.player.x, BT.qa.game.player.z]);
  log('R03b', Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) > 2, 'tap-to-walk in the tunnel moved ' + Math.hypot(p1[0] - p0[0], p1[1] - p0[1]).toFixed(1) + ' m');
  // pick up the pages: teleport next to each, then tap the page to walk onto it
  const pages = await ev(() => { const T = BT.qa.game.tunnel; return T.pages.map(p => [T.x + p.x, T.z + p.z]); });
  for (const [x, z] of pages) {
    await tele(x + 1.5, z, 0); await wait(500);
    const sp = await ev(([x, z]) => BT.qa.project(x, 0.2, z), [x, z]); if (sp[2]) await page.touchscreen.tap(sp[0], sp[1]);
    await until((n) => BT.qa.app.save.missions.libPages.length >= n, 5000, pages.indexOf(pages.find(q => q[0] === x)) + 1);
  }
  log('R04', (await ev(() => BT.qa.app.save.missions.libPages.length)) === 3 && (await st()) === 4, 'pages ' + await ev(() => BT.qa.app.save.missions.libPages.length) + ', stage ' + await st());
  await closeCard();
  // climb out at the harbor
  const ex = await ev(() => { const T = BT.qa.game.tunnel; return [T.x + T.exit.x, T.z + T.exit.z + 1]; });
  await tele(ex[0], ex[1], 0); await wait(500);
  log('R05a', /harbor/.test(await prompt()), 'prompt: ' + await prompt());
  await act(); await until(() => !BT.qa.game.inside, 5000); await wait(500);
  const hp = await ev(() => [BT.qa.game.player.x, BT.qa.game.player.z, BT.qa.world.group.visible]);
  log('R05', !(await ev(() => BT.qa.game.inside)) && hp[2] && Math.hypot(hp[0] - L.harbor.x, hp[1] - L.harbor.z) < 4, 'back outside at the harbor hatch');
  // 4. lanterns in order (teleport near each; the second is lit from a car)
  for (let i = 0; i < 3; i++) {
    const ln = L.lanterns[i];
    if (i === 1) { await ev(([x, z]) => { const G = BT.qa.game, c = G.cars[0]; c.x = x + 7; c.z = z + 2; c.speed = 0; c.y = BT.qa.world.groundAt(c.x, c.z, 3); G.enterCar(c, true); }, [ln.x, ln.z]); await wait(300); await ev(([x, z]) => { const c = BT.qa.game.player.car; c.x = x + 4; c.z = z + 2; }, [ln.x, ln.z]); }
    else { await ev(() => { const G = BT.qa.game; if (G.player.car) { G.player.car.speed = 0; G.exitCar(); } }); await tele(ln.x + 2, ln.z + 2); }
    await until((n) => BT.qa.app.save.missions.libLanterns > n, 4000, i);
  }
  log('R06', (await ev(() => BT.qa.app.save.missions.libLanterns)) === 3 && (await st()) === 5, 'lanterns ' + await ev(() => BT.qa.app.save.missions.libLanterns) + ', stage ' + await st());
  await closeCard();
  await ev(() => { const G = BT.qa.game; if (G.player.car) { G.player.car.speed = 0; G.exitCar(); } }); await wait(600);
  // 5. the Town Watch
  await tele(L.start.x + 0.5, L.start.z); await wait(600);
  log('R07a', /sneaking/.test(await prompt()), 'prompt: ' + await prompt());
  await act(); await wait(800);
  log('R07', await ev(() => !!BT.qa.game.lib.watchOn && BT.qa.game.lib.watch.length === 3), 'three watchmen patrolling');
  await ev(() => { BT.qa.game.updateCamera = BT.qa.game.updateCamera; }); await shot('watch');
  // step in front of a watchman's lantern: caught, sent back to the gate
  const w = await ev(() => { const w = BT.qa.game.lib.watch[1]; return [w.x + Math.sin(w.ry) * 3, w.z + Math.cos(w.ry) * 3]; });
  await tele(w[0], w[1]); await until(() => (BT.qa.game.stats.caught || 0) > 0, 4000); await wait(900);
  const back = await ev(() => { const P = BT.qa.game.player, L = BT.qa.game.lib; return Math.hypot(P.x - L.watchStart.x, P.z - L.watchStart.z); });
  log('R08', (await ev(() => BT.qa.game.stats.caught || 0)) > 0 && back < 2, 'caught ' + await ev(() => BT.qa.game.stats.caught || 0) + ' time(s), back at the gate (' + back.toFixed(1) + ' m)');
  // reach the door (teleport hook to the doorstep)
  await tele(L.goal.x + 1, L.goal.z + 1.2); await until(() => (BT.qa.app.save.missions.liberty || 0) >= 6, 4000);
  log('R09', (await st()) === 6 && !(await ev(() => !!BT.qa.game.lib.watch)), 'stage ' + await st() + ', watchmen gone');
  await closeCard();
  // 6. the gears (teleport next to each, the tower one is on the roof)
  for (const g of L.gears) { await tele(g.x + 1, g.z + 1, g.y - 1.1); await wait(700); }
  log('R10', (await ev(() => BT.qa.app.save.missions.libGears.length)) === 4, 'gears ' + await ev(() => BT.qa.app.save.missions.libGears.join(',')));
  // 7. fix the orrery with real taps: one wrong tap first, then smallest to biggest
  await tele(L.orr.x + 2.4, L.orr.z + 1); await wait(600);
  log('R11a', /Fix the orrery/.test(await prompt()), 'prompt: ' + await prompt());
  await act(); await wait(400); await shot('gears');
  await H.tap(page, '.bt-panel.on [data-a="g4"]'); await wait(300);
  const hint = await ev(() => document.querySelector('.bt-panel.on').innerText);
  for (const k of [1, 2, 3, 4]) { await H.tap(page, '.bt-panel.on [data-a="g' + k + '"]'); await wait(350); }
  await until(() => (BT.qa.app.save.missions.liberty || 0) >= 7, 4000); await wait(500); await shot('finale');
  const fin = await ev(() => [BT.qa.app.save.missions.liberty, BT.qa.app.save.wardrobe.owned.includes('cape'), !!BT.qa.app.save.eggs.collision, (document.querySelector('.bt-panel.on') || {}).innerText || '']);
  log('R11', fin[0] === 7 && fin[1] && fin[2] && /too big/.test(hint) && /Declaration of Independence/.test(fin[3]), 'stage ' + fin[0] + ', cape ' + fin[1] + ', secret ' + fin[2] + ', wrong-gear hint shown ' + /too big/.test(hint));
  await closeCard();
  // journal from the pause menu
  await H.tap(page, '.bt-top [aria-label="Pause"]'); await wait(400);
  await H.tap(page, '.bt-panel.on [data-a="journal"]'); await wait(500);
  const jr = await ev(() => document.querySelectorAll('.bt-panel.on .bt-jrow.done').length); await shot('journal');
  log('R12', jr === 7, jr + ' of 7 chapters shown as done in the journal');
  await H.tap(page, '.bt-panel.on [data-a="close"]'); await wait(300);
  // save and reload
  await ev(() => BT.qa.game.saveNow()); await page.reload(); await page.waitForFunction(() => window.BT && BT.qa, null, { timeout: 90000 }); await wait(1000);
  const re = await ev(() => [BT.qa.app.save.missions.liberty, BT.qa.app.save.missions.libGears.length, BT.qa.app.save.missions.libPages.length]);
  log('R13', re[0] === 7 && re[1] === 4 && re[2] === 3, 'after reload: stage ' + re.join(', '));
  const errs = await ev(() => BT.qa.stats().errors);
  log('R14', errs.length === 0, 'errors: ' + JSON.stringify(errs).slice(0, 200));
  require('fs').writeFileSync(require('path').resolve(__dirname, '..') + '/tests/libtest.json', JSON.stringify(out, null, 1));
  console.log(out.filter(o => o.ok).length + ' / ' + out.length + ' passed');
  await b.close();
})().catch(e => { console.log('FAIL', e.message); process.exit(1); });
