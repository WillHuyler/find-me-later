/* ===== BONNTOWN district activities =====
   The time portal links Liberty Green (2026) with Old Bonntown's square (1776). Courier runs carry
   things between the two eras, and each district has its own thing to do: the Ridge Trail and the
   lookout, the harbor treasure hunt, Speedway laps and the Maple Lane paper route.
   Everything said about 1776 Bonntown is made up; lines marked "Real history" are true. */
BT.COURIER = [
  { id: 'honey', item: 'jar of honey', from: 'smoothie', to: 'forge', title: 'Honey for the forge',
    start: 'Honeydew Smoothies has a jar of honey with a note: "For Smith Hale at the forge, 1776 side." Take it through the time portal to Old Bonntown.',
    done: 'Smith Hale in Old Bonntown grins. "Honey on warm bread after a day at the anvil! Thank you, traveler from tomorrow." She gives you a top hat she mended at the anvil.',
    real: 'Real history: most colonial towns had a blacksmith, who made and fixed tools, nails, hinges and horseshoes.', reward: 'tophat' },
  { id: 'almanac', item: 'almanac', from: 'forge', to: 'hall', title: 'The almanac',
    start: 'Smith Hale hands you a worn almanac. "The Meeting Hall wants to know when the next full moon is. Carry it to the hall door, in your time."',
    done: 'You slide the almanac under the Meeting Hall door. A moment later, the hall bell chimes once, as if someone in 1776 said thank you. Tucked in the door frame is a scholar\'s beret for you.',
    real: 'Real history: Benjamin Franklin published Poor Richard\'s Almanack every year from 1732 to 1758, with weather guesses, tides and sayings.', reward: 'beret' },
  { id: 'signal', item: 'signal lantern', from: 'bell', to: 'ship', title: 'Signal from the ridge',
    start: 'You ring the fort bell, and a lantern flickers on beside it. Carry the signal lantern down to the tall ship in Freedom Harbor.',
    done: 'The ship\'s crew hang the lantern on the mast, and everyone in the harbor cheers. The message has crossed from the ridge to the sea! The captain hands you a captain hat.',
    real: 'Real history: colonists used hilltop beacons and signal fires to pass warnings quickly from town to town.', reward: 'captain' }
];
BT.Game.prototype.setupDistricts = function () {
  const G = this, W = G.W, s = G.save, P = G.player;
  const d = s.dist = s.dist || {};
  d.courier = d.courier || {}; d.trail = d.trail || {}; d.treasure = d.treasure || {}; d.visited = d.visited || {}; d.mail = d.mail || {}; d.lap = d.lap || {};
  G.dist = { where: null, whereT: 0 };
  const near = (x, z, r, y) => !P.car && dist2(P.x, P.z, x, z) < r * r && (y === undefined || Math.abs(P.y - y) < 2.5);
  // places couriers start and finish
  const lg = W.libertyGreen;
  G.cpoint = {
    smoothie: { x: W.smoothie.x + 5, z: W.smoothie.z - 1.5, name: 'Honeydew Smoothies' }, // beside the counter, so it doesn't crowd the smoothie order
    forge: { x: W.forge.x + 1.5, z: W.forge.z + 3.5, name: 'The Forge' },
    hall: { x: lg.hallDoor.x, z: lg.hallDoor.z, name: 'Meeting Hall' },
    bell: { x: W.bell.x, z: W.bell.z + 1.5, name: 'Fort bell' },
    ship: { x: W.docks[1].x, z: 170, name: 'Tall ship' }
  };
  // a soft column of light marks the next courier pickup
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 6, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd23c, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide }));
  beam.visible = false; G.E.scene.add(beam); G.dist.beam = beam;
  // harbor treasure chests that float on the water
  G.chests = W.treasure.map((t, i) => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.7, 0.8), new THREE.MeshStandardMaterial({ color: 0x8a5a2e, roughness: 0.7 })); g.add(b); const lid = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.2, 0.85), new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.6, roughness: 0.3 })); lid.position.y = 0.42; g.add(lid); g.position.set(t.x, BT.WORLD.WATER_Y + 0.2, t.z); g.visible = !d.treasure[i]; G.E.scene.add(g); return { g, i, x: t.x, z: t.z }; });
  // the paper route: six houses that want a newspaper, the same six for everyone
  G.mailPick = [0, 3, 5, 8, 10, 13].filter((i) => i < W.mailboxes.length);
  const flagMat = new THREE.MeshStandardMaterial({ color: 0xe84a4a, roughness: 0.6 });
  G.mailFlags = G.mailPick.map((i) => { const m = W.mailboxes[i]; const f = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.35, 0.2), flagMat); f.position.set(m.x + 0.3, W.terrain(m.x, m.z) + 1.5, m.z); f.visible = false; G.E.scene.add(f); return f; });

  /* ---- triggers ---- */
  G.addTrigger({ key: 'portal2', label: 'Step through to 2026', icon: 'star', can: () => near(W.portal2.x, W.portal2.z, 3.2), fn: () => G.portalJump(0) });
  G.addTrigger({ key: 'courier', labelFn: () => { const c = G.courierNext(); return c ? (c.from === 'bell' ? 'Ring the fort bell' : 'Pick up the ' + c.item) : ''; }, icon: 'star',
    can: () => { if (d.carry || G.carry) return false; const c = G.courierNext(); if (!c) return false; const p = G.cpoint[c.from]; return near(p.x, p.z, 3.2); },
    fn: () => { const c = G.courierNext(); d.carry = c.id; G.letter.visible = true; G.audio.sfx(c.from === 'bell' ? 'ding' : 'collect'); BT.ui.card(c.title, c.start, 'story'); G.updateObjective(); G.saveNow(); } });
  G.addTrigger({ key: 'courier_drop', labelFn: () => { const c = BT.COURIER.find((q) => q.id === d.carry); return c ? 'Deliver the ' + c.item : ''; }, icon: 'star',
    can: () => { const c = d.carry && BT.COURIER.find((q) => q.id === d.carry); if (!c) return false; const p = G.cpoint[c.to]; return near(p.x, p.z, 3.4); },
    fn: () => G.courierDone() });
  G.addTrigger({ key: 'lap', label: 'Start a Speedway lap', icon: 'star', can: () => P.car && !G.mission && dist2(P.car.x, P.car.z, W.speedway.startX - 14, W.speedway.startZ) < 150, fn: () => G.startLap() });
  G.addTrigger({ key: 'papers', label: 'Pick up the newspapers', icon: 'star', can: () => !d.papersOn && !G.mission && near(-316, -292, 3.2), fn: () => { d.papersOn = true; d.mail = {}; G.audio.sfx('collect'); BT.ui.card('Paper route', 'Six houses on Maple Lane have a red flag up on their mailbox. Walk, run or drive close to each one to drop off a paper.', 'info'); G.updateObjective(); } });
  // a stack of papers on a bench at the corner of Maple Lane
  W.group.add((() => { const g = new THREE.Group(); const bench = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.5, 0.6), new THREE.MeshStandardMaterial({ color: 0x8a6a4a, roughness: 0.8 })); bench.position.y = 0.25; g.add(bench); const p = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.35, 0.45), new THREE.MeshStandardMaterial({ color: 0xf4f0e6, roughness: 0.9 })); p.position.y = 0.68; g.add(p); g.position.set(-316, W.terrain(-316, -292), -291); return g; })());
};
BT.Game.prototype.courierNext = function () { const d = this.save.dist; return BT.COURIER.find((c) => !d.courier[c.id]) || null; };
BT.Game.prototype.courierDone = function () {
  const G = this, d = G.save.dist, c = BT.COURIER.find((q) => q.id === d.carry); if (!c) return;
  d.courier[c.id] = Date.now(); d.carry = null; G.letter.visible = false;
  if (c.reward) G.unlock(c.reward);
  const n = Object.keys(d.courier).length;
  BT.ui.card(c.title, c.done + (c.reward ? ' (New wardrobe item!)' : '') + (n === BT.COURIER.length ? ' You finished every courier run between 1776 and 2026!' : ''), 'win', c.real);
  G.audio.sfx('win'); G.updateObjective(); G.saveNow(); BT.bus.emit('hud');
};
/* the time portal: Liberty Green (2026) <-> Old Bonntown square (1776) */
BT.Game.prototype.portalJump = function (to) {
  const G = this, W = G.W, P = G.player, pr = to ? W.portal2 : W.portal;
  if (P.car) return;
  G.audio.sfx('portal');
  BT.ui.fade(() => {
    P.x = pr.x; P.z = pr.z + 4; P.y = W.groundAt(P.x, P.z, 2); P.ry = 0; P.vy = 0; G.cam.yaw = 0;
    G.cam.snap = true; G.dist.jumped = G.time;
    BT.bus.emit('toast', { text: to ? 'Whoosh! You stepped into Old Bonntown, 1776.' : 'Whoosh! Back to Bonntown, 2026.', big: true });
    if (to) G.egg('portal');
    G.saveNow();
  });
};
BT.Game.prototype.startLap = function () {
  const G = this, W = G.W, path = W.speedwayPath, n = path.length - 1;
  // gates a quarter of the way round, halfway, three quarters, then the finish line
  const startI = Math.round(n * ((W.speedway.startX - (W.speedway.cx - W.speedway.L)) / (4 * W.speedway.L + 2 * Math.PI * W.speedway.R)));
  G.lapRoute = [1, 2, 3, 4].map((k) => { const p = path[(startI + Math.round(n * k / 4)) % n]; return [p[0], p[1]]; });
  G.mission = { kind: 'lap', i: 0, t: 0 };
  BT.ui.close(); G.audio.sfx('ding'); BT.bus.emit('toast', { text: 'Speedway lap! Drive through the rings and back to the start line.', big: true });
  G.raceGates.g.visible = true; G.placeLapGate(); G.updateObjective();
};
BT.Game.prototype.placeLapGate = function () { const G = this, p = G.lapRoute[G.mission.i], q = G.lapRoute[(G.mission.i + 1) % 4], gt = G.raceGates; gt.g.position.set(p[0], 3.4, p[1]); gt.g.rotation.y = Math.atan2(q[0] - p[0], q[1] - p[1]); G.waypoint = { x: p[0], z: p[1], label: G.mission.i < 3 ? 'Ring ' + (G.mission.i + 1) + ' of 3' : 'Finish line' }; };
BT.Game.prototype.districtAt = function (x, z) { for (const k in BT.DISTRICTS) { const D = BT.DISTRICTS[k]; if (x > D.x0 && x < D.x1 && z > D.z0 && z < D.z1) return k; } return z > 100 ? 'beach' : 'downtown'; };
BT.Game.prototype.districtObjective = function () {
  const G = this, d = G.save.dist, m = G.mission;
  if (m && m.kind === 'lap') return { o: (m.i < 3 ? 'Speedway lap: ring ' + (m.i + 1) + ' of 3' : 'Speedway lap: back to the start line') + ' (' + m.t.toFixed(0) + 's)' };
  if (d.carry) { const c = BT.COURIER.find((q) => q.id === d.carry), p = c && G.cpoint[c.to]; if (p) return { o: 'Carry the ' + c.item + ' to ' + p.name + (c.to === 'forge' ? ' (through the time portal)' : ''), wp: { x: p.x, z: p.z, label: p.name } }; }
  if (d.papersOn) { const left = G.mailPick.filter((i) => !d.mail[i]).length; const next = G.mailPick.find((i) => !d.mail[i]); const mb = G.W.mailboxes[next]; return { o: 'Paper route: ' + left + ' papers left', wp: mb ? { x: mb.x, z: mb.z, label: 'Mailbox' } : null }; }
  return null;
};
BT.Game.prototype.updateDistricts = function (dt) {
  const G = this, W = G.W, P = G.player, s = G.save, d = s.dist, m = G.mission;
  const px = P.car ? P.car.x : P.x, pz = P.car ? P.car.z : P.z;
  // the second portal hums like the first
  const p2 = W.portal2; p2.ring.rotation.z -= dt * 0.6;
  if (W.forge.coals) W.forge.coals.material.emissiveIntensity = 1.2 + Math.sin(G.time * 5) * 0.25;
  // say where you are when you arrive in a district
  G.dist.whereT -= dt;
  const here = G.districtAt(px, pz);
  if (here !== G.dist.where) {
    G.dist.where = here;
    const D = BT.DISTRICTS[here];
    if (D && G.dist.whereT <= 0) {
      const first = !d.visited[here]; d.visited[here] = Date.now(); G.dist.whereT = 6;
      BT.bus.emit('toast', { text: (first ? 'New place: ' : '') + D.name, big: first, quiet: true });
      if (first && Object.keys(d.visited).length === Object.keys(BT.DISTRICTS).length) G.egg('explorer');
    }
  }
  // courier beam at the next pickup
  const nb = !d.carry && !G.carry ? G.courierNext() : null, bp = nb && G.cpoint[nb.from];
  G.dist.beam.visible = !!bp && !G.inside;
  if (bp) { G.dist.beam.position.set(bp.x, W.terrain(bp.x, bp.z) + 3, bp.z); G.dist.beam.material.opacity = 0.2 + Math.sin(G.time * 2.5) * 0.08; }
  if (d.carry && !P.car) G.letter.visible = true;
  // the Ridge Trail: touch the five posts, then reach the fort
  if (W.trailMarks && !P.car) W.trailMarks.forEach((t, i) => { if (!d.trail[i] && dist2(P.x, P.z, t.x + 5, t.z) < 12) { d.trail[i] = 1; G.audio.sfx('collect'); const n = Object.keys(d.trail).length; BT.bus.emit('toast', { text: 'Trail post ' + n + ' of ' + W.trailMarks.length }); if (n === W.trailMarks.length) { G.unlock('ranch'); BT.ui.card('Ridge Trail climbed!', 'You touched every trail post up Revolution Ridge. (New wardrobe item: ranch hat!)', 'win', 'Real history: the hills around colonial towns were often cleared for farms, and forts were built on high ground so lookouts could see far.'); G.saveNow(); } } });
  // the lookout deck
  if (!P.car && W.lookout && P.y > W.lookout.y - 0.5 && dist2(P.x, P.z, W.lookout.x, W.lookout.z) < 9) G.egg('lookout');
  // harbor treasure
  for (const c of G.chests) {
    if (d.treasure[c.i]) continue;
    c.g.position.y = BT.WORLD.WATER_Y + 0.15 + Math.sin(G.time * 1.4 + c.i) * 0.12; c.g.rotation.y += dt * 0.4;
    if (dist2(px, pz, c.x, c.z) < 7) { d.treasure[c.i] = 1; c.g.visible = false; G.audio.sfx('collect'); const n = Object.keys(d.treasure).length; BT.bus.emit('toast', { text: 'Treasure chest ' + n + ' of ' + G.chests.length, big: n === G.chests.length }); if (n === G.chests.length) { G.unlock('goggles'); BT.ui.card('Harbor treasure found!', 'All five floating chests are yours. Inside the last one: a pair of brass diving goggles. (New wardrobe item!)', 'win'); } G.saveNow(); }
  }
  // paper route
  if (d.papersOn) {
    G.mailFlags.forEach((f, k) => { f.visible = !d.mail[G.mailPick[k]]; });
    for (const i of G.mailPick) { const mb = W.mailboxes[i]; if (!d.mail[i] && dist2(px, pz, mb.x, mb.z) < 20) { d.mail[i] = 1; G.audio.sfx('collect'); const left = G.mailPick.filter((j) => !d.mail[j]).length; if (left) BT.bus.emit('toast', { text: 'Paper delivered! ' + left + ' to go' }); else { d.papersOn = false; d.routes = (d.routes || 0) + 1; G.mailFlags.forEach((q) => { q.visible = false; }); BT.ui.card('Paper route done!', 'Every house on Maple Lane has its paper. Neighbors wave from their porches. (Routes finished: ' + d.routes + ')', 'win'); G.saveNow(); } G.updateObjective(); } }
  } else G.mailFlags.forEach((f) => { f.visible = false; });
  // speedway lap
  if (m && m.kind === 'lap') {
    if (!P.car) { G.endMission('You got out of the car, so the lap stopped. Hop back in to try again.', false); return; }
    m.t += dt; const gt = G.raceGates; gt.ring.rotation.z += dt; gt.arrow.position.y = 7.5 + Math.sin(G.time * 4) * 0.4;
    const p = G.lapRoute[m.i];
    if (dist2(P.car.x, P.car.z, p[0], p[1]) < 64) {
      m.i++; G.audio.sfx('stunt');
      if (m.i >= 4) { const t = m.t, best = d.lap.best; if (!best || t < best) d.lap.best = t; const medal = t < 30 ? 'Gold' : t < 42 ? 'Silver' : 'Bronze'; d.lap.medal = medal; G.endMission('Lap time: ' + t.toFixed(1) + ' seconds, a ' + medal + ' medal' + (best && t >= best ? '. Your best is ' + best.toFixed(1) + ' seconds.' : '. That\'s your best yet!'), true); }
      else G.placeLapGate();
    }
    if (Math.floor(m.t) !== m.shown) { m.shown = Math.floor(m.t); G.updateObjective(); }
  }
};
