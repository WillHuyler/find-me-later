/* ============================================================================
   The Liberty Letters: Bonntown's Revolutionary story, in seven chapters.
   It follows Keeper Wren's cracked code. Every chapter card keeps real history
   ("Real history") apart from the made-up Bonntown story ("Bonntown story").
   Chapters: 1 the old oak, 2 the hidden hatch, 3 the tunnel pages,
   4 the signal lanterns, 5 past the Town Watch, 6 the orrery gears, 7 done.
   ========================================================================== */
BT.LIBERTY = [
  { n: 1, title: 'The old oak', real: 'Real history: in Boston, a big elm called the Liberty Tree was a meeting place for the Sons of Liberty from 1765. British soldiers cut it down in 1775.', story: 'Bonntown story (made up): Bonntown\'s old oak is gone too, but its stump hides a brass key shaped like a tricorn hat.' },
  { n: 2, title: 'The hidden hatch', real: 'Real history: many towns have legends about secret tunnels from the Revolution. Most of them have never been proven.', story: 'Bonntown story (made up): the tricorn key opens a hatch beside the Liberty Meeting Hall, and a tunnel runs underneath the town.' },
  { n: 3, title: 'Pages in the tunnel', real: 'Real history: before news could travel fast, Committees of Correspondence in the colonies wrote letters to each other to share news and plans. Boston\'s committee started in 1772.', story: 'Bonntown story (made up): the three torn pages are a message route that ends with three signal lanterns across town.' },
  { n: 4, title: 'The signal lanterns', real: 'Real history: on the night of April 18, 1775, two lanterns were hung in the steeple of Boston\'s Old North Church to signal that British troops were crossing by water. Paul Revere and William Dawes rode out to warn people that the soldiers were coming.', story: 'Bonntown story (made up): Bonntown\'s three lanterns were never lit in 1776. Lighting them in 2026 wakes something up at the Meeting Hall.' },
  { n: 5, title: 'Past the Town Watch', real: 'Real history: colonial towns had night watchmen who walked the streets with lanterns, kept an eye out for fires, and called out the time.', story: 'Bonntown story (made up): the Town Watch have stepped out of 1776 and are guarding Liberty Green. They\'re friendly, and they only ever send you back to the gate.' },
  { n: 6, title: 'The orrery gears', real: 'Real history: an orrery is a clockwork model of the planets moving around the Sun. David Rittenhouse, a clockmaker and astronomer from Philadelphia, built two famous orreries around 1770. One is at Princeton University and the other is at the University of Pennsylvania.', story: 'Bonntown story (made up): the Meeting Hall\'s orrery lost its four gears on the day the two times collided, and they scattered all over town.' },
  { n: 7, title: 'How the clocks collided', real: 'Real history: the Second Continental Congress adopted the Declaration of Independence on July 4, 1776. July 4, 2026 was its 250th anniversary.', story: 'Bonntown story (made up): on July 4, 2026, the Time Bureau switched on a giant orrery clock at the very moment lightning struck the Meeting Hall\'s weathervane in 1776. The two summers snapped together, and that\'s why Bonntown has horses beside sports cars.' }
];

/* small helper: merge coloured boxes and shapes into one mesh with vertex colours */
BT.lump = function (parts, matOpts) {
  const list = [];
  for (const [geo, m, hex] of parts) {
    const g = geo.index ? geo : geo; g.applyMatrix4(m);
    const n = g.attributes.position.count, c = new THREE.Color(hex), col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
    list.push(g);
  }
  const mesh = new THREE.Mesh(BT.mergeGeos(list), new THREE.MeshStandardMaterial(Object.assign({ vertexColors: true, roughness: 0.85 }, matOpts || {})));
  mesh.castShadow = true; mesh.receiveShadow = true; return mesh;
};

/* ---------- the tunnel under the Meeting Hall ---------- */
BT.TUNNEL_MAP = [
  '#############',
  '#S....#.....#',
  '####.##.###.#',
  '#p...#..#p#.#',
  '#.##.#.##.#.#',
  '#..#...#....#',
  '##.#####.##.#',
  '#p.......#.E#',
  '#############'
];
BT.buildTunnel = function (scene) {
  const M = BT.TUNNEL_MAP, CS = 4, R = M.length, C = M[0].length;
  const g = new THREE.Group(); g.position.set(3000, 0, 0); g.visible = false; g.name = 'tunnel';
  const cell = (c, r) => ({ x: (c - (C - 1) / 2) * CS, z: (r - (R - 1) / 2) * CS });
  const parts = [], solids = [], pages = []; let S = null, E = null;
  const M4 = BT.M4;
  // dirt floor with a plank path
  parts.push([new THREE.BoxGeometry(C * CS, 0.2, R * CS), M4(0, -0.1, 0), '#6a5038']);
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
    const ch = M[r][c], p = cell(c, r);
    if (ch === '#') {
      const shade = ['#8a7a68', '#7a6c5c', '#968672'][(r * 7 + c * 3) % 3];
      parts.push([new THREE.BoxGeometry(CS, 3.2, CS), M4(p.x, 1.6, p.z), shade]);
      parts.push([new THREE.BoxGeometry(CS + 0.02, 0.18, CS + 0.02), M4(p.x, 3.25, p.z), '#5a4c3e']);
      solids.push([p.x - CS / 2, p.x + CS / 2, p.z - CS / 2, p.z + CS / 2]);
    } else {
      parts.push([new THREE.BoxGeometry(1.4, 0.06, CS), M4(p.x, 0.03, p.z), '#9a7048']);
      // wooden props and a lantern on every other open cell
      if ((r + c) % 2 === 0) {
        parts.push([new THREE.BoxGeometry(0.22, 2.6, 0.22), M4(p.x - 1.7, 1.3, p.z - 1.7), '#5a3a22']);
        parts.push([new THREE.BoxGeometry(0.3, 0.36, 0.3), M4(p.x - 1.7, 2.75, p.z - 1.7), '#ffcf6a']);
      }
      if (ch === 'S') S = p;
      if (ch === 'E') E = p;
      if (ch === 'p') pages.push({ id: 'p' + r + '_' + c, x: p.x, z: p.z });
    }
  }
  const walls = BT.lump(parts); g.add(walls);
  // lantern glow: the little yellow boxes above glow by themselves
  const glowMat = new THREE.MeshBasicMaterial({ color: 0xffd27a });
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (M[r][c] !== '#' && (r + c) % 2 === 0) { const p = cell(c, r); const s = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), glowMat); s.position.set(p.x - 1.7, 2.75, p.z - 1.7); g.add(s); }
  // ladders at both ends, and a shaft of daylight at the far end
  const ladder = (p) => { const L = []; for (const sx of [-0.35, 0.35]) L.push([new THREE.BoxGeometry(0.08, 4, 0.08), M4(p.x + sx, 2, p.z - 1.75), '#7a5434']); for (let i = 0; i < 9; i++) L.push([new THREE.BoxGeometry(0.7, 0.06, 0.06), M4(p.x, 0.35 + i * 0.42, p.z - 1.75), '#7a5434']); return BT.lump(L); };
  g.add(ladder(S)); g.add(ladder(E));
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.6, 6, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff2c0, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide }));
  shaft.position.set(E.x, 3, E.z - 1.2); g.add(shaft);
  // the torn pages, glowing so they're easy to spot
  const pageMat = new THREE.MeshStandardMaterial({ color: 0xfff4d6, emissive: 0xffe4a0, emissiveIntensity: 0.9, roughness: 0.8, side: THREE.DoubleSide });
  for (const pg of pages) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.65), pageMat); m.position.set(pg.x, 1.2, pg.z); g.add(m); pg.m = m; }
  scene.add(g);
  return { g, x: 3000, z: 0, bx: (C * CS) / 2, bz: (R * CS) / 2, ceil: 20, solids, pages, start: S, exit: E, shaft };
};

/* ---------- set up props, triggers and the story ---------- */
BT.Game.prototype.setupLiberty = function () {
  const G = this, W = G.W, P = G.player, s = G.save, E = G.E;
  const m = s.missions; m.libPages = m.libPages || []; m.libGears = m.libGears || []; m.libLanterns = m.libLanterns || 0;
  const LG = W.libertyGreen, b = W.blocks.find((q) => q.i === 2 && q.j === 2);
  const cx = LG.cx, cz = LG.cz, hz1 = b.z0 + 17;
  const gy = (x, z, y) => W.groundAt(x, z, y === undefined ? 3 : y);
  const L = G.lib = { t: 0 };
  if (!document.getElementById('bt-lib-css')) { const css = document.createElement('style'); css.id = 'bt-lib-css'; css.textContent = '.bt-gear{border-radius:50%;border:4px dashed #a07820;background:radial-gradient(circle,#ffe08a 0 22%,#e0b040 23% 100%);color:#2a6a2a;font-weight:800;font-size:20px;touch-action:manipulation}.bt-gear.done{opacity:.45;border-style:solid}.bt-jrow{padding:10px 0;border-bottom:1px solid #e6ddf2}.bt-jrow h3{margin:0 0 4px;font-size:16px}.bt-jrow:not(.done) h3{color:#8a7aa8}.bt-jreal{font-size:13px;margin:4px 0;color:#2a4a6a}.bt-jstory{font-size:13px;margin:4px 0;color:#7a3a7a;font-style:italic}'; document.head.appendChild(css); }
  // the old oak stump and its plaque
  L.oak = { x: cx - 14, z: b.z1 - 20 };
  { const y = gy(L.oak.x, L.oak.z); const M4 = BT.M4;
    const st = BT.lump([[new THREE.CylinderGeometry(1.25, 1.5, 0.8, 14), M4(0, 0.4, 0), '#6a4a2e'], [new THREE.CylinderGeometry(1.05, 1.05, 0.04, 14), M4(0, 0.82, 0), '#c8a070'], [new THREE.BoxGeometry(0.9, 0.6, 0.1), M4(0, 0.7, 1.9).multiply(new THREE.Matrix4().makeRotationX(-0.5)), '#d4af37'], [new THREE.BoxGeometry(0.1, 0.5, 0.1), M4(0, 0.25, 1.85), '#3a3a40']]);
    st.position.set(L.oak.x, y, L.oak.z); W.group.add(st); W.addSolid(L.oak.x - 1.3, L.oak.x + 1.3, L.oak.z - 1.3, L.oak.z + 1.3, y + 0.8); }
  // the hatch beside the Meeting Hall
  L.hatch = { x: cx + 14, z: b.z0 + 12 };
  { const y = gy(L.hatch.x, L.hatch.z); const M4 = BT.M4;
    const h = BT.lump([[new THREE.BoxGeometry(2, 0.12, 2), M4(0, 0.06, 0), '#5a3a22'], [new THREE.BoxGeometry(2.1, 0.08, 0.14), M4(0, 0.14, -0.6), '#3a3a40'], [new THREE.BoxGeometry(2.1, 0.08, 0.14), M4(0, 0.14, 0.6), '#3a3a40'], [new THREE.TorusGeometry(0.18, 0.04, 6, 14), M4(0, 0.16, 0).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2)), '#d4af37']]);
    h.position.set(L.hatch.x, y, L.hatch.z); W.group.add(h); L.hatchMesh = h; }
  // the harbor hatch where the tunnel comes out
  L.harbor = { x: BT.WORLD.PIER.x - 9, z: BT.WORLD.PIER.z0 - 2 };
  { const y = gy(L.harbor.x, L.harbor.z); const hh = BT.lump([[new THREE.BoxGeometry(1.6, 0.1, 1.6), BT.M4(0, 0.05, 0), '#5a3a22'], [new THREE.TorusGeometry(0.15, 0.035, 6, 12), BT.M4(0, 0.12, 0).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2)), '#d4af37']]); hh.position.set(L.harbor.x, y, L.harbor.z); W.group.add(hh); }
  // hedges on Liberty Green: cover for sneaking past the Town Watch
  const zr = (k) => b.z1 - k; // distances in from the green's south edge
  L.lines = [zr(6.5), zr(14.5), zr(22.5)];
  L.hedges = [[cx - 12, zr(4), 4, 1.1], [cx + 12, zr(4), 4, 1.1], [cx - 20, zr(10.5), 4, 1.1], [cx - 6, zr(10.5), 4, 1.1], [cx + 18, zr(10.5), 4, 1.1], [cx - 18, zr(18.5), 4, 1.1], [cx + 12, zr(18.5), 3.6, 1.1], [cx - 8, zr(25.5), 3, 1.1]];
  { const parts = []; for (const [x, z, w, d] of L.hedges) { const y = gy(x, z); parts.push([new THREE.BoxGeometry(w, 1.6, d), BT.M4(x, y + 0.8, z), '#2f6a32']); parts.push([new THREE.BoxGeometry(w + 0.2, 0.25, d + 0.2), BT.M4(x, y + 1.6, z), '#3a7c3a']); W.addSolid(x - w / 2, x + w / 2, z - d / 2, z + d / 2, y + 1.7); }
    W.group.add(BT.lump(parts, { roughness: 1 })); }
  L.watchStart = { x: cx - 18, z: b.z1 - 1.5 };
  L.watchGoal = { x: LG.hallDoor.x, z: LG.hallDoor.z + 1 };
  L.zone = { x0: b.x0, x1: b.x1, z0: hz1 + 3, z1: b.z1 };
  // a start ring for the Town Watch chapter
  L.ring = new THREE.Mesh(new THREE.RingGeometry(1.1, 1.5, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x6af0ff, transparent: true, opacity: 0.8, depthWrite: false }));
  L.ring.position.set(L.watchStart.x, gy(L.watchStart.x, L.watchStart.z) + 0.06, L.watchStart.z); L.ring.visible = false; W.group.add(L.ring);
  // the orrery in front of the Meeting Hall
  L.orr = { x: cx + 8, z: hz1 + 8 };
  { const y = gy(L.orr.x, L.orr.z); const o = new THREE.Group(); o.position.set(L.orr.x, y, L.orr.z);
    const brass = new THREE.MeshStandardMaterial({ color: 0xd4a840, metalness: 0.85, roughness: 0.3 });
    const base = BT.lump([[new THREE.CylinderGeometry(0.9, 1.1, 1.1, 12), BT.M4(0, 0.55, 0), '#e8e0d0'], [new THREE.CylinderGeometry(0.75, 0.75, 0.12, 20), BT.M4(0, 1.16, 0), '#5a3a22']]); o.add(base);
    const spin = new THREE.Group(); spin.position.y = 1.9; o.add(spin);
    const sun = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), new THREE.MeshStandardMaterial({ color: 0xffc83d, emissive: 0xff9a20, emissiveIntensity: 0.4 })); spin.add(sun);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.8, 6), brass); pole.position.y = -0.4; spin.add(pole);
    L.planets = [];
    [[0.45, 0x9a9aa0, 0.06], [0.7, 0xe8c070, 0.08], [0.95, 0x3a8ae8, 0.09], [1.2, 0xe86a4a, 0.07]].forEach(([r, col, sz], i) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.012, 4, 48), brass); ring.rotation.x = Math.PI / 2; spin.add(ring);
      const arm = new THREE.Group(); spin.add(arm); const pl = new THREE.Mesh(new THREE.SphereGeometry(sz, 12, 10), new THREE.MeshStandardMaterial({ color: col, roughness: 0.6 })); pl.position.x = r; arm.add(pl); arm.rotation.y = i * 1.7; L.planets.push({ arm, sp: 1.6 / (i + 1) });
    });
    spin.rotation.z = m.liberty >= 7 ? 0 : 0.35; L.orrSpin = spin;
    W.group.add(o); W.addSolid(L.orr.x - 1.1, L.orr.x + 1.1, L.orr.z - 1.1, L.orr.z + 1.1, y + 1.2); }
  // the three signal lanterns
  const mo = W.motors.slots[0];
  L.lanterns = [{ x: W.cafe.x + 4, z: W.cafe.z + 4, name: 'Sunny Side Café' }, { x: mo.x - 4, z: mo.z + 6, name: 'Bonntown Motors' }, { x: W.lighthouse.x + 1.4, z: W.lighthouse.z - 8, name: 'the lighthouse' }];
  L.lanterns.forEach((ln, i) => {
    const y = gy(ln.x, ln.z); ln.y = y;
    const post = BT.lump([[new THREE.CylinderGeometry(0.08, 0.12, 2.8, 8), BT.M4(0, 1.4, 0), '#2a2a30'], [new THREE.BoxGeometry(0.5, 0.08, 0.5), BT.M4(0, 2.82, 0), '#2a2a30'], [new THREE.ConeGeometry(0.42, 0.35, 4).rotateY(Math.PI / 4), BT.M4(0, 3.5, 0), '#2a2a30']]);
    post.position.set(ln.x, y, ln.z); W.group.add(post);
    ln.glass = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.55, 0.42), new THREE.MeshStandardMaterial({ color: 0x3a3020, emissive: 0xffa030, emissiveIntensity: 0, roughness: 0.2, transparent: true, opacity: 0.9 }));
    ln.glass.position.set(ln.x, y + 3.1, ln.z); W.group.add(ln.glass);
    if (m.libLanterns > i) ln.glass.material.emissiveIntensity = 2.2;
    W.addSolid(ln.x - 0.15, ln.x + 0.15, ln.z - 0.15, ln.z + 0.15, y + 2.8);
  });
  // the four orrery gears scattered around town
  const tw = W.tower, hl = W.homeLot, pl = W.plaza, PR = BT.WORLD.PIER;
  L.gears = [{ id: 'tower', x: (tw.x0 + tw.x1) / 2 + 3, z: (tw.z0 + tw.z1) / 2 + 3, high: tw.H + 6, name: 'on top of Honeynewt Tower' }, { id: 'pier', x: PR.x, z: PR.z1 - 8, name: 'at the end of the pier' }, { id: 'lot', x: hl.gate.x + 5, z: hl.gate.z - 3, name: 'at Your Lot' }, { id: 'plaza', x: pl.cx - 10, z: pl.cz + 10, name: 'at the stunt plaza' }];
  const gearGeo = (() => { const ps = [[new THREE.CylinderGeometry(0.42, 0.42, 0.12, 20), new THREE.Matrix4(), '#e0b040']]; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; ps.push([new THREE.BoxGeometry(0.16, 0.12, 0.18), BT.M4(Math.cos(a) * 0.48, 0, Math.sin(a) * 0.48).multiply(new THREE.Matrix4().makeRotationY(-a)), '#e0b040']); } ps.push([new THREE.CylinderGeometry(0.1, 0.1, 0.16, 10), new THREE.Matrix4(), '#7a5a20']); return ps; })();
  for (const gr of L.gears) {
    gr.y = gy(gr.x, gr.z, gr.high || 3) + 1.1;
    const mesh = BT.lump(gearGeo.map(([geo, mm, col]) => [geo.clone(), mm.clone(), col]), { metalness: 0.8, roughness: 0.3, emissive: 0x6a4a10, emissiveIntensity: 0.6 });
    mesh.rotation.x = Math.PI / 2; const holder = new THREE.Group(); holder.add(mesh); holder.position.set(gr.x, gr.y, gr.z); W.group.add(holder); gr.g = holder;
    holder.visible = m.liberty === 6 && !m.libGears.includes(gr.id);
  }
  // the tunnel
  G.tunnel = BT.buildTunnel(E.scene);
  for (const pg of G.tunnel.pages) if (m.libPages.includes(pg.id)) pg.m.visible = false;

  /* triggers */
  const near = (x, z, r) => !P.car && !G.inside && dist2(P.x, P.z, x, z) < r * r;
  const st = () => m.liberty || 0;
  G.addTrigger({ key: 'lib_oak', label: 'Read the old oak\'s plaque', icon: 'search', can: () => st() === 1 && near(L.oak.x, L.oak.z, 3.4), fn: () => G.libAdvance(2) });
  G.addTrigger({ key: 'lib_hatch', label: 'Climb down the hidden hatch', icon: 'door', can: () => st() >= 2 && near(L.hatch.x, L.hatch.z, 2.4), fn: () => G.enterTunnel('hall') });
  G.addTrigger({ key: 'lib_harbor', label: 'Climb down the harbor hatch', icon: 'door', can: () => st() >= 4 && near(L.harbor.x, L.harbor.z, 2.2), fn: () => G.enterTunnel('harbor') });
  const T = G.tunnel, inT = (p, r) => G.inside === 'tunnel' && dist2(P.x, P.z, T.x + p.x, T.z + p.z) < r * r;
  G.addTrigger({ key: 'lib_up', label: 'Climb up to the Meeting Hall', icon: 'up', can: () => inT(T.start, 2.4), fn: () => G.leaveTunnel('hall') });
  G.addTrigger({ key: 'lib_out', label: 'Climb up to the harbor', icon: 'up', can: () => inT(T.exit, 2.4), fn: () => G.leaveTunnel('harbor') });
  G.addTrigger({ key: 'lib_watch', label: 'Start sneaking past the Town Watch', icon: 'star', can: () => st() === 5 && !L.watchOn && near(L.watchStart.x, L.watchStart.z, 2.6), fn: () => G.startWatch() });
  G.addTrigger({ key: 'lib_orrery', label: 'Fix the orrery', icon: 'star', can: () => st() === 6 && m.libGears.length >= 4 && near(L.orr.x, L.orr.z, 3.2), fn: () => G.openGears() });
  G.addTrigger({ key: 'lib_orrery_look', label: 'Look at the broken orrery', icon: 'search', can: () => st() === 6 && m.libGears.length < 4 && near(L.orr.x, L.orr.z, 3.2), fn: () => BT.bus.emit('toast', { text: 'Four gears are missing. ' + (4 - m.libGears.length) + ' still to find around town.' }) });
};

/* ---------- moving the story along ---------- */
BT.Game.prototype.libAdvance = function (to) {
  const G = this, m = G.save.missions, L = G.lib, ch = BT.LIBERTY[(to || 1) - 2];
  const from = m.liberty || 0; if (to <= from) return;
  m.liberty = to; G.audio.sfx(to === 7 ? 'win' : 'collect');
  if (to === 2) BT.ui.card('The old oak', 'The plaque reads: "Here stood the old oak, where friends of liberty met." Under the brass plate is a little key shaped like a tricorn hat. Something beside the Meeting Hall has a keyhole...', 'story', ch.real, ch.story);
  if (to === 4) { const c = BT.LIBERTY[2]; BT.ui.card('Three torn pages', 'Put together, the pages say: "Light the lanterns at the café, the motor yard and the lighthouse, in that order, and the hall will know we are ready." Climb out of the tunnel to start.', 'story', c.real, c.story); G.egg('tunnel'); G.addHearts('wren', 1, true); }
  if (to === 5) { const c = BT.LIBERTY[3]; BT.ui.card('All three lanterns are lit!', 'Far away, the Meeting Hall bell rings once. But the Town Watch from 1776 is now patrolling Liberty Green. Sneak past them to the Meeting Hall door. Start at the south gate.', 'story', c.real, c.story); }
  if (to === 6) { const c = BT.LIBERTY[4]; BT.ui.card('You made it to the door!', 'Pinned to the Meeting Hall door is a note: "The orrery has lost its four gears. Find them and it will show you the day the clocks collided." Look out for golden gears around town.', 'story', c.real, c.story); for (const gr of L.gears) gr.g.visible = !m.libGears.includes(gr.id); G.addHearts('wren', 1, true); }
  if (to === 7) {
    const c = BT.LIBERTY[5], f = BT.LIBERTY[6];
    G.unlock('cape'); G.egg('collision'); G.addHearts('wren', 2, true);
    BT.ui.card('How the clocks collided', 'The orrery whirs to life and the little planets spin. In its brass rings you see a stormy summer night in 1776 and a bright summer morning in 2026, flashing together like lightning. The orrery\'s pointer swings toward the time portal on Liberty Green, which now leads to Old Bonntown in 1776. (New wardrobe item: Time traveler\'s cape)', 'win', c.real + ' ' + BT.cap(f.real.replace(/^Real history:\s*/, '')), f.story + ' Step through the portal on Liberty Green to visit Old Bonntown in 1776.');
  }
  G.updateObjective(); G.saveNow();
};
BT.Game.prototype.libertyObjective = function () {
  const G = this, m = G.save.missions, L = G.lib, st = m.liberty || 0; if (!L || !st || st >= 7) return null;
  const T = G.tunnel;
  if (G.inside === 'tunnel') {
    const left = T.pages.filter((p) => !m.libPages.includes(p.id));
    if (left.length) return { o: 'Find the torn pages in the tunnel: ' + (3 - left.length) + ' of 3' };
    return { o: 'Climb a ladder out of the tunnel' };
  }
  if (st === 1) return { o: 'Find where the old oak stood on Liberty Green', wp: { x: L.oak.x, z: L.oak.z, label: 'The old oak' } };
  if (st === 2) return { o: 'Open the hidden hatch beside the Meeting Hall', wp: { x: L.hatch.x, z: L.hatch.z, label: 'Hidden hatch' } };
  if (st === 3) return { o: 'Find the torn pages in the tunnel: ' + m.libPages.length + ' of 3', wp: { x: L.hatch.x, z: L.hatch.z, label: 'Hidden hatch' } };
  if (st === 4) { const n = m.libLanterns, ln = L.lanterns[n]; return { o: 'Light the signal lanterns: ' + n + ' of 3', wp: { x: ln.x, z: ln.z, label: 'Lantern at ' + ln.name } }; }
  if (st === 5) {
    if (G.player.car && !L.watchOn) return { o: 'Park and walk to the south gate of Liberty Green', wp: { x: L.watchStart.x, z: L.watchStart.z, label: 'South gate' } };
    if (!L.watchOn) return { o: 'Go to the south gate of Liberty Green to start', wp: { x: L.watchStart.x, z: L.watchStart.z, label: 'South gate' } };
    return { o: 'Sneak past the Town Watch to the Meeting Hall door', wp: { x: L.watchGoal.x, z: L.watchGoal.z, label: 'Meeting Hall door' } };
  }
  if (st === 6) {
    if (m.libGears.length >= 4) return { o: 'Bring the gears to the orrery on Liberty Green', wp: { x: L.orr.x, z: L.orr.z, label: 'The orrery' } };
    const P = G.player; let best = null, bd = Infinity; for (const gr of L.gears) { if (m.libGears.includes(gr.id)) continue; const d = dist2(P.x, P.z, gr.x, gr.z); if (d < bd) { bd = d; best = gr; } }
    return { o: 'Find the orrery\'s golden gears: ' + m.libGears.length + ' of 4', wp: { x: best.x, z: best.z, label: 'Gear ' + best.name } };
  }
  return null;
};

/* ---------- the tunnel: going in and out ---------- */
BT.Game.prototype.enterTunnel = function (from) {
  const G = this, P = G.player, T = G.tunnel, E = G.E, m = G.save.missions;
  if ((m.liberty || 0) === 2) m.liberty = 3;
  BT.ui.fade(() => {
    G.inside = 'tunnel'; G.E.quietUntil = G.E.time + 6; G.W.group.visible = false; G.W.sky.visible = false; T.g.visible = true;
    for (const c of G.allCars()) c.mesh.root.visible = false;
    for (const p of G.people.list) p.rig.root.visible = false;
    for (const id in G.people.friends) G.people.friends[id].rig.root.visible = false;
    for (const h of G.honey) h.g.visible = false;
    G.lib.clear = E.renderer.getClearColor(new THREE.Color()).getHex(); E.renderer.setClearColor(0x140e0a);
    const p = from === 'harbor' ? T.exit : T.start;
    P.x = T.x + p.x; P.z = T.z + p.z + 1.2; P.y = 0; P.vy = 0; P.ry = Math.PI; G.cam.yaw = Math.PI; G.cam.pitch = 1.32;
    G.E.scene.fog.density = 0; G.audio.sfx('door'); G.clearDest();
    BT.bus.emit('toast', { text: m.libPages.length < 3 ? 'A tunnel! Find the torn pages. Tap where to walk.' : 'Back in the tunnel.' });
    G.updateObjective();
  });
};
BT.Game.prototype.leaveTunnel = function (to) {
  const G = this, P = G.player, T = G.tunnel, E = G.E, L = G.lib;
  BT.ui.fade(() => {
    G.inside = null; G.E.quietUntil = G.E.time + 6; G.W.group.visible = true; G.W.sky.visible = true; T.g.visible = false;
    for (const c of G.allCars()) c.mesh.root.visible = true;
    for (const id in G.people.friends) G.people.friends[id].rig.root.visible = true;
    for (const h of G.honey) h.g.visible = !h.got;
    if (L.clear !== undefined) E.renderer.setClearColor(L.clear);
    const p = to === 'harbor' ? L.harbor : L.hatch;
    P.x = p.x + 1.8; P.z = p.z + 1.2; P.y = G.W.groundAt(P.x, P.z, 3); P.vy = 0; P.ry = 0; G.cam.yaw = 0; G.cam.pitch = 0.3;
    G.E.scene.fog.density = G.E.q.fog; G.audio.sfx('door'); G.clearDest();
    G.updateObjective();
  });
};

/* ---------- the Town Watch: friendly, and they only send you back to the gate ---------- */
BT.Game.prototype.startWatch = function () {
  const G = this, L = G.lib, W = G.W, b = W.blocks.find((q) => q.i === 2 && q.j === 2), cx = W.libertyGreen.cx, cz = W.libertyGreen.cz, hz1 = b.z0 + 17;
  if (!L.watch) {
    const looks = [{ top: 'coat', topColor: '#1d3a6e', topColor2: '#e8e0d0', bottom: 'breeches', bottomColor: '#e8e0d0', hat: 'tricorn', hatColor: '#1e2230', skin: BT.SKIN[1], hair: 'short', hairColor: BT.HAIRC[2] }, { top: 'coat', topColor: '#7a1e2e', topColor2: '#e8e0d0', bottom: 'breeches', bottomColor: '#e8e0d0', hat: 'tricorn', hatColor: '#1e2230', skin: BT.SKIN[4], hair: 'short', hairColor: BT.HAIRC[0] }, { top: 'coat', topColor: '#2d5a3a', topColor2: '#e8e0d0', bottom: 'breeches', bottomColor: '#c8a878', hat: 'tricorn', hatColor: '#1e2230', skin: BT.SKIN[2], hair: 'short', hairColor: BT.HAIRC[5] }];
    const base = BT.charById('b_messenger').look;
    const coneMat = new THREE.MeshBasicMaterial({ color: 0xffd23c, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide });
    L.watch = [[L.lines[0], b.x0 + 3, b.x1 - 3, 1.7, 0], [L.lines[1], b.x1 - 3, b.x0 + 3, 1.5, 0.4], [L.lines[2], b.x0 + 3, b.x1 - 3, 1.9, 0.7]].map(([z, xa, xb, sp, ph], i) => {
      const rig = BT.buildCharacter(Object.assign({}, base, looks[i])); W.group.add(rig.root);
      const cone = new THREE.Mesh(new THREE.CircleGeometry(1, 24, -0.5, 1.0).rotateX(-Math.PI / 2), coneMat); cone.renderOrder = 2; W.group.add(cone);
      return { rig, cone, z, xa, xb, sp, u: ph, dir: 1, wait: 0, ry: 0, x: xa };
    });
  }
  L.watchOn = true; L.ring.visible = false;
  for (const w of L.watch) { w.u = w.u0 === undefined ? (w.u0 = w.u) : w.u0; w.dir = 1; w.wait = 0; w.rig.root.visible = true; w.cone.visible = true; }
  BT.bus.emit('toast', { text: 'Stay out of the lantern light! Hide behind the hedges.', big: true });
  G.updateObjective();
};
BT.Game.prototype.stopWatch = function () {
  const L = this.lib; L.watchOn = false; if (!L.watch) return;
  for (const w of L.watch) { this.W.group.remove(w.rig.root); w.rig.dispose && w.rig.dispose(); this.W.group.remove(w.cone); w.cone.geometry.dispose(); }
  L.watch = null;
};
BT.Game.prototype.caughtByWatch = function () {
  const G = this, L = G.lib, P = G.player; if (L.caught) return; L.caught = true;
  G.audio.sfx('whoa'); BT.bus.emit('toast', { text: '"Halt! Who goes there? Back to the gate, it\'s past curfew!"', big: true });
  BT.ui.fade(() => { P.x = L.watchStart.x; P.z = L.watchStart.z; P.y = G.W.groundAt(P.x, P.z, 3); P.ry = Math.PI; G.cam.yaw = Math.PI; G.clearDest(); for (const w of L.watch) { w.u = w.u0; w.dir = 1; w.wait = 0; } L.caught = false; G.stats.caught = (G.stats.caught || 0) + 1; });
};

/* ---------- the gear puzzle: put the gears in from smallest to biggest ---------- */
BT.Game.prototype.openGears = function () {
  const G = this, ui = BT.ui; ui.open('gears');
  const p = ui.panels.gears; G.E.setPaused(true, 'menu');
  const sizes = [1, 2, 3, 4]; const order = [3, 1, 4, 2]; let next = 1;
  const draw = (msg) => {
    p.innerHTML = '<div class="bt-card"><div class="bt-head"><h2>Fix the orrery</h2></div><div class="bt-body"><p>' + (msg || 'Tap the gears from the smallest to the biggest to fit them into the orrery.') + '</p>' +
      '<div class="bt-row" style="justify-content:center;gap:14px;margin:16px 0">' + order.map((sz) => '<button class="bt-gear' + (sz < next ? ' done' : '') + '" data-a="g' + sz + '" aria-label="Gear size ' + sz + '" style="width:' + (34 + sz * 14) + 'px;height:' + (34 + sz * 14) + 'px">' + (sz < next ? '✓' : '') + '</button>').join('') + '</div>' +
      '<div class="bt-row" style="justify-content:center"><button class="bt-go alt" data-a="later">Later</button></div></div></div>';
    const h = { later: () => ui.close() };
    for (const sz of sizes) h['g' + sz] = () => {
      if (sz < next) return;
      if (sz === next) { next++; G.audio.sfx('click'); if (next > 4) { ui.close(); setTimeout(() => G.libAdvance(7), 60); return; } draw('Click! ' + (5 - next) + ' to go.'); }
      else { G.audio.sfx('bump'); draw(sz > next ? 'That one is too big for this spot. Try a smaller gear.' : 'Try a bigger gear.'); }
    };
    ui.wire(p, h);
  };
  draw();
};

/* ---------- the journal in the pause menu ---------- */
BT.Game.prototype.openJournal = function () {
  const G = this, ui = BT.ui, st = G.save.missions.liberty || 0;
  ui.open('journal'); const p = ui.panels.journal; G.E.setPaused(true, 'menu');
  const rows = BT.LIBERTY.map((c) => {
    const done = st > c.n || st >= 7, cur = st === c.n;
    return '<div class="bt-jrow' + (done ? ' done' : '') + '"><h3>' + c.n + '. ' + (done || cur ? c.title : '???') + (done ? ' ✓' : cur ? ' (now)' : '') + '</h3>' + (done ? '<p class="bt-jreal">' + c.real + '</p><p class="bt-jstory">' + c.story + '</p>' : '') + '</div>';
  }).join('');
  const intro = st ? '' : '<p>Crack Keeper Wren\'s sealed letter first, then ask her about the old oak.</p>';
  p.innerHTML = '<div class="bt-card"><div class="bt-head"><h2>The Liberty Letters</h2></div><div class="bt-body">' + intro + rows + '<div class="bt-row" style="justify-content:center;margin-top:12px"><button class="bt-go" data-a="close">Close</button></div></div></div>';
  ui.wire(p);
};

/* ---------- every frame ---------- */
BT.Game.prototype.updateLiberty = function (dt) {
  const G = this, L = G.lib; if (!L) return;
  const m = G.save.missions, P = G.player, st = m.liberty || 0, W = G.W;
  L.t += dt;
  // the orrery spins once it's fixed
  if (st >= 7) { for (const p of L.planets) p.arm.rotation.y += dt * p.sp; L.orrSpin.rotation.z = 0; }
  if (G.inside === 'tunnel') {
    const T = G.tunnel;
    for (const pg of T.pages) {
      if (!pg.m.visible) continue;
      pg.m.rotation.y += dt * 1.5; pg.m.position.y = 1.2 + Math.sin(L.t * 2 + pg.x) * 0.12;
      if (dist2(P.x, P.z, T.x + pg.x, T.z + pg.z) < 2.6) {
        pg.m.visible = false; if (!m.libPages.includes(pg.id)) m.libPages.push(pg.id); G.audio.sfx('collect');
        BT.bus.emit('toast', { text: 'A torn page! ' + m.libPages.length + ' of 3' });
        if (m.libPages.length >= 3) G.libAdvance(4); else G.updateObjective();
      }
    }
    T.shaft.material.opacity = 0.18 + Math.sin(L.t * 1.3) * 0.05;
    return;
  }
  if (G.inside) return;
  const px = P.car ? P.car.x : P.x, pz = P.car ? P.car.z : P.z;
  // lanterns: light them in order, on foot or in a car
  if (st === 4) {
    const ln = L.lanterns[m.libLanterns];
    if (ln && dist2(px, pz, ln.x, ln.z) < (P.car ? 36 : 16)) {
      m.libLanterns++; ln.glass.material.emissiveIntensity = 2.2; G.audio.sfx('ding');
      BT.bus.emit('toast', { text: 'Lantern lit at ' + ln.name + '! ' + m.libLanterns + ' of 3', big: true });
      if (m.libLanterns >= 3) G.libAdvance(5); else { G.updateObjective(); G.saveNow(); }
    }
    const nx = L.lanterns[m.libLanterns]; if (nx) nx.glass.material.emissiveIntensity = 0.5 + Math.sin(L.t * 4) * 0.4;
  }
  // the Town Watch
  L.ring.visible = st === 5 && !L.watchOn;
  if (L.ring.visible) { const k = 1 + Math.sin(L.t * 4) * 0.08; L.ring.scale.set(k, 1, k); }
  if (st === 5 && L.watchOn && L.watch) {
    const Z = L.zone, inZone = !P.car && P.x > Z.x0 - 4 && P.x < Z.x1 + 4 && P.z > Z.z0 - 2 && P.z < Z.z1 + 6;
    const range = G.save.settings.difficulty === 'relaxed' ? 5.5 : 7, half = 0.5;
    for (const w of L.watch) {
      if (w.wait > 0) { w.wait -= dt; w.ry += Math.sin(L.t * 2.2) * dt * 1.4; w.rig.anim(dt, { mode: 'idle' }); }
      else {
        w.u += dt * w.sp * w.dir / Math.abs(w.xb - w.xa);
        if (w.u >= 1) { w.u = 1; w.dir = -1; w.wait = 1.6; } if (w.u <= 0) { w.u = 0; w.dir = 1; w.wait = 1.6; }
        const tgt = (w.xb > w.xa ? 1 : -1) * w.dir > 0 ? Math.PI / 2 : -Math.PI / 2; w.ry = tgt;
        w.rig.anim(dt, { mode: 'walk', speed: w.sp });
      }
      w.x = w.xa + (w.xb - w.xa) * w.u;
      const y = W.groundAt(w.x, w.z, 3);
      w.rig.root.position.set(w.x, y, w.z); w.rig.root.rotation.y = w.ry;
      w.cone.position.set(w.x, y + 0.08, w.z); w.cone.rotation.y = w.ry - Math.PI / 2; w.cone.scale.set(range, 1, range);
      if (inZone && !L.caught) {
        const dx = P.x - w.x, dz = P.z - w.z, d = Math.hypot(dx, dz);
        if (d < range) {
          const a = Math.atan2(dx, dz); let da = a - w.ry; while (da > Math.PI) da -= Math.PI * 2; while (da < -Math.PI) da += Math.PI * 2;
          if (Math.abs(da) < half && W.rayFree(w.x, y + 1.5, w.z, P.x, P.y + 1.0, P.z) >= 0.98) G.caughtByWatch();
        }
      }
    }
    if (!P.car && dist2(P.x, P.z, L.watchGoal.x, L.watchGoal.z) < 9) { G.stopWatch(); G.libAdvance(6); }
  }
  // the gears
  if (st === 6) {
    for (const gr of L.gears) {
      if (!gr.g.visible) continue;
      gr.g.rotation.y += dt * 1.6; gr.g.position.y = gr.y + Math.sin(L.t * 2 + gr.x) * 0.15;
      const py = P.car ? P.car.y : P.y;
      if (dist2(px, pz, gr.x, gr.z) < (P.car ? 12 : 5.3) && Math.abs(py + 1 - gr.y) < 3) {
        gr.g.visible = false; if (!m.libGears.includes(gr.id)) m.libGears.push(gr.id); G.audio.sfx('collect');
        BT.bus.emit('toast', { text: 'A golden gear ' + gr.name + '! ' + m.libGears.length + ' of 4', big: true });
        G.updateObjective(); G.saveNow();
      }
    }
  }
};
