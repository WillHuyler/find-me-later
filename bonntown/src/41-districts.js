/* ===== BONNTOWN districts around Downtown 2026 =====
   Old Bonntown (1776) to the west, Maple Lane (homes) to the northwest, Revolution Ridge (forest and
   fort) up the hill to the north, Bonntown Speedway (a closed oval) to the northeast and Freedom Harbor
   (docks and boats) to the east. Roads join them all to Downtown. Everything here is built in code. */
BT.DISTRICTS = {
  oldtown: { name: 'Old Bonntown', x0: -410, x1: -242, z0: -135, z1: 55, cx: -325, cz: -45 },
  maple: { name: 'Maple Lane', x0: -420, x1: -236, z0: -400, z1: -228, cx: -330, cz: -305 },
  ridge: { name: 'Revolution Ridge', x0: -200, x1: 200, z0: -400, z1: -210, cx: -20, cz: -335 },
  speedway: { name: 'Bonntown Speedway', x0: 238, x1: 432, z0: -345, z1: -236, cx: 335, cz: -292 },
  harbor: { name: 'Freedom Harbor', x0: 205, x1: 432, z0: -45, z1: 140, cx: 330, cz: 60 }
};
/* flat ground for districts and the roads that reach them; 1 inside, fading to 0 over 20 m */
BT.FLAT_PADS = [[-415, -238, -140, 60], [-252, -178, -58, -42], [-425, -232, -405, -225], [-173, -157, -308, -196], [-236, -157, -308, -292], [236, 434, -348, -232], [177, 250, -248, -232], [177, 193, -248, -196], [200, 435, -50, 140]];
BT.flatMask = function (x, z) {
  let m = 0;
  for (const p of BT.FLAT_PADS) {
    const dx = Math.max(p[0] - x, 0, x - p[1]), dz = Math.max(p[2] - z, 0, z - p[3]), d = Math.hypot(dx, dz);
    if (d <= 0) return 1; if (d < 20) { const t = 1 - d / 20; m = Math.max(m, t * t * (3 - 2 * t)); }
  }
  return m;
};
/* the ground: Downtown is flat, hills rise around it, the ridge climbs gently to a plateau */
BT.terrainHeight = function (x, z) {
  let y = 0;
  if (z > 112) y = z < 140 ? 0.25 - (z - 112) * 0.012 : Math.max(-3.2, -0.09 - (z - 140) * 0.045);
  const ex = Math.max(0, -186 - x, x - 202), ez = Math.max(0, -206 - z);
  let hill = ex > 0 || ez > 0 ? Math.min(28, Math.pow(Math.max(ex, ez), 1.25) * 0.35) : 0;
  if (z < -206 && x > -236 && x < 236) { // Revolution Ridge: a gentle climb you can walk or drive, topping out at 15 m
    const r = Math.min(15, (-206 - z) * 0.17), ax = Math.abs(x), e = ax < 205 ? 1 : 1 - (ax - 205) / 31, k = e * e * (3 - 2 * e);
    hill = hill * (1 - k) + r * k;
  }
  return y + hill * (1 - BT.flatMask(x, z));
};
BT.buildDistricts = function (W, B, rnd, M) {
  const S = BT.WORLD, D = BT.DISTRICTS, gy = (x, z) => W.terrain(x, z);
  const RW = S.ROAD;
  W.farRoads = [];
  const road = (pts, w, trail) => { W.farRoads.push({ pts, w, trail }); strip(pts, w, trail ? 'sidewalk' : 'road', trail ? 0.05 : 0.04); };
  // ground-hugging strips for roads and trails: points [[x,z],...], width, material key
  const strip = (pts, w, key, lift, color) => {
    const pos = [], uv = [], idx = []; let acc = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l;
      if (i > 0) acc += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      for (const s of [-1, 1]) { const x = pts[i][0] + nx * w / 2 * s, z = pts[i][1] + nz * w / 2 * s; pos.push(x, gy(x, z) + (lift || 0.04), z); uv.push((s + 1) / 2, acc / w); }
      if (i > 0) { const o = (i - 1) * 2; idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    // make sure the strip faces up
    const n = g.attributes.normal; if (n.count && n.getY(0) < 0) { for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; } g.setIndex(idx); g.computeVertexNormals(); }
    B.add(key, g, null, color);
  };
  const line = (x0, z0, x1, z1, step) => { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / (step || 6))); const p = []; for (let i = 0; i <= n; i++) p.push([x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n]); return p; };
  // a house with a pitched roof: body box, roof prism along x, chimney
  const gable = (w, d, h) => { const s = new THREE.Shape(); s.moveTo(-d / 2 - 0.4, 0); s.lineTo(d / 2 + 0.4, 0); s.lineTo(0, h); s.lineTo(-d / 2 - 0.4, 0); const g = new THREE.ExtrudeGeometry(s, { depth: w + 0.6, bevelEnabled: false }); g.translate(0, 0, -(w + 0.6) / 2); g.rotateY(Math.PI / 2); return g; };
  W.house = function (cx, cz, w, d, h, fkey, roofColor, ry, opts) {
    opts = opts || {}; const y0 = gy(cx, cz) + 0.1;
    const rot = ry || 0, sw = Math.abs(Math.sin(rot)) > 0.5;
    B.add('f_' + fkey, BT.boxUV(w, h, d, 16, 14), BT.M4(cx, y0 + h / 2, cz, rot));
    B.add('vc', gable(w, d, Math.max(2.2, d * 0.45)), BT.M4(cx, y0 + h, cz, rot), roofColor || '#4a4048');
    if (opts.chimney !== false) B.add('vc', new THREE.BoxGeometry(0.9, 2.6, 0.9), BT.M4(cx + Math.cos(rot) * (w * 0.3), y0 + h + 1.6, cz - Math.sin(rot) * (w * 0.3), rot), '#8a4a36');
    // front door and step on the street side (+z before rotation)
    const fx = Math.sin(rot) * (d / 2 + 0.06), fz = Math.cos(rot) * (d / 2 + 0.06);
    B.add('vc', new THREE.BoxGeometry(1.3, 2.3, 0.12), BT.M4(cx + fx, y0 + 1.15, cz + fz, rot), opts.door || '#2d5a3a');
    const hw = (sw ? d : w) / 2, hd = (sw ? w : d) / 2;
    W.addSolid(cx - hw, cx + hw, cz - hd, cz + hd, y0 + h + 0.4, { tag: 'building' });
    W.lots.push({ x0: cx - hw, x1: cx + hw, z0: cz - hd, z1: cz + hd, h, kind: opts.kind || 'house' });
  };
  const trees = (x0, x1, z0, z1, n, avoid) => { for (let i = 0; i < n; i++) { const x = rnd.range(x0, x1), z = rnd.range(z0, z1); if (avoid && avoid(x, z)) continue; W.tree(x, z, gy(x, z), true); } };
  // clear the old hill trees from district ground and the new roads
  if (W.treeList) W.treeList = W.treeList.filter((t) => BT.flatMask(t.x, t.z) < 0.05 && !(t.z < -200 && Math.abs(t.x + 22) < 14));

  /* ---------- roads out of Downtown ---------- */
  road(line(-171, -50, -410, -50), RW);                 // west to Old Bonntown
  road(line(-165, -196, -165, -294), RW);               // north-west to Maple Lane
  road(line(-165, -300, -412, -300), RW);
  road(line(-330, -390, -330, -232), RW - 2);
  road([[-25, -196], [-25, -226], ...line(-24, -240, -20, -318, 4)], 8, true); // the trail up Revolution Ridge
  road(line(185, -196, 185, -234), RW);                 // north-east to the Speedway
  road(line(179, -240, 262, -240), RW);
  road(line(191, 90, 425, 90), RW);                     // east along the shore to Freedom Harbor

  /* ---------- Old Bonntown: 1776 streets around a square ---------- */
  {
    const O = D.oldtown, sq = { x: O.cx, z: O.cz };
    strip(line(O.cx, O.z0 + 5, O.cx, O.z1 - 5), 9, 'sidewalk', 0.06); // cobbled cross street
    B.add('sidewalk', BT.boxUV(34, 0.1, 34, 4, 4), BT.M4(sq.x, 0.07, sq.z)); // the square
    // houses along the main street, both sides, gap for the square
    const fronts = ['brick', 'brick', 'white', 'butter', 'brick', 'mint', 'white', 'coral'];
    let i = 0;
    for (let x = O.x0 + 12; x < O.x1 - 8; x += 17) {
      if (Math.abs(x - sq.x) < 24) continue;
      for (const sd of [-1, 1]) { const z = -50 + sd * 14.5; W.house(x, z, 12, 9, rnd.range(6, 8.5), fronts[i++ % fronts.length], rnd.pick(['#4a4048', '#5a3a2e', '#3a4a5a']), sd < 0 ? 0 : Math.PI, { kind: 'oldtown' }); }
    }
    for (let z = O.z0 + 14; z < O.z1 - 8; z += 18) { if (Math.abs(z - sq.z) < 24) continue; for (const sd of [-1, 1]) W.house(sq.x + sd * 14, z, 10, 9, rnd.range(6, 8), fronts[i++ % fronts.length], '#4a4048', sd < 0 ? Math.PI / 2 : -Math.PI / 2, { kind: 'oldtown' }); }
    // the well in the square
    B.add('vc', new THREE.CylinderGeometry(1.4, 1.5, 1.0, 16, 1, true), BT.M4(sq.x, 0.6, sq.z), '#9a948c');
    B.add('vc', new THREE.CylinderGeometry(1.5, 1.5, 0.15, 16), BT.M4(sq.x, 1.1, sq.z), '#8a847c');
    for (const s of [-1, 1]) B.add('vc', new THREE.BoxGeometry(0.2, 2.6, 0.2), BT.M4(sq.x + s * 1.3, 2.2, sq.z), '#6a4a2e');
    B.add('vc', gable(3.2, 2.6, 1.1), BT.M4(sq.x, 3.4, sq.z), '#5a3a2e');
    W.addSolid(sq.x - 1.5, sq.x + 1.5, sq.z - 1.5, sq.z + 1.5, 1.2, { noWalk: true });
    W.well = { x: sq.x, z: sq.z };
    // the blacksmith's forge: an open shed with glowing coals
    const fx = sq.x + 30, fz = sq.z + 30; W.forge = { x: fx, z: fz };
    for (const [ox, oz] of [[-4, -3], [4, -3], [-4, 3], [4, 3]]) B.add('vc', new THREE.BoxGeometry(0.4, 4, 0.4), BT.M4(fx + ox, 2.1, fz + oz), '#5a3a22');
    B.add('vc', gable(9, 7, 2), BT.M4(fx, 4.1, fz), '#3a3030');
    B.add('vc', new THREE.BoxGeometry(2.4, 1.0, 1.6), BT.M4(fx - 1.5, 0.6, fz - 1.5), '#6a6460');
    const coals = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.2, 1.2), new THREE.MeshStandardMaterial({ color: 0x3a1a0a, emissive: 0xff5a1a, emissiveIntensity: 1.4, roughness: 0.9 }));
    coals.position.set(fx - 1.5, 1.15, fz - 1.5); W.group.add(coals); W.forge.coals = coals;
    B.add('vc', new THREE.BoxGeometry(1.0, 0.5, 0.45), BT.M4(fx + 1.5, 0.95, fz), '#2a2a30'); B.add('vc', new THREE.BoxGeometry(0.5, 0.7, 0.4), BT.M4(fx + 1.5, 0.45, fz), '#4a3a2a');
    W.addSolid(fx - 3, fx + 0.2, fz - 2.5, fz - 0.5, 1.1, { noWalk: true }); W.addSolid(fx + 1, fx + 2, fz - 0.3, fz + 0.3, 1.2, { noWalk: true });
    // the portal's twin: it stands in the square, where 1776 meets 2026
    const arch = W.portal.arch.clone(); arch.position.set(sq.x, 0.2, sq.z + 10); W.group.add(arch);
    W.portal2 = { arch, ring: arch.children[0], inner: arch.children[1], x: sq.x, z: sq.z + 10 };
    // lanterns, a town-crier post and a few trees
    for (const [lx, lz] of [[sq.x - 16, sq.z - 16], [sq.x + 16, sq.z - 16], [sq.x - 16, sq.z + 16], [sq.x + 16, sq.z + 16]]) W.lamp(lx, lz, 0);
    B.add('vc', new THREE.CylinderGeometry(0.15, 0.15, 3.2, 8), BT.M4(sq.x - 9, 1.7, sq.z + 8), '#6a4a2e'); B.add('vc', new THREE.BoxGeometry(1.4, 1.0, 0.1), BT.M4(sq.x - 9, 2.8, sq.z + 8.1), '#efe6d2');
    trees(O.x0, O.x1, O.z0, O.z1, 26, (x, z) => Math.abs(z + 50) < 24 || Math.abs(x - O.cx) < 20 || [...W.near(x, z, 3)].some((s) => x > s.minx - 2 && x < s.maxx + 2 && z > s.minz - 2 && z < s.maxz + 2));
    W.pois.push({ x: sq.x, z: sq.z + 10, kind: 'portal', name: 'Old Bonntown portal' }, { x: fx, z: fz, kind: 'forge', name: 'The Forge' });
  }

  /* ---------- Maple Lane: homes with yards and white fences ---------- */
  {
    const Mp = D.maple; W.mailboxes = [];
    const pastel = ['coral', 'mint', 'butter', 'lavender', 'white', 'teal'];
    let i = 0;
    for (let x = Mp.x0 + 14; x < Mp.x1 - 10; x += 22) {
      if (Math.abs(x + 330) < 14) continue;
      for (const sd of [-1, 1]) {
        const z = -300 + sd * 24; W.house(x, z, 12, 10, 6, pastel[i++ % pastel.length], rnd.pick(['#c8683e', '#4a5a6a', '#6a4a3a']), sd < 0 ? 0 : Math.PI, { kind: 'house', door: rnd.pick(['#e84a4a', '#2f6ad8', '#ffc83d', '#2d5a3a']) });
        // front lawn, fence and mailbox toward the street
        const lz = -300 + sd * 13; B.add('grass', new THREE.PlaneGeometry(16, 8).rotateX(-Math.PI / 2), BT.M4(x, gy(x, lz) + 0.05, lz));
        const fz2 = -300 + sd * 9; for (let k = -7; k <= 7; k += 1) if (Math.abs(k) > 1) B.add('vc', new THREE.BoxGeometry(0.12, 0.9, 0.06), BT.M4(x + k, gy(x + k, fz2) + 0.5, fz2), '#ffffff');
        B.add('vc', new THREE.BoxGeometry(15, 0.08, 0.06), BT.M4(x, gy(x, fz2) + 0.75, fz2), '#ffffff');
        const mx = x + 3, mz = -300 + sd * 8.2; B.add('vc', new THREE.BoxGeometry(0.1, 1.1, 0.1), BT.M4(mx, gy(mx, mz) + 0.55, mz), '#6a4a2e'); B.add('vc', new THREE.BoxGeometry(0.5, 0.35, 0.7), BT.M4(mx, gy(mx, mz) + 1.25, mz), '#2f6ad8');
        W.mailboxes.push({ x: mx, z: mz });
      }
    }
    // the Bonntown Pet Rescue, on the empty lot by the cross street, with a fenced pen beside it
    W.house(-314, -277, 10, 8, 5, 'mint', '#c8683e', Math.PI, { kind: 'shop', door: '#ffc83d' });
    W.shelter = { x: -314, z: -277, door: -283.2 };
    B.add('vc', new THREE.BoxGeometry(4.4, 0.8, 0.08), BT.M4(-314, gy(-314, -281) + 3.6, -281.2, Math.PI), '#ffffff'); B.add('vc', new THREE.BoxGeometry(0.6, 0.5, 0.1), BT.M4(-314, gy(-314, -281) + 3.6, -281.3, Math.PI), '#e84a4a');
    { const px = -305, pz = -273; for (let k = -3; k <= 3; k++) for (const [ox, oz] of [[k, -2.5], [k, 2.5]]) B.add('vc', new THREE.BoxGeometry(0.1, 0.8, 0.1), BT.M4(px + ox, gy(px + ox, pz + oz) + 0.4, pz + oz), '#ffffff'); for (const oz of [-2.5, 2.5]) B.add('vc', new THREE.BoxGeometry(6.2, 0.08, 0.06), BT.M4(px, gy(px, pz + oz) + 0.65, pz + oz), '#ffffff'); }
    W.pois.push({ x: -314, z: -284, kind: 'shop', name: 'Pet Rescue' });
    trees(Mp.x0, Mp.x1, Mp.z0, Mp.z1, 30, (x, z) => Math.abs(z + 300) < 34 || Math.abs(x + 330) < 8 || (x > -322 && x < -298 && z > -290 && z < -266));
    W.pois.push({ x: Mp.cx, z: -300, kind: 'home', name: 'Maple Lane' });
  }

  /* ---------- Revolution Ridge: forest, a wooden fort and a lookout ---------- */
  {
    const R = D.ridge, fx = R.cx, fz = R.cz, fy = gy(fx, fz); W.fort = { x: fx, z: fz, y: fy };
    const logs = (x0, z0, x1, z1) => { const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.7); for (let k = 0; k <= n; k++) { const x = x0 + (x1 - x0) * k / n, z = z0 + (z1 - z0) * k / n; B.add('vc', new THREE.CylinderGeometry(0.34, 0.36, 4.2 + (k % 3) * 0.2, 7), BT.M4(x, gy(x, z) + 2.0, z), '#7a5432'); } W.addSolid(Math.min(x0, x1) - 0.4, Math.max(x0, x1) + 0.4, Math.min(z0, z1) - 0.4, Math.max(z0, z1) + 0.4, fy + 4.3, { tag: 'building', noWalk: true }); };
    const h = 20;
    logs(fx - h, fz - h, fx + h, fz - h); logs(fx - h, fz - h, fx - h, fz + h); logs(fx + h, fz - h, fx + h, fz + h);
    logs(fx - h, fz + h, fx - 4, fz + h); logs(fx + 4, fz + h, fx + h, fz + h); // the gate faces the trail
    // lookout tower with a ramp to its deck
    const tx = fx + 8, tz = fz - 8, deck = fy + 6;
    for (const [ox, oz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) B.add('vc', new THREE.BoxGeometry(0.4, 6, 0.4), BT.M4(tx + ox, fy + 3, tz + oz), '#5a3a22');
    B.add('planks', BT.boxUV(5, 0.3, 5, 4, 4), BT.M4(tx, deck, tz)); W.addSolid(tx - 2.5, tx + 2.5, tz - 2.5, tz + 2.5, deck + 0.15, { bottom: deck - 0.3 });
    B.add('vc', new THREE.ConeGeometry(3.6, 2.2, 4), BT.M4(tx, deck + 3.2, tz, Math.PI / 4), '#3a4a2e');
    for (let k = 1; k <= 12; k++) { const xa = tx - 2.5 - 0.8 * (13 - k), xb = xa + 0.8, top = fy + 0.5 * k; B.add('planks', BT.boxUV(0.8, 0.5 * k, 2.2, 2, 2), BT.M4((xa + xb) / 2, top - 0.25 * k, tz)); W.addSolid(xa, xb, tz - 1.1, tz + 1.1, top); }
    W.lookout = { x: tx, z: tz, y: deck };
    // flag and a signal bell
    B.add('vc', new THREE.CylinderGeometry(0.08, 0.08, 9, 8), BT.M4(fx - 8, fy + 4.5, fz - 8), '#d6d0c0');
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.5), new THREE.MeshStandardMaterial({ color: 0x2f6ad8, side: THREE.DoubleSide, roughness: 0.8 })); flag.position.set(fx - 6.8, fy + 8.2, fz - 8); W.group.add(flag); W.dyn.push((t) => { flag.rotation.y = Math.sin(t * 2.1) * 0.25; });
    W.bell = { x: fx - 3, z: fz + 6 }; B.add('vc', new THREE.CylinderGeometry(0.5, 0.8, 0.9, 12), BT.M4(W.bell.x, fy + 2.4, W.bell.z), '#c8a040'); B.add('vc', new THREE.BoxGeometry(2.2, 0.25, 0.25), BT.M4(W.bell.x, fy + 3.0, W.bell.z), '#5a3a22');
    for (const s of [-1, 1]) B.add('vc', new THREE.BoxGeometry(0.25, 3.0, 0.25), BT.M4(W.bell.x + s, fy + 1.5, W.bell.z), '#5a3a22');
    // trail markers up the hill
    W.trailMarks = []; for (let k = 0; k < 5; k++) { const z = -232 - k * 20, x = -23 + (k % 2 ? 2 : -2); W.trailMarks.push({ x, z }); B.add('vc', new THREE.BoxGeometry(0.3, 1.4, 0.3), BT.M4(x + 5, gy(x + 5, z) + 0.7, z), '#c8a040'); }
    // the forest, kept off the trail and out of the fort
    trees(R.x0, R.x1, -398, -215, 260, (x, z) => Math.abs(x + 22) < 9 || (Math.abs(x - fx) < h + 6 && Math.abs(z - fz) < h + 6));
    W.pois.push({ x: fx, z: fz, kind: 'fort', name: 'Ridge fort' });
  }

  /* ---------- Bonntown Speedway: a closed oval with walls and a grandstand ---------- */
  {
    const Sp = D.speedway, cx = Sp.cx, cz = Sp.cz, L = 50, Rr = 34, TW = 14;
    const oval = (r, n) => { const p = []; for (let k = 0; k <= n; k++) { const t = k / n * Math.PI * 2; let x, z; // a stadium shape: two straights and two half circles
      const per = 4 * L + 2 * Math.PI * r, s = t / (Math.PI * 2) * per;
      if (s < 2 * L) { x = cx - L + s; z = cz + r; } else if (s < 2 * L + Math.PI * r) { const a = (s - 2 * L) / r; x = cx + L + Math.sin(a) * r; z = cz + Math.cos(a) * r; } else if (s < 4 * L + Math.PI * r) { x = cx + L - (s - 2 * L - Math.PI * r); z = cz - r; } else { const a = (s - 4 * L - Math.PI * r) / r; x = cx - L - Math.sin(a) * r; z = cz - Math.cos(a) * r; }
      p.push([x, z]); } return p; };
    W.speedwayPath = oval(Rr, 120);
    strip(W.speedwayPath, TW, 'asphalt', 0.06);
    // walls: low barriers along the inner and outer edges, with a gap on the outside for the way in
    const wall = (r, gap) => { const p = oval(r, 90); for (let k = 0; k < p.length - 1; k++) { const a = p[k], b = p[k + 1], mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2; if (gap && gap(mx, mz)) continue; const l = Math.hypot(b[0] - a[0], b[1] - a[1]), ry = Math.atan2(b[0] - a[0], b[1] - a[1]); B.add('vc', new THREE.BoxGeometry(0.5, 0.9, l + 0.1), BT.M4(mx, gy(mx, mz) + 0.5, mz, ry), k % 2 ? '#ffffff' : '#e84a4a'); W.addSolid(mx - 0.5, mx + 0.5, mz - 0.5, mz + 0.5, gy(mx, mz) + 1.0, { noWalk: true }); } };
    wall(Rr - TW / 2 - 0.3); wall(Rr + TW / 2 + 0.3, (x, z) => x < cx - L + 4 && z > cz + 10);
    // grandstand along the south straight, with seats you can climb
    for (let k = 0; k < 5; k++) { const z = cz + Rr + TW / 2 + 3 + k * 1.2; B.add('vc', new THREE.BoxGeometry(60, 0.6 + k * 0.6, 1.2), BT.M4(cx + 10, (0.6 + k * 0.6) / 2, z), k % 2 ? '#2f6ad8' : '#ffc83d'); W.addSolid(cx - 20, cx + 40, z - 0.6, z + 0.6, 0.6 + k * 0.6); }
    // start line and gantry
    const sx = cx - 10; B.add('vc', new THREE.PlaneGeometry(1.2, TW).rotateX(-Math.PI / 2), BT.M4(sx, gy(sx, cz + Rr) + 0.08, cz + Rr), '#ffffff');
    for (const s of [-1, 1]) B.add('vc', new THREE.BoxGeometry(0.4, 6, 0.4), BT.M4(sx, 3, cz + Rr + s * (TW / 2 + 0.8)), '#4a4a52');
    B.add('vc', new THREE.BoxGeometry(0.6, 1.2, TW + 2), BT.M4(sx, 6.2, cz + Rr), '#1e2230');
    W.speedway = { cx, cz, L, R: Rr, TW, startX: sx, startZ: cz + Rr };
    W.pois.push({ x: cx, z: cz, kind: 'speedway', name: 'Speedway start' });
  }

  /* ---------- Freedom Harbor: docks, warehouses, boats and a tall ship ---------- */
  {
    const Hb = D.harbor;
    for (let k = 0; k < 5; k++) { const x0 = 215 + k * 42; W.building(x0, x0 + 30, 40, 76, rnd.range(9, 14), k % 2 ? 'brick' : 'teal', { tiles: k % 2 === 1, kind: 'building', front: ['s', null] }); }
    // three docks on piles, walkable, out into the water
    W.docks = [];
    for (const dx of [280, 335, 390]) {
      const z0 = 104, z1 = 196, y = 0.35; W.docks.push({ x: dx, z0, z1, y });
      B.add('planks', BT.boxUV(6, 0.35, z1 - z0, 4, 4), BT.M4(dx, y, (z0 + z1) / 2));
      for (let z = z0 + 4; z < z1; z += 8) for (const s of [-1, 1]) B.add('vc', new THREE.CylinderGeometry(0.22, 0.22, 5, 6), BT.M4(dx + s * 2.7, y - 2.4, z), '#6a4a2e');
      W.addSolid(dx - 3, dx + 3, z0, z1, y + 0.18, { bottom: y - 0.4 });
    }
    // boats that bob on the water
    const boats = [];
    const hullMat = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.5 });
    const boat = (x, z, s, c, ry) => { const g = new THREE.Group(); const hull = new THREE.Mesh(new THREE.BoxGeometry(2.2 * s, 1 * s, 6 * s), hullMat(c)); hull.position.y = 0.2 * s; g.add(hull); const bow = new THREE.Mesh(new THREE.ConeGeometry(1.1 * s, 2 * s, 4), hullMat(c)); bow.rotation.x = Math.PI / 2; bow.position.set(0, 0.2 * s, 4 * s); bow.rotation.z = Math.PI / 4; g.add(bow); const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08 * s, 0.08 * s, 7 * s, 6), hullMat(0xd6d0c0)); mast.position.y = 4 * s; g.add(mast); const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(0, 6 * s); sh.lineTo(0, 0); const sail = new THREE.Mesh(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 1 * s, 0.2), new THREE.Vector3(0, 7 * s, 0.2), new THREE.Vector3(0, 1 * s, 3.2 * s)]), new THREE.MeshStandardMaterial({ color: 0xfffaf0, side: THREE.DoubleSide, roughness: 0.8 })); sail.geometry.computeVertexNormals(); g.add(sail); g.position.set(x, S.WATER_Y, z); g.rotation.y = ry || 0; g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); W.group.add(g); boats.push({ g, ph: rnd() * 6 }); };
    boat(300, 150, 1, 0xe84a4a, 0.1); boat(312, 176, 1, 0xffffff, -0.2); boat(360, 140, 1, 0x2f6ad8, 0.3); boat(410, 170, 1.1, 0xffc83d, -0.1);
    // the tall ship, moored beside the middle dock
    { const g = new THREE.Group(); const hull = new THREE.Mesh(new THREE.BoxGeometry(6, 3, 26), hullMat(0x5a3a22)); hull.position.y = 0.8; g.add(hull); const rail = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.4, 26.2), hullMat(0xd4af37)); rail.position.y = 2.4; g.add(rail);
      const bow = new THREE.Mesh(new THREE.ConeGeometry(3, 6, 4), hullMat(0x5a3a22)); bow.rotation.x = Math.PI / 2; bow.rotation.z = Math.PI / 4; bow.position.set(0, 0.8, 16); g.add(bow);
      for (const [mz, mh] of [[-7, 16], [1, 20], [9, 15]]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, mh, 8), hullMat(0x7a5432)); m.position.set(0, 2 + mh / 2, mz); g.add(m); for (let k = 0; k < 2; k++) { const sail = new THREE.Mesh(new THREE.PlaneGeometry(7 - k * 1.5, 4.5), new THREE.MeshStandardMaterial({ color: 0xfaf4e4, side: THREE.DoubleSide, roughness: 0.85 })); sail.position.set(0, 6 + k * 5.5, mz + 0.3); sail.rotation.y = Math.PI / 2; g.add(sail); } }
      g.position.set(343.5 + 3.2, S.WATER_Y, 160); g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); W.group.add(g); W.ship = { g, x: 346.7, z: 160 }; boats.push({ g, ph: 1.3, big: true });
      W.addSolid(343.7, 349.7, 147, 173, 2.4, { noWalk: false });
    }
    W.dyn.push((t) => { for (const b of boats) { b.g.position.y = S.WATER_Y + Math.sin(t * (b.big ? 0.7 : 1.3) + b.ph) * (b.big ? 0.12 : 0.22); b.g.rotation.z = Math.sin(t * 0.9 + b.ph) * (b.big ? 0.02 : 0.06); } });
    // floating treasure buoys for the harbor hunt
    W.treasure = [[300, 212], [322, 232], [360, 222], [398, 238], [420, 206]].map(([x, z]) => ({ x, z }));
    for (let x = 222; x < 425; x += 16) W.palm(x + rnd.range(-2, 2), 100, null);
    W.pois.push({ x: 335, z: 120, kind: 'harbor', name: 'Harbor docks' });
  }
};
