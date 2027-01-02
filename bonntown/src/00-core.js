/* ===== BONNTOWN core: namespace, maths, random, save, settings =====
   Orange Beach Games presents Bonntown. Created by Chloe, Founder and Creative Director.
   Everything here is original code. Three.js (MIT) is loaded at runtime. */
let THREE = null;
const BT = (window.BT = window.BT || {});
BT.VERSION = '0.2.0-stage2';
BT.SAVE_KEY = 'bonntown.save.v1';

/* ---------- maths ---------- */
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const angDiff = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
const dampAng = (a, b, k, dt) => a + angDiff(a, b) * (1 - Math.exp(-k * dt));
const smooth = (t) => t * t * (3 - 2 * t);
const dist2 = (ax, az, bx, bz) => { const dx = ax - bx, dz = az - bz; return dx * dx + dz * dz; };
BT.m = { clamp, lerp, damp, angDiff, dampAng, smooth, dist2 };

/* ---------- seeded random (mulberry32) ---------- */
function RNG(seed) {
  let s = seed >>> 0;
  const f = () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f.range = (a, b) => a + (b - a) * f();
  f.int = (a, b) => Math.floor(a + (b - a + 1) * f());
  f.pick = (arr) => arr[Math.floor(f() * arr.length)];
  f.chance = (p) => f() < p;
  return f;
}
BT.RNG = RNG;

/* ---------- tiny event bus ---------- */
BT.bus = {
  h: {},
  on(e, fn) { (this.h[e] = this.h[e] || []).push(fn); return () => this.off(e, fn); },
  off(e, fn) { const a = this.h[e]; if (a) { const i = a.indexOf(fn); if (i >= 0) a.splice(i, 1); } },
  emit(e, d) { const a = this.h[e]; if (a) for (const fn of a.slice()) { try { fn(d); } catch (err) { BT.logError('bus:' + e, err); } } },
  clear() { this.h = {}; }
};

/* ---------- error log (never throws, shown in QA overlay) ---------- */
BT.errors = [];
BT.logError = function (where, err) {
  const msg = where + ': ' + (err && err.message ? err.message : String(err));
  BT.errors.push(msg);
  if (BT.errors.length > 50) BT.errors.shift();
  try { console.warn('[Bonntown]', msg); } catch (e) { /* ignore */ }
};

/* ---------- settings ---------- */
BT.defaultSettings = () => ({
  music: 0.7, sfx: 0.8, quality: 'auto', reduceMotion: false, bigText: false,
  invertY: false, camSpeed: 1, difficulty: 'normal', timeLock: 'cycle', weather: 'auto',
  showFps: false, radioOnFoot: false, autoDrive: true, subtitles: true, controls: 'finger', raiseControls: 'auto'
});

/* ---------- save system ----------
   One localStorage record, separate from the arcade's own save so nothing of
   Will's, Kat's or the family's progress can be touched. A backup copy is kept
   and used if the main record is ever unreadable. */
BT.defaultSave = () => ({
  ver: 1, created: Date.now(), updated: Date.now(), playSeconds: 0,
  char: { preset: 'g_spy', name: '', look: null },
  wardrobe: { owned: [] },
  pos: null, inCar: null, carColorPicks: {},
  honeycombs: {}, eggs: {}, missions: {}, friends: {}, stunts: { best: 0 }, race: { best: null },
  settings: BT.defaultSettings(),
  radio: { album: 0, track: 0, on: true },
  tutorial: {}, visits: 0
});

BT.validSave = function (s) {
  return s && typeof s === 'object' && s.ver === 1 && s.char && typeof s.char.preset === 'string' && s.settings && typeof s.settings === 'object';
};

BT.loadSave = function () {
  const fresh = BT.defaultSave();
  const tryKey = (k) => { try { const raw = localStorage.getItem(k); if (!raw) return null; const s = JSON.parse(raw); return BT.validSave(s) ? s : null; } catch (e) { BT.logError('load ' + k, e); return null; } };
  let s = tryKey(BT.SAVE_KEY) || tryKey(BT.SAVE_KEY + '.bak');
  if (!s) return fresh;
  // fill any fields added in later versions
  for (const k in fresh) if (!(k in s)) s[k] = fresh[k];
  const ds = BT.defaultSettings();
  for (const k in ds) if (!(k in s.settings)) s.settings[k] = ds[k];
  return s;
};

BT.writeSave = function (s) {
  try {
    s.updated = Date.now();
    const raw = JSON.stringify(s);
    JSON.parse(raw); // never write something we can't read back
    const prev = localStorage.getItem(BT.SAVE_KEY);
    if (prev) localStorage.setItem(BT.SAVE_KEY + '.bak', prev);
    localStorage.setItem(BT.SAVE_KEY, raw);
    return true;
  } catch (e) { BT.logError('save', e); return false; }
};

BT.resetSave = function () { try { localStorage.removeItem(BT.SAVE_KEY); localStorage.removeItem(BT.SAVE_KEY + '.bak'); } catch (e) { /* ignore */ } };

/* ---------- Three.js loader (same version and CDN as the arcade) ---------- */
BT.loadThree = function () {
  if (THREE) return Promise.resolve(THREE);
  const p = window.BT_THREE ? Promise.resolve(window.BT_THREE()) : import('https://cdn.jsdelivr.net/npm/three@0.162.0/build/three.module.min.js');
  return p.then((m) => { THREE = m.default && m.default.WebGLRenderer ? m.default : m; return THREE; });
};
