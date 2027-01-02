// Realistic people in the game: the player close up, walking, the creator, friends and townspeople.
const H = require('./harness');
(async () => {
  const { b, page, logs } = await H.launch({ landscape: process.argv[2] === 'l' });
  const ev = (f, a) => page.evaluate(f, a);
  const t0 = Date.now();
  await page.waitForFunction(() => window.BT && BT.qa, null, { timeout: 120000 });
  console.log('loaded in', ((Date.now() - t0) / 1000).toFixed(1), 's; ara ready', await ev(() => BT.ARA.ready), 'cached', await ev(() => Object.keys(BT.ARA.cache).length));
  await H.tap(page, '.bt-title [data-a="play"]'); await page.waitForTimeout(2500);
  console.log('player ara?', await ev(() => !!BT.qa.game.rig.ara), 'npc ara', await ev(() => BT.qa.game.people.list.filter((p) => p.rig.ara).length + '/' + BT.qa.game.people.list.length));
  await ev(() => { const G = BT.qa.game; G.cam.yaw = G.player.ry + Math.PI; G.cam.pitch = 0.12; G.cam.dist = 3.2; });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: '' + require('path').resolve(__dirname, '../shots') + '/ara_game_front.png', timeout: 120000 });
  await ev(() => { const G = BT.qa.game; G.cam.yaw = G.player.ry + 0.6; G.cam.pitch = 0.25; G.cam.dist = 6; });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: '' + require('path').resolve(__dirname, '../shots') + '/ara_game_street.png', timeout: 120000 });
  await ev(() => BT.ui.open('creator')); await page.waitForTimeout(2500);
  await page.screenshot({ path: '' + require('path').resolve(__dirname, '../shots') + '/ara_creator.png', timeout: 120000 });
  await ev(() => BT.ui.close()); await page.waitForTimeout(500);
  console.log(JSON.stringify((await ev(() => BT.qa.stats())).errors), logs.filter(l => /error/i.test(l)).slice(0, 8));
  await b.close();
})().catch(e => { console.log('FAIL', e.message); process.exit(1); });
