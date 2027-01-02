/* ===== BONNTOWN people: artist-made, animated characters =====
   The people are Quaternius's CC0 low-poly humans (via the CC0 @netforge/asset-library-files
   package), unpacked to plain GLB files in assets/people/. Three of them share one skeleton,
   so heads and outfits can be mixed: a woman's head (hood taken off) with a modern or a
   1776-style outfit, or a man's. Colours come from each character's look. If the files can't
   load, Bonntown uses its own code-built figures instead, so the game still runs. */
BT.PEOPLE_FILES = ['adventurer', 'hooded_adventurer', 'worker'];
BT.peopleBase = () => (window.BT_ASSET_BASE || (BT.app && BT.app.opts && BT.app.opts.assetBase) || '') + 'assets/people/';
BT.loadPeople = function () {
  const V = BT._GLTF || (BT._GLTF = BT.vendorGLTF(THREE)); const loader = new V.GLTFLoader();
  const P = BT.people = { ready: false, t: {} };
  return Promise.all(BT.PEOPLE_FILES.map((n) => loader.loadAsync(BT.peopleBase() + n + '.glb').then((g) => { P.t[n] = g; })))
    .then(() => {
      for (const n in P.t) { const g = P.t[n]; g.scene.updateMatrixWorld(true); g.clips = {}; for (const a of g.animations) g.clips[a.name] = a; const box = new THREE.Box3().setFromObject(g.scene, true); g.height = box.max.y - box.min.y; }
      P.ready = true; return P;
    })
    .catch((e) => { BT.logError('people (using the code-built figures instead)', e); P.ready = false; return P; });
};
/* skinned meshes of a template whose names start with a prefix */
BT.peopleParts = function (g, prefix) { const out = []; g.scene.traverse((o) => { if (o.isSkinnedMesh && o.name.startsWith(prefix)) out.push(o); }); return out; };
BT.HISTORIC_TOPS = ['coat', 'vest', 'dress', 'labcoat'];
BT.buildHuman = function (look, opts) {
  opts = opts || {};
  const P = BT.people, V = BT._GLTF;
  const body = look.body || (/long|ponytail|pigtails|braid|bun|bob|wavy/.test(look.hair) ? 'f' : 'm');
  const historic = BT.HISTORIC_TOPS.includes(look.top);
  const useWorker = body === 'm' && !historic;
  const T = useWorker ? P.t.worker : P.t.adventurer;
  const model = V.SkeletonUtils.clone(T.scene);
  model.updateMatrixWorld(true);
  // gather the skeleton's bones by name
  const bones = {}; model.traverse((o) => { if (o.isBone) bones[o.name] = o; });
  const bn = (n) => bones[n] || bones[n.replace(/\./g, '')]; // the glTF loader drops the dots from names like Foot.L
  const meshes = []; model.traverse((o) => { if (o.isSkinnedMesh) meshes.push(o); });
  // swap parts for women and for 1776-style outfits
  if (!useWorker) {
    const swap = (prefix, srcPrefix, src) => {
      for (const m of meshes.filter((m) => m.name.startsWith(prefix))) { m.parent.remove(m); meshes.splice(meshes.indexOf(m), 1); }
      for (const sm of BT.peopleParts(src, srcPrefix)) {
        const skel = new THREE.Skeleton(sm.skeleton.bones.map((b) => bones[b.name]), sm.skeleton.boneInverses);
        const m = new THREE.SkinnedMesh(sm.geometry, sm.material); m.name = sm.name; m.position.copy(sm.position); m.quaternion.copy(sm.quaternion); m.scale.copy(sm.scale);
        const parent = bones[sm.parent && sm.parent.name] || (meshes[0] ? meshes[0].parent : model); parent.add(m); m.updateMatrixWorld(true);
        m.bind(skel, sm.bindMatrix); meshes.push(m);
      }
    };
    const H = P.t.hooded_adventurer;
    if (body === 'f') swap('Adventurer_Head', 'Medieval_Head', H);
    if (historic && body === 'f') { swap('Adventurer_Body', 'Medieval_Body', H); swap('Adventurer_Legs', 'Medieval_Legs', H); swap('Adventurer_Feet', 'Medieval_Feet', H); }
  }
  // colours from the look: each material is copied for this character
  const dark = (c, k) => '#' + new THREE.Color(c).multiplyScalar(k).getHexString();
  const tint = {
    Skin: look.skin, Hair: look.hairColor, White: look.hairColor, Eyebrows: dark(look.hairColor, 0.7),
    Green: look.topColor, LightGreen: look.topColor2 || dark(look.topColor, 1.2), Shirt: look.topColor,
    LightBrown: look.topColor, Black: look.topColor2 || dark(look.topColor, 0.5), Gold: '#d4af37',
    Brown2: look.bottomColor, Brown: dark(look.bottomColor, 0.8), Pants: look.bottomColor, Grey: look.shoes, Socks: '#f4f0e6'
  };
  const own = [];
  for (const m of meshes) {
    const list = Array.isArray(m.material) ? m.material : [m.material];
    const isHead = /Head/.test(m.name), isFeet = /Feet/.test(m.name), isLegs = /Legs/.test(m.name), isMedBody = /Medieval_Body/.test(m.name);
    const next = list.map((mat) => {
      const n = mat.name; const c = mat.clone(); c.userData = Object.assign({}, mat.userData, { own: true }); own.push(c);
      if (isHead && body === 'f' && n === 'DarkBrown') { c.visible = false; return c; } // take the hood off
      if (isMedBody && n === 'Metal') { c.visible = false; return c; } // no armour shoulder pads
      let col = null;
      if (isFeet) col = n === 'Black' || n === 'DarkBrown' || n === 'Grey' ? look.shoes : n === 'LightBrown' ? dark(look.shoes, 1.25) : null;
      else if (isLegs) col = n === 'Black' || n === 'Brown2' ? look.bottomColor : n === 'Brown' ? dark(look.bottomColor, 0.75) : null;
      else if (isMedBody) col = n === 'LightBrown' ? look.topColor : n === 'DarkBrown' ? dark(look.topColor, 0.6) : n === 'Black' ? (look.topColor2 || '#f4f0e6') : n === 'Metal' ? look.topColor2 || look.topColor : n === 'Skin' ? look.skin : null;
      else if (isHead) col = n === 'Skin' ? look.skin : n === 'Hair' || n === 'White' ? look.hairColor : n === 'Eyebrows' ? dark(look.hairColor, 0.7) : null; // eyes and brows keep their colours
      else col = tint[n] || null;
      if (col) c.color.set(col);
      if (c.metalness !== undefined && n !== 'Gold' && n !== 'Metal') { c.metalness = 0; c.roughness = Math.max(c.roughness || 0.7, 0.75); }
      c.flatShading = false; c.needsUpdate = true;
      return c;
    });
    m.material = Array.isArray(m.material) ? next : next[0];
    m.castShadow = true; m.receiveShadow = false; m.frustumCulled = false;
    // smoother shading than the faceted original
    if (!m.geometry.userData.smoothed) { const g = m.geometry; if (g.attributes.normal && !g.index) { /* leave non-indexed as is */ } else if (g.index) { g.computeVertexNormals(); } g.userData.smoothed = true; }
  }
  // merge every part into one skinned mesh with vertex colours, so each person is one draw call
  const merged = BT.mergePeopleParts(model, meshes);
  // size: about 1.62 m for girls and 1.72 m for boys
  const h = (body === 'f' ? 1.62 : 1.72) * (look.scale || 1), k = h / T.height;
  const root = new THREE.Group(); root.name = 'character';
  model.scale.multiplyScalar(k); root.add(model); root.updateMatrixWorld(true);
  const one = merged.build(root); // positions in metres, bound to this character's bones
  const rig = { root, look, model, bones, human: true, body };
  // hats sit on the head bone
  const headBone = bones.Head;
  if (headBone && look.hat && look.hat !== 'none' || headBone && (look.acc === 'glasses' || look.acc === 'shades')) {
    const geo = BT.buildHatParts(look);
    if (geo) {
      // place by the head bone: the head centre is about 0.1 m above it and about 0.11 m wide each side, hair included
      const hp = headBone.getWorldPosition(new THREE.Vector3()), u = h / 1.7;
      const r = 0.112 * u * (useWorker ? 1.0 : 1.05), cy = hp.y + 0.105 * u, top = cy + r, c = { x: hp.x, y: cy, z: hp.z + 0.012 * u };
      const hat = new THREE.Mesh(geo, BT.mats.vc); hat.name = 'hat'; hat.castShadow = true;
      hat.scale.setScalar(r / 0.2); hat.position.set(c.x, cy - 0.2 * (r / 0.2), c.z);
      root.add(hat); root.updateMatrixWorld(true); headBone.attach(hat); rig.hat = hat; rig.hatInfo = { r, top, c: [c.x, c.y, c.z] };
    }
  }
  // hands for carried things
  rig.handL = bn('Wrist.L') || bn('Palm.L') || bn('LowerArm.L'); rig.handR = bn('Wrist.R') || bn('Palm.R') || bn('LowerArm.R');
  rig.armL = new THREE.Object3D(); rig.armR = new THREE.Object3D(); // the cartoon rig's arm pose hooks, unused here
  // animation
  const mixer = new THREE.AnimationMixer(model); rig.mixer = mixer;
  const names = useWorker ? { idle: 'Man_Idle', walk: 'Man_Walk', run: 'Man_Run', jump: 'Man_Jump', sit: 'Man_Sitting', wave: 'Man_Clapping', dance: 'Man_Clapping' } : { idle: 'Idle', walk: 'Walk', run: 'Run', jump: 'Run', sit: 'Idle', wave: 'Wave', dance: 'Wave' };
  const acts = {}; for (const k2 in names) { const clip = T.clips[names[k2]]; if (clip && !acts[names[k2]]) acts[names[k2]] = mixer.clipAction(clip); }
  rig.acts = acts; rig.names = names; rig.cur = null;
  const play = (key, ts) => { const a = acts[names[key]]; if (!a) return; if (rig.cur !== a) { a.reset().setEffectiveWeight(1).fadeIn(0.18).play(); if (rig.cur) rig.cur.fadeOut(0.18); rig.cur = a; } a.timeScale = ts || 1; };
  rig.state = { wave: 0, phase: Math.random() * 10 };
  rig.anim = (dt, s) => {
    const st = rig.state, mode = s.mode || 'idle', sp = s.speed || 0;
    if (st.wave > 0) { st.wave -= dt; play('wave', 1); }
    else if (mode === 'walk') play('walk', clamp(sp / 1.7, 0.7, 1.8));
    else if (mode === 'run') play('run', clamp(sp / 6, 0.8, 1.4));
    else if (mode === 'jump' || mode === 'fall') play('jump', useWorker ? 1 : 0.4);
    else if (mode === 'swim') play('run', 0.6);
    else if (mode === 'sit') play('sit', 1);
    else if (mode === 'dance') play('dance', 1.2);
    else play('idle', 1);
    mixer.update(dt || 0);
    model.rotation.x = mode === 'swim' ? 1.2 : 0; model.position.y = mode === 'swim' ? 0.25 : 0;
    if (mode === 'sit' && !useWorker) { // bend the knees and hips for a seat
      for (const sd of ['L', 'R']) { const ul = bn('UpperLeg.' + sd), ll = bn('LowerLeg.' + sd); if (ul) ul.rotateX(-1.45); if (ll) ll.rotateX(1.5); }
    }
    if (mode === 'sit') { // lower the body so the hips rest on the seat
      const hip = bones.Hips || bones.Pelvis || bones.Hip || bones.Root;
      if (hip) { root.updateMatrixWorld(true); const v = hip.getWorldPosition(rig._v || (rig._v = new THREE.Vector3())); root.worldToLocal(v); model.position.y = -(v.y - 0.1); }
    }
    if (mode === 'sit' && st.floorY !== undefined) { // in a car: the feet must stay above the floor
      const ft = [bn('Foot.L'), bn('Foot.R')].filter(Boolean), sh = [bn('LowerLeg.L'), bn('LowerLeg.R')].filter(Boolean), v = rig._v || (rig._v = new THREE.Vector3());
      const low = () => { root.updateMatrixWorld(true); let m = 1e9; for (const f of ft) { f.getWorldPosition(v); root.worldToLocal(v); m = Math.min(m, v.y); } return m; };
      const fl = st.floorY + 0.09; let y = low();
      if (ft.length && y < fl) {
        if (rig.shinDir === undefined) { for (const b of sh) b.rotateX(0.7); const y2 = low(); for (const b of sh) b.rotateX(-0.7); rig.shinDir = y2 > y ? 1 : -1; }
        for (const b of sh) b.rotateX(rig.shinDir * 0.7); // swing the shins forward toward the pedals
        y = low(); if (y < fl) model.position.y += fl - y;
      }
    }
  };
  rig.setExpr = () => {};
  // soft contact shadow
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8), BT.mats.blob); blob.rotation.x = -Math.PI / 2; blob.position.y = 0.02; blob.renderOrder = 1; root.add(blob); rig.blob = blob;
  rig.dispose = () => { mixer.stopAllAction(); mixer.uncacheRoot(model); for (const c of own) c.dispose(); one.geometry.dispose(); one.skeleton.dispose(); if (rig.hat) rig.hat.geometry.dispose(); blob.geometry.dispose(); };
  rig.anim(0, { mode: 'idle' });
  return rig;
};

/* Bakes a character's tinted parts into one skinned mesh with vertex colours. Call build(root) once the
   model sits at its final size in the rest pose: positions are taken in world space then. */
BT.peopleMat = null;
BT.mergePeopleParts = function (model, meshes) {
  return { build: (root) => {
    root.updateMatrixWorld(true);
    const bones = []; model.traverse((o) => { if (o.isBone) bones.push(o); }); const bi = new Map(bones.map((b, i) => [b, i]));
    let n = 0, ni = 0; const parts = [];
    for (const m of meshes) {
      const g = m.geometry, mats = Array.isArray(m.material) ? m.material : [m.material];
      const groups = g.groups && g.groups.length ? g.groups : [{ start: 0, count: g.index ? g.index.count : g.attributes.position.count, materialIndex: 0 }];
      for (const gr of groups) { const mat = mats[gr.materialIndex]; if (!mat || mat.visible === false) continue; parts.push({ m, g, gr, color: mat.color }); ni += gr.count; }
      n += g.attributes.position.count;
    }
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3).fill(1), sk = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
    const idx = new Uint32Array(ni); const v = new THREE.Vector3(), nm = new THREE.Matrix3(); const base = new Map(); let ov = 0, oi = 0;
    for (const m of meshes) {
      const g = m.geometry, P = g.attributes.position, N = g.attributes.normal, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, c = P.count;
      base.set(m, ov); nm.getNormalMatrix(m.matrixWorld);
      const map = m.skeleton.bones.map((b) => bi.get(b) || 0);
      for (let i = 0; i < c; i++) {
        m.getVertexPosition(i, v).applyMatrix4(m.matrixWorld); pos.set([v.x, v.y, v.z], (ov + i) * 3); // where the vertex really is in the rest pose
        for (let k = 0; k < 4; k++) { sk[(ov + i) * 4 + k] = map[SI.getComponent(i, k)] || 0; sw[(ov + i) * 4 + k] = SW.getComponent(i, k); }
      }
      ov += c;
    }
    for (const p of parts) {
      const o = base.get(p.m), I = p.g.index; const cr = p.color.r, cg = p.color.g, cb = p.color.b;
      for (let j = p.gr.start; j < p.gr.start + p.gr.count; j++) { const vi = (I ? I.getX(j) : j) + o; idx[oi++] = vi; col[vi * 3] = cr; col[vi * 3 + 1] = cg; col[vi * 3 + 2] = cb; }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(sk, 4)); geo.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); geo.setIndex(new THREE.BufferAttribute(idx, 1)); geo.computeVertexNormals();
    const mat = BT.peopleMat || (BT.peopleMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78, metalness: 0 }));
    const one = new THREE.SkinnedMesh(geo, mat); one.name = 'person'; one.castShadow = true; one.frustumCulled = false;
    for (const m of meshes) m.parent && m.parent.remove(m);
    root.add(one); one.updateMatrixWorld(true); one.bind(new THREE.Skeleton(bones));
    return one;
  } };
};
