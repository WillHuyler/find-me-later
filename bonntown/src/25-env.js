/* ===== BONNTOWN realistic lighting: image-based lighting from real CC0 skies =====
   The sky photos are Poly Haven HDRIs (CC0), packed by the @pmndrs/assets npm package (CC0)
   as small base64 modules, which load from the same CDN as Three.js. They light every
   surface and give cars, glass and water real reflections. If they can't load, Bonntown
   builds an environment from its own painted sky instead, so nothing breaks. */

BT.HDRI_URL = (name) => 'https://cdn.jsdelivr.net/npm/@pmndrs/assets@1.7.0/hdri/' + name + '.exr.js';

BT.decodeDataURL = function (url) {
  const b64 = url.slice(url.indexOf(',') + 1);
  const bin = atob(b64), n = bin.length, out = new Uint8Array(n);
  for (let i = 0; i < n; i++) out[i] = bin.charCodeAt(i);
  return out.buffer;
};

BT.loadHDRI = function (name) {
  return import(BT.HDRI_URL(name)).then((m) => {
    const EXR = BT._EXR || (BT._EXR = BT.vendorEXR(THREE));
    const loader = new EXR(); loader.setDataType(THREE.HalfFloatType);
    const d = loader.parse(BT.decodeDataURL(m.default));
    const tex = new THREE.DataTexture(d.data, d.width, d.height, d.format, d.type);
    tex.colorSpace = d.colorSpace || THREE.LinearSRGBColorSpace;
    if (d.flipY !== undefined) tex.flipY = d.flipY;
    tex.minFilter = THREE.LinearFilter; tex.magFilter = THREE.LinearFilter; tex.generateMipmaps = false;
    tex.mapping = THREE.EquirectangularReflectionMapping;
    tex.needsUpdate = true;
    return tex;
  });
};

/* Environment maps for day and night. Returns a promise that always resolves. */
BT.setupEnvironment = function (engine, world) {
  const E = engine, pm = new THREE.PMREMGenerator(E.renderer);
  BT.env = { day: null, night: null, source: 'none' };
  const fromSky = () => {
    // fallback: render the painted sky dome into an environment map
    const sc = new THREE.Scene();
    const sky = world.sky.clone(); sky.scale.setScalar(50); sky.material = world.sky.material; sc.add(sky);
    const ground = new THREE.Mesh(new THREE.CircleGeometry(40, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x8a8678 })); ground.position.y = -2; sc.add(ground);
    const rt = pm.fromScene(sc, 0.03);
    ground.geometry.dispose(); ground.material.dispose();
    return rt.texture;
  };
  const toPM = (tex) => { const rt = pm.fromEquirectangular(tex); tex.dispose(); return rt.texture; };
  return BT.loadHDRI('city')
    .then((t) => { BT.env.day = toPM(t); BT.env.source = 'hdri'; return BT.loadHDRI('night').then((n) => { BT.env.night = toPM(n); }).catch(() => {}); })
    .catch((err) => { BT.logError('hdri (using painted sky instead)', err); BT.env.day = fromSky(); BT.env.source = 'sky'; })
    .then(() => { pm.dispose(); E.scene.environment = BT.env.day; BT.envMats = null; return BT.env; });
};

/* dim reflections at night, swap to the night sky after dark */
BT.updateEnvironment = function (scene, nightAmt, rain) {
  if (!BT.env || !BT.env.day) return;
  const want = nightAmt > 0.6 && BT.env.night ? BT.env.night : BT.env.day;
  if (scene.environment !== want) scene.environment = want;
  const k = (want === BT.env.night ? 0.9 : 1 - nightAmt * 0.7) * (1 - rain * 0.3);
  if (!BT.envMats || BT._envFrame++ % 300 === 0) { BT.envMats = []; scene.traverse((o) => { if (o.material) for (const m of Array.isArray(o.material) ? o.material : [o.material]) if (m.isMeshStandardMaterial && BT.envMats.indexOf(m) < 0) BT.envMats.push(m); }); }
  for (const m of BT.envMats) { const base = m.userData.envBase !== undefined ? m.userData.envBase : (m.metalness > 0.3 ? 1 : 0.4); m.envMapIntensity = base * k; }
};
BT._envFrame = 0;

/* rounded box: a box whose edges are rounded with radius r (used for car bodies) */
BT.roundBox = function (w, h, d, r, seg) {
  seg = seg || 3; r = Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001);
  const g = new THREE.BoxGeometry(w, h, d, seg * 2, seg * 2, seg * 2);
  const p = g.attributes.position, v = new THREE.Vector3(), c = new THREE.Vector3();
  const hx = w / 2 - r, hy = h / 2 - r, hz = d / 2 - r;
  const nrm = g.attributes.normal;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    c.set(clamp(v.x, -hx, hx), clamp(v.y, -hy, hy), clamp(v.z, -hz, hz));
    v.sub(c); const l = v.length();
    if (l > 1e-6) { v.multiplyScalar(1 / l); nrm.setXYZ(i, v.x, v.y, v.z); v.multiplyScalar(r); }
    v.add(c); p.setXYZ(i, v.x, v.y, v.z);
  }
  return g;
};
