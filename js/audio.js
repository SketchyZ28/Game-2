// =========================================================
// AUDIO.JS - engine sound (petrol or electric) and little blips.
// Browsers only allow sound after the first tap / key / button.
// =========================================================
const Sound = (function () {
  let AC = null, eng = null, muted = Store.get('muted', false);
  function init() {
    if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
    try {
      AC = new (window.AudioContext || window.webkitAudioContext)();
      const o1 = AC.createOscillator(), o2 = AC.createOscillator(), f = AC.createBiquadFilter(), g = AC.createGain();
      o1.type = 'sawtooth'; o2.type = 'square'; o2.detune.value = -1200;
      f.type = 'lowpass'; f.frequency.value = 700; g.gain.value = 0;
      o1.connect(f); o2.connect(f); f.connect(g); g.connect(AC.destination); o1.start(); o2.start();
      eng = { o1, o2, f, g, electric: null };
    } catch (e) {}
  }
  function blip(freq, dur, type = 'square', vol = 0.06) {
    if (!AC || muted) return;
    const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, AC.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, AC.currentTime + dur);
    o.connect(g); g.connect(AC.destination); o.start(); o.stop(AC.currentTime + dur);
  }
  function noise(dur, vol = 0.12, freq = 900) {
    if (!AC || muted) return;
    const len = Math.floor(AC.sampleRate * dur), buf = AC.createBuffer(1, len, AC.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); f.type = 'lowpass'; f.frequency.value = freq; g.gain.value = vol;
    s.buffer = buf; s.connect(f); f.connect(g); g.connect(AC.destination); s.start();
  }
  // speed, throttle, in the air?, electric bike?, on = riding
  function engine(speed, rev, air, electric, on) {
    if (!eng || !AC) return;
    const now = AC.currentTime;
    // electric: a soft low hum (sine + a warm triangle an octave down), not a whine
    if (electric !== eng.electric) { eng.o1.type = electric ? 'sine' : 'sawtooth'; eng.o2.type = electric ? 'triangle' : 'square'; eng.o2.detune.value = -1200; eng.electric = electric; }
    const f = electric ? 85 + speed * 20 + rev * 25 : 45 + speed * 9 + rev * 30 + (air && rev ? 40 : 0);
    eng.o1.frequency.setTargetAtTime(f, now, 0.05); eng.o2.frequency.setTargetAtTime(f, now, 0.05);
    eng.f.frequency.setTargetAtTime(electric ? 500 + speed * 40 : 400 + rev * 900, now, 0.08);
    const vol = electric ? 0.012 + rev * 0.012 : 0.025 + rev * 0.03;
    eng.g.gain.setTargetAtTime(muted || !on ? 0 : vol, now, 0.1);
  }
  return {
    init, blip, noise, engine,
    get muted() { return muted; },
    toggle() { muted = !muted; Store.set('muted', muted); if (muted && eng) eng.g.gain.value = 0; return muted; }
  };
})();
