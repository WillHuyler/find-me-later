/* ===== BONNTOWN gameplay: the player, camera, day and night, weather, honeycombs,
   friends, missions, the glass elevator, the boutique interior and the easter eggs. ===== */

BT.HONEY_SPOTS = null; // filled from the world layout

BT.Game = function (E, W, save, input, audio, radio) {
  const G = this;
  Object.assign(G, { E, W, save, input, audio, radio });
  G.cars = []; G.mission = null; G.carry = null; G.inside = null; G.time = 0;
  G.hours = 10; G.weather = 'clear'; G.weatherT = 120; G.rain = 0;
  G.stats = { distance: 0, jumps: 0 };
  const rnd = BT.RNG(8);

  /* ---------- player ---------- */
  const def = BT.charById(save.char.preset);
  G.look = save.char.look ? Object.assign({}, def.look, save.char.look) : Object.assign({}, def.look);
  G.perk = def.perk;
  const P = (G.player = { x: W.spawn.x, y: 0.16, z: W.spawn.z, vy: 0, ry: W.spawn.ry, speed: 0, vx: 0, vz: 0, grounded: true, swim: false, umbrella: false, car: null, stepT: 0, airY: 0 });
  if (save.pos && isFinite(save.pos.x) && isFinite(save.pos.z) && !save.pos.inside) { P.x = save.pos.x; P.z = save.pos.z; P.y = W.groundAt(P.x, P.z, (save.pos.y || 0) + 1); P.ry = save.pos.ry || 0; }
  G.rig = BT.buildCharacter(G.look);
  E.scene.add(G.rig.root);
  // props sit in the hands (old cartoon rigs have no hand joint, so they hang from the arm)
  const hand = (r, sd) => r['hand' + sd] || r['arm' + sd];
  G.umbrella = BT.buildUmbrella(); G.cup = BT.buildCup(); G.letter = BT.buildLetter();
  G.attachProps = function () { const r = G.rig, h = !!r.handL; hand(r, 'R').add(G.umbrella); hand(r, 'L').add(G.cup); hand(r, 'L').add(G.letter); G.umbrella.position.y = h ? -0.06 : -0.48; G.cup.position.set(0, h ? -0.07 : -0.55, h ? 0.04 : 0.06); G.letter.position.set(0, h ? -0.08 : -0.56, h ? 0.04 : 0.06); };
  G.attachProps(); G.umbrella.visible = false; G.cup.visible = false; G.letter.visible = false;

  G.rebuildCharacter = function () {
    const parent = G.rig.root.parent, pos = G.rig.root.position.clone(), rot = G.rig.root.rotation.y;
    G.umbrella.removeFromParent(); G.cup.removeFromParent(); G.letter.removeFromParent();
    parent.remove(G.rig.root); G.rig.dispose();
    G.rig = BT.buildCharacter(G.look);
    G.attachProps();
    parent.add(G.rig.root); G.rig.root.position.copy(pos); G.rig.root.rotation.y = rot;
    if (P.car) G.seatInCar(P.car);
    G.rig.setExpr('happy', 1.5);
  };

  /* ---------- camera ---------- */
  G.cam = { yaw: P.ry, pitch: 0.32, dist: 5.4, x: P.x, y: P.y + 3, z: P.z - 5, idle: 0, shake: 0, fovKick: 0 };

  /* ---------- parked cars you can drive ---------- */
  const startCar = new BT.Car(W, 'scout', '#ff8a2a', W.spawn.x + 3, W.boardwalk.z0 + 4, Math.PI / 2, { id: 'starter' });
  G.cars.push(startCar);
  const mo = W.motors;
  ['scout', 'ridgeback', 'aurelia', 'summit', 'sundance', 'buggy'].forEach((k, i) => { const s = mo.slots[i]; const col = (save.carColorPicks && save.carColorPicks[k]) || BT.CARS[k].colors[0]; G.cars.push(new BT.Car(W, k, col, s.x, s.z, s.ry, { id: 'motors_' + k })); });
  G.cars.push(new BT.Car(W, 'buggy', '#7ad04a', -60, 120, -Math.PI / 2, { id: 'beachbuggy' }));
  G.cars.push(new BT.Car(W, 'cart', '#ffffff', BT.WORLD.PIER.x - 9, W.boardwalk.z0 + 5, 0, { id: 'cart' }));
  G.cars.push(new BT.Car(W, 'ridgeback', '#ff8a3d', W.plaza.cx - 18, W.plaza.cz + 18, 0, { id: 'plazaridge' }));
  G.cars.push(new BT.Car(W, 'sundance', '#2fb6d8', -60, -67.5, Math.PI / 2, { id: 'towersun' }));
  G.traffic = new BT.Traffic(W, E.q.cars);
  G.people = new BT.People(W, E, BT.ARA.ready ? Math.min(E.q.npc, 8) : E.q.npc); // fewer townspeople when they are the detailed ones: eight kids live around town too
  G.allCars = () => G.cars.concat(G.traffic.cars);

  /* ---------- honeycombs ---------- */
  G.buildHoney();
  G.home = new BT.Home(G);

  /* ---------- rain and clouds ---------- */
  { const n = 700, pos = new Float32Array(n * 6); for (let i = 0; i < n; i++) { const x = (Math.random() - 0.5) * 60, y = Math.random() * 30, z = (Math.random() - 0.5) * 60; pos.set([x, y, z, x + 0.05, y - 0.7, z], i * 6); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    G.rainMesh = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xcfe8ff, transparent: true, opacity: 0.0 })); G.rainMesh.frustumCulled = false; E.scene.add(G.rainMesh); }
  G.clouds = BT.buildClouds(E.scene);

  /* ---------- interactions ---------- */
  G.triggers = [];
  G.addTrigger = (t) => { G.triggers.push(t); return t; };
  G.setupTriggers();

  /* ---------- missions ---------- */
  G.raceGates = BT.buildRaceGates(E.scene);
  G.setupMissions();
  G.setupLiberty();
  G.setupKids();
  G.setupDistricts();
  G.setupActivities();

  /* ---------- boutique interior (built away from town, shown when you walk in) ---------- */
  G.interior = BT.buildBoutique(E.scene);
  // real Poly Haven textures and models, loaded in the background; each part keeps its drawn look if a file fails
  G.applyPolyHaven();

  if (save.inCar && save.inCar.id) { const c = G.cars.find((q) => q.id === save.inCar.id); if (c && save.pos) { c.x = save.pos.x; c.z = save.pos.z; c.ry = save.pos.ry || 0; c.y = W.groundAt(c.x, c.z, 3); c.update(0, null); G.enterCar(c, true); } }
  if (save.pos && save.pos.inside) { /* always come back outside the boutique door */ P.x = W.boutiqueDoor.x; P.z = W.boutiqueDoor.z + 2; P.ry = 0; }
  G.updateObjective();
};

/* ---------- small props carried by the player ---------- */
BT.buildUmbrella = function () { const g = new THREE.Group(); const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.1, 6), new THREE.MeshStandardMaterial({ color: 0xffffff })); pole.position.y = -0.1; g.add(pole); const top = new THREE.Mesh(new THREE.ConeGeometry(0.9, 0.4, 8, 1, true), new THREE.MeshStandardMaterial({ color: 0xff6fae, side: THREE.DoubleSide, roughness: 0.6 })); top.position.y = -0.7; top.rotation.x = Math.PI; g.add(top); const st = new THREE.Mesh(new THREE.ConeGeometry(0.91, 0.41, 8, 1, true), new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.DoubleSide, wireframe: true })); st.position.y = -0.7; st.rotation.x = Math.PI; g.add(st); g.position.y = -0.48; return g; };
BT.buildCup = function () { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.045, 0.16, 10), new THREE.MeshStandardMaterial({ color: 0xffb347, roughness: 0.4 })); g.add(c); const l = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.02, 10), new THREE.MeshStandardMaterial({ color: 0xffffff })); l.position.y = 0.09; g.add(l); const s = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.16, 5), new THREE.MeshStandardMaterial({ color: 0x7ad04a })); s.position.set(0.02, 0.16, 0); s.rotation.z = 0.2; g.add(s); g.position.set(0, -0.55, 0.06); return g; };
BT.buildLetter = function () { const g = new THREE.Group(); const p = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.11, 0.01), new THREE.MeshStandardMaterial({ color: 0xf4e8c8, roughness: 0.9 })); g.add(p); const s = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.012, 10), new THREE.MeshStandardMaterial({ color: 0xb8202a })); s.rotation.x = Math.PI / 2; s.position.z = 0.01; g.add(s); g.position.set(0, -0.56, 0.06); return g; };
BT.moveClouds = function (G, dt) { const R = G.E.q.far * 0.8; for (const cl of G.clouds) { cl.userData.ox += dt * 2; if (cl.userData.ox > R) cl.userData.ox = -R; cl.position.set(G.cam.x + cl.userData.ox, cl.userData.oy, G.cam.z + cl.userData.oz); cl.material.opacity = 0.85 * (1 - Math.abs(cl.userData.ox) / R * 0.6); } };
BT.buildClouds = function (scene) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  for (let i = 0; i < 14; i++) { const x = 30 + Math.random() * 68, y = 50 + Math.random() * 30, r = 18 + Math.random() * 22; const gr = g.createRadialGradient(x, y, 1, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const list = [];
  for (let i = 0; i < 14; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, opacity: 0.85, fog: false, depthWrite: false })); s.scale.set(120 + Math.random() * 80, 50 + Math.random() * 25, 1); s.userData = { ox: (Math.random() - 0.5) * 500, oy: 90 + Math.random() * 50, oz: (Math.random() - 0.5) * 500 }; s.position.set(s.userData.ox, s.userData.oy, s.userData.oz); scene.add(s); list.push(s); }
  return list;
};
BT.buildRaceGates = function (scene) {
  const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: 0xffd23c, emissive: 0xffa000, emissiveIntensity: 1, transparent: true, opacity: 0.85 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(5, 0.35, 8, 40), m); g.add(ring);
  const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.8, 1.6, 4), m); arrow.position.y = 7.5; arrow.rotation.x = Math.PI; g.add(arrow);
  g.visible = false; scene.add(g); return { g, ring, arrow };
};
BT.buildBoutique = function (scene) {
  const g = new THREE.Group(); g.position.set(2000, 0, 0); g.visible = false; g.name = 'boutique';
  const floor = new THREE.Mesh(new THREE.BoxGeometry(18, 0.2, 14), new THREE.MeshStandardMaterial({ color: 0xf7e9f0, roughness: 0.3, metalness: 0.05 })); floor.position.y = -0.1; floor.receiveShadow = true; g.add(floor);
  const wallM = new THREE.MeshStandardMaterial({ color: 0xffd6e8, roughness: 0.8, side: THREE.DoubleSide });
  const walls = []; for (const [x, z, w, d] of [[0, -7, 18, 0.2], [0, 7, 18, 0.2], [-9, 0, 0.2, 14], [9, 0, 0.2, 14]]) { const wl = new THREE.Mesh(new THREE.BoxGeometry(w, 5, d), wallM); wl.position.set(x, 2.5, z); g.add(wl); walls.push(wl); }
  const ceil = new THREE.Mesh(new THREE.BoxGeometry(18, 0.2, 14), new THREE.MeshStandardMaterial({ color: 0xffffff })); ceil.position.y = 5; g.add(ceil);
  // racks of clothes in rainbow colours
  const cols = BT.PALETTE.slice(0, 10);
  for (let r = 0; r < 3; r++) { const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 4, 6), new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.8, roughness: 0.2 })); rail.rotation.z = Math.PI / 2; rail.position.set(-4 + r * 4, 1.8, -4); g.add(rail); for (let i = 0; i < 8; i++) { const cl = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.9, 0.06), new THREE.MeshStandardMaterial({ color: cols[(r * 3 + i) % cols.length], roughness: 0.8 })); cl.position.set(-5.7 + r * 4 + i * 0.48, 1.3, -4); cl.rotation.y = Math.PI / 2; g.add(cl); } }
  // mirror, changing booth, counter, lights
  const mirror = new THREE.Mesh(new THREE.BoxGeometry(2, 3, 0.08), new THREE.MeshStandardMaterial({ color: 0xdfeef8, roughness: 0.02, metalness: 1 })); mirror.position.set(6.5, 2, -6.85); g.add(mirror);
  const frame = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.08, 6, 30), new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.8, roughness: 0.2 })); frame.scale.set(0.95, 1.35, 1); frame.position.set(6.5, 2, -6.8); g.add(frame);
  const booth = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 3, 16, 1, true, 0, Math.PI * 1.4), new THREE.MeshStandardMaterial({ color: 0xc04ad8, side: THREE.DoubleSide, roughness: 0.9 })); booth.position.set(6.5, 1.5, 3.5); g.add(booth);
  const counter = new THREE.Mesh(new THREE.BoxGeometry(3, 1.1, 1), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 })); counter.position.set(-6, 0.55, 3); g.add(counter);
  const rug = new THREE.Mesh(new THREE.CircleGeometry(2.4, 32).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xff9ac8, roughness: 1 })); rug.position.set(0, 0.01, 0); g.add(rug);
  for (let i = 0; i < 3; i++) { const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 10), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff2d8, emissiveIntensity: 1.5 })); lamp.position.set(-5 + i * 5, 4.4, 0); g.add(lamp); }
  const light = new THREE.PointLight(0xfff0f6, 40, 22, 1.6); light.position.set(0, 4, 0); g.add(light);
  // mannequins wearing outfits from the wardrobe
  const mq = BT.buildCharacter(Object.assign({}, BT.CHARS[1].look)); mq.root.position.set(-6.5, 0, -1); mq.root.rotation.y = 0.6; g.add(mq.root);
  const mq2 = BT.buildCharacter(Object.assign({}, BT.CHARS[29].look)); mq2.root.position.set(-6.5, 0, -4.8); mq2.root.rotation.y = 0.8; g.add(mq2.root);
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  scene.add(g);
  const doorSign = new THREE.Mesh(new THREE.BoxGeometry(2, 3, 0.1), new THREE.MeshStandardMaterial({ color: 0xff6fae, emissive: 0xff6fae, emissiveIntensity: 0.3 })); doorSign.position.set(0, 1.5, 6.9); g.add(doorSign);
  return { g, x: 2000, z: 0, bx: 9, bz: 7, ceil: 5, solids: [[-9, 9, -7.2, -6.8], [-9, 9, 6.8, 7.2], [-9.2, -8.8, -7, 7], [8.8, 9.2, -7, 7], [-7.5, -4.5, 2.5, 3.5], [5.3, 7.7, 2.3, 4.7], [-6, 6, -4.2, -3.8]], mannequins: [mq, mq2], parts: { floor, walls, counter } };
};

/* ---------- honeycombs ---------- */
BT.Game.prototype.buildHoney = function () {
  const G = this, W = G.W, S = BT.WORLD;
  const T = W.tower, pl = W.plaza, lg = W.libertyGreen, P = S.PIER, J = S.JETTY;
  const spots = [
    [W.spawn.x - 6, 0.16, W.spawn.z + 1], [W.spawn.x - 2, 0.35, W.boardwalk.z0 + 5], [W.spawn.x + 4, 0.35, W.boardwalk.z0 + 5], // a trail to start with
    [T.x0 + 3, T.H + 0.6, T.z1 - 3], [(T.x0 + T.x1) / 2, T.H + 0.9, (T.z0 + T.z1) / 2], // tower roof
    [pl.b.x1 - 6, 3.2, pl.b.z0 + 6], [pl.cx, 6.5, pl.cz - 25], [pl.cx - 24, 5.5, pl.cz], [pl.cx + 24, 5.5, pl.cz], // ledge and air
    [P.x, P.y, P.z1 + 30], [P.x + 12, P.y, P.z1 + 10], [P.x, -0.2, P.z0 + 30], // pier end and beneath
    [J.x, 0.95, J.z1 - 6], [J.x + 4, 1, J.z1 + 4], // jetty and lighthouse
    [lg.cx, 0.7, lg.cz - 18], [lg.cx + 14, 0.22, lg.cz + 14], [lg.cx - 18, 0.22, lg.cz + 18], // Liberty Green
    [-70, 7, 128], [-120, 0.2, 128], [160, 0.1, 126], [10, -0.6, 165], [-40, 5.2, 132], // beach, the launch ramp, a swim
    [W.motors.b.x0 + 4, 0.2, W.motors.b.z1 - 3], [S.X[1] + 4, 0.16, S.Z[0] + 12], [S.X[4] - 4, 0.16, S.Z[3] - 20], // town
    [S.X[0] + 7, 0.16, S.Z[2] + 30], [S.X[3] + 12, 0.16, S.Z[3] + 7], [S.X[2] - 7, 0.16, S.Z[1] + 34], [S.X[5] - 7, 0.16, S.Z[2] - 30], [W.cafe.x + 6, 0.16, W.cafe.z + 2]
  ];
  const geo = new THREE.CylinderGeometry(0.42, 0.42, 0.18, 6); geo.rotateX(Math.PI / 2);
  const mat = new THREE.MeshStandardMaterial({ color: 0xffc21a, emissive: 0xff9a00, emissiveIntensity: 0.55, roughness: 0.25, metalness: 0.6 });
  const inner = new THREE.MeshStandardMaterial({ color: 0xfff1a8, emissive: 0xffd23c, emissiveIntensity: 0.4 });
  G.honey = spots.map((s, i) => {
    const id = 'h' + i;
    const g = new THREE.Group(); const m = new THREE.Mesh(geo, mat); m.castShadow = true; g.add(m);
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.2, 6).rotateX(Math.PI / 2), inner); g.add(c);
    const glow = new THREE.Sprite(BT.mats.glow); glow.scale.set(2.2, 2.2, 1); g.add(glow);
    const y = s[1] + 1.1; g.position.set(s[0], y, s[2]); G.E.scene.add(g);
    const got = !!G.save.honeycombs[id]; g.visible = !got;
    return { id, x: s[0], y, z: s[2], g, got, ph: i };
  });
};

/* ---------- interactions: talk, doors, elevator, smoothies, paint, portal, dog ---------- */
BT.Game.prototype.setupTriggers = function () {
  const G = this, W = G.W, P = G.player;
  const near = (x, z, r, y) => (P.car ? false : dist2(P.x, P.z, x, z) < r * r && (y === undefined || Math.abs(P.y - y) < 2.5));
  for (const id in G.people.friends) {
    const f = G.people.friends[id];
    G.addTrigger({ key: 'talk_' + id, label: 'Talk to ' + f.def.name.split(' ')[0], icon: 'talk', can: () => near(f.x, f.z, 2.6, f.y), fn: () => G.talk(id) });
  }
  G.addTrigger({ key: 'build', label: 'Build and decorate', icon: 'star', can: () => !P.car && !G.building && G.home.inLot(P.x, P.z, 0) && !G.mission, fn: () => G.startBuild() });
  G.addTrigger({ key: 'boutique', label: 'Enter the boutique', icon: 'door', can: () => !G.inside && near(W.boutiqueDoor.x, W.boutiqueDoor.z, 2.2), fn: () => G.enterBoutique() });
  G.addTrigger({ key: 'boutique_out', label: 'Leave the boutique', icon: 'door', can: () => G.inside === 'boutique' && dist2(P.x, P.z, G.interior.x, G.interior.z + 6) < 4, fn: () => G.leaveBoutique() });
  G.addTrigger({ key: 'wardrobe', label: 'Try on outfits', icon: 'shirt', can: () => G.inside === 'boutique' && dist2(P.x, P.z, G.interior.x + 6.5, G.interior.z + 3.5) < 6, fn: () => BT.ui.open('wardrobe') });
  G.addTrigger({ key: 'mirror', label: 'Look in the mirror', icon: 'star', can: () => G.inside === 'boutique' && dist2(P.x, P.z, G.interior.x + 6.5, G.interior.z - 5.5) < 5, fn: () => { G.rig.setExpr('happy', 2); G.cam.yaw = Math.PI; BT.bus.emit('toast', { text: 'Looking fabulous!' }); G.audio.sfx('heart'); } });
  const el = W.elevator;
  G.addTrigger({ key: 'elev', label: 'Ride the glass elevator', icon: 'up', can: () => !P.car && el.contains(P.x, P.z) && !el.moving && Math.abs(P.y - el.y) < 0.4, labelFn: () => (el.y > 10 ? 'Ride down' : 'Ride the glass elevator'), fn: () => { el.target = el.y > 10 ? el.low : el.high; el.moving = true; G.audio.sfx('ding'); } });
  G.addTrigger({ key: 'elev_call', label: 'Call the elevator', icon: 'up', can: () => !P.car && !el.moving && !el.contains(P.x, P.z) && dist2(P.x, P.z, el.x - 2.5, el.z) < 9 && Math.abs(P.y - (el.y > 10 ? el.low : el.high)) < 1.5 && Math.abs(el.y - P.y) > 2, fn: () => { el.target = P.y > 10 ? el.high : el.low; el.moving = true; G.audio.sfx('ding'); } });
  G.addTrigger({ key: 'smoothie', label: 'Order a mango smoothie', icon: 'cup', can: () => near(W.smoothie.x, W.smoothie.z, 2.6) && !G.carry, fn: () => { G.carry = 'smoothie'; G.cup.visible = true; G.audio.sfx('collect'); BT.bus.emit('toast', { text: 'One mango Honeydew smoothie, coming up!' }); G.updateObjective(); } });
  G.addTrigger({ key: 'portal', label: 'Step through to 1776', icon: 'star', can: () => near(W.portal.x, W.portal.z, 3.2), fn: () => G.portalJump(1) });
  G.addTrigger({ key: 'dog', label: 'Pet the dachshund', icon: 'heart', can: () => { const d = G.people.dog.root.position; return near(d.x, d.z, 2, d.y); }, fn: () => { G.audio.sfx('woof'); G.egg('biscuit'); G.rig.setExpr('happy', 2); BT.bus.emit('toast', { text: 'This is Biscuit. Biscuit took the elevator by himself. Good boy!' }); } });
  // paint shop at Bonntown Motors: change the colour of any showroom car
  G.addTrigger({ key: 'paint', label: 'Pick a paint color', icon: 'paint', can: () => !P.car && dist2(P.x, P.z, (W.motors.b.x0 + W.motors.b.x1) / 2, W.motors.b.z0 + 20) < 16, fn: () => BT.ui.open('motors') });
  // race and stunt starts
  G.addTrigger({ key: 'race', label: 'Start the Downtown Dash', icon: 'flag', can: () => P.car && !G.mission && dist2(P.car.x, P.car.z, (W.motors.b.x0 + W.motors.b.x1) / 2, W.motors.b.z1 - 6) < 625, fn: () => G.startRace() });
  G.addTrigger({ key: 'stunt', label: 'Start the Stunt Show', icon: 'star', can: () => P.car && !G.mission && dist2(P.car.x, P.car.z, W.plaza.cx, W.plaza.cz) < 400, fn: () => G.startStunts() });
  G.addTrigger({ key: 'hall', label: 'Search the Meeting Hall door', icon: 'search', can: () => near(W.libertyGreen.hallDoor.x, W.libertyGreen.hallDoor.z, 3) && !G.save.missions.letter, fn: () => G.findLetter() });
};

BT.Game.prototype.talk = function (id) {
  const G = this, f = G.people.friends[id], def = f.def, fr = (G.save.friends[id] = G.save.friends[id] || { hearts: 0, met: false, last: 0, ask: 'none' });
  G.rig.state.wave = 1.2; f.rig.state.wave = 1.2; f.rig.setExpr('happy', 2);
  const opts = [];
  // deliveries first
  if (id === 'marigold' && G.carry === 'smoothie' && fr.ask === 'open') opts.push({ text: 'Here\'s your smoothie!', fn: () => { G.carry = null; G.cup.visible = false; fr.ask = 'done'; G.addHearts(id, 3); f.dance = 4; G.audio.sfx('win'); G.save.missions.smoothie = true; G.unlock('flower'); return def.ask.thanks + ' (New wardrobe item: Flower clip)'; } });
  if (id === 'wren' && G.carry === 'letter' && fr.ask !== 'done') opts.push({ text: 'I found a sealed letter!', fn: () => { BT.ui.close(); setTimeout(() => G.cipher(), 50); return null; } });
  if (id === 'theo' && fr.ask === 'open' && (G.save.stunts.best || 0) >= 1500) opts.push({ text: 'I scored ' + G.save.stunts.best + ' points!', fn: () => { fr.ask = 'done'; G.addHearts(id, 3); f.dance = 4; G.audio.sfx('win'); G.unlock('helmet'); return def.ask.thanks + ' (New wardrobe item: Racing helmet)'; } });
  if (id === 'wren' && G.save.missions.letter === 'done' && !G.save.missions.liberty) opts.push({ text: 'Where was the old oak?', fn: () => { G.save.missions.liberty = 1; G.updateObjective(); G.saveNow(); return 'The old oak stood on Liberty Green, near the Meeting Hall. It was cut down long ago, but the stump is still there. I\'d look at its plaque very carefully...'; } });
  if (fr.ask === 'none') opts.push({ text: 'Need any help?', fn: () => { fr.ask = 'open'; G.updateObjective(); return def.ask.text; } });
  for (const [q, a] of def.topics) opts.push({ text: q, fn: () => a });
  const first = !fr.met; fr.met = true;
  const now = Date.now();
  if (now - (fr.last || 0) > 90000) { fr.last = now; G.addHearts(id, 1 + (G.perk === 'friend' ? 1 : 0), true); }
  const hello = first ? 'Oh hi! I\'m ' + def.name + '. ' + def.hello[0] : def.hello[Math.floor(Math.random() * def.hello.length)];
  BT.ui.dialog({ name: def.name, hearts: fr.hearts, text: hello, options: opts, friendId: id });
};
BT.Game.prototype.addHearts = function (id, n, quiet) {
  const fr = this.save.friends[id]; const before = fr.hearts; fr.hearts = Math.min(10, fr.hearts + n);
  if (fr.hearts > before) { this.audio.sfx('heart'); if (!quiet) BT.bus.emit('toast', { text: BT.FRIENDS[id].name.split(' ')[0] + ' +' + (fr.hearts - before) + ' heart' + (fr.hearts - before > 1 ? 's' : '') }); }
  if (fr.hearts >= 10 && !this.save.eggs['bff_' + id]) { this.egg('bff_' + id); BT.ui.card('Best friends!', 'You and ' + BT.FRIENDS[id].name + ' are best friends now. They\'ll dance whenever you visit.', 'win'); }
};
BT.Game.prototype.egg = function (id) {
  if (this.save.eggs[id]) return; this.save.eggs[id] = Date.now(); BT.bus.emit('toast', { text: 'Secret found! (' + Object.keys(this.save.eggs).length + ' secrets)', big: true }); this.audio.sfx('win'); BT.bus.emit('hud');
};
BT.Game.prototype.unlock = function (item) { const o = this.save.wardrobe.owned; if (!o.includes(item)) o.push(item); };

/* ---------- the Revolutionary mission: a sealed letter and a cipher ---------- */
BT.Game.prototype.findLetter = function () {
  const G = this; G.carry = 'letter'; G.letter.visible = true; G.audio.sfx('collect');
  G.save.missions.letter = 'found';
  BT.ui.card('A sealed letter!', 'Tucked behind a loose brick by the door is a folded letter with a red wax seal. The writing is all jumbled. Keeper Wren at the lighthouse knows about old codes.', 'story', 'Real history: during the American Revolution, spies like the Culper Ring in New York sent secret messages to General George Washington using code numbers and invisible ink.');
  G.updateObjective();
};
BT.Game.prototype.cipher = function () {
  const G = this;
  BT.ui.cipher('MEET AT THE OLD OAK AT NOON', 3, () => {
    G.carry = null; G.letter.visible = false; G.save.missions.letter = 'done';
    const fr = G.save.friends.wren = G.save.friends.wren || { hearts: 0, met: true, ask: 'open' }; fr.ask = 'done'; G.addHearts('wren', 3);
    G.unlock('tricorn'); G.audio.sfx('win');
    BT.ui.card('Code cracked!', 'The letter says: MEET AT THE OLD OAK AT NOON. Keeper Wren gasps: "There\'s no old oak in Bonntown 2026... but there was one in 1776." (New wardrobe item: Tricorn hat)', 'story', 'Real history: a shift cipher moves every letter along the alphabet. It is more than 2,000 years old: Julius Caesar is said to have shifted letters by three.', 'Bonntown story (made up): the old oak stands on the other side of the time portal. That adventure opens in a later update.');
    G.updateObjective();
  });
};

/* ---------- Downtown Dash: a checkpoint race ---------- */
BT.Game.prototype.setupMissions = function () {
  const S = BT.WORLD;
  this.raceRoute = [[S.X[4], S.Z[0] + 25], [S.X[3] + 30, S.Z[0]], [S.X[2], S.Z[0] + 30], [S.X[1] + 30, S.Z[1]], [S.X[1], S.Z[2] + 30], [S.X[2] + 30, S.Z[3]], [S.X[3], S.Z[4] - 30], [S.X[4] - 30, S.Z[4]], [S.X[5], S.Z[3] + 30], [S.X[5], S.Z[1]], [S.X[4] + 30, S.Z[0]]];
};
BT.Game.prototype.startRace = function () {
  const G = this; G.mission = { kind: 'race', i: 0, t: 0, count: 3 };
  BT.ui.close(); G.audio.sfx('ding'); BT.bus.emit('toast', { text: 'Downtown Dash! Drive through every golden ring.', big: true });
  G.raceGates.g.visible = true; G.placeGate(); G.updateObjective();
};
BT.Game.prototype.placeGate = function () { const G = this, p = G.raceRoute[G.mission.i]; const gte = G.raceGates; gte.g.position.set(p[0], 3.4, p[1]); const n = G.raceRoute[(G.mission.i + 1) % G.raceRoute.length]; gte.g.rotation.y = Math.atan2(n[0] - p[0], n[1] - p[1]); G.waypoint = { x: p[0], z: p[1], label: 'Ring ' + (G.mission.i + 1) + ' of ' + G.raceRoute.length }; };
BT.Game.prototype.startStunts = function () {
  const G = this; G.mission = { kind: 'stunt', score: 0, t: G.save.settings.difficulty === 'relaxed' ? Infinity : 90, best: 0 };
  BT.ui.close(); G.audio.sfx('ding'); BT.bus.emit('toast', { text: 'Stunt Show! Fly off ramps, steer in the air to spin.', big: true }); G.updateObjective();
};
BT.Game.prototype.endMission = function (msg, win) {
  const G = this, m = G.mission; G.mission = null; G.raceGates.g.visible = false; G.waypoint = G.userWaypoint || null;
  if (msg) BT.ui.card(win ? 'Brilliant!' : 'Nice try!', msg, win ? 'win' : 'info');
  if (win) G.audio.sfx('win');
  G.updateObjective(); G.saveNow();
};

/* ---------- boutique ---------- */
BT.Game.prototype.enterBoutique = function () {
  const G = this, P = G.player;
  BT.ui.fade(() => {
    G.inside = 'boutique'; G.E.quietUntil = G.E.time + 6; G.W.group.visible = false; G.interior.g.visible = true;
    for (const c of G.allCars()) c.mesh.root.visible = false;
    for (const p of G.people.list) p.rig.root.visible = false;
    for (const id in G.people.friends) G.people.friends[id].rig.root.visible = false;
    for (const h of G.honey) h.g.visible = false;
    G.outside = { x: P.x, z: P.z };
    P.x = G.interior.x; P.z = G.interior.z + 4.5; P.y = 0; P.ry = Math.PI; G.cam.yaw = Math.PI; G.cam.pitch = 0.3;
    G.E.scene.fog.density = 0; G.audio.sfx('door');
    BT.bus.emit('toast', { text: 'Welcome to Bonntown Boutique! Everything is free to try.' });
  });
};
BT.Game.prototype.leaveBoutique = function () {
  const G = this, P = G.player;
  BT.ui.fade(() => {
    G.inside = null; G.E.quietUntil = G.E.time + 6; G.W.group.visible = true; G.interior.g.visible = false;
    for (const c of G.allCars()) c.mesh.root.visible = true;
    for (const id in G.people.friends) G.people.friends[id].rig.root.visible = true;
    for (const h of G.honey) h.g.visible = !h.got;
    P.x = G.W.boutiqueDoor.x; P.z = G.W.boutiqueDoor.z + 1.8; P.y = 0.16; P.ry = 0; G.cam.yaw = 0;
    G.E.scene.fog.density = G.E.q.fog; G.audio.sfx('door');
  });
};

/* ---------- cars ---------- */
BT.Game.prototype.nearestCar = function () {
  const P = this.player; let best = null, bd = 3.4 * 3.4;
  for (const c of this.cars) { const d = dist2(P.x, P.z, c.x, c.z); if (d < bd && Math.abs(c.y - P.y) < 2) { bd = d; best = c; } }
  return best;
};
BT.Game.prototype.seatInCar = function (c) {
  const rig = this.rig; c.mesh.body.add(rig.root);
  rig.root.position.set(c.mesh.seatX, c.mesh.seatY, c.mesh.seatZ); rig.root.rotation.set(0, 0, 0);
  rig.state.floorY = c.mesh.floor !== undefined ? c.mesh.floor - c.mesh.seatY : undefined; // keep the feet above the car floor
  rig.blob.visible = false;
};
BT.Game.prototype.enterCar = function (c, silent) {
  const G = this, P = G.player; P.car = c; G.seatInCar(c);
  G.cam.dist = 8; if (!silent) { G.audio.sfx('door'); BT.bus.emit('toast', { text: c.spec.name + ': ' + c.spec.kind, quiet: true }); }
  G.audio.engine(true, 0, c.kind);
  if (G.radio.on && !G.radio.playing && G.audio.ready) G.radio.play(G.save.radio.album, G.save.radio.track);
  BT.bus.emit('mode', 'car'); G.updateObjective();
};
BT.Game.prototype.exitCar = function () {
  const G = this, P = G.player, c = P.car; if (!c) return;
  if (c.air || Math.abs(c.speed) > 6) { BT.bus.emit('toast', { text: 'Slow down first!', key: 'slow' }); return; }
  c.speed = 0;
  const side = [[-Math.cos(c.ry), Math.sin(c.ry)], [Math.cos(c.ry), -Math.sin(c.ry)]];
  let placed = false;
  for (const [sx, sz] of side) for (const d of [2.1, 2.8, 3.6]) {
    const pos = { x: c.x + sx * d, z: c.z + sz * d }; const before = { x: pos.x, z: pos.z };
    G.W.collide(pos, 0.35, c.y, 1.5, 0.55);
    if (Math.abs(pos.x - before.x) + Math.abs(pos.z - before.z) < 0.05) { P.x = pos.x; P.z = pos.z; placed = true; break; }
  }
  if (!placed) { P.x = c.x + Math.sin(c.ry) * (c.spec.L / 2 + 1.2); P.z = c.z + Math.cos(c.ry) * (c.spec.L / 2 + 1.2); }
  P.y = G.W.groundAt(P.x, P.z, c.y + 1); P.ry = c.ry; P.vy = 0;
  G.E.scene.add(G.rig.root); G.rig.root.rotation.set(0, P.ry, 0); G.rig.blob.visible = true; delete G.rig.state.floorY;
  P.car = null; G.cam.dist = 5.4;
  G.audio.engine(false); G.audio.sfx('door');
  if (!G.save.settings.radioOnFoot) G.radio.stop();
  if (G.mission && G.mission.kind !== 'race' && G.mission.kind !== 'stunt') { /* keep */ }
  if (G.mission && (G.mission.kind === 'race' || G.mission.kind === 'stunt' || G.mission.kind === 'lap' || G.mission.kind === 'run')) G.endMission(null, false);
  BT.bus.emit('mode', 'foot'); G.updateObjective();
};

/* ---------- the objective chip: one short goal at a time, always optional ---------- */
BT.Game.prototype.updateObjective = function () {
  const G = this, s = G.save, f = s.friends;
  let o = null, wp = null, lo = null;
  if (G.mission && G.mission.kind === 'race') o = 'Ring ' + (G.mission.i + 1) + ' of ' + G.raceRoute.length;
  else if (G.mission && G.mission.kind === 'stunt') o = 'Stunt Show: ' + G.mission.score + ' points';
  else if (G.carry === 'smoothie') { o = 'Bring the smoothie to Marigold at the café'; wp = { x: G.W.cafe.x, z: G.W.cafe.z, label: 'Marigold' }; }
  else if (G.carry === 'letter') { o = 'Take the letter to Keeper Wren at the lighthouse'; wp = { x: G.W.lighthouse.x, z: G.W.lighthouse.z - 6, label: 'Keeper Wren' }; }
  else if (G.activityObjective && (lo = G.activityObjective())) { o = lo.o; wp = lo.wp || null; if (G.mission) wp = null; }
  else if (G.districtObjective && (lo = G.districtObjective())) { o = lo.o; wp = lo.wp || null; if (G.mission) wp = null; }
  else if (G.libertyObjective && (lo = G.libertyObjective())) { o = lo.o; wp = lo.wp || null; }
  else if (f.marigold && f.marigold.ask === 'open') { o = 'Get a mango smoothie from Honeydew Smoothies'; wp = { x: G.W.smoothie.x, z: G.W.smoothie.z, label: 'Honeydew Smoothies' }; }
  else if (!s.tutorial.drove && G.player.car) o = (s.settings.controls || 'finger') === 'finger' ? 'Go for a drive: hold your finger on the road ahead' : 'Go for a drive: hold the green pedal';
  else if (!s.tutorial.drove) o = 'Hop in the orange off-roader and go for a drive';
  else if (f.wren && f.wren.ask === 'open' && !s.missions.letter) { o = 'Search the Liberty Meeting Hall door for a letter'; wp = { x: G.W.libertyGreen.hallDoor.x, z: G.W.libertyGreen.hallDoor.z, label: 'Meeting Hall' }; }
  else if (!s.friends.marigold || !s.friends.marigold.met) { o = 'Say hi to Marigold at Sunny Side Café'; }
  else if (G.lifeObjective && (lo = G.lifeObjective())) { o = lo.o; wp = lo.wp || null; }
  G.objective = o;
  if (!G.mission) G.waypoint = G.userWaypoint || wp;
  BT.bus.emit('objective', o);
};

/* ---------- saving ---------- */
BT.Game.prototype.saveNow = function () {
  const G = this, s = G.save, P = G.player;
  const c = P.car;
  s.pos = c ? { x: c.x, y: c.y, z: c.z, ry: c.ry } : G.inside === 'tunnel' ? { x: G.lib.hatch.x + 1.8, y: 0.3, z: G.lib.hatch.z + 1.2, ry: 0 } : G.inside ? { x: G.W.boutiqueDoor.x, y: 0.16, z: G.W.boutiqueDoor.z + 2, ry: 0, inside: false } : { x: P.x, y: P.y, z: P.z, ry: P.ry };
  if (P.swim) s.pos = { x: P.x, y: 0, z: Math.min(P.z, 125), ry: P.ry };
  s.inCar = c ? { id: c.id } : null;
  s.char.look = G.look;
  return BT.writeSave(s);
};

/* ===================== per-frame update ===================== */
BT.Game.prototype.update = function (dt, rawDt) {
  const G = this, E = G.E, W = G.W, P = G.player, I = G.input, s = G.save, cam = G.cam;
  I.poll(rawDt);
  if (G.ui && G.ui.blocking()) { I.move.x = I.move.y = 0; I.mx = I.my = 0; }
  if (dt <= 0) { G.updateCamera(rawDt, true); return; }
  G.time += dt;
  s.playSeconds += dt;
  for (const f of W.dyn) f(G.time);
  // global buttons
  if (I.took('pause')) BT.ui.toggle('pause');
  if (I.took('map')) BT.ui.toggle('map');
  if (I.took('radio')) BT.ui.toggle('radio');

  /* ----- day and night ----- */
  const tl = s.settings.timeLock;
  if (tl === 'cycle') G.hours = (G.hours + dt / 60) % 24; else G.hours = tl === 'day' ? 12 : tl === 'sunset' ? 18.6 : tl === 'night' ? 22 : G.hours;
  G.applySky(dt);

  /* ----- weather ----- */
  if (s.settings.weather === 'auto') { G.weatherT -= dt; if (G.weatherT < 0) { G.weather = G.weather === 'rain' ? 'clear' : Math.random() < 0.25 ? 'rain' : 'clear'; G.weatherT = G.weather === 'rain' ? 60 + Math.random() * 60 : 180 + Math.random() * 180; } }
  else G.weather = s.settings.weather;
  G.rain = damp(G.rain, G.weather === 'rain' && !G.inside ? 1 : 0, 0.4, dt);
  G.rainMesh.material.opacity = G.rain * 0.55; G.rainMesh.visible = G.rain > 0.02;
  if (G.rainMesh.visible) { G.rainMesh.position.set(cam.x, cam.y - 12 + ((G.time * 22) % 12), cam.z); }

  G.home.update(dt, G.time);
  if (G.building) { G.updateBuild(dt); G.updateCamera(dt); return; }

  /* ----- input to actions ----- */
  if (I.took('action')) { if (G.prompt) G.prompt.fn(); else if (P.car) G.exitCar(); else { const c = G.nearestCar(); if (c) G.enterCar(c); } }
  if (I.took('exit') && P.car) G.exitCar();
  if (I.took('horn') && P.car) { G.audio.sfx('horn'); if (dist2(P.car.x, P.car.z, W.lighthouse.x, W.lighthouse.z) < 900 && (G.hours > 20 || G.hours < 6)) G.egg('foghorn'); for (const p of G.people.list) if (dist2(p.x, p.z, P.car.x, P.car.z) < 100) { p.rig.state.wave = 1.2; p.rig.setExpr('happy', 1); } }

  /* ----- the player ----- */
  G.updateFinger(dt);
  if (P.car) G.updateDriving(dt); else G.updateWalking(dt);
  G.updateLiberty(dt);
  G.updateKids(dt);
  G.updateDistricts(dt);
  G.updateActivities(dt);
  G.rig.anim(dt, P.car ? { mode: 'sit', turn: P.car.steer * 2 } : { speed: P.speed, mode: P.swim ? 'swim' : !P.grounded ? (P.vy > 0 ? 'jump' : 'fall') : P.speed > 4.5 ? 'run' : P.speed > 0.3 ? 'walk' : P.dance ? 'dance' : 'idle', vy: P.vy });

  /* ----- other cars ----- */
  const env = { cars: G.allCars(), difficulty: s.settings.difficulty };
  for (const c of G.cars) if (c !== P.car) { if (Math.abs(c.speed) > 0.05 || c.air || c.bounce !== 0) c.update(dt, { throttle: 0, steer: 0, brake: true }, env); }
  if (!G.inside) { G.traffic.update(dt, P.car ? null : P, P.car, cam, G.cars); G.people.update(dt, P.car ? null : P, P.car, cam, G.hours); }

  /* ----- the elevator ----- */
  const el = W.elevator;
  if (el.moving) { const was = el.y; el.y = el.y + Math.sign(el.target - el.y) * Math.min(Math.abs(el.target - el.y), 5 * dt); if (Math.abs(el.y - el.target) < 0.01) { el.y = el.target; el.moving = false; G.audio.sfx('ding'); if (el.y > 10) BT.bus.emit('toast', { text: 'Top floor: the roof of Honeynewt Tower!' }); } if (!P.car && el.contains(P.x, P.z) && Math.abs(P.y - was) < 0.6) { P.y = el.y; P.vy = 0; P.grounded = true; } }
  el.car.position.y = el.y - 0.1;

  /* ----- honeycombs ----- */
  const px = P.car ? P.car.x : P.x, py = P.car ? P.car.y + 1 : P.y + 0.9, pz = P.car ? P.car.z : P.z;
  const mag = G.perk === 'seek' && !P.car ? 7 : 0;
  for (const h of G.honey) {
    if (h.got || G.inside) continue;
    h.g.rotation.y += dt * 2.2; h.g.position.y = h.y + Math.sin(G.time * 2.5 + h.ph) * 0.18;
    const dx = h.x - px, dy = h.g.position.y - py, dz = h.z - pz, d2 = dx * dx + dy * dy + dz * dz;
    const r = P.car ? 3.2 : 1.5;
    if (mag && d2 < mag * mag && d2 > r * r) { h.x -= dx * dt * 3; h.z -= dz * dt * 3; h.y -= dy * dt * 3; h.g.position.x = h.x; h.g.position.z = h.z; }
    if (d2 < r * r) { h.got = true; h.g.visible = false; s.honeycombs[h.id] = Date.now(); G.audio.sfx('collect'); const n = Object.keys(s.honeycombs).length; BT.bus.emit('toast', { text: 'Golden honeycomb ' + n + ' of ' + G.honey.length, big: n % 10 === 0 }); BT.bus.emit('hud'); if (n === 10) { G.unlock('crown'); BT.ui.card('10 honeycombs!', 'You unlocked the Honeycomb Gold paint for every car and a new hat: the Tiara.', 'win'); G.unlock('tiara'); } if (n === 20) { G.unlock('cape'); BT.ui.card('20 honeycombs!', 'New in the wardrobe: the Cape. It swishes when you run.', 'win'); } if (n === G.honey.length) { BT.ui.card('Every honeycomb in Downtown!', 'You found all ' + n + '. The Honeydew DJ gives you a shout-out, and Biscuit approves.', 'win'); G.egg('allhoney'); } G.saveNow(); }
  }

  /* ----- missions ----- */
  const m = G.mission;
  if (m && m.kind === 'race') {
    m.t += dt; const gt = G.raceGates; gt.ring.rotation.z += dt; gt.arrow.position.y = 7.5 + Math.sin(G.time * 4) * 0.4;
    const p = G.raceRoute[m.i];
    if (P.car && dist2(P.car.x, P.car.z, p[0], p[1]) < 36) { m.i++; G.audio.sfx('stunt'); if (m.i >= G.raceRoute.length) { const t = m.t; const best = s.race.best; if (!best || t < best) s.race.best = t; const medal = t < 75 ? 'Gold' : t < 95 ? 'Silver' : 'Bronze'; s.missions.race = medal; G.endMission('You finished the Downtown Dash in ' + t.toFixed(1) + ' seconds and earned a ' + medal + ' medal!' + (best && t >= best ? ' Your best is ' + best.toFixed(1) + ' seconds.' : ' That\'s your best time.'), true); } else { G.placeGate(); G.updateObjective(); } }
  }
  if (m && m.kind === 'stunt') {
    m.t -= dt; if (m.t <= 0) { const sc = m.score; if (sc > (s.stunts.best || 0)) s.stunts.best = sc; G.endMission('Stunt Show over: ' + sc + ' points.' + (sc >= 1500 ? ' Theo will want to hear about this!' : ' Tip: steer while flying to spin for bonus points.'), sc >= 800); }
  }
  // dolphin watching egg
  if (!G.inside && dist2(px, pz, BT.WORLD.PIER.x, BT.WORLD.PIER.z1 + 25) < 400 && G.people.dolphins.some((d) => d.m.visible)) G.egg('dolphins');

  /* ----- prompts ----- */
  let best = null;
  for (const t of G.triggers) { if (t.can()) { best = t; break; } }
  if (!best && !P.car && !G.inside) { const c = G.nearestCar(); if (c) best = { key: 'drive', label: 'Drive the ' + c.spec.name, icon: 'car', fn: () => G.enterCar(c) }; }
  if (!best && P.car) best = null;
  const label = best ? (best.labelFn ? best.labelFn() : best.label) : P.car ? 'Get out' : null;
  if (!G.prompt || !best || G.prompt.key !== best.key || G.promptLabel !== label) { G.prompt = best; G.promptLabel = label; BT.bus.emit('prompt', { label, icon: best ? best.icon : P.car ? 'exit' : null }); }

  /* ----- world animation ----- */
  if (!G.inside) {
    W.updatePalms && W.updatePalms(G.time, 1 + G.rain * 1.5, cam);
    W.ferris.update(G.time);
    const pr = W.portal; pr.ring.rotation.z += dt * 0.6; pr.inner.material.opacity = 0.18 + Math.sin(G.time * 3) * 0.08;
    if (W.water.material.userData.uTime) W.water.material.userData.uTime.value = G.time; if (W.water.material.userData.uDim) { const hh = G.hours, day = hh > 7 && hh < 18.5 ? 1 : hh > 20 || hh < 5.5 ? 0 : hh <= 7 ? (hh - 5.5) / 1.5 : (20 - hh) / 1.5; W.water.material.userData.uDim.value = 0.28 + 0.72 * day; } else W.water.material.normalMap.offset.set(G.time * 0.012, G.time * 0.008);
    W.foam.material.opacity = 0.3 + Math.sin(G.time * 1.3) * 0.15; W.foam.position.z = 146 + Math.sin(G.time * 0.8) * 1.2;
    W.clockFace.draw(G.hours);
    W.lighthouse.pivot.rotation.y += dt * 0.7;
    BT.moveClouds(G, dt);
  }
  // audio: engine and ambience
  if (P.car) G.audio.engine(true, P.car.speed, P.car.kind);
  G.audio.ambience(G.inside ? 0 : clamp(1 - Math.abs(pz - 135) / 70, 0, 1), G.inside ? 0 : pz < 100 ? 1 : 0.4, G.hours < 6 || G.hours > 20);

  /* ----- autosave ----- */
  G.saveT = (G.saveT || 0) + dt; if (G.saveT > 15) { G.saveT = 0; G.saveNow(); }
  G.updateCamera(dt, false);
};

BT.Game.prototype.updateWalking = function (dt) {
  const G = this, P = G.player, I = G.input, W = G.W, cam = G.cam, s = G.save;
  const fx = Math.sin(cam.yaw), fz = Math.cos(cam.yaw), rx = -fz, rz = fx;
  let mx = I.mx || 0, my = I.my || 0;
  let mag = Math.min(1, Math.hypot(mx, my));
  let tx = fx * my + rx * mx, tz = fz * my + rz * mx;
  const tl = Math.hypot(tx, tz); if (tl > 1e-4) { tx /= tl; tz /= tl; }
  // finger mode: head for the spot the finger chose
  if (G.dest && mag < 0.05) {
    const D = G.dest, dx = D.x - P.x, dz = D.z - P.z, d = Math.hypot(dx, dz);
    const arrive = D.act ? 2.0 : 0.45;
    if (d < arrive) { G.arrive(); }
    else {
      tx = dx / d; tz = dz / d; mag = D.follow ? (d > 5 ? 1 : d > 1.6 ? 0.7 : 0.45) : (d > 7 ? 1 : d > 2 ? 0.75 : 0.5);
      // give up if a wall is in the way
      D.best = Math.min(D.best === undefined ? 1e9 : D.best, d); if (d > D.best - 0.05) { D.stuck = (D.stuck || 0) + dt; if (D.stuck > (D.act ? 4 : 2) && !D.follow) G.clearDest(); } else D.stuck = 0;
    }
  }
  const sprint = I.isHeld('sprint') || (mag > 0.88 && I.lastKind !== 'keyboard' && I.lastKind !== 'pad');
  let target = mag < 0.05 ? 0 : P.swim ? 3 * (G.perk === 'swim' ? 1.4 : 1) * mag : (sprint ? 7.2 : 4.6) * mag * (G.perk === 'sprint' ? 1.12 : 1);
  if (G.carry === 'smoothie') target = Math.min(target, 5); // careful with the smoothie!
  P.speed = damp(P.speed, target, P.grounded || P.swim ? 10 : 3, dt);
  if (mag > 0.05) P.ry = dampAng(P.ry, Math.atan2(tx, tz), P.grounded ? 12 : 5, dt);
  const vx = Math.sin(P.ry) * P.speed, vz = Math.cos(P.ry) * P.speed;
  const ox = P.x, oz = P.z;
  P.x += vx * dt; P.z += vz * dt;
  // interiors have their own walls
  if (G.inside) {
    const R = G.room(), ix = R.x, iz = R.z;
    for (const [a, b, c, d] of R.solids) BT.pushOut(P, ix + a, ix + b, iz + c, iz + d, 0.32);
    P.x = clamp(P.x, ix - R.bx + 0.4, ix + R.bx - 0.4); P.z = clamp(P.z, iz - R.bz + 0.4, iz + R.bz - 0.4);
    if (P.grounded && I.took('jump')) { P.vy = 5; P.grounded = false; G.audio.sfx('jump'); }
    if (!P.grounded) { P.vy -= 18 * dt; P.y += P.vy * dt; if (P.y <= 0) { P.y = 0; P.vy = 0; P.grounded = true; } }
    P.swim = false; G.rig.root.position.set(P.x, P.y, P.z); G.rig.root.rotation.y = P.ry; G.rig.blob.visible = true;
    return;
  }
  W.collide(P, 0.32, P.y, 1.5, 0.55);
  G.stats.distance += Math.hypot(P.x - ox, P.z - oz);
  // vertical motion
  const g = W.groundAt(P.x, P.z, P.y);
  const waterY = BT.WORLD.WATER_Y;
  const deep = W.terrain(P.x, P.z) < waterY - 1.0 && g < waterY - 0.6;
  if (deep && P.y <= waterY - 0.4) {
    if (!P.swim) { P.swim = true; G.audio.sfx('splash'); G.umbrellaOff(); }
    P.y = damp(P.y, waterY - 0.55, 6, dt); P.vy = 0; P.grounded = false;
    if (I.took('jump')) { /* no jump while swimming */ }
    if (P.z > 300) { P.z -= 3 * dt * 10; BT.bus.emit('toast', { text: 'The lifeguard whistles: that\'s far enough!', key: 'far' }); }
  } else {
    if (P.swim) { P.swim = false; }
    if (P.grounded && g < P.y - 0.62) { P.grounded = false; P.airY = P.y; }
    if (P.grounded) {
      P.y = g; P.vy = 0; if (!W.bounceAt(P.x, P.z, P.y)) P.bounces = 0; else if (P.speed < 0.5 || Math.random() < 0.02) { P.vy = 9; P.grounded = false; }
      if (I.took('jump')) { P.vy = 6.4 * (G.perk === 'jump' ? 1.12 : 1) * (s.inv && s.inv.built.springs && s.inv.on.springs ? 1.3 : 1); P.grounded = false; P.airY = P.y; G.audio.sfx('jump'); G.stats.jumps++; }
    } else {
      P.vy -= 18 * dt;
      // umbrella glide for long falls (no fall damage in Bonntown)
      if (P.vy < -8 && P.y - g > 3.5 && !P.umbrella) { P.umbrella = true; G.umbrella.visible = true; G.audio.sfx('umbrella'); }
      if (P.umbrella) P.vy = Math.max(P.vy, -3.2);
      P.y += P.vy * dt;
      if (P.y <= g) { P.y = g; P.vy = 0; P.grounded = true; G.audio.sfx('land'); G.umbrellaOff();
        if (W.bounceAt(P.x, P.z, P.y)) { P.vy = 11 + Math.min(4, (P.bounces = (P.bounces || 0) + 1) * 0.6); P.grounded = false; G.audio.sfx('jump'); G.stats.bounces = (G.stats.bounces || 0) + 1; if (P.bounces >= 5) G.egg('trampoline'); } }
      I.took('jump');
    }
  }
  if (!s.tutorial.moved && P.speed > 1.2) { s.tutorial.moved = true; G.ui && G.ui.updateHint(); }
  // footsteps
  if (P.grounded && P.speed > 1) { P.stepT -= dt * P.speed * 0.55; if (P.stepT < 0) { P.stepT = 1; G.audio.sfx('step'); } }
  G.rig.root.position.set(P.x, P.y + (P.swim ? 0 : 0), P.z);
  G.rig.root.rotation.y = P.ry;
  G.rig.blob.visible = !P.swim && P.grounded;
  if (P.umbrella) G.rig.armR.rotation.set(-3.0, 0, 0.2);
};
BT.pushOut = function (P, minx, maxx, minz, maxz, r) {
  const cx = clamp(P.x, minx, maxx), cz = clamp(P.z, minz, maxz); let dx = P.x - cx, dz = P.z - cz; const d2 = dx * dx + dz * dz;
  if (d2 >= r * r) return false;
  if (d2 < 1e-8) { const o = [P.x - minx, maxx - P.x, P.z - minz, maxz - P.z], m = Math.min(...o); if (m === o[0]) P.x = minx - r; else if (m === o[1]) P.x = maxx + r; else if (m === o[2]) P.z = minz - r; else P.z = maxz + r; return true; }
  const d = Math.sqrt(d2); P.x = cx + (dx / d) * r; P.z = cz + (dz / d) * r; return true;
};
BT.Game.prototype.umbrellaOff = function () { this.player.umbrella = false; this.umbrella.visible = false; };

BT.Game.prototype.updateDriving = function (dt) {
  const G = this, P = G.player, I = G.input, c = P.car, s = G.save;
  // steering: arrow buttons or keys give full lock; the stick has a dead zone and a soft curve
  let sx = I.mx || 0, sy = I.my || 0;
  const ax = Math.abs(sx); sx = ax < 0.08 ? 0 : Math.sign(sx) * Math.min(1, Math.pow((ax - 0.08) / 0.62, 1.3));
  let steer = sx;
  const bl = I.isHeld('steerL') || I.keys.left, br = I.isHeld('steerR') || I.keys.right;
  if (bl || br) steer = (br ? 1 : 0) - (bl ? 1 : 0);
  // the stick only works the pedals when pushed clearly up or down, so steering never brakes by accident
  let throttle = Math.abs(sy) > 0.55 && Math.abs(sy) > Math.abs(sx) * 1.2 ? Math.sign(sy) : 0;
  if (I.isHeld('gas')) throttle = 1;
  if (I.isHeld('brake')) throttle = -1;
  if (I.keys.up) throttle = 1; if (I.keys.down) throttle = -1;
  if (I.isHeld('gas') && I.isHeld('brake')) throttle = 0;
  let brake = false;
  if (G.driveTo) { // finger mode: hold a finger where to drive
    const D = G.driveTo, dx = D.x - c.x, dz = D.z - c.z, d = Math.hypot(dx, dz) || 1, hx = Math.sin(c.ry), hz = Math.cos(c.ry);
    const a = Math.atan2(hx * (dz / d) - hz * (dx / d), hx * (dx / d) + hz * (dz / d));
    steer = clamp(a * 1.8, -1, 1);
    throttle = Math.abs(a) < 1.9 ? clamp(d / 22, 0.45, 1) : 0.55;
  } else if (G.fingerBrake) { throttle = 0; brake = true; if (Math.abs(c.speed) < 0.3) G.fingerBrake = false; }
  const ctl = { throttle, steer, brake, boost: I.took('boost'), perk: G.perk };
  const env = { cars: G.allCars(), difficulty: s.settings.difficulty };
  const wasAir = c.air;
  c.update(dt, ctl, env);
  if (!s.tutorial.drove && Math.abs(c.speed) > 5) { s.tutorial.drove = true; BT.bus.emit('toast', { text: 'Nice driving! Goal done.' }); G.updateObjective(); G.saveNow(); BT.ui && BT.ui.updateHint && setTimeout(() => BT.ui.updateHint(), 4000); }
  P.x = c.x; P.z = c.z; P.y = c.y; P.ry = c.ry;
  G.stats.distance += Math.abs(c.speed) * dt;
  // lights at night
  const night = G.hours < 6.8 || G.hours > 19.5;
  c.mesh.head.emissiveIntensity = night ? 2.2 : 0.3; c.mesh.tail.emissiveIntensity = throttle < -0.1 ? 2.5 : night ? 1 : 0.4;
};

/* stunt scoring and bumps */
BT.Game.prototype.onCarLand = function (e) {
  const G = this; if (e.car !== G.player.car) return;
  const air = e.airT, spins = Math.floor(Math.abs(e.spin) / (Math.PI * 1.75));
  if (air < 0.45) return;
  const pts = Math.round(air * 400) + spins * 500;
  G.audio.sfx('stunt');
  BT.bus.emit('stuntpop', { pts, air, spins });
  if (G.mission && G.mission.kind === 'stunt') { G.mission.score += pts; G.updateObjective(); }
  if (spins >= 1) G.egg('spin');
};

/* ---------- sky colours through the day ---------- */
BT.SKYKEYS = [
  [0, '#0b1230', '#1b2650', '#2a3560', 0.15, 0.25], [5, '#141c46', '#3a3a70', '#e88a6a', 0.2, 0.3], [6.5, '#5a8ad8', '#ffb38a', '#ffd8a8', 0.9, 0.6],
  [8, '#2f8fe6', '#8fc8f4', '#cfe6f6', 2.2, 0.85], [12, '#1f7fe6', '#6fb8f0', '#c2e0f4', 2.8, 0.95], [16, '#2a86e2', '#80c0f0', '#e4e4d8', 2.5, 0.9],
  [18.3, '#4a6ad0', '#ff9a6a', '#ffd08a', 1.5, 0.7], [19.6, '#2a2a6a', '#c85a8a', '#ff8a5a', 0.5, 0.4], [21, '#0e1638', '#28306a', '#3a3a70', 0.18, 0.25], [24, '#0b1230', '#1b2650', '#2a3560', 0.15, 0.25]
];
BT.Game.prototype.applySky = function (dt) {
  const G = this, W = G.W, h = G.hours, K = BT.SKYKEYS;
  let i = 0; while (i < K.length - 2 && K[i + 1][0] <= h) i++;
  const a = K[i], b = K[i + 1], t = (h - a[0]) / (b[0] - a[0] || 1);
  const ca = (k) => new THREE.Color(a[k]).lerp(new THREE.Color(b[k]), t);
  const top = ca(1), mid = ca(2), hor = ca(3);
  const sunI = lerp(a[4], b[4], t), hemiI = lerp(a[5], b[5], t);
  const rain = G.rain;
  const grey = new THREE.Color('#8a96a4');
  top.lerp(grey, rain * 0.5); mid.lerp(grey, rain * 0.5); hor.lerp(grey, rain * 0.4);
  // sky dome colours
  const geo = W.sky.geometry, p = geo.attributes.position, col = geo.attributes.color;
  if (!G._skyT || G.time - G._skyT > 0.5) {
    G._skyT = G.time;
    for (let k = 0; k < p.count; k++) { const y = p.getY(k); const c = y > 0.25 ? mid.clone().lerp(top, Math.min(1, (y - 0.25) / 0.6)) : hor.clone().lerp(mid, Math.max(0, y / 0.25)); col.setXYZ(k, c.r, c.g, c.b); }
    col.needsUpdate = true;
  }
  // the sun travels east to west; the moon lights the night softly
  const ang = ((h - 6) / 12) * Math.PI;
  const day = h > 6 && h < 18.8;
  const sx = Math.cos(ang) * 120, sy = Math.max(12, Math.sin(ang) * 140), sz = -60;
  const P = G.player, cx = P.car ? P.car.x : P.x, cz = P.car ? P.car.z : P.z;
  W.sun.position.set(cx + (day ? sx : -sx * 0.6), day ? sy : 90, cz + sz);
  W.sun.target.position.set(cx, 0, cz);
  W.sun.intensity = sunI * (1 - rain * 0.55);
  W.sun.color.set(day ? (h < 8 || h > 17 ? '#ffc890' : '#fff1dc') : '#9ab0ff');
  W.hemi.intensity = hemiI * (1 - rain * 0.2);
  G.E.scene.fog.color.copy(hor);
  const sd = G.E.q.far * 0.75; W.sunDisc.position.set(G.cam.x + Math.cos(ang) * sd * 0.85, Math.max(0.05, Math.sin(ang)) * sd * 0.85, G.cam.z - sd * 0.45);
  W.sunDisc.visible = day && !G.inside; W.sunDisc.material.opacity = 1 - rain;
  W.sky.position.set(G.cam.x, 0, G.cam.z);
  const night = h < 6.6 || h > 19.2;
  const nightAmt = h > 19.2 ? Math.min(1, (h - 19.2) / 1.2) : h < 6.6 ? Math.min(1, (6.6 - h) / 1.2) : 0;
  for (const k in BT.FACADES) BT.mats['f_' + k].emissiveIntensity = nightAmt * 0.75;
  if (BT.mats.glassShop) BT.mats.glassShop.emissiveIntensity = nightAmt * 0.4;
  if (W.lampHead) W.lampHead.emissiveIntensity = nightAmt * 3;
  if (BT.mats.sign) BT.mats.sign.emissiveIntensity = 0.15 + nightAmt * 0.6;
  W.lighthouse.beam.material.opacity = nightAmt * 0.22;
  BT.updateEnvironment(G.E.scene, nightAmt, rain);
  if (BT.env && BT.env.source === 'hdri') W.hemi.intensity *= 0.6;
  BT.mats.road.roughness = BT.mats.asphalt.roughness = 0.88 - rain * 0.55; // wet roads shine in the rain
  G.E.renderer.toneMappingExposure = 1.05 + nightAmt * 0.25;
  G.isNight = night;
};

/* ---------- camera ---------- */
BT.Game.prototype.updateCamera = function (dt, paused) {
  if (this.building) { const G = this, b = G.building, L = G.W.homeLot, E = G.E; const cp = Math.cos(b.pitch), sp = Math.sin(b.pitch);
    E.camera.position.set(b.x - Math.sin(b.yaw) * cp * b.dist, L.y + sp * b.dist, b.z - Math.cos(b.yaw) * cp * b.dist); E.camera.lookAt(b.x, L.y, b.z);
    const fov = E.w < E.h ? 64 : 52; if (Math.abs(E.camera.fov - fov) > 0.1) { E.camera.fov = fov; E.camera.updateProjectionMatrix(); } return; }
  const G = this, P = G.player, cam = G.cam, I = G.input, s = G.save, E = G.E, W = G.W;
  const look = I.consumeLook();
  if (!paused && (look.dx || look.dy)) {
    const k = 0.0055 * s.settings.camSpeed;
    cam.yaw -= look.dx * k; cam.pitch += look.dy * k * 0.8 * (s.settings.invertY ? -1 : 1);
    cam.pitch = clamp(cam.pitch, -0.2, 1.15); cam.idle = 0;
  } else cam.idle += dt;
  const c = P.car;
  const tx = c ? c.x : P.x, ty = (c ? c.y + 1.6 : P.y + (P.swim ? 0.6 : 1.7)), tz = c ? c.z : P.z;
  // gently swing behind the player once they move and leave the camera alone
  const moving = c ? Math.abs(c.speed) > 2 : P.speed > 1.5;
  const fingerWalk = !c && (s.settings.controls || 'finger') === 'finger' && !!G.dest;
  if (cam.idle > (c ? 0.35 : 1.6) && moving && !fingerWalk) {
    const behind = c ? (c.speed >= 0 ? c.ry : c.ry + Math.PI) : P.ry;
    cam.yaw = dampAng(cam.yaw, behind, c ? 4.5 : 1.2, dt);
    if (G.inside !== 'tunnel') cam.pitch = damp(cam.pitch, c ? 0.22 : 0.3, 1.5, dt);
  }
  const portrait = E.w < E.h;
  if (G.inside === 'tunnel') cam.pitch = damp(cam.pitch, 1.32, 5, dt); // look down into the tunnel from above
  let dist = (c ? 7.4 + c.spec.L * 0.25 : G.inside === 'tunnel' ? 12 : G.inside ? 4.2 : 5.2) * (portrait ? 1.18 : 1);
  if (c && !s.settings.reduceMotion) dist += Math.min(2.5, Math.abs(c.speed) * 0.06);
  cam.dist = damp(cam.dist, dist, 3, dt);
  const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
  let dx = -Math.sin(cam.yaw) * cp * cam.dist, dy = sp * cam.dist + 0.4, dz = -Math.cos(cam.yaw) * cp * cam.dist;
  // keep the camera out of walls
  if (!G.inside) { const f = W.rayFree(tx, ty, tz, tx + dx, ty + dy, tz + dz); if (f < 1) { const k = Math.max(0.15, f * 0.9); dx *= k; dy *= k; dz *= k; } }
  let wx = tx + dx, wy = ty + dy, wz = tz + dz;
  if (G.inside) { const R = G.room(); wx = clamp(wx, R.x - R.bx + 0.5, R.x + R.bx - 0.5); wz = clamp(wz, R.z - R.bz + 0.5, R.z + R.bz - 0.5); wy = clamp(wy, 0.5, R.ceil - 0.4); }
  // never below the ground or the water
  const gy = G.inside ? 0.3 : W.groundAt(wx, wz, wy, 0) + 0.35;
  if (wy < gy) wy = gy;
  if (!G.inside && wy < BT.WORLD.WATER_Y + 0.3 && W.terrain(wx, wz) < BT.WORLD.WATER_Y) wy = BT.WORLD.WATER_Y + 0.3;
  const k = paused ? 1 : 1 - Math.exp(-14 * dt);
  cam.x = lerp(cam.x, wx, k); cam.y = lerp(cam.y, wy, k); cam.z = lerp(cam.z, wz, k);
  if (!isFinite(cam.x) || !isFinite(cam.y) || !isFinite(cam.z)) { cam.x = wx; cam.y = wy; cam.z = wz; }
  let shx = 0, shy = 0;
  if (cam.shake > 0 && !s.settings.reduceMotion) { cam.shake -= dt; shx = (Math.random() - 0.5) * cam.shake * 0.5; shy = (Math.random() - 0.5) * cam.shake * 0.5; }
  E.camera.position.set(cam.x + shx, cam.y + shy, cam.z);
  E.camera.lookAt(tx, ty + (c ? 0.2 : 0.1), tz);
  // a little speed rush in the field of view
  const base = portrait ? 70 : 58;
  const fov = base + (c && !s.settings.reduceMotion ? Math.min(10, Math.abs(c.speed) * 0.3) : 0);
  if (Math.abs(E.camera.fov - fov) > 0.1) { E.camera.fov = damp(E.camera.fov, fov, 4, dt || 0.016); E.camera.updateProjectionMatrix(); }
};

/* ---------- build mode on Your Lot ---------- */
BT.Game.prototype.startBuild = function () {
  const G = this, L = G.W.homeLot, P = G.player;
  G.building = { sel: null, r: 0, c: null, tool: 'place', yaw: G.cam.yaw, pitch: 0.95, dist: 30, x: L.cx, z: L.cz, ghost: null, ok: false, gx: 0, gz: 0, undo: [] };
  P.speed = 0; G.audio.sfx('ding');
  BT.bus.emit('build', { on: true });
  if (!G.save.tutorial.built) BT.bus.emit('toast', { text: 'Pick something below, then tap the lot to place it. Drag to look around.', key: 'buildtip' });
};
BT.Game.prototype.stopBuild = function () {
  const G = this; if (!G.building) return;
  G.setGhost(null); G.building = null; G.saveNow(); BT.bus.emit('build', { on: false });
  // never leave the player stuck inside a wall
  const P = G.player; const p = { x: P.x, z: P.z }; if (G.W.collide(p, 0.32, P.y, 1.6, 0.45)) { P.x = p.x; P.z = p.z; }
  P.y = G.W.groundAt(P.x, P.z, P.y + 4); P.vy = 0; P.grounded = true;
};
BT.Game.prototype.selectBuild = function (t) {
  const G = this, b = G.building; if (!b) return;
  b.sel = b.sel === t ? null : t; b.tool = 'place'; b.c = null; G.setGhost(b.sel);
};
BT.Game.prototype.setGhost = function (t) {
  const G = this, b = G.building; if (b && b.ghost) { G.E.scene.remove(b.ghost); b.ghost.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); b.ghost = null; }
  if (!b || !t) return;
  const g = BT.buildHomeItem({ t, r: b.r, c: b.c }); g.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.6; o.material.depthWrite = false; o.castShadow = false; o.material.userData.ghost = true; } });
  b.ghost = g; g.visible = false; G.E.scene.add(g);
};
BT.Game.prototype.moveGhost = function (wx, wz) {
  const G = this, b = G.building; if (!b || !b.ghost) return;
  const H = G.home, def = BT.homeItem(b.sel), sp = H.snap(b.sel, wx, wz, b.r), w = H.world(sp);
  const half = Math.max(def.w, def.d) / 2 - (def.edge ? 0.3 : 0);
  b.gx = sp.x; b.gz = sp.z; b.ok = H.inLot(w.x, w.z, Math.min(half, 2.5)) && H.items.length < BT.HOME_MAX;
  b.ghost.visible = true; b.ghost.position.set(w.x, w.y + 0.02, w.z); b.ghost.rotation.y = -b.r * Math.PI / 2;
  b.ghost.traverse((o) => { if (o.isMesh) o.material.emissive && o.material.emissive.set(b.ok ? 0x2a6a2a : 0x8a1e1e); });
};
BT.Game.prototype.buildTap = function (wx, wz, ray) {
  const G = this, b = G.building, H = G.home; if (!b) return;
  if (b.tool === 'remove') { const rec = H.findAt(ray); if (rec) { b.undo.push({ add: Object.assign({}, rec.it) }); H.remove(rec); G.audio.sfx('door'); G.saveSoon(); } else BT.bus.emit('toast', { text: 'Tap a piece to take it away.', key: 'rmtip' }); return; }
  if (b.tool === 'paint') { const rec = H.findAt(ray); if (rec && BT.homeItem(rec.it.t).paint && b.c) { const it = Object.assign({}, rec.it, { c: b.c }); b.undo.push({ add: Object.assign({}, rec.it), del: it }); H.remove(rec); H.place(it); G.audio.sfx('ding'); G.saveSoon(); } return; }
  if (!b.sel) { BT.bus.emit('toast', { text: 'Choose a piece below first.', key: 'seltip' }); return; }
  G.moveGhost(wx, wz);
  if (!b.ok) { BT.bus.emit('toast', { text: 'That spot is outside Your Lot.', key: 'lottip' }); G.audio.sfx('bump'); return; }
  const it = { t: b.sel, x: b.gx, z: b.gz, r: b.r }; if (b.c) it.c = b.c;
  // don't stack the same piece twice in one spot
  const dup = H.items.find((r) => r.it.t === it.t && Math.abs(r.it.x - it.x) < 0.01 && Math.abs(r.it.z - it.z) < 0.01 && ((r.it.r || 0) % 2) === (it.r % 2));
  if (dup) { BT.bus.emit('toast', { text: 'There is already one there.', key: 'duptip' }); return; }
  H.place(it); b.undo.push({ del: it }); G.audio.sfx('click'); G.save.tutorial.built = true; G.saveSoon();
  if ((G.stats.built || 0) >= 10) G.egg('builder');
};
BT.Game.prototype.buildUndo = function () {
  const G = this, b = G.building, H = G.home; if (!b || !b.undo.length) return;
  const u = b.undo.pop();
  if (u.del) { const rec = H.items.find((r) => r.it === u.del); if (rec) H.remove(rec); }
  if (u.add) H.place(u.add);
  G.audio.sfx('door'); G.saveSoon();
};
BT.Game.prototype.saveSoon = function () { const G = this; clearTimeout(G._saveT); G._saveT = setTimeout(() => G.saveNow(), 600); };
BT.Game.prototype.updateBuild = function (dt) {
  const G = this, b = G.building, I = G.input, P = G.player;
  const look = I.consumeLook ? I.consumeLook() : { dx: 0, dy: 0 };
  if (look.dx || look.dy) { b.yaw -= look.dx * 0.006; b.pitch = clamp(b.pitch + look.dy * 0.004, 0.45, 1.35); }
  // the stick or keys slide the view around the lot
  const mx = I.mx || 0, my = I.my || 0; if (mx || my) { const L = G.W.homeLot, cs = Math.cos(b.yaw), sn = Math.sin(b.yaw); b.x = clamp(b.x + (mx * cs + my * sn) * 14 * dt, L.x0, L.x1); b.z = clamp(b.z + (-mx * sn + my * cs) * 14 * dt, L.z0, L.z1); }
  if (I.took('pause')) BT.ui.toggle('pause');
  G.rig.anim(dt, { speed: 0, mode: 'idle' }); P.speed = 0;
};

/* ---------- finger controls: tap or hold where to go ---------- */
BT.Game.prototype.screenToGround = function (sx, sy, y) {
  const G = this, E = G.E, ray = G._ray || (G._ray = new THREE.Raycaster()), v = G._v2 || (G._v2 = new THREE.Vector2());
  v.set((sx / E.w) * 2 - 1, -(sy / E.h) * 2 + 1); ray.setFromCamera(v, E.camera);
  const o = ray.ray.origin, d = ray.ray.direction;
  if (G.inside) { if (d.y > -1e-3) return null; const t = -o.y / d.y; return { x: o.x + d.x * t, y: 0, z: o.z + d.z * t }; }
  // walk along the ray and stop at the first ground or rooftop it reaches (up to 90 m)
  let t = 0, px = o.x, py = o.y, pz = o.z;
  for (let i = 0; i < 180; i++) { t += 0.5; px = o.x + d.x * t; py = o.y + d.y * t; pz = o.z + d.z * t; const g = G.W.groundAt(px, pz, py + 0.3); if (py <= g + 0.05) return { x: px, y: g, z: pz }; }
  // nothing reached: aim at the spot level with the player along the ray's direction
  const L = Math.hypot(d.x, d.z) || 1; return { x: G.player.x + d.x / L * 25, y: y, z: G.player.z + d.z / L * 25, far: true };
};
BT.Game.prototype.clearDest = function () { this.dest = null; if (this.destMark) this.destMark.visible = false; };
BT.Game.prototype.arrive = function () {
  const G = this, D = G.dest; G.clearDest(); if (!D || !D.act) return;
  if (D.act === 'car' && D.car && !G.player.car) G.enterCar(D.car);
  else if (D.act === 'talk' && D.friend) G.talk(D.friend);
  else if (D.act === 'kid' && D.kid) G.talkKid(D.kid);
};
BT.Game.prototype.updateFinger = function (dt) {
  const G = this, I = G.input, P = G.player, s = G.save;
  if ((s.settings.controls || 'finger') !== 'finger' || G.inside === 'boutique' && false) { G.driveTo = null; return; }
  if (!G.destMark) { const m = new THREE.Mesh(new THREE.RingGeometry(0.35, 0.55, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffd23c, transparent: true, opacity: 0.85, depthWrite: false })); m.renderOrder = 2; m.visible = false; G.E.scene.add(m); G.destMark = m; }
  const f = I.finger, tap = I.tapAt; I.tapAt = null;
  if (P.car) {
    if (f && (f.moved || performance.now() - f.t0 > 120)) { const p = G.screenToGround(f.x, f.y, P.car.y); G.driveTo = p; G.fingerBrake = false; }
    else if (G.driveTo) { G.driveTo = null; G.fingerBrake = true; }
    if (I.fingerUp) { I.fingerUp = false; if (G.driveTo) { G.driveTo = null; G.fingerBrake = true; } }
    if (G.destMark) G.destMark.visible = false; G.dest = null; return;
  }
  G.driveTo = null; I.fingerUp = false;
  let p = null, follow = false;
  if (tap) p = G.screenToGround(tap.x, tap.y, P.y);
  else if (f && (f.moved || performance.now() - f.t0 > 180)) { p = G.screenToGround(f.x, f.y, P.y); follow = true; }
  if (p) {
    const D = { x: p.x, z: p.z, follow };
    if (!follow) { // a tap on a car or a friend walks there and gets in or says hello
      let bc = null, bd = 12.25; for (const c of G.cars) { if (c.traffic) continue; const d2 = dist2(c.x, c.z, p.x, p.z); if (d2 < bd) { bd = d2; bc = c; } }
      if (!bc && tap) { // a tap that lands on a car on screen picks that car, even far away
        const v = G._v3 || (G._v3 = new THREE.Vector3()), cam = G.E.camera; let best = 48 * 48;
        for (const c of G.cars) { if (c.traffic || dist2(c.x, c.z, P.x, P.z) > 3600) continue; v.set(c.x, c.y + 0.8, c.z).project(cam); if (v.z > 1) continue; const sx = (v.x + 1) / 2 * G.E.w, sy = (1 - v.y) / 2 * G.E.h, d2 = (sx - tap.x) ** 2 + (sy - tap.y) ** 2; if (d2 < best) { best = d2; bc = c; } }
      }
      if (bc) { D.act = 'car'; D.car = bc; D.x = bc.x; D.z = bc.z; }
      else for (const id in G.people.friends) { const fr = G.people.friends[id]; if (dist2(fr.x, fr.z, p.x, p.z) < 6.25) { D.act = 'talk'; D.friend = id; D.x = fr.x; D.z = fr.z; break; } }
      if (!D.act && G.kids) for (const k of G.kids) { if (k.rig && dist2(k.x, k.z, p.x, p.z) < 6.25) { D.act = 'kid'; D.kid = k.id; D.x = k.x; D.z = k.z; break; } }
      G.audio.sfx('click');
    }
    G.dest = D; G.destMark.position.set(D.x, p.y + 0.06, D.z); G.destMark.visible = !follow;
  } else if (G.dest && G.dest.follow && !f) G.clearDest();
  if (G.destMark.visible) { const k = 1 + Math.sin(G.time * 6) * 0.12; G.destMark.scale.set(k, 1, k); }
};

BT.Game.prototype.room = function () { return this.inside === 'tunnel' ? this.tunnel : this.inside ? this.interior : null; };
