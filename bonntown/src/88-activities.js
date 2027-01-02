/* ===== BONNTOWN activities =====
   Café shifts at Sunny Side Café, rescuing lost puppies, a photo album, the Ridge Run obstacle course,
   inventing at the forge workbench, and the Town Fair that everything you do helps build on Liberty Green.
   No timers unless the player picks a harder difficulty, no waiting, nothing lost for a mistake. */
BT.escH = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
BT.CAFE_MENU = [
  { id: 'smoothie', name: 'Mango smoothie', color: '#ffb347', lvl: 1 }, { id: 'muffin', name: 'Blueberry muffin', color: '#7a6ad8', lvl: 1 }, { id: 'lemonade', name: 'Lemonade', color: '#ffe14a', lvl: 1 },
  { id: 'toast', name: 'Honey toast', color: '#e8a23a', lvl: 2 }, { id: 'sandwich', name: 'Veggie sandwich', color: '#7ad04a', lvl: 2 },
  { id: 'tea', name: 'Iced peach tea', color: '#ff8a6a', lvl: 3 }, { id: 'fruit', name: 'Fruit cup', color: '#ff5a8a', lvl: 3 }
];
BT.PUPPIES = [
  { id: 'pepper', name: 'Pepper', color: '#2a2a30' }, { id: 'maple', name: 'Maple', color: '#c8683e' }, { id: 'sunny', name: 'Sunny', color: '#f2c86a' },
  { id: 'biscotti', name: 'Biscotti', color: '#e8dcc8' }, { id: 'comet', name: 'Comet', color: '#8a8a94' }, { id: 'nutmeg', name: 'Nutmeg', color: '#7a4a2a' }
];
BT.PHOTOS = [
  { id: 'lighthouse', name: 'Gull Point Lighthouse', hint: 'On the beach at the west end', r: 110 },
  { id: 'tower', name: 'Honeynewt Tower', hint: 'The tallest building downtown', r: 170 },
  { id: 'portal', name: 'The time portal', hint: 'Liberty Green', r: 30 },
  { id: 'forge', name: 'The forge in Old Bonntown', hint: 'Old Bonntown, 1776', r: 30 },
  { id: 'fort', name: 'The Ridge fort flag', hint: 'Top of Revolution Ridge', r: 60 },
  { id: 'ship', name: 'The tall ship', hint: 'Freedom Harbor', r: 90 },
  { id: 'gantry', name: 'The Speedway start line', hint: 'Bonntown Speedway', r: 60 },
  { id: 'dolphin', name: 'A dolphin', hint: 'Off the end of the pier', r: 60 },
  { id: 'biscuit', name: 'Biscuit the dachshund', hint: 'Somewhere up high', r: 45 },
  { id: 'marigold', name: 'Marigold', hint: 'Sunny Side Café', r: 14 }
];
BT.PARTS = { wood: 'Wood', spring: 'Spring', gear: 'Gear', brass: 'Brass', glass: 'Glass' };
BT.INVENTIONS = [
  { id: 'kite', name: 'Honeybee kite', need: { wood: 2, spring: 1 }, text: 'A striped kite that flies above you while you walk or run.' },
  { id: 'spyglass', name: 'Spyglass', need: { brass: 1, glass: 2 }, text: 'Zooms the camera in for faraway photos.' },
  { id: 'springs', name: 'Spring shoes', need: { spring: 2, gear: 1 }, text: 'Bouncy shoes that make every jump higher.' }
];
BT.FAIR = [
  { id: 'stage', name: 'The bandstand', how: 'Work 2 café shifts', done: (s) => (s.cafe.shifts || 0) >= 2 },
  { id: 'tent', name: 'The pet tent', how: 'Rescue 3 puppies', done: (s) => Object.keys(s.pets.rescued).length >= 3 },
  { id: 'gallery', name: 'The photo wall', how: 'Take 5 photos for your album', done: (s) => Object.keys(s.photos).length >= 5 },
  { id: 'bunting', name: 'Bunting and lanterns', how: 'Finish 3 courier runs', done: (s) => Object.keys((s.dist && s.dist.courier) || {}).length >= 3 },
  { id: 'rides', name: 'The inventors\' corner', how: 'Build 1 invention at the workbench', done: (s) => Object.keys(s.inv.built).length >= 1 }
];
BT.Game.prototype.setupActivities = function () {
  const G = this, W = G.W, s = G.save, P = G.player, E = G.E;
  s.cafe = s.cafe || { shifts: 0, tips: 0, best: 0 }; s.pets = s.pets || { rescued: {}, adopted: null }; s.photos = s.photos || {};
  s.inv = s.inv || { parts: {}, got: {}, built: {}, on: {} }; s.run = s.run || {}; s.fair = s.fair || {};
  const near = (x, z, r, y) => !P.car && dist2(P.x, P.z, x, z) < r * r && (y === undefined || Math.abs(P.y - y) < 2.5);
  const gy = (x, z) => W.groundAt(x, z, 40);
  const std = (c, r) => new THREE.MeshStandardMaterial({ color: c, roughness: r === undefined ? 0.7 : r });
  const A = G.act = {};

  /* ---- café: a chalkboard by the door ---- */
  A.cafe = { x: W.cafe.x + 5, z: W.cafe.z + 2.2 };
  { const g = new THREE.Group(); const bd = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.1, 0.06), std(0x24302a, 0.9)); bd.position.y = 0.9; bd.rotation.x = -0.18; g.add(bd); for (const sx of [-1, 1]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.3, 0.06), std(0x8a6a4a)); l.position.set(sx * 0.42, 0.62, 0.08); g.add(l); } const t = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.2), new THREE.MeshBasicMaterial({ color: 0xffffff })); t.position.set(0, 1.1, 0.045); t.rotation.x = -0.18; g.add(t); g.position.set(A.cafe.x, gy(A.cafe.x, A.cafe.z), A.cafe.z); W.group.add(g); A.cafeBoard = g; }
  G.addTrigger({ key: 'cafe_shift', label: 'Work a café shift', icon: 'cup', can: () => !G.mission && !G.carry && near(A.cafe.x, A.cafe.z, 2.4), fn: () => G.openCafe() });

  /* ---- puppies and the shelter ---- */
  const LG = W.libertyGreen;
  const spots = [[W.well.x + 7, W.well.z + 5], [W.fort.x + 34, W.fort.z + 30], [W.docks[0].x, 188], [W.mailboxes[2].x + 1, W.mailboxes[2].z - 5], [W.speedway.cx + 30, W.speedway.startZ + 12], [LG.cx - 20, LG.cz + 22]];
  A.pups = BT.PUPPIES.map((p, i) => { const d = BT.buildDog(p.color); d.root.scale.setScalar(0.78); const [x, z] = spots[i]; const y = gy(x, z); d.root.position.set(x, y, z); E.scene.add(d.root); return Object.assign({ x, z, y, home: [x, z], d, i }, p); });
  A.shelter = W.shelter; A.pen = { x: W.shelter.x + 9, z: W.shelter.z + 4 };
  G.addTrigger({ key: 'pup', labelFn: () => 'Pick up ' + G.pupNear.name, icon: 'heart', can: () => { if (s.pets.carry) return false; G.pupNear = A.pups.find((p) => !s.pets.rescued[p.id] && near(p.x, p.z, 2.2, p.y)); return !!G.pupNear; }, fn: () => { s.pets.carry = G.pupNear.id; G.audio.sfx('collect'); BT.bus.emit('toast', { text: G.pupNear.name + ' is following you! Take them to the Pet Rescue on Maple Lane.', big: true }); G.updateObjective(); } });
  G.addTrigger({ key: 'pup_drop', labelFn: () => 'Bring ' + BT.PUPPIES.find((q) => q.id === s.pets.carry).name + ' inside', icon: 'heart', can: () => !!s.pets.carry && near(A.shelter.x, A.shelter.door, 3.4), fn: () => G.rescuePup() });
  G.addTrigger({ key: 'adopt', label: 'Adopt a puppy', icon: 'heart', can: () => !s.pets.carry && Object.keys(s.pets.rescued).length > 0 && near(A.shelter.x, A.shelter.door, 3.4), fn: () => G.openAdopt() });

  /* ---- photos ---- */
  A.album = {};
  try { A.album = JSON.parse(localStorage.getItem('bonntown.album.v1') || '{}'); } catch (e) { A.album = {}; }

  /* ---- Ridge Run: posts and logs east of the fort, then a finish platform with a bell ---- */
  { const fy = W.fort.y, z0 = W.fort.z; A.run = { posts: [], start: { x: 14, z: z0 }, end: null };
    let x = 18; const hs = [0.6, 1.0, 1.4, 1.0, 1.6, 2.0, 1.5, 2.2, 2.6, 2.0, 2.8, 3.2];
    const mat = std(0x8a6a4a), top = std(0xffc83d, 0.5);
    // the posts and their yellow caps are drawn as two instanced meshes: 2 draw calls for the whole course
    const postI = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.62, 0.7, 1, 12).translate(0, 0.5, 0), mat, hs.length), capI = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.64, 0.64, 0.06, 12), top, hs.length); postI.castShadow = true;
    const M4 = new THREE.Matrix4();
    hs.forEach((h, i) => { const zz = z0 + (i % 2 ? 1.4 : -1.4); postI.setMatrixAt(i, M4.makeScale(1, h, 1).setPosition(x, fy, zz)); capI.setMatrixAt(i, M4.makeTranslation(x, fy + h + 0.03, zz)); W.addSolid(x - 0.5, x + 0.5, zz - 0.5, zz + 0.5, fy + h); A.run.posts.push({ x, z: zz, y: fy + h }); x += 2.9; });
    postI.computeBoundingSphere(); capI.computeBoundingSphere(); W.group.add(postI, capI);
    // a balance beam up to the finish platform
    const bx0 = x, bx1 = x + 7, py = fy + 3.2; const beam = new THREE.Mesh(new THREE.BoxGeometry(bx1 - bx0, 0.25, 0.45), mat); beam.position.set((bx0 + bx1) / 2, py, z0); W.group.add(beam); W.addSolid(bx0, bx1, z0 - 0.25, z0 + 0.25, py + 0.12);
    const pf = new THREE.Mesh(new THREE.BoxGeometry(5, 0.4, 5), std(0x5a3a22)); pf.position.set(bx1 + 2.5, py - 0.08, z0); W.group.add(pf); W.addSolid(bx1, bx1 + 5, z0 - 2.5, z0 + 2.5, py + 0.12, { bottom: py - 0.3 });
    for (const [ox, oz] of [[0.2, -2.3], [4.8, -2.3], [0.2, 2.3], [4.8, 2.3]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.3, py - fy, 0.3), mat); l.position.set(bx1 + ox, fy + (py - fy) / 2 - 0.3, z0 + oz); W.group.add(l); W.addSolid(bx1 + ox - 0.15, bx1 + ox + 0.15, z0 + oz - 0.15, z0 + oz + 0.15, py - 0.3, { noWalk: true }); }
    const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.55, 0.6, 12), std(0xd4af37, 0.3)); bell.position.set(bx1 + 2.5, py + 2.1, z0); W.group.add(bell); const post = new THREE.Mesh(new THREE.BoxGeometry(0.15, 2.4, 0.15), mat); post.position.set(bx1 + 4.4, py + 1.3, z0); W.group.add(post);
    A.run.end = { x: bx1 + 2.5, z: z0, y: py + 0.12 };
    // start flag
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.8), new THREE.MeshStandardMaterial({ color: 0x7ad04a, side: THREE.DoubleSide })); fl.position.set(A.run.start.x, fy + 2.6, z0 + 2.2); W.group.add(fl); const fp = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3, 6), std(0xffffff)); fp.position.set(A.run.start.x - 0.6, fy + 1.5, z0 + 2.2); W.group.add(fp);
    W.pois.push({ x: A.run.start.x + 20, z: z0, kind: 'stunt', name: 'Ridge Run' });
  }
  G.addTrigger({ key: 'run', label: 'Start the Ridge Run', icon: 'star', can: () => !G.mission && near(A.run.start.x, A.run.start.z, 2.6), fn: () => { G.mission = { kind: 'run', t: 0, i: 0 }; G.audio.sfx('ding'); BT.bus.emit('toast', { text: 'Ridge Run! Hop along the posts and cross the beam to ring the bell.', big: true }); G.updateObjective(); } });

  /* ---- parts to find for the workbench ---- */
  const partSpots = [['wood', W.fort.x - 30, W.fort.z + 26], ['wood', W.fort.x + 6, W.fort.z + 14], ['wood', W.well.x - 12, W.well.z + 16], ['spring', W.speedway.cx - 20, W.speedway.startZ + 11], ['spring', W.motors.slots[0].x + 4, W.motors.slots[0].z + 6], ['spring', W.mailboxes[5].x, W.mailboxes[5].z - 4], ['spring', W.plaza.cx + 14, W.plaza.cz + 14], ['gear', W.forge.x - 5, W.forge.z + 4], ['gear', W.lighthouse.x + 4, W.lighthouse.z - 8], ['brass', W.docks[2].x, 150], ['glass', W.tower.x0 - 3, W.tower.z1 + 3], ['glass', W.docks[1].x - 1.5, 120]];
  const pcol = { wood: 0x9a6a3a, spring: 0xc0c0c8, gear: 0xd4af37, brass: 0xc8a040, glass: 0x9fe8ff };
  A.parts = partSpots.map(([type, x, z], i) => { const g = new THREE.Group(); const base = new THREE.Mesh(type === 'gear' ? new THREE.TorusGeometry(0.22, 0.08, 6, 10) : type === 'spring' ? new THREE.TorusKnotGeometry(0.14, 0.04, 30, 5, 1, 5) : type === 'glass' ? new THREE.OctahedronGeometry(0.22) : new THREE.BoxGeometry(0.5, 0.14, 0.18), new THREE.MeshStandardMaterial({ color: pcol[type], roughness: 0.3, metalness: type === 'wood' ? 0 : 0.5, emissive: pcol[type], emissiveIntensity: 0.25, transparent: type === 'glass', opacity: type === 'glass' ? 0.8 : 1 })); g.add(base); const y = gy(x, z) + 0.9; g.position.set(x, y, z); g.visible = !s.inv.got[i]; E.scene.add(g); return { g, type, x, z, y, i }; });
  A.bench = { x: W.forge.x - 3.5, z: W.forge.z + 3.2 };
  { const g = new THREE.Group(); const top = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.12, 1), std(0x8a5a32)); top.position.y = 0.95; g.add(top); for (const [ox, oz] of [[-1, -0.4], [1, -0.4], [-1, 0.4], [1, 0.4]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.9, 0.1), std(0x5a3a22)); l.position.set(ox, 0.45, oz); g.add(l); } const vise = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.2, 0.25), std(0x4a4a52, 0.4)); vise.position.set(0.7, 1.1, 0); g.add(vise); g.position.set(A.bench.x, gy(A.bench.x, A.bench.z), A.bench.z); W.group.add(g); W.addSolid(A.bench.x - 1.1, A.bench.x + 1.1, A.bench.z - 0.5, A.bench.z + 0.5, 1.0, { noWalk: true }); }
  G.addTrigger({ key: 'bench', label: 'Use the workbench', icon: 'star', can: () => near(A.bench.x, A.bench.z + 1.3, 2.2), fn: () => G.openBench() });
  // the kite that follows you once built
  { const k = new THREE.Group(); const sail = new THREE.Mesh(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0.7, 0), new THREE.Vector3(0.5, 0, 0), new THREE.Vector3(0, -0.8, 0), new THREE.Vector3(-0.5, 0, 0)]), new THREE.MeshStandardMaterial({ color: 0xffc83d, side: THREE.DoubleSide })); sail.geometry.setIndex([0, 1, 2, 0, 2, 3]); sail.geometry.computeVertexNormals(); k.add(sail); const stripe = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.12), new THREE.MeshStandardMaterial({ color: 0x1e2230, side: THREE.DoubleSide })); k.add(stripe); k.visible = false; E.scene.add(k); A.kite = k;
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(6), 3)); A.kiteLine = new THREE.Line(lg, new THREE.LineBasicMaterial({ color: 0xffffff })); A.kiteLine.visible = false; A.kiteLine.frustumCulled = false; E.scene.add(A.kiteLine); }

  /* ---- the Town Fair on Liberty Green ---- */
  { const cx = LG.cx, cz = LG.cz; A.fair = {};
    const grp = (x, z) => { const g = new THREE.Group(); g.position.set(x, gy(x, z), z); W.group.add(g); return g; };
    // bandstand
    { const g = grp(cx - 16, cz + 18); const f = new THREE.Mesh(new THREE.CylinderGeometry(4, 4.2, 0.7, 8), std(0xf2efe8)); f.position.y = 0.35; g.add(f); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; const c = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 3, 8), std(0xffffff)); c.position.set(Math.cos(a) * 3.6, 2.2, Math.sin(a) * 3.6); g.add(c); } const r = new THREE.Mesh(new THREE.ConeGeometry(4.6, 1.8, 8), std(0xe84a4a)); r.position.y = 4.5; g.add(r); A.fair.stage = g; }
    // pet tent
    { const g = grp(cx + 17, cz + 22); const t = new THREE.Mesh(new THREE.ConeGeometry(3.2, 3.2, 4), std(0x2fb6d8)); t.position.y = 1.6; t.rotation.y = Math.PI / 4; g.add(t); const sgn = new THREE.Mesh(new THREE.BoxGeometry(2, 0.5, 0.08), std(0xffffff)); sgn.position.set(0, 2.2, 2.3); g.add(sgn); A.fair.tent = g; }
    // photo wall
    { const g = grp(cx - 17, cz + 5); for (let i = 0; i < 5; i++) { const fr = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.8, 0.08), std([0xff6fae, 0x7ad04a, 0x2f6ad8, 0xffc83d, 0xc04ad8][i])); fr.position.set(-2.4 + i * 1.2, 1.6 + (i % 2) * 0.5, 0); g.add(fr); } const bd = new THREE.Mesh(new THREE.BoxGeometry(6.6, 2.6, 0.12), std(0x8a6a4a)); bd.position.set(0, 1.8, -0.1); g.add(bd); g.rotation.y = Math.PI / 2; A.fair.gallery = g; }
    // bunting and lanterns across the green
    { const g = grp(cx, cz + 14); const cols = [0xe84a4a, 0xffc83d, 0x2f6ad8, 0x7ad04a, 0xff6fae];
      // 48 little flags as one instanced mesh with a colour each
      const fl = new THREE.InstancedMesh(new THREE.ConeGeometry(0.22, 0.45, 3).rotateX(Math.PI), new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.DoubleSide }), 48); const M4 = new THREE.Matrix4(), col = new THREE.Color(); let n = 0;
      for (let k = 0; k < 2; k++) for (let i = 0; i < 24; i++) { const t = i / 23; fl.setMatrixAt(n, M4.makeTranslation(-22 + t * 44, 5.2 - Math.sin(t * Math.PI) * 0.9, (k ? 6 : -6))); fl.setColorAt(n, col.set(cols[i % 5])); n++; }
      fl.computeBoundingSphere(); g.add(fl);
      A.fair.lanterns = []; for (let i = 0; i < 8; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), new THREE.MeshStandardMaterial({ color: 0xffe0a0, emissive: 0xffb040, emissiveIntensity: 0.2 })); l.position.set(-19 + i * 5.4, 4.4, 0); g.add(l); A.fair.lanterns.push(l); } A.fair.bunting = g; }
    // inventors' corner: a little windmill and a balloon
    { const g = grp(cx + 18, cz + 6); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 4, 8), std(0xf2efe8)); p.position.y = 2; g.add(p); const hub = new THREE.Group(); hub.position.set(0, 4, 0.2); g.add(hub); for (let i = 0; i < 4; i++) { const bl = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.6, 0.04), std([0xe84a4a, 0xffc83d, 0x2f6ad8, 0x7ad04a][i])); bl.position.y = 0.8; const a = new THREE.Group(); a.rotation.z = i * Math.PI / 2; a.add(bl); hub.add(a); } const bal = new THREE.Mesh(new THREE.SphereGeometry(1.1, 16, 12), std(0xff6fae, 0.4)); bal.position.set(2.5, 5.5, 0); g.add(bal); A.fair.rides = g; A.fair.hub = hub; A.fair.balloon = bal; }
    A.board = { x: cx - 8, z: cz + 23 };
    { const g = grp(A.board.x, A.board.z); const bd = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.2, 0.1), std(0x8a5a32)); bd.position.y = 1.5; g.add(bd); const cv = document.createElement('canvas'); cv.width = 256; cv.height = 154; const cx2 = cv.getContext('2d'); cx2.fillStyle = '#faf4e4'; cx2.fillRect(0, 0, 256, 154); cx2.fillStyle = '#b8402a'; cx2.font = 'bold 34px sans-serif'; cx2.textAlign = 'center'; cx2.fillText('TOWN FAIR', 128, 58); cx2.fillStyle = '#1e2230'; cx2.font = 'bold 20px sans-serif'; cx2.fillText('Help build it!', 128, 98); cx2.fillText('Tap to read', 128, 128); const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; const paper = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.9), new THREE.MeshBasicMaterial({ map: tex })); paper.position.set(0, 1.5, 0.06); g.add(paper); for (const sx of [-0.8, 0.8]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.5, 0.1), std(0x5a3a22)); l.position.set(sx, 0.75, 0); g.add(l); } }
    A.fireworks = []; W.pois.push({ x: cx - 8, z: cz + 23, kind: 'hall', name: 'Town Fair board' });
  }
  G.addTrigger({ key: 'fair', label: 'Read the Town Fair board', icon: 'star', can: () => near(A.board.x, A.board.z + 1.2, 2.2), fn: () => G.openFair() });
  G.refreshFair(true);
};

/* ---------- café shift ---------- */
BT.Game.prototype.cafeLevel = function () { return Math.min(3, 1 + Math.floor((this.save.cafe.shifts || 0) / 2)); };
BT.Game.prototype.openCafe = function () {
  const G = this, ui = BT.ui, s = G.save, lvl = G.cafeLevel(), menu = BT.CAFE_MENU.filter((m) => m.lvl <= lvl);
  const rnd = BT.RNG((Date.now() & 0xffff) + 17), relaxed = s.settings.difficulty === 'relaxed';
  const names = BT.CHARS.map((c) => BT.shortName(c.name));
  const orders = []; for (let i = 0; i < 5; i++) { const n = 1 + Math.min(lvl, Math.floor(rnd() * (lvl + 1))), items = []; for (let k = 0; k < n; k++) items.push(menu[Math.floor(rnd() * menu.length)].id); orders.push({ who: names[Math.floor(rnd() * names.length)], items }); }
  const st = { i: 0, tray: [], tips: 0, oops: 0, t: 0, patience: 24 };
  ui.open('cafe'); const p = ui.panels.cafe; G.cafeSt = st;
  const item = (id) => BT.CAFE_MENU.find((m) => m.id === id);
  const draw = (msg) => {
    const o = orders[st.i];
    if (!o) {
      const stars = st.oops === 0 ? 3 : st.oops <= 2 ? 2 : 1;
      s.cafe.shifts = (s.cafe.shifts || 0) + 1; s.cafe.tips = (s.cafe.tips || 0) + st.tips; s.cafe.best = Math.max(s.cafe.best || 0, st.tips);
      const newLvl = G.cafeLevel(); let extra = '';
      if (newLvl > lvl) extra = ' New on the menu: ' + BT.CAFE_MENU.filter((m) => m.lvl === newLvl).map((m) => m.name).join(' and ') + '!';
      if (s.cafe.shifts === 3) { G.unlock('headband'); extra += ' Marigold gives you her café headband. (New wardrobe item!)'; }
      G.audio.sfx('win'); G.refreshFair(); G.saveNow(); BT.bus.emit('hud');
      p.innerHTML = '<div class="bt-card"><div class="bt-head"><h2>Shift done!</h2></div><div class="bt-body"><p style="font-size:30px;text-align:center;margin:6px 0;color:#e8a23a">' + '★'.repeat(stars) + '<span style="color:#d8d0e8">' + '★'.repeat(3 - stars) + '</span></p><p>You served 5 customers and earned <b>' + st.tips + ' tips</b>. Shifts worked: ' + s.cafe.shifts + '.' + extra + '</p><div class="bt-row" style="justify-content:center"><button class="bt-go" data-a="again">Work another shift</button><button class="bt-go alt" data-a="close">Done</button></div></div></div>';
      ui.wire(p, { again: () => { ui.close(true); G.openCafe(); } }); return;
    }
    const tray = st.tray.map((id, k) => '<button class="bt-chip sel" data-a="rm' + k + '">' + BT.escH(item(id).name) + ' ×</button>').join('') || '<span style="color:#8a7aa8">Tap the menu to add things</span>';
    const pat = relaxed ? '' : '<div class="bt-cafebar" style="height:8px;border-radius:4px;background:#eee;margin:6px 0"><div style="height:8px;border-radius:4px;background:#7ad04a;width:' + Math.max(0, 100 - st.t / st.patience * 100).toFixed(0) + '%"></div></div>';
    p.innerHTML = '<div class="bt-card"><div class="bt-head"><h2>Sunny Side Café · ' + (st.i + 1) + ' of 5</h2><button class="bt-btn bt-x" data-a="close" aria-label="Close">×</button></div><div class="bt-body">' +
      '<p style="margin:0 0 4px"><b>' + BT.escH(o.who) + '</b> would like:</p><div class="bt-row" style="gap:6px;margin-bottom:4px">' + o.items.map((id) => '<span class="bt-chip" style="background:' + item(id).color + ';color:#1e2230">' + BT.escH(item(id).name) + '</span>').join('') + '</div>' + pat +
      '<p style="margin:8px 0 4px;font-weight:800">Your tray</p><div class="bt-row" style="gap:6px;min-height:40px">' + tray + '</div>' +
      '<p style="margin:8px 0 4px;font-weight:800">Menu</p><div class="bt-row" style="gap:8px">' + menu.map((m) => '<button class="bt-chip" data-a="add_' + m.id + '" style="background:' + m.color + ';color:#1e2230;min-height:44px">' + BT.escH(m.name) + '</button>').join('') + '</div>' +
      (msg ? '<p style="color:#b8402a;font-weight:700;margin:8px 0 0">' + msg + '</p>' : '') +
      '<div class="bt-row" style="margin-top:10px"><button class="bt-go" data-a="serve">Serve</button><span style="margin-left:auto;font-weight:800">Tips: ' + st.tips + '</span></div></div></div>';
    const h = { serve: () => { const a = st.tray.slice().sort().join(','), b = o.items.slice().sort().join(','); if (a === b) { const bonus = relaxed ? 1 : (st.t < st.patience / 2 ? 2 : st.t < st.patience ? 1 : 0); st.tips += 2 + o.items.length + bonus; st.i++; st.tray = []; st.t = 0; G.audio.sfx('collect'); draw(); } else if (!st.tray.length) { draw('Tap the menu to put ' + BT.escH(o.who) + '\'s order on the tray first.'); } else { st.oops++; G.audio.sfx('bump'); draw('Not quite. Check the order and try again.'); } } };
    menu.forEach((m) => { h['add_' + m.id] = () => { if (st.tray.length < 4) st.tray.push(m.id); G.audio.sfx('click'); draw(); }; });
    st.tray.forEach((id, k) => { h['rm' + k] = () => { st.tray.splice(k, 1); draw(); }; });
    ui.wire(p, h);
  };
  draw();
  if (!relaxed) { clearInterval(G.cafeTimer); G.cafeTimer = setInterval(() => { if (BT.ui.openName !== 'cafe' || G.cafeSt !== st) { clearInterval(G.cafeTimer); return; } if (orders[st.i]) { st.t += 0.5; const bar = p.querySelector('.bt-cafebar > div'); if (bar) bar.style.width = Math.max(0, 100 - st.t / st.patience * 100).toFixed(0) + '%'; } }, 500); }
};

/* ---------- puppies ---------- */
BT.Game.prototype.rescuePup = function () {
  const G = this, s = G.save, id = s.pets.carry, pup = G.act.pups.find((p) => p.id === id); if (!pup) return;
  s.pets.rescued[id] = Date.now(); s.pets.carry = null;
  const n = Object.keys(s.pets.rescued).length;
  if (n === BT.PUPPIES.length) G.unlock('flower');
  BT.ui.card('Welcome, ' + pup.name + '!', pup.name + ' is safe at the Bonntown Pet Rescue, with a bowl of water and a soft bed. Puppies rescued: ' + n + ' of ' + BT.PUPPIES.length + '. You can adopt any rescued puppy here to walk around town with you.' + (n === BT.PUPPIES.length ? ' Every lost puppy is home! (New wardrobe item: flower clip)' : ''), 'win', 'Real history: in colonial towns, dogs worked alongside people, herding animals, guarding homes and keeping farms free of pests.');
  G.audio.sfx('win'); G.refreshFair(); G.updateObjective(); G.saveNow();
};
BT.Game.prototype.openAdopt = function () {
  const G = this, ui = BT.ui, s = G.save; ui.open('adopt'); const p = ui.panels.adopt;
  const list = BT.PUPPIES.filter((q) => s.pets.rescued[q.id]);
  p.innerHTML = '<div class="bt-card"><div class="bt-head"><h2>Adopt a puppy</h2><button class="bt-btn bt-x" data-a="close" aria-label="Close">×</button></div><div class="bt-body"><p>Pick a friend to walk around town with you. You can swap any time.</p><div class="bt-row" style="gap:8px">' +
    list.map((q) => '<button class="bt-chip' + (s.pets.adopted === q.id ? ' sel' : '') + '" data-a="pick_' + q.id + '" style="min-height:48px"><span style="display:inline-block;width:14px;height:14px;border-radius:7px;background:' + q.color + ';margin-right:6px;vertical-align:-2px"></span>' + BT.escH(q.name) + '</button>').join('') +
    (s.pets.adopted ? '<button class="bt-chip" data-a="none" style="min-height:48px">No puppy for now</button>' : '') + '</div></div></div>';
  const h = { none: () => { s.pets.adopted = null; ui.close(); G.saveNow(); } };
  list.forEach((q) => { h['pick_' + q.id] = () => { s.pets.adopted = q.id; ui.close(); G.audio.sfx('win'); BT.bus.emit('toast', { text: q.name + ' is your puppy now!', big: true }); G.egg('adopt'); G.saveNow(); }; });
  ui.wire(p, h);
};

/* ---------- camera and album ---------- */
BT.Game.prototype.photoTargets = function () {
  const G = this, W = G.W, L = G.people, T = W.tower, fr = L.friends.marigold;
  const v = (x, y, z) => new THREE.Vector3(x, y, z);
  return {
    lighthouse: v(W.lighthouse.x, 12, W.lighthouse.z), tower: v((T.x0 + T.x1) / 2, T.H * 0.6, (T.z0 + T.z1) / 2), portal: v(W.portal.x, 3, W.portal.z), forge: v(W.forge.x, 2, W.forge.z),
    fort: v(W.fort.x - 7, W.fort.y + 7.5, W.fort.z - 8), ship: v(W.ship.x, 7, W.ship.z), gantry: v(W.speedway.startX, 5.5, W.speedway.startZ), dolphin: L.dolphins[0].m.position.clone().add(v(0, 0.3, 0)),
    biscuit: L.dog.root.position.clone().add(v(0, 0.3, 0)), marigold: fr ? fr.rig.root.position.clone().add(v(0, 1.2, 0)) : v(0, -99, 0)
  };
};
BT.Game.prototype.openCamera = function () {
  const G = this, ui = BT.ui;
  ui.open('camera'); const p = ui.panels.camera;
  const zoom = !!G.save.inv.on.spyglass;
  p.innerHTML = '<div class="bt-photoframe" style="position:absolute;inset:14% 8% 24% 8%;border:3px solid rgba(255,255,255,.85);border-radius:18px;pointer-events:none;box-shadow:0 0 0 2000px rgba(0,0,0,.18)"></div>' +
    '<div class="bt-card" style="position:absolute;left:50%;transform:translateX(-50%);bottom:calc(18px + var(--bt-sab));display:flex;gap:12px;align-items:center;padding:10px 14px;border-radius:40px">' +
    '<button class="bt-go alt" data-a="album">Album</button><button class="bt-btn" data-a="snap" aria-label="Take a photo" style="width:72px;height:72px;border-radius:36px;background:#fff;box-shadow:inset 0 0 0 5px #1e2230"></button>' + (G.save.inv.built.spyglass ? '<button class="bt-go alt" data-a="zoom">' + (zoom ? 'Zoom out' : 'Zoom in') + '</button>' : '') + '<button class="bt-go alt" data-a="close">Done</button></div>';
  G.photoZoom = zoom;
  ui.wire(p, { snap: () => G.snapPhoto(), album: () => G.openAlbum(), zoom: () => { G.save.inv.on.spyglass = !G.save.inv.on.spyglass; G.openCamera(); } });
};
BT.Game.prototype.snapPhoto = function () {
  const G = this, E = G.E, s = G.save, cam = E.camera, zoom = G.photoZoom;
  const tg = G.photoTargets(); let best = null;
  for (const ph of BT.PHOTOS) {
    const p = tg[ph.id]; if (!p) continue;
    const d = p.distanceTo(cam.position); if (d > ph.r * (zoom ? 2 : 1)) continue;
    const n = p.clone().project(cam); if (n.z > 1 || Math.abs(n.x) > 0.8 || Math.abs(n.y) > 0.75) continue;
    const free = G.W.rayFree ? G.W.rayFree(cam.position.x, cam.position.y, cam.position.z, p.x, p.y, p.z) : 1; if (free < 0.92) continue;
    const c = Math.abs(n.x) + Math.abs(n.y); if (!best || c < best.c) best = { ph, c };
  }
  // a small picture for the album, taken straight after drawing this frame
  let thumb = null;
  try { E.renderer.render(E.scene, cam); const src = E.renderer.domElement, c = document.createElement('canvas'), w = 180, h = Math.round(w * src.height / src.width); c.width = w; c.height = h; c.getContext('2d').drawImage(src, 0, 0, w, h); thumb = c.toDataURL('image/jpeg', 0.7); } catch (e) { thumb = null; }
  const fl = document.createElement('div'); fl.style.cssText = 'position:absolute;inset:0;background:#fff;opacity:.85;pointer-events:none;transition:opacity .35s;z-index:50'; BT.ui.panels.camera.appendChild(fl); requestAnimationFrame(() => { fl.style.opacity = '0'; }); setTimeout(() => fl.remove(), 450);
  G.audio.sfx('click'); G.stats.photos = (G.stats.photos || 0) + 1;
  if (best) {
    const first = !s.photos[best.ph.id]; s.photos[best.ph.id] = Date.now();
    if (thumb) { G.act.album[best.ph.id] = thumb; try { localStorage.setItem('bonntown.album.v1', JSON.stringify(G.act.album)); } catch (e) { } }
    const n = Object.keys(s.photos).length;
    BT.bus.emit('toast', { text: (first ? 'New photo: ' : 'Photo: ') + best.ph.name + ' (' + n + ' of ' + BT.PHOTOS.length + ')', big: first });
    if (first && n === BT.PHOTOS.length) G.egg('photographer');
    if (first) { G.audio.sfx('collect'); G.refreshFair(); G.saveNow(); }
  } else BT.bus.emit('toast', { text: 'Nice shot! Nothing from your photo list is in the middle of the frame.' });
  G.lastPhoto = best ? best.ph.id : null;
};
BT.Game.prototype.openAlbum = function () {
  const G = this, ui = BT.ui, s = G.save; ui.open('album'); const p = ui.panels.album;
  p.innerHTML = '<div class="bt-card"><div class="bt-head"><h2>Photo album · ' + Object.keys(s.photos).length + ' of ' + BT.PHOTOS.length + '</h2><button class="bt-btn bt-x" data-a="close" aria-label="Close">×</button></div><div class="bt-body"><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">' +
    BT.PHOTOS.map((ph) => { const got = s.photos[ph.id], img = G.act.album[ph.id]; return '<div style="background:#f4efff;border-radius:12px;padding:6px;min-height:96px">' + (got && img ? '<img src="' + img + '" alt="" style="width:100%;border-radius:8px;display:block">' : '<div style="height:64px;border-radius:8px;background:#e4dcf4;display:flex;align-items:center;justify-content:center;font-size:28px;color:#8a7aa8">' + (got ? '✓' : '?') + '</div>') + '<b style="font-size:13px;display:block;margin-top:4px">' + BT.escH(ph.name) + '</b><span style="font-size:12px;color:#6a5a8a">' + (got ? 'In your album' : BT.escH(ph.hint)) + '</span></div>'; }).join('') +
    '</div><div class="bt-row" style="margin-top:10px"><button class="bt-go" data-a="cam">Back to the camera</button></div></div></div>';
  ui.wire(p, { cam: () => G.openCamera() });
};

/* ---------- workbench ---------- */
BT.Game.prototype.openBench = function () {
  const G = this, ui = BT.ui, s = G.save, inv = s.inv; ui.open('bench'); const p = ui.panels.bench;
  const have = (n) => Object.entries(n).every(([k, v]) => (inv.parts[k] || 0) >= v);
  p.innerHTML = '<div class="bt-card"><div class="bt-head"><h2>The workbench</h2><button class="bt-btn bt-x" data-a="close" aria-label="Close">×</button></div><div class="bt-body">' +
    '<p style="margin-top:0">Your parts: ' + Object.keys(BT.PARTS).map((k) => BT.PARTS[k] + ' ' + (inv.parts[k] || 0)).join(' · ') + '</p><p style="font-size:13px;color:#6a5a8a">Parts glow around town: on the ridge, at the harbor, the Speedway, Maple Lane and downtown.</p>' +
    BT.INVENTIONS.map((iv) => { const built = inv.built[iv.id]; return '<div style="background:#f4efff;border-radius:12px;padding:10px;margin:8px 0"><b>' + iv.name + '</b><br><span style="font-size:14px">' + iv.text + '</span><br><span style="font-size:13px;color:#6a5a8a">Needs ' + Object.entries(iv.need).map(([k, v]) => v + ' ' + BT.PARTS[k].toLowerCase()).join(', ') + '</span><div class="bt-row" style="margin-top:6px">' + (built ? '<button class="bt-go alt" data-a="tog_' + iv.id + '">' + (inv.on[iv.id] ? 'Turn off' : 'Turn on') + '</button>' : '<button class="bt-go' + (have(iv.need) ? '' : ' alt') + '" data-a="make_' + iv.id + '">' + (have(iv.need) ? 'Build it' : 'Not enough parts yet') + '</button>') + '</div></div>'; }).join('') + '</div></div>';
  const h = {};
  BT.INVENTIONS.forEach((iv) => {
    h['make_' + iv.id] = () => { if (!have(iv.need)) { G.audio.sfx('bump'); return; } for (const [k, v] of Object.entries(iv.need)) inv.parts[k] -= v; inv.built[iv.id] = Date.now(); inv.on[iv.id] = true; G.audio.sfx('win'); BT.bus.emit('toast', { text: 'You built the ' + iv.name + '!', big: true }); G.refreshFair(); G.saveNow(); G.openBench(); };
    h['tog_' + iv.id] = () => { inv.on[iv.id] = !inv.on[iv.id]; G.saveNow(); G.openBench(); };
  });
  ui.wire(p, h);
};

/* ---------- town fair ---------- */
BT.Game.prototype.refreshFair = function (quiet) {
  const G = this, s = G.save, A = G.act; if (!A || !A.fair) return;
  let n = 0;
  for (const f of BT.FAIR) { const on = f.done(s); A.fair[f.id].visible = on; if (on) n++; if (on && !s.fair[f.id]) { s.fair[f.id] = Date.now(); if (!quiet) BT.bus.emit('toast', { text: 'Town Fair: ' + f.name + ' is up on Liberty Green! (' + n + ' of ' + BT.FAIR.length + ')', big: true }); } }
  if (n === BT.FAIR.length && !s.fair.open) { s.fair.open = Date.now(); if (!quiet) { BT.ui.card('The Town Fair is open!', 'Everything you did around Bonntown built the fair on Liberty Green: the bandstand, the pet tent, the photo wall, the bunting and the inventors\' corner. Come back at night for fireworks!', 'win', 'Real history: in the 1700s, towns held fairs and market days where farmers sold goods and families met friends.'); G.egg('fair'); } }
};
BT.Game.prototype.openFair = function () {
  const G = this, ui = BT.ui, s = G.save; ui.open('fair'); const p = ui.panels.fair;
  p.innerHTML = '<div class="bt-card"><div class="bt-head"><h2>The Town Fair</h2><button class="bt-btn bt-x" data-a="close" aria-label="Close">×</button></div><div class="bt-body"><p style="margin-top:0">Everyone in Bonntown is building a fair on Liberty Green. Each thing you do around town puts up a part of it.</p>' +
    BT.FAIR.map((f) => { const d = f.done(s); return '<div style="display:flex;gap:10px;align-items:center;margin:8px 0"><span style="width:28px;height:28px;border-radius:14px;display:inline-flex;align-items:center;justify-content:center;background:' + (d ? '#7ad04a' : '#e4dcf4') + ';color:#fff;font-weight:800">' + (d ? '✓' : '') + '</span><span><b>' + f.name + '</b><br><span style="font-size:13px;color:#6a5a8a">' + f.how + '</span></span></div>'; }).join('') +
    (s.fair.open ? '<p style="font-weight:800;color:#2d5a3a">The fair is open! Fireworks light up the green at night.</p>' : '') + '</div></div>';
  ui.wire(p, {});
};
BT.Game.prototype.activityObjective = function () {
  const G = this, s = G.save, m = G.mission;
  if (m && m.kind === 'run') return { o: 'Ridge Run: ' + m.i + ' of ' + G.act.run.posts.length + ' posts · ' + m.t.toFixed(0) + 's' };
  if (s.pets && s.pets.carry) { const q = BT.PUPPIES.find((p) => p.id === s.pets.carry); return { o: 'Take ' + q.name + ' to the Pet Rescue on Maple Lane', wp: { x: G.act.shelter.x, z: G.act.shelter.door, label: 'Pet Rescue' } }; }
  return null;
};
BT.Game.prototype.updateActivities = function (dt) {
  const G = this, s = G.save, A = G.act, P = G.player, W = G.W, m = G.mission;
  if (!A) return;
  const t = G.time;
  // puppies wag and wait; a carried puppy trots after you; your adopted puppy follows you everywhere
  const follow = s.pets.carry || s.pets.adopted;
  let k = 0;
  for (const p of A.pups) {
    const d = p.d; d.tail.rotation.y = Math.sin(t * 9 + p.i) * 0.6;
    if (p.id === follow && !P.car && !G.inside) {
      const bx = P.x - Math.sin(P.ry) * 1.3, bz = P.z - Math.cos(P.ry) * 1.3, dd = Math.hypot(bx - p.x, bz - p.z);
      if (dd > 30) { p.x = bx; p.z = bz; } else if (dd > 0.4) { const sp = Math.min(dd * 5, 18) * dt; p.x += (bx - p.x) / dd * sp; p.z += (bz - p.z) / dd * sp; d.root.rotation.y = Math.atan2(bx - p.x, bz - p.z); }
      p.y = W.groundAt(p.x, p.z, P.y + 0.5); d.root.visible = true;
    } else if (s.pets.rescued[p.id]) {
      const a = k++ * 1.1; p.x = A.pen.x + Math.cos(a) * 2; p.z = A.pen.z + Math.sin(a) * 1.4; p.y = W.groundAt(p.x, p.z, 2); d.root.rotation.y = a + t * 0.2; d.root.visible = !G.inside;
    } else { d.root.visible = !G.inside; if (p.id === follow && P.car) d.root.visible = false; }
    d.root.position.set(p.x, p.y + (p.id === follow && !P.car ? Math.abs(Math.sin(t * 10)) * 0.04 : 0), p.z);
  }
  // parts: spin and collect by walking (or driving) close
  const px = P.car ? P.car.x : P.x, pz = P.car ? P.car.z : P.z;
  for (const q of A.parts) {
    if (s.inv.got[q.i]) continue;
    q.g.rotation.y += dt * 1.5; q.g.position.y = q.y + Math.sin(t * 2 + q.i) * 0.12;
    if (dist2(px, pz, q.x, q.z) < 4 && Math.abs((P.car ? P.car.y : P.y) + 0.9 - q.y) < 3) { s.inv.got[q.i] = 1; s.inv.parts[q.type] = (s.inv.parts[q.type] || 0) + 1; q.g.visible = false; G.audio.sfx('collect'); BT.bus.emit('toast', { text: 'Found a part: ' + BT.PARTS[q.type] + ' (take it to the forge workbench)' }); G.saveNow(); }
  }
  // kite above you
  const kiteOn = s.inv.built.kite && s.inv.on.kite && !P.car && !G.inside;
  A.kite.visible = A.kiteLine.visible = !!kiteOn;
  if (kiteOn) { const kx = P.x - Math.sin(P.ry) * 6 + Math.sin(t * 0.7) * 1.5, kz = P.z - Math.cos(P.ry) * 6, ky = P.y + 9 + Math.sin(t * 1.3) * 0.8; A.kite.position.x = damp(A.kite.position.x, kx, 2, dt); A.kite.position.z = damp(A.kite.position.z, kz, 2, dt); A.kite.position.y = damp(A.kite.position.y, ky, 2, dt); A.kite.rotation.y = P.ry; A.kite.rotation.z = Math.sin(t * 1.7) * 0.25; const a = A.kiteLine.geometry.attributes.position; a.setXYZ(0, P.x + 0.3, P.y + 1.1, P.z); a.setXYZ(1, A.kite.position.x, A.kite.position.y - 0.7, A.kite.position.z); a.needsUpdate = true; }
  // Ridge Run
  if (m && m.kind === 'run') {
    m.t += dt; const posts = A.run.posts;
    if (P.car) { G.endMission(null, false); return; }
    while (m.i < posts.length && dist2(P.x, P.z, posts[m.i].x, posts[m.i].z) < 0.9 && Math.abs(P.y - posts[m.i].y) < 0.25) { m.i++; G.audio.sfx('click'); G.updateObjective(); }
    const e = A.run.end; if (m.i >= posts.length - 2 && dist2(P.x, P.z, e.x, e.z) < 6 && Math.abs(P.y - e.y) < 0.4) { const tt = m.t, best = s.run.best; if (!best || tt < best) s.run.best = tt; const medal = tt < 25 ? 'Gold' : tt < 40 ? 'Silver' : 'Bronze'; s.run.medal = medal; if (!s.run.done) { s.run.done = Date.now(); G.unlock('helmet'); BT.bus.emit('toast', { text: 'New wardrobe item: racing helmet!' }); } G.audio.sfx('ding'); G.endMission('You rang the Ridge Run bell in ' + tt.toFixed(1) + ' seconds: a ' + medal + ' medal!' + (best && tt >= best ? ' Your best is ' + best.toFixed(1) + ' seconds.' : ''), true); }
    if (m && Math.floor(m.t) !== m.shown) { m.shown = Math.floor(m.t); G.updateObjective(); }
  }
  // the fair: windmill, balloon, lanterns, and fireworks at night once it's open
  if (A.fair.rides.visible) { A.fair.hub.rotation.z += dt * 1.6; A.fair.balloon.position.y = 5.5 + Math.sin(t * 0.8) * 0.4; }
  const night = G.hours > 19.5 || G.hours < 5.5;
  if (A.fair.bunting.visible) for (const l of A.fair.lanterns) l.material.emissiveIntensity = night ? 1.6 : 0.2;
  if (s.fair.open && night && !G.inside && dist2(P.x, P.z, W.libertyGreen.cx, W.libertyGreen.cz) < 160 * 160) {
    A.fwT = (A.fwT || 0) - dt;
    if (A.fwT <= 0 && A.fireworks.length < 4) { A.fwT = 1.2 + Math.random(); const n = 40, pos = new Float32Array(n * 3), vel = []; for (let i = 0; i < n; i++) { const th = Math.random() * 6.28, ph = Math.acos(2 * Math.random() - 1); vel.push([Math.sin(ph) * Math.cos(th) * 9, Math.cos(ph) * 9, Math.sin(ph) * Math.sin(th) * 9]); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const pts = new THREE.Points(g, new THREE.PointsMaterial({ color: [0xff6fae, 0xffc83d, 0x6af0ff, 0x7ad04a][Math.floor(Math.random() * 4)], size: 0.7, transparent: true })); const c = new THREE.Vector3(W.libertyGreen.cx + (Math.random() - 0.5) * 30, 30 + Math.random() * 10, W.libertyGreen.cz + 10 + (Math.random() - 0.5) * 20); pts.position.copy(c); pts.frustumCulled = false; G.E.scene.add(pts); A.fireworks.push({ pts, vel, age: 0 }); G.audio.sfx('stunt'); }
  }
  for (let i = A.fireworks.length - 1; i >= 0; i--) { const f = A.fireworks[i]; f.age += dt; const a = f.pts.geometry.attributes.position; for (let j = 0; j < f.vel.length; j++) { a.setXYZ(j, f.vel[j][0] * f.age, f.vel[j][1] * f.age - 4 * f.age * f.age, f.vel[j][2] * f.age); } a.needsUpdate = true; f.pts.material.opacity = Math.max(0, 1 - f.age / 1.8); if (f.age > 1.8) { G.E.scene.remove(f.pts); f.pts.geometry.dispose(); f.pts.material.dispose(); A.fireworks.splice(i, 1); } }
};
