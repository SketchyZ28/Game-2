// =========================================================
// GROUND.JS - what the tyres sound like on each surface.
// Three loops are made once and mixed per surface: RUMBLE (the tyre rolling), CLODS (thousands of small soft knocks:
// dirt, gravel, snow crust) and BRUSH (a soft, uneven swish: sand, grass, wet ground). No plain white noise anywhere,
// that is what sounds like static. Riding faster plays the loops faster, so the knocks come quicker, like real ground.
// =========================================================
const GroundSound = (() => {
  // [rumble, clods, brush, how bright (Hz), loudness]
  const MIX = {
    dirt: [0.8, 0.9, 0.12, 620, 1], mud: [0.9, 0.5, 0.35, 380, 1.05], grass: [0.55, 0.35, 0.5, 700, 0.75], sand: [0.45, 0.15, 0.9, 900, 0.85], snow: [0.5, 0.8, 0.35, 1150, 0.85], ice: [0.35, 0.06, 0.45, 1300, 0.85],
    moon: [0.7, 0.5, 0.1, 300, 0.6], grave: [0.8, 0.9, 0.12, 560, 0.95], terrace: [0.6, 0.45, 0.6, 700, 0.95], road: [0.9, 0.04, 0.12, 330, 0.65], rock: [0.7, 1, 0.05, 950, 0.9], plank: [1, 0.12, 0.04, 320, 0.6], metal: [0.9, 0.15, 0.05, 520, 0.6]
  };
  function loops(ctx) {
    const sr = ctx.sampleRate, n = Math.floor(sr * 3), make = fn => { const b = ctx.createBuffer(1, n, sr), d = b.getChannelData(0); fn(d); let q = 0; for (let i = 0; i < n; i++) q += d[i] * d[i]; q = Math.sqrt(q / n) || 1; for (let i = 0; i < n; i++) d[i] = Math.tanh(d[i] / q * 0.28) ; return b; };   // all at the same loudness
    // smooth noise that joins up with itself at the ends
    const soft = (d, k, k2) => { const x = Math.floor(sr * 0.25), t = new Float32Array(n + x); let a = 0, b = 0, lo = 0; for (let i = 0; i < n + x; i++) { a += (Math.random() * 2 - 1 - a) * k; b += (a - b) * k; lo += (b - lo) * k2; t[i] = b - lo; } for (let i = 0; i < n; i++) d[i] = i < x ? t[i] * Math.sqrt(i / x) + t[n + i] * Math.sqrt(1 - i / x) : t[i]; };
    const rumble = make(d => soft(d, 0.014, 0.003));
    const clods = make(d => {   // each knock: a tiny thud with its own size and pitch. Mostly small, now and then a big one
      for (let c = 0; c < 520; c++) { const big = Math.random() ** 5, at = Math.floor(Math.random() * n), f = (420 - 280 * big) * (0.7 + Math.random() * 0.8), len = Math.floor(sr * (0.012 + big * 0.05)), g = 0.18 + Math.random() * 0.35 + big * 0.9; let s = 0;
        for (let i = 0; i < len; i++) { const u = i / len, env = Math.min(1, i / (sr * 0.0015)) * (1 - u) * (1 - u); s += (Math.random() * 2 - 1 - s) * 0.16; d[(at + i) % n] += g * env * (Math.sin(2 * Math.PI * f * i / sr * (1 - u * 0.3)) * 0.7 + s * 1.1); } } });
    const brush = make(d => { soft(d, 0.075, 0.012); const w = [3, 5, 8, 13, 19].map(h => [h, Math.random() * 7]); for (let i = 0; i < n; i++) { let m = 0; for (const [h, p] of w) m += Math.sin(2 * Math.PI * h * i / n + p); d[i] *= 0.62 + m * 0.11; } });   // it breathes, it doesn't sit there and hiss
    return [rumble, clods, brush];
  }
  function create(ctx, dest) {
    const lp = ctx.createBiquadFilter(), lp2 = ctx.createBiquadFilter(), out = ctx.createGain(); lp.type = lp2.type = 'lowpass'; lp.Q.value = lp2.Q.value = 0.5; out.gain.value = 0; lp.connect(lp2); lp2.connect(out); out.connect(dest);
    const ch = loops(ctx).map((b, i) => { const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.loop = true; g.gain.value = 0; s.connect(g); g.connect(i ? lp : out); s.start(0, Math.random() * 2); return { s, g }; });
    return {   // name of the surface (null = in the air), speed, sliding the tyre?
      set(name, v, slide, k = 1, now = ctx.currentTime) {
        const m = MIX[name]; if (!m || v < 0.25) { out.gain.setTargetAtTime(0, now, 0.045); return; }
        const rate = Math.min(1.55, 0.55 + v / 13); ch.forEach((c, i) => { c.s.playbackRate.setTargetAtTime(i === 0 ? 0.75 + v / 30 : rate, now, 0.09); c.g.gain.setTargetAtTime(m[i] * (slide && i === 2 ? 2.2 : 1), now, 0.07); });
        const cut = Math.min(2200, m[3] * (0.8 + v / 26) * (slide ? 1.3 : 1)); lp.frequency.setTargetAtTime(cut, now, 0.08); lp2.frequency.setTargetAtTime(cut * 1.6, now, 0.08);
        out.gain.setTargetAtTime(0.062 * m[4] * k * Math.min(1.15, 0.12 + v / 9) * (slide && v > 1 ? 1.35 : 1), now, 0.045);
      }
    };
  }
  return { create, MIX };
})();
