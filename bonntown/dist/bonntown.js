/* Bonntown by Orange Beach Games. Created by Chloe, Founder and Creative Director. */
(function(){'use strict';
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
/* three.js EXRLoader and fflate, MIT licensed (see vendor/LICENSE-three-MIT.txt). Wrapped for Bonntown. */
BT.vendorEXR = function (THREE) {
const fflate = (function () {
/*!
fflate - fast JavaScript compression/decompression
<https://101arrowz.github.io/fflate>
Licensed under MIT. https://github.com/101arrowz/fflate/blob/master/LICENSE
version 0.6.9
*/

// DEFLATE is a complex format; to read this code, you should probably check the RFC first:
// https://tools.ietf.org/html/rfc1951
// You may also wish to take a look at the guide I made about this program:
// https://gist.github.com/101arrowz/253f31eb5abc3d9275ab943003ffecad
// Some of the following code is similar to that of UZIP.js:
// https://github.com/photopea/UZIP.js
// However, the vast majority of the codebase has diverged from UZIP.js to increase performance and reduce bundle size.
// Sometimes 0 will appear where -1 would be more appropriate. This is because using a uint
// is better for memory in most engines (I *think*).
var ch2 = {};
var durl = function (c) { return URL.createObjectURL(new Blob([c], { type: 'text/javascript' })); };
var cwk = function (u) { return new Worker(u); };
try {
    URL.revokeObjectURL(durl(''));
}
catch (e) {
    // We're in Deno or a very old browser
    durl = function (c) { return 'data:application/javascript;charset=UTF-8,' + encodeURI(c); };
    // If Deno, this is necessary; if not, this changes nothing
    cwk = function (u) { return new Worker(u, { type: 'module' }); };
}
var wk = (function (c, id, msg, transfer, cb) {
    var w = cwk(ch2[id] || (ch2[id] = durl(c)));
    w.onerror = function (e) { return cb(e.error, null); };
    w.onmessage = function (e) { return cb(null, e.data); };
    w.postMessage(msg, transfer);
    return w;
});

// aliases for shorter compressed code (most minifers don't do this)
var u8 = Uint8Array, u16 = Uint16Array, u32 = Uint32Array;
// fixed length extra bits
var fleb = new u8([0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0, /* unused */ 0, 0, /* impossible */ 0]);
// fixed distance extra bits
// see fleb note
var fdeb = new u8([0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13, /* unused */ 0, 0]);
// code length index map
var clim = new u8([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]);
// get base, reverse index map from extra bits
var freb = function (eb, start) {
    var b = new u16(31);
    for (var i = 0; i < 31; ++i) {
        b[i] = start += 1 << eb[i - 1];
    }
    // numbers here are at max 18 bits
    var r = new u32(b[30]);
    for (var i = 1; i < 30; ++i) {
        for (var j = b[i]; j < b[i + 1]; ++j) {
            r[j] = ((j - b[i]) << 5) | i;
        }
    }
    return [b, r];
};
var _a = freb(fleb, 2), fl = _a[0], revfl = _a[1];
// we can ignore the fact that the other numbers are wrong; they never happen anyway
fl[28] = 258, revfl[258] = 28;
var _b = freb(fdeb, 0), fd = _b[0], revfd = _b[1];
// map of value to reverse (assuming 16 bits)
var rev = new u16(32768);
for (var i = 0; i < 32768; ++i) {
    // reverse table algorithm from SO
    var x = ((i & 0xAAAA) >>> 1) | ((i & 0x5555) << 1);
    x = ((x & 0xCCCC) >>> 2) | ((x & 0x3333) << 2);
    x = ((x & 0xF0F0) >>> 4) | ((x & 0x0F0F) << 4);
    rev[i] = (((x & 0xFF00) >>> 8) | ((x & 0x00FF) << 8)) >>> 1;
}
// create huffman tree from u8 "map": index -> code length for code index
// mb (max bits) must be at most 15
// TODO: optimize/split up?
var hMap = (function (cd, mb, r) {
    var s = cd.length;
    // index
    var i = 0;
    // u16 "map": index -> # of codes with bit length = index
    var l = new u16(mb);
    // length of cd must be 288 (total # of codes)
    for (; i < s; ++i)
        ++l[cd[i] - 1];
    // u16 "map": index -> minimum code for bit length = index
    var le = new u16(mb);
    for (i = 0; i < mb; ++i) {
        le[i] = (le[i - 1] + l[i - 1]) << 1;
    }
    var co;
    if (r) {
        // u16 "map": index -> number of actual bits, symbol for code
        co = new u16(1 << mb);
        // bits to remove for reverser
        var rvb = 15 - mb;
        for (i = 0; i < s; ++i) {
            // ignore 0 lengths
            if (cd[i]) {
                // num encoding both symbol and bits read
                var sv = (i << 4) | cd[i];
                // free bits
                var r_1 = mb - cd[i];
                // start value
                var v = le[cd[i] - 1]++ << r_1;
                // m is end value
                for (var m = v | ((1 << r_1) - 1); v <= m; ++v) {
                    // every 16 bit value starting with the code yields the same result
                    co[rev[v] >>> rvb] = sv;
                }
            }
        }
    }
    else {
        co = new u16(s);
        for (i = 0; i < s; ++i) {
            if (cd[i]) {
                co[i] = rev[le[cd[i] - 1]++] >>> (15 - cd[i]);
            }
        }
    }
    return co;
});
// fixed length tree
var flt = new u8(288);
for (var i = 0; i < 144; ++i)
    flt[i] = 8;
for (var i = 144; i < 256; ++i)
    flt[i] = 9;
for (var i = 256; i < 280; ++i)
    flt[i] = 7;
for (var i = 280; i < 288; ++i)
    flt[i] = 8;
// fixed distance tree
var fdt = new u8(32);
for (var i = 0; i < 32; ++i)
    fdt[i] = 5;
// fixed length map
var flm = /*#__PURE__*/ hMap(flt, 9, 0), flrm = /*#__PURE__*/ hMap(flt, 9, 1);
// fixed distance map
var fdm = /*#__PURE__*/ hMap(fdt, 5, 0), fdrm = /*#__PURE__*/ hMap(fdt, 5, 1);
// find max of array
var max = function (a) {
    var m = a[0];
    for (var i = 1; i < a.length; ++i) {
        if (a[i] > m)
            m = a[i];
    }
    return m;
};
// read d, starting at bit p and mask with m
var bits = function (d, p, m) {
    var o = (p / 8) | 0;
    return ((d[o] | (d[o + 1] << 8)) >> (p & 7)) & m;
};
// read d, starting at bit p continuing for at least 16 bits
var bits16 = function (d, p) {
    var o = (p / 8) | 0;
    return ((d[o] | (d[o + 1] << 8) | (d[o + 2] << 16)) >> (p & 7));
};
// get end of byte
var shft = function (p) { return ((p / 8) | 0) + (p & 7 && 1); };
// typed array slice - allows garbage collector to free original reference,
// while being more compatible than .slice
var slc = function (v, s, e) {
    if (s == null || s < 0)
        s = 0;
    if (e == null || e > v.length)
        e = v.length;
    // can't use .constructor in case user-supplied
    var n = new (v instanceof u16 ? u16 : v instanceof u32 ? u32 : u8)(e - s);
    n.set(v.subarray(s, e));
    return n;
};
// expands raw DEFLATE data
var inflt = function (dat, buf, st) {
    // source length
    var sl = dat.length;
    if (!sl || (st && !st.l && sl < 5))
        return buf || new u8(0);
    // have to estimate size
    var noBuf = !buf || st;
    // no state
    var noSt = !st || st.i;
    if (!st)
        st = {};
    // Assumes roughly 33% compression ratio average
    if (!buf)
        buf = new u8(sl * 3);
    // ensure buffer can fit at least l elements
    var cbuf = function (l) {
        var bl = buf.length;
        // need to increase size to fit
        if (l > bl) {
            // Double or set to necessary, whichever is greater
            var nbuf = new u8(Math.max(bl * 2, l));
            nbuf.set(buf);
            buf = nbuf;
        }
    };
    //  last chunk         bitpos           bytes
    var final = st.f || 0, pos = st.p || 0, bt = st.b || 0, lm = st.l, dm = st.d, lbt = st.m, dbt = st.n;
    // total bits
    var tbts = sl * 8;
    do {
        if (!lm) {
            // BFINAL - this is only 1 when last chunk is next
            st.f = final = bits(dat, pos, 1);
            // type: 0 = no compression, 1 = fixed huffman, 2 = dynamic huffman
            var type = bits(dat, pos + 1, 3);
            pos += 3;
            if (!type) {
                // go to end of byte boundary
                var s = shft(pos) + 4, l = dat[s - 4] | (dat[s - 3] << 8), t = s + l;
                if (t > sl) {
                    if (noSt)
                        throw 'unexpected EOF';
                    break;
                }
                // ensure size
                if (noBuf)
                    cbuf(bt + l);
                // Copy over uncompressed data
                buf.set(dat.subarray(s, t), bt);
                // Get new bitpos, update byte count
                st.b = bt += l, st.p = pos = t * 8;
                continue;
            }
            else if (type == 1)
                lm = flrm, dm = fdrm, lbt = 9, dbt = 5;
            else if (type == 2) {
                //  literal                            lengths
                var hLit = bits(dat, pos, 31) + 257, hcLen = bits(dat, pos + 10, 15) + 4;
                var tl = hLit + bits(dat, pos + 5, 31) + 1;
                pos += 14;
                // length+distance tree
                var ldt = new u8(tl);
                // code length tree
                var clt = new u8(19);
                for (var i = 0; i < hcLen; ++i) {
                    // use index map to get real code
                    clt[clim[i]] = bits(dat, pos + i * 3, 7);
                }
                pos += hcLen * 3;
                // code lengths bits
                var clb = max(clt), clbmsk = (1 << clb) - 1;
                // code lengths map
                var clm = hMap(clt, clb, 1);
                for (var i = 0; i < tl;) {
                    var r = clm[bits(dat, pos, clbmsk)];
                    // bits read
                    pos += r & 15;
                    // symbol
                    var s = r >>> 4;
                    // code length to copy
                    if (s < 16) {
                        ldt[i++] = s;
                    }
                    else {
                        //  copy   count
                        var c = 0, n = 0;
                        if (s == 16)
                            n = 3 + bits(dat, pos, 3), pos += 2, c = ldt[i - 1];
                        else if (s == 17)
                            n = 3 + bits(dat, pos, 7), pos += 3;
                        else if (s == 18)
                            n = 11 + bits(dat, pos, 127), pos += 7;
                        while (n--)
                            ldt[i++] = c;
                    }
                }
                //    length tree                 distance tree
                var lt = ldt.subarray(0, hLit), dt = ldt.subarray(hLit);
                // max length bits
                lbt = max(lt);
                // max dist bits
                dbt = max(dt);
                lm = hMap(lt, lbt, 1);
                dm = hMap(dt, dbt, 1);
            }
            else
                throw 'invalid block type';
            if (pos > tbts) {
                if (noSt)
                    throw 'unexpected EOF';
                break;
            }
        }
        // Make sure the buffer can hold this + the largest possible addition
        // Maximum chunk size (practically, theoretically infinite) is 2^17;
        if (noBuf)
            cbuf(bt + 131072);
        var lms = (1 << lbt) - 1, dms = (1 << dbt) - 1;
        var lpos = pos;
        for (;; lpos = pos) {
            // bits read, code
            var c = lm[bits16(dat, pos) & lms], sym = c >>> 4;
            pos += c & 15;
            if (pos > tbts) {
                if (noSt)
                    throw 'unexpected EOF';
                break;
            }
            if (!c)
                throw 'invalid length/literal';
            if (sym < 256)
                buf[bt++] = sym;
            else if (sym == 256) {
                lpos = pos, lm = null;
                break;
            }
            else {
                var add = sym - 254;
                // no extra bits needed if less
                if (sym > 264) {
                    // index
                    var i = sym - 257, b = fleb[i];
                    add = bits(dat, pos, (1 << b) - 1) + fl[i];
                    pos += b;
                }
                // dist
                var d = dm[bits16(dat, pos) & dms], dsym = d >>> 4;
                if (!d)
                    throw 'invalid distance';
                pos += d & 15;
                var dt = fd[dsym];
                if (dsym > 3) {
                    var b = fdeb[dsym];
                    dt += bits16(dat, pos) & ((1 << b) - 1), pos += b;
                }
                if (pos > tbts) {
                    if (noSt)
                        throw 'unexpected EOF';
                    break;
                }
                if (noBuf)
                    cbuf(bt + 131072);
                var end = bt + add;
                for (; bt < end; bt += 4) {
                    buf[bt] = buf[bt - dt];
                    buf[bt + 1] = buf[bt + 1 - dt];
                    buf[bt + 2] = buf[bt + 2 - dt];
                    buf[bt + 3] = buf[bt + 3 - dt];
                }
                bt = end;
            }
        }
        st.l = lm, st.p = lpos, st.b = bt;
        if (lm)
            final = 1, st.m = lbt, st.d = dm, st.n = dbt;
    } while (!final);
    return bt == buf.length ? buf : slc(buf, 0, bt);
};
// starting at p, write the minimum number of bits that can hold v to d
var wbits = function (d, p, v) {
    v <<= p & 7;
    var o = (p / 8) | 0;
    d[o] |= v;
    d[o + 1] |= v >>> 8;
};
// starting at p, write the minimum number of bits (>8) that can hold v to d
var wbits16 = function (d, p, v) {
    v <<= p & 7;
    var o = (p / 8) | 0;
    d[o] |= v;
    d[o + 1] |= v >>> 8;
    d[o + 2] |= v >>> 16;
};
// creates code lengths from a frequency table
var hTree = function (d, mb) {
    // Need extra info to make a tree
    var t = [];
    for (var i = 0; i < d.length; ++i) {
        if (d[i])
            t.push({ s: i, f: d[i] });
    }
    var s = t.length;
    var t2 = t.slice();
    if (!s)
        return [et, 0];
    if (s == 1) {
        var v = new u8(t[0].s + 1);
        v[t[0].s] = 1;
        return [v, 1];
    }
    t.sort(function (a, b) { return a.f - b.f; });
    // after i2 reaches last ind, will be stopped
    // freq must be greater than largest possible number of symbols
    t.push({ s: -1, f: 25001 });
    var l = t[0], r = t[1], i0 = 0, i1 = 1, i2 = 2;
    t[0] = { s: -1, f: l.f + r.f, l: l, r: r };
    // efficient algorithm from UZIP.js
    // i0 is lookbehind, i2 is lookahead - after processing two low-freq
    // symbols that combined have high freq, will start processing i2 (high-freq,
    // non-composite) symbols instead
    // see https://reddit.com/r/photopea/comments/ikekht/uzipjs_questions/
    while (i1 != s - 1) {
        l = t[t[i0].f < t[i2].f ? i0++ : i2++];
        r = t[i0 != i1 && t[i0].f < t[i2].f ? i0++ : i2++];
        t[i1++] = { s: -1, f: l.f + r.f, l: l, r: r };
    }
    var maxSym = t2[0].s;
    for (var i = 1; i < s; ++i) {
        if (t2[i].s > maxSym)
            maxSym = t2[i].s;
    }
    // code lengths
    var tr = new u16(maxSym + 1);
    // max bits in tree
    var mbt = ln(t[i1 - 1], tr, 0);
    if (mbt > mb) {
        // more algorithms from UZIP.js
        // TODO: find out how this code works (debt)
        //  ind    debt
        var i = 0, dt = 0;
        //    left            cost
        var lft = mbt - mb, cst = 1 << lft;
        t2.sort(function (a, b) { return tr[b.s] - tr[a.s] || a.f - b.f; });
        for (; i < s; ++i) {
            var i2_1 = t2[i].s;
            if (tr[i2_1] > mb) {
                dt += cst - (1 << (mbt - tr[i2_1]));
                tr[i2_1] = mb;
            }
            else
                break;
        }
        dt >>>= lft;
        while (dt > 0) {
            var i2_2 = t2[i].s;
            if (tr[i2_2] < mb)
                dt -= 1 << (mb - tr[i2_2]++ - 1);
            else
                ++i;
        }
        for (; i >= 0 && dt; --i) {
            var i2_3 = t2[i].s;
            if (tr[i2_3] == mb) {
                --tr[i2_3];
                ++dt;
            }
        }
        mbt = mb;
    }
    return [new u8(tr), mbt];
};
// get the max length and assign length codes
var ln = function (n, l, d) {
    return n.s == -1
        ? Math.max(ln(n.l, l, d + 1), ln(n.r, l, d + 1))
        : (l[n.s] = d);
};
// length codes generation
var lc = function (c) {
    var s = c.length;
    // Note that the semicolon was intentional
    while (s && !c[--s])
        ;
    var cl = new u16(++s);
    //  ind      num         streak
    var cli = 0, cln = c[0], cls = 1;
    var w = function (v) { cl[cli++] = v; };
    for (var i = 1; i <= s; ++i) {
        if (c[i] == cln && i != s)
            ++cls;
        else {
            if (!cln && cls > 2) {
                for (; cls > 138; cls -= 138)
                    w(32754);
                if (cls > 2) {
                    w(cls > 10 ? ((cls - 11) << 5) | 28690 : ((cls - 3) << 5) | 12305);
                    cls = 0;
                }
            }
            else if (cls > 3) {
                w(cln), --cls;
                for (; cls > 6; cls -= 6)
                    w(8304);
                if (cls > 2)
                    w(((cls - 3) << 5) | 8208), cls = 0;
            }
            while (cls--)
                w(cln);
            cls = 1;
            cln = c[i];
        }
    }
    return [cl.subarray(0, cli), s];
};
// calculate the length of output from tree, code lengths
var clen = function (cf, cl) {
    var l = 0;
    for (var i = 0; i < cl.length; ++i)
        l += cf[i] * cl[i];
    return l;
};
// writes a fixed block
// returns the new bit pos
var wfblk = function (out, pos, dat) {
    // no need to write 00 as type: TypedArray defaults to 0
    var s = dat.length;
    var o = shft(pos + 2);
    out[o] = s & 255;
    out[o + 1] = s >>> 8;
    out[o + 2] = out[o] ^ 255;
    out[o + 3] = out[o + 1] ^ 255;
    for (var i = 0; i < s; ++i)
        out[o + i + 4] = dat[i];
    return (o + 4 + s) * 8;
};
// writes a block
var wblk = function (dat, out, final, syms, lf, df, eb, li, bs, bl, p) {
    wbits(out, p++, final);
    ++lf[256];
    var _a = hTree(lf, 15), dlt = _a[0], mlb = _a[1];
    var _b = hTree(df, 15), ddt = _b[0], mdb = _b[1];
    var _c = lc(dlt), lclt = _c[0], nlc = _c[1];
    var _d = lc(ddt), lcdt = _d[0], ndc = _d[1];
    var lcfreq = new u16(19);
    for (var i = 0; i < lclt.length; ++i)
        lcfreq[lclt[i] & 31]++;
    for (var i = 0; i < lcdt.length; ++i)
        lcfreq[lcdt[i] & 31]++;
    var _e = hTree(lcfreq, 7), lct = _e[0], mlcb = _e[1];
    var nlcc = 19;
    for (; nlcc > 4 && !lct[clim[nlcc - 1]]; --nlcc)
        ;
    var flen = (bl + 5) << 3;
    var ftlen = clen(lf, flt) + clen(df, fdt) + eb;
    var dtlen = clen(lf, dlt) + clen(df, ddt) + eb + 14 + 3 * nlcc + clen(lcfreq, lct) + (2 * lcfreq[16] + 3 * lcfreq[17] + 7 * lcfreq[18]);
    if (flen <= ftlen && flen <= dtlen)
        return wfblk(out, p, dat.subarray(bs, bs + bl));
    var lm, ll, dm, dl;
    wbits(out, p, 1 + (dtlen < ftlen)), p += 2;
    if (dtlen < ftlen) {
        lm = hMap(dlt, mlb, 0), ll = dlt, dm = hMap(ddt, mdb, 0), dl = ddt;
        var llm = hMap(lct, mlcb, 0);
        wbits(out, p, nlc - 257);
        wbits(out, p + 5, ndc - 1);
        wbits(out, p + 10, nlcc - 4);
        p += 14;
        for (var i = 0; i < nlcc; ++i)
            wbits(out, p + 3 * i, lct[clim[i]]);
        p += 3 * nlcc;
        var lcts = [lclt, lcdt];
        for (var it = 0; it < 2; ++it) {
            var clct = lcts[it];
            for (var i = 0; i < clct.length; ++i) {
                var len = clct[i] & 31;
                wbits(out, p, llm[len]), p += lct[len];
                if (len > 15)
                    wbits(out, p, (clct[i] >>> 5) & 127), p += clct[i] >>> 12;
            }
        }
    }
    else {
        lm = flm, ll = flt, dm = fdm, dl = fdt;
    }
    for (var i = 0; i < li; ++i) {
        if (syms[i] > 255) {
            var len = (syms[i] >>> 18) & 31;
            wbits16(out, p, lm[len + 257]), p += ll[len + 257];
            if (len > 7)
                wbits(out, p, (syms[i] >>> 23) & 31), p += fleb[len];
            var dst = syms[i] & 31;
            wbits16(out, p, dm[dst]), p += dl[dst];
            if (dst > 3)
                wbits16(out, p, (syms[i] >>> 5) & 8191), p += fdeb[dst];
        }
        else {
            wbits16(out, p, lm[syms[i]]), p += ll[syms[i]];
        }
    }
    wbits16(out, p, lm[256]);
    return p + ll[256];
};
// deflate options (nice << 13) | chain
var deo = /*#__PURE__*/ new u32([65540, 131080, 131088, 131104, 262176, 1048704, 1048832, 2114560, 2117632]);
// empty
var et = /*#__PURE__*/ new u8(0);
// compresses data into a raw DEFLATE buffer
var dflt = function (dat, lvl, plvl, pre, post, lst) {
    var s = dat.length;
    var o = new u8(pre + s + 5 * (1 + Math.ceil(s / 7000)) + post);
    // writing to this writes to the output buffer
    var w = o.subarray(pre, o.length - post);
    var pos = 0;
    if (!lvl || s < 8) {
        for (var i = 0; i <= s; i += 65535) {
            // end
            var e = i + 65535;
            if (e < s) {
                // write full block
                pos = wfblk(w, pos, dat.subarray(i, e));
            }
            else {
                // write final block
                w[i] = lst;
                pos = wfblk(w, pos, dat.subarray(i, s));
            }
        }
    }
    else {
        var opt = deo[lvl - 1];
        var n = opt >>> 13, c = opt & 8191;
        var msk_1 = (1 << plvl) - 1;
        //    prev 2-byte val map    curr 2-byte val map
        var prev = new u16(32768), head = new u16(msk_1 + 1);
        var bs1_1 = Math.ceil(plvl / 3), bs2_1 = 2 * bs1_1;
        var hsh = function (i) { return (dat[i] ^ (dat[i + 1] << bs1_1) ^ (dat[i + 2] << bs2_1)) & msk_1; };
        // 24576 is an arbitrary number of maximum symbols per block
        // 424 buffer for last block
        var syms = new u32(25000);
        // length/literal freq   distance freq
        var lf = new u16(288), df = new u16(32);
        //  l/lcnt  exbits  index  l/lind  waitdx  bitpos
        var lc_1 = 0, eb = 0, i = 0, li = 0, wi = 0, bs = 0;
        for (; i < s; ++i) {
            // hash value
            // deopt when i > s - 3 - at end, deopt acceptable
            var hv = hsh(i);
            // index mod 32768    previous index mod
            var imod = i & 32767, pimod = head[hv];
            prev[imod] = pimod;
            head[hv] = imod;
            // We always should modify head and prev, but only add symbols if
            // this data is not yet processed ("wait" for wait index)
            if (wi <= i) {
                // bytes remaining
                var rem = s - i;
                if ((lc_1 > 7000 || li > 24576) && rem > 423) {
                    pos = wblk(dat, w, 0, syms, lf, df, eb, li, bs, i - bs, pos);
                    li = lc_1 = eb = 0, bs = i;
                    for (var j = 0; j < 286; ++j)
                        lf[j] = 0;
                    for (var j = 0; j < 30; ++j)
                        df[j] = 0;
                }
                //  len    dist   chain
                var l = 2, d = 0, ch_1 = c, dif = (imod - pimod) & 32767;
                if (rem > 2 && hv == hsh(i - dif)) {
                    var maxn = Math.min(n, rem) - 1;
                    var maxd = Math.min(32767, i);
                    // max possible length
                    // not capped at dif because decompressors implement "rolling" index population
                    var ml = Math.min(258, rem);
                    while (dif <= maxd && --ch_1 && imod != pimod) {
                        if (dat[i + l] == dat[i + l - dif]) {
                            var nl = 0;
                            for (; nl < ml && dat[i + nl] == dat[i + nl - dif]; ++nl)
                                ;
                            if (nl > l) {
                                l = nl, d = dif;
                                // break out early when we reach "nice" (we are satisfied enough)
                                if (nl > maxn)
                                    break;
                                // now, find the rarest 2-byte sequence within this
                                // length of literals and search for that instead.
                                // Much faster than just using the start
                                var mmd = Math.min(dif, nl - 2);
                                var md = 0;
                                for (var j = 0; j < mmd; ++j) {
                                    var ti = (i - dif + j + 32768) & 32767;
                                    var pti = prev[ti];
                                    var cd = (ti - pti + 32768) & 32767;
                                    if (cd > md)
                                        md = cd, pimod = ti;
                                }
                            }
                        }
                        // check the previous match
                        imod = pimod, pimod = prev[imod];
                        dif += (imod - pimod + 32768) & 32767;
                    }
                }
                // d will be nonzero only when a match was found
                if (d) {
                    // store both dist and len data in one Uint32
                    // Make sure this is recognized as a len/dist with 28th bit (2^28)
                    syms[li++] = 268435456 | (revfl[l] << 18) | revfd[d];
                    var lin = revfl[l] & 31, din = revfd[d] & 31;
                    eb += fleb[lin] + fdeb[din];
                    ++lf[257 + lin];
                    ++df[din];
                    wi = i + l;
                    ++lc_1;
                }
                else {
                    syms[li++] = dat[i];
                    ++lf[dat[i]];
                }
            }
        }
        pos = wblk(dat, w, lst, syms, lf, df, eb, li, bs, i - bs, pos);
        // this is the easiest way to avoid needing to maintain state
        if (!lst && pos & 7)
            pos = wfblk(w, pos + 1, et);
    }
    return slc(o, 0, pre + shft(pos) + post);
};
// CRC32 table
var crct = /*#__PURE__*/ (function () {
    var t = new u32(256);
    for (var i = 0; i < 256; ++i) {
        var c = i, k = 9;
        while (--k)
            c = ((c & 1) && 0xEDB88320) ^ (c >>> 1);
        t[i] = c;
    }
    return t;
})();
// CRC32
var crc = function () {
    var c = -1;
    return {
        p: function (d) {
            // closures have awful performance
            var cr = c;
            for (var i = 0; i < d.length; ++i)
                cr = crct[(cr & 255) ^ d[i]] ^ (cr >>> 8);
            c = cr;
        },
        d: function () { return ~c; }
    };
};
// Alder32
var adler = function () {
    var a = 1, b = 0;
    return {
        p: function (d) {
            // closures have awful performance
            var n = a, m = b;
            var l = d.length;
            for (var i = 0; i != l;) {
                var e = Math.min(i + 2655, l);
                for (; i < e; ++i)
                    m += n += d[i];
                n = (n & 65535) + 15 * (n >> 16), m = (m & 65535) + 15 * (m >> 16);
            }
            a = n, b = m;
        },
        d: function () {
            a %= 65521, b %= 65521;
            return (a & 255) << 24 | (a >>> 8) << 16 | (b & 255) << 8 | (b >>> 8);
        }
    };
};
;
// deflate with opts
var dopt = function (dat, opt, pre, post, st) {
    return dflt(dat, opt.level == null ? 6 : opt.level, opt.mem == null ? Math.ceil(Math.max(8, Math.min(13, Math.log(dat.length))) * 1.5) : (12 + opt.mem), pre, post, !st);
};
// Walmart object spread
var mrg = function (a, b) {
    var o = {};
    for (var k in a)
        o[k] = a[k];
    for (var k in b)
        o[k] = b[k];
    return o;
};
// worker clone
// This is possibly the craziest part of the entire codebase, despite how simple it may seem.
// The only parameter to this function is a closure that returns an array of variables outside of the function scope.
// We're going to try to figure out the variable names used in the closure as strings because that is crucial for workerization.
// We will return an object mapping of true variable name to value (basically, the current scope as a JS object).
// The reason we can't just use the original variable names is minifiers mangling the toplevel scope.
// This took me three weeks to figure out how to do.
var wcln = function (fn, fnStr, td) {
    var dt = fn();
    var st = fn.toString();
    var ks = st.slice(st.indexOf('[') + 1, st.lastIndexOf(']')).replace(/ /g, '').split(',');
    for (var i = 0; i < dt.length; ++i) {
        var v = dt[i], k = ks[i];
        if (typeof v == 'function') {
            fnStr += ';' + k + '=';
            var st_1 = v.toString();
            if (v.prototype) {
                // for global objects
                if (st_1.indexOf('[native code]') != -1) {
                    var spInd = st_1.indexOf(' ', 8) + 1;
                    fnStr += st_1.slice(spInd, st_1.indexOf('(', spInd));
                }
                else {
                    fnStr += st_1;
                    for (var t in v.prototype)
                        fnStr += ';' + k + '.prototype.' + t + '=' + v.prototype[t].toString();
                }
            }
            else
                fnStr += st_1;
        }
        else
            td[k] = v;
    }
    return [fnStr, td];
};
var ch = [];
// clone bufs
var cbfs = function (v) {
    var tl = [];
    for (var k in v) {
        if (v[k] instanceof u8 || v[k] instanceof u16 || v[k] instanceof u32)
            tl.push((v[k] = new v[k].constructor(v[k])).buffer);
    }
    return tl;
};
// use a worker to execute code
var wrkr = function (fns, init, id, cb) {
    var _a;
    if (!ch[id]) {
        var fnStr = '', td_1 = {}, m = fns.length - 1;
        for (var i = 0; i < m; ++i)
            _a = wcln(fns[i], fnStr, td_1), fnStr = _a[0], td_1 = _a[1];
        ch[id] = wcln(fns[m], fnStr, td_1);
    }
    var td = mrg({}, ch[id][1]);
    return wk(ch[id][0] + ';onmessage=function(e){for(var k in e.data)self[k]=e.data[k];onmessage=' + init.toString() + '}', id, td, cbfs(td), cb);
};
// base async inflate fn
var bInflt = function () { return [u8, u16, u32, fleb, fdeb, clim, fl, fd, flrm, fdrm, rev, hMap, max, bits, bits16, shft, slc, inflt, inflateSync, pbf, gu8]; };
var bDflt = function () { return [u8, u16, u32, fleb, fdeb, clim, revfl, revfd, flm, flt, fdm, fdt, rev, deo, et, hMap, wbits, wbits16, hTree, ln, lc, clen, wfblk, wblk, shft, slc, dflt, dopt, deflateSync, pbf]; };
// gzip extra
var gze = function () { return [gzh, gzhl, wbytes, crc, crct]; };
// gunzip extra
var guze = function () { return [gzs, gzl]; };
// zlib extra
var zle = function () { return [zlh, wbytes, adler]; };
// unzlib extra
var zule = function () { return [zlv]; };
// post buf
var pbf = function (msg) { return postMessage(msg, [msg.buffer]); };
// get u8
var gu8 = function (o) { return o && o.size && new u8(o.size); };
// async helper
var cbify = function (dat, opts, fns, init, id, cb) {
    var w = wrkr(fns, init, id, function (err, dat) {
        w.terminate();
        cb(err, dat);
    });
    w.postMessage([dat, opts], opts.consume ? [dat.buffer] : []);
    return function () { w.terminate(); };
};
// auto stream
var astrm = function (strm) {
    strm.ondata = function (dat, final) { return postMessage([dat, final], [dat.buffer]); };
    return function (ev) { return strm.push(ev.data[0], ev.data[1]); };
};
// async stream attach
var astrmify = function (fns, strm, opts, init, id) {
    var t;
    var w = wrkr(fns, init, id, function (err, dat) {
        if (err)
            w.terminate(), strm.ondata.call(strm, err);
        else {
            if (dat[1])
                w.terminate();
            strm.ondata.call(strm, err, dat[0], dat[1]);
        }
    });
    w.postMessage(opts);
    strm.push = function (d, f) {
        if (t)
            throw 'stream finished';
        if (!strm.ondata)
            throw 'no stream handler';
        w.postMessage([d, t = f], [d.buffer]);
    };
    strm.terminate = function () { w.terminate(); };
};
// read 2 bytes
var b2 = function (d, b) { return d[b] | (d[b + 1] << 8); };
// read 4 bytes
var b4 = function (d, b) { return (d[b] | (d[b + 1] << 8) | (d[b + 2] << 16) | (d[b + 3] << 24)) >>> 0; };
var b8 = function (d, b) { return b4(d, b) + (b4(d, b + 4) * 4294967296); };
// write bytes
var wbytes = function (d, b, v) {
    for (; v; ++b)
        d[b] = v, v >>>= 8;
};
// gzip header
var gzh = function (c, o) {
    var fn = o.filename;
    c[0] = 31, c[1] = 139, c[2] = 8, c[8] = o.level < 2 ? 4 : o.level == 9 ? 2 : 0, c[9] = 3; // assume Unix
    if (o.mtime != 0)
        wbytes(c, 4, Math.floor(new Date(o.mtime || Date.now()) / 1000));
    if (fn) {
        c[3] = 8;
        for (var i = 0; i <= fn.length; ++i)
            c[i + 10] = fn.charCodeAt(i);
    }
};
// gzip footer: -8 to -4 = CRC, -4 to -0 is length
// gzip start
var gzs = function (d) {
    if (d[0] != 31 || d[1] != 139 || d[2] != 8)
        throw 'invalid gzip data';
    var flg = d[3];
    var st = 10;
    if (flg & 4)
        st += d[10] | (d[11] << 8) + 2;
    for (var zs = (flg >> 3 & 1) + (flg >> 4 & 1); zs > 0; zs -= !d[st++])
        ;
    return st + (flg & 2);
};
// gzip length
var gzl = function (d) {
    var l = d.length;
    return ((d[l - 4] | d[l - 3] << 8 | d[l - 2] << 16) | (d[l - 1] << 24)) >>> 0;
};
// gzip header length
var gzhl = function (o) { return 10 + ((o.filename && (o.filename.length + 1)) || 0); };
// zlib header
var zlh = function (c, o) {
    var lv = o.level, fl = lv == 0 ? 0 : lv < 6 ? 1 : lv == 9 ? 3 : 2;
    c[0] = 120, c[1] = (fl << 6) | (fl ? (32 - 2 * fl) : 1);
};
// zlib valid
var zlv = function (d) {
    if ((d[0] & 15) != 8 || (d[0] >>> 4) > 7 || ((d[0] << 8 | d[1]) % 31))
        throw 'invalid zlib data';
    if (d[1] & 32)
        throw 'invalid zlib data: preset dictionaries not supported';
};
function AsyncCmpStrm(opts, cb) {
    if (!cb && typeof opts == 'function')
        cb = opts, opts = {};
    this.ondata = cb;
    return opts;
}
// zlib footer: -4 to -0 is Adler32
/**
 * Streaming DEFLATE compression
 */
var Deflate = /*#__PURE__*/ (function () {
    function Deflate(opts, cb) {
        if (!cb && typeof opts == 'function')
            cb = opts, opts = {};
        this.ondata = cb;
        this.o = opts || {};
    }
    Deflate.prototype.p = function (c, f) {
        this.ondata(dopt(c, this.o, 0, 0, !f), f);
    };
    /**
     * Pushes a chunk to be deflated
     * @param chunk The chunk to push
     * @param final Whether this is the last chunk
     */
    Deflate.prototype.push = function (chunk, final) {
        if (this.d)
            throw 'stream finished';
        if (!this.ondata)
            throw 'no stream handler';
        this.d = final;
        this.p(chunk, final || false);
    };
    return Deflate;
}());

/**
 * Asynchronous streaming DEFLATE compression
 */
var AsyncDeflate = /*#__PURE__*/ (function () {
    function AsyncDeflate(opts, cb) {
        astrmify([
            bDflt,
            function () { return [astrm, Deflate]; }
        ], this, AsyncCmpStrm.call(this, opts, cb), function (ev) {
            var strm = new Deflate(ev.data);
            onmessage = astrm(strm);
        }, 6);
    }
    return AsyncDeflate;
}());

function deflate(data, opts, cb) {
    if (!cb)
        cb = opts, opts = {};
    if (typeof cb != 'function')
        throw 'no callback';
    return cbify(data, opts, [
        bDflt,
    ], function (ev) { return pbf(deflateSync(ev.data[0], ev.data[1])); }, 0, cb);
}
/**
 * Compresses data with DEFLATE without any wrapper
 * @param data The data to compress
 * @param opts The compression options
 * @returns The deflated version of the data
 */
function deflateSync(data, opts) {
    return dopt(data, opts || {}, 0, 0);
}
/**
 * Streaming DEFLATE decompression
 */
var Inflate = /*#__PURE__*/ (function () {
    /**
     * Creates an inflation stream
     * @param cb The callback to call whenever data is inflated
     */
    function Inflate(cb) {
        this.s = {};
        this.p = new u8(0);
        this.ondata = cb;
    }
    Inflate.prototype.e = function (c) {
        if (this.d)
            throw 'stream finished';
        if (!this.ondata)
            throw 'no stream handler';
        var l = this.p.length;
        var n = new u8(l + c.length);
        n.set(this.p), n.set(c, l), this.p = n;
    };
    Inflate.prototype.c = function (final) {
        this.d = this.s.i = final || false;
        var bts = this.s.b;
        var dt = inflt(this.p, this.o, this.s);
        this.ondata(slc(dt, bts, this.s.b), this.d);
        this.o = slc(dt, this.s.b - 32768), this.s.b = this.o.length;
        this.p = slc(this.p, (this.s.p / 8) | 0), this.s.p &= 7;
    };
    /**
     * Pushes a chunk to be inflated
     * @param chunk The chunk to push
     * @param final Whether this is the final chunk
     */
    Inflate.prototype.push = function (chunk, final) {
        this.e(chunk), this.c(final);
    };
    return Inflate;
}());

/**
 * Asynchronous streaming DEFLATE decompression
 */
var AsyncInflate = /*#__PURE__*/ (function () {
    /**
     * Creates an asynchronous inflation stream
     * @param cb The callback to call whenever data is deflated
     */
    function AsyncInflate(cb) {
        this.ondata = cb;
        astrmify([
            bInflt,
            function () { return [astrm, Inflate]; }
        ], this, 0, function () {
            var strm = new Inflate();
            onmessage = astrm(strm);
        }, 7);
    }
    return AsyncInflate;
}());

function inflate(data, opts, cb) {
    if (!cb)
        cb = opts, opts = {};
    if (typeof cb != 'function')
        throw 'no callback';
    return cbify(data, opts, [
        bInflt
    ], function (ev) { return pbf(inflateSync(ev.data[0], gu8(ev.data[1]))); }, 1, cb);
}
/**
 * Expands DEFLATE data with no wrapper
 * @param data The data to decompress
 * @param out Where to write the data. Saves memory if you know the decompressed size and provide an output buffer of that length.
 * @returns The decompressed version of the data
 */
function inflateSync(data, out) {
    return inflt(data, out);
}
// before you yell at me for not just using extends, my reason is that TS inheritance is hard to workerize.
/**
 * Streaming GZIP compression
 */
var Gzip = /*#__PURE__*/ (function () {
    function Gzip(opts, cb) {
        this.c = crc();
        this.l = 0;
        this.v = 1;
        Deflate.call(this, opts, cb);
    }
    /**
     * Pushes a chunk to be GZIPped
     * @param chunk The chunk to push
     * @param final Whether this is the last chunk
     */
    Gzip.prototype.push = function (chunk, final) {
        Deflate.prototype.push.call(this, chunk, final);
    };
    Gzip.prototype.p = function (c, f) {
        this.c.p(c);
        this.l += c.length;
        var raw = dopt(c, this.o, this.v && gzhl(this.o), f && 8, !f);
        if (this.v)
            gzh(raw, this.o), this.v = 0;
        if (f)
            wbytes(raw, raw.length - 8, this.c.d()), wbytes(raw, raw.length - 4, this.l);
        this.ondata(raw, f);
    };
    return Gzip;
}());

/**
 * Asynchronous streaming GZIP compression
 */
var AsyncGzip = /*#__PURE__*/ (function () {
    function AsyncGzip(opts, cb) {
        astrmify([
            bDflt,
            gze,
            function () { return [astrm, Deflate, Gzip]; }
        ], this, AsyncCmpStrm.call(this, opts, cb), function (ev) {
            var strm = new Gzip(ev.data);
            onmessage = astrm(strm);
        }, 8);
    }
    return AsyncGzip;
}());

function gzip(data, opts, cb) {
    if (!cb)
        cb = opts, opts = {};
    if (typeof cb != 'function')
        throw 'no callback';
    return cbify(data, opts, [
        bDflt,
        gze,
        function () { return [gzipSync]; }
    ], function (ev) { return pbf(gzipSync(ev.data[0], ev.data[1])); }, 2, cb);
}
/**
 * Compresses data with GZIP
 * @param data The data to compress
 * @param opts The compression options
 * @returns The gzipped version of the data
 */
function gzipSync(data, opts) {
    if (!opts)
        opts = {};
    var c = crc(), l = data.length;
    c.p(data);
    var d = dopt(data, opts, gzhl(opts), 8), s = d.length;
    return gzh(d, opts), wbytes(d, s - 8, c.d()), wbytes(d, s - 4, l), d;
}
/**
 * Streaming GZIP decompression
 */
var Gunzip = /*#__PURE__*/ (function () {
    /**
     * Creates a GUNZIP stream
     * @param cb The callback to call whenever data is inflated
     */
    function Gunzip(cb) {
        this.v = 1;
        Inflate.call(this, cb);
    }
    /**
     * Pushes a chunk to be GUNZIPped
     * @param chunk The chunk to push
     * @param final Whether this is the last chunk
     */
    Gunzip.prototype.push = function (chunk, final) {
        Inflate.prototype.e.call(this, chunk);
        if (this.v) {
            var s = this.p.length > 3 ? gzs(this.p) : 4;
            if (s >= this.p.length && !final)
                return;
            this.p = this.p.subarray(s), this.v = 0;
        }
        if (final) {
            if (this.p.length < 8)
                throw 'invalid gzip stream';
            this.p = this.p.subarray(0, -8);
        }
        // necessary to prevent TS from using the closure value
        // This allows for workerization to function correctly
        Inflate.prototype.c.call(this, final);
    };
    return Gunzip;
}());

/**
 * Asynchronous streaming GZIP decompression
 */
var AsyncGunzip = /*#__PURE__*/ (function () {
    /**
     * Creates an asynchronous GUNZIP stream
     * @param cb The callback to call whenever data is deflated
     */
    function AsyncGunzip(cb) {
        this.ondata = cb;
        astrmify([
            bInflt,
            guze,
            function () { return [astrm, Inflate, Gunzip]; }
        ], this, 0, function () {
            var strm = new Gunzip();
            onmessage = astrm(strm);
        }, 9);
    }
    return AsyncGunzip;
}());

function gunzip(data, opts, cb) {
    if (!cb)
        cb = opts, opts = {};
    if (typeof cb != 'function')
        throw 'no callback';
    return cbify(data, opts, [
        bInflt,
        guze,
        function () { return [gunzipSync]; }
    ], function (ev) { return pbf(gunzipSync(ev.data[0])); }, 3, cb);
}
/**
 * Expands GZIP data
 * @param data The data to decompress
 * @param out Where to write the data. GZIP already encodes the output size, so providing this doesn't save memory.
 * @returns The decompressed version of the data
 */
function gunzipSync(data, out) {
    return inflt(data.subarray(gzs(data), -8), out || new u8(gzl(data)));
}
/**
 * Streaming Zlib compression
 */
var Zlib = /*#__PURE__*/ (function () {
    function Zlib(opts, cb) {
        this.c = adler();
        this.v = 1;
        Deflate.call(this, opts, cb);
    }
    /**
     * Pushes a chunk to be zlibbed
     * @param chunk The chunk to push
     * @param final Whether this is the last chunk
     */
    Zlib.prototype.push = function (chunk, final) {
        Deflate.prototype.push.call(this, chunk, final);
    };
    Zlib.prototype.p = function (c, f) {
        this.c.p(c);
        var raw = dopt(c, this.o, this.v && 2, f && 4, !f);
        if (this.v)
            zlh(raw, this.o), this.v = 0;
        if (f)
            wbytes(raw, raw.length - 4, this.c.d());
        this.ondata(raw, f);
    };
    return Zlib;
}());

/**
 * Asynchronous streaming Zlib compression
 */
var AsyncZlib = /*#__PURE__*/ (function () {
    function AsyncZlib(opts, cb) {
        astrmify([
            bDflt,
            zle,
            function () { return [astrm, Deflate, Zlib]; }
        ], this, AsyncCmpStrm.call(this, opts, cb), function (ev) {
            var strm = new Zlib(ev.data);
            onmessage = astrm(strm);
        }, 10);
    }
    return AsyncZlib;
}());

function zlib(data, opts, cb) {
    if (!cb)
        cb = opts, opts = {};
    if (typeof cb != 'function')
        throw 'no callback';
    return cbify(data, opts, [
        bDflt,
        zle,
        function () { return [zlibSync]; }
    ], function (ev) { return pbf(zlibSync(ev.data[0], ev.data[1])); }, 4, cb);
}
/**
 * Compress data with Zlib
 * @param data The data to compress
 * @param opts The compression options
 * @returns The zlib-compressed version of the data
 */
function zlibSync(data, opts) {
    if (!opts)
        opts = {};
    var a = adler();
    a.p(data);
    var d = dopt(data, opts, 2, 4);
    return zlh(d, opts), wbytes(d, d.length - 4, a.d()), d;
}
/**
 * Streaming Zlib decompression
 */
var Unzlib = /*#__PURE__*/ (function () {
    /**
     * Creates a Zlib decompression stream
     * @param cb The callback to call whenever data is inflated
     */
    function Unzlib(cb) {
        this.v = 1;
        Inflate.call(this, cb);
    }
    /**
     * Pushes a chunk to be unzlibbed
     * @param chunk The chunk to push
     * @param final Whether this is the last chunk
     */
    Unzlib.prototype.push = function (chunk, final) {
        Inflate.prototype.e.call(this, chunk);
        if (this.v) {
            if (this.p.length < 2 && !final)
                return;
            this.p = this.p.subarray(2), this.v = 0;
        }
        if (final) {
            if (this.p.length < 4)
                throw 'invalid zlib stream';
            this.p = this.p.subarray(0, -4);
        }
        // necessary to prevent TS from using the closure value
        // This allows for workerization to function correctly
        Inflate.prototype.c.call(this, final);
    };
    return Unzlib;
}());

/**
 * Asynchronous streaming Zlib decompression
 */
var AsyncUnzlib = /*#__PURE__*/ (function () {
    /**
     * Creates an asynchronous Zlib decompression stream
     * @param cb The callback to call whenever data is deflated
     */
    function AsyncUnzlib(cb) {
        this.ondata = cb;
        astrmify([
            bInflt,
            zule,
            function () { return [astrm, Inflate, Unzlib]; }
        ], this, 0, function () {
            var strm = new Unzlib();
            onmessage = astrm(strm);
        }, 11);
    }
    return AsyncUnzlib;
}());

function unzlib(data, opts, cb) {
    if (!cb)
        cb = opts, opts = {};
    if (typeof cb != 'function')
        throw 'no callback';
    return cbify(data, opts, [
        bInflt,
        zule,
        function () { return [unzlibSync]; }
    ], function (ev) { return pbf(unzlibSync(ev.data[0], gu8(ev.data[1]))); }, 5, cb);
}
/**
 * Expands Zlib data
 * @param data The data to decompress
 * @param out Where to write the data. Saves memory if you know the decompressed size and provide an output buffer of that length.
 * @returns The decompressed version of the data
 */
function unzlibSync(data, out) {
    return inflt((zlv(data), data.subarray(2, -4)), out);
}
// Default algorithm for compression (used because having a known output size allows faster decompression)

// Default algorithm for compression (used because having a known output size allows faster decompression)

/**
 * Streaming GZIP, Zlib, or raw DEFLATE decompression
 */
var Decompress = /*#__PURE__*/ (function () {
    /**
     * Creates a decompression stream
     * @param cb The callback to call whenever data is decompressed
     */
    function Decompress(cb) {
        this.G = Gunzip;
        this.I = Inflate;
        this.Z = Unzlib;
        this.ondata = cb;
    }
    /**
     * Pushes a chunk to be decompressed
     * @param chunk The chunk to push
     * @param final Whether this is the last chunk
     */
    Decompress.prototype.push = function (chunk, final) {
        if (!this.ondata)
            throw 'no stream handler';
        if (!this.s) {
            if (this.p && this.p.length) {
                var n = new u8(this.p.length + chunk.length);
                n.set(this.p), n.set(chunk, this.p.length);
            }
            else
                this.p = chunk;
            if (this.p.length > 2) {
                var _this_1 = this;
                var cb = function () { _this_1.ondata.apply(_this_1, arguments); };
                this.s = (this.p[0] == 31 && this.p[1] == 139 && this.p[2] == 8)
                    ? new this.G(cb)
                    : ((this.p[0] & 15) != 8 || (this.p[0] >> 4) > 7 || ((this.p[0] << 8 | this.p[1]) % 31))
                        ? new this.I(cb)
                        : new this.Z(cb);
                this.s.push(this.p, final);
                this.p = null;
            }
        }
        else
            this.s.push(chunk, final);
    };
    return Decompress;
}());

/**
 * Asynchronous streaming GZIP, Zlib, or raw DEFLATE decompression
 */
var AsyncDecompress = /*#__PURE__*/ (function () {
    /**
   * Creates an asynchronous decompression stream
   * @param cb The callback to call whenever data is decompressed
   */
    function AsyncDecompress(cb) {
        this.G = AsyncGunzip;
        this.I = AsyncInflate;
        this.Z = AsyncUnzlib;
        this.ondata = cb;
    }
    /**
     * Pushes a chunk to be decompressed
     * @param chunk The chunk to push
     * @param final Whether this is the last chunk
     */
    AsyncDecompress.prototype.push = function (chunk, final) {
        Decompress.prototype.push.call(this, chunk, final);
    };
    return AsyncDecompress;
}());

function decompress(data, opts, cb) {
    if (!cb)
        cb = opts, opts = {};
    if (typeof cb != 'function')
        throw 'no callback';
    return (data[0] == 31 && data[1] == 139 && data[2] == 8)
        ? gunzip(data, opts, cb)
        : ((data[0] & 15) != 8 || (data[0] >> 4) > 7 || ((data[0] << 8 | data[1]) % 31))
            ? inflate(data, opts, cb)
            : unzlib(data, opts, cb);
}
/**
 * Expands compressed GZIP, Zlib, or raw DEFLATE data, automatically detecting the format
 * @param data The data to decompress
 * @param out Where to write the data. Saves memory if you know the decompressed size and provide an output buffer of that length.
 * @returns The decompressed version of the data
 */
function decompressSync(data, out) {
    return (data[0] == 31 && data[1] == 139 && data[2] == 8)
        ? gunzipSync(data, out)
        : ((data[0] & 15) != 8 || (data[0] >> 4) > 7 || ((data[0] << 8 | data[1]) % 31))
            ? inflateSync(data, out)
            : unzlibSync(data, out);
}
// flatten a directory structure
var fltn = function (d, p, t, o) {
    for (var k in d) {
        var val = d[k], n = p + k;
        if (val instanceof u8)
            t[n] = [val, o];
        else if (Array.isArray(val))
            t[n] = [val[0], mrg(o, val[1])];
        else
            fltn(val, n + '/', t, o);
    }
};
// text encoder
var te = typeof TextEncoder != 'undefined' && /*#__PURE__*/ new TextEncoder();
// text decoder
var td = typeof TextDecoder != 'undefined' && /*#__PURE__*/ new TextDecoder();
// text decoder stream
var tds = 0;
try {
    td.decode(et, { stream: true });
    tds = 1;
}
catch (e) { }
// decode UTF8
var dutf8 = function (d) {
    for (var r = '', i = 0;;) {
        var c = d[i++];
        var eb = (c > 127) + (c > 223) + (c > 239);
        if (i + eb > d.length)
            return [r, slc(d, i - 1)];
        if (!eb)
            r += String.fromCharCode(c);
        else if (eb == 3) {
            c = ((c & 15) << 18 | (d[i++] & 63) << 12 | (d[i++] & 63) << 6 | (d[i++] & 63)) - 65536,
                r += String.fromCharCode(55296 | (c >> 10), 56320 | (c & 1023));
        }
        else if (eb & 1)
            r += String.fromCharCode((c & 31) << 6 | (d[i++] & 63));
        else
            r += String.fromCharCode((c & 15) << 12 | (d[i++] & 63) << 6 | (d[i++] & 63));
    }
};
/**
 * Streaming UTF-8 decoding
 */
var DecodeUTF8 = /*#__PURE__*/ (function () {
    /**
     * Creates a UTF-8 decoding stream
     * @param cb The callback to call whenever data is decoded
     */
    function DecodeUTF8(cb) {
        this.ondata = cb;
        if (tds)
            this.t = new TextDecoder();
        else
            this.p = et;
    }
    /**
     * Pushes a chunk to be decoded from UTF-8 binary
     * @param chunk The chunk to push
     * @param final Whether this is the last chunk
     */
    DecodeUTF8.prototype.push = function (chunk, final) {
        if (!this.ondata)
            throw 'no callback';
        final = !!final;
        if (this.t) {
            this.ondata(this.t.decode(chunk, { stream: true }), final);
            if (final) {
                if (this.t.decode().length)
                    throw 'invalid utf-8 data';
                this.t = null;
            }
            return;
        }
        if (!this.p)
            throw 'stream finished';
        var dat = new u8(this.p.length + chunk.length);
        dat.set(this.p);
        dat.set(chunk, this.p.length);
        var _a = dutf8(dat), ch = _a[0], np = _a[1];
        if (final) {
            if (np.length)
                throw 'invalid utf-8 data';
            this.p = null;
        }
        else
            this.p = np;
        this.ondata(ch, final);
    };
    return DecodeUTF8;
}());

/**
 * Streaming UTF-8 encoding
 */
var EncodeUTF8 = /*#__PURE__*/ (function () {
    /**
     * Creates a UTF-8 decoding stream
     * @param cb The callback to call whenever data is encoded
     */
    function EncodeUTF8(cb) {
        this.ondata = cb;
    }
    /**
     * Pushes a chunk to be encoded to UTF-8
     * @param chunk The string data to push
     * @param final Whether this is the last chunk
     */
    EncodeUTF8.prototype.push = function (chunk, final) {
        if (!this.ondata)
            throw 'no callback';
        if (this.d)
            throw 'stream finished';
        this.ondata(strToU8(chunk), this.d = final || false);
    };
    return EncodeUTF8;
}());

/**
 * Converts a string into a Uint8Array for use with compression/decompression methods
 * @param str The string to encode
 * @param latin1 Whether or not to interpret the data as Latin-1. This should
 *               not need to be true unless decoding a binary string.
 * @returns The string encoded in UTF-8/Latin-1 binary
 */
function strToU8(str, latin1) {
    if (latin1) {
        var ar_1 = new u8(str.length);
        for (var i = 0; i < str.length; ++i)
            ar_1[i] = str.charCodeAt(i);
        return ar_1;
    }
    if (te)
        return te.encode(str);
    var l = str.length;
    var ar = new u8(str.length + (str.length >> 1));
    var ai = 0;
    var w = function (v) { ar[ai++] = v; };
    for (var i = 0; i < l; ++i) {
        if (ai + 5 > ar.length) {
            var n = new u8(ai + 8 + ((l - i) << 1));
            n.set(ar);
            ar = n;
        }
        var c = str.charCodeAt(i);
        if (c < 128 || latin1)
            w(c);
        else if (c < 2048)
            w(192 | (c >> 6)), w(128 | (c & 63));
        else if (c > 55295 && c < 57344)
            c = 65536 + (c & 1023 << 10) | (str.charCodeAt(++i) & 1023),
                w(240 | (c >> 18)), w(128 | ((c >> 12) & 63)), w(128 | ((c >> 6) & 63)), w(128 | (c & 63));
        else
            w(224 | (c >> 12)), w(128 | ((c >> 6) & 63)), w(128 | (c & 63));
    }
    return slc(ar, 0, ai);
}
/**
 * Converts a Uint8Array to a string
 * @param dat The data to decode to string
 * @param latin1 Whether or not to interpret the data as Latin-1. This should
 *               not need to be true unless encoding to binary string.
 * @returns The original UTF-8/Latin-1 string
 */
function strFromU8(dat, latin1) {
    if (latin1) {
        var r = '';
        for (var i = 0; i < dat.length; i += 16384)
            r += String.fromCharCode.apply(null, dat.subarray(i, i + 16384));
        return r;
    }
    else if (td)
        return td.decode(dat);
    else {
        var _a = dutf8(dat), out = _a[0], ext = _a[1];
        if (ext.length)
            throw 'invalid utf-8 data';
        return out;
    }
}
;
// deflate bit flag
var dbf = function (l) { return l == 1 ? 3 : l < 6 ? 2 : l == 9 ? 1 : 0; };
// skip local zip header
var slzh = function (d, b) { return b + 30 + b2(d, b + 26) + b2(d, b + 28); };
// read zip header
var zh = function (d, b, z) {
    var fnl = b2(d, b + 28), fn = strFromU8(d.subarray(b + 46, b + 46 + fnl), !(b2(d, b + 8) & 2048)), es = b + 46 + fnl, bs = b4(d, b + 20);
    var _a = z && bs == 4294967295 ? z64e(d, es) : [bs, b4(d, b + 24), b4(d, b + 42)], sc = _a[0], su = _a[1], off = _a[2];
    return [b2(d, b + 10), sc, su, fn, es + b2(d, b + 30) + b2(d, b + 32), off];
};
// read zip64 extra field
var z64e = function (d, b) {
    for (; b2(d, b) != 1; b += 4 + b2(d, b + 2))
        ;
    return [b8(d, b + 12), b8(d, b + 4), b8(d, b + 20)];
};
// extra field length
var exfl = function (ex) {
    var le = 0;
    if (ex) {
        for (var k in ex) {
            var l = ex[k].length;
            if (l > 65535)
                throw 'extra field too long';
            le += l + 4;
        }
    }
    return le;
};
// write zip header
var wzh = function (d, b, f, fn, u, c, ce, co) {
    var fl = fn.length, ex = f.extra, col = co && co.length;
    var exl = exfl(ex);
    wbytes(d, b, ce != null ? 0x2014B50 : 0x4034B50), b += 4;
    if (ce != null)
        d[b++] = 20, d[b++] = f.os;
    d[b] = 20, b += 2; // spec compliance? what's that?
    d[b++] = (f.flag << 1) | (c == null && 8), d[b++] = u && 8;
    d[b++] = f.compression & 255, d[b++] = f.compression >> 8;
    var dt = new Date(f.mtime == null ? Date.now() : f.mtime), y = dt.getFullYear() - 1980;
    if (y < 0 || y > 119)
        throw 'date not in range 1980-2099';
    wbytes(d, b, (y << 25) | ((dt.getMonth() + 1) << 21) | (dt.getDate() << 16) | (dt.getHours() << 11) | (dt.getMinutes() << 5) | (dt.getSeconds() >>> 1)), b += 4;
    if (c != null) {
        wbytes(d, b, f.crc);
        wbytes(d, b + 4, c);
        wbytes(d, b + 8, f.size);
    }
    wbytes(d, b + 12, fl);
    wbytes(d, b + 14, exl), b += 16;
    if (ce != null) {
        wbytes(d, b, col);
        wbytes(d, b + 6, f.attrs);
        wbytes(d, b + 10, ce), b += 14;
    }
    d.set(fn, b);
    b += fl;
    if (exl) {
        for (var k in ex) {
            var exf = ex[k], l = exf.length;
            wbytes(d, b, +k);
            wbytes(d, b + 2, l);
            d.set(exf, b + 4), b += 4 + l;
        }
    }
    if (col)
        d.set(co, b), b += col;
    return b;
};
// write zip footer (end of central directory)
var wzf = function (o, b, c, d, e) {
    wbytes(o, b, 0x6054B50); // skip disk
    wbytes(o, b + 8, c);
    wbytes(o, b + 10, c);
    wbytes(o, b + 12, d);
    wbytes(o, b + 16, e);
};
/**
 * A pass-through stream to keep data uncompressed in a ZIP archive.
 */
var ZipPassThrough = /*#__PURE__*/ (function () {
    /**
     * Creates a pass-through stream that can be added to ZIP archives
     * @param filename The filename to associate with this data stream
     */
    function ZipPassThrough(filename) {
        this.filename = filename;
        this.c = crc();
        this.size = 0;
        this.compression = 0;
    }
    /**
     * Processes a chunk and pushes to the output stream. You can override this
     * method in a subclass for custom behavior, but by default this passes
     * the data through. You must call this.ondata(err, chunk, final) at some
     * point in this method.
     * @param chunk The chunk to process
     * @param final Whether this is the last chunk
     */
    ZipPassThrough.prototype.process = function (chunk, final) {
        this.ondata(null, chunk, final);
    };
    /**
     * Pushes a chunk to be added. If you are subclassing this with a custom
     * compression algorithm, note that you must push data from the source
     * file only, pre-compression.
     * @param chunk The chunk to push
     * @param final Whether this is the last chunk
     */
    ZipPassThrough.prototype.push = function (chunk, final) {
        if (!this.ondata)
            throw 'no callback - add to ZIP archive before pushing';
        this.c.p(chunk);
        this.size += chunk.length;
        if (final)
            this.crc = this.c.d();
        this.process(chunk, final || false);
    };
    return ZipPassThrough;
}());

// I don't extend because TypeScript extension adds 1kB of runtime bloat
/**
 * Streaming DEFLATE compression for ZIP archives. Prefer using AsyncZipDeflate
 * for better performance
 */
var ZipDeflate = /*#__PURE__*/ (function () {
    /**
     * Creates a DEFLATE stream that can be added to ZIP archives
     * @param filename The filename to associate with this data stream
     * @param opts The compression options
     */
    function ZipDeflate(filename, opts) {
        var _this_1 = this;
        if (!opts)
            opts = {};
        ZipPassThrough.call(this, filename);
        this.d = new Deflate(opts, function (dat, final) {
            _this_1.ondata(null, dat, final);
        });
        this.compression = 8;
        this.flag = dbf(opts.level);
    }
    ZipDeflate.prototype.process = function (chunk, final) {
        try {
            this.d.push(chunk, final);
        }
        catch (e) {
            this.ondata(e, null, final);
        }
    };
    /**
     * Pushes a chunk to be deflated
     * @param chunk The chunk to push
     * @param final Whether this is the last chunk
     */
    ZipDeflate.prototype.push = function (chunk, final) {
        ZipPassThrough.prototype.push.call(this, chunk, final);
    };
    return ZipDeflate;
}());

/**
 * Asynchronous streaming DEFLATE compression for ZIP archives
 */
var AsyncZipDeflate = /*#__PURE__*/ (function () {
    /**
     * Creates a DEFLATE stream that can be added to ZIP archives
     * @param filename The filename to associate with this data stream
     * @param opts The compression options
     */
    function AsyncZipDeflate(filename, opts) {
        var _this_1 = this;
        if (!opts)
            opts = {};
        ZipPassThrough.call(this, filename);
        this.d = new AsyncDeflate(opts, function (err, dat, final) {
            _this_1.ondata(err, dat, final);
        });
        this.compression = 8;
        this.flag = dbf(opts.level);
        this.terminate = this.d.terminate;
    }
    AsyncZipDeflate.prototype.process = function (chunk, final) {
        this.d.push(chunk, final);
    };
    /**
     * Pushes a chunk to be deflated
     * @param chunk The chunk to push
     * @param final Whether this is the last chunk
     */
    AsyncZipDeflate.prototype.push = function (chunk, final) {
        ZipPassThrough.prototype.push.call(this, chunk, final);
    };
    return AsyncZipDeflate;
}());

// TODO: Better tree shaking
/**
 * A zippable archive to which files can incrementally be added
 */
var Zip = /*#__PURE__*/ (function () {
    /**
     * Creates an empty ZIP archive to which files can be added
     * @param cb The callback to call whenever data for the generated ZIP archive
     *           is available
     */
    function Zip(cb) {
        this.ondata = cb;
        this.u = [];
        this.d = 1;
    }
    /**
     * Adds a file to the ZIP archive
     * @param file The file stream to add
     */
    Zip.prototype.add = function (file) {
        var _this_1 = this;
        if (this.d & 2)
            throw 'stream finished';
        var f = strToU8(file.filename), fl = f.length;
        var com = file.comment, o = com && strToU8(com);
        var u = fl != file.filename.length || (o && (com.length != o.length));
        var hl = fl + exfl(file.extra) + 30;
        if (fl > 65535)
            throw 'filename too long';
        var header = new u8(hl);
        wzh(header, 0, file, f, u);
        var chks = [header];
        var pAll = function () {
            for (var _i = 0, chks_1 = chks; _i < chks_1.length; _i++) {
                var chk = chks_1[_i];
                _this_1.ondata(null, chk, false);
            }
            chks = [];
        };
        var tr = this.d;
        this.d = 0;
        var ind = this.u.length;
        var uf = mrg(file, {
            f: f,
            u: u,
            o: o,
            t: function () {
                if (file.terminate)
                    file.terminate();
            },
            r: function () {
                pAll();
                if (tr) {
                    var nxt = _this_1.u[ind + 1];
                    if (nxt)
                        nxt.r();
                    else
                        _this_1.d = 1;
                }
                tr = 1;
            }
        });
        var cl = 0;
        file.ondata = function (err, dat, final) {
            if (err) {
                _this_1.ondata(err, dat, final);
                _this_1.terminate();
            }
            else {
                cl += dat.length;
                chks.push(dat);
                if (final) {
                    var dd = new u8(16);
                    wbytes(dd, 0, 0x8074B50);
                    wbytes(dd, 4, file.crc);
                    wbytes(dd, 8, cl);
                    wbytes(dd, 12, file.size);
                    chks.push(dd);
                    uf.c = cl, uf.b = hl + cl + 16, uf.crc = file.crc, uf.size = file.size;
                    if (tr)
                        uf.r();
                    tr = 1;
                }
                else if (tr)
                    pAll();
            }
        };
        this.u.push(uf);
    };
    /**
     * Ends the process of adding files and prepares to emit the final chunks.
     * This *must* be called after adding all desired files for the resulting
     * ZIP file to work properly.
     */
    Zip.prototype.end = function () {
        var _this_1 = this;
        if (this.d & 2) {
            if (this.d & 1)
                throw 'stream finishing';
            throw 'stream finished';
        }
        if (this.d)
            this.e();
        else
            this.u.push({
                r: function () {
                    if (!(_this_1.d & 1))
                        return;
                    _this_1.u.splice(-1, 1);
                    _this_1.e();
                },
                t: function () { }
            });
        this.d = 3;
    };
    Zip.prototype.e = function () {
        var bt = 0, l = 0, tl = 0;
        for (var _i = 0, _a = this.u; _i < _a.length; _i++) {
            var f = _a[_i];
            tl += 46 + f.f.length + exfl(f.extra) + (f.o ? f.o.length : 0);
        }
        var out = new u8(tl + 22);
        for (var _b = 0, _c = this.u; _b < _c.length; _b++) {
            var f = _c[_b];
            wzh(out, bt, f, f.f, f.u, f.c, l, f.o);
            bt += 46 + f.f.length + exfl(f.extra) + (f.o ? f.o.length : 0), l += f.b;
        }
        wzf(out, bt, this.u.length, tl, l);
        this.ondata(null, out, true);
        this.d = 2;
    };
    /**
     * A method to terminate any internal workers used by the stream. Subsequent
     * calls to add() will fail.
     */
    Zip.prototype.terminate = function () {
        for (var _i = 0, _a = this.u; _i < _a.length; _i++) {
            var f = _a[_i];
            f.t();
        }
        this.d = 2;
    };
    return Zip;
}());

function zip(data, opts, cb) {
    if (!cb)
        cb = opts, opts = {};
    if (typeof cb != 'function')
        throw 'no callback';
    var r = {};
    fltn(data, '', r, opts);
    var k = Object.keys(r);
    var lft = k.length, o = 0, tot = 0;
    var slft = lft, files = new Array(lft);
    var term = [];
    var tAll = function () {
        for (var i = 0; i < term.length; ++i)
            term[i]();
    };
    var cbf = function () {
        var out = new u8(tot + 22), oe = o, cdl = tot - o;
        tot = 0;
        for (var i = 0; i < slft; ++i) {
            var f = files[i];
            try {
                var l = f.c.length;
                wzh(out, tot, f, f.f, f.u, l);
                var badd = 30 + f.f.length + exfl(f.extra);
                var loc = tot + badd;
                out.set(f.c, loc);
                wzh(out, o, f, f.f, f.u, l, tot, f.m), o += 16 + badd + (f.m ? f.m.length : 0), tot = loc + l;
            }
            catch (e) {
                return cb(e, null);
            }
        }
        wzf(out, o, files.length, cdl, oe);
        cb(null, out);
    };
    if (!lft)
        cbf();
    var _loop_1 = function (i) {
        var fn = k[i];
        var _a = r[fn], file = _a[0], p = _a[1];
        var c = crc(), size = file.length;
        c.p(file);
        var f = strToU8(fn), s = f.length;
        var com = p.comment, m = com && strToU8(com), ms = m && m.length;
        var exl = exfl(p.extra);
        var compression = p.level == 0 ? 0 : 8;
        var cbl = function (e, d) {
            if (e) {
                tAll();
                cb(e, null);
            }
            else {
                var l = d.length;
                files[i] = mrg(p, {
                    size: size,
                    crc: c.d(),
                    c: d,
                    f: f,
                    m: m,
                    u: s != fn.length || (m && (com.length != ms)),
                    compression: compression
                });
                o += 30 + s + exl + l;
                tot += 76 + 2 * (s + exl) + (ms || 0) + l;
                if (!--lft)
                    cbf();
            }
        };
        if (s > 65535)
            cbl('filename too long', null);
        if (!compression)
            cbl(null, file);
        else if (size < 160000) {
            try {
                cbl(null, deflateSync(file, p));
            }
            catch (e) {
                cbl(e, null);
            }
        }
        else
            term.push(deflate(file, p, cbl));
    };
    // Cannot use lft because it can decrease
    for (var i = 0; i < slft; ++i) {
        _loop_1(i);
    }
    return tAll;
}
/**
 * Synchronously creates a ZIP file. Prefer using `zip` for better performance
 * with more than one file.
 * @param data The directory structure for the ZIP archive
 * @param opts The main options, merged with per-file options
 * @returns The generated ZIP archive
 */
function zipSync(data, opts) {
    if (!opts)
        opts = {};
    var r = {};
    var files = [];
    fltn(data, '', r, opts);
    var o = 0;
    var tot = 0;
    for (var fn in r) {
        var _a = r[fn], file = _a[0], p = _a[1];
        var compression = p.level == 0 ? 0 : 8;
        var f = strToU8(fn), s = f.length;
        var com = p.comment, m = com && strToU8(com), ms = m && m.length;
        var exl = exfl(p.extra);
        if (s > 65535)
            throw 'filename too long';
        var d = compression ? deflateSync(file, p) : file, l = d.length;
        var c = crc();
        c.p(file);
        files.push(mrg(p, {
            size: file.length,
            crc: c.d(),
            c: d,
            f: f,
            m: m,
            u: s != fn.length || (m && (com.length != ms)),
            o: o,
            compression: compression
        }));
        o += 30 + s + exl + l;
        tot += 76 + 2 * (s + exl) + (ms || 0) + l;
    }
    var out = new u8(tot + 22), oe = o, cdl = tot - o;
    for (var i = 0; i < files.length; ++i) {
        var f = files[i];
        wzh(out, f.o, f, f.f, f.u, f.c.length);
        var badd = 30 + f.f.length + exfl(f.extra);
        out.set(f.c, f.o + badd);
        wzh(out, o, f, f.f, f.u, f.c.length, f.o, f.m), o += 16 + badd + (f.m ? f.m.length : 0);
    }
    wzf(out, o, files.length, cdl, oe);
    return out;
}
/**
 * Streaming pass-through decompression for ZIP archives
 */
var UnzipPassThrough = /*#__PURE__*/ (function () {
    function UnzipPassThrough() {
    }
    UnzipPassThrough.prototype.push = function (data, final) {
        this.ondata(null, data, final);
    };
    UnzipPassThrough.compression = 0;
    return UnzipPassThrough;
}());

/**
 * Streaming DEFLATE decompression for ZIP archives. Prefer AsyncZipInflate for
 * better performance.
 */
var UnzipInflate = /*#__PURE__*/ (function () {
    /**
     * Creates a DEFLATE decompression that can be used in ZIP archives
     */
    function UnzipInflate() {
        var _this_1 = this;
        this.i = new Inflate(function (dat, final) {
            _this_1.ondata(null, dat, final);
        });
    }
    UnzipInflate.prototype.push = function (data, final) {
        try {
            this.i.push(data, final);
        }
        catch (e) {
            this.ondata(e, data, final);
        }
    };
    UnzipInflate.compression = 8;
    return UnzipInflate;
}());

/**
 * Asynchronous streaming DEFLATE decompression for ZIP archives
 */
var AsyncUnzipInflate = /*#__PURE__*/ (function () {
    /**
     * Creates a DEFLATE decompression that can be used in ZIP archives
     */
    function AsyncUnzipInflate(_, sz) {
        var _this_1 = this;
        if (sz < 320000) {
            this.i = new Inflate(function (dat, final) {
                _this_1.ondata(null, dat, final);
            });
        }
        else {
            this.i = new AsyncInflate(function (err, dat, final) {
                _this_1.ondata(err, dat, final);
            });
            this.terminate = this.i.terminate;
        }
    }
    AsyncUnzipInflate.prototype.push = function (data, final) {
        if (this.i.terminate)
            data = slc(data, 0);
        this.i.push(data, final);
    };
    AsyncUnzipInflate.compression = 8;
    return AsyncUnzipInflate;
}());

/**
 * A ZIP archive decompression stream that emits files as they are discovered
 */
var Unzip = /*#__PURE__*/ (function () {
    /**
     * Creates a ZIP decompression stream
     * @param cb The callback to call whenever a file in the ZIP archive is found
     */
    function Unzip(cb) {
        this.onfile = cb;
        this.k = [];
        this.o = {
            0: UnzipPassThrough
        };
        this.p = et;
    }
    /**
     * Pushes a chunk to be unzipped
     * @param chunk The chunk to push
     * @param final Whether this is the last chunk
     */
    Unzip.prototype.push = function (chunk, final) {
        var _this_1 = this;
        if (!this.onfile)
            throw 'no callback';
        if (!this.p)
            throw 'stream finished';
        if (this.c > 0) {
            var len = Math.min(this.c, chunk.length);
            var toAdd = chunk.subarray(0, len);
            this.c -= len;
            if (this.d)
                this.d.push(toAdd, !this.c);
            else
                this.k[0].push(toAdd);
            chunk = chunk.subarray(len);
            if (chunk.length)
                return this.push(chunk, final);
        }
        else {
            var f = 0, i = 0, is = void 0, buf = void 0;
            if (!this.p.length)
                buf = chunk;
            else if (!chunk.length)
                buf = this.p;
            else {
                buf = new u8(this.p.length + chunk.length);
                buf.set(this.p), buf.set(chunk, this.p.length);
            }
            var l = buf.length, oc = this.c, add = oc && this.d;
            var _loop_2 = function () {
                var _a;
                var sig = b4(buf, i);
                if (sig == 0x4034B50) {
                    f = 1, is = i;
                    this_1.d = null;
                    this_1.c = 0;
                    var bf = b2(buf, i + 6), cmp_1 = b2(buf, i + 8), u = bf & 2048, dd = bf & 8, fnl = b2(buf, i + 26), es = b2(buf, i + 28);
                    if (l > i + 30 + fnl + es) {
                        var chks_2 = [];
                        this_1.k.unshift(chks_2);
                        f = 2;
                        var sc_1 = b4(buf, i + 18), su_1 = b4(buf, i + 22);
                        var fn_1 = strFromU8(buf.subarray(i + 30, i += 30 + fnl), !u);
                        if (sc_1 == 4294967295) {
                            _a = dd ? [-2] : z64e(buf, i), sc_1 = _a[0], su_1 = _a[1];
                        }
                        else if (dd)
                            sc_1 = -1;
                        i += es;
                        this_1.c = sc_1;
                        var d_1;
                        var file_1 = {
                            name: fn_1,
                            compression: cmp_1,
                            start: function () {
                                if (!file_1.ondata)
                                    throw 'no callback';
                                if (!sc_1)
                                    file_1.ondata(null, et, true);
                                else {
                                    var ctr = _this_1.o[cmp_1];
                                    if (!ctr)
                                        throw 'unknown compression type ' + cmp_1;
                                    d_1 = sc_1 < 0 ? new ctr(fn_1) : new ctr(fn_1, sc_1, su_1);
                                    d_1.ondata = function (err, dat, final) { file_1.ondata(err, dat, final); };
                                    for (var _i = 0, chks_3 = chks_2; _i < chks_3.length; _i++) {
                                        var dat = chks_3[_i];
                                        d_1.push(dat, false);
                                    }
                                    if (_this_1.k[0] == chks_2 && _this_1.c)
                                        _this_1.d = d_1;
                                    else
                                        d_1.push(et, true);
                                }
                            },
                            terminate: function () {
                                if (d_1 && d_1.terminate)
                                    d_1.terminate();
                            }
                        };
                        if (sc_1 >= 0)
                            file_1.size = sc_1, file_1.originalSize = su_1;
                        this_1.onfile(file_1);
                    }
                    return "break";
                }
                else if (oc) {
                    if (sig == 0x8074B50) {
                        is = i += 12 + (oc == -2 && 8), f = 3, this_1.c = 0;
                        return "break";
                    }
                    else if (sig == 0x2014B50) {
                        is = i -= 4, f = 3, this_1.c = 0;
                        return "break";
                    }
                }
            };
            var this_1 = this;
            for (; i < l - 4; ++i) {
                var state_1 = _loop_2();
                if (state_1 === "break")
                    break;
            }
            this.p = et;
            if (oc < 0) {
                var dat = f ? buf.subarray(0, is - 12 - (oc == -2 && 8) - (b4(buf, is - 16) == 0x8074B50 && 4)) : buf.subarray(0, i);
                if (add)
                    add.push(dat, !!f);
                else
                    this.k[+(f == 2)].push(dat);
            }
            if (f & 2)
                return this.push(buf.subarray(i), final);
            this.p = buf.subarray(i);
        }
        if (final) {
            if (this.c)
                throw 'invalid zip file';
            this.p = null;
        }
    };
    /**
     * Registers a decoder with the stream, allowing for files compressed with
     * the compression type provided to be expanded correctly
     * @param decoder The decoder constructor
     */
    Unzip.prototype.register = function (decoder) {
        this.o[decoder.compression] = decoder;
    };
    return Unzip;
}());

/**
 * Asynchronously decompresses a ZIP archive
 * @param data The raw compressed ZIP file
 * @param cb The callback to call with the decompressed files
 * @returns A function that can be used to immediately terminate the unzipping
 */
function unzip(data, cb) {
    if (typeof cb != 'function')
        throw 'no callback';
    var term = [];
    var tAll = function () {
        for (var i = 0; i < term.length; ++i)
            term[i]();
    };
    var files = {};
    var e = data.length - 22;
    for (; b4(data, e) != 0x6054B50; --e) {
        if (!e || data.length - e > 65558) {
            cb('invalid zip file', null);
            return;
        }
    }
    ;
    var lft = b2(data, e + 8);
    if (!lft)
        cb(null, {});
    var c = lft;
    var o = b4(data, e + 16);
    var z = o == 4294967295;
    if (z) {
        e = b4(data, e - 12);
        if (b4(data, e) != 0x6064B50) {
            cb('invalid zip file', null);
            return;
        }
        c = lft = b4(data, e + 32);
        o = b4(data, e + 48);
    }
    var _loop_3 = function (i) {
        var _a = zh(data, o, z), c_1 = _a[0], sc = _a[1], su = _a[2], fn = _a[3], no = _a[4], off = _a[5], b = slzh(data, off);
        o = no;
        var cbl = function (e, d) {
            if (e) {
                tAll();
                cb(e, null);
            }
            else {
                files[fn] = d;
                if (!--lft)
                    cb(null, files);
            }
        };
        if (!c_1)
            cbl(null, slc(data, b, b + sc));
        else if (c_1 == 8) {
            var infl = data.subarray(b, b + sc);
            if (sc < 320000) {
                try {
                    cbl(null, inflateSync(infl, new u8(su)));
                }
                catch (e) {
                    cbl(e, null);
                }
            }
            else
                term.push(inflate(infl, { size: su }, cbl));
        }
        else
            cbl('unknown compression type ' + c_1, null);
    };
    for (var i = 0; i < c; ++i) {
        _loop_3(i);
    }
    return tAll;
}
/**
 * Synchronously decompresses a ZIP archive. Prefer using `unzip` for better
 * performance with more than one file.
 * @param data The raw compressed ZIP file
 * @returns The decompressed files
 */
function unzipSync(data) {
    var files = {};
    var e = data.length - 22;
    for (; b4(data, e) != 0x6054B50; --e) {
        if (!e || data.length - e > 65558)
            throw 'invalid zip file';
    }
    ;
    var c = b2(data, e + 8);
    if (!c)
        return {};
    var o = b4(data, e + 16);
    var z = o == 4294967295;
    if (z) {
        e = b4(data, e - 12);
        if (b4(data, e) != 0x6064B50)
            throw 'invalid zip file';
        c = b4(data, e + 32);
        o = b4(data, e + 48);
    }
    for (var i = 0; i < c; ++i) {
        var _a = zh(data, o, z), c_2 = _a[0], sc = _a[1], su = _a[2], fn = _a[3], no = _a[4], off = _a[5], b = slzh(data, off);
        o = no;
        if (!c_2)
            files[fn] = slc(data, b, b + sc);
        else if (c_2 == 8)
            files[fn] = inflateSync(data.subarray(b, b + sc), new u8(su));
        else
            throw 'unknown compression type ' + c_2;
    }
    return files;
}

return { unzlibSync };
})();
const { DataTextureLoader, DataUtils, FloatType, HalfFloatType, NoColorSpace, LinearFilter, LinearSRGBColorSpace, RedFormat, RGBAFormat } = THREE;


/**
 * OpenEXR loader currently supports uncompressed, ZIP(S), RLE, PIZ and DWA/B compression.
 * Supports reading as UnsignedByte, HalfFloat and Float type data texture.
 *
 * Referred to the original Industrial Light & Magic OpenEXR implementation and the TinyEXR / Syoyo Fujita
 * implementation, so I have preserved their copyright notices.
 */

// /*
// Copyright (c) 2014 - 2017, Syoyo Fujita
// All rights reserved.

// Redistribution and use in source and binary forms, with or without
// modification, are permitted provided that the following conditions are met:
//     * Redistributions of source code must retain the above copyright
//       notice, this list of conditions and the following disclaimer.
//     * Redistributions in binary form must reproduce the above copyright
//       notice, this list of conditions and the following disclaimer in the
//       documentation and/or other materials provided with the distribution.
//     * Neither the name of the Syoyo Fujita nor the
//       names of its contributors may be used to endorse or promote products
//       derived from this software without specific prior written permission.

// THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND
// ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED
// WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
// DISCLAIMED. IN NO EVENT SHALL <COPYRIGHT HOLDER> BE LIABLE FOR ANY
// DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES
// (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES;
// LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND
// ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
// (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS
// SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
// */

// // TinyEXR contains some OpenEXR code, which is licensed under ------------

// ///////////////////////////////////////////////////////////////////////////
// //
// // Copyright (c) 2002, Industrial Light & Magic, a division of Lucas
// // Digital Ltd. LLC
// //
// // All rights reserved.
// //
// // Redistribution and use in source and binary forms, with or without
// // modification, are permitted provided that the following conditions are
// // met:
// // *       Redistributions of source code must retain the above copyright
// // notice, this list of conditions and the following disclaimer.
// // *       Redistributions in binary form must reproduce the above
// // copyright notice, this list of conditions and the following disclaimer
// // in the documentation and/or other materials provided with the
// // distribution.
// // *       Neither the name of Industrial Light & Magic nor the names of
// // its contributors may be used to endorse or promote products derived
// // from this software without specific prior written permission.
// //
// // THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS
// // "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT
// // LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR
// // A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT
// // OWNER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL,
// // SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT
// // LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE,
// // DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY
// // THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
// // (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
// // OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
// //
// ///////////////////////////////////////////////////////////////////////////

// // End of OpenEXR license -------------------------------------------------

class EXRLoader extends DataTextureLoader {

	constructor( manager ) {

		super( manager );

		this.type = HalfFloatType;

	}

	parse( buffer ) {

		const USHORT_RANGE = ( 1 << 16 );
		const BITMAP_SIZE = ( USHORT_RANGE >> 3 );

		const HUF_ENCBITS = 16; // literal (value) bit length
		const HUF_DECBITS = 14; // decoding bit size (>= 8)

		const HUF_ENCSIZE = ( 1 << HUF_ENCBITS ) + 1; // encoding table size
		const HUF_DECSIZE = 1 << HUF_DECBITS; // decoding table size
		const HUF_DECMASK = HUF_DECSIZE - 1;

		const NBITS = 16;
		const A_OFFSET = 1 << ( NBITS - 1 );
		const MOD_MASK = ( 1 << NBITS ) - 1;

		const SHORT_ZEROCODE_RUN = 59;
		const LONG_ZEROCODE_RUN = 63;
		const SHORTEST_LONG_RUN = 2 + LONG_ZEROCODE_RUN - SHORT_ZEROCODE_RUN;

		const ULONG_SIZE = 8;
		const FLOAT32_SIZE = 4;
		const INT32_SIZE = 4;
		const INT16_SIZE = 2;
		const INT8_SIZE = 1;

		const STATIC_HUFFMAN = 0;
		const DEFLATE = 1;

		const UNKNOWN = 0;
		const LOSSY_DCT = 1;
		const RLE = 2;

		const logBase = Math.pow( 2.7182818, 2.2 );

		function reverseLutFromBitmap( bitmap, lut ) {

			let k = 0;

			for ( let i = 0; i < USHORT_RANGE; ++ i ) {

				if ( ( i == 0 ) || ( bitmap[ i >> 3 ] & ( 1 << ( i & 7 ) ) ) ) {

					lut[ k ++ ] = i;

				}

			}

			const n = k - 1;

			while ( k < USHORT_RANGE ) lut[ k ++ ] = 0;

			return n;

		}

		function hufClearDecTable( hdec ) {

			for ( let i = 0; i < HUF_DECSIZE; i ++ ) {

				hdec[ i ] = {};
				hdec[ i ].len = 0;
				hdec[ i ].lit = 0;
				hdec[ i ].p = null;

			}

		}

		const getBitsReturn = { l: 0, c: 0, lc: 0 };

		function getBits( nBits, c, lc, uInt8Array, inOffset ) {

			while ( lc < nBits ) {

				c = ( c << 8 ) | parseUint8Array( uInt8Array, inOffset );
				lc += 8;

			}

			lc -= nBits;

			getBitsReturn.l = ( c >> lc ) & ( ( 1 << nBits ) - 1 );
			getBitsReturn.c = c;
			getBitsReturn.lc = lc;

		}

		const hufTableBuffer = new Array( 59 );

		function hufCanonicalCodeTable( hcode ) {

			for ( let i = 0; i <= 58; ++ i ) hufTableBuffer[ i ] = 0;
			for ( let i = 0; i < HUF_ENCSIZE; ++ i ) hufTableBuffer[ hcode[ i ] ] += 1;

			let c = 0;

			for ( let i = 58; i > 0; -- i ) {

				const nc = ( ( c + hufTableBuffer[ i ] ) >> 1 );
				hufTableBuffer[ i ] = c;
				c = nc;

			}

			for ( let i = 0; i < HUF_ENCSIZE; ++ i ) {

				const l = hcode[ i ];
				if ( l > 0 ) hcode[ i ] = l | ( hufTableBuffer[ l ] ++ << 6 );

			}

		}

		function hufUnpackEncTable( uInt8Array, inOffset, ni, im, iM, hcode ) {

			const p = inOffset;
			let c = 0;
			let lc = 0;

			for ( ; im <= iM; im ++ ) {

				if ( p.value - inOffset.value > ni ) return false;

				getBits( 6, c, lc, uInt8Array, p );

				const l = getBitsReturn.l;
				c = getBitsReturn.c;
				lc = getBitsReturn.lc;

				hcode[ im ] = l;

				if ( l == LONG_ZEROCODE_RUN ) {

					if ( p.value - inOffset.value > ni ) {

						throw new Error( 'Something wrong with hufUnpackEncTable' );

					}

					getBits( 8, c, lc, uInt8Array, p );

					let zerun = getBitsReturn.l + SHORTEST_LONG_RUN;
					c = getBitsReturn.c;
					lc = getBitsReturn.lc;

					if ( im + zerun > iM + 1 ) {

						throw new Error( 'Something wrong with hufUnpackEncTable' );

					}

					while ( zerun -- ) hcode[ im ++ ] = 0;

					im --;

				} else if ( l >= SHORT_ZEROCODE_RUN ) {

					let zerun = l - SHORT_ZEROCODE_RUN + 2;

					if ( im + zerun > iM + 1 ) {

						throw new Error( 'Something wrong with hufUnpackEncTable' );

					}

					while ( zerun -- ) hcode[ im ++ ] = 0;

					im --;

				}

			}

			hufCanonicalCodeTable( hcode );

		}

		function hufLength( code ) {

			return code & 63;

		}

		function hufCode( code ) {

			return code >> 6;

		}

		function hufBuildDecTable( hcode, im, iM, hdecod ) {

			for ( ; im <= iM; im ++ ) {

				const c = hufCode( hcode[ im ] );
				const l = hufLength( hcode[ im ] );

				if ( c >> l ) {

					throw new Error( 'Invalid table entry' );

				}

				if ( l > HUF_DECBITS ) {

					const pl = hdecod[ ( c >> ( l - HUF_DECBITS ) ) ];

					if ( pl.len ) {

						throw new Error( 'Invalid table entry' );

					}

					pl.lit ++;

					if ( pl.p ) {

						const p = pl.p;
						pl.p = new Array( pl.lit );

						for ( let i = 0; i < pl.lit - 1; ++ i ) {

							pl.p[ i ] = p[ i ];

						}

					} else {

						pl.p = new Array( 1 );

					}

					pl.p[ pl.lit - 1 ] = im;

				} else if ( l ) {

					let plOffset = 0;

					for ( let i = 1 << ( HUF_DECBITS - l ); i > 0; i -- ) {

						const pl = hdecod[ ( c << ( HUF_DECBITS - l ) ) + plOffset ];

						if ( pl.len || pl.p ) {

							throw new Error( 'Invalid table entry' );

						}

						pl.len = l;
						pl.lit = im;

						plOffset ++;

					}

				}

			}

			return true;

		}

		const getCharReturn = { c: 0, lc: 0 };

		function getChar( c, lc, uInt8Array, inOffset ) {

			c = ( c << 8 ) | parseUint8Array( uInt8Array, inOffset );
			lc += 8;

			getCharReturn.c = c;
			getCharReturn.lc = lc;

		}

		const getCodeReturn = { c: 0, lc: 0 };

		function getCode( po, rlc, c, lc, uInt8Array, inOffset, outBuffer, outBufferOffset, outBufferEndOffset ) {

			if ( po == rlc ) {

				if ( lc < 8 ) {

					getChar( c, lc, uInt8Array, inOffset );
					c = getCharReturn.c;
					lc = getCharReturn.lc;

				}

				lc -= 8;

				let cs = ( c >> lc );
				cs = new Uint8Array( [ cs ] )[ 0 ];

				if ( outBufferOffset.value + cs > outBufferEndOffset ) {

					return false;

				}

				const s = outBuffer[ outBufferOffset.value - 1 ];

				while ( cs -- > 0 ) {

					outBuffer[ outBufferOffset.value ++ ] = s;

				}

			} else if ( outBufferOffset.value < outBufferEndOffset ) {

				outBuffer[ outBufferOffset.value ++ ] = po;

			} else {

				return false;

			}

			getCodeReturn.c = c;
			getCodeReturn.lc = lc;

		}

		function UInt16( value ) {

			return ( value & 0xFFFF );

		}

		function Int16( value ) {

			const ref = UInt16( value );
			return ( ref > 0x7FFF ) ? ref - 0x10000 : ref;

		}

		const wdec14Return = { a: 0, b: 0 };

		function wdec14( l, h ) {

			const ls = Int16( l );
			const hs = Int16( h );

			const hi = hs;
			const ai = ls + ( hi & 1 ) + ( hi >> 1 );

			const as = ai;
			const bs = ai - hi;

			wdec14Return.a = as;
			wdec14Return.b = bs;

		}

		function wdec16( l, h ) {

			const m = UInt16( l );
			const d = UInt16( h );

			const bb = ( m - ( d >> 1 ) ) & MOD_MASK;
			const aa = ( d + bb - A_OFFSET ) & MOD_MASK;

			wdec14Return.a = aa;
			wdec14Return.b = bb;

		}

		function wav2Decode( buffer, j, nx, ox, ny, oy, mx ) {

			const w14 = mx < ( 1 << 14 );
			const n = ( nx > ny ) ? ny : nx;
			let p = 1;
			let p2;
			let py;

			while ( p <= n ) p <<= 1;

			p >>= 1;
			p2 = p;
			p >>= 1;

			while ( p >= 1 ) {

				py = 0;
				const ey = py + oy * ( ny - p2 );
				const oy1 = oy * p;
				const oy2 = oy * p2;
				const ox1 = ox * p;
				const ox2 = ox * p2;
				let i00, i01, i10, i11;

				for ( ; py <= ey; py += oy2 ) {

					let px = py;
					const ex = py + ox * ( nx - p2 );

					for ( ; px <= ex; px += ox2 ) {

						const p01 = px + ox1;
						const p10 = px + oy1;
						const p11 = p10 + ox1;

						if ( w14 ) {

							wdec14( buffer[ px + j ], buffer[ p10 + j ] );

							i00 = wdec14Return.a;
							i10 = wdec14Return.b;

							wdec14( buffer[ p01 + j ], buffer[ p11 + j ] );

							i01 = wdec14Return.a;
							i11 = wdec14Return.b;

							wdec14( i00, i01 );

							buffer[ px + j ] = wdec14Return.a;
							buffer[ p01 + j ] = wdec14Return.b;

							wdec14( i10, i11 );

							buffer[ p10 + j ] = wdec14Return.a;
							buffer[ p11 + j ] = wdec14Return.b;

						} else {

							wdec16( buffer[ px + j ], buffer[ p10 + j ] );

							i00 = wdec14Return.a;
							i10 = wdec14Return.b;

							wdec16( buffer[ p01 + j ], buffer[ p11 + j ] );

							i01 = wdec14Return.a;
							i11 = wdec14Return.b;

							wdec16( i00, i01 );

							buffer[ px + j ] = wdec14Return.a;
							buffer[ p01 + j ] = wdec14Return.b;

							wdec16( i10, i11 );

							buffer[ p10 + j ] = wdec14Return.a;
							buffer[ p11 + j ] = wdec14Return.b;


						}

					}

					if ( nx & p ) {

						const p10 = px + oy1;

						if ( w14 )
							wdec14( buffer[ px + j ], buffer[ p10 + j ] );
						else
							wdec16( buffer[ px + j ], buffer[ p10 + j ] );

						i00 = wdec14Return.a;
						buffer[ p10 + j ] = wdec14Return.b;

						buffer[ px + j ] = i00;

					}

				}

				if ( ny & p ) {

					let px = py;
					const ex = py + ox * ( nx - p2 );

					for ( ; px <= ex; px += ox2 ) {

						const p01 = px + ox1;

						if ( w14 )
							wdec14( buffer[ px + j ], buffer[ p01 + j ] );
						else
							wdec16( buffer[ px + j ], buffer[ p01 + j ] );

						i00 = wdec14Return.a;
						buffer[ p01 + j ] = wdec14Return.b;

						buffer[ px + j ] = i00;

					}

				}

				p2 = p;
				p >>= 1;

			}

			return py;

		}

		function hufDecode( encodingTable, decodingTable, uInt8Array, inOffset, ni, rlc, no, outBuffer, outOffset ) {

			let c = 0;
			let lc = 0;
			const outBufferEndOffset = no;
			const inOffsetEnd = Math.trunc( inOffset.value + ( ni + 7 ) / 8 );

			while ( inOffset.value < inOffsetEnd ) {

				getChar( c, lc, uInt8Array, inOffset );

				c = getCharReturn.c;
				lc = getCharReturn.lc;

				while ( lc >= HUF_DECBITS ) {

					const index = ( c >> ( lc - HUF_DECBITS ) ) & HUF_DECMASK;
					const pl = decodingTable[ index ];

					if ( pl.len ) {

						lc -= pl.len;

						getCode( pl.lit, rlc, c, lc, uInt8Array, inOffset, outBuffer, outOffset, outBufferEndOffset );

						c = getCodeReturn.c;
						lc = getCodeReturn.lc;

					} else {

						if ( ! pl.p ) {

							throw new Error( 'hufDecode issues' );

						}

						let j;

						for ( j = 0; j < pl.lit; j ++ ) {

							const l = hufLength( encodingTable[ pl.p[ j ] ] );

							while ( lc < l && inOffset.value < inOffsetEnd ) {

								getChar( c, lc, uInt8Array, inOffset );

								c = getCharReturn.c;
								lc = getCharReturn.lc;

							}

							if ( lc >= l ) {

								if ( hufCode( encodingTable[ pl.p[ j ] ] ) == ( ( c >> ( lc - l ) ) & ( ( 1 << l ) - 1 ) ) ) {

									lc -= l;

									getCode( pl.p[ j ], rlc, c, lc, uInt8Array, inOffset, outBuffer, outOffset, outBufferEndOffset );

									c = getCodeReturn.c;
									lc = getCodeReturn.lc;

									break;

								}

							}

						}

						if ( j == pl.lit ) {

							throw new Error( 'hufDecode issues' );

						}

					}

				}

			}

			const i = ( 8 - ni ) & 7;

			c >>= i;
			lc -= i;

			while ( lc > 0 ) {

				const pl = decodingTable[ ( c << ( HUF_DECBITS - lc ) ) & HUF_DECMASK ];

				if ( pl.len ) {

					lc -= pl.len;

					getCode( pl.lit, rlc, c, lc, uInt8Array, inOffset, outBuffer, outOffset, outBufferEndOffset );

					c = getCodeReturn.c;
					lc = getCodeReturn.lc;

				} else {

					throw new Error( 'hufDecode issues' );

				}

			}

			return true;

		}

		function hufUncompress( uInt8Array, inDataView, inOffset, nCompressed, outBuffer, nRaw ) {

			const outOffset = { value: 0 };
			const initialInOffset = inOffset.value;

			const im = parseUint32( inDataView, inOffset );
			const iM = parseUint32( inDataView, inOffset );

			inOffset.value += 4;

			const nBits = parseUint32( inDataView, inOffset );

			inOffset.value += 4;

			if ( im < 0 || im >= HUF_ENCSIZE || iM < 0 || iM >= HUF_ENCSIZE ) {

				throw new Error( 'Something wrong with HUF_ENCSIZE' );

			}

			const freq = new Array( HUF_ENCSIZE );
			const hdec = new Array( HUF_DECSIZE );

			hufClearDecTable( hdec );

			const ni = nCompressed - ( inOffset.value - initialInOffset );

			hufUnpackEncTable( uInt8Array, inOffset, ni, im, iM, freq );

			if ( nBits > 8 * ( nCompressed - ( inOffset.value - initialInOffset ) ) ) {

				throw new Error( 'Something wrong with hufUncompress' );

			}

			hufBuildDecTable( freq, im, iM, hdec );

			hufDecode( freq, hdec, uInt8Array, inOffset, nBits, iM, nRaw, outBuffer, outOffset );

		}

		function applyLut( lut, data, nData ) {

			for ( let i = 0; i < nData; ++ i ) {

				data[ i ] = lut[ data[ i ] ];

			}

		}

		function predictor( source ) {

			for ( let t = 1; t < source.length; t ++ ) {

				const d = source[ t - 1 ] + source[ t ] - 128;
				source[ t ] = d;

			}

		}

		function interleaveScalar( source, out ) {

			let t1 = 0;
			let t2 = Math.floor( ( source.length + 1 ) / 2 );
			let s = 0;
			const stop = source.length - 1;

			while ( true ) {

				if ( s > stop ) break;
				out[ s ++ ] = source[ t1 ++ ];

				if ( s > stop ) break;
				out[ s ++ ] = source[ t2 ++ ];

			}

		}

		function decodeRunLength( source ) {

			let size = source.byteLength;
			const out = new Array();
			let p = 0;

			const reader = new DataView( source );

			while ( size > 0 ) {

				const l = reader.getInt8( p ++ );

				if ( l < 0 ) {

					const count = - l;
					size -= count + 1;

					for ( let i = 0; i < count; i ++ ) {

						out.push( reader.getUint8( p ++ ) );

					}


				} else {

					const count = l;
					size -= 2;

					const value = reader.getUint8( p ++ );

					for ( let i = 0; i < count + 1; i ++ ) {

						out.push( value );

					}

				}

			}

			return out;

		}

		function lossyDctDecode( cscSet, rowPtrs, channelData, acBuffer, dcBuffer, outBuffer ) {

			let dataView = new DataView( outBuffer.buffer );

			const width = channelData[ cscSet.idx[ 0 ] ].width;
			const height = channelData[ cscSet.idx[ 0 ] ].height;

			const numComp = 3;

			const numFullBlocksX = Math.floor( width / 8.0 );
			const numBlocksX = Math.ceil( width / 8.0 );
			const numBlocksY = Math.ceil( height / 8.0 );
			const leftoverX = width - ( numBlocksX - 1 ) * 8;
			const leftoverY = height - ( numBlocksY - 1 ) * 8;

			const currAcComp = { value: 0 };
			const currDcComp = new Array( numComp );
			const dctData = new Array( numComp );
			const halfZigBlock = new Array( numComp );
			const rowBlock = new Array( numComp );
			const rowOffsets = new Array( numComp );

			for ( let comp = 0; comp < numComp; ++ comp ) {

				rowOffsets[ comp ] = rowPtrs[ cscSet.idx[ comp ] ];
				currDcComp[ comp ] = ( comp < 1 ) ? 0 : currDcComp[ comp - 1 ] + numBlocksX * numBlocksY;
				dctData[ comp ] = new Float32Array( 64 );
				halfZigBlock[ comp ] = new Uint16Array( 64 );
				rowBlock[ comp ] = new Uint16Array( numBlocksX * 64 );

			}

			for ( let blocky = 0; blocky < numBlocksY; ++ blocky ) {

				let maxY = 8;

				if ( blocky == numBlocksY - 1 )
					maxY = leftoverY;

				let maxX = 8;

				for ( let blockx = 0; blockx < numBlocksX; ++ blockx ) {

					if ( blockx == numBlocksX - 1 )
						maxX = leftoverX;

					for ( let comp = 0; comp < numComp; ++ comp ) {

						halfZigBlock[ comp ].fill( 0 );

						// set block DC component
						halfZigBlock[ comp ][ 0 ] = dcBuffer[ currDcComp[ comp ] ++ ];
						// set block AC components
						unRleAC( currAcComp, acBuffer, halfZigBlock[ comp ] );

						// UnZigZag block to float
						unZigZag( halfZigBlock[ comp ], dctData[ comp ] );
						// decode float dct
						dctInverse( dctData[ comp ] );

					}

					if ( numComp == 3 ) {

						csc709Inverse( dctData );

					}

					for ( let comp = 0; comp < numComp; ++ comp ) {

						convertToHalf( dctData[ comp ], rowBlock[ comp ], blockx * 64 );

					}

				} // blockx

				let offset = 0;

				for ( let comp = 0; comp < numComp; ++ comp ) {

					const type = channelData[ cscSet.idx[ comp ] ].type;

					for ( let y = 8 * blocky; y < 8 * blocky + maxY; ++ y ) {

						offset = rowOffsets[ comp ][ y ];

						for ( let blockx = 0; blockx < numFullBlocksX; ++ blockx ) {

							const src = blockx * 64 + ( ( y & 0x7 ) * 8 );

							dataView.setUint16( offset + 0 * INT16_SIZE * type, rowBlock[ comp ][ src + 0 ], true );
							dataView.setUint16( offset + 1 * INT16_SIZE * type, rowBlock[ comp ][ src + 1 ], true );
							dataView.setUint16( offset + 2 * INT16_SIZE * type, rowBlock[ comp ][ src + 2 ], true );
							dataView.setUint16( offset + 3 * INT16_SIZE * type, rowBlock[ comp ][ src + 3 ], true );

							dataView.setUint16( offset + 4 * INT16_SIZE * type, rowBlock[ comp ][ src + 4 ], true );
							dataView.setUint16( offset + 5 * INT16_SIZE * type, rowBlock[ comp ][ src + 5 ], true );
							dataView.setUint16( offset + 6 * INT16_SIZE * type, rowBlock[ comp ][ src + 6 ], true );
							dataView.setUint16( offset + 7 * INT16_SIZE * type, rowBlock[ comp ][ src + 7 ], true );

							offset += 8 * INT16_SIZE * type;

						}

					}

					// handle partial X blocks
					if ( numFullBlocksX != numBlocksX ) {

						for ( let y = 8 * blocky; y < 8 * blocky + maxY; ++ y ) {

							const offset = rowOffsets[ comp ][ y ] + 8 * numFullBlocksX * INT16_SIZE * type;
							const src = numFullBlocksX * 64 + ( ( y & 0x7 ) * 8 );

							for ( let x = 0; x < maxX; ++ x ) {

								dataView.setUint16( offset + x * INT16_SIZE * type, rowBlock[ comp ][ src + x ], true );

							}

						}

					}

				} // comp

			} // blocky

			const halfRow = new Uint16Array( width );
			dataView = new DataView( outBuffer.buffer );

			// convert channels back to float, if needed
			for ( let comp = 0; comp < numComp; ++ comp ) {

				channelData[ cscSet.idx[ comp ] ].decoded = true;
				const type = channelData[ cscSet.idx[ comp ] ].type;

				if ( channelData[ comp ].type != 2 ) continue;

				for ( let y = 0; y < height; ++ y ) {

					const offset = rowOffsets[ comp ][ y ];

					for ( let x = 0; x < width; ++ x ) {

						halfRow[ x ] = dataView.getUint16( offset + x * INT16_SIZE * type, true );

					}

					for ( let x = 0; x < width; ++ x ) {

						dataView.setFloat32( offset + x * INT16_SIZE * type, decodeFloat16( halfRow[ x ] ), true );

					}

				}

			}

		}

		function unRleAC( currAcComp, acBuffer, halfZigBlock ) {

			let acValue;
			let dctComp = 1;

			while ( dctComp < 64 ) {

				acValue = acBuffer[ currAcComp.value ];

				if ( acValue == 0xff00 ) {

					dctComp = 64;

				} else if ( acValue >> 8 == 0xff ) {

					dctComp += acValue & 0xff;

				} else {

					halfZigBlock[ dctComp ] = acValue;
					dctComp ++;

				}

				currAcComp.value ++;

			}

		}

		function unZigZag( src, dst ) {

			dst[ 0 ] = decodeFloat16( src[ 0 ] );
			dst[ 1 ] = decodeFloat16( src[ 1 ] );
			dst[ 2 ] = decodeFloat16( src[ 5 ] );
			dst[ 3 ] = decodeFloat16( src[ 6 ] );
			dst[ 4 ] = decodeFloat16( src[ 14 ] );
			dst[ 5 ] = decodeFloat16( src[ 15 ] );
			dst[ 6 ] = decodeFloat16( src[ 27 ] );
			dst[ 7 ] = decodeFloat16( src[ 28 ] );
			dst[ 8 ] = decodeFloat16( src[ 2 ] );
			dst[ 9 ] = decodeFloat16( src[ 4 ] );

			dst[ 10 ] = decodeFloat16( src[ 7 ] );
			dst[ 11 ] = decodeFloat16( src[ 13 ] );
			dst[ 12 ] = decodeFloat16( src[ 16 ] );
			dst[ 13 ] = decodeFloat16( src[ 26 ] );
			dst[ 14 ] = decodeFloat16( src[ 29 ] );
			dst[ 15 ] = decodeFloat16( src[ 42 ] );
			dst[ 16 ] = decodeFloat16( src[ 3 ] );
			dst[ 17 ] = decodeFloat16( src[ 8 ] );
			dst[ 18 ] = decodeFloat16( src[ 12 ] );
			dst[ 19 ] = decodeFloat16( src[ 17 ] );

			dst[ 20 ] = decodeFloat16( src[ 25 ] );
			dst[ 21 ] = decodeFloat16( src[ 30 ] );
			dst[ 22 ] = decodeFloat16( src[ 41 ] );
			dst[ 23 ] = decodeFloat16( src[ 43 ] );
			dst[ 24 ] = decodeFloat16( src[ 9 ] );
			dst[ 25 ] = decodeFloat16( src[ 11 ] );
			dst[ 26 ] = decodeFloat16( src[ 18 ] );
			dst[ 27 ] = decodeFloat16( src[ 24 ] );
			dst[ 28 ] = decodeFloat16( src[ 31 ] );
			dst[ 29 ] = decodeFloat16( src[ 40 ] );

			dst[ 30 ] = decodeFloat16( src[ 44 ] );
			dst[ 31 ] = decodeFloat16( src[ 53 ] );
			dst[ 32 ] = decodeFloat16( src[ 10 ] );
			dst[ 33 ] = decodeFloat16( src[ 19 ] );
			dst[ 34 ] = decodeFloat16( src[ 23 ] );
			dst[ 35 ] = decodeFloat16( src[ 32 ] );
			dst[ 36 ] = decodeFloat16( src[ 39 ] );
			dst[ 37 ] = decodeFloat16( src[ 45 ] );
			dst[ 38 ] = decodeFloat16( src[ 52 ] );
			dst[ 39 ] = decodeFloat16( src[ 54 ] );

			dst[ 40 ] = decodeFloat16( src[ 20 ] );
			dst[ 41 ] = decodeFloat16( src[ 22 ] );
			dst[ 42 ] = decodeFloat16( src[ 33 ] );
			dst[ 43 ] = decodeFloat16( src[ 38 ] );
			dst[ 44 ] = decodeFloat16( src[ 46 ] );
			dst[ 45 ] = decodeFloat16( src[ 51 ] );
			dst[ 46 ] = decodeFloat16( src[ 55 ] );
			dst[ 47 ] = decodeFloat16( src[ 60 ] );
			dst[ 48 ] = decodeFloat16( src[ 21 ] );
			dst[ 49 ] = decodeFloat16( src[ 34 ] );

			dst[ 50 ] = decodeFloat16( src[ 37 ] );
			dst[ 51 ] = decodeFloat16( src[ 47 ] );
			dst[ 52 ] = decodeFloat16( src[ 50 ] );
			dst[ 53 ] = decodeFloat16( src[ 56 ] );
			dst[ 54 ] = decodeFloat16( src[ 59 ] );
			dst[ 55 ] = decodeFloat16( src[ 61 ] );
			dst[ 56 ] = decodeFloat16( src[ 35 ] );
			dst[ 57 ] = decodeFloat16( src[ 36 ] );
			dst[ 58 ] = decodeFloat16( src[ 48 ] );
			dst[ 59 ] = decodeFloat16( src[ 49 ] );

			dst[ 60 ] = decodeFloat16( src[ 57 ] );
			dst[ 61 ] = decodeFloat16( src[ 58 ] );
			dst[ 62 ] = decodeFloat16( src[ 62 ] );
			dst[ 63 ] = decodeFloat16( src[ 63 ] );

		}

		function dctInverse( data ) {

			const a = 0.5 * Math.cos( 3.14159 / 4.0 );
			const b = 0.5 * Math.cos( 3.14159 / 16.0 );
			const c = 0.5 * Math.cos( 3.14159 / 8.0 );
			const d = 0.5 * Math.cos( 3.0 * 3.14159 / 16.0 );
			const e = 0.5 * Math.cos( 5.0 * 3.14159 / 16.0 );
			const f = 0.5 * Math.cos( 3.0 * 3.14159 / 8.0 );
			const g = 0.5 * Math.cos( 7.0 * 3.14159 / 16.0 );

			const alpha = new Array( 4 );
			const beta = new Array( 4 );
			const theta = new Array( 4 );
			const gamma = new Array( 4 );

			for ( let row = 0; row < 8; ++ row ) {

				const rowPtr = row * 8;

				alpha[ 0 ] = c * data[ rowPtr + 2 ];
				alpha[ 1 ] = f * data[ rowPtr + 2 ];
				alpha[ 2 ] = c * data[ rowPtr + 6 ];
				alpha[ 3 ] = f * data[ rowPtr + 6 ];

				beta[ 0 ] = b * data[ rowPtr + 1 ] + d * data[ rowPtr + 3 ] + e * data[ rowPtr + 5 ] + g * data[ rowPtr + 7 ];
				beta[ 1 ] = d * data[ rowPtr + 1 ] - g * data[ rowPtr + 3 ] - b * data[ rowPtr + 5 ] - e * data[ rowPtr + 7 ];
				beta[ 2 ] = e * data[ rowPtr + 1 ] - b * data[ rowPtr + 3 ] + g * data[ rowPtr + 5 ] + d * data[ rowPtr + 7 ];
				beta[ 3 ] = g * data[ rowPtr + 1 ] - e * data[ rowPtr + 3 ] + d * data[ rowPtr + 5 ] - b * data[ rowPtr + 7 ];

				theta[ 0 ] = a * ( data[ rowPtr + 0 ] + data[ rowPtr + 4 ] );
				theta[ 3 ] = a * ( data[ rowPtr + 0 ] - data[ rowPtr + 4 ] );
				theta[ 1 ] = alpha[ 0 ] + alpha[ 3 ];
				theta[ 2 ] = alpha[ 1 ] - alpha[ 2 ];

				gamma[ 0 ] = theta[ 0 ] + theta[ 1 ];
				gamma[ 1 ] = theta[ 3 ] + theta[ 2 ];
				gamma[ 2 ] = theta[ 3 ] - theta[ 2 ];
				gamma[ 3 ] = theta[ 0 ] - theta[ 1 ];

				data[ rowPtr + 0 ] = gamma[ 0 ] + beta[ 0 ];
				data[ rowPtr + 1 ] = gamma[ 1 ] + beta[ 1 ];
				data[ rowPtr + 2 ] = gamma[ 2 ] + beta[ 2 ];
				data[ rowPtr + 3 ] = gamma[ 3 ] + beta[ 3 ];

				data[ rowPtr + 4 ] = gamma[ 3 ] - beta[ 3 ];
				data[ rowPtr + 5 ] = gamma[ 2 ] - beta[ 2 ];
				data[ rowPtr + 6 ] = gamma[ 1 ] - beta[ 1 ];
				data[ rowPtr + 7 ] = gamma[ 0 ] - beta[ 0 ];

			}

			for ( let column = 0; column < 8; ++ column ) {

				alpha[ 0 ] = c * data[ 16 + column ];
				alpha[ 1 ] = f * data[ 16 + column ];
				alpha[ 2 ] = c * data[ 48 + column ];
				alpha[ 3 ] = f * data[ 48 + column ];

				beta[ 0 ] = b * data[ 8 + column ] + d * data[ 24 + column ] + e * data[ 40 + column ] + g * data[ 56 + column ];
				beta[ 1 ] = d * data[ 8 + column ] - g * data[ 24 + column ] - b * data[ 40 + column ] - e * data[ 56 + column ];
				beta[ 2 ] = e * data[ 8 + column ] - b * data[ 24 + column ] + g * data[ 40 + column ] + d * data[ 56 + column ];
				beta[ 3 ] = g * data[ 8 + column ] - e * data[ 24 + column ] + d * data[ 40 + column ] - b * data[ 56 + column ];

				theta[ 0 ] = a * ( data[ column ] + data[ 32 + column ] );
				theta[ 3 ] = a * ( data[ column ] - data[ 32 + column ] );

				theta[ 1 ] = alpha[ 0 ] + alpha[ 3 ];
				theta[ 2 ] = alpha[ 1 ] - alpha[ 2 ];

				gamma[ 0 ] = theta[ 0 ] + theta[ 1 ];
				gamma[ 1 ] = theta[ 3 ] + theta[ 2 ];
				gamma[ 2 ] = theta[ 3 ] - theta[ 2 ];
				gamma[ 3 ] = theta[ 0 ] - theta[ 1 ];

				data[ 0 + column ] = gamma[ 0 ] + beta[ 0 ];
				data[ 8 + column ] = gamma[ 1 ] + beta[ 1 ];
				data[ 16 + column ] = gamma[ 2 ] + beta[ 2 ];
				data[ 24 + column ] = gamma[ 3 ] + beta[ 3 ];

				data[ 32 + column ] = gamma[ 3 ] - beta[ 3 ];
				data[ 40 + column ] = gamma[ 2 ] - beta[ 2 ];
				data[ 48 + column ] = gamma[ 1 ] - beta[ 1 ];
				data[ 56 + column ] = gamma[ 0 ] - beta[ 0 ];

			}

		}

		function csc709Inverse( data ) {

			for ( let i = 0; i < 64; ++ i ) {

				const y = data[ 0 ][ i ];
				const cb = data[ 1 ][ i ];
				const cr = data[ 2 ][ i ];

				data[ 0 ][ i ] = y + 1.5747 * cr;
				data[ 1 ][ i ] = y - 0.1873 * cb - 0.4682 * cr;
				data[ 2 ][ i ] = y + 1.8556 * cb;

			}

		}

		function convertToHalf( src, dst, idx ) {

			for ( let i = 0; i < 64; ++ i ) {

				dst[ idx + i ] = DataUtils.toHalfFloat( toLinear( src[ i ] ) );

			}

		}

		function toLinear( float ) {

			if ( float <= 1 ) {

				return Math.sign( float ) * Math.pow( Math.abs( float ), 2.2 );

			} else {

				return Math.sign( float ) * Math.pow( logBase, Math.abs( float ) - 1.0 );

			}

		}

		function uncompressRAW( info ) {

			return new DataView( info.array.buffer, info.offset.value, info.size );

		}

		function uncompressRLE( info ) {

			const compressed = info.viewer.buffer.slice( info.offset.value, info.offset.value + info.size );

			const rawBuffer = new Uint8Array( decodeRunLength( compressed ) );
			const tmpBuffer = new Uint8Array( rawBuffer.length );

			predictor( rawBuffer ); // revert predictor

			interleaveScalar( rawBuffer, tmpBuffer ); // interleave pixels

			return new DataView( tmpBuffer.buffer );

		}

		function uncompressZIP( info ) {

			const compressed = info.array.slice( info.offset.value, info.offset.value + info.size );

			const rawBuffer = fflate.unzlibSync( compressed );
			const tmpBuffer = new Uint8Array( rawBuffer.length );

			predictor( rawBuffer ); // revert predictor

			interleaveScalar( rawBuffer, tmpBuffer ); // interleave pixels

			return new DataView( tmpBuffer.buffer );

		}

		function uncompressPIZ( info ) {

			const inDataView = info.viewer;
			const inOffset = { value: info.offset.value };

			const outBuffer = new Uint16Array( info.width * info.scanlineBlockSize * ( info.channels * info.type ) );
			const bitmap = new Uint8Array( BITMAP_SIZE );

			// Setup channel info
			let outBufferEnd = 0;
			const pizChannelData = new Array( info.channels );
			for ( let i = 0; i < info.channels; i ++ ) {

				pizChannelData[ i ] = {};
				pizChannelData[ i ][ 'start' ] = outBufferEnd;
				pizChannelData[ i ][ 'end' ] = pizChannelData[ i ][ 'start' ];
				pizChannelData[ i ][ 'nx' ] = info.width;
				pizChannelData[ i ][ 'ny' ] = info.lines;
				pizChannelData[ i ][ 'size' ] = info.type;

				outBufferEnd += pizChannelData[ i ].nx * pizChannelData[ i ].ny * pizChannelData[ i ].size;

			}

			// Read range compression data

			const minNonZero = parseUint16( inDataView, inOffset );
			const maxNonZero = parseUint16( inDataView, inOffset );

			if ( maxNonZero >= BITMAP_SIZE ) {

				throw new Error( 'Something is wrong with PIZ_COMPRESSION BITMAP_SIZE' );

			}

			if ( minNonZero <= maxNonZero ) {

				for ( let i = 0; i < maxNonZero - minNonZero + 1; i ++ ) {

					bitmap[ i + minNonZero ] = parseUint8( inDataView, inOffset );

				}

			}

			// Reverse LUT
			const lut = new Uint16Array( USHORT_RANGE );
			const maxValue = reverseLutFromBitmap( bitmap, lut );

			const length = parseUint32( inDataView, inOffset );

			// Huffman decoding
			hufUncompress( info.array, inDataView, inOffset, length, outBuffer, outBufferEnd );

			// Wavelet decoding
			for ( let i = 0; i < info.channels; ++ i ) {

				const cd = pizChannelData[ i ];

				for ( let j = 0; j < pizChannelData[ i ].size; ++ j ) {

					wav2Decode(
						outBuffer,
						cd.start + j,
						cd.nx,
						cd.size,
						cd.ny,
						cd.nx * cd.size,
						maxValue
					);

				}

			}

			// Expand the pixel data to their original range
			applyLut( lut, outBuffer, outBufferEnd );

			// Rearrange the pixel data into the format expected by the caller.
			let tmpOffset = 0;
			const tmpBuffer = new Uint8Array( outBuffer.buffer.byteLength );
			for ( let y = 0; y < info.lines; y ++ ) {

				for ( let c = 0; c < info.channels; c ++ ) {

					const cd = pizChannelData[ c ];

					const n = cd.nx * cd.size;
					const cp = new Uint8Array( outBuffer.buffer, cd.end * INT16_SIZE, n * INT16_SIZE );

					tmpBuffer.set( cp, tmpOffset );
					tmpOffset += n * INT16_SIZE;
					cd.end += n;

				}

			}

			return new DataView( tmpBuffer.buffer );

		}

		function uncompressPXR( info ) {

			const compressed = info.array.slice( info.offset.value, info.offset.value + info.size );

			const rawBuffer = fflate.unzlibSync( compressed );

			const sz = info.lines * info.channels * info.width;
			const tmpBuffer = ( info.type == 1 ) ? new Uint16Array( sz ) : new Uint32Array( sz );

			let tmpBufferEnd = 0;
			let writePtr = 0;
			const ptr = new Array( 4 );

			for ( let y = 0; y < info.lines; y ++ ) {

				for ( let c = 0; c < info.channels; c ++ ) {

					let pixel = 0;

					switch ( info.type ) {

						case 1:

							ptr[ 0 ] = tmpBufferEnd;
							ptr[ 1 ] = ptr[ 0 ] + info.width;
							tmpBufferEnd = ptr[ 1 ] + info.width;

							for ( let j = 0; j < info.width; ++ j ) {

								const diff = ( rawBuffer[ ptr[ 0 ] ++ ] << 8 ) | rawBuffer[ ptr[ 1 ] ++ ];

								pixel += diff;

								tmpBuffer[ writePtr ] = pixel;
								writePtr ++;

							}

							break;

						case 2:

							ptr[ 0 ] = tmpBufferEnd;
							ptr[ 1 ] = ptr[ 0 ] + info.width;
							ptr[ 2 ] = ptr[ 1 ] + info.width;
							tmpBufferEnd = ptr[ 2 ] + info.width;

							for ( let j = 0; j < info.width; ++ j ) {

								const diff = ( rawBuffer[ ptr[ 0 ] ++ ] << 24 ) | ( rawBuffer[ ptr[ 1 ] ++ ] << 16 ) | ( rawBuffer[ ptr[ 2 ] ++ ] << 8 );

								pixel += diff;

								tmpBuffer[ writePtr ] = pixel;
								writePtr ++;

							}

							break;

					}

				}

			}

			return new DataView( tmpBuffer.buffer );

		}

		function uncompressDWA( info ) {

			const inDataView = info.viewer;
			const inOffset = { value: info.offset.value };
			const outBuffer = new Uint8Array( info.width * info.lines * ( info.channels * info.type * INT16_SIZE ) );

			// Read compression header information
			const dwaHeader = {

				version: parseInt64( inDataView, inOffset ),
				unknownUncompressedSize: parseInt64( inDataView, inOffset ),
				unknownCompressedSize: parseInt64( inDataView, inOffset ),
				acCompressedSize: parseInt64( inDataView, inOffset ),
				dcCompressedSize: parseInt64( inDataView, inOffset ),
				rleCompressedSize: parseInt64( inDataView, inOffset ),
				rleUncompressedSize: parseInt64( inDataView, inOffset ),
				rleRawSize: parseInt64( inDataView, inOffset ),
				totalAcUncompressedCount: parseInt64( inDataView, inOffset ),
				totalDcUncompressedCount: parseInt64( inDataView, inOffset ),
				acCompression: parseInt64( inDataView, inOffset )

			};

			if ( dwaHeader.version < 2 )
				throw new Error( 'EXRLoader.parse: ' + EXRHeader.compression + ' version ' + dwaHeader.version + ' is unsupported' );

			// Read channel ruleset information
			const channelRules = new Array();
			let ruleSize = parseUint16( inDataView, inOffset ) - INT16_SIZE;

			while ( ruleSize > 0 ) {

				const name = parseNullTerminatedString( inDataView.buffer, inOffset );
				const value = parseUint8( inDataView, inOffset );
				const compression = ( value >> 2 ) & 3;
				const csc = ( value >> 4 ) - 1;
				const index = new Int8Array( [ csc ] )[ 0 ];
				const type = parseUint8( inDataView, inOffset );

				channelRules.push( {
					name: name,
					index: index,
					type: type,
					compression: compression,
				} );

				ruleSize -= name.length + 3;

			}

			// Classify channels
			const channels = EXRHeader.channels;
			const channelData = new Array( info.channels );

			for ( let i = 0; i < info.channels; ++ i ) {

				const cd = channelData[ i ] = {};
				const channel = channels[ i ];

				cd.name = channel.name;
				cd.compression = UNKNOWN;
				cd.decoded = false;
				cd.type = channel.pixelType;
				cd.pLinear = channel.pLinear;
				cd.width = info.width;
				cd.height = info.lines;

			}

			const cscSet = {
				idx: new Array( 3 )
			};

			for ( let offset = 0; offset < info.channels; ++ offset ) {

				const cd = channelData[ offset ];

				for ( let i = 0; i < channelRules.length; ++ i ) {

					const rule = channelRules[ i ];

					if ( cd.name == rule.name ) {

						cd.compression = rule.compression;

						if ( rule.index >= 0 ) {

							cscSet.idx[ rule.index ] = offset;

						}

						cd.offset = offset;

					}

				}

			}

			let acBuffer, dcBuffer, rleBuffer;

			// Read DCT - AC component data
			if ( dwaHeader.acCompressedSize > 0 ) {

				switch ( dwaHeader.acCompression ) {

					case STATIC_HUFFMAN:

						acBuffer = new Uint16Array( dwaHeader.totalAcUncompressedCount );
						hufUncompress( info.array, inDataView, inOffset, dwaHeader.acCompressedSize, acBuffer, dwaHeader.totalAcUncompressedCount );
						break;

					case DEFLATE:

						const compressed = info.array.slice( inOffset.value, inOffset.value + dwaHeader.totalAcUncompressedCount );
						const data = fflate.unzlibSync( compressed );
						acBuffer = new Uint16Array( data.buffer );
						inOffset.value += dwaHeader.totalAcUncompressedCount;
						break;

				}


			}

			// Read DCT - DC component data
			if ( dwaHeader.dcCompressedSize > 0 ) {

				const zlibInfo = {
					array: info.array,
					offset: inOffset,
					size: dwaHeader.dcCompressedSize
				};
				dcBuffer = new Uint16Array( uncompressZIP( zlibInfo ).buffer );
				inOffset.value += dwaHeader.dcCompressedSize;

			}

			// Read RLE compressed data
			if ( dwaHeader.rleRawSize > 0 ) {

				const compressed = info.array.slice( inOffset.value, inOffset.value + dwaHeader.rleCompressedSize );
				const data = fflate.unzlibSync( compressed );
				rleBuffer = decodeRunLength( data.buffer );

				inOffset.value += dwaHeader.rleCompressedSize;

			}

			// Prepare outbuffer data offset
			let outBufferEnd = 0;
			const rowOffsets = new Array( channelData.length );
			for ( let i = 0; i < rowOffsets.length; ++ i ) {

				rowOffsets[ i ] = new Array();

			}

			for ( let y = 0; y < info.lines; ++ y ) {

				for ( let chan = 0; chan < channelData.length; ++ chan ) {

					rowOffsets[ chan ].push( outBufferEnd );
					outBufferEnd += channelData[ chan ].width * info.type * INT16_SIZE;

				}

			}

			// Lossy DCT decode RGB channels
			lossyDctDecode( cscSet, rowOffsets, channelData, acBuffer, dcBuffer, outBuffer );

			// Decode other channels
			for ( let i = 0; i < channelData.length; ++ i ) {

				const cd = channelData[ i ];

				if ( cd.decoded ) continue;

				switch ( cd.compression ) {

					case RLE:

						let row = 0;
						let rleOffset = 0;

						for ( let y = 0; y < info.lines; ++ y ) {

							let rowOffsetBytes = rowOffsets[ i ][ row ];

							for ( let x = 0; x < cd.width; ++ x ) {

								for ( let byte = 0; byte < INT16_SIZE * cd.type; ++ byte ) {

									outBuffer[ rowOffsetBytes ++ ] = rleBuffer[ rleOffset + byte * cd.width * cd.height ];

								}

								rleOffset ++;

							}

							row ++;

						}

						break;

					case LOSSY_DCT: // skip

					default:
						throw new Error( 'EXRLoader.parse: unsupported channel compression' );

				}

			}

			return new DataView( outBuffer.buffer );

		}

		function parseNullTerminatedString( buffer, offset ) {

			const uintBuffer = new Uint8Array( buffer );
			let endOffset = 0;

			while ( uintBuffer[ offset.value + endOffset ] != 0 ) {

				endOffset += 1;

			}

			const stringValue = new TextDecoder().decode(
				uintBuffer.slice( offset.value, offset.value + endOffset )
			);

			offset.value = offset.value + endOffset + 1;

			return stringValue;

		}

		function parseFixedLengthString( buffer, offset, size ) {

			const stringValue = new TextDecoder().decode(
				new Uint8Array( buffer ).slice( offset.value, offset.value + size )
			);

			offset.value = offset.value + size;

			return stringValue;

		}

		function parseRational( dataView, offset ) {

			const x = parseInt32( dataView, offset );
			const y = parseUint32( dataView, offset );

			return [ x, y ];

		}

		function parseTimecode( dataView, offset ) {

			const x = parseUint32( dataView, offset );
			const y = parseUint32( dataView, offset );

			return [ x, y ];

		}

		function parseInt32( dataView, offset ) {

			const Int32 = dataView.getInt32( offset.value, true );

			offset.value = offset.value + INT32_SIZE;

			return Int32;

		}

		function parseUint32( dataView, offset ) {

			const Uint32 = dataView.getUint32( offset.value, true );

			offset.value = offset.value + INT32_SIZE;

			return Uint32;

		}

		function parseUint8Array( uInt8Array, offset ) {

			const Uint8 = uInt8Array[ offset.value ];

			offset.value = offset.value + INT8_SIZE;

			return Uint8;

		}

		function parseUint8( dataView, offset ) {

			const Uint8 = dataView.getUint8( offset.value );

			offset.value = offset.value + INT8_SIZE;

			return Uint8;

		}

		const parseInt64 = function ( dataView, offset ) {

			let int;

			if ( 'getBigInt64' in DataView.prototype ) {

				int = Number( dataView.getBigInt64( offset.value, true ) );

			} else {

				int = dataView.getUint32( offset.value + 4, true ) + Number( dataView.getUint32( offset.value, true ) << 32 );

			}

			offset.value += ULONG_SIZE;

			return int;

		};

		function parseFloat32( dataView, offset ) {

			const float = dataView.getFloat32( offset.value, true );

			offset.value += FLOAT32_SIZE;

			return float;

		}

		function decodeFloat32( dataView, offset ) {

			return DataUtils.toHalfFloat( parseFloat32( dataView, offset ) );

		}

		// https://stackoverflow.com/questions/5678432/decompressing-half-precision-floats-in-javascript
		function decodeFloat16( binary ) {

			const exponent = ( binary & 0x7C00 ) >> 10,
				fraction = binary & 0x03FF;

			return ( binary >> 15 ? - 1 : 1 ) * (
				exponent ?
					(
						exponent === 0x1F ?
							fraction ? NaN : Infinity :
							Math.pow( 2, exponent - 15 ) * ( 1 + fraction / 0x400 )
					) :
					6.103515625e-5 * ( fraction / 0x400 )
			);

		}

		function parseUint16( dataView, offset ) {

			const Uint16 = dataView.getUint16( offset.value, true );

			offset.value += INT16_SIZE;

			return Uint16;

		}

		function parseFloat16( buffer, offset ) {

			return decodeFloat16( parseUint16( buffer, offset ) );

		}

		function parseChlist( dataView, buffer, offset, size ) {

			const startOffset = offset.value;
			const channels = [];

			while ( offset.value < ( startOffset + size - 1 ) ) {

				const name = parseNullTerminatedString( buffer, offset );
				const pixelType = parseInt32( dataView, offset );
				const pLinear = parseUint8( dataView, offset );
				offset.value += 3; // reserved, three chars
				const xSampling = parseInt32( dataView, offset );
				const ySampling = parseInt32( dataView, offset );

				channels.push( {
					name: name,
					pixelType: pixelType,
					pLinear: pLinear,
					xSampling: xSampling,
					ySampling: ySampling
				} );

			}

			offset.value += 1;

			return channels;

		}

		function parseChromaticities( dataView, offset ) {

			const redX = parseFloat32( dataView, offset );
			const redY = parseFloat32( dataView, offset );
			const greenX = parseFloat32( dataView, offset );
			const greenY = parseFloat32( dataView, offset );
			const blueX = parseFloat32( dataView, offset );
			const blueY = parseFloat32( dataView, offset );
			const whiteX = parseFloat32( dataView, offset );
			const whiteY = parseFloat32( dataView, offset );

			return { redX: redX, redY: redY, greenX: greenX, greenY: greenY, blueX: blueX, blueY: blueY, whiteX: whiteX, whiteY: whiteY };

		}

		function parseCompression( dataView, offset ) {

			const compressionCodes = [
				'NO_COMPRESSION',
				'RLE_COMPRESSION',
				'ZIPS_COMPRESSION',
				'ZIP_COMPRESSION',
				'PIZ_COMPRESSION',
				'PXR24_COMPRESSION',
				'B44_COMPRESSION',
				'B44A_COMPRESSION',
				'DWAA_COMPRESSION',
				'DWAB_COMPRESSION'
			];

			const compression = parseUint8( dataView, offset );

			return compressionCodes[ compression ];

		}

		function parseBox2i( dataView, offset ) {

			const xMin = parseUint32( dataView, offset );
			const yMin = parseUint32( dataView, offset );
			const xMax = parseUint32( dataView, offset );
			const yMax = parseUint32( dataView, offset );

			return { xMin: xMin, yMin: yMin, xMax: xMax, yMax: yMax };

		}

		function parseLineOrder( dataView, offset ) {

			const lineOrders = [
				'INCREASING_Y'
			];

			const lineOrder = parseUint8( dataView, offset );

			return lineOrders[ lineOrder ];

		}

		function parseV2f( dataView, offset ) {

			const x = parseFloat32( dataView, offset );
			const y = parseFloat32( dataView, offset );

			return [ x, y ];

		}

		function parseV3f( dataView, offset ) {

			const x = parseFloat32( dataView, offset );
			const y = parseFloat32( dataView, offset );
			const z = parseFloat32( dataView, offset );

			return [ x, y, z ];

		}

		function parseValue( dataView, buffer, offset, type, size ) {

			if ( type === 'string' || type === 'stringvector' || type === 'iccProfile' ) {

				return parseFixedLengthString( buffer, offset, size );

			} else if ( type === 'chlist' ) {

				return parseChlist( dataView, buffer, offset, size );

			} else if ( type === 'chromaticities' ) {

				return parseChromaticities( dataView, offset );

			} else if ( type === 'compression' ) {

				return parseCompression( dataView, offset );

			} else if ( type === 'box2i' ) {

				return parseBox2i( dataView, offset );

			} else if ( type === 'lineOrder' ) {

				return parseLineOrder( dataView, offset );

			} else if ( type === 'float' ) {

				return parseFloat32( dataView, offset );

			} else if ( type === 'v2f' ) {

				return parseV2f( dataView, offset );

			} else if ( type === 'v3f' ) {

				return parseV3f( dataView, offset );

			} else if ( type === 'int' ) {

				return parseInt32( dataView, offset );

			} else if ( type === 'rational' ) {

				return parseRational( dataView, offset );

			} else if ( type === 'timecode' ) {

				return parseTimecode( dataView, offset );

			} else if ( type === 'preview' ) {

				offset.value += size;
				return 'skipped';

			} else {

				offset.value += size;
				return undefined;

			}

		}

		function parseHeader( dataView, buffer, offset ) {

			const EXRHeader = {};

			if ( dataView.getUint32( 0, true ) != 20000630 ) { // magic

				throw new Error( 'THREE.EXRLoader: Provided file doesn\'t appear to be in OpenEXR format.' );

			}

			EXRHeader.version = dataView.getUint8( 4 );

			const spec = dataView.getUint8( 5 ); // fullMask

			EXRHeader.spec = {
				singleTile: !! ( spec & 2 ),
				longName: !! ( spec & 4 ),
				deepFormat: !! ( spec & 8 ),
				multiPart: !! ( spec & 16 ),
			};

			// start of header

			offset.value = 8; // start at 8 - after pre-amble

			let keepReading = true;

			while ( keepReading ) {

				const attributeName = parseNullTerminatedString( buffer, offset );

				if ( attributeName == 0 ) {

					keepReading = false;

				} else {

					const attributeType = parseNullTerminatedString( buffer, offset );
					const attributeSize = parseUint32( dataView, offset );
					const attributeValue = parseValue( dataView, buffer, offset, attributeType, attributeSize );

					if ( attributeValue === undefined ) {

						console.warn( `THREE.EXRLoader: Skipped unknown header attribute type \'${attributeType}\'.` );

					} else {

						EXRHeader[ attributeName ] = attributeValue;

					}

				}

			}

			if ( ( spec & ~ 0x04 ) != 0 ) { // unsupported tiled, deep-image, multi-part

				console.error( 'THREE.EXRHeader:', EXRHeader );
				throw new Error( 'THREE.EXRLoader: Provided file is currently unsupported.' );

			}

			return EXRHeader;

		}

		function setupDecoder( EXRHeader, dataView, uInt8Array, offset, outputType ) {

			const EXRDecoder = {
				size: 0,
				viewer: dataView,
				array: uInt8Array,
				offset: offset,
				width: EXRHeader.dataWindow.xMax - EXRHeader.dataWindow.xMin + 1,
				height: EXRHeader.dataWindow.yMax - EXRHeader.dataWindow.yMin + 1,
				channels: EXRHeader.channels.length,
				bytesPerLine: null,
				lines: null,
				inputSize: null,
				type: EXRHeader.channels[ 0 ].pixelType,
				uncompress: null,
				getter: null,
				format: null,
				colorSpace: LinearSRGBColorSpace,
			};

			switch ( EXRHeader.compression ) {

				case 'NO_COMPRESSION':
					EXRDecoder.lines = 1;
					EXRDecoder.uncompress = uncompressRAW;
					break;

				case 'RLE_COMPRESSION':
					EXRDecoder.lines = 1;
					EXRDecoder.uncompress = uncompressRLE;
					break;

				case 'ZIPS_COMPRESSION':
					EXRDecoder.lines = 1;
					EXRDecoder.uncompress = uncompressZIP;
					break;

				case 'ZIP_COMPRESSION':
					EXRDecoder.lines = 16;
					EXRDecoder.uncompress = uncompressZIP;
					break;

				case 'PIZ_COMPRESSION':
					EXRDecoder.lines = 32;
					EXRDecoder.uncompress = uncompressPIZ;
					break;

				case 'PXR24_COMPRESSION':
					EXRDecoder.lines = 16;
					EXRDecoder.uncompress = uncompressPXR;
					break;

				case 'DWAA_COMPRESSION':
					EXRDecoder.lines = 32;
					EXRDecoder.uncompress = uncompressDWA;
					break;

				case 'DWAB_COMPRESSION':
					EXRDecoder.lines = 256;
					EXRDecoder.uncompress = uncompressDWA;
					break;

				default:
					throw new Error( 'EXRLoader.parse: ' + EXRHeader.compression + ' is unsupported' );

			}

			EXRDecoder.scanlineBlockSize = EXRDecoder.lines;

			if ( EXRDecoder.type == 1 ) {

				// half
				switch ( outputType ) {

					case FloatType:
						EXRDecoder.getter = parseFloat16;
						EXRDecoder.inputSize = INT16_SIZE;
						break;

					case HalfFloatType:
						EXRDecoder.getter = parseUint16;
						EXRDecoder.inputSize = INT16_SIZE;
						break;

				}

			} else if ( EXRDecoder.type == 2 ) {

				// float
				switch ( outputType ) {

					case FloatType:
						EXRDecoder.getter = parseFloat32;
						EXRDecoder.inputSize = FLOAT32_SIZE;
						break;

					case HalfFloatType:
						EXRDecoder.getter = decodeFloat32;
						EXRDecoder.inputSize = FLOAT32_SIZE;

				}

			} else {

				throw new Error( 'EXRLoader.parse: unsupported pixelType ' + EXRDecoder.type + ' for ' + EXRHeader.compression + '.' );

			}

			EXRDecoder.blockCount = ( EXRHeader.dataWindow.yMax + 1 ) / EXRDecoder.scanlineBlockSize;

			for ( let i = 0; i < EXRDecoder.blockCount; i ++ )
				parseInt64( dataView, offset ); // scanlineOffset

			// we should be passed the scanline offset table, ready to start reading pixel data.

			// RGB images will be converted to RGBA format, preventing software emulation in select devices.
			EXRDecoder.outputChannels = ( ( EXRDecoder.channels == 3 ) ? 4 : EXRDecoder.channels );
			const size = EXRDecoder.width * EXRDecoder.height * EXRDecoder.outputChannels;

			switch ( outputType ) {

				case FloatType:
					EXRDecoder.byteArray = new Float32Array( size );

					// Fill initially with 1s for the alpha value if the texture is not RGBA, RGB values will be overwritten
					if ( EXRDecoder.channels < EXRDecoder.outputChannels )
						EXRDecoder.byteArray.fill( 1, 0, size );

					break;

				case HalfFloatType:
					EXRDecoder.byteArray = new Uint16Array( size );

					if ( EXRDecoder.channels < EXRDecoder.outputChannels )
						EXRDecoder.byteArray.fill( 0x3C00, 0, size ); // Uint16Array holds half float data, 0x3C00 is 1

					break;

				default:
					console.error( 'THREE.EXRLoader: unsupported type: ', outputType );
					break;

			}

			EXRDecoder.bytesPerLine = EXRDecoder.width * EXRDecoder.inputSize * EXRDecoder.channels;

			if ( EXRDecoder.outputChannels == 4 ) {

				EXRDecoder.format = RGBAFormat;
				EXRDecoder.colorSpace = LinearSRGBColorSpace;

			} else {

				EXRDecoder.format = RedFormat;
				EXRDecoder.colorSpace = NoColorSpace;

			}

			return EXRDecoder;

		}

		// start parsing file [START]

		const bufferDataView = new DataView( buffer );
		const uInt8Array = new Uint8Array( buffer );
		const offset = { value: 0 };

		// get header information and validate format.
		const EXRHeader = parseHeader( bufferDataView, buffer, offset );

		// get input compression information and prepare decoding.
		const EXRDecoder = setupDecoder( EXRHeader, bufferDataView, uInt8Array, offset, this.type );

		const tmpOffset = { value: 0 };
		const channelOffsets = { R: 0, G: 1, B: 2, A: 3, Y: 0 };

		for ( let scanlineBlockIdx = 0; scanlineBlockIdx < EXRDecoder.height / EXRDecoder.scanlineBlockSize; scanlineBlockIdx ++ ) {

			const line = parseUint32( bufferDataView, offset ); // line_no
			EXRDecoder.size = parseUint32( bufferDataView, offset ); // data_len
			EXRDecoder.lines = ( ( line + EXRDecoder.scanlineBlockSize > EXRDecoder.height ) ? ( EXRDecoder.height - line ) : EXRDecoder.scanlineBlockSize );

			const isCompressed = EXRDecoder.size < EXRDecoder.lines * EXRDecoder.bytesPerLine;
			const viewer = isCompressed ? EXRDecoder.uncompress( EXRDecoder ) : uncompressRAW( EXRDecoder );

			offset.value += EXRDecoder.size;

			for ( let line_y = 0; line_y < EXRDecoder.scanlineBlockSize; line_y ++ ) {

				const true_y = line_y + scanlineBlockIdx * EXRDecoder.scanlineBlockSize;
				if ( true_y >= EXRDecoder.height ) break;

				for ( let channelID = 0; channelID < EXRDecoder.channels; channelID ++ ) {

					const cOff = channelOffsets[ EXRHeader.channels[ channelID ].name ];

					for ( let x = 0; x < EXRDecoder.width; x ++ ) {

						tmpOffset.value = ( line_y * ( EXRDecoder.channels * EXRDecoder.width ) + channelID * EXRDecoder.width + x ) * EXRDecoder.inputSize;
						const outIndex = ( EXRDecoder.height - 1 - true_y ) * ( EXRDecoder.width * EXRDecoder.outputChannels ) + x * EXRDecoder.outputChannels + cOff;
						EXRDecoder.byteArray[ outIndex ] = EXRDecoder.getter( viewer, tmpOffset );

					}

				}

			}

		}

		return {
			header: EXRHeader,
			width: EXRDecoder.width,
			height: EXRDecoder.height,
			data: EXRDecoder.byteArray,
			format: EXRDecoder.format,
			colorSpace: EXRDecoder.colorSpace,
			type: this.type,
		};

	}

	setDataType( value ) {

		this.type = value;
		return this;

	}

	load( url, onLoad, onProgress, onError ) {

		function onLoadCallback( texture, texData ) {

			texture.colorSpace = texData.colorSpace;
			texture.minFilter = LinearFilter;
			texture.magFilter = LinearFilter;
			texture.generateMipmaps = false;
			texture.flipY = false;

			if ( onLoad ) onLoad( texture, texData );

		}

		return super.load( url, onLoadCallback, onProgress, onError );

	}

}



return EXRLoader;
};
/* three.js GLTFLoader and SkeletonUtils, MIT licensed (see vendor/LICENSE-three-MIT.txt). Wrapped for Bonntown. */
BT.vendorGLTF = function (THREE) {
const SU = (function () {
const { AnimationClip, AnimationMixer, Matrix4, Quaternion, QuaternionKeyframeTrack, SkeletonHelper, Vector3, VectorKeyframeTrack } = THREE;


function retarget( target, source, options = {} ) {

	const pos = new Vector3(),
		quat = new Quaternion(),
		scale = new Vector3(),
		bindBoneMatrix = new Matrix4(),
		relativeMatrix = new Matrix4(),
		globalMatrix = new Matrix4();

	options.preserveMatrix = options.preserveMatrix !== undefined ? options.preserveMatrix : true;
	options.preservePosition = options.preservePosition !== undefined ? options.preservePosition : true;
	options.preserveHipPosition = options.preserveHipPosition !== undefined ? options.preserveHipPosition : false;
	options.useTargetMatrix = options.useTargetMatrix !== undefined ? options.useTargetMatrix : false;
	options.hip = options.hip !== undefined ? options.hip : 'hip';
	options.names = options.names || {};

	const sourceBones = source.isObject3D ? source.skeleton.bones : getBones( source ),
		bones = target.isObject3D ? target.skeleton.bones : getBones( target );

	let bindBones,
		bone, name, boneTo,
		bonesPosition;

	// reset bones

	if ( target.isObject3D ) {

		target.skeleton.pose();

	} else {

		options.useTargetMatrix = true;
		options.preserveMatrix = false;

	}

	if ( options.preservePosition ) {

		bonesPosition = [];

		for ( let i = 0; i < bones.length; i ++ ) {

			bonesPosition.push( bones[ i ].position.clone() );

		}

	}

	if ( options.preserveMatrix ) {

		// reset matrix

		target.updateMatrixWorld();

		target.matrixWorld.identity();

		// reset children matrix

		for ( let i = 0; i < target.children.length; ++ i ) {

			target.children[ i ].updateMatrixWorld( true );

		}

	}

	if ( options.offsets ) {

		bindBones = [];

		for ( let i = 0; i < bones.length; ++ i ) {

			bone = bones[ i ];
			name = options.names[ bone.name ] || bone.name;

			if ( options.offsets[ name ] ) {

				bone.matrix.multiply( options.offsets[ name ] );

				bone.matrix.decompose( bone.position, bone.quaternion, bone.scale );

				bone.updateMatrixWorld();

			}

			bindBones.push( bone.matrixWorld.clone() );

		}

	}

	for ( let i = 0; i < bones.length; ++ i ) {

		bone = bones[ i ];
		name = options.names[ bone.name ] || bone.name;

		boneTo = getBoneByName( name, sourceBones );

		globalMatrix.copy( bone.matrixWorld );

		if ( boneTo ) {

			boneTo.updateMatrixWorld();

			if ( options.useTargetMatrix ) {

				relativeMatrix.copy( boneTo.matrixWorld );

			} else {

				relativeMatrix.copy( target.matrixWorld ).invert();
				relativeMatrix.multiply( boneTo.matrixWorld );

			}

			// ignore scale to extract rotation

			scale.setFromMatrixScale( relativeMatrix );
			relativeMatrix.scale( scale.set( 1 / scale.x, 1 / scale.y, 1 / scale.z ) );

			// apply to global matrix

			globalMatrix.makeRotationFromQuaternion( quat.setFromRotationMatrix( relativeMatrix ) );

			if ( target.isObject3D ) {

				const boneIndex = bones.indexOf( bone ),
					wBindMatrix = bindBones ? bindBones[ boneIndex ] : bindBoneMatrix.copy( target.skeleton.boneInverses[ boneIndex ] ).invert();

				globalMatrix.multiply( wBindMatrix );

			}

			globalMatrix.copyPosition( relativeMatrix );

		}

		if ( bone.parent && bone.parent.isBone ) {

			bone.matrix.copy( bone.parent.matrixWorld ).invert();
			bone.matrix.multiply( globalMatrix );

		} else {

			bone.matrix.copy( globalMatrix );

		}

		if ( options.preserveHipPosition && name === options.hip ) {

			bone.matrix.setPosition( pos.set( 0, bone.position.y, 0 ) );

		}

		bone.matrix.decompose( bone.position, bone.quaternion, bone.scale );

		bone.updateMatrixWorld();

	}

	if ( options.preservePosition ) {

		for ( let i = 0; i < bones.length; ++ i ) {

			bone = bones[ i ];
			name = options.names[ bone.name ] || bone.name;

			if ( name !== options.hip ) {

				bone.position.copy( bonesPosition[ i ] );

			}

		}

	}

	if ( options.preserveMatrix ) {

		// restore matrix

		target.updateMatrixWorld( true );

	}

}

function retargetClip( target, source, clip, options = {} ) {

	options.useFirstFramePosition = options.useFirstFramePosition !== undefined ? options.useFirstFramePosition : false;
	// Calculate the fps from the source clip based on the track with the most frames, unless fps is already provided.
	options.fps = options.fps !== undefined ? options.fps : ( Math.max( ...clip.tracks.map( track => track.times.length ) ) / clip.duration );
	options.names = options.names || [];

	if ( ! source.isObject3D ) {

		source = getHelperFromSkeleton( source );

	}

	const numFrames = Math.round( clip.duration * ( options.fps / 1000 ) * 1000 ),
		delta = clip.duration / ( numFrames - 1 ),
		convertedTracks = [],
		mixer = new AnimationMixer( source ),
		bones = getBones( target.skeleton ),
		boneDatas = [];
	let positionOffset,
		bone, boneTo, boneData,
		name;

	mixer.clipAction( clip ).play();
	mixer.update( 0 );

	source.updateMatrixWorld();

	for ( let i = 0; i < numFrames; ++ i ) {

		const time = i * delta;

		retarget( target, source, options );

		for ( let j = 0; j < bones.length; ++ j ) {

			name = options.names[ bones[ j ].name ] || bones[ j ].name;

			boneTo = getBoneByName( name, source.skeleton );

			if ( boneTo ) {

				bone = bones[ j ];
				boneData = boneDatas[ j ] = boneDatas[ j ] || { bone: bone };

				if ( options.hip === name ) {

					if ( ! boneData.pos ) {

						boneData.pos = {
							times: new Float32Array( numFrames ),
							values: new Float32Array( numFrames * 3 )
						};

					}

					if ( options.useFirstFramePosition ) {

						if ( i === 0 ) {

							positionOffset = bone.position.clone();

						}

						bone.position.sub( positionOffset );

					}

					boneData.pos.times[ i ] = time;

					bone.position.toArray( boneData.pos.values, i * 3 );

				}

				if ( ! boneData.quat ) {

					boneData.quat = {
						times: new Float32Array( numFrames ),
						values: new Float32Array( numFrames * 4 )
					};

				}

				boneData.quat.times[ i ] = time;

				bone.quaternion.toArray( boneData.quat.values, i * 4 );

			}

		}

		if ( i === numFrames - 2 ) {

			// last mixer update before final loop iteration
			// make sure we do not go over or equal to clip duration
			mixer.update( delta - 0.0000001 );

		} else {

			mixer.update( delta );

		}

		source.updateMatrixWorld();

	}

	for ( let i = 0; i < boneDatas.length; ++ i ) {

		boneData = boneDatas[ i ];

		if ( boneData ) {

			if ( boneData.pos ) {

				convertedTracks.push( new VectorKeyframeTrack(
					'.bones[' + boneData.bone.name + '].position',
					boneData.pos.times,
					boneData.pos.values
				) );

			}

			convertedTracks.push( new QuaternionKeyframeTrack(
				'.bones[' + boneData.bone.name + '].quaternion',
				boneData.quat.times,
				boneData.quat.values
			) );

		}

	}

	mixer.uncacheAction( clip );

	return new AnimationClip( clip.name, - 1, convertedTracks );

}

function clone( source ) {

	const sourceLookup = new Map();
	const cloneLookup = new Map();

	const clone = source.clone();

	parallelTraverse( source, clone, function ( sourceNode, clonedNode ) {

		sourceLookup.set( clonedNode, sourceNode );
		cloneLookup.set( sourceNode, clonedNode );

	} );

	clone.traverse( function ( node ) {

		if ( ! node.isSkinnedMesh ) return;

		const clonedMesh = node;
		const sourceMesh = sourceLookup.get( node );
		const sourceBones = sourceMesh.skeleton.bones;

		clonedMesh.skeleton = sourceMesh.skeleton.clone();
		clonedMesh.bindMatrix.copy( sourceMesh.bindMatrix );

		clonedMesh.skeleton.bones = sourceBones.map( function ( bone ) {

			return cloneLookup.get( bone );

		} );

		clonedMesh.bind( clonedMesh.skeleton, clonedMesh.bindMatrix );

	} );

	return clone;

}

// internal helper

function getBoneByName( name, skeleton ) {

	for ( let i = 0, bones = getBones( skeleton ); i < bones.length; i ++ ) {

		if ( name === bones[ i ].name )

			return bones[ i ];

	}

}

function getBones( skeleton ) {

	return Array.isArray( skeleton ) ? skeleton : skeleton.bones;

}


function getHelperFromSkeleton( skeleton ) {

	const source = new SkeletonHelper( skeleton.bones[ 0 ] );
	source.skeleton = skeleton;

	return source;

}

function parallelTraverse( a, b, callback ) {

	callback( a, b );

	for ( let i = 0; i < a.children.length; i ++ ) {

		parallelTraverse( a.children[ i ], b.children[ i ], callback );

	}

}



return { clone, retarget, retargetClip };
})();
const GL = (function () {
const { TrianglesDrawMode } = THREE;
const { AnimationClip, Bone, Box3, BufferAttribute, BufferGeometry, ClampToEdgeWrapping, Color, ColorManagement, DirectionalLight, DoubleSide, FileLoader, FrontSide, Group, ImageBitmapLoader, InstancedMesh, InterleavedBuffer, InterleavedBufferAttribute, Interpolant, InterpolateDiscrete, InterpolateLinear, Line, LineBasicMaterial, LineLoop, LineSegments, LinearFilter, LinearMipmapLinearFilter, LinearMipmapNearestFilter, LinearSRGBColorSpace, Loader, LoaderUtils, Material, MathUtils, Matrix4, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, MirroredRepeatWrapping, NearestFilter, NearestMipmapLinearFilter, NearestMipmapNearestFilter, NumberKeyframeTrack, Object3D, OrthographicCamera, PerspectiveCamera, PointLight, Points, PointsMaterial, PropertyBinding, Quaternion, QuaternionKeyframeTrack, RepeatWrapping, Skeleton, SkinnedMesh, Sphere, SpotLight, Texture, TextureLoader, TriangleFanDrawMode, TriangleStripDrawMode, Vector2, Vector3, VectorKeyframeTrack, SRGBColorSpace, InstancedBufferAttribute } = THREE;


class GLTFLoader extends Loader {

	constructor( manager ) {

		super( manager );

		this.dracoLoader = null;
		this.ktx2Loader = null;
		this.meshoptDecoder = null;

		this.pluginCallbacks = [];

		this.register( function ( parser ) {

			return new GLTFMaterialsClearcoatExtension( parser );

		} );

		this.register( function ( parser ) {

			return new GLTFTextureBasisUExtension( parser );

		} );

		this.register( function ( parser ) {

			return new GLTFTextureWebPExtension( parser );

		} );

		this.register( function ( parser ) {

			return new GLTFTextureAVIFExtension( parser );

		} );

		this.register( function ( parser ) {

			return new GLTFMaterialsSheenExtension( parser );

		} );

		this.register( function ( parser ) {

			return new GLTFMaterialsTransmissionExtension( parser );

		} );

		this.register( function ( parser ) {

			return new GLTFMaterialsVolumeExtension( parser );

		} );

		this.register( function ( parser ) {

			return new GLTFMaterialsIorExtension( parser );

		} );

		this.register( function ( parser ) {

			return new GLTFMaterialsEmissiveStrengthExtension( parser );

		} );

		this.register( function ( parser ) {

			return new GLTFMaterialsSpecularExtension( parser );

		} );

		this.register( function ( parser ) {

			return new GLTFMaterialsIridescenceExtension( parser );

		} );

		this.register( function ( parser ) {

			return new GLTFMaterialsAnisotropyExtension( parser );

		} );

		this.register( function ( parser ) {

			return new GLTFMaterialsBumpExtension( parser );

		} );

		this.register( function ( parser ) {

			return new GLTFLightsExtension( parser );

		} );

		this.register( function ( parser ) {

			return new GLTFMeshoptCompression( parser );

		} );

		this.register( function ( parser ) {

			return new GLTFMeshGpuInstancing( parser );

		} );

	}

	load( url, onLoad, onProgress, onError ) {

		const scope = this;

		let resourcePath;

		if ( this.resourcePath !== '' ) {

			resourcePath = this.resourcePath;

		} else if ( this.path !== '' ) {

			// If a base path is set, resources will be relative paths from that plus the relative path of the gltf file
			// Example  path = 'https://my-cnd-server.com/', url = 'assets/models/model.gltf'
			// resourcePath = 'https://my-cnd-server.com/assets/models/'
			// referenced resource 'model.bin' will be loaded from 'https://my-cnd-server.com/assets/models/model.bin'
			// referenced resource '../textures/texture.png' will be loaded from 'https://my-cnd-server.com/assets/textures/texture.png'
			const relativeUrl = LoaderUtils.extractUrlBase( url );
			resourcePath = LoaderUtils.resolveURL( relativeUrl, this.path );

		} else {

			resourcePath = LoaderUtils.extractUrlBase( url );

		}

		// Tells the LoadingManager to track an extra item, which resolves after
		// the model is fully loaded. This means the count of items loaded will
		// be incorrect, but ensures manager.onLoad() does not fire early.
		this.manager.itemStart( url );

		const _onError = function ( e ) {

			if ( onError ) {

				onError( e );

			} else {

				console.error( e );

			}

			scope.manager.itemError( url );
			scope.manager.itemEnd( url );

		};

		const loader = new FileLoader( this.manager );

		loader.setPath( this.path );
		loader.setResponseType( 'arraybuffer' );
		loader.setRequestHeader( this.requestHeader );
		loader.setWithCredentials( this.withCredentials );

		loader.load( url, function ( data ) {

			try {

				scope.parse( data, resourcePath, function ( gltf ) {

					onLoad( gltf );

					scope.manager.itemEnd( url );

				}, _onError );

			} catch ( e ) {

				_onError( e );

			}

		}, onProgress, _onError );

	}

	setDRACOLoader( dracoLoader ) {

		this.dracoLoader = dracoLoader;
		return this;

	}

	setDDSLoader() {

		throw new Error(

			'THREE.GLTFLoader: "MSFT_texture_dds" no longer supported. Please update to "KHR_texture_basisu".'

		);

	}

	setKTX2Loader( ktx2Loader ) {

		this.ktx2Loader = ktx2Loader;
		return this;

	}

	setMeshoptDecoder( meshoptDecoder ) {

		this.meshoptDecoder = meshoptDecoder;
		return this;

	}

	register( callback ) {

		if ( this.pluginCallbacks.indexOf( callback ) === - 1 ) {

			this.pluginCallbacks.push( callback );

		}

		return this;

	}

	unregister( callback ) {

		if ( this.pluginCallbacks.indexOf( callback ) !== - 1 ) {

			this.pluginCallbacks.splice( this.pluginCallbacks.indexOf( callback ), 1 );

		}

		return this;

	}

	parse( data, path, onLoad, onError ) {

		let json;
		const extensions = {};
		const plugins = {};
		const textDecoder = new TextDecoder();

		if ( typeof data === 'string' ) {

			json = JSON.parse( data );

		} else if ( data instanceof ArrayBuffer ) {

			const magic = textDecoder.decode( new Uint8Array( data, 0, 4 ) );

			if ( magic === BINARY_EXTENSION_HEADER_MAGIC ) {

				try {

					extensions[ EXTENSIONS.KHR_BINARY_GLTF ] = new GLTFBinaryExtension( data );

				} catch ( error ) {

					if ( onError ) onError( error );
					return;

				}

				json = JSON.parse( extensions[ EXTENSIONS.KHR_BINARY_GLTF ].content );

			} else {

				json = JSON.parse( textDecoder.decode( data ) );

			}

		} else {

			json = data;

		}

		if ( json.asset === undefined || json.asset.version[ 0 ] < 2 ) {

			if ( onError ) onError( new Error( 'THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported.' ) );
			return;

		}

		const parser = new GLTFParser( json, {

			path: path || this.resourcePath || '',
			crossOrigin: this.crossOrigin,
			requestHeader: this.requestHeader,
			manager: this.manager,
			ktx2Loader: this.ktx2Loader,
			meshoptDecoder: this.meshoptDecoder

		} );

		parser.fileLoader.setRequestHeader( this.requestHeader );

		for ( let i = 0; i < this.pluginCallbacks.length; i ++ ) {

			const plugin = this.pluginCallbacks[ i ]( parser );

			if ( ! plugin.name ) console.error( 'THREE.GLTFLoader: Invalid plugin found: missing name' );

			plugins[ plugin.name ] = plugin;

			// Workaround to avoid determining as unknown extension
			// in addUnknownExtensionsToUserData().
			// Remove this workaround if we move all the existing
			// extension handlers to plugin system
			extensions[ plugin.name ] = true;

		}

		if ( json.extensionsUsed ) {

			for ( let i = 0; i < json.extensionsUsed.length; ++ i ) {

				const extensionName = json.extensionsUsed[ i ];
				const extensionsRequired = json.extensionsRequired || [];

				switch ( extensionName ) {

					case EXTENSIONS.KHR_MATERIALS_UNLIT:
						extensions[ extensionName ] = new GLTFMaterialsUnlitExtension();
						break;

					case EXTENSIONS.KHR_DRACO_MESH_COMPRESSION:
						extensions[ extensionName ] = new GLTFDracoMeshCompressionExtension( json, this.dracoLoader );
						break;

					case EXTENSIONS.KHR_TEXTURE_TRANSFORM:
						extensions[ extensionName ] = new GLTFTextureTransformExtension();
						break;

					case EXTENSIONS.KHR_MESH_QUANTIZATION:
						extensions[ extensionName ] = new GLTFMeshQuantizationExtension();
						break;

					default:

						if ( extensionsRequired.indexOf( extensionName ) >= 0 && plugins[ extensionName ] === undefined ) {

							console.warn( 'THREE.GLTFLoader: Unknown extension "' + extensionName + '".' );

						}

				}

			}

		}

		parser.setExtensions( extensions );
		parser.setPlugins( plugins );
		parser.parse( onLoad, onError );

	}

	parseAsync( data, path ) {

		const scope = this;

		return new Promise( function ( resolve, reject ) {

			scope.parse( data, path, resolve, reject );

		} );

	}

}

/* GLTFREGISTRY */

function GLTFRegistry() {

	let objects = {};

	return	{

		get: function ( key ) {

			return objects[ key ];

		},

		add: function ( key, object ) {

			objects[ key ] = object;

		},

		remove: function ( key ) {

			delete objects[ key ];

		},

		removeAll: function () {

			objects = {};

		}

	};

}

/*********************************/
/********** EXTENSIONS ***********/
/*********************************/

const EXTENSIONS = {
	KHR_BINARY_GLTF: 'KHR_binary_glTF',
	KHR_DRACO_MESH_COMPRESSION: 'KHR_draco_mesh_compression',
	KHR_LIGHTS_PUNCTUAL: 'KHR_lights_punctual',
	KHR_MATERIALS_CLEARCOAT: 'KHR_materials_clearcoat',
	KHR_MATERIALS_IOR: 'KHR_materials_ior',
	KHR_MATERIALS_SHEEN: 'KHR_materials_sheen',
	KHR_MATERIALS_SPECULAR: 'KHR_materials_specular',
	KHR_MATERIALS_TRANSMISSION: 'KHR_materials_transmission',
	KHR_MATERIALS_IRIDESCENCE: 'KHR_materials_iridescence',
	KHR_MATERIALS_ANISOTROPY: 'KHR_materials_anisotropy',
	KHR_MATERIALS_UNLIT: 'KHR_materials_unlit',
	KHR_MATERIALS_VOLUME: 'KHR_materials_volume',
	KHR_TEXTURE_BASISU: 'KHR_texture_basisu',
	KHR_TEXTURE_TRANSFORM: 'KHR_texture_transform',
	KHR_MESH_QUANTIZATION: 'KHR_mesh_quantization',
	KHR_MATERIALS_EMISSIVE_STRENGTH: 'KHR_materials_emissive_strength',
	EXT_MATERIALS_BUMP: 'EXT_materials_bump',
	EXT_TEXTURE_WEBP: 'EXT_texture_webp',
	EXT_TEXTURE_AVIF: 'EXT_texture_avif',
	EXT_MESHOPT_COMPRESSION: 'EXT_meshopt_compression',
	EXT_MESH_GPU_INSTANCING: 'EXT_mesh_gpu_instancing'
};

/**
 * Punctual Lights Extension
 *
 * Specification: https://github.com/KhronosGroup/glTF/tree/master/extensions/2.0/Khronos/KHR_lights_punctual
 */
class GLTFLightsExtension {

	constructor( parser ) {

		this.parser = parser;
		this.name = EXTENSIONS.KHR_LIGHTS_PUNCTUAL;

		// Object3D instance caches
		this.cache = { refs: {}, uses: {} };

	}

	_markDefs() {

		const parser = this.parser;
		const nodeDefs = this.parser.json.nodes || [];

		for ( let nodeIndex = 0, nodeLength = nodeDefs.length; nodeIndex < nodeLength; nodeIndex ++ ) {

			const nodeDef = nodeDefs[ nodeIndex ];

			if ( nodeDef.extensions
					&& nodeDef.extensions[ this.name ]
					&& nodeDef.extensions[ this.name ].light !== undefined ) {

				parser._addNodeRef( this.cache, nodeDef.extensions[ this.name ].light );

			}

		}

	}

	_loadLight( lightIndex ) {

		const parser = this.parser;
		const cacheKey = 'light:' + lightIndex;
		let dependency = parser.cache.get( cacheKey );

		if ( dependency ) return dependency;

		const json = parser.json;
		const extensions = ( json.extensions && json.extensions[ this.name ] ) || {};
		const lightDefs = extensions.lights || [];
		const lightDef = lightDefs[ lightIndex ];
		let lightNode;

		const color = new Color( 0xffffff );

		if ( lightDef.color !== undefined ) color.setRGB( lightDef.color[ 0 ], lightDef.color[ 1 ], lightDef.color[ 2 ], LinearSRGBColorSpace );

		const range = lightDef.range !== undefined ? lightDef.range : 0;

		switch ( lightDef.type ) {

			case 'directional':
				lightNode = new DirectionalLight( color );
				lightNode.target.position.set( 0, 0, - 1 );
				lightNode.add( lightNode.target );
				break;

			case 'point':
				lightNode = new PointLight( color );
				lightNode.distance = range;
				break;

			case 'spot':
				lightNode = new SpotLight( color );
				lightNode.distance = range;
				// Handle spotlight properties.
				lightDef.spot = lightDef.spot || {};
				lightDef.spot.innerConeAngle = lightDef.spot.innerConeAngle !== undefined ? lightDef.spot.innerConeAngle : 0;
				lightDef.spot.outerConeAngle = lightDef.spot.outerConeAngle !== undefined ? lightDef.spot.outerConeAngle : Math.PI / 4.0;
				lightNode.angle = lightDef.spot.outerConeAngle;
				lightNode.penumbra = 1.0 - lightDef.spot.innerConeAngle / lightDef.spot.outerConeAngle;
				lightNode.target.position.set( 0, 0, - 1 );
				lightNode.add( lightNode.target );
				break;

			default:
				throw new Error( 'THREE.GLTFLoader: Unexpected light type: ' + lightDef.type );

		}

		// Some lights (e.g. spot) default to a position other than the origin. Reset the position
		// here, because node-level parsing will only override position if explicitly specified.
		lightNode.position.set( 0, 0, 0 );

		lightNode.decay = 2;

		assignExtrasToUserData( lightNode, lightDef );

		if ( lightDef.intensity !== undefined ) lightNode.intensity = lightDef.intensity;

		lightNode.name = parser.createUniqueName( lightDef.name || ( 'light_' + lightIndex ) );

		dependency = Promise.resolve( lightNode );

		parser.cache.add( cacheKey, dependency );

		return dependency;

	}

	getDependency( type, index ) {

		if ( type !== 'light' ) return;

		return this._loadLight( index );

	}

	createNodeAttachment( nodeIndex ) {

		const self = this;
		const parser = this.parser;
		const json = parser.json;
		const nodeDef = json.nodes[ nodeIndex ];
		const lightDef = ( nodeDef.extensions && nodeDef.extensions[ this.name ] ) || {};
		const lightIndex = lightDef.light;

		if ( lightIndex === undefined ) return null;

		return this._loadLight( lightIndex ).then( function ( light ) {

			return parser._getNodeRef( self.cache, lightIndex, light );

		} );

	}

}

/**
 * Unlit Materials Extension
 *
 * Specification: https://github.com/KhronosGroup/glTF/tree/master/extensions/2.0/Khronos/KHR_materials_unlit
 */
class GLTFMaterialsUnlitExtension {

	constructor() {

		this.name = EXTENSIONS.KHR_MATERIALS_UNLIT;

	}

	getMaterialType() {

		return MeshBasicMaterial;

	}

	extendParams( materialParams, materialDef, parser ) {

		const pending = [];

		materialParams.color = new Color( 1.0, 1.0, 1.0 );
		materialParams.opacity = 1.0;

		const metallicRoughness = materialDef.pbrMetallicRoughness;

		if ( metallicRoughness ) {

			if ( Array.isArray( metallicRoughness.baseColorFactor ) ) {

				const array = metallicRoughness.baseColorFactor;

				materialParams.color.setRGB( array[ 0 ], array[ 1 ], array[ 2 ], LinearSRGBColorSpace );
				materialParams.opacity = array[ 3 ];

			}

			if ( metallicRoughness.baseColorTexture !== undefined ) {

				pending.push( parser.assignTexture( materialParams, 'map', metallicRoughness.baseColorTexture, SRGBColorSpace ) );

			}

		}

		return Promise.all( pending );

	}

}

/**
 * Materials Emissive Strength Extension
 *
 * Specification: https://github.com/KhronosGroup/glTF/blob/5768b3ce0ef32bc39cdf1bef10b948586635ead3/extensions/2.0/Khronos/KHR_materials_emissive_strength/README.md
 */
class GLTFMaterialsEmissiveStrengthExtension {

	constructor( parser ) {

		this.parser = parser;
		this.name = EXTENSIONS.KHR_MATERIALS_EMISSIVE_STRENGTH;

	}

	extendMaterialParams( materialIndex, materialParams ) {

		const parser = this.parser;
		const materialDef = parser.json.materials[ materialIndex ];

		if ( ! materialDef.extensions || ! materialDef.extensions[ this.name ] ) {

			return Promise.resolve();

		}

		const emissiveStrength = materialDef.extensions[ this.name ].emissiveStrength;

		if ( emissiveStrength !== undefined ) {

			materialParams.emissiveIntensity = emissiveStrength;

		}

		return Promise.resolve();

	}

}

/**
 * Clearcoat Materials Extension
 *
 * Specification: https://github.com/KhronosGroup/glTF/tree/master/extensions/2.0/Khronos/KHR_materials_clearcoat
 */
class GLTFMaterialsClearcoatExtension {

	constructor( parser ) {

		this.parser = parser;
		this.name = EXTENSIONS.KHR_MATERIALS_CLEARCOAT;

	}

	getMaterialType( materialIndex ) {

		const parser = this.parser;
		const materialDef = parser.json.materials[ materialIndex ];

		if ( ! materialDef.extensions || ! materialDef.extensions[ this.name ] ) return null;

		return MeshPhysicalMaterial;

	}

	extendMaterialParams( materialIndex, materialParams ) {

		const parser = this.parser;
		const materialDef = parser.json.materials[ materialIndex ];

		if ( ! materialDef.extensions || ! materialDef.extensions[ this.name ] ) {

			return Promise.resolve();

		}

		const pending = [];

		const extension = materialDef.extensions[ this.name ];

		if ( extension.clearcoatFactor !== undefined ) {

			materialParams.clearcoat = extension.clearcoatFactor;

		}

		if ( extension.clearcoatTexture !== undefined ) {

			pending.push( parser.assignTexture( materialParams, 'clearcoatMap', extension.clearcoatTexture ) );

		}

		if ( extension.clearcoatRoughnessFactor !== undefined ) {

			materialParams.clearcoatRoughness = extension.clearcoatRoughnessFactor;

		}

		if ( extension.clearcoatRoughnessTexture !== undefined ) {

			pending.push( parser.assignTexture( materialParams, 'clearcoatRoughnessMap', extension.clearcoatRoughnessTexture ) );

		}

		if ( extension.clearcoatNormalTexture !== undefined ) {

			pending.push( parser.assignTexture( materialParams, 'clearcoatNormalMap', extension.clearcoatNormalTexture ) );

			if ( extension.clearcoatNormalTexture.scale !== undefined ) {

				const scale = extension.clearcoatNormalTexture.scale;

				materialParams.clearcoatNormalScale = new Vector2( scale, scale );

			}

		}

		return Promise.all( pending );

	}

}

/**
 * Iridescence Materials Extension
 *
 * Specification: https://github.com/KhronosGroup/glTF/tree/master/extensions/2.0/Khronos/KHR_materials_iridescence
 */
class GLTFMaterialsIridescenceExtension {

	constructor( parser ) {

		this.parser = parser;
		this.name = EXTENSIONS.KHR_MATERIALS_IRIDESCENCE;

	}

	getMaterialType( materialIndex ) {

		const parser = this.parser;
		const materialDef = parser.json.materials[ materialIndex ];

		if ( ! materialDef.extensions || ! materialDef.extensions[ this.name ] ) return null;

		return MeshPhysicalMaterial;

	}

	extendMaterialParams( materialIndex, materialParams ) {

		const parser = this.parser;
		const materialDef = parser.json.materials[ materialIndex ];

		if ( ! materialDef.extensions || ! materialDef.extensions[ this.name ] ) {

			return Promise.resolve();

		}

		const pending = [];

		const extension = materialDef.extensions[ this.name ];

		if ( extension.iridescenceFactor !== undefined ) {

			materialParams.iridescence = extension.iridescenceFactor;

		}

		if ( extension.iridescenceTexture !== undefined ) {

			pending.push( parser.assignTexture( materialParams, 'iridescenceMap', extension.iridescenceTexture ) );

		}

		if ( extension.iridescenceIor !== undefined ) {

			materialParams.iridescenceIOR = extension.iridescenceIor;

		}

		if ( materialParams.iridescenceThicknessRange === undefined ) {

			materialParams.iridescenceThicknessRange = [ 100, 400 ];

		}

		if ( extension.iridescenceThicknessMinimum !== undefined ) {

			materialParams.iridescenceThicknessRange[ 0 ] = extension.iridescenceThicknessMinimum;

		}

		if ( extension.iridescenceThicknessMaximum !== undefined ) {

			materialParams.iridescenceThicknessRange[ 1 ] = extension.iridescenceThicknessMaximum;

		}

		if ( extension.iridescenceThicknessTexture !== undefined ) {

			pending.push( parser.assignTexture( materialParams, 'iridescenceThicknessMap', extension.iridescenceThicknessTexture ) );

		}

		return Promise.all( pending );

	}

}

/**
 * Sheen Materials Extension
 *
 * Specification: https://github.com/KhronosGroup/glTF/tree/main/extensions/2.0/Khronos/KHR_materials_sheen
 */
class GLTFMaterialsSheenExtension {

	constructor( parser ) {

		this.parser = parser;
		this.name = EXTENSIONS.KHR_MATERIALS_SHEEN;

	}

	getMaterialType( materialIndex ) {

		const parser = this.parser;
		const materialDef = parser.json.materials[ materialIndex ];

		if ( ! materialDef.extensions || ! materialDef.extensions[ this.name ] ) return null;

		return MeshPhysicalMaterial;

	}

	extendMaterialParams( materialIndex, materialParams ) {

		const parser = this.parser;
		const materialDef = parser.json.materials[ materialIndex ];

		if ( ! materialDef.extensions || ! materialDef.extensions[ this.name ] ) {

			return Promise.resolve();

		}

		const pending = [];

		materialParams.sheenColor = new Color( 0, 0, 0 );
		materialParams.sheenRoughness = 0;
		materialParams.sheen = 1;

		const extension = materialDef.extensions[ this.name ];

		if ( extension.sheenColorFactor !== undefined ) {

			const colorFactor = extension.sheenColorFactor;
			materialParams.sheenColor.setRGB( colorFactor[ 0 ], colorFactor[ 1 ], colorFactor[ 2 ], LinearSRGBColorSpace );

		}

		if ( extension.sheenRoughnessFactor !== undefined ) {

			materialParams.sheenRoughness = extension.sheenRoughnessFactor;

		}

		if ( extension.sheenColorTexture !== undefined ) {

			pending.push( parser.assignTexture( materialParams, 'sheenColorMap', extension.sheenColorTexture, SRGBColorSpace ) );

		}

		if ( extension.sheenRoughnessTexture !== undefined ) {

			pending.push( parser.assignTexture( materialParams, 'sheenRoughnessMap', extension.sheenRoughnessTexture ) );

		}

		return Promise.all( pending );

	}

}

/**
 * Transmission Materials Extension
 *
 * Specification: https://github.com/KhronosGroup/glTF/tree/master/extensions/2.0/Khronos/KHR_materials_transmission
 * Draft: https://github.com/KhronosGroup/glTF/pull/1698
 */
class GLTFMaterialsTransmissionExtension {

	constructor( parser ) {

		this.parser = parser;
		this.name = EXTENSIONS.KHR_MATERIALS_TRANSMISSION;

	}

	getMaterialType( materialIndex ) {

		const parser = this.parser;
		const materialDef = parser.json.materials[ materialIndex ];

		if ( ! materialDef.extensions || ! materialDef.extensions[ this.name ] ) return null;

		return MeshPhysicalMaterial;

	}

	extendMaterialParams( materialIndex, materialParams ) {

		const parser = this.parser;
		const materialDef = parser.json.materials[ materialIndex ];

		if ( ! materialDef.extensions || ! materialDef.extensions[ this.name ] ) {

			return Promise.resolve();

		}

		const pending = [];

		const extension = materialDef.extensions[ this.name ];

		if ( extension.transmissionFactor !== undefined ) {

			materialParams.transmission = extension.transmissionFactor;

		}

		if ( extension.transmissionTexture !== undefined ) {

			pending.push( parser.assignTexture( materialParams, 'transmissionMap', extension.transmissionTexture ) );

		}

		return Promise.all( pending );

	}

}

/**
 * Materials Volume Extension
 *
 * Specification: https://github.com/KhronosGroup/glTF/tree/master/extensions/2.0/Khronos/KHR_materials_volume
 */
class GLTFMaterialsVolumeExtension {

	constructor( parser ) {

		this.parser = parser;
		this.name = EXTENSIONS.KHR_MATERIALS_VOLUME;

	}

	getMaterialType( materialIndex ) {

		const parser = this.parser;
		const materialDef = parser.json.materials[ materialIndex ];

		if ( ! materialDef.extensions || ! materialDef.extensions[ this.name ] ) return null;

		return MeshPhysicalMaterial;

	}

	extendMaterialParams( materialIndex, materialParams ) {

		const parser = this.parser;
		const materialDef = parser.json.materials[ materialIndex ];

		if ( ! materialDef.extensions || ! materialDef.extensions[ this.name ] ) {

			return Promise.resolve();

		}

		const pending = [];

		const extension = materialDef.extensions[ this.name ];

		materialParams.thickness = extension.thicknessFactor !== undefined ? extension.thicknessFactor : 0;

		if ( extension.thicknessTexture !== undefined ) {

			pending.push( parser.assignTexture( materialParams, 'thicknessMap', extension.thicknessTexture ) );

		}

		materialParams.attenuationDistance = extension.attenuationDistance || Infinity;

		const colorArray = extension.attenuationColor || [ 1, 1, 1 ];
		materialParams.attenuationColor = new Color().setRGB( colorArray[ 0 ], colorArray[ 1 ], colorArray[ 2 ], LinearSRGBColorSpace );

		return Promise.all( pending );

	}

}

/**
 * Materials ior Extension
 *
 * Specification: https://github.com/KhronosGroup/glTF/tree/master/extensions/2.0/Khronos/KHR_materials_ior
 */
class GLTFMaterialsIorExtension {

	constructor( parser ) {

		this.parser = parser;
		this.name = EXTENSIONS.KHR_MATERIALS_IOR;

	}

	getMaterialType( materialIndex ) {

		const parser = this.parser;
		const materialDef = parser.json.materials[ materialIndex ];

		if ( ! materialDef.extensions || ! materialDef.extensions[ this.name ] ) return null;

		return MeshPhysicalMaterial;

	}

	extendMaterialParams( materialIndex, materialParams ) {

		const parser = this.parser;
		const materialDef = parser.json.materials[ materialIndex ];

		if ( ! materialDef.extensions || ! materialDef.extensions[ this.name ] ) {

			return Promise.resolve();

		}

		const extension = materialDef.extensions[ this.name ];

		materialParams.ior = extension.ior !== undefined ? extension.ior : 1.5;

		return Promise.resolve();

	}

}

/**
 * Materials specular Extension
 *
 * Specification: https://github.com/KhronosGroup/glTF/tree/master/extensions/2.0/Khronos/KHR_materials_specular
 */
class GLTFMaterialsSpecularExtension {

	constructor( parser ) {

		this.parser = parser;
		this.name = EXTENSIONS.KHR_MATERIALS_SPECULAR;

	}

	getMaterialType( materialIndex ) {

		const parser = this.parser;
		const materialDef = parser.json.materials[ materialIndex ];

		if ( ! materialDef.extensions || ! materialDef.extensions[ this.name ] ) return null;

		return MeshPhysicalMaterial;

	}

	extendMaterialParams( materialIndex, materialParams ) {

		const parser = this.parser;
		const materialDef = parser.json.materials[ materialIndex ];

		if ( ! materialDef.extensions || ! materialDef.extensions[ this.name ] ) {

			return Promise.resolve();

		}

		const pending = [];

		const extension = materialDef.extensions[ this.name ];

		materialParams.specularIntensity = extension.specularFactor !== undefined ? extension.specularFactor : 1.0;

		if ( extension.specularTexture !== undefined ) {

			pending.push( parser.assignTexture( materialParams, 'specularIntensityMap', extension.specularTexture ) );

		}

		const colorArray = extension.specularColorFactor || [ 1, 1, 1 ];
		materialParams.specularColor = new Color().setRGB( colorArray[ 0 ], colorArray[ 1 ], colorArray[ 2 ], LinearSRGBColorSpace );

		if ( extension.specularColorTexture !== undefined ) {

			pending.push( parser.assignTexture( materialParams, 'specularColorMap', extension.specularColorTexture, SRGBColorSpace ) );

		}

		return Promise.all( pending );

	}

}


/**
 * Materials bump Extension
 *
 * Specification: https://github.com/KhronosGroup/glTF/tree/master/extensions/2.0/Khronos/EXT_materials_bump
 */
class GLTFMaterialsBumpExtension {

	constructor( parser ) {

		this.parser = parser;
		this.name = EXTENSIONS.EXT_MATERIALS_BUMP;

	}

	getMaterialType( materialIndex ) {

		const parser = this.parser;
		const materialDef = parser.json.materials[ materialIndex ];

		if ( ! materialDef.extensions || ! materialDef.extensions[ this.name ] ) return null;

		return MeshPhysicalMaterial;

	}

	extendMaterialParams( materialIndex, materialParams ) {

		const parser = this.parser;
		const materialDef = parser.json.materials[ materialIndex ];

		if ( ! materialDef.extensions || ! materialDef.extensions[ this.name ] ) {

			return Promise.resolve();

		}

		const pending = [];

		const extension = materialDef.extensions[ this.name ];

		materialParams.bumpScale = extension.bumpFactor !== undefined ? extension.bumpFactor : 1.0;

		if ( extension.bumpTexture !== undefined ) {

			pending.push( parser.assignTexture( materialParams, 'bumpMap', extension.bumpTexture ) );

		}

		return Promise.all( pending );

	}

}

/**
 * Materials anisotropy Extension
 *
 * Specification: https://github.com/KhronosGroup/glTF/tree/master/extensions/2.0/Khronos/KHR_materials_anisotropy
 */
class GLTFMaterialsAnisotropyExtension {

	constructor( parser ) {

		this.parser = parser;
		this.name = EXTENSIONS.KHR_MATERIALS_ANISOTROPY;

	}

	getMaterialType( materialIndex ) {

		const parser = this.parser;
		const materialDef = parser.json.materials[ materialIndex ];

		if ( ! materialDef.extensions || ! materialDef.extensions[ this.name ] ) return null;

		return MeshPhysicalMaterial;

	}

	extendMaterialParams( materialIndex, materialParams ) {

		const parser = this.parser;
		const materialDef = parser.json.materials[ materialIndex ];

		if ( ! materialDef.extensions || ! materialDef.extensions[ this.name ] ) {

			return Promise.resolve();

		}

		const pending = [];

		const extension = materialDef.extensions[ this.name ];

		if ( extension.anisotropyStrength !== undefined ) {

			materialParams.anisotropy = extension.anisotropyStrength;

		}

		if ( extension.anisotropyRotation !== undefined ) {

			materialParams.anisotropyRotation = extension.anisotropyRotation;

		}

		if ( extension.anisotropyTexture !== undefined ) {

			pending.push( parser.assignTexture( materialParams, 'anisotropyMap', extension.anisotropyTexture ) );

		}

		return Promise.all( pending );

	}

}

/**
 * BasisU Texture Extension
 *
 * Specification: https://github.com/KhronosGroup/glTF/tree/master/extensions/2.0/Khronos/KHR_texture_basisu
 */
class GLTFTextureBasisUExtension {

	constructor( parser ) {

		this.parser = parser;
		this.name = EXTENSIONS.KHR_TEXTURE_BASISU;

	}

	loadTexture( textureIndex ) {

		const parser = this.parser;
		const json = parser.json;

		const textureDef = json.textures[ textureIndex ];

		if ( ! textureDef.extensions || ! textureDef.extensions[ this.name ] ) {

			return null;

		}

		const extension = textureDef.extensions[ this.name ];
		const loader = parser.options.ktx2Loader;

		if ( ! loader ) {

			if ( json.extensionsRequired && json.extensionsRequired.indexOf( this.name ) >= 0 ) {

				throw new Error( 'THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures' );

			} else {

				// Assumes that the extension is optional and that a fallback texture is present
				return null;

			}

		}

		return parser.loadTextureImage( textureIndex, extension.source, loader );

	}

}

/**
 * WebP Texture Extension
 *
 * Specification: https://github.com/KhronosGroup/glTF/tree/master/extensions/2.0/Vendor/EXT_texture_webp
 */
class GLTFTextureWebPExtension {

	constructor( parser ) {

		this.parser = parser;
		this.name = EXTENSIONS.EXT_TEXTURE_WEBP;
		this.isSupported = null;

	}

	loadTexture( textureIndex ) {

		const name = this.name;
		const parser = this.parser;
		const json = parser.json;

		const textureDef = json.textures[ textureIndex ];

		if ( ! textureDef.extensions || ! textureDef.extensions[ name ] ) {

			return null;

		}

		const extension = textureDef.extensions[ name ];
		const source = json.images[ extension.source ];

		let loader = parser.textureLoader;
		if ( source.uri ) {

			const handler = parser.options.manager.getHandler( source.uri );
			if ( handler !== null ) loader = handler;

		}

		return this.detectSupport().then( function ( isSupported ) {

			if ( isSupported ) return parser.loadTextureImage( textureIndex, extension.source, loader );

			if ( json.extensionsRequired && json.extensionsRequired.indexOf( name ) >= 0 ) {

				throw new Error( 'THREE.GLTFLoader: WebP required by asset but unsupported.' );

			}

			// Fall back to PNG or JPEG.
			return parser.loadTexture( textureIndex );

		} );

	}

	detectSupport() {

		if ( ! this.isSupported ) {

			this.isSupported = new Promise( function ( resolve ) {

				const image = new Image();

				// Lossy test image. Support for lossy images doesn't guarantee support for all
				// WebP images, unfortunately.
				image.src = 'data:image/webp;base64,UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA';

				image.onload = image.onerror = function () {

					resolve( image.height === 1 );

				};

			} );

		}

		return this.isSupported;

	}

}

/**
 * AVIF Texture Extension
 *
 * Specification: https://github.com/KhronosGroup/glTF/tree/master/extensions/2.0/Vendor/EXT_texture_avif
 */
class GLTFTextureAVIFExtension {

	constructor( parser ) {

		this.parser = parser;
		this.name = EXTENSIONS.EXT_TEXTURE_AVIF;
		this.isSupported = null;

	}

	loadTexture( textureIndex ) {

		const name = this.name;
		const parser = this.parser;
		const json = parser.json;

		const textureDef = json.textures[ textureIndex ];

		if ( ! textureDef.extensions || ! textureDef.extensions[ name ] ) {

			return null;

		}

		const extension = textureDef.extensions[ name ];
		const source = json.images[ extension.source ];

		let loader = parser.textureLoader;
		if ( source.uri ) {

			const handler = parser.options.manager.getHandler( source.uri );
			if ( handler !== null ) loader = handler;

		}

		return this.detectSupport().then( function ( isSupported ) {

			if ( isSupported ) return parser.loadTextureImage( textureIndex, extension.source, loader );

			if ( json.extensionsRequired && json.extensionsRequired.indexOf( name ) >= 0 ) {

				throw new Error( 'THREE.GLTFLoader: AVIF required by asset but unsupported.' );

			}

			// Fall back to PNG or JPEG.
			return parser.loadTexture( textureIndex );

		} );

	}

	detectSupport() {

		if ( ! this.isSupported ) {

			this.isSupported = new Promise( function ( resolve ) {

				const image = new Image();

				// Lossy test image.
				image.src = 'data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAABcAAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAEAAAABAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQAMAAAAABNjb2xybmNseAACAAIABoAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAAB9tZGF0EgAKCBgABogQEDQgMgkQAAAAB8dSLfI=';
				image.onload = image.onerror = function () {

					resolve( image.height === 1 );

				};

			} );

		}

		return this.isSupported;

	}

}

/**
 * meshopt BufferView Compression Extension
 *
 * Specification: https://github.com/KhronosGroup/glTF/tree/master/extensions/2.0/Vendor/EXT_meshopt_compression
 */
class GLTFMeshoptCompression {

	constructor( parser ) {

		this.name = EXTENSIONS.EXT_MESHOPT_COMPRESSION;
		this.parser = parser;

	}

	loadBufferView( index ) {

		const json = this.parser.json;
		const bufferView = json.bufferViews[ index ];

		if ( bufferView.extensions && bufferView.extensions[ this.name ] ) {

			const extensionDef = bufferView.extensions[ this.name ];

			const buffer = this.parser.getDependency( 'buffer', extensionDef.buffer );
			const decoder = this.parser.options.meshoptDecoder;

			if ( ! decoder || ! decoder.supported ) {

				if ( json.extensionsRequired && json.extensionsRequired.indexOf( this.name ) >= 0 ) {

					throw new Error( 'THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files' );

				} else {

					// Assumes that the extension is optional and that fallback buffer data is present
					return null;

				}

			}

			return buffer.then( function ( res ) {

				const byteOffset = extensionDef.byteOffset || 0;
				const byteLength = extensionDef.byteLength || 0;

				const count = extensionDef.count;
				const stride = extensionDef.byteStride;

				const source = new Uint8Array( res, byteOffset, byteLength );

				if ( decoder.decodeGltfBufferAsync ) {

					return decoder.decodeGltfBufferAsync( count, stride, source, extensionDef.mode, extensionDef.filter ).then( function ( res ) {

						return res.buffer;

					} );

				} else {

					// Support for MeshoptDecoder 0.18 or earlier, without decodeGltfBufferAsync
					return decoder.ready.then( function () {

						const result = new ArrayBuffer( count * stride );
						decoder.decodeGltfBuffer( new Uint8Array( result ), count, stride, source, extensionDef.mode, extensionDef.filter );
						return result;

					} );

				}

			} );

		} else {

			return null;

		}

	}

}

/**
 * GPU Instancing Extension
 *
 * Specification: https://github.com/KhronosGroup/glTF/tree/master/extensions/2.0/Vendor/EXT_mesh_gpu_instancing
 *
 */
class GLTFMeshGpuInstancing {

	constructor( parser ) {

		this.name = EXTENSIONS.EXT_MESH_GPU_INSTANCING;
		this.parser = parser;

	}

	createNodeMesh( nodeIndex ) {

		const json = this.parser.json;
		const nodeDef = json.nodes[ nodeIndex ];

		if ( ! nodeDef.extensions || ! nodeDef.extensions[ this.name ] ||
			nodeDef.mesh === undefined ) {

			return null;

		}

		const meshDef = json.meshes[ nodeDef.mesh ];

		// No Points or Lines + Instancing support yet

		for ( const primitive of meshDef.primitives ) {

			if ( primitive.mode !== WEBGL_CONSTANTS.TRIANGLES &&
				 primitive.mode !== WEBGL_CONSTANTS.TRIANGLE_STRIP &&
				 primitive.mode !== WEBGL_CONSTANTS.TRIANGLE_FAN &&
				 primitive.mode !== undefined ) {

				return null;

			}

		}

		const extensionDef = nodeDef.extensions[ this.name ];
		const attributesDef = extensionDef.attributes;

		// @TODO: Can we support InstancedMesh + SkinnedMesh?

		const pending = [];
		const attributes = {};

		for ( const key in attributesDef ) {

			pending.push( this.parser.getDependency( 'accessor', attributesDef[ key ] ).then( accessor => {

				attributes[ key ] = accessor;
				return attributes[ key ];

			} ) );

		}

		if ( pending.length < 1 ) {

			return null;

		}

		pending.push( this.parser.createNodeMesh( nodeIndex ) );

		return Promise.all( pending ).then( results => {

			const nodeObject = results.pop();
			const meshes = nodeObject.isGroup ? nodeObject.children : [ nodeObject ];
			const count = results[ 0 ].count; // All attribute counts should be same
			const instancedMeshes = [];

			for ( const mesh of meshes ) {

				// Temporal variables
				const m = new Matrix4();
				const p = new Vector3();
				const q = new Quaternion();
				const s = new Vector3( 1, 1, 1 );

				const instancedMesh = new InstancedMesh( mesh.geometry, mesh.material, count );

				for ( let i = 0; i < count; i ++ ) {

					if ( attributes.TRANSLATION ) {

						p.fromBufferAttribute( attributes.TRANSLATION, i );

					}

					if ( attributes.ROTATION ) {

						q.fromBufferAttribute( attributes.ROTATION, i );

					}

					if ( attributes.SCALE ) {

						s.fromBufferAttribute( attributes.SCALE, i );

					}

					instancedMesh.setMatrixAt( i, m.compose( p, q, s ) );

				}

				// Add instance attributes to the geometry, excluding TRS.
				for ( const attributeName in attributes ) {

					if ( attributeName === '_COLOR_0' ) {

						const attr = attributes[ attributeName ];
						instancedMesh.instanceColor = new InstancedBufferAttribute( attr.array, attr.itemSize, attr.normalized );

					} else if ( attributeName !== 'TRANSLATION' &&
						 attributeName !== 'ROTATION' &&
						 attributeName !== 'SCALE' ) {

						mesh.geometry.setAttribute( attributeName, attributes[ attributeName ] );

					}

				}

				// Just in case
				Object3D.prototype.copy.call( instancedMesh, mesh );

				this.parser.assignFinalMaterial( instancedMesh );

				instancedMeshes.push( instancedMesh );

			}

			if ( nodeObject.isGroup ) {

				nodeObject.clear();

				nodeObject.add( ... instancedMeshes );

				return nodeObject;

			}

			return instancedMeshes[ 0 ];

		} );

	}

}

/* BINARY EXTENSION */
const BINARY_EXTENSION_HEADER_MAGIC = 'glTF';
const BINARY_EXTENSION_HEADER_LENGTH = 12;
const BINARY_EXTENSION_CHUNK_TYPES = { JSON: 0x4E4F534A, BIN: 0x004E4942 };

class GLTFBinaryExtension {

	constructor( data ) {

		this.name = EXTENSIONS.KHR_BINARY_GLTF;
		this.content = null;
		this.body = null;

		const headerView = new DataView( data, 0, BINARY_EXTENSION_HEADER_LENGTH );
		const textDecoder = new TextDecoder();

		this.header = {
			magic: textDecoder.decode( new Uint8Array( data.slice( 0, 4 ) ) ),
			version: headerView.getUint32( 4, true ),
			length: headerView.getUint32( 8, true )
		};

		if ( this.header.magic !== BINARY_EXTENSION_HEADER_MAGIC ) {

			throw new Error( 'THREE.GLTFLoader: Unsupported glTF-Binary header.' );

		} else if ( this.header.version < 2.0 ) {

			throw new Error( 'THREE.GLTFLoader: Legacy binary file detected.' );

		}

		const chunkContentsLength = this.header.length - BINARY_EXTENSION_HEADER_LENGTH;
		const chunkView = new DataView( data, BINARY_EXTENSION_HEADER_LENGTH );
		let chunkIndex = 0;

		while ( chunkIndex < chunkContentsLength ) {

			const chunkLength = chunkView.getUint32( chunkIndex, true );
			chunkIndex += 4;

			const chunkType = chunkView.getUint32( chunkIndex, true );
			chunkIndex += 4;

			if ( chunkType === BINARY_EXTENSION_CHUNK_TYPES.JSON ) {

				const contentArray = new Uint8Array( data, BINARY_EXTENSION_HEADER_LENGTH + chunkIndex, chunkLength );
				this.content = textDecoder.decode( contentArray );

			} else if ( chunkType === BINARY_EXTENSION_CHUNK_TYPES.BIN ) {

				const byteOffset = BINARY_EXTENSION_HEADER_LENGTH + chunkIndex;
				this.body = data.slice( byteOffset, byteOffset + chunkLength );

			}

			// Clients must ignore chunks with unknown types.

			chunkIndex += chunkLength;

		}

		if ( this.content === null ) {

			throw new Error( 'THREE.GLTFLoader: JSON content not found.' );

		}

	}

}

/**
 * DRACO Mesh Compression Extension
 *
 * Specification: https://github.com/KhronosGroup/glTF/tree/master/extensions/2.0/Khronos/KHR_draco_mesh_compression
 */
class GLTFDracoMeshCompressionExtension {

	constructor( json, dracoLoader ) {

		if ( ! dracoLoader ) {

			throw new Error( 'THREE.GLTFLoader: No DRACOLoader instance provided.' );

		}

		this.name = EXTENSIONS.KHR_DRACO_MESH_COMPRESSION;
		this.json = json;
		this.dracoLoader = dracoLoader;
		this.dracoLoader.preload();

	}

	decodePrimitive( primitive, parser ) {

		const json = this.json;
		const dracoLoader = this.dracoLoader;
		const bufferViewIndex = primitive.extensions[ this.name ].bufferView;
		const gltfAttributeMap = primitive.extensions[ this.name ].attributes;
		const threeAttributeMap = {};
		const attributeNormalizedMap = {};
		const attributeTypeMap = {};

		for ( const attributeName in gltfAttributeMap ) {

			const threeAttributeName = ATTRIBUTES[ attributeName ] || attributeName.toLowerCase();

			threeAttributeMap[ threeAttributeName ] = gltfAttributeMap[ attributeName ];

		}

		for ( const attributeName in primitive.attributes ) {

			const threeAttributeName = ATTRIBUTES[ attributeName ] || attributeName.toLowerCase();

			if ( gltfAttributeMap[ attributeName ] !== undefined ) {

				const accessorDef = json.accessors[ primitive.attributes[ attributeName ] ];
				const componentType = WEBGL_COMPONENT_TYPES[ accessorDef.componentType ];

				attributeTypeMap[ threeAttributeName ] = componentType.name;
				attributeNormalizedMap[ threeAttributeName ] = accessorDef.normalized === true;

			}

		}

		return parser.getDependency( 'bufferView', bufferViewIndex ).then( function ( bufferView ) {

			return new Promise( function ( resolve, reject ) {

				dracoLoader.decodeDracoFile( bufferView, function ( geometry ) {

					for ( const attributeName in geometry.attributes ) {

						const attribute = geometry.attributes[ attributeName ];
						const normalized = attributeNormalizedMap[ attributeName ];

						if ( normalized !== undefined ) attribute.normalized = normalized;

					}

					resolve( geometry );

				}, threeAttributeMap, attributeTypeMap, LinearSRGBColorSpace, reject );

			} );

		} );

	}

}

/**
 * Texture Transform Extension
 *
 * Specification: https://github.com/KhronosGroup/glTF/tree/master/extensions/2.0/Khronos/KHR_texture_transform
 */
class GLTFTextureTransformExtension {

	constructor() {

		this.name = EXTENSIONS.KHR_TEXTURE_TRANSFORM;

	}

	extendTexture( texture, transform ) {

		if ( ( transform.texCoord === undefined || transform.texCoord === texture.channel )
			&& transform.offset === undefined
			&& transform.rotation === undefined
			&& transform.scale === undefined ) {

			// See https://github.com/mrdoob/three.js/issues/21819.
			return texture;

		}

		texture = texture.clone();

		if ( transform.texCoord !== undefined ) {

			texture.channel = transform.texCoord;

		}

		if ( transform.offset !== undefined ) {

			texture.offset.fromArray( transform.offset );

		}

		if ( transform.rotation !== undefined ) {

			texture.rotation = transform.rotation;

		}

		if ( transform.scale !== undefined ) {

			texture.repeat.fromArray( transform.scale );

		}

		texture.needsUpdate = true;

		return texture;

	}

}

/**
 * Mesh Quantization Extension
 *
 * Specification: https://github.com/KhronosGroup/glTF/tree/master/extensions/2.0/Khronos/KHR_mesh_quantization
 */
class GLTFMeshQuantizationExtension {

	constructor() {

		this.name = EXTENSIONS.KHR_MESH_QUANTIZATION;

	}

}

/*********************************/
/********** INTERPOLATION ********/
/*********************************/

// Spline Interpolation
// Specification: https://github.com/KhronosGroup/glTF/blob/master/specification/2.0/README.md#appendix-c-spline-interpolation
class GLTFCubicSplineInterpolant extends Interpolant {

	constructor( parameterPositions, sampleValues, sampleSize, resultBuffer ) {

		super( parameterPositions, sampleValues, sampleSize, resultBuffer );

	}

	copySampleValue_( index ) {

		// Copies a sample value to the result buffer. See description of glTF
		// CUBICSPLINE values layout in interpolate_() function below.

		const result = this.resultBuffer,
			values = this.sampleValues,
			valueSize = this.valueSize,
			offset = index * valueSize * 3 + valueSize;

		for ( let i = 0; i !== valueSize; i ++ ) {

			result[ i ] = values[ offset + i ];

		}

		return result;

	}

	interpolate_( i1, t0, t, t1 ) {

		const result = this.resultBuffer;
		const values = this.sampleValues;
		const stride = this.valueSize;

		const stride2 = stride * 2;
		const stride3 = stride * 3;

		const td = t1 - t0;

		const p = ( t - t0 ) / td;
		const pp = p * p;
		const ppp = pp * p;

		const offset1 = i1 * stride3;
		const offset0 = offset1 - stride3;

		const s2 = - 2 * ppp + 3 * pp;
		const s3 = ppp - pp;
		const s0 = 1 - s2;
		const s1 = s3 - pp + p;

		// Layout of keyframe output values for CUBICSPLINE animations:
		//   [ inTangent_1, splineVertex_1, outTangent_1, inTangent_2, splineVertex_2, ... ]
		for ( let i = 0; i !== stride; i ++ ) {

			const p0 = values[ offset0 + i + stride ]; // splineVertex_k
			const m0 = values[ offset0 + i + stride2 ] * td; // outTangent_k * (t_k+1 - t_k)
			const p1 = values[ offset1 + i + stride ]; // splineVertex_k+1
			const m1 = values[ offset1 + i ] * td; // inTangent_k+1 * (t_k+1 - t_k)

			result[ i ] = s0 * p0 + s1 * m0 + s2 * p1 + s3 * m1;

		}

		return result;

	}

}

const _q = new Quaternion();

class GLTFCubicSplineQuaternionInterpolant extends GLTFCubicSplineInterpolant {

	interpolate_( i1, t0, t, t1 ) {

		const result = super.interpolate_( i1, t0, t, t1 );

		_q.fromArray( result ).normalize().toArray( result );

		return result;

	}

}


/*********************************/
/********** INTERNALS ************/
/*********************************/

/* CONSTANTS */

const WEBGL_CONSTANTS = {
	FLOAT: 5126,
	//FLOAT_MAT2: 35674,
	FLOAT_MAT3: 35675,
	FLOAT_MAT4: 35676,
	FLOAT_VEC2: 35664,
	FLOAT_VEC3: 35665,
	FLOAT_VEC4: 35666,
	LINEAR: 9729,
	REPEAT: 10497,
	SAMPLER_2D: 35678,
	POINTS: 0,
	LINES: 1,
	LINE_LOOP: 2,
	LINE_STRIP: 3,
	TRIANGLES: 4,
	TRIANGLE_STRIP: 5,
	TRIANGLE_FAN: 6,
	UNSIGNED_BYTE: 5121,
	UNSIGNED_SHORT: 5123
};

const WEBGL_COMPONENT_TYPES = {
	5120: Int8Array,
	5121: Uint8Array,
	5122: Int16Array,
	5123: Uint16Array,
	5125: Uint32Array,
	5126: Float32Array
};

const WEBGL_FILTERS = {
	9728: NearestFilter,
	9729: LinearFilter,
	9984: NearestMipmapNearestFilter,
	9985: LinearMipmapNearestFilter,
	9986: NearestMipmapLinearFilter,
	9987: LinearMipmapLinearFilter
};

const WEBGL_WRAPPINGS = {
	33071: ClampToEdgeWrapping,
	33648: MirroredRepeatWrapping,
	10497: RepeatWrapping
};

const WEBGL_TYPE_SIZES = {
	'SCALAR': 1,
	'VEC2': 2,
	'VEC3': 3,
	'VEC4': 4,
	'MAT2': 4,
	'MAT3': 9,
	'MAT4': 16
};

const ATTRIBUTES = {
	POSITION: 'position',
	NORMAL: 'normal',
	TANGENT: 'tangent',
	TEXCOORD_0: 'uv',
	TEXCOORD_1: 'uv1',
	TEXCOORD_2: 'uv2',
	TEXCOORD_3: 'uv3',
	COLOR_0: 'color',
	WEIGHTS_0: 'skinWeight',
	JOINTS_0: 'skinIndex',
};

const PATH_PROPERTIES = {
	scale: 'scale',
	translation: 'position',
	rotation: 'quaternion',
	weights: 'morphTargetInfluences'
};

const INTERPOLATION = {
	CUBICSPLINE: undefined, // We use a custom interpolant (GLTFCubicSplineInterpolation) for CUBICSPLINE tracks. Each
		                        // keyframe track will be initialized with a default interpolation type, then modified.
	LINEAR: InterpolateLinear,
	STEP: InterpolateDiscrete
};

const ALPHA_MODES = {
	OPAQUE: 'OPAQUE',
	MASK: 'MASK',
	BLEND: 'BLEND'
};

/**
 * Specification: https://github.com/KhronosGroup/glTF/blob/master/specification/2.0/README.md#default-material
 */
function createDefaultMaterial( cache ) {

	if ( cache[ 'DefaultMaterial' ] === undefined ) {

		cache[ 'DefaultMaterial' ] = new MeshStandardMaterial( {
			color: 0xFFFFFF,
			emissive: 0x000000,
			metalness: 1,
			roughness: 1,
			transparent: false,
			depthTest: true,
			side: FrontSide
		} );

	}

	return cache[ 'DefaultMaterial' ];

}

function addUnknownExtensionsToUserData( knownExtensions, object, objectDef ) {

	// Add unknown glTF extensions to an object's userData.

	for ( const name in objectDef.extensions ) {

		if ( knownExtensions[ name ] === undefined ) {

			object.userData.gltfExtensions = object.userData.gltfExtensions || {};
			object.userData.gltfExtensions[ name ] = objectDef.extensions[ name ];

		}

	}

}

/**
 * @param {Object3D|Material|BufferGeometry} object
 * @param {GLTF.definition} gltfDef
 */
function assignExtrasToUserData( object, gltfDef ) {

	if ( gltfDef.extras !== undefined ) {

		if ( typeof gltfDef.extras === 'object' ) {

			Object.assign( object.userData, gltfDef.extras );

		} else {

			console.warn( 'THREE.GLTFLoader: Ignoring primitive type .extras, ' + gltfDef.extras );

		}

	}

}

/**
 * Specification: https://github.com/KhronosGroup/glTF/blob/master/specification/2.0/README.md#morph-targets
 *
 * @param {BufferGeometry} geometry
 * @param {Array<GLTF.Target>} targets
 * @param {GLTFParser} parser
 * @return {Promise<BufferGeometry>}
 */
function addMorphTargets( geometry, targets, parser ) {

	let hasMorphPosition = false;
	let hasMorphNormal = false;
	let hasMorphColor = false;

	for ( let i = 0, il = targets.length; i < il; i ++ ) {

		const target = targets[ i ];

		if ( target.POSITION !== undefined ) hasMorphPosition = true;
		if ( target.NORMAL !== undefined ) hasMorphNormal = true;
		if ( target.COLOR_0 !== undefined ) hasMorphColor = true;

		if ( hasMorphPosition && hasMorphNormal && hasMorphColor ) break;

	}

	if ( ! hasMorphPosition && ! hasMorphNormal && ! hasMorphColor ) return Promise.resolve( geometry );

	const pendingPositionAccessors = [];
	const pendingNormalAccessors = [];
	const pendingColorAccessors = [];

	for ( let i = 0, il = targets.length; i < il; i ++ ) {

		const target = targets[ i ];

		if ( hasMorphPosition ) {

			const pendingAccessor = target.POSITION !== undefined
				? parser.getDependency( 'accessor', target.POSITION )
				: geometry.attributes.position;

			pendingPositionAccessors.push( pendingAccessor );

		}

		if ( hasMorphNormal ) {

			const pendingAccessor = target.NORMAL !== undefined
				? parser.getDependency( 'accessor', target.NORMAL )
				: geometry.attributes.normal;

			pendingNormalAccessors.push( pendingAccessor );

		}

		if ( hasMorphColor ) {

			const pendingAccessor = target.COLOR_0 !== undefined
				? parser.getDependency( 'accessor', target.COLOR_0 )
				: geometry.attributes.color;

			pendingColorAccessors.push( pendingAccessor );

		}

	}

	return Promise.all( [
		Promise.all( pendingPositionAccessors ),
		Promise.all( pendingNormalAccessors ),
		Promise.all( pendingColorAccessors )
	] ).then( function ( accessors ) {

		const morphPositions = accessors[ 0 ];
		const morphNormals = accessors[ 1 ];
		const morphColors = accessors[ 2 ];

		if ( hasMorphPosition ) geometry.morphAttributes.position = morphPositions;
		if ( hasMorphNormal ) geometry.morphAttributes.normal = morphNormals;
		if ( hasMorphColor ) geometry.morphAttributes.color = morphColors;
		geometry.morphTargetsRelative = true;

		return geometry;

	} );

}

/**
 * @param {Mesh} mesh
 * @param {GLTF.Mesh} meshDef
 */
function updateMorphTargets( mesh, meshDef ) {

	mesh.updateMorphTargets();

	if ( meshDef.weights !== undefined ) {

		for ( let i = 0, il = meshDef.weights.length; i < il; i ++ ) {

			mesh.morphTargetInfluences[ i ] = meshDef.weights[ i ];

		}

	}

	// .extras has user-defined data, so check that .extras.targetNames is an array.
	if ( meshDef.extras && Array.isArray( meshDef.extras.targetNames ) ) {

		const targetNames = meshDef.extras.targetNames;

		if ( mesh.morphTargetInfluences.length === targetNames.length ) {

			mesh.morphTargetDictionary = {};

			for ( let i = 0, il = targetNames.length; i < il; i ++ ) {

				mesh.morphTargetDictionary[ targetNames[ i ] ] = i;

			}

		} else {

			console.warn( 'THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.' );

		}

	}

}

function createPrimitiveKey( primitiveDef ) {

	let geometryKey;

	const dracoExtension = primitiveDef.extensions && primitiveDef.extensions[ EXTENSIONS.KHR_DRACO_MESH_COMPRESSION ];

	if ( dracoExtension ) {

		geometryKey = 'draco:' + dracoExtension.bufferView
				+ ':' + dracoExtension.indices
				+ ':' + createAttributesKey( dracoExtension.attributes );

	} else {

		geometryKey = primitiveDef.indices + ':' + createAttributesKey( primitiveDef.attributes ) + ':' + primitiveDef.mode;

	}

	if ( primitiveDef.targets !== undefined ) {

		for ( let i = 0, il = primitiveDef.targets.length; i < il; i ++ ) {

			geometryKey += ':' + createAttributesKey( primitiveDef.targets[ i ] );

		}

	}

	return geometryKey;

}

function createAttributesKey( attributes ) {

	let attributesKey = '';

	const keys = Object.keys( attributes ).sort();

	for ( let i = 0, il = keys.length; i < il; i ++ ) {

		attributesKey += keys[ i ] + ':' + attributes[ keys[ i ] ] + ';';

	}

	return attributesKey;

}

function getNormalizedComponentScale( constructor ) {

	// Reference:
	// https://github.com/KhronosGroup/glTF/tree/master/extensions/2.0/Khronos/KHR_mesh_quantization#encoding-quantized-data

	switch ( constructor ) {

		case Int8Array:
			return 1 / 127;

		case Uint8Array:
			return 1 / 255;

		case Int16Array:
			return 1 / 32767;

		case Uint16Array:
			return 1 / 65535;

		default:
			throw new Error( 'THREE.GLTFLoader: Unsupported normalized accessor component type.' );

	}

}

function getImageURIMimeType( uri ) {

	if ( uri.search( /\.jpe?g($|\?)/i ) > 0 || uri.search( /^data\:image\/jpeg/ ) === 0 ) return 'image/jpeg';
	if ( uri.search( /\.webp($|\?)/i ) > 0 || uri.search( /^data\:image\/webp/ ) === 0 ) return 'image/webp';

	return 'image/png';

}

const _identityMatrix = new Matrix4();

/* GLTF PARSER */

class GLTFParser {

	constructor( json = {}, options = {} ) {

		this.json = json;
		this.extensions = {};
		this.plugins = {};
		this.options = options;

		// loader object cache
		this.cache = new GLTFRegistry();

		// associations between Three.js objects and glTF elements
		this.associations = new Map();

		// BufferGeometry caching
		this.primitiveCache = {};

		// Node cache
		this.nodeCache = {};

		// Object3D instance caches
		this.meshCache = { refs: {}, uses: {} };
		this.cameraCache = { refs: {}, uses: {} };
		this.lightCache = { refs: {}, uses: {} };

		this.sourceCache = {};
		this.textureCache = {};

		// Track node names, to ensure no duplicates
		this.nodeNamesUsed = {};

		// Use an ImageBitmapLoader if imageBitmaps are supported. Moves much of the
		// expensive work of uploading a texture to the GPU off the main thread.

		let isSafari = false;
		let isFirefox = false;
		let firefoxVersion = - 1;

		if ( typeof navigator !== 'undefined' ) {

			isSafari = /^((?!chrome|android).)*safari/i.test( navigator.userAgent ) === true;
			isFirefox = navigator.userAgent.indexOf( 'Firefox' ) > - 1;
			firefoxVersion = isFirefox ? navigator.userAgent.match( /Firefox\/([0-9]+)\./ )[ 1 ] : - 1;

		}

		if ( typeof createImageBitmap === 'undefined' || isSafari || ( isFirefox && firefoxVersion < 98 ) ) {

			this.textureLoader = new TextureLoader( this.options.manager );

		} else {

			this.textureLoader = new ImageBitmapLoader( this.options.manager );

		}

		this.textureLoader.setCrossOrigin( this.options.crossOrigin );
		this.textureLoader.setRequestHeader( this.options.requestHeader );

		this.fileLoader = new FileLoader( this.options.manager );
		this.fileLoader.setResponseType( 'arraybuffer' );

		if ( this.options.crossOrigin === 'use-credentials' ) {

			this.fileLoader.setWithCredentials( true );

		}

	}

	setExtensions( extensions ) {

		this.extensions = extensions;

	}

	setPlugins( plugins ) {

		this.plugins = plugins;

	}

	parse( onLoad, onError ) {

		const parser = this;
		const json = this.json;
		const extensions = this.extensions;

		// Clear the loader cache
		this.cache.removeAll();
		this.nodeCache = {};

		// Mark the special nodes/meshes in json for efficient parse
		this._invokeAll( function ( ext ) {

			return ext._markDefs && ext._markDefs();

		} );

		Promise.all( this._invokeAll( function ( ext ) {

			return ext.beforeRoot && ext.beforeRoot();

		} ) ).then( function () {

			return Promise.all( [

				parser.getDependencies( 'scene' ),
				parser.getDependencies( 'animation' ),
				parser.getDependencies( 'camera' ),

			] );

		} ).then( function ( dependencies ) {

			const result = {
				scene: dependencies[ 0 ][ json.scene || 0 ],
				scenes: dependencies[ 0 ],
				animations: dependencies[ 1 ],
				cameras: dependencies[ 2 ],
				asset: json.asset,
				parser: parser,
				userData: {}
			};

			addUnknownExtensionsToUserData( extensions, result, json );

			assignExtrasToUserData( result, json );

			return Promise.all( parser._invokeAll( function ( ext ) {

				return ext.afterRoot && ext.afterRoot( result );

			} ) ).then( function () {

				onLoad( result );

			} );

		} ).catch( onError );

	}

	/**
	 * Marks the special nodes/meshes in json for efficient parse.
	 */
	_markDefs() {

		const nodeDefs = this.json.nodes || [];
		const skinDefs = this.json.skins || [];
		const meshDefs = this.json.meshes || [];

		// Nothing in the node definition indicates whether it is a Bone or an
		// Object3D. Use the skins' joint references to mark bones.
		for ( let skinIndex = 0, skinLength = skinDefs.length; skinIndex < skinLength; skinIndex ++ ) {

			const joints = skinDefs[ skinIndex ].joints;

			for ( let i = 0, il = joints.length; i < il; i ++ ) {

				nodeDefs[ joints[ i ] ].isBone = true;

			}

		}

		// Iterate over all nodes, marking references to shared resources,
		// as well as skeleton joints.
		for ( let nodeIndex = 0, nodeLength = nodeDefs.length; nodeIndex < nodeLength; nodeIndex ++ ) {

			const nodeDef = nodeDefs[ nodeIndex ];

			if ( nodeDef.mesh !== undefined ) {

				this._addNodeRef( this.meshCache, nodeDef.mesh );

				// Nothing in the mesh definition indicates whether it is
				// a SkinnedMesh or Mesh. Use the node's mesh reference
				// to mark SkinnedMesh if node has skin.
				if ( nodeDef.skin !== undefined ) {

					meshDefs[ nodeDef.mesh ].isSkinnedMesh = true;

				}

			}

			if ( nodeDef.camera !== undefined ) {

				this._addNodeRef( this.cameraCache, nodeDef.camera );

			}

		}

	}

	/**
	 * Counts references to shared node / Object3D resources. These resources
	 * can be reused, or "instantiated", at multiple nodes in the scene
	 * hierarchy. Mesh, Camera, and Light instances are instantiated and must
	 * be marked. Non-scenegraph resources (like Materials, Geometries, and
	 * Textures) can be reused directly and are not marked here.
	 *
	 * Example: CesiumMilkTruck sample model reuses "Wheel" meshes.
	 */
	_addNodeRef( cache, index ) {

		if ( index === undefined ) return;

		if ( cache.refs[ index ] === undefined ) {

			cache.refs[ index ] = cache.uses[ index ] = 0;

		}

		cache.refs[ index ] ++;

	}

	/** Returns a reference to a shared resource, cloning it if necessary. */
	_getNodeRef( cache, index, object ) {

		if ( cache.refs[ index ] <= 1 ) return object;

		const ref = object.clone();

		// Propagates mappings to the cloned object, prevents mappings on the
		// original object from being lost.
		const updateMappings = ( original, clone ) => {

			const mappings = this.associations.get( original );
			if ( mappings != null ) {

				this.associations.set( clone, mappings );

			}

			for ( const [ i, child ] of original.children.entries() ) {

				updateMappings( child, clone.children[ i ] );

			}

		};

		updateMappings( object, ref );

		ref.name += '_instance_' + ( cache.uses[ index ] ++ );

		return ref;

	}

	_invokeOne( func ) {

		const extensions = Object.values( this.plugins );
		extensions.push( this );

		for ( let i = 0; i < extensions.length; i ++ ) {

			const result = func( extensions[ i ] );

			if ( result ) return result;

		}

		return null;

	}

	_invokeAll( func ) {

		const extensions = Object.values( this.plugins );
		extensions.unshift( this );

		const pending = [];

		for ( let i = 0; i < extensions.length; i ++ ) {

			const result = func( extensions[ i ] );

			if ( result ) pending.push( result );

		}

		return pending;

	}

	/**
	 * Requests the specified dependency asynchronously, with caching.
	 * @param {string} type
	 * @param {number} index
	 * @return {Promise<Object3D|Material|THREE.Texture|AnimationClip|ArrayBuffer|Object>}
	 */
	getDependency( type, index ) {

		const cacheKey = type + ':' + index;
		let dependency = this.cache.get( cacheKey );

		if ( ! dependency ) {

			switch ( type ) {

				case 'scene':
					dependency = this.loadScene( index );
					break;

				case 'node':
					dependency = this._invokeOne( function ( ext ) {

						return ext.loadNode && ext.loadNode( index );

					} );
					break;

				case 'mesh':
					dependency = this._invokeOne( function ( ext ) {

						return ext.loadMesh && ext.loadMesh( index );

					} );
					break;

				case 'accessor':
					dependency = this.loadAccessor( index );
					break;

				case 'bufferView':
					dependency = this._invokeOne( function ( ext ) {

						return ext.loadBufferView && ext.loadBufferView( index );

					} );
					break;

				case 'buffer':
					dependency = this.loadBuffer( index );
					break;

				case 'material':
					dependency = this._invokeOne( function ( ext ) {

						return ext.loadMaterial && ext.loadMaterial( index );

					} );
					break;

				case 'texture':
					dependency = this._invokeOne( function ( ext ) {

						return ext.loadTexture && ext.loadTexture( index );

					} );
					break;

				case 'skin':
					dependency = this.loadSkin( index );
					break;

				case 'animation':
					dependency = this._invokeOne( function ( ext ) {

						return ext.loadAnimation && ext.loadAnimation( index );

					} );
					break;

				case 'camera':
					dependency = this.loadCamera( index );
					break;

				default:
					dependency = this._invokeOne( function ( ext ) {

						return ext != this && ext.getDependency && ext.getDependency( type, index );

					} );

					if ( ! dependency ) {

						throw new Error( 'Unknown type: ' + type );

					}

					break;

			}

			this.cache.add( cacheKey, dependency );

		}

		return dependency;

	}

	/**
	 * Requests all dependencies of the specified type asynchronously, with caching.
	 * @param {string} type
	 * @return {Promise<Array<Object>>}
	 */
	getDependencies( type ) {

		let dependencies = this.cache.get( type );

		if ( ! dependencies ) {

			const parser = this;
			const defs = this.json[ type + ( type === 'mesh' ? 'es' : 's' ) ] || [];

			dependencies = Promise.all( defs.map( function ( def, index ) {

				return parser.getDependency( type, index );

			} ) );

			this.cache.add( type, dependencies );

		}

		return dependencies;

	}

	/**
	 * Specification: https://github.com/KhronosGroup/glTF/blob/master/specification/2.0/README.md#buffers-and-buffer-views
	 * @param {number} bufferIndex
	 * @return {Promise<ArrayBuffer>}
	 */
	loadBuffer( bufferIndex ) {

		const bufferDef = this.json.buffers[ bufferIndex ];
		const loader = this.fileLoader;

		if ( bufferDef.type && bufferDef.type !== 'arraybuffer' ) {

			throw new Error( 'THREE.GLTFLoader: ' + bufferDef.type + ' buffer type is not supported.' );

		}

		// If present, GLB container is required to be the first buffer.
		if ( bufferDef.uri === undefined && bufferIndex === 0 ) {

			return Promise.resolve( this.extensions[ EXTENSIONS.KHR_BINARY_GLTF ].body );

		}

		const options = this.options;

		return new Promise( function ( resolve, reject ) {

			loader.load( LoaderUtils.resolveURL( bufferDef.uri, options.path ), resolve, undefined, function () {

				reject( new Error( 'THREE.GLTFLoader: Failed to load buffer "' + bufferDef.uri + '".' ) );

			} );

		} );

	}

	/**
	 * Specification: https://github.com/KhronosGroup/glTF/blob/master/specification/2.0/README.md#buffers-and-buffer-views
	 * @param {number} bufferViewIndex
	 * @return {Promise<ArrayBuffer>}
	 */
	loadBufferView( bufferViewIndex ) {

		const bufferViewDef = this.json.bufferViews[ bufferViewIndex ];

		return this.getDependency( 'buffer', bufferViewDef.buffer ).then( function ( buffer ) {

			const byteLength = bufferViewDef.byteLength || 0;
			const byteOffset = bufferViewDef.byteOffset || 0;
			return buffer.slice( byteOffset, byteOffset + byteLength );

		} );

	}

	/**
	 * Specification: https://github.com/KhronosGroup/glTF/blob/master/specification/2.0/README.md#accessors
	 * @param {number} accessorIndex
	 * @return {Promise<BufferAttribute|InterleavedBufferAttribute>}
	 */
	loadAccessor( accessorIndex ) {

		const parser = this;
		const json = this.json;

		const accessorDef = this.json.accessors[ accessorIndex ];

		if ( accessorDef.bufferView === undefined && accessorDef.sparse === undefined ) {

			const itemSize = WEBGL_TYPE_SIZES[ accessorDef.type ];
			const TypedArray = WEBGL_COMPONENT_TYPES[ accessorDef.componentType ];
			const normalized = accessorDef.normalized === true;

			const array = new TypedArray( accessorDef.count * itemSize );
			return Promise.resolve( new BufferAttribute( array, itemSize, normalized ) );

		}

		const pendingBufferViews = [];

		if ( accessorDef.bufferView !== undefined ) {

			pendingBufferViews.push( this.getDependency( 'bufferView', accessorDef.bufferView ) );

		} else {

			pendingBufferViews.push( null );

		}

		if ( accessorDef.sparse !== undefined ) {

			pendingBufferViews.push( this.getDependency( 'bufferView', accessorDef.sparse.indices.bufferView ) );
			pendingBufferViews.push( this.getDependency( 'bufferView', accessorDef.sparse.values.bufferView ) );

		}

		return Promise.all( pendingBufferViews ).then( function ( bufferViews ) {

			const bufferView = bufferViews[ 0 ];

			const itemSize = WEBGL_TYPE_SIZES[ accessorDef.type ];
			const TypedArray = WEBGL_COMPONENT_TYPES[ accessorDef.componentType ];

			// For VEC3: itemSize is 3, elementBytes is 4, itemBytes is 12.
			const elementBytes = TypedArray.BYTES_PER_ELEMENT;
			const itemBytes = elementBytes * itemSize;
			const byteOffset = accessorDef.byteOffset || 0;
			const byteStride = accessorDef.bufferView !== undefined ? json.bufferViews[ accessorDef.bufferView ].byteStride : undefined;
			const normalized = accessorDef.normalized === true;
			let array, bufferAttribute;

			// The buffer is not interleaved if the stride is the item size in bytes.
			if ( byteStride && byteStride !== itemBytes ) {

				// Each "slice" of the buffer, as defined by 'count' elements of 'byteStride' bytes, gets its own InterleavedBuffer
				// This makes sure that IBA.count reflects accessor.count properly
				const ibSlice = Math.floor( byteOffset / byteStride );
				const ibCacheKey = 'InterleavedBuffer:' + accessorDef.bufferView + ':' + accessorDef.componentType + ':' + ibSlice + ':' + accessorDef.count;
				let ib = parser.cache.get( ibCacheKey );

				if ( ! ib ) {

					array = new TypedArray( bufferView, ibSlice * byteStride, accessorDef.count * byteStride / elementBytes );

					// Integer parameters to IB/IBA are in array elements, not bytes.
					ib = new InterleavedBuffer( array, byteStride / elementBytes );

					parser.cache.add( ibCacheKey, ib );

				}

				bufferAttribute = new InterleavedBufferAttribute( ib, itemSize, ( byteOffset % byteStride ) / elementBytes, normalized );

			} else {

				if ( bufferView === null ) {

					array = new TypedArray( accessorDef.count * itemSize );

				} else {

					array = new TypedArray( bufferView, byteOffset, accessorDef.count * itemSize );

				}

				bufferAttribute = new BufferAttribute( array, itemSize, normalized );

			}

			// https://github.com/KhronosGroup/glTF/blob/master/specification/2.0/README.md#sparse-accessors
			if ( accessorDef.sparse !== undefined ) {

				const itemSizeIndices = WEBGL_TYPE_SIZES.SCALAR;
				const TypedArrayIndices = WEBGL_COMPONENT_TYPES[ accessorDef.sparse.indices.componentType ];

				const byteOffsetIndices = accessorDef.sparse.indices.byteOffset || 0;
				const byteOffsetValues = accessorDef.sparse.values.byteOffset || 0;

				const sparseIndices = new TypedArrayIndices( bufferViews[ 1 ], byteOffsetIndices, accessorDef.sparse.count * itemSizeIndices );
				const sparseValues = new TypedArray( bufferViews[ 2 ], byteOffsetValues, accessorDef.sparse.count * itemSize );

				if ( bufferView !== null ) {

					// Avoid modifying the original ArrayBuffer, if the bufferView wasn't initialized with zeroes.
					bufferAttribute = new BufferAttribute( bufferAttribute.array.slice(), bufferAttribute.itemSize, bufferAttribute.normalized );

				}

				for ( let i = 0, il = sparseIndices.length; i < il; i ++ ) {

					const index = sparseIndices[ i ];

					bufferAttribute.setX( index, sparseValues[ i * itemSize ] );
					if ( itemSize >= 2 ) bufferAttribute.setY( index, sparseValues[ i * itemSize + 1 ] );
					if ( itemSize >= 3 ) bufferAttribute.setZ( index, sparseValues[ i * itemSize + 2 ] );
					if ( itemSize >= 4 ) bufferAttribute.setW( index, sparseValues[ i * itemSize + 3 ] );
					if ( itemSize >= 5 ) throw new Error( 'THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.' );

				}

			}

			return bufferAttribute;

		} );

	}

	/**
	 * Specification: https://github.com/KhronosGroup/glTF/tree/master/specification/2.0#textures
	 * @param {number} textureIndex
	 * @return {Promise<THREE.Texture|null>}
	 */
	loadTexture( textureIndex ) {

		const json = this.json;
		const options = this.options;
		const textureDef = json.textures[ textureIndex ];
		const sourceIndex = textureDef.source;
		const sourceDef = json.images[ sourceIndex ];

		let loader = this.textureLoader;

		if ( sourceDef.uri ) {

			const handler = options.manager.getHandler( sourceDef.uri );
			if ( handler !== null ) loader = handler;

		}

		return this.loadTextureImage( textureIndex, sourceIndex, loader );

	}

	loadTextureImage( textureIndex, sourceIndex, loader ) {

		const parser = this;
		const json = this.json;

		const textureDef = json.textures[ textureIndex ];
		const sourceDef = json.images[ sourceIndex ];

		const cacheKey = ( sourceDef.uri || sourceDef.bufferView ) + ':' + textureDef.sampler;

		if ( this.textureCache[ cacheKey ] ) {

			// See https://github.com/mrdoob/three.js/issues/21559.
			return this.textureCache[ cacheKey ];

		}

		const promise = this.loadImageSource( sourceIndex, loader ).then( function ( texture ) {

			texture.flipY = false;

			texture.name = textureDef.name || sourceDef.name || '';

			if ( texture.name === '' && typeof sourceDef.uri === 'string' && sourceDef.uri.startsWith( 'data:image/' ) === false ) {

				texture.name = sourceDef.uri;

			}

			const samplers = json.samplers || {};
			const sampler = samplers[ textureDef.sampler ] || {};

			texture.magFilter = WEBGL_FILTERS[ sampler.magFilter ] || LinearFilter;
			texture.minFilter = WEBGL_FILTERS[ sampler.minFilter ] || LinearMipmapLinearFilter;
			texture.wrapS = WEBGL_WRAPPINGS[ sampler.wrapS ] || RepeatWrapping;
			texture.wrapT = WEBGL_WRAPPINGS[ sampler.wrapT ] || RepeatWrapping;

			parser.associations.set( texture, { textures: textureIndex } );

			return texture;

		} ).catch( function () {

			return null;

		} );

		this.textureCache[ cacheKey ] = promise;

		return promise;

	}

	loadImageSource( sourceIndex, loader ) {

		const parser = this;
		const json = this.json;
		const options = this.options;

		if ( this.sourceCache[ sourceIndex ] !== undefined ) {

			return this.sourceCache[ sourceIndex ].then( ( texture ) => texture.clone() );

		}

		const sourceDef = json.images[ sourceIndex ];

		const URL = self.URL || self.webkitURL;

		let sourceURI = sourceDef.uri || '';
		let isObjectURL = false;

		if ( sourceDef.bufferView !== undefined ) {

			// Load binary image data from bufferView, if provided.

			sourceURI = parser.getDependency( 'bufferView', sourceDef.bufferView ).then( function ( bufferView ) {

				isObjectURL = true;
				const blob = new Blob( [ bufferView ], { type: sourceDef.mimeType } );
				sourceURI = URL.createObjectURL( blob );
				return sourceURI;

			} );

		} else if ( sourceDef.uri === undefined ) {

			throw new Error( 'THREE.GLTFLoader: Image ' + sourceIndex + ' is missing URI and bufferView' );

		}

		const promise = Promise.resolve( sourceURI ).then( function ( sourceURI ) {

			return new Promise( function ( resolve, reject ) {

				let onLoad = resolve;

				if ( loader.isImageBitmapLoader === true ) {

					onLoad = function ( imageBitmap ) {

						const texture = new Texture( imageBitmap );
						texture.needsUpdate = true;

						resolve( texture );

					};

				}

				loader.load( LoaderUtils.resolveURL( sourceURI, options.path ), onLoad, undefined, reject );

			} );

		} ).then( function ( texture ) {

			// Clean up resources and configure Texture.

			if ( isObjectURL === true ) {

				URL.revokeObjectURL( sourceURI );

			}

			texture.userData.mimeType = sourceDef.mimeType || getImageURIMimeType( sourceDef.uri );

			return texture;

		} ).catch( function ( error ) {

			console.error( 'THREE.GLTFLoader: Couldn\'t load texture', sourceURI );
			throw error;

		} );

		this.sourceCache[ sourceIndex ] = promise;
		return promise;

	}

	/**
	 * Asynchronously assigns a texture to the given material parameters.
	 * @param {Object} materialParams
	 * @param {string} mapName
	 * @param {Object} mapDef
	 * @return {Promise<Texture>}
	 */
	assignTexture( materialParams, mapName, mapDef, colorSpace ) {

		const parser = this;

		return this.getDependency( 'texture', mapDef.index ).then( function ( texture ) {

			if ( ! texture ) return null;

			if ( mapDef.texCoord !== undefined && mapDef.texCoord > 0 ) {

				texture = texture.clone();
				texture.channel = mapDef.texCoord;

			}

			if ( parser.extensions[ EXTENSIONS.KHR_TEXTURE_TRANSFORM ] ) {

				const transform = mapDef.extensions !== undefined ? mapDef.extensions[ EXTENSIONS.KHR_TEXTURE_TRANSFORM ] : undefined;

				if ( transform ) {

					const gltfReference = parser.associations.get( texture );
					texture = parser.extensions[ EXTENSIONS.KHR_TEXTURE_TRANSFORM ].extendTexture( texture, transform );
					parser.associations.set( texture, gltfReference );

				}

			}

			if ( colorSpace !== undefined ) {

				texture.colorSpace = colorSpace;

			}

			materialParams[ mapName ] = texture;

			return texture;

		} );

	}

	/**
	 * Assigns final material to a Mesh, Line, or Points instance. The instance
	 * already has a material (generated from the glTF material options alone)
	 * but reuse of the same glTF material may require multiple threejs materials
	 * to accommodate different primitive types, defines, etc. New materials will
	 * be created if necessary, and reused from a cache.
	 * @param  {Object3D} mesh Mesh, Line, or Points instance.
	 */
	assignFinalMaterial( mesh ) {

		const geometry = mesh.geometry;
		let material = mesh.material;

		const useDerivativeTangents = geometry.attributes.tangent === undefined;
		const useVertexColors = geometry.attributes.color !== undefined;
		const useFlatShading = geometry.attributes.normal === undefined;

		if ( mesh.isPoints ) {

			const cacheKey = 'PointsMaterial:' + material.uuid;

			let pointsMaterial = this.cache.get( cacheKey );

			if ( ! pointsMaterial ) {

				pointsMaterial = new PointsMaterial();
				Material.prototype.copy.call( pointsMaterial, material );
				pointsMaterial.color.copy( material.color );
				pointsMaterial.map = material.map;
				pointsMaterial.sizeAttenuation = false; // glTF spec says points should be 1px

				this.cache.add( cacheKey, pointsMaterial );

			}

			material = pointsMaterial;

		} else if ( mesh.isLine ) {

			const cacheKey = 'LineBasicMaterial:' + material.uuid;

			let lineMaterial = this.cache.get( cacheKey );

			if ( ! lineMaterial ) {

				lineMaterial = new LineBasicMaterial();
				Material.prototype.copy.call( lineMaterial, material );
				lineMaterial.color.copy( material.color );
				lineMaterial.map = material.map;

				this.cache.add( cacheKey, lineMaterial );

			}

			material = lineMaterial;

		}

		// Clone the material if it will be modified
		if ( useDerivativeTangents || useVertexColors || useFlatShading ) {

			let cacheKey = 'ClonedMaterial:' + material.uuid + ':';

			if ( useDerivativeTangents ) cacheKey += 'derivative-tangents:';
			if ( useVertexColors ) cacheKey += 'vertex-colors:';
			if ( useFlatShading ) cacheKey += 'flat-shading:';

			let cachedMaterial = this.cache.get( cacheKey );

			if ( ! cachedMaterial ) {

				cachedMaterial = material.clone();

				if ( useVertexColors ) cachedMaterial.vertexColors = true;
				if ( useFlatShading ) cachedMaterial.flatShading = true;

				if ( useDerivativeTangents ) {

					// https://github.com/mrdoob/three.js/issues/11438#issuecomment-507003995
					if ( cachedMaterial.normalScale ) cachedMaterial.normalScale.y *= - 1;
					if ( cachedMaterial.clearcoatNormalScale ) cachedMaterial.clearcoatNormalScale.y *= - 1;

				}

				this.cache.add( cacheKey, cachedMaterial );

				this.associations.set( cachedMaterial, this.associations.get( material ) );

			}

			material = cachedMaterial;

		}

		mesh.material = material;

	}

	getMaterialType( /* materialIndex */ ) {

		return MeshStandardMaterial;

	}

	/**
	 * Specification: https://github.com/KhronosGroup/glTF/blob/master/specification/2.0/README.md#materials
	 * @param {number} materialIndex
	 * @return {Promise<Material>}
	 */
	loadMaterial( materialIndex ) {

		const parser = this;
		const json = this.json;
		const extensions = this.extensions;
		const materialDef = json.materials[ materialIndex ];

		let materialType;
		const materialParams = {};
		const materialExtensions = materialDef.extensions || {};

		const pending = [];

		if ( materialExtensions[ EXTENSIONS.KHR_MATERIALS_UNLIT ] ) {

			const kmuExtension = extensions[ EXTENSIONS.KHR_MATERIALS_UNLIT ];
			materialType = kmuExtension.getMaterialType();
			pending.push( kmuExtension.extendParams( materialParams, materialDef, parser ) );

		} else {

			// Specification:
			// https://github.com/KhronosGroup/glTF/tree/master/specification/2.0#metallic-roughness-material

			const metallicRoughness = materialDef.pbrMetallicRoughness || {};

			materialParams.color = new Color( 1.0, 1.0, 1.0 );
			materialParams.opacity = 1.0;

			if ( Array.isArray( metallicRoughness.baseColorFactor ) ) {

				const array = metallicRoughness.baseColorFactor;

				materialParams.color.setRGB( array[ 0 ], array[ 1 ], array[ 2 ], LinearSRGBColorSpace );
				materialParams.opacity = array[ 3 ];

			}

			if ( metallicRoughness.baseColorTexture !== undefined ) {

				pending.push( parser.assignTexture( materialParams, 'map', metallicRoughness.baseColorTexture, SRGBColorSpace ) );

			}

			materialParams.metalness = metallicRoughness.metallicFactor !== undefined ? metallicRoughness.metallicFactor : 1.0;
			materialParams.roughness = metallicRoughness.roughnessFactor !== undefined ? metallicRoughness.roughnessFactor : 1.0;

			if ( metallicRoughness.metallicRoughnessTexture !== undefined ) {

				pending.push( parser.assignTexture( materialParams, 'metalnessMap', metallicRoughness.metallicRoughnessTexture ) );
				pending.push( parser.assignTexture( materialParams, 'roughnessMap', metallicRoughness.metallicRoughnessTexture ) );

			}

			materialType = this._invokeOne( function ( ext ) {

				return ext.getMaterialType && ext.getMaterialType( materialIndex );

			} );

			pending.push( Promise.all( this._invokeAll( function ( ext ) {

				return ext.extendMaterialParams && ext.extendMaterialParams( materialIndex, materialParams );

			} ) ) );

		}

		if ( materialDef.doubleSided === true ) {

			materialParams.side = DoubleSide;

		}

		const alphaMode = materialDef.alphaMode || ALPHA_MODES.OPAQUE;

		if ( alphaMode === ALPHA_MODES.BLEND ) {

			materialParams.transparent = true;

			// See: https://github.com/mrdoob/three.js/issues/17706
			materialParams.depthWrite = false;

		} else {

			materialParams.transparent = false;

			if ( alphaMode === ALPHA_MODES.MASK ) {

				materialParams.alphaTest = materialDef.alphaCutoff !== undefined ? materialDef.alphaCutoff : 0.5;

			}

		}

		if ( materialDef.normalTexture !== undefined && materialType !== MeshBasicMaterial ) {

			pending.push( parser.assignTexture( materialParams, 'normalMap', materialDef.normalTexture ) );

			materialParams.normalScale = new Vector2( 1, 1 );

			if ( materialDef.normalTexture.scale !== undefined ) {

				const scale = materialDef.normalTexture.scale;

				materialParams.normalScale.set( scale, scale );

			}

		}

		if ( materialDef.occlusionTexture !== undefined && materialType !== MeshBasicMaterial ) {

			pending.push( parser.assignTexture( materialParams, 'aoMap', materialDef.occlusionTexture ) );

			if ( materialDef.occlusionTexture.strength !== undefined ) {

				materialParams.aoMapIntensity = materialDef.occlusionTexture.strength;

			}

		}

		if ( materialDef.emissiveFactor !== undefined && materialType !== MeshBasicMaterial ) {

			const emissiveFactor = materialDef.emissiveFactor;
			materialParams.emissive = new Color().setRGB( emissiveFactor[ 0 ], emissiveFactor[ 1 ], emissiveFactor[ 2 ], LinearSRGBColorSpace );

		}

		if ( materialDef.emissiveTexture !== undefined && materialType !== MeshBasicMaterial ) {

			pending.push( parser.assignTexture( materialParams, 'emissiveMap', materialDef.emissiveTexture, SRGBColorSpace ) );

		}

		return Promise.all( pending ).then( function () {

			const material = new materialType( materialParams );

			if ( materialDef.name ) material.name = materialDef.name;

			assignExtrasToUserData( material, materialDef );

			parser.associations.set( material, { materials: materialIndex } );

			if ( materialDef.extensions ) addUnknownExtensionsToUserData( extensions, material, materialDef );

			return material;

		} );

	}

	/** When Object3D instances are targeted by animation, they need unique names. */
	createUniqueName( originalName ) {

		const sanitizedName = PropertyBinding.sanitizeNodeName( originalName || '' );

		if ( sanitizedName in this.nodeNamesUsed ) {

			return sanitizedName + '_' + ( ++ this.nodeNamesUsed[ sanitizedName ] );

		} else {

			this.nodeNamesUsed[ sanitizedName ] = 0;

			return sanitizedName;

		}

	}

	/**
	 * Specification: https://github.com/KhronosGroup/glTF/blob/master/specification/2.0/README.md#geometry
	 *
	 * Creates BufferGeometries from primitives.
	 *
	 * @param {Array<GLTF.Primitive>} primitives
	 * @return {Promise<Array<BufferGeometry>>}
	 */
	loadGeometries( primitives ) {

		const parser = this;
		const extensions = this.extensions;
		const cache = this.primitiveCache;

		function createDracoPrimitive( primitive ) {

			return extensions[ EXTENSIONS.KHR_DRACO_MESH_COMPRESSION ]
				.decodePrimitive( primitive, parser )
				.then( function ( geometry ) {

					return addPrimitiveAttributes( geometry, primitive, parser );

				} );

		}

		const pending = [];

		for ( let i = 0, il = primitives.length; i < il; i ++ ) {

			const primitive = primitives[ i ];
			const cacheKey = createPrimitiveKey( primitive );

			// See if we've already created this geometry
			const cached = cache[ cacheKey ];

			if ( cached ) {

				// Use the cached geometry if it exists
				pending.push( cached.promise );

			} else {

				let geometryPromise;

				if ( primitive.extensions && primitive.extensions[ EXTENSIONS.KHR_DRACO_MESH_COMPRESSION ] ) {

					// Use DRACO geometry if available
					geometryPromise = createDracoPrimitive( primitive );

				} else {

					// Otherwise create a new geometry
					geometryPromise = addPrimitiveAttributes( new BufferGeometry(), primitive, parser );

				}

				// Cache this geometry
				cache[ cacheKey ] = { primitive: primitive, promise: geometryPromise };

				pending.push( geometryPromise );

			}

		}

		return Promise.all( pending );

	}

	/**
	 * Specification: https://github.com/KhronosGroup/glTF/blob/master/specification/2.0/README.md#meshes
	 * @param {number} meshIndex
	 * @return {Promise<Group|Mesh|SkinnedMesh>}
	 */
	loadMesh( meshIndex ) {

		const parser = this;
		const json = this.json;
		const extensions = this.extensions;

		const meshDef = json.meshes[ meshIndex ];
		const primitives = meshDef.primitives;

		const pending = [];

		for ( let i = 0, il = primitives.length; i < il; i ++ ) {

			const material = primitives[ i ].material === undefined
				? createDefaultMaterial( this.cache )
				: this.getDependency( 'material', primitives[ i ].material );

			pending.push( material );

		}

		pending.push( parser.loadGeometries( primitives ) );

		return Promise.all( pending ).then( function ( results ) {

			const materials = results.slice( 0, results.length - 1 );
			const geometries = results[ results.length - 1 ];

			const meshes = [];

			for ( let i = 0, il = geometries.length; i < il; i ++ ) {

				const geometry = geometries[ i ];
				const primitive = primitives[ i ];

				// 1. create Mesh

				let mesh;

				const material = materials[ i ];

				if ( primitive.mode === WEBGL_CONSTANTS.TRIANGLES ||
						primitive.mode === WEBGL_CONSTANTS.TRIANGLE_STRIP ||
						primitive.mode === WEBGL_CONSTANTS.TRIANGLE_FAN ||
						primitive.mode === undefined ) {

					// .isSkinnedMesh isn't in glTF spec. See ._markDefs()
					mesh = meshDef.isSkinnedMesh === true
						? new SkinnedMesh( geometry, material )
						: new Mesh( geometry, material );

					if ( mesh.isSkinnedMesh === true ) {

						// normalize skin weights to fix malformed assets (see #15319)
						mesh.normalizeSkinWeights();

					}

					if ( primitive.mode === WEBGL_CONSTANTS.TRIANGLE_STRIP ) {

						mesh.geometry = toTrianglesDrawMode( mesh.geometry, TriangleStripDrawMode );

					} else if ( primitive.mode === WEBGL_CONSTANTS.TRIANGLE_FAN ) {

						mesh.geometry = toTrianglesDrawMode( mesh.geometry, TriangleFanDrawMode );

					}

				} else if ( primitive.mode === WEBGL_CONSTANTS.LINES ) {

					mesh = new LineSegments( geometry, material );

				} else if ( primitive.mode === WEBGL_CONSTANTS.LINE_STRIP ) {

					mesh = new Line( geometry, material );

				} else if ( primitive.mode === WEBGL_CONSTANTS.LINE_LOOP ) {

					mesh = new LineLoop( geometry, material );

				} else if ( primitive.mode === WEBGL_CONSTANTS.POINTS ) {

					mesh = new Points( geometry, material );

				} else {

					throw new Error( 'THREE.GLTFLoader: Primitive mode unsupported: ' + primitive.mode );

				}

				if ( Object.keys( mesh.geometry.morphAttributes ).length > 0 ) {

					updateMorphTargets( mesh, meshDef );

				}

				mesh.name = parser.createUniqueName( meshDef.name || ( 'mesh_' + meshIndex ) );

				assignExtrasToUserData( mesh, meshDef );

				if ( primitive.extensions ) addUnknownExtensionsToUserData( extensions, mesh, primitive );

				parser.assignFinalMaterial( mesh );

				meshes.push( mesh );

			}

			for ( let i = 0, il = meshes.length; i < il; i ++ ) {

				parser.associations.set( meshes[ i ], {
					meshes: meshIndex,
					primitives: i
				} );

			}

			if ( meshes.length === 1 ) {

				if ( meshDef.extensions ) addUnknownExtensionsToUserData( extensions, meshes[ 0 ], meshDef );

				return meshes[ 0 ];

			}

			const group = new Group();

			if ( meshDef.extensions ) addUnknownExtensionsToUserData( extensions, group, meshDef );

			parser.associations.set( group, { meshes: meshIndex } );

			for ( let i = 0, il = meshes.length; i < il; i ++ ) {

				group.add( meshes[ i ] );

			}

			return group;

		} );

	}

	/**
	 * Specification: https://github.com/KhronosGroup/glTF/tree/master/specification/2.0#cameras
	 * @param {number} cameraIndex
	 * @return {Promise<THREE.Camera>}
	 */
	loadCamera( cameraIndex ) {

		let camera;
		const cameraDef = this.json.cameras[ cameraIndex ];
		const params = cameraDef[ cameraDef.type ];

		if ( ! params ) {

			console.warn( 'THREE.GLTFLoader: Missing camera parameters.' );
			return;

		}

		if ( cameraDef.type === 'perspective' ) {

			camera = new PerspectiveCamera( MathUtils.radToDeg( params.yfov ), params.aspectRatio || 1, params.znear || 1, params.zfar || 2e6 );

		} else if ( cameraDef.type === 'orthographic' ) {

			camera = new OrthographicCamera( - params.xmag, params.xmag, params.ymag, - params.ymag, params.znear, params.zfar );

		}

		if ( cameraDef.name ) camera.name = this.createUniqueName( cameraDef.name );

		assignExtrasToUserData( camera, cameraDef );

		return Promise.resolve( camera );

	}

	/**
	 * Specification: https://github.com/KhronosGroup/glTF/tree/master/specification/2.0#skins
	 * @param {number} skinIndex
	 * @return {Promise<Skeleton>}
	 */
	loadSkin( skinIndex ) {

		const skinDef = this.json.skins[ skinIndex ];

		const pending = [];

		for ( let i = 0, il = skinDef.joints.length; i < il; i ++ ) {

			pending.push( this._loadNodeShallow( skinDef.joints[ i ] ) );

		}

		if ( skinDef.inverseBindMatrices !== undefined ) {

			pending.push( this.getDependency( 'accessor', skinDef.inverseBindMatrices ) );

		} else {

			pending.push( null );

		}

		return Promise.all( pending ).then( function ( results ) {

			const inverseBindMatrices = results.pop();
			const jointNodes = results;

			// Note that bones (joint nodes) may or may not be in the
			// scene graph at this time.

			const bones = [];
			const boneInverses = [];

			for ( let i = 0, il = jointNodes.length; i < il; i ++ ) {

				const jointNode = jointNodes[ i ];

				if ( jointNode ) {

					bones.push( jointNode );

					const mat = new Matrix4();

					if ( inverseBindMatrices !== null ) {

						mat.fromArray( inverseBindMatrices.array, i * 16 );

					}

					boneInverses.push( mat );

				} else {

					console.warn( 'THREE.GLTFLoader: Joint "%s" could not be found.', skinDef.joints[ i ] );

				}

			}

			return new Skeleton( bones, boneInverses );

		} );

	}

	/**
	 * Specification: https://github.com/KhronosGroup/glTF/tree/master/specification/2.0#animations
	 * @param {number} animationIndex
	 * @return {Promise<AnimationClip>}
	 */
	loadAnimation( animationIndex ) {

		const json = this.json;
		const parser = this;

		const animationDef = json.animations[ animationIndex ];
		const animationName = animationDef.name ? animationDef.name : 'animation_' + animationIndex;

		const pendingNodes = [];
		const pendingInputAccessors = [];
		const pendingOutputAccessors = [];
		const pendingSamplers = [];
		const pendingTargets = [];

		for ( let i = 0, il = animationDef.channels.length; i < il; i ++ ) {

			const channel = animationDef.channels[ i ];
			const sampler = animationDef.samplers[ channel.sampler ];
			const target = channel.target;
			const name = target.node;
			const input = animationDef.parameters !== undefined ? animationDef.parameters[ sampler.input ] : sampler.input;
			const output = animationDef.parameters !== undefined ? animationDef.parameters[ sampler.output ] : sampler.output;

			if ( target.node === undefined ) continue;

			pendingNodes.push( this.getDependency( 'node', name ) );
			pendingInputAccessors.push( this.getDependency( 'accessor', input ) );
			pendingOutputAccessors.push( this.getDependency( 'accessor', output ) );
			pendingSamplers.push( sampler );
			pendingTargets.push( target );

		}

		return Promise.all( [

			Promise.all( pendingNodes ),
			Promise.all( pendingInputAccessors ),
			Promise.all( pendingOutputAccessors ),
			Promise.all( pendingSamplers ),
			Promise.all( pendingTargets )

		] ).then( function ( dependencies ) {

			const nodes = dependencies[ 0 ];
			const inputAccessors = dependencies[ 1 ];
			const outputAccessors = dependencies[ 2 ];
			const samplers = dependencies[ 3 ];
			const targets = dependencies[ 4 ];

			const tracks = [];

			for ( let i = 0, il = nodes.length; i < il; i ++ ) {

				const node = nodes[ i ];
				const inputAccessor = inputAccessors[ i ];
				const outputAccessor = outputAccessors[ i ];
				const sampler = samplers[ i ];
				const target = targets[ i ];

				if ( node === undefined ) continue;

				if ( node.updateMatrix ) {

					node.updateMatrix();

				}

				const createdTracks = parser._createAnimationTracks( node, inputAccessor, outputAccessor, sampler, target );

				if ( createdTracks ) {

					for ( let k = 0; k < createdTracks.length; k ++ ) {

						tracks.push( createdTracks[ k ] );

					}

				}

			}

			return new AnimationClip( animationName, undefined, tracks );

		} );

	}

	createNodeMesh( nodeIndex ) {

		const json = this.json;
		const parser = this;
		const nodeDef = json.nodes[ nodeIndex ];

		if ( nodeDef.mesh === undefined ) return null;

		return parser.getDependency( 'mesh', nodeDef.mesh ).then( function ( mesh ) {

			const node = parser._getNodeRef( parser.meshCache, nodeDef.mesh, mesh );

			// if weights are provided on the node, override weights on the mesh.
			if ( nodeDef.weights !== undefined ) {

				node.traverse( function ( o ) {

					if ( ! o.isMesh ) return;

					for ( let i = 0, il = nodeDef.weights.length; i < il; i ++ ) {

						o.morphTargetInfluences[ i ] = nodeDef.weights[ i ];

					}

				} );

			}

			return node;

		} );

	}

	/**
	 * Specification: https://github.com/KhronosGroup/glTF/tree/master/specification/2.0#nodes-and-hierarchy
	 * @param {number} nodeIndex
	 * @return {Promise<Object3D>}
	 */
	loadNode( nodeIndex ) {

		const json = this.json;
		const parser = this;

		const nodeDef = json.nodes[ nodeIndex ];

		const nodePending = parser._loadNodeShallow( nodeIndex );

		const childPending = [];
		const childrenDef = nodeDef.children || [];

		for ( let i = 0, il = childrenDef.length; i < il; i ++ ) {

			childPending.push( parser.getDependency( 'node', childrenDef[ i ] ) );

		}

		const skeletonPending = nodeDef.skin === undefined
			? Promise.resolve( null )
			: parser.getDependency( 'skin', nodeDef.skin );

		return Promise.all( [
			nodePending,
			Promise.all( childPending ),
			skeletonPending
		] ).then( function ( results ) {

			const node = results[ 0 ];
			const children = results[ 1 ];
			const skeleton = results[ 2 ];

			if ( skeleton !== null ) {

				// This full traverse should be fine because
				// child glTF nodes have not been added to this node yet.
				node.traverse( function ( mesh ) {

					if ( ! mesh.isSkinnedMesh ) return;

					mesh.bind( skeleton, _identityMatrix );

				} );

			}

			for ( let i = 0, il = children.length; i < il; i ++ ) {

				node.add( children[ i ] );

			}

			return node;

		} );

	}

	// ._loadNodeShallow() parses a single node.
	// skin and child nodes are created and added in .loadNode() (no '_' prefix).
	_loadNodeShallow( nodeIndex ) {

		const json = this.json;
		const extensions = this.extensions;
		const parser = this;

		// This method is called from .loadNode() and .loadSkin().
		// Cache a node to avoid duplication.

		if ( this.nodeCache[ nodeIndex ] !== undefined ) {

			return this.nodeCache[ nodeIndex ];

		}

		const nodeDef = json.nodes[ nodeIndex ];

		// reserve node's name before its dependencies, so the root has the intended name.
		const nodeName = nodeDef.name ? parser.createUniqueName( nodeDef.name ) : '';

		const pending = [];

		const meshPromise = parser._invokeOne( function ( ext ) {

			return ext.createNodeMesh && ext.createNodeMesh( nodeIndex );

		} );

		if ( meshPromise ) {

			pending.push( meshPromise );

		}

		if ( nodeDef.camera !== undefined ) {

			pending.push( parser.getDependency( 'camera', nodeDef.camera ).then( function ( camera ) {

				return parser._getNodeRef( parser.cameraCache, nodeDef.camera, camera );

			} ) );

		}

		parser._invokeAll( function ( ext ) {

			return ext.createNodeAttachment && ext.createNodeAttachment( nodeIndex );

		} ).forEach( function ( promise ) {

			pending.push( promise );

		} );

		this.nodeCache[ nodeIndex ] = Promise.all( pending ).then( function ( objects ) {

			let node;

			// .isBone isn't in glTF spec. See ._markDefs
			if ( nodeDef.isBone === true ) {

				node = new Bone();

			} else if ( objects.length > 1 ) {

				node = new Group();

			} else if ( objects.length === 1 ) {

				node = objects[ 0 ];

			} else {

				node = new Object3D();

			}

			if ( node !== objects[ 0 ] ) {

				for ( let i = 0, il = objects.length; i < il; i ++ ) {

					node.add( objects[ i ] );

				}

			}

			if ( nodeDef.name ) {

				node.userData.name = nodeDef.name;
				node.name = nodeName;

			}

			assignExtrasToUserData( node, nodeDef );

			if ( nodeDef.extensions ) addUnknownExtensionsToUserData( extensions, node, nodeDef );

			if ( nodeDef.matrix !== undefined ) {

				const matrix = new Matrix4();
				matrix.fromArray( nodeDef.matrix );
				node.applyMatrix4( matrix );

			} else {

				if ( nodeDef.translation !== undefined ) {

					node.position.fromArray( nodeDef.translation );

				}

				if ( nodeDef.rotation !== undefined ) {

					node.quaternion.fromArray( nodeDef.rotation );

				}

				if ( nodeDef.scale !== undefined ) {

					node.scale.fromArray( nodeDef.scale );

				}

			}

			if ( ! parser.associations.has( node ) ) {

				parser.associations.set( node, {} );

			}

			parser.associations.get( node ).nodes = nodeIndex;

			return node;

		} );

		return this.nodeCache[ nodeIndex ];

	}

	/**
	 * Specification: https://github.com/KhronosGroup/glTF/tree/master/specification/2.0#scenes
	 * @param {number} sceneIndex
	 * @return {Promise<Group>}
	 */
	loadScene( sceneIndex ) {

		const extensions = this.extensions;
		const sceneDef = this.json.scenes[ sceneIndex ];
		const parser = this;

		// Loader returns Group, not Scene.
		// See: https://github.com/mrdoob/three.js/issues/18342#issuecomment-578981172
		const scene = new Group();
		if ( sceneDef.name ) scene.name = parser.createUniqueName( sceneDef.name );

		assignExtrasToUserData( scene, sceneDef );

		if ( sceneDef.extensions ) addUnknownExtensionsToUserData( extensions, scene, sceneDef );

		const nodeIds = sceneDef.nodes || [];

		const pending = [];

		for ( let i = 0, il = nodeIds.length; i < il; i ++ ) {

			pending.push( parser.getDependency( 'node', nodeIds[ i ] ) );

		}

		return Promise.all( pending ).then( function ( nodes ) {

			for ( let i = 0, il = nodes.length; i < il; i ++ ) {

				scene.add( nodes[ i ] );

			}

			// Removes dangling associations, associations that reference a node that
			// didn't make it into the scene.
			const reduceAssociations = ( node ) => {

				const reducedAssociations = new Map();

				for ( const [ key, value ] of parser.associations ) {

					if ( key instanceof Material || key instanceof Texture ) {

						reducedAssociations.set( key, value );

					}

				}

				node.traverse( ( node ) => {

					const mappings = parser.associations.get( node );

					if ( mappings != null ) {

						reducedAssociations.set( node, mappings );

					}

				} );

				return reducedAssociations;

			};

			parser.associations = reduceAssociations( scene );

			return scene;

		} );

	}

	_createAnimationTracks( node, inputAccessor, outputAccessor, sampler, target ) {

		const tracks = [];

		const targetName = node.name ? node.name : node.uuid;
		const targetNames = [];

		if ( PATH_PROPERTIES[ target.path ] === PATH_PROPERTIES.weights ) {

			node.traverse( function ( object ) {

				if ( object.morphTargetInfluences ) {

					targetNames.push( object.name ? object.name : object.uuid );

				}

			} );

		} else {

			targetNames.push( targetName );

		}

		let TypedKeyframeTrack;

		switch ( PATH_PROPERTIES[ target.path ] ) {

			case PATH_PROPERTIES.weights:

				TypedKeyframeTrack = NumberKeyframeTrack;
				break;

			case PATH_PROPERTIES.rotation:

				TypedKeyframeTrack = QuaternionKeyframeTrack;
				break;

			case PATH_PROPERTIES.position:
			case PATH_PROPERTIES.scale:

				TypedKeyframeTrack = VectorKeyframeTrack;
				break;

			default:

				switch ( outputAccessor.itemSize ) {

					case 1:
						TypedKeyframeTrack = NumberKeyframeTrack;
						break;
					case 2:
					case 3:
					default:
						TypedKeyframeTrack = VectorKeyframeTrack;
						break;

				}

				break;

		}

		const interpolation = sampler.interpolation !== undefined ? INTERPOLATION[ sampler.interpolation ] : InterpolateLinear;


		const outputArray = this._getArrayFromAccessor( outputAccessor );

		for ( let j = 0, jl = targetNames.length; j < jl; j ++ ) {

			const track = new TypedKeyframeTrack(
				targetNames[ j ] + '.' + PATH_PROPERTIES[ target.path ],
				inputAccessor.array,
				outputArray,
				interpolation
			);

			// Override interpolation with custom factory method.
			if ( sampler.interpolation === 'CUBICSPLINE' ) {

				this._createCubicSplineTrackInterpolant( track );

			}

			tracks.push( track );

		}

		return tracks;

	}

	_getArrayFromAccessor( accessor ) {

		let outputArray = accessor.array;

		if ( accessor.normalized ) {

			const scale = getNormalizedComponentScale( outputArray.constructor );
			const scaled = new Float32Array( outputArray.length );

			for ( let j = 0, jl = outputArray.length; j < jl; j ++ ) {

				scaled[ j ] = outputArray[ j ] * scale;

			}

			outputArray = scaled;

		}

		return outputArray;

	}

	_createCubicSplineTrackInterpolant( track ) {

		track.createInterpolant = function InterpolantFactoryMethodGLTFCubicSpline( result ) {

			// A CUBICSPLINE keyframe in glTF has three output values for each input value,
			// representing inTangent, splineVertex, and outTangent. As a result, track.getValueSize()
			// must be divided by three to get the interpolant's sampleSize argument.

			const interpolantType = ( this instanceof QuaternionKeyframeTrack ) ? GLTFCubicSplineQuaternionInterpolant : GLTFCubicSplineInterpolant;

			return new interpolantType( this.times, this.values, this.getValueSize() / 3, result );

		};

		// Mark as CUBICSPLINE. `track.getInterpolation()` doesn't support custom interpolants.
		track.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline = true;

	}

}

/**
 * @param {BufferGeometry} geometry
 * @param {GLTF.Primitive} primitiveDef
 * @param {GLTFParser} parser
 */
function computeBounds( geometry, primitiveDef, parser ) {

	const attributes = primitiveDef.attributes;

	const box = new Box3();

	if ( attributes.POSITION !== undefined ) {

		const accessor = parser.json.accessors[ attributes.POSITION ];

		const min = accessor.min;
		const max = accessor.max;

		// glTF requires 'min' and 'max', but VRM (which extends glTF) currently ignores that requirement.

		if ( min !== undefined && max !== undefined ) {

			box.set(
				new Vector3( min[ 0 ], min[ 1 ], min[ 2 ] ),
				new Vector3( max[ 0 ], max[ 1 ], max[ 2 ] )
			);

			if ( accessor.normalized ) {

				const boxScale = getNormalizedComponentScale( WEBGL_COMPONENT_TYPES[ accessor.componentType ] );
				box.min.multiplyScalar( boxScale );
				box.max.multiplyScalar( boxScale );

			}

		} else {

			console.warn( 'THREE.GLTFLoader: Missing min/max properties for accessor POSITION.' );

			return;

		}

	} else {

		return;

	}

	const targets = primitiveDef.targets;

	if ( targets !== undefined ) {

		const maxDisplacement = new Vector3();
		const vector = new Vector3();

		for ( let i = 0, il = targets.length; i < il; i ++ ) {

			const target = targets[ i ];

			if ( target.POSITION !== undefined ) {

				const accessor = parser.json.accessors[ target.POSITION ];
				const min = accessor.min;
				const max = accessor.max;

				// glTF requires 'min' and 'max', but VRM (which extends glTF) currently ignores that requirement.

				if ( min !== undefined && max !== undefined ) {

					// we need to get max of absolute components because target weight is [-1,1]
					vector.setX( Math.max( Math.abs( min[ 0 ] ), Math.abs( max[ 0 ] ) ) );
					vector.setY( Math.max( Math.abs( min[ 1 ] ), Math.abs( max[ 1 ] ) ) );
					vector.setZ( Math.max( Math.abs( min[ 2 ] ), Math.abs( max[ 2 ] ) ) );


					if ( accessor.normalized ) {

						const boxScale = getNormalizedComponentScale( WEBGL_COMPONENT_TYPES[ accessor.componentType ] );
						vector.multiplyScalar( boxScale );

					}

					// Note: this assumes that the sum of all weights is at most 1. This isn't quite correct - it's more conservative
					// to assume that each target can have a max weight of 1. However, for some use cases - notably, when morph targets
					// are used to implement key-frame animations and as such only two are active at a time - this results in very large
					// boxes. So for now we make a box that's sometimes a touch too small but is hopefully mostly of reasonable size.
					maxDisplacement.max( vector );

				} else {

					console.warn( 'THREE.GLTFLoader: Missing min/max properties for accessor POSITION.' );

				}

			}

		}

		// As per comment above this box isn't conservative, but has a reasonable size for a very large number of morph targets.
		box.expandByVector( maxDisplacement );

	}

	geometry.boundingBox = box;

	const sphere = new Sphere();

	box.getCenter( sphere.center );
	sphere.radius = box.min.distanceTo( box.max ) / 2;

	geometry.boundingSphere = sphere;

}

/**
 * @param {BufferGeometry} geometry
 * @param {GLTF.Primitive} primitiveDef
 * @param {GLTFParser} parser
 * @return {Promise<BufferGeometry>}
 */
function addPrimitiveAttributes( geometry, primitiveDef, parser ) {

	const attributes = primitiveDef.attributes;

	const pending = [];

	function assignAttributeAccessor( accessorIndex, attributeName ) {

		return parser.getDependency( 'accessor', accessorIndex )
			.then( function ( accessor ) {

				geometry.setAttribute( attributeName, accessor );

			} );

	}

	for ( const gltfAttributeName in attributes ) {

		const threeAttributeName = ATTRIBUTES[ gltfAttributeName ] || gltfAttributeName.toLowerCase();

		// Skip attributes already provided by e.g. Draco extension.
		if ( threeAttributeName in geometry.attributes ) continue;

		pending.push( assignAttributeAccessor( attributes[ gltfAttributeName ], threeAttributeName ) );

	}

	if ( primitiveDef.indices !== undefined && ! geometry.index ) {

		const accessor = parser.getDependency( 'accessor', primitiveDef.indices ).then( function ( accessor ) {

			geometry.setIndex( accessor );

		} );

		pending.push( accessor );

	}

	if ( ColorManagement.workingColorSpace !== LinearSRGBColorSpace && 'COLOR_0' in attributes ) {

		console.warn( `THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${ColorManagement.workingColorSpace}" not supported.` );

	}

	assignExtrasToUserData( geometry, primitiveDef );

	computeBounds( geometry, primitiveDef, parser );

	return Promise.all( pending ).then( function () {

		return primitiveDef.targets !== undefined
			? addMorphTargets( geometry, primitiveDef.targets, parser )
			: geometry;

	} );

}



function toTrianglesDrawMode( geometry, drawMode ) {

	if ( drawMode === TrianglesDrawMode ) {

		console.warn( 'THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles.' );
		return geometry;

	}

	if ( drawMode === TriangleFanDrawMode || drawMode === TriangleStripDrawMode ) {

		let index = geometry.getIndex();

		// generate index if not present

		if ( index === null ) {

			const indices = [];

			const position = geometry.getAttribute( 'position' );

			if ( position !== undefined ) {

				for ( let i = 0; i < position.count; i ++ ) {

					indices.push( i );

				}

				geometry.setIndex( indices );
				index = geometry.getIndex();

			} else {

				console.error( 'THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible.' );
				return geometry;

			}

		}

		//

		const numberOfTriangles = index.count - 2;
		const newIndices = [];

		if ( drawMode === TriangleFanDrawMode ) {

			// gl.TRIANGLE_FAN

			for ( let i = 1; i <= numberOfTriangles; i ++ ) {

				newIndices.push( index.getX( 0 ) );
				newIndices.push( index.getX( i ) );
				newIndices.push( index.getX( i + 1 ) );

			}

		} else {

			// gl.TRIANGLE_STRIP

			for ( let i = 0; i < numberOfTriangles; i ++ ) {

				if ( i % 2 === 0 ) {

					newIndices.push( index.getX( i ) );
					newIndices.push( index.getX( i + 1 ) );
					newIndices.push( index.getX( i + 2 ) );

				} else {

					newIndices.push( index.getX( i + 2 ) );
					newIndices.push( index.getX( i + 1 ) );
					newIndices.push( index.getX( i ) );

				}

			}

		}

		if ( ( newIndices.length / 3 ) !== numberOfTriangles ) {

			console.error( 'THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.' );

		}

		// build final geometry

		const newGeometry = geometry.clone();
		newGeometry.setIndex( newIndices );
		newGeometry.clearGroups();

		return newGeometry;

	} else {

		console.error( 'THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:', drawMode );
		return geometry;

	}

}

return GLTFLoader;
})();
return { GLTFLoader: GL, SkeletonUtils: SU };
};
/* ===== vendored: meshoptimizer's MeshoptDecoder (MIT), from three 0.162.0 examples/jsm/libs, unchanged but for the export line ===== */
// This file is part of meshoptimizer library and is distributed under the terms of MIT License.
// Copyright (C) 2016-2022, by Arseny Kapoulkine (arseny.kapoulkine@gmail.com)
var MeshoptDecoder = (function() {
	"use strict";

	// Built with clang version 14.0.4
	// Built from meshoptimizer 0.18
	var wasm_base = "b9H79Tebbbe8Fv9Gbb9Gvuuuuueu9Giuuub9Geueu9Giuuueuikqbeeedddillviebeoweuec:q;iekr;leDo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9KW9J9V9KW9wWVtW949c919M9MWVbeY9TW79O9V9Wt9F9KW9J9V9KW69U9KW949c919M9MWVbdE9TW79O9V9Wt9F9KW9J9V9KW69U9KW949tWG91W9U9JWbiL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9p9JtblK9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9r919HtbvL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVT949Wbol79IV9Rbrq:P8Yqdbk;3sezu8Jjjjjbcj;eb9Rgv8Kjjjjbc9:hodnadcefal0mbcuhoaiRbbc:Ge9hmbavaialfgrad9Radz1jjjbhwcj;abad9UhoaicefhldnadTmbaoc;WFbGgocjdaocjd6EhDcbhqinaqae9pmeaDaeaq9RaqaDfae6Egkcsfgocl4cifcd4hxdndndndnaoc9WGgmTmbcbhPcehsawcjdfhzalhHinaraH9Rax6midnaraHaxfgl9RcK6mbczhoinawcj;cbfaogifgoc9WfhOdndndndndnaHaic9WfgAco4fRbbaAci4coG4ciGPlbedibkaO9cb83ibaOcwf9cb83ibxikaOalRblalRbbgAco4gCaCciSgCE86bbaocGfalclfaCfgORbbaAcl4ciGgCaCciSgCE86bbaocVfaOaCfgORbbaAcd4ciGgCaCciSgCE86bbaoc7faOaCfgORbbaAciGgAaAciSgAE86bbaoctfaOaAfgARbbalRbegOco4gCaCciSgCE86bbaoc91faAaCfgARbbaOcl4ciGgCaCciSgCE86bbaoc4faAaCfgARbbaOcd4ciGgCaCciSgCE86bbaoc93faAaCfgARbbaOciGgOaOciSgOE86bbaoc94faAaOfgARbbalRbdgOco4gCaCciSgCE86bbaoc95faAaCfgARbbaOcl4ciGgCaCciSgCE86bbaoc96faAaCfgARbbaOcd4ciGgCaCciSgCE86bbaoc97faAaCfgARbbaOciGgOaOciSgOE86bbaoc98faAaOfgORbbalRbiglco4gAaAciSgAE86bbaoc99faOaAfgORbbalcl4ciGgAaAciSgAE86bbaoc9:faOaAfgORbbalcd4ciGgAaAciSgAE86bbaocufaOaAfgoRbbalciGglalciSglE86bbaoalfhlxdkaOalRbwalRbbgAcl4gCaCcsSgCE86bbaocGfalcwfaCfgORbbaAcsGgAaAcsSgAE86bbaocVfaOaAfgORbbalRbegAcl4gCaCcsSgCE86bbaoc7faOaCfgORbbaAcsGgAaAcsSgAE86bbaoctfaOaAfgORbbalRbdgAcl4gCaCcsSgCE86bbaoc91faOaCfgORbbaAcsGgAaAcsSgAE86bbaoc4faOaAfgORbbalRbigAcl4gCaCcsSgCE86bbaoc93faOaCfgORbbaAcsGgAaAcsSgAE86bbaoc94faOaAfgORbbalRblgAcl4gCaCcsSgCE86bbaoc95faOaCfgORbbaAcsGgAaAcsSgAE86bbaoc96faOaAfgORbbalRbvgAcl4gCaCcsSgCE86bbaoc97faOaCfgORbbaAcsGgAaAcsSgAE86bbaoc98faOaAfgORbbalRbogAcl4gCaCcsSgCE86bbaoc99faOaCfgORbbaAcsGgAaAcsSgAE86bbaoc9:faOaAfgORbbalRbrglcl4gAaAcsSgAE86bbaocufaOaAfgoRbbalcsGglalcsSglE86bbaoalfhlxekaOal8Pbb83bbaOcwfalcwf8Pbb83bbalczfhlkdnaiam9pmbaiczfhoaral9RcL0mekkaiam6mialTmidnakTmbawaPfRbbhOcbhoazhiinaiawcj;cbfaofRbbgAce4cbaAceG9R7aOfgO86bbaiadfhiaocefgoak9hmbkkazcefhzaPcefgPad6hsalhHaPad9hmexvkkcbhlasceGmdxikalaxad2fhCdnakTmbcbhHcehsawcjdfhminaral9Rax6mialTmdalaxfhlawaHfRbbhOcbhoamhiinaiawcj;cbfaofRbbgAce4cbaAceG9R7aOfgO86bbaiadfhiaocefgoak9hmbkamcefhmaHcefgHad6hsaHad9hmbkaChlxikcbhocehsinaral9Rax6mdalTmealaxfhlaocefgoad6hsadao9hmbkaChlxdkcbhlasceGTmekc9:hoxikabaqad2fawcjdfakad2z1jjjb8Aawawcjdfakcufad2fadz1jjjb8Aakaqfhqalmbkc9:hoxekcbc99aral9Radcaadca0ESEhokavcj;ebf8Kjjjjbaok;yzeHu8Jjjjjbc;ae9Rgv8Kjjjjbc9:hodnaeci9UgrcHfal0mbcuhoaiRbbgwc;WeGc;Ge9hmbawcsGgDce0mbavc;abfcFecjez:jjjjb8AavcUf9cu83ibavc8Wf9cu83ibavcyf9cu83ibavcaf9cu83ibavcKf9cu83ibavczf9cu83ibav9cu83iwav9cu83ibaialfc9WfhqaicefgwarfhodnaeTmbcmcsaDceSEhkcbhxcbhmcbhDcbhicbhlindnaoaq9nmbc9:hoxikdndnawRbbgrc;Ve0mbavc;abfalarcl4cu7fcsGcitfgPydlhsaPydbhzdnarcsGgPak9pmbavaiarcu7fcsGcdtfydbaxaPEhraPThPdndnadcd9hmbabaDcetfgHaz87ebaHcdfas87ebaHclfar87ebxekabaDcdtfgHazBdbaHclfasBdbaHcwfarBdbkaxaPfhxavc;abfalcitfgHarBdbaHasBdlavaicdtfarBdbavc;abfalcefcsGglcitfgHazBdbaHarBdlaiaPfhialcefhlxdkdndnaPcsSmbamaPfaPc987fcefhmxekaocefhrao8SbbgPcFeGhHdndnaPcu9mmbarhoxekaocvfhoaHcFbGhHcrhPdninar8SbbgOcFbGaPtaHVhHaOcu9kmearcefhraPcrfgPc8J9hmbxdkkarcefhokaHce4cbaHceG9R7amfhmkdndnadcd9hmbabaDcetfgraz87ebarcdfas87ebarclfam87ebxekabaDcdtfgrazBdbarclfasBdbarcwfamBdbkavc;abfalcitfgramBdbarasBdlavaicdtfamBdbavc;abfalcefcsGglcitfgrazBdbaramBdlaicefhialcefhlxekdnarcpe0mbaxcefgOavaiaqarcsGfRbbgPcl49RcsGcdtfydbaPcz6gHEhravaiaP9RcsGcdtfydbaOaHfgsaPcsGgOEhPaOThOdndnadcd9hmbabaDcetfgzax87ebazcdfar87ebazclfaP87ebxekabaDcdtfgzaxBdbazclfarBdbazcwfaPBdbkavaicdtfaxBdbavc;abfalcitfgzarBdbazaxBdlavaicefgicsGcdtfarBdbavc;abfalcefcsGcitfgzaPBdbazarBdlavaiaHfcsGgicdtfaPBdbavc;abfalcdfcsGglcitfgraxBdbaraPBdlalcefhlaiaOfhiasaOfhxxekaxcbaoRbbgzEgAarc;:eSgrfhsazcsGhCazcl4hXdndnazcs0mbascefhOxekashOavaiaX9RcsGcdtfydbhskdndnaCmbaOcefhxxekaOhxavaiaz9RcsGcdtfydbhOkdndnarTmbaocefhrxekaocdfhrao8SbegHcFeGhPdnaHcu9kmbaocofhAaPcFbGhPcrhodninar8SbbgHcFbGaotaPVhPaHcu9kmearcefhraocrfgoc8J9hmbkaAhrxekarcefhrkaPce4cbaPceG9R7amfgmhAkdndnaXcsSmbarhPxekarcefhPar8SbbgocFeGhHdnaocu9kmbarcvfhsaHcFbGhHcrhodninaP8SbbgrcFbGaotaHVhHarcu9kmeaPcefhPaocrfgoc8J9hmbkashPxekaPcefhPkaHce4cbaHceG9R7amfgmhskdndnaCcsSmbaPhoxekaPcefhoaP8SbbgrcFeGhHdnarcu9kmbaPcvfhOaHcFbGhHcrhrdninao8SbbgPcFbGartaHVhHaPcu9kmeaocefhoarcrfgrc8J9hmbkaOhoxekaocefhokaHce4cbaHceG9R7amfgmhOkdndnadcd9hmbabaDcetfgraA87ebarcdfas87ebarclfaO87ebxekabaDcdtfgraABdbarclfasBdbarcwfaOBdbkavc;abfalcitfgrasBdbaraABdlavaicdtfaABdbavc;abfalcefcsGcitfgraOBdbarasBdlavaicefgicsGcdtfasBdbavc;abfalcdfcsGcitfgraABdbaraOBdlavaiazcz6aXcsSVfgicsGcdtfaOBdbaiaCTaCcsSVfhialcifhlkawcefhwalcsGhlaicsGhiaDcifgDae6mbkkcbc99aoaqSEhokavc;aef8Kjjjjbaok:llevu8Jjjjjbcz9Rhvc9:hodnaecvfal0mbcuhoaiRbbc;:eGc;qe9hmbav9cb83iwaicefhraialfc98fhwdnaeTmbdnadcdSmbcbhDindnaraw6mbc9:skarcefhoar8SbbglcFeGhidndnalcu9mmbaohrxekarcvfhraicFbGhicrhldninao8SbbgdcFbGaltaiVhiadcu9kmeaocefhoalcrfglc8J9hmbxdkkaocefhrkabaDcdtfaicd4cbaice4ceG9R7avcwfaiceGcdtVgoydbfglBdbaoalBdbaDcefgDae9hmbxdkkcbhDindnaraw6mbc9:skarcefhoar8SbbglcFeGhidndnalcu9mmbaohrxekarcvfhraicFbGhicrhldninao8SbbgdcFbGaltaiVhiadcu9kmeaocefhoalcrfglc8J9hmbxdkkaocefhrkabaDcetfaicd4cbaice4ceG9R7avcwfaiceGcdtVgoydbfgl87ebaoalBdbaDcefgDae9hmbkkcbc99arawSEhokaok:Lvoeue99dud99eud99dndnadcl9hmbaeTmeindndnabcdfgd8Sbb:Yab8Sbbgi:Ygl:l:tabcefgv8Sbbgo:Ygr:l:tgwJbb;:9cawawNJbbbbawawJbbbb9GgDEgq:mgkaqaicb9iEalMgwawNakaqaocb9iEarMgqaqNMM:r:vglNJbbbZJbbb:;aDEMgr:lJbbb9p9DTmbar:Ohixekcjjjj94hikadai86bbdndnaqalNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkavad86bbdndnawalNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohdxekcjjjj94hdkabad86bbabclfhbaecufgembxdkkaeTmbindndnabclfgd8Ueb:Yab8Uebgi:Ygl:l:tabcdfgv8Uebgo:Ygr:l:tgwJb;:FSawawNJbbbbawawJbbbb9GgDEgq:mgkaqaicb9iEalMgwawNakaqaocb9iEarMgqaqNMM:r:vglNJbbbZJbbb:;aDEMgr:lJbbb9p9DTmbar:Ohixekcjjjj94hikadai87ebdndnaqalNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkavad87ebdndnawalNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohdxekcjjjj94hdkabad87ebabcwfhbaecufgembkkk;siliui99iue99dnaeTmbcbhiabhlindndnJ;Zl81Zalcof8UebgvciV:Y:vgoal8Ueb:YNgrJb;:FSNJbbbZJbbb:;arJbbbb9GEMgw:lJbbb9p9DTmbaw:OhDxekcjjjj94hDkalclf8Uebhqalcdf8UebhkabavcefciGaiVcetfaD87ebdndnaoak:YNgwJb;:FSNJbbbZJbbb:;awJbbbb9GEMgx:lJbbb9p9DTmbax:Ohkxekcjjjj94hkkabavcdfciGaiVcetfak87ebdndnaoaq:YNgoJb;:FSNJbbbZJbbb:;aoJbbbb9GEMgx:lJbbb9p9DTmbax:Ohqxekcjjjj94hqkabavcufciGaiVcetfaq87ebdndnJbbjZararN:tawawN:taoaoN:tgrJbbbbarJbbbb9GE:rJb;:FSNJbbbZMgr:lJbbb9p9DTmbar:Ohqxekcjjjj94hqkabavciGaiVcetfaq87ebalcwfhlaiclfhiaecufgembkkk9mbdnadcd4ae2geTmbinababydbgdcwtcw91:Yadce91cjjj;8ifcjjj98G::NUdbabclfhbaecufgembkkk9teiucbcbydj1jjbgeabcifc98GfgbBdj1jjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaik;LeeeudndnaeabVciGTmbabhixekdndnadcz9pmbabhixekabhiinaiaeydbBdbaiclfaeclfydbBdbaicwfaecwfydbBdbaicxfaecxfydbBdbaiczfhiaeczfheadc9Wfgdcs0mbkkadcl6mbinaiaeydbBdbaeclfheaiclfhiadc98fgdci0mbkkdnadTmbinaiaeRbb86bbaicefhiaecefheadcufgdmbkkabk;aeedudndnabciGTmbabhixekaecFeGc:b:c:ew2hldndnadcz9pmbabhixekabhiinaialBdbaicxfalBdbaicwfalBdbaiclfalBdbaiczfhiadc9Wfgdcs0mbkkadcl6mbinaialBdbaiclfhiadc98fgdci0mbkkdnadTmbinaiae86bbaicefhiadcufgdmbkkabkkkebcjwklz9Kbb";
	var wasm_simd = "b9H79TebbbeKl9Gbb9Gvuuuuueu9Giuuub9Geueuikqbbebeedddilve9Weeeviebeoweuec:q;Aekr;leDo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9KW9J9V9KW9wWVtW949c919M9MWVbdY9TW79O9V9Wt9F9KW9J9V9KW69U9KW949c919M9MWVblE9TW79O9V9Wt9F9KW9J9V9KW69U9KW949tWG91W9U9JWbvL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9p9JtboK9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9r919HtbrL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVT949Wbwl79IV9RbDq;t9tqlbzik9:evu8Jjjjjbcz9Rhbcbheincbhdcbhiinabcwfadfaicjuaead4ceGglE86bbaialfhiadcefgdcw9hmbkaec:q:yjjbfai86bbaecitc:q1jjbfab8Piw83ibaecefgecjd9hmbkk;h8JlHud97euo978Jjjjjbcj;kb9Rgv8Kjjjjbc9:hodnadcefal0mbcuhoaiRbbc:Ge9hmbavaialfgrad9Rad;8qbbcj;abad9UhoaicefhldnadTmbaoc;WFbGgocjdaocjd6EhwcbhDinaDae9pmeawaeaD9RaDawfae6Egqcsfgoc9WGgkci2hxakcethmaocl4cifcd4hPabaDad2fhscbhzdnincehHalhOcbhAdninaraO9RaP6miavcj;cbfaAak2fhCaOaPfhlcbhidnakc;ab6mbaral9Rc;Gb6mbcbhoinaCaofhidndndndndnaOaoco4fRbbgXciGPlbedibkaipxbbbbbbbbbbbbbbbbpklbxikaialpbblalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklbalclfaYpQbfaKc:q:yjjbfRbbfhlxdkaialpbbwalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklbalcwfaYpQbfaKc:q:yjjbfRbbfhlxekaialpbbbpklbalczfhlkdndndndndnaXcd4ciGPlbedibkaipxbbbbbbbbbbbbbbbbpklzxikaialpbblalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklzalclfaYpQbfaKc:q:yjjbfRbbfhlxdkaialpbbwalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklzalcwfaYpQbfaKc:q:yjjbfRbbfhlxekaialpbbbpklzalczfhlkdndndndndnaXcl4ciGPlbedibkaipxbbbbbbbbbbbbbbbbpklaxikaialpbblalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklaalclfaYpQbfaKc:q:yjjbfRbbfhlxdkaialpbbwalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklaalcwfaYpQbfaKc:q:yjjbfRbbfhlxekaialpbbbpklaalczfhlkdndndndndnaXco4Plbedibkaipxbbbbbbbbbbbbbbbbpkl8WxikaialpbblalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgXcitc:q1jjbfpbibaXc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgXcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spkl8WalclfaYpQbfaXc:q:yjjbfRbbfhlxdkaialpbbwalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgXcitc:q1jjbfpbibaXc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgXcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spkl8WalcwfaYpQbfaXc:q:yjjbfRbbfhlxekaialpbbbpkl8Walczfhlkaoc;abfhiaocjefak0meaihoaral9Rc;Fb0mbkkdndnaiak9pmbaici4hoinaral9RcK6mdaCaifhXdndndndndnaOaico4fRbbaocoG4ciGPlbedibkaXpxbbbbbbbbbbbbbbbbpklbxikaXalpbblalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklbalclfaYpQbfaKc:q:yjjbfRbbfhlxdkaXalpbbwalpbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklbalcwfaYpQbfaKc:q:yjjbfRbbfhlxekaXalpbbbpklbalczfhlkaocdfhoaiczfgiak6mbkkalTmbaAci6hHalhOaAcefgohAaoclSmdxekkcbhlaHceGmdkdnakTmbavcjdfazfhiavazfpbdbhYcbhXinaiavcj;cbfaXfgopblbgLcep9TaLpxeeeeeeeeeeeeeeeegQp9op9Hp9rgLaoakfpblbg8Acep9Ta8AaQp9op9Hp9rg8ApmbzeHdOiAlCvXoQrLgEaoamfpblbg3cep9Ta3aQp9op9Hp9rg3aoaxfpblbg5cep9Ta5aQp9op9Hp9rg5pmbzeHdOiAlCvXoQrLg8EpmbezHdiOAlvCXorQLgQaQpmbedibedibedibediaYp9UgYp9AdbbaiadfgoaYaQaQpmlvorlvorlvorlvorp9UgYp9AdbbaoadfgoaYaQaQpmwDqkwDqkwDqkwDqkp9UgYp9AdbbaoadfgoaYaQaQpmxmPsxmPsxmPsxmPsp9UgYp9AdbbaoadfgoaYaEa8EpmwDKYqk8AExm35Ps8E8FgQaQpmbedibedibedibedip9UgYp9AdbbaoadfgoaYaQaQpmlvorlvorlvorlvorp9UgYp9AdbbaoadfgoaYaQaQpmwDqkwDqkwDqkwDqkp9UgYp9AdbbaoadfgoaYaQaQpmxmPsxmPsxmPsxmPsp9UgYp9AdbbaoadfgoaYaLa8ApmwKDYq8AkEx3m5P8Es8FgLa3a5pmwKDYq8AkEx3m5P8Es8Fg8ApmbezHdiOAlvCXorQLgQaQpmbedibedibedibedip9UgYp9AdbbaoadfgoaYaQaQpmlvorlvorlvorlvorp9UgYp9AdbbaoadfgoaYaQaQpmwDqkwDqkwDqkwDqkp9UgYp9AdbbaoadfgoaYaQaQpmxmPsxmPsxmPsxmPsp9UgYp9AdbbaoadfgoaYaLa8ApmwDKYqk8AExm35Ps8E8FgQaQpmbedibedibedibedip9UgYp9AdbbaoadfgoaYaQaQpmlvorlvorlvorlvorp9UgYp9AdbbaoadfgoaYaQaQpmwDqkwDqkwDqkwDqkp9UgYp9AdbbaoadfgoaYaQaQpmxmPsxmPsxmPsxmPsp9UgYp9AdbbaoadfhiaXczfgXak6mbkkazclfgzad6mbkasavcjdfaqad2;8qbbavavcjdfaqcufad2fad;8qbbaqaDfhDc9:hoalmexikkc9:hoxekcbc99aral9Radcaadca0ESEhokavcj;kbf8Kjjjjbaokwbz:bjjjbk;uzeHu8Jjjjjbc;ae9Rgv8Kjjjjbc9:hodnaeci9UgrcHfal0mbcuhoaiRbbgwc;WeGc;Ge9hmbawcsGgDce0mbavc;abfcFecje;8kbavcUf9cu83ibavc8Wf9cu83ibavcyf9cu83ibavcaf9cu83ibavcKf9cu83ibavczf9cu83ibav9cu83iwav9cu83ibaialfc9WfhqaicefgwarfhodnaeTmbcmcsaDceSEhkcbhxcbhmcbhDcbhicbhlindnaoaq9nmbc9:hoxikdndnawRbbgrc;Ve0mbavc;abfalarcl4cu7fcsGcitfgPydlhsaPydbhzdnarcsGgPak9pmbavaiarcu7fcsGcdtfydbaxaPEhraPThPdndnadcd9hmbabaDcetfgHaz87ebaHcdfas87ebaHclfar87ebxekabaDcdtfgHazBdbaHclfasBdbaHcwfarBdbkaxaPfhxavc;abfalcitfgHarBdbaHasBdlavaicdtfarBdbavc;abfalcefcsGglcitfgHazBdbaHarBdlaiaPfhialcefhlxdkdndnaPcsSmbamaPfaPc987fcefhmxekaocefhrao8SbbgPcFeGhHdndnaPcu9mmbarhoxekaocvfhoaHcFbGhHcrhPdninar8SbbgOcFbGaPtaHVhHaOcu9kmearcefhraPcrfgPc8J9hmbxdkkarcefhokaHce4cbaHceG9R7amfhmkdndnadcd9hmbabaDcetfgraz87ebarcdfas87ebarclfam87ebxekabaDcdtfgrazBdbarclfasBdbarcwfamBdbkavc;abfalcitfgramBdbarasBdlavaicdtfamBdbavc;abfalcefcsGglcitfgrazBdbaramBdlaicefhialcefhlxekdnarcpe0mbaxcefgOavaiaqarcsGfRbbgPcl49RcsGcdtfydbaPcz6gHEhravaiaP9RcsGcdtfydbaOaHfgsaPcsGgOEhPaOThOdndnadcd9hmbabaDcetfgzax87ebazcdfar87ebazclfaP87ebxekabaDcdtfgzaxBdbazclfarBdbazcwfaPBdbkavaicdtfaxBdbavc;abfalcitfgzarBdbazaxBdlavaicefgicsGcdtfarBdbavc;abfalcefcsGcitfgzaPBdbazarBdlavaiaHfcsGgicdtfaPBdbavc;abfalcdfcsGglcitfgraxBdbaraPBdlalcefhlaiaOfhiasaOfhxxekaxcbaoRbbgzEgAarc;:eSgrfhsazcsGhCazcl4hXdndnazcs0mbascefhOxekashOavaiaX9RcsGcdtfydbhskdndnaCmbaOcefhxxekaOhxavaiaz9RcsGcdtfydbhOkdndnarTmbaocefhrxekaocdfhrao8SbegHcFeGhPdnaHcu9kmbaocofhAaPcFbGhPcrhodninar8SbbgHcFbGaotaPVhPaHcu9kmearcefhraocrfgoc8J9hmbkaAhrxekarcefhrkaPce4cbaPceG9R7amfgmhAkdndnaXcsSmbarhPxekarcefhPar8SbbgocFeGhHdnaocu9kmbarcvfhsaHcFbGhHcrhodninaP8SbbgrcFbGaotaHVhHarcu9kmeaPcefhPaocrfgoc8J9hmbkashPxekaPcefhPkaHce4cbaHceG9R7amfgmhskdndnaCcsSmbaPhoxekaPcefhoaP8SbbgrcFeGhHdnarcu9kmbaPcvfhOaHcFbGhHcrhrdninao8SbbgPcFbGartaHVhHaPcu9kmeaocefhoarcrfgrc8J9hmbkaOhoxekaocefhokaHce4cbaHceG9R7amfgmhOkdndnadcd9hmbabaDcetfgraA87ebarcdfas87ebarclfaO87ebxekabaDcdtfgraABdbarclfasBdbarcwfaOBdbkavc;abfalcitfgrasBdbaraABdlavaicdtfaABdbavc;abfalcefcsGcitfgraOBdbarasBdlavaicefgicsGcdtfasBdbavc;abfalcdfcsGcitfgraABdbaraOBdlavaiazcz6aXcsSVfgicsGcdtfaOBdbaiaCTaCcsSVfhialcifhlkawcefhwalcsGhlaicsGhiaDcifgDae6mbkkcbc99aoaqSEhokavc;aef8Kjjjjbaok:llevu8Jjjjjbcz9Rhvc9:hodnaecvfal0mbcuhoaiRbbc;:eGc;qe9hmbav9cb83iwaicefhraialfc98fhwdnaeTmbdnadcdSmbcbhDindnaraw6mbc9:skarcefhoar8SbbglcFeGhidndnalcu9mmbaohrxekarcvfhraicFbGhicrhldninao8SbbgdcFbGaltaiVhiadcu9kmeaocefhoalcrfglc8J9hmbxdkkaocefhrkabaDcdtfaicd4cbaice4ceG9R7avcwfaiceGcdtVgoydbfglBdbaoalBdbaDcefgDae9hmbxdkkcbhDindnaraw6mbc9:skarcefhoar8SbbglcFeGhidndnalcu9mmbaohrxekarcvfhraicFbGhicrhldninao8SbbgdcFbGaltaiVhiadcu9kmeaocefhoalcrfglc8J9hmbxdkkaocefhrkabaDcetfaicd4cbaice4ceG9R7avcwfaiceGcdtVgoydbfgl87ebaoalBdbaDcefgDae9hmbkkcbc99arawSEhokaok:EPliuo97eue978Jjjjjbca9Rhidndnadcl9hmbdnaec98GglTmbcbhvabhdinadadpbbbgocKp:RecKp:Sep;6egraocwp:RecKp:Sep;6earp;Geaoczp:RecKp:Sep;6egwp;Gep;Kep;LegDpxbbbbbbbbbbbbbbbbp:2egqarpxbbbjbbbjbbbjbbbjgkp9op9rp;Kegrpxbb;:9cbb;:9cbb;:9cbb;:9cararp;MeaDaDp;Meawaqawakp9op9rp;Kegrarp;Mep;Kep;Kep;Jep;Negwp;Mepxbbn0bbn0bbn0bbn0gqp;KepxFbbbFbbbFbbbFbbbp9oaopxbbbFbbbFbbbFbbbFp9op9qarawp;Meaqp;Kecwp:RepxbFbbbFbbbFbbbFbbp9op9qaDawp;Meaqp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qpkbbadczfhdavclfgval6mbkkalae9pmeaiaeciGgvcdtgdVcbczad9R;8kbaiabalcdtfglad;8qbbdnavTmbaiaipblbgocKp:RecKp:Sep;6egraocwp:RecKp:Sep;6earp;Geaoczp:RecKp:Sep;6egwp;Gep;Kep;LegDpxbbbbbbbbbbbbbbbbp:2egqarpxbbbjbbbjbbbjbbbjgkp9op9rp;Kegrpxbb;:9cbb;:9cbb;:9cbb;:9cararp;MeaDaDp;Meawaqawakp9op9rp;Kegrarp;Mep;Kep;Kep;Jep;Negwp;Mepxbbn0bbn0bbn0bbn0gqp;KepxFbbbFbbbFbbbFbbbp9oaopxbbbFbbbFbbbFbbbFp9op9qarawp;Meaqp;Kecwp:RepxbFbbbFbbbFbbbFbbp9op9qaDawp;Meaqp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qpklbkalaiad;8qbbskdnaec98GgxTmbcbhvabhdinadczfglalpbbbgopxbbbbbbFFbbbbbbFFgkp9oadpbbbgDaopmlvorxmPsCXQL358E8FpxFubbFubbFubbFubbp9op;6eaDaopmbediwDqkzHOAKY8AEgoczp:Sep;6egrp;Geaoczp:Reczp:Sep;6egwp;Gep;Kep;Legopxb;:FSb;:FSb;:FSb;:FSawaopxbbbbbbbbbbbbbbbbp:2egqawpxbbbjbbbjbbbjbbbjgmp9op9rp;Kegwawp;Meaoaop;Mearaqaramp9op9rp;Kegoaop;Mep;Kep;Kep;Jep;Negrp;Mepxbbn0bbn0bbn0bbn0gqp;Keczp:Reawarp;Meaqp;KepxFFbbFFbbFFbbFFbbp9op9qgwaoarp;Meaqp;KepxFFbbFFbbFFbbFFbbp9ogopmwDKYqk8AExm35Ps8E8Fp9qpkbbadaDakp9oawaopmbezHdiOAlvCXorQLp9qpkbbadcafhdavclfgvax6mbkkaxae9pmbaiaeciGgvcitgdfcbcaad9R;8kbaiabaxcitfglad;8qbbdnavTmbaiaipblzgopxbbbbbbFFbbbbbbFFgkp9oaipblbgDaopmlvorxmPsCXQL358E8FpxFubbFubbFubbFubbp9op;6eaDaopmbediwDqkzHOAKY8AEgoczp:Sep;6egrp;Geaoczp:Reczp:Sep;6egwp;Gep;Kep;Legopxb;:FSb;:FSb;:FSb;:FSawaopxbbbbbbbbbbbbbbbbp:2egqawpxbbbjbbbjbbbjbbbjgmp9op9rp;Kegwawp;Meaoaop;Mearaqaramp9op9rp;Kegoaop;Mep;Kep;Kep;Jep;Negrp;Mepxbbn0bbn0bbn0bbn0gqp;Keczp:Reawarp;Meaqp;KepxFFbbFFbbFFbbFFbbp9op9qgwaoarp;Meaqp;KepxFFbbFFbbFFbbFFbbp9ogopmwDKYqk8AExm35Ps8E8Fp9qpklzaiaDakp9oawaopmbezHdiOAlvCXorQLp9qpklbkalaiad;8qbbkk;4wllue97euv978Jjjjjbc8W9Rhidnaec98GglTmbcbhvabhoinaiaopbbbgraoczfgwpbbbgDpmlvorxmPsCXQL358E8Fgqczp:Segkclp:RepklbaopxbbjZbbjZbbjZbbjZpx;Zl81Z;Zl81Z;Zl81Z;Zl81Zakpxibbbibbbibbbibbbp9qp;6ep;NegkaraDpmbediwDqkzHOAKY8AEgrczp:Reczp:Sep;6ep;MegDaDp;Meakarczp:Sep;6ep;Megxaxp;Meakaqczp:Reczp:Sep;6ep;Megqaqp;Mep;Kep;Kep;Lepxbbbbbbbbbbbbbbbbp:4ep;Jepxb;:FSb;:FSb;:FSb;:FSgkp;Mepxbbn0bbn0bbn0bbn0grp;KepxFFbbFFbbFFbbFFbbgmp9oaxakp;Mearp;Keczp:Rep9qgxaqakp;Mearp;Keczp:ReaDakp;Mearp;Keamp9op9qgkpmbezHdiOAlvCXorQLgrp5baipblbpEb:T:j83ibaocwfarp5eaipblbpEe:T:j83ibawaxakpmwDKYqk8AExm35Ps8E8Fgkp5baipblbpEd:T:j83ibaocKfakp5eaipblbpEi:T:j83ibaocafhoavclfgval6mbkkdnalae9pmbaiaeciGgvcitgofcbcaao9R;8kbaiabalcitfgwao;8qbbdnavTmbaiaipblbgraipblzgDpmlvorxmPsCXQL358E8Fgqczp:Segkclp:RepklaaipxbbjZbbjZbbjZbbjZpx;Zl81Z;Zl81Z;Zl81Z;Zl81Zakpxibbbibbbibbbibbbp9qp;6ep;NegkaraDpmbediwDqkzHOAKY8AEgrczp:Reczp:Sep;6ep;MegDaDp;Meakarczp:Sep;6ep;Megxaxp;Meakaqczp:Reczp:Sep;6ep;Megqaqp;Mep;Kep;Kep;Lepxbbbbbbbbbbbbbbbbp:4ep;Jepxb;:FSb;:FSb;:FSb;:FSgkp;Mepxbbn0bbn0bbn0bbn0grp;KepxFFbbFFbbFFbbFFbbgmp9oaxakp;Mearp;Keczp:Rep9qgxaqakp;Mearp;Keczp:ReaDakp;Mearp;Keamp9op9qgkpmbezHdiOAlvCXorQLgrp5baipblapEb:T:j83ibaiarp5eaipblapEe:T:j83iwaiaxakpmwDKYqk8AExm35Ps8E8Fgkp5baipblapEd:T:j83izaiakp5eaipblapEi:T:j83iKkawaiao;8qbbkk:Pddiue978Jjjjjbc;ab9Rhidnadcd4ae2glc98GgvTmbcbhdabheinaeaepbbbgocwp:Recwp:Sep;6eaocep:SepxbbjZbbjZbbjZbbjZp:UepxbbjFbbjFbbjFbbjFp9op;Mepkbbaeczfheadclfgdav6mbkkdnaval9pmbaialciGgdcdtgeVcbc;abae9R;8kbaiabavcdtfgvae;8qbbdnadTmbaiaipblbgocwp:Recwp:Sep;6eaocep:SepxbbjZbbjZbbjZbbjZp:UepxbbjFbbjFbbjFbbjFp9op;Mepklbkavaiae;8qbbkk9teiucbcbydj1jjbgeabcifc98GfgbBdj1jjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaikkkebcjwklz9Tbb";

	var detector = new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,3,2,0,0,5,3,1,0,1,12,1,0,10,22,2,12,0,65,0,65,0,65,0,252,10,0,0,11,7,0,65,0,253,15,26,11]);
	var wasmpack = new Uint8Array([32,0,65,2,1,106,34,33,3,128,11,4,13,64,6,253,10,7,15,116,127,5,8,12,40,16,19,54,20,9,27,255,113,17,42,67,24,23,146,148,18,14,22,45,70,69,56,114,101,21,25,63,75,136,108,28,118,29,73,115]);

	if (typeof WebAssembly !== 'object') {
		return {
			supported: false,
		};
	}

	var wasm = WebAssembly.validate(detector) ? wasm_simd : wasm_base;

	var instance;

	var ready =
		WebAssembly.instantiate(unpack(wasm), {})
		.then(function(result) {
			instance = result.instance;
			instance.exports.__wasm_call_ctors();
		});

	function unpack(data) {
		var result = new Uint8Array(data.length);
		for (var i = 0; i < data.length; ++i) {
			var ch = data.charCodeAt(i);
			result[i] = ch > 96 ? ch - 97 : ch > 64 ? ch - 39 : ch + 4;
		}
		var write = 0;
		for (var i = 0; i < data.length; ++i) {
			result[write++] = (result[i] < 60) ? wasmpack[result[i]] : (result[i] - 60) * 64 + result[++i];
		}
		return result.buffer.slice(0, write);
	}

	function decode(fun, target, count, size, source, filter) {
		var sbrk = instance.exports.sbrk;
		var count4 = (count + 3) & ~3;
		var tp = sbrk(count4 * size);
		var sp = sbrk(source.length);
		var heap = new Uint8Array(instance.exports.memory.buffer);
		heap.set(source, sp);
		var res = fun(tp, count, size, sp, source.length);
		if (res == 0 && filter) {
			filter(tp, count4, size);
		}
		target.set(heap.subarray(tp, tp + count * size));
		sbrk(tp - sbrk(0));
		if (res != 0) {
			throw new Error("Malformed buffer data: " + res);
		}
	}

	var filters = {
		NONE: "",
		OCTAHEDRAL: "meshopt_decodeFilterOct",
		QUATERNION: "meshopt_decodeFilterQuat",
		EXPONENTIAL: "meshopt_decodeFilterExp",
	};

	var decoders = {
		ATTRIBUTES: "meshopt_decodeVertexBuffer",
		TRIANGLES: "meshopt_decodeIndexBuffer",
		INDICES: "meshopt_decodeIndexSequence",
	};

	var workers = [];
	var requestId = 0;

	function createWorker(url) {
		var worker = {
			object: new Worker(url),
			pending: 0,
			requests: {}
		};

		worker.object.onmessage = function(event) {
			var data = event.data;

			worker.pending -= data.count;
			worker.requests[data.id][data.action](data.value);

			delete worker.requests[data.id];
		};

		return worker;
	}

	function initWorkers(count) {
		var source =
			"var instance; var ready = WebAssembly.instantiate(new Uint8Array([" + new Uint8Array(unpack(wasm)) + "]), {})" +
			".then(function(result) { instance = result.instance; instance.exports.__wasm_call_ctors(); });" +
			"self.onmessage = workerProcess;" +
			decode.toString() + workerProcess.toString();

		var blob = new Blob([source], {type: 'text/javascript'});
		var url = URL.createObjectURL(blob);

		for (var i = 0; i < count; ++i) {
			workers[i] = createWorker(url);
		}

		URL.revokeObjectURL(url);
	}

	function decodeWorker(count, size, source, mode, filter) {
		var worker = workers[0];

		for (var i = 1; i < workers.length; ++i) {
			if (workers[i].pending < worker.pending) {
				worker = workers[i];
			}
		}

		return new Promise(function (resolve, reject) {
			var data = new Uint8Array(source);
			var id = requestId++;

			worker.pending += count;
			worker.requests[id] = { resolve: resolve, reject: reject };
			worker.object.postMessage({ id: id, count: count, size: size, source: data, mode: mode, filter: filter }, [ data.buffer ]);
		});
	}

	function workerProcess(event) {
		ready.then(function() {
			var data = event.data;
			try {
				var target = new Uint8Array(data.count * data.size);
				decode(instance.exports[data.mode], target, data.count, data.size, data.source, instance.exports[data.filter]);
				self.postMessage({ id: data.id, count: data.count, action: "resolve", value: target }, [ target.buffer ]);
			} catch (error) {
				self.postMessage({ id: data.id, count: data.count, action: "reject", value: error });
			}
		});
	}

	return {
		ready: ready,
		supported: true,
		useWorkers: function(count) {
			initWorkers(count);
		},
		decodeVertexBuffer: function(target, count, size, source, filter) {
			decode(instance.exports.meshopt_decodeVertexBuffer, target, count, size, source, instance.exports[filters[filter]]);
		},
		decodeIndexBuffer: function(target, count, size, source) {
			decode(instance.exports.meshopt_decodeIndexBuffer, target, count, size, source);
		},
		decodeIndexSequence: function(target, count, size, source) {
			decode(instance.exports.meshopt_decodeIndexSequence, target, count, size, source);
		},
		decodeGltfBuffer: function(target, count, size, source, mode, filter) {
			decode(instance.exports[decoders[mode]], target, count, size, source, instance.exports[filters[filter]]);
		},
		decodeGltfBufferAsync: function(count, size, source, mode, filter) {
			if (workers.length > 0) {
				return decodeWorker(count, size, source, decoders[mode], filters[filter]);
			}

			return ready.then(function() {
				var target = new Uint8Array(count * size);
				decode(instance.exports[decoders[mode]], target, count, size, source, instance.exports[filters[filter]]);
				return target;
			});
		}
	};
})();
BT.MeshoptDecoder = MeshoptDecoder;
/* ===== BONNTOWN engine: stage, renderer lifecycle, adaptive quality, loop, input =====
   Lessons from Molly's Magical Wonderland are built in here:
   - the stage is a fixed full-viewport layer, so it can never collapse to zero height;
   - every size read has a window fallback, and resizes come from ResizeObserver,
     orientation changes and visualViewport;
   - only built-in Three.js materials are used (no custom shaders), and shader errors are logged;
   - WebGL context loss pauses the game and recovers;
   - one touch layer handles the stick and camera, and every overlay that is hidden is display:none,
     so nothing invisible can sit on top of a button. */

BT.QUALITY = {
  low: { pr: 1, shadows: false, shadowSize: 0, far: 260, fog: 0.0062, npc: 6, cars: 4 },
  medium: { pr: 1.5, shadows: true, shadowSize: 1024, far: 380, fog: 0.0042, npc: 10, cars: 7 },
  high: { pr: 2, shadows: true, shadowSize: 2048, far: 520, fog: 0.0032, npc: 14, cars: 9 }
};

BT.createStage = function (host) {
  const wrap = document.createElement('div');
  wrap.className = 'bt-root';
  wrap.setAttribute('role', 'application');
  wrap.setAttribute('aria-label', 'Bonntown game');
  const canvas = document.createElement('canvas');
  canvas.className = 'bt-canvas';
  const touch = document.createElement('div');
  touch.className = 'bt-touch';
  const hud = document.createElement('div');
  hud.className = 'bt-hud';
  wrap.append(canvas, touch, hud);
  (host || document.body).appendChild(wrap);
  return { wrap, canvas, touch, hud };
};

BT.Engine = function (stage, save) {
  const E = this;
  E.stage = stage;
  E.save = save;
  E.paused = false;
  E.running = false;
  E.lost = false;
  E.time = 0;
  E.frame = 0;
  E.fps = 60;
  E.listeners = [];
  E.disposables = new Set();
  E.updaters = [];

  const r = new THREE.WebGLRenderer({ canvas: stage.canvas, antialias: true, powerPreference: 'high-performance', alpha: false, preserveDrawingBuffer: false });
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.05;
  r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.debug.checkShaderErrors = true;
  r.debug.onShaderError = function (gl, program, vs, fs) {
    BT.logError('shader', new Error('program failed to compile: ' + (gl.getProgramInfoLog(program) || '').slice(0, 160)));
  };
  E.renderer = r;
  E.scene = new THREE.Scene();
  E.camera = new THREE.PerspectiveCamera(60, 1, 0.1, 600);

  /* ---- quality ---- */
  const qPref = save.settings.quality;
  E.qTier = qPref === 'auto' ? 'medium' : qPref;
  E.applyQuality = function () {
    const q = BT.QUALITY[E.qTier];
    E.q = q;
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, q.pr));
    r.shadowMap.enabled = q.shadows;
    E.camera.far = q.far;
    E.camera.updateProjectionMatrix();
    if (E.scene.fog) E.scene.fog.density = q.fog;
    BT.bus.emit('quality', q);
    E.resize();
  };

  /* ---- sizing (never zero) ---- */
  E.w = 1; E.h = 1;
  E.resize = function () {
    const rect = stage.wrap.getBoundingClientRect();
    let w = Math.round(rect.width), h = Math.round(rect.height);
    if (w < 50) w = window.innerWidth || 390;
    if (h < 50) h = window.innerHeight || 700;
    if (window.visualViewport && h > window.visualViewport.height + 2 && window.visualViewport.height > 200) h = Math.round(window.visualViewport.height);
    E.w = w; E.h = h;
    r.setSize(w, h, false);
    E.camera.aspect = w / h;
    // wider view in portrait so the world doesn't feel cramped
    E.camera.fov = w < h ? 70 : 58;
    E.camera.updateProjectionMatrix();
    stage.wrap.classList.toggle('bt-portrait', w < h);
    BT.bus.emit('resize', { w, h });
  };
  const ro = new ResizeObserver(() => E.resize());
  ro.observe(stage.wrap);
  E.on(window, 'resize', E.resize);
  E.on(window, 'orientationchange', () => setTimeout(E.resize, 120));
  if (window.visualViewport) E.on(window.visualViewport, 'resize', E.resize);
  E._ro = ro;

  /* ---- context loss and recovery ---- */
  E.on(stage.canvas, 'webglcontextlost', (e) => { e.preventDefault(); E.lost = true; BT.bus.emit('contextlost'); });
  E.on(stage.canvas, 'webglcontextrestored', () => { E.lost = false; E.applyQuality(); BT.bus.emit('contextrestored'); });

  /* ---- app backgrounding ---- */
  E.on(document, 'visibilitychange', () => {
    if (document.hidden) { BT.bus.emit('background'); E.setPaused(true, 'hidden'); }
    else { E.clock = performance.now(); E.lastNow = 0; BT.bus.emit('foreground'); }
  });
  E.on(window, 'pagehide', () => BT.bus.emit('background'));

  E.applyQuality();
};

BT.Engine.prototype.on = function (target, ev, fn, opts) {
  target.addEventListener(ev, fn, opts);
  this.listeners.push([target, ev, fn, opts]);
};

BT.Engine.prototype.track = function (obj) { this.disposables.add(obj); return obj; };

BT.Engine.prototype.setPaused = function (p, why) {
  if (this.paused === p) return;
  this.paused = p;
  BT.bus.emit('pause', { paused: p, why: why || '' });
};

BT.Engine.prototype.start = function () {
  const E = this;
  if (E.running) return;
  E.running = true;
  E.clock = performance.now();
  let acc = 0, n = 0;
  const tick = () => {
    if (!E.running) return;
    E.raf = requestAnimationFrame(tick);
    const now = performance.now(); // wall clock, not the frame timestamp, so game time always matches real time
    let dt = (now - E.clock) / 1000;
    E.clock = now;
    if (!(dt > 0)) dt = 1 / 60;
    E.realFps = E.realFps ? E.realFps * 0.95 + (1 / Math.max(dt, 0.001)) * 0.05 : 60;
    if (dt > 0.1) dt = 0.1; // after a stall, never jump the world forward
    // fps sampling for adaptive quality
    acc += dt; n++;
    if (acc >= 2) {
      E.fps = n / acc;
      if (E.save.settings.quality === 'auto' && !E.paused) E.adaptQuality(E.fps, acc);
      acc = 0; n = 0;
      BT.bus.emit('fps', E.fps);
    }
    if (E.lost) return;
    // slow frame? catch the world up in small steps so the game keeps real time
    const cap = window.BT_MAX_CATCHUP || 0.5; // tests on slow software rendering raise this
    const real = Math.min(cap, (now - (E.lastNow || now)) / 1000 || dt);
    E.lastNow = now;
    const steps = real > 0.06 ? Math.min(Math.ceil(cap / 0.05), Math.ceil(real / 0.05)) : 1;
    const sdt = (steps > 1 ? real / steps : dt);
    E.frame++;
    for (let k = 0; k < steps; k++) {
      const gdt = E.paused ? 0 : sdt;
      E.time += gdt;
      E.substep = k; E.substeps = steps;
      for (let i = 0; i < E.updaters.length; i++) {
        try { E.updaters[i](gdt, sdt); } catch (err) { BT.logError('update', err); }
      }
    }
    try { E.renderer.render(E.scene, E.camera); } catch (err) { BT.logError('render', err); }
  };
  E.raf = requestAnimationFrame(tick);
};

BT.Engine.prototype.stop = function () { this.running = false; cancelAnimationFrame(this.raf); };

/* Free everything: geometries, materials, textures, listeners, renderer. */
BT.Engine.prototype.dispose = function () {
  const E = this;
  E.stop();
  for (const [t, ev, fn, o] of E.listeners) t.removeEventListener(ev, fn, o);
  E.listeners = [];
  if (E._ro) E._ro.disconnect();
  const seen = new Set();
  const free = (m) => {
    if (!m || seen.has(m)) return; seen.add(m);
    for (const k in m) { const v = m[k]; if (v && v.isTexture) v.dispose(); }
    m.dispose && m.dispose();
  };
  E.scene.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(free);
  });
  for (const d of E.disposables) { try { d.dispose && d.dispose(); } catch (e) { /* ignore */ } }
  E.disposables.clear();
  if (E.scene.environment) E.scene.environment.dispose();
  E.renderer.dispose();
  E.updaters = [];
};

/* ===================== INPUT =====================
   One touch layer under the HUD: the left part spawns a floating stick, the rest
   drags the camera. HUD buttons handle their own pointer events and stop them
   from reaching the layer. Keyboard, mouse and gamepads work too. */
BT.Input = function (engine) {
  const I = this;
  const E = engine;
  I.move = { x: 0, y: 0 };
  I.look = { dx: 0, dy: 0 };
  I.held = {};
  I.edge = {};
  I.stick = null;
  I.lookPtr = null;
  I.keys = {};
  I.enabled = true;
  I.lastKind = 'touch';
  const layer = E.stage.touch;

  // the stick visual
  const base = document.createElement('div'); base.className = 'bt-stick';
  const knob = document.createElement('div'); knob.className = 'bt-knob';
  base.appendChild(knob); E.stage.wrap.appendChild(base);
  I.base = base; I.knob = knob;
  const R = 52;

  const isStickZone = (x, y) => x < E.w * 0.45 && y > E.h * 0.3;

  E.on(layer, 'pointerdown', (e) => {
    if (!I.enabled) return;
    I.lastKind = e.pointerType || 'mouse';
    try { layer.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    const rect = E.stage.wrap.getBoundingClientRect();
    const x = e.clientX - rect.left, y = e.clientY - rect.top;
    const finger = (E.save.settings.controls || 'finger') === 'finger';
    if (finger && !I.finger && !I.lookPtr && (e.pointerType !== 'mouse' || e.button === 0)) {
      // finger mode: one finger shows where to go; a second finger (or the right mouse button) turns the camera
      I.finger = { id: e.pointerId, x, y, sx: x, sy: y, t0: performance.now(), moved: false };
    } else if (!finger && e.pointerType !== 'mouse' && !I.stick && isStickZone(x, y)) {
      I.stick = { id: e.pointerId, ox: x, oy: y };
      base.style.display = 'block';
      base.style.left = x - 64 + 'px'; base.style.top = y - 64 + 'px';
      knob.style.transform = 'translate(0px,0px)';
    } else if (!I.lookPtr) {
      I.lookPtr = { id: e.pointerId, x: e.clientX, y: e.clientY };
    }
    BT.bus.emit('firstinput');
    e.preventDefault();
  });
  E.on(layer, 'pointermove', (e) => {
    if (I.finger && e.pointerId === I.finger.id) {
      const rect = E.stage.wrap.getBoundingClientRect(); I.finger.x = e.clientX - rect.left; I.finger.y = e.clientY - rect.top;
      if (Math.hypot(I.finger.x - I.finger.sx, I.finger.y - I.finger.sy) > 14) I.finger.moved = true;
    } else if (I.stick && e.pointerId === I.stick.id) {
      const rect = E.stage.wrap.getBoundingClientRect();
      let dx = e.clientX - rect.left - I.stick.ox, dy = e.clientY - rect.top - I.stick.oy;
      const l = Math.hypot(dx, dy);
      if (l > R) { dx *= R / l; dy *= R / l; }
      knob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
      const nx = dx / R, ny = -dy / R;
      const mag = Math.min(1, Math.hypot(nx, ny));
      const dead = 0.12;
      const k = mag < dead ? 0 : (mag - dead) / (1 - dead) / (mag || 1);
      I.move.x = nx * k; I.move.y = ny * k;
    } else if (I.lookPtr && e.pointerId === I.lookPtr.id) {
      I.look.dx += e.clientX - I.lookPtr.x;
      I.look.dy += e.clientY - I.lookPtr.y;
      I.lookPtr.x = e.clientX; I.lookPtr.y = e.clientY;
    }
    e.preventDefault();
  });
  const end = (e) => {
    if (I.finger && e.pointerId === I.finger.id) { const f = I.finger; I.finger = null; if (e.type === 'pointerup' && !f.moved && performance.now() - f.t0 < 450) I.tapAt = { x: f.x, y: f.y }; I.fingerUp = true; }
    if (I.stick && e.pointerId === I.stick.id) { I.stick = null; I.move.x = 0; I.move.y = 0; base.style.display = 'none'; }
    if (I.lookPtr && e.pointerId === I.lookPtr.id) I.lookPtr = null;
  };
  E.on(layer, 'pointerup', end);
  E.on(layer, 'pointercancel', end);
  E.on(layer, 'lostpointercapture', end);
  E.on(layer, 'contextmenu', (e) => e.preventDefault());

  // keyboard
  const map = { KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', Space: 'jump', ShiftLeft: 'sprint', ShiftRight: 'sprint', KeyE: 'action', KeyF: 'action', Enter: 'action', KeyM: 'map', KeyR: 'radio', Escape: 'pause', KeyP: 'pause', KeyH: 'horn', KeyQ: 'exit' };
  E.on(window, 'keydown', (e) => {
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    const k = map[e.code]; if (!k) return;
    I.lastKind = 'keyboard';
    if (!I.keys[k]) I.edge[k] = true;
    I.keys[k] = true;
    BT.bus.emit('firstinput');
    if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
  });
  E.on(window, 'keyup', (e) => { const k = map[e.code]; if (k) I.keys[k] = false; });
  E.on(window, 'blur', () => { I.keys = {}; I.held = {}; I.move.x = I.move.y = 0; I.stick = null; I.lookPtr = null; I.finger = null; base.style.display = 'none'; });
};

BT.Input.prototype.press = function (name) { this.edge[name] = true; };
BT.Input.prototype.hold = function (name, on) { this.held[name] = on; };
BT.Input.prototype.isHeld = function (name) { return !!(this.held[name] || this.keys[name] || (this.pad && this.pad[name])); };
BT.Input.prototype.took = function (name) { const v = !!this.edge[name]; this.edge[name] = false; return v; };

/* Called once a frame: merges keyboard and gamepad into move and look. */
BT.Input.prototype.poll = function (dt) {
  const I = this;
  let mx = I.move.x, my = I.move.y;
  if (!I.stick) {
    const kx = (I.keys.right ? 1 : 0) - (I.keys.left ? 1 : 0), ky = (I.keys.up ? 1 : 0) - (I.keys.down ? 1 : 0);
    if (kx || ky) { const l = Math.hypot(kx, ky); mx = kx / l; my = ky / l; }
    else if (!I.stick) { mx = 0; my = 0; }
  }
  I.pad = null;
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  for (const p of pads) {
    if (!p || !p.connected) continue;
    const ax = (v) => (Math.abs(v) < 0.15 ? 0 : v);
    const lx = ax(p.axes[0] || 0), ly = ax(p.axes[1] || 0), rx = ax(p.axes[2] || 0), ry = ax(p.axes[3] || 0);
    if (lx || ly) { mx = lx; my = -ly; I.lastKind = 'pad'; }
    if (rx || ry) { I.look.dx += rx * 600 * dt; I.look.dy += ry * 400 * dt; }
    const b = (i) => p.buttons[i] && p.buttons[i].pressed;
    const prev = I._padPrev || {};
    const now = { jump: b(0), action: b(2), exit: b(1), pause: b(9), map: b(8), radio: b(3), gas: b(7), brake: b(6), sprint: b(10) || b(5), horn: b(11) };
    for (const k in now) if (now[k] && !prev[k]) I.edge[k] = true;
    I._padPrev = now;
    I.pad = now;
    break;
  }
  I.mx = mx; I.my = my;
};

BT.Input.prototype.consumeLook = function () { const l = { dx: this.look.dx, dy: this.look.dy }; this.look.dx = 0; this.look.dy = 0; return l; };

/* Auto graphics: only a real, lasting slowdown lowers the graphics. A steady 30 fps (an iPhone in Low Power
   Mode, or a page that limits frames) is smooth and keeps its look, and stalls in the first seconds are ignored. */
BT.Engine.prototype.adaptQuality = function (fps, secs) {
  const E = this; E._slow = E._slow || 0; E._fast = E._fast || 0;
  const settling = E.time < (E.quietUntil || 10);
  if (settling) { E._slow = 0; E._fast = 0; }
  else if (fps < 24) { E._slow += secs; E._fast = 0; } else if (fps > 50) { E._fast += secs; E._slow = 0; } else { E._slow = 0; E._fast = 0; }
  let changed = false;
  if (E._slow >= 10 && E.qTier === 'high') { E.qTier = 'medium'; changed = true; }
  else if (E._slow >= 10 && E.qTier === 'medium' && fps < 16) { E.qTier = 'low'; changed = true; }
  if (changed) { E._slow = 0; E.lowered = E.time; E.applyQuality(); BT.bus.emit('toast', { text: 'Graphics adjusted to keep things smooth', quiet: true }); }
  if (E._fast >= 12 && E.qTier !== 'high' && E.time - (E.lowered === undefined ? -1e9 : E.lowered) > 60) { E.qTier = E.qTier === 'low' ? 'medium' : 'high'; E._fast = 0; E.applyQuality(); }
  return E.qTier;
};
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
/* ===== BONNTOWN characters: 40 original starting characters and a code-built,
   procedurally animated rig. Clothing is real geometry on the body, so every outfit
   change shows up on the character, not just in a menu. ===== */

BT.SKIN = ['#fde0cc', '#f6cdb0', '#e8b48e', '#cf9670', '#a8704a', '#82502f', '#5e3a22'];
BT.HAIRC = ['#1f1612', '#3b2419', '#6b4226', '#9a6236', '#c98c4c', '#e8c67a', '#f2e2b0', '#b8452a', '#e0663a', '#8a8f96', '#f4f4f4', '#ff8ac4', '#6a8cff', '#7a52c8'];
BT.EYEC = ['#3a2416', '#5a3a1e', '#2e6a9a', '#3d7a4a', '#6a6a6a', '#8a5a2a', '#4a3a8a'];
BT.HAIRS = [['short', 'Short'], ['spiky', 'Spiky'], ['curly', 'Curly'], ['bob', 'Bob'], ['long', 'Long'], ['ponytail', 'Ponytail'], ['pigtails', 'Pigtails'], ['bun', 'Bun'], ['braid', 'Braid'], ['afro', 'Cloud puff'], ['wavy', 'Wavy'], ['buzz', 'Buzz cut'], ['tied', 'Tied back']];
BT.TOPS = [['tee', 'T-shirt'], ['hoodie', 'Hoodie'], ['jacket', 'Jacket'], ['dress', 'Dress'], ['coat', 'Colonial coat'], ['vest', 'Vest and shirt'], ['overalls', 'Overalls'], ['suit', 'Smart suit'], ['racer', 'Racing suit'], ['labcoat', 'Lab coat']];
BT.BOTTOMS = [['shorts', 'Shorts'], ['pants', 'Pants'], ['skirt', 'Skirt'], ['breeches', 'Breeches']];
BT.HATS = [['none', 'No hat'], ['tricorn', 'Tricorn hat'], ['cap', 'Cap'], ['tiara', 'Tiara'], ['helmet', 'Racing helmet'], ['beret', 'Beret'], ['ranch', 'Ranch hat'], ['captain', 'Captain hat'], ['goggles', 'Goggles'], ['beanie', 'Beanie'], ['tophat', 'Top hat'], ['headband', 'Headband'], ['flower', 'Flower clip'], ['hardhat', 'Hard hat']];
BT.ACCS = [['none', 'Nothing'], ['backpack', 'Backpack'], ['satchel', 'Messenger satchel'], ['cape', 'Cape'], ['scarf', 'Scarf'], ['glasses', 'Glasses'], ['shades', 'Sunglasses'], ['camera', 'Camera'], ['toolbelt', 'Tool belt'], ['badge', 'Badge'], ['sash', 'Sash'], ['bowtie', 'Bow tie'], ['necklace', 'Necklace']];
/* wardrobe items you earn in play (your own character's items are always yours) */
BT.LOCKS = { hat: { tricorn: 'Crack the sealed letter', tophat: 'Courier run: Honey for the forge', beret: 'Courier run: The almanac', captain: 'Courier run: Signal from the ridge', ranch: 'Climb the Ridge Trail', goggles: 'Find the harbor treasure', headband: 'Work 3 café shifts', flower: 'Rescue all 6 lost puppies', helmet: 'Finish the Ridge Run' }, acc: { cape: 'Find 20 honeycombs or finish the Liberty Letters' } };
BT.PALETTE = ['#e84a4a', '#ff8a3d', '#ffc83d', '#7ad04a', '#2fb88a', '#2fb6d8', '#3a7ae8', '#6a4ad8', '#c04ad8', '#ff6fae', '#ffffff', '#e8e0d0', '#c8a878', '#8a5a3a', '#4a4a52', '#1e2230', '#1d3a6e', '#2d5a3a', '#7a1e2e', '#f2d8e8'];
BT.PALETTE_EXTRA = ['#d4af37', '#c0c0c8', '#ff3df0', '#00e5c8', '#ff5a1f', '#9bff3d'];

BT.PERKS = {
  jump: { n: 'Super jump', d: 'Jumps 25% higher.' },
  sprint: { n: 'Quick feet', d: 'Runs 12% faster.' },
  drive: { n: 'Speed demon', d: 'Cars go 10% faster and grip better.' },
  swim: { n: 'Born sailor', d: 'Swims 40% faster.' },
  seek: { n: 'Sharp eyes', d: 'Honeycombs within 7 m fly to you, and the compass points to the nearest one.' },
  friend: { n: 'Warm heart', d: 'Every chat with a friend earns an extra heart.' },
  style: { n: 'Trendsetter', d: 'Unlocks six extra metallic and neon colors in the wardrobe.' },
  tinker: { n: 'Tinkerer', d: 'Car turbo recharges twice as fast.' }
};

/* compact preset builder: [id, name, role, gender, skin, hair, hairColor, eyes, top, topC, topC2, bottom, bottomC, shoes, hat, hatC, acc, accC, perk, line] */
const L = (a) => ({ id: a[0], name: a[1], role: a[2], g: a[3], perk: a[18], line: a[19],
  look: { body: a[3] === 'g' ? 'f' : 'm', model: a[0], skin: BT.SKIN[a[4]], hair: a[5], hairColor: BT.HAIRC[a[6]], eyes: BT.EYEC[a[7]], top: a[8], topColor: a[9], topColor2: a[10], bottom: a[11], bottomColor: a[12], shoes: a[13], hat: a[14], hatColor: a[15], acc: a[16], accColor: a[17] } });

BT.CHARS = [
  // ---- 20 girls ----
  L(['g_spy', 'Hattie Quill', 'The Revolutionary Spy', 'g', 1, 'braid', 1, 0, 'coat', '#2a3a5a', '#efe6d2', 'breeches', '#e8e0d0', '#2a1e18', 'tricorn', '#1e2230', 'satchel', '#8a5a3a', 'jump', 'Every secret has a door. I just have to find it.']),
  L(['g_fashion', 'Margo Bloom', 'The Fashion Designer', 'g', 3, 'bob', 0, 1, 'dress', '#ff6fae', '#ffffff', 'skirt', '#ff6fae', '#ffffff', 'beret', '#e84a4a', 'necklace', '#ffffff', 'style', 'Stripes and polka dots? Bold. I love it.']),
  L(['g_inventor', 'Pip Sprocket', 'The Inventor', 'g', 0, 'bun', 8, 3, 'overalls', '#3a7ae8', '#ffc83d', 'pants', '#3a7ae8', '#4a4a52', 'goggles', '#c8a878', 'toolbelt', '#8a5a3a', 'tinker', 'If it squeaks, I can make it sing.']),
  L(['g_rider', 'Juniper Hale', 'The Horse Rider', 'g', 2, 'ponytail', 4, 2, 'vest', '#2d5a3a', '#ffffff', 'pants', '#e8e0d0', '#3b2419', 'ranch', '#c8a878', 'none', '#000000', 'sprint', 'Hold on tight. We ride at sunrise.']),
  L(['g_princess', 'Princess Rosalind', 'The Princess', 'g', 4, 'long', 1, 0, 'dress', '#c04ad8', '#ffc83d', 'skirt', '#c04ad8', '#ffc83d', 'tiara', '#ffc83d', 'necklace', '#ffffff', 'friend', 'A true princess helps first and waves second.']),
  L(['g_detective', 'Ivy Marsh', 'The Detective', 'g', 1, 'wavy', 7, 2, 'jacket', '#c8a878', '#7a1e2e', 'pants', '#4a4a52', '#2a1e18', 'beret', '#7a1e2e', 'glasses', '#1e2230', 'seek', 'Footprints, a feather and one sticky doorknob. Interesting.']),
  L(['g_historian', 'Dr. Clara Penwick', 'The Historian', 'g', 5, 'bun', 0, 0, 'vest', '#7a1e2e', '#f2d8e8', 'skirt', '#2d5a3a', '#3b2419', 'none', '#000000', 'glasses', '#c8a878', 'seek', 'History is just the world\'s longest story. I read ahead.']),
  L(['g_architect', 'Nova Reyes', 'The Architect', 'g', 3, 'tied', 1, 1, 'suit', '#2fb6d8', '#ffffff', 'pants', '#1e2230', '#ffffff', 'hardhat', '#ffc83d', 'badge', '#ffc83d', 'tinker', 'Give me a blank lot and an afternoon.']),
  L(['g_explorer', 'Skye Tanaka', 'The Explorer', 'g', 0, 'pigtails', 0, 0, 'vest', '#c8a878', '#2fb88a', 'shorts', '#8a5a3a', '#4a4a52', 'ranch', '#8a5a3a', 'backpack', '#e84a4a', 'sprint', 'The map ends here? Perfect. That\'s where I start.']),
  L(['g_racer', 'Roxy Vance', 'The Race Car Driver', 'g', 2, 'ponytail', 8, 3, 'racer', '#e84a4a', '#ffffff', 'pants', '#e84a4a', '#1e2230', 'none', '#000000', 'shades', '#1e2230', 'drive', 'Green light means GO.']),
  L(['g_rescuer', 'Willa Fernsby', 'The Animal Rescuer', 'g', 6, 'afro', 1, 0, 'tee', '#2fb88a', '#ffffff', 'shorts', '#3a7ae8', '#ffffff', 'headband', '#ff6fae', 'backpack', '#2fb88a', 'friend', 'Every critter deserves a cozy home.']),
  L(['g_pirate', 'Captain Marina Gale', 'The Pirate Captain', 'g', 3, 'wavy', 7, 2, 'coat', '#7a1e2e', '#ffc83d', 'breeches', '#1e2230', '#2a1e18', 'captain', '#1e2230', 'sash', '#e84a4a', 'swim', 'Treasure is better shared. Mostly.']),
  L(['g_scientist', 'Dr. Lena Okafor', 'The Scientist', 'g', 5, 'curly', 0, 0, 'labcoat', '#ffffff', '#6a4ad8', 'pants', '#6a4ad8', '#4a4a52', 'none', '#000000', 'glasses', '#4a4a52', 'tinker', 'Hypothesis: today will be amazing.']),
  L(['g_entre', 'Bella Sterling', 'The Entrepreneur', 'g', 1, 'long', 5, 2, 'suit', '#1d3a6e', '#ffffff', 'skirt', '#1d3a6e', '#e84a4a', 'none', '#000000', 'necklace', '#ffc83d', 'friend', 'Lemonade stand today. Lemonade empire tomorrow.']),
  L(['g_journalist', 'Daisy Larkspur', 'The Journalist', 'g', 0, 'bob', 8, 3, 'jacket', '#ffc83d', '#1e2230', 'pants', '#1e2230', '#ffffff', 'beret', '#1e2230', 'camera', '#4a4a52', 'seek', 'Breaking news: Bonntown is the best town.']),
  L(['g_agent', 'Agent Zara Knox', 'The Secret Agent', 'g', 4, 'tied', 0, 1, 'suit', '#1e2230', '#4a4a52', 'pants', '#1e2230', '#1e2230', 'none', '#000000', 'shades', '#1e2230', 'jump', 'Mission accepted. Snacks required.']),
  L(['g_artist', 'Poppy Vermillion', 'The Artist', 'g', 2, 'bun', 11, 1, 'overalls', '#2fb6d8', '#ffffff', 'shorts', '#2fb6d8', '#ff6fae', 'beret', '#ff8a3d', 'scarf', '#ffc83d', 'style', 'This sunset needs a little more pink.']),
  L(['g_ranger', 'Aspen Wilder', 'The Wilderness Ranger', 'g', 1, 'braid', 4, 3, 'vest', '#2d5a3a', '#c8a878', 'pants', '#8a5a3a', '#3b2419', 'ranch', '#2d5a3a', 'backpack', '#2d5a3a', 'sprint', 'Leave only footprints. Take only photos.']),
  L(['g_engineer', 'Mira Voltaire', 'The Engineer', 'g', 3, 'ponytail', 0, 0, 'overalls', '#ff8a3d', '#4a4a52', 'pants', '#ff8a3d', '#4a4a52', 'hardhat', '#ff8a3d', 'toolbelt', '#4a4a52', 'tinker', 'Bridges, gears, circuits. Hand me the wrench.']),
  L(['g_mayor', 'Mayor Evelyn Hart', 'The Mayor', 'g', 5, 'wavy', 1, 0, 'suit', '#7a1e2e', '#ffc83d', 'skirt', '#7a1e2e', '#1e2230', 'none', '#000000', 'sash', '#ffc83d', 'friend', 'Good morning, Bonntown! Who needs help today?']),
  // ---- 20 boys ----
  L(['b_messenger', 'Eli Brightwater', 'The Revolutionary Messenger', 'b', 1, 'tied', 2, 0, 'coat', '#1d3a6e', '#efe6d2', 'breeches', '#e8e0d0', '#2a1e18', 'tricorn', '#1e2230', 'satchel', '#8a5a3a', 'sprint', 'Message for the Liberty Hall. Coming through!']),
  L(['b_mechanic', 'Gus Ramirez', 'The Mechanic', 'b', 3, 'short', 0, 0, 'overalls', '#3a7ae8', '#ffffff', 'pants', '#3a7ae8', '#4a4a52', 'cap', '#e84a4a', 'toolbelt', '#4a4a52', 'drive', 'Purrs like a kitten now. A really fast kitten.']),
  L(['b_explorer', 'Kai Whitlock', 'The Explorer', 'b', 2, 'wavy', 5, 2, 'vest', '#c8a878', '#ffffff', 'shorts', '#8a5a3a', '#4a4a52', 'ranch', '#c8a878', 'backpack', '#2d5a3a', 'sprint', 'There\'s always one more hill.']),
  L(['b_captain', 'Captain Owen Drake', 'The Ship Captain', 'b', 4, 'short', 1, 0, 'coat', '#1e2230', '#ffc83d', 'pants', '#ffffff', '#1e2230', 'captain', '#ffffff', 'none', '#000000', 'swim', 'Fair winds and calm seas, crew.']),
  L(['b_detective', 'Felix Holloway', 'The Detective', 'b', 0, 'curly', 7, 2, 'jacket', '#8a5a3a', '#c8a878', 'pants', '#4a4a52', '#2a1e18', 'cap', '#c8a878', 'glasses', '#1e2230', 'seek', 'The clues always add up. Eventually.']),
  L(['b_inventor', 'Max Tinkerton', 'The Inventor', 'b', 1, 'spiky', 5, 3, 'labcoat', '#ffffff', '#ff8a3d', 'pants', '#4a4a52', '#ff8a3d', 'goggles', '#4a4a52', 'toolbelt', '#8a5a3a', 'tinker', 'It\'s not broken. It\'s pre-invented.']),
  L(['b_architect', 'Leo Castellano', 'The Architect', 'b', 3, 'short', 1, 0, 'suit', '#4a4a52', '#2fb6d8', 'pants', '#4a4a52', '#1e2230', 'hardhat', '#ffffff', 'badge', '#2fb6d8', 'tinker', 'Tall, strong and a little bit fancy.']),
  L(['b_historian', 'Theo Ashby', 'The Historian', 'b', 5, 'short', 0, 0, 'vest', '#2d5a3a', '#ffffff', 'pants', '#c8a878', '#3b2419', 'none', '#000000', 'bowtie', '#7a1e2e', 'seek', 'Fun fact: every old building has a story.']),
  L(['b_racer', 'Dash Moreno', 'The Race Car Driver', 'b', 2, 'spiky', 0, 1, 'racer', '#3a7ae8', '#ffc83d', 'pants', '#3a7ae8', '#1e2230', 'helmet', '#ffc83d', 'none', '#000000', 'drive', 'Corners are just straights with style.']),
  L(['b_farmer', 'Wyatt Greenfield', 'The Farmer', 'b', 0, 'wavy', 4, 2, 'overalls', '#3a7ae8', '#e84a4a', 'pants', '#3a7ae8', '#3b2419', 'ranch', '#c8a878', 'scarf', '#e84a4a', 'sprint', 'Up with the rooster, down with the sun.']),
  L(['b_agent', 'Agent Rex Calloway', 'The Secret Agent', 'b', 6, 'buzz', 0, 0, 'suit', '#1e2230', '#ffffff', 'pants', '#1e2230', '#1e2230', 'none', '#000000', 'shades', '#1e2230', 'jump', 'The name\'s Calloway. Rex Calloway.']),
  L(['b_rescuer', 'Benji Oakes', 'The Animal Rescuer', 'b', 1, 'curly', 3, 3, 'hoodie', '#2fb88a', '#ffffff', 'shorts', '#c8a878', '#ffffff', 'cap', '#2fb88a', 'backpack', '#ffc83d', 'friend', 'Shh. The puppy\'s napping.']),
  L(['b_scientist', 'Dr. Arjun Patel', 'The Scientist', 'b', 4, 'short', 0, 0, 'labcoat', '#ffffff', '#2fb6d8', 'pants', '#1d3a6e', '#4a4a52', 'none', '#000000', 'glasses', '#4a4a52', 'tinker', 'Safety goggles on. Science time.']),
  L(['b_entre', 'Miles Ashford', 'The Entrepreneur', 'b', 2, 'short', 2, 2, 'suit', '#1d3a6e', '#ffffff', 'pants', '#1d3a6e', '#2a1e18', 'none', '#000000', 'bowtie', '#e84a4a', 'friend', 'Big ideas, small office, huge smile.']),
  L(['b_blacksmith', 'Jonah Forge', 'The Blacksmith', 'b', 5, 'tied', 0, 0, 'vest', '#4a4a52', '#efe6d2', 'breeches', '#8a5a3a', '#2a1e18', 'none', '#000000', 'toolbelt', '#2a1e18', 'tinker', 'Clang, clang, clang. That\'s the sound of a good horseshoe.']),
  L(['b_journalist', 'Ollie Penhaligon', 'The Journalist', 'b', 0, 'wavy', 8, 2, 'jacket', '#7a1e2e', '#ffffff', 'pants', '#4a4a52', '#ffffff', 'cap', '#1e2230', 'camera', '#1e2230', 'seek', 'Hold that pose. Front page!']),
  L(['b_ranger', 'Cody Birchwood', 'The Wilderness Ranger', 'b', 2, 'short', 3, 3, 'vest', '#2d5a3a', '#c8a878', 'pants', '#2d5a3a', '#3b2419', 'ranch', '#2d5a3a', 'backpack', '#8a5a3a', 'sprint', 'Bear tracks. Big ones. Let\'s go the other way.']),
  L(['b_artist', 'Rafa Solano', 'The Artist', 'b', 3, 'curly', 0, 1, 'tee', '#ffc83d', '#e84a4a', 'shorts', '#3a7ae8', '#ff6fae', 'beanie', '#e84a4a', 'scarf', '#2fb6d8', 'style', 'Paint, spray, draw. Every wall is a canvas. With permission.']),
  L(['b_engineer', 'Sam Okoro', 'The Engineer', 'b', 6, 'buzz', 0, 0, 'overalls', '#ff8a3d', '#ffffff', 'pants', '#ff8a3d', '#4a4a52', 'hardhat', '#ffc83d', 'toolbelt', '#4a4a52', 'tinker', 'Measure twice, build once.']),
  L(['b_timetraveler', 'Atlas Everhart', 'The Time Traveler', 'b', 1, 'spiky', 10, 6, 'coat', '#6a4ad8', '#2fb6d8', 'pants', '#1e2230', '#2fb6d8', 'goggles', '#2fb6d8', 'cape', '#6a4ad8', 'seek', 'I\'ve been to 1776. The snacks were terrible.'])
];
BT.charById = (id) => BT.CHARS.find((c) => c.id === id) || BT.CHARS[0];

/* ---------- geometry for one character ---------- */
const _v = () => new THREE.Vector3();
function part(list, geo, x, y, z, rx, ry, rz, sx, sy, sz, color) {
  const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(sx || 1, sy || 1, sz || 1));
  geo.applyMatrix4(m);
  const n = geo.attributes.position.count, col = new Float32Array(n * 3), c = new THREE.Color(color);
  for (let i = 0; i < n; i++) { col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  if (!geo.attributes.uv) geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
  list.push(geo);
}
const SPH = (r, w, h, ps, pl, ts, tl) => new THREE.SphereGeometry(r, w || 16, h || 12, ps || 0, pl === undefined ? Math.PI * 2 : pl, ts || 0, tl === undefined ? Math.PI : tl);
const CAP = (r, l, s) => new THREE.CapsuleGeometry(r, l, 4, s || 12);
const CYL = (a, b, h, s, hs, open, ts, tl) => new THREE.CylinderGeometry(a, b, h, s || 14, hs || 1, !!open, ts || 0, tl === undefined ? Math.PI * 2 : tl);
const BOX = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const RBOX = (w, h, d) => BT.roundBox(w, h, d, Math.min(w, h, d) * 0.35, 2);


/* smooth lathe-turned shapes for a human body: profile is [[y, r], ...] from top to bottom */
const LATHE = (prof, seg, sx, sz) => {
  const pts = prof.map(([y, r]) => new THREE.Vector2(Math.max(0.0005, r), y));
  const g = new THREE.LatheGeometry(pts, seg || 14); g.scale(sx || 1, 1, sz || 1); g.computeVertexNormals(); return g;
};
/* a limb from its top (y=0) down to -len, radius r0 at the top and r1 at the bottom, with a muscle belly */
const LIMB = (r0, r1, len, belly, seg) => {
  const prof = []; const n = 9;
  for (let i = 0; i <= n; i++) { const t = i / n; const r = r0 + (r1 - r0) * t + Math.sin(Math.min(1, t * 1.6) * Math.PI) * (belly || 0); prof.push([-t * len, r]); }
  for (const a of [0.35, 0.75, 1.15, 1.5]) prof.unshift([Math.sin(a) * r0 * 0.85, Math.cos(a) * r0 + 0.0005]); // round top
  for (const a of [0.35, 0.75, 1.15, 1.5]) prof.push([-len - Math.sin(a) * r1 * 0.85, Math.cos(a) * r1 + 0.0005]); // round bottom
  return LATHE(prof, seg || 12);
};
/* limb profile: points [t, r], t 0..1 along the upper bone and 1..2 along the lower; lowerScale is lower length / upper length */
const limbProfile = (pts, len, lowerScale) => {
  const ls = lowerScale || 1, Y = (t) => -(t <= 1 ? t * len : len + (t - 1) * len * ls);
  const prof = pts.map(([t, r]) => [Y(t), r]); const r0 = pts[0][1], r1 = pts[pts.length - 1][1], yE = Y(pts[pts.length - 1][0]);
  for (const a of [0.35, 0.75, 1.15, 1.5]) prof.unshift([Math.sin(a) * r0 * 0.85, Math.cos(a) * r0 + 0.0005]);
  for (const a of [0.35, 0.75, 1.15, 1.5]) prof.push([yE - Math.sin(a) * r1 * 0.85, Math.cos(a) * r1 + 0.0005]);
  return prof;
};
/* a head-shaped skull: a sphere with a narrower jaw, a chin, flatter sides and a rounder back */
const SKULL = (r, seg) => {
  const g = new THREE.SphereGeometry(r, seg || 26, Math.round((seg || 26) * 0.8)); const p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const ny = v.y / r, nz = v.z / r;
    let x = v.x * 0.9, y = v.y * 1.1, z = v.z;
    if (ny < 0) { const j = Math.pow(-ny, 1.4); x *= 1 - 0.3 * j; if (nz > -0.2) z += r * 0.06 * j * (nz + 0.2); }
    if (nz < 0) z *= 1.08;
    if (nz > 0.55) z = r * 0.55 + (z - r * 0.55) * 0.72; // flatter face
    if (ny > 0.15 && ny < 0.45 && nz > 0.6) z += r * 0.025; // brow
    p.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals(); return g;
};

BT.buildCharacter = function (look, opts) {
  if (look && look.model && !(opts && opts.toon) && BT.ARA.ready) { if (BT.araHas(look)) { try { return BT.buildAra(look, opts); } catch (e) { BT.logError('realistic person', e); } } else BT.araLoad(look.model); }
  if (BT.people && BT.people.ready && !(opts && opts.toon)) { try { return BT.buildHuman(look, opts); } catch (e) { BT.logError('people', e); } }
  return BT.buildToon(look, opts);
};
BT.buildToon = function (look, opts) {
  opts = opts || {};
  const lod = opts.lod || 1; // 0.5 = simple NPC
  const seg = lod < 1 ? 8 : 14;
  const root = new THREE.Group();
  root.name = 'character';
  const rig = { root, look };
  const toon = !!opts.toon;
  // human proportions (about 6.8 heads tall for a teen); the toon option keeps the old cartoon figure
  const D = toon ? { thigh: 0.3, shin: 0.3, foot: 0.06, torso: 0.42, upper: 0.24, fore: 0.22, head: 1, sh: 0.2 } : { thigh: 0.4, shin: 0.38, foot: 0.065, torso: 0.5, upper: 0.27, fore: 0.245, head: 0.6, sh: 0.185 };
  rig.D = D;
  const hips = new THREE.Group(); hips.position.y = D.thigh + D.shin + D.foot; root.add(hips);
  const spine = new THREE.Group(); hips.add(spine);
  const head = new THREE.Group(); head.position.y = D.torso + (toon ? 0.07 : 0.045); spine.add(head); head.scale.setScalar(D.head);
  const J0 = () => (toon ? new THREE.Group() : new THREE.Bone()); // human limbs are bones, so arms and legs bend smoothly
  const armL = J0(); armL.position.set(D.sh, D.torso - 0.075, 0); spine.add(armL);
  const armR = J0(); armR.position.set(-D.sh, D.torso - 0.075, 0); spine.add(armR);
  const foreL = J0(); foreL.position.y = -D.upper; armL.add(foreL);
  const foreR = J0(); foreR.position.y = -D.upper; armR.add(foreR);
  const handL = new THREE.Group(); handL.position.y = -D.fore; foreL.add(handL);
  const handR = new THREE.Group(); handR.position.y = -D.fore; foreR.add(handR);
  const legL = J0(); legL.position.set(0.09, 0, 0); hips.add(legL);
  const legR = J0(); legR.position.set(-0.09, 0, 0); hips.add(legR);
  const shinL = J0(); shinL.position.y = -D.thigh; legL.add(shinL);
  const shinR = J0(); shinR.position.y = -D.thigh; legR.add(shinR);
  Object.assign(rig, { hips, spine, head, armL, armR, legL, legR, foreL, foreR, handL, handR, shinL, shinR });

  const sk = look.skin, tc = look.topColor, tc2 = look.topColor2 || '#ffffff', bc = look.bottomColor, hc = look.hairColor;
  const lists = { spine: [], head: [], armL: [], armR: [], legL: [], legR: [], foreL: [], foreR: [], shinL: [], shinR: [], eyes: [], mouth: [], oh: [], tail: [], cape: [] };

  /* torso */
  const T = lists.spine;
  const longTop = look.top === 'coat' || look.top === 'labcoat';
  const tz = toon ? 1 : D.torso / 0.42; // the torso is built at the cartoon height, then stretched to human height
  const lseg = lod < 1 ? 10 : 18;
  if (toon) {
    part(T, CYL(0.15, 0.135, 0.36, seg), 0, 0.2, 0, 0, 0, 0, 1, 1, 0.74, tc);
    part(T, SPH(0.15, seg, 8), 0, 0.37, 0, 0, 0, 0, 1, 0.45, 0.74, look.top === 'overalls' ? tc2 : tc);
  } else {
    // chest, waist and shoulders shaped like a person, wider at the shoulders than the hips
    const chest = LATHE([[0.445, 0.06], [0.43, 0.12], [0.405, 0.152], [0.34, 0.158], [0.27, 0.15], [0.19, 0.132], [0.11, 0.125], [0.06, 0.13]], lseg, 1.12, 0.62);
    part(T, chest, 0, 0, 0, 0, 0, 0, 1, 1, 1, look.top === 'overalls' ? tc2 : tc);
    if (look.top === 'overalls') part(T, LATHE([[0.3, 0.152], [0.19, 0.134], [0.11, 0.127], [0.06, 0.132]], lseg, 1.12, 0.63), 0, 0, 0, 0, 0, 0, 1, 1, 1, tc);
  }
  // hips and seat
  const hipC = look.bottom === 'skirt' || look.top === 'dress' ? (look.top === 'dress' ? tc : bc) : bc;
  if (toon) part(T, SPH(0.14, seg, 8), 0, 0.03, 0, 0, 0, 0, 1, 0.5, 0.76, hipC);
  else part(T, LATHE([[0.09, 0.13], [0.04, 0.138], [-0.02, 0.14], [-0.07, 0.12], [-0.1, 0.06], [-0.105, 0.001]], lseg, 1.12, 0.66), 0, 0, 0, 0, 0, 0, 1, 1, 1, hipC);
  part(T, CYL(toon ? 0.055 : 0.05, toon ? 0.06 : 0.06, toon ? 0.08 : 0.07, 12), 0, toon ? 0.44 : 0.46, 0, 0, 0, 0, 1, 1, 1, sk); // neck
  if (!toon) part(T, LATHE([[0.43, 0.052], [0.41, 0.07], [0.395, 0.001]], 12, 1.25, 0.7), 0, 0, 0.01, 0, 0, 0, 1, 1, 1, look.top === 'dress' || look.top === 'tee' || look.top === 'racer' ? sk : tc); // collar / neckline
  if (look.top === 'overalls') { part(T, RBOX(0.2, 0.2, 0.02), 0, 0.22, 0.106, 0, 0, 0, 1, 1, 1, tc); part(T, RBOX(0.03, 0.2, 0.02), 0.07, 0.33, 0.1, 0, 0, 0, 1, 1, 1, tc); part(T, RBOX(0.03, 0.2, 0.02), -0.07, 0.33, 0.1, 0, 0, 0, 1, 1, 1, tc); part(T, CYL(0.152, 0.137, 0.16, seg), 0, 0.33, 0, 0, 0, 0, 1, 1, 0.745, tc2); part(T, SPH(0.012, 6, 4), 0.07, 0.29, 0.115, 0, 0, 0, 1, 1, 1, '#ffd23c'); part(T, SPH(0.012, 6, 4), -0.07, 0.29, 0.115, 0, 0, 0, 1, 1, 1, '#ffd23c'); }
  if (look.top === 'vest') { part(T, RBOX(0.06, 0.34, 0.02), 0.06, 0.2, 0.108, 0, 0, 0.08, 1, 1, 1, tc); part(T, RBOX(0.06, 0.34, 0.02), -0.06, 0.2, 0.108, 0, 0, -0.08, 1, 1, 1, tc); part(T, RBOX(0.06, 0.34, 0.015), 0, 0.2, 0.104, 0, 0, 0, 1, 1, 1, tc2); }
  if (look.top === 'suit' || look.top === 'jacket' || look.top === 'coat' || look.top === 'labcoat') { part(T, RBOX(0.08, 0.2, 0.015), 0, 0.28, 0.108, 0, 0, 0, 1, 1, 1, tc2); part(T, RBOX(0.03, 0.18, 0.016), 0.045, 0.3, 0.11, 0, 0, 0.35, 1, 1, 1, tc); part(T, RBOX(0.03, 0.18, 0.016), -0.045, 0.3, 0.11, 0, 0, -0.35, 1, 1, 1, tc); }
  if (look.top === 'racer') { part(T, RBOX(0.06, 0.37, 0.012), 0, 0.2, 0.108, 0, 0, 0, 1, 1, 1, tc2); part(T, RBOX(0.31, 0.04, 0.23), 0, 0.27, 0, 0, 0, 0, 1, 1, 1, tc2); }
  if (look.top === 'hoodie') { part(T, CAP(0.09, 0.1, 8), 0, 0.38, -0.12, 1.3, 0, 0, 1.3, 1, 0.8, tc); part(T, RBOX(0.16, 0.08, 0.02), 0, 0.12, 0.108, 0, 0, 0, 1, 1, 1, tc2); }
  if (look.top === 'tee') part(T, RBOX(0.12, 0.1, 0.01), 0, 0.24, 0.108, 0, 0, 0, 1, 1, 1, tc2); // shirt graphic
  if (look.top === 'dress') { part(T, CYL(0.14, 0.27, 0.3, seg), 0, -0.1, 0, 0, 0, 0, 1, 1, 0.85, tc); part(T, CYL(0.272, 0.28, 0.03, seg), 0, -0.25, 0, 0, 0, 0, 1, 1, 0.85, tc2); part(T, RBOX(0.3, 0.035, 0.23), 0, 0.08, 0, 0, 0, 0, 1, 1, 1, tc2); }
  else if (look.bottom === 'skirt') { part(T, CYL(0.14, 0.24, 0.24, seg), 0, -0.07, 0, 0, 0, 0, 1, 1, 0.85, bc); }
  if (longTop) { part(T, CYL(0.15, 0.2, 0.32, seg, 1), 0, -0.1, -0.01, 0, 0, 0, 1, 1, 0.8, tc); }
  // accessories on the torso
  const ac = look.accColor || '#8a5a3a';
  if (look.acc === 'backpack') { part(T, RBOX(0.22, 0.26, 0.11), 0, 0.22, -0.16, 0, 0, 0, 1, 1, 1, ac); part(T, RBOX(0.17, 0.09, 0.03), 0, 0.14, -0.225, 0, 0, 0, 1, 1, 1, '#ffffff'); part(T, RBOX(0.03, 0.3, 0.02), 0.08, 0.24, 0.1, 0, 0, 0, 1, 1, 1, ac); part(T, RBOX(0.03, 0.3, 0.02), -0.08, 0.24, 0.1, 0, 0, 0, 1, 1, 1, ac); }
  if (look.acc === 'satchel') { part(T, RBOX(0.035, 0.5, 0.02), 0, 0.2, 0.105, 0, 0, 0.75, 1, 1, 1, ac); part(T, RBOX(0.035, 0.5, 0.02), 0, 0.2, -0.105, 0, 0, -0.75, 1, 1, 1, ac); part(T, RBOX(0.18, 0.15, 0.07), -0.17, 0.02, 0.02, 0, 0, 0, 1, 1, 1, ac); part(T, RBOX(0.18, 0.06, 0.075), -0.17, 0.07, 0.02, 0, 0, 0, 1, 1, 1, '#5a3a22'); }
  if (look.acc === 'scarf') { part(T, new THREE.TorusGeometry(0.085, 0.04, 8, 16), 0, 0.42, 0, Math.PI / 2, 0, 0, 1, 1, 1, ac); part(T, RBOX(0.07, 0.2, 0.03), 0.05, 0.3, 0.12, 0.1, 0, 0.1, 1, 1, 1, ac); }
  if (look.acc === 'camera') { part(T, RBOX(0.15, 0.1, 0.07), 0, 0.2, 0.15, 0, 0, 0, 1, 1, 1, ac); part(T, CYL(0.035, 0.035, 0.05, 10), 0, 0.2, 0.2, Math.PI / 2, 0, 0, 1, 1, 1, '#222'); part(T, RBOX(0.02, 0.36, 0.02), 0.08, 0.32, 0.1, 0, 0, -0.5, 1, 1, 1, '#222'); }
  if (look.acc === 'toolbelt') { part(T, CYL(0.148, 0.148, 0.05, seg), 0, 0.05, 0, 0, 0, 0, 1, 1, 0.78, ac); part(T, RBOX(0.06, 0.08, 0.05), 0.12, 0.01, 0.07, 0, 0.5, 0, 1, 1, 1, ac); part(T, RBOX(0.06, 0.08, 0.05), -0.12, 0.01, 0.07, 0, -0.5, 0, 1, 1, 1, ac); part(T, RBOX(0.015, 0.12, 0.015), 0.13, 0.07, 0.08, 0, 0, 0, 1, 1, 1, '#c0c0c8'); }
  if (look.acc === 'badge') part(T, CYL(0.03, 0.03, 0.01, 10), 0.07, 0.3, 0.11, Math.PI / 2, 0, 0, 1, 1, 1, ac);
  if (look.acc === 'sash') part(T, RBOX(0.05, 0.48, 0.02), 0, 0.2, 0.108, 0, 0, -0.62, 1, 1, 1, ac);
  if (look.acc === 'bowtie') { part(T, CYL(0, 0.035, 0.05, 4), 0.025, 0.4, 0.105, 0, 0, Math.PI / 2, 1, 1, 0.5, ac); part(T, CYL(0, 0.035, 0.05, 4), -0.025, 0.4, 0.105, 0, 0, -Math.PI / 2, 1, 1, 0.5, ac); }
  if (look.acc === 'necklace') part(T, new THREE.TorusGeometry(0.08, 0.012, 6, 18), 0, 0.39, 0.02, Math.PI / 2 - 0.3, 0, 0, 1, 1, 1, ac);
  if (look.top === 'labcoat') { part(T, RBOX(0.03, 0.03, 0.01), 0.08, 0.27, 0.11, 0, 0, 0, 1, 1, 1, '#2fb6d8'); }

  /* arms: upper arm, forearm (bends at the elbow) and hands with thumbs */
  const sleeve = { tee: 1, dress: 0.3, overalls: 1, vest: 2, hoodie: 2, jacket: 2, coat: 2, suit: 2, racer: 2, labcoat: 2 }[look.top] || 1; // 0 none, 1 short, 2 long
  const sleeveC = look.top === 'vest' || look.top === 'overalls' ? tc2 : tc;
  const aseg = lod < 1 ? 8 : 12;
  for (const sd of ['L', 'R']) {
    const A = lists['arm' + sd], F = lists['fore' + sd];
    if (toon) {
      part(A, CAP(0.052, 0.2, 10), 0, -0.12, 0, 0, 0, 0, 1, 1, 1, sk); part(A, SPH(0.066, 10, 8), 0, 0, 0, 0, 0, 0, 1, 1, 1, sleeveC);
      part(F, CAP(0.048, 0.18, 10), 0, -0.1, 0, 0, 0, 0, 1, 1, 1, sk); part(F, SPH(0.06, 10, 8), 0, -0.24, 0.005, 0, 0, 0, 1, 1.1, 0.9, sk);
      if (sleeve === 2) { part(A, CYL(0.064, 0.06, D.upper, 10), 0, -D.upper / 2, 0, 0, 0, 0, 1, 1, 1, sleeveC); part(F, CYL(0.06, 0.058, D.fore * 0.8, 10), 0, -D.fore * 0.4, 0, 0, 0, 0, 1, 1, 1, sleeveC); }
      else if (sleeve === 1) part(A, CYL(0.064, 0.06, 0.12, 10), 0, -0.05, 0, 0, 0, 0, 1, 1, 1, sleeveC);
      continue;
    }
    part(A, LATHE(limbProfile([[0, 0.047], [0.25, 0.044], [0.75, 0.036], [0.92, 0.034], [1.05, 0.036], [1.35, 0.033], [1.85, 0.026], [1.95, 0.025]], D.upper), aseg, 1, 0.9), 0, 0, 0, 0, 0, 0, 1, 1, 1, sk);
    if (sleeve === 1) part(A, LIMB(0.06, 0.052, D.upper * 0.45, 0.004, aseg), 0, 0.005, 0, 0, 0, 0, 1, 1, 0.95, sleeveC);
    if (sleeve === 2) { part(A, LATHE(limbProfile([[0, 0.06], [0.3, 0.056], [0.9, 0.048], [1.1, 0.048], [1.5, 0.044], [1.86, 0.04]], D.upper, D.fore / D.upper), aseg, 1, 0.93), 0, 0.005, 0, 0, 0, 0, 1, 1, 1, sleeveC); part(F, CYL(0.042, 0.042, 0.025, 10), 0, -D.fore * 0.86, 0, 0, 0, 0, 1, 1, 1, look.top === 'coat' ? tc2 : sleeveC); }
    // hand: palm, fingers together and a thumb, slightly cupped
    const hc2 = look.top === 'racer' ? tc2 : sk;
    part(F, BT.roundBox(0.072, 0.09, 0.034, 0.015, 2), 0, -D.fore - 0.045, 0.004, 0.05, 0, 0, 1, 1, 1, hc2);
    part(F, BT.roundBox(0.066, 0.065, 0.026, 0.012, 2), 0, -D.fore - 0.112, 0.008, 0.12, 0, 0, 1, 1, 1, hc2);
    part(F, CAP(0.012, 0.035, 6), (sd === 'L' ? -1 : 1) * 0.03, -D.fore - 0.045, 0.024, 0.5, 0, (sd === 'L' ? 1 : -1) * 0.5, 1, 1, 1, hc2);
  }
  /* legs: thigh, shin (bends at the knee) and shaped shoes */
  const cover = { shorts: 1, pants: 2, skirt: 0, breeches: 1.5 }[look.bottom] ?? 1;
  for (const sd of ['L', 'R']) {
    const G = lists['leg' + sd], S = lists['shin' + sd];
    if (toon) {
      part(G, CAP(0.066, 0.24, 10), 0, -0.15, 0, 0, 0, 0, 1, 1, 1, cover && look.top !== 'dress' ? bc : sk);
      part(S, CAP(0.06, 0.22, 10), 0, -0.14, 0, 0, 0, 0, 1, 1, 1, cover === 2 && look.top !== 'dress' ? bc : sk);
    } else {
      part(G, LATHE(limbProfile([[0, 0.074], [0.3, 0.068], [0.8, 0.052], [0.95, 0.047], [1.05, 0.046], [1.3, 0.05], [1.55, 0.042], [1.9, 0.032], [1.95, 0.031]], D.thigh, D.shin / D.thigh), aseg, 1, 0.95), 0, 0, 0, 0, 0, 0, 1, 1, 1, sk);
      const lr = D.shin / D.thigh;
      if (cover === 2 && look.top !== 'dress') part(G, LATHE(limbProfile([[0, 0.084], [0.4, 0.074], [0.95, 0.058], [1.1, 0.057], [1.5, 0.054], [1.94, 0.05]], D.thigh, lr), aseg, 1, 1), 0, 0.01, 0, 0, 0, 0, 1, 1, 1, bc);
      else if (cover >= 1 && look.top !== 'dress') part(G, LATHE(limbProfile([[0, 0.084], [0.4, 0.075], cover >= 1.5 ? [1.05, 0.056] : [0.55, 0.07]], D.thigh, lr), aseg, 1, 1), 0, 0.01, 0, 0, 0, 0, 1, 1, 1, bc);
      if (look.bottom === 'breeches') part(G, LATHE(limbProfile([[1.0, 0.052], [1.3, 0.054], [1.6, 0.045], [1.94, 0.036]], D.thigh, lr), aseg, 1, 1), 0, 0, -0.002, 0, 0, 0, 1, 1, 1, '#f4f0e6'); // stockings
    }
    // shoe: rounded toe, heel and sole
    const fy = -D.shin - (toon ? 0.03 : 0.035);
    part(S, BT.roundBox(0.095, 0.07, 0.23, 0.03, 2), 0, fy, 0.045, 0, 0, 0, 1, 1, 1, look.shoes);
    part(S, BT.roundBox(0.1, 0.022, 0.24, 0.009, 1), 0, fy - 0.035, 0.045, 0, 0, 0, 1, 1, 1, '#f4f0e6');
    if (look.bottom === 'breeches') part(S, RBOX(0.05, 0.025, 0.015), 0, fy + 0.02, 0.165, 0, 0, 0, 1, 1, 1, '#d4af37'); // buckle
  }

  /* head */
  const H = lists.head;
  const lipC = '#' + new THREE.Color(sk).lerp(new THREE.Color('#b8504a'), 0.42).getHexString();
  const shade = '#' + new THREE.Color(sk).multiplyScalar(0.86).getHexString();
  if (toon) {
    part(H, SPH(0.2, 20, 16), 0, 0.2, 0, 0, 0, 0, 1, 0.96, 0.95, sk);
    part(H, SPH(0.03, 8, 6), 0, 0.17, 0.19, 0, 0, 0, 1, 0.8, 1, sk);
    for (const sd of [1, -1]) part(H, SPH(0.035, 8, 6), sd * 0.11, 0.14, 0.155, 0, 0, 0, 1, 0.6, 0.3, '#ff9a9a');
  } else {
    part(H, SKULL(0.2, lod < 1 ? 16 : 28), 0, 0.2, 0, 0, 0, 0, 1, 1, 1, sk);
    // nose: bridge and a rounded tip with nostrils
    part(H, CAP(0.014, 0.045, 6), 0, 0.195, 0.182, -0.3, 0, 0, 1, 1, 0.8, sk);
    part(H, SPH(0.021, 10, 8), 0, 0.157, 0.197, 0, 0, 0, 1, 0.85, 0.85, sk);
    for (const sd of [1, -1]) part(H, SPH(0.012, 8, 6), sd * 0.018, 0.152, 0.19, 0, 0, 0, 1, 0.8, 0.8, sk);
    // lips and chin
    part(H, CAP(0.011, 0.05, 6), 0, 0.108, 0.186, 0, 0, Math.PI / 2, 1, 1, 0.8, lipC);
    part(H, CAP(0.013, 0.042, 6), 0, 0.092, 0.182, 0, 0, Math.PI / 2, 1, 1, 0.8, lipC);

  }
  for (const sd of [1, -1]) { // ears with an inner fold
    part(H, SPH(0.042, 10, 8), sd * 0.178, 0.19, -0.01, 0, sd * 0.3, 0, 0.35, 1.15, 0.75, sk);
    if (!toon) part(H, SPH(0.022, 8, 6), sd * 0.186, 0.19, 0.0, 0, sd * 0.3, 0, 0.3, 1, 0.6, shade);
  }
  part(H, RBOX(0.07, toon ? 0.016 : 0.011, 0.018), 0.075, toon ? 0.275 : 0.268, 0.182, 0, 0, -0.08, 1, 1, 1, hc); // brows
  part(H, RBOX(0.07, toon ? 0.016 : 0.011, 0.018), -0.075, toon ? 0.275 : 0.268, 0.182, 0, 0, 0.08, 1, 1, 1, hc);
  const hair = look.hair;
  if (hair !== 'buzz') part(H, SPH(0.212, 20, 12, 0, 6.283, 0, 1.6), 0, 0.215, -0.012, -0.25, 0, 0, 1, 1, 1, hc);
  else part(H, SPH(0.205, 18, 10, 0, 6.283, 0, 1.4), 0, 0.21, -0.005, -0.2, 0, 0, 1, 1, 1, hc);
  const fringe = (y, sc) => part(H, SPH(0.14, 12, 8), 0, 0.31 + (y || 0), 0.1, 0, 0, 0, 1.25, 0.45 * (sc || 1), 0.55, hc);
  if (hair === 'short') { fringe(); }
  if (hair === 'spiky') { for (let i = 0; i < 7; i++) { const a = -1.1 + i * 0.37; part(H, new THREE.ConeGeometry(0.05, 0.14, 6), Math.sin(a) * 0.14, 0.36 + Math.cos(a) * 0.03, Math.cos(a) * 0.08 - 0.02, -0.4 + Math.cos(a) * 0.3, 0, -a * 0.6, 1, 1, 1, hc); } fringe(-0.01, 0.8); }
  if (hair === 'curly' || hair === 'afro') { const R = hair === 'afro' ? 0.26 : 0.215; const n = hair === 'afro' ? 22 : 16; const rr = BT.RNG(5); for (let i = 0; i < n; i++) { const a = rr() * 6.283, b = rr() * 1.3; part(H, SPH(hair === 'afro' ? 0.09 : 0.07, 8, 6), Math.cos(a) * Math.sin(b) * R, 0.24 + Math.cos(b) * R * 0.75, Math.sin(a) * Math.sin(b) * R - 0.03, 0, 0, 0, 1, 1, 1, hc); } }
  if (hair === 'bob') { part(H, CYL(0.215, 0.235, 0.22, 18, 1, true), 0, 0.17, -0.02, 0, 0, 0, 1, 1, 0.98, hc); fringe(-0.005, 1.1); }
  if (hair === 'long' || hair === 'wavy') { part(H, CYL(0.212, 0.24, 0.42, 20, 4, true, Math.PI * 0.42, Math.PI * 1.16), 0, 0.06, -0.01, 0.06, 0, 0, 1, 1, 0.95, hc); part(H, SPH(0.24, 16, 6, Math.PI * 0.42, Math.PI * 1.16, Math.PI * 0.55, Math.PI * 0.45), 0, -0.1, -0.01, 0, 0, 0, 1, 0.5, 0.95, hc); part(H, CAP(0.06, 0.3, 8), 0.17, 0.08, 0.0, 0, 0, 0, 1, 1, 1, hc); part(H, CAP(0.06, 0.3, 8), -0.17, 0.08, 0.0, 0, 0, 0, 1, 1, 1, hc); fringe(); if (hair === 'wavy') for (let i = -2; i <= 2; i++) part(H, SPH(0.06, 8, 6), i * 0.08, -0.13, -0.12, 0, 0, 0, 1, 1, 1, hc); }
  if (hair === 'bun') { part(H, SPH(0.09, 12, 10), 0, 0.42, -0.06, 0, 0, 0, 1, 1, 1, hc); fringe(-0.01, 0.8); }
  if (hair === 'tied') { part(H, SPH(0.06, 10, 8), 0, 0.2, -0.21, 0, 0, 0, 1, 1, 1, hc); part(H, CYL(0.025, 0.025, 0.02, 8), 0, 0.2, -0.24, Math.PI / 2, 0, 0, 1, 1, 1, '#1e2230'); fringe(-0.01, 0.9); }
  if (hair === 'pigtails') { part(H, SPH(0.08, 10, 8), 0.21, 0.24, -0.05, 0, 0, 0, 1, 1.3, 1, hc); part(H, SPH(0.08, 10, 8), -0.21, 0.24, -0.05, 0, 0, 0, 1, 1.3, 1, hc); fringe(); }
  if (hair === 'ponytail' || hair === 'braid') { fringe(); }
  // eyes (separate mesh for blinking)
  const E = lists.eyes;
  for (const s of [1, -1]) {
    if (toon) {
      part(E, SPH(0.042, 12, 10), s * 0.075, 0.215, 0.168, 0, 0, 0, 0.9, 1.15, 0.5, '#ffffff');
      part(E, SPH(0.03, 10, 8), s * 0.075, 0.21, 0.186, 0, 0, 0, 0.95, 1.1, 0.4, look.eyes);
      part(E, SPH(0.016, 8, 6), s * 0.075, 0.208, 0.196, 0, 0, 0, 1, 1, 0.4, '#140d0a');
      part(E, SPH(0.008, 6, 4), s * 0.075 + 0.01, 0.222, 0.2, 0, 0, 0, 1, 1, 0.4, '#ffffff');
    } else {
      part(E, SPH(0.036, 14, 10), s * 0.072, 0.215, 0.168, 0, 0, s * 0.06, 1.15, 0.62, 0.55, '#f4f0ea');
      part(E, SPH(0.019, 12, 8), s * 0.072, 0.214, 0.185, 0, 0, 0, 1, 1, 0.45, look.eyes);
      part(E, SPH(0.009, 8, 6), s * 0.072, 0.214, 0.193, 0, 0, 0, 1, 1, 0.4, '#0d0806');
      part(E, SPH(0.004, 6, 4), s * 0.072 + 0.007, 0.222, 0.196, 0, 0, 0, 1, 1, 0.4, '#ffffff');
      part(E, SPH(0.039, 12, 6, 0, Math.PI * 2, 0, Math.PI * 0.42), s * 0.072, 0.212, 0.166, 0.25, 0, 0, 1.15, 0.75, 0.6, shade); // upper lid
      part(E, RBOX(0.075, 0.006, 0.01), s * 0.072, 0.235, 0.188, 0.2, 0, s * -0.06, 1, 1, 1, '#2a1a12'); // lash line
    }
  }
  // mouth: smile arc and an "oh" shape
  if (toon) part(lists.mouth, new THREE.TorusGeometry(0.04, 0.008, 6, 14, Math.PI), 0, 0.125, 0.185, Math.PI, 0, 0, 1, 0.8, 1, '#7a2a2a');
  else part(lists.mouth, new THREE.TorusGeometry(0.03, 0.004, 5, 14, Math.PI), 0, 0.106, 0.19, Math.PI, 0, 0, 1, 0.45, 1, '#6a2a26'); // the line between the lips
  part(lists.oh, SPH(toon ? 0.022 : 0.016, 10, 8), 0, toon ? 0.115 : 0.1, toon ? 0.183 : 0.188, 0, 0, 0, 1, 1.2, 0.4, '#4a1a1a');
  // hats
  const hatC = look.hatColor;
  const hat = look.hat;
  if (hat === 'tricorn') { part(H, CYL(0.3, 0.3, 0.04, 3), 0, 0.38, 0, 0, Math.PI / 3, 0, 1, 1, 1, hatC); part(H, CYL(0.17, 0.2, 0.14, 16), 0, 0.44, -0.01, 0, 0, 0, 1, 1, 1, hatC); part(H, new THREE.TorusGeometry(0.29, 0.012, 4, 3), 0, 0.395, 0, Math.PI / 2, 0, Math.PI / 3 + Math.PI / 6, 1, 1, 1, '#d4af37'); }
  if (hat === 'cap') { part(H, SPH(0.215, 16, 8, 0, 6.283, 0, 1.5), 0, 0.23, 0, -0.1, 0, 0, 1, 1, 1, hatC); part(H, CYL(0.15, 0.15, 0.02, 16, 1, false, -1.2, 2.4), 0, 0.32, 0.14, 0.08, 0, 0, 1, 1, 1.25, hatC); }
  if (hat === 'tiara') { part(H, new THREE.TorusGeometry(0.17, 0.012, 6, 20, Math.PI), 0, 0.37, 0.03, -1.2, 0, 0, 1, 1, 1, hatC); for (let i = -2; i <= 2; i++) part(H, new THREE.ConeGeometry(0.02, 0.07 - Math.abs(i) * 0.012, 4), i * 0.06, 0.42 - Math.abs(i) * 0.012, 0.11, -0.3, 0, 0, 1, 1, 1, hatC); part(H, SPH(0.018, 8, 6), 0, 0.42, 0.14, 0, 0, 0, 1, 1, 1, '#ff6fae'); }
  if (hat === 'helmet') { part(H, SPH(0.255, 18, 14), 0, 0.22, 0, 0, 0, 0, 1, 1, 1.02, hatC); part(H, RBOX(0.3, 0.1, 0.1), 0, 0.23, 0.2, 0, 0, 0, 1, 1, 1, '#1e2230'); part(H, RBOX(0.06, 0.4, 0.27), 0, 0.3, -0.02, 0, 0, 0, 1, 1, 1, '#ffffff'); }
  if (hat === 'beret') part(H, CYL(0.21, 0.2, 0.06, 18), 0.03, 0.39, -0.01, 0.15, 0, -0.18, 1, 1, 1, hatC);
  if (hat === 'ranch') { part(H, CYL(0.32, 0.32, 0.025, 20), 0, 0.36, 0, 0, 0, 0, 1, 1, 1, hatC); part(H, CYL(0.15, 0.18, 0.16, 16), 0, 0.44, 0, 0, 0, 0, 1, 1, 1, hatC); part(H, CYL(0.182, 0.182, 0.035, 16), 0, 0.385, 0, 0, 0, 0, 1, 1, 1, '#5a3a22'); }
  if (hat === 'captain') { part(H, CYL(0.23, 0.2, 0.1, 18), 0, 0.4, 0, -0.1, 0, 0, 1, 1, 1.05, hatC); part(H, CYL(0.15, 0.15, 0.02, 16, 1, false, -1, 2), 0, 0.35, 0.13, 0.1, 0, 0, 1, 1, 1.2, '#1e2230'); part(H, CYL(0.03, 0.03, 0.01, 8), 0, 0.41, 0.21, Math.PI / 2, 0, 0, 1, 1, 1, '#d4af37'); }
  if (hat === 'goggles') { part(H, new THREE.TorusGeometry(0.205, 0.018, 6, 24), 0, 0.3, 0, Math.PI / 2 - 0.25, 0, 0, 1, 1, 1, '#4a4a52'); for (const s of [1, -1]) part(H, CYL(0.05, 0.05, 0.05, 12), s * 0.07, 0.33, 0.17, Math.PI / 2 - 0.35, 0, 0, 1, 1, 1, hatC); }
  if (hat === 'beanie') { part(H, SPH(0.222, 16, 10, 0, 6.283, 0, 1.55), 0, 0.225, 0, -0.1, 0, 0, 1, 1.1, 1, hatC); part(H, SPH(0.05, 8, 6), 0, 0.47, -0.02, 0, 0, 0, 1, 1, 1, '#ffffff'); }
  if (hat === 'tophat') { part(H, CYL(0.27, 0.27, 0.02, 18), 0, 0.37, 0, 0, 0, 0, 1, 1, 1, hatC); part(H, CYL(0.16, 0.16, 0.26, 18), 0, 0.5, 0, 0, 0, 0, 1, 1, 1, hatC); }
  if (hat === 'headband') part(H, new THREE.TorusGeometry(0.205, 0.02, 6, 24), 0, 0.29, 0, Math.PI / 2 - 0.35, 0, 0, 1, 1, 1, hatC);
  if (hat === 'flower') { for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283; part(H, SPH(0.025, 6, 4), 0.15 + Math.cos(a) * 0.03, 0.35 + Math.sin(a) * 0.03, 0.08, 0, 0, 0, 1, 1, 0.5, hatC); } part(H, SPH(0.02, 6, 4), 0.15, 0.35, 0.09, 0, 0, 0, 1, 1, 1, '#ffd23c'); }
  if (hat === 'hardhat') { part(H, SPH(0.225, 16, 8, 0, 6.283, 0, 1.6), 0, 0.24, 0, -0.08, 0, 0, 1, 1, 1, hatC); part(H, CYL(0.27, 0.27, 0.02, 18), 0, 0.27, 0.02, -0.08, 0, 0, 1, 1, 1, hatC); }
  if (look.acc === 'glasses' || look.acc === 'shades') { const gc = look.acc === 'shades' ? '#111' : look.accColor || '#333'; for (const s of [1, -1]) part(H, look.acc === 'shades' ? CYL(0.045, 0.045, 0.012, 12) : new THREE.TorusGeometry(0.042, 0.008, 6, 14), s * 0.075, 0.215, 0.2, Math.PI / 2 * (look.acc === 'shades' ? 1 : 0), 0, 0, 1, 1, 1, gc); part(H, RBOX(0.05, 0.01, 0.01), 0, 0.22, 0.205, 0, 0, 0, 1, 1, 1, gc); }

  // tail hair (ponytail / braid) and cape swing on their own pivots
  if (hair === 'ponytail' || hair === 'braid') {
    if (hair === 'ponytail') { part(lists.tail, CAP(0.065, 0.26, 8), 0, -0.17, 0, 0, 0, 0, 1, 1, 0.9, hc); part(lists.tail, SPH(0.05, 8, 6), 0, 0.0, 0, 0, 0, 0, 1, 1, 1, '#ff6fae'); }
    else { for (let i = 0; i < 5; i++) part(lists.tail, SPH(0.055 - i * 0.004, 8, 6), 0, -0.05 - i * 0.075, 0, 0, 0, 0, 1, 1, 0.85, hc); part(lists.tail, SPH(0.03, 6, 4), 0, -0.42, 0, 0, 0, 0, 1, 1, 1, look.hatColor !== '#000000' ? look.hatColor : '#e84a4a'); }
  }
  if (look.acc === 'cape') part(lists.cape, RBOX(0.36, 0.7, 0.02), 0, -0.35, 0, 0, 0, 0, 1, 1, 1, ac);

  const mat = opts.material || BT.mats.vc;
  const mk = (list, parent, name) => { if (!list.length) return null; const m = new THREE.Mesh(BT.mergeGeos(list), mat); m.name = name; m.castShadow = true; m.receiveShadow = false; parent.add(m); return m; };
  mk(lists.spine, spine, 'torso'); mk(lists.head, head, 'head');
  if (toon) {
    mk(lists.armL, armL, 'armL'); mk(lists.armR, armR, 'armR'); mk(lists.legL, legL, 'legL'); mk(lists.legR, legR, 'legR');
    mk(lists.foreL, foreL, 'foreL'); mk(lists.foreR, foreR, 'foreR'); mk(lists.shinL, shinL, 'shinL'); mk(lists.shinR, shinR, 'shinR');
  } else {
    // one skinned mesh per limb: the upper and lower parts blend around the elbow or knee, so there is no seam
    root.updateMatrixWorld(true);
    const skin = (upper, lower, jointLen, b0, b1, name) => {
      for (const g of lower) g.translate(0, -jointLen, 0);
      const geo = BT.mergeGeos(upper.concat(lower)); const p = geo.attributes.position, n = p.count;
      const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), band = jointLen * 0.14;
      for (let i = 0; i < n; i++) { const t = clamp((-p.getY(i) - (jointLen - band)) / (band * 2), 0, 1); const w = t * t * (3 - 2 * t); si[i * 4] = 0; si[i * 4 + 1] = 1; sw[i * 4] = 1 - w; sw[i * 4 + 1] = w; }
      geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
      const m = new THREE.SkinnedMesh(geo, mat); m.name = name; m.castShadow = true; m.frustumCulled = false;
      m.position.copy(b0.position); b0.parent.add(m); m.updateMatrixWorld(true);
      m.bind(new THREE.Skeleton([b0, b1])); return m;
    };
    skin(lists.armL, lists.foreL, D.upper, armL, foreL, 'armL'); skin(lists.armR, lists.foreR, D.upper, armR, foreR, 'armR');
    skin(lists.legL, lists.shinL, D.thigh, legL, shinL, 'legL'); skin(lists.legR, lists.shinR, D.thigh, legR, shinR, 'legR');
  }
  rig.eyes = mk(lists.eyes, head, 'eyes'); if (rig.eyes) { rig.eyes.castShadow = false; rig.eyes.position.set(0, 0.215, 0); rig.eyes.geometry.translate(0, -0.215, 0); }
  rig.mouth = mk(lists.mouth, head, 'mouth'); rig.oh = mk(lists.oh, head, 'oh'); if (rig.oh) rig.oh.visible = false;
  if (lists.tail.length) { const tp = new THREE.Group(); tp.position.set(0, hair === 'braid' ? 0.18 : 0.3, -0.2); head.add(tp); mk(lists.tail, tp, 'tail'); rig.tail = tp; }
  if (lists.cape.length) { const cp = new THREE.Group(); cp.position.set(0, 0.38, -0.12); spine.add(cp); mk(lists.cape, cp, 'cape'); rig.cape = cp; }
  if (rig.mouth) rig.mouth.castShadow = false;
  if (rig.oh) rig.oh.castShadow = false;

  // the torso is modelled at cartoon height; stretch it to the human torso and keep the head on top
  const tm = spine.getObjectByName('torso'); if (tm && tz !== 1) tm.scale.y = tz;
  rig.prop = { torso: tz, head: D.head };
  if (rig.cape) rig.cape.position.y = 0.38 * tz;
  rig.hipBase = D.thigh + D.shin + D.foot; hips.position.y = rig.hipBase;
  // soft contact shadow so characters sit on the ground even with shadows off
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8), BT.mats.blob);
  blob.rotation.x = -Math.PI / 2; blob.position.y = 0.02; blob.renderOrder = 1; root.add(blob); rig.blob = blob;

  rig.state = { phase: 0, blinkT: 2 + Math.random() * 3, blink: 0, expr: 'smile', exprT: 0, tailV: 0, tailA: 0, capeA: 0, capeV: 0, lookYaw: 0, lookT: 3, wave: 0, dance: 0 };
  rig.anim = (dt, s) => BT.animateRig(rig, dt, s);
  rig.setExpr = (e, t) => { rig.state.expr = e; rig.state.exprT = t || 0; };
  rig.dispose = () => root.traverse((o) => { if (o.geometry && o !== blob) o.geometry.dispose(); });
  return rig;
};


/* hats and glasses on their own, in the head frame of the cartoon figure (head centre at y 0.2, radius 0.2) */
BT.buildHatParts = function (look) {
  const H = []; const RBOX = (w, h, d) => BT.roundBox(w, h, d, Math.min(w, h, d) * 0.35, 2);
  const hatC = look.hatColor;
  const hat = look.hat;
  if (hat === 'tricorn') { part(H, CYL(0.3, 0.3, 0.04, 3), 0, 0.38, 0, 0, Math.PI / 3, 0, 1, 1, 1, hatC); part(H, CYL(0.17, 0.2, 0.14, 16), 0, 0.44, -0.01, 0, 0, 0, 1, 1, 1, hatC); part(H, new THREE.TorusGeometry(0.29, 0.012, 4, 3), 0, 0.395, 0, Math.PI / 2, 0, Math.PI / 3 + Math.PI / 6, 1, 1, 1, '#d4af37'); }
  if (hat === 'cap') { part(H, SPH(0.215, 16, 8, 0, 6.283, 0, 1.5), 0, 0.23, 0, -0.1, 0, 0, 1, 1, 1, hatC); part(H, CYL(0.15, 0.15, 0.02, 16, 1, false, -1.2, 2.4), 0, 0.32, 0.14, 0.08, 0, 0, 1, 1, 1.25, hatC); }
  if (hat === 'tiara') { part(H, new THREE.TorusGeometry(0.17, 0.012, 6, 20, Math.PI), 0, 0.37, 0.03, -1.2, 0, 0, 1, 1, 1, hatC); for (let i = -2; i <= 2; i++) part(H, new THREE.ConeGeometry(0.02, 0.07 - Math.abs(i) * 0.012, 4), i * 0.06, 0.42 - Math.abs(i) * 0.012, 0.11, -0.3, 0, 0, 1, 1, 1, hatC); part(H, SPH(0.018, 8, 6), 0, 0.42, 0.14, 0, 0, 0, 1, 1, 1, '#ff6fae'); }
  if (hat === 'helmet') { part(H, SPH(0.255, 18, 14), 0, 0.22, 0, 0, 0, 0, 1, 1, 1.02, hatC); part(H, RBOX(0.3, 0.1, 0.1), 0, 0.23, 0.2, 0, 0, 0, 1, 1, 1, '#1e2230'); part(H, RBOX(0.06, 0.4, 0.27), 0, 0.3, -0.02, 0, 0, 0, 1, 1, 1, '#ffffff'); }
  if (hat === 'beret') part(H, CYL(0.21, 0.2, 0.06, 18), 0.03, 0.39, -0.01, 0.15, 0, -0.18, 1, 1, 1, hatC);
  if (hat === 'ranch') { part(H, CYL(0.32, 0.32, 0.025, 20), 0, 0.36, 0, 0, 0, 0, 1, 1, 1, hatC); part(H, CYL(0.15, 0.18, 0.16, 16), 0, 0.44, 0, 0, 0, 0, 1, 1, 1, hatC); part(H, CYL(0.182, 0.182, 0.035, 16), 0, 0.385, 0, 0, 0, 0, 1, 1, 1, '#5a3a22'); }
  if (hat === 'captain') { part(H, CYL(0.23, 0.2, 0.1, 18), 0, 0.4, 0, -0.1, 0, 0, 1, 1, 1.05, hatC); part(H, CYL(0.15, 0.15, 0.02, 16, 1, false, -1, 2), 0, 0.35, 0.13, 0.1, 0, 0, 1, 1, 1.2, '#1e2230'); part(H, CYL(0.03, 0.03, 0.01, 8), 0, 0.41, 0.21, Math.PI / 2, 0, 0, 1, 1, 1, '#d4af37'); }
  if (hat === 'goggles') { part(H, new THREE.TorusGeometry(0.205, 0.018, 6, 24), 0, 0.3, 0, Math.PI / 2 - 0.25, 0, 0, 1, 1, 1, '#4a4a52'); for (const s of [1, -1]) part(H, CYL(0.05, 0.05, 0.05, 12), s * 0.07, 0.33, 0.17, Math.PI / 2 - 0.35, 0, 0, 1, 1, 1, hatC); }
  if (hat === 'beanie') { part(H, SPH(0.222, 16, 10, 0, 6.283, 0, 1.55), 0, 0.225, 0, -0.1, 0, 0, 1, 1.1, 1, hatC); part(H, SPH(0.05, 8, 6), 0, 0.47, -0.02, 0, 0, 0, 1, 1, 1, '#ffffff'); }
  if (hat === 'tophat') { part(H, CYL(0.27, 0.27, 0.02, 18), 0, 0.37, 0, 0, 0, 0, 1, 1, 1, hatC); part(H, CYL(0.16, 0.16, 0.26, 18), 0, 0.5, 0, 0, 0, 0, 1, 1, 1, hatC); }
  if (hat === 'headband') part(H, new THREE.TorusGeometry(0.205, 0.02, 6, 24), 0, 0.29, 0, Math.PI / 2 - 0.35, 0, 0, 1, 1, 1, hatC);
  if (hat === 'flower') { for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283; part(H, SPH(0.025, 6, 4), 0.15 + Math.cos(a) * 0.03, 0.35 + Math.sin(a) * 0.03, 0.08, 0, 0, 0, 1, 1, 0.5, hatC); } part(H, SPH(0.02, 6, 4), 0.15, 0.35, 0.09, 0, 0, 0, 1, 1, 1, '#ffd23c'); }
  if (hat === 'hardhat') { part(H, SPH(0.225, 16, 8, 0, 6.283, 0, 1.6), 0, 0.24, 0, -0.08, 0, 0, 1, 1, 1, hatC); part(H, CYL(0.27, 0.27, 0.02, 18), 0, 0.27, 0.02, -0.08, 0, 0, 1, 1, 1, hatC); }
  if (look.acc === 'glasses' || look.acc === 'shades') { const gc = look.acc === 'shades' ? '#111' : look.accColor || '#333'; for (const s of [1, -1]) part(H, look.acc === 'shades' ? CYL(0.045, 0.045, 0.012, 12) : new THREE.TorusGeometry(0.042, 0.008, 6, 14), s * 0.075, 0.215, 0.2, Math.PI / 2 * (look.acc === 'shades' ? 1 : 0), 0, 0, 1, 1, 1, gc); part(H, RBOX(0.05, 0.01, 0.01), 0, 0.22, 0.205, 0, 0, 0, 1, 1, 1, gc); }

  return H.length ? BT.mergeGeos(H) : null;
};

/* Procedural animation. s = { speed, mode, grounded, vy, turn, t } */
BT.animateRig = function (rig, dt, s) {
  const st = rig.state;
  const sp = s.speed || 0;
  const mode = s.mode || 'idle';
  const k = Math.min(1, dt * 12);
  const set = (o, rx, ry, rz) => { o.rotation.x += (rx - o.rotation.x) * k; o.rotation.y += ((ry || 0) - o.rotation.y) * k; o.rotation.z += ((rz || 0) - o.rotation.z) * k; };
  const J = (kl, kr, el, er) => { if (rig.shinL) { set(rig.shinL, kl, 0, 0); set(rig.shinR, kr, 0, 0); } if (rig.foreL) { set(rig.foreL, el, 0, 0); set(rig.foreR, er, 0, 0); } };
  st.phase += dt * (mode === 'swim' ? 5 : sp > 0.2 ? (rig.D && rig.D.thigh > 0.35 ? 2.1 + sp * 1.0 : 2.6 + sp * 1.25) : 0);
  const ph = st.phase;
  let hipY = rig.hipBase || 0.66, lean = 0, bob = 0;
  if (mode === 'walk' || mode === 'run') {
    const run = mode === 'run' ? 1 : Math.min(1, sp / 4);
    const amp = 0.45 + run * 0.45;
    set(rig.legL, Math.sin(ph) * amp * 0.8 - 0.05, 0, 0); set(rig.legR, -Math.sin(ph) * amp * 0.8 - 0.05, 0, 0);
    set(rig.armL, -Math.sin(ph) * amp * 0.7, 0, -0.13 - run * 0.08); set(rig.armR, Math.sin(ph) * amp * 0.7, 0, 0.13 + run * 0.08);
    J(0.1 + Math.max(0, Math.sin(ph + 1.3)) * amp * 1.5, 0.1 + Math.max(0, -Math.sin(ph + 1.3)) * amp * 1.5, -0.25 - run * 1.0, -0.25 - run * 1.0);
    bob = Math.abs(Math.cos(ph)) * (0.03 + run * 0.04);
    lean = 0.05 + run * 0.18;
    set(rig.spine, lean, Math.sin(ph) * 0.08, 0);
    set(rig.head, -lean * 0.6, -Math.sin(ph) * 0.05, 0);
  } else if (mode === 'jump' || mode === 'fall') {
    const up = (s.vy || 0) > 0;
    set(rig.legL, up ? -0.7 : 0.25, 0, 0); set(rig.legR, up ? 0.15 : -0.35, 0, 0); J(up ? 1.1 : 0.3, up ? 0.4 : 0.5, -0.5, -0.5);
    set(rig.armL, -2.4, 0, -0.35); set(rig.armR, -2.4, 0, 0.35);
    set(rig.spine, 0.1, 0, 0); set(rig.head, -0.1, 0, 0);
    if (st.expr === 'smile' && !st.exprT) rig.oh && (rig.oh.visible = true);
  } else if (mode === 'swim') {
    hipY = 0.3;
    set(rig.spine, 1.25, 0, Math.sin(ph * 0.5) * 0.1);
    set(rig.head, -1.0, 0, 0);
    set(rig.legL, 0.1 + Math.sin(ph * 1.6) * 0.35, 0, 0); set(rig.legR, 0.1 - Math.sin(ph * 1.6) * 0.35, 0, 0); J(0.25 + Math.sin(ph * 1.6) * 0.2, 0.25 - Math.sin(ph * 1.6) * 0.2, -0.1, -0.1);
    set(rig.armL, -2.6 + Math.sin(ph) * 1.4, 0, -0.3); set(rig.armR, -2.6 - Math.sin(ph) * 1.4, 0, 0.3);
  } else if (mode === 'sit') {
    hipY = rig.D ? rig.D.shin * 0.95 + rig.D.foot : 0.5;
    set(rig.legL, -1.45, 0, 0.06); set(rig.legR, -1.45, 0, -0.06); J(1.35, 1.35, -0.9, -0.9);
    set(rig.armL, -0.75, 0, -0.18 + (s.turn || 0) * 0.25); set(rig.armR, -0.75, 0, 0.18 + (s.turn || 0) * 0.25);
    set(rig.spine, -0.05, 0, (s.turn || 0) * -0.08); set(rig.head, 0, (s.turn || 0) * 0.3, 0);
  } else if (mode === 'dance') {
    st.dance += dt * 6;
    const d = st.dance;
    bob = Math.abs(Math.sin(d)) * 0.07;
    set(rig.legL, Math.sin(d) * 0.3, 0, 0.1); set(rig.legR, -Math.sin(d) * 0.3, 0, -0.1);
    set(rig.armL, -2.5 + Math.sin(d * 2) * 0.4, 0, -0.5); set(rig.armR, -2.5 - Math.sin(d * 2) * 0.4, 0, 0.5); J(0.2 + Math.abs(Math.sin(d)) * 0.3, 0.2 + Math.abs(Math.cos(d)) * 0.3, -0.9, -0.9);
    set(rig.spine, 0, Math.sin(d) * 0.4, Math.sin(d * 0.5) * 0.12); set(rig.head, 0, Math.sin(d) * 0.2, Math.sin(d * 2) * 0.1);
  } else {
    // idle: breathing, glances around, the odd wave
    st.lookT -= dt;
    if (st.lookT < 0) { st.lookT = 2.5 + Math.random() * 4; st.lookYaw = (Math.random() - 0.5) * 1.1; }
    const br = Math.sin(performance.now() / 700) * 0.02;
    set(rig.legL, 0, 0, 0.03); set(rig.legR, 0, 0, -0.03);
    if (st.wave > 0) { st.wave -= dt; set(rig.armR, -2.5, 0, 0.3 + Math.sin(st.wave * 14) * 0.3); set(rig.armL, br, 0, -0.08); J(0.04, 0.04, -0.15, -0.5); }
    else { set(rig.armL, br, 0, -0.15); set(rig.armR, -br, 0, 0.15); J(0.04, 0.04, -0.14, -0.14); }
    set(rig.spine, br, 0, 0); set(rig.head, 0, st.lookYaw, 0);
  }
  rig.hips.position.y += (hipY + bob - rig.hips.position.y) * Math.min(1, dt * 14);
  // blink
  st.blinkT -= dt;
  if (st.blinkT < 0) { st.blink = 0.14; st.blinkT = 2 + Math.random() * 4; }
  if (st.blink > 0) st.blink -= dt;
  if (rig.eyes) rig.eyes.scale.y = st.blink > 0 ? 0.12 : st.expr === 'happy' ? 0.6 : st.expr === 'surprised' ? 1.25 : 1;
  // expression
  if (st.exprT > 0) { st.exprT -= dt; if (st.exprT <= 0) { st.expr = 'smile'; st.exprT = 0; } }
  if (rig.mouth) {
    const open = st.expr === 'surprised' || ((mode === 'jump' || mode === 'fall') && st.expr === 'smile');
    rig.mouth.visible = !open; if (rig.oh) rig.oh.visible = open;
    rig.mouth.scale.set(st.expr === 'happy' ? 1.35 : 1, st.expr === 'happy' ? 1.4 : st.expr === 'focused' ? 0.4 : 1, 1);
  }
  // hair and cape: damped pendulums pushed by speed
  const push = mode === 'swim' ? 0 : Math.min(1.2, sp * 0.18);
  if (rig.tail) { const target = 0.25 + push + (mode === 'jump' ? -0.4 : 0); st.tailV += ((target - st.tailA) * 40 - st.tailV * 6) * dt; st.tailA += st.tailV * dt; rig.tail.rotation.x = st.tailA + Math.sin(st.phase) * push * 0.15; rig.tail.rotation.z = Math.sin(st.phase * 0.5) * 0.12 * (0.3 + push); }
  if (rig.cape) { const target = 0.1 + push * 0.9; st.capeV += ((target - st.capeA) * 30 - st.capeV * 5) * dt; st.capeA += st.capeV * dt; rig.cape.rotation.x = st.capeA + Math.sin(st.phase * 1.3) * 0.05 * (1 + push); }
};
/* ===== BONNTOWN lives: who each of the 40 characters is =====
   A personality, a backstory, a favorite spot in town, their own move, two best friends and
   things they say. The stories are made up for Bonntown. Real history stays in the Liberty Letters. */
BT.SPOTS = {
  green: 'Liberty Green', hall: 'the Liberty Meeting Hall', plaza: 'the Stunt Plaza', motors: 'Bonntown Motors', lot: 'the beach lots',
  boutique: 'Bonntown Boutique', cafe: 'Sunny Side Café', smoothie: 'the Honeydew Smoothies hut', lighthouse: 'the lighthouse',
  pier: 'the pier', tower: 'Honeynewt Tower', beach: 'the beach', portal: 'the time portal', jetty: 'the old jetty'
};
/* [id, personality, backstory, move, spot, friend 1, friend 2, line 1, line 2, line 3] */
BT.LIVES = {};
[
  ['g_spy', 'Quiet and clever', 'Hattie found a coded letter in her grandmother\'s attic and has been cracking Bonntown\'s secrets ever since. She can walk across a creaky floor without a sound.', 'look', 'green', 'b_messenger', 'g_historian', 'Shh. I\'m counting the lanterns on the Green. One of them blinks in a pattern.', 'If you ever find a letter with a wax seal, bring it to me first.', 'Best hiding spot in town? Behind the old oak plaque. Don\'t tell anyone.'],
  ['g_fashion', 'Bold and bubbly', 'Margo sews outfits from old sails and boutique scraps. She once turned a beach towel into a ball gown in one afternoon.', 'talk', 'boutique', 'g_artist', 'g_princess', 'Color tip: pink and orange look amazing together. Trust me.', 'I\'m designing a jacket with 1776 buttons. Well, six buttons. But they\'re from 1776.', 'Come by the boutique! Every outfit looks better on a real person.'],
  ['g_inventor', 'Curious and fearless', 'Pip builds gadgets out of anything she finds in the Motors scrap bin. Her latest invention is a toaster that also plays music.', 'press', 'motors', 'b_inventor', 'g_engineer', 'If something beeps, it\'s probably mine. If it smokes, it\'s definitely mine.', 'I\'m trying to build a clock that works in both 1776 and 2026.', 'Want to see my gear collection? I have 212 gears. 213 if you count my lucky one.'],
  ['g_rider', 'Calm and kind', 'Juniper grew up caring for horses at her aunt\'s ranch. She knows every trail from the beach to the ridge.', 'wave', 'beach', 'g_rescuer', 'b_farmer', 'Horses can sleep standing up. I tried it once. Fell right over.', 'The beach at sunrise is the best place to ride. So quiet.', 'Always say hi to a horse before you brush it. It\'s polite.'],
  ['g_princess', 'Gracious and brave', 'Rosalind is the princess of a tiny made-up island kingdom. She came to Bonntown to learn how a real town runs.', 'wave', 'pier', 'g_fashion', 'g_mayor', 'Being a princess is mostly meetings. But sometimes there\'s cake.', 'The Sunset Wheel is my favorite view in the whole world.', 'A good leader listens first. That\'s what my grandmother says.'],
  ['g_detective', 'Sharp and patient', 'Ivy solved the Case of the Missing Smoothie Cups when she was nine. Now she notices everything, even the tiny stuff.', 'look', 'tower', 'b_detective', 'g_journalist', 'You have sand on your left shoe. You\'ve been to the beach today.', 'Someone keeps leaving seashells on the Tower steps. I will find out who.', 'Clues are everywhere. You just have to look twice.'],
  ['g_historian', 'Thoughtful and warm', 'Clara reads old town records for fun and can tell you who built every building on the Green.', 'talk', 'hall', 'b_historian', 'g_spy', 'Real history: the Declaration of Independence was adopted on July 4, 1776.', 'The Meeting Hall floorboards are the oldest wood in town.', 'Every old building has a story. Most of them involve a leaky roof.'],
  ['g_architect', 'Creative and careful', 'Nova sketches buildings on napkins and dreams of designing a tower taller than Honeynewt Tower.', 'point', 'tower', 'b_architect', 'g_engineer', 'See how the Tower gets thinner at the top? That helps it stand up to wind.', 'I\'m designing a treehouse with an elevator. Big plans.', 'Measure twice, build once. Or measure five times, like me.'],
  ['g_explorer', 'Adventurous and upbeat', 'Skye has mapped every tide pool along the jetty and keeps a notebook of every crab she meets.', 'crouch', 'jetty', 'b_explorer', 'g_ranger', 'Found a crab with one giant claw! I named him Sir Pinchington.', 'The jetty rocks are slippery at high tide. Watch your step.', 'My map has a blank spot past the lighthouse. Not for long!'],
  ['g_racer', 'Speedy and determined', 'Roxy built her first go-kart from a wagon and a lawn mower engine. She has the fastest lap at the Stunt Plaza.', 'cheer', 'plaza', 'b_racer', 'b_mechanic', 'Corners are where races are won. Brake before, speed up after.', 'My helmet has lucky stickers. Seven of them.', 'Bet you can\'t beat my time on the Downtown Dash!'],
  ['g_rescuer', 'Gentle and loyal', 'Willa runs a little shelter for lost pets and once rescued a seagull with a tangled wing.', 'crouch', 'beach', 'b_rescuer', 'g_rider', 'Have you seen a little dog on the Tower roof? I\'m worried about him.', 'Every animal deserves a warm place to sleep.', 'Seagulls are smarter than they look. Keep your sandwich close.'],
  ['g_pirate', 'Daring and funny', 'Captain Marina sails a little boat called the Giggling Gull. She\'s a kind pirate who only hunts for lost treasure.', 'point', 'pier', 'b_captain', 'g_explorer', 'Ahoy! No, I don\'t steal. I find things people forgot they lost.', 'There\'s treasure under the pier. I\'m almost sure. Maybe.', 'A good captain always shares the snacks.'],
  ['g_scientist', 'Brilliant and playful', 'Dr. Lena measures the waves and the wind from the lighthouse and wants to know why the clocks in town went funny.', 'look', 'lighthouse', 'b_scientist', 'g_inventor', 'Real science: waves are made by wind pushing on the water.', 'I think the time portal hums at the same note as the foghorn. Fascinating!', 'Every good question leads to a better question.'],
  ['g_entre', 'Confident and generous', 'Bella started a lemonade stand at seven and now helps run the busiest table at Sunny Side Café.', 'talk', 'cafe', 'b_entre', 'g_mayor', 'Good business means happy customers. And good lemonade.', 'I\'m saving up to open a kite shop on the boardwalk.', 'Always say thank you. It\'s free and it makes people smile.'],
  ['g_journalist', 'Chatty and curious', 'Daisy writes the Bonntown Buzz, a one-page newspaper she prints every Friday.', 'photo', 'plaza', 'b_journalist', 'g_detective', 'Can I take your picture for the Buzz? Smile!', 'Headline idea: Mystery Dog Spotted on Tower. What do you think?', 'Every person in town has a story worth telling.'],
  ['g_agent', 'Cool and clever', 'Agent Zara protects Bonntown\'s secrets with gadgets, sunglasses and a very good memory.', 'look', 'tower', 'b_agent', 'g_spy', 'I can\'t tell you my mission. But it involves the glass elevator.', 'Sunglasses aren\'t just for style. Okay, they\'re mostly for style.', 'If you hear a beep, act natural.'],
  ['g_artist', 'Dreamy and cheerful', 'Poppy paints murals on the boardwalk fences and never goes anywhere without a paintbrush in her pocket.', 'dance', 'smoothie', 'g_fashion', 'b_artist', 'The sunset here has every color. I\'m trying to paint all of them.', 'Art is just having fun on purpose.', 'Want to help paint the smoothie hut? We need more stripes.'],
  ['g_ranger', 'Steady and wise', 'Aspen knows every bird, bush and animal track from the jetty to Revolution Ridge.', 'look', 'jetty', 'b_ranger', 'g_explorer', 'That\'s a brown pelican. They dive straight into the water for fish!', 'Leave nature the way you found it. Or better.', 'Listen. You can hear the sea and the wind at the same time.'],
  ['g_engineer', 'Practical and bright', 'Mira fixes the Ferris wheel, the elevator and anything else that squeaks in Bonntown.', 'press', 'motors', 'g_inventor', 'b_engineer', 'The Sunset Wheel has 16 cars. I\'ve oiled every single bolt.', 'If it squeaks, grease it. If it sparks, call me.', 'Engineering is solving puzzles with real stuff.'],
  ['g_mayor', 'Proud and fair', 'Evelyn is Bonntown\'s kid mayor, chosen to help the grown-ups make the town a better place for everyone.', 'clap', 'green', 'b_messenger', 'g_entre', 'Welcome to Bonntown! How can I make your day better?', 'My big plan: a new park with a splash pad next to the Green.', 'A town is only as good as how it treats its neighbors.'],
  ['b_messenger', 'Fast and trusty', 'Eli carries messages across town faster than anyone, on foot or by horse. He knows every shortcut in Old Bonntown.', 'wave', 'green', 'g_spy', 'b_blacksmith', 'Real history: Paul Revere rode to warn that British troops were coming in April 1775.', 'I can get a letter from the Green to the pier in two minutes flat.', 'A message is a promise. You always deliver it.'],
  ['b_mechanic', 'Handy and easygoing', 'Gus works at Bonntown Motors and can tell what\'s wrong with a car just by listening to it.', 'press', 'motors', 'g_racer', 'b_engineer', 'Hear that? That engine is happy. Purring like a cat.', 'Check your tires before a long drive. Always.', 'Come by Motors anytime. Every car there is free to drive.'],
  ['b_explorer', 'Bold and cheerful', 'Kai once camped on the jetty to watch a meteor shower and counted 48 shooting stars.', 'look', 'jetty', 'g_explorer', 'b_ranger', 'Adventure is just a walk where you don\'t know the ending.', 'I found a glass bottle on the jetty. No message inside. Yet.', 'Bring water, a snack and a friend. That\'s the explorer\'s rule.'],
  ['b_captain', 'Steady and proud', 'Captain Owen steers the harbor ferry and can tie 30 different knots with his eyes closed.', 'point', 'pier', 'g_pirate', 'b_historian', 'Red on the left, green on the right. That\'s how boats know which way to go.', 'Never turn your back on the sea. She likes surprises.', 'Want to learn a knot? The bowline is my favorite.'],
  ['b_detective', 'Serious and kind', 'Felix solves mysteries for the Meeting Hall and keeps his clues in a very organized notebook.', 'look', 'hall', 'g_detective', 'b_agent', 'The case of the ticking floorboard. Still open. Very suspicious.', 'Good detectives ask good questions. Bad ones just guess.', 'Have you noticed anything strange near the portal lately?'],
  ['b_inventor', 'Excited and messy', 'Max keeps blowing fuses trying to build a robot dog named Sprocket. Sprocket now barks. Sometimes.', 'press', 'portal', 'g_inventor', 'b_scientist', 'The portal\'s glow is exactly the color of my robot dog\'s eyes. Coincidence?', 'Invention tip: if it doesn\'t work, add a spring.', 'My goggles are on my head. I\'ve been looking for them for an hour.'],
  ['b_architect', 'Dreamy and precise', 'Leo designs beach houses and wants every family in town to have a porch with an ocean view.', 'point', 'lot', 'g_architect', 'b_farmer', 'A good house has big windows and a comfy porch.', 'Build mode on your lot is my happy place.', 'Try putting a window facing the sunset. You\'ll thank me.'],
  ['b_historian', 'Wise and friendly', 'Theo volunteers at the Meeting Hall and can tell a story about every painting on its walls.', 'talk', 'hall', 'g_historian', 'b_captain', 'Real history: thirteen colonies became the first thirteen states.', 'I\'m writing a book about the week the clocks went funny. Chapter one is done!', 'History is just stories that really happened.'],
  ['b_racer', 'Competitive and loyal', 'Dash races at the Stunt Plaza every weekend and gives his trophies to whoever cheered loudest.', 'cheer', 'plaza', 'g_racer', 'b_mechanic', 'Three, two, one, go! Just kidding. But you flinched.', 'Turbo before the ramp. Trust me.', 'The best part of racing is the high fives at the end.'],
  ['b_farmer', 'Warm and hardworking', 'Wyatt grows tomatoes and sunflowers on the beach lots and wakes up before the roosters.', 'wave', 'lot', 'g_rider', 'b_architect', 'Sunflowers turn to follow the sun. Pretty clever for a plant.', 'Want a tomato? I have about three hundred.', 'Plants need sun, water and a little patience.'],
  ['b_agent', 'Cool and calm', 'Agent Rex guards the top floor of Honeynewt Tower. Nobody knows what\'s up there. Not even Rex.', 'look', 'tower', 'g_agent', 'b_detective', 'I could tell you what\'s on the top floor. But then I\'d have to tell everyone.', 'The glass elevator is the fastest way up. And the coolest.', 'Stay alert. Also, stay hydrated.'],
  ['b_rescuer', 'Caring and brave', 'Benji helps the lifeguards and once guided a lost dolphin back out to sea.', 'crouch', 'beach', 'g_rescuer', 'b_ranger', 'The dolphins come close to the pier at sunset. Have you seen them?', 'Always swim near a lifeguard.', 'Animals can tell when you\'re kind. They just know.'],
  ['b_scientist', 'Focused and funny', 'Dr. Arjun studies the stars from the lighthouse and wants to be the first kid to name a comet.', 'look', 'lighthouse', 'g_scientist', 'b_inventor', 'Real science: the Sun is a star, and it\'s about 93 million miles away.', 'The lighthouse lens makes the light reach ships far out at sea.', 'I named a crater on the moon after my cat. Unofficially.'],
  ['b_entre', 'Smart and friendly', 'Miles runs a tiny kite business from a table at Sunny Side Café.', 'talk', 'cafe', 'g_entre', 'b_journalist', 'Kites are 50% off when it\'s not windy. Which is never.', 'My business plan: make people happy, then make kites.', 'Want to be partners? I need someone to test kites.'],
  ['b_blacksmith', 'Strong and gentle', 'Jonah learned metalwork from his grandfather and makes horseshoes, gates and wind chimes on Liberty Green.', 'press', 'green', 'b_messenger', 'b_engineer', 'Real history: colonial blacksmiths made tools, nails and horseshoes by hand.', 'Metal has to be hot to bend. Just like cookies have to be warm to be good.', 'I made the wind chimes by the Meeting Hall. Hear them?'],
  ['b_journalist', 'Lively and honest', 'Ollie reports for the Bonntown Buzz and always checks his facts twice.', 'photo', 'cafe', 'g_journalist', 'b_entre', 'Breaking news: the café smoothie machine is fixed! Again!', 'A good reporter tells the truth, even when it\'s boring.', 'Got a story for me? I\'m all ears.'],
  ['b_ranger', 'Patient and steady', 'Cody guides nature walks and can whistle like six different birds.', 'look', 'jetty', 'g_ranger', 'b_explorer', 'Hear that? That\'s a mockingbird copying a car alarm.', 'Take pictures, leave footprints. That\'s the ranger way.', 'The best time to spot wildlife is early morning.'],
  ['b_artist', 'Laid-back and creative', 'Rafa makes music with headphones on and draws comics about a superhero seagull.', 'dance', 'smoothie', 'g_artist', 'b_journalist', 'My comic hero is Captain Gull. His power is stealing fries. For good.', 'I\'m making a song for The Honeydew. It\'s mostly drums.', 'Everyone\'s an artist. Some people just haven\'t noticed yet.'],
  ['b_engineer', 'Brainy and reliable', 'Sam keeps the streetlights and the time portal\'s power cables running safely.', 'press', 'portal', 'g_engineer', 'b_mechanic', 'The portal uses a lot of power. I check the cables every morning.', 'Safety first. Then fun. Then more safety.', 'Want to see the wiring diagram? It\'s beautiful. Seriously.'],
  ['b_timetraveler', 'Mysterious and kind', 'Atlas stepped out of the time portal one morning and isn\'t sure which year he belongs in.', 'look', 'portal', 'b_inventor', 'g_historian', 'In my other year, smoothies don\'t exist yet. This is the best year.', 'The portal hums louder at night. I think it\'s trying to tell us something.', 'I keep my watch set to two times at once. Very confusing.']
].forEach((a) => { BT.LIVES[a[0]] = { pers: a[1], story: a[2], move: a[3], spot: a[4], friends: [a[5], a[6]], lines: [a[7], a[8], a[9]] }; });
BT.lifeOf = (id) => BT.LIVES[id] || null;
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
/* ===== BONNTOWN world: Downtown 2026 on the Gulf waterfront =====
   A 350 m street grid, a beach with a boardwalk and pier, Liberty Green (where 1776
   and 2026 meet), Honeynewt Tower with its glass elevator, the stunt plaza, Bonntown
   Motors and the boutique you can walk into. Everything is generated in code. */

BT.WORLD = {
  X: [-165, -95, -25, 45, 115, 185], // north-south road centre lines
  Z: [-190, -120, -50, 20, 90], // east-west road centre lines (90 = Ocean Boulevard)
  ROAD: 12, WALK: 4,
  WATER_Y: -0.35,
  BOUNDS: { minx: -430, maxx: 435, minz: -405, maxz: 330 },
  PIER: { x: 80, z0: 104, z1: 252, w: 10, y: 1.6 },
  JETTY: { x: -140, z0: 112, z1: 214 }
};

/* Shop names are all original to Bonntown. */
BT.SHOPS = ['Sunny Side Café', 'Bonntown Boutique', 'Slice of Sunshine', 'Seashell Books', 'Scoop Dreams', 'Pawsome Pets', 'Tidepool Toys', 'Paper Lantern Noodles', 'Bonntown Bakery', 'Tickled Pink Salon', 'The Gearbox', 'Wavelength Records', 'Compass Rose Maps', 'Honeydew Smoothies', 'Starboard Surf Co.', 'Liberty Lanes', 'Honeynewt Tower', 'Bonntown Motors', 'Lighthouse Diner', 'Gulf Breeze Gym', 'Pocket Garden', 'Moonbeam Cinema', 'Copper Kettle Tea', 'Pixel Palace Arcade', 'Your Lot'];

BT.World = function (engine, save) {
  const W = this;
  W.E = engine;
  const S = BT.WORLD;
  W.group = new THREE.Group(); W.group.name = 'world';
  engine.scene.add(W.group);
  W.solids = []; // AABBs: walls and walkable tops
  W.ramps = [];
  W.cells = new Map();
  W.pois = []; // for the map: {x,z,kind,name}
  W.lots = []; // building footprints for the map
  W.palms = [];
  W.lamps = [];
  W.dyn = []; // per-frame animated things
  W.triggers = []; // interactive spots {x,z,r,label,kind,fn}
  W.spawn = { x: 22, z: 104, ry: Math.PI };
  const rnd = BT.RNG(1776);
  const B = new BT.Batch();
  const M = BT.mats;

  /* ---------- collision registry ---------- */
  W.addSolid = function (minx, maxx, minz, maxz, top, opts) {
    const s = { minx, maxx, minz, maxz, top, bottom: (opts && opts.bottom) || 0, walk: !(opts && opts.noWalk), soft: !!(opts && opts.soft), tag: opts && opts.tag };
    W.solids.push(s);
    const c0x = Math.floor(minx / 20), c1x = Math.floor(maxx / 20), c0z = Math.floor(minz / 20), c1z = Math.floor(maxz / 20);
    for (let cx = c0x; cx <= c1x; cx++) for (let cz = c0z; cz <= c1z; cz++) { const k = cx + ',' + cz; if (!W.cells.has(k)) W.cells.set(k, []); W.cells.get(k).push(s); }
    return s;
  };
  W.bounceAt = function (x, z, y) { for (const sd of W.near(x, z, 0.5)) if (sd.tag === 'bounce' && x > sd.minx && x < sd.maxx && z > sd.minz && z < sd.maxz && Math.abs(sd.top - y) < 0.15) return sd; return null; };
  W.near = function (x, z, r) {
    const out = new Set();
    const c0x = Math.floor((x - r) / 20), c1x = Math.floor((x + r) / 20), c0z = Math.floor((z - r) / 20), c1z = Math.floor((z + r) / 20);
    for (let cx = c0x; cx <= c1x; cx++) for (let cz = c0z; cz <= c1z; cz++) { const a = W.cells.get(cx + ',' + cz); if (a) for (const s of a) out.add(s); }
    return out;
  };
  /* ramp: rises along +dir from h0 to h1 over its length */
  W.addRamp = function (x, z, w, len, ry, h1, color, opts) {
    const r = { x, z, w, len, ry, h1, cos: Math.cos(ry), sin: Math.sin(ry), stunt: !(opts && opts.noStunt) };
    W.ramps.push(r);
    // a solid back wall at the high end, so you can't walk through the ramp from behind
    // (kept a little lower than the top so cars driving up the slope never catch on it)
    const ex = x + r.sin * (len / 2 + 0.4), ez = z + r.cos * (len / 2 + 0.4), ax = Math.abs(r.cos) > 0.5;
    if (h1 >= 1.5) W.addSolid(ax ? ex - w / 2 : ex - 0.4, ax ? ex + w / 2 : ex + 0.4, ax ? ez - 0.4 : ez - w / 2, ax ? ez + 0.4 : ez + w / 2, h1 * 0.7, { noWalk: true });
    // wedge geometry
    const g = new THREE.BufferGeometry();
    const hw = w / 2, hl = len / 2;
    const v = [-hw, 0, -hl, hw, 0, -hl, hw, 0, hl, -hw, 0, hl, -hw, h1, hl, hw, h1, hl];
    const idx = [0, 2, 1, 0, 3, 2, 0, 1, 5, 0, 5, 4, 3, 4, 5, 3, 5, 2, 0, 4, 3, 1, 2, 5];
    const pos = []; for (const i of idx) pos.push(v[i * 3], v[i * 3 + 1], v[i * 3 + 2]);
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
    B.add('vc', g, BT.M4(x, 0, z, ry), color || '#f2a33a');
    // stripes on the slope
    for (let i = 0; i < 3; i++) { const t = (i + 0.5) / 3; B.add('vc', new THREE.BoxGeometry(w * 0.98, 0.03, 0.4), BT.M4(x + r.sin * (t - 0.5) * len, h1 * t + 0.03, z + r.cos * (t - 0.5) * len, ry, 1, 1, 1, -Math.atan2(h1, len)), '#ffffff'); }
    return r;
  };
  W.rampHeight = function (x, z) {
    let best = -Infinity, which = null;
    for (const r of W.ramps) {
      const dx = x - r.x, dz = z - r.z;
      const lz = dx * r.sin + dz * r.cos, lx = dx * r.cos - dz * r.sin;
      if (Math.abs(lx) <= r.w / 2 && Math.abs(lz) <= r.len / 2) { const h = ((lz + r.len / 2) / r.len) * r.h1; if (h > best) { best = h; which = r; } }
    }
    return [best, which];
  };
  /* natural ground: city at 0, beach sloping into the Gulf, hills at the edges */
  W.terrain = BT.terrainHeight; // see 41-districts.js
  /* highest walkable surface at (x,z) not above refY + step */
  W.groundAt = function (x, z, refY, step) {
    step = step === undefined ? 0.6 : step;
    let y = W.terrain(x, z);
    const [rh] = W.rampHeight(x, z); if (rh > y && rh <= refY + step + 0.6) y = rh;
    for (const s of W.near(x, z, 0)) {
      if (!s.walk) continue;
      if (x >= s.minx && x <= s.maxx && z >= s.minz && z <= s.maxz && s.top <= refY + step && s.top > y) y = s.top;
    }
    if (W.elevator && W.elevator.contains(x, z) && W.elevator.y <= refY + step && W.elevator.y > y) y = W.elevator.y;
    return y;
  };
  /* push a circle out of anything taller than a step */
  W.collide = function (pos, r, feetY, height, step, onHit) {
    step = step === undefined ? 0.5 : step;
    let hit = false;
    for (const s of W.near(pos.x, pos.z, r + 1)) {
      if (s.top <= feetY + step || s.bottom >= feetY + height) continue;
      const cx = clamp(pos.x, s.minx, s.maxx), cz = clamp(pos.z, s.minz, s.maxz);
      let dx = pos.x - cx, dz = pos.z - cz;
      const d2 = dx * dx + dz * dz;
      if (d2 >= r * r) continue;
      if (d2 < 1e-8) { // centre inside the box: leave by the nearest side
        const o = [pos.x - s.minx, s.maxx - pos.x, pos.z - s.minz, s.maxz - pos.z];
        const m = Math.min(...o);
        if (m === o[0]) pos.x = s.minx - r; else if (m === o[1]) pos.x = s.maxx + r; else if (m === o[2]) pos.z = s.minz - r; else pos.z = s.maxz + r;
        hit = true; if (onHit) onHit(s, m === o[0] || m === o[1] ? 1 : 0, m === o[2] || m === o[3] ? 1 : 0);
        continue;
      }
      const d = Math.sqrt(d2), push = r - d;
      dx /= d; dz /= d; pos.x += dx * push; pos.z += dz * push;
      hit = true; if (onHit) onHit(s, dx, dz);
    }
    const b = S.BOUNDS;
    if (pos.x < b.minx) { pos.x = b.minx; hit = true; } if (pos.x > b.maxx) { pos.x = b.maxx; hit = true; }
    if (pos.z < b.minz) { pos.z = b.minz; hit = true; } if (pos.z > b.maxz) { pos.z = b.maxz; hit = true; }
    return hit;
  };
  /* camera ray vs boxes: returns fraction (0..1) of the free path */
  W.rayFree = function (ax, ay, az, bx, by, bz) {
    let tmin = 1;
    const dx = bx - ax, dy = by - ay, dz = bz - az;
    const cand = W.near((ax + bx) / 2, (az + bz) / 2, Math.hypot(dx, dz) / 2 + 1);
    for (const s of cand) {
      if (s.top < 1.2) continue;
      let t0 = 0, t1 = 1;
      const ax3 = [[ax, dx, s.minx, s.maxx], [ay, dy, s.bottom, s.top], [az, dz, s.minz, s.maxz]];
      let ok = true;
      for (const [o, d, lo, hi] of ax3) {
        if (Math.abs(d) < 1e-9) { if (o < lo || o > hi) { ok = false; break; } continue; }
        let ta = (lo - o) / d, tb = (hi - o) / d; if (ta > tb) [ta, tb] = [tb, ta];
        t0 = Math.max(t0, ta); t1 = Math.min(t1, tb); if (t0 > t1) { ok = false; break; }
      }
      if (ok && t0 < tmin) tmin = t0;
    }
    return tmin;
  };

  /* ---------- sky, sun and lights ---------- */
  const skyGeo = new THREE.SphereGeometry(1, 32, 16);
  const skyCol = new Float32Array(skyGeo.attributes.position.count * 3);
  skyGeo.setAttribute('color', new THREE.BufferAttribute(skyCol, 3));
  W.sky = new THREE.Mesh(skyGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  W.sky.renderOrder = -10; W.sky.frustumCulled = false; W.sky.scale.setScalar(engine.q.far * 0.9);
  engine.scene.add(W.sky);
  W.sun = new THREE.DirectionalLight(0xfff1dc, 2.6);
  W.sun.castShadow = true;
  W.sun.shadow.bias = -0.0004; W.sun.shadow.normalBias = 0.03;
  const sc = W.sun.shadow.camera; sc.left = -55; sc.right = 55; sc.top = 55; sc.bottom = -55; sc.near = 1; sc.far = 260;
  engine.scene.add(W.sun); engine.scene.add(W.sun.target);
  W.hemi = new THREE.HemisphereLight(0xbfe3ff, 0xc8b38a, 0.9);
  engine.scene.add(W.hemi);
  engine.scene.fog = new THREE.FogExp2(0xbfdff2, engine.q.fog);
  const sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: BT.tex.glow, color: 0xfff6d8, fog: false, depthWrite: false, blending: THREE.AdditiveBlending }));
  sunDisc.scale.set(90, 90, 1); engine.scene.add(sunDisc); W.sunDisc = sunDisc;
  BT.bus.on('quality', (q) => { W.sky.scale.setScalar(q.far * 0.9); const s2 = q.shadowSize || 512; if (W.sun.shadow.mapSize.x !== s2) { W.sun.shadow.mapSize.set(s2, s2); if (W.sun.shadow.map) { W.sun.shadow.map.dispose(); W.sun.shadow.map = null; } } });
  W.sun.shadow.mapSize.set(engine.q.shadowSize || 512, engine.q.shadowSize || 512);

  /* ---------- terrain and sea ---------- */
  {
    const g = new THREE.PlaneGeometry(900, 900, 150, 150);
    g.rotateX(-Math.PI / 2);
    const p = g.attributes.position; const col = new Float32Array(p.count * 3);
    const sand = new THREE.Color('#ffffff'), grass = new THREE.Color('#8fcf6a'), wet = new THREE.Color('#c9b89a'), deep = new THREE.Color('#9ab0a0');
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i) + 40; p.setZ(i, z);
      const y = W.terrain(x, z) - 0.05; p.setY(i, y);
      let c = z > 108 ? (y < -0.4 ? (y < -1.5 ? deep : wet) : sand) : grass;
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 110, uv.getY(i) * 110);
    g.computeVertexNormals();
    const terr = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: BT.tex.sand, vertexColors: true, roughness: 1 }));
    terr.receiveShadow = true; terr.name = 'terrain'; W.group.add(terr);
    const wg = new THREE.PlaneGeometry(2400, 1400, 1, 1); wg.rotateX(-Math.PI / 2);
    const water = new THREE.Mesh(wg, M.water); water.position.set(0, S.WATER_Y, 760); water.name = 'sea'; water.receiveShadow = true;
    W.group.add(water); W.water = water;
    // shore foam line
    const foam = new THREE.Mesh(new THREE.PlaneGeometry(900, 3, 1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45, depthWrite: false }));
    foam.position.set(0, S.WATER_Y + 0.03, 146); W.group.add(foam); W.foam = foam;
  }

  /* ---------- roads, sidewalks, intersections ---------- */
  const X = S.X, Z = S.Z, RW = S.ROAD, SW = S.WALK, half = RW / 2;
  const x0 = X[0], x1 = X[X.length - 1], z0 = Z[0], z1 = Z[Z.length - 1];
  const roadPiece = (cx, cz, len, alongX) => {
    const g = new THREE.PlaneGeometry(RW, len); g.rotateX(-Math.PI / 2);
    const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i), uv.getY(i) * (len / RW));
    B.add('road', g, BT.M4(cx, 0.02, cz, alongX ? Math.PI / 2 : 0));
  };
  for (const z of Z) for (let i = 0; i < X.length - 1; i++) { const a = X[i] + half, b = X[i + 1] - half; roadPiece((a + b) / 2, z, b - a, true); }
  for (const x of X) for (let j = 0; j < Z.length - 1; j++) { const a = Z[j] + half, b = Z[j + 1] - half; roadPiece(x, (a + b) / 2, b - a, false); }
  // stubs that lead out of town (closed for now)
  for (const z of Z.slice(0, 4)) { roadPiece(x0 - half - 15, z, 30, true); roadPiece(x1 + half + 15, z, 30, true); }
  for (const x of X) { roadPiece(x, z0 - half - 15, 30, false); }
  for (const x of X) for (const z of Z) {
    B.add('asphalt', new THREE.PlaneGeometry(RW, RW).rotateX(-Math.PI / 2), BT.M4(x, 0.021, z));
    // crosswalks on all four sides
    for (const [dx, dz, r] of [[0, -half - 1.5, 0], [0, half + 1.5, 0], [-half - 1.5, 0, Math.PI / 2], [half + 1.5, 0, Math.PI / 2]]) {
      if ((x === x0 && dx < 0) || (x === x1 && dx > 0) || (z === z0 && dz < 0)) continue;
      const g = new THREE.PlaneGeometry(RW, 3).rotateX(-Math.PI / 2);
      B.add('cross', g, BT.M4(x + dx, 0.025, z + dz, r));
    }
  }
  // blocks: each is a sidewalk ring with a raised inner lot
  W.blocks = [];
  for (let i = 0; i < X.length - 1; i++) for (let j = 0; j < Z.length - 1; j++) {
    const bx0 = X[i] + half, bx1 = X[i + 1] - half, bz0 = Z[j] + half, bz1 = Z[j + 1] - half;
    const g = BT.boxUV(bx1 - bx0, 0.16, bz1 - bz0, 2, 2);
    B.add('sidewalk', g, BT.M4((bx0 + bx1) / 2, 0.08, (bz0 + bz1) / 2));
    W.addSolid(bx0, bx1, bz0, bz1, 0.16, { tag: 'walk' });
    W.blocks.push({ i, j, x0: bx0 + SW, x1: bx1 - SW, z0: bz0 + SW, z1: bz1 - SW });
  }
  // Ocean Boulevard south sidewalk and the boardwalk
  { const zA = z1 + half, zB = zA + SW; const g = BT.boxUV(x1 - x0 + RW, 0.16, SW, 2, 2); B.add('sidewalk', g, BT.M4((x0 + x1) / 2, 0.08, (zA + zB) / 2)); W.addSolid(x0 - half, x1 + half, zA, zB, 0.16);
    const bw0 = zB, bw1 = zB + 10; const g2 = BT.boxUV(x1 - x0 + RW, 0.35, 10, 4, 4); B.add('planks', g2, BT.M4((x0 + x1) / 2, 0.175, (bw0 + bw1) / 2)); W.addSolid(x0 - half, x1 + half, bw0, bw1, 0.35, { tag: 'boardwalk' });
    // railing posts along the sand side, with gaps for steps
    for (let x = x0; x <= x1; x += 4) { if (Math.abs(x - 25) < 8 || Math.abs(x - S.PIER.x) < 8 || Math.abs(x + 95) < 6 || Math.abs(x - 150) < 6 || Math.abs(x - S.JETTY.x) < 6) continue; B.add('vc', new THREE.BoxGeometry(0.15, 1, 0.15), BT.M4(x, 0.85, bw1 - 0.2), '#fff6ea'); B.add('vc', new THREE.BoxGeometry(4, 0.1, 0.12), BT.M4(x + 2, 1.3, bw1 - 0.2), '#fff6ea'); }
    W.boardwalk = { z0: bw0, z1: bw1 };
  }

  /* ---------- buildings ---------- */
  const facadeFor = (zone) => zone === 'north' ? rnd.pick(['glass', 'glass', 'teal', 'white', 'lavender']) : zone === 'mid' ? rnd.pick(['white', 'butter', 'glass', 'lavender', 'coral', 'mint', 'teal']) : rnd.pick(['coral', 'mint', 'butter', 'lavender', 'white']);
  let shopIdx = 0;
  const signAtlas = BT.makeSignAtlas(BT.SHOPS);
  W.signAtlas = signAtlas;
  W.addSign = function (name, x, y, z, ry, w) {
    const k = BT.SHOPS.indexOf(name); if (k < 0) return;
    const g = new THREE.PlaneGeometry(w || 6, (w || 6) / 6);
    const uv = g.attributes.uv; const cols = 2, rows = 16; const cx = k % cols, cy = Math.floor(k / cols);
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (cx + uv.getX(i)) / cols, 1 - (cy + 1 - uv.getY(i)) / rows);
    B.add('sign', g, BT.M4(x, y, z, ry));
  };
  W.building = function (bx0, bx1, bz0, bz1, h, fkey, opts) {
    opts = opts || {};
    const w = bx1 - bx0, d = bz1 - bz0, cx = (bx0 + bx1) / 2, cz = (bz0 + bz1) / 2;
    B.add('f_' + fkey, BT.boxUV(w, h, d, 16, 14), BT.M4(cx, h / 2 + 0.16, cz));
    B.add(opts.tiles ? 'tiles' : 'roof', BT.boxUV(w + 0.4, 0.4, d + 0.4, 4, 4), BT.M4(cx, h + 0.36, cz));
    // parapet
    if (!opts.tiles) for (const [px, pz, pw, pd] of [[cx, bz0, w + 0.4, 0.3], [cx, bz1, w + 0.4, 0.3], [bx0, cz, 0.3, d + 0.4], [bx1, cz, 0.3, d + 0.4]]) B.add('vc', new THREE.BoxGeometry(pw, 0.8, pd), BT.M4(px, h + 0.9, pz), '#e8e2d6');
    // rooftop details
    if (!opts.tiles && !opts.bare) { const n = rnd.int(1, 3); for (let i = 0; i < n; i++) { const ax = rnd.range(bx0 + 2, bx1 - 3), az = rnd.range(bz0 + 2, bz1 - 3); B.add('vc', new THREE.BoxGeometry(2, 1.2, 1.6), BT.M4(ax, h + 1.2, az), '#b8bcc0'); W.addSolid(ax - 1, ax + 1, az - 0.8, az + 0.8, h + 1.8); }
      if (h > 18 && rnd.chance(0.35)) { const ax = rnd.range(bx0 + 3, bx1 - 3), az = rnd.range(bz0 + 3, bz1 - 3); B.add('vc', new THREE.CylinderGeometry(1.4, 1.4, 2.6, 12), BT.M4(ax, h + 3.6, az), '#8a5a3a'); B.add('vc', new THREE.ConeGeometry(1.6, 1, 12), BT.M4(ax, h + 5.4, az), '#5a3a22'); for (const o of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) B.add('vc', new THREE.BoxGeometry(0.15, 2.4, 0.15), BT.M4(ax + o[0], h + 1.4, az + o[1]), '#4a4a52'); W.addSolid(ax - 1.4, ax + 1.4, az - 1.4, az + 1.4, h + 4.9); } }
    W.addSolid(bx0, bx1, bz0, bz1, h + 0.56, { tag: opts.tag || 'building' });
    for (const [ax, az, aw, ry] of [[cx, bz1 + 0.8, w + 1.6, 0], [cx, bz0 - 0.8, w + 1.6, Math.PI], [bx1 + 0.8, cz, d + 1.6, Math.PI / 2], [bx0 - 0.8, cz, d + 1.6, -Math.PI / 2]]) B.add('ao', new THREE.PlaneGeometry(aw, 1.6).rotateX(-Math.PI / 2), BT.M4(ax, 0.175, az, ry));
    W.lots.push({ x0: bx0, x1: bx1, z0: bz0, z1: bz1, h, kind: opts.kind || 'building', name: opts.name });
    // storefront on the street side
    if (opts.front) {
      const [fside, name] = opts.front;
      const fz = fside === 's' ? bz1 : fside === 'n' ? bz0 : null, fx = fside === 'e' ? bx1 : fside === 'w' ? bx0 : null;
      const ry = fside === 's' ? 0 : fside === 'n' ? Math.PI : fside === 'e' ? Math.PI / 2 : -Math.PI / 2;
      const len = fz !== null ? w : d;
      const px = fx !== null ? fx : cx, pz = fz !== null ? fz : cz;
      const ox = Math.sin(ry) * 0.12, oz = Math.cos(ry) * 0.12;
      B.add('glassShop', new THREE.BoxGeometry(len * 0.8, 3.2, 0.1), BT.M4(px + ox, 1.8, pz + oz, ry));
      B.add('vc', new THREE.BoxGeometry(len * 0.84, 0.25, 0.25), BT.M4(px + ox, 3.5, pz + oz, ry), '#ffffff');
      // awning
      const aw = new THREE.BoxGeometry(len * 0.8, 0.08, 1.6);
      B.add('vc', aw, BT.M4(px + Math.sin(ry) * 0.9, 3.9, pz + Math.cos(ry) * 0.9, ry, 1, 1, 1, 0.25), opts.awning || BT.FACADES[fkey].awning || '#e0574a');
      if (name) W.addSign(name, px + Math.sin(ry) * 0.2, 4.6, pz + Math.cos(ry) * 0.2, ry, Math.min(9, len * 0.7));
    }
  };

  for (const blk of W.blocks) {
    const key = blk.i + ',' + blk.j;
    const zone = blk.j === 0 ? 'north' : blk.j === 3 ? 'beach' : 'mid';
    if (key === '2,2') continue; // Liberty Green
    if (key === '1,1') continue; // Honeynewt Tower block
    if (key === '3,1') continue; // stunt plaza
    if (key === '4,0') continue; // Bonntown Motors
    if (key === '2,3') continue; // café and boutique
    if (key === '0,3') continue; // Your Lot: the player's own place to build
    // subdivide into lots
    const lots = [];
    const splitX = rnd.chance(0.75), splitZ = rnd.chance(0.75);
    const mx = splitX ? rnd.range(blk.x0 + 18, blk.x1 - 18) : null, mz = splitZ ? rnd.range(blk.z0 + 18, blk.z1 - 18) : null;
    const xs = mx ? [[blk.x0, mx - 1], [mx + 1, blk.x1]] : [[blk.x0, blk.x1]];
    const zs = mz ? [[blk.z0, mz - 1], [mz + 1, blk.z1]] : [[blk.z0, blk.z1]];
    for (const a of xs) for (const b of zs) lots.push([a[0], a[1], b[0], b[1]]);
    for (const [lx0, lx1, lz0, lz1] of lots) {
      const h = zone === 'north' ? rnd.range(28, 70) : zone === 'mid' ? rnd.range(13, 34) : rnd.range(8, 17);
      const fk = facadeFor(zone);
      // street-facing storefront where the lot touches a road edge
      let front = null;
      if (Math.abs(lz1 - blk.z1) < 0.5) front = ['s', null]; else if (Math.abs(lz0 - blk.z0) < 0.5) front = ['n', null];
      if (front && shopIdx < 13 && rnd.chance(0.8)) { const pool = ['Slice of Sunshine', 'Seashell Books', 'Scoop Dreams', 'Pawsome Pets', 'Tidepool Toys', 'Paper Lantern Noodles', 'Bonntown Bakery', 'Tickled Pink Salon', 'Wavelength Records', 'Compass Rose Maps', 'Starboard Surf Co.', 'Moonbeam Cinema', 'Copper Kettle Tea', 'Pixel Palace Arcade', 'Gulf Breeze Gym', 'Pocket Garden']; front[1] = pool[shopIdx % pool.length]; shopIdx++; }
      W.building(lx0, lx1, lz0, lz1, h, fk, { front, kind: 'building' });
    }
  }
  // pass-through alleys between split lots stay open, so the town can be explored on foot

  /* ---------- Liberty Green: the 1776 corner of town ---------- */
  {
    const b = W.blocks.find((q) => q.i === 2 && q.j === 2);
    const cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2;
    B.add('grass', BT.boxUV(b.x1 - b.x0, 0.22, b.z1 - b.z0, 6, 6), BT.M4(cx, 0.11, cz));
    W.addSolid(b.x0, b.x1, b.z0, b.z1, 0.22);
    // brick paths
    B.add('vc', new THREE.BoxGeometry(4, 0.05, b.z1 - b.z0), BT.M4(cx, 0.25, cz), '#c98a6a');
    B.add('vc', new THREE.BoxGeometry(b.x1 - b.x0, 0.05, 4), BT.M4(cx, 0.25, cz + 8), '#c98a6a');
    // the Liberty Meeting Hall
    const hx0 = cx - 11, hx1 = cx + 11, hz0 = b.z0 + 3, hz1 = b.z0 + 17;
    W.building(hx0, hx1, hz0, hz1, 9, 'brick', { tiles: true, kind: 'landmark', name: 'Liberty Meeting Hall', tag: 'hall' });
    // pitched roof
    const roofG = new THREE.CylinderGeometry(8.2, 8.2, 22.6, 3, 1); roofG.rotateZ(Math.PI / 2); roofG.rotateX(-Math.PI / 2); roofG.scale(1, 0.4, 0.98);
    B.add('vc', roofG, BT.M4(cx, 11.24, (hz0 + hz1) / 2), '#5a3a2e');
    // portico with white columns and pediment
    for (let i = 0; i < 6; i++) { const x = cx - 6.25 + i * 2.5; B.add('vc', new THREE.CylinderGeometry(0.42, 0.48, 7, 12), BT.M4(x, 3.9, hz1 + 2.4), '#fbf7ee'); W.addSolid(x - 0.45, x + 0.45, hz1 + 1.95, hz1 + 2.85, 7.5); }
    B.add('vc', new THREE.BoxGeometry(15.5, 0.6, 3.6), BT.M4(cx, 7.7, hz1 + 2.3), '#fbf7ee');
    const ped = new THREE.CylinderGeometry(4.6, 4.6, 15.5, 3, 1); ped.rotateZ(Math.PI / 2); ped.rotateX(-Math.PI / 2); ped.scale(1, 0.3, 0.12);
    B.add('vc', ped, BT.M4(cx, 8.7, hz1 + 2.6), '#fbf7ee');
    B.add('vc', new THREE.BoxGeometry(16, 0.5, 4.6), BT.M4(cx, 0.45, hz1 + 2.3), '#e8e2d6'); W.addSolid(cx - 8, cx + 8, hz1, hz1 + 4.6, 0.7);
    // clock tower
    B.add('vc', new THREE.BoxGeometry(4, 6, 4), BT.M4(cx, 14 + 3, (hz0 + hz1) / 2), '#fbf7ee');
    B.add('vc', new THREE.CylinderGeometry(1.6, 2.2, 3, 8), BT.M4(cx, 21.5, (hz0 + hz1) / 2), '#fbf7ee');
    B.add('vc', new THREE.ConeGeometry(1.8, 4.5, 8), BT.M4(cx, 25.2, (hz0 + hz1) / 2), '#3a6a5a');
    B.add('vc', new THREE.SphereGeometry(0.35, 10, 8), BT.M4(cx, 27.7, (hz0 + hz1) / 2), '#d4af37');
    W.clockFace = BT.makeClock(); const cf = new THREE.Mesh(new THREE.CircleGeometry(1.45, 32), W.clockFace.mat); cf.position.set(cx, 17.5, (hz0 + hz1) / 2 + 2.02); W.group.add(cf);
    W.pois.push({ x: cx, z: hz1 + 6, kind: 'hall', name: 'Liberty Meeting Hall' });
    // the time portal arch (the Time Bureau's first clue)
    const px = cx + 14, pz = cz + 14;
    const arch = new THREE.Group(); arch.position.set(px, 0.22, pz);
    const ringMat = new THREE.MeshStandardMaterial({ color: 0x6af0ff, emissive: 0x38c8ff, emissiveIntensity: 1.6, roughness: 0.3, metalness: 0.2 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.28, 12, 48), ringMat); ring.position.y = 2.9; arch.add(ring);
    const inner = new THREE.Mesh(new THREE.CircleGeometry(2.4, 40), new THREE.MeshBasicMaterial({ color: 0x9ff4ff, transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false }));
    inner.position.y = 2.9; arch.add(inner);
    for (const s of [-1, 1]) { const st = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.4, 0.9), new THREE.MeshStandardMaterial({ color: 0x9a8a78, roughness: 0.9 })); st.position.set(s * 2.6, 0.7, 0); arch.add(st); }
    W.group.add(arch); W.portal = { arch, ring, inner, x: px, z: pz };
    W.pois.push({ x: px, z: pz, kind: 'portal', name: 'Time portal' });
    // statue on a plinth: a lantern, the town's symbol
    B.add('vc', new THREE.BoxGeometry(2.2, 1.6, 2.2), BT.M4(cx, 1, cz + 8), '#d8d0c0'); W.addSolid(cx - 1.1, cx + 1.1, cz + 6.9, cz + 9.1, 1.8);
    B.add('vcShiny', new THREE.CylinderGeometry(0.5, 0.7, 1.4, 6), BT.M4(cx, 2.5, cz + 8), '#d4af37');
    B.add('vcShiny', new THREE.ConeGeometry(0.75, 0.8, 6), BT.M4(cx, 3.6, cz + 8), '#d4af37');
    // trees and benches
    for (let i = 0; i < 10; i++) { const tx = rnd.range(b.x0 + 3, b.x1 - 3), tz = rnd.range(cz + 2, b.z1 - 3); if (Math.abs(tx - cx) < 4 || Math.abs(tz - cz - 8) < 4 || dist2(tx, tz, px, pz) < 30) continue; W.tree(tx, tz, 0.22); }
    for (const [bx, bz, r] of [[cx - 5, cz + 4, 0], [cx + 5, cz + 4, 0], [cx - 5, cz + 12, Math.PI], [cx + 5, cz + 12, Math.PI]]) W.bench(bx, bz, r, 0.22);
    W.libertyGreen = { cx, cz, hallDoor: { x: cx, z: hz1 + 4.8 } };
  }

  /* ---------- Honeynewt Tower and its glass elevator ---------- */
  {
    const b = W.blocks.find((q) => q.i === 1 && q.j === 1);
    const tx0 = b.x0 + 12, tx1 = b.x1 - 12, tz0 = b.z0 + 10, tz1 = b.z1 - 14;
    const H = 62;
    W.building(tx0, tx1, tz0, tz1, H, 'glass', { kind: 'landmark', name: 'Honeynewt Tower', front: ['s', 'Honeynewt Tower'], bare: true });
    // crown and helipad
    B.add('vc', new THREE.CylinderGeometry(4.5, 4.5, 0.2, 24), BT.M4((tx0 + tx1) / 2, H + 0.7, (tz0 + tz1) / 2), '#3a3e46');
    B.add('vc', new THREE.TorusGeometry(3.4, 0.15, 6, 32).rotateX(Math.PI / 2), BT.M4((tx0 + tx1) / 2, H + 0.82, (tz0 + tz1) / 2), '#ffd23c');
    // honeycomb plaza in front
    B.add('vc', new THREE.BoxGeometry(b.x1 - b.x0, 0.05, 12), BT.M4((b.x0 + b.x1) / 2, 0.19, b.z1 - 6), '#e8dcc0');
    // elevator shaft on the east face
    const ex = tx1 + 1.7, ez = (tz0 + tz1) / 2 + 4;
    B.add('vc', new THREE.BoxGeometry(0.3, H + 2, 0.3), BT.M4(ex - 1.5, (H + 2) / 2, ez - 1.5), '#dfe8ee');
    B.add('vc', new THREE.BoxGeometry(0.3, H + 2, 0.3), BT.M4(ex + 1.5, (H + 2) / 2, ez - 1.5), '#dfe8ee');
    B.add('vc', new THREE.BoxGeometry(0.3, H + 2, 0.3), BT.M4(ex - 1.5, (H + 2) / 2, ez + 1.5), '#dfe8ee');
    B.add('vc', new THREE.BoxGeometry(0.3, H + 2, 0.3), BT.M4(ex + 1.5, (H + 2) / 2, ez + 1.5), '#dfe8ee');
    // walkway from the elevator top onto the roof
    B.add('vc', new THREE.BoxGeometry(2, 0.3, 3), BT.M4(tx1 + 0.3, H + 0.45, ez), '#dfe8ee'); W.addSolid(tx1 - 0.5, tx1 + 1.3, ez - 1.5, ez + 1.5, H + 0.6);
    const car = new THREE.Group();
    const floor = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.2, 2.8), new THREE.MeshStandardMaterial({ color: 0xdfe8ee, roughness: 0.4, metalness: 0.4 }));
    floor.castShadow = true; car.add(floor);
    const glassBox = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.6, 2.8), new THREE.MeshStandardMaterial({ color: 0x9fd8ff, transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.3, side: THREE.DoubleSide, depthWrite: false }));
    glassBox.position.y = 1.4; car.add(glassBox);
    const top = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.25, 2.9), floor.material); top.position.y = 2.8; car.add(top);
    car.position.set(ex, 0.26, ez); W.group.add(car);
    W.elevator = { car, x: ex, z: ez, y: 0.26, target: 0.26, low: 0.26, high: H + 0.6, moving: false,
      contains(x, z) { return Math.abs(x - this.x) < 1.35 && Math.abs(z - this.z) < 1.35; } };
    W.pois.push({ x: ex, z: ez, kind: 'elevator', name: 'Glass elevator' });
    W.tower = { x0: tx0, x1: tx1, z0: tz0, z1: tz1, H };
    // garden planters
    for (let i = 0; i < 4; i++) W.palm(b.x0 + 4 + i * 14, b.z1 - 3, 0.16);
  }

  /* ---------- stunt plaza ---------- */
  {
    const b = W.blocks.find((q) => q.i === 3 && q.j === 1);
    const cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2;
    B.add('asphalt', BT.boxUV(b.x1 - b.x0, 0.2, b.z1 - b.z0, 6, 6), BT.M4(cx, 0.1, cz)); W.addSolid(b.x0, b.x1, b.z0, b.z1, 0.2, { tag: 'plaza' });
    // painted ring
    B.add('vc', new THREE.RingGeometry(14, 15, 48).rotateX(-Math.PI / 2), BT.M4(cx, 0.21, cz), '#ffd23c');
    W.addRamp(cx - 12, cz, 6, 10, Math.PI / 2, 2.4, '#ff8a3d');
    W.addRamp(cx + 12, cz, 6, 10, -Math.PI / 2, 2.4, '#2fb6d8');
    W.addRamp(cx, cz - 14, 7, 12, 0, 3.2, '#ff6fae');
    W.addRamp(cx, cz + 16, 5, 8, Math.PI, 1.8, '#7ad04a');
    // a ledge with a honeycomb on top, reached by the small ramp
    B.add('vc', BT.boxUV(6, 3, 6, 1, 1), BT.M4(b.x1 - 6, 1.7, b.z0 + 6), '#c8c0b0'); W.addSolid(b.x1 - 9, b.x1 - 3, b.z0 + 3, b.z0 + 9, 3.2);
    W.addRamp(b.x1 - 6, b.z0 + 13.5, 4, 9, Math.PI, 3.1, '#c8c0b0', { noStunt: true });
    W.pois.push({ x: cx, z: cz, kind: 'stunt', name: 'Stunt Plaza' });
    W.plaza = { cx, cz, b };
  }

  /* ---------- Bonntown Motors (pick any car, it's all free) ---------- */
  {
    const b = W.blocks.find((q) => q.i === 4 && q.j === 0);
    W.building(b.x0 + 4, b.x1 - 4, b.z0 + 2, b.z0 + 18, 8, 'white', { front: ['s', 'Bonntown Motors'], kind: 'landmark', name: 'Bonntown Motors', awning: '#2fb6d8' });
    B.add('asphalt', BT.boxUV(b.x1 - b.x0, 0.2, b.z1 - b.z0 - 20, 6, 6), BT.M4((b.x0 + b.x1) / 2, 0.1, (b.z0 + 20 + b.z1) / 2)); W.addSolid(b.x0, b.x1, b.z0 + 18, b.z1, 0.2);
    for (let i = 0; i < 6; i++) B.add('vc', new THREE.BoxGeometry(0.15, 0.02, 5), BT.M4(b.x0 + 6 + i * 7.5, 0.22, b.z1 - 8), '#ffffff');
    // flags
    for (let i = 0; i < 5; i++) { const fx = b.x0 + 4 + i * 10.5; B.add('vc', new THREE.CylinderGeometry(0.08, 0.08, 7, 6), BT.M4(fx, 3.5, b.z1 - 1), '#dfe8ee'); B.add('vc', new THREE.BoxGeometry(0.05, 1.2, 1.8), BT.M4(fx, 6.4, b.z1 - 0.1), ['#ff6fae', '#2fb6d8', '#ffd23c', '#7ad04a', '#ff8a3d'][i]); }
    W.motors = { b, slots: [0, 1, 2, 3, 4, 5].map((i) => ({ x: b.x0 + 9.75 + i * 7.5 - 3.75, z: b.z1 - 8, ry: Math.PI })) };
    W.pois.push({ x: (b.x0 + b.x1) / 2, z: b.z1 - 6, kind: 'motors', name: 'Bonntown Motors' });
  }

  /* ---------- Your Lot: a beach-side plot where the player builds a home ---------- */
  {
    const b = W.blocks.find((q) => q.i === 0 && q.j === 3);
    const cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2;
    B.add('grass', BT.boxUV(b.x1 - b.x0, 0.22, b.z1 - b.z0, 6, 6), BT.M4(cx, 0.11, cz));
    W.addSolid(b.x0, b.x1, b.z0, b.z1, 0.22);
    // a path from the street to the middle of the lot
    B.add('vc', new THREE.BoxGeometry(3, 0.04, (b.z1 - cz)), BT.M4(cx, 0.24, (b.z1 + cz) / 2), '#e6d6b0');
    // low picket fence around the edge, open at the front path
    for (const [x0, z0, x1, z1] of [[b.x0, b.z0, b.x1, b.z0], [b.x0, b.z0, b.x0, b.z1], [b.x1, b.z0, b.x1, b.z1], [b.x0, b.z1, cx - 2.5, b.z1], [cx + 2.5, b.z1, b.x1, b.z1]]) {
      const len = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(x1 - x0, z1 - z0);
      B.add('vc', new THREE.BoxGeometry(0.08, 0.08, len), BT.M4((x0 + x1) / 2, 0.75, (z0 + z1) / 2, ry), '#ffffff');
      for (let t = 0; t <= len; t += 0.9) B.add('vc', new THREE.BoxGeometry(0.1, 0.9, 0.04), BT.M4(x0 + (x1 - x0) * (t / len), 0.67, z0 + (z1 - z0) * (t / len), ry), '#ffffff');
    }
    W.homeLot = { x0: b.x0 + 1, x1: b.x1 - 1, z0: b.z0 + 1, z1: b.z1 - 1, y: 0.22, cx, cz, gate: { x: cx, z: b.z1 + 1.5 } };
    W.addSign('Your Lot', cx + 4.5, 2.2, b.z1 + 0.25, 0, 4);
    W.lots.push({ x0: b.x0, x1: b.x1, z0: b.z0, z1: b.z1, h: 0.2, kind: 'home', name: 'Your Lot' });
    W.pois.push({ x: cx, z: b.z1 + 2, kind: 'home', name: 'Your Lot' });
  }

  /* ---------- café, boutique and the beach block ---------- */
  {
    const b = W.blocks.find((q) => q.i === 2 && q.j === 3);
    // boutique (enterable) on the west half, café on the east half
    W.building(b.x0, b.x0 + 22, b.z0 + 10, b.z1, 11, 'lavender', { front: ['s', 'Bonntown Boutique'], kind: 'shop', name: 'Bonntown Boutique', awning: '#ff6fae' });
    W.building(b.x0 + 26, b.x1, b.z0 + 14, b.z1 - 8, 10, 'butter', { front: ['s', 'Sunny Side Café'], kind: 'shop', name: 'Sunny Side Café', awning: '#e8a23a' });
    W.building(b.x0, b.x1, b.z0, b.z0 + 8, 16, 'white', { kind: 'building' });
    // boutique door
    W.boutiqueDoor = { x: b.x0 + 11, z: b.z1 + 1.2 };
    B.add('vc', new THREE.BoxGeometry(2.2, 3, 0.15), BT.M4(b.x0 + 11, 1.66, b.z1 + 0.08), '#ff6fae');
    W.pois.push({ x: b.x0 + 11, z: b.z1 + 2, kind: 'shop', name: 'Bonntown Boutique' });
    // café patio
    const pz = b.z1 - 4;
    for (let i = 0; i < 3; i++) { const tx = b.x0 + 29 + i * 6.5; W.cafeTable(tx, pz); }
    W.cafe = { x: b.x0 + 36, z: pz };
    W.pois.push({ x: b.x0 + 36, z: pz, kind: 'cafe', name: 'Sunny Side Café' });
    W.spawn = { x: b.x0 + 24, z: b.z1 + 2.5, ry: 0 };
  }

  /* ---------- the beach: boardwalk shops, umbrellas, lifeguard tower, pier, jetty ---------- */
  {
    const bw = W.boardwalk;
    // Honeydew Smoothies hut on the boardwalk
    const hx = 26, hz = bw.z1 + 6;
    B.add('vc', new THREE.BoxGeometry(5, 2.6, 3.6), BT.M4(hx, 1.6, hz), '#a8e06a');
    B.add('vc', new THREE.BoxGeometry(6, 0.3, 4.6), BT.M4(hx, 3.05, hz), '#ffffff');
    for (let i = 0; i < 6; i++) B.add('vc', new THREE.BoxGeometry(1, 0.06, 4.7), BT.M4(hx - 2.5 + i, 3.25, hz), i % 2 ? '#ffffff' : '#ff8ac4');
    B.add('vc', new THREE.BoxGeometry(5.2, 1, 0.6), BT.M4(hx, 1.1, hz - 2), '#fff6ea');
    W.addSign('Honeydew Smoothies', hx, 3.7, hz - 2.4, Math.PI, 5);
    W.addSolid(hx - 2.5, hx + 2.5, hz - 2.3, hz + 1.8, 3.2);
    W.smoothie = { x: hx, z: hz - 3.4 };
    W.pois.push({ x: hx, z: hz - 3, kind: 'smoothie', name: 'Honeydew Smoothies' });
    // beach umbrellas and towels
    const ucol = ['#ff6fae', '#2fb6d8', '#ffd23c', '#ff8a3d', '#7ad04a', '#c04ad8'];
    for (let i = 0; i < 26; i++) {
      const ux = rnd.range(-160, 175), uz = rnd.range(bw.z1 + 8, 135);
      if (Math.abs(ux - S.PIER.x) < 9 || Math.abs(ux - S.JETTY.x) < 6 || Math.abs(ux - hx) < 7) continue;
      const y = W.terrain(ux, uz);
      B.add('vc', new THREE.CylinderGeometry(0.05, 0.05, 2.4, 6), BT.M4(ux, y + 1.2, uz, 0, 1, 1, 1, 0.08), '#ffffff');
      B.add('vc', new THREE.ConeGeometry(1.6, 0.7, 10), BT.M4(ux, y + 2.5, uz, rnd() * 6, 1, 1, 1, 0.08), rnd.pick(ucol));
      B.add('vc', new THREE.BoxGeometry(0.9, 0.03, 1.8), BT.M4(ux + 1.2, y + 0.03, uz + 0.5, rnd() * 0.6), rnd.pick(ucol));
    }
    // lifeguard tower
    { const lx = -40, lz = 132, y = W.terrain(lx, lz); for (const o of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) B.add('vc', new THREE.BoxGeometry(0.2, 3, 0.2), BT.M4(lx + o[0] * 1.2, y + 1.5, lz + o[1] * 1.2), '#ffffff'); B.add('vc', new THREE.BoxGeometry(3, 2, 3), BT.M4(lx, y + 4, lz), '#ff4a3a'); B.add('vc', new THREE.ConeGeometry(2.4, 1, 4), BT.M4(lx, y + 5.5, lz, Math.PI / 4), '#ffffff'); W.addSolid(lx - 1.5, lx + 1.5, lz - 1.5, lz + 1.5, y + 5, { bottom: y + 3 }); }
    // volleyball net
    { const vx = 120, vz = 128, y = W.terrain(vx, vz); for (const s of [-1, 1]) B.add('vc', new THREE.CylinderGeometry(0.06, 0.06, 2.6, 6), BT.M4(vx + s * 4.5, y + 1.3, vz), '#ffffff'); B.add('vc', new THREE.BoxGeometry(9, 0.9, 0.03), BT.M4(vx, y + 2.1, vz), '#f4f0e6'); }
    // pier: deck, posts, railings, ramp up from the boardwalk
    const P = S.PIER;
    B.add('planks', BT.boxUV(P.w, 0.4, P.z1 - P.z0, 4, 4), BT.M4(P.x, P.y - 0.2, (P.z0 + P.z1) / 2 + 6));
    W.addSolid(P.x - P.w / 2, P.x + P.w / 2, P.z0 + 6, P.z1 + 6, P.y, { tag: 'pier' });
    W.addRamp(P.x, bw.z1 + 1, P.w, 6, 0, P.y - 0.3, '#b98a5c', { noStunt: true });
    for (let z = P.z0 + 10; z <= P.z1 + 6; z += 8) for (const s of [-1, 1]) { B.add('vc', new THREE.CylinderGeometry(0.3, 0.3, 6, 8), BT.M4(P.x + s * (P.w / 2 - 0.3), P.y - 3.2, z), '#6a4a32'); }
    for (const s of [-1, 1]) { B.add('vc', new THREE.BoxGeometry(0.12, 0.12, P.z1 - P.z0 - 6), BT.M4(P.x + s * (P.w / 2 - 0.1), P.y + 1, (P.z0 + P.z1) / 2 + 9), '#fff6ea'); W.addSolid(P.x + s * (P.w / 2 - 0.1) - 0.1, P.x + s * (P.w / 2 - 0.1) + 0.1, P.z0 + 12, P.z1 + 6, P.y + 1.1, { noWalk: true }); for (let z = P.z0 + 12; z < P.z1 + 6; z += 3) B.add('vc', new THREE.BoxGeometry(0.1, 1, 0.1), BT.M4(P.x + s * (P.w / 2 - 0.1), P.y + 0.5, z), '#fff6ea'); }
    // pier end: a wider deck with the Ferris wheel
    B.add('planks', BT.boxUV(30, 0.4, 26, 4, 4), BT.M4(P.x, P.y - 0.2, P.z1 + 19)); W.addSolid(P.x - 15, P.x + 15, P.z1 + 6, P.z1 + 32, P.y, { tag: 'pier' });
    for (let x = P.x - 14; x <= P.x + 14; x += 7) for (let z = P.z1 + 8; z <= P.z1 + 30; z += 7) B.add('vc', new THREE.CylinderGeometry(0.35, 0.35, 6, 8), BT.M4(x, P.y - 3.2, z), '#6a4a32');
    W.ferris = BT.makeFerris(W.group, P.x, P.y, P.z1 + 22);
    W.addSolid(P.x - 2.5, P.x + 2.5, P.z1 + 20, P.z1 + 24, P.y + 4);
    W.pois.push({ x: P.x, z: P.z1 + 20, kind: 'ferris', name: 'Sunset Wheel' });
    // jetty of rocks with the lighthouse
    const J = S.JETTY;
    for (let z = J.z0; z < J.z1; z += 3) { const s = rnd.range(2.5, 4); B.add('vc', new THREE.DodecahedronGeometry(s, 0), BT.M4(J.x + rnd.range(-1, 1), -0.8, z, rnd() * 6, 1.4, 0.7, 1), rnd.pick(['#8a8580', '#9a948c', '#7a7570'])); }
    B.add('vc', new THREE.BoxGeometry(4, 0.4, J.z1 - J.z0), BT.M4(J.x, 0.75, (J.z0 + J.z1) / 2), '#c8c0b4'); W.addSolid(J.x - 2, J.x + 2, J.z0, J.z1, 0.95, { tag: 'jetty' });
    const lhx = J.x, lhz = J.z1 + 4;
    B.add('vc', new THREE.CylinderGeometry(6, 6.5, 2, 16), BT.M4(lhx, 0, lhz), '#8a8580'); W.addSolid(lhx - 5, lhx + 5, lhz - 5, lhz + 5, 1);
    for (let i = 0; i < 6; i++) B.add('vc', new THREE.CylinderGeometry(2.3 - i * 0.12, 2.42 - i * 0.12, 3, 16), BT.M4(lhx, 2.5 + i * 3, lhz), i % 2 ? '#e84a4a' : '#ffffff');
    W.addSolid(lhx - 2.2, lhx + 2.2, lhz - 2.2, lhz + 2.2, 19);
    B.add('vc', new THREE.CylinderGeometry(2.4, 2.4, 0.3, 16), BT.M4(lhx, 19.1, lhz), '#2a2a2a');
    B.add('glassShop', new THREE.CylinderGeometry(1.5, 1.5, 2.2, 12), BT.M4(lhx, 20.4, lhz));
    B.add('vc', new THREE.ConeGeometry(1.9, 1.8, 12), BT.M4(lhx, 22.4, lhz), '#e84a4a');
    const beam = new THREE.Mesh(new THREE.ConeGeometry(2.2, 34, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff2b0, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
    beam.geometry.translate(0, -17, 0); beam.rotation.z = Math.PI / 2; const bp = new THREE.Group(); bp.position.set(lhx, 20.4, lhz); bp.add(beam); W.group.add(bp);
    W.lighthouse = { x: lhx, z: lhz, beam, pivot: bp };
    W.pois.push({ x: lhx, z: lhz, kind: 'lighthouse', name: 'Gull Point Lighthouse' });
    // beach palms
    for (let x = -158; x < 180; x += 11) { if (Math.abs(x - P.x) < 8 || Math.abs(x - J.x) < 6 || Math.abs(x - hx) < 6) continue; W.palm(x + rnd.range(-2, 2), bw.z1 + 3 + rnd.range(0, 3), null); }
    // big launch ramp on the sand
    W.addRamp(-70, 128, 7, 12, Math.PI / 2, 2.8, '#ff6fae');
    W.pois.push({ x: -70, z: 128, kind: 'stunt', name: 'Beach launch ramp' });
  }

  /* ---------- street furniture along every block ---------- */
  for (const blk of W.blocks) {
    const edges = [[blk.x0 - 2.6, blk.z0 - 2.6, blk.x1 + 2.6, blk.z0 - 2.6], [blk.x0 - 2.6, blk.z1 + 2.6, blk.x1 + 2.6, blk.z1 + 2.6], [blk.x0 - 2.6, blk.z0 - 2.6, blk.x0 - 2.6, blk.z1 + 2.6], [blk.x1 + 2.6, blk.z0 - 2.6, blk.x1 + 2.6, blk.z1 + 2.6]];
    for (const [ax, az, bx, bz] of edges) {
      const len = Math.hypot(bx - ax, bz - az), n = Math.floor(len / 16);
      for (let i = 1; i < n; i++) {
        const t = i / n, x = lerp(ax, bx, t), z = lerp(az, bz, t);
        if (i % 2) W.lamp(x, z, Math.atan2(bx - ax, bz - az)); else if (blk.j >= 2 || (i % 4 === 0)) W.palm(x, z, 0.16);
      }
    }
  }
  // edge-of-town barriers on the old road stubs
  const future = [['Old Bonntown', -1, 0], ['Revolution Ridge', 0, -1], ['Bonntown Speedway', 1, 0], ['Millionaire Row', 0, -1]];
  // barriers close the old road stubs, except the roads that now lead to the other districts
  for (const z of S.Z.slice(0, 4)) for (const side of [-1, 1]) { if (side < 0 && z === -50) continue; const x = side < 0 ? x0 - 26 : x1 + 26; W.barrier(x, z, Math.PI / 2); }
  for (const x of S.X) if (x !== -165 && x !== -25 && x !== 185) W.barrier(x, z0 - 26, 0);
  W.futureSigns = future;

  /* ---------- trees on the hills ---------- */
  for (let i = 0; i < 140; i++) {
    const side = rnd.int(0, 2);
    const x = side === 0 ? rnd.range(-232, -195) : side === 1 ? rnd.range(205, 248) : rnd.range(-220, 240);
    const z = side === 2 ? rnd.range(-252, -215) : rnd.range(-250, 95);
    W.tree(x, z, W.terrain(x, z), true);
  }

  BT.buildDistricts(W, B, rnd, M);

  /* ---------- build the batches ---------- */
  M.sign = new THREE.MeshStandardMaterial({ map: signAtlas, roughness: 0.6, emissiveMap: signAtlas, emissive: 0xffffff, emissiveIntensity: 0.15 });
  M.glassShop = new THREE.MeshStandardMaterial({ color: 0x2c4a60, roughness: 0.1, metalness: 0.5, emissive: 0xffd89a, emissiveIntensity: 0 });
  const meshes = B.build((k) => M[k] || M.vc, { noCast: ['road', 'asphalt', 'cross', 'sidewalk', 'grass', 'planks', 'sign', 'ao'] });
  for (const m of meshes) W.group.add(m);
  W.batchCount = meshes.length;

  W.isPaved = (x, z, y) => z < W.boardwalk.z1 + 0.5 || y > 0.45;
  /* palms: instanced trunks and fronds */
  BT.buildPalms(W);
  BT.buildLamps(W);
  BT.buildTrees(W);
};

/* ---------- builders used above ---------- */
BT.World.prototype.palm = function (x, z, y) { this.palms.push({ x, z, y: y === null || y === undefined ? this.terrain(x, z) : y, h: 6 + Math.random() * 3, lean: (Math.random() - 0.5) * 0.25, ry: Math.random() * 6.28 }); this.addSolid(x - 0.25, x + 0.25, z - 0.25, z + 0.25, 6, { noWalk: true }); };
BT.World.prototype.lamp = function (x, z, ry) { this.lamps.push({ x, z, ry }); this.addSolid(x - 0.15, x + 0.15, z - 0.15, z + 0.15, 5, { noWalk: true }); };
BT.World.prototype.trees = null;
BT.World.prototype.tree = function (x, z, y, big) { (this.treeList = this.treeList || []).push({ x, z, y, s: (big ? 1.4 : 1) * (0.8 + Math.random() * 0.5) }); if (!big) this.addSolid(x - 0.3, x + 0.3, z - 0.3, z + 0.3, 3, { noWalk: true }); };
BT.World.prototype.bench = function (x, z, ry, y) {
  const g = new THREE.Group(); const wood = new THREE.MeshStandardMaterial({ color: 0xb98a5c, roughness: 0.8 }), iron = new THREE.MeshStandardMaterial({ color: 0x2a3a34, roughness: 0.5, metalness: 0.5 });
  const seat = new THREE.Mesh(new THREE.BoxGeometry(2, 0.08, 0.5), wood); seat.position.y = 0.48; g.add(seat);
  const back = new THREE.Mesh(new THREE.BoxGeometry(2, 0.5, 0.06), wood); back.position.set(0, 0.8, -0.24); g.add(back);
  for (const s of [-0.85, 0.85]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.48, 0.5), iron); l.position.set(s, 0.24, 0); g.add(l); }
  g.position.set(x, y || 0.16, z); g.rotation.y = ry; g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); this.group.add(g);
};
BT.World.prototype.cafeTable = function (x, z) {
  const g = new THREE.Group(); const white = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 });
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.05, 16), white); top.position.y = 0.75; g.add(top);
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.75, 8), white); leg.position.y = 0.37; g.add(leg);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.4, 6), white); pole.position.y = 1.5; g.add(pole); pole.userData.umbrella = true;
  const um = new THREE.Mesh(new THREE.ConeGeometry(1.5, 0.6, 12), new THREE.MeshStandardMaterial({ color: 0xffb347, roughness: 0.7 })); um.position.y = 2.6; um.userData.umbrella = true; g.add(um);
  for (const a of [0, Math.PI]) { const ch = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.06, 0.45), white); ch.position.set(Math.cos(a) * 0.95, 0.45, Math.sin(a) * 0.95); g.add(ch); const cb = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.45, 0.45), white); cb.position.set(Math.cos(a) * 1.18, 0.7, Math.sin(a) * 0.95); g.add(cb); }
  g.position.set(x, 0.16, z); g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); this.group.add(g); (this.cafeTables = this.cafeTables || []).push(g);
  this.addSolid(x - 0.6, x + 0.6, z - 0.6, z + 0.6, 0.9, { noWalk: true });
};
BT.World.prototype.barrier = function (x, z, ry) {
  const g = new THREE.Group();
  for (let i = -2; i <= 2; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.35, 0.15), new THREE.MeshStandardMaterial({ color: i % 2 ? 0xffffff : 0xff6a2a, roughness: 0.6 })); b.position.set(i * 2.3, 1, 0); g.add(b); const l = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1, 0.1), new THREE.MeshStandardMaterial({ color: 0x888888 })); l.position.set(i * 2.3, 0.5, 0); g.add(l); }
  g.position.set(x, 0, z); g.rotation.y = ry; this.group.add(g);
  const hw = 6.5; if (Math.abs(Math.sin(ry)) > 0.5) this.addSolid(x - 0.4, x + 0.4, z - hw, z + hw, 1.3); else this.addSolid(x - hw, x + hw, z - 0.4, z + 0.4, 1.3);
};

BT.buildPalms = function (W) {
  const n = W.palms.length; if (!n) return;
  const trunkG = new THREE.CylinderGeometry(0.15, 0.27, 1, 9, 18); trunkG.translate(0, 0.5, 0);
  { const pp = trunkG.attributes.position, col = new Float32Array(pp.count * 3), a = new THREE.Color('#8a6a48'), b = new THREE.Color('#b8956a'); for (let i = 0; i < pp.count; i++) { const t = (Math.sin(pp.getY(i) * 113) * 0.5 + 0.5); const cc = a.clone().lerp(b, t); col.set([cc.r, cc.g, cc.b], i * 3); const r = 1 + (t - 0.5) * 0.06; pp.setX(i, pp.getX(i) * r); pp.setZ(i, pp.getZ(i) * r); } trunkG.setAttribute('color', new THREE.BufferAttribute(col, 3)); trunkG.computeVertexNormals(); }
  const tc = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 });
  const trunks = new THREE.InstancedMesh(trunkG, tc, n); trunks.castShadow = true;
  // frond: a drooping leaf strip
  const fg = new THREE.PlaneGeometry(1.5, 3.6, 2, 8); fg.translate(0, 1.8, 0);
  const p = fg.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), x = p.getX(i); p.setZ(i, -Math.pow(y / 3.6, 2) * 1.8 - Math.abs(x) * 0.35); }
  fg.rotateX(-Math.PI / 2 + 0.55); fg.computeVertexNormals();
  const fm = new THREE.MeshStandardMaterial({ map: BT.tex.leaf, alphaTest: 0.45, roughness: 0.75, side: THREE.DoubleSide });
  fm.userData.envBase = 0.6;
  const F = 9;
  const fronds = new THREE.InstancedMesh(fg, fm, n * F); fronds.castShadow = true;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), v = new THREE.Vector3();
  W.palms.forEach((pm, i) => {
    e.set(pm.lean, 0, pm.lean * 0.6); q.setFromEuler(e); s.set(1, pm.h, 1); v.set(pm.x, pm.y, pm.z); m.compose(v, q, s); trunks.setMatrixAt(i, m);
    pm.top = new THREE.Vector3(0, pm.h, 0).applyQuaternion(q).add(v);
  });
  trunks.instanceMatrix.needsUpdate = true;
  trunks.frustumCulled = false; fronds.frustumCulled = false;
  W.group.add(trunks, fronds);
  W.palmMesh = { trunks, fronds, F, m, q, e, s };
  W.updatePalms = function (t, wind, cam) {
    const P = W.palmMesh;
    for (let i = 0; i < n; i++) {
      const pm = W.palms[i];
      if (pm.done && Math.abs(pm.x - cam.x) + Math.abs(pm.z - cam.z) > 110) continue; // only sway nearby palms
      pm.done = true;
      for (let f = 0; f < F; f++) {
        const sway = Math.sin(t * 1.7 + i * 1.3 + f) * 0.08 * wind;
        P.e.set(sway, pm.ry + (f / F) * Math.PI * 2, 0, 'YXZ'); P.q.setFromEuler(P.e); P.s.set(1, 1, 1);
        P.m.compose(pm.top, P.q, P.s); P.fronds.setMatrixAt(i * F + f, P.m);
      }
    }
    P.fronds.instanceMatrix.needsUpdate = true;
  };
};

BT.buildLamps = function (W) {
  const n = W.lamps.length; if (!n) return;
  const g = new THREE.CylinderGeometry(0.07, 0.1, 5, 6); g.translate(0, 2.5, 0);
  const pm = new THREE.MeshStandardMaterial({ color: 0x2f3a3f, roughness: 0.5, metalness: 0.6 });
  const poles = new THREE.InstancedMesh(g, pm, n);
  const hg = new THREE.BoxGeometry(0.5, 0.18, 1.1); hg.translate(0, 5, 0.4);
  const hm = new THREE.MeshStandardMaterial({ color: 0xf8f4e8, emissive: 0xffd89a, emissiveIntensity: 0 });
  const heads = new THREE.InstancedMesh(hg, hm, n);
  const m = new THREE.Matrix4();
  W.lamps.forEach((l, i) => { m.makeRotationY(l.ry + Math.PI / 2); m.setPosition(l.x, 0.16, l.z); poles.setMatrixAt(i, m); heads.setMatrixAt(i, m); });
  poles.castShadow = true; poles.frustumCulled = false; heads.frustumCulled = false;
  W.group.add(poles, heads);
  W.lampHead = hm;
};

BT.buildTrees = function (W) {
  const list = W.treeList || []; const n = list.length; if (!n) return;
  const tg = new THREE.CylinderGeometry(0.18, 0.25, 2.2, 6); tg.translate(0, 1.1, 0);
  const cg = new THREE.IcosahedronGeometry(1.6, 2); { const pp = cg.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < pp.count; i++) { v.fromBufferAttribute(pp, i); const n = 1 + Math.sin(v.x * 3.1 + v.y * 2.3) * 0.12 + Math.sin(v.z * 4.7 - v.y * 1.9) * 0.1; const nx = v.x, ny = v.y, nz = v.z; v.multiplyScalar(n); pp.setXYZ(i, v.x, v.y, v.z); const l = Math.hypot(nx, ny, nz) || 1; cg.attributes.normal.setXYZ(i, nx / l, ny / l, nz / l); } } cg.translate(0, 3.2, 0); cg.scale(1, 1.1, 1);
  const trunks = new THREE.InstancedMesh(tg, new THREE.MeshStandardMaterial({ color: 0x7a5a3a, roughness: 0.9 }), n);
  const crowns = new THREE.InstancedMesh(cg, new THREE.MeshStandardMaterial({ color: 0x4f9a48, roughness: 0.9 }), n);
  const m = new THREE.Matrix4(), c = new THREE.Color();
  list.forEach((t, i) => { m.makeScale(t.s, t.s, t.s); m.setPosition(t.x, t.y, t.z); trunks.setMatrixAt(i, m); crowns.setMatrixAt(i, m); crowns.setColorAt(i, c.setHSL(0.27 + Math.random() * 0.08, 0.45, 0.35 + Math.random() * 0.12)); });
  trunks.castShadow = crowns.castShadow = true; trunks.frustumCulled = crowns.frustumCulled = false;
  W.group.add(trunks, crowns);
};

BT.makeFerris = function (parent, x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z);
  const white = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4, metalness: 0.3 });
  const R = 14;
  for (const s of [-1.2, 1.2]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.4, R + 2, 8), white); leg.position.set(s * 2.2, (R + 2) / 2, 0); leg.rotation.z = s * 0.15; g.add(leg); }
  const wheel = new THREE.Group(); wheel.position.y = R + 1.5; g.add(wheel);
  for (const zz of [-1, 1]) { const rim = new THREE.Mesh(new THREE.TorusGeometry(R, 0.18, 8, 64), white); rim.position.z = zz; wheel.add(rim); }
  const colors = [0xff6fae, 0x2fb6d8, 0xffd23c, 0x7ad04a, 0xff8a3d, 0xc04ad8];
  const cars = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, R, 4), white); sp.position.set(Math.cos(a) * R / 2, Math.sin(a) * R / 2, 0); sp.rotation.z = a - Math.PI / 2; wheel.add(sp);
    const bulbs = new THREE.Mesh(new THREE.SphereGeometry(0.22, 6, 4), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: colors[i % 6], emissiveIntensity: 1.2 })); bulbs.position.set(Math.cos(a) * R, Math.sin(a) * R, 1.2); wheel.add(bulbs);
    const gon = new THREE.Group(); gon.position.set(Math.cos(a) * R, Math.sin(a) * R, 0);
    const cab = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.2, 1.6, 10), new THREE.MeshStandardMaterial({ color: colors[i % 6], roughness: 0.5 })); cab.position.y = -1.4; gon.add(cab);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.2, 0.6, 10), white); roof.position.y = -0.3; gon.add(roof);
    wheel.add(gon); cars.push(gon);
  }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  parent.add(g);
  return { g, wheel, cars, update(t) { wheel.rotation.z = t * 0.08; for (const c of cars) c.rotation.z = -wheel.rotation.z; } };
};

BT.makeSignAtlas = function (names) {
  const W2 = 1024, H2 = 1024, cols = 2, rows = 16, cw = W2 / cols, ch = H2 / rows;
  const c = document.createElement('canvas'); c.width = W2; c.height = H2; const g = c.getContext('2d');
  const bgs = ['#1e2230', '#ffffff', '#ff6fae', '#2fb6d8', '#ffd23c', '#2d5a3a', '#7a1e2e', '#6a4ad8'];
  names.forEach((n, i) => {
    const x = (i % cols) * cw, y = Math.floor(i / cols) * ch;
    const bg = bgs[i % bgs.length];
    g.fillStyle = bg; g.fillRect(x + 2, y + 2, cw - 4, ch - 4);
    g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = 3; g.strokeRect(x + 6, y + 6, cw - 12, ch - 12);
    g.fillStyle = bg === '#ffffff' || bg === '#ffd23c' ? '#1e2230' : '#ffffff';
    g.font = 'bold 40px "Trebuchet MS", "Avenir Next", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    let fs = 40; while (g.measureText(n).width > cw - 40 && fs > 18) { fs -= 2; g.font = 'bold ' + fs + 'px "Trebuchet MS", "Avenir Next", system-ui, sans-serif'; }
    g.fillText(n, x + cw / 2, y + ch / 2 + 2);
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
};

BT.makeClock = function () {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshStandardMaterial({ map: t, roughness: 0.5, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0.1 });
  let last = -1;
  const draw = (hours) => {
    const mins = Math.floor(hours * 60) % 720; if (mins === last) return; last = mins;
    g.fillStyle = '#fbf7ee'; g.fillRect(0, 0, 256, 256);
    g.strokeStyle = '#2a2a2a'; g.lineWidth = 8; g.beginPath(); g.arc(128, 128, 118, 0, 6.283); g.stroke();
    g.fillStyle = '#2a2a2a'; g.font = 'bold 28px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const rn = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283 - Math.PI / 2; g.fillText(rn[i], 128 + Math.cos(a) * 92, 128 + Math.sin(a) * 92); }
    const hand = (a, l, w) => { g.lineWidth = w; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(a) * l, 128 + Math.sin(a) * l); g.stroke(); };
    hand(((mins / 60) / 12) * 6.283 - Math.PI / 2, 55, 8); hand(((mins % 60) / 60) * 6.283 - Math.PI / 2, 80, 5);
    t.needsUpdate = true;
  };
  draw(10);
  return { mat, draw };
};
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
/* ===== BONNTOWN vehicles: an original lineup with made-up brands and no real badges.
   Open-top off-roaders, boxy retro 4x4s, sleek luxury cars, a roadster, a beach buggy.
   Arcade physics with suspension you can see, ramps, airtime and soft bumps. ===== */

BT.CARS = {
  scout: { name: 'Trailhound Scout', brand: 'Trailhound', kind: 'Open-top off-roader', L: 4.2, Wd: 2.0, H: 1.25, cab: 'open', max: 19, acc: 9, off: 0.95, colors: ['#ff6a4a', '#ffd23c', '#2fb88a', '#3a7ae8', '#ffffff', '#3a4a3a'], wheelR: 0.48 },
  ridgeback: { name: 'Ridgeback 4x4', brand: 'Ridgeback', kind: 'Retro two-door 4x4', L: 4.4, Wd: 2.0, H: 1.3, cab: 'boxy', roof2: '#ffffff', max: 20, acc: 9.5, off: 0.92, colors: ['#2fb6d8', '#ff8a3d', '#e84a4a', '#7ad04a', '#f2e2b0', '#1d3a6e'], wheelR: 0.47 },
  aurelia: { name: 'Aurelia Grand', brand: 'Aurelia', kind: 'Luxury sedan', L: 4.9, Wd: 1.95, H: 0.95, cab: 'sedan', max: 24, acc: 10, off: 0.6, colors: ['#1e2230', '#c0c0c8', '#ffffff', '#7a1e2e', '#1d3a6e', '#2d5a3a'], wheelR: 0.38 },
  summit: { name: 'Aurelia Summit', brand: 'Aurelia', kind: 'Luxury SUV', L: 4.7, Wd: 2.0, H: 1.35, cab: 'suv', max: 22, acc: 9, off: 0.85, colors: ['#1e2230', '#ffffff', '#c0c0c8', '#4a4a52', '#d8c8a8', '#2fb6d8'], wheelR: 0.44 },
  sundance: { name: 'Sundance Roadster', brand: 'Sundance', kind: 'Convertible sports car', L: 4.3, Wd: 1.9, H: 0.8, cab: 'roadster', max: 27, acc: 12, off: 0.55, colors: ['#e84a4a', '#ffd23c', '#ff6fae', '#2fb6d8', '#ffffff', '#ff8a3d'], wheelR: 0.36 },
  buggy: { name: 'Dune Darter', brand: 'Saltflat', kind: 'Beach buggy', L: 3.4, Wd: 1.9, H: 0.7, cab: 'buggy', max: 19, acc: 11, off: 1.0, colors: ['#ff8a3d', '#7ad04a', '#ff6fae', '#2fb6d8', '#ffd23c', '#c04ad8'], wheelR: 0.5 },
  wagon: { name: 'Pelican Wagon', brand: 'Pelican', kind: 'Family van', L: 4.8, Wd: 2.0, H: 1.45, cab: 'van', max: 17, acc: 7, off: 0.6, colors: ['#ffffff', '#a8dcc6', '#f6dc8a', '#c8b8e8', '#f4a38b'], wheelR: 0.4 },
  cart: { name: 'Gull Cart', brand: 'Pelican', kind: 'Beach cart', L: 2.6, Wd: 1.4, H: 0.9, cab: 'cart', max: 9, acc: 6, off: 0.95, colors: ['#ffffff', '#ffd23c', '#2fb6d8'], wheelR: 0.28 }
};

/* Build a car mesh. Returns { root, body, wheels[], lights } */
BT.buildCarMesh = function (kind, color) {
  const C = BT.CARS[kind];
  const root = new THREE.Group(); root.name = 'car_' + kind;
  const body = new THREE.Group(); root.add(body);
  const L = C.L, Wd = C.Wd, H = C.H;
  const paint = new THREE.MeshPhysicalMaterial({ color, roughness: 0.34, metalness: 0.55, clearcoat: 1, clearcoatRoughness: 0.05 });
  paint.userData.envBase = 1.15;
  const trim = new THREE.MeshStandardMaterial({ color: 0x1a1c20, roughness: 0.55, metalness: 0.25 });
  const chrome = new THREE.MeshStandardMaterial({ color: 0xf2f4f6, roughness: 0.06, metalness: 1 });
  chrome.userData.envBase = 1.3;
  const glass = new THREE.MeshStandardMaterial({ color: 0x0b1620, roughness: 0.03, metalness: 0.85, transparent: true, opacity: 0.84 });
  glass.userData.envBase = 1.4;
  const seat = new THREE.MeshStandardMaterial({ color: 0x8a5a3a, roughness: 0.7 });
  const roofM = C.roof2 ? new THREE.MeshStandardMaterial({ color: C.roof2, roughness: 0.4, metalness: 0.2 }) : paint;
  const head = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff2c8, emissiveIntensity: 0.3, roughness: 0.2 });
  const tail = new THREE.MeshStandardMaterial({ color: 0xc81e1e, emissive: 0xff2a2a, emissiveIntensity: 0.4, roughness: 0.3 });
  const add = (geo, mat, x, y, z, rx, ry, rz) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx || 0, ry || 0, rz || 0); m.castShadow = true; body.add(m); return m; };
  const bx = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const rb = (w, h, d, r) => BT.roundBox(w, h, d, r === undefined ? 0.12 : r, 3);
  const wr = C.wheelR;
  const base = wr + 0.12; // floor height
  const cab = C.cab;
  if (cab === 'buggy') {
    add(rb(Wd * 0.7, 0.35, L * 0.85, 0.12), paint, 0, base + 0.1, 0);
    add(bx(Wd * 0.75, 0.3, L * 0.35), paint, 0, base + 0.25, L * 0.32, -0.25);
    for (const s of [-1, 1]) { add(new THREE.CylinderGeometry(0.05, 0.05, 1.2, 6), trim, s * 0.6, base + 0.85, -0.2, 0.15, 0, 0); add(new THREE.CylinderGeometry(0.05, 0.05, 1.3, 6), trim, s * 0.6, base + 0.8, 0.5, -0.35, 0, 0); }
    add(bx(1.3, 0.08, 0.08), trim, 0, base + 1.42, 0.05); add(bx(1.3, 0.08, 0.08), trim, 0, base + 1.4, -0.3);
    add(bx(0.55, 0.5, 0.15), seat, 0.3, base + 0.55, -0.35); add(bx(0.55, 0.5, 0.15), seat, -0.3, base + 0.55, -0.35);
    add(new THREE.CylinderGeometry(0.35, 0.35, 0.25, 12), trim, 0, base + 0.55, -L * 0.42, Math.PI / 2, 0, 0);
  } else if (cab === 'cart') {
    add(rb(Wd, 0.3, L, 0.1), paint, 0, base + 0.1, 0);
    add(rb(Wd, 0.5, 0.5, 0.12), paint, 0, base + 0.4, L * 0.38);
    add(bx(Wd * 0.9, 0.5, 0.5), seat, 0, base + 0.5, -0.2);
    for (const [x, z] of [[-0.62, 0.55], [0.62, 0.55], [-0.62, -0.9], [0.62, -0.9]]) add(new THREE.CylinderGeometry(0.04, 0.04, 1.5, 6), chrome, x, base + 1.0, z);
    add(bx(Wd + 0.15, 0.08, L * 0.75), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 }), 0, base + 1.75, -0.15);
    add(bx(Wd * 0.85, 0.5, 0.05), glass, 0, base + 1.1, 0.6, -0.15);
  } else {
    // lower body
    const lowH = cab === 'roadster' || cab === 'sedan' ? 0.55 : 0.7;
    add(rb(Wd, lowH, L, 0.18), paint, 0, base + lowH / 2, 0);
    add(rb(Wd * 0.99, 0.06, L * 0.97, 0.03), trim, 0, base + 0.04, 0); // rocker sill
    // hood slope
    const hoodLen = cab === 'van' ? 0.9 : cab === 'roadster' ? L * 0.42 : cab === 'sedan' ? L * 0.32 : L * 0.3;
    // wheel arches
    for (const z of [L * 0.31, -L * 0.31]) for (const s of [-1, 1]) add(new THREE.CylinderGeometry(wr + 0.12, wr + 0.12, 0.12, 14, 1, false, 0, Math.PI), cab === 'scout' || cab === 'boxy' ? trim : paint, s * (Wd / 2 + 0.01), base + 0.02, z, 0, 0, Math.PI / 2);
    // bumpers and grille (original mesh grille, no real badges)
    add(rb(Wd + 0.06, 0.22, 0.24, 0.09), cab === 'sedan' || cab === 'suv' ? chrome : trim, 0, base + 0.05, L / 2 + 0.04);
    add(rb(Wd + 0.06, 0.22, 0.24, 0.09), cab === 'sedan' || cab === 'suv' ? chrome : trim, 0, base + 0.05, -L / 2 - 0.04);
    add(bx(Wd * 0.55, lowH * 0.55, 0.04), trim, 0, base + lowH * 0.55, L / 2 + 0.01);
    for (let i = 0; i < 4; i++) add(bx(Wd * 0.53, 0.025, 0.05), chrome, 0, base + lowH * 0.35 + i * lowH * 0.11, L / 2 + 0.02);
    // lights
    const lightShape = cab === 'boxy' || cab === 'scout' ? new THREE.CylinderGeometry(0.13, 0.13, 0.05, 6) : bx(0.42, 0.12, 0.05);
    for (const s of [-1, 1]) {
      const hl = add(lightShape, head, s * (Wd / 2 - 0.3), base + lowH * 0.68, L / 2 + 0.02, cab === 'boxy' || cab === 'scout' ? Math.PI / 2 : 0, 0, cab === 'boxy' || cab === 'scout' ? Math.PI / 6 : 0);
      add(bx(0.36, 0.14, 0.05), tail, s * (Wd / 2 - 0.28), base + lowH * 0.7, -L / 2 - 0.02);
    }
    // cabin / upper body
    if (cab === 'open' || cab === 'scout') {
      add(bx(Wd * 0.92, 0.5, 0.06), glass, 0, base + lowH + 0.25, L * 0.18, -0.2);
      add(bx(Wd * 0.95, 0.06, 0.06), trim, 0, base + lowH + 0.52, L * 0.16);
      // roll cage
      for (const s of [-1, 1]) { add(new THREE.CylinderGeometry(0.05, 0.05, 1.05, 8), trim, s * (Wd / 2 - 0.12), base + lowH + 0.5, -L * 0.18); add(new THREE.CylinderGeometry(0.045, 0.045, L * 0.36, 8), trim, s * (Wd / 2 - 0.12), base + lowH + 1.0, 0, Math.PI / 2, 0, 0); }
      add(new THREE.CylinderGeometry(0.05, 0.05, Wd - 0.2, 8), trim, 0, base + lowH + 1.02, -L * 0.18, 0, 0, Math.PI / 2);
      for (const z of [0.05, -0.75]) { add(bx(0.55, 0.5, 0.12), seat, 0.42, base + lowH + 0.15, z); add(bx(0.55, 0.5, 0.12), seat, -0.42, base + lowH + 0.15, z); }
      add(new THREE.CylinderGeometry(wr + 0.02, wr + 0.02, 0.26, 16), trim, 0, base + lowH * 0.6, -L / 2 - 0.2, Math.PI / 2, 0, 0); // spare tyre
      add(new THREE.CylinderGeometry(wr * 0.6, wr * 0.6, 0.27, 12), chrome, 0, base + lowH * 0.6, -L / 2 - 0.2, Math.PI / 2, 0, 0);
    } else if (cab === 'boxy') {
      const cl = L * 0.55;
      add(rb(Wd * 0.96, 0.75, cl, 0.08), glass, 0, base + lowH + 0.37, -L * 0.1);
      add(rb(Wd * 0.99, 0.1, cl + 0.06, 0.04), roofM, 0, base + lowH + 0.78, -L * 0.1);
      for (const s of [-1, 1]) { add(bx(0.06, 0.75, 0.1), roofM, s * Wd * 0.48, base + lowH + 0.37, -L * 0.1 + cl / 2); add(bx(0.06, 0.75, 0.1), roofM, s * Wd * 0.48, base + lowH + 0.37, -L * 0.1 - cl / 2); add(bx(0.06, 0.75, 0.1), roofM, s * Wd * 0.48, base + lowH + 0.37, -L * 0.1); }
      add(bx(Wd + 0.02, 0.08, L * 0.95), roofM, 0, base + lowH - 0.05, 0); // two-tone stripe
      add(new THREE.CylinderGeometry(wr, wr, 0.26, 16), trim, 0, base + lowH * 0.7, -L / 2 - 0.2, Math.PI / 2, 0, 0);
    } else if (cab === 'roadster') {
      add(bx(Wd * 0.9, 0.38, 0.05), glass, 0, base + lowH + 0.17, L * 0.06, -0.55);
      for (const s of [-1, 1]) add(bx(0.5, 0.45, 0.12), seat, s * 0.4, base + lowH + 0.1, -L * 0.15);
      add(bx(Wd * 0.9, 0.12, L * 0.3), paint, 0, base + lowH + 0.02, -L * 0.36);
      add(bx(Wd * 0.85, 0.05, 0.3), trim, 0, base + lowH + 0.15, -L * 0.48); // little spoiler
    } else {
      // sedan, suv, van: glasshouse
      const cl = cab === 'sedan' ? L * 0.46 : cab === 'suv' ? L * 0.62 : L * 0.78;
      const ch = cab === 'sedan' ? 0.55 : cab === 'suv' ? 0.68 : 0.8;
      const cz = cab === 'sedan' ? -L * 0.06 : cab === 'suv' ? -L * 0.08 : -L * 0.06;
      add(rb(Wd * 0.9, ch, cl, cab === 'sedan' ? 0.22 : 0.12), glass, 0, base + lowH + ch / 2, cz);
      add(rb(Wd * 0.92, 0.08, cl * (cab === 'sedan' ? 0.72 : 0.98), 0.04), roofM, 0, base + lowH + ch + 0.03, cz - (cab === 'sedan' ? 0.1 : 0));
      for (const s of [-1, 1]) for (const f of [-0.5, 0, 0.5]) add(bx(0.06, ch, 0.1), paint, s * Wd * 0.45, base + lowH + ch / 2, cz + f * cl);
      if (cab === 'suv') { for (const s of [-1, 1]) add(bx(0.05, 0.05, cl), chrome, s * Wd * 0.4, base + lowH + ch + 0.12, cz); }
      if (cab === 'van') add(bx(0.05, 0.05, cl * 0.7), chrome, 0, base + lowH + ch + 0.1, cz);
      if (cab === 'sedan') add(bx(Wd * 0.95, 0.04, 0.1), chrome, 0, base + lowH + 0.01, L * 0.17);
    }
    // side mirrors and door lines
    for (const s of [-1, 1]) { add(bx(0.18, 0.1, 0.12), paint, s * (Wd / 2 + 0.08), base + lowH + 0.12, L * 0.12); add(bx(0.01, lowH * 0.7, 0.02), trim, s * (Wd / 2 + 0.005), base + lowH * 0.5, L * 0.0); }
  }
  // steering wheel
  add(new THREE.TorusGeometry(0.17, 0.025, 6, 16), trim, cab === 'buggy' || cab === 'cart' ? 0 : 0.42, base + (cab === 'roadster' || cab === 'sedan' ? 0.85 : 1.0), cab === 'cart' ? 0.35 : L * 0.05, -0.9, 0, 0);
  // wheels
  const wheels = [];
  const tireM = new THREE.MeshStandardMaterial({ color: 0x18181a, roughness: 0.92 });
  const rimM = cab === 'scout' || cab === 'boxy' || cab === 'buggy' ? new THREE.MeshStandardMaterial({ color: 0x2a2a2e, roughness: 0.4, metalness: 0.6 }) : chrome;
  const tw = cab === 'scout' || cab === 'boxy' || cab === 'buggy' ? 0.42 : 0.28;
  const wz = cab === 'cart' ? L * 0.34 : L * 0.31;
  for (const [x, z, front] of [[1, wz, 1], [-1, wz, 1], [1, -wz, 0], [-1, -wz, 0]]) {
    const pivot = new THREE.Group(); pivot.position.set(x * (Wd / 2 - tw / 2 + 0.04), wr, z);
    const spin = new THREE.Group(); pivot.add(spin);
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(wr * 0.97, wr * 0.97, tw, 22), tireM); tire.rotation.z = Math.PI / 2; tire.castShadow = true; spin.add(tire);
    for (const sx of [-1, 1]) { const wall = new THREE.Mesh(new THREE.TorusGeometry(wr * 0.82, wr * 0.16, 8, 22), tireM); wall.rotation.y = Math.PI / 2; wall.position.x = sx * tw * 0.42; spin.add(wall); }
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(wr * 0.58, wr * 0.58, tw + 0.02, 10), rimM); rim.rotation.z = Math.PI / 2; spin.add(rim);
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(tw + 0.03, wr * 1.05, 0.08), rimM); spin.add(spoke);
    root.add(pivot);
    wheels.push({ pivot, spin, front: !!front });
  }
  // join still parts that share a paint, trim, chrome or glass material: far fewer draw calls per car
  BT.mergeStatic(body); for (const w of wheels) BT.mergeStatic(w.spin);
  // contact shadow
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(Wd * 1.5, L * 1.25), BT.mats.blob); blob.rotation.x = -Math.PI / 2; blob.position.y = 0.04; root.add(blob);
  return { root, body, wheels, head, tail, paint, floor: base, seatY: base + (cab === 'roadster' || cab === 'sedan' ? 0.22 : 0.35), seatX: cab === 'buggy' || cab === 'cart' ? 0.3 : 0.42, seatZ: cab === 'cart' ? -0.2 : cab === 'boxy' || cab === 'scout' ? 0.0 : -L * 0.08 };
};

/* ---------- a drivable car ---------- */
BT.Car = function (world, kind, color, x, z, ry, opts) {
  const c = this;
  c.W = world; c.kind = kind; c.spec = BT.CARS[kind]; c.color = color;
  c.mesh = BT.buildCarMesh(kind, color);
  world.E.scene.add(c.mesh.root);
  c.x = x; c.z = z; c.ry = ry || 0; c.y = world.groundAt(x, z, 5); c.vy = 0;
  c.speed = 0; c.steer = 0; c.air = false; c.airT = 0; c.spin = 0; c.pitch = 0; c.roll = 0; c.bounce = 0; c.bv = 0;
  c.drivable = !(opts && opts.traffic);
  c.traffic = !!(opts && opts.traffic);
  c.id = (opts && opts.id) || 'car' + Math.floor(Math.random() * 1e6);
  c.turbo = 1; c.boosting = 0;
  c.r = c.spec.Wd * 0.5;
  c.update(0, null);
};
BT.Car.prototype.setColor = function (col) { this.color = col; this.mesh.paint.color.set(col); };
BT.Car.prototype.circles = function () {
  const off = this.spec.L / 2 - this.r * 0.9, s = Math.sin(this.ry), co = Math.cos(this.ry);
  return [[this.x + s * off, this.z + co * off], [this.x - s * off, this.z - co * off]];
};
/* ctl: { throttle -1..1, steer -1..1, brake bool, boost bool, perks } */
BT.Car.prototype.update = function (dt, ctl, env) {
  const c = this, S = c.spec, W = c.W;
  if (dt > 0 && ctl) {
    const perkDrive = ctl.perk === 'drive';
    const ground = W.groundAt(c.x, c.z, c.y + 0.4, 0.9);
    const onSand = c.z > 112 && ground < 0.6 && !W.isPaved(c.x, c.z, c.y);
    let max = S.max * (perkDrive ? 1.1 : 1) * (onSand ? S.off : 1) * (env && env.difficulty === 'easy' ? 0.85 : 1);
    if (c.boosting > 0) { max *= 1.35; c.boosting -= dt; }
    // throttle and brakes
    let t = ctl.throttle;
    const fwd = c.speed;
    if (ctl.brake) t = fwd > 0.5 ? -1 : fwd < -0.5 ? 1 : 0;
    let a = 0;
    if (t > 0) a = fwd < -0.5 ? 18 : S.acc * t * (c.boosting > 0 ? 1.6 : 1);
    else if (t < 0) a = fwd > 0.5 ? -18 * -t : -S.acc * 0.6 * -t;
    if (c.air) a *= 0.1;
    c.speed += a * dt;
    // drag and rolling resistance
    c.speed -= c.speed * (onSand ? 0.5 : 0.18) * dt;
    if (t === 0 && !c.air) c.speed -= Math.sign(c.speed) * Math.min(Math.abs(c.speed), 3.2 * dt);
    c.speed = clamp(c.speed, -9, max);
    // steering: sharper when slow, gentler when fast
    // steering: an arcade turn rate that is tight at low speed and calm at high speed,
    // so a full turn at a corner takes about a second and the car never spins out
    const sp = Math.abs(c.speed), sAmt = 0.62 - Math.min(0.3, sp / 110);
    c.steer = damp(c.steer, ctl.steer * sAmt, perkDrive ? 12 : 10, dt);
    if (!c.air && sp > 0.15) {
      const rate = Math.min(sp / 2.4, 2.3 - Math.min(0.9, Math.max(0, sp - 8) / 14)) * (perkDrive ? 1.1 : 1); // rad/s at full lock
      c.ry -= Math.sign(c.speed) * (c.steer / 0.62) * rate * dt;
    }
    if (ctl.boost && c.turbo >= 1 && !c.air) { c.boosting = 2; c.turbo = 0; c.boosts = (c.boosts || 0) + 1; BT.bus.emit('sfx', { name: 'turbo' }); }
    c.turbo = Math.min(1, c.turbo + dt / (ctl.perk === 'tinker' ? 5 : 10));
    // move
    const nx = c.x + Math.sin(c.ry) * c.speed * dt, nz = c.z + Math.cos(c.ry) * c.speed * dt;
    // don't drive into deep water
    if (W.terrain(nx, nz) < BT.WORLD.WATER_Y - 0.55 && W.groundAt(nx, nz, c.y + 0.4, 0.9) < -0.2) { c.speed *= -0.3; BT.bus.emit('toast', { text: 'Too deep for wheels. Hop out and swim!', key: 'deep' }); }
    else { c.x = nx; c.z = nz; }
    // collisions: two circles along the body
    let hit = false, hitSpeed = Math.abs(c.speed);
    for (let pass = 0; pass < 2; pass++) {
      const cs = c.circles();
      for (let i = 0; i < 2; i++) {
        const p = { x: cs[i][0], z: cs[i][1] };
        if (W.collide(p, c.r, c.y, 1.4, 0.45)) { c.x += p.x - cs[i][0]; c.z += p.z - cs[i][1]; hit = true; }
      }
    }
    if (env && env.cars) for (const o of env.cars) {
      if (o === c) continue; const dx = c.x - o.x, dz = c.z - o.z, d2 = dx * dx + dz * dz, rr = (S.L + o.spec.L) * 0.42;
      if (d2 < rr * rr && d2 > 1e-6) { const d = Math.sqrt(d2), push = (rr - d) * 0.5; c.x += (dx / d) * push; c.z += (dz / d) * push; if (!o.traffic || true) { o.x -= (dx / d) * push * (o.traffic ? 0.2 : 1); o.z -= (dz / d) * push * (o.traffic ? 0.2 : 1); } hit = true; o.speed *= 0.6; }
    }
    if (hit) { if (hitSpeed > 4) { BT.bus.emit('carhit', { speed: hitSpeed, car: c }); c.bv -= hitSpeed * 0.04; } c.speed *= 0.45; }
    // vertical: follow ground, fly off ramps
    const g = W.groundAt(c.x, c.z, c.y + 0.4, 0.9);
    if (!c.air) {
      const gv = dt > 0 ? (g - c.y) / dt : 0;
      if (g < c.y - 0.35) { c.air = true; c.airT = 0; c.vy = Math.max(0, c.lastGv || 0); if (c.onRamp) c.vy = Math.max(c.vy, 4.5 + Math.abs(c.speed) * 0.18); c.spin = 0; } // stunt ramps always give a good jump
      else { c.y = g; c.lastGv = gv; c.vy = 0; }
      const [, ramp] = W.rampHeight(c.x, c.z); c.onRamp = !!(ramp && ramp.stunt);
    }
    if (c.air) {
      c.airT += dt; c.vy -= 20 * dt; c.y += c.vy * dt;
      c.ry -= c.steer * 1.2 * dt; c.spin += c.steer * 1.2 * dt;
      if (c.y <= g) { c.y = g; c.air = false; BT.bus.emit('carland', { car: c, airT: c.airT, spin: c.spin }); c.bv -= Math.min(0.25, c.airT * 0.25); c.lastGv = 0; }
    }
    // suspension feel
    c.bv += (-c.bounce * 60 - c.bv * 8) * dt; c.bounce += c.bv * dt;
    c.pitch = damp(c.pitch, clamp(-a * 0.004, -0.06, 0.06) + (c.air ? -c.vy * 0.01 : 0), 6, dt);
    c.roll = damp(c.roll, clamp(c.steer * c.speed * 0.012, -0.09, 0.09), 6, dt);
  }
  // apply transforms
  const m = c.mesh;
  m.root.position.set(c.x, c.y, c.z);
  m.root.rotation.set(0, c.ry, 0);
  m.body.position.y = c.bounce;
  m.body.rotation.set(c.pitch, 0, c.roll);
  const wr = c.spec.wheelR;
  for (const w of m.wheels) { w.spin.rotation.x += (c.speed * (dt || 0)) / wr; if (w.front) w.pivot.rotation.y = c.steer * 1.4; w.pivot.position.y = wr + (c.air ? -0.12 : 0); }
};
BT.Car.prototype.dispose = function () { this.mesh.root.parent && this.mesh.root.parent.remove(this.mesh.root); this.mesh.root.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material !== BT.mats.blob) o.material.dispose(); }); };

/* ---------- traffic on the street grid ---------- */
BT.Traffic = function (world, count) {
  const T = this; T.W = world; T.cars = [];
  const S = BT.WORLD, rnd = BT.RNG(29);
  const kinds = ['aurelia', 'summit', 'ridgeback', 'scout', 'wagon', 'sundance', 'wagon', 'aurelia', 'summit'];
  for (let i = 0; i < count; i++) {
    const k = kinds[i % kinds.length];
    const horiz = rnd.chance(0.5);
    const ix = rnd.int(0, S.X.length - 2), iz = rnd.int(0, S.Z.length - 1);
    const node = horiz ? { ix, iz } : { ix: rnd.int(0, S.X.length - 1), iz: rnd.int(0, S.Z.length - 2) };
    const dir = horiz ? [1, 0] : [0, 1];
    const c = new BT.Car(world, k, rnd.pick(BT.CARS[k].colors), 0, 0, 0, { traffic: true });
    c.ai = { node, dir, s: rnd.range(10, 50), v: rnd.range(8, 11), base: rnd.range(8.5, 11.5), honkT: 0, wait: 0 };
    T.cars.push(c);
    T.place(c, 0);
  }
};
BT.Traffic.prototype.segLen = function (ai) { const S = BT.WORLD; return ai.dir[0] ? S.X[ai.node.ix + 1] - S.X[ai.node.ix] : S.Z[ai.node.iz + 1] - S.Z[ai.node.iz]; };
BT.Traffic.prototype.place = function (c, dt) {
  const S = BT.WORLD, ai = c.ai;
  const nx = S.X[ai.node.ix], nz = S.Z[ai.node.iz];
  const len = this.segLen(ai);
  // travelling forward along +dir from node, or backward (-dir) from the far node
  const sign = ai.back ? -1 : 1;
  const startX = ai.back ? nx + ai.dir[0] * len : nx, startZ = ai.back ? nz + ai.dir[1] * len : nz;
  const fx = ai.dir[0] * sign, fz = ai.dir[1] * sign;
  const rx = -fz, rz = fx; // right-hand lane
  const tx = startX + fx * ai.s + rx * 3, tz = startZ + fz * ai.s + rz * 3;
  const ry = Math.atan2(fx, fz);
  if (dt > 0) { c.speed = ai.v; c.x = tx; c.z = tz; c.ry = dampAng(c.ry, ry, 8, dt); }
  else { c.x = tx; c.z = tz; c.ry = ry; }
  c.y = 0.02;
};
BT.Traffic.prototype.update = function (dt, player, playerCar, cam, parked) {
  const S = BT.WORLD;
  for (const c of this.cars) {
    const ai = c.ai;
    // look ahead for the player, the player's car and other traffic
    const fx = Math.sin(c.ry), fz = Math.cos(c.ry);
    let blocked = false;
    const check = (x, z, r) => { const dx = x - c.x, dz = z - c.z; const ahead = dx * fx + dz * fz, side = Math.abs(dx * fz - dz * fx); if (ahead > 0 && ahead < 11 && side < r) blocked = true; };
    if (player) check(player.x, player.z, 2.2);
    if (playerCar) check(playerCar.x, playerCar.z, 2.8);
    for (const o of this.cars) if (o !== c) check(o.x, o.z, 2.2);
    if (parked && ai.wait < 6) for (const o of parked) if (o !== playerCar) check(o.x, o.z, 2.4);
    if (blocked) { ai.v = Math.max(0, ai.v - 22 * dt); ai.wait += dt; if (ai.wait > 3 && ai.honkT <= 0 && player && dist2(c.x, c.z, player.x, player.z) < 900) { ai.honkT = 6; BT.bus.emit('sfx', { name: 'npchonk', x: c.x, z: c.z }); } }
    else { ai.v = Math.min(ai.base, ai.v + 5 * dt); ai.wait = 0; }
    ai.honkT -= dt;
    ai.s += ai.v * dt;
    const len = this.segLen(ai);
    if (ai.s >= len - 3) {
      // arrive at the next intersection: pick a new direction (never a U-turn, stay on the grid)
      const sign = ai.back ? -1 : 1;
      const cur = [ai.dir[0] * sign, ai.dir[1] * sign];
      const nIx = ai.node.ix + (ai.back ? 0 : ai.dir[0]), nIz = ai.node.iz + (ai.back ? 0 : ai.dir[1]);
      const opts = [];
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (d[0] === -cur[0] && d[1] === -cur[1]) continue;
        const tx = nIx + d[0], tz = nIz + d[1];
        if (tx < 0 || tx >= S.X.length || tz < 0 || tz >= S.Z.length) continue;
        opts.push(d);
      }
      const d = opts.length ? opts[Math.floor(Math.random() * opts.length)] : [-cur[0], -cur[1]];
      if (d[0] > 0 || d[1] > 0) { ai.node = { ix: nIx, iz: nIz }; ai.dir = d; ai.back = false; }
      else { ai.node = { ix: nIx + d[0], iz: nIz + d[1] }; ai.dir = [-d[0], -d[1]]; ai.back = true; }
      ai.s = 3;
    }
    this.place(c, dt);
    c.update(dt, null);
    const far = cam && Math.abs(c.x - cam.x) + Math.abs(c.z - cam.z) > 220;
    c.mesh.root.visible = !far;
  }
};
/* ===== BONNTOWN people and animals: townsfolk with daily routines, three friends,
   a dachshund, dolphins and gulls. Nobody gets hurt: people hop out of the way. ===== */

BT.randomLook = function (rnd) {
  return {
    body: rnd.chance(0.5) ? 'f' : 'm', skin: rnd.pick(BT.SKIN), hair: rnd.pick(BT.HAIRS)[0], hairColor: rnd.pick(BT.HAIRC.slice(0, 11)), eyes: rnd.pick(BT.EYEC),
    top: rnd.pick(['tee', 'tee', 'hoodie', 'jacket', 'dress', 'vest', 'suit']), topColor: rnd.pick(BT.PALETTE), topColor2: rnd.pick(BT.PALETTE),
    bottom: rnd.pick(['shorts', 'pants', 'pants', 'skirt']), bottomColor: rnd.pick(BT.PALETTE.slice(10)), shoes: rnd.pick(['#ffffff', '#1e2230', '#8a5a3a', '#e84a4a']),
    hat: rnd.chance(0.3) ? rnd.pick(['cap', 'beanie', 'ranch', 'beret', 'flower', 'headband']) : 'none', hatColor: rnd.pick(BT.PALETTE),
    acc: rnd.chance(0.35) ? rnd.pick(['backpack', 'glasses', 'shades', 'scarf', 'camera', 'necklace']) : 'none', accColor: rnd.pick(BT.PALETTE)
  };
};

BT.FRIENDS = {
  marigold: { name: 'Marigold Vale', where: 'cafe', look: { model: 'f_marigold', skin: BT.SKIN[2], hair: 'pigtails', hairColor: BT.HAIRC[8], eyes: BT.EYEC[3], top: 'dress', topColor: '#ffc83d', topColor2: '#ffffff', bottom: 'skirt', bottomColor: '#ffc83d', shoes: '#ff6fae', hat: 'flower', hatColor: '#ff6fae', acc: 'none', accColor: '#000' },
    hello: ['Hi! The café\'s smoothie machine broke again, so I\'m people-watching instead.', 'You came back! Sit, sit. Tell me everything.', 'Best friend alert! Want to hear a secret about the boardwalk?'],
    ask: { text: 'Could you grab me a Honeydew smoothie from the hut on the boardwalk? Mango, please.', item: 'smoothie', thanks: 'Mango! You remembered! You are officially the best.' },
    topics: [['What\'s fun around here?', 'The Sunset Wheel on the pier at night is magic. And the glass elevator in Honeynewt Tower goes all the way up.'], ['Any gossip?', 'Someone saw a tiny dog on top of Honeynewt Tower. A DOG. On a ROOF. I need answers.'], ['What do you want to be?', 'A marine biologist who also runs a café. On a boat. With a dolphin named Waffles.']] },
  theo: { name: 'Theo Park', where: 'plaza', look: { model: 'f_theo', skin: BT.SKIN[1], hair: 'spiky', hairColor: BT.HAIRC[0], eyes: BT.EYEC[0], top: 'hoodie', topColor: '#2fb6d8', topColor2: '#ffffff', bottom: 'shorts', bottomColor: '#4a4a52', shoes: '#e84a4a', hat: 'cap', hatColor: '#ffd23c', acc: 'none', accColor: '#000' },
    hello: ['Yo! Did you see that last jump? Neither did I. I fell off.', 'Hey hey! Ready to fly?', 'My favorite stunt driver is here!'],
    ask: { text: 'Bet you can\'t score 1,500 points at the Stunt Show. Hit the ramps in any car!', item: 'stunts', thanks: 'NO WAY. That was legendary. I\'m telling everyone.' },
    topics: [['Any tips?', 'Steer while you\'re in the air to spin. More airtime, more points. Turbo before the ramp!'], ['Best car?', 'The Sundance Roadster is fast, but the Dune Darter flies like a frisbee.'], ['Where did you learn?', 'My grandpa built the first ramp here out of an old door. True story. Well, mostly true.']] },
  wren: { name: 'Keeper Wren', where: 'lighthouse', look: { model: 'f_wren', skin: BT.SKIN[5], hair: 'bun', hairColor: BT.HAIRC[9], eyes: BT.EYEC[1], top: 'coat', topColor: '#1d3a6e', topColor2: '#ffffff', bottom: 'pants', bottomColor: '#1e2230', shoes: '#2a1e18', hat: 'captain', hatColor: '#1d3a6e', acc: 'glasses', accColor: '#c8a878' },
    hello: ['Ahoy there, young explorer. The sea is calm today.', 'Back again? Good. I have stories saved up for you.', 'My favorite visitor! Mind the gulls, they steal sandwiches.'],
    ask: { text: 'The town\'s old letters keep turning up in odd places since the timelines tangled. If you find one at the Liberty Meeting Hall, bring it to me.', item: 'letter', thanks: 'A real code letter! Let\'s crack it together.' },
    topics: [['How old is the lighthouse?', 'In our story it was built the same week the clocks went funny, so it is either 250 years old or brand new. Nobody can agree.'], ['Real history?', 'True fact: lighthouses used whale oil lamps long ago, then kerosene, and today most use electric lights.'], ['Seen anything strange?', 'Dolphins. They jump off the end of the pier at sunset. Bring a friend and watch.']] }
};

BT.People = function (world, engine, count) {
  const P = this; P.W = world; P.E = engine; P.list = []; P.friends = {};
  const rnd = BT.RNG(1999);
  // sidewalk loops around blocks
  P.loops = world.blocks.map((b) => { const o = 2.4; return [[b.x0 - o, b.z0 - o], [b.x1 + o, b.z0 - o], [b.x1 + o, b.z1 + o], [b.x0 - o, b.z1 + o]]; });
  // boardwalk stroll
  P.loops.push([[-150, world.boardwalk.z0 + 3], [170, world.boardwalk.z0 + 3], [170, world.boardwalk.z0 + 7], [-150, world.boardwalk.z0 + 7]]);
  const mat = BT.mats.vc;
  for (let i = 0; i < count; i++) {
    const loop = i % 3 === 0 ? P.loops[P.loops.length - 1] : rnd.pick(P.loops);
    const lk = BT.randomLook(rnd); const town = BT.TOWN_IDS.filter((id) => BT.ARA.cache[id]); if (town.length) lk.model = town[i % town.length];
    const rig = BT.buildCharacter(lk, { lod: 0.5, material: mat });
    const sc = rig.ara ? rnd.range(0.94, 1.04) : rnd.range(0.95, 1.18); rig.root.scale.setScalar(sc);
    engine.scene.add(rig.root);
    const p = { rig, loop, seg: rnd.int(0, 3), t: rnd(), dir: rnd.chance(0.5) ? 1 : -1, speed: rnd.range(1.1, 1.6), x: 0, z: 0, y: 0.16, ry: 0, hop: 0, hopV: 0, pause: 0, waveCD: 0 };
    P.list.push(p);
    P.place(p, 0);
  }
  // friends in their places
  const spot = { cafe: [world.cafe.x - 0.95, world.cafe.z, -Math.PI / 2, 'sit'], plaza: [world.plaza.cx + 18, world.plaza.cz + 18, -Math.PI * 0.75, 'idle'], lighthouse: [world.lighthouse.x + 2.5, world.lighthouse.z - 4.2, Math.PI, 'idle'] };
  for (const id in BT.FRIENDS) {
    const f = BT.FRIENDS[id], s = spot[f.where];
    const rig = BT.buildCharacter(f.look);
    engine.scene.add(rig.root);
    const y = world.groundAt(s[0], s[1], 5);
    rig.root.position.set(s[0], y + (s[3] === 'sit' ? -0.05 : 0), s[1]); rig.root.rotation.y = s[2];
    P.friends[id] = { id, def: f, rig, x: s[0], z: s[1], y, ry: s[2], mode: s[3] };
  }
  // the rooftop dachshund (an easter egg)
  P.dog = BT.buildDog('#a0522d');
  const T = world.tower; P.dog.root.position.set(T.x0 + 4, T.H + 0.56, T.z0 + 4); P.dog.root.rotation.y = 0.8; engine.scene.add(P.dog.root);
  // dolphins and gulls
  P.dolphins = [0, 1, 2].map((i) => { const d = BT.buildDolphin(); engine.scene.add(d); return { m: d, t: i * 2.3, x: BT.WORLD.PIER.x + 20 + i * 6, z: BT.WORLD.PIER.z1 + 30 }; });
  P.gulls = [];
  const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute([-0.7, 0.15, 0, 0, 0, 0.1, 0, 0, -0.1, 0.7, 0.15, 0, 0, 0, 0.1, 0, 0, -0.1], 3)); gg.computeVertexNormals();
  const gm = new THREE.MeshBasicMaterial({ color: 0xf4f4f4, side: THREE.DoubleSide });
  for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(gg, gm); engine.scene.add(m); P.gulls.push({ m, cx: rnd.range(-150, 170), cz: rnd.range(115, 200), r: rnd.range(8, 22), h: rnd.range(9, 18), a: rnd() * 6.28, s: rnd.range(0.3, 0.6) }); }
};
BT.People.prototype.place = function (p, dt) {
  const L = p.loop, a = L[p.seg], b = L[(p.seg + 1) % 4];
  p.x = lerp(a[0], b[0], p.t); p.z = lerp(a[1], b[1], p.t);
  const fx = b[0] - a[0], fz = b[1] - a[1];
  const ry = Math.atan2(fx * p.dir, fz * p.dir);
  p.ry = dt ? dampAng(p.ry, ry, 6, dt) : ry;
};
BT.People.prototype.update = function (dt, player, playerCar, cam, hours) {
  const night = hours < 6.5 || hours > 20;
  for (const p of this.list) {
    const md = Math.abs(p.x - cam.x) + Math.abs(p.z - cam.z), far = md > (p.rig.ara ? 80 : 130);
    p.rig.root.visible = !far;
    // walk the loop
    if (p.pause > 0) p.pause -= dt;
    else {
      const L = p.loop, a = L[p.seg], b = L[(p.seg + 1) % 4];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      p.t += (p.dir * p.speed * (night ? 0.8 : 1) * dt) / len;
      if (p.t > 1) { p.t = 0; p.seg = (p.seg + 1) % 4; if (Math.random() < 0.15) p.pause = 1 + Math.random() * 3; }
      if (p.t < 0) { p.t = 1; p.seg = (p.seg + 3) % 4; }
    }
    this.place(p, dt);
    // hop out of the way of cars, wave at the player
    if (playerCar && Math.abs(playerCar.speed) > 3) {
      const dx = p.x - playerCar.x, dz = p.z - playerCar.z;
      if (dx * dx + dz * dz < 16 && p.hop <= 0) { p.hop = 0.01; p.hopV = 5; p.dodgeX = dx; p.dodgeZ = dz; p.rig.setExpr('surprised', 1.2); BT.bus.emit('sfx', { name: 'whoa', x: p.x, z: p.z }); }
    }
    if (p.hop > 0) { p.hopV -= 16 * dt; p.hop += p.hopV * dt; const l = Math.hypot(p.dodgeX, p.dodgeZ) || 1; p.x += (p.dodgeX / l) * 3 * dt; p.z += (p.dodgeZ / l) * 3 * dt; if (p.hop <= 0) p.hop = 0; }
    if (player && !far) {
      const d2 = dist2(p.x, p.z, player.x, player.z);
      p.waveCD -= dt;
      if (d2 < 9 && p.waveCD <= 0 && p.pause <= 0) { p.pause = 1.6; p.waveCD = 20; p.rig.state.wave = 1.4; p.rig.setExpr('happy', 1.6); p.ry = Math.atan2(player.x - p.x, player.z - p.z); }
    }
    p.y = this.W.groundAt(p.x, p.z, 1);
    p.rig.root.position.set(p.x, p.y + p.hop, p.z);
    p.rig.root.rotation.y = p.ry;
    p.animT = (p.animT || 0) + dt; // people further off move their arms and legs less often
    if (!far && (md < 40 || p.animT > 0.066)) { p.rig.anim(p.animT, { speed: p.pause > 0 ? 0 : p.speed, mode: p.hop > 0 ? 'jump' : p.pause > 0 ? 'idle' : 'walk', vy: p.hopV }); p.animT = 0; }
  }
  for (const id in this.friends) {
    const f = this.friends[id];
    if (Math.abs(f.x - cam.x) + Math.abs(f.z - cam.z) > 140) continue;
    if (player && f.mode !== 'sit') { const d2 = dist2(f.x, f.z, player.x, player.z); if (d2 < 36) f.rig.root.rotation.y = dampAng(f.rig.root.rotation.y, Math.atan2(player.x - f.x, player.z - f.z), 5, dt); }
    f.rig.anim(dt, { speed: 0, mode: f.dance > 0 ? 'dance' : f.mode });
    if (f.dance > 0) f.dance -= dt;
  }
  // dog wags; dolphins leap; gulls circle
  const d = this.dog; d.tail.rotation.y = Math.sin(performance.now() / 90) * 0.6; d.head.rotation.z = Math.sin(performance.now() / 700) * 0.15;
  for (const dl of this.dolphins) {
    dl.t += dt; const c = (dl.t % 6) / 1.4; const m = dl.m;
    if (c < 1) { m.visible = true; m.position.set(dl.x + c * 7, BT.WORLD.WATER_Y + Math.sin(c * Math.PI) * 3, dl.z); m.rotation.set(0, Math.PI / 2, -(c - 0.5) * 2.4); }
    else { m.visible = false; if (c > 3.5 && !dl.moved) { dl.moved = true; dl.x = BT.WORLD.PIER.x + 10 + Math.random() * 30; dl.z = BT.WORLD.PIER.z1 + 15 + Math.random() * 35; } }
    if (c < 1) dl.moved = false;
  }
  for (const g of this.gulls) { g.a += g.s * dt; g.m.position.set(g.cx + Math.cos(g.a) * g.r, g.h + Math.sin(g.a * 3) * 0.5, g.cz + Math.sin(g.a) * g.r); g.m.rotation.set(0, -g.a, Math.sin(performance.now() / 160 + g.cx) * 0.4); }
};

BT.buildDog = function (color) {
  const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color, roughness: 0.7 }); const dark = new THREE.MeshStandardMaterial({ color: 0x2a1a12, roughness: 0.6 });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.6, 4, 10), m); body.rotation.x = Math.PI / 2; body.position.y = 0.3; g.add(body);
  for (const [x, z] of [[0.1, 0.25], [-0.1, 0.25], [0.1, -0.25], [-0.1, -0.25]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.18, 6), m); l.position.set(x, 0.1, z); g.add(l); }
  const head = new THREE.Group(); head.position.set(0, 0.42, 0.45); g.add(head);
  const hm = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), m); head.add(hm);
  const snout = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.12, 4, 8), m); snout.rotation.x = Math.PI / 2; snout.position.set(0, -0.03, 0.16); head.add(snout);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), dark); nose.position.set(0, -0.02, 0.27); head.add(nose);
  for (const s of [-1, 1]) { const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.14, 4, 8), dark); ear.position.set(s * 0.12, -0.05, 0); ear.rotation.z = s * 0.3; head.add(ear); const eye = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), dark); eye.position.set(s * 0.06, 0.04, 0.12); head.add(eye); }
  const tail = new THREE.Group(); tail.position.set(0, 0.36, -0.42); g.add(tail); const tm = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.035, 0.22, 6), m); tm.rotation.x = -0.9; tm.position.set(0, 0.06, -0.08); tail.add(tm);
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return { root: g, head, tail };
};
BT.buildDolphin = function () {
  const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: 0x8ab4d8, roughness: 0.3, metalness: 0.1 });
  const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.35, 1.6, 4, 12), m); b.rotation.x = Math.PI / 2; g.add(b);
  const fin = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.5, 4), m); fin.position.set(0, 0.4, 0); fin.rotation.x = -0.4; g.add(fin);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.06, 0.3), m); tail.position.set(0, 0, -1.2); g.add(tail);
  const nose = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.3, 4, 8), m); nose.rotation.x = Math.PI / 2; nose.position.z = 1.2; g.add(nose);
  g.visible = false; return g;
};
/* ===== THE HONEYDEW radio and the HONEYNEWT SYSTEM =====
   Ten original albums in a bright modern pop style by made-up artists. Every song is
   composed live in code from a seed (chords, beat, bass, hook), so there are no
   recordings, no real artists' songs, no lyrics and no sound-alike voices.
   Sound effects and ambience are synthesised the same way. */

BT.ALBUMS = [
  { title: 'Sugar Static', artist: 'Kiki Lagoon', color: ['#ff6fae', '#ffd23c'], bpm: 118, style: 'synth', minor: false, tracks: ['Glow Stick Heart', 'Boardwalk Radio', 'Cherry Soda Skies', 'Static on the Line'] },
  { title: 'Postcards from the Pier', artist: 'The Saltwater Sparrows', color: ['#2fb6d8', '#ffe8a8'], bpm: 104, style: 'tropical', minor: false, tracks: ['Seashell Telephone', 'Flip-Flop Summer', 'Tidepool Dance', 'Wish You Were Here (Kind Of)'] },
  { title: 'Bubblegum Galaxy', artist: 'Juniper Jetset', color: ['#c04ad8', '#7ad0ff'], bpm: 128, style: 'bubble', minor: false, tracks: ['Orbit Around You', 'Moon Boots', 'Pink Planet', 'Zero Gravity Sleepover'] },
  { title: 'Neon Lemonade', artist: 'Coco Starling', color: ['#9bff3d', '#ff3df0'], bpm: 124, style: 'dance', minor: true, tracks: ['Sour Sweet', 'Lights Up Bonntown', 'Night Swim', 'Lemonade Laser'] },
  { title: 'Honey Hour', artist: 'Lulu Bellwether', color: ['#ffb347', '#fff1c8'], bpm: 96, style: 'mellow', minor: false, tracks: ['Golden Hour Walk', 'Porch Swing', 'Slow Bicycle', 'Honey on Toast'] },
  { title: 'Glitter Getaway', artist: 'The Pastel Parade', color: ['#ff8a3d', '#b8e8ff'], bpm: 112, style: 'funk', minor: false, tracks: ['Roller Rink Royalty', 'Disco Sneakers', 'Getaway Car (Very Slow, Very Safe)', 'Shimmy Shimmy'] },
  { title: 'Midnight Milkshake', artist: 'Nova Quill', color: ['#3a3a8a', '#ff9ad8'], bpm: 100, style: 'dream', minor: true, tracks: ['Stardust Straw', 'Streetlight Lullaby', 'Pillow Talk Planets', 'Last Scoop'] },
  { title: 'Backroad Sunshine', artist: 'Daisy Wildwood', color: ['#e8a23a', '#a8dc8a'], bpm: 110, style: 'country', minor: false, tracks: ['Dirt Road Daydream', 'Highland Cow Hoedown', 'Front Porch Fireflies', 'Windows Down'] },
  { title: 'Polaris Pop', artist: 'Comet Club', color: ['#2a6aff', '#ffd23c'], bpm: 132, style: 'energy', minor: false, tracks: ['Jump the Moon', 'Rocket Ribbon', 'Hyperdrive Hug', 'Count to Infinity'] },
  { title: 'Sunday Sundae', artist: 'Pip & the Kite Strings', color: ['#ff9a9a', '#ffffff'], bpm: 92, style: 'acoustic', minor: false, tracks: ['Sprinkles', 'Lazy Kite', 'Paper Boat Parade', 'See You Monday'] }
];

BT.Audio = function (save) {
  const A = this;
  A.save = save; A.ready = false; A.music = null; A.engineOsc = null;
  A.unlock = function () {
    if (A.ctx) { if (A.ctx.state === 'suspended') A.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const ctx = (A.ctx = new AC());
    A.master = ctx.createGain(); A.master.gain.value = 0.9;
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
    A.master.connect(comp); comp.connect(ctx.destination);
    A.musicBus = ctx.createGain(); A.musicBus.gain.value = save.settings.music * 0.55; A.musicBus.connect(A.master);
    A.radioBus = ctx.createGain(); A.radioBus.gain.value = 1; A.radioBus.connect(A.musicBus);
    A.sfxBus = ctx.createGain(); A.sfxBus.gain.value = save.settings.sfx; A.sfxBus.connect(A.master);
    // shared reverb and delay for polish
    A.verb = ctx.createConvolver(); const len = ctx.sampleRate * 1.6, ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
    A.verb.buffer = ir; A.verbSend = ctx.createGain(); A.verbSend.gain.value = 0.22; A.verbSend.connect(A.verb); A.verb.connect(A.radioBus);
    A.delay = ctx.createDelay(1); A.delay.delayTime.value = 0.3; const fb = ctx.createGain(); fb.gain.value = 0.28; A.delay.connect(fb); fb.connect(A.delay); A.delaySend = ctx.createGain(); A.delaySend.gain.value = 0.16; A.delaySend.connect(A.delay); A.delay.connect(A.radioBus);
    A.noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const nd = A.noise.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    // ambience: waves and a soft town hum
    A.ambWaves = A.loopNoise(400, 0.0, 'lowpass'); A.ambTown = A.loopNoise(220, 0.0, 'lowpass');
    A.ready = true;
    BT.bus.emit('audioready');
  };
  A.loopNoise = function (freq, vol, type) {
    const ctx = A.ctx, src = ctx.createBufferSource(); src.buffer = A.noise; src.loop = true;
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; const g = ctx.createGain(); g.gain.value = vol;
    src.connect(f); f.connect(g); g.connect(A.sfxBus); src.start(); return { src, f, g };
  };
  A.setVolumes = function () { if (!A.ready) return; A.musicBus.gain.setTargetAtTime(save.settings.music * 0.55, A.ctx.currentTime, 0.05); A.sfxBus.gain.setTargetAtTime(save.settings.sfx, A.ctx.currentTime, 0.05); };
  A.suspend = function () { if (A.ctx && A.ctx.state === 'running') A.ctx.suspend(); };
  A.resume = function () { if (A.ctx && A.ctx.state === 'suspended') A.ctx.resume(); };
  A.dispose = function () { if (A.music) A.music.stop(); if (A.ctx) { try { A.ctx.close(); } catch (e) { /* ignore */ } } A.ctx = null; A.ready = false; };

  /* ---------- sound effects ---------- */
  A.env = function (g, t, a, peak, d, sus, r, end) { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(Math.max(0.0001, sus), t + a + d); g.gain.setValueAtTime(Math.max(0.0001, sus), end); g.gain.exponentialRampToValueAtTime(0.0001, end + r); };
  A.tone = function (freq, dur, type, vol, bus, when, slideTo) {
    const ctx = A.ctx, t = when || ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t); if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    o.connect(g); g.connect(bus || A.sfxBus); A.env(g, t, 0.005, vol || 0.2, dur * 0.3, (vol || 0.2) * 0.4, dur * 0.6, t + dur * 0.4); o.start(t); o.stop(t + dur + 0.1);
  };
  A.burst = function (dur, freq, type, vol, bus, when, q) {
    const ctx = A.ctx, t = when || ctx.currentTime, s = ctx.createBufferSource(); s.buffer = A.noise;
    const f = ctx.createBiquadFilter(); f.type = type || 'bandpass'; f.frequency.value = freq || 1000; if (q) f.Q.value = q; const g = ctx.createGain();
    s.connect(f); f.connect(g); g.connect(bus || A.sfxBus); g.gain.setValueAtTime(vol || 0.2, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
  };
  A.sfx = function (name, opts) {
    if (!A.ready || A.ctx.state !== 'running') return;
    const t = A.ctx.currentTime;
    switch (name) {
      case 'step': A.burst(0.06, 900 + Math.random() * 300, 'bandpass', 0.05); break;
      case 'jump': A.tone(320, 0.18, 'triangle', 0.12, null, t, 620); break;
      case 'land': A.burst(0.1, 300, 'lowpass', 0.12); break;
      case 'splash': A.burst(0.5, 1200, 'lowpass', 0.25); A.burst(0.3, 3000, 'highpass', 0.08, null, t + 0.05); break;
      case 'collect': [0, 4, 7, 12].forEach((s, i) => A.tone(784 * Math.pow(2, s / 12), 0.25, 'triangle', 0.13, null, t + i * 0.06)); break;
      case 'ui': A.tone(660, 0.07, 'sine', 0.08); break;
      case 'door': A.tone(520, 0.12, 'sine', 0.1); A.tone(780, 0.16, 'sine', 0.1, null, t + 0.1); break;
      case 'ding': A.tone(1046, 0.6, 'sine', 0.15); A.tone(1318, 0.8, 'sine', 0.1, null, t + 0.15); break;
      case 'horn': A.tone(392, 0.32, 'square', 0.06); A.tone(494, 0.32, 'square', 0.05); break;
      case 'npchonk': A.tone(440, 0.12, 'square', 0.035); A.tone(440, 0.12, 'square', 0.035, null, t + 0.18); break;
      case 'turbo': A.burst(0.9, 600, 'bandpass', 0.2, null, t, 2); A.tone(200, 0.9, 'sawtooth', 0.04, null, t, 700); break;
      case 'whoa': A.tone(500, 0.25, 'triangle', 0.05, null, t, 300); break;
      case 'bump': A.burst(0.18, 180, 'lowpass', 0.25); break;
      case 'win': [0, 4, 7, 12, 16, 19, 24].forEach((s, i) => A.tone(523 * Math.pow(2, s / 12), 0.35, 'triangle', 0.12, null, t + i * 0.08)); break;
      case 'heart': A.tone(880, 0.2, 'sine', 0.1); A.tone(1175, 0.3, 'sine', 0.1, null, t + 0.12); break;
      case 'stunt': A.tone(660, 0.12, 'square', 0.05); A.tone(990, 0.2, 'square', 0.05, null, t + 0.1); break;
      case 'umbrella': A.burst(0.25, 2000, 'highpass', 0.08); A.tone(700, 0.2, 'sine', 0.06, null, t, 1000); break;
      case 'portal': A.tone(220, 1.2, 'sine', 0.08, null, t, 880); A.tone(330, 1.2, 'sine', 0.05, null, t + 0.1, 1320); break;
      case 'woof': A.tone(300, 0.12, 'sawtooth', 0.06, null, t, 180); A.tone(320, 0.12, 'sawtooth', 0.06, null, t + 0.2, 190); break;
      case 'click': A.burst(0.03, 3000, 'highpass', 0.08); break;
    }
  };
  // engine sound for the car the player drives
  A.engine = function (on, speed, kind) {
    if (!A.ready) return;
    const ctx = A.ctx;
    if (on && !A.engineOsc) {
      const o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      o1.type = 'sawtooth'; o2.type = 'square'; f.type = 'lowpass'; f.frequency.value = 500; g.gain.value = 0.0001;
      o1.connect(f); o2.connect(f); f.connect(g); g.connect(A.sfxBus); o1.start(); o2.start();
      A.engineOsc = { o1, o2, f, g };
    }
    if (!on && A.engineOsc) { const e = A.engineOsc; e.g.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.1); setTimeout(() => { try { e.o1.stop(); e.o2.stop(); } catch (er) { /* ignore */ } }, 400); A.engineOsc = null; return; }
    if (A.engineOsc) {
      const e = A.engineOsc, s = Math.abs(speed), base = kind === 'cart' ? 70 : 45;
      const gear = (s % 9) / 9;
      e.o1.frequency.setTargetAtTime(base + s * 2.2 + gear * 30, ctx.currentTime, 0.05);
      e.o2.frequency.setTargetAtTime((base + s * 2.2 + gear * 30) * 0.5, ctx.currentTime, 0.05);
      e.f.frequency.setTargetAtTime(300 + s * 25, ctx.currentTime, 0.05);
      e.g.gain.setTargetAtTime(0.03 + Math.min(0.05, s * 0.002), ctx.currentTime, 0.08);
    }
  };
  A.ambience = function (nearBeach, inTown, night) {
    if (!A.ready) return; const t = A.ctx.currentTime;
    A.ambWaves.g.gain.setTargetAtTime(nearBeach * 0.12, t, 0.5);
    A.ambWaves.f.frequency.setTargetAtTime(300 + Math.sin(t * 0.6) * 150 + 150, t, 0.4);
    A.ambTown.g.gain.setTargetAtTime(inTown * (night ? 0.02 : 0.045), t, 0.5);
  };
};

/* ---------- the song composer ---------- */
BT.Song = function (audio, albumIdx, trackIdx) {
  const S = this, A = audio, ctx = A.ctx, al = BT.ALBUMS[albumIdx];
  S.album = al; S.title = al.tracks[trackIdx]; S.albumIdx = albumIdx; S.trackIdx = trackIdx;
  const rnd = BT.RNG(albumIdx * 101 + trackIdx * 17 + 5);
  const bpm = al.bpm + rnd.int(-4, 4);
  const step = 60 / bpm / 4; // a sixteenth note
  const root = 48 + rnd.pick([0, 2, 4, 5, 7, 9]) - (rnd.chance(0.5) ? 12 : 0) + 12;
  const major = [0, 2, 4, 5, 7, 9, 11], minor = [0, 2, 3, 5, 7, 8, 10];
  const scale = al.minor ? minor : major;
  const progs = al.minor ? [[0, 5, 2, 6], [0, 3, 4, 4], [5, 3, 0, 4], [0, 6, 5, 6]] : [[0, 4, 5, 3], [5, 3, 0, 4], [0, 5, 3, 4], [3, 4, 0, 0], [0, 3, 5, 4]];
  const prog = rnd.pick(progs), prog2 = rnd.pick(progs);
  const st = al.style;
  const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);
  const deg = (d, oct) => root + Math.floor(d / 7) * 12 + scale[((d % 7) + 7) % 7] + (oct || 0) * 12;
  // hook: two bars of eighth notes, chord-tone heavy, with rests
  const mkMotif = (lo) => { const m = []; for (let i = 0; i < 16; i++) { const strong = i % 4 === 0; if (!strong && rnd() < 0.38) { m.push(null); continue; } m.push(rnd.pick(strong ? [0, 2, 4, 7] : [0, 1, 2, 3, 4, 5, 7]) + (lo ? 0 : rnd.chance(0.25) ? 7 : 0)); } return m; };
  const hook = mkMotif(false), verse = mkMotif(true);
  const lengthBars = 48;
  const section = (bar) => { const b = bar % 48; return b < 4 ? 'intro' : b < 12 ? 'verse' : b < 20 ? 'chorus' : b < 28 ? 'verse' : b < 36 ? 'chorus' : b < 40 ? 'bridge' : b < 46 ? 'chorus' : 'outro'; };
  S.duration = lengthBars * 16 * step;
  let next = ctx.currentTime + 0.1, n = 0;
  const out = A.radioBus;
  const vg = (v) => { const g = ctx.createGain(); g.gain.value = v; g.connect(out); return g; };
  const drumBus = vg(0.9), bassBus = vg(0.75), padBus = vg(0.35), leadBus = vg(0.42), pluckBus = vg(0.5);
  padBus.connect(A.verbSend); leadBus.connect(A.delaySend); leadBus.connect(A.verbSend); pluckBus.connect(A.verbSend);
  const kick = (t) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12); g.gain.setValueAtTime(0.9, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3); o.connect(g); g.connect(drumBus); o.start(t); o.stop(t + 0.32); };
  const snare = (t, v) => { A.burst(0.16, 1800, 'bandpass', 0.35 * (v || 1), drumBus, t, 0.8); const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = 190; g.gain.setValueAtTime(0.25 * (v || 1), t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.1); o.connect(g); g.connect(drumBus); o.start(t); o.stop(t + 0.12); };
  const clap = (t) => { for (let i = 0; i < 3; i++) A.burst(0.08, 1400, 'bandpass', 0.22, drumBus, t + i * 0.012, 1.2); };
  const hat = (t, v) => A.burst(0.04, 8000, 'highpass', 0.1 * (v || 1), drumBus, t);
  const shaker = (t) => A.burst(0.05, 5000, 'bandpass', 0.06, drumBus, t, 2);
  const synth = (bus, f, t, dur, type, vol, cut, a, detune) => {
    const o = ctx.createOscillator(), g = ctx.createGain(), fl = ctx.createBiquadFilter();
    o.type = type; o.frequency.value = f; if (detune) o.detune.value = detune; fl.type = 'lowpass'; fl.frequency.setValueAtTime(cut, t); fl.frequency.exponentialRampToValueAtTime(Math.max(200, cut * 0.4), t + dur);
    o.connect(fl); fl.connect(g); g.connect(bus);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + (a || 0.01)); g.gain.setValueAtTime(vol, t + Math.max(a || 0.01, dur * 0.6)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.08);
    o.start(t); o.stop(t + dur + 0.12);
  };
  const leadType = { synth: 'square', tropical: 'triangle', bubble: 'square', dance: 'sawtooth', mellow: 'triangle', funk: 'square', dream: 'sine', country: 'triangle', energy: 'sawtooth', acoustic: 'triangle' }[st];
  const pluckStyle = st === 'tropical' || st === 'country' || st === 'acoustic' || st === 'mellow';
  const schedule = (i, t) => {
    const bar = Math.floor(i / 16), s16 = i % 16, sec = section(bar);
    const p = sec === 'bridge' ? prog2 : prog;
    const chord = p[Math.floor(bar % 4)];
    const full = sec === 'chorus', calm = sec === 'intro' || sec === 'outro' || sec === 'bridge';
    // drums
    const four = st === 'dance' || st === 'energy' || st === 'bubble' || (full && st !== 'dream' && st !== 'acoustic');
    if (!calm || sec === 'bridge') {
      if (four ? s16 % 4 === 0 : s16 === 0 || s16 === 10 || (s16 === 8 && st === 'funk')) kick(t);
      if (s16 === 4 || s16 === 12) { if (st === 'dance' || st === 'energy' || st === 'bubble') clap(t); else snare(t, st === 'acoustic' || st === 'mellow' ? 0.5 : 1); }
      if (st === 'tropical' || st === 'acoustic' || st === 'country') { if (s16 % 2 === 1) shaker(t); } else if (s16 % 2 === 0 || (full && st === 'funk')) hat(t, s16 % 4 === 2 ? 1 : 0.5);
      if (full && s16 === 15 && bar % 4 === 3) snare(t, 0.6);
    } else if (s16 % 4 === 0 && sec === 'intro' && bar >= 2) hat(t, 0.6);
    // pad on each bar
    if (s16 === 0) { const notes = [chord, chord + 2, chord + 4]; for (const d of notes) for (const dt of [-7, 7]) synth(padBus, midi(deg(d)), t, step * 16, st === 'dream' || st === 'mellow' ? 'triangle' : 'sawtooth', calm ? 0.05 : 0.04, st === 'dream' ? 1200 : 1800, 0.25, dt); }
    // bass
    if (!(sec === 'intro' && bar < 2)) {
      const bpat = st === 'funk' ? [0, 3, 6, 8, 10, 11, 14] : st === 'dance' || st === 'energy' ? [2, 6, 10, 14] : st === 'tropical' ? [0, 3, 8, 11] : [0, 6, 8, 12];
      if (bpat.includes(s16)) { const oct = st === 'funk' && (s16 === 6 || s16 === 14) ? 1 : 0; synth(bassBus, midi(deg(chord, -2 + oct)), t, step * (st === 'dance' ? 1.6 : 2.2), st === 'mellow' || st === 'acoustic' ? 'triangle' : 'sawtooth', 0.32, 700, 0.005); }
    }
    // plucks / arpeggio
    if (pluckStyle || full) { if (s16 % 2 === 0 && (pluckStyle || s16 % 4 === 2)) { const arp = [chord, chord + 2, chord + 4, chord + 7]; const d = arp[(s16 / 2) % 4]; synth(pluckBus, midi(deg(d, pluckStyle ? 0 : 1)), t, step * 1.5, 'triangle', 0.12, 3200, 0.003); } }
    // lead hook: chorus gets the hook, verse a lower phrase, bridge rests
    if ((sec === 'chorus' || sec === 'verse') && s16 % 2 === 0) {
      const m = sec === 'chorus' ? hook : verse; const k = ((bar % 2) * 8 + s16 / 2) | 0; const v = m[k];
      if (v !== null && v !== undefined) {
        let d = chord + v; if (s16 % 8 === 0) { const ct = [chord, chord + 2, chord + 4, chord + 7]; d = ct.reduce((a, b) => (Math.abs(b - d) < Math.abs(a - d) ? b : a), ct[0]); }
        synth(leadBus, midi(deg(d, sec === 'chorus' ? 1 : 0)), t, step * (rnd() < 0.3 ? 3.5 : 1.7), leadType, sec === 'chorus' ? 0.12 : 0.08, sec === 'chorus' ? 3500 : 2200, 0.01, rnd.chance(0.5) ? 4 : -4);
      }
    }
  };
  S.timer = null; S.ended = false;
  S.start = function () {
    const tick = () => {
      if (!A.ctx || S.ended) return;
      while (next < ctx.currentTime + 0.15) { if (n >= lengthBars * 16) { S.ended = true; BT.bus.emit('songend', S); return; } schedule(n, next); next += step; n++; }
      S.timer = setTimeout(tick, 30);
    };
    tick();
  };
  S.stop = function () { S.ended = true; clearTimeout(S.timer); for (const b of [drumBus, bassBus, padBus, leadBus, pluckBus]) { try { b.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.05); setTimeout(() => b.disconnect(), 400); } catch (e) { /* ignore */ } } };
  S.progress = () => Math.min(1, n / (lengthBars * 16));
};

/* ---------- the radio itself ---------- */
BT.Radio = function (audio, save) {
  const R = this; R.A = audio; R.save = save; R.song = null; R.on = save.radio.on !== false; R.playing = false;
  R.play = function (album, track) {
    if (!audio.ready) return;
    if (R.song) R.song.stop();
    save.radio.album = album; save.radio.track = track;
    R.song = new BT.Song(audio, album, track); R.song.start(); R.playing = true;
    BT.bus.emit('radio', { album, track, title: R.song.title, artist: BT.ALBUMS[album].artist });
  };
  R.stop = function () { if (R.song) R.song.stop(); R.song = null; R.playing = false; BT.bus.emit('radio', null); };
  R.next = function (d) { let a = save.radio.album, t = save.radio.track + (d || 1); if (t > 3) { t = 0; a = (a + 1) % 10; } if (t < 0) { t = 3; a = (a + 9) % 10; } R.play(a, t); };
  R.nextAlbum = function (d) { R.play((save.radio.album + (d || 1) + 10) % 10, 0); };
  BT.bus.on('songend', (s) => { if (s === R.song) R.next(1); });
};

/* Album cover art, painted in code */
BT.albumArt = function (i, size) {
  const al = BT.ALBUMS[i]; size = size || 160;
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, size, size); gr.addColorStop(0, al.color[0]); gr.addColorStop(1, al.color[1]); g.fillStyle = gr; g.fillRect(0, 0, size, size);
  const rnd = BT.RNG(i * 7 + 3);
  const motif = ['circles', 'waves', 'stars', 'stripes', 'sun', 'disco', 'moon', 'hills', 'rings', 'drops'][i];
  g.globalAlpha = 0.5; g.fillStyle = '#ffffff'; g.strokeStyle = '#ffffff'; g.lineWidth = size / 40;
  if (motif === 'circles') for (let k = 0; k < 8; k++) { g.beginPath(); g.arc(rnd() * size, rnd() * size, rnd() * size * 0.2 + 6, 0, 6.28); g.fill(); }
  if (motif === 'waves') for (let k = 0; k < 6; k++) { g.beginPath(); for (let x = 0; x <= size; x += 4) g.lineTo(x, size * 0.3 + k * size * 0.1 + Math.sin(x / size * 12 + k) * size * 0.03); g.stroke(); }
  if (motif === 'stars') for (let k = 0; k < 30; k++) { const x = rnd() * size, y = rnd() * size, r = rnd() * 3 + 1; g.fillRect(x - r, y, r * 2, 1.5); g.fillRect(x, y - r, 1.5, r * 2); }
  if (motif === 'stripes') for (let k = 0; k < 10; k++) { g.fillRect(0, k * size / 10, size, size / 25); }
  if (motif === 'sun') { g.beginPath(); g.arc(size / 2, size * 0.6, size * 0.28, 0, 6.28); g.fill(); }
  if (motif === 'disco') for (let x = 0; x < size; x += size / 10) for (let y = 0; y < size; y += size / 10) if (rnd() < 0.4) g.fillRect(x + 1, y + 1, size / 10 - 2, size / 10 - 2);
  if (motif === 'moon') { g.beginPath(); g.arc(size * 0.6, size * 0.4, size * 0.22, 0, 6.28); g.fill(); g.globalAlpha = 1; g.fillStyle = al.color[0]; g.beginPath(); g.arc(size * 0.68, size * 0.35, size * 0.2, 0, 6.28); g.fill(); g.fillStyle = '#ffffff'; }
  if (motif === 'hills') for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(size * (0.2 + k * 0.35), size, size * 0.4, size * (0.3 + k * 0.08), 0, 0, 6.28); g.fill(); }
  if (motif === 'rings') for (let k = 1; k < 6; k++) { g.beginPath(); g.arc(size / 2, size / 2, k * size / 12, 0, 6.28); g.stroke(); }
  if (motif === 'drops') for (let k = 0; k < 14; k++) { g.beginPath(); g.ellipse(rnd() * size, rnd() * size, 5, 9, 0, 0, 6.28); g.fill(); }
  g.globalAlpha = 1;
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(0, size * 0.72, size, size * 0.28);
  g.fillStyle = '#ffffff'; g.font = 'bold ' + Math.round(size / 10) + 'px "Avenir Next", "Trebuchet MS", system-ui, sans-serif'; g.textAlign = 'left';
  g.fillText(al.title, size * 0.06, size * 0.84, size * 0.88);
  g.font = Math.round(size / 14) + 'px "Avenir Next", "Trebuchet MS", system-ui, sans-serif'; g.fillText(al.artist, size * 0.06, size * 0.94, size * 0.88);
  return c;
};
/* ===== BONNTOWN gameplay: the player, camera, day and night, weather, honeycombs,
   friends, missions, the glass elevator, the boutique interior and the easter eggs. ===== */

BT.HONEY_SPOTS = null; // filled from the world layout

BT.Game = function (E, W, save, input, audio, radio) {
  const G = this;
  Object.assign(G, { E, W, save, input, audio, radio });
  G.cars = []; G.mission = null; G.carry = null; G.inside = null; G.time = 0;
  G.hours = 10; G.weather = 'clear'; G.weatherT = 120; G.rain = 0;
  G.stats = { distance: 0, jumps: 0 };
  const rnd = BT.RNG(8);

  /* ---------- player ---------- */
  const def = BT.charById(save.char.preset);
  G.look = save.char.look ? Object.assign({}, def.look, save.char.look) : Object.assign({}, def.look);
  G.perk = def.perk;
  const P = (G.player = { x: W.spawn.x, y: 0.16, z: W.spawn.z, vy: 0, ry: W.spawn.ry, speed: 0, vx: 0, vz: 0, grounded: true, swim: false, umbrella: false, car: null, stepT: 0, airY: 0 });
  if (save.pos && isFinite(save.pos.x) && isFinite(save.pos.z) && !save.pos.inside) { P.x = save.pos.x; P.z = save.pos.z; P.y = W.groundAt(P.x, P.z, (save.pos.y || 0) + 1); P.ry = save.pos.ry || 0; }
  G.rig = BT.buildCharacter(G.look);
  E.scene.add(G.rig.root);
  // props sit in the hands (old cartoon rigs have no hand joint, so they hang from the arm)
  const hand = (r, sd) => r['hand' + sd] || r['arm' + sd];
  G.umbrella = BT.buildUmbrella(); G.cup = BT.buildCup(); G.letter = BT.buildLetter();
  G.attachProps = function () { const r = G.rig, h = !!r.handL; hand(r, 'R').add(G.umbrella); hand(r, 'L').add(G.cup); hand(r, 'L').add(G.letter); G.umbrella.position.y = h ? -0.06 : -0.48; G.cup.position.set(0, h ? -0.07 : -0.55, h ? 0.04 : 0.06); G.letter.position.set(0, h ? -0.08 : -0.56, h ? 0.04 : 0.06); };
  G.attachProps(); G.umbrella.visible = false; G.cup.visible = false; G.letter.visible = false;

  G.rebuildCharacter = function () {
    const parent = G.rig.root.parent, pos = G.rig.root.position.clone(), rot = G.rig.root.rotation.y;
    G.umbrella.removeFromParent(); G.cup.removeFromParent(); G.letter.removeFromParent();
    parent.remove(G.rig.root); G.rig.dispose();
    G.rig = BT.buildCharacter(G.look);
    G.attachProps();
    parent.add(G.rig.root); G.rig.root.position.copy(pos); G.rig.root.rotation.y = rot;
    if (P.car) G.seatInCar(P.car);
    G.rig.setExpr('happy', 1.5);
  };

  /* ---------- camera ---------- */
  G.cam = { yaw: P.ry, pitch: 0.32, dist: 5.4, x: P.x, y: P.y + 3, z: P.z - 5, idle: 0, shake: 0, fovKick: 0 };

  /* ---------- parked cars you can drive ---------- */
  const startCar = new BT.Car(W, 'scout', '#ff8a2a', W.spawn.x + 3, W.boardwalk.z0 + 4, Math.PI / 2, { id: 'starter' });
  G.cars.push(startCar);
  const mo = W.motors;
  ['scout', 'ridgeback', 'aurelia', 'summit', 'sundance', 'buggy'].forEach((k, i) => { const s = mo.slots[i]; const col = (save.carColorPicks && save.carColorPicks[k]) || BT.CARS[k].colors[0]; G.cars.push(new BT.Car(W, k, col, s.x, s.z, s.ry, { id: 'motors_' + k })); });
  G.cars.push(new BT.Car(W, 'buggy', '#7ad04a', -60, 120, -Math.PI / 2, { id: 'beachbuggy' }));
  G.cars.push(new BT.Car(W, 'cart', '#ffffff', BT.WORLD.PIER.x - 9, W.boardwalk.z0 + 5, 0, { id: 'cart' }));
  G.cars.push(new BT.Car(W, 'ridgeback', '#ff8a3d', W.plaza.cx - 18, W.plaza.cz + 18, 0, { id: 'plazaridge' }));
  G.cars.push(new BT.Car(W, 'sundance', '#2fb6d8', -60, -67.5, Math.PI / 2, { id: 'towersun' }));
  G.traffic = new BT.Traffic(W, E.q.cars);
  G.people = new BT.People(W, E, BT.ARA.ready ? Math.min(E.q.npc, 8) : E.q.npc); // fewer townspeople when they are the detailed ones: eight kids live around town too
  G.allCars = () => G.cars.concat(G.traffic.cars);

  /* ---------- honeycombs ---------- */
  G.buildHoney();
  G.home = new BT.Home(G);

  /* ---------- rain and clouds ---------- */
  { const n = 700, pos = new Float32Array(n * 6); for (let i = 0; i < n; i++) { const x = (Math.random() - 0.5) * 60, y = Math.random() * 30, z = (Math.random() - 0.5) * 60; pos.set([x, y, z, x + 0.05, y - 0.7, z], i * 6); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    G.rainMesh = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xcfe8ff, transparent: true, opacity: 0.0 })); G.rainMesh.frustumCulled = false; E.scene.add(G.rainMesh); }
  G.clouds = BT.buildClouds(E.scene);

  /* ---------- interactions ---------- */
  G.triggers = [];
  G.addTrigger = (t) => { G.triggers.push(t); return t; };
  G.setupTriggers();

  /* ---------- missions ---------- */
  G.raceGates = BT.buildRaceGates(E.scene);
  G.setupMissions();
  G.setupLiberty();
  G.setupKids();
  G.setupDistricts();
  G.setupActivities();

  /* ---------- boutique interior (built away from town, shown when you walk in) ---------- */
  G.interior = BT.buildBoutique(E.scene);
  // real Poly Haven textures and models, loaded in the background; each part keeps its drawn look if a file fails
  G.applyPolyHaven();

  if (save.inCar && save.inCar.id) { const c = G.cars.find((q) => q.id === save.inCar.id); if (c && save.pos) { c.x = save.pos.x; c.z = save.pos.z; c.ry = save.pos.ry || 0; c.y = W.groundAt(c.x, c.z, 3); c.update(0, null); G.enterCar(c, true); } }
  if (save.pos && save.pos.inside) { /* always come back outside the boutique door */ P.x = W.boutiqueDoor.x; P.z = W.boutiqueDoor.z + 2; P.ry = 0; }
  G.updateObjective();
};

/* ---------- small props carried by the player ---------- */
BT.buildUmbrella = function () { const g = new THREE.Group(); const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.1, 6), new THREE.MeshStandardMaterial({ color: 0xffffff })); pole.position.y = -0.1; g.add(pole); const top = new THREE.Mesh(new THREE.ConeGeometry(0.9, 0.4, 8, 1, true), new THREE.MeshStandardMaterial({ color: 0xff6fae, side: THREE.DoubleSide, roughness: 0.6 })); top.position.y = -0.7; top.rotation.x = Math.PI; g.add(top); const st = new THREE.Mesh(new THREE.ConeGeometry(0.91, 0.41, 8, 1, true), new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.DoubleSide, wireframe: true })); st.position.y = -0.7; st.rotation.x = Math.PI; g.add(st); g.position.y = -0.48; return g; };
BT.buildCup = function () { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.045, 0.16, 10), new THREE.MeshStandardMaterial({ color: 0xffb347, roughness: 0.4 })); g.add(c); const l = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.02, 10), new THREE.MeshStandardMaterial({ color: 0xffffff })); l.position.y = 0.09; g.add(l); const s = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.16, 5), new THREE.MeshStandardMaterial({ color: 0x7ad04a })); s.position.set(0.02, 0.16, 0); s.rotation.z = 0.2; g.add(s); g.position.set(0, -0.55, 0.06); return g; };
BT.buildLetter = function () { const g = new THREE.Group(); const p = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.11, 0.01), new THREE.MeshStandardMaterial({ color: 0xf4e8c8, roughness: 0.9 })); g.add(p); const s = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.012, 10), new THREE.MeshStandardMaterial({ color: 0xb8202a })); s.rotation.x = Math.PI / 2; s.position.z = 0.01; g.add(s); g.position.set(0, -0.56, 0.06); return g; };
BT.moveClouds = function (G, dt) { const R = G.E.q.far * 0.8; for (const cl of G.clouds) { cl.userData.ox += dt * 2; if (cl.userData.ox > R) cl.userData.ox = -R; cl.position.set(G.cam.x + cl.userData.ox, cl.userData.oy, G.cam.z + cl.userData.oz); cl.material.opacity = 0.85 * (1 - Math.abs(cl.userData.ox) / R * 0.6); } };
BT.buildClouds = function (scene) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  for (let i = 0; i < 14; i++) { const x = 30 + Math.random() * 68, y = 50 + Math.random() * 30, r = 18 + Math.random() * 22; const gr = g.createRadialGradient(x, y, 1, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const list = [];
  for (let i = 0; i < 14; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, opacity: 0.85, fog: false, depthWrite: false })); s.scale.set(120 + Math.random() * 80, 50 + Math.random() * 25, 1); s.userData = { ox: (Math.random() - 0.5) * 500, oy: 90 + Math.random() * 50, oz: (Math.random() - 0.5) * 500 }; s.position.set(s.userData.ox, s.userData.oy, s.userData.oz); scene.add(s); list.push(s); }
  return list;
};
BT.buildRaceGates = function (scene) {
  const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: 0xffd23c, emissive: 0xffa000, emissiveIntensity: 1, transparent: true, opacity: 0.85 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(5, 0.35, 8, 40), m); g.add(ring);
  const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.8, 1.6, 4), m); arrow.position.y = 7.5; arrow.rotation.x = Math.PI; g.add(arrow);
  g.visible = false; scene.add(g); return { g, ring, arrow };
};
BT.buildBoutique = function (scene) {
  const g = new THREE.Group(); g.position.set(2000, 0, 0); g.visible = false; g.name = 'boutique';
  const floor = new THREE.Mesh(new THREE.BoxGeometry(18, 0.2, 14), new THREE.MeshStandardMaterial({ color: 0xf7e9f0, roughness: 0.3, metalness: 0.05 })); floor.position.y = -0.1; floor.receiveShadow = true; g.add(floor);
  const wallM = new THREE.MeshStandardMaterial({ color: 0xffd6e8, roughness: 0.8, side: THREE.DoubleSide });
  const walls = []; for (const [x, z, w, d] of [[0, -7, 18, 0.2], [0, 7, 18, 0.2], [-9, 0, 0.2, 14], [9, 0, 0.2, 14]]) { const wl = new THREE.Mesh(new THREE.BoxGeometry(w, 5, d), wallM); wl.position.set(x, 2.5, z); g.add(wl); walls.push(wl); }
  const ceil = new THREE.Mesh(new THREE.BoxGeometry(18, 0.2, 14), new THREE.MeshStandardMaterial({ color: 0xffffff })); ceil.position.y = 5; g.add(ceil);
  // racks of clothes in rainbow colours
  const cols = BT.PALETTE.slice(0, 10);
  for (let r = 0; r < 3; r++) { const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 4, 6), new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.8, roughness: 0.2 })); rail.rotation.z = Math.PI / 2; rail.position.set(-4 + r * 4, 1.8, -4); g.add(rail); for (let i = 0; i < 8; i++) { const cl = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.9, 0.06), new THREE.MeshStandardMaterial({ color: cols[(r * 3 + i) % cols.length], roughness: 0.8 })); cl.position.set(-5.7 + r * 4 + i * 0.48, 1.3, -4); cl.rotation.y = Math.PI / 2; g.add(cl); } }
  // mirror, changing booth, counter, lights
  const mirror = new THREE.Mesh(new THREE.BoxGeometry(2, 3, 0.08), new THREE.MeshStandardMaterial({ color: 0xdfeef8, roughness: 0.02, metalness: 1 })); mirror.position.set(6.5, 2, -6.85); g.add(mirror);
  const frame = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.08, 6, 30), new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.8, roughness: 0.2 })); frame.scale.set(0.95, 1.35, 1); frame.position.set(6.5, 2, -6.8); g.add(frame);
  const booth = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 3, 16, 1, true, 0, Math.PI * 1.4), new THREE.MeshStandardMaterial({ color: 0xc04ad8, side: THREE.DoubleSide, roughness: 0.9 })); booth.position.set(6.5, 1.5, 3.5); g.add(booth);
  const counter = new THREE.Mesh(new THREE.BoxGeometry(3, 1.1, 1), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 })); counter.position.set(-6, 0.55, 3); g.add(counter);
  const rug = new THREE.Mesh(new THREE.CircleGeometry(2.4, 32).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xff9ac8, roughness: 1 })); rug.position.set(0, 0.01, 0); g.add(rug);
  for (let i = 0; i < 3; i++) { const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 10), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff2d8, emissiveIntensity: 1.5 })); lamp.position.set(-5 + i * 5, 4.4, 0); g.add(lamp); }
  const light = new THREE.PointLight(0xfff0f6, 40, 22, 1.6); light.position.set(0, 4, 0); g.add(light);
  // mannequins wearing outfits from the wardrobe
  const mq = BT.buildCharacter(Object.assign({}, BT.CHARS[1].look)); mq.root.position.set(-6.5, 0, -1); mq.root.rotation.y = 0.6; g.add(mq.root);
  const mq2 = BT.buildCharacter(Object.assign({}, BT.CHARS[29].look)); mq2.root.position.set(-6.5, 0, -4.8); mq2.root.rotation.y = 0.8; g.add(mq2.root);
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  scene.add(g);
  const doorSign = new THREE.Mesh(new THREE.BoxGeometry(2, 3, 0.1), new THREE.MeshStandardMaterial({ color: 0xff6fae, emissive: 0xff6fae, emissiveIntensity: 0.3 })); doorSign.position.set(0, 1.5, 6.9); g.add(doorSign);
  return { g, x: 2000, z: 0, bx: 9, bz: 7, ceil: 5, solids: [[-9, 9, -7.2, -6.8], [-9, 9, 6.8, 7.2], [-9.2, -8.8, -7, 7], [8.8, 9.2, -7, 7], [-7.5, -4.5, 2.5, 3.5], [5.3, 7.7, 2.3, 4.7], [-6, 6, -4.2, -3.8]], mannequins: [mq, mq2], parts: { floor, walls, counter } };
};

/* ---------- honeycombs ---------- */
BT.Game.prototype.buildHoney = function () {
  const G = this, W = G.W, S = BT.WORLD;
  const T = W.tower, pl = W.plaza, lg = W.libertyGreen, P = S.PIER, J = S.JETTY;
  const spots = [
    [W.spawn.x - 6, 0.16, W.spawn.z + 1], [W.spawn.x - 2, 0.35, W.boardwalk.z0 + 5], [W.spawn.x + 4, 0.35, W.boardwalk.z0 + 5], // a trail to start with
    [T.x0 + 3, T.H + 0.6, T.z1 - 3], [(T.x0 + T.x1) / 2, T.H + 0.9, (T.z0 + T.z1) / 2], // tower roof
    [pl.b.x1 - 6, 3.2, pl.b.z0 + 6], [pl.cx, 6.5, pl.cz - 25], [pl.cx - 24, 5.5, pl.cz], [pl.cx + 24, 5.5, pl.cz], // ledge and air
    [P.x, P.y, P.z1 + 30], [P.x + 12, P.y, P.z1 + 10], [P.x, -0.2, P.z0 + 30], // pier end and beneath
    [J.x, 0.95, J.z1 - 6], [J.x + 4, 1, J.z1 + 4], // jetty and lighthouse
    [lg.cx, 0.7, lg.cz - 18], [lg.cx + 14, 0.22, lg.cz + 14], [lg.cx - 18, 0.22, lg.cz + 18], // Liberty Green
    [-70, 7, 128], [-120, 0.2, 128], [160, 0.1, 126], [10, -0.6, 165], [-40, 5.2, 132], // beach, the launch ramp, a swim
    [W.motors.b.x0 + 4, 0.2, W.motors.b.z1 - 3], [S.X[1] + 4, 0.16, S.Z[0] + 12], [S.X[4] - 4, 0.16, S.Z[3] - 20], // town
    [S.X[0] + 7, 0.16, S.Z[2] + 30], [S.X[3] + 12, 0.16, S.Z[3] + 7], [S.X[2] - 7, 0.16, S.Z[1] + 34], [S.X[5] - 7, 0.16, S.Z[2] - 30], [W.cafe.x + 6, 0.16, W.cafe.z + 2]
  ];
  const geo = new THREE.CylinderGeometry(0.42, 0.42, 0.18, 6); geo.rotateX(Math.PI / 2);
  const mat = new THREE.MeshStandardMaterial({ color: 0xffc21a, emissive: 0xff9a00, emissiveIntensity: 0.55, roughness: 0.25, metalness: 0.6 });
  const inner = new THREE.MeshStandardMaterial({ color: 0xfff1a8, emissive: 0xffd23c, emissiveIntensity: 0.4 });
  G.honey = spots.map((s, i) => {
    const id = 'h' + i;
    const g = new THREE.Group(); const m = new THREE.Mesh(geo, mat); m.castShadow = true; g.add(m);
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.2, 6).rotateX(Math.PI / 2), inner); g.add(c);
    const glow = new THREE.Sprite(BT.mats.glow); glow.scale.set(2.2, 2.2, 1); g.add(glow);
    const y = s[1] + 1.1; g.position.set(s[0], y, s[2]); G.E.scene.add(g);
    const got = !!G.save.honeycombs[id]; g.visible = !got;
    return { id, x: s[0], y, z: s[2], g, got, ph: i };
  });
};

/* ---------- interactions: talk, doors, elevator, smoothies, paint, portal, dog ---------- */
BT.Game.prototype.setupTriggers = function () {
  const G = this, W = G.W, P = G.player;
  const near = (x, z, r, y) => (P.car ? false : dist2(P.x, P.z, x, z) < r * r && (y === undefined || Math.abs(P.y - y) < 2.5));
  for (const id in G.people.friends) {
    const f = G.people.friends[id];
    G.addTrigger({ key: 'talk_' + id, label: 'Talk to ' + f.def.name.split(' ')[0], icon: 'talk', can: () => near(f.x, f.z, 2.6, f.y), fn: () => G.talk(id) });
  }
  G.addTrigger({ key: 'build', label: 'Build and decorate', icon: 'star', can: () => !P.car && !G.building && G.home.inLot(P.x, P.z, 0) && !G.mission, fn: () => G.startBuild() });
  G.addTrigger({ key: 'boutique', label: 'Enter the boutique', icon: 'door', can: () => !G.inside && near(W.boutiqueDoor.x, W.boutiqueDoor.z, 2.2), fn: () => G.enterBoutique() });
  G.addTrigger({ key: 'boutique_out', label: 'Leave the boutique', icon: 'door', can: () => G.inside === 'boutique' && dist2(P.x, P.z, G.interior.x, G.interior.z + 6) < 4, fn: () => G.leaveBoutique() });
  G.addTrigger({ key: 'wardrobe', label: 'Try on outfits', icon: 'shirt', can: () => G.inside === 'boutique' && dist2(P.x, P.z, G.interior.x + 6.5, G.interior.z + 3.5) < 6, fn: () => BT.ui.open('wardrobe') });
  G.addTrigger({ key: 'mirror', label: 'Look in the mirror', icon: 'star', can: () => G.inside === 'boutique' && dist2(P.x, P.z, G.interior.x + 6.5, G.interior.z - 5.5) < 5, fn: () => { G.rig.setExpr('happy', 2); G.cam.yaw = Math.PI; BT.bus.emit('toast', { text: 'Looking fabulous!' }); G.audio.sfx('heart'); } });
  const el = W.elevator;
  G.addTrigger({ key: 'elev', label: 'Ride the glass elevator', icon: 'up', can: () => !P.car && el.contains(P.x, P.z) && !el.moving && Math.abs(P.y - el.y) < 0.4, labelFn: () => (el.y > 10 ? 'Ride down' : 'Ride the glass elevator'), fn: () => { el.target = el.y > 10 ? el.low : el.high; el.moving = true; G.audio.sfx('ding'); } });
  G.addTrigger({ key: 'elev_call', label: 'Call the elevator', icon: 'up', can: () => !P.car && !el.moving && !el.contains(P.x, P.z) && dist2(P.x, P.z, el.x - 2.5, el.z) < 9 && Math.abs(P.y - (el.y > 10 ? el.low : el.high)) < 1.5 && Math.abs(el.y - P.y) > 2, fn: () => { el.target = P.y > 10 ? el.high : el.low; el.moving = true; G.audio.sfx('ding'); } });
  G.addTrigger({ key: 'smoothie', label: 'Order a mango smoothie', icon: 'cup', can: () => near(W.smoothie.x, W.smoothie.z, 2.6) && !G.carry, fn: () => { G.carry = 'smoothie'; G.cup.visible = true; G.audio.sfx('collect'); BT.bus.emit('toast', { text: 'One mango Honeydew smoothie, coming up!' }); G.updateObjective(); } });
  G.addTrigger({ key: 'portal', label: 'Step through to 1776', icon: 'star', can: () => near(W.portal.x, W.portal.z, 3.2), fn: () => G.portalJump(1) });
  G.addTrigger({ key: 'dog', label: 'Pet the dachshund', icon: 'heart', can: () => { const d = G.people.dog.root.position; return near(d.x, d.z, 2, d.y); }, fn: () => { G.audio.sfx('woof'); G.egg('biscuit'); G.rig.setExpr('happy', 2); BT.bus.emit('toast', { text: 'This is Biscuit. Biscuit took the elevator by himself. Good boy!' }); } });
  // paint shop at Bonntown Motors: change the colour of any showroom car
  G.addTrigger({ key: 'paint', label: 'Pick a paint color', icon: 'paint', can: () => !P.car && dist2(P.x, P.z, (W.motors.b.x0 + W.motors.b.x1) / 2, W.motors.b.z0 + 20) < 16, fn: () => BT.ui.open('motors') });
  // race and stunt starts
  G.addTrigger({ key: 'race', label: 'Start the Downtown Dash', icon: 'flag', can: () => P.car && !G.mission && dist2(P.car.x, P.car.z, (W.motors.b.x0 + W.motors.b.x1) / 2, W.motors.b.z1 - 6) < 625, fn: () => G.startRace() });
  G.addTrigger({ key: 'stunt', label: 'Start the Stunt Show', icon: 'star', can: () => P.car && !G.mission && dist2(P.car.x, P.car.z, W.plaza.cx, W.plaza.cz) < 400, fn: () => G.startStunts() });
  G.addTrigger({ key: 'hall', label: 'Search the Meeting Hall door', icon: 'search', can: () => near(W.libertyGreen.hallDoor.x, W.libertyGreen.hallDoor.z, 3) && !G.save.missions.letter, fn: () => G.findLetter() });
};

BT.Game.prototype.talk = function (id) {
  const G = this, f = G.people.friends[id], def = f.def, fr = (G.save.friends[id] = G.save.friends[id] || { hearts: 0, met: false, last: 0, ask: 'none' });
  G.rig.state.wave = 1.2; f.rig.state.wave = 1.2; f.rig.setExpr('happy', 2);
  const opts = [];
  // deliveries first
  if (id === 'marigold' && G.carry === 'smoothie' && fr.ask === 'open') opts.push({ text: 'Here\'s your smoothie!', fn: () => { G.carry = null; G.cup.visible = false; fr.ask = 'done'; G.addHearts(id, 3); f.dance = 4; G.audio.sfx('win'); G.save.missions.smoothie = true; G.unlock('flower'); return def.ask.thanks + ' (New wardrobe item: Flower clip)'; } });
  if (id === 'wren' && G.carry === 'letter' && fr.ask !== 'done') opts.push({ text: 'I found a sealed letter!', fn: () => { BT.ui.close(); setTimeout(() => G.cipher(), 50); return null; } });
  if (id === 'theo' && fr.ask === 'open' && (G.save.stunts.best || 0) >= 1500) opts.push({ text: 'I scored ' + G.save.stunts.best + ' points!', fn: () => { fr.ask = 'done'; G.addHearts(id, 3); f.dance = 4; G.audio.sfx('win'); G.unlock('helmet'); return def.ask.thanks + ' (New wardrobe item: Racing helmet)'; } });
  if (id === 'wren' && G.save.missions.letter === 'done' && !G.save.missions.liberty) opts.push({ text: 'Where was the old oak?', fn: () => { G.save.missions.liberty = 1; G.updateObjective(); G.saveNow(); return 'The old oak stood on Liberty Green, near the Meeting Hall. It was cut down long ago, but the stump is still there. I\'d look at its plaque very carefully...'; } });
  if (fr.ask === 'none') opts.push({ text: 'Need any help?', fn: () => { fr.ask = 'open'; G.updateObjective(); return def.ask.text; } });
  for (const [q, a] of def.topics) opts.push({ text: q, fn: () => a });
  const first = !fr.met; fr.met = true;
  const now = Date.now();
  if (now - (fr.last || 0) > 90000) { fr.last = now; G.addHearts(id, 1 + (G.perk === 'friend' ? 1 : 0), true); }
  const hello = first ? 'Oh hi! I\'m ' + def.name + '. ' + def.hello[0] : def.hello[Math.floor(Math.random() * def.hello.length)];
  BT.ui.dialog({ name: def.name, hearts: fr.hearts, text: hello, options: opts, friendId: id });
};
BT.Game.prototype.addHearts = function (id, n, quiet) {
  const fr = this.save.friends[id]; const before = fr.hearts; fr.hearts = Math.min(10, fr.hearts + n);
  if (fr.hearts > before) { this.audio.sfx('heart'); if (!quiet) BT.bus.emit('toast', { text: BT.FRIENDS[id].name.split(' ')[0] + ' +' + (fr.hearts - before) + ' heart' + (fr.hearts - before > 1 ? 's' : '') }); }
  if (fr.hearts >= 10 && !this.save.eggs['bff_' + id]) { this.egg('bff_' + id); BT.ui.card('Best friends!', 'You and ' + BT.FRIENDS[id].name + ' are best friends now. They\'ll dance whenever you visit.', 'win'); }
};
BT.Game.prototype.egg = function (id) {
  if (this.save.eggs[id]) return; this.save.eggs[id] = Date.now(); BT.bus.emit('toast', { text: 'Secret found! (' + Object.keys(this.save.eggs).length + ' secrets)', big: true }); this.audio.sfx('win'); BT.bus.emit('hud');
};
BT.Game.prototype.unlock = function (item) { const o = this.save.wardrobe.owned; if (!o.includes(item)) o.push(item); };

/* ---------- the Revolutionary mission: a sealed letter and a cipher ---------- */
BT.Game.prototype.findLetter = function () {
  const G = this; G.carry = 'letter'; G.letter.visible = true; G.audio.sfx('collect');
  G.save.missions.letter = 'found';
  BT.ui.card('A sealed letter!', 'Tucked behind a loose brick by the door is a folded letter with a red wax seal. The writing is all jumbled. Keeper Wren at the lighthouse knows about old codes.', 'story', 'Real history: during the American Revolution, spies like the Culper Ring in New York sent secret messages to General George Washington using code numbers and invisible ink.');
  G.updateObjective();
};
BT.Game.prototype.cipher = function () {
  const G = this;
  BT.ui.cipher('MEET AT THE OLD OAK AT NOON', 3, () => {
    G.carry = null; G.letter.visible = false; G.save.missions.letter = 'done';
    const fr = G.save.friends.wren = G.save.friends.wren || { hearts: 0, met: true, ask: 'open' }; fr.ask = 'done'; G.addHearts('wren', 3);
    G.unlock('tricorn'); G.audio.sfx('win');
    BT.ui.card('Code cracked!', 'The letter says: MEET AT THE OLD OAK AT NOON. Keeper Wren gasps: "There\'s no old oak in Bonntown 2026... but there was one in 1776." (New wardrobe item: Tricorn hat)', 'story', 'Real history: a shift cipher moves every letter along the alphabet. It is more than 2,000 years old: Julius Caesar is said to have shifted letters by three.', 'Bonntown story (made up): the old oak stands on the other side of the time portal. That adventure opens in a later update.');
    G.updateObjective();
  });
};

/* ---------- Downtown Dash: a checkpoint race ---------- */
BT.Game.prototype.setupMissions = function () {
  const S = BT.WORLD;
  this.raceRoute = [[S.X[4], S.Z[0] + 25], [S.X[3] + 30, S.Z[0]], [S.X[2], S.Z[0] + 30], [S.X[1] + 30, S.Z[1]], [S.X[1], S.Z[2] + 30], [S.X[2] + 30, S.Z[3]], [S.X[3], S.Z[4] - 30], [S.X[4] - 30, S.Z[4]], [S.X[5], S.Z[3] + 30], [S.X[5], S.Z[1]], [S.X[4] + 30, S.Z[0]]];
};
BT.Game.prototype.startRace = function () {
  const G = this; G.mission = { kind: 'race', i: 0, t: 0, count: 3 };
  BT.ui.close(); G.audio.sfx('ding'); BT.bus.emit('toast', { text: 'Downtown Dash! Drive through every golden ring.', big: true });
  G.raceGates.g.visible = true; G.placeGate(); G.updateObjective();
};
BT.Game.prototype.placeGate = function () { const G = this, p = G.raceRoute[G.mission.i]; const gte = G.raceGates; gte.g.position.set(p[0], 3.4, p[1]); const n = G.raceRoute[(G.mission.i + 1) % G.raceRoute.length]; gte.g.rotation.y = Math.atan2(n[0] - p[0], n[1] - p[1]); G.waypoint = { x: p[0], z: p[1], label: 'Ring ' + (G.mission.i + 1) + ' of ' + G.raceRoute.length }; };
BT.Game.prototype.startStunts = function () {
  const G = this; G.mission = { kind: 'stunt', score: 0, t: G.save.settings.difficulty === 'relaxed' ? Infinity : 90, best: 0 };
  BT.ui.close(); G.audio.sfx('ding'); BT.bus.emit('toast', { text: 'Stunt Show! Fly off ramps, steer in the air to spin.', big: true }); G.updateObjective();
};
BT.Game.prototype.endMission = function (msg, win) {
  const G = this, m = G.mission; G.mission = null; G.raceGates.g.visible = false; G.waypoint = G.userWaypoint || null;
  if (msg) BT.ui.card(win ? 'Brilliant!' : 'Nice try!', msg, win ? 'win' : 'info');
  if (win) G.audio.sfx('win');
  G.updateObjective(); G.saveNow();
};

/* ---------- boutique ---------- */
BT.Game.prototype.enterBoutique = function () {
  const G = this, P = G.player;
  BT.ui.fade(() => {
    G.inside = 'boutique'; G.E.quietUntil = G.E.time + 6; G.W.group.visible = false; G.interior.g.visible = true;
    for (const c of G.allCars()) c.mesh.root.visible = false;
    for (const p of G.people.list) p.rig.root.visible = false;
    for (const id in G.people.friends) G.people.friends[id].rig.root.visible = false;
    for (const h of G.honey) h.g.visible = false;
    G.outside = { x: P.x, z: P.z };
    P.x = G.interior.x; P.z = G.interior.z + 4.5; P.y = 0; P.ry = Math.PI; G.cam.yaw = Math.PI; G.cam.pitch = 0.3;
    G.E.scene.fog.density = 0; G.audio.sfx('door');
    BT.bus.emit('toast', { text: 'Welcome to Bonntown Boutique! Everything is free to try.' });
  });
};
BT.Game.prototype.leaveBoutique = function () {
  const G = this, P = G.player;
  BT.ui.fade(() => {
    G.inside = null; G.E.quietUntil = G.E.time + 6; G.W.group.visible = true; G.interior.g.visible = false;
    for (const c of G.allCars()) c.mesh.root.visible = true;
    for (const id in G.people.friends) G.people.friends[id].rig.root.visible = true;
    for (const h of G.honey) h.g.visible = !h.got;
    P.x = G.W.boutiqueDoor.x; P.z = G.W.boutiqueDoor.z + 1.8; P.y = 0.16; P.ry = 0; G.cam.yaw = 0;
    G.E.scene.fog.density = G.E.q.fog; G.audio.sfx('door');
  });
};

/* ---------- cars ---------- */
BT.Game.prototype.nearestCar = function () {
  const P = this.player; let best = null, bd = 3.4 * 3.4;
  for (const c of this.cars) { const d = dist2(P.x, P.z, c.x, c.z); if (d < bd && Math.abs(c.y - P.y) < 2) { bd = d; best = c; } }
  return best;
};
BT.Game.prototype.seatInCar = function (c) {
  const rig = this.rig; c.mesh.body.add(rig.root);
  rig.root.position.set(c.mesh.seatX, c.mesh.seatY, c.mesh.seatZ); rig.root.rotation.set(0, 0, 0);
  rig.state.floorY = c.mesh.floor !== undefined ? c.mesh.floor - c.mesh.seatY : undefined; // keep the feet above the car floor
  rig.blob.visible = false;
};
BT.Game.prototype.enterCar = function (c, silent) {
  const G = this, P = G.player; P.car = c; G.seatInCar(c);
  G.cam.dist = 8; if (!silent) { G.audio.sfx('door'); BT.bus.emit('toast', { text: c.spec.name + ': ' + c.spec.kind, quiet: true }); }
  G.audio.engine(true, 0, c.kind);
  if (G.radio.on && !G.radio.playing && G.audio.ready) G.radio.play(G.save.radio.album, G.save.radio.track);
  BT.bus.emit('mode', 'car'); G.updateObjective();
};
BT.Game.prototype.exitCar = function () {
  const G = this, P = G.player, c = P.car; if (!c) return;
  if (c.air || Math.abs(c.speed) > 6) { BT.bus.emit('toast', { text: 'Slow down first!', key: 'slow' }); return; }
  c.speed = 0;
  const side = [[-Math.cos(c.ry), Math.sin(c.ry)], [Math.cos(c.ry), -Math.sin(c.ry)]];
  let placed = false;
  for (const [sx, sz] of side) for (const d of [2.1, 2.8, 3.6]) {
    const pos = { x: c.x + sx * d, z: c.z + sz * d }; const before = { x: pos.x, z: pos.z };
    G.W.collide(pos, 0.35, c.y, 1.5, 0.55);
    if (Math.abs(pos.x - before.x) + Math.abs(pos.z - before.z) < 0.05) { P.x = pos.x; P.z = pos.z; placed = true; break; }
  }
  if (!placed) { P.x = c.x + Math.sin(c.ry) * (c.spec.L / 2 + 1.2); P.z = c.z + Math.cos(c.ry) * (c.spec.L / 2 + 1.2); }
  P.y = G.W.groundAt(P.x, P.z, c.y + 1); P.ry = c.ry; P.vy = 0;
  G.E.scene.add(G.rig.root); G.rig.root.rotation.set(0, P.ry, 0); G.rig.blob.visible = true; delete G.rig.state.floorY;
  P.car = null; G.cam.dist = 5.4;
  G.audio.engine(false); G.audio.sfx('door');
  if (!G.save.settings.radioOnFoot) G.radio.stop();
  if (G.mission && G.mission.kind !== 'race' && G.mission.kind !== 'stunt') { /* keep */ }
  if (G.mission && (G.mission.kind === 'race' || G.mission.kind === 'stunt' || G.mission.kind === 'lap' || G.mission.kind === 'run')) G.endMission(null, false);
  BT.bus.emit('mode', 'foot'); G.updateObjective();
};

/* ---------- the objective chip: one short goal at a time, always optional ---------- */
BT.Game.prototype.updateObjective = function () {
  const G = this, s = G.save, f = s.friends;
  let o = null, wp = null, lo = null;
  if (G.mission && G.mission.kind === 'race') o = 'Ring ' + (G.mission.i + 1) + ' of ' + G.raceRoute.length;
  else if (G.mission && G.mission.kind === 'stunt') o = 'Stunt Show: ' + G.mission.score + ' points';
  else if (G.carry === 'smoothie') { o = 'Bring the smoothie to Marigold at the café'; wp = { x: G.W.cafe.x, z: G.W.cafe.z, label: 'Marigold' }; }
  else if (G.carry === 'letter') { o = 'Take the letter to Keeper Wren at the lighthouse'; wp = { x: G.W.lighthouse.x, z: G.W.lighthouse.z - 6, label: 'Keeper Wren' }; }
  else if (G.activityObjective && (lo = G.activityObjective())) { o = lo.o; wp = lo.wp || null; if (G.mission) wp = null; }
  else if (G.districtObjective && (lo = G.districtObjective())) { o = lo.o; wp = lo.wp || null; if (G.mission) wp = null; }
  else if (G.libertyObjective && (lo = G.libertyObjective())) { o = lo.o; wp = lo.wp || null; }
  else if (f.marigold && f.marigold.ask === 'open') { o = 'Get a mango smoothie from Honeydew Smoothies'; wp = { x: G.W.smoothie.x, z: G.W.smoothie.z, label: 'Honeydew Smoothies' }; }
  else if (!s.tutorial.drove && G.player.car) o = (s.settings.controls || 'finger') === 'finger' ? 'Go for a drive: hold your finger on the road ahead' : 'Go for a drive: hold the green pedal';
  else if (!s.tutorial.drove) o = 'Hop in the orange off-roader and go for a drive';
  else if (f.wren && f.wren.ask === 'open' && !s.missions.letter) { o = 'Search the Liberty Meeting Hall door for a letter'; wp = { x: G.W.libertyGreen.hallDoor.x, z: G.W.libertyGreen.hallDoor.z, label: 'Meeting Hall' }; }
  else if (!s.friends.marigold || !s.friends.marigold.met) { o = 'Say hi to Marigold at Sunny Side Café'; }
  else if (G.lifeObjective && (lo = G.lifeObjective())) { o = lo.o; wp = lo.wp || null; }
  G.objective = o;
  if (!G.mission) G.waypoint = G.userWaypoint || wp;
  BT.bus.emit('objective', o);
};

/* ---------- saving ---------- */
BT.Game.prototype.saveNow = function () {
  const G = this, s = G.save, P = G.player;
  const c = P.car;
  s.pos = c ? { x: c.x, y: c.y, z: c.z, ry: c.ry } : G.inside === 'tunnel' ? { x: G.lib.hatch.x + 1.8, y: 0.3, z: G.lib.hatch.z + 1.2, ry: 0 } : G.inside ? { x: G.W.boutiqueDoor.x, y: 0.16, z: G.W.boutiqueDoor.z + 2, ry: 0, inside: false } : { x: P.x, y: P.y, z: P.z, ry: P.ry };
  if (P.swim) s.pos = { x: P.x, y: 0, z: Math.min(P.z, 125), ry: P.ry };
  s.inCar = c ? { id: c.id } : null;
  s.char.look = G.look;
  return BT.writeSave(s);
};

/* ===================== per-frame update ===================== */
BT.Game.prototype.update = function (dt, rawDt) {
  const G = this, E = G.E, W = G.W, P = G.player, I = G.input, s = G.save, cam = G.cam;
  I.poll(rawDt);
  if (G.ui && G.ui.blocking()) { I.move.x = I.move.y = 0; I.mx = I.my = 0; }
  if (dt <= 0) { G.updateCamera(rawDt, true); return; }
  G.time += dt;
  s.playSeconds += dt;
  for (const f of W.dyn) f(G.time);
  // global buttons
  if (I.took('pause')) BT.ui.toggle('pause');
  if (I.took('map')) BT.ui.toggle('map');
  if (I.took('radio')) BT.ui.toggle('radio');

  /* ----- day and night ----- */
  const tl = s.settings.timeLock;
  if (tl === 'cycle') G.hours = (G.hours + dt / 60) % 24; else G.hours = tl === 'day' ? 12 : tl === 'sunset' ? 18.6 : tl === 'night' ? 22 : G.hours;
  G.applySky(dt);

  /* ----- weather ----- */
  if (s.settings.weather === 'auto') { G.weatherT -= dt; if (G.weatherT < 0) { G.weather = G.weather === 'rain' ? 'clear' : Math.random() < 0.25 ? 'rain' : 'clear'; G.weatherT = G.weather === 'rain' ? 60 + Math.random() * 60 : 180 + Math.random() * 180; } }
  else G.weather = s.settings.weather;
  G.rain = damp(G.rain, G.weather === 'rain' && !G.inside ? 1 : 0, 0.4, dt);
  G.rainMesh.material.opacity = G.rain * 0.55; G.rainMesh.visible = G.rain > 0.02;
  if (G.rainMesh.visible) { G.rainMesh.position.set(cam.x, cam.y - 12 + ((G.time * 22) % 12), cam.z); }

  G.home.update(dt, G.time);
  if (G.building) { G.updateBuild(dt); G.updateCamera(dt); return; }

  /* ----- input to actions ----- */
  if (I.took('action')) { if (G.prompt) G.prompt.fn(); else if (P.car) G.exitCar(); else { const c = G.nearestCar(); if (c) G.enterCar(c); } }
  if (I.took('exit') && P.car) G.exitCar();
  if (I.took('horn') && P.car) { G.audio.sfx('horn'); if (dist2(P.car.x, P.car.z, W.lighthouse.x, W.lighthouse.z) < 900 && (G.hours > 20 || G.hours < 6)) G.egg('foghorn'); for (const p of G.people.list) if (dist2(p.x, p.z, P.car.x, P.car.z) < 100) { p.rig.state.wave = 1.2; p.rig.setExpr('happy', 1); } }

  /* ----- the player ----- */
  G.updateFinger(dt);
  if (P.car) G.updateDriving(dt); else G.updateWalking(dt);
  G.updateLiberty(dt);
  G.updateKids(dt);
  G.updateDistricts(dt);
  G.updateActivities(dt);
  G.rig.anim(dt, P.car ? { mode: 'sit', turn: P.car.steer * 2 } : { speed: P.speed, mode: P.swim ? 'swim' : !P.grounded ? (P.vy > 0 ? 'jump' : 'fall') : P.speed > 4.5 ? 'run' : P.speed > 0.3 ? 'walk' : P.dance ? 'dance' : 'idle', vy: P.vy });

  /* ----- other cars ----- */
  const env = { cars: G.allCars(), difficulty: s.settings.difficulty };
  for (const c of G.cars) if (c !== P.car) { if (Math.abs(c.speed) > 0.05 || c.air || c.bounce !== 0) c.update(dt, { throttle: 0, steer: 0, brake: true }, env); }
  if (!G.inside) { G.traffic.update(dt, P.car ? null : P, P.car, cam, G.cars); G.people.update(dt, P.car ? null : P, P.car, cam, G.hours); }

  /* ----- the elevator ----- */
  const el = W.elevator;
  if (el.moving) { const was = el.y; el.y = el.y + Math.sign(el.target - el.y) * Math.min(Math.abs(el.target - el.y), 5 * dt); if (Math.abs(el.y - el.target) < 0.01) { el.y = el.target; el.moving = false; G.audio.sfx('ding'); if (el.y > 10) BT.bus.emit('toast', { text: 'Top floor: the roof of Honeynewt Tower!' }); } if (!P.car && el.contains(P.x, P.z) && Math.abs(P.y - was) < 0.6) { P.y = el.y; P.vy = 0; P.grounded = true; } }
  el.car.position.y = el.y - 0.1;

  /* ----- honeycombs ----- */
  const px = P.car ? P.car.x : P.x, py = P.car ? P.car.y + 1 : P.y + 0.9, pz = P.car ? P.car.z : P.z;
  const mag = G.perk === 'seek' && !P.car ? 7 : 0;
  for (const h of G.honey) {
    if (h.got || G.inside) continue;
    h.g.rotation.y += dt * 2.2; h.g.position.y = h.y + Math.sin(G.time * 2.5 + h.ph) * 0.18;
    const dx = h.x - px, dy = h.g.position.y - py, dz = h.z - pz, d2 = dx * dx + dy * dy + dz * dz;
    const r = P.car ? 3.2 : 1.5;
    if (mag && d2 < mag * mag && d2 > r * r) { h.x -= dx * dt * 3; h.z -= dz * dt * 3; h.y -= dy * dt * 3; h.g.position.x = h.x; h.g.position.z = h.z; }
    if (d2 < r * r) { h.got = true; h.g.visible = false; s.honeycombs[h.id] = Date.now(); G.audio.sfx('collect'); const n = Object.keys(s.honeycombs).length; BT.bus.emit('toast', { text: 'Golden honeycomb ' + n + ' of ' + G.honey.length, big: n % 10 === 0 }); BT.bus.emit('hud'); if (n === 10) { G.unlock('crown'); BT.ui.card('10 honeycombs!', 'You unlocked the Honeycomb Gold paint for every car and a new hat: the Tiara.', 'win'); G.unlock('tiara'); } if (n === 20) { G.unlock('cape'); BT.ui.card('20 honeycombs!', 'New in the wardrobe: the Cape. It swishes when you run.', 'win'); } if (n === G.honey.length) { BT.ui.card('Every honeycomb in Downtown!', 'You found all ' + n + '. The Honeydew DJ gives you a shout-out, and Biscuit approves.', 'win'); G.egg('allhoney'); } G.saveNow(); }
  }

  /* ----- missions ----- */
  const m = G.mission;
  if (m && m.kind === 'race') {
    m.t += dt; const gt = G.raceGates; gt.ring.rotation.z += dt; gt.arrow.position.y = 7.5 + Math.sin(G.time * 4) * 0.4;
    const p = G.raceRoute[m.i];
    if (P.car && dist2(P.car.x, P.car.z, p[0], p[1]) < 36) { m.i++; G.audio.sfx('stunt'); if (m.i >= G.raceRoute.length) { const t = m.t; const best = s.race.best; if (!best || t < best) s.race.best = t; const medal = t < 75 ? 'Gold' : t < 95 ? 'Silver' : 'Bronze'; s.missions.race = medal; G.endMission('You finished the Downtown Dash in ' + t.toFixed(1) + ' seconds and earned a ' + medal + ' medal!' + (best && t >= best ? ' Your best is ' + best.toFixed(1) + ' seconds.' : ' That\'s your best time.'), true); } else { G.placeGate(); G.updateObjective(); } }
  }
  if (m && m.kind === 'stunt') {
    m.t -= dt; if (m.t <= 0) { const sc = m.score; if (sc > (s.stunts.best || 0)) s.stunts.best = sc; G.endMission('Stunt Show over: ' + sc + ' points.' + (sc >= 1500 ? ' Theo will want to hear about this!' : ' Tip: steer while flying to spin for bonus points.'), sc >= 800); }
  }
  // dolphin watching egg
  if (!G.inside && dist2(px, pz, BT.WORLD.PIER.x, BT.WORLD.PIER.z1 + 25) < 400 && G.people.dolphins.some((d) => d.m.visible)) G.egg('dolphins');

  /* ----- prompts ----- */
  let best = null;
  for (const t of G.triggers) { if (t.can()) { best = t; break; } }
  if (!best && !P.car && !G.inside) { const c = G.nearestCar(); if (c) best = { key: 'drive', label: 'Drive the ' + c.spec.name, icon: 'car', fn: () => G.enterCar(c) }; }
  if (!best && P.car) best = null;
  const label = best ? (best.labelFn ? best.labelFn() : best.label) : P.car ? 'Get out' : null;
  if (!G.prompt || !best || G.prompt.key !== best.key || G.promptLabel !== label) { G.prompt = best; G.promptLabel = label; BT.bus.emit('prompt', { label, icon: best ? best.icon : P.car ? 'exit' : null }); }

  /* ----- world animation ----- */
  if (!G.inside) {
    W.updatePalms && W.updatePalms(G.time, 1 + G.rain * 1.5, cam);
    W.ferris.update(G.time);
    const pr = W.portal; pr.ring.rotation.z += dt * 0.6; pr.inner.material.opacity = 0.18 + Math.sin(G.time * 3) * 0.08;
    if (W.water.material.userData.uTime) W.water.material.userData.uTime.value = G.time; if (W.water.material.userData.uDim) { const hh = G.hours, day = hh > 7 && hh < 18.5 ? 1 : hh > 20 || hh < 5.5 ? 0 : hh <= 7 ? (hh - 5.5) / 1.5 : (20 - hh) / 1.5; W.water.material.userData.uDim.value = 0.28 + 0.72 * day; } else W.water.material.normalMap.offset.set(G.time * 0.012, G.time * 0.008);
    W.foam.material.opacity = 0.3 + Math.sin(G.time * 1.3) * 0.15; W.foam.position.z = 146 + Math.sin(G.time * 0.8) * 1.2;
    W.clockFace.draw(G.hours);
    W.lighthouse.pivot.rotation.y += dt * 0.7;
    BT.moveClouds(G, dt);
  }
  // audio: engine and ambience
  if (P.car) G.audio.engine(true, P.car.speed, P.car.kind);
  G.audio.ambience(G.inside ? 0 : clamp(1 - Math.abs(pz - 135) / 70, 0, 1), G.inside ? 0 : pz < 100 ? 1 : 0.4, G.hours < 6 || G.hours > 20);

  /* ----- autosave ----- */
  G.saveT = (G.saveT || 0) + dt; if (G.saveT > 15) { G.saveT = 0; G.saveNow(); }
  G.updateCamera(dt, false);
};

BT.Game.prototype.updateWalking = function (dt) {
  const G = this, P = G.player, I = G.input, W = G.W, cam = G.cam, s = G.save;
  const fx = Math.sin(cam.yaw), fz = Math.cos(cam.yaw), rx = -fz, rz = fx;
  let mx = I.mx || 0, my = I.my || 0;
  let mag = Math.min(1, Math.hypot(mx, my));
  let tx = fx * my + rx * mx, tz = fz * my + rz * mx;
  const tl = Math.hypot(tx, tz); if (tl > 1e-4) { tx /= tl; tz /= tl; }
  // finger mode: head for the spot the finger chose
  if (G.dest && mag < 0.05) {
    const D = G.dest, dx = D.x - P.x, dz = D.z - P.z, d = Math.hypot(dx, dz);
    const arrive = D.act ? 2.0 : 0.45;
    if (d < arrive) { G.arrive(); }
    else {
      tx = dx / d; tz = dz / d; mag = D.follow ? (d > 5 ? 1 : d > 1.6 ? 0.7 : 0.45) : (d > 7 ? 1 : d > 2 ? 0.75 : 0.5);
      // give up if a wall is in the way
      D.best = Math.min(D.best === undefined ? 1e9 : D.best, d); if (d > D.best - 0.05) { D.stuck = (D.stuck || 0) + dt; if (D.stuck > (D.act ? 4 : 2) && !D.follow) G.clearDest(); } else D.stuck = 0;
    }
  }
  const sprint = I.isHeld('sprint') || (mag > 0.88 && I.lastKind !== 'keyboard' && I.lastKind !== 'pad');
  let target = mag < 0.05 ? 0 : P.swim ? 3 * (G.perk === 'swim' ? 1.4 : 1) * mag : (sprint ? 7.2 : 4.6) * mag * (G.perk === 'sprint' ? 1.12 : 1);
  if (G.carry === 'smoothie') target = Math.min(target, 5); // careful with the smoothie!
  P.speed = damp(P.speed, target, P.grounded || P.swim ? 10 : 3, dt);
  if (mag > 0.05) P.ry = dampAng(P.ry, Math.atan2(tx, tz), P.grounded ? 12 : 5, dt);
  const vx = Math.sin(P.ry) * P.speed, vz = Math.cos(P.ry) * P.speed;
  const ox = P.x, oz = P.z;
  P.x += vx * dt; P.z += vz * dt;
  // interiors have their own walls
  if (G.inside) {
    const R = G.room(), ix = R.x, iz = R.z;
    for (const [a, b, c, d] of R.solids) BT.pushOut(P, ix + a, ix + b, iz + c, iz + d, 0.32);
    P.x = clamp(P.x, ix - R.bx + 0.4, ix + R.bx - 0.4); P.z = clamp(P.z, iz - R.bz + 0.4, iz + R.bz - 0.4);
    if (P.grounded && I.took('jump')) { P.vy = 5; P.grounded = false; G.audio.sfx('jump'); }
    if (!P.grounded) { P.vy -= 18 * dt; P.y += P.vy * dt; if (P.y <= 0) { P.y = 0; P.vy = 0; P.grounded = true; } }
    P.swim = false; G.rig.root.position.set(P.x, P.y, P.z); G.rig.root.rotation.y = P.ry; G.rig.blob.visible = true;
    return;
  }
  W.collide(P, 0.32, P.y, 1.5, 0.55);
  G.stats.distance += Math.hypot(P.x - ox, P.z - oz);
  // vertical motion
  const g = W.groundAt(P.x, P.z, P.y);
  const waterY = BT.WORLD.WATER_Y;
  const deep = W.terrain(P.x, P.z) < waterY - 1.0 && g < waterY - 0.6;
  if (deep && P.y <= waterY - 0.4) {
    if (!P.swim) { P.swim = true; G.audio.sfx('splash'); G.umbrellaOff(); }
    P.y = damp(P.y, waterY - 0.55, 6, dt); P.vy = 0; P.grounded = false;
    if (I.took('jump')) { /* no jump while swimming */ }
    if (P.z > 300) { P.z -= 3 * dt * 10; BT.bus.emit('toast', { text: 'The lifeguard whistles: that\'s far enough!', key: 'far' }); }
  } else {
    if (P.swim) { P.swim = false; }
    if (P.grounded && g < P.y - 0.62) { P.grounded = false; P.airY = P.y; }
    if (P.grounded) {
      P.y = g; P.vy = 0; if (!W.bounceAt(P.x, P.z, P.y)) P.bounces = 0; else if (P.speed < 0.5 || Math.random() < 0.02) { P.vy = 9; P.grounded = false; }
      if (I.took('jump')) { P.vy = 6.4 * (G.perk === 'jump' ? 1.12 : 1) * (s.inv && s.inv.built.springs && s.inv.on.springs ? 1.3 : 1); P.grounded = false; P.airY = P.y; G.audio.sfx('jump'); G.stats.jumps++; }
    } else {
      P.vy -= 18 * dt;
      // umbrella glide for long falls (no fall damage in Bonntown)
      if (P.vy < -8 && P.y - g > 3.5 && !P.umbrella) { P.umbrella = true; G.umbrella.visible = true; G.audio.sfx('umbrella'); }
      if (P.umbrella) P.vy = Math.max(P.vy, -3.2);
      P.y += P.vy * dt;
      if (P.y <= g) { P.y = g; P.vy = 0; P.grounded = true; G.audio.sfx('land'); G.umbrellaOff();
        if (W.bounceAt(P.x, P.z, P.y)) { P.vy = 11 + Math.min(4, (P.bounces = (P.bounces || 0) + 1) * 0.6); P.grounded = false; G.audio.sfx('jump'); G.stats.bounces = (G.stats.bounces || 0) + 1; if (P.bounces >= 5) G.egg('trampoline'); } }
      I.took('jump');
    }
  }
  if (!s.tutorial.moved && P.speed > 1.2) { s.tutorial.moved = true; G.ui && G.ui.updateHint(); }
  // footsteps
  if (P.grounded && P.speed > 1) { P.stepT -= dt * P.speed * 0.55; if (P.stepT < 0) { P.stepT = 1; G.audio.sfx('step'); } }
  G.rig.root.position.set(P.x, P.y + (P.swim ? 0 : 0), P.z);
  G.rig.root.rotation.y = P.ry;
  G.rig.blob.visible = !P.swim && P.grounded;
  if (P.umbrella) G.rig.armR.rotation.set(-3.0, 0, 0.2);
};
BT.pushOut = function (P, minx, maxx, minz, maxz, r) {
  const cx = clamp(P.x, minx, maxx), cz = clamp(P.z, minz, maxz); let dx = P.x - cx, dz = P.z - cz; const d2 = dx * dx + dz * dz;
  if (d2 >= r * r) return false;
  if (d2 < 1e-8) { const o = [P.x - minx, maxx - P.x, P.z - minz, maxz - P.z], m = Math.min(...o); if (m === o[0]) P.x = minx - r; else if (m === o[1]) P.x = maxx + r; else if (m === o[2]) P.z = minz - r; else P.z = maxz + r; return true; }
  const d = Math.sqrt(d2); P.x = cx + (dx / d) * r; P.z = cz + (dz / d) * r; return true;
};
BT.Game.prototype.umbrellaOff = function () { this.player.umbrella = false; this.umbrella.visible = false; };

BT.Game.prototype.updateDriving = function (dt) {
  const G = this, P = G.player, I = G.input, c = P.car, s = G.save;
  // steering: arrow buttons or keys give full lock; the stick has a dead zone and a soft curve
  let sx = I.mx || 0, sy = I.my || 0;
  const ax = Math.abs(sx); sx = ax < 0.08 ? 0 : Math.sign(sx) * Math.min(1, Math.pow((ax - 0.08) / 0.62, 1.3));
  let steer = sx;
  const bl = I.isHeld('steerL') || I.keys.left, br = I.isHeld('steerR') || I.keys.right;
  if (bl || br) steer = (br ? 1 : 0) - (bl ? 1 : 0);
  // the stick only works the pedals when pushed clearly up or down, so steering never brakes by accident
  let throttle = Math.abs(sy) > 0.55 && Math.abs(sy) > Math.abs(sx) * 1.2 ? Math.sign(sy) : 0;
  if (I.isHeld('gas')) throttle = 1;
  if (I.isHeld('brake')) throttle = -1;
  if (I.keys.up) throttle = 1; if (I.keys.down) throttle = -1;
  if (I.isHeld('gas') && I.isHeld('brake')) throttle = 0;
  let brake = false;
  if (G.driveTo) { // finger mode: hold a finger where to drive
    const D = G.driveTo, dx = D.x - c.x, dz = D.z - c.z, d = Math.hypot(dx, dz) || 1, hx = Math.sin(c.ry), hz = Math.cos(c.ry);
    const a = Math.atan2(hx * (dz / d) - hz * (dx / d), hx * (dx / d) + hz * (dz / d));
    steer = clamp(a * 1.8, -1, 1);
    throttle = Math.abs(a) < 1.9 ? clamp(d / 22, 0.45, 1) : 0.55;
  } else if (G.fingerBrake) { throttle = 0; brake = true; if (Math.abs(c.speed) < 0.3) G.fingerBrake = false; }
  const ctl = { throttle, steer, brake, boost: I.took('boost'), perk: G.perk };
  const env = { cars: G.allCars(), difficulty: s.settings.difficulty };
  const wasAir = c.air;
  c.update(dt, ctl, env);
  if (!s.tutorial.drove && Math.abs(c.speed) > 5) { s.tutorial.drove = true; BT.bus.emit('toast', { text: 'Nice driving! Goal done.' }); G.updateObjective(); G.saveNow(); BT.ui && BT.ui.updateHint && setTimeout(() => BT.ui.updateHint(), 4000); }
  P.x = c.x; P.z = c.z; P.y = c.y; P.ry = c.ry;
  G.stats.distance += Math.abs(c.speed) * dt;
  // lights at night
  const night = G.hours < 6.8 || G.hours > 19.5;
  c.mesh.head.emissiveIntensity = night ? 2.2 : 0.3; c.mesh.tail.emissiveIntensity = throttle < -0.1 ? 2.5 : night ? 1 : 0.4;
};

/* stunt scoring and bumps */
BT.Game.prototype.onCarLand = function (e) {
  const G = this; if (e.car !== G.player.car) return;
  const air = e.airT, spins = Math.floor(Math.abs(e.spin) / (Math.PI * 1.75));
  if (air < 0.45) return;
  const pts = Math.round(air * 400) + spins * 500;
  G.audio.sfx('stunt');
  BT.bus.emit('stuntpop', { pts, air, spins });
  if (G.mission && G.mission.kind === 'stunt') { G.mission.score += pts; G.updateObjective(); }
  if (spins >= 1) G.egg('spin');
};

/* ---------- sky colours through the day ---------- */
BT.SKYKEYS = [
  [0, '#0b1230', '#1b2650', '#2a3560', 0.15, 0.25], [5, '#141c46', '#3a3a70', '#e88a6a', 0.2, 0.3], [6.5, '#5a8ad8', '#ffb38a', '#ffd8a8', 0.9, 0.6],
  [8, '#2f8fe6', '#8fc8f4', '#cfe6f6', 2.2, 0.85], [12, '#1f7fe6', '#6fb8f0', '#c2e0f4', 2.8, 0.95], [16, '#2a86e2', '#80c0f0', '#e4e4d8', 2.5, 0.9],
  [18.3, '#4a6ad0', '#ff9a6a', '#ffd08a', 1.5, 0.7], [19.6, '#2a2a6a', '#c85a8a', '#ff8a5a', 0.5, 0.4], [21, '#0e1638', '#28306a', '#3a3a70', 0.18, 0.25], [24, '#0b1230', '#1b2650', '#2a3560', 0.15, 0.25]
];
BT.Game.prototype.applySky = function (dt) {
  const G = this, W = G.W, h = G.hours, K = BT.SKYKEYS;
  let i = 0; while (i < K.length - 2 && K[i + 1][0] <= h) i++;
  const a = K[i], b = K[i + 1], t = (h - a[0]) / (b[0] - a[0] || 1);
  const ca = (k) => new THREE.Color(a[k]).lerp(new THREE.Color(b[k]), t);
  const top = ca(1), mid = ca(2), hor = ca(3);
  const sunI = lerp(a[4], b[4], t), hemiI = lerp(a[5], b[5], t);
  const rain = G.rain;
  const grey = new THREE.Color('#8a96a4');
  top.lerp(grey, rain * 0.5); mid.lerp(grey, rain * 0.5); hor.lerp(grey, rain * 0.4);
  // sky dome colours
  const geo = W.sky.geometry, p = geo.attributes.position, col = geo.attributes.color;
  if (!G._skyT || G.time - G._skyT > 0.5) {
    G._skyT = G.time;
    for (let k = 0; k < p.count; k++) { const y = p.getY(k); const c = y > 0.25 ? mid.clone().lerp(top, Math.min(1, (y - 0.25) / 0.6)) : hor.clone().lerp(mid, Math.max(0, y / 0.25)); col.setXYZ(k, c.r, c.g, c.b); }
    col.needsUpdate = true;
  }
  // the sun travels east to west; the moon lights the night softly
  const ang = ((h - 6) / 12) * Math.PI;
  const day = h > 6 && h < 18.8;
  const sx = Math.cos(ang) * 120, sy = Math.max(12, Math.sin(ang) * 140), sz = -60;
  const P = G.player, cx = P.car ? P.car.x : P.x, cz = P.car ? P.car.z : P.z;
  W.sun.position.set(cx + (day ? sx : -sx * 0.6), day ? sy : 90, cz + sz);
  W.sun.target.position.set(cx, 0, cz);
  W.sun.intensity = sunI * (1 - rain * 0.55);
  W.sun.color.set(day ? (h < 8 || h > 17 ? '#ffc890' : '#fff1dc') : '#9ab0ff');
  W.hemi.intensity = hemiI * (1 - rain * 0.2);
  G.E.scene.fog.color.copy(hor);
  const sd = G.E.q.far * 0.75; W.sunDisc.position.set(G.cam.x + Math.cos(ang) * sd * 0.85, Math.max(0.05, Math.sin(ang)) * sd * 0.85, G.cam.z - sd * 0.45);
  W.sunDisc.visible = day && !G.inside; W.sunDisc.material.opacity = 1 - rain;
  W.sky.position.set(G.cam.x, 0, G.cam.z);
  const night = h < 6.6 || h > 19.2;
  const nightAmt = h > 19.2 ? Math.min(1, (h - 19.2) / 1.2) : h < 6.6 ? Math.min(1, (6.6 - h) / 1.2) : 0;
  for (const k in BT.FACADES) BT.mats['f_' + k].emissiveIntensity = nightAmt * 0.75;
  if (BT.mats.glassShop) BT.mats.glassShop.emissiveIntensity = nightAmt * 0.4;
  if (W.lampHead) W.lampHead.emissiveIntensity = nightAmt * 3;
  if (BT.mats.sign) BT.mats.sign.emissiveIntensity = 0.15 + nightAmt * 0.6;
  W.lighthouse.beam.material.opacity = nightAmt * 0.22;
  BT.updateEnvironment(G.E.scene, nightAmt, rain);
  if (BT.env && BT.env.source === 'hdri') W.hemi.intensity *= 0.6;
  BT.mats.road.roughness = BT.mats.asphalt.roughness = 0.88 - rain * 0.55; // wet roads shine in the rain
  G.E.renderer.toneMappingExposure = 1.05 + nightAmt * 0.25;
  G.isNight = night;
};

/* ---------- camera ---------- */
BT.Game.prototype.updateCamera = function (dt, paused) {
  if (this.building) { const G = this, b = G.building, L = G.W.homeLot, E = G.E; const cp = Math.cos(b.pitch), sp = Math.sin(b.pitch);
    E.camera.position.set(b.x - Math.sin(b.yaw) * cp * b.dist, L.y + sp * b.dist, b.z - Math.cos(b.yaw) * cp * b.dist); E.camera.lookAt(b.x, L.y, b.z);
    const fov = E.w < E.h ? 64 : 52; if (Math.abs(E.camera.fov - fov) > 0.1) { E.camera.fov = fov; E.camera.updateProjectionMatrix(); } return; }
  const G = this, P = G.player, cam = G.cam, I = G.input, s = G.save, E = G.E, W = G.W;
  const look = I.consumeLook();
  if (!paused && (look.dx || look.dy)) {
    const k = 0.0055 * s.settings.camSpeed;
    cam.yaw -= look.dx * k; cam.pitch += look.dy * k * 0.8 * (s.settings.invertY ? -1 : 1);
    cam.pitch = clamp(cam.pitch, -0.2, 1.15); cam.idle = 0;
  } else cam.idle += dt;
  const c = P.car;
  const tx = c ? c.x : P.x, ty = (c ? c.y + 1.6 : P.y + (P.swim ? 0.6 : 1.7)), tz = c ? c.z : P.z;
  // gently swing behind the player once they move and leave the camera alone
  const moving = c ? Math.abs(c.speed) > 2 : P.speed > 1.5;
  const fingerWalk = !c && (s.settings.controls || 'finger') === 'finger' && !!G.dest;
  if (cam.idle > (c ? 0.35 : 1.6) && moving && !fingerWalk) {
    const behind = c ? (c.speed >= 0 ? c.ry : c.ry + Math.PI) : P.ry;
    cam.yaw = dampAng(cam.yaw, behind, c ? 4.5 : 1.2, dt);
    if (G.inside !== 'tunnel') cam.pitch = damp(cam.pitch, c ? 0.22 : 0.3, 1.5, dt);
  }
  const portrait = E.w < E.h;
  if (G.inside === 'tunnel') cam.pitch = damp(cam.pitch, 1.32, 5, dt); // look down into the tunnel from above
  let dist = (c ? 7.4 + c.spec.L * 0.25 : G.inside === 'tunnel' ? 12 : G.inside ? 4.2 : 5.2) * (portrait ? 1.18 : 1);
  if (c && !s.settings.reduceMotion) dist += Math.min(2.5, Math.abs(c.speed) * 0.06);
  cam.dist = damp(cam.dist, dist, 3, dt);
  const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
  let dx = -Math.sin(cam.yaw) * cp * cam.dist, dy = sp * cam.dist + 0.4, dz = -Math.cos(cam.yaw) * cp * cam.dist;
  // keep the camera out of walls
  if (!G.inside) { const f = W.rayFree(tx, ty, tz, tx + dx, ty + dy, tz + dz); if (f < 1) { const k = Math.max(0.15, f * 0.9); dx *= k; dy *= k; dz *= k; } }
  let wx = tx + dx, wy = ty + dy, wz = tz + dz;
  if (G.inside) { const R = G.room(); wx = clamp(wx, R.x - R.bx + 0.5, R.x + R.bx - 0.5); wz = clamp(wz, R.z - R.bz + 0.5, R.z + R.bz - 0.5); wy = clamp(wy, 0.5, R.ceil - 0.4); }
  // never below the ground or the water
  const gy = G.inside ? 0.3 : W.groundAt(wx, wz, wy, 0) + 0.35;
  if (wy < gy) wy = gy;
  if (!G.inside && wy < BT.WORLD.WATER_Y + 0.3 && W.terrain(wx, wz) < BT.WORLD.WATER_Y) wy = BT.WORLD.WATER_Y + 0.3;
  const k = paused ? 1 : 1 - Math.exp(-14 * dt);
  cam.x = lerp(cam.x, wx, k); cam.y = lerp(cam.y, wy, k); cam.z = lerp(cam.z, wz, k);
  if (!isFinite(cam.x) || !isFinite(cam.y) || !isFinite(cam.z)) { cam.x = wx; cam.y = wy; cam.z = wz; }
  let shx = 0, shy = 0;
  if (cam.shake > 0 && !s.settings.reduceMotion) { cam.shake -= dt; shx = (Math.random() - 0.5) * cam.shake * 0.5; shy = (Math.random() - 0.5) * cam.shake * 0.5; }
  E.camera.position.set(cam.x + shx, cam.y + shy, cam.z);
  E.camera.lookAt(tx, ty + (c ? 0.2 : 0.1), tz);
  // a little speed rush in the field of view
  const base = portrait ? 70 : 58;
  const fov = base + (c && !s.settings.reduceMotion ? Math.min(10, Math.abs(c.speed) * 0.3) : 0);
  if (Math.abs(E.camera.fov - fov) > 0.1) { E.camera.fov = damp(E.camera.fov, fov, 4, dt || 0.016); E.camera.updateProjectionMatrix(); }
};

/* ---------- build mode on Your Lot ---------- */
BT.Game.prototype.startBuild = function () {
  const G = this, L = G.W.homeLot, P = G.player;
  G.building = { sel: null, r: 0, c: null, tool: 'place', yaw: G.cam.yaw, pitch: 0.95, dist: 30, x: L.cx, z: L.cz, ghost: null, ok: false, gx: 0, gz: 0, undo: [] };
  P.speed = 0; G.audio.sfx('ding');
  BT.bus.emit('build', { on: true });
  if (!G.save.tutorial.built) BT.bus.emit('toast', { text: 'Pick something below, then tap the lot to place it. Drag to look around.', key: 'buildtip' });
};
BT.Game.prototype.stopBuild = function () {
  const G = this; if (!G.building) return;
  G.setGhost(null); G.building = null; G.saveNow(); BT.bus.emit('build', { on: false });
  // never leave the player stuck inside a wall
  const P = G.player; const p = { x: P.x, z: P.z }; if (G.W.collide(p, 0.32, P.y, 1.6, 0.45)) { P.x = p.x; P.z = p.z; }
  P.y = G.W.groundAt(P.x, P.z, P.y + 4); P.vy = 0; P.grounded = true;
};
BT.Game.prototype.selectBuild = function (t) {
  const G = this, b = G.building; if (!b) return;
  b.sel = b.sel === t ? null : t; b.tool = 'place'; b.c = null; G.setGhost(b.sel);
};
BT.Game.prototype.setGhost = function (t) {
  const G = this, b = G.building; if (b && b.ghost) { G.E.scene.remove(b.ghost); b.ghost.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); b.ghost = null; }
  if (!b || !t) return;
  const g = BT.buildHomeItem({ t, r: b.r, c: b.c }); g.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.6; o.material.depthWrite = false; o.castShadow = false; o.material.userData.ghost = true; } });
  b.ghost = g; g.visible = false; G.E.scene.add(g);
};
BT.Game.prototype.moveGhost = function (wx, wz) {
  const G = this, b = G.building; if (!b || !b.ghost) return;
  const H = G.home, def = BT.homeItem(b.sel), sp = H.snap(b.sel, wx, wz, b.r), w = H.world(sp);
  const half = Math.max(def.w, def.d) / 2 - (def.edge ? 0.3 : 0);
  b.gx = sp.x; b.gz = sp.z; b.ok = H.inLot(w.x, w.z, Math.min(half, 2.5)) && H.items.length < BT.HOME_MAX;
  b.ghost.visible = true; b.ghost.position.set(w.x, w.y + 0.02, w.z); b.ghost.rotation.y = -b.r * Math.PI / 2;
  b.ghost.traverse((o) => { if (o.isMesh) o.material.emissive && o.material.emissive.set(b.ok ? 0x2a6a2a : 0x8a1e1e); });
};
BT.Game.prototype.buildTap = function (wx, wz, ray) {
  const G = this, b = G.building, H = G.home; if (!b) return;
  if (b.tool === 'remove') { const rec = H.findAt(ray); if (rec) { b.undo.push({ add: Object.assign({}, rec.it) }); H.remove(rec); G.audio.sfx('door'); G.saveSoon(); } else BT.bus.emit('toast', { text: 'Tap a piece to take it away.', key: 'rmtip' }); return; }
  if (b.tool === 'paint') { const rec = H.findAt(ray); if (rec && BT.homeItem(rec.it.t).paint && b.c) { const it = Object.assign({}, rec.it, { c: b.c }); b.undo.push({ add: Object.assign({}, rec.it), del: it }); H.remove(rec); H.place(it); G.audio.sfx('ding'); G.saveSoon(); } return; }
  if (!b.sel) { BT.bus.emit('toast', { text: 'Choose a piece below first.', key: 'seltip' }); return; }
  G.moveGhost(wx, wz);
  if (!b.ok) { BT.bus.emit('toast', { text: 'That spot is outside Your Lot.', key: 'lottip' }); G.audio.sfx('bump'); return; }
  const it = { t: b.sel, x: b.gx, z: b.gz, r: b.r }; if (b.c) it.c = b.c;
  // don't stack the same piece twice in one spot
  const dup = H.items.find((r) => r.it.t === it.t && Math.abs(r.it.x - it.x) < 0.01 && Math.abs(r.it.z - it.z) < 0.01 && ((r.it.r || 0) % 2) === (it.r % 2));
  if (dup) { BT.bus.emit('toast', { text: 'There is already one there.', key: 'duptip' }); return; }
  H.place(it); b.undo.push({ del: it }); G.audio.sfx('click'); G.save.tutorial.built = true; G.saveSoon();
  if ((G.stats.built || 0) >= 10) G.egg('builder');
};
BT.Game.prototype.buildUndo = function () {
  const G = this, b = G.building, H = G.home; if (!b || !b.undo.length) return;
  const u = b.undo.pop();
  if (u.del) { const rec = H.items.find((r) => r.it === u.del); if (rec) H.remove(rec); }
  if (u.add) H.place(u.add);
  G.audio.sfx('door'); G.saveSoon();
};
BT.Game.prototype.saveSoon = function () { const G = this; clearTimeout(G._saveT); G._saveT = setTimeout(() => G.saveNow(), 600); };
BT.Game.prototype.updateBuild = function (dt) {
  const G = this, b = G.building, I = G.input, P = G.player;
  const look = I.consumeLook ? I.consumeLook() : { dx: 0, dy: 0 };
  if (look.dx || look.dy) { b.yaw -= look.dx * 0.006; b.pitch = clamp(b.pitch + look.dy * 0.004, 0.45, 1.35); }
  // the stick or keys slide the view around the lot
  const mx = I.mx || 0, my = I.my || 0; if (mx || my) { const L = G.W.homeLot, cs = Math.cos(b.yaw), sn = Math.sin(b.yaw); b.x = clamp(b.x + (mx * cs + my * sn) * 14 * dt, L.x0, L.x1); b.z = clamp(b.z + (-mx * sn + my * cs) * 14 * dt, L.z0, L.z1); }
  if (I.took('pause')) BT.ui.toggle('pause');
  G.rig.anim(dt, { speed: 0, mode: 'idle' }); P.speed = 0;
};

/* ---------- finger controls: tap or hold where to go ---------- */
BT.Game.prototype.screenToGround = function (sx, sy, y) {
  const G = this, E = G.E, ray = G._ray || (G._ray = new THREE.Raycaster()), v = G._v2 || (G._v2 = new THREE.Vector2());
  v.set((sx / E.w) * 2 - 1, -(sy / E.h) * 2 + 1); ray.setFromCamera(v, E.camera);
  const o = ray.ray.origin, d = ray.ray.direction;
  if (G.inside) { if (d.y > -1e-3) return null; const t = -o.y / d.y; return { x: o.x + d.x * t, y: 0, z: o.z + d.z * t }; }
  // walk along the ray and stop at the first ground or rooftop it reaches (up to 90 m)
  let t = 0, px = o.x, py = o.y, pz = o.z;
  for (let i = 0; i < 180; i++) { t += 0.5; px = o.x + d.x * t; py = o.y + d.y * t; pz = o.z + d.z * t; const g = G.W.groundAt(px, pz, py + 0.3); if (py <= g + 0.05) return { x: px, y: g, z: pz }; }
  // nothing reached: aim at the spot level with the player along the ray's direction
  const L = Math.hypot(d.x, d.z) || 1; return { x: G.player.x + d.x / L * 25, y: y, z: G.player.z + d.z / L * 25, far: true };
};
BT.Game.prototype.clearDest = function () { this.dest = null; if (this.destMark) this.destMark.visible = false; };
BT.Game.prototype.arrive = function () {
  const G = this, D = G.dest; G.clearDest(); if (!D || !D.act) return;
  if (D.act === 'car' && D.car && !G.player.car) G.enterCar(D.car);
  else if (D.act === 'talk' && D.friend) G.talk(D.friend);
  else if (D.act === 'kid' && D.kid) G.talkKid(D.kid);
};
BT.Game.prototype.updateFinger = function (dt) {
  const G = this, I = G.input, P = G.player, s = G.save;
  if ((s.settings.controls || 'finger') !== 'finger' || G.inside === 'boutique' && false) { G.driveTo = null; return; }
  if (!G.destMark) { const m = new THREE.Mesh(new THREE.RingGeometry(0.35, 0.55, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffd23c, transparent: true, opacity: 0.85, depthWrite: false })); m.renderOrder = 2; m.visible = false; G.E.scene.add(m); G.destMark = m; }
  const f = I.finger, tap = I.tapAt; I.tapAt = null;
  if (P.car) {
    if (f && (f.moved || performance.now() - f.t0 > 120)) { const p = G.screenToGround(f.x, f.y, P.car.y); G.driveTo = p; G.fingerBrake = false; }
    else if (G.driveTo) { G.driveTo = null; G.fingerBrake = true; }
    if (I.fingerUp) { I.fingerUp = false; if (G.driveTo) { G.driveTo = null; G.fingerBrake = true; } }
    if (G.destMark) G.destMark.visible = false; G.dest = null; return;
  }
  G.driveTo = null; I.fingerUp = false;
  let p = null, follow = false;
  if (tap) p = G.screenToGround(tap.x, tap.y, P.y);
  else if (f && (f.moved || performance.now() - f.t0 > 180)) { p = G.screenToGround(f.x, f.y, P.y); follow = true; }
  if (p) {
    const D = { x: p.x, z: p.z, follow };
    if (!follow) { // a tap on a car or a friend walks there and gets in or says hello
      let bc = null, bd = 12.25; for (const c of G.cars) { if (c.traffic) continue; const d2 = dist2(c.x, c.z, p.x, p.z); if (d2 < bd) { bd = d2; bc = c; } }
      if (!bc && tap) { // a tap that lands on a car on screen picks that car, even far away
        const v = G._v3 || (G._v3 = new THREE.Vector3()), cam = G.E.camera; let best = 48 * 48;
        for (const c of G.cars) { if (c.traffic || dist2(c.x, c.z, P.x, P.z) > 3600) continue; v.set(c.x, c.y + 0.8, c.z).project(cam); if (v.z > 1) continue; const sx = (v.x + 1) / 2 * G.E.w, sy = (1 - v.y) / 2 * G.E.h, d2 = (sx - tap.x) ** 2 + (sy - tap.y) ** 2; if (d2 < best) { best = d2; bc = c; } }
      }
      if (bc) { D.act = 'car'; D.car = bc; D.x = bc.x; D.z = bc.z; }
      else for (const id in G.people.friends) { const fr = G.people.friends[id]; if (dist2(fr.x, fr.z, p.x, p.z) < 6.25) { D.act = 'talk'; D.friend = id; D.x = fr.x; D.z = fr.z; break; } }
      if (!D.act && G.kids) for (const k of G.kids) { if (k.rig && dist2(k.x, k.z, p.x, p.z) < 6.25) { D.act = 'kid'; D.kid = k.id; D.x = k.x; D.z = k.z; break; } }
      G.audio.sfx('click');
    }
    G.dest = D; G.destMark.position.set(D.x, p.y + 0.06, D.z); G.destMark.visible = !follow;
  } else if (G.dest && G.dest.follow && !f) G.clearDest();
  if (G.destMark.visible) { const k = 1 + Math.sin(G.time * 6) * 0.12; G.destMark.scale.set(k, 1, k); }
};

BT.Game.prototype.room = function () { return this.inside === 'tunnel' ? this.tunnel : this.inside ? this.interior : null; };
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
/* ===== BONNTOWN kids around town =====
   The other characters live in Bonntown too. Your two best friends and six more kids wait at their
   favorite spots, each doing their own thing. Talk to them, make friends, and follow your own
   character's little adventure: visit your favorite spot, then find your two best friends. */
BT.shortName = (n) => n.replace(/^(Dr\.|Agent|Captain|Princess|Mayor)\s+/, '').split(' ')[0];
BT.spotPos = function (W, key, i) {
  const LG = W.libertyGreen, PR = BT.WORLD.PIER, J = BT.WORLD.JETTY, T = W.tower;
  const base = {
    green: [LG.cx + 6, LG.cz - 4], hall: [LG.hallDoor.x + 3, LG.hallDoor.z + 2.5], plaza: [W.plaza.cx - 12, W.plaza.cz + 12], motors: [W.motors.slots[0].x - 3, W.motors.slots[0].z + 7],
    lot: [W.homeLot.gate.x + 4, W.homeLot.gate.z + 2], boutique: [W.boutiqueDoor.x + 3.5, W.boutiqueDoor.z + 2.5], cafe: [W.cafe.x + 3, W.cafe.z + 3.5], smoothie: [W.smoothie.x + 4, W.smoothie.z - 1.5],
    lighthouse: [W.lighthouse.x - 3, W.lighthouse.z - 7], pier: [PR.x + 2.5, PR.z0 + 40], tower: [T.x0 - 3, (T.z0 + T.z1) / 2], beach: [W.spawn.x - 30, 128], portal: [W.portal.x + 4, W.portal.z + 3], jetty: [J.x, J.z0 + 30]
  }[key] || [W.spawn.x, W.spawn.z];
  const a = (i || 0) * 2.1; // friends who share a spot stand a little apart
  return { x: base[0] + Math.cos(a) * (i ? 2.2 : 0), z: base[1] + Math.sin(a) * (i ? 2.2 : 0) };
};
BT.Game.prototype.setupKids = function () {
  const G = this, s = G.save;
  s.kids = s.kids || {}; s.lives = s.lives || {};
  G.kids = []; G.kidsFor = null;
  G.placeKids();
  BT.bus.on('araLoaded', (id) => { const k = G.kids.find((q) => q.id === id); if (k) G.buildKid(k); });
  const P = G.player, near = (x, z, r, y) => !P.car && dist2(P.x, P.z, x, z) < r * r && Math.abs(P.y - y) < 2.5;
  G.addTrigger({ key: 'kid', labelFn: () => 'Talk to ' + BT.shortName(BT.charById(G.kidNear.id).name), icon: 'talk', can: () => { G.kidNear = G.kids.find((k) => k.rig && near(k.x, k.z, 2.4, k.y)); return !!G.kidNear; }, fn: () => G.talkKid(G.kidNear.id) });
};
/* who is in town: your two best friends, then six more, a different mix for each character */
BT.Game.prototype.placeKids = function () {
  const G = this, me = G.save.char.preset;
  if (G.kidsFor === me) return; G.kidsFor = me;
  for (const k of G.kids) if (k.rig) { k.rig.root.removeFromParent(); k.rig.dispose(); }
  const life = BT.lifeOf(me), rnd = BT.RNG(me.split('').reduce((a, c) => a * 31 + c.charCodeAt(0), 7) & 0xffff);
  const ids = (life ? life.friends.slice() : []).filter((id) => id !== me);
  const rest = BT.CHARS.map((c) => c.id).filter((id) => id !== me && !ids.includes(id));
  while (ids.length < 8 && rest.length) ids.push(rest.splice(Math.floor(rnd() * rest.length), 1)[0]);
  const used = {};
  G.kids = ids.map((id) => { const L = BT.lifeOf(id), n = (used[L.spot] = (used[L.spot] || 0) + 1) - 1; const p = BT.spotPos(G.W, L.spot, n + (['cafe', 'plaza', 'lighthouse'].includes(L.spot) ? 1 : 0)); return { id, life: L, x: p.x, z: p.z, y: G.W.groundAt(p.x, p.z, 3), ry: rnd() * 6.28, rig: null }; });
  for (const k of G.kids) { G.buildKid(k); BT.araLoad(k.id); }
};
BT.Game.prototype.buildKid = function (k) {
  const G = this, c = BT.charById(k.id);
  if (k.rig) { k.rig.root.removeFromParent(); k.rig.dispose(); }
  k.rig = BT.buildCharacter(Object.assign({}, c.look), { lod: 0.5 });
  k.rig.root.position.set(k.x, k.y, k.z); k.rig.root.rotation.y = k.ry;
  G.E.scene.add(k.rig.root);
};
BT.Game.prototype.updateKids = function (dt) {
  const G = this, P = G.player, cam = G.cam;
  if (G.kidsFor !== G.save.char.preset) G.placeKids();
  for (const k of G.kids) {
    if (!k.rig) continue;
    const md = Math.abs(k.x - cam.x) + Math.abs(k.z - cam.z), far = md > 80 || !!G.inside;
    k.rig.root.visible = !far; if (far) continue;
    const d2 = P.car ? 1e9 : dist2(P.x, P.z, k.x, k.z);
    if (d2 < 30) k.rig.root.rotation.y = dampAng(k.rig.root.rotation.y, Math.atan2(P.x - k.x, P.z - k.z), 5, dt);
    k.t = (k.t || 0) + dt;
    if (md < 40 || k.t > 0.066) { k.rig.anim(k.t, { mode: d2 < 12 ? (k.rig.ara ? 'talk' : 'idle') : (k.rig.ara ? k.life.move : 'idle') }); k.t = 0; }
  }
  // your own adventure: reaching your favorite spot
  const me = G.save.char.preset, life = BT.lifeOf(me), L = G.save.lives[me] || (G.save.lives[me] = { stage: 0, met: [] });
  if (life && L.stage === 0 && !P.car) { const p = BT.spotPos(G.W, life.spot, 0); if (dist2(P.x, P.z, p.x, p.z) < 64) { L.stage = 1; G.audio.sfx('collect'); BT.bus.emit('toast', { text: 'You made it to ' + BT.SPOTS[life.spot] + '! Now find your best friends.' }); G.updateObjective(); G.saveNow(); } }
};
BT.Game.prototype.talkKid = function (id) {
  const G = this, c = BT.charById(id), L = BT.lifeOf(id), k = G.kids.find((q) => q.id === id);
  const h = (G.save.kids[id] = G.save.kids[id] || { hearts: 0, met: false, last: 0, line: 0 });
  if (k && k.rig) k.rig.state.wave = 1.2; G.rig.state.wave = 1.2;
  const first = !h.met; h.met = true;
  const now = Date.now(); if (now - (h.last || 0) > 90000) { h.last = now; h.hearts = Math.min(10, h.hearts + 1 + (G.perk === 'friend' ? 1 : 0)); G.audio.sfx('heart'); }
  // your own adventure: finding your best friends
  const me = G.save.char.preset, mine = BT.lifeOf(me), A = G.save.lives[me] || (G.save.lives[me] = { stage: 0, met: [] });
  let extra = '';
  if (mine && mine.friends.includes(id) && A.stage >= 1 && !A.met.includes(id)) {
    A.met.push(id);
    if (A.met.length >= 2 && A.stage < 2) { A.stage = 2; extra = ' You found both of your best friends!'; setTimeout(() => { G.audio.sfx('win'); BT.ui.card('Best friends!', 'You visited ' + BT.SPOTS[mine.spot] + ' and found ' + mine.friends.map((f) => BT.charById(f).name).join(' and ') + '. Your own adventure is done, and there are 39 other lives to try in the character picker.', 'win'); }, 700); }
    else extra = ' One best friend found, one to go.';
    G.updateObjective(); G.saveNow();
  }
  const opts = [
    { text: 'What do you like to do?', fn: () => L.story },
    { text: 'Where do you hang out?', fn: () => 'You can always find me at ' + BT.SPOTS[L.spot] + '. ' + L.lines[(h.line + 1) % 3] },
    { text: 'Who are your best friends?', fn: () => L.friends.map((f) => BT.charById(f).name).join(' and ') + '. They\'re the best.' }
  ];
  const hello = (first ? 'Hi! I\'m ' + c.name + ', ' + c.role.replace('The ', 'the ') + '. ' : '') + L.lines[h.line % 3] + extra;
  h.line++;
  BT.ui.dialog({ name: c.name, hearts: h.hearts, text: hello, options: opts });
};
/* objective for your own adventure, when nothing else is going on */
BT.Game.prototype.lifeObjective = function () {
  const G = this, me = G.save.char.preset, life = BT.lifeOf(me); if (!life) return null;
  const A = G.save.lives[me] || { stage: 0, met: [] };
  if (A.stage === 0) { const p = BT.spotPos(G.W, life.spot, 0); return { o: 'Visit your favorite spot: ' + BT.SPOTS[life.spot], wp: { x: p.x, z: p.z, label: BT.SPOTS[life.spot] } }; }
  if (A.stage === 1) { const f = life.friends.find((id) => !A.met.includes(id)); const k = G.kids.find((q) => q.id === f); const n = BT.charById(f).name; return { o: 'Find your best friend ' + n, wp: k ? { x: k.x, z: k.z, label: BT.shortName(n) } : null }; }
  return null;
};
/* ===== BONNTOWN district activities =====
   The time portal links Liberty Green (2026) with Old Bonntown's square (1776). Courier runs carry
   things between the two eras, and each district has its own thing to do: the Ridge Trail and the
   lookout, the harbor treasure hunt, Speedway laps and the Maple Lane paper route.
   Everything said about 1776 Bonntown is made up; lines marked "Real history" are true. */
BT.COURIER = [
  { id: 'honey', item: 'jar of honey', from: 'smoothie', to: 'forge', title: 'Honey for the forge',
    start: 'Honeydew Smoothies has a jar of honey with a note: "For Smith Hale at the forge, 1776 side." Take it through the time portal to Old Bonntown.',
    done: 'Smith Hale in Old Bonntown grins. "Honey on warm bread after a day at the anvil! Thank you, traveler from tomorrow." She gives you a top hat she mended at the anvil.',
    real: 'Real history: most colonial towns had a blacksmith, who made and fixed tools, nails, hinges and horseshoes.', reward: 'tophat' },
  { id: 'almanac', item: 'almanac', from: 'forge', to: 'hall', title: 'The almanac',
    start: 'Smith Hale hands you a worn almanac. "The Meeting Hall wants to know when the next full moon is. Carry it to the hall door, in your time."',
    done: 'You slide the almanac under the Meeting Hall door. A moment later, the hall bell chimes once, as if someone in 1776 said thank you. Tucked in the door frame is a scholar\'s beret for you.',
    real: 'Real history: Benjamin Franklin published Poor Richard\'s Almanack every year from 1732 to 1758, with weather guesses, tides and sayings.', reward: 'beret' },
  { id: 'signal', item: 'signal lantern', from: 'bell', to: 'ship', title: 'Signal from the ridge',
    start: 'You ring the fort bell, and a lantern flickers on beside it. Carry the signal lantern down to the tall ship in Freedom Harbor.',
    done: 'The ship\'s crew hang the lantern on the mast, and everyone in the harbor cheers. The message has crossed from the ridge to the sea! The captain hands you a captain hat.',
    real: 'Real history: colonists used hilltop beacons and signal fires to pass warnings quickly from town to town.', reward: 'captain' }
];
BT.Game.prototype.setupDistricts = function () {
  const G = this, W = G.W, s = G.save, P = G.player;
  const d = s.dist = s.dist || {};
  d.courier = d.courier || {}; d.trail = d.trail || {}; d.treasure = d.treasure || {}; d.visited = d.visited || {}; d.mail = d.mail || {}; d.lap = d.lap || {};
  G.dist = { where: null, whereT: 0 };
  const near = (x, z, r, y) => !P.car && dist2(P.x, P.z, x, z) < r * r && (y === undefined || Math.abs(P.y - y) < 2.5);
  // places couriers start and finish
  const lg = W.libertyGreen;
  G.cpoint = {
    smoothie: { x: W.smoothie.x + 5, z: W.smoothie.z - 1.5, name: 'Honeydew Smoothies' }, // beside the counter, so it doesn't crowd the smoothie order
    forge: { x: W.forge.x + 1.5, z: W.forge.z + 3.5, name: 'The Forge' },
    hall: { x: lg.hallDoor.x, z: lg.hallDoor.z, name: 'Meeting Hall' },
    bell: { x: W.bell.x, z: W.bell.z + 1.5, name: 'Fort bell' },
    ship: { x: W.docks[1].x, z: 170, name: 'Tall ship' }
  };
  // a soft column of light marks the next courier pickup
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 6, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd23c, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide }));
  beam.visible = false; G.E.scene.add(beam); G.dist.beam = beam;
  // harbor treasure chests that float on the water
  G.chests = W.treasure.map((t, i) => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.7, 0.8), new THREE.MeshStandardMaterial({ color: 0x8a5a2e, roughness: 0.7 })); g.add(b); const lid = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.2, 0.85), new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.6, roughness: 0.3 })); lid.position.y = 0.42; g.add(lid); g.position.set(t.x, BT.WORLD.WATER_Y + 0.2, t.z); g.visible = !d.treasure[i]; G.E.scene.add(g); return { g, i, x: t.x, z: t.z }; });
  // the paper route: six houses that want a newspaper, the same six for everyone
  G.mailPick = [0, 3, 5, 8, 10, 13].filter((i) => i < W.mailboxes.length);
  const flagMat = new THREE.MeshStandardMaterial({ color: 0xe84a4a, roughness: 0.6 });
  G.mailFlags = G.mailPick.map((i) => { const m = W.mailboxes[i]; const f = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.35, 0.2), flagMat); f.position.set(m.x + 0.3, W.terrain(m.x, m.z) + 1.5, m.z); f.visible = false; G.E.scene.add(f); return f; });

  /* ---- triggers ---- */
  G.addTrigger({ key: 'portal2', label: 'Step through to 2026', icon: 'star', can: () => near(W.portal2.x, W.portal2.z, 3.2), fn: () => G.portalJump(0) });
  G.addTrigger({ key: 'courier', labelFn: () => { const c = G.courierNext(); return c ? (c.from === 'bell' ? 'Ring the fort bell' : 'Pick up the ' + c.item) : ''; }, icon: 'star',
    can: () => { if (d.carry || G.carry) return false; const c = G.courierNext(); if (!c) return false; const p = G.cpoint[c.from]; return near(p.x, p.z, 3.2); },
    fn: () => { const c = G.courierNext(); d.carry = c.id; G.letter.visible = true; G.audio.sfx(c.from === 'bell' ? 'ding' : 'collect'); BT.ui.card(c.title, c.start, 'story'); G.updateObjective(); G.saveNow(); } });
  G.addTrigger({ key: 'courier_drop', labelFn: () => { const c = BT.COURIER.find((q) => q.id === d.carry); return c ? 'Deliver the ' + c.item : ''; }, icon: 'star',
    can: () => { const c = d.carry && BT.COURIER.find((q) => q.id === d.carry); if (!c) return false; const p = G.cpoint[c.to]; return near(p.x, p.z, 3.4); },
    fn: () => G.courierDone() });
  G.addTrigger({ key: 'lap', label: 'Start a Speedway lap', icon: 'star', can: () => P.car && !G.mission && dist2(P.car.x, P.car.z, W.speedway.startX - 14, W.speedway.startZ) < 150, fn: () => G.startLap() });
  G.addTrigger({ key: 'papers', label: 'Pick up the newspapers', icon: 'star', can: () => !d.papersOn && !G.mission && near(-316, -292, 3.2), fn: () => { d.papersOn = true; d.mail = {}; G.audio.sfx('collect'); BT.ui.card('Paper route', 'Six houses on Maple Lane have a red flag up on their mailbox. Walk, run or drive close to each one to drop off a paper.', 'info'); G.updateObjective(); } });
  // a stack of papers on a bench at the corner of Maple Lane
  W.group.add((() => { const g = new THREE.Group(); const bench = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.5, 0.6), new THREE.MeshStandardMaterial({ color: 0x8a6a4a, roughness: 0.8 })); bench.position.y = 0.25; g.add(bench); const p = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.35, 0.45), new THREE.MeshStandardMaterial({ color: 0xf4f0e6, roughness: 0.9 })); p.position.y = 0.68; g.add(p); g.position.set(-316, W.terrain(-316, -292), -291); return g; })());
};
BT.Game.prototype.courierNext = function () { const d = this.save.dist; return BT.COURIER.find((c) => !d.courier[c.id]) || null; };
BT.Game.prototype.courierDone = function () {
  const G = this, d = G.save.dist, c = BT.COURIER.find((q) => q.id === d.carry); if (!c) return;
  d.courier[c.id] = Date.now(); d.carry = null; G.letter.visible = false;
  if (c.reward) G.unlock(c.reward);
  const n = Object.keys(d.courier).length;
  BT.ui.card(c.title, c.done + (c.reward ? ' (New wardrobe item!)' : '') + (n === BT.COURIER.length ? ' You finished every courier run between 1776 and 2026!' : ''), 'win', c.real);
  G.audio.sfx('win'); G.updateObjective(); G.saveNow(); BT.bus.emit('hud');
};
/* the time portal: Liberty Green (2026) <-> Old Bonntown square (1776) */
BT.Game.prototype.portalJump = function (to) {
  const G = this, W = G.W, P = G.player, pr = to ? W.portal2 : W.portal;
  if (P.car) return;
  G.audio.sfx('portal');
  BT.ui.fade(() => {
    P.x = pr.x; P.z = pr.z + 4; P.y = W.groundAt(P.x, P.z, 2); P.ry = 0; P.vy = 0; G.cam.yaw = 0;
    G.cam.snap = true; G.dist.jumped = G.time;
    BT.bus.emit('toast', { text: to ? 'Whoosh! You stepped into Old Bonntown, 1776.' : 'Whoosh! Back to Bonntown, 2026.', big: true });
    if (to) G.egg('portal');
    G.saveNow();
  });
};
BT.Game.prototype.startLap = function () {
  const G = this, W = G.W, path = W.speedwayPath, n = path.length - 1;
  // gates a quarter of the way round, halfway, three quarters, then the finish line
  const startI = Math.round(n * ((W.speedway.startX - (W.speedway.cx - W.speedway.L)) / (4 * W.speedway.L + 2 * Math.PI * W.speedway.R)));
  G.lapRoute = [1, 2, 3, 4].map((k) => { const p = path[(startI + Math.round(n * k / 4)) % n]; return [p[0], p[1]]; });
  G.mission = { kind: 'lap', i: 0, t: 0 };
  BT.ui.close(); G.audio.sfx('ding'); BT.bus.emit('toast', { text: 'Speedway lap! Drive through the rings and back to the start line.', big: true });
  G.raceGates.g.visible = true; G.placeLapGate(); G.updateObjective();
};
BT.Game.prototype.placeLapGate = function () { const G = this, p = G.lapRoute[G.mission.i], q = G.lapRoute[(G.mission.i + 1) % 4], gt = G.raceGates; gt.g.position.set(p[0], 3.4, p[1]); gt.g.rotation.y = Math.atan2(q[0] - p[0], q[1] - p[1]); G.waypoint = { x: p[0], z: p[1], label: G.mission.i < 3 ? 'Ring ' + (G.mission.i + 1) + ' of 3' : 'Finish line' }; };
BT.Game.prototype.districtAt = function (x, z) { for (const k in BT.DISTRICTS) { const D = BT.DISTRICTS[k]; if (x > D.x0 && x < D.x1 && z > D.z0 && z < D.z1) return k; } return z > 100 ? 'beach' : 'downtown'; };
BT.Game.prototype.districtObjective = function () {
  const G = this, d = G.save.dist, m = G.mission;
  if (m && m.kind === 'lap') return { o: (m.i < 3 ? 'Speedway lap: ring ' + (m.i + 1) + ' of 3' : 'Speedway lap: back to the start line') + ' (' + m.t.toFixed(0) + 's)' };
  if (d.carry) { const c = BT.COURIER.find((q) => q.id === d.carry), p = c && G.cpoint[c.to]; if (p) return { o: 'Carry the ' + c.item + ' to ' + p.name + (c.to === 'forge' ? ' (through the time portal)' : ''), wp: { x: p.x, z: p.z, label: p.name } }; }
  if (d.papersOn) { const left = G.mailPick.filter((i) => !d.mail[i]).length; const next = G.mailPick.find((i) => !d.mail[i]); const mb = G.W.mailboxes[next]; return { o: 'Paper route: ' + left + ' papers left', wp: mb ? { x: mb.x, z: mb.z, label: 'Mailbox' } : null }; }
  return null;
};
BT.Game.prototype.updateDistricts = function (dt) {
  const G = this, W = G.W, P = G.player, s = G.save, d = s.dist, m = G.mission;
  const px = P.car ? P.car.x : P.x, pz = P.car ? P.car.z : P.z;
  // the second portal hums like the first
  const p2 = W.portal2; p2.ring.rotation.z -= dt * 0.6;
  if (W.forge.coals) W.forge.coals.material.emissiveIntensity = 1.2 + Math.sin(G.time * 5) * 0.25;
  // say where you are when you arrive in a district
  G.dist.whereT -= dt;
  const here = G.districtAt(px, pz);
  if (here !== G.dist.where) {
    G.dist.where = here;
    const D = BT.DISTRICTS[here];
    if (D && G.dist.whereT <= 0) {
      const first = !d.visited[here]; d.visited[here] = Date.now(); G.dist.whereT = 6;
      BT.bus.emit('toast', { text: (first ? 'New place: ' : '') + D.name, big: first, quiet: true });
      if (first && Object.keys(d.visited).length === Object.keys(BT.DISTRICTS).length) G.egg('explorer');
    }
  }
  // courier beam at the next pickup
  const nb = !d.carry && !G.carry ? G.courierNext() : null, bp = nb && G.cpoint[nb.from];
  G.dist.beam.visible = !!bp && !G.inside;
  if (bp) { G.dist.beam.position.set(bp.x, W.terrain(bp.x, bp.z) + 3, bp.z); G.dist.beam.material.opacity = 0.2 + Math.sin(G.time * 2.5) * 0.08; }
  if (d.carry && !P.car) G.letter.visible = true;
  // the Ridge Trail: touch the five posts, then reach the fort
  if (W.trailMarks && !P.car) W.trailMarks.forEach((t, i) => { if (!d.trail[i] && dist2(P.x, P.z, t.x + 5, t.z) < 12) { d.trail[i] = 1; G.audio.sfx('collect'); const n = Object.keys(d.trail).length; BT.bus.emit('toast', { text: 'Trail post ' + n + ' of ' + W.trailMarks.length }); if (n === W.trailMarks.length) { G.unlock('ranch'); BT.ui.card('Ridge Trail climbed!', 'You touched every trail post up Revolution Ridge. (New wardrobe item: ranch hat!)', 'win', 'Real history: the hills around colonial towns were often cleared for farms, and forts were built on high ground so lookouts could see far.'); G.saveNow(); } } });
  // the lookout deck
  if (!P.car && W.lookout && P.y > W.lookout.y - 0.5 && dist2(P.x, P.z, W.lookout.x, W.lookout.z) < 9) G.egg('lookout');
  // harbor treasure
  for (const c of G.chests) {
    if (d.treasure[c.i]) continue;
    c.g.position.y = BT.WORLD.WATER_Y + 0.15 + Math.sin(G.time * 1.4 + c.i) * 0.12; c.g.rotation.y += dt * 0.4;
    if (dist2(px, pz, c.x, c.z) < 7) { d.treasure[c.i] = 1; c.g.visible = false; G.audio.sfx('collect'); const n = Object.keys(d.treasure).length; BT.bus.emit('toast', { text: 'Treasure chest ' + n + ' of ' + G.chests.length, big: n === G.chests.length }); if (n === G.chests.length) { G.unlock('goggles'); BT.ui.card('Harbor treasure found!', 'All five floating chests are yours. Inside the last one: a pair of brass diving goggles. (New wardrobe item!)', 'win'); } G.saveNow(); }
  }
  // paper route
  if (d.papersOn) {
    G.mailFlags.forEach((f, k) => { f.visible = !d.mail[G.mailPick[k]]; });
    for (const i of G.mailPick) { const mb = W.mailboxes[i]; if (!d.mail[i] && dist2(px, pz, mb.x, mb.z) < 20) { d.mail[i] = 1; G.audio.sfx('collect'); const left = G.mailPick.filter((j) => !d.mail[j]).length; if (left) BT.bus.emit('toast', { text: 'Paper delivered! ' + left + ' to go' }); else { d.papersOn = false; d.routes = (d.routes || 0) + 1; G.mailFlags.forEach((q) => { q.visible = false; }); BT.ui.card('Paper route done!', 'Every house on Maple Lane has its paper. Neighbors wave from their porches. (Routes finished: ' + d.routes + ')', 'win'); G.saveNow(); } G.updateObjective(); } }
  } else G.mailFlags.forEach((f) => { f.visible = false; });
  // speedway lap
  if (m && m.kind === 'lap') {
    if (!P.car) { G.endMission('You got out of the car, so the lap stopped. Hop back in to try again.', false); return; }
    m.t += dt; const gt = G.raceGates; gt.ring.rotation.z += dt; gt.arrow.position.y = 7.5 + Math.sin(G.time * 4) * 0.4;
    const p = G.lapRoute[m.i];
    if (dist2(P.car.x, P.car.z, p[0], p[1]) < 64) {
      m.i++; G.audio.sfx('stunt');
      if (m.i >= 4) { const t = m.t, best = d.lap.best; if (!best || t < best) d.lap.best = t; const medal = t < 30 ? 'Gold' : t < 42 ? 'Silver' : 'Bronze'; d.lap.medal = medal; G.endMission('Lap time: ' + t.toFixed(1) + ' seconds, a ' + medal + ' medal' + (best && t >= best ? '. Your best is ' + best.toFixed(1) + ' seconds.' : '. That\'s your best yet!'), true); }
      else G.placeLapGate();
    }
    if (Math.floor(m.t) !== m.shown) { m.shown = Math.floor(m.t); G.updateObjective(); }
  }
};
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
/* ===== BONNTOWN interface: title, characters and creator, HUD, map, The Honeydew,
   friends, cipher, cards, settings and pause. Built for thumbs first.
   Every button uses one tap handler that ignores scroll drags and never relies on a
   synthetic click; every closed panel is display:none so nothing invisible blocks play. ===== */

BT.ICONS = {
  camera: '<path d="M4 8h4l2-3h4l2 3h4v11H4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="13.5" r="3.5" fill="none" stroke="currentColor" stroke-width="2"/>',
  pause: '<path d="M7 5h3v14H7zM14 5h3v14h-3z"/>', map: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  radio: '<path d="M4 9h16v11H4zM7 9l9-5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="9" cy="14.5" r="2.5"/><path d="M14 13h4M14 16h4" stroke="currentColor" stroke-width="2"/>',
  jump: '<path d="M12 4l7 8h-4v8H9v-8H5z"/>', run: '<path d="M13 4a2 2 0 110 4 2 2 0 010-4zM9 21l2-6-3-3 2-4 4 2 3 1v2l-4-1 2 4-2 1-2 4zM5 13l3-1" fill="currentColor"/>',
  car: '<path d="M5 11l2-5h10l2 5h1v6h-2v2h-3v-2H9v2H6v-2H4v-6zM7.5 11h9l-1.2-3H8.7z"/>', exit: '<path d="M10 4h9v16h-9v-2h7V6h-7zM4 12l5-4v3h7v2H9v3z"/>',
  talk: '<path d="M4 5h16v11H9l-5 4z"/>', door: '<path d="M6 3h12v18H6zM14 12h2"/><circle cx="15" cy="12" r="1.2" fill="#fff"/>', up: '<path d="M12 4l7 8h-5v8h-4v-8H5z"/>',
  cup: '<path d="M7 7h10l-1.5 13h-7zM6 5h12v2H6zM13 2l2 3"/>', star: '<path d="M12 3l2.6 6 6.4.5-5 4.2 1.6 6.3L12 16.6 6.4 20l1.6-6.3-5-4.2 6.4-.5z"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 017-2.5A4 4 0 0119 10c0 5.6-7 10-7 10z"/>', shirt: '<path d="M8 3l4 2 4-2 5 4-3 3-2-1v12H8V9l-2 1-3-3z"/>',
  paint: '<path d="M4 4h14v6H4zM18 7h2v6h-8v3h-2v-5h8z"/><path d="M10 16h2v5h-2z"/>', flag: '<path d="M5 3h2v18H5zM7 4h12l-3 4 3 4H7z"/>', search: '<circle cx="10" cy="10" r="6" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M14.5 14.5L20 20" stroke="currentColor" stroke-width="2.5"/>',
  horn: '<path d="M3 10h4l6-4v12l-6-4H3zM16 8c2 2 2 6 0 8M18.5 5.5c3.5 3.5 3.5 9.5 0 13" fill="none" stroke="currentColor" stroke-width="2"/>', turbo: '<path d="M13 2L5 13h6l-2 9 9-12h-6z"/>',
  gas: '<path d="M7 3h10l2 18H5z"/>', sl: '<path d="M15 4L7 12l8 8z"/>', sr: '<path d="M9 4l8 8-8 8z"/>', brake: '<rect x="5" y="9" width="14" height="10" rx="2"/>', close: '<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
  back: '<path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>', play: '<path d="M7 4l13 8-13 8z"/>', next: '<path d="M5 5l9 7-9 7zM15 5h3v14h-3z"/>', prev: '<path d="M19 5l-9 7 9 7zM6 5h3v14H6z"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="1.5"/>', gear: '<path d="M12 8a4 4 0 100 8 4 4 0 000-8zm8.5 5.5l-2 .4-.6 1.5 1.2 1.7-1.8 1.8-1.7-1.2-1.5.6-.4 2h-2.6l-.4-2-1.5-.6-1.7 1.2-1.8-1.8 1.2-1.7-.6-1.5-2-.4v-2.6l2-.4.6-1.5-1.2-1.7 1.8-1.8 1.7 1.2 1.5-.6.4-2h2.6l.4 2 1.5.6 1.7-1.2 1.8 1.8-1.2 1.7.6 1.5 2 .4z"/>',
  honey: '<path d="M12 2l8 4.6v9.2L12 20.4 4 15.8V6.6z"/>', person: '<circle cx="12" cy="7" r="4"/><path d="M4 21c0-5 4-7 8-7s8 2 8 7z"/>', home: '<path d="M3 11l9-8 9 8v10h-6v-6H9v6H3z"/>'
};
const ic = (n, cls) => '<svg class="bt-ic ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">' + (BT.ICONS[n] || BT.ICONS.star) + '</svg>';
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

BT.CSS = `
.bt-root{--bt-sab:env(safe-area-inset-bottom);position:fixed;inset:0;overflow:hidden;background:#0b1230;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;font-family:"Avenir Next","Trebuchet MS","Segoe UI",system-ui,sans-serif;color:#fff;z-index:9000;-webkit-tap-highlight-color:transparent}
.bt-canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.bt-touch{position:absolute;inset:0}
.bt-hud{position:absolute;inset:0;pointer-events:none}
.bt-hud>*{pointer-events:auto}
.bt-ic{width:26px;height:26px;display:block}
.bt-btn{appearance:none;border:0;cursor:pointer;font:inherit;color:#fff;background:rgba(20,26,48,.55);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-radius:999px;display:flex;align-items:center;justify-content:center;gap:8px;min-width:52px;min-height:52px;box-shadow:0 4px 14px rgba(0,0,0,.25),inset 0 0 0 1.5px rgba(255,255,255,.22);transition:transform .08s,background .15s;touch-action:manipulation}
.bt-btn.on,.bt-btn:active{transform:scale(.93);background:rgba(255,255,255,.3)}
.bt-btn:focus-visible{outline:3px solid #ffd23c;outline-offset:2px}
.bt-top{position:absolute;top:calc(10px + env(safe-area-inset-top));right:calc(10px + env(safe-area-inset-right));display:flex;gap:8px}
.bt-mini{position:absolute;top:calc(10px + env(safe-area-inset-top));left:calc(10px + env(safe-area-inset-left));width:118px;height:118px;border-radius:50%;overflow:hidden;box-shadow:0 4px 16px rgba(0,0,0,.35),0 0 0 3px rgba(255,255,255,.75);background:#7fb8d8;cursor:pointer}
.bt-mini canvas{width:100%;height:100%;display:block}
.bt-count{position:absolute;top:calc(134px + env(safe-area-inset-top));left:calc(12px + env(safe-area-inset-left));display:flex;align-items:center;gap:6px;background:rgba(20,26,48,.55);backdrop-filter:blur(8px);padding:6px 12px 6px 8px;border-radius:999px;font-weight:700;font-size:15px}
.bt-count .bt-ic{color:#ffc21a;width:20px;height:20px}
.bt-obj{position:absolute;top:calc(12px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);max-width:min(52vw,420px);background:rgba(255,255,255,.92);color:#1e2230;font-weight:700;font-size:14px;padding:9px 16px;border-radius:999px;box-shadow:0 4px 16px rgba(0,0,0,.25);text-align:center;line-height:1.25;pointer-events:none}
.bt-portrait .bt-obj{top:calc(64px + env(safe-area-inset-top));max-width:62vw;left:auto;right:10px;transform:none;font-size:13px}
.bt-act{position:absolute;right:calc(16px + env(safe-area-inset-right));bottom:calc(18px + var(--bt-sab));display:grid;grid-template-columns:auto auto;grid-template-rows:auto auto;gap:12px;align-items:end;justify-items:end}
.bt-act .bt-big{width:84px;height:84px;background:rgba(255,194,26,.88);color:#1e2230;box-shadow:0 6px 20px rgba(0,0,0,.3),inset 0 0 0 3px rgba(255,255,255,.5)}
.bt-act .bt-big .bt-ic{width:36px;height:36px}
.bt-act .bt-mid{width:66px;height:66px}
.bt-actlabel{position:absolute;right:calc(16px + env(safe-area-inset-right));bottom:calc(196px + var(--bt-sab));background:rgba(255,194,26,.95);color:#1e2230;font-weight:800;font-size:15px;padding:10px 16px;border-radius:14px;max-width:46vw;box-shadow:0 4px 16px rgba(0,0,0,.25);pointer-events:none}
.bt-actlabel:empty{display:none}
.bt-carhud{position:absolute;left:0;right:0;bottom:0;pointer-events:none;display:none}
.bt-carhud.on{display:block}
.bt-carhud>*{pointer-events:auto}
.bt-pedals{position:absolute;right:calc(14px + env(safe-area-inset-right));bottom:calc(16px + var(--bt-sab));display:flex;gap:12px;align-items:flex-end}
.bt-pedal{width:76px;height:108px;border-radius:22px}
.bt-steer{position:absolute;left:calc(14px + env(safe-area-inset-left));bottom:calc(16px + var(--bt-sab));display:flex;gap:14px}
.bt-steer .bt-btn{width:84px;height:84px;border-radius:50%;background:rgba(30,40,60,.55)}
.bt-steer .bt-btn.on{background:rgba(255,210,60,.8)}
.bt-steer .bt-ic{width:40px;height:40px}
.bt-pedal.gas{background:rgba(70,200,120,.75)}.bt-pedal.brake{background:rgba(232,74,74,.7);height:84px}
.bt-carbtns{position:absolute;right:calc(14px + env(safe-area-inset-right));bottom:calc(136px + var(--bt-sab));display:flex;flex-direction:row-reverse;align-items:center;gap:10px}
.bt-turbo{position:relative}.bt-turbo svg.ring{position:absolute;inset:-4px;width:calc(100% + 8px);height:calc(100% + 8px);transform:rotate(-90deg)}
.bt-speed{position:absolute;left:calc(22px + env(safe-area-inset-left));bottom:calc(112px + var(--bt-sab));font-weight:800;font-size:30px;text-shadow:0 2px 8px rgba(0,0,0,.5);pointer-events:none;text-align:center;line-height:1}
.bt-speed small{display:block;font-size:12px;opacity:.85;font-weight:700;letter-spacing:.1em}
.bt-np{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(64px + var(--bt-sab));background:rgba(20,26,48,.6);backdrop-filter:blur(8px);padding:6px 14px;border-radius:999px;font-size:13px;white-space:nowrap;max-width:70vw;overflow:hidden;text-overflow:ellipsis;pointer-events:none}
.bt-np:empty{display:none}
.bt-toasts{position:absolute;top:calc(64px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);display:flex;flex-direction:column;gap:6px;align-items:center;pointer-events:none;width:min(90vw,460px)}
.bt-portrait .bt-toasts{top:calc(160px + env(safe-area-inset-top))}
.bt-toast{background:rgba(20,26,48,.82);padding:9px 16px;border-radius:14px;font-size:14px;font-weight:600;text-align:center;animation:bttoast .25s ease-out;box-shadow:0 4px 14px rgba(0,0,0,.3)}
.bt-toast.big{background:linear-gradient(135deg,#ff6fae,#ffb347);font-size:17px;font-weight:800}
@keyframes bttoast{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:none}}
.bt-pop{position:absolute;left:50%;top:34%;transform:translate(-50%,-50%);font-size:40px;font-weight:900;color:#ffd23c;text-shadow:0 3px 0 #b8202a,0 6px 18px rgba(0,0,0,.4);pointer-events:none;white-space:nowrap;animation:btpop 1.2s ease-out forwards}
@keyframes btpop{0%{opacity:0;transform:translate(-50%,-30%) scale(.6)}15%{opacity:1;transform:translate(-50%,-50%) scale(1.1)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-80%) scale(1)}}
.bt-stick{position:absolute;width:128px;height:128px;border-radius:50%;background:rgba(255,255,255,.14);box-shadow:inset 0 0 0 2px rgba(255,255,255,.35);display:none;pointer-events:none;z-index:2}
.bt-knob{position:absolute;left:36px;top:36px;width:56px;height:56px;border-radius:50%;background:rgba(255,255,255,.75);box-shadow:0 3px 10px rgba(0,0,0,.25)}
.bt-drive .bt-np{bottom:auto;top:calc(214px + env(safe-area-inset-top))}
.bt-drive .bt-hint{bottom:calc(196px + var(--bt-sab))}
.bt-building .bt-act,.bt-building .bt-actlabel,.bt-building .bt-hint,.bt-building .bt-np,.bt-building .bt-obj,.bt-building .bt-carhud{display:none!important}
.bt-buildpad{position:absolute;inset:0;display:none;touch-action:none;z-index:4;pointer-events:auto}
.bt-building .bt-top,.bt-building .bt-mini,.bt-building .bt-count,.bt-building .bt-toasts{z-index:6}
.bt-building .bt-buildpad{display:block}
.bt-buildbar{position:absolute;left:0;right:0;bottom:0;display:none;z-index:20;pointer-events:auto;background:linear-gradient(160deg,rgba(255,255,255,.96),rgba(246,240,255,.96));color:#1e2230;border-radius:22px 22px 0 0;box-shadow:0 -8px 30px rgba(0,0,0,.3);padding:10px 10px calc(10px + var(--bt-sab));gap:8px;flex-direction:column}
.bt-building .bt-buildbar{display:flex}
.bt-buildbar .row{display:flex;gap:8px;overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none;padding:2px}
.bt-buildbar .row::-webkit-scrollbar{display:none}
.bt-buildbar .bt-chip{flex:0 0 auto;min-height:46px;padding:10px 13px;font-size:14px}
.bt-buildbar .bt-chip.tool{background:#1e2230;color:#fff}
.bt-buildbar .bt-chip.tool.sel{background:#6a4ad8}
.bt-buildbar .bt-chip.done{background:#2fb88a;color:#fff;margin-left:auto}
.bt-buildbar .bt-sw{flex:0 0 auto;width:40px;height:40px}
.bt-buildbar .bt-sw.sel{box-shadow:0 0 0 3px #6a4ad8}
.bt-buildbar .cnt{font-size:12px;opacity:.65;align-self:center;white-space:nowrap}
.bt-root.bt-raise{--bt-sab:calc(env(safe-area-inset-bottom) + 64px)}
.bt-root:not(.bt-portrait) .bt-buildbar{left:auto;width:min(52vw,520px);border-radius:22px 0 0 0}
.bt-hint{position:absolute;left:calc(24px + env(safe-area-inset-left));bottom:calc(40px + var(--bt-sab));font-size:13px;font-weight:700;opacity:.9;pointer-events:none;text-shadow:0 2px 6px rgba(0,0,0,.6);max-width:40vw}
.bt-panel{position:absolute;inset:0;display:none;align-items:center;justify-content:center;background:rgba(8,12,28,.55);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);z-index:35;padding:calc(12px + env(safe-area-inset-top)) calc(12px + env(safe-area-inset-right)) calc(12px + var(--bt-sab)) calc(12px + env(safe-area-inset-left))}
.bt-panel.on{display:flex}
.bt-panel.clear{background:transparent;backdrop-filter:none;-webkit-backdrop-filter:none;pointer-events:none}
.bt-panel.clear .bt-card,.bt-panel.clear .bt-sheet{pointer-events:auto}
.bt-card{background:linear-gradient(160deg,rgba(255,255,255,.97),rgba(246,240,255,.97));color:#1e2230;border-radius:26px;box-shadow:0 20px 60px rgba(0,0,0,.4);width:min(560px,100%);max-height:100%;display:flex;flex-direction:column;overflow:hidden}
.bt-card h2{margin:0;font-size:22px;font-weight:900;letter-spacing:.01em}
.bt-card h3{margin:14px 0 8px;font-size:15px;font-weight:800;color:#6a4ad8;text-transform:uppercase;letter-spacing:.06em}
.bt-head{display:flex;align-items:center;gap:10px;padding:16px 16px 10px 20px}
.bt-head h2{flex:1}
.bt-body{padding:4px 20px 20px;overflow-y:auto;-webkit-overflow-scrolling:touch;touch-action:pan-y;font-size:16px;line-height:1.45}
.bt-x{background:#efe8ff;color:#4a3a8a;box-shadow:none;min-width:48px;min-height:48px}
.bt-row{display:flex;flex-wrap:wrap;gap:8px}
.bt-chip{appearance:none;border:0;font:inherit;cursor:pointer;background:#efe8ff;color:#2a2050;border-radius:14px;padding:12px 14px;min-height:48px;font-weight:700;font-size:15px;touch-action:manipulation}
.bt-chip.sel{background:#6a4ad8;color:#fff;box-shadow:0 0 0 3px #ffd23c}
.bt-chip:active{transform:scale(.96)}
.bt-sw{width:48px;height:48px;border-radius:50%;border:0;cursor:pointer;box-shadow:inset 0 0 0 2px rgba(0,0,0,.12);touch-action:manipulation}
.bt-sw.sel{box-shadow:0 0 0 3px #fff,0 0 0 6px #6a4ad8}
.bt-go{appearance:none;border:0;font:inherit;cursor:pointer;background:linear-gradient(135deg,#ff6fae,#ff9a3d);color:#fff;font-weight:900;font-size:18px;border-radius:18px;padding:16px 22px;min-height:56px;box-shadow:0 6px 18px rgba(255,111,174,.4);touch-action:manipulation}
.bt-go.alt{background:#efe8ff;color:#4a3a8a;box-shadow:none}
.bt-go:active{transform:scale(.97)}
.bt-real{background:#e4f3ff;border-left:5px solid #2f8ad8;border-radius:12px;padding:10px 12px;margin-top:12px;font-size:14px}
.bt-real b,.bt-story b{display:block;font-size:12px;letter-spacing:.08em;text-transform:uppercase;margin-bottom:2px}
.bt-story{background:#ffe8f3;border-left:5px solid #ff6fae;border-radius:12px;padding:10px 12px;margin-top:10px;font-size:14px}
.bt-title{position:absolute;inset:0;display:none;flex-direction:column;align-items:center;justify-content:space-between;padding:calc(30px + env(safe-area-inset-top)) 20px calc(26px + var(--bt-sab));z-index:30;background:linear-gradient(180deg,rgba(10,16,40,.35),rgba(10,16,40,0) 40%,rgba(10,16,40,.55))}
.bt-title.on{display:flex}
.bt-presents{font-size:13px;letter-spacing:.32em;font-weight:800;opacity:.92;text-align:center}
.bt-logo{font-size:min(17vw,104px);font-weight:900;letter-spacing:.02em;line-height:.9;text-align:center;background:linear-gradient(180deg,#fff6c8,#ffc21a 45%,#ff7a3d);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 6px 0 #b8402a) drop-shadow(0 12px 24px rgba(0,0,0,.4));margin-top:8px}
.bt-sub{font-weight:800;letter-spacing:.18em;font-size:12px;opacity:.95;margin-top:10px;text-align:center}
.bt-credit{font-size:14px;font-weight:700;opacity:.95;text-align:center;margin-top:6px}
.bt-tbtns{display:flex;flex-direction:column;gap:12px;width:min(340px,86vw)}
.bt-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
.bt-cc{appearance:none;border:0;font:inherit;text-align:left;cursor:pointer;background:#f4efff;border-radius:16px;padding:10px 12px;min-height:64px;color:#1e2230;touch-action:manipulation}
.bt-cc b{display:block;font-size:15px}.bt-cc span{font-size:12px;color:#6a5a8a;font-weight:700}
.bt-cc.sel{background:#6a4ad8;color:#fff}.bt-cc.sel span{color:#e8deff}
.bt-sheet{position:absolute;left:0;right:0;bottom:0;display:none;z-index:25;max-height:56%;background:linear-gradient(160deg,rgba(255,255,255,.97),rgba(246,240,255,.97));color:#1e2230;border-radius:26px 26px 0 0;box-shadow:0 -10px 40px rgba(0,0,0,.35);flex-direction:column;padding-bottom:var(--bt-sab)}
.bt-sheet.on{display:flex}
.bt-root:not(.bt-portrait) .bt-sheet{left:auto;top:0;width:min(46vw,470px);max-height:none;border-radius:26px 0 0 26px}
.bt-dialog .bt-card{align-self:flex-end;margin-bottom:6px}
.bt-hearts{color:#ff4a8a;font-size:15px;letter-spacing:1px}
.bt-opt{appearance:none;border:0;font:inherit;cursor:pointer;display:block;width:100%;text-align:left;background:#efe8ff;color:#2a2050;border-radius:14px;padding:13px 16px;margin-top:8px;font-weight:700;font-size:15px;min-height:50px;touch-action:manipulation}
.bt-opt.hot{background:#ffd23c}
.bt-cipher{font-family:"Courier New",monospace;font-size:22px;font-weight:900;letter-spacing:.12em;text-align:center;padding:12px;background:#f8f0dc;border-radius:12px;color:#5a3a22;word-break:break-word}
.bt-dec{font-family:"Courier New",monospace;font-size:20px;font-weight:900;letter-spacing:.1em;text-align:center;padding:12px;border-radius:12px;background:#1e2230;color:#9bff3d;margin-top:10px;word-break:break-word}
.bt-shift{display:flex;align-items:center;justify-content:center;gap:16px;margin-top:12px;font-size:22px;font-weight:900}
.bt-alb{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:10px}
.bt-albb{appearance:none;border:0;padding:0;background:none;cursor:pointer;border-radius:14px;overflow:hidden;box-shadow:0 4px 12px rgba(0,0,0,.2);touch-action:manipulation;aspect-ratio:1}
.bt-albb canvas{width:100%;height:100%;display:block}
.bt-albb.sel{box-shadow:0 0 0 4px #ffd23c}
.bt-np2{display:flex;gap:12px;align-items:center;background:#1e2230;color:#fff;border-radius:18px;padding:10px;margin:8px 0}
.bt-np2 canvas{width:64px;height:64px;border-radius:10px}
.bt-np2 .t{flex:1;min-width:0}.bt-np2 .t b{display:block;font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.bt-np2 .t span{font-size:13px;opacity:.8}
.bt-np2 .bt-btn{min-width:46px;min-height:46px;background:rgba(255,255,255,.15)}
.bt-range{width:100%;height:44px;accent-color:#6a4ad8}
.bt-mapc{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
.bt-mapui{position:absolute;top:calc(10px + env(safe-area-inset-top));left:10px;right:10px;display:flex;justify-content:space-between;align-items:flex-start;pointer-events:none}
.bt-mapui>*{pointer-events:auto}
.bt-maplegend{background:rgba(255,255,255,.92);color:#1e2230;border-radius:16px;padding:10px 14px;font-size:13px;font-weight:700;max-width:60vw}
.bt-fade{position:absolute;inset:0;background:#0b1230;opacity:0;pointer-events:none;transition:opacity .3s;z-index:40}
.bt-fade.on{opacity:1;pointer-events:auto}
.bt-fps{position:absolute;left:50%;top:2px;transform:translateX(-50%);font-size:11px;opacity:.7;pointer-events:none}
.bt-tip{position:absolute;left:50%;bottom:calc(140px + var(--bt-sab));transform:translateX(-50%);background:rgba(20,26,48,.75);padding:8px 14px;border-radius:999px;font-size:13px;font-weight:700;display:none}
.bt-big-text .bt-body,.bt-big-text .bt-opt,.bt-big-text .bt-chip{font-size:19px}.bt-big-text .bt-obj,.bt-big-text .bt-toast{font-size:17px}
.bt-load{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 40%,#2a3a8a,#0b1230);z-index:50;gap:14px;font-weight:800}
.bt-bar{width:220px;height:10px;border-radius:5px;background:rgba(255,255,255,.2);overflow:hidden}.bt-bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#ffd23c,#ff6fae);transition:width .2s}
`;

/* one reliable tap handler: pointerdown + pointerup on the same element, small movement only */
/* Ghost-click guard: a touch tap fires pointerup, and the browser then sends a click to
   whatever is under the finger. If the tap closed a panel, that click would land on the
   screen behind it. So for a moment after any handled tap, stray clicks are swallowed. */
BT._lastTap = { ts: -1e9, el: null };
if (!BT._ghostGuard) {
  BT._ghostGuard = true;
  // event timestamps are compared (not "now"), so this still works when a slow frame delays the click
  document.addEventListener('click', (e) => {
    const L = BT._lastTap; if (!L.el) return;
    const fromTap = e.timeStamp - L.ts < 800 && e.timeStamp >= L.ts - 50;
    if (fromTap && !(e.target.closest && e.target.closest('a[data-ext]'))) { e.stopPropagation(); e.preventDefault(); }
  }, true);
}
BT.tap = function (el, fn) {
  let down = null;
  el.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, id: e.pointerId }; e.stopPropagation(); });
  el.addEventListener('pointerup', (e) => { if (!down || down.id !== e.pointerId) return; const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y); down = null; e.stopPropagation(); if (moved > 12) return; BT._lastTap = { ts: e.timeStamp, el }; fn(e); });
  el.addEventListener('pointercancel', () => { down = null; });
  // keyboard and assistive tech send a click with no pointerup before it
  el.addEventListener('click', (e) => { e.stopPropagation(); fn(e); });
};
/* hold buttons (jump, sprint, pedals) */
BT.hold = function (el, onDown, onUp) {
  const ids = new Set();
  el.addEventListener('pointerdown', (e) => { ids.add(e.pointerId); try { el.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ } el.classList.add('on'); onDown(); e.preventDefault(); e.stopPropagation(); });
  const up = (e) => { if (!ids.has(e.pointerId)) return; ids.delete(e.pointerId); if (!ids.size) { el.classList.remove('on'); onUp && onUp(); } e.stopPropagation(); };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('lostpointercapture', up);
  el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { onDown(); setTimeout(() => onUp && onUp(), 150); } });
};

BT.UI = function (app) {
  const U = this, root = app.stage.wrap, hud = app.stage.hud;
  U.app = app; U.panels = {}; U.openName = null;
  const h = (html) => { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstChild; };
  U.h = h;
  if (!document.getElementById('bt-css')) { const st = document.createElement('style'); st.id = 'bt-css'; st.textContent = BT.CSS; document.head.appendChild(st); }

  /* ---------- HUD ---------- */
  U.mini = h('<div class="bt-mini" role="button" aria-label="Open the map"><canvas width="236" height="236"></canvas></div>');
  U.count = h('<div class="bt-count" aria-live="polite">' + ic('honey') + '<span>0</span></div>');
  U.obj = h('<div class="bt-obj" aria-live="polite" style="display:none"></div>');
  U.top = h('<div class="bt-top"></div>');
  U.bRadio = h('<button class="bt-btn" aria-label="The Honeydew radio">' + ic('radio') + '</button>');
  U.bMap = h('<button class="bt-btn" aria-label="Map">' + ic('map') + '</button>');
  U.bPause = h('<button class="bt-btn" aria-label="Pause">' + ic('pause') + '</button>');
  U.bCam = h('<button class="bt-btn" aria-label="Camera">' + ic('camera') + '</button>');
  U.top.append(U.bCam, U.bRadio, U.bMap, U.bPause);
  U.act = h('<div class="bt-act"></div>');
  U.bSprint = h('<button class="bt-btn bt-mid" aria-label="Sprint">' + ic('run') + '</button>');
  U.bJump = h('<button class="bt-btn bt-mid" aria-label="Jump">' + ic('jump') + '</button>');
  U.bAction = h('<button class="bt-btn bt-big" aria-label="Action">' + ic('car') + '</button>');
  U.act.append(h('<span></span>'), U.bJump, U.bSprint, U.bAction);
  U.actLabel = h('<div class="bt-actlabel"></div>');
  U.carhud = h('<div class="bt-carhud"></div>');
  U.pedals = h('<div class="bt-pedals"></div>');
  U.bBrake = h('<button class="bt-btn bt-pedal brake" aria-label="Brake and reverse">' + ic('brake') + '</button>');
  U.bGas = h('<button class="bt-btn bt-pedal gas" aria-label="Gas">' + ic('gas') + '</button>');
  U.pedals.append(U.bBrake, U.bGas);
  U.steerPad = h('<div class="bt-steer"></div>');
  U.bLeft = h('<button class="bt-btn" aria-label="Steer left">' + ic('sl') + '</button>');
  U.bRight = h('<button class="bt-btn" aria-label="Steer right">' + ic('sr') + '</button>');
  U.steerPad.append(U.bLeft, U.bRight);
  U.carbtns = h('<div class="bt-carbtns"></div>');
  U.bTurbo = h('<button class="bt-btn bt-mid bt-turbo" aria-label="Turbo">' + ic('turbo') + '<svg class="ring" viewBox="0 0 36 36"><circle cx="18" cy="18" r="16" fill="none" stroke="#ffd23c" stroke-width="3" stroke-dasharray="100.5" stroke-dashoffset="0"/></svg></button>');
  U.bHorn = h('<button class="bt-btn" aria-label="Horn">' + ic('horn') + '</button>');
  U.bExit = h('<button class="bt-btn" aria-label="Get out">' + ic('exit') + '</button>');
  U.carbtns.append(U.bTurbo, U.bHorn, U.bExit);
  U.speed = h('<div class="bt-speed">0<small>MPH</small></div>');
  U.np = h('<div class="bt-np"></div>');
  U.carhud.append(U.pedals, U.steerPad, U.carbtns, U.speed);
  U.toasts = h('<div class="bt-toasts" aria-live="polite"></div>');
  U.hint = h('<div class="bt-hint"></div>');
  U.fps = h('<div class="bt-fps"></div>');
  U.tip = h('<div class="bt-tip">Turn your phone sideways for a bigger view</div>');
  hud.append(U.mini, U.count, U.obj, U.top, U.act, U.actLabel, U.carhud, U.np, U.toasts, U.hint, U.fps, U.tip);
  /* ---------- build mode: a tap pad over the view and a bar of pieces ---------- */
  U.buildpad = h('<div class="bt-buildpad" aria-label="Your Lot: tap to place, drag to look around"></div>');
  U.buildbar = h('<div class="bt-buildbar" role="toolbar" aria-label="Build tools"></div>');
  hud.append(U.buildpad, U.buildbar);
  U.bcat = 'build';
  U.renderBuild = function () {
    const G = app.game, b = G && G.building; if (!b) return;
    const items = BT.HOME_ITEMS.filter((i) => i.cat === U.bcat), def = b.sel && BT.homeItem(b.sel);
    const showSw = b.tool === 'paint' || (def && def.paint);
    U.buildbar.innerHTML =
      '<div class="row">' + [['build', 'Build'], ['furn', 'Furniture'], ['garden', 'Garden']].map(([k, n]) => '<button class="bt-chip' + (U.bcat === k ? ' sel' : '') + '" data-bc="' + k + '">' + n + '</button>').join('') + '<span class="cnt">' + G.home.items.length + ' / ' + BT.HOME_MAX + '</span><button class="bt-chip done" data-bt="done">Done</button></div>' +
      '<div class="row">' + items.map((i) => '<button class="bt-chip' + (b.sel === i.t && b.tool === 'place' ? ' sel' : '') + '" data-bi="' + i.t + '">' + i.name + '</button>').join('') + '</div>' +
      (showSw ? '<div class="row">' + BT.HOME_COLORS.map((c) => '<button class="bt-sw' + (b.c === c ? ' sel' : '') + '" style="background:' + c + '" data-bcol="' + c + '" aria-label="Colour ' + c + '"></button>').join('') + '</div>' : '') +
      '<div class="row"><button class="bt-chip tool" data-bt="turn">Turn</button><button class="bt-chip tool' + (b.tool === 'paint' ? ' sel' : '') + '" data-bt="paint">Paint</button><button class="bt-chip tool' + (b.tool === 'remove' ? ' sel' : '') + '" data-bt="remove">Remove</button><button class="bt-chip tool" data-bt="undo"' + (b.undo.length ? '' : ' disabled style="opacity:.45"') + '>Undo</button><button class="bt-chip tool" data-bt="zin" aria-label="Zoom in">+</button><button class="bt-chip tool" data-bt="zout" aria-label="Zoom out">−</button></div>';
    U.buildbar.querySelectorAll('[data-bc]').forEach((e) => BT.tap(e, () => { U.bcat = e.dataset.bc; U.renderBuild(); }));
    U.buildbar.querySelectorAll('[data-bi]').forEach((e) => BT.tap(e, () => { G.selectBuild(e.dataset.bi); app.audio.sfx('ui'); U.renderBuild(); }));
    U.buildbar.querySelectorAll('[data-bcol]').forEach((e) => BT.tap(e, () => { b.c = e.dataset.bcol; if (b.sel) G.setGhost(b.sel); U.renderBuild(); }));
    U.buildbar.querySelectorAll('[data-bt]').forEach((e) => BT.tap(e, () => {
      const t = e.dataset.bt;
      if (t === 'turn') { b.r = (b.r + 1) % 4; if (b.ghost) b.ghost.rotation.y = -b.r * Math.PI / 2; app.audio.sfx('click'); }
      else if (t === 'paint') { b.tool = b.tool === 'paint' ? 'place' : 'paint'; if (b.tool === 'paint') { b.sel = null; G.setGhost(null); if (!b.c) b.c = BT.HOME_COLORS[1]; BT.bus.emit('toast', { text: 'Pick a colour, then tap a wall, floor or piece of furniture.', key: 'painttip' }); } }
      else if (t === 'remove') { b.tool = b.tool === 'remove' ? 'place' : 'remove'; if (b.tool === 'remove') { b.sel = null; G.setGhost(null); } }
      else if (t === 'undo') G.buildUndo();
      else if (t === 'zin') b.dist = clamp(b.dist - 5, 8, 60);
      else if (t === 'zout') b.dist = clamp(b.dist + 5, 8, 60);
      else if (t === 'done') { G.stopBuild(); return; }
      U.renderBuild();
    }));
  };
  // the pad: a tap places or picks; a drag turns the view; two fingers zoom
  {
    const pad = U.buildpad, pts = new Map(); let down = null, pinch0 = 0, dist0 = 0;
    const ray = new THREE.Raycaster(), v2 = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hitP = new THREE.Vector3();
    const toWorld = (cx, cy) => { const G = app.game, E = app.engine, r = E.stage.canvas.getBoundingClientRect(); v2.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1); ray.setFromCamera(v2, E.camera); plane.constant = -G.W.homeLot.y; return ray.ray.intersectPlane(plane, hitP) ? hitP : null; };
    pad.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); try { pad.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ } pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pts.size === 1) down = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, moved: false, id: e.pointerId }; else { down = null; const a = [...pts.values()]; pinch0 = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y); dist0 = app.game.building ? app.game.building.dist : 30; } });
    pad.addEventListener('pointermove', (e) => {
      const G = app.game, b = G && G.building; if (!b) return;
      if (pts.has(e.pointerId)) pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 2) { const a = [...pts.values()]; const d = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y); if (pinch0 > 10) b.dist = clamp(dist0 * pinch0 / d, 8, 60); return; }
      if (down && e.pointerId === down.id) { const dx = e.clientX - down.lx, dy = e.clientY - down.ly; if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 12) down.moved = true; if (down.moved) { b.yaw -= dx * 0.006; b.pitch = clamp(b.pitch + dy * 0.004, 0.45, 1.35); } down.lx = e.clientX; down.ly = e.clientY; return; }
      if (e.pointerType === 'mouse' && b.sel) { const p = toWorld(e.clientX, e.clientY); if (p) G.moveGhost(p.x, p.z); }
    });
    const up = (e) => {
      const G = app.game, b = G && G.building; const wasTap = down && e.pointerId === down.id && !down.moved; pts.delete(e.pointerId); if (down && e.pointerId === down.id) down = null; if (!b || !wasTap) return;
      const p = toWorld(e.clientX, e.clientY); if (!p) return; G.buildTap(p.x, p.z, ray); U.renderBuild();
    };
    pad.addEventListener('pointerup', up); pad.addEventListener('pointercancel', (e) => { pts.delete(e.pointerId); down = null; });
  }
  BT.bus.on('build', (e) => { root.classList.toggle('bt-building', !!e.on); if (e.on) { U.bcat = 'build'; U.renderBuild(); } else U.buildbar.innerHTML = ''; });
  U.fadeEl = h('<div class="bt-fade"></div>'); root.appendChild(U.fadeEl);

  const I = app.input;
  BT.hold(U.bJump, () => I.press('jump'));
  BT.hold(U.bSprint, () => I.hold('sprint', true), () => I.hold('sprint', false));
  BT.tap(U.bAction, () => I.press('action'));
  BT.hold(U.bGas, () => I.hold('gas', true), () => I.hold('gas', false));
  BT.hold(U.bBrake, () => I.hold('brake', true), () => I.hold('brake', false));
  BT.hold(U.bLeft, () => I.hold('steerL', true), () => I.hold('steerL', false));
  BT.hold(U.bRight, () => I.hold('steerR', true), () => I.hold('steerR', false));
  BT.tap(U.bTurbo, () => I.press('boost'));
  BT.tap(U.bHorn, () => I.press('horn'));
  BT.tap(U.bExit, () => I.press('exit'));
  BT.tap(U.bPause, () => U.toggle('pause'));
  BT.tap(U.bMap, () => U.toggle('map'));
  BT.tap(U.bCam, () => { if (U.openName === 'camera') U.close(); else if (app.game && !app.game.player.car) app.game.openCamera(); });
  BT.tap(U.mini, () => U.toggle('map'));
  BT.tap(U.bRadio, () => U.toggle('radio'));

  U.toast = function (o) {
    if (o.key) { if (U._tk && U._tk[o.key] && performance.now() - U._tk[o.key] < 4000) return; (U._tk = U._tk || {})[o.key] = performance.now(); }
    const t = h('<div class="bt-toast' + (o.big ? ' big' : '') + '"></div>'); t.textContent = o.text;
    U.toasts.appendChild(t); while (U.toasts.children.length > 3) U.toasts.firstChild.remove();
    setTimeout(() => t.remove(), o.big ? 3200 : 2600);
  };
  BT.bus.on('toast', (o) => { if (o.quiet && U.openName) return; U.toast(o); });
  BT.bus.on('objective', (o) => { U.obj.style.display = o ? 'block' : 'none'; U.obj.textContent = o || ''; });
  BT.bus.on('prompt', (p) => {
    const g = app.game; const inCar = g && g.player.car;
    U.actLabel.textContent = p.label && !inCar ? p.label : p.label && inCar && p.label !== 'Get out' ? p.label : '';
    U.bAction.innerHTML = ic(p.icon || (inCar ? 'exit' : 'jump'));
    U.bAction.style.visibility = p.label ? 'visible' : 'hidden';
    U.bAction.style.display = inCar && (!p.label || p.label === 'Get out') ? 'none' : ''; // the car already has its own Get out button
    U.bAction.setAttribute('aria-label', p.label || 'Action');
  });
  BT.bus.on('mode', (m) => { const car = m === 'car'; U.carhud.classList.toggle('on', car); root.classList.toggle('bt-drive', car); U.act.style.display = car ? 'none' : ''; U.updateHint(); if (car) { U.carbtns.appendChild(U.bAction); U.bAction.classList.remove('bt-big'); U.bAction.classList.add('bt-mid'); } else { U.act.appendChild(U.bAction); U.bAction.classList.add('bt-big'); U.bAction.classList.remove('bt-mid'); } });
  BT.bus.on('hud', () => U.updateCount());
  BT.bus.on('stuntpop', (p) => { const t = h('<div class="bt-pop"></div>'); t.textContent = '+' + p.pts + (p.spins ? ' SPIN x' + p.spins + '!' : ' AIR!'); hud.appendChild(t); setTimeout(() => t.remove(), 1300); });
  BT.bus.on('radio', (r) => { U.np.textContent = r ? '\u266A The Honeydew: ' + r.title + ' by ' + r.artist : ''; if (U.openName === 'radio') U.renderRadio(); });
  BT.bus.on('fps', (f) => { U.fps.textContent = app.save.settings.showFps ? Math.round(f) + ' fps, ' + app.engine.qTier : ''; });
  BT.bus.on('resize', () => { U.tip.style.display = app.engine.w < app.engine.h && !app.save.tutorial.rotateTip && app.game && !U.title.classList.contains('on') ? 'block' : 'none'; clearTimeout(U._tipT); U._tipT = setTimeout(() => { U.tip.style.display = 'none'; }, 6000); if (U.openName === 'map') U.drawMap(); });
  U.updateHint = function () { const g = app.game; if (!g) return; const car = g.player.car; U.hint.textContent = app.input.lastKind === 'keyboard' ? (car ? 'WASD drive, Space turbo, Q get out' : 'WASD move, drag to look, Space jump, E action') : (app.save.settings.controls || 'finger') === 'finger' ? (car ? (app.save.tutorial.drove ? '' : 'Hold your finger where you want to drive. Lift it to stop.') : app.save.tutorial.moved ? '' : 'Tap where to walk, or hold your finger down to lead the way. Two fingers turn the camera.') : car ? (app.save.tutorial.drove ? '' : 'Arrows steer. Green pedal goes, red pedal stops.') : app.save.tutorial.moved ? '' : 'Drag on the left to walk, on the right to look around'; };
  U.updateCount = function () { const g = app.game; if (!g) return; U.count.querySelector('span').textContent = Object.keys(app.save.honeycombs).length + ' / ' + g.honey.length; };

  /* ---------- panels ---------- */
  U.panel = function (name, cls) { const p = h('<div class="bt-panel ' + (cls || '') + '" role="dialog" aria-modal="true"></div>'); root.appendChild(p); U.panels[name] = p; return p; };
  U.open = function (name, arg) {
    if (U.openName && U.openName !== name) U.close(true);
    U.openName = name; const p = U.panels[name] || U.build(name);
    p.classList.add('on'); U.render(name, arg);
    const pausing = ['pause', 'map', 'settings', 'chars', 'creator', 'help', 'cipher', 'confirm', 'gears', 'journal', 'cafe', 'adopt', 'album', 'bench', 'fair'].includes(name);
    if (pausing) app.engine.setPaused(true, 'menu');
    app.audio.sfx('ui');
  };
  U.close = function (silent) {
    if (!U.openName) return; const p = U.panels[U.openName]; if (p) p.classList.remove('on');
    const was = U.openName; U.openName = null;
    if (was === 'chars' || was === 'creator' || was === 'wardrobe') app.hideStudio();
    if (!U.title.classList.contains('on')) app.engine.setPaused(false);
    if (!silent) app.audio.sfx('ui');
  };
  U.toggle = function (name) { if (U.openName === name) U.close(); else U.open(name); };
  U.blocking = function () { return !!U.openName && U.openName !== 'radio' && U.openName !== 'camera' || U.title.classList.contains('on'); };
  U.fade = function (fn) { U.fadeEl.classList.add('on'); setTimeout(() => { try { fn(); } catch (e) { BT.logError('fade', e); } setTimeout(() => U.fadeEl.classList.remove('on'), 120); }, 320); };
  U.build = function (name) {
    const p = U.panel(name, name === 'dialog' ? 'bt-dialog' : name === 'radio' || name === 'camera' ? 'clear' : '');
    return p;
  };
  const card = (title, body, opts) => '<div class="bt-card" style="' + ((opts && opts.style) || '') + '"><div class="bt-head">' + (opts && opts.back ? '<button class="bt-btn bt-x" data-a="back" aria-label="Back">' + ic('back') + '</button>' : '') + '<h2>' + title + '</h2>' + (opts && opts.noClose ? '' : '<button class="bt-btn bt-x" data-a="close" aria-label="Close">' + ic('close') + '</button>') + '</div><div class="bt-body">' + body + '</div></div>';
  U.wire = function (p, handlers) { p.querySelectorAll('[data-a]').forEach((el) => BT.tap(el, () => { const a = el.getAttribute('data-a'); if (a === 'close') U.close(); else if (handlers && handlers[a]) handlers[a](el); else if (a === 'back') U.open(U.backTo || 'pause'); })); };

  U.render = function (name, arg) {
    const p = U.panels[name]; const g = app.game, s = app.save;
    if (name === 'pause') {
      p.innerHTML = card('Paused', '<div class="bt-tbtns" style="width:100%">' +
        '<button class="bt-go" data-a="resume">Keep playing</button>' +
        '<button class="bt-go alt" data-a="chars">' + 'Characters and wardrobe</button>' +
        '<button class="bt-go alt" data-a="map">Map</button>' +
        '<button class="bt-go alt" data-a="journal">The Liberty Letters</button>' +
        '<button class="bt-go alt" data-a="radio">The Honeydew radio</button>' +
        '<button class="bt-go alt" data-a="settings">Settings</button>' +
        '<button class="bt-go alt" data-a="help">How to play</button>' +
        '<button class="bt-go alt" data-a="home">Back to the boardwalk</button>' +
        (app.onExit ? '<button class="bt-go alt" data-a="quit">Save and exit to the arcade</button>' : '') +
        '</div><p style="font-size:13px;color:#6a5a8a;margin-top:14px">Saved automatically. ' + U.progressLine() + '</p>');
      U.wire(p, { resume: () => U.close(), chars: () => { U.backTo = 'pause'; U.open('chars'); }, map: () => U.open('map'), radio: () => U.open('radio'), settings: () => { U.backTo = 'pause'; U.open('settings'); }, help: () => U.open('help'), journal: () => g && g.openJournal(), home: () => { U.close(); app.respawn(); }, quit: () => app.exit() });
    }
    if (name === 'help') {
      p.innerHTML = card('How to play', ((app.save.settings.controls || 'finger') === 'finger' ? '<p><b>Walk:</b> tap the spot you want to go to, or hold your finger on the screen and your character follows it. <b>Look around:</b> drag with two fingers.</p><p><b>Tap a car</b> to walk over and get in. <b>Tap a friend</b> to go and say hi.</p><p><b>Drive:</b> hold your finger where you want the car to go. Lift your finger to stop. The arrow buttons and pedals work too.</p><p>Prefer a joystick? Choose Stick and buttons under Settings, Controls.</p>' : '<p><b>Walk:</b> drag your thumb on the left side of the screen. <b>Look:</b> drag on the right side.</p><p><b>Driving:</b> steer with the arrow buttons on the left (or drag the stick), green pedal to go, red pedal to stop and reverse.</p>') + '<p><b>Jump</b> with the arrow button, <b>run faster</b> by holding the runner button.</p><p>The big yellow button does whatever is nearby: drive a car, talk to a friend, open a door, ride the elevator. The lightning button is turbo.</p><p><b>Collect</b> the golden honeycombs hidden all over Downtown, find secrets, make friends, and tune in to The Honeydew.</p><p>Falling from somewhere high? Your umbrella pops open. Nobody gets hurt in Bonntown.</p><p>Keyboard: WASD or arrows, mouse to look, Space jump, Shift run, E action, M map, R radio, Esc pause. Controllers work too.</p><p style="font-size:12px;color:#6a5a8a">Thank you: the people were built with ara3d from free MakeHuman characters. Their movements come from the CMU Graphics Lab Motion Capture Database (mocap.cs.cmu.edu), created with funding from NSF EIA-0196217.</p>', { back: true });
      U.backTo = 'pause'; U.wire(p);
    }
    if (name === 'settings') U.renderSettings();
    if (name === 'chars') U.renderChars();
    if (name === 'creator' || name === 'wardrobe') U.renderCreator(name);
    if (name === 'map') U.renderMap();
    if (name === 'radio') U.renderRadio();
    if (name === 'dialog') U.renderDialog(arg);
    if (name === 'cipher') U.renderCipher(arg);
    if (name === 'card') U.renderCard(arg);
    if (name === 'motors') U.renderMotors();
    if (name === 'confirm') { p.innerHTML = card(arg.title, '<p>' + esc(arg.text) + '</p><div class="bt-row" style="margin-top:12px"><button class="bt-go" data-a="yes">' + esc(arg.yes) + '</button><button class="bt-go alt" data-a="no">Cancel</button></div>'); U.wire(p, { yes: () => { U.close(); arg.fn(); }, no: () => U.open(arg.back || 'settings') }); }
  };
  U.progressLine = function () { const s = app.save, g = app.game; if (!g) return ''; const hc = Object.keys(s.honeycombs).length, eg = Object.keys(s.eggs).length; return hc + ' of ' + g.honey.length + ' honeycombs, ' + eg + ' secrets found.'; };

  /* ---------- dialog with friends ---------- */
  U.renderDialog = function (d) {
    const p = U.panels.dialog; U.dlg = d;
    const hearts = '\u2665'.repeat(Math.min(10, d.hearts || 0)) + '\u2661'.repeat(10 - Math.min(10, d.hearts || 0));
    p.innerHTML = card(esc(d.name) + ' <span class="bt-hearts" aria-label="' + (d.hearts || 0) + ' of 10 hearts">' + hearts + '</span>', '<p class="bt-dtext">' + esc(d.text) + '</p><div class="bt-opts">' + d.options.map((o, i) => '<button class="bt-opt' + (i === 0 && /smoothie|letter|scored/i.test(o.text) ? ' hot' : '') + '" data-a="o' + i + '">' + esc(o.text) + '</button>').join('') + '<button class="bt-opt" data-a="bye">See you later!</button></div>');
    const hs = {}; d.options.forEach((o, i) => { hs['o' + i] = () => { const r = o.fn(); if (r === null) return; const fr = app.save.friends[d.friendId]; d.hearts = fr ? fr.hearts : d.hearts; d.text = r; d.options = d.options.filter((x) => x !== o); U.renderDialog(d); }; });
    hs.bye = () => U.close();
    U.wire(p, hs);
  };

  /* ---------- cipher wheel ---------- */
  U.renderCipher = function (a) {
    const p = U.panels.cipher; const enc = (t, k) => t.replace(/[A-Z]/g, (c) => String.fromCharCode(((c.charCodeAt(0) - 65 + k + 26) % 26) + 65));
    a.shift = a.shift || 0; a.coded = a.coded || enc(a.plain, a.key);
    const dec = enc(a.coded, -a.shift);
    const solved = a.shift === a.key;
    p.innerHTML = card('Crack the code', '<p>Keeper Wren holds the letter up to the light. "Every letter has been moved along the alphabet. Turn the wheel until the words make sense!"</p><div class="bt-cipher">' + a.coded + '</div><div class="bt-shift"><button class="bt-btn bt-x" data-a="minus" aria-label="Turn back">' + ic('prev') + '</button><span>Shift ' + a.shift + '</span><button class="bt-btn bt-x" data-a="plus" aria-label="Turn forward">' + ic('next') + '</button></div><div class="bt-dec">' + dec + '</div>' + (solved ? '<div style="text-align:center;margin-top:14px"><button class="bt-go" data-a="done">That\'s it! It makes sense!</button></div>' : '<p style="font-size:13px;color:#6a5a8a;text-align:center">Hint: try a small number. Julius Caesar liked this one.</p>'), { noClose: false });
    U.wire(p, { minus: () => { a.shift = (a.shift + 25) % 26; app.audio.sfx('click'); U.renderCipher(a); }, plus: () => { a.shift = (a.shift + 1) % 26; app.audio.sfx('click'); U.renderCipher(a); }, done: () => { U.close(); a.onSolve(); } });
  };

  /* ---------- info cards with clearly marked history and story ---------- */
  U.renderCard = function (a) {
    const p = U.panels.card;
    p.innerHTML = card(esc(a.title), '<p>' + esc(a.text) + '</p>' + (a.real ? '<div class="bt-real"><b>Real history</b>' + esc(BT.cap(a.real.replace(/^Real history:\s*/, ''))) + '</div>' : '') + (a.story ? '<div class="bt-story"><b>Bonntown story (made up)</b>' + esc(BT.cap(a.story.replace(/^Bonntown story \(made up\):\s*/, ''))) + '</div>' : '') + '<div style="margin-top:14px"><button class="bt-go" data-a="ok">' + (a.kind === 'win' ? 'Yay!' : 'Got it') + '</button></div>');
    U.wire(p, { ok: () => U.close() });
  };

  /* ---------- settings ---------- */
  U.renderSettings = function () {
    const p = U.panels.settings, st = app.save.settings;
    const seg = (key, opts) => '<div class="bt-row">' + opts.map(([v, l]) => '<button class="bt-chip' + (st[key] === v ? ' sel' : '') + '" data-a="set" data-k="' + key + '" data-v="' + v + '">' + l + '</button>').join('') + '</div>';
    const tog = (key, l) => '<button class="bt-chip' + (st[key] ? ' sel' : '') + '" data-a="tog" data-k="' + key + '">' + l + (st[key] ? ': on' : ': off') + '</button>';
    p.innerHTML = card('Settings', '<h3>Sound</h3><label>Music <input class="bt-range" type="range" min="0" max="1" step="0.05" value="' + st.music + '" data-r="music"></label><label>Sound effects <input class="bt-range" type="range" min="0" max="1" step="0.05" value="' + st.sfx + '" data-r="sfx"></label>' +
      '<h3>Controls</h3>' + seg('controls', [['finger', 'Finger: tap or hold where to go'], ['stick', 'Stick and buttons']]) +
      '<h3>Button height</h3>' + seg('raiseControls', [['auto', 'Auto'], ['on', 'Raised'], ['off', 'Low']]) + '<p style="font-size:12px;color:#6a5a8a">Raised lifts the bottom buttons above anything the page puts on top of the game. Auto raises them when Bonntown runs inside another page.</p>' +
      '<h3>Graphics</h3>' + seg('quality', [['auto', 'Auto'], ['low', 'Low'], ['medium', 'Medium'], ['high', 'High']]) +
      '<h3>Comfort</h3><div class="bt-row">' + tog('reduceMotion', 'Reduce motion') + tog('bigText', 'Bigger text') + tog('invertY', 'Invert camera') + tog('radioOnFoot', 'Radio on foot') + tog('showFps', 'Show speed meter') + '</div><label>Camera speed <input class="bt-range" type="range" min="0.4" max="2" step="0.1" value="' + st.camSpeed + '" data-r="camSpeed"></label>' +
      '<h3>Challenge</h3>' + seg('difficulty', [['relaxed', 'Relaxed (no timers)'], ['normal', 'Normal']]) +
      '<h3>World</h3>' + seg('timeLock', [['cycle', 'Day and night'], ['day', 'Always day'], ['sunset', 'Sunset'], ['night', 'Night']]) + seg('weather', [['auto', 'Changing weather'], ['clear', 'Sunny'], ['rain', 'Rain']]) +
      '<h3>Save</h3><button class="bt-chip" data-a="reset">Start Bonntown over</button><p style="font-size:12px;color:#6a5a8a">Bonntown keeps its own save, so this never touches any other game in the arcade.</p>', { back: true });
    U.wire(p, {
      set: (el) => { st[el.dataset.k] = el.dataset.v; if (el.dataset.k === 'raiseControls') U.applySettings(); if (el.dataset.k === 'quality') { app.engine.qTier = st.quality === 'auto' ? 'medium' : st.quality; app.engine.applyQuality(); } U.renderSettings(); },
      tog: (el) => { st[el.dataset.k] = !st[el.dataset.k]; U.applySettings(); U.renderSettings(); },
      reset: () => U.open('confirm', { title: 'Start over?', text: 'This clears your Bonntown honeycombs, friends, outfits and secrets. It can\'t be undone.', yes: 'Yes, start over', fn: () => app.resetAll() })
    });
    p.querySelectorAll('[data-r]').forEach((r) => { r.addEventListener('pointerdown', (e) => e.stopPropagation()); r.addEventListener('input', () => { st[r.dataset.r] = parseFloat(r.value); app.audio.setVolumes(); }); });
  };
  U.applySettings = function () { const st = app.save.settings; root.classList.toggle('bt-big-text', !!st.bigText); let framed = false; try { framed = window.self !== window.top; } catch (e) { framed = true; } root.classList.toggle('bt-raise', st.raiseControls === 'on' || ((st.raiseControls || 'auto') === 'auto' && framed)); app.audio.setVolumes(); };

  /* ---------- character select ---------- */
  U.charFilter = 'g';
  U.renderChars = function () {
    const p = U.panels.chars, s = app.save;
    p.classList.add('clear');
    const list = BT.CHARS.filter((c) => c.g === U.charFilter);
    const cur = U.pending || s.char.preset;
    const c = BT.charById(cur), perk = BT.PERKS[c.perk];
    p.innerHTML = '<div class="bt-sheet on" style="position:absolute"><div class="bt-head"><h2>Choose your character</h2><button class="bt-btn bt-x" data-a="close" aria-label="Close">' + ic('close') + '</button></div><div class="bt-body">' +
      '<div class="bt-row" style="margin-bottom:10px"><button class="bt-chip' + (U.charFilter === 'g' ? ' sel' : '') + '" data-a="fg">20 girls</button><button class="bt-chip' + (U.charFilter === 'b' ? ' sel' : '') + '" data-a="fb">20 boys</button></div>' +
      '<div style="background:#fff;border-radius:16px;padding:10px 12px;margin-bottom:10px"><b style="font-size:17px">' + esc(c.name) + '</b><br><span style="color:#6a4ad8;font-weight:800">' + esc(c.role) + '</span><p style="margin:6px 0;font-style:italic">"' + esc(c.line) + '"</p><span style="font-size:14px"><b>' + perk.n + ':</b> ' + perk.d + '</span>' + (BT.lifeOf(c.id) ? (() => { const L = BT.lifeOf(c.id), A = (s.lives || {})[c.id]; return '<p style="margin:6px 0 2px;font-size:13px;line-height:1.35"><b>' + esc(L.pers) + '.</b> ' + esc(L.story) + '</p><span style="font-size:13px;line-height:1.35"><b>Favorite spot:</b> ' + esc(BT.SPOTS[L.spot]) + ' · <b>Best friends:</b> ' + esc(L.friends.map((f) => BT.charById(f).name).join(' and ')) + (A && A.stage >= 2 ? ' · <b>Adventure:</b> done' : '') + '</span>'; })() : '') + '</div>' +
      '<div class="bt-grid">' + list.map((q) => '<button class="bt-cc' + (q.id === cur ? ' sel' : '') + '" data-a="c" data-id="' + q.id + '"><b>' + esc(q.name) + '</b><span>' + esc(q.role.replace('The ', '')) + '</span></button>').join('') + '</div><p style="font-size:13px;color:#6a5a8a;margin-top:12px">Every character can try every job in Bonntown, whoever you pick.</p>' +
      // Play as stays in reach at the bottom of the sheet while you scroll through the characters
      '<div class="bt-row" style="position:sticky;bottom:0;z-index:2;background:#fbf8ff;padding:10px 0 4px;box-shadow:0 -8px 12px -8px rgba(30,34,48,.25)"><button class="bt-go" data-a="pick">Play as ' + esc(BT.shortName(c.name)) + '</button><button class="bt-go alt" data-a="edit">Customize</button></div></div></div>';
    app.showStudio(c.look);
    U.wire(p, { fg: () => { U.charFilter = 'g'; U.renderChars(); }, fb: () => { U.charFilter = 'b'; U.renderChars(); }, c: (el) => { const bd = p.querySelector('.bt-body'), y = bd ? bd.scrollTop : 0; U.pending = el.dataset.id; U.renderChars(); const bd2 = p.querySelector('.bt-body'); if (bd2) bd2.scrollTop = y; app.audio.sfx('click'); }, pick: () => { app.setCharacter(U.pending || s.char.preset, null); U.pending = null; U.close(); if (U.title.classList.contains('on')) app.play(); }, edit: () => { app.setCharacter(U.pending || s.char.preset, null, true); U.pending = null; U.open('creator'); } });
  };

  /* ---------- creator and wardrobe: changes show on the character immediately ---------- */
  U.ctab = 'hair';
  U.renderCreator = function (mode) {
    const p = U.panels[mode]; const g = app.game, s = app.save;
    p.classList.add('clear');
    const look = g.look;
    const owned = s.wardrobe.owned;
    const palette = BT.PALETTE.concat(g.perk === 'style' ? BT.PALETTE_EXTRA : []).concat(owned.includes('crown') ? ['#d4af37'] : []);
    const tabs = mode === 'wardrobe' ? [['top', 'Tops'], ['bottom', 'Bottoms'], ['shoes', 'Shoes'], ['hat', 'Hats'], ['acc', 'Extras'], ['hair', 'Hair']] : [['name', 'Name'], ['skin', 'Skin'], ['hair', 'Hair'], ['eyes', 'Eyes'], ['top', 'Tops'], ['bottom', 'Bottoms'], ['shoes', 'Shoes'], ['hat', 'Hats'], ['acc', 'Extras']];
    // realistic characters keep their own outfit shapes and hairstyle: colours, hats and glasses change
    const isAra = !!(look.model && BT.ARA.ready && !BT.ARA.failed[look.model] && BT.CHARS.some((c) => c.id === look.model));
    const baseLook = isAra ? BT.charById(look.model).look : null;
    if (isAra) { const ei = tabs.findIndex((t) => t[0] === 'eyes'); if (ei >= 0) tabs.splice(ei, 1); }
    if (!tabs.find((t) => t[0] === U.ctab)) U.ctab = tabs[0][0];
    const sw = (key, cols) => '<div class="bt-row" style="margin-top:8px">' + cols.map((c) => '<button class="bt-sw' + (look[key] === c ? ' sel' : '') + '" style="background:' + c + '" data-a="col" data-k="' + key + '" data-v="' + c + '" aria-label="Color"></button>').join('') + '</div>';
    const ch = (key, opts) => '<div class="bt-row">' + opts.map(([v, l]) => { const locked = !!(BT.LOCKS[key] && BT.LOCKS[key][v]) && !owned.includes(v) && look[key] !== v && BT.charById(s.char.preset).look[key] !== v; return '<button class="bt-chip' + (look[key] === v ? ' sel' : '') + '" data-a="opt" data-k="' + key + '" data-v="' + v + '"' + (locked ? ' data-lock="1"' : '') + '>' + l + (locked ? ' (locked)' : '') + '</button>'; }).join('') + '</div>';
    let body = '';
    const t = U.ctab;
    if (t === 'name') body = '<p>What should Bonntown call you?</p><input type="text" maxlength="16" value="' + esc(s.char.name || BT.charById(s.char.preset).name.split(' ')[0]) + '" style="width:100%;font:inherit;font-size:20px;padding:12px;border-radius:14px;border:2px solid #c8b8e8" aria-label="Character name" data-in="name"><p style="font-size:12px;color:#6a5a8a">Names stay on this device only.</p>';
    if (t === 'skin') body = sw('skin', BT.SKIN);
    if (t === 'hair') body = ch('hair', BT.HAIRS) + sw('hairColor', BT.HAIRC);
    const ownRole = isAra ? BT.charById(look.model).role.replace('The ', 'the ') : '';
    if (isAra && t === 'hair') body = '<p>Hairstyle: ' + esc(ownRole) + '\'s own. Pick a hair color.</p>' + sw('hairColor', BT.HAIRC);
    if (t === 'eyes') body = sw('eyes', BT.EYEC);
    if (t === 'top') body = (isAra ? '<p>Outfit: ' + esc(ownRole) + '\'s own. Pick its colors.</p>' : ch('top', BT.TOPS)) + '<h3>Main color</h3>' + sw('topColor', palette) + '<h3>Trim color</h3>' + sw('topColor2', palette);
    if (t === 'bottom') body = (isAra ? '' : ch('bottom', BT.BOTTOMS)) + sw('bottomColor', palette);
    if (t === 'shoes') body = sw('shoes', palette);
    if (t === 'hat') body = ch('hat', BT.HATS) + sw('hatColor', palette);
    if (t === 'acc') body = isAra ? ch('acc', (['none', 'glasses', 'shades'].includes(baseLook.acc) ? [] : [[baseLook.acc, 'Their own extras']]).concat([['none', 'Nothing'], ['glasses', 'Glasses'], ['shades', 'Sunglasses']])) : ch('acc', BT.ACCS) + sw('accColor', palette);
    p.innerHTML = '<div class="bt-sheet on" style="position:absolute"><div class="bt-head"><h2>' + (mode === 'wardrobe' ? 'Boutique wardrobe' : 'Make your character') + '</h2><button class="bt-btn bt-x" data-a="close" aria-label="Done">' + ic('close') + '</button></div><div class="bt-body"><div class="bt-row" style="margin-bottom:10px">' + tabs.map(([k, l]) => '<button class="bt-chip' + (U.ctab === k ? ' sel' : '') + '" data-a="tab" data-v="' + k + '">' + l + '</button>').join('') + '</div>' + body + '<div class="bt-row" style="margin-top:14px"><button class="bt-go" data-a="done">Looks great!</button><button class="bt-go alt" data-a="random">Surprise me</button></div></div></div>';
    app.showStudio(look);
    U.wire(p, {
      tab: (el) => { U.ctab = el.dataset.v; U.renderCreator(mode); },
      col: (el) => { look[el.dataset.k] = el.dataset.v; app.applyLook(); U.renderCreator(mode); },
      opt: (el) => { if (el.dataset.lock) { const how = BT.LOCKS[el.dataset.k] && BT.LOCKS[el.dataset.k][el.dataset.v]; U.toast({ text: how ? 'Unlock it: ' + how + '.' : 'Keep exploring to unlock it.' }); return; } look[el.dataset.k] = el.dataset.v; app.applyLook(); U.renderCreator(mode); },
      done: () => U.close(),
      random: () => { const r = BT.RNG(Date.now() & 0xffff); const nl = BT.randomLook(r); for (const k of mode === 'wardrobe' ? ['top', 'topColor', 'topColor2', 'bottom', 'bottomColor', 'shoes', 'hat', 'hatColor', 'acc', 'accColor'] : Object.keys(nl)) if (!(k === 'acc' && nl[k] === 'cape')) look[k] = nl[k]; app.applyLook(); U.renderCreator(mode); }
    });
    const inp = p.querySelector('[data-in="name"]'); if (inp) { inp.addEventListener('pointerdown', (e) => e.stopPropagation()); inp.addEventListener('input', () => { s.char.name = inp.value.replace(/[^\p{L}\p{N} '\-]/gu, '').slice(0, 16); }); }
  };

  /* ---------- Bonntown Motors ---------- */
  U.renderMotors = function () {
    const p = U.panels.motors, g = app.game, s = app.save;
    const cars = g.cars.filter((c) => c.id.startsWith('motors_'));
    const gold = Object.keys(s.honeycombs).length >= 10;
    p.innerHTML = card('Bonntown Motors', '<p>Every car here is free to drive. Pick a paint color and hop in!</p>' + cars.map((c) => '<h3>' + esc(c.spec.name) + ' <span style="text-transform:none;color:#6a5a8a;font-weight:700">' + esc(c.spec.kind) + '</span></h3><div class="bt-row">' + c.spec.colors.concat(gold ? ['#d4af37'] : []).map((col) => '<button class="bt-sw' + (c.color === col ? ' sel' : '') + '" style="background:' + col + '" data-a="paint" data-id="' + c.id + '" data-v="' + col + '" aria-label="Paint"></button>').join('') + '</div>').join('') + (gold ? '' : '<p style="font-size:13px;color:#6a5a8a">Find 10 golden honeycombs to unlock Honeycomb Gold paint.</p>'));
    U.wire(p, { paint: (el) => { const c = g.cars.find((q) => q.id === el.dataset.id); c.setColor(el.dataset.v); s.carColorPicks[c.kind] = el.dataset.v; app.audio.sfx('click'); U.renderMotors(); } });
  };

  /* ---------- The Honeydew radio ---------- */
  U.renderRadio = function () {
    const p = U.panels.radio || U.build('radio'); const s = app.save, R = app.radio;
    const al = s.radio.album, tr = s.radio.track;
    p.innerHTML = '<div class="bt-sheet on" style="position:absolute"><div class="bt-head"><h2>The Honeydew</h2><button class="bt-btn bt-x" data-a="close" aria-label="Close">' + ic('close') + '</button></div><div class="bt-body">' +
      '<p style="margin:0 0 6px;font-size:13px;color:#6a5a8a;font-weight:800;letter-spacing:.08em">ORIGINAL MUSIC FROM THE HONEYNEWT SYSTEM: 10 ALBUMS</p>' +
      '<div class="bt-np2"><span class="art"></span><div class="t"><b>' + (R.playing ? esc(BT.ALBUMS[al].tracks[tr]) : 'Radio off') + '</b><span>' + esc(BT.ALBUMS[al].artist) + ', ' + esc(BT.ALBUMS[al].title) + '</span></div><button class="bt-btn" data-a="prev" aria-label="Previous song">' + ic('prev') + '</button><button class="bt-btn" data-a="pp" aria-label="' + (R.playing ? 'Stop' : 'Play') + '">' + ic(R.playing ? 'stop' : 'play') + '</button><button class="bt-btn" data-a="next" aria-label="Next song">' + ic('next') + '</button></div>' +
      '<div class="bt-alb">' + BT.ALBUMS.map((a, i) => '<button class="bt-albb' + (i === al ? ' sel' : '') + '" data-a="alb" data-i="' + i + '" aria-label="' + esc(a.title + ' by ' + a.artist) + '"></button>').join('') + '</div>' +
      '<h3>Songs on ' + esc(BT.ALBUMS[al].title) + '</h3>' + BT.ALBUMS[al].tracks.map((t, i) => '<button class="bt-opt' + (i === tr && R.playing ? ' hot' : '') + '" data-a="trk" data-i="' + i + '">' + (i + 1) + '. ' + esc(t) + '</button>').join('') +
      '<h3>Volume</h3><input class="bt-range" type="range" min="0" max="1" step="0.05" value="' + s.settings.music + '" data-r="music" aria-label="Music volume">' +
      '<h3>Your own music</h3><p style="font-size:14px;margin-top:0">Want songs by your favorite real artists? This opens your own music app, outside Bonntown.</p><div class="bt-row"><a class="bt-chip" href="https://music.apple.com/" target="_blank" rel="noopener noreferrer" data-ext="1">Open Apple Music</a><a class="bt-chip" href="https://open.spotify.com/" target="_blank" rel="noopener noreferrer" data-ext="1">Open Spotify</a></div>' +
      '<p style="font-size:12px;color:#6a5a8a">All Honeydew songs and artists are made up for Bonntown and composed by the game as it plays.</p></div></div>';
    const art = BT.albumArt(al, 128); art.style.cssText = 'width:64px;height:64px;border-radius:10px'; p.querySelector('.art').replaceWith(art);
    p.querySelectorAll('.bt-albb').forEach((b) => b.appendChild(BT.albumArt(+b.dataset.i, 160)));
    p.querySelectorAll('[data-ext]').forEach((a) => a.addEventListener('pointerdown', (e) => e.stopPropagation()));
    const r = p.querySelector('[data-r]'); r.addEventListener('pointerdown', (e) => e.stopPropagation()); r.addEventListener('input', () => { s.settings.music = parseFloat(r.value); app.audio.setVolumes(); });
    const ensure = () => { app.audio.unlock(); R.on = true; s.radio.on = true; };
    U.wire(p, { prev: () => { ensure(); R.next(-1); }, next: () => { ensure(); R.next(1); }, pp: () => { ensure(); if (R.playing) { R.stop(); R.on = false; s.radio.on = false; } else R.play(al, tr); U.renderRadio(); }, alb: (el) => { ensure(); R.play(+el.dataset.i, 0); }, trk: (el) => { ensure(); R.play(al, +el.dataset.i); } });
  };

  /* ---------- the map ---------- */
  U.renderMap = function () {
    const p = U.panels.map;
    p.style.background = '#0b1230'; p.style.padding = '0';
    p.innerHTML = '<canvas class="bt-mapc"></canvas><div class="bt-mapui"><div class="bt-maplegend">Bonntown. Tap anywhere to drop a waypoint.<br><span style="color:#2d5a3a">The time portal on Liberty Green leads to Old Bonntown, 1776.</span></div><button class="bt-btn" data-a="close" aria-label="Close map">' + ic('close') + '</button></div>';
    U.wire(p);
    const c = p.querySelector('canvas');
    BT.tap(c, (e) => { const r = c.getBoundingClientRect(); const w = U.mapXf; if (!w) return; const x = (e.clientX - r.left - w.ox) / w.k, z = (e.clientY - r.top - w.oz) / w.k; app.game.userWaypoint = { x, z, label: 'Your waypoint' }; if (!app.game.mission) app.game.waypoint = app.game.userWaypoint; app.audio.sfx('click'); U.drawMap(); });
    U.drawMap();
  };
  U.drawMap = function () {
    const p = U.panels.map; if (!p) return; const c = p.querySelector('canvas'); if (!c) return;
    const r = c.getBoundingClientRect(); const dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = Math.max(10, r.width * dpr); c.height = Math.max(10, r.height * dpr);
    const g = c.getContext('2d'); g.scale(dpr, dpr);
    const W = app.world, B = { minx: -420, maxx: 432, minz: -400, maxz: 260 };
    const k = Math.min(r.width / (B.maxx - B.minx), r.height / (B.maxz - B.minz)) * 0.95;
    const ox = r.width / 2 - ((B.minx + B.maxx) / 2) * k, oz = r.height / 2 - ((B.minz + B.maxz) / 2) * k;
    U.mapXf = { k, ox, oz };
    BT.drawMapLayer(g, W, app.game, k, ox, oz, r.width, r.height, true);
  };

  /* ---------- title screen ---------- */
  U.title = h('<div class="bt-title"><div><div class="bt-presents">ORANGE BEACH GAMES PRESENTS</div><div class="bt-logo">BONNTOWN</div><div class="bt-sub">APEX DEFINITIVE EDITION \u00b7 DOWNTOWN 2026</div><div class="bt-credit">Created by Chloe, Founder and Creative Director</div></div><div class="bt-tbtns"><button class="bt-go" data-a="play">Play</button><button class="bt-go alt" data-a="chars">Choose your character</button><button class="bt-go alt" data-a="settings">Settings</button></div></div>');
  root.appendChild(U.title);
  U.showTitle = function () { U.title.classList.add('on'); hud.style.display = 'none'; };
  U.hideTitle = function () { U.title.classList.remove('on'); hud.style.display = ''; };
  U.title.querySelectorAll('[data-a]').forEach((el) => BT.tap(el, () => {
    app.audio.unlock();
    const a = el.dataset.a;
    if (a === 'play') app.play();
    if (a === 'chars') { U.backTo = null; U.open('chars'); }
    if (a === 'settings') { U.backTo = null; U.open('settings'); }
  }));
};

BT.UI.prototype.dialog = function (d) { this.open('dialog', d); };
BT.UI.prototype.cipher = function (plain, key, onSolve) { this.open('cipher', { plain, key, onSolve }); };
BT.cap = (t) => t ? t.charAt(0).toUpperCase() + t.slice(1) : t;
BT.UI.prototype.card = function (title, text, kind, real, story) { this.open('card', { title, text, kind, real, story }); };

/* map drawing, shared by the minimap and the full map */
BT.drawMapLayer = function (g, W, G, k, ox, oz, w, h, full) {
  const X = (x) => ox + x * k, Z = (z) => oz + z * k, k0 = k;
  const R = full ? [0, 0, w, h] : [-600, -600, 600, 600];
  g.fillStyle = '#7fc06a'; g.fillRect(R[0], R[1], R[2] - R[0], R[3] - R[1]);
  // sea and sand
  g.fillStyle = '#f2e0b0'; g.fillRect(R[0], Z(W.boardwalk.z1), R[2] - R[0], Math.max(0, R[3] - Z(W.boardwalk.z1)));
  g.fillStyle = '#3fa8d0'; g.fillRect(R[0], Z(146), R[2] - R[0], Math.max(0, R[3] - Z(146)));
  // roads
  g.strokeStyle = '#5a5e66'; g.lineWidth = Math.max(2, BT.WORLD.ROAD * k); g.lineCap = 'square';
  for (const z of BT.WORLD.Z) { g.beginPath(); g.moveTo(X(BT.WORLD.X[0]), Z(z)); g.lineTo(X(BT.WORLD.X[5]), Z(z)); g.stroke(); }
  for (const x of BT.WORLD.X) { g.beginPath(); g.moveTo(X(x), Z(BT.WORLD.Z[0])); g.lineTo(X(x), Z(BT.WORLD.Z[4])); g.stroke(); }
  // the districts around Downtown: their ground, roads, the speedway and the docks
  if (W.farRoads) {
    g.fillStyle = '#e4d8c4'; for (const k of ['oldtown', 'maple', 'harbor']) { const D = BT.DISTRICTS[k]; g.fillRect(X(D.x0), Z(D.z0), (D.x1 - D.x0) * k0, (D.z1 - D.z0) * k0); }
    g.fillStyle = '#5f9a4e'; { const D = BT.DISTRICTS.ridge; g.fillRect(X(D.x0), Z(D.z0), (D.x1 - D.x0) * k0, (D.z1 - D.z0) * k0); }
    for (const r of W.farRoads) { g.strokeStyle = r.trail ? '#d8c49a' : '#5a5e66'; g.lineWidth = Math.max(2, r.w * k); g.beginPath(); r.pts.forEach((p, i) => (i ? g.lineTo(X(p[0]), Z(p[1])) : g.moveTo(X(p[0]), Z(p[1])))); g.stroke(); }
    if (W.speedwayPath) { g.strokeStyle = '#3a3e46'; g.lineWidth = Math.max(3, W.speedway.TW * k); g.beginPath(); W.speedwayPath.forEach((p, i) => (i ? g.lineTo(X(p[0]), Z(p[1])) : g.moveTo(X(p[0]), Z(p[1])))); g.stroke(); }
    if (W.docks) { g.fillStyle = '#c89a6a'; for (const d of W.docks) g.fillRect(X(d.x - 3), Z(d.z0), 6 * k, (d.z1 - d.z0) * k); }
  }
  // blocks and buildings
  for (const b of W.blocks) { g.fillStyle = '#e8e2d6'; g.fillRect(X(b.x0 - 4), Z(b.z0 - 4), (b.x1 - b.x0 + 8) * k, (b.z1 - b.z0 + 8) * k); }
  const lg = W.blocks.find((q) => q.i === 2 && q.j === 2); g.fillStyle = '#8fd07a'; g.fillRect(X(lg.x0), Z(lg.z0), (lg.x1 - lg.x0) * k, (lg.z1 - lg.z0) * k);
  for (const l of W.lots) { g.fillStyle = l.kind === 'home' ? '#8fd86a' : l.kind === 'landmark' ? '#ffb347' : l.kind === 'shop' ? '#ff9ac8' : l.h > 30 ? '#9aa6c0' : '#c8bfd8'; g.fillRect(X(l.x0), Z(l.z0), (l.x1 - l.x0) * k, (l.z1 - l.z0) * k); }
  // boardwalk, pier, jetty
  g.fillStyle = '#c89a6a'; g.fillRect(X(BT.WORLD.X[0]), Z(W.boardwalk.z0), (BT.WORLD.X[5] - BT.WORLD.X[0]) * k, 10 * k);
  const P = BT.WORLD.PIER; g.fillRect(X(P.x - P.w / 2), Z(P.z0 + 6), P.w * k, (P.z1 - P.z0) * k); g.fillRect(X(P.x - 15), Z(P.z1 + 6), 30 * k, 26 * k);
  g.fillStyle = '#9a948c'; g.fillRect(X(BT.WORLD.JETTY.x - 2), Z(BT.WORLD.JETTY.z0), 4 * k, (BT.WORLD.JETTY.z1 - BT.WORLD.JETTY.z0) * k);
  if (full) {
    const icons = { hall: '#b8402a', portal: '#38c8ff', elevator: '#2f8ad8', stunt: '#ff8a3d', motors: '#2fb6d8', shop: '#ff6fae', cafe: '#e8a23a', smoothie: '#7ad04a', ferris: '#c04ad8', lighthouse: '#e84a4a', forge: '#b8402a', fort: '#2d5a3a', home: '#7ad04a', harbor: '#2f6ad8', speedway: '#ff8a3d' };
    g.font = 'bold 12px "Avenir Next", system-ui, sans-serif'; g.textAlign = 'center';
    const boxes = []; const hit = (b) => boxes.some((q) => b.x0 < q.x1 && b.x1 > q.x0 && b.y0 < q.y1 && b.y1 > q.y0);
    for (const p of W.pois) { const c = icons[p.kind] || '#333'; g.fillStyle = c; g.beginPath(); g.arc(X(p.x), Z(p.z), 7, 0, 6.28); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); boxes.push({ x0: X(p.x) - 8, x1: X(p.x) + 8, y0: Z(p.z) - 8, y1: Z(p.z) + 8 }); }
    // names: try above, below, right and left of each pin, and leave a name out only if every spot is taken
    for (const p of W.pois) {
      const t = p.name.replace(/ \(.*\)/, ''), w = g.measureText(t).width + 8, h = 16, px = X(p.x), pz = Z(p.z);
      const spots = [[px - w / 2, pz - 11 - h], [px - w / 2, pz + 10], [px + 10, pz - h / 2], [px - 10 - w, pz - h / 2]];
      for (const [x0, y0] of spots) { const bx = { x0, x1: x0 + w, y0, y1: y0 + h }; if (hit(bx)) continue; boxes.push(bx); g.fillStyle = 'rgba(255,255,255,.82)'; g.fillRect(x0, y0, w, h); g.fillStyle = '#1e2230'; g.fillText(t, x0 + w / 2, y0 + 12); break; }
    }
    g.font = 'bold 14px "Avenir Next", system-ui, sans-serif'; g.fillStyle = 'rgba(30,34,48,.75)';
    for (const k in BT.DISTRICTS) { const D = BT.DISTRICTS[k], t = D.name, w2 = g.measureText(t).width + 10, x0 = X((D.x0 + D.x1) / 2) - w2 / 2, y0 = Z(D.z0) + 4, bx = { x0, x1: x0 + w2, y0, y1: y0 + 18 }; if (hit(bx)) continue; boxes.push(bx); g.fillText(t, x0 + w2 / 2, y0 + 14); }
    g.font = 'bold 12px "Avenir Next", system-ui, sans-serif';
    BT.lastMapLabels = boxes.filter((q) => q.x1 - q.x0 > 17);
    // honeycombs found are not shown; unfound ones are a secret, except a count
    g.fillStyle = 'rgba(30,34,48,.7)'; g.font = 'bold 13px "Avenir Next", system-ui, sans-serif';
  }
  // waypoint
  if (G && G.waypoint) { const wx = X(G.waypoint.x), wz = Z(G.waypoint.z); g.fillStyle = '#ffd23c'; g.strokeStyle = '#1e2230'; g.lineWidth = 2; g.beginPath(); g.moveTo(wx, wz); g.lineTo(wx - 7, wz - 16); g.lineTo(wx + 7, wz - 16); g.closePath(); g.fill(); g.stroke(); }
  // player arrow
  if (G) { const P2 = G.player, px = X(P2.car ? P2.car.x : P2.x), pz = Z(P2.car ? P2.car.z : P2.z), a = P2.car ? P2.car.ry : P2.ry; g.save(); g.translate(px, pz); g.rotate(-a + Math.PI); g.fillStyle = '#ff3a6a'; g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, -10); g.lineTo(7, 8); g.lineTo(0, 4); g.lineTo(-7, 8); g.closePath(); g.fill(); g.stroke(); g.restore(); }
};

/* minimap: rotates with the camera */
BT.drawMinimap = function (canvas, W, G) {
  const g = canvas.getContext('2d'), w = canvas.width, h = canvas.height;
  const P = G.player, px = P.car ? P.car.x : P.x, pz = P.car ? P.car.z : P.z;
  const k = 1.4;
  g.save(); g.translate(w / 2, h / 2); g.rotate(G.cam.yaw + Math.PI);
  BT.drawMapLayer(g, W, null, k, -px * k, -pz * k, 0, 0, false);
  g.restore();
  // repaint background outside the drawn area is handled by the layer's fills; draw the player and waypoint arrow
  if (G.waypoint) {
    const dx = G.waypoint.x - px, dz = G.waypoint.z - pz, ang = Math.atan2(dx, dz) - G.cam.yaw;
    const d = Math.min(w * 0.42, Math.hypot(dx, dz) * k);
    const x = w / 2 - Math.sin(ang) * d, y = h / 2 - Math.cos(ang) * d;
    g.fillStyle = '#ffd23c'; g.strokeStyle = '#1e2230'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 10, 0, 6.28); g.fill(); g.stroke();
  }
  g.save(); g.translate(w / 2, h / 2); g.rotate(-(P.car ? P.car.ry : P.ry) + G.cam.yaw); g.fillStyle = '#ff3a6a'; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -14); g.lineTo(10, 11); g.lineTo(0, 5); g.lineTo(-10, 11); g.closePath(); g.fill(); g.stroke(); g.restore();
};
/* ===== BONNTOWN boot: loading, the title flyover, the character studio, wiring and the
   public API used by the Find Me Later arcade:
     BT.start(hostElement, { onExit })  -> Promise
     BT.stop()                          -> frees everything (scene, GPU memory, listeners, audio)
   Optional hook: window.BT_THREE = () => Promise<THREE module>, to share the arcade's copy. ===== */

BT.app = null;

BT.start = function (host, opts) {
  opts = opts || {};
  if (BT.app) BT.stop();
  const stage = BT.createStage(host);
  const app = { stage, opts, onExit: opts.onExit || null };
  BT.app = app;
  // loading screen
  const load = document.createElement('div'); load.className = 'bt-load';
  load.innerHTML = '<div style="letter-spacing:.3em;font-size:12px;opacity:.85">ORANGE BEACH GAMES</div><div style="font-size:34px;font-weight:900;color:#ffc21a">BONNTOWN</div><div class="bt-bar"><i></i></div><div class="bt-lmsg" style="font-size:13px;opacity:.85">Loading the 3D engine</div>';
  if (!document.getElementById('bt-css')) { const st = document.createElement('style'); st.id = 'bt-css'; st.textContent = BT.CSS; document.head.appendChild(st); }
  stage.wrap.appendChild(load);
  const bar = load.querySelector('i'), msg = load.querySelector('.bt-lmsg');
  const step = (pct, text) => new Promise((res) => { bar.style.width = pct + '%'; msg.textContent = text; requestAnimationFrame(() => setTimeout(res, 16)); });
  return step(5, 'Loading the 3D engine')
    .then(() => BT.loadThree())
    .then(() => step(35, 'Painting the town'))
    .then(() => { app.save = BT.loadSave(); app.save.visits++; app.engine = new BT.Engine(stage, app.save); app.input = new BT.Input(app.engine); BT.makeTextures(); BT.makeMaterials(); })
    .then(() => step(55, 'Building Downtown'))
    .then(() => { app.world = new BT.World(app.engine, app.save); })
    .then(() => step(66, 'Lighting the sky'))
    .then(() => BT.setupEnvironment(app.engine, app.world))
    .then(() => step(70, 'Meeting the people'))
    .then(() => BT.loadPeople())
    .then(() => step(72, 'Meeting the people of Bonntown'))
    .then(() => BT.araInit())
    .then(() => { // the player's character, the three friends and the townspeople; the rest load when picked
      const ids = [app.save.char.preset].concat(BT.FRIEND_IDS, BT.TOWN_IDS);
      return Promise.race([Promise.all(ids.map((id) => BT.araLoad(id))), new Promise((r) => setTimeout(r, 30000))]);
    })
    .then(() => step(75, 'Waking up the townsfolk'))
    .then(() => { app.audio = new BT.Audio(app.save); app.radio = new BT.Radio(app.audio, app.save); app.game = new BT.Game(app.engine, app.world, app.save, app.input, app.audio, app.radio); })
    .then(() => { // build every shader now, so the first steps in town don't stutter
      const E = app.engine; try {
        E.renderer.compile(E.scene, E.camera);
      } catch (e) { BT.logError('precompile', e); } })
    .then(() => step(92, 'Tuning in The Honeydew'))
    .then(() => { BT.wire(app); load.remove(); app.engine.start(); if (opts.skipTitle) app.play(); })
    .catch((err) => {
      BT.logError('start', err);
      msg.innerHTML = 'Bonntown couldn\'t load its 3D graphics. Check the internet connection, then try again.';
      const b = document.createElement('button'); b.className = 'bt-go'; b.textContent = 'Try again'; load.appendChild(b);
      BT.tap(b, () => { BT.stop(); BT.start(host, opts); });
      throw err;
    });
};

BT.wire = function (app) {
  const E = app.engine, G = app.game, s = app.save;
  const ui = (BT.ui = new BT.UI(app));
  G.ui = ui;
  ui.applySettings();
  ui.updateCount();

  /* ---------- studio for the character screens ---------- */
  const studio = new THREE.Group(); studio.position.set(-3000, 0, 0); studio.visible = false;
  const floor = new THREE.Mesh(new THREE.CylinderGeometry(3, 3.2, 0.3, 48), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 })); floor.position.y = -0.15; floor.receiveShadow = true; studio.add(floor);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(3.05, 0.05, 6, 64).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xffc21a, emissive: 0xffa000, emissiveIntensity: 0.8 })); studio.add(ring);
  const bg = new THREE.Mesh(new THREE.SphereGeometry(30, 32, 16), new THREE.MeshBasicMaterial({ color: 0xffd6ea, side: THREE.BackSide, fog: false }));
  { const g = bg.geometry, p = g.attributes.position, c = new Float32Array(p.count * 3); const top = new THREE.Color('#7ab8ff'), bot = new THREE.Color('#ffd6ea'); for (let i = 0; i < p.count; i++) { const t = clamp(p.getY(i) / 30 * 0.5 + 0.5, 0, 1); const col = bot.clone().lerp(top, t); c.set([col.r, col.g, col.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); bg.material.vertexColors = true; bg.material.color.set(0xffffff); }
  studio.add(bg);
  const key = new THREE.PointLight(0xffffff, 30, 12, 1.5); key.position.set(2, 3, 3); studio.add(key);
  E.scene.add(studio);
  app.studio = { g: studio, rig: null, spin: 0 };
  app.showStudio = function (look) {
    const st = app.studio;
    if (st.rig) { studio.remove(st.rig.root); st.rig.dispose(); }
    st.rig = BT.buildCharacter(look); studio.add(st.rig.root); st.rig.setExpr('happy', 1.5); st.rig.state.wave = 1.2;
    studio.visible = true; app.inStudio = true;
  };
  app.hideStudio = function () { studio.visible = false; app.inStudio = false; };
  BT.bus.on('araLoaded', (id) => { // a character's file arrived: show it
    if (G.look && G.look.model === id) G.rebuildCharacter();
    if (app.inStudio && app.studio.rig && app.studio.rig.look && app.studio.rig.look.model === id) app.showStudio(app.studio.rig.look);
  });
  app.applyLook = function () { G.rebuildCharacter(); app.showStudio(G.look); };
  app.setCharacter = function (id, look) {
    const c = BT.charById(id); s.char.preset = id; s.char.look = null; s.char.name = '';
    G.look = Object.assign({}, c.look, look || {}); G.perk = c.perk; G.rebuildCharacter(); G.saveNow();
    BT.bus.emit('toast', { text: 'Now playing as ' + c.name + ', ' + c.role.replace('The ', 'the ') });
  };
  app.play = function () {
    ui.hideTitle(); E.setPaused(false); app.titleMode = false; app.audio.unlock(); E.quietUntil = E.time + 8;
    G.cam.yaw = G.player.car ? G.player.car.ry : G.player.ry; G.cam.pitch = 0.3;
    if (!s.tutorial.welcome) { s.tutorial.welcome = true; setTimeout(() => BT.bus.emit('toast', { text: 'Welcome to Bonntown! Golden honeycombs are hidden everywhere.', big: true }), 600); }
    BT.bus.emit('mode', G.player.car ? 'car' : 'foot');
    G.updateObjective(); ui.updateHint(); BT.bus.emit('resize');
  };
  app.respawn = function () { if (G.player.car) { G.player.car.speed = 0; G.exitCar(); } if (G.inside) G.leaveBoutique(); const P = G.player; P.x = app.world.spawn.x; P.z = app.world.spawn.z; P.y = 0.16; P.vy = 0; P.ry = 0; G.cam.yaw = 0; G.umbrellaOff(); };
  app.resetAll = function () { const host = app.stage.wrap.parentNode, opts = app.opts; BT.resetSave(); BT.stop(true); BT.start(host, opts); };
  app.exit = function () { G.saveNow(); const cb = app.onExit; BT.stop(); if (cb) cb(); };

  /* ---------- events ---------- */
  BT.bus.on('firstinput', () => { app.audio.unlock(); if (!s.tutorial.moved && (Math.abs(app.input.move.x) + Math.abs(app.input.move.y) > 0.3)) { s.tutorial.moved = true; ui.updateHint(); } });
  BT.bus.on('sfx', (e) => { if (e.x !== undefined && dist2(e.x, e.z, G.player.x, G.player.z) > 2500) return; app.audio.sfx(e.name); });
  BT.bus.on('carhit', (e) => { if (e.car !== G.player.car) return; app.audio.sfx('bump'); G.cam.shake = Math.min(0.5, e.speed * 0.03); if (navigator.vibrate && !s.settings.reduceMotion) { try { navigator.vibrate(30); } catch (er) { /* ignore */ } } });
  BT.bus.on('carland', (e) => G.onCarLand(e));
  BT.bus.on('background', () => { G.saveNow(); app.audio.suspend(); });
  BT.bus.on('foreground', () => { app.audio.resume(); });
  BT.bus.on('pause', (p) => { if (!p.paused) app.audio.resume(); if (p.why === 'hidden' && !ui.openName && !ui.title.classList.contains('on')) ui.open('pause'); });
  BT.bus.on('contextlost', () => ui.toast({ text: 'Graphics paused. Getting them back...', key: 'ctx' }));
  BT.bus.on('contextrestored', () => ui.toast({ text: 'Graphics are back!', key: 'ctx2' }));
  BT.bus.on('audioready', () => { if (G.player.car && app.radio.on) app.radio.play(s.radio.album, s.radio.track); });
  BT.bus.on('quality', () => { /* nothing else to rebuild */ });

  /* waypoint beacon */
  const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 60, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd23c, transparent: true, opacity: 0.25, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
  beacon.visible = false; E.scene.add(beacon);

  /* ---------- per-frame wiring ---------- */
  app.titleMode = !app.opts.skipTitle;
  if (app.titleMode) { ui.showTitle(); E.setPaused(true, 'title'); }
  let titleT = 0, frame = 0;
  E.updaters.push(function (dt, raw) {
    frame++;
    if (app.inStudio) {
      // character studio camera
      const st = app.studio; st.spin += raw * 0.35;
      if (st.rig) { st.rig.root.rotation.y = Math.sin(st.spin) * 0.6; st.rig.anim(raw, { speed: 0, mode: 'idle' }); }
      const portrait = E.w < E.h;
      const cx = -3000;
      E.camera.position.set(cx + (portrait ? 0 : -0.2), portrait ? 1.3 : 1.1, portrait ? 4.6 : 3.8);
      E.camera.lookAt(cx + (portrait ? 0 : 1.0), portrait ? 0.25 : 0.82, 0);
      E.scene.fog.density = 0;
      return;
    }
    if (app.titleMode) {
      // slow cinematic flyover of Downtown
      titleT += raw;
      const a = titleT * 0.05;
      const cx = 30 + Math.sin(a) * 120, cz = 40 + Math.cos(a) * 120;
      E.camera.position.set(cx, 38 + Math.sin(titleT * 0.13) * 6, cz);
      E.camera.lookAt(20, 6, 20);
      G.cam.x = cx; G.cam.y = 38; G.cam.z = cz;
      G.time += raw; G.applySky(raw);
      app.world.updatePalms && app.world.updatePalms(G.time, 1, G.cam); app.world.ferris.update(G.time);
      app.world.water.material.normalMap.offset.set(G.time * 0.012, G.time * 0.008);
      G.traffic.update(raw, null, null, G.cam); G.people.update(raw, null, null, G.cam, G.hours);
      for (const h of G.honey) h.g.rotation.y += raw * 2;
      E.scene.fog.density = E.q.fog;
      return;
    }
    if (E.scene.fog.density === 0 && !G.inside) E.scene.fog.density = E.q.fog;
    G.update(dt, raw);
    // HUD
    if (frame % 3 === 0 && !G.inside) BT.drawMinimap(ui.mini.querySelector('canvas'), app.world, G);
    const c = G.player.car;
    if (c) { ui.speed.firstChild.nodeValue = Math.round(Math.abs(c.speed) * 2.237); ui.bTurbo.querySelector('circle').setAttribute('stroke-dashoffset', String(100.5 * (1 - c.turbo))); ui.bTurbo.style.opacity = c.turbo >= 1 ? 1 : 0.6; }
    if (G.waypoint && !G.inside) { beacon.visible = true; beacon.position.set(G.waypoint.x, 30, G.waypoint.z); const d2 = dist2(G.waypoint.x, G.waypoint.z, G.player.x, G.player.z); if (G.waypoint === G.userWaypoint && d2 < 25) { G.userWaypoint = null; G.waypoint = null; G.updateObjective(); ui.toast({ text: 'You made it!' }); } }
    else beacon.visible = false;
    if (!s.tutorial.rotateTip && E.w < E.h && G.time > 12) { s.tutorial.rotateTip = true; ui.tip.style.display = 'none'; }
  });

  /* ---------- QA hooks used by the automated tests ---------- */
  BT.qa = {
    app,
    stats: () => { const r = E.renderer.info; return { fps: E.fps, tier: E.qTier, calls: r.render.calls, tris: r.render.triangles, geometries: r.memory.geometries, textures: r.memory.textures, errors: BT.errors.slice(), w: E.w, h: E.h, canvasW: E.stage.canvas.width, canvasH: E.stage.canvas.height }; },
    project: (x, y, z) => { const v = new THREE.Vector3(x, y, z).project(app.engine.camera); return [((v.x + 1) / 2) * app.engine.w, ((1 - v.y) / 2) * app.engine.h, v.z < 1]; },
    teleport: (x, z, y) => { if (!isFinite(x) || !isFinite(z)) return false; const P = G.player; if (P.car) { P.car.x = x; P.car.z = z; P.car.y = y || app.world.groundAt(x, z, 80); P.car.speed = 0; } else { P.x = x; P.z = z; P.y = y !== undefined ? y : app.world.groundAt(x, z, 80); P.vy = 0; P.grounded = true; } },
    setHours: (hh) => { G.hours = hh; },
    game: G, world: app.world
  };
};

BT.stop = function (keepSave) {
  const app = BT.app; if (!app) return;
  try { if (app.game && !keepSave) app.game.saveNow(); } catch (e) { BT.logError('stop-save', e); }
  try { if (app.radio) app.radio.stop(); if (app.audio) app.audio.dispose(); } catch (e) { BT.logError('stop-audio', e); }
  try {
    if (app.game) { for (const c of app.game.allCars()) c.dispose(); app.game.people.list.forEach((p) => p.rig.dispose()); }
    if (app.engine) app.engine.dispose();
  } catch (e) { BT.logError('stop', e); }
  BT.bus.clear();
  if (app.stage && app.stage.wrap.parentNode) app.stage.wrap.parentNode.removeChild(app.stage.wrap);
  BT.app = null; BT.ui = null; BT.qa = null;
  for (const k in BT.mats) delete BT.mats[k];
  for (const k in BT.tex) delete BT.tex[k];
};
})();
