/* ===== BONNTOWN Poly Haven dressing =====
   Real textures and models from Poly Haven (CC0), the same shrunk files the Kat-amisu Café uses, loaded from
   assets/polyhaven/ next to the game. Each part loads on its own; if a file fails, that part keeps the look
   the game draws in code. Nothing here is needed to play.
   Used for: the Sunny Side Café patio (tables, chairs, tea sets, plants, the menu board), the Bonntown Boutique
   and beach-house interiors (parquet floor, plaster walls, marble and wood counter), plants at the Pet Rescue,
   and a bake stall by the Town Fair bandstand (cakes and croissants). */
BT.phBase = () => (window.BT_ASSET_BASE || (BT.app && BT.app.opts && BT.app.opts.assetBase) || '') + 'assets/polyhaven/';
BT.phCache = {};
BT.phTexLoader = null;
/* a texture set: -color (sRGB), -normal, -arm (AO and roughness). Resolves to material settings, or rejects. */
BT.phTexSet = function (set, rx, ry) {
  const key = set + ':' + rx + ':' + ry; if (BT.phCache[key]) return BT.phCache[key];
  const L = BT.phTexLoader || (BT.phTexLoader = new THREE.TextureLoader());
  const one = (suffix, srgb) => new Promise((res, rej) => L.load(BT.phBase() + 'textures/' + set + '-' + suffix + '.webp', (t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; res(t); }, undefined, () => rej(new Error(set + '-' + suffix))));
  return (BT.phCache[key] = Promise.all([one('color', true), one('normal'), one('arm')]).then(([map, normalMap, arm]) => ({ map, normalMap, aoMap: arm, roughnessMap: arm, roughness: 1, metalness: 0 })));
};
BT.phMat = function (set, rx, ry, extra) { return BT.phTexSet(set, rx, ry).then((p) => new THREE.MeshStandardMaterial(Object.assign({}, p, extra || {}))); };
/* a prop: the glTF scene, loaded once and cloned for each use */
BT.phProp = function (name) {
  if (BT.phCache['p:' + name]) return BT.phCache['p:' + name];
  const V = BT._GLTF || (BT._GLTF = BT.vendorGLTF(THREE)); const l = new V.GLTFLoader(); if (BT.MeshoptDecoder) l.setMeshoptDecoder(BT.MeshoptDecoder);
  return (BT.phCache['p:' + name] = new Promise((res, rej) => l.load(BT.phBase() + 'props/' + name + '.glb', (g) => res(g.scene), undefined, () => rej(new Error(name)))));
};
/* many copies of a prop as instanced meshes: one draw call per part, however many copies */
BT.phInstances = function (scene, placements, opts) {
  const out = new THREE.Group(); const meshes = []; scene.updateMatrixWorld(true);
  scene.traverse((o) => { if (o.isMesh) meshes.push(o); });
  const M = new THREE.Matrix4(), P = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (const m of meshes) {
    const im = new THREE.InstancedMesh(m.geometry, m.material, placements.length);
    placements.forEach((p, i) => { q.setFromEuler(e.set(0, p.ry || 0, 0)); P.compose(new THREE.Vector3(p.x, p.y, p.z), q, new THREE.Vector3(p.s || 1, p.s || 1, p.s || 1)); M.multiplyMatrices(P, m.matrixWorld); im.setMatrixAt(i, M); });
    im.castShadow = !!(opts && opts.shadow); im.receiveShadow = true; im.computeBoundingSphere(); out.add(im);
  }
  return out;
};
BT.Game.prototype.applyPolyHaven = function () {
  const G = this, W = G.W, E = G.E; G.ph = { ok: [], failed: [] };
  const done = (name) => G.ph.ok.push(name), fail = (name, e) => { G.ph.failed.push(name); BT.logInfo && BT.logInfo('polyhaven ' + name + ' kept its drawn look: ' + (e && e.message)); };
  const part = (name, p) => p.then(() => done(name)).catch((e) => fail(name, e));
  const gy = (x, z) => W.groundAt(x, z, 20);
  const jobs = [];

  /* Sunny Side Café patio: real tables and chairs under the existing umbrellas, a tea set on each table,
     plants by the door and the Poly Haven menu board in place of the drawn chalkboard */
  const tables = W.cafeTables || [];
  if (tables.length) jobs.push(part('cafe patio', Promise.all([BT.phProp('table-round'), BT.phProp('chair'), BT.phProp('tea-cup-and-pot')]).then(([tb, ch, tea]) => {
    const tp = [], cp = [], cups = [], pots = [];
    for (const t of tables) {
      const x = t.position.x, z = t.position.z, y = t.position.y;
      tp.push({ x, y, z, s: 0.75 });
      cp.push({ x: x + 0.95, y, z, ry: -Math.PI / 2 }, { x: x - 0.95, y, z, ry: Math.PI / 2 });
      cups.push({ x: x + 0.22, y: y + 0.76, z: z + 0.1 }, { x: x - 0.22, y: y + 0.76, z: z - 0.1, ry: Math.PI }); pots.push({ x, y: y + 0.76, z: z - 0.05 });
      for (const o of t.children) if (!o.userData.umbrella) o.visible = false; // keep the umbrella, swap the drawn table and chairs
    }
    const g = new THREE.Group(); g.name = 'ph_cafe';
    g.add(BT.phInstances(tb, tp, { shadow: true }), BT.phInstances(ch, cp, { shadow: true }));
    const cup = tea.getObjectByName('cup'), pot = tea.getObjectByName('teapot');
    if (cup) g.add(BT.phInstances(cup, cups)); if (pot) g.add(BT.phInstances(pot, pots));
    W.group.add(g);
  })));
  jobs.push(part('cafe plants', BT.phProp('plant-large').then((pl) => {
    const c = W.cafe, pts = [{ x: c.x + 3.6, z: c.z - 2.4 }, { x: c.x - 11.5, z: c.z - 2.4 }, { x: W.boutiqueDoor.x - 2, z: W.boutiqueDoor.z - 0.6 }, { x: W.boutiqueDoor.x + 2, z: W.boutiqueDoor.z - 0.6 }, { x: W.shelter.x - 3, z: W.shelter.door + 0.6 }, { x: W.shelter.x + 3, z: W.shelter.door + 0.6 }];
    W.group.add(BT.phInstances(pl, pts.map((p) => ({ x: p.x, y: gy(p.x, p.z), z: p.z, s: 1.2 })), { shadow: true }));
  })));
  if (G.act && G.act.cafe) jobs.push(part('menu board', BT.phProp('chalkboard-stand').then((cb) => {
    const a = G.act.cafe, g = cb.clone(true); g.position.set(a.x, gy(a.x, a.z), a.z); g.rotation.y = Math.PI; g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    W.group.add(g);
    if (G.act.cafeBoard) G.act.cafeBoard.visible = false;
  })));

  /* the boutique inside: parquet floor, pink plaster walls, a marble and wood counter, plants */
  const bq = G.interior && G.interior.parts;
  if (bq) {
    jobs.push(part('boutique floor', BT.phMat('floor-parquet', 18 / 3.4, 14 / 3.4).then((m) => { bq.floor.material = m; })));
    jobs.push(part('boutique walls', BT.phMat('wall-plaster', 9, 2.5, { color: 0xffd6e8, side: THREE.DoubleSide }).then((m) => { for (const w of bq.walls) w.material = m; })));
    jobs.push(part('boutique counter', Promise.all([BT.phMat('counter-marble', 2, 0.7), BT.phMat('counter-wood', 1.4, 0.5)]).then(([mt, wd]) => { bq.counter.material = wd; const top = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.06, 1.1), mt); top.position.set(bq.counter.position.x, 1.13, bq.counter.position.z); G.interior.g.add(top); })));
    jobs.push(part('boutique plants', Promise.all([BT.phProp('plant-large'), BT.phProp('plant-small')]).then(([pl, ps]) => {
      G.interior.g.add(BT.phInstances(pl, [{ x: -8.2, y: 0, z: -6.2, s: 1.3 }, { x: 8.2, y: 0, z: -6.2, s: 1.3 }, { x: -8.2, y: 0, z: 6.2, s: 1.3 }]));
      G.interior.g.add(BT.phInstances(ps, [{ x: bq.counter.position.x + 1, y: 1.16, z: bq.counter.position.z }]));
    })));
  }

  /* the beach house and anything built on the home lot: parquet floors and plaster walls where the player
     kept the default colours (a painted floor or wall keeps its paint) */
  if (G.home) jobs.push(part('home floor and walls', Promise.all([BT.phMat('floor-parquet', 4 / 3.4, 4 / 3.4), BT.phMat('wall-plaster', 2, 1.5, { color: 0xf4efe6 })]).then(([fl, wl]) => {
    const M = BT.mats, paint = BT._homePaint || (BT._homePaint = {}); const oldWall = paint['#f4efe6'];
    BT.mats.phFloor = fl; paint['#f4efe6'] = wl;
    G.home.root.traverse((o) => { if (!o.isMesh) return; if (o.material === M.planks) o.material = fl; else if (oldWall && o.material === oldWall) o.material = wl; });
  })));

  /* a bake stall beside the Town Fair bandstand: it shows with the bandstand */
  if (G.act && G.act.fair && G.act.fair.stage) jobs.push(part('fair bake stall', Promise.all([BT.phProp('table-round'), BT.phProp('chair'), BT.phProp('cake-carrot'), BT.phProp('cake-strawberry'), BT.phProp('croissant')]).then(([tb, ch, c1, c2, cr]) => {
    const st = G.act.fair.stage, g = new THREE.Group(); g.position.set(7, 0, 0); st.add(g);
    g.add(BT.phInstances(tb, [{ x: 0, y: 0, z: 0, s: 0.75 }, { x: 0, y: 0, z: 3, s: 0.75 }], { shadow: true }));
    g.add(BT.phInstances(ch, [{ x: 0.95, y: 0, z: 0, ry: -Math.PI / 2 }, { x: -0.95, y: 0, z: 0, ry: Math.PI / 2 }, { x: 0.95, y: 0, z: 3, ry: -Math.PI / 2 }, { x: -0.95, y: 0, z: 3, ry: Math.PI / 2 }], { shadow: true }));
    const k = 2.2; // cakes a little bigger than life, so they read on a phone
    g.add(BT.phInstances(c1, [{ x: -0.2, y: 0.76, z: 0.1, s: k }]), BT.phInstances(c2, [{ x: 0.22, y: 0.76, z: -0.1, s: k }]), BT.phInstances(cr, [{ x: -0.15, y: 0.76, z: 3.1, s: k, ry: 0.4 }, { x: 0.18, y: 0.76, z: 2.9, s: k, ry: 1.9 }]));
  })));

  return Promise.all(jobs).then(() => { BT.bus.emit('polyhaven', G.ph); return G.ph; });
};
