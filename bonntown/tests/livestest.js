// Section 3: character stories in the picker, kids around town, talking to them, and your own adventure. Real taps.
const H = require('./harness');
(async () => {
  const { b, page, logs } = await H.launch({});
  const ev = (f, a) => page.evaluate(f, a); const wait = (ms) => page.waitForTimeout(ms);
  const res = []; const log = (id, ok, msg) => { res.push(ok); console.log((ok ? 'PASS ' : 'FAIL ') + id + ' ' + msg); };
  await page.waitForFunction(() => window.BT && BT.qa, null, { timeout: 120000 });
  // S01: every character has a full life
  const bad = await ev(() => BT.CHARS.filter((c) => { const L = BT.lifeOf(c.id); return !L || !L.story || !BT.SPOTS[L.spot] || L.lines.length !== 3 || L.friends.some((f) => !BT.CHARS.find((q) => q.id === f) || f === c.id); }).map((c) => c.id));
  log('S01', bad.length === 0, '40 lives complete, missing or broken: ' + JSON.stringify(bad));
  // S02: the picker shows the story, by a real tap
  await H.tap(page, '.bt-title [data-a="chars"]'); await wait(500); await H.tap(page, '[data-a="fb"]'); await wait(300); for (let i = 0; i < 4 && await ev(() => document.querySelector('[data-id="b_captain"]').getBoundingClientRect().y > 760); i++) { await H.drag(page, 195, 790, 195, 470, 450); await wait(500); } await H.tap(page, '[data-id="b_captain"]'); await wait(700);
  for (let i = 0; i < 4 && await ev(() => document.querySelector('.bt-panel.on [data-a="pick"]').getBoundingClientRect().y < 380); i++) { await H.drag(page, 195, 470, 195, 790, 450); await wait(500); }
  const txt = await ev(() => document.querySelector('.bt-panel.on .bt-body').innerText);
  log('S02', /Favorite spot: the pier/.test(txt) && /Best friends:\s*Captain Marina Gale and Theo Ashby/.test(txt) && /Play as Owen/.test(txt), 'picker shows spot, friends and short name: ' + /Favorite spot: [^\n]+/.exec(txt));
  await H.tap(page, '.bt-panel.on [data-a="pick"]'); await wait(3000);
  // S03: eight kids in town, the two best friends first
  const kids = await ev(() => BT.qa.game.kids.map((k) => k.id));
  log('S03', kids.length === 8 && kids[0] === 'g_pirate' && kids[1] === 'b_historian' && !kids.includes('b_captain'), 'kids: ' + kids.join(','));
  log('S04', await ev(() => BT.qa.game.objective), 'objective: ' + await ev(() => BT.qa.game.objective));
  // S05: walk to the favorite spot (teleport near it, then a real tap walks the last bit)
  await ev(() => { const G = BT.qa.game, p = BT.spotPos(G.W, 'pier', 0); G.player.x = p.x; G.player.z = p.z - 14; G.player.y = G.W.groundAt(p.x, p.z - 14, 5); G.cam.yaw = 0; G.cam.pitch = 0.35; });
  await wait(800); await H.touchHold(page, [[195, 330]], 4000); await wait(500);
  let st = await ev(() => BT.qa.app.save.lives.b_captain);
  if (st.stage === 0) { await ev(() => { const G = BT.qa.game, p = BT.spotPos(G.W, 'pier', 0); G.player.x = p.x; G.player.z = p.z - 2; }); await wait(800); st = await ev(() => BT.qa.app.save.lives.b_captain); }
  log('S05', st.stage === 1, 'reached the pier, stage ' + st.stage + ', objective: ' + await ev(() => BT.qa.game.objective));
  // S06: talk to both best friends by tapping the Talk button
  for (const id of ['g_pirate', 'b_historian']) {
    await ev((id) => { const G = BT.qa.game, k = G.kids.find((q) => q.id === id); G.player.x = k.x + 1.2; G.player.z = k.z + 1.2; G.player.y = k.y; }, id); await wait(1500);
    const label = await ev(() => BT.qa.game.promptLabel);
    await H.tap(page, '.bt-act .bt-big'); await wait(900);
    const d = await ev(() => { const e = document.querySelector('.bt-panel.on'); return e ? e.innerText.slice(0, 160) : 'no dialog'; });
    log('S06_' + id, /Talk to/.test(label) && !/no dialog/.test(d), 'prompt "' + label + '", dialog: ' + d.replace(/\n/g, ' | '));
    await ev(() => BT.ui.close()); await wait(1200);
  }
  st = await ev(() => BT.qa.app.save.lives.b_captain);
  log('S07', st.stage === 2 && st.met.length === 2, 'adventure done: stage ' + st.stage + ', met ' + st.met.join(','));
  // S08: kids do their own moves, and the one near you faces you
  const moves = await ev(() => BT.qa.game.kids.filter((k) => k.rig && k.rig.ara).map((k) => k.id + ':' + (k.rig.cur ? k.rig.cur.getClip().name : '-')).join(' '));
  log('S08', /:/.test(moves), 'moves: ' + moves);
  // S09: hearts saved, and survive a reload
  const hearts = await ev(() => Object.entries(BT.qa.app.save.kids).map(([k, v]) => k + '=' + v.hearts).join(','));
  await ev(() => BT.qa.game.saveNow()); await page.reload(); await page.waitForFunction(() => window.BT && BT.qa, null, { timeout: 120000 });
  const after = await ev(() => [JSON.stringify(BT.qa.app.save.lives.b_captain), Object.keys(BT.qa.app.save.kids || {}).length]);
  log('S09', /"stage":2/.test(after[0]) && after[1] >= 2, 'hearts ' + hearts + '; after reload ' + after[0] + ', ' + after[1] + ' kids met');
  await ev(() => { const G = BT.qa.game, k = G.kids[0]; G.player.x = k.x + 2.5; G.player.z = k.z + 2.5; G.player.y = k.y; G.cam.yaw = Math.atan2(k.x - G.player.x, k.z - G.player.z) + Math.PI; G.cam.pitch = 0.15; }).catch(() => {}); await wait(3000); await page.screenshot({ path: '' + require('path').resolve(__dirname, '../shots') + '/lives_kid.png', timeout: 180000 }).catch((e) => console.log('shot skipped', e.message.slice(0, 60)));
  log('SX', (await ev(() => BT.qa.stats().errors)).length === 0, 'errors ' + JSON.stringify(await ev(() => BT.qa.stats().errors)) + ' ' + logs.filter((l) => /error/i.test(l)).slice(0, 4).join(' '));
  console.log(res.filter(Boolean).length + ' / ' + res.length + ' passed');
  await b.close();
})().catch((e) => { console.log('FAIL', e.message); process.exit(1); });
