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
