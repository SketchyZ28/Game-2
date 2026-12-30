// =========================================================
// AUDIO.JS - engine sound (petrol or electric) and little blips.
// Browsers only allow sound after the first tap / key / button.
// =========================================================
const Sound = (function () {
  let AC = null, eng = null, muted = Store.get('muted', false), engBus = null, fxBus = null;
  // the MIXER: 0..10 per channel. 8 = the normal level (10 is louder still)
  const mix = Object.assign({ music: 5, engine: 8, fx: 8 }, Store.get('mix', {}));
  const lvl = v => (v / 8) ** 2;
  const M = () => window.Game && window.Game.Music;
  let song = 7;   // which tune: 7 = the title theme
  function applyMix() {
    if (engBus) engBus.gain.value = lvl(mix.engine);
    if (fxBus) fxBus.gain.value = lvl(mix.fx);
    const mu = M(); if (!mu) return;
    const v = muted ? 0 : lvl(mix.music) * 0.55;
    mu.setVolume(v); if (v > 0.001 && AC) mu.start(song);
  }
  function init() {
    if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
    try {
      AC = new (window.AudioContext || window.webkitAudioContext)();
      const o1 = AC.createOscillator(), o2 = AC.createOscillator(), f = AC.createBiquadFilter(), g = AC.createGain();
      o1.type = 'sawtooth'; o2.type = 'square'; o2.detune.value = -1200;
      f.type = 'lowpass'; f.frequency.value = 700; g.gain.value = 0;
      engBus = AC.createGain(); fxBus = AC.createGain(); engBus.connect(AC.destination); fxBus.connect(AC.destination);
      o1.connect(f); o2.connect(f); f.connect(g); g.connect(engBus); o1.start(); o2.start();
      eng = { o1, o2, f, g, electric: null };
    } catch (e) {}
    applyMix();
  }
  function blip(freq, dur, type = 'square', vol = 0.06) {
    if (!AC || muted) return;
    const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, AC.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, AC.currentTime + dur);
    o.connect(g); g.connect(fxBus || AC.destination); o.start(); o.stop(AC.currentTime + dur);
  }
  function noise(dur, vol = 0.12, freq = 900) {
    if (!AC || muted) return;
    const len = Math.floor(AC.sampleRate * dur), buf = AC.createBuffer(1, len, AC.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); f.type = 'lowpass'; f.frequency.value = freq; g.gain.value = vol;
    s.buffer = buf; s.connect(f); f.connect(g); g.connect(fxBus || AC.destination); s.start();
  }
  // the tyres on the ground (js/ground.js makes the sounds, js/grit.js says which surface). k: extra loudness, e.g. in the rain
  let roll = null;
  function ground(name, v, slide, k) { if (!AC || !fxBus) return; if (!roll) { if (!name) return; roll = GroundSound.create(AC, fxBus); } roll.set(muted ? null : name, v, slide, k); }
  // speed, throttle, in the air?, electric bike?, on = riding
  let extra = null;   // turbo whistle and nitrous rush, made the first time a bike has one
  function engineExtras(s, on) {
    const e = on && s && s.bike && s.bike.eng, now = AC.currentTime; if (!e && !extra) return;
    if (!extra) { const n = Math.floor(AC.sampleRate * 1.5), b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0); let q = 0, z = 0; for (let i = 0; i < n; i++) { q += (Math.random() * 2 - 1 - q) * 0.09; z += (q - z) * 0.09; d[i] = z * 5; } for (let i = 0; i < 4000; i++) { const k = i / 4000; d[i] = d[i] * k + d[n - 4000 + i] * (1 - k); }
      const w = AC.createOscillator(), wg = AC.createGain(), h = AC.createBufferSource(), hg = AC.createGain(); w.type = 'sine'; wg.gain.value = hg.gain.value = 0; w.connect(wg); wg.connect(engBus); w.start(); h.buffer = b; h.loop = true; h.loopEnd = (n - 4000) / AC.sampleRate; h.connect(hg); hg.connect(engBus); h.start(); extra = { w, wg, hg }; }
    const bo = e && e.turbo && s.gas > 0.2 ? s.boost : 0; extra.w.frequency.setTargetAtTime(900 + bo * 1500 + (s ? s.speed * 14 : 0), now, 0.08); extra.wg.gain.setTargetAtTime(muted ? 0 : bo * bo * 0.007, now, 0.08); extra.hg.gain.setTargetAtTime(!muted && e && s.nosOn ? 0.09 : 0, now, 0.05);
  }
  function engine(speed, rev, air, electric, on, s) {
    if (!eng || !AC) return;
    const now = AC.currentTime;
    // electric: a soft low hum (sine + a warm triangle an octave down), not a whine
    if (electric !== eng.electric) { eng.o1.type = electric ? 'sine' : 'sawtooth'; eng.o2.type = electric ? 'triangle' : 'square'; eng.o2.detune.value = -1200; eng.electric = electric; }
    const f = electric ? 85 + speed * 20 + rev * 25 : 45 + speed * 9 + rev * 30 + (air && rev ? 40 : 0);
    eng.o1.frequency.setTargetAtTime(f, now, 0.05); eng.o2.frequency.setTargetAtTime(f, now, 0.05);
    eng.f.frequency.setTargetAtTime(electric ? 500 + speed * 40 : 400 + rev * 900, now, 0.08);
    engineExtras(s, on);
    const e = on && s && s.bike && s.bike.eng, race = e && e.exh && !electric, strong = e && electric ? 1 + 0.12 * (e.watt || 0) : 1;
    if (e) { const k = race ? 0.84 : electric ? 1 + 0.1 * (e.volt || 0) : 1; eng.o1.frequency.setTargetAtTime(f * k, now, 0.05); eng.o2.frequency.setTargetAtTime(f * k, now, 0.05); if (race) eng.f.frequency.setTargetAtTime(650 + rev * 1300, now, 0.08); }   // race pipe: deeper and more open. More volts: the motor sings higher
    const vol = (electric ? 0.012 + rev * 0.012 : 0.025 + rev * 0.03) * (race ? 1.3 : strong);
    eng.g.gain.setTargetAtTime(muted || !on ? 0 : vol, now, 0.1);
  }
  return {
    init, blip, noise, engine, ground,
    get muted() { return muted; },
    toggle() { muted = !muted; Store.set('muted', muted); if (muted && eng) eng.g.gain.value = 0; applyMix(); return muted; },
    mix, setMix(k, v) { mix[k] = Math.max(0, Math.min(10, v)); Store.set('mix', mix); applyMix(); },
    // pick the tune: some tracks have their own Random Smashers song (OWN), the rest go by world, and no world = the title theme
    music(theme, id) {
      const map = { tropic: 2, cliffs: 8, city: 6, sunset: 3, moon: 5, snow: 0 }, OWN = { moon: 'edge', gauntlet: 'robots', skip: 'cook', drop: 'edge-boss', couch: 'cook' };
      const own = OWN[id] && M() ? M().find(OWN[id]) : -1; song = own >= 0 ? own : theme ? (map[theme] ?? 2) : 7; if (AC) applyMix();
    },
    get nowPlaying() { const mu = M(); return mu && mu.NAMES ? mu.NAMES[song] : ''; }
  };
})();
