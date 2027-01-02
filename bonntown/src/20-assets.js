/* ===== BONNTOWN assets: every texture is painted in code at load time, so there are
   no third-party files to license. Geometry batching keeps draw calls low on phones. ===== */

BT.tex = {};
BT.mats = {};

function cnv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function noiseFill(g, w, h, base, amt, rnd, size) {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  const n = (w * h) / ((size || 2) * (size || 2) * 3);
  for (let i = 0; i < n; i++) {
    const v = (rnd() - 0.5) * amt;
    g.fillStyle = v > 0 ? 'rgba(255,255,255,' + v + ')' : 'rgba(0,0,0,' + -v + ')';
    g.fillRect(rnd() * w, rnd() * h, size || 2, size || 2);
  }
}
function mkTex(c, repeat, srgb) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (repeat) t.repeat.set(repeat[0], repeat[1]);
  t.colorSpace = srgb === false ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/* Facade: 4 x 4 window bays per texture; one bay = 4 m wide, 3.5 m tall. */
BT.FACADES = {
  glass: { wall: '#9fb6c8', glass: '#3d6f96', frame: '#dfe8ee', style: 'curtain' },
  coral: { wall: '#f4a38b', glass: '#5a8fb0', frame: '#fff4e6', style: 'punched', awning: '#e0574a' },
  mint: { wall: '#a8dcc6', glass: '#4f86a6', frame: '#ffffff', style: 'punched', awning: '#2e9a7c' },
  butter: { wall: '#f6dc8a', glass: '#4a7fa3', frame: '#ffffff', style: 'punched', awning: '#e8a23a' },
  lavender: { wall: '#c8b8e8', glass: '#4f7aa8', frame: '#fbf8ff', style: 'punched' },
  white: { wall: '#f2efe8', glass: '#4a86b0', frame: '#d6cfc0', style: 'balcony' },
  brick: { wall: '#a95440', glass: '#2f4d66', frame: '#efe6d2', style: 'colonial' },
  teal: { wall: '#4fb4b8', glass: '#2c5f86', frame: '#e8fbfb', style: 'curtain' }
};

BT.makeFacade = function (key, seed) {
  const f = BT.FACADES[key];
  const rnd = BT.RNG(seed || 7);
  const S = 512, B = 128;
  const [c, g] = cnv(S, S);
  const [ce, ge] = cnv(S, S);
  ge.fillStyle = '#000'; ge.fillRect(0, 0, S, S);
  const [cr, gr2] = cnv(S, S); // G = roughness, B = metalness
  gr2.fillStyle = f.style === 'colonial' ? 'rgb(0,235,0)' : 'rgb(0,205,0)'; gr2.fillRect(0, 0, S, S);
  const [chh, gh] = cnv(S, S); // height, for the normal map
  gh.fillStyle = 'rgb(128,128,128)'; gh.fillRect(0, 0, S, S);
  if (f.style === 'colonial') { gh.strokeStyle = 'rgb(105,105,105)'; gh.lineWidth = 1.5; for (let y = 0; y < S; y += 8) { gh.beginPath(); gh.moveTo(0, y); gh.lineTo(S, y); gh.stroke(); for (let x = (y / 8) % 2 ? 0 : 8; x < S; x += 16) { gh.beginPath(); gh.moveTo(x, y); gh.lineTo(x, y + 8); gh.stroke(); } } }
  if (f.style !== 'colonial' && f.style !== 'curtain') { gh.fillStyle = 'rgb(150,150,150)'; for (let y = 0; y < S; y += B) gh.fillRect(0, y + B - 6, S, 4); } // floor bands
  noiseFill(g, S, S, f.wall, 0.08, rnd, 2);
  if (f.style === 'colonial') { // brick courses
    g.strokeStyle = 'rgba(70,30,20,0.35)'; g.lineWidth = 1;
    for (let y = 0; y < S; y += 8) { g.beginPath(); g.moveTo(0, y); g.lineTo(S, y); g.stroke(); for (let x = (y / 8) % 2 ? 0 : 8; x < S; x += 16) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 8); g.stroke(); } }
  }
  for (let by = 0; by < 4; by++) for (let bx = 0; bx < 4; bx++) {
    const x0 = bx * B, y0 = by * B;
    const lit = rnd() < 0.45;
    const warm = rnd() < 0.7 ? '#ffd890' : '#cfe6ff';
    let wx, wy, ww, wh;
    if (f.style === 'curtain') { wx = x0 + 4; wy = y0 + 10; ww = B - 8; wh = B - 22; }
    else if (f.style === 'colonial') { wx = x0 + 38; wy = y0 + 22; ww = 52; wh = 78; }
    else if (f.style === 'balcony') { wx = x0 + 22; wy = y0 + 16; ww = 84; wh = 82; }
    else { wx = x0 + 30; wy = y0 + 20; ww = 68; wh = 76; }
    // frame
    g.fillStyle = f.frame; g.fillRect(wx - 5, wy - 5, ww + 10, wh + 10);
    gr2.fillStyle = 'rgb(0,120,40)'; gr2.fillRect(wx - 5, wy - 5, ww + 10, wh + 10);
    gr2.fillStyle = f.style === 'curtain' ? 'rgb(0,14,170)' : 'rgb(0,22,130)'; gr2.fillRect(wx, wy, ww, wh);
    gh.fillStyle = 'rgb(190,190,190)'; gh.fillRect(wx - 5, wy - 5, ww + 10, wh + 10);
    gh.fillStyle = 'rgb(55,55,55)'; gh.fillRect(wx, wy, ww, wh);
    gh.fillStyle = 'rgb(210,210,210)'; gh.fillRect(wx - 7, wy + wh + 4, ww + 14, 5);
    // glass with sky reflection gradient
    const gr = g.createLinearGradient(wx, wy, wx + ww, wy + wh);
    gr.addColorStop(0, '#cfe7f7'); gr.addColorStop(0.35, f.glass); gr.addColorStop(1, '#1e3d57');
    g.fillStyle = gr; g.fillRect(wx, wy, ww, wh);
    // interior hint: curtains on some
    if (rnd() < 0.4) { g.fillStyle = 'rgba(255,240,220,0.35)'; g.fillRect(wx, wy, ww * 0.25, wh); g.fillRect(wx + ww * 0.75, wy, ww * 0.25, wh); }
    // mullions
    g.fillStyle = f.frame;
    if (f.style === 'colonial') { for (let i = 1; i < 3; i++) g.fillRect(wx + (ww * i) / 3 - 1, wy, 2, wh); for (let i = 1; i < 4; i++) g.fillRect(wx, wy + (wh * i) / 4 - 1, ww, 2); g.fillStyle = '#2d3b2a'; g.fillRect(wx - 16, wy - 4, 10, wh + 8); g.fillRect(wx + ww + 6, wy - 4, 10, wh + 8); }
    else { g.fillRect(wx + ww / 2 - 1.5, wy, 3, wh); }
    if (f.style === 'curtain') { g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(x0, y0 + B - 12, B, 4); }
    if (f.style === 'balcony') { g.fillStyle = 'rgba(255,255,255,0.95)'; g.fillRect(x0 + 10, y0 + 96, B - 20, 4); for (let i = 0; i < 9; i++) g.fillRect(x0 + 12 + i * 13, y0 + 96, 2, 22); g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(x0 + 10, y0 + 118, B - 20, 6); }
    if (f.awning && by === 3 && rnd() < 0.9) { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#fff' : f.awning; g.fillRect(wx - 8 + (i * (ww + 16)) / 8, wy - 18, (ww + 16) / 8 + 1, 14); } }
    // sill
    g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(wx - 6, wy + wh + 5, ww + 12, 4);
    if (lit) { ge.fillStyle = warm; ge.fillRect(wx, wy, ww, wh); ge.fillStyle = 'rgba(0,0,0,0.5)'; ge.fillRect(wx + ww / 2 - 1.5, wy, 3, wh); }
  }
  return { map: mkTex(c), emissive: mkTex(ce), orm: mkTex(cr, null, false), normal: mkTex(BT.heightToNormal(chh, 2.2), null, false) };
};
/* turn a grey height canvas into a tangent-space normal map canvas */
BT.heightToNormal = function (canvas, strength) {
  const w = canvas.width, h = canvas.height, g = canvas.getContext('2d');
  const src = g.getImageData(0, 0, w, h).data; const [c2, g2] = cnv(w, h); const img = g2.createImageData(w, h);
  const H = (x, y) => src[(((y + h) % h) * w + ((x + w) % w)) * 4] / 255;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (H(x + 1, y) - H(x - 1, y)) * strength, dy = (H(x, y + 1) - H(x, y - 1)) * strength;
    const l = Math.hypot(dx, dy, 1), i = (y * w + x) * 4;
    img.data[i] = (-dx / l * 0.5 + 0.5) * 255; img.data[i + 1] = (dy / l * 0.5 + 0.5) * 255; img.data[i + 2] = (1 / l * 0.5 + 0.5) * 255; img.data[i + 3] = 255;
  }
  g2.putImageData(img, 0, 0); return c2;
};

BT.makeTextures = function () {
  const T = BT.tex;
  const rnd = BT.RNG(42);
  // asphalt
  { const [c, g] = cnv(256, 256); noiseFill(g, 256, 256, '#4a4d52', 0.22, rnd, 2); T.asphalt = mkTex(c); }
  { const [c, g] = cnv(256, 256); noiseFill(g, 256, 256, '#808080', 0.5, rnd, 2); T.asphaltN = mkTex(BT.heightToNormal(c, 1.2), null, false); }
  // palm leaf: a frond silhouette with leaflets, cut out by alpha
  { const [c, g] = cnv(128, 512); g.clearRect(0, 0, 128, 512);
    for (let y = 6; y < 506; y += 7) { const len = 60 * Math.sin((y / 512) * Math.PI) + 5; const t = y / 512;
      for (const s2 of [-1, 1]) { g.fillStyle = 'rgb(' + (48 + t * 40 | 0) + ',' + (118 + t * 40 | 0) + ',' + (46 + t * 14 | 0) + ')'; g.beginPath(); g.moveTo(64, y + 4); g.quadraticCurveTo(64 + s2 * len * 0.55, y - 6, 64 + s2 * len, y - 22); g.quadraticCurveTo(64 + s2 * len * 0.5, y - 1, 64, y - 4); g.fill(); } }
    g.strokeStyle = '#4a6a2e'; g.lineWidth = 5; g.beginPath(); g.moveTo(64, 512); g.lineTo(64, 0); g.stroke();
    T.leaf = mkTex(c); T.leaf.wrapS = T.leaf.wrapT = THREE.ClampToEdgeWrapping; }
  { const [c, g] = cnv(8, 64); const gr = g.createLinearGradient(0, 64, 0, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.55)'); g.fillStyle = gr; g.fillRect(0, 0, 8, 64); T.ao = mkTex(c); T.ao.wrapS = T.ao.wrapT = THREE.ClampToEdgeWrapping; }
  // road strip: 12 m wide (u) by 12 m long (v)
  { const [c, g] = cnv(256, 256); noiseFill(g, 256, 256, '#45484d', 0.2, rnd, 2);
    g.fillStyle = 'rgba(255,255,255,0.85)'; g.fillRect(10, 0, 4, 256); g.fillRect(242, 0, 4, 256);
    g.fillStyle = '#f2c230'; g.fillRect(124, 0, 3, 256); g.fillRect(130, 0, 3, 256);
    g.fillStyle = 'rgba(255,255,255,0.7)'; for (let y = 0; y < 256; y += 64) { g.fillRect(66, y, 3, 32); g.fillRect(188, y, 3, 32); }
    T.road = mkTex(c); }
  // crosswalk
  { const [c, g] = cnv(256, 64); noiseFill(g, 256, 64, '#45484d', 0.2, rnd, 2); g.fillStyle = 'rgba(255,255,255,0.88)'; for (let x = 8; x < 256; x += 24) g.fillRect(x, 8, 14, 48); T.cross = mkTex(c); }
  // sidewalk tiles (2 m)
  { const [c, g] = cnv(128, 128); noiseFill(g, 128, 128, '#d8d2c6', 0.12, rnd, 2); g.strokeStyle = 'rgba(90,80,70,0.35)'; g.lineWidth = 2; g.strokeRect(1, 1, 126, 126); g.beginPath(); g.moveTo(64, 0); g.lineTo(64, 128); g.moveTo(0, 64); g.lineTo(128, 64); g.stroke(); T.sidewalk = mkTex(c); }
  // sand
  { const [c, g] = cnv(256, 256); noiseFill(g, 256, 256, '#efdcae', 0.18, rnd, 2); for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(255,255,255,0.4)'; g.fillRect(rnd() * 256, rnd() * 256, 1, 1); } T.sand = mkTex(c); }
  // grass
  { const [c, g] = cnv(256, 256); noiseFill(g, 256, 256, '#6fb257', 0.25, rnd, 2); for (let i = 0; i < 900; i++) { g.fillStyle = rnd() < 0.5 ? 'rgba(40,110,40,0.5)' : 'rgba(170,220,110,0.4)'; g.fillRect(rnd() * 256, rnd() * 256, 1, 3); } T.grass = mkTex(c); }
  // boardwalk planks (u across 4 m)
  { const [c, g] = cnv(256, 256); noiseFill(g, 256, 256, '#b98a5c', 0.15, rnd, 2); for (let y = 0; y < 256; y += 16) { g.fillStyle = 'rgba(60,35,20,0.5)'; g.fillRect(0, y, 256, 2); for (let x = (y * 7) % 96; x < 256; x += 96 + (y % 3) * 16) g.fillRect(x, y, 2, 16); } T.planks = mkTex(c); }
  // roof gravel
  { const [c, g] = cnv(128, 128); noiseFill(g, 128, 128, '#8e8c88', 0.3, rnd, 2); T.roof = mkTex(c); }
  // terracotta roof tiles
  { const [c, g] = cnv(128, 128); noiseFill(g, 128, 128, '#c8683e', 0.15, rnd, 2); g.fillStyle = 'rgba(80,30,10,0.35)'; for (let y = 0; y < 128; y += 16) { g.fillRect(0, y, 128, 3); for (let x = (y / 16) % 2 ? 0 : 8; x < 128; x += 16) g.fillRect(x, y, 2, 16); } T.tiles = mkTex(c); }
  // water normal map from summed waves (tileable)
  { const S = 256; const [c, g] = cnv(S, S); const img = g.createImageData(S, S); const h = new Float32Array(S * S);
    const waves = []; for (let i = 0; i < 10; i++) waves.push([rnd.int(1, 6) * (rnd() < 0.5 ? -1 : 1), rnd.int(1, 6), rnd() * 6.28, 1 / (1 + i * 0.4)]);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { let v = 0; for (const w of waves) v += Math.sin(((x * w[0] + y * w[1]) / S) * 6.283 + w[2]) * w[3]; h[y * S + x] = v; }
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const dx = h[y * S + ((x + 1) % S)] - h[y * S + ((x - 1 + S) % S)], dy = h[((y + 1) % S) * S + x] - h[((y - 1 + S) % S) * S + x]; const nx = -dx * 0.6, ny = -dy * 0.6, nz = 1, l = Math.hypot(nx, ny, nz); const i = (y * S + x) * 4; img.data[i] = (nx / l * 0.5 + 0.5) * 255; img.data[i + 1] = (ny / l * 0.5 + 0.5) * 255; img.data[i + 2] = (nz / l * 0.5 + 0.5) * 255; img.data[i + 3] = 255; }
    g.putImageData(img, 0, 0); T.waterN = mkTex(c, [30, 30], false); T.waterN2 = mkTex(c, [17, 17], false); }
  // soft round blob shadow / glow
  { const [c, g] = cnv(64, 64); const gr = g.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(0,0,0,0.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); T.blob = mkTex(c); }
  { const [c, g] = cnv(64, 64); const gr = g.createRadialGradient(32, 32, 1, 32, 32, 31); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,240,200,0.7)'); gr.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); T.glow = mkTex(c); }
  for (const k in BT.FACADES) T['f_' + k] = BT.makeFacade(k, k.length * 97);
  return T;
};

BT.makeMaterials = function () {
  const T = BT.tex, M = BT.mats;
  const std = (o) => new THREE.MeshStandardMaterial(o);
  M.vc = std({ vertexColors: true, roughness: 0.62, metalness: 0.04 });
  M.vcShiny = std({ vertexColors: true, roughness: 0.25, metalness: 0.35 });
  M.glass = std({ color: 0x1a2c3a, roughness: 0.03, metalness: 0.85, transparent: true, opacity: 0.82 });
  M.road = std({ map: T.road, roughness: 0.88, normalMap: T.asphaltN, normalScale: new THREE.Vector2(0.5, 0.5) });
  M.asphalt = std({ map: T.asphalt, roughness: 0.9, normalMap: T.asphaltN, normalScale: new THREE.Vector2(0.5, 0.5) });
  M.cross = std({ map: T.cross, roughness: 0.9 });
  M.sidewalk = std({ map: T.sidewalk, roughness: 0.85 });
  M.sand = std({ map: T.sand, roughness: 1 });
  M.grass = std({ map: T.grass, roughness: 1 });
  M.planks = std({ map: T.planks, roughness: 0.8 });
  M.roof = std({ map: T.roof, roughness: 0.95 });
  M.tiles = std({ map: T.tiles, roughness: 0.8 });
  M.water = std({ color: 0x0f6a86, roughness: 0.035, metalness: 0.02, normalMap: T.waterN, normalScale: new THREE.Vector2(0.4, 0.4), transparent: true, opacity: 0.9 });
  M.water.userData.envBase = 1.35;
  // the sea: two layers of ripples drifting apart, turquoise shallows turning to deep blue, and foam along the shore
  M.water.userData.uTime = { value: 0 }; M.water.userData.uDim = { value: 1 };
  M.water.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = M.water.userData.uTime; sh.uniforms.uDim = M.water.userData.uDim; sh.uniforms.uN2 = { value: T.waterN2 };
    sh.uniforms.uShallow = { value: new THREE.Color(0x2fc4c8) }; sh.uniforms.uDeep = { value: new THREE.Color(0x0a4f78) }; sh.uniforms.uShore = { value: 146 };
    sh.vertexShader = 'varying vec3 vBtWorld;\n' + sh.vertexShader.replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n  vBtWorld = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;');
    const nf = THREE.ShaderChunk.normal_fragment_maps.replace('vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;',
      'vec3 mapN = normalize( ( texture2D( normalMap, vNormalMapUv + vec2( uTime * 0.012, uTime * 0.008 ) ).xyz * 2.0 - 1.0 ) + ( texture2D( uN2, vBtWorld.xz * 0.021 + vec2( -uTime * 0.009, uTime * 0.013 ) ).xyz * 2.0 - 1.0 ) );');
    sh.fragmentShader = 'varying vec3 vBtWorld;\nuniform float uTime;\nuniform float uDim;\nuniform sampler2D uN2;\nuniform vec3 uShallow;\nuniform vec3 uDeep;\nuniform float uShore;\n' + sh.fragmentShader
      .replace('#include <normal_fragment_maps>', nf)
      .replace('#include <color_fragment>', '#include <color_fragment>\n  float btD = smoothstep( uShore, uShore + 150.0, vBtWorld.z );\n  diffuseColor.rgb = mix( uShallow, uDeep, btD ) * uDim;\n  float btF = ( 1.0 - smoothstep( uShore - 1.0, uShore + 7.0, vBtWorld.z + sin( vBtWorld.x * 0.21 + uTime * 0.9 ) * 1.4 ) ) * ( 0.6 + 0.4 * sin( vBtWorld.x * 0.9 + uTime * 1.7 ) );\n  diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.97 ), clamp( btF, 0.0, 1.0 ) * 0.7 );\n  diffuseColor.a *= mix( 0.7, 0.96, btD );');
  };
  M.water.customProgramCacheKey = () => 'btSea';
  M.ao = new THREE.MeshBasicMaterial({ map: T.ao, transparent: true, depthWrite: false, color: 0xffffff });
  for (const k in BT.FACADES) {
    const f = T['f_' + k];
    M['f_' + k] = std({ map: f.map, emissiveMap: f.emissive, emissive: 0xffffff, emissiveIntensity: 0, roughnessMap: f.orm, metalnessMap: f.orm, roughness: 1, metalness: 1, normalMap: f.normal, normalScale: new THREE.Vector2(1, 1) });
    M['f_' + k].userData.envBase = k === 'glass' || k === 'teal' ? 1.25 : 0.9;
  }
  M.blob = new THREE.MeshBasicMaterial({ map: T.blob, transparent: true, depthWrite: false });
  M.glow = new THREE.SpriteMaterial({ map: T.glow, color: 0xffe2a8, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  return M;
};

/* ---------- geometry helpers ---------- */
/* Box whose UVs are in world units divided by tile size, so textures never stretch. */
BT.boxUV = function (w, h, d, tu, tv) {
  const g = new THREE.BoxGeometry(w, h, d);
  const uv = g.attributes.uv;
  tu = tu || 1; tv = tv || tu;
  const faces = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i; uv.setXY(k, uv.getX(k) * (faces[f][0] / tu), uv.getY(k) * (faces[f][1] / tv)); }
  return g;
};

/* Collects many small geometries into one mesh per material. */
BT.Batch = function () { this.parts = {}; };
BT.Batch.prototype.add = function (key, geo, matrix, color) {
  const g = geo.index ? geo : geo; // indexed or not, both handled
  if (matrix) g.applyMatrix4(matrix);
  if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
  const n = g.attributes.position.count;
  const col = new Float32Array(n * 3);
  const c = new THREE.Color(color === undefined ? 0xffffff : color);
  // vertex colors in linear space for correct shading
  for (let i = 0; i < n; i++) { col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  (this.parts[key] = this.parts[key] || []).push(g);
};
BT.mergeGeos = function (list) {
  let nv = 0, ni = 0;
  for (const g of list) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), col = new Float32Array(nv * 3);
  const idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
  let ov = 0, oi = 0;
  for (const g of list) {
    const n = g.attributes.position.count;
    pos.set(g.attributes.position.array, ov * 3);
    if (g.attributes.normal) nor.set(g.attributes.normal.array, ov * 3);
    uv.set(g.attributes.uv.array.subarray(0, n * 2), ov * 2);
    col.set(g.attributes.color.array, ov * 3);
    if (g.index) { const a = g.index.array; for (let i = 0; i < a.length; i++) idx[oi++] = a[i] + ov; }
    else for (let i = 0; i < n; i++) idx[oi++] = i + ov;
    ov += n;
    g.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  out.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  out.setAttribute('color', new THREE.BufferAttribute(col, 3));
  out.setIndex(new THREE.BufferAttribute(idx, 1));
  out.computeBoundingSphere(); out.computeBoundingBox();
  return out;
};
BT.Batch.prototype.build = function (matFor, opts) {
  const meshes = [];
  for (const key in this.parts) {
    const geo = BT.mergeGeos(this.parts[key]);
    const mat = matFor(key);
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = !(opts && opts.noCast && opts.noCast.includes(key));
    m.receiveShadow = true;
    m.name = 'batch_' + key;
    m.matrixAutoUpdate = false; m.updateMatrix();
    meshes.push(m);
  }
  this.parts = {};
  return meshes;
};

BT.M4 = function (x, y, z, ry, sx, sy, sz, rx, rz) {
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0, 'YXZ'));
  m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(sx || 1, sy || 1, sz || 1));
  return m;
};

/* Join the still meshes directly inside a group that share a material into one mesh each, so a car or a
   prop costs a few draw calls instead of dozens. Only plain meshes with no children are joined; anything
   that moves on its own (wheels, a rider) lives in its own group and is left alone. */
BT.mergeStatic = function (group) {
  const by = new Map();
  for (const o of group.children.slice()) {
    if (!o.isMesh || o.isSkinnedMesh || o.isInstancedMesh || o.children.length || Array.isArray(o.material) || o.userData.keep) continue;
    const k = o.material.uuid + (o.castShadow ? 's' : '') + (o.receiveShadow ? 'r' : '');
    if (!by.has(k)) by.set(k, []); by.get(k).push(o);
  }
  let saved = 0;
  for (const list of by.values()) {
    if (list.length < 2) continue;
    let nv = 0, ni = 0;
    const geos = list.map((o) => { o.updateMatrix(); const g = (o.geometry.index ? o.geometry : o.geometry).clone(); g.applyMatrix4(o.matrix); return g; });
    for (const g of geos) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
    const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
    let ov = 0, oi = 0;
    for (const g of geos) {
      const n = g.attributes.position.count; pos.set(g.attributes.position.array.subarray(0, n * 3), ov * 3);
      if (g.attributes.normal) nor.set(g.attributes.normal.array.subarray(0, n * 3), ov * 3);
      if (g.attributes.uv) uv.set(g.attributes.uv.array.subarray(0, n * 2), ov * 2);
      if (g.index) { const a = g.index.array; for (let i = 0; i < a.length; i++) idx[oi++] = a[i] + ov; } else for (let i = 0; i < n; i++) idx[oi++] = i + ov;
      ov += n; g.dispose();
    }
    const mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); mg.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); mg.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); mg.setIndex(new THREE.BufferAttribute(idx, 1)); mg.computeBoundingSphere();
    const m = new THREE.Mesh(mg, list[0].material); m.castShadow = list[0].castShadow; m.receiveShadow = list[0].receiveShadow; m.name = 'merged';
    for (const o of list) { group.remove(o); o.geometry.dispose(); }
    group.add(m); saved += list.length - 1;
  }
  return saved;
};
