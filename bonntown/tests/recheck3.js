const H = require('./harness');
(async () => {
  const { b, page } = await H.launch();
  const ev = (f, a) => page.evaluate(f, a); const wait = (ms) => page.waitForTimeout(ms);
  await page.waitForFunction(() => window.BT && BT.qa, null, { timeout: 60000 });
  await H.tap(page, '.bt-title [data-a="play"]'); await wait(1500);
  for (let k = 0; k < 2; k++) {
    await H.tap(page, '.bt-top [aria-label="Pause"]'); await wait(300);
    await H.tap(page, '.bt-panel.on [data-a="settings"]'); await wait(300);
    await H.tap(page, '.bt-panel.on [data-k="quality"][data-v="low"]'); await wait(300);
    await H.tap(page, '.bt-panel.on [data-k="quality"][data-v="auto"]'); await wait(300);
    await H.tap(page, '.bt-panel.on [data-k="timeLock"][data-v="night"]'); await H.tap(page, '.bt-panel.on [data-a="back"]'); await wait(200); await H.tap(page, '.bt-panel.on [data-a="resume"]'); await wait(1500);
    const r = await ev(() => [BT.mats.f_coral.emissiveIntensity, BT.qa.game.hours, BT.qa.app.save.settings.timeLock, BT.ui.openName, BT.qa.app.engine.paused]);
    console.log('P08 run', k + 1, r[0] > 0.5 ? 'PASS' : 'FAIL', JSON.stringify(r));
    await ev(() => { BT.qa.app.save.settings.timeLock = 'day'; }); await wait(1500);
  }
  console.log('errors', JSON.stringify((await ev(() => BT.qa.stats())).errors));
  await b.close();
})();
