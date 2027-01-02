/* ===== BONNTOWN kids around town =====
   The other characters live in Bonntown too. Your two best friends and six more kids wait at their
   favorite spots, each doing their own thing. Talk to them, make friends, and follow your own
   character's little adventure: visit your favorite spot, then find your two best friends. */
BT.shortName = (n) => n.replace(/^(Dr\.|Agent|Captain|Princess|Mayor)\s+/, '').split(' ')[0];
BT.spotPos = function (W, key, i) {
  const LG = W.libertyGreen, PR = BT.WORLD.PIER, J = BT.WORLD.JETTY, T = W.tower;
  const base = {
    green: [LG.cx + 6, LG.cz - 4], hall: [LG.hallDoor.x + 3, LG.hallDoor.z + 2.5], plaza: [W.plaza.cx - 12, W.plaza.cz + 12], motors: [W.motors.slots[0].x - 3, W.motors.slots[0].z + 7],
    lot: [W.homeLot.gate.x + 4, W.homeLot.gate.z + 2], boutique: [W.boutiqueDoor.x + 3.5, W.boutiqueDoor.z + 2.5], cafe: [W.cafe.x + 3, W.cafe.z + 3.5], smoothie: [W.smoothie.x + 4, W.smoothie.z - 1.5],
    lighthouse: [W.lighthouse.x - 3, W.lighthouse.z - 7], pier: [PR.x + 2.5, PR.z0 + 40], tower: [T.x0 - 3, (T.z0 + T.z1) / 2], beach: [W.spawn.x - 30, 128], portal: [W.portal.x + 4, W.portal.z + 3], jetty: [J.x, J.z0 + 30]
  }[key] || [W.spawn.x, W.spawn.z];
  const a = (i || 0) * 2.1; // friends who share a spot stand a little apart
  return { x: base[0] + Math.cos(a) * (i ? 2.2 : 0), z: base[1] + Math.sin(a) * (i ? 2.2 : 0) };
};
BT.Game.prototype.setupKids = function () {
  const G = this, s = G.save;
  s.kids = s.kids || {}; s.lives = s.lives || {};
  G.kids = []; G.kidsFor = null;
  G.placeKids();
  BT.bus.on('araLoaded', (id) => { const k = G.kids.find((q) => q.id === id); if (k) G.buildKid(k); });
  const P = G.player, near = (x, z, r, y) => !P.car && dist2(P.x, P.z, x, z) < r * r && Math.abs(P.y - y) < 2.5;
  G.addTrigger({ key: 'kid', labelFn: () => 'Talk to ' + BT.shortName(BT.charById(G.kidNear.id).name), icon: 'talk', can: () => { G.kidNear = G.kids.find((k) => k.rig && near(k.x, k.z, 2.4, k.y)); return !!G.kidNear; }, fn: () => G.talkKid(G.kidNear.id) });
};
/* who is in town: your two best friends, then six more, a different mix for each character */
BT.Game.prototype.placeKids = function () {
  const G = this, me = G.save.char.preset;
  if (G.kidsFor === me) return; G.kidsFor = me;
  for (const k of G.kids) if (k.rig) { k.rig.root.removeFromParent(); k.rig.dispose(); }
  const life = BT.lifeOf(me), rnd = BT.RNG(me.split('').reduce((a, c) => a * 31 + c.charCodeAt(0), 7) & 0xffff);
  const ids = (life ? life.friends.slice() : []).filter((id) => id !== me);
  const rest = BT.CHARS.map((c) => c.id).filter((id) => id !== me && !ids.includes(id));
  while (ids.length < 8 && rest.length) ids.push(rest.splice(Math.floor(rnd() * rest.length), 1)[0]);
  const used = {};
  G.kids = ids.map((id) => { const L = BT.lifeOf(id), n = (used[L.spot] = (used[L.spot] || 0) + 1) - 1; const p = BT.spotPos(G.W, L.spot, n + (['cafe', 'plaza', 'lighthouse'].includes(L.spot) ? 1 : 0)); return { id, life: L, x: p.x, z: p.z, y: G.W.groundAt(p.x, p.z, 3), ry: rnd() * 6.28, rig: null }; });
  for (const k of G.kids) { G.buildKid(k); BT.araLoad(k.id); }
};
BT.Game.prototype.buildKid = function (k) {
  const G = this, c = BT.charById(k.id);
  if (k.rig) { k.rig.root.removeFromParent(); k.rig.dispose(); }
  k.rig = BT.buildCharacter(Object.assign({}, c.look), { lod: 0.5 });
  k.rig.root.position.set(k.x, k.y, k.z); k.rig.root.rotation.y = k.ry;
  G.E.scene.add(k.rig.root);
};
BT.Game.prototype.updateKids = function (dt) {
  const G = this, P = G.player, cam = G.cam;
  if (G.kidsFor !== G.save.char.preset) G.placeKids();
  for (const k of G.kids) {
    if (!k.rig) continue;
    const md = Math.abs(k.x - cam.x) + Math.abs(k.z - cam.z), far = md > 80 || !!G.inside;
    k.rig.root.visible = !far; if (far) continue;
    const d2 = P.car ? 1e9 : dist2(P.x, P.z, k.x, k.z);
    if (d2 < 30) k.rig.root.rotation.y = dampAng(k.rig.root.rotation.y, Math.atan2(P.x - k.x, P.z - k.z), 5, dt);
    k.t = (k.t || 0) + dt;
    if (md < 40 || k.t > 0.066) { k.rig.anim(k.t, { mode: d2 < 12 ? (k.rig.ara ? 'talk' : 'idle') : (k.rig.ara ? k.life.move : 'idle') }); k.t = 0; }
  }
  // your own adventure: reaching your favorite spot
  const me = G.save.char.preset, life = BT.lifeOf(me), L = G.save.lives[me] || (G.save.lives[me] = { stage: 0, met: [] });
  if (life && L.stage === 0 && !P.car) { const p = BT.spotPos(G.W, life.spot, 0); if (dist2(P.x, P.z, p.x, p.z) < 64) { L.stage = 1; G.audio.sfx('collect'); BT.bus.emit('toast', { text: 'You made it to ' + BT.SPOTS[life.spot] + '! Now find your best friends.' }); G.updateObjective(); G.saveNow(); } }
};
BT.Game.prototype.talkKid = function (id) {
  const G = this, c = BT.charById(id), L = BT.lifeOf(id), k = G.kids.find((q) => q.id === id);
  const h = (G.save.kids[id] = G.save.kids[id] || { hearts: 0, met: false, last: 0, line: 0 });
  if (k && k.rig) k.rig.state.wave = 1.2; G.rig.state.wave = 1.2;
  const first = !h.met; h.met = true;
  const now = Date.now(); if (now - (h.last || 0) > 90000) { h.last = now; h.hearts = Math.min(10, h.hearts + 1 + (G.perk === 'friend' ? 1 : 0)); G.audio.sfx('heart'); }
  // your own adventure: finding your best friends
  const me = G.save.char.preset, mine = BT.lifeOf(me), A = G.save.lives[me] || (G.save.lives[me] = { stage: 0, met: [] });
  let extra = '';
  if (mine && mine.friends.includes(id) && A.stage >= 1 && !A.met.includes(id)) {
    A.met.push(id);
    if (A.met.length >= 2 && A.stage < 2) { A.stage = 2; extra = ' You found both of your best friends!'; setTimeout(() => { G.audio.sfx('win'); BT.ui.card('Best friends!', 'You visited ' + BT.SPOTS[mine.spot] + ' and found ' + mine.friends.map((f) => BT.charById(f).name).join(' and ') + '. Your own adventure is done, and there are 39 other lives to try in the character picker.', 'win'); }, 700); }
    else extra = ' One best friend found, one to go.';
    G.updateObjective(); G.saveNow();
  }
  const opts = [
    { text: 'What do you like to do?', fn: () => L.story },
    { text: 'Where do you hang out?', fn: () => 'You can always find me at ' + BT.SPOTS[L.spot] + '. ' + L.lines[(h.line + 1) % 3] },
    { text: 'Who are your best friends?', fn: () => L.friends.map((f) => BT.charById(f).name).join(' and ') + '. They\'re the best.' }
  ];
  const hello = (first ? 'Hi! I\'m ' + c.name + ', ' + c.role.replace('The ', 'the ') + '. ' : '') + L.lines[h.line % 3] + extra;
  h.line++;
  BT.ui.dialog({ name: c.name, hearts: h.hearts, text: hello, options: opts });
};
/* objective for your own adventure, when nothing else is going on */
BT.Game.prototype.lifeObjective = function () {
  const G = this, me = G.save.char.preset, life = BT.lifeOf(me); if (!life) return null;
  const A = G.save.lives[me] || { stage: 0, met: [] };
  if (A.stage === 0) { const p = BT.spotPos(G.W, life.spot, 0); return { o: 'Visit your favorite spot: ' + BT.SPOTS[life.spot], wp: { x: p.x, z: p.z, label: BT.SPOTS[life.spot] } }; }
  if (A.stage === 1) { const f = life.friends.find((id) => !A.met.includes(id)); const k = G.kids.find((q) => q.id === f); const n = BT.charById(f).name; return { o: 'Find your best friend ' + n, wp: k ? { x: k.x, z: k.z, label: BT.shortName(n) } : null }; }
  return null;
};
