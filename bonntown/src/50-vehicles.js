/* ===== BONNTOWN vehicles: an original lineup with made-up brands and no real badges.
   Open-top off-roaders, boxy retro 4x4s, sleek luxury cars, a roadster, a beach buggy.
   Arcade physics with suspension you can see, ramps, airtime and soft bumps. ===== */

BT.CARS = {
  scout: { name: 'Trailhound Scout', brand: 'Trailhound', kind: 'Open-top off-roader', L: 4.2, Wd: 2.0, H: 1.25, cab: 'open', max: 19, acc: 9, off: 0.95, colors: ['#ff6a4a', '#ffd23c', '#2fb88a', '#3a7ae8', '#ffffff', '#3a4a3a'], wheelR: 0.48 },
  ridgeback: { name: 'Ridgeback 4x4', brand: 'Ridgeback', kind: 'Retro two-door 4x4', L: 4.4, Wd: 2.0, H: 1.3, cab: 'boxy', roof2: '#ffffff', max: 20, acc: 9.5, off: 0.92, colors: ['#2fb6d8', '#ff8a3d', '#e84a4a', '#7ad04a', '#f2e2b0', '#1d3a6e'], wheelR: 0.47 },
  aurelia: { name: 'Aurelia Grand', brand: 'Aurelia', kind: 'Luxury sedan', L: 4.9, Wd: 1.95, H: 0.95, cab: 'sedan', max: 24, acc: 10, off: 0.6, colors: ['#1e2230', '#c0c0c8', '#ffffff', '#7a1e2e', '#1d3a6e', '#2d5a3a'], wheelR: 0.38 },
  summit: { name: 'Aurelia Summit', brand: 'Aurelia', kind: 'Luxury SUV', L: 4.7, Wd: 2.0, H: 1.35, cab: 'suv', max: 22, acc: 9, off: 0.85, colors: ['#1e2230', '#ffffff', '#c0c0c8', '#4a4a52', '#d8c8a8', '#2fb6d8'], wheelR: 0.44 },
  sundance: { name: 'Sundance Roadster', brand: 'Sundance', kind: 'Convertible sports car', L: 4.3, Wd: 1.9, H: 0.8, cab: 'roadster', max: 27, acc: 12, off: 0.55, colors: ['#e84a4a', '#ffd23c', '#ff6fae', '#2fb6d8', '#ffffff', '#ff8a3d'], wheelR: 0.36 },
  buggy: { name: 'Dune Darter', brand: 'Saltflat', kind: 'Beach buggy', L: 3.4, Wd: 1.9, H: 0.7, cab: 'buggy', max: 19, acc: 11, off: 1.0, colors: ['#ff8a3d', '#7ad04a', '#ff6fae', '#2fb6d8', '#ffd23c', '#c04ad8'], wheelR: 0.5 },
  wagon: { name: 'Pelican Wagon', brand: 'Pelican', kind: 'Family van', L: 4.8, Wd: 2.0, H: 1.45, cab: 'van', max: 17, acc: 7, off: 0.6, colors: ['#ffffff', '#a8dcc6', '#f6dc8a', '#c8b8e8', '#f4a38b'], wheelR: 0.4 },
  cart: { name: 'Gull Cart', brand: 'Pelican', kind: 'Beach cart', L: 2.6, Wd: 1.4, H: 0.9, cab: 'cart', max: 9, acc: 6, off: 0.95, colors: ['#ffffff', '#ffd23c', '#2fb6d8'], wheelR: 0.28 }
};

/* Build a car mesh. Returns { root, body, wheels[], lights } */
BT.buildCarMesh = function (kind, color) {
  const C = BT.CARS[kind];
  const root = new THREE.Group(); root.name = 'car_' + kind;
  const body = new THREE.Group(); root.add(body);
  const L = C.L, Wd = C.Wd, H = C.H;
  const paint = new THREE.MeshPhysicalMaterial({ color, roughness: 0.34, metalness: 0.55, clearcoat: 1, clearcoatRoughness: 0.05 });
  paint.userData.envBase = 1.15;
  const trim = new THREE.MeshStandardMaterial({ color: 0x1a1c20, roughness: 0.55, metalness: 0.25 });
  const chrome = new THREE.MeshStandardMaterial({ color: 0xf2f4f6, roughness: 0.06, metalness: 1 });
  chrome.userData.envBase = 1.3;
  const glass = new THREE.MeshStandardMaterial({ color: 0x0b1620, roughness: 0.03, metalness: 0.85, transparent: true, opacity: 0.84 });
  glass.userData.envBase = 1.4;
  const seat = new THREE.MeshStandardMaterial({ color: 0x8a5a3a, roughness: 0.7 });
  const roofM = C.roof2 ? new THREE.MeshStandardMaterial({ color: C.roof2, roughness: 0.4, metalness: 0.2 }) : paint;
  const head = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff2c8, emissiveIntensity: 0.3, roughness: 0.2 });
  const tail = new THREE.MeshStandardMaterial({ color: 0xc81e1e, emissive: 0xff2a2a, emissiveIntensity: 0.4, roughness: 0.3 });
  const add = (geo, mat, x, y, z, rx, ry, rz) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx || 0, ry || 0, rz || 0); m.castShadow = true; body.add(m); return m; };
  const bx = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const rb = (w, h, d, r) => BT.roundBox(w, h, d, r === undefined ? 0.12 : r, 3);
  const wr = C.wheelR;
  const base = wr + 0.12; // floor height
  const cab = C.cab;
  if (cab === 'buggy') {
    add(rb(Wd * 0.7, 0.35, L * 0.85, 0.12), paint, 0, base + 0.1, 0);
    add(bx(Wd * 0.75, 0.3, L * 0.35), paint, 0, base + 0.25, L * 0.32, -0.25);
    for (const s of [-1, 1]) { add(new THREE.CylinderGeometry(0.05, 0.05, 1.2, 6), trim, s * 0.6, base + 0.85, -0.2, 0.15, 0, 0); add(new THREE.CylinderGeometry(0.05, 0.05, 1.3, 6), trim, s * 0.6, base + 0.8, 0.5, -0.35, 0, 0); }
    add(bx(1.3, 0.08, 0.08), trim, 0, base + 1.42, 0.05); add(bx(1.3, 0.08, 0.08), trim, 0, base + 1.4, -0.3);
    add(bx(0.55, 0.5, 0.15), seat, 0.3, base + 0.55, -0.35); add(bx(0.55, 0.5, 0.15), seat, -0.3, base + 0.55, -0.35);
    add(new THREE.CylinderGeometry(0.35, 0.35, 0.25, 12), trim, 0, base + 0.55, -L * 0.42, Math.PI / 2, 0, 0);
  } else if (cab === 'cart') {
    add(rb(Wd, 0.3, L, 0.1), paint, 0, base + 0.1, 0);
    add(rb(Wd, 0.5, 0.5, 0.12), paint, 0, base + 0.4, L * 0.38);
    add(bx(Wd * 0.9, 0.5, 0.5), seat, 0, base + 0.5, -0.2);
    for (const [x, z] of [[-0.62, 0.55], [0.62, 0.55], [-0.62, -0.9], [0.62, -0.9]]) add(new THREE.CylinderGeometry(0.04, 0.04, 1.5, 6), chrome, x, base + 1.0, z);
    add(bx(Wd + 0.15, 0.08, L * 0.75), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 }), 0, base + 1.75, -0.15);
    add(bx(Wd * 0.85, 0.5, 0.05), glass, 0, base + 1.1, 0.6, -0.15);
  } else {
    // lower body
    const lowH = cab === 'roadster' || cab === 'sedan' ? 0.55 : 0.7;
    add(rb(Wd, lowH, L, 0.18), paint, 0, base + lowH / 2, 0);
    add(rb(Wd * 0.99, 0.06, L * 0.97, 0.03), trim, 0, base + 0.04, 0); // rocker sill
    // hood slope
    const hoodLen = cab === 'van' ? 0.9 : cab === 'roadster' ? L * 0.42 : cab === 'sedan' ? L * 0.32 : L * 0.3;
    // wheel arches
    for (const z of [L * 0.31, -L * 0.31]) for (const s of [-1, 1]) add(new THREE.CylinderGeometry(wr + 0.12, wr + 0.12, 0.12, 14, 1, false, 0, Math.PI), cab === 'scout' || cab === 'boxy' ? trim : paint, s * (Wd / 2 + 0.01), base + 0.02, z, 0, 0, Math.PI / 2);
    // bumpers and grille (original mesh grille, no real badges)
    add(rb(Wd + 0.06, 0.22, 0.24, 0.09), cab === 'sedan' || cab === 'suv' ? chrome : trim, 0, base + 0.05, L / 2 + 0.04);
    add(rb(Wd + 0.06, 0.22, 0.24, 0.09), cab === 'sedan' || cab === 'suv' ? chrome : trim, 0, base + 0.05, -L / 2 - 0.04);
    add(bx(Wd * 0.55, lowH * 0.55, 0.04), trim, 0, base + lowH * 0.55, L / 2 + 0.01);
    for (let i = 0; i < 4; i++) add(bx(Wd * 0.53, 0.025, 0.05), chrome, 0, base + lowH * 0.35 + i * lowH * 0.11, L / 2 + 0.02);
    // lights
    const lightShape = cab === 'boxy' || cab === 'scout' ? new THREE.CylinderGeometry(0.13, 0.13, 0.05, 6) : bx(0.42, 0.12, 0.05);
    for (const s of [-1, 1]) {
      const hl = add(lightShape, head, s * (Wd / 2 - 0.3), base + lowH * 0.68, L / 2 + 0.02, cab === 'boxy' || cab === 'scout' ? Math.PI / 2 : 0, 0, cab === 'boxy' || cab === 'scout' ? Math.PI / 6 : 0);
      add(bx(0.36, 0.14, 0.05), tail, s * (Wd / 2 - 0.28), base + lowH * 0.7, -L / 2 - 0.02);
    }
    // cabin / upper body
    if (cab === 'open' || cab === 'scout') {
      add(bx(Wd * 0.92, 0.5, 0.06), glass, 0, base + lowH + 0.25, L * 0.18, -0.2);
      add(bx(Wd * 0.95, 0.06, 0.06), trim, 0, base + lowH + 0.52, L * 0.16);
      // roll cage
      for (const s of [-1, 1]) { add(new THREE.CylinderGeometry(0.05, 0.05, 1.05, 8), trim, s * (Wd / 2 - 0.12), base + lowH + 0.5, -L * 0.18); add(new THREE.CylinderGeometry(0.045, 0.045, L * 0.36, 8), trim, s * (Wd / 2 - 0.12), base + lowH + 1.0, 0, Math.PI / 2, 0, 0); }
      add(new THREE.CylinderGeometry(0.05, 0.05, Wd - 0.2, 8), trim, 0, base + lowH + 1.02, -L * 0.18, 0, 0, Math.PI / 2);
      for (const z of [0.05, -0.75]) { add(bx(0.55, 0.5, 0.12), seat, 0.42, base + lowH + 0.15, z); add(bx(0.55, 0.5, 0.12), seat, -0.42, base + lowH + 0.15, z); }
      add(new THREE.CylinderGeometry(wr + 0.02, wr + 0.02, 0.26, 16), trim, 0, base + lowH * 0.6, -L / 2 - 0.2, Math.PI / 2, 0, 0); // spare tyre
      add(new THREE.CylinderGeometry(wr * 0.6, wr * 0.6, 0.27, 12), chrome, 0, base + lowH * 0.6, -L / 2 - 0.2, Math.PI / 2, 0, 0);
    } else if (cab === 'boxy') {
      const cl = L * 0.55;
      add(rb(Wd * 0.96, 0.75, cl, 0.08), glass, 0, base + lowH + 0.37, -L * 0.1);
      add(rb(Wd * 0.99, 0.1, cl + 0.06, 0.04), roofM, 0, base + lowH + 0.78, -L * 0.1);
      for (const s of [-1, 1]) { add(bx(0.06, 0.75, 0.1), roofM, s * Wd * 0.48, base + lowH + 0.37, -L * 0.1 + cl / 2); add(bx(0.06, 0.75, 0.1), roofM, s * Wd * 0.48, base + lowH + 0.37, -L * 0.1 - cl / 2); add(bx(0.06, 0.75, 0.1), roofM, s * Wd * 0.48, base + lowH + 0.37, -L * 0.1); }
      add(bx(Wd + 0.02, 0.08, L * 0.95), roofM, 0, base + lowH - 0.05, 0); // two-tone stripe
      add(new THREE.CylinderGeometry(wr, wr, 0.26, 16), trim, 0, base + lowH * 0.7, -L / 2 - 0.2, Math.PI / 2, 0, 0);
    } else if (cab === 'roadster') {
      add(bx(Wd * 0.9, 0.38, 0.05), glass, 0, base + lowH + 0.17, L * 0.06, -0.55);
      for (const s of [-1, 1]) add(bx(0.5, 0.45, 0.12), seat, s * 0.4, base + lowH + 0.1, -L * 0.15);
      add(bx(Wd * 0.9, 0.12, L * 0.3), paint, 0, base + lowH + 0.02, -L * 0.36);
      add(bx(Wd * 0.85, 0.05, 0.3), trim, 0, base + lowH + 0.15, -L * 0.48); // little spoiler
    } else {
      // sedan, suv, van: glasshouse
      const cl = cab === 'sedan' ? L * 0.46 : cab === 'suv' ? L * 0.62 : L * 0.78;
      const ch = cab === 'sedan' ? 0.55 : cab === 'suv' ? 0.68 : 0.8;
      const cz = cab === 'sedan' ? -L * 0.06 : cab === 'suv' ? -L * 0.08 : -L * 0.06;
      add(rb(Wd * 0.9, ch, cl, cab === 'sedan' ? 0.22 : 0.12), glass, 0, base + lowH + ch / 2, cz);
      add(rb(Wd * 0.92, 0.08, cl * (cab === 'sedan' ? 0.72 : 0.98), 0.04), roofM, 0, base + lowH + ch + 0.03, cz - (cab === 'sedan' ? 0.1 : 0));
      for (const s of [-1, 1]) for (const f of [-0.5, 0, 0.5]) add(bx(0.06, ch, 0.1), paint, s * Wd * 0.45, base + lowH + ch / 2, cz + f * cl);
      if (cab === 'suv') { for (const s of [-1, 1]) add(bx(0.05, 0.05, cl), chrome, s * Wd * 0.4, base + lowH + ch + 0.12, cz); }
      if (cab === 'van') add(bx(0.05, 0.05, cl * 0.7), chrome, 0, base + lowH + ch + 0.1, cz);
      if (cab === 'sedan') add(bx(Wd * 0.95, 0.04, 0.1), chrome, 0, base + lowH + 0.01, L * 0.17);
    }
    // side mirrors and door lines
    for (const s of [-1, 1]) { add(bx(0.18, 0.1, 0.12), paint, s * (Wd / 2 + 0.08), base + lowH + 0.12, L * 0.12); add(bx(0.01, lowH * 0.7, 0.02), trim, s * (Wd / 2 + 0.005), base + lowH * 0.5, L * 0.0); }
  }
  // steering wheel
  add(new THREE.TorusGeometry(0.17, 0.025, 6, 16), trim, cab === 'buggy' || cab === 'cart' ? 0 : 0.42, base + (cab === 'roadster' || cab === 'sedan' ? 0.85 : 1.0), cab === 'cart' ? 0.35 : L * 0.05, -0.9, 0, 0);
  // wheels
  const wheels = [];
  const tireM = new THREE.MeshStandardMaterial({ color: 0x18181a, roughness: 0.92 });
  const rimM = cab === 'scout' || cab === 'boxy' || cab === 'buggy' ? new THREE.MeshStandardMaterial({ color: 0x2a2a2e, roughness: 0.4, metalness: 0.6 }) : chrome;
  const tw = cab === 'scout' || cab === 'boxy' || cab === 'buggy' ? 0.42 : 0.28;
  const wz = cab === 'cart' ? L * 0.34 : L * 0.31;
  for (const [x, z, front] of [[1, wz, 1], [-1, wz, 1], [1, -wz, 0], [-1, -wz, 0]]) {
    const pivot = new THREE.Group(); pivot.position.set(x * (Wd / 2 - tw / 2 + 0.04), wr, z);
    const spin = new THREE.Group(); pivot.add(spin);
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(wr * 0.97, wr * 0.97, tw, 22), tireM); tire.rotation.z = Math.PI / 2; tire.castShadow = true; spin.add(tire);
    for (const sx of [-1, 1]) { const wall = new THREE.Mesh(new THREE.TorusGeometry(wr * 0.82, wr * 0.16, 8, 22), tireM); wall.rotation.y = Math.PI / 2; wall.position.x = sx * tw * 0.42; spin.add(wall); }
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(wr * 0.58, wr * 0.58, tw + 0.02, 10), rimM); rim.rotation.z = Math.PI / 2; spin.add(rim);
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(tw + 0.03, wr * 1.05, 0.08), rimM); spin.add(spoke);
    root.add(pivot);
    wheels.push({ pivot, spin, front: !!front });
  }
  // join still parts that share a paint, trim, chrome or glass material: far fewer draw calls per car
  BT.mergeStatic(body); for (const w of wheels) BT.mergeStatic(w.spin);
  // contact shadow
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(Wd * 1.5, L * 1.25), BT.mats.blob); blob.rotation.x = -Math.PI / 2; blob.position.y = 0.04; root.add(blob);
  return { root, body, wheels, head, tail, paint, floor: base, seatY: base + (cab === 'roadster' || cab === 'sedan' ? 0.22 : 0.35), seatX: cab === 'buggy' || cab === 'cart' ? 0.3 : 0.42, seatZ: cab === 'cart' ? -0.2 : cab === 'boxy' || cab === 'scout' ? 0.0 : -L * 0.08 };
};

/* ---------- a drivable car ---------- */
BT.Car = function (world, kind, color, x, z, ry, opts) {
  const c = this;
  c.W = world; c.kind = kind; c.spec = BT.CARS[kind]; c.color = color;
  c.mesh = BT.buildCarMesh(kind, color);
  world.E.scene.add(c.mesh.root);
  c.x = x; c.z = z; c.ry = ry || 0; c.y = world.groundAt(x, z, 5); c.vy = 0;
  c.speed = 0; c.steer = 0; c.air = false; c.airT = 0; c.spin = 0; c.pitch = 0; c.roll = 0; c.bounce = 0; c.bv = 0;
  c.drivable = !(opts && opts.traffic);
  c.traffic = !!(opts && opts.traffic);
  c.id = (opts && opts.id) || 'car' + Math.floor(Math.random() * 1e6);
  c.turbo = 1; c.boosting = 0;
  c.r = c.spec.Wd * 0.5;
  c.update(0, null);
};
BT.Car.prototype.setColor = function (col) { this.color = col; this.mesh.paint.color.set(col); };
BT.Car.prototype.circles = function () {
  const off = this.spec.L / 2 - this.r * 0.9, s = Math.sin(this.ry), co = Math.cos(this.ry);
  return [[this.x + s * off, this.z + co * off], [this.x - s * off, this.z - co * off]];
};
/* ctl: { throttle -1..1, steer -1..1, brake bool, boost bool, perks } */
BT.Car.prototype.update = function (dt, ctl, env) {
  const c = this, S = c.spec, W = c.W;
  if (dt > 0 && ctl) {
    const perkDrive = ctl.perk === 'drive';
    const ground = W.groundAt(c.x, c.z, c.y + 0.4, 0.9);
    const onSand = c.z > 112 && ground < 0.6 && !W.isPaved(c.x, c.z, c.y);
    let max = S.max * (perkDrive ? 1.1 : 1) * (onSand ? S.off : 1) * (env && env.difficulty === 'easy' ? 0.85 : 1);
    if (c.boosting > 0) { max *= 1.35; c.boosting -= dt; }
    // throttle and brakes
    let t = ctl.throttle;
    const fwd = c.speed;
    if (ctl.brake) t = fwd > 0.5 ? -1 : fwd < -0.5 ? 1 : 0;
    let a = 0;
    if (t > 0) a = fwd < -0.5 ? 18 : S.acc * t * (c.boosting > 0 ? 1.6 : 1);
    else if (t < 0) a = fwd > 0.5 ? -18 * -t : -S.acc * 0.6 * -t;
    if (c.air) a *= 0.1;
    c.speed += a * dt;
    // drag and rolling resistance
    c.speed -= c.speed * (onSand ? 0.5 : 0.18) * dt;
    if (t === 0 && !c.air) c.speed -= Math.sign(c.speed) * Math.min(Math.abs(c.speed), 3.2 * dt);
    c.speed = clamp(c.speed, -9, max);
    // steering: sharper when slow, gentler when fast
    // steering: an arcade turn rate that is tight at low speed and calm at high speed,
    // so a full turn at a corner takes about a second and the car never spins out
    const sp = Math.abs(c.speed), sAmt = 0.62 - Math.min(0.3, sp / 110);
    c.steer = damp(c.steer, ctl.steer * sAmt, perkDrive ? 12 : 10, dt);
    if (!c.air && sp > 0.15) {
      const rate = Math.min(sp / 2.4, 2.3 - Math.min(0.9, Math.max(0, sp - 8) / 14)) * (perkDrive ? 1.1 : 1); // rad/s at full lock
      c.ry -= Math.sign(c.speed) * (c.steer / 0.62) * rate * dt;
    }
    if (ctl.boost && c.turbo >= 1 && !c.air) { c.boosting = 2; c.turbo = 0; c.boosts = (c.boosts || 0) + 1; BT.bus.emit('sfx', { name: 'turbo' }); }
    c.turbo = Math.min(1, c.turbo + dt / (ctl.perk === 'tinker' ? 5 : 10));
    // move
    const nx = c.x + Math.sin(c.ry) * c.speed * dt, nz = c.z + Math.cos(c.ry) * c.speed * dt;
    // don't drive into deep water
    if (W.terrain(nx, nz) < BT.WORLD.WATER_Y - 0.55 && W.groundAt(nx, nz, c.y + 0.4, 0.9) < -0.2) { c.speed *= -0.3; BT.bus.emit('toast', { text: 'Too deep for wheels. Hop out and swim!', key: 'deep' }); }
    else { c.x = nx; c.z = nz; }
    // collisions: two circles along the body
    let hit = false, hitSpeed = Math.abs(c.speed);
    for (let pass = 0; pass < 2; pass++) {
      const cs = c.circles();
      for (let i = 0; i < 2; i++) {
        const p = { x: cs[i][0], z: cs[i][1] };
        if (W.collide(p, c.r, c.y, 1.4, 0.45)) { c.x += p.x - cs[i][0]; c.z += p.z - cs[i][1]; hit = true; }
      }
    }
    if (env && env.cars) for (const o of env.cars) {
      if (o === c) continue; const dx = c.x - o.x, dz = c.z - o.z, d2 = dx * dx + dz * dz, rr = (S.L + o.spec.L) * 0.42;
      if (d2 < rr * rr && d2 > 1e-6) { const d = Math.sqrt(d2), push = (rr - d) * 0.5; c.x += (dx / d) * push; c.z += (dz / d) * push; if (!o.traffic || true) { o.x -= (dx / d) * push * (o.traffic ? 0.2 : 1); o.z -= (dz / d) * push * (o.traffic ? 0.2 : 1); } hit = true; o.speed *= 0.6; }
    }
    if (hit) { if (hitSpeed > 4) { BT.bus.emit('carhit', { speed: hitSpeed, car: c }); c.bv -= hitSpeed * 0.04; } c.speed *= 0.45; }
    // vertical: follow ground, fly off ramps
    const g = W.groundAt(c.x, c.z, c.y + 0.4, 0.9);
    if (!c.air) {
      const gv = dt > 0 ? (g - c.y) / dt : 0;
      if (g < c.y - 0.35) { c.air = true; c.airT = 0; c.vy = Math.max(0, c.lastGv || 0); if (c.onRamp) c.vy = Math.max(c.vy, 4.5 + Math.abs(c.speed) * 0.18); c.spin = 0; } // stunt ramps always give a good jump
      else { c.y = g; c.lastGv = gv; c.vy = 0; }
      const [, ramp] = W.rampHeight(c.x, c.z); c.onRamp = !!(ramp && ramp.stunt);
    }
    if (c.air) {
      c.airT += dt; c.vy -= 20 * dt; c.y += c.vy * dt;
      c.ry -= c.steer * 1.2 * dt; c.spin += c.steer * 1.2 * dt;
      if (c.y <= g) { c.y = g; c.air = false; BT.bus.emit('carland', { car: c, airT: c.airT, spin: c.spin }); c.bv -= Math.min(0.25, c.airT * 0.25); c.lastGv = 0; }
    }
    // suspension feel
    c.bv += (-c.bounce * 60 - c.bv * 8) * dt; c.bounce += c.bv * dt;
    c.pitch = damp(c.pitch, clamp(-a * 0.004, -0.06, 0.06) + (c.air ? -c.vy * 0.01 : 0), 6, dt);
    c.roll = damp(c.roll, clamp(c.steer * c.speed * 0.012, -0.09, 0.09), 6, dt);
  }
  // apply transforms
  const m = c.mesh;
  m.root.position.set(c.x, c.y, c.z);
  m.root.rotation.set(0, c.ry, 0);
  m.body.position.y = c.bounce;
  m.body.rotation.set(c.pitch, 0, c.roll);
  const wr = c.spec.wheelR;
  for (const w of m.wheels) { w.spin.rotation.x += (c.speed * (dt || 0)) / wr; if (w.front) w.pivot.rotation.y = c.steer * 1.4; w.pivot.position.y = wr + (c.air ? -0.12 : 0); }
};
BT.Car.prototype.dispose = function () { this.mesh.root.parent && this.mesh.root.parent.remove(this.mesh.root); this.mesh.root.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material !== BT.mats.blob) o.material.dispose(); }); };

/* ---------- traffic on the street grid ---------- */
BT.Traffic = function (world, count) {
  const T = this; T.W = world; T.cars = [];
  const S = BT.WORLD, rnd = BT.RNG(29);
  const kinds = ['aurelia', 'summit', 'ridgeback', 'scout', 'wagon', 'sundance', 'wagon', 'aurelia', 'summit'];
  for (let i = 0; i < count; i++) {
    const k = kinds[i % kinds.length];
    const horiz = rnd.chance(0.5);
    const ix = rnd.int(0, S.X.length - 2), iz = rnd.int(0, S.Z.length - 1);
    const node = horiz ? { ix, iz } : { ix: rnd.int(0, S.X.length - 1), iz: rnd.int(0, S.Z.length - 2) };
    const dir = horiz ? [1, 0] : [0, 1];
    const c = new BT.Car(world, k, rnd.pick(BT.CARS[k].colors), 0, 0, 0, { traffic: true });
    c.ai = { node, dir, s: rnd.range(10, 50), v: rnd.range(8, 11), base: rnd.range(8.5, 11.5), honkT: 0, wait: 0 };
    T.cars.push(c);
    T.place(c, 0);
  }
};
BT.Traffic.prototype.segLen = function (ai) { const S = BT.WORLD; return ai.dir[0] ? S.X[ai.node.ix + 1] - S.X[ai.node.ix] : S.Z[ai.node.iz + 1] - S.Z[ai.node.iz]; };
BT.Traffic.prototype.place = function (c, dt) {
  const S = BT.WORLD, ai = c.ai;
  const nx = S.X[ai.node.ix], nz = S.Z[ai.node.iz];
  const len = this.segLen(ai);
  // travelling forward along +dir from node, or backward (-dir) from the far node
  const sign = ai.back ? -1 : 1;
  const startX = ai.back ? nx + ai.dir[0] * len : nx, startZ = ai.back ? nz + ai.dir[1] * len : nz;
  const fx = ai.dir[0] * sign, fz = ai.dir[1] * sign;
  const rx = -fz, rz = fx; // right-hand lane
  const tx = startX + fx * ai.s + rx * 3, tz = startZ + fz * ai.s + rz * 3;
  const ry = Math.atan2(fx, fz);
  if (dt > 0) { c.speed = ai.v; c.x = tx; c.z = tz; c.ry = dampAng(c.ry, ry, 8, dt); }
  else { c.x = tx; c.z = tz; c.ry = ry; }
  c.y = 0.02;
};
BT.Traffic.prototype.update = function (dt, player, playerCar, cam, parked) {
  const S = BT.WORLD;
  for (const c of this.cars) {
    const ai = c.ai;
    // look ahead for the player, the player's car and other traffic
    const fx = Math.sin(c.ry), fz = Math.cos(c.ry);
    let blocked = false;
    const check = (x, z, r) => { const dx = x - c.x, dz = z - c.z; const ahead = dx * fx + dz * fz, side = Math.abs(dx * fz - dz * fx); if (ahead > 0 && ahead < 11 && side < r) blocked = true; };
    if (player) check(player.x, player.z, 2.2);
    if (playerCar) check(playerCar.x, playerCar.z, 2.8);
    for (const o of this.cars) if (o !== c) check(o.x, o.z, 2.2);
    if (parked && ai.wait < 6) for (const o of parked) if (o !== playerCar) check(o.x, o.z, 2.4);
    if (blocked) { ai.v = Math.max(0, ai.v - 22 * dt); ai.wait += dt; if (ai.wait > 3 && ai.honkT <= 0 && player && dist2(c.x, c.z, player.x, player.z) < 900) { ai.honkT = 6; BT.bus.emit('sfx', { name: 'npchonk', x: c.x, z: c.z }); } }
    else { ai.v = Math.min(ai.base, ai.v + 5 * dt); ai.wait = 0; }
    ai.honkT -= dt;
    ai.s += ai.v * dt;
    const len = this.segLen(ai);
    if (ai.s >= len - 3) {
      // arrive at the next intersection: pick a new direction (never a U-turn, stay on the grid)
      const sign = ai.back ? -1 : 1;
      const cur = [ai.dir[0] * sign, ai.dir[1] * sign];
      const nIx = ai.node.ix + (ai.back ? 0 : ai.dir[0]), nIz = ai.node.iz + (ai.back ? 0 : ai.dir[1]);
      const opts = [];
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (d[0] === -cur[0] && d[1] === -cur[1]) continue;
        const tx = nIx + d[0], tz = nIz + d[1];
        if (tx < 0 || tx >= S.X.length || tz < 0 || tz >= S.Z.length) continue;
        opts.push(d);
      }
      const d = opts.length ? opts[Math.floor(Math.random() * opts.length)] : [-cur[0], -cur[1]];
      if (d[0] > 0 || d[1] > 0) { ai.node = { ix: nIx, iz: nIz }; ai.dir = d; ai.back = false; }
      else { ai.node = { ix: nIx + d[0], iz: nIz + d[1] }; ai.dir = [-d[0], -d[1]]; ai.back = true; }
      ai.s = 3;
    }
    this.place(c, dt);
    c.update(dt, null);
    const far = cam && Math.abs(c.x - cam.x) + Math.abs(c.z - cam.z) > 220;
    c.mesh.root.visible = !far;
  }
};
