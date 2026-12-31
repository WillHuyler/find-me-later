const H = require('./harness');
(async () => {
  const { b, page, logs } = await H.launch();
  const ev = (f, a) => page.evaluate(f, a);
  await page.waitForFunction(() => window.BT && BT.qa, null, { timeout: 90000 }).catch(e => console.log('wait fail', e.message));
  await page.waitForTimeout(3000);
  console.log(JSON.stringify(await ev(() => { const s = BT.qa.stats(); const r = BT.qa.game.rig; return { s, human: r.human, people: BT.people && BT.people.ready, verts: r.root.getObjectByName('person') && r.root.getObjectByName('person').geometry.attributes.position.count }; }).catch(e => e.message)));
  console.log(logs.slice(0, 8));
  await b.close();
})();
