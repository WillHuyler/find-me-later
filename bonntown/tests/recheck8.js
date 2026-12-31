// Rechecks the title, Settings and hold-to-drive tests on their own.
const H = require('./harness');
(async () => {
  const { b, page } = await H.launch();
  const ev = (f, a) => page.evaluate(f, a); const wait = (ms) => page.waitForTimeout(ms);
  await page.waitForFunction(() => window.BT && BT.qa, null, { timeout: 90000 });
  // C05: Play as from the title
  await H.tap(page, '.bt-title [data-a="chars"]'); await wait(400); await H.tap(page, '[data-a="fb"]'); await wait(300); await H.tap(page, '[data-id="b_mechanic"]'); await wait(400); await H.tap(page, '[data-a="pick"]'); await wait(1200);
  let r = await ev(() => [BT.qa.app.save.char.preset, BT.ui.title.classList.contains('on'), getComputedStyle(BT.qa.app.stage.hud).display, BT.qa.app.engine.paused]);
  console.log('C05', r[0] === 'b_mechanic' && !r[1] && r[2] !== 'none' && !r[3] ? 'PASS' : 'FAIL', r.join(','));
  // C06: pause, characters, close
  await H.tap(page, '.bt-top [aria-label="Pause"]'); await wait(400); await H.tap(page, '.bt-panel.on [data-a="chars"]'); await wait(500); await H.tap(page, '.bt-panel.on [data-a="close"]'); await wait(500);
  r = await ev(() => [BT.ui.openName, BT.qa.app.engine.paused, BT.ui.title.classList.contains('on')]);
  console.log('C06', !r[0] && !r[1] && !r[2] ? 'PASS' : 'FAIL', r.join(','));
  // L04: Play on the title
  await ev(() => { BT.ui.showTitle(); BT.qa.app.engine.setPaused(true, 'menu'); }); await wait(400); await H.tap(page, '.bt-title [data-a="play"]'); await wait(1200);
  r = await ev(() => [BT.ui.title.classList.contains('on'), getComputedStyle(BT.qa.app.stage.hud).display]);
  console.log('L04', !r[0] && r[1] !== 'none' ? 'PASS' : 'FAIL', r.join(','));
  // P07 and P08: Settings taps
  await H.tap(page, '.bt-top [aria-label="Pause"]'); await wait(400); await H.tap(page, '.bt-panel.on [data-a="settings"]'); await wait(500);
  const info = async (sel) => ev((sel) => { const e = document.querySelector(sel); if (!e) return 'missing'; const r = e.getBoundingClientRect(); const t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return [Math.round(r.y), Math.round(r.height), t === e || e.contains(t) ? 'hit' : (t && t.className)]; }, sel);
  await page.locator('.bt-panel.on [data-k="difficulty"][data-v="relaxed"]').scrollIntoViewIfNeeded();
  console.log('relaxed button', JSON.stringify(await info('.bt-panel.on [data-k="difficulty"][data-v="relaxed"]')));
  await H.tap(page, '.bt-panel.on [data-k="difficulty"][data-v="relaxed"]'); await wait(300);
  console.log('P07', (await ev(() => BT.qa.app.save.settings.difficulty)) === 'relaxed' ? 'PASS' : 'FAIL', await ev(() => BT.qa.app.save.settings.difficulty));
  await page.locator('.bt-panel.on [data-k="timeLock"][data-v="night"]').scrollIntoViewIfNeeded();
  console.log('night button', JSON.stringify(await info('.bt-panel.on [data-k="timeLock"][data-v="night"]')));
  await H.tap(page, '.bt-panel.on [data-k="timeLock"][data-v="night"]'); await wait(300);
  await H.tap(page, '.bt-panel.on [data-a="back"]'); await wait(300); await H.tap(page, '.bt-panel.on [data-a="resume"]'); await wait(2000);
  r = await ev(() => [BT.qa.app.save.settings.timeLock, BT.mats.f_coral.emissiveIntensity]);
  console.log('P08', r[0] === 'night' && r[1] > 0.5 ? 'PASS' : 'FAIL', r.join(','));
  await b.close();
})();
