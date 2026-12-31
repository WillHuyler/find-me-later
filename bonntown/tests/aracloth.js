// Wardrobe on a realistic character: outfit colors, hair color, a new hat, glasses, extras off. Real taps.
const H = require('./harness');
(async () => {
  const { b, page, logs } = await H.launch({});
  const ev = (f, a) => page.evaluate(f, a);
  await page.waitForFunction(() => window.BT && BT.qa, null, { timeout: 120000 });
  await H.tap(page, '.bt-title [data-a="play"]'); await page.waitForTimeout(1500);
  await ev(() => BT.app.setCharacter('b_explorer')); await page.waitForTimeout(4000);
  console.log('explorer ara', await ev(() => !!BT.qa.game.rig.ara));
  await ev(() => BT.ui.open('creator')); await page.waitForTimeout(1500);
  await page.screenshot({ path: '' + require('path').resolve(__dirname, '../shots') + '/ara_cloth_before.png', timeout: 120000 });
  const tapTab = (v) => H.tap(page, '.bt-chip[data-a="tab"][data-v="' + v + '"]');
  await tapTab('top'); await page.waitForTimeout(500); await H.tap(page, '.bt-sw[data-k="topColor"][data-v="#e84a4a"]'); await page.waitForTimeout(800);
  await tapTab('bottom'); await page.waitForTimeout(500); await H.tap(page, '.bt-sw[data-k="bottomColor"][data-v="#3a7ae8"]'); await page.waitForTimeout(800);
  await tapTab('hair'); await page.waitForTimeout(500); await H.tap(page, '.bt-sw[data-k="hairColor"][data-v="#ff8ac4"]'); await page.waitForTimeout(800);
  await tapTab('hat'); await page.waitForTimeout(500); await H.tap(page, '.bt-chip[data-k="hat"][data-v="cap"]'); await page.waitForTimeout(800);
  await tapTab('acc'); await page.waitForTimeout(500); await H.tap(page, '.bt-chip[data-k="acc"][data-v="shades"]'); await page.waitForTimeout(1500);
  const look = await ev(() => { const l = BT.qa.game.look; return [l.topColor, l.bottomColor, l.hairColor, l.hat, l.acc].join(' '); });
  console.log('look', look, 'hat on player', await ev(() => !!BT.qa.game.rig.hat), 'tinted mats', await ev(() => { let n = 0; BT.qa.game.rig.model.traverse((o) => { if (o.isMesh) for (const m of [].concat(o.material)) if (m.customProgramCacheKey && m.customProgramCacheKey() === 'btTint') n++; }); return n; }));
  await page.screenshot({ path: '' + require('path').resolve(__dirname, '../shots') + '/ara_cloth_after.png', timeout: 120000 });
  await ev(() => BT.ui.close()); await page.waitForTimeout(600);
  await ev(() => { const G = BT.qa.game; G.cam.yaw = G.player.ry + Math.PI; G.cam.pitch = 0.02; G.cam.dist = 1.6; });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: '' + require('path').resolve(__dirname, '../shots') + '/ara_cloth_head.png', clip: { x: 160, y: 425, width: 70, height: 70 }, scale: 'device', timeout: 120000 });
  console.log(JSON.stringify((await ev(() => BT.qa.stats())).errors), logs.filter(l => /error|shader|program/i.test(l)).slice(0, 8));
  await b.close();
})().catch(e => { console.log('FAIL', e.message); process.exit(1); });
