/* ===== BONNTOWN people and animals: townsfolk with daily routines, three friends,
   a dachshund, dolphins and gulls. Nobody gets hurt: people hop out of the way. ===== */

BT.randomLook = function (rnd) {
  return {
    body: rnd.chance(0.5) ? 'f' : 'm', skin: rnd.pick(BT.SKIN), hair: rnd.pick(BT.HAIRS)[0], hairColor: rnd.pick(BT.HAIRC.slice(0, 11)), eyes: rnd.pick(BT.EYEC),
    top: rnd.pick(['tee', 'tee', 'hoodie', 'jacket', 'dress', 'vest', 'suit']), topColor: rnd.pick(BT.PALETTE), topColor2: rnd.pick(BT.PALETTE),
    bottom: rnd.pick(['shorts', 'pants', 'pants', 'skirt']), bottomColor: rnd.pick(BT.PALETTE.slice(10)), shoes: rnd.pick(['#ffffff', '#1e2230', '#8a5a3a', '#e84a4a']),
    hat: rnd.chance(0.3) ? rnd.pick(['cap', 'beanie', 'ranch', 'beret', 'flower', 'headband']) : 'none', hatColor: rnd.pick(BT.PALETTE),
    acc: rnd.chance(0.35) ? rnd.pick(['backpack', 'glasses', 'shades', 'scarf', 'camera', 'necklace']) : 'none', accColor: rnd.pick(BT.PALETTE)
  };
};

BT.FRIENDS = {
  marigold: { name: 'Marigold Vale', where: 'cafe', look: { model: 'f_marigold', skin: BT.SKIN[2], hair: 'pigtails', hairColor: BT.HAIRC[8], eyes: BT.EYEC[3], top: 'dress', topColor: '#ffc83d', topColor2: '#ffffff', bottom: 'skirt', bottomColor: '#ffc83d', shoes: '#ff6fae', hat: 'flower', hatColor: '#ff6fae', acc: 'none', accColor: '#000' },
    hello: ['Hi! The café\'s smoothie machine broke again, so I\'m people-watching instead.', 'You came back! Sit, sit. Tell me everything.', 'Best friend alert! Want to hear a secret about the boardwalk?'],
    ask: { text: 'Could you grab me a Honeydew smoothie from the hut on the boardwalk? Mango, please.', item: 'smoothie', thanks: 'Mango! You remembered! You are officially the best.' },
    topics: [['What\'s fun around here?', 'The Sunset Wheel on the pier at night is magic. And the glass elevator in Honeynewt Tower goes all the way up.'], ['Any gossip?', 'Someone saw a tiny dog on top of Honeynewt Tower. A DOG. On a ROOF. I need answers.'], ['What do you want to be?', 'A marine biologist who also runs a café. On a boat. With a dolphin named Waffles.']] },
  theo: { name: 'Theo Park', where: 'plaza', look: { model: 'f_theo', skin: BT.SKIN[1], hair: 'spiky', hairColor: BT.HAIRC[0], eyes: BT.EYEC[0], top: 'hoodie', topColor: '#2fb6d8', topColor2: '#ffffff', bottom: 'shorts', bottomColor: '#4a4a52', shoes: '#e84a4a', hat: 'cap', hatColor: '#ffd23c', acc: 'none', accColor: '#000' },
    hello: ['Yo! Did you see that last jump? Neither did I. I fell off.', 'Hey hey! Ready to fly?', 'My favorite stunt driver is here!'],
    ask: { text: 'Bet you can\'t score 1,500 points at the Stunt Show. Hit the ramps in any car!', item: 'stunts', thanks: 'NO WAY. That was legendary. I\'m telling everyone.' },
    topics: [['Any tips?', 'Steer while you\'re in the air to spin. More airtime, more points. Turbo before the ramp!'], ['Best car?', 'The Sundance Roadster is fast, but the Dune Darter flies like a frisbee.'], ['Where did you learn?', 'My grandpa built the first ramp here out of an old door. True story. Well, mostly true.']] },
  wren: { name: 'Keeper Wren', where: 'lighthouse', look: { model: 'f_wren', skin: BT.SKIN[5], hair: 'bun', hairColor: BT.HAIRC[9], eyes: BT.EYEC[1], top: 'coat', topColor: '#1d3a6e', topColor2: '#ffffff', bottom: 'pants', bottomColor: '#1e2230', shoes: '#2a1e18', hat: 'captain', hatColor: '#1d3a6e', acc: 'glasses', accColor: '#c8a878' },
    hello: ['Ahoy there, young explorer. The sea is calm today.', 'Back again? Good. I have stories saved up for you.', 'My favorite visitor! Mind the gulls, they steal sandwiches.'],
    ask: { text: 'The town\'s old letters keep turning up in odd places since the timelines tangled. If you find one at the Liberty Meeting Hall, bring it to me.', item: 'letter', thanks: 'A real code letter! Let\'s crack it together.' },
    topics: [['How old is the lighthouse?', 'In our story it was built the same week the clocks went funny, so it is either 250 years old or brand new. Nobody can agree.'], ['Real history?', 'True fact: lighthouses used whale oil lamps long ago, then kerosene, and today most use electric lights.'], ['Seen anything strange?', 'Dolphins. They jump off the end of the pier at sunset. Bring a friend and watch.']] }
};

BT.People = function (world, engine, count) {
  const P = this; P.W = world; P.E = engine; P.list = []; P.friends = {};
  const rnd = BT.RNG(1999);
  // sidewalk loops around blocks
  P.loops = world.blocks.map((b) => { const o = 2.4; return [[b.x0 - o, b.z0 - o], [b.x1 + o, b.z0 - o], [b.x1 + o, b.z1 + o], [b.x0 - o, b.z1 + o]]; });
  // boardwalk stroll
  P.loops.push([[-150, world.boardwalk.z0 + 3], [170, world.boardwalk.z0 + 3], [170, world.boardwalk.z0 + 7], [-150, world.boardwalk.z0 + 7]]);
  const mat = BT.mats.vc;
  for (let i = 0; i < count; i++) {
    const loop = i % 3 === 0 ? P.loops[P.loops.length - 1] : rnd.pick(P.loops);
    const lk = BT.randomLook(rnd); const town = BT.TOWN_IDS.filter((id) => BT.ARA.cache[id]); if (town.length) lk.model = town[i % town.length];
    const rig = BT.buildCharacter(lk, { lod: 0.5, material: mat });
    const sc = rig.ara ? rnd.range(0.94, 1.04) : rnd.range(0.95, 1.18); rig.root.scale.setScalar(sc);
    engine.scene.add(rig.root);
    const p = { rig, loop, seg: rnd.int(0, 3), t: rnd(), dir: rnd.chance(0.5) ? 1 : -1, speed: rnd.range(1.1, 1.6), x: 0, z: 0, y: 0.16, ry: 0, hop: 0, hopV: 0, pause: 0, waveCD: 0 };
    P.list.push(p);
    P.place(p, 0);
  }
  // friends in their places
  const spot = { cafe: [world.cafe.x - 0.95, world.cafe.z, -Math.PI / 2, 'sit'], plaza: [world.plaza.cx + 18, world.plaza.cz + 18, -Math.PI * 0.75, 'idle'], lighthouse: [world.lighthouse.x + 2.5, world.lighthouse.z - 4.2, Math.PI, 'idle'] };
  for (const id in BT.FRIENDS) {
    const f = BT.FRIENDS[id], s = spot[f.where];
    const rig = BT.buildCharacter(f.look);
    engine.scene.add(rig.root);
    const y = world.groundAt(s[0], s[1], 5);
    rig.root.position.set(s[0], y + (s[3] === 'sit' ? -0.05 : 0), s[1]); rig.root.rotation.y = s[2];
    P.friends[id] = { id, def: f, rig, x: s[0], z: s[1], y, ry: s[2], mode: s[3] };
  }
  // the rooftop dachshund (an easter egg)
  P.dog = BT.buildDog('#a0522d');
  const T = world.tower; P.dog.root.position.set(T.x0 + 4, T.H + 0.56, T.z0 + 4); P.dog.root.rotation.y = 0.8; engine.scene.add(P.dog.root);
  // dolphins and gulls
  P.dolphins = [0, 1, 2].map((i) => { const d = BT.buildDolphin(); engine.scene.add(d); return { m: d, t: i * 2.3, x: BT.WORLD.PIER.x + 20 + i * 6, z: BT.WORLD.PIER.z1 + 30 }; });
  P.gulls = [];
  const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute([-0.7, 0.15, 0, 0, 0, 0.1, 0, 0, -0.1, 0.7, 0.15, 0, 0, 0, 0.1, 0, 0, -0.1], 3)); gg.computeVertexNormals();
  const gm = new THREE.MeshBasicMaterial({ color: 0xf4f4f4, side: THREE.DoubleSide });
  for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(gg, gm); engine.scene.add(m); P.gulls.push({ m, cx: rnd.range(-150, 170), cz: rnd.range(115, 200), r: rnd.range(8, 22), h: rnd.range(9, 18), a: rnd() * 6.28, s: rnd.range(0.3, 0.6) }); }
};
BT.People.prototype.place = function (p, dt) {
  const L = p.loop, a = L[p.seg], b = L[(p.seg + 1) % 4];
  p.x = lerp(a[0], b[0], p.t); p.z = lerp(a[1], b[1], p.t);
  const fx = b[0] - a[0], fz = b[1] - a[1];
  const ry = Math.atan2(fx * p.dir, fz * p.dir);
  p.ry = dt ? dampAng(p.ry, ry, 6, dt) : ry;
};
BT.People.prototype.update = function (dt, player, playerCar, cam, hours) {
  const night = hours < 6.5 || hours > 20;
  for (const p of this.list) {
    const md = Math.abs(p.x - cam.x) + Math.abs(p.z - cam.z), far = md > (p.rig.ara ? 80 : 130);
    p.rig.root.visible = !far;
    // walk the loop
    if (p.pause > 0) p.pause -= dt;
    else {
      const L = p.loop, a = L[p.seg], b = L[(p.seg + 1) % 4];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      p.t += (p.dir * p.speed * (night ? 0.8 : 1) * dt) / len;
      if (p.t > 1) { p.t = 0; p.seg = (p.seg + 1) % 4; if (Math.random() < 0.15) p.pause = 1 + Math.random() * 3; }
      if (p.t < 0) { p.t = 1; p.seg = (p.seg + 3) % 4; }
    }
    this.place(p, dt);
    // hop out of the way of cars, wave at the player
    if (playerCar && Math.abs(playerCar.speed) > 3) {
      const dx = p.x - playerCar.x, dz = p.z - playerCar.z;
      if (dx * dx + dz * dz < 16 && p.hop <= 0) { p.hop = 0.01; p.hopV = 5; p.dodgeX = dx; p.dodgeZ = dz; p.rig.setExpr('surprised', 1.2); BT.bus.emit('sfx', { name: 'whoa', x: p.x, z: p.z }); }
    }
    if (p.hop > 0) { p.hopV -= 16 * dt; p.hop += p.hopV * dt; const l = Math.hypot(p.dodgeX, p.dodgeZ) || 1; p.x += (p.dodgeX / l) * 3 * dt; p.z += (p.dodgeZ / l) * 3 * dt; if (p.hop <= 0) p.hop = 0; }
    if (player && !far) {
      const d2 = dist2(p.x, p.z, player.x, player.z);
      p.waveCD -= dt;
      if (d2 < 9 && p.waveCD <= 0 && p.pause <= 0) { p.pause = 1.6; p.waveCD = 20; p.rig.state.wave = 1.4; p.rig.setExpr('happy', 1.6); p.ry = Math.atan2(player.x - p.x, player.z - p.z); }
    }
    p.y = this.W.groundAt(p.x, p.z, 1);
    p.rig.root.position.set(p.x, p.y + p.hop, p.z);
    p.rig.root.rotation.y = p.ry;
    p.animT = (p.animT || 0) + dt; // people further off move their arms and legs less often
    if (!far && (md < 40 || p.animT > 0.066)) { p.rig.anim(p.animT, { speed: p.pause > 0 ? 0 : p.speed, mode: p.hop > 0 ? 'jump' : p.pause > 0 ? 'idle' : 'walk', vy: p.hopV }); p.animT = 0; }
  }
  for (const id in this.friends) {
    const f = this.friends[id];
    if (Math.abs(f.x - cam.x) + Math.abs(f.z - cam.z) > 140) continue;
    if (player && f.mode !== 'sit') { const d2 = dist2(f.x, f.z, player.x, player.z); if (d2 < 36) f.rig.root.rotation.y = dampAng(f.rig.root.rotation.y, Math.atan2(player.x - f.x, player.z - f.z), 5, dt); }
    f.rig.anim(dt, { speed: 0, mode: f.dance > 0 ? 'dance' : f.mode });
    if (f.dance > 0) f.dance -= dt;
  }
  // dog wags; dolphins leap; gulls circle
  const d = this.dog; d.tail.rotation.y = Math.sin(performance.now() / 90) * 0.6; d.head.rotation.z = Math.sin(performance.now() / 700) * 0.15;
  for (const dl of this.dolphins) {
    dl.t += dt; const c = (dl.t % 6) / 1.4; const m = dl.m;
    if (c < 1) { m.visible = true; m.position.set(dl.x + c * 7, BT.WORLD.WATER_Y + Math.sin(c * Math.PI) * 3, dl.z); m.rotation.set(0, Math.PI / 2, -(c - 0.5) * 2.4); }
    else { m.visible = false; if (c > 3.5 && !dl.moved) { dl.moved = true; dl.x = BT.WORLD.PIER.x + 10 + Math.random() * 30; dl.z = BT.WORLD.PIER.z1 + 15 + Math.random() * 35; } }
    if (c < 1) dl.moved = false;
  }
  for (const g of this.gulls) { g.a += g.s * dt; g.m.position.set(g.cx + Math.cos(g.a) * g.r, g.h + Math.sin(g.a * 3) * 0.5, g.cz + Math.sin(g.a) * g.r); g.m.rotation.set(0, -g.a, Math.sin(performance.now() / 160 + g.cx) * 0.4); }
};

BT.buildDog = function (color) {
  const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color, roughness: 0.7 }); const dark = new THREE.MeshStandardMaterial({ color: 0x2a1a12, roughness: 0.6 });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.6, 4, 10), m); body.rotation.x = Math.PI / 2; body.position.y = 0.3; g.add(body);
  for (const [x, z] of [[0.1, 0.25], [-0.1, 0.25], [0.1, -0.25], [-0.1, -0.25]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.18, 6), m); l.position.set(x, 0.1, z); g.add(l); }
  const head = new THREE.Group(); head.position.set(0, 0.42, 0.45); g.add(head);
  const hm = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), m); head.add(hm);
  const snout = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.12, 4, 8), m); snout.rotation.x = Math.PI / 2; snout.position.set(0, -0.03, 0.16); head.add(snout);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), dark); nose.position.set(0, -0.02, 0.27); head.add(nose);
  for (const s of [-1, 1]) { const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.14, 4, 8), dark); ear.position.set(s * 0.12, -0.05, 0); ear.rotation.z = s * 0.3; head.add(ear); const eye = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), dark); eye.position.set(s * 0.06, 0.04, 0.12); head.add(eye); }
  const tail = new THREE.Group(); tail.position.set(0, 0.36, -0.42); g.add(tail); const tm = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.035, 0.22, 6), m); tm.rotation.x = -0.9; tm.position.set(0, 0.06, -0.08); tail.add(tm);
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return { root: g, head, tail };
};
BT.buildDolphin = function () {
  const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: 0x8ab4d8, roughness: 0.3, metalness: 0.1 });
  const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.35, 1.6, 4, 12), m); b.rotation.x = Math.PI / 2; g.add(b);
  const fin = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.5, 4), m); fin.position.set(0, 0.4, 0); fin.rotation.x = -0.4; g.add(fin);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.06, 0.3), m); tail.position.set(0, 0, -1.2); g.add(tail);
  const nose = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.3, 4, 8), m); nose.rotation.x = Math.PI / 2; nose.position.z = 1.2; g.add(nose);
  g.visible = false; return g;
};
