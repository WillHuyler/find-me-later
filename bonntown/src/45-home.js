/* ===== BONNTOWN homes: Your Lot, building pieces, furniture and the build mode =====
   Everything is built in code. Placed pieces are saved as a short list in the save file
   ({ t: type, x, z relative to the lot, r: quarter turns, c: colour }), and rebuilt on load. */
BT.HOME_COLORS = ['#f4efe6', '#f6dc8a', '#a8dcc6', '#9ac8f0', '#f4a38b', '#c8b8e8', '#ff9ac8', '#e0e4ea', '#8a5a3a', '#4a4a52', '#2fb88a', '#e84a4a'];
BT.HOME_ITEMS = [
  // building pieces snap to a 4 m grid so rooms line up
  { t: 'floor', name: 'Floor', cat: 'build', snap: 4, w: 4, d: 4, paint: true, c: '#c8a07a' },
  { t: 'wall', name: 'Wall', cat: 'build', snap: 4, edge: true, w: 4, d: 0.2, paint: true, c: '#f4efe6' },
  { t: 'window', name: 'Window wall', cat: 'build', snap: 4, edge: true, w: 4, d: 0.2, paint: true, c: '#f4efe6' },
  { t: 'door', name: 'Door wall', cat: 'build', snap: 4, edge: true, w: 4, d: 0.2, paint: true, c: '#f4efe6' },
  { t: 'roof', name: 'Roof', cat: 'build', snap: 4, w: 4, d: 4, paint: true, c: '#8a5a3a' },
  { t: 'stairs', name: 'Stairs', cat: 'build', snap: 4, w: 2, d: 4, paint: true, c: '#c8a07a' },
  // furniture snaps to half metres
  { t: 'sofa', name: 'Sofa', cat: 'furn', snap: 0.5, w: 2.2, d: 0.9, paint: true, c: '#9ac8f0' },
  { t: 'bed', name: 'Bed', cat: 'furn', snap: 0.5, w: 1.6, d: 2.2, paint: true, c: '#ff9ac8' },
  { t: 'table', name: 'Table', cat: 'furn', snap: 0.5, w: 1.6, d: 1, paint: false, c: '#a8784a' },
  { t: 'chair', name: 'Chair', cat: 'furn', snap: 0.5, w: 0.5, d: 0.5, paint: true, c: '#f6dc8a' },
  { t: 'lamp', name: 'Lamp', cat: 'furn', snap: 0.5, w: 0.4, d: 0.4, paint: true, c: '#ffffff' },
  { t: 'plant', name: 'House plant', cat: 'furn', snap: 0.5, w: 0.6, d: 0.6, paint: false, c: '#4f9a48' },
  { t: 'rug', name: 'Rug', cat: 'furn', snap: 0.5, w: 2.4, d: 1.6, paint: true, c: '#f4a38b' },
  { t: 'tv', name: 'TV', cat: 'furn', snap: 0.5, w: 1.4, d: 0.4, paint: false, c: '#1e2230' },
  { t: 'shelf', name: 'Bookshelf', cat: 'furn', snap: 0.5, w: 1.2, d: 0.4, paint: true, c: '#a8784a' },
  { t: 'kitchen', name: 'Kitchen', cat: 'furn', snap: 0.5, w: 2.4, d: 0.7, paint: true, c: '#e0e4ea' },
  // the garden
  { t: 'palm', name: 'Palm tree', cat: 'garden', snap: 1, w: 1, d: 1, paint: false, c: '#4f9a48' },
  { t: 'flowers', name: 'Flower bed', cat: 'garden', snap: 1, w: 2, d: 1, paint: true, c: '#ff6fae' },
  { t: 'fence', name: 'Fence', cat: 'garden', snap: 2, edge: true, w: 2, d: 0.1, paint: true, c: '#ffffff' },
  { t: 'pool', name: 'Pool', cat: 'garden', snap: 1, w: 3, d: 6, paint: false, c: '#2fb6d8' },
  { t: 'tramp', name: 'Trampoline', cat: 'garden', snap: 1, w: 3, d: 3, paint: true, c: '#3a7ae8' },
  { t: 'bench', name: 'Bench', cat: 'garden', snap: 1, w: 2, d: 0.6, paint: true, c: '#a8784a' },
  { t: 'swing', name: 'Swing', cat: 'garden', snap: 1, w: 2.4, d: 1.4, paint: true, c: '#e84a4a' },
  { t: 'grill', name: 'Picnic grill', cat: 'garden', snap: 1, w: 0.8, d: 0.8, paint: false, c: '#4a4a52' }
];
BT.homeItem = (t) => BT.HOME_ITEMS.find((i) => i.t === t);
BT.HOME_MAX = 300;
/* the beach house every player starts with, so the lot has a home on the first visit */
BT.HOME_STARTER = (() => {
  const L = [];
  for (const x of [-4, 0]) for (const z of [-4, 0]) { L.push({ t: 'floor', x: x + 2, z: z + 2, r: 0 }); L.push({ t: 'roof', x: x + 2, z: z + 2, r: 0 }); }
  // walls on the edges of the 8 x 8 room, a door at the front, windows on the sides
  L.push({ t: 'wall', x: -2, z: -4, r: 0 }, { t: 'window', x: 2, z: -4, r: 0 });
  L.push({ t: 'door', x: -2, z: 4, r: 0 }, { t: 'window', x: 2, z: 4, r: 0 });
  L.push({ t: 'window', x: -4, z: -2, r: 1 }, { t: 'wall', x: -4, z: 2, r: 1 });
  L.push({ t: 'wall', x: 4, z: -2, r: 1 }, { t: 'window', x: 4, z: 2, r: 1 });
  L.push({ t: 'sofa', x: 1.5, z: -3, r: 0 }, { t: 'rug', x: 1.5, z: -1.5, r: 0 }, { t: 'tv', x: 1.5, z: 0.4, r: 2 }, { t: 'bed', x: -2.5, z: -2.5, r: 0 }, { t: 'plant', x: 3.3, z: 3.3, r: 0 }, { t: 'lamp', x: -3.4, z: 3.4, r: 0 }, { t: 'kitchen', x: -3.45, z: 1.2, r: 1 });
  L.push({ t: 'pool', x: 9, z: 0, r: 0 }, { t: 'tramp', x: -10, z: 6, r: 0 }, { t: 'palm', x: 7, z: 8, r: 0 }, { t: 'palm', x: -8, z: -8, r: 0 }, { t: 'flowers', x: -3, z: 7, r: 0 }, { t: 'flowers', x: 3, z: 7, r: 0 }, { t: 'bench', x: 8, z: 5, r: 2 }, { t: 'grill', x: -7, z: 1, r: 0 });
  return L;
})();

/* ---------- meshes for each piece ---------- */
BT.buildHomeItem = function (it) {
  const def = BT.homeItem(it.t); const c = it.c || def.c;
  const g = new THREE.Group(); g.userData.item = it;
  const M = BT.mats, std = (o) => new THREE.MeshStandardMaterial(o);
  const paint = BT._homePaint || (BT._homePaint = {}); const pm = (col, rough) => paint[col + (rough || '')] || (paint[col + (rough || '')] = std({ color: col, roughness: rough || 0.8 }));
  const add = (geo, mat, x, y, z, ry) => { const m = new THREE.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); if (ry) m.rotation.y = ry; m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
  const RB = (w, h, d, r) => BT.roundBox(w, h, d, r === undefined ? Math.min(w, h, d) * 0.2 : r, 2);
  const H = 3.0; // wall height
  switch (it.t) {
    case 'floor': add(BT.boxUV(4, 0.12, 4, 2, 2), M.planks, 0, 0.06); g.children[0].material = pm(c, 0.7); if (c === def.c) g.children[0].material = M.phFloor || M.planks; break;
    case 'wall': add(new THREE.BoxGeometry(4, H, 0.2), pm(c), 0, H / 2); add(new THREE.BoxGeometry(4.02, 0.12, 0.24), pm('#ffffff'), 0, 0.06); break;
    case 'window': {
      add(new THREE.BoxGeometry(4, 0.9, 0.2), pm(c), 0, 0.45); add(new THREE.BoxGeometry(4, 0.8, 0.2), pm(c), 0, H - 0.4);
      add(new THREE.BoxGeometry(1, 1.3, 0.2), pm(c), -1.5, 1.55); add(new THREE.BoxGeometry(1, 1.3, 0.2), pm(c), 1.5, 1.55);
      add(new THREE.BoxGeometry(2, 1.3, 0.04), M.glass, 0, 1.55); add(new THREE.BoxGeometry(2.1, 0.08, 0.3), pm('#ffffff'), 0, 0.92); add(new THREE.BoxGeometry(0.06, 1.3, 0.08), pm('#ffffff'), 0, 1.55); break;
    }
    case 'door': {
      add(new THREE.BoxGeometry(1.25, H, 0.2), pm(c), -1.375, H / 2); add(new THREE.BoxGeometry(1.25, H, 0.2), pm(c), 1.375, H / 2); add(new THREE.BoxGeometry(1.5, 0.8, 0.2), pm(c), 0, H - 0.4);
      const d = add(new THREE.BoxGeometry(1.45, 2.15, 0.06), pm('#8a5a3a', 0.6), -0.7, 1.08, -0.1); d.geometry.translate(0.725, 0, 0); d.position.x = -0.725; d.rotation.y = -1.2; // an open door
      add(new THREE.SphereGeometry(0.05, 8, 6), pm('#d4af37', 0.3), 0.4, 1.05, -0.65); break;
    }
    case 'roof': { add(RB(4.1, 0.25, 4.1, 0.05), pm(c, 0.85), 0, H + 0.12); add(new THREE.BoxGeometry(4.2, 0.12, 4.2), pm('#ffffff'), 0, H - 0.02); break; }
    case 'stairs': for (let i = 0; i < 10; i++) add(new THREE.BoxGeometry(2, 0.3 * (i + 1), 0.4), pm(c, 0.7), 0, 0.15 * (i + 1), -1.8 + i * 0.4); break;
    case 'sofa': add(RB(2.2, 0.45, 0.9), pm(c, 0.95), 0, 0.3); add(RB(2.2, 0.55, 0.25), pm(c, 0.95), 0, 0.6, -0.33); for (const s of [-1, 1]) add(RB(0.25, 0.35, 0.9), pm(c, 0.95), s * 0.98, 0.55); for (const s of [-0.5, 0.5]) add(RB(1, 0.15, 0.6), pm('#ffffff', 0.95), s, 0.58, 0.08); break;
    case 'bed': add(RB(1.6, 0.35, 2.2), pm('#a8784a', 0.6), 0, 0.22); add(RB(1.5, 0.22, 2.05), pm('#ffffff', 0.95), 0, 0.5); add(RB(1.55, 0.12, 1.4), pm(c, 0.95), 0, 0.62, 0.35); add(RB(1.2, 0.15, 0.4), pm('#f4f0ea', 0.95), 0, 0.68, -0.8); add(RB(1.6, 0.9, 0.1), pm('#a8784a', 0.6), 0, 0.6, -1.08); break;
    case 'table': add(RB(1.6, 0.06, 1, 0.02), pm(c, 0.5), 0, 0.76); for (const [x, z] of [[-0.7, -0.4], [0.7, -0.4], [-0.7, 0.4], [0.7, 0.4]]) add(new THREE.CylinderGeometry(0.035, 0.03, 0.74, 8), pm(c, 0.5), x, 0.37, z); add(new THREE.CylinderGeometry(0.1, 0.08, 0.18, 10), pm('#e8f4ff', 0.2), 0, 0.88); break;
    case 'chair': add(RB(0.48, 0.06, 0.48, 0.02), pm(c, 0.6), 0, 0.45); add(RB(0.48, 0.5, 0.05, 0.02), pm(c, 0.6), 0, 0.72, -0.22); for (const [x, z] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) add(new THREE.CylinderGeometry(0.02, 0.02, 0.45, 6), pm('#4a4a52', 0.5), x, 0.22, z); break;
    case 'lamp': { add(new THREE.CylinderGeometry(0.15, 0.18, 0.04, 14), pm('#4a4a52', 0.4), 0, 0.02); add(new THREE.CylinderGeometry(0.02, 0.02, 1.5, 8), pm('#4a4a52', 0.4), 0, 0.77); const sh = add(new THREE.CylinderGeometry(0.16, 0.24, 0.3, 16, 1, true), std({ color: c, emissive: 0xffe0a0, emissiveIntensity: 0.4, side: THREE.DoubleSide, roughness: 0.9 }), 0, 1.55); g.userData.glow = sh.material; break; }
    case 'plant': add(new THREE.CylinderGeometry(0.2, 0.15, 0.35, 12), pm('#d87a4a', 0.8), 0, 0.17); for (let i = 0; i < 7; i++) { const a = i * 0.9; const l = add(new THREE.SphereGeometry(0.16, 10, 8), pm('#4f9a48', 0.8), Math.cos(a) * 0.12, 0.5 + (i % 3) * 0.12, Math.sin(a) * 0.12); l.scale.set(1, 1.4, 0.6); l.rotation.set(Math.sin(a) * 0.5, a, Math.cos(a) * 0.5); } break;
    case 'rug': add(RB(2.4, 0.025, 1.6, 0.01), pm(c, 1), 0, 0.015); add(RB(1.9, 0.03, 1.1, 0.01), pm('#ffffff', 1), 0, 0.02); break;
    case 'tv': add(RB(1.4, 0.4, 0.4, 0.03), pm('#a8784a', 0.6), 0, 0.2); add(RB(1.3, 0.75, 0.06, 0.02), pm('#111111', 0.3), 0, 0.82); { const sc = add(new THREE.PlaneGeometry(1.2, 0.66), std({ color: 0x111111, emissive: 0x3a7ae8, emissiveIntensity: 0.5, roughness: 0.2 }), 0, 0.82, 0.035); g.userData.glow = sc.material; } break;
    case 'shelf': add(RB(1.2, 1.9, 0.4, 0.02), pm(c, 0.6), 0, 0.95); { const bc = ['#e84a4a', '#3a7ae8', '#ffc83d', '#2fb88a', '#c04ad8']; for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) add(new THREE.BoxGeometry(0.12, 0.3 + ((i * 7 + r) % 3) * 0.04, 0.26), pm(bc[(i + r) % 5], 0.8), -0.45 + i * 0.17, 0.3 + r * 0.45, 0.04); } break;
    case 'kitchen': add(RB(2.4, 0.9, 0.7, 0.03), pm(c, 0.5), 0, 0.45); add(RB(2.45, 0.05, 0.75, 0.01), pm('#4a4a52', 0.25), 0, 0.92); add(new THREE.BoxGeometry(0.5, 0.05, 0.4), pm('#c0c0c8', 0.15), 0.5, 0.95); add(RB(0.6, 1.9, 0.65, 0.04), pm('#c0c0c8', 0.25), -1.55, 0.95); break;
    case 'palm': { const t = add(new THREE.CylinderGeometry(0.13, 0.22, 5, 9), pm('#9a7a54', 0.95), 0, 2.5); t.rotation.z = 0.08; const fm = std({ map: BT.tex.leaf, alphaTest: 0.45, roughness: 0.75, side: THREE.DoubleSide }); for (let i = 0; i < 8; i++) { const f = add(new THREE.PlaneGeometry(1.4, 3.2).translate(0, 1.6, 0).rotateX(-Math.PI / 2 + 0.6), fm, 0.2, 4.95, 0, (i / 8) * Math.PI * 2); f.castShadow = true; } break; }
    case 'flowers': add(RB(2, 0.3, 1, 0.05), pm('#8a5a3a', 0.95), 0, 0.15); for (let i = 0; i < 12; i++) { const fl = add(new THREE.SphereGeometry(0.1, 8, 6), pm(i % 3 ? c : '#ffd23c', 0.7), -0.8 + (i % 6) * 0.32, 0.4, i < 6 ? -0.2 : 0.2); fl.scale.y = 0.7; } break;
    case 'fence': add(new THREE.BoxGeometry(2, 0.08, 0.06), pm(c, 0.7), 0, 0.7); add(new THREE.BoxGeometry(2, 0.08, 0.06), pm(c, 0.7), 0, 0.35); for (let i = 0; i < 5; i++) add(new THREE.BoxGeometry(0.1, 0.95, 0.05), pm(c, 0.7), -0.9 + i * 0.45, 0.48, 0.03); break;
    case 'pool': add(RB(3.4, 0.35, 6.4, 0.06), pm('#e0e4ea', 0.6), 0, 0.17); add(new THREE.BoxGeometry(3, 0.05, 6), M.water, 0, 0.3); break;
    case 'tramp': { add(new THREE.CylinderGeometry(1.5, 1.5, 0.08, 28), pm('#1e2230', 0.6), 0, 0.75); add(new THREE.TorusGeometry(1.5, 0.08, 8, 28).rotateX(Math.PI / 2), pm(c, 0.6), 0, 0.78); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; add(new THREE.CylinderGeometry(0.04, 0.04, 0.75, 6), pm('#c0c0c8', 0.3), Math.cos(a) * 1.45, 0.37, Math.sin(a) * 1.45); } break; }
    case 'bench': add(RB(2, 0.08, 0.5, 0.02), pm(c, 0.7), 0, 0.45); add(RB(2, 0.4, 0.06, 0.02), pm(c, 0.7), 0, 0.75, -0.22); for (const s of [-0.85, 0.85]) add(new THREE.BoxGeometry(0.06, 0.45, 0.5), pm('#4a4a52', 0.4), s, 0.22); break;
    case 'swing': { for (const s of [-1.1, 1.1]) { add(new THREE.CylinderGeometry(0.05, 0.05, 2.3, 8), pm(c, 0.5), s, 1.1, -0.5).rotation.x = 0.35; add(new THREE.CylinderGeometry(0.05, 0.05, 2.3, 8), pm(c, 0.5), s, 1.1, 0.5).rotation.x = -0.35; } add(new THREE.CylinderGeometry(0.05, 0.05, 2.3, 8), pm(c, 0.5), 0, 2.15).rotation.z = Math.PI / 2; const seat = new THREE.Group(); seat.position.y = 2.1; g.add(seat); for (const s of [-0.3, 0.3]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 1.6, 4), pm('#4a4a52', 0.5)); r.position.set(s, -0.8, 0); seat.add(r); } const sb = new THREE.Mesh(RB(0.7, 0.05, 0.3, 0.02), pm('#ffd23c', 0.7)); sb.position.y = -1.6; sb.castShadow = true; seat.add(sb); g.userData.swing = seat; break; }
    case 'grill': add(new THREE.SphereGeometry(0.35, 14, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), pm('#1e2230', 0.4), 0, 0.85); add(new THREE.CylinderGeometry(0.36, 0.36, 0.03, 14), pm('#c0c0c8', 0.3), 0, 0.85); for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2; add(new THREE.CylinderGeometry(0.025, 0.025, 0.7, 6), pm('#1e2230', 0.4), Math.cos(a) * 0.22, 0.35, Math.sin(a) * 0.22); } break;
  }
  return BT.mergeHomeItem(g);
};
/* merge each piece's parts by material, so a whole house costs a few draw calls on a phone */
BT.mergeHomeItem = function (g) {
  const byMat = new Map(), keep = [];
  for (const o of g.children) { if (!o.isMesh || o.children.length || o === g.userData.swing) { keep.push(o); continue; } const k = o.material; if (!byMat.has(k)) byMat.set(k, []); byMat.get(k).push(o); }
  const out = new THREE.Group(); out.userData = g.userData;
  for (const [mat, list] of byMat) {
    if (list.length === 1) { out.add(list[0]); continue; }
    const geos = list.map((o) => { o.updateMatrix(); const ge = o.geometry.clone(); ge.applyMatrix4(o.matrix); const n = ge.attributes.position.count; if (!ge.attributes.uv) ge.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(n * 2), 2)); if (!ge.attributes.color) ge.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(n * 3).fill(1), 3)); o.geometry.dispose(); return ge; });
    const m = new THREE.Mesh(BT.mergeGeos(geos), mat); m.castShadow = true; m.receiveShadow = true; out.add(m);
  }
  for (const o of keep) out.add(o);
  return out;
};

/* ---------- the home on the lot: placing, removing, saving ---------- */
BT.Home = function (game) {
  const H = this; H.G = game; H.W = game.W; H.lot = game.W.homeLot;
  H.root = new THREE.Group(); H.root.name = 'home'; game.E.scene.add(H.root);
  H.items = []; // { it, obj, solids: [] }
  const s = game.save; if (!s.home || !Array.isArray(s.home.items)) s.home = { items: BT.HOME_STARTER.map((i) => Object.assign({}, i)) };
  s.home.items = s.home.items.filter((it) => it && BT.homeItem(it.t) && isFinite(it.x) && isFinite(it.z) && Math.abs(it.x) < 40 && Math.abs(it.z) < 40).slice(0, BT.HOME_MAX);
  for (const it of s.home.items) H.place(it, true);
};
BT.Home.prototype.world = function (it) { return { x: this.lot.cx + it.x, z: this.lot.cz + it.z, y: this.lot.y }; };
/* collision boxes for a piece, in world space */
BT.Home.prototype.addSolids = function (rec) {
  const H = this, W = H.W, it = rec.it, def = BT.homeItem(it.t), p = H.world(it), rot = ((it.r || 0) % 2) === 1;
  const box = (lx, lz, w, d, top, opts) => { // local box centred at lx, lz before rotation
    const r = (it.r || 0) % 4, cs = [1, 0, -1, 0][r], sn = [0, 1, 0, -1][r];
    const cx = p.x + lx * cs + lz * sn, cz = p.z - lx * sn + lz * cs; const ww = r % 2 ? d : w, dd = r % 2 ? w : d;
    rec.solids.push(W.addSolid(cx - ww / 2, cx + ww / 2, cz - dd / 2, cz + dd / 2, p.y + top, Object.assign({ bottom: p.y }, opts || {})));
  };
  switch (it.t) {
    case 'floor': box(0, 0, 4, 4, 0.12); break;
    case 'wall': box(0, 0, 4, 0.22, 3.0); break;
    case 'window': box(0, 0, 4, 0.22, 3.0); break;
    case 'door': box(-1.375, 0, 1.25, 0.22, 3.0); box(1.375, 0, 1.25, 0.22, 3.0); break; // the opening stays clear
    case 'roof': box(0, 0, 4.1, 4.1, 3.25, { bottom: p.y + 3.0 }); break;
    case 'stairs': for (let i = 0; i < 10; i++) box(0, -1.8 + i * 0.4, 2, 0.4, 0.3 * (i + 1)); break;
    case 'rug': break;
    case 'pool': box(0, 0, 3.4, 6.4, 0.35); break;
    case 'tramp': box(0, 0, 3.1, 3.1, 0.8, { tag: 'bounce' }); break;
    case 'palm': box(0, 0, 0.45, 0.45, 5); break;
    case 'fence': box(0, 0, 2, 0.12, 1.0, { noWalk: true }); break;
    case 'lamp': case 'plant': box(0, 0, 0.35, 0.35, def.t === 'lamp' ? 1.7 : 0.8, { noWalk: true }); break;
    case 'swing': box(-1.1, 0, 0.15, 1.4, 2.2, { noWalk: true }); box(1.1, 0, 0.15, 1.4, 2.2, { noWalk: true }); break;
    default: { const top = { sofa: 0.6, bed: 0.7, table: 0.8, chair: 0.48, tv: 1.2, shelf: 1.9, kitchen: 0.95, flowers: 0.4, bench: 0.5, grill: 1.0 }[it.t] || 0.5; box(0, 0, def.w, def.d, top); }
  }
};
BT.Home.prototype.removeSolids = function (rec) {
  const W = this.W;
  for (const sd of rec.solids) {
    const i = W.solids.indexOf(sd); if (i >= 0) W.solids.splice(i, 1);
    for (const a of W.cells.values()) { const j = a.indexOf(sd); if (j >= 0) a.splice(j, 1); }
  }
  rec.solids = [];
};
BT.Home.prototype.place = function (it, loading) {
  const H = this; if (H.items.length >= BT.HOME_MAX) return null;
  const obj = BT.buildHomeItem(it); const p = H.world(it);
  obj.position.set(p.x, p.y, p.z); obj.rotation.y = -(it.r || 0) * Math.PI / 2;
  H.root.add(obj);
  const rec = { it, obj, solids: [] }; H.items.push(rec); H.addSolids(rec);
  if (!loading) { H.G.save.home.items.push(it); H.G.stats.built = (H.G.stats.built || 0) + 1; }
  return rec;
};
BT.Home.prototype.remove = function (rec) {
  const H = this; H.removeSolids(rec); H.root.remove(rec.obj);
  rec.obj.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material.userData && o.material.userData.own) o.material.dispose(); });
  H.items.splice(H.items.indexOf(rec), 1);
  const L = H.G.save.home.items, i = L.indexOf(rec.it); if (i >= 0) L.splice(i, 1);
};
BT.Home.prototype.clearAll = function () { while (this.items.length) this.remove(this.items[this.items.length - 1]); };
BT.Home.prototype.reset = function () { this.clearAll(); for (const it of BT.HOME_STARTER) this.place(Object.assign({}, it)); };
BT.Home.prototype.inLot = function (x, z, m) { const L = this.lot; m = m || 0; return x > L.x0 + m && x < L.x1 - m && z > L.z0 + m && z < L.z1 - m; };
/* snap a world point to the grid for a piece type; edge pieces sit on grid lines */
BT.Home.prototype.snap = function (t, wx, wz, r) {
  const def = BT.homeItem(t), L = this.lot, s = def.snap; let x = wx - L.cx, z = wz - L.cz;
  if (def.edge) { // walls lie along a grid line, centred between two grid points
    if ((r || 0) % 2 === 0) { x = Math.floor(x / s) * s + s / 2; z = Math.round(z / s) * s; } else { z = Math.floor(z / s) * s + s / 2; x = Math.round(x / s) * s; }
  } else if (s >= 4) { x = Math.floor(x / s) * s + s / 2; z = Math.floor(z / s) * s + s / 2; } else { x = Math.round(x / s) * s; z = Math.round(z / s) * s; }
  return { x, z };
};
BT.Home.prototype.findAt = function (raycaster) {
  const hits = raycaster.intersectObjects(this.root.children, true);
  for (const h of hits) { let o = h.object; while (o && !o.userData.item) o = o.parent; if (o) return this.items.find((r) => r.obj === o); }
  return null;
};
BT.Home.prototype.update = function (dt, t) {
  { const c = this.G.E.camera.position, L = this.lot; this.root.visible = !!this.G.building || dist2(c.x, c.z, L.cx, L.cz) < 120 * 120; }
  // roofs fade away while the player is indoors, so the camera can see inside
  const G = this.G, P = G.player; let under = false;
  if (!G.building && !P.car && this.inLot(P.x, P.z, 0)) for (const r of this.items) if (r.it.t === 'roof') { const w = this.world(r.it); if (Math.abs(P.x - w.x) < 2.05 && Math.abs(P.z - w.z) < 2.05 && P.y < w.y + 2.9) { under = true; break; } }
  if (under !== this.under) { this.under = under; for (const r of this.items) if (r.it.t === 'roof') r.obj.visible = !under; }
  for (const r of this.items) {
    if (r.obj.userData.swing) r.obj.userData.swing.rotation.x = Math.sin(t * 1.6) * 0.35;
  }
};
