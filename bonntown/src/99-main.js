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
