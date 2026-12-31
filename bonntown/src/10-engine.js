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
