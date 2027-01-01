/* ===== BONNTOWN realistic people =====
   Each of the 40 starting characters is a rigged, lifelike 12-year-old built with ara3d (MIT) from
   CC0 MakeHuman bodies, faces, hair and clothes, with motion-capture animations from the CMU Graphics
   Lab Motion Capture Database. Files: assets/kids/<id>.glb, one shared assets/kids/anims.glb.
   Characters load on demand. Until a file arrives, or if it can't load, the older figures stand in. */
BT.ARA = { ready: false, anims: null, cache: {}, wait: {}, failed: {} };
BT.araBase = () => (window.BT_ASSET_BASE || (BT.app && BT.app.opts && BT.app.opts.assetBase) || '') + 'assets/kids/';
BT.araLoader = function () {
  if (BT._araLoader) return BT._araLoader;
  const V = BT._GLTF || (BT._GLTF = BT.vendorGLTF(THREE)); const l = new V.GLTFLoader();
  if (BT.MeshoptDecoder) l.setMeshoptDecoder(BT.MeshoptDecoder);
  return (BT._araLoader = l);
};
/* clip names in the shared file, by the game's own names */
BT.ARA_CLIPS = { idle: 'Idle', walk: 'Walk', run: 'Run', jump: 'Jump', sit: 'Sit idle (chair)', wave: 'Wave', dance: 'Dance (groove)', swim: 'Swim forward (front crawl)', tread: 'Tread water', cheer: 'Cheer', talk: 'Talk with gestures', photo: 'Take a picture', clap: 'Clap', crouch: 'Crouch idle', pick: 'Pick up (ground)', look: 'Look around', thumbs: 'Thumbs up', press: 'Use / press', point: 'Point', laugh: 'Laugh' };
BT.araInit = function () {
  const A = BT.ARA;
  return BT.araLoader().loadAsync(BT.araBase() + 'anims.glb').then((g) => {
    A.clips = {}; for (const c of g.animations) A.clips[c.name] = c;
    let hips = null; g.scene.traverse((o) => { if (o.isBone && o.name === 'Hips') hips = o; });
    A.srcHipY = hips ? hips.position.y : 1; A.ready = true; return A;
  }).catch((e) => { BT.logError('realistic people (using the older figures instead)', e); A.ready = false; return A; });
};
/* starts loading a character's file; resolves with its glTF or null */
BT.araLoad = function (id) {
  const A = BT.ARA;
  if (!id || !A.ready || A.failed[id]) return Promise.resolve(null);
  if (A.cache[id]) return Promise.resolve(A.cache[id]);
  if (A.wait[id]) return A.wait[id];
  return (A.wait[id] = BT.araLoader().loadAsync(BT.araBase() + id + '.glb').then((g) => {
    g.scene.updateMatrixWorld(true);
    let hips = null; g.scene.traverse((o) => { if (o.isBone && o.name === 'Hips') hips = o; if (o.isMesh) { o.castShadow = true; o.receiveShadow = false; o.frustumCulled = false; } });
    const box = new THREE.Box3().setFromObject(g.scene, true); g.height = box.max.y - box.min.y;
    // the shared clips moved to this character's size: only the hips move, so only they are scaled
    const k = hips ? hips.position.y / A.srcHipY : 1; g.clips = {};
    for (const key in BT.ARA_CLIPS) {
      const src = A.clips[BT.ARA_CLIPS[key]]; if (!src) continue;
      const c = src.clone(); for (const t of c.tracks) if (/position$/.test(t.name)) { const v = t.values; for (let i = 0; i < v.length; i++) v[i] *= k; }
      g.clips[key] = c;
    }
    A.cache[id] = g; delete A.wait[id]; BT.bus.emit('araLoaded', id); return g;
  }).catch((e) => { A.failed[id] = true; delete A.wait[id]; BT.logError('character ' + id, e); return null; }));
};
BT.TOWN_IDS = ['t_chef', 't_tourist', 't_business', 't_elder', 't_dad', 't_photog', 't_jogger', 't_gardener'];
BT.FRIEND_IDS = ['f_marigold', 'f_theo', 'f_wren'];
BT.araHas = (look) => !!(look && look.model && BT.ARA.cache[look.model]);

/* what each material of a character is, from its name */
BT.araPart = function (n) {
  if (/^Skin$/.test(n)) return 'skin';
  if (/^(Hair|Braids)$/.test(n)) return 'hair';
  if (/^(Skin details|Eyes|Eyebrows|Eyelashes)$/.test(n)) return 'face';
  if (/hard hat|cowboy hat|^cap|^hat$|^hat band|^beret|hat sheriff/i.test(n)) return 'hat';
  if (/sneaker|loafer|oxford|horsebit|boot shafts|^shoes$/i.test(n)) return 'shoes';
  if (/pants|shorts|jeans|trousers|pencil skirt/i.test(n)) return 'bottom';
  if (/panels|piping|tee rib|collar facing|epaulettes|underarm|buttons|source collar|sleeve hems|lace sleeves|shirt backing/i.test(n)) return 'top2';
  if (/tee|shirt|blouse|tunic|peplum|scrub top|^outfit$|overcoat|suit jacket|racing jacket|fatigue|uniform/i.test(n)) return 'top';
  return 'acc';
};
/* recolour a clothing texture to a new colour, keeping its folds and print as shading */
BT.araTint = function (mat, hex) {
  const c = mat.clone(); c.userData = Object.assign({}, mat.userData, { own: true, tint: hex });
  const col = new THREE.Color(hex);
  if (!c.map) { c.color.copy(col); return c; }
  c.color.set(0xffffff);
  c.onBeforeCompile = (sh) => {
    sh.uniforms.uTint = { value: col };
    sh.fragmentShader = 'uniform vec3 uTint;\n' + sh.fragmentShader.replace('#include <map_fragment>',
      '#ifdef USE_MAP\n  vec4 sampledDiffuseColor = texture2D( map, vMapUv );\n  float btLum = dot( sampledDiffuseColor.rgb, vec3( 0.299, 0.587, 0.114 ) );\n  diffuseColor *= vec4( uTint * clamp( 0.35 + btLum * 1.5, 0.0, 1.35 ), sampledDiffuseColor.a );\n#endif');
  };
  c.customProgramCacheKey = () => 'btTint';
  return c;
};

/* the rig: same shape as the other people rigs, so the rest of the game needs no changes */
BT.buildAra = function (look, opts) {
  opts = opts || {};
  const g = BT.ARA.cache[look.model], V = BT._GLTF;
  const def = BT.CHARS.find((c) => c.id === look.model);
  const base = def ? def.look : {};
  const model = V.SkeletonUtils.clone(g.scene);
  const bones = {}; model.traverse((o) => { if (o.isBone) bones[o.name] = o; });
  // colours the player changed, and extras they took off
  const changed = (k) => def && look[k] && base[k] && String(look[k]).toLowerCase() !== String(base[k]).toLowerCase();
  const hatChanged = def && (look.hat || 'none') !== (base.hat || 'none');
  const accOff = def && look.acc === 'none' && base.acc !== 'none';
  const own = [];
  model.traverse((o) => {
    if (!o.isMesh) return;
    const list = Array.isArray(o.material) ? o.material : [o.material];
    const next = list.map((m) => {
      const part = BT.araPart(m.name || '');
      if ((part === 'hat' && hatChanged) || (part === 'acc' && accOff)) { const c = m.clone(); c.visible = false; own.push(c); return c; }
      const key = { skin: 'skin', hair: 'hairColor', top: 'topColor', top2: 'topColor2', bottom: 'bottomColor', shoes: 'shoes' }[part];
      if (key && changed(key)) { const c = BT.araTint(m, look[key]); own.push(c); return c; }
      return m;
    });
    o.material = Array.isArray(o.material) ? next : next[0];
    o.castShadow = !opts.lod; o.frustumCulled = false; // townspeople use their soft blob shadow only, which keeps phones fast
  });
  // a little taller than real 12-year-olds, so they read well next to the cars and doors
  const body = def ? (def.g === 'g' ? 'f' : 'm') : 'f';
  const k = (g.height < 1.5 ? 1.12 : 1) * (look.scale || 1), h = g.height * k;
  const root = new THREE.Group(); root.name = 'character';
  model.scale.multiplyScalar(k); root.add(model); root.updateMatrixWorld(true);
  const rig = { root, look, model, bones, human: true, ara: true, body };
  // a hat from the wardrobe sits on the head, measured from the head joints
  const head = bones.Head, top = bones.HeadTop_End;
  let baked = false; model.traverse((o) => { if (o.isMesh) for (const m of (Array.isArray(o.material) ? o.material : [o.material])) if (BT.araPart(m.name || '') === 'hat') baked = true; });
  const wantHat = def && look.hat && look.hat !== 'none' && (hatChanged || !baked);
  const wantGlasses = def && (look.acc === 'glasses' || look.acc === 'shades');
  if (head && (wantHat || wantGlasses)) {
    const lk = Object.assign({}, look, { hat: wantHat ? look.hat : 'none' });
    const geo = BT.buildHatParts(lk);
    if (geo) {
      // the hat parts are drawn for a head ball of radius 0.2 centred 0.2 up, with the eyes on its front at 0.215
      const hp = head.getWorldPosition(new THREE.Vector3()), tp = top ? top.getWorldPosition(new THREE.Vector3()) : hp.clone().add(new THREE.Vector3(0, 0.13 * k, 0));
      const ep = new THREE.Vector3(); const eyes = [bones.LeftEye, bones.RightEye].filter(Boolean);
      if (eyes.length) { for (const e of eyes) ep.add(e.getWorldPosition(new THREE.Vector3())); ep.multiplyScalar(1 / eyes.length); } else ep.set(hp.x, hp.y + 0.04 * k, hp.z + 0.07 * k);
      const r = Math.max(0.06, (tp.y - ep.y) * 1.08), sc = r / 0.2, cy = ep.y - 0.015 * sc, cz = ep.z - 0.2 * sc + 0.004;
      const hat = new THREE.Mesh(geo, BT.mats.vc); hat.name = 'hat'; hat.castShadow = true;
      hat.scale.setScalar(sc); hat.position.set(hp.x, cy - 0.2 * sc, cz);
      root.add(hat); root.updateMatrixWorld(true); head.attach(hat); rig.hat = hat; rig.hatInfo = { r, top: cy + r, c: [hp.x, cy, cz] };
    }
  }
  rig.handL = bones.LeftHand || null; rig.handR = bones.RightHand || null;
  rig.armL = new THREE.Object3D(); rig.armR = new THREE.Object3D();
  // animation
  const mixer = new THREE.AnimationMixer(model); rig.mixer = mixer;
  const acts = {}; for (const key in g.clips) acts[key] = mixer.clipAction(g.clips[key]);
  for (const key of ['jump', 'pick', 'press', 'point', 'thumbs']) if (acts[key]) { acts[key].setLoop(THREE.LoopOnce); acts[key].clampWhenFinished = true; }
  rig.acts = acts; rig.names = {}; for (const key in acts) rig.names[key] = key; rig.cur = null;
  const play = (key, ts) => { const a = acts[key] || acts.idle; if (!a) return; if (rig.cur !== a) { a.reset().setEffectiveWeight(1).fadeIn(0.2).play(); if (rig.cur) rig.cur.fadeOut(0.2); rig.cur = a; } a.timeScale = ts || 1; };
  rig.play = play;
  rig.state = { wave: 0, phase: Math.random() * 10 };
  const v = new THREE.Vector3();
  rig.anim = (dt, s) => {
    const st = rig.state, mode = s.mode || 'idle', sp = s.speed || 0;
    if (st.wave > 0) { st.wave -= dt; play('wave', 1); }
    else if (st.emote && st.emoteT > 0) { st.emoteT -= dt; play(st.emote, 1); if (st.emoteT <= 0) st.emote = null; }
    else if (mode === 'walk') play('walk', clamp(sp / 1.5, 0.7, 1.7));
    else if (mode === 'run') play('run', clamp(sp / 5.5, 0.8, 1.4));
    else if (mode === 'jump' || mode === 'fall') play('jump', 1);
    else if (mode === 'swim') play(sp > 0.5 ? 'swim' : 'tread', 1);
    else if (mode === 'sit') play('sit', 1);
    else if (mode === 'dance') play('dance', 1);
    else if (mode !== 'idle' && acts[mode]) play(mode, 1); // a character's own move: talking, taking photos, looking around
    else play('idle', 1);
    mixer.update(dt || 0);
    model.position.y = 0; model.rotation.x = 0;
    if (mode === 'swim') { // float at the surface: the head just out when treading water, the back at the surface when swimming
      const wy = BT.WORLD.WATER_Y; root.updateMatrixWorld(true);
      const ry = root.getWorldPosition(v).y; const bn = sp > 0.5 ? bones.Hips : bones.Head;
      if (bn) { bn.getWorldPosition(v); const want = sp > 0.5 ? wy - 0.02 : wy + 0.16; model.position.y = (want - v.y) / Math.max(0.01, root.scale.y); }
    }
    const hips = bones.Hips;
    if (mode === 'sit' && hips) { // the hips rest on the seat
      root.updateMatrixWorld(true); hips.getWorldPosition(v); root.worldToLocal(v); model.position.y = -(v.y - 0.2);
    }
    if (mode === 'sit' && st.floorY !== undefined) { // in a car: the feet stay above the floor
      const ft = [bones.LeftFoot, bones.RightFoot].filter(Boolean), sh = [bones.LeftLeg, bones.RightLeg].filter(Boolean);
      const low = () => { root.updateMatrixWorld(true); let m = 1e9; for (const f of ft) { f.getWorldPosition(v); root.worldToLocal(v); m = Math.min(m, v.y); } return m; };
      const fl = st.floorY + 0.09; let y = low();
      if (ft.length && y < fl) {
        if (rig.shinDir === undefined) { for (const b of sh) b.rotateX(0.6); const y2 = low(); for (const b of sh) b.rotateX(-0.6); rig.shinDir = y2 > y ? 1 : -1; }
        for (const b of sh) b.rotateX(rig.shinDir * 0.6);
        y = low(); if (y < fl) model.position.y += fl - y;
      }
    }
  };
  rig.emote = (key, secs) => { if (!acts[key]) return; rig.state.emote = key; rig.state.emoteT = secs || (g.clips[key].duration / 1); };
  rig.setExpr = () => {};
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8), BT.mats.blob); blob.rotation.x = -Math.PI / 2; blob.position.y = 0.02; blob.renderOrder = 1; root.add(blob); rig.blob = blob;
  rig.dispose = () => { mixer.stopAllAction(); mixer.uncacheRoot(model); for (const c of own) c.dispose(); if (rig.hat) rig.hat.geometry.dispose(); blob.geometry.dispose(); };
  rig.anim(0, { mode: 'idle' });
  return rig;
};
