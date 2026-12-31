/* ===== BONNTOWN world: Downtown 2026 on the Gulf waterfront =====
   A 350 m street grid, a beach with a boardwalk and pier, Liberty Green (where 1776
   and 2026 meet), Honeynewt Tower with its glass elevator, the stunt plaza, Bonntown
   Motors and the boutique you can walk into. Everything is generated in code. */

BT.WORLD = {
  X: [-165, -95, -25, 45, 115, 185], // north-south road centre lines
  Z: [-190, -120, -50, 20, 90], // east-west road centre lines (90 = Ocean Boulevard)
  ROAD: 12, WALK: 4,
  WATER_Y: -0.35,
  BOUNDS: { minx: -235, maxx: 250, minz: -255, maxz: 330 },
  PIER: { x: 80, z0: 104, z1: 252, w: 10, y: 1.6 },
  JETTY: { x: -140, z0: 112, z1: 214 }
};

/* Shop names are all original to Bonntown. */
BT.SHOPS = ['Sunny Side Café', 'Bonntown Boutique', 'Slice of Sunshine', 'Seashell Books', 'Scoop Dreams', 'Pawsome Pets', 'Tidepool Toys', 'Paper Lantern Noodles', 'Bonntown Bakery', 'Tickled Pink Salon', 'The Gearbox', 'Wavelength Records', 'Compass Rose Maps', 'Honeydew Smoothies', 'Starboard Surf Co.', 'Liberty Lanes', 'Honeynewt Tower', 'Bonntown Motors', 'Lighthouse Diner', 'Gulf Breeze Gym', 'Pocket Garden', 'Moonbeam Cinema', 'Copper Kettle Tea', 'Pixel Palace Arcade', 'Your Lot'];

BT.World = function (engine, save) {
  const W = this;
  W.E = engine;
  const S = BT.WORLD;
  W.group = new THREE.Group(); W.group.name = 'world';
  engine.scene.add(W.group);
  W.solids = []; // AABBs: walls and walkable tops
  W.ramps = [];
  W.cells = new Map();
  W.pois = []; // for the map: {x,z,kind,name}
  W.lots = []; // building footprints for the map
  W.palms = [];
  W.lamps = [];
  W.dyn = []; // per-frame animated things
  W.triggers = []; // interactive spots {x,z,r,label,kind,fn}
  W.spawn = { x: 22, z: 104, ry: Math.PI };
  const rnd = BT.RNG(1776);
  const B = new BT.Batch();
  const M = BT.mats;

  /* ---------- collision registry ---------- */
  W.addSolid = function (minx, maxx, minz, maxz, top, opts) {
    const s = { minx, maxx, minz, maxz, top, bottom: (opts && opts.bottom) || 0, walk: !(opts && opts.noWalk), soft: !!(opts && opts.soft), tag: opts && opts.tag };
    W.solids.push(s);
    const c0x = Math.floor(minx / 20), c1x = Math.floor(maxx / 20), c0z = Math.floor(minz / 20), c1z = Math.floor(maxz / 20);
    for (let cx = c0x; cx <= c1x; cx++) for (let cz = c0z; cz <= c1z; cz++) { const k = cx + ',' + cz; if (!W.cells.has(k)) W.cells.set(k, []); W.cells.get(k).push(s); }
    return s;
  };
  W.bounceAt = function (x, z, y) { for (const sd of W.near(x, z, 0.5)) if (sd.tag === 'bounce' && x > sd.minx && x < sd.maxx && z > sd.minz && z < sd.maxz && Math.abs(sd.top - y) < 0.15) return sd; return null; };
  W.near = function (x, z, r) {
    const out = new Set();
    const c0x = Math.floor((x - r) / 20), c1x = Math.floor((x + r) / 20), c0z = Math.floor((z - r) / 20), c1z = Math.floor((z + r) / 20);
    for (let cx = c0x; cx <= c1x; cx++) for (let cz = c0z; cz <= c1z; cz++) { const a = W.cells.get(cx + ',' + cz); if (a) for (const s of a) out.add(s); }
    return out;
  };
  /* ramp: rises along +dir from h0 to h1 over its length */
  W.addRamp = function (x, z, w, len, ry, h1, color, opts) {
    const r = { x, z, w, len, ry, h1, cos: Math.cos(ry), sin: Math.sin(ry), stunt: !(opts && opts.noStunt) };
    W.ramps.push(r);
    // a solid back wall at the high end, so you can't walk through the ramp from behind
    // (kept a little lower than the top so cars driving up the slope never catch on it)
    const ex = x + r.sin * (len / 2 + 0.4), ez = z + r.cos * (len / 2 + 0.4), ax = Math.abs(r.cos) > 0.5;
    if (h1 >= 1.5) W.addSolid(ax ? ex - w / 2 : ex - 0.4, ax ? ex + w / 2 : ex + 0.4, ax ? ez - 0.4 : ez - w / 2, ax ? ez + 0.4 : ez + w / 2, h1 * 0.7, { noWalk: true });
    // wedge geometry
    const g = new THREE.BufferGeometry();
    const hw = w / 2, hl = len / 2;
    const v = [-hw, 0, -hl, hw, 0, -hl, hw, 0, hl, -hw, 0, hl, -hw, h1, hl, hw, h1, hl];
    const idx = [0, 2, 1, 0, 3, 2, 0, 1, 5, 0, 5, 4, 3, 4, 5, 3, 5, 2, 0, 4, 3, 1, 2, 5];
    const pos = []; for (const i of idx) pos.push(v[i * 3], v[i * 3 + 1], v[i * 3 + 2]);
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
    B.add('vc', g, BT.M4(x, 0, z, ry), color || '#f2a33a');
    // stripes on the slope
    for (let i = 0; i < 3; i++) { const t = (i + 0.5) / 3; B.add('vc', new THREE.BoxGeometry(w * 0.98, 0.03, 0.4), BT.M4(x + r.sin * (t - 0.5) * len, h1 * t + 0.03, z + r.cos * (t - 0.5) * len, ry, 1, 1, 1, -Math.atan2(h1, len)), '#ffffff'); }
    return r;
  };
  W.rampHeight = function (x, z) {
    let best = -Infinity, which = null;
    for (const r of W.ramps) {
      const dx = x - r.x, dz = z - r.z;
      const lz = dx * r.sin + dz * r.cos, lx = dx * r.cos - dz * r.sin;
      if (Math.abs(lx) <= r.w / 2 && Math.abs(lz) <= r.len / 2) { const h = ((lz + r.len / 2) / r.len) * r.h1; if (h > best) { best = h; which = r; } }
    }
    return [best, which];
  };
  /* natural ground: city at 0, beach sloping into the Gulf, hills at the edges */
  W.terrain = function (x, z) {
    let y = 0;
    if (z > 112) y = z < 140 ? 0.25 - (z - 112) * 0.012 : Math.max(-3.2, -0.09 - (z - 140) * 0.045);
    const ex = Math.max(0, -186 - x, x - 202), ez = Math.max(0, -206 - z);
    if (ex > 0 || ez > 0) y += Math.min(28, Math.pow(Math.max(ex, ez), 1.25) * 0.35);
    return y;
  };
  /* highest walkable surface at (x,z) not above refY + step */
  W.groundAt = function (x, z, refY, step) {
    step = step === undefined ? 0.6 : step;
    let y = W.terrain(x, z);
    const [rh] = W.rampHeight(x, z); if (rh > y && rh <= refY + step + 0.6) y = rh;
    for (const s of W.near(x, z, 0)) {
      if (!s.walk) continue;
      if (x >= s.minx && x <= s.maxx && z >= s.minz && z <= s.maxz && s.top <= refY + step && s.top > y) y = s.top;
    }
    if (W.elevator && W.elevator.contains(x, z) && W.elevator.y <= refY + step && W.elevator.y > y) y = W.elevator.y;
    return y;
  };
  /* push a circle out of anything taller than a step */
  W.collide = function (pos, r, feetY, height, step, onHit) {
    step = step === undefined ? 0.5 : step;
    let hit = false;
    for (const s of W.near(pos.x, pos.z, r + 1)) {
      if (s.top <= feetY + step || s.bottom >= feetY + height) continue;
      const cx = clamp(pos.x, s.minx, s.maxx), cz = clamp(pos.z, s.minz, s.maxz);
      let dx = pos.x - cx, dz = pos.z - cz;
      const d2 = dx * dx + dz * dz;
      if (d2 >= r * r) continue;
      if (d2 < 1e-8) { // centre inside the box: leave by the nearest side
        const o = [pos.x - s.minx, s.maxx - pos.x, pos.z - s.minz, s.maxz - pos.z];
        const m = Math.min(...o);
        if (m === o[0]) pos.x = s.minx - r; else if (m === o[1]) pos.x = s.maxx + r; else if (m === o[2]) pos.z = s.minz - r; else pos.z = s.maxz + r;
        hit = true; if (onHit) onHit(s, m === o[0] || m === o[1] ? 1 : 0, m === o[2] || m === o[3] ? 1 : 0);
        continue;
      }
      const d = Math.sqrt(d2), push = r - d;
      dx /= d; dz /= d; pos.x += dx * push; pos.z += dz * push;
      hit = true; if (onHit) onHit(s, dx, dz);
    }
    const b = S.BOUNDS;
    if (pos.x < b.minx) { pos.x = b.minx; hit = true; } if (pos.x > b.maxx) { pos.x = b.maxx; hit = true; }
    if (pos.z < b.minz) { pos.z = b.minz; hit = true; } if (pos.z > b.maxz) { pos.z = b.maxz; hit = true; }
    return hit;
  };
  /* camera ray vs boxes: returns fraction (0..1) of the free path */
  W.rayFree = function (ax, ay, az, bx, by, bz) {
    let tmin = 1;
    const dx = bx - ax, dy = by - ay, dz = bz - az;
    const cand = W.near((ax + bx) / 2, (az + bz) / 2, Math.hypot(dx, dz) / 2 + 1);
    for (const s of cand) {
      if (s.top < 1.2) continue;
      let t0 = 0, t1 = 1;
      const ax3 = [[ax, dx, s.minx, s.maxx], [ay, dy, s.bottom, s.top], [az, dz, s.minz, s.maxz]];
      let ok = true;
      for (const [o, d, lo, hi] of ax3) {
        if (Math.abs(d) < 1e-9) { if (o < lo || o > hi) { ok = false; break; } continue; }
        let ta = (lo - o) / d, tb = (hi - o) / d; if (ta > tb) [ta, tb] = [tb, ta];
        t0 = Math.max(t0, ta); t1 = Math.min(t1, tb); if (t0 > t1) { ok = false; break; }
      }
      if (ok && t0 < tmin) tmin = t0;
    }
    return tmin;
  };

  /* ---------- sky, sun and lights ---------- */
  const skyGeo = new THREE.SphereGeometry(1, 32, 16);
  const skyCol = new Float32Array(skyGeo.attributes.position.count * 3);
  skyGeo.setAttribute('color', new THREE.BufferAttribute(skyCol, 3));
  W.sky = new THREE.Mesh(skyGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  W.sky.renderOrder = -10; W.sky.frustumCulled = false; W.sky.scale.setScalar(engine.q.far * 0.9);
  engine.scene.add(W.sky);
  W.sun = new THREE.DirectionalLight(0xfff1dc, 2.6);
  W.sun.castShadow = true;
  W.sun.shadow.bias = -0.0004; W.sun.shadow.normalBias = 0.03;
  const sc = W.sun.shadow.camera; sc.left = -55; sc.right = 55; sc.top = 55; sc.bottom = -55; sc.near = 1; sc.far = 260;
  engine.scene.add(W.sun); engine.scene.add(W.sun.target);
  W.hemi = new THREE.HemisphereLight(0xbfe3ff, 0xc8b38a, 0.9);
  engine.scene.add(W.hemi);
  engine.scene.fog = new THREE.FogExp2(0xbfdff2, engine.q.fog);
  const sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: BT.tex.glow, color: 0xfff6d8, fog: false, depthWrite: false, blending: THREE.AdditiveBlending }));
  sunDisc.scale.set(90, 90, 1); engine.scene.add(sunDisc); W.sunDisc = sunDisc;
  BT.bus.on('quality', (q) => { W.sky.scale.setScalar(q.far * 0.9); const s2 = q.shadowSize || 512; if (W.sun.shadow.mapSize.x !== s2) { W.sun.shadow.mapSize.set(s2, s2); if (W.sun.shadow.map) { W.sun.shadow.map.dispose(); W.sun.shadow.map = null; } } });
  W.sun.shadow.mapSize.set(engine.q.shadowSize || 512, engine.q.shadowSize || 512);

  /* ---------- terrain and sea ---------- */
  {
    const g = new THREE.PlaneGeometry(900, 900, 150, 150);
    g.rotateX(-Math.PI / 2);
    const p = g.attributes.position; const col = new Float32Array(p.count * 3);
    const sand = new THREE.Color('#ffffff'), grass = new THREE.Color('#8fcf6a'), wet = new THREE.Color('#c9b89a'), deep = new THREE.Color('#9ab0a0');
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i) + 40; p.setZ(i, z);
      const y = W.terrain(x, z) - 0.05; p.setY(i, y);
      let c = z > 108 ? (y < -0.4 ? (y < -1.5 ? deep : wet) : sand) : grass;
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 110, uv.getY(i) * 110);
    g.computeVertexNormals();
    const terr = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: BT.tex.sand, vertexColors: true, roughness: 1 }));
    terr.receiveShadow = true; terr.name = 'terrain'; W.group.add(terr);
    const wg = new THREE.PlaneGeometry(2400, 1400, 1, 1); wg.rotateX(-Math.PI / 2);
    const water = new THREE.Mesh(wg, M.water); water.position.set(0, S.WATER_Y, 760); water.name = 'sea'; water.receiveShadow = true;
    W.group.add(water); W.water = water;
    // shore foam line
    const foam = new THREE.Mesh(new THREE.PlaneGeometry(900, 3, 1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45, depthWrite: false }));
    foam.position.set(0, S.WATER_Y + 0.03, 146); W.group.add(foam); W.foam = foam;
  }

  /* ---------- roads, sidewalks, intersections ---------- */
  const X = S.X, Z = S.Z, RW = S.ROAD, SW = S.WALK, half = RW / 2;
  const x0 = X[0], x1 = X[X.length - 1], z0 = Z[0], z1 = Z[Z.length - 1];
  const roadPiece = (cx, cz, len, alongX) => {
    const g = new THREE.PlaneGeometry(RW, len); g.rotateX(-Math.PI / 2);
    const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i), uv.getY(i) * (len / RW));
    B.add('road', g, BT.M4(cx, 0.02, cz, alongX ? Math.PI / 2 : 0));
  };
  for (const z of Z) for (let i = 0; i < X.length - 1; i++) { const a = X[i] + half, b = X[i + 1] - half; roadPiece((a + b) / 2, z, b - a, true); }
  for (const x of X) for (let j = 0; j < Z.length - 1; j++) { const a = Z[j] + half, b = Z[j + 1] - half; roadPiece(x, (a + b) / 2, b - a, false); }
  // stubs that lead out of town (closed for now)
  for (const z of Z.slice(0, 4)) { roadPiece(x0 - half - 15, z, 30, true); roadPiece(x1 + half + 15, z, 30, true); }
  for (const x of X) { roadPiece(x, z0 - half - 15, 30, false); }
  for (const x of X) for (const z of Z) {
    B.add('asphalt', new THREE.PlaneGeometry(RW, RW).rotateX(-Math.PI / 2), BT.M4(x, 0.021, z));
    // crosswalks on all four sides
    for (const [dx, dz, r] of [[0, -half - 1.5, 0], [0, half + 1.5, 0], [-half - 1.5, 0, Math.PI / 2], [half + 1.5, 0, Math.PI / 2]]) {
      if ((x === x0 && dx < 0) || (x === x1 && dx > 0) || (z === z0 && dz < 0)) continue;
      const g = new THREE.PlaneGeometry(RW, 3).rotateX(-Math.PI / 2);
      B.add('cross', g, BT.M4(x + dx, 0.025, z + dz, r));
    }
  }
  // blocks: each is a sidewalk ring with a raised inner lot
  W.blocks = [];
  for (let i = 0; i < X.length - 1; i++) for (let j = 0; j < Z.length - 1; j++) {
    const bx0 = X[i] + half, bx1 = X[i + 1] - half, bz0 = Z[j] + half, bz1 = Z[j + 1] - half;
    const g = BT.boxUV(bx1 - bx0, 0.16, bz1 - bz0, 2, 2);
    B.add('sidewalk', g, BT.M4((bx0 + bx1) / 2, 0.08, (bz0 + bz1) / 2));
    W.addSolid(bx0, bx1, bz0, bz1, 0.16, { tag: 'walk' });
    W.blocks.push({ i, j, x0: bx0 + SW, x1: bx1 - SW, z0: bz0 + SW, z1: bz1 - SW });
  }
  // Ocean Boulevard south sidewalk and the boardwalk
  { const zA = z1 + half, zB = zA + SW; const g = BT.boxUV(x1 - x0 + RW, 0.16, SW, 2, 2); B.add('sidewalk', g, BT.M4((x0 + x1) / 2, 0.08, (zA + zB) / 2)); W.addSolid(x0 - half, x1 + half, zA, zB, 0.16);
    const bw0 = zB, bw1 = zB + 10; const g2 = BT.boxUV(x1 - x0 + RW, 0.35, 10, 4, 4); B.add('planks', g2, BT.M4((x0 + x1) / 2, 0.175, (bw0 + bw1) / 2)); W.addSolid(x0 - half, x1 + half, bw0, bw1, 0.35, { tag: 'boardwalk' });
    // railing posts along the sand side, with gaps for steps
    for (let x = x0; x <= x1; x += 4) { if (Math.abs(x - 25) < 8 || Math.abs(x - S.PIER.x) < 8 || Math.abs(x + 95) < 6 || Math.abs(x - 150) < 6 || Math.abs(x - S.JETTY.x) < 6) continue; B.add('vc', new THREE.BoxGeometry(0.15, 1, 0.15), BT.M4(x, 0.85, bw1 - 0.2), '#fff6ea'); B.add('vc', new THREE.BoxGeometry(4, 0.1, 0.12), BT.M4(x + 2, 1.3, bw1 - 0.2), '#fff6ea'); }
    W.boardwalk = { z0: bw0, z1: bw1 };
  }

  /* ---------- buildings ---------- */
  const facadeFor = (zone) => zone === 'north' ? rnd.pick(['glass', 'glass', 'teal', 'white', 'lavender']) : zone === 'mid' ? rnd.pick(['white', 'butter', 'glass', 'lavender', 'coral', 'mint', 'teal']) : rnd.pick(['coral', 'mint', 'butter', 'lavender', 'white']);
  let shopIdx = 0;
  const signAtlas = BT.makeSignAtlas(BT.SHOPS);
  W.signAtlas = signAtlas;
  W.addSign = function (name, x, y, z, ry, w) {
    const k = BT.SHOPS.indexOf(name); if (k < 0) return;
    const g = new THREE.PlaneGeometry(w || 6, (w || 6) / 6);
    const uv = g.attributes.uv; const cols = 2, rows = 16; const cx = k % cols, cy = Math.floor(k / cols);
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (cx + uv.getX(i)) / cols, 1 - (cy + 1 - uv.getY(i)) / rows);
    B.add('sign', g, BT.M4(x, y, z, ry));
  };
  W.building = function (bx0, bx1, bz0, bz1, h, fkey, opts) {
    opts = opts || {};
    const w = bx1 - bx0, d = bz1 - bz0, cx = (bx0 + bx1) / 2, cz = (bz0 + bz1) / 2;
    B.add('f_' + fkey, BT.boxUV(w, h, d, 16, 14), BT.M4(cx, h / 2 + 0.16, cz));
    B.add(opts.tiles ? 'tiles' : 'roof', BT.boxUV(w + 0.4, 0.4, d + 0.4, 4, 4), BT.M4(cx, h + 0.36, cz));
    // parapet
    if (!opts.tiles) for (const [px, pz, pw, pd] of [[cx, bz0, w + 0.4, 0.3], [cx, bz1, w + 0.4, 0.3], [bx0, cz, 0.3, d + 0.4], [bx1, cz, 0.3, d + 0.4]]) B.add('vc', new THREE.BoxGeometry(pw, 0.8, pd), BT.M4(px, h + 0.9, pz), '#e8e2d6');
    // rooftop details
    if (!opts.tiles && !opts.bare) { const n = rnd.int(1, 3); for (let i = 0; i < n; i++) { const ax = rnd.range(bx0 + 2, bx1 - 3), az = rnd.range(bz0 + 2, bz1 - 3); B.add('vc', new THREE.BoxGeometry(2, 1.2, 1.6), BT.M4(ax, h + 1.2, az), '#b8bcc0'); W.addSolid(ax - 1, ax + 1, az - 0.8, az + 0.8, h + 1.8); }
      if (h > 18 && rnd.chance(0.35)) { const ax = rnd.range(bx0 + 3, bx1 - 3), az = rnd.range(bz0 + 3, bz1 - 3); B.add('vc', new THREE.CylinderGeometry(1.4, 1.4, 2.6, 12), BT.M4(ax, h + 3.6, az), '#8a5a3a'); B.add('vc', new THREE.ConeGeometry(1.6, 1, 12), BT.M4(ax, h + 5.4, az), '#5a3a22'); for (const o of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) B.add('vc', new THREE.BoxGeometry(0.15, 2.4, 0.15), BT.M4(ax + o[0], h + 1.4, az + o[1]), '#4a4a52'); W.addSolid(ax - 1.4, ax + 1.4, az - 1.4, az + 1.4, h + 4.9); } }
    W.addSolid(bx0, bx1, bz0, bz1, h + 0.56, { tag: opts.tag || 'building' });
    for (const [ax, az, aw, ry] of [[cx, bz1 + 0.8, w + 1.6, 0], [cx, bz0 - 0.8, w + 1.6, Math.PI], [bx1 + 0.8, cz, d + 1.6, Math.PI / 2], [bx0 - 0.8, cz, d + 1.6, -Math.PI / 2]]) B.add('ao', new THREE.PlaneGeometry(aw, 1.6).rotateX(-Math.PI / 2), BT.M4(ax, 0.175, az, ry));
    W.lots.push({ x0: bx0, x1: bx1, z0: bz0, z1: bz1, h, kind: opts.kind || 'building', name: opts.name });
    // storefront on the street side
    if (opts.front) {
      const [fside, name] = opts.front;
      const fz = fside === 's' ? bz1 : fside === 'n' ? bz0 : null, fx = fside === 'e' ? bx1 : fside === 'w' ? bx0 : null;
      const ry = fside === 's' ? 0 : fside === 'n' ? Math.PI : fside === 'e' ? Math.PI / 2 : -Math.PI / 2;
      const len = fz !== null ? w : d;
      const px = fx !== null ? fx : cx, pz = fz !== null ? fz : cz;
      const ox = Math.sin(ry) * 0.12, oz = Math.cos(ry) * 0.12;
      B.add('glassShop', new THREE.BoxGeometry(len * 0.8, 3.2, 0.1), BT.M4(px + ox, 1.8, pz + oz, ry));
      B.add('vc', new THREE.BoxGeometry(len * 0.84, 0.25, 0.25), BT.M4(px + ox, 3.5, pz + oz, ry), '#ffffff');
      // awning
      const aw = new THREE.BoxGeometry(len * 0.8, 0.08, 1.6);
      B.add('vc', aw, BT.M4(px + Math.sin(ry) * 0.9, 3.9, pz + Math.cos(ry) * 0.9, ry, 1, 1, 1, 0.25), opts.awning || BT.FACADES[fkey].awning || '#e0574a');
      if (name) W.addSign(name, px + Math.sin(ry) * 0.2, 4.6, pz + Math.cos(ry) * 0.2, ry, Math.min(9, len * 0.7));
    }
  };

  for (const blk of W.blocks) {
    const key = blk.i + ',' + blk.j;
    const zone = blk.j === 0 ? 'north' : blk.j === 3 ? 'beach' : 'mid';
    if (key === '2,2') continue; // Liberty Green
    if (key === '1,1') continue; // Honeynewt Tower block
    if (key === '3,1') continue; // stunt plaza
    if (key === '4,0') continue; // Bonntown Motors
    if (key === '2,3') continue; // café and boutique
    if (key === '0,3') continue; // Your Lot: the player's own place to build
    // subdivide into lots
    const lots = [];
    const splitX = rnd.chance(0.75), splitZ = rnd.chance(0.75);
    const mx = splitX ? rnd.range(blk.x0 + 18, blk.x1 - 18) : null, mz = splitZ ? rnd.range(blk.z0 + 18, blk.z1 - 18) : null;
    const xs = mx ? [[blk.x0, mx - 1], [mx + 1, blk.x1]] : [[blk.x0, blk.x1]];
    const zs = mz ? [[blk.z0, mz - 1], [mz + 1, blk.z1]] : [[blk.z0, blk.z1]];
    for (const a of xs) for (const b of zs) lots.push([a[0], a[1], b[0], b[1]]);
    for (const [lx0, lx1, lz0, lz1] of lots) {
      const h = zone === 'north' ? rnd.range(28, 70) : zone === 'mid' ? rnd.range(13, 34) : rnd.range(8, 17);
      const fk = facadeFor(zone);
      // street-facing storefront where the lot touches a road edge
      let front = null;
      if (Math.abs(lz1 - blk.z1) < 0.5) front = ['s', null]; else if (Math.abs(lz0 - blk.z0) < 0.5) front = ['n', null];
      if (front && shopIdx < 13 && rnd.chance(0.8)) { const pool = ['Slice of Sunshine', 'Seashell Books', 'Scoop Dreams', 'Pawsome Pets', 'Tidepool Toys', 'Paper Lantern Noodles', 'Bonntown Bakery', 'Tickled Pink Salon', 'Wavelength Records', 'Compass Rose Maps', 'Starboard Surf Co.', 'Moonbeam Cinema', 'Copper Kettle Tea', 'Pixel Palace Arcade', 'Gulf Breeze Gym', 'Pocket Garden']; front[1] = pool[shopIdx % pool.length]; shopIdx++; }
      W.building(lx0, lx1, lz0, lz1, h, fk, { front, kind: 'building' });
    }
  }
  // pass-through alleys between split lots stay open, so the town can be explored on foot

  /* ---------- Liberty Green: the 1776 corner of town ---------- */
  {
    const b = W.blocks.find((q) => q.i === 2 && q.j === 2);
    const cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2;
    B.add('grass', BT.boxUV(b.x1 - b.x0, 0.22, b.z1 - b.z0, 6, 6), BT.M4(cx, 0.11, cz));
    W.addSolid(b.x0, b.x1, b.z0, b.z1, 0.22);
    // brick paths
    B.add('vc', new THREE.BoxGeometry(4, 0.05, b.z1 - b.z0), BT.M4(cx, 0.25, cz), '#c98a6a');
    B.add('vc', new THREE.BoxGeometry(b.x1 - b.x0, 0.05, 4), BT.M4(cx, 0.25, cz + 8), '#c98a6a');
    // the Liberty Meeting Hall
    const hx0 = cx - 11, hx1 = cx + 11, hz0 = b.z0 + 3, hz1 = b.z0 + 17;
    W.building(hx0, hx1, hz0, hz1, 9, 'brick', { tiles: true, kind: 'landmark', name: 'Liberty Meeting Hall', tag: 'hall' });
    // pitched roof
    const roofG = new THREE.CylinderGeometry(8.2, 8.2, 22.6, 3, 1); roofG.rotateZ(Math.PI / 2); roofG.rotateX(-Math.PI / 2); roofG.scale(1, 0.4, 0.98);
    B.add('vc', roofG, BT.M4(cx, 11.24, (hz0 + hz1) / 2), '#5a3a2e');
    // portico with white columns and pediment
    for (let i = 0; i < 6; i++) { const x = cx - 6.25 + i * 2.5; B.add('vc', new THREE.CylinderGeometry(0.42, 0.48, 7, 12), BT.M4(x, 3.9, hz1 + 2.4), '#fbf7ee'); W.addSolid(x - 0.45, x + 0.45, hz1 + 1.95, hz1 + 2.85, 7.5); }
    B.add('vc', new THREE.BoxGeometry(15.5, 0.6, 3.6), BT.M4(cx, 7.7, hz1 + 2.3), '#fbf7ee');
    const ped = new THREE.CylinderGeometry(4.6, 4.6, 15.5, 3, 1); ped.rotateZ(Math.PI / 2); ped.rotateX(-Math.PI / 2); ped.scale(1, 0.3, 0.12);
    B.add('vc', ped, BT.M4(cx, 8.7, hz1 + 2.6), '#fbf7ee');
    B.add('vc', new THREE.BoxGeometry(16, 0.5, 4.6), BT.M4(cx, 0.45, hz1 + 2.3), '#e8e2d6'); W.addSolid(cx - 8, cx + 8, hz1, hz1 + 4.6, 0.7);
    // clock tower
    B.add('vc', new THREE.BoxGeometry(4, 6, 4), BT.M4(cx, 14 + 3, (hz0 + hz1) / 2), '#fbf7ee');
    B.add('vc', new THREE.CylinderGeometry(1.6, 2.2, 3, 8), BT.M4(cx, 21.5, (hz0 + hz1) / 2), '#fbf7ee');
    B.add('vc', new THREE.ConeGeometry(1.8, 4.5, 8), BT.M4(cx, 25.2, (hz0 + hz1) / 2), '#3a6a5a');
    B.add('vc', new THREE.SphereGeometry(0.35, 10, 8), BT.M4(cx, 27.7, (hz0 + hz1) / 2), '#d4af37');
    W.clockFace = BT.makeClock(); const cf = new THREE.Mesh(new THREE.CircleGeometry(1.45, 32), W.clockFace.mat); cf.position.set(cx, 17.5, (hz0 + hz1) / 2 + 2.02); W.group.add(cf);
    W.pois.push({ x: cx, z: hz1 + 6, kind: 'hall', name: 'Liberty Meeting Hall' });
    // the time portal arch (the Time Bureau's first clue)
    const px = cx + 14, pz = cz + 14;
    const arch = new THREE.Group(); arch.position.set(px, 0.22, pz);
    const ringMat = new THREE.MeshStandardMaterial({ color: 0x6af0ff, emissive: 0x38c8ff, emissiveIntensity: 1.6, roughness: 0.3, metalness: 0.2 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.28, 12, 48), ringMat); ring.position.y = 2.9; arch.add(ring);
    const inner = new THREE.Mesh(new THREE.CircleGeometry(2.4, 40), new THREE.MeshBasicMaterial({ color: 0x9ff4ff, transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false }));
    inner.position.y = 2.9; arch.add(inner);
    for (const s of [-1, 1]) { const st = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.4, 0.9), new THREE.MeshStandardMaterial({ color: 0x9a8a78, roughness: 0.9 })); st.position.set(s * 2.6, 0.7, 0); arch.add(st); }
    W.group.add(arch); W.portal = { arch, ring, inner, x: px, z: pz };
    W.pois.push({ x: px, z: pz, kind: 'portal', name: 'Time portal (Time Bureau, later stage)' });
    // statue on a plinth: a lantern, the town's symbol
    B.add('vc', new THREE.BoxGeometry(2.2, 1.6, 2.2), BT.M4(cx, 1, cz + 8), '#d8d0c0'); W.addSolid(cx - 1.1, cx + 1.1, cz + 6.9, cz + 9.1, 1.8);
    B.add('vcShiny', new THREE.CylinderGeometry(0.5, 0.7, 1.4, 6), BT.M4(cx, 2.5, cz + 8), '#d4af37');
    B.add('vcShiny', new THREE.ConeGeometry(0.75, 0.8, 6), BT.M4(cx, 3.6, cz + 8), '#d4af37');
    // trees and benches
    for (let i = 0; i < 10; i++) { const tx = rnd.range(b.x0 + 3, b.x1 - 3), tz = rnd.range(cz + 2, b.z1 - 3); if (Math.abs(tx - cx) < 4 || Math.abs(tz - cz - 8) < 4 || dist2(tx, tz, px, pz) < 30) continue; W.tree(tx, tz, 0.22); }
    for (const [bx, bz, r] of [[cx - 5, cz + 4, 0], [cx + 5, cz + 4, 0], [cx - 5, cz + 12, Math.PI], [cx + 5, cz + 12, Math.PI]]) W.bench(bx, bz, r, 0.22);
    W.libertyGreen = { cx, cz, hallDoor: { x: cx, z: hz1 + 4.8 } };
  }

  /* ---------- Honeynewt Tower and its glass elevator ---------- */
  {
    const b = W.blocks.find((q) => q.i === 1 && q.j === 1);
    const tx0 = b.x0 + 12, tx1 = b.x1 - 12, tz0 = b.z0 + 10, tz1 = b.z1 - 14;
    const H = 62;
    W.building(tx0, tx1, tz0, tz1, H, 'glass', { kind: 'landmark', name: 'Honeynewt Tower', front: ['s', 'Honeynewt Tower'], bare: true });
    // crown and helipad
    B.add('vc', new THREE.CylinderGeometry(4.5, 4.5, 0.2, 24), BT.M4((tx0 + tx1) / 2, H + 0.7, (tz0 + tz1) / 2), '#3a3e46');
    B.add('vc', new THREE.TorusGeometry(3.4, 0.15, 6, 32).rotateX(Math.PI / 2), BT.M4((tx0 + tx1) / 2, H + 0.82, (tz0 + tz1) / 2), '#ffd23c');
    // honeycomb plaza in front
    B.add('vc', new THREE.BoxGeometry(b.x1 - b.x0, 0.05, 12), BT.M4((b.x0 + b.x1) / 2, 0.19, b.z1 - 6), '#e8dcc0');
    // elevator shaft on the east face
    const ex = tx1 + 1.7, ez = (tz0 + tz1) / 2 + 4;
    B.add('vc', new THREE.BoxGeometry(0.3, H + 2, 0.3), BT.M4(ex - 1.5, (H + 2) / 2, ez - 1.5), '#dfe8ee');
    B.add('vc', new THREE.BoxGeometry(0.3, H + 2, 0.3), BT.M4(ex + 1.5, (H + 2) / 2, ez - 1.5), '#dfe8ee');
    B.add('vc', new THREE.BoxGeometry(0.3, H + 2, 0.3), BT.M4(ex - 1.5, (H + 2) / 2, ez + 1.5), '#dfe8ee');
    B.add('vc', new THREE.BoxGeometry(0.3, H + 2, 0.3), BT.M4(ex + 1.5, (H + 2) / 2, ez + 1.5), '#dfe8ee');
    // walkway from the elevator top onto the roof
    B.add('vc', new THREE.BoxGeometry(2, 0.3, 3), BT.M4(tx1 + 0.3, H + 0.45, ez), '#dfe8ee'); W.addSolid(tx1 - 0.5, tx1 + 1.3, ez - 1.5, ez + 1.5, H + 0.6);
    const car = new THREE.Group();
    const floor = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.2, 2.8), new THREE.MeshStandardMaterial({ color: 0xdfe8ee, roughness: 0.4, metalness: 0.4 }));
    floor.castShadow = true; car.add(floor);
    const glassBox = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.6, 2.8), new THREE.MeshStandardMaterial({ color: 0x9fd8ff, transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.3, side: THREE.DoubleSide, depthWrite: false }));
    glassBox.position.y = 1.4; car.add(glassBox);
    const top = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.25, 2.9), floor.material); top.position.y = 2.8; car.add(top);
    car.position.set(ex, 0.26, ez); W.group.add(car);
    W.elevator = { car, x: ex, z: ez, y: 0.26, target: 0.26, low: 0.26, high: H + 0.6, moving: false,
      contains(x, z) { return Math.abs(x - this.x) < 1.35 && Math.abs(z - this.z) < 1.35; } };
    W.pois.push({ x: ex, z: ez, kind: 'elevator', name: 'Glass elevator' });
    W.tower = { x0: tx0, x1: tx1, z0: tz0, z1: tz1, H };
    // garden planters
    for (let i = 0; i < 4; i++) W.palm(b.x0 + 4 + i * 14, b.z1 - 3, 0.16);
  }

  /* ---------- stunt plaza ---------- */
  {
    const b = W.blocks.find((q) => q.i === 3 && q.j === 1);
    const cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2;
    B.add('asphalt', BT.boxUV(b.x1 - b.x0, 0.2, b.z1 - b.z0, 6, 6), BT.M4(cx, 0.1, cz)); W.addSolid(b.x0, b.x1, b.z0, b.z1, 0.2, { tag: 'plaza' });
    // painted ring
    B.add('vc', new THREE.RingGeometry(14, 15, 48).rotateX(-Math.PI / 2), BT.M4(cx, 0.21, cz), '#ffd23c');
    W.addRamp(cx - 12, cz, 6, 10, Math.PI / 2, 2.4, '#ff8a3d');
    W.addRamp(cx + 12, cz, 6, 10, -Math.PI / 2, 2.4, '#2fb6d8');
    W.addRamp(cx, cz - 14, 7, 12, 0, 3.2, '#ff6fae');
    W.addRamp(cx, cz + 16, 5, 8, Math.PI, 1.8, '#7ad04a');
    // a ledge with a honeycomb on top, reached by the small ramp
    B.add('vc', BT.boxUV(6, 3, 6, 1, 1), BT.M4(b.x1 - 6, 1.7, b.z0 + 6), '#c8c0b0'); W.addSolid(b.x1 - 9, b.x1 - 3, b.z0 + 3, b.z0 + 9, 3.2);
    W.addRamp(b.x1 - 6, b.z0 + 13.5, 4, 9, Math.PI, 3.1, '#c8c0b0', { noStunt: true });
    W.pois.push({ x: cx, z: cz, kind: 'stunt', name: 'Stunt Plaza' });
    W.plaza = { cx, cz, b };
  }

  /* ---------- Bonntown Motors (pick any car, it's all free) ---------- */
  {
    const b = W.blocks.find((q) => q.i === 4 && q.j === 0);
    W.building(b.x0 + 4, b.x1 - 4, b.z0 + 2, b.z0 + 18, 8, 'white', { front: ['s', 'Bonntown Motors'], kind: 'landmark', name: 'Bonntown Motors', awning: '#2fb6d8' });
    B.add('asphalt', BT.boxUV(b.x1 - b.x0, 0.2, b.z1 - b.z0 - 20, 6, 6), BT.M4((b.x0 + b.x1) / 2, 0.1, (b.z0 + 20 + b.z1) / 2)); W.addSolid(b.x0, b.x1, b.z0 + 18, b.z1, 0.2);
    for (let i = 0; i < 6; i++) B.add('vc', new THREE.BoxGeometry(0.15, 0.02, 5), BT.M4(b.x0 + 6 + i * 7.5, 0.22, b.z1 - 8), '#ffffff');
    // flags
    for (let i = 0; i < 5; i++) { const fx = b.x0 + 4 + i * 10.5; B.add('vc', new THREE.CylinderGeometry(0.08, 0.08, 7, 6), BT.M4(fx, 3.5, b.z1 - 1), '#dfe8ee'); B.add('vc', new THREE.BoxGeometry(0.05, 1.2, 1.8), BT.M4(fx, 6.4, b.z1 - 0.1), ['#ff6fae', '#2fb6d8', '#ffd23c', '#7ad04a', '#ff8a3d'][i]); }
    W.motors = { b, slots: [0, 1, 2, 3, 4, 5].map((i) => ({ x: b.x0 + 9.75 + i * 7.5 - 3.75, z: b.z1 - 8, ry: Math.PI })) };
    W.pois.push({ x: (b.x0 + b.x1) / 2, z: b.z1 - 6, kind: 'motors', name: 'Bonntown Motors' });
  }

  /* ---------- Your Lot: a beach-side plot where the player builds a home ---------- */
  {
    const b = W.blocks.find((q) => q.i === 0 && q.j === 3);
    const cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2;
    B.add('grass', BT.boxUV(b.x1 - b.x0, 0.22, b.z1 - b.z0, 6, 6), BT.M4(cx, 0.11, cz));
    W.addSolid(b.x0, b.x1, b.z0, b.z1, 0.22);
    // a path from the street to the middle of the lot
    B.add('vc', new THREE.BoxGeometry(3, 0.04, (b.z1 - cz)), BT.M4(cx, 0.24, (b.z1 + cz) / 2), '#e6d6b0');
    // low picket fence around the edge, open at the front path
    for (const [x0, z0, x1, z1] of [[b.x0, b.z0, b.x1, b.z0], [b.x0, b.z0, b.x0, b.z1], [b.x1, b.z0, b.x1, b.z1], [b.x0, b.z1, cx - 2.5, b.z1], [cx + 2.5, b.z1, b.x1, b.z1]]) {
      const len = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(x1 - x0, z1 - z0);
      B.add('vc', new THREE.BoxGeometry(0.08, 0.08, len), BT.M4((x0 + x1) / 2, 0.75, (z0 + z1) / 2, ry), '#ffffff');
      for (let t = 0; t <= len; t += 0.9) B.add('vc', new THREE.BoxGeometry(0.1, 0.9, 0.04), BT.M4(x0 + (x1 - x0) * (t / len), 0.67, z0 + (z1 - z0) * (t / len), ry), '#ffffff');
    }
    W.homeLot = { x0: b.x0 + 1, x1: b.x1 - 1, z0: b.z0 + 1, z1: b.z1 - 1, y: 0.22, cx, cz, gate: { x: cx, z: b.z1 + 1.5 } };
    W.addSign('Your Lot', cx + 4.5, 2.2, b.z1 + 0.25, 0, 4);
    W.lots.push({ x0: b.x0, x1: b.x1, z0: b.z0, z1: b.z1, h: 0.2, kind: 'home', name: 'Your Lot' });
    W.pois.push({ x: cx, z: b.z1 + 2, kind: 'home', name: 'Your Lot' });
  }

  /* ---------- café, boutique and the beach block ---------- */
  {
    const b = W.blocks.find((q) => q.i === 2 && q.j === 3);
    // boutique (enterable) on the west half, café on the east half
    W.building(b.x0, b.x0 + 22, b.z0 + 10, b.z1, 11, 'lavender', { front: ['s', 'Bonntown Boutique'], kind: 'shop', name: 'Bonntown Boutique', awning: '#ff6fae' });
    W.building(b.x0 + 26, b.x1, b.z0 + 14, b.z1 - 8, 10, 'butter', { front: ['s', 'Sunny Side Café'], kind: 'shop', name: 'Sunny Side Café', awning: '#e8a23a' });
    W.building(b.x0, b.x1, b.z0, b.z0 + 8, 16, 'white', { kind: 'building' });
    // boutique door
    W.boutiqueDoor = { x: b.x0 + 11, z: b.z1 + 1.2 };
    B.add('vc', new THREE.BoxGeometry(2.2, 3, 0.15), BT.M4(b.x0 + 11, 1.66, b.z1 + 0.08), '#ff6fae');
    W.pois.push({ x: b.x0 + 11, z: b.z1 + 2, kind: 'shop', name: 'Bonntown Boutique' });
    // café patio
    const pz = b.z1 - 4;
    for (let i = 0; i < 3; i++) { const tx = b.x0 + 29 + i * 6.5; W.cafeTable(tx, pz); }
    W.cafe = { x: b.x0 + 36, z: pz };
    W.pois.push({ x: b.x0 + 36, z: pz, kind: 'cafe', name: 'Sunny Side Café' });
    W.spawn = { x: b.x0 + 24, z: b.z1 + 2.5, ry: 0 };
  }

  /* ---------- the beach: boardwalk shops, umbrellas, lifeguard tower, pier, jetty ---------- */
  {
    const bw = W.boardwalk;
    // Honeydew Smoothies hut on the boardwalk
    const hx = 26, hz = bw.z1 + 6;
    B.add('vc', new THREE.BoxGeometry(5, 2.6, 3.6), BT.M4(hx, 1.6, hz), '#a8e06a');
    B.add('vc', new THREE.BoxGeometry(6, 0.3, 4.6), BT.M4(hx, 3.05, hz), '#ffffff');
    for (let i = 0; i < 6; i++) B.add('vc', new THREE.BoxGeometry(1, 0.06, 4.7), BT.M4(hx - 2.5 + i, 3.25, hz), i % 2 ? '#ffffff' : '#ff8ac4');
    B.add('vc', new THREE.BoxGeometry(5.2, 1, 0.6), BT.M4(hx, 1.1, hz - 2), '#fff6ea');
    W.addSign('Honeydew Smoothies', hx, 3.7, hz - 2.4, Math.PI, 5);
    W.addSolid(hx - 2.5, hx + 2.5, hz - 2.3, hz + 1.8, 3.2);
    W.smoothie = { x: hx, z: hz - 3.4 };
    W.pois.push({ x: hx, z: hz - 3, kind: 'smoothie', name: 'Honeydew Smoothies' });
    // beach umbrellas and towels
    const ucol = ['#ff6fae', '#2fb6d8', '#ffd23c', '#ff8a3d', '#7ad04a', '#c04ad8'];
    for (let i = 0; i < 26; i++) {
      const ux = rnd.range(-160, 175), uz = rnd.range(bw.z1 + 8, 135);
      if (Math.abs(ux - S.PIER.x) < 9 || Math.abs(ux - S.JETTY.x) < 6 || Math.abs(ux - hx) < 7) continue;
      const y = W.terrain(ux, uz);
      B.add('vc', new THREE.CylinderGeometry(0.05, 0.05, 2.4, 6), BT.M4(ux, y + 1.2, uz, 0, 1, 1, 1, 0.08), '#ffffff');
      B.add('vc', new THREE.ConeGeometry(1.6, 0.7, 10), BT.M4(ux, y + 2.5, uz, rnd() * 6, 1, 1, 1, 0.08), rnd.pick(ucol));
      B.add('vc', new THREE.BoxGeometry(0.9, 0.03, 1.8), BT.M4(ux + 1.2, y + 0.03, uz + 0.5, rnd() * 0.6), rnd.pick(ucol));
    }
    // lifeguard tower
    { const lx = -40, lz = 132, y = W.terrain(lx, lz); for (const o of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) B.add('vc', new THREE.BoxGeometry(0.2, 3, 0.2), BT.M4(lx + o[0] * 1.2, y + 1.5, lz + o[1] * 1.2), '#ffffff'); B.add('vc', new THREE.BoxGeometry(3, 2, 3), BT.M4(lx, y + 4, lz), '#ff4a3a'); B.add('vc', new THREE.ConeGeometry(2.4, 1, 4), BT.M4(lx, y + 5.5, lz, Math.PI / 4), '#ffffff'); W.addSolid(lx - 1.5, lx + 1.5, lz - 1.5, lz + 1.5, y + 5, { bottom: y + 3 }); }
    // volleyball net
    { const vx = 120, vz = 128, y = W.terrain(vx, vz); for (const s of [-1, 1]) B.add('vc', new THREE.CylinderGeometry(0.06, 0.06, 2.6, 6), BT.M4(vx + s * 4.5, y + 1.3, vz), '#ffffff'); B.add('vc', new THREE.BoxGeometry(9, 0.9, 0.03), BT.M4(vx, y + 2.1, vz), '#f4f0e6'); }
    // pier: deck, posts, railings, ramp up from the boardwalk
    const P = S.PIER;
    B.add('planks', BT.boxUV(P.w, 0.4, P.z1 - P.z0, 4, 4), BT.M4(P.x, P.y - 0.2, (P.z0 + P.z1) / 2 + 6));
    W.addSolid(P.x - P.w / 2, P.x + P.w / 2, P.z0 + 6, P.z1 + 6, P.y, { tag: 'pier' });
    W.addRamp(P.x, bw.z1 + 1, P.w, 6, 0, P.y - 0.3, '#b98a5c', { noStunt: true });
    for (let z = P.z0 + 10; z <= P.z1 + 6; z += 8) for (const s of [-1, 1]) { B.add('vc', new THREE.CylinderGeometry(0.3, 0.3, 6, 8), BT.M4(P.x + s * (P.w / 2 - 0.3), P.y - 3.2, z), '#6a4a32'); }
    for (const s of [-1, 1]) { B.add('vc', new THREE.BoxGeometry(0.12, 0.12, P.z1 - P.z0 - 6), BT.M4(P.x + s * (P.w / 2 - 0.1), P.y + 1, (P.z0 + P.z1) / 2 + 9), '#fff6ea'); W.addSolid(P.x + s * (P.w / 2 - 0.1) - 0.1, P.x + s * (P.w / 2 - 0.1) + 0.1, P.z0 + 12, P.z1 + 6, P.y + 1.1, { noWalk: true }); for (let z = P.z0 + 12; z < P.z1 + 6; z += 3) B.add('vc', new THREE.BoxGeometry(0.1, 1, 0.1), BT.M4(P.x + s * (P.w / 2 - 0.1), P.y + 0.5, z), '#fff6ea'); }
    // pier end: a wider deck with the Ferris wheel
    B.add('planks', BT.boxUV(30, 0.4, 26, 4, 4), BT.M4(P.x, P.y - 0.2, P.z1 + 19)); W.addSolid(P.x - 15, P.x + 15, P.z1 + 6, P.z1 + 32, P.y, { tag: 'pier' });
    for (let x = P.x - 14; x <= P.x + 14; x += 7) for (let z = P.z1 + 8; z <= P.z1 + 30; z += 7) B.add('vc', new THREE.CylinderGeometry(0.35, 0.35, 6, 8), BT.M4(x, P.y - 3.2, z), '#6a4a32');
    W.ferris = BT.makeFerris(W.group, P.x, P.y, P.z1 + 22);
    W.addSolid(P.x - 2.5, P.x + 2.5, P.z1 + 20, P.z1 + 24, P.y + 4);
    W.pois.push({ x: P.x, z: P.z1 + 20, kind: 'ferris', name: 'Sunset Wheel' });
    // jetty of rocks with the lighthouse
    const J = S.JETTY;
    for (let z = J.z0; z < J.z1; z += 3) { const s = rnd.range(2.5, 4); B.add('vc', new THREE.DodecahedronGeometry(s, 0), BT.M4(J.x + rnd.range(-1, 1), -0.8, z, rnd() * 6, 1.4, 0.7, 1), rnd.pick(['#8a8580', '#9a948c', '#7a7570'])); }
    B.add('vc', new THREE.BoxGeometry(4, 0.4, J.z1 - J.z0), BT.M4(J.x, 0.75, (J.z0 + J.z1) / 2), '#c8c0b4'); W.addSolid(J.x - 2, J.x + 2, J.z0, J.z1, 0.95, { tag: 'jetty' });
    const lhx = J.x, lhz = J.z1 + 4;
    B.add('vc', new THREE.CylinderGeometry(6, 6.5, 2, 16), BT.M4(lhx, 0, lhz), '#8a8580'); W.addSolid(lhx - 5, lhx + 5, lhz - 5, lhz + 5, 1);
    for (let i = 0; i < 6; i++) B.add('vc', new THREE.CylinderGeometry(2.3 - i * 0.12, 2.42 - i * 0.12, 3, 16), BT.M4(lhx, 2.5 + i * 3, lhz), i % 2 ? '#e84a4a' : '#ffffff');
    W.addSolid(lhx - 2.2, lhx + 2.2, lhz - 2.2, lhz + 2.2, 19);
    B.add('vc', new THREE.CylinderGeometry(2.4, 2.4, 0.3, 16), BT.M4(lhx, 19.1, lhz), '#2a2a2a');
    B.add('glassShop', new THREE.CylinderGeometry(1.5, 1.5, 2.2, 12), BT.M4(lhx, 20.4, lhz));
    B.add('vc', new THREE.ConeGeometry(1.9, 1.8, 12), BT.M4(lhx, 22.4, lhz), '#e84a4a');
    const beam = new THREE.Mesh(new THREE.ConeGeometry(2.2, 34, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff2b0, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
    beam.geometry.translate(0, -17, 0); beam.rotation.z = Math.PI / 2; const bp = new THREE.Group(); bp.position.set(lhx, 20.4, lhz); bp.add(beam); W.group.add(bp);
    W.lighthouse = { x: lhx, z: lhz, beam, pivot: bp };
    W.pois.push({ x: lhx, z: lhz, kind: 'lighthouse', name: 'Gull Point Lighthouse' });
    // beach palms
    for (let x = -158; x < 180; x += 11) { if (Math.abs(x - P.x) < 8 || Math.abs(x - J.x) < 6 || Math.abs(x - hx) < 6) continue; W.palm(x + rnd.range(-2, 2), bw.z1 + 3 + rnd.range(0, 3), null); }
    // big launch ramp on the sand
    W.addRamp(-70, 128, 7, 12, Math.PI / 2, 2.8, '#ff6fae');
    W.pois.push({ x: -70, z: 128, kind: 'stunt', name: 'Beach launch ramp' });
  }

  /* ---------- street furniture along every block ---------- */
  for (const blk of W.blocks) {
    const edges = [[blk.x0 - 2.6, blk.z0 - 2.6, blk.x1 + 2.6, blk.z0 - 2.6], [blk.x0 - 2.6, blk.z1 + 2.6, blk.x1 + 2.6, blk.z1 + 2.6], [blk.x0 - 2.6, blk.z0 - 2.6, blk.x0 - 2.6, blk.z1 + 2.6], [blk.x1 + 2.6, blk.z0 - 2.6, blk.x1 + 2.6, blk.z1 + 2.6]];
    for (const [ax, az, bx, bz] of edges) {
      const len = Math.hypot(bx - ax, bz - az), n = Math.floor(len / 16);
      for (let i = 1; i < n; i++) {
        const t = i / n, x = lerp(ax, bx, t), z = lerp(az, bz, t);
        if (i % 2) W.lamp(x, z, Math.atan2(bx - ax, bz - az)); else if (blk.j >= 2 || (i % 4 === 0)) W.palm(x, z, 0.16);
      }
    }
  }
  // edge-of-town signs and barriers: the other districts arrive in later stages
  const future = [['Old Bonntown', -1, 0], ['Revolution Ridge', 0, -1], ['Bonntown Speedway', 1, 0], ['Millionaire Row', 0, -1]];
  for (const z of S.Z.slice(0, 4)) for (const side of [-1, 1]) { const x = side < 0 ? x0 - 26 : x1 + 26; W.barrier(x, z, Math.PI / 2); }
  for (const x of S.X) W.barrier(x, z0 - 26, 0);
  W.futureSigns = future;

  /* ---------- trees on the hills ---------- */
  for (let i = 0; i < 140; i++) {
    const side = rnd.int(0, 2);
    const x = side === 0 ? rnd.range(-232, -195) : side === 1 ? rnd.range(205, 248) : rnd.range(-220, 240);
    const z = side === 2 ? rnd.range(-252, -215) : rnd.range(-250, 95);
    W.tree(x, z, W.terrain(x, z), true);
  }

  /* ---------- build the batches ---------- */
  M.sign = new THREE.MeshStandardMaterial({ map: signAtlas, roughness: 0.6, emissiveMap: signAtlas, emissive: 0xffffff, emissiveIntensity: 0.15 });
  M.glassShop = new THREE.MeshStandardMaterial({ color: 0x2c4a60, roughness: 0.1, metalness: 0.5, emissive: 0xffd89a, emissiveIntensity: 0 });
  const meshes = B.build((k) => M[k] || M.vc, { noCast: ['road', 'asphalt', 'cross', 'sidewalk', 'grass', 'planks', 'sign', 'ao'] });
  for (const m of meshes) W.group.add(m);
  W.batchCount = meshes.length;

  W.isPaved = (x, z, y) => z < W.boardwalk.z1 + 0.5 || y > 0.45;
  /* palms: instanced trunks and fronds */
  BT.buildPalms(W);
  BT.buildLamps(W);
  BT.buildTrees(W);
};

/* ---------- builders used above ---------- */
BT.World.prototype.palm = function (x, z, y) { this.palms.push({ x, z, y: y === null || y === undefined ? this.terrain(x, z) : y, h: 6 + Math.random() * 3, lean: (Math.random() - 0.5) * 0.25, ry: Math.random() * 6.28 }); this.addSolid(x - 0.25, x + 0.25, z - 0.25, z + 0.25, 6, { noWalk: true }); };
BT.World.prototype.lamp = function (x, z, ry) { this.lamps.push({ x, z, ry }); this.addSolid(x - 0.15, x + 0.15, z - 0.15, z + 0.15, 5, { noWalk: true }); };
BT.World.prototype.trees = null;
BT.World.prototype.tree = function (x, z, y, big) { (this.treeList = this.treeList || []).push({ x, z, y, s: (big ? 1.4 : 1) * (0.8 + Math.random() * 0.5) }); if (!big) this.addSolid(x - 0.3, x + 0.3, z - 0.3, z + 0.3, 3, { noWalk: true }); };
BT.World.prototype.bench = function (x, z, ry, y) {
  const g = new THREE.Group(); const wood = new THREE.MeshStandardMaterial({ color: 0xb98a5c, roughness: 0.8 }), iron = new THREE.MeshStandardMaterial({ color: 0x2a3a34, roughness: 0.5, metalness: 0.5 });
  const seat = new THREE.Mesh(new THREE.BoxGeometry(2, 0.08, 0.5), wood); seat.position.y = 0.48; g.add(seat);
  const back = new THREE.Mesh(new THREE.BoxGeometry(2, 0.5, 0.06), wood); back.position.set(0, 0.8, -0.24); g.add(back);
  for (const s of [-0.85, 0.85]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.48, 0.5), iron); l.position.set(s, 0.24, 0); g.add(l); }
  g.position.set(x, y || 0.16, z); g.rotation.y = ry; g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); this.group.add(g);
};
BT.World.prototype.cafeTable = function (x, z) {
  const g = new THREE.Group(); const white = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 });
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.05, 16), white); top.position.y = 0.75; g.add(top);
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.75, 8), white); leg.position.y = 0.37; g.add(leg);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.4, 6), white); pole.position.y = 1.5; g.add(pole);
  const um = new THREE.Mesh(new THREE.ConeGeometry(1.5, 0.6, 12), new THREE.MeshStandardMaterial({ color: 0xffb347, roughness: 0.7 })); um.position.y = 2.6; g.add(um);
  for (const a of [0, Math.PI]) { const ch = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.06, 0.45), white); ch.position.set(Math.cos(a) * 0.95, 0.45, Math.sin(a) * 0.95); g.add(ch); const cb = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.45, 0.45), white); cb.position.set(Math.cos(a) * 1.18, 0.7, Math.sin(a) * 0.95); g.add(cb); }
  g.position.set(x, 0.16, z); g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); this.group.add(g);
  this.addSolid(x - 0.6, x + 0.6, z - 0.6, z + 0.6, 0.9, { noWalk: true });
};
BT.World.prototype.barrier = function (x, z, ry) {
  const g = new THREE.Group();
  for (let i = -2; i <= 2; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.35, 0.15), new THREE.MeshStandardMaterial({ color: i % 2 ? 0xffffff : 0xff6a2a, roughness: 0.6 })); b.position.set(i * 2.3, 1, 0); g.add(b); const l = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1, 0.1), new THREE.MeshStandardMaterial({ color: 0x888888 })); l.position.set(i * 2.3, 0.5, 0); g.add(l); }
  g.position.set(x, 0, z); g.rotation.y = ry; this.group.add(g);
  const hw = 6.5; if (Math.abs(Math.sin(ry)) > 0.5) this.addSolid(x - 0.4, x + 0.4, z - hw, z + hw, 1.3); else this.addSolid(x - hw, x + hw, z - 0.4, z + 0.4, 1.3);
};

BT.buildPalms = function (W) {
  const n = W.palms.length; if (!n) return;
  const trunkG = new THREE.CylinderGeometry(0.15, 0.27, 1, 9, 18); trunkG.translate(0, 0.5, 0);
  { const pp = trunkG.attributes.position, col = new Float32Array(pp.count * 3), a = new THREE.Color('#8a6a48'), b = new THREE.Color('#b8956a'); for (let i = 0; i < pp.count; i++) { const t = (Math.sin(pp.getY(i) * 113) * 0.5 + 0.5); const cc = a.clone().lerp(b, t); col.set([cc.r, cc.g, cc.b], i * 3); const r = 1 + (t - 0.5) * 0.06; pp.setX(i, pp.getX(i) * r); pp.setZ(i, pp.getZ(i) * r); } trunkG.setAttribute('color', new THREE.BufferAttribute(col, 3)); trunkG.computeVertexNormals(); }
  const tc = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 });
  const trunks = new THREE.InstancedMesh(trunkG, tc, n); trunks.castShadow = true;
  // frond: a drooping leaf strip
  const fg = new THREE.PlaneGeometry(1.5, 3.6, 2, 8); fg.translate(0, 1.8, 0);
  const p = fg.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), x = p.getX(i); p.setZ(i, -Math.pow(y / 3.6, 2) * 1.8 - Math.abs(x) * 0.35); }
  fg.rotateX(-Math.PI / 2 + 0.55); fg.computeVertexNormals();
  const fm = new THREE.MeshStandardMaterial({ map: BT.tex.leaf, alphaTest: 0.45, roughness: 0.75, side: THREE.DoubleSide });
  fm.userData.envBase = 0.6;
  const F = 9;
  const fronds = new THREE.InstancedMesh(fg, fm, n * F); fronds.castShadow = true;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), v = new THREE.Vector3();
  W.palms.forEach((pm, i) => {
    e.set(pm.lean, 0, pm.lean * 0.6); q.setFromEuler(e); s.set(1, pm.h, 1); v.set(pm.x, pm.y, pm.z); m.compose(v, q, s); trunks.setMatrixAt(i, m);
    pm.top = new THREE.Vector3(0, pm.h, 0).applyQuaternion(q).add(v);
  });
  trunks.instanceMatrix.needsUpdate = true;
  trunks.frustumCulled = false; fronds.frustumCulled = false;
  W.group.add(trunks, fronds);
  W.palmMesh = { trunks, fronds, F, m, q, e, s };
  W.updatePalms = function (t, wind, cam) {
    const P = W.palmMesh;
    for (let i = 0; i < n; i++) {
      const pm = W.palms[i];
      if (pm.done && Math.abs(pm.x - cam.x) + Math.abs(pm.z - cam.z) > 110) continue; // only sway nearby palms
      pm.done = true;
      for (let f = 0; f < F; f++) {
        const sway = Math.sin(t * 1.7 + i * 1.3 + f) * 0.08 * wind;
        P.e.set(sway, pm.ry + (f / F) * Math.PI * 2, 0, 'YXZ'); P.q.setFromEuler(P.e); P.s.set(1, 1, 1);
        P.m.compose(pm.top, P.q, P.s); P.fronds.setMatrixAt(i * F + f, P.m);
      }
    }
    P.fronds.instanceMatrix.needsUpdate = true;
  };
};

BT.buildLamps = function (W) {
  const n = W.lamps.length; if (!n) return;
  const g = new THREE.CylinderGeometry(0.07, 0.1, 5, 6); g.translate(0, 2.5, 0);
  const pm = new THREE.MeshStandardMaterial({ color: 0x2f3a3f, roughness: 0.5, metalness: 0.6 });
  const poles = new THREE.InstancedMesh(g, pm, n);
  const hg = new THREE.BoxGeometry(0.5, 0.18, 1.1); hg.translate(0, 5, 0.4);
  const hm = new THREE.MeshStandardMaterial({ color: 0xf8f4e8, emissive: 0xffd89a, emissiveIntensity: 0 });
  const heads = new THREE.InstancedMesh(hg, hm, n);
  const m = new THREE.Matrix4();
  W.lamps.forEach((l, i) => { m.makeRotationY(l.ry + Math.PI / 2); m.setPosition(l.x, 0.16, l.z); poles.setMatrixAt(i, m); heads.setMatrixAt(i, m); });
  poles.castShadow = true; poles.frustumCulled = false; heads.frustumCulled = false;
  W.group.add(poles, heads);
  W.lampHead = hm;
};

BT.buildTrees = function (W) {
  const list = W.treeList || []; const n = list.length; if (!n) return;
  const tg = new THREE.CylinderGeometry(0.18, 0.25, 2.2, 6); tg.translate(0, 1.1, 0);
  const cg = new THREE.IcosahedronGeometry(1.6, 2); { const pp = cg.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < pp.count; i++) { v.fromBufferAttribute(pp, i); const n = 1 + Math.sin(v.x * 3.1 + v.y * 2.3) * 0.12 + Math.sin(v.z * 4.7 - v.y * 1.9) * 0.1; const nx = v.x, ny = v.y, nz = v.z; v.multiplyScalar(n); pp.setXYZ(i, v.x, v.y, v.z); const l = Math.hypot(nx, ny, nz) || 1; cg.attributes.normal.setXYZ(i, nx / l, ny / l, nz / l); } } cg.translate(0, 3.2, 0); cg.scale(1, 1.1, 1);
  const trunks = new THREE.InstancedMesh(tg, new THREE.MeshStandardMaterial({ color: 0x7a5a3a, roughness: 0.9 }), n);
  const crowns = new THREE.InstancedMesh(cg, new THREE.MeshStandardMaterial({ color: 0x4f9a48, roughness: 0.9 }), n);
  const m = new THREE.Matrix4(), c = new THREE.Color();
  list.forEach((t, i) => { m.makeScale(t.s, t.s, t.s); m.setPosition(t.x, t.y, t.z); trunks.setMatrixAt(i, m); crowns.setMatrixAt(i, m); crowns.setColorAt(i, c.setHSL(0.27 + Math.random() * 0.08, 0.45, 0.35 + Math.random() * 0.12)); });
  trunks.castShadow = crowns.castShadow = true; trunks.frustumCulled = crowns.frustumCulled = false;
  W.group.add(trunks, crowns);
};

BT.makeFerris = function (parent, x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z);
  const white = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4, metalness: 0.3 });
  const R = 14;
  for (const s of [-1.2, 1.2]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.4, R + 2, 8), white); leg.position.set(s * 2.2, (R + 2) / 2, 0); leg.rotation.z = s * 0.15; g.add(leg); }
  const wheel = new THREE.Group(); wheel.position.y = R + 1.5; g.add(wheel);
  for (const zz of [-1, 1]) { const rim = new THREE.Mesh(new THREE.TorusGeometry(R, 0.18, 8, 64), white); rim.position.z = zz; wheel.add(rim); }
  const colors = [0xff6fae, 0x2fb6d8, 0xffd23c, 0x7ad04a, 0xff8a3d, 0xc04ad8];
  const cars = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, R, 4), white); sp.position.set(Math.cos(a) * R / 2, Math.sin(a) * R / 2, 0); sp.rotation.z = a - Math.PI / 2; wheel.add(sp);
    const bulbs = new THREE.Mesh(new THREE.SphereGeometry(0.22, 6, 4), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: colors[i % 6], emissiveIntensity: 1.2 })); bulbs.position.set(Math.cos(a) * R, Math.sin(a) * R, 1.2); wheel.add(bulbs);
    const gon = new THREE.Group(); gon.position.set(Math.cos(a) * R, Math.sin(a) * R, 0);
    const cab = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.2, 1.6, 10), new THREE.MeshStandardMaterial({ color: colors[i % 6], roughness: 0.5 })); cab.position.y = -1.4; gon.add(cab);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.2, 0.6, 10), white); roof.position.y = -0.3; gon.add(roof);
    wheel.add(gon); cars.push(gon);
  }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  parent.add(g);
  return { g, wheel, cars, update(t) { wheel.rotation.z = t * 0.08; for (const c of cars) c.rotation.z = -wheel.rotation.z; } };
};

BT.makeSignAtlas = function (names) {
  const W2 = 1024, H2 = 1024, cols = 2, rows = 16, cw = W2 / cols, ch = H2 / rows;
  const c = document.createElement('canvas'); c.width = W2; c.height = H2; const g = c.getContext('2d');
  const bgs = ['#1e2230', '#ffffff', '#ff6fae', '#2fb6d8', '#ffd23c', '#2d5a3a', '#7a1e2e', '#6a4ad8'];
  names.forEach((n, i) => {
    const x = (i % cols) * cw, y = Math.floor(i / cols) * ch;
    const bg = bgs[i % bgs.length];
    g.fillStyle = bg; g.fillRect(x + 2, y + 2, cw - 4, ch - 4);
    g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = 3; g.strokeRect(x + 6, y + 6, cw - 12, ch - 12);
    g.fillStyle = bg === '#ffffff' || bg === '#ffd23c' ? '#1e2230' : '#ffffff';
    g.font = 'bold 40px "Trebuchet MS", "Avenir Next", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    let fs = 40; while (g.measureText(n).width > cw - 40 && fs > 18) { fs -= 2; g.font = 'bold ' + fs + 'px "Trebuchet MS", "Avenir Next", system-ui, sans-serif'; }
    g.fillText(n, x + cw / 2, y + ch / 2 + 2);
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
};

BT.makeClock = function () {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshStandardMaterial({ map: t, roughness: 0.5, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0.1 });
  let last = -1;
  const draw = (hours) => {
    const mins = Math.floor(hours * 60) % 720; if (mins === last) return; last = mins;
    g.fillStyle = '#fbf7ee'; g.fillRect(0, 0, 256, 256);
    g.strokeStyle = '#2a2a2a'; g.lineWidth = 8; g.beginPath(); g.arc(128, 128, 118, 0, 6.283); g.stroke();
    g.fillStyle = '#2a2a2a'; g.font = 'bold 28px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const rn = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283 - Math.PI / 2; g.fillText(rn[i], 128 + Math.cos(a) * 92, 128 + Math.sin(a) * 92); }
    const hand = (a, l, w) => { g.lineWidth = w; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(a) * l, 128 + Math.sin(a) * l); g.stroke(); };
    hand(((mins / 60) / 12) * 6.283 - Math.PI / 2, 55, 8); hand(((mins % 60) / 60) * 6.283 - Math.PI / 2, 80, 5);
    t.needsUpdate = true;
  };
  draw(10);
  return { mat, draw };
};
