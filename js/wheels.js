// =========================================================
// WHEELS.JS - knobby tyres, anodised rims, crossed spokes, brake discs and sprockets.
// Each wheel is drawn once, big, onto its own little canvas, then just spun: far more detail for less work per frame.
// The light doesn't turn with the wheel, so the shine is a second picture laid on top.
// =========================================================
const Wheels = (() => {
  let Q = 6; const cache = new Map();   // Q: picture pixels per game pixel. Small ones for riding, big ones for close-ups (see draw)
  // rim + hub colours. wall = how much of the wheel is tyre (front, rear). knobs = blocks round the tyre
  const LOOK = {
    scrapper: { rim: '#d5dde2', hub: '#ff7a14', wall: [0.2, 0.28], knobs: [30, 24], k: 2.5 },
    rocket: { rim: '#e53935', hub: '#eceff1', wall: [0.19, 0.27], knobs: [32, 26], k: 2.2 },
    goat: { rim: '#39424a', hub: '#8bd046', wall: [0.23, 0.31], knobs: [28, 22], k: 2.3 },
    trailking: { rim: '#2f7de1', hub: '#ffd93b', wall: [0.21, 0.29], knobs: [30, 24], k: 2.5 },
    zip: { rim: '#dfe7ec', hub: '#29b6f6', wall: [0.24, 0.28], knobs: [24, 22], k: 2, spokes: 20 }
  };
  const mix = (c, k) => { const n = parseInt(c.slice(1), 16), f = v => Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };
  function sheet(size, fn) { const c = document.createElement('canvas'); c.width = c.height = Math.ceil(size * 2 * Q); const g = c.getContext('2d'); g.scale(Q, Q); g.translate(size, size); g.lineCap = 'round'; g.lineJoin = 'round'; fn(g); return c; }
  const ring = (g, r, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); };
  const disc = (g, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); };
  function spokes(g, L, r0, rim, n, a) {   // laced in crossed pairs, like the real thing
    g.globalAlpha = a; for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2, s = i % 2 ? 1 : -1, a0 = t + s * 0.85, x = Math.cos(t), y = Math.sin(t);
      g.strokeStyle = i % 4 < 2 ? '#eef3f6' : '#a9b6be'; g.lineWidth = 0.42; g.beginPath(); g.moveTo(Math.cos(a0) * r0, Math.sin(a0) * r0); g.lineTo(x * rim, y * rim); g.stroke();
      g.strokeStyle = '#cfd8dc'; g.lineWidth = 0.75; g.beginPath(); g.moveTo(x * (rim - 0.9), y * (rim - 0.9)); g.lineTo(x * rim, y * rim); g.stroke(); } g.globalAlpha = 1;
  }
  function build(bike, r, front) {
    const L = LOOK[bike.id] || { rim: '#d5dde2', hub: bike.plastic || '#ff9100', wall: [0.2, 0.28], knobs: [30, 24], k: 2.4 }, size = r + 5, wall = r * L.wall[front ? 0 : 1], inner = r - wall, n = L.knobs[front ? 0 : 1], tip = r + (front ? L.k * 0.75 : L.k), rim = inner - 1.7, hubR = r * (front ? 0.13 : 0.16), ns = L.spokes || 28;
    const wheel = sheet(size, g => {
      // tread blocks: a chunky centre knob, then a smaller shoulder knob showing in the gap behind it
      for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2, w = Math.PI / n;
        const block = (a, hw, r1, r2, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(Math.cos(a - hw * 1.25) * r1, Math.sin(a - hw * 1.25) * r1); g.lineTo(Math.cos(a - hw) * r2, Math.sin(a - hw) * r2); g.lineTo(Math.cos(a + hw) * r2, Math.sin(a + hw) * r2); g.lineTo(Math.cos(a + hw * 1.25) * r1, Math.sin(a + hw * 1.25) * r1); g.closePath(); g.fill(); };
        block(t + w, w * 0.42, r - 2, tip - L.k * 0.45, '#0e0f12'); block(t, w * 0.56, r - 2, tip, '#1a1c21'); }
      const G = g.createRadialGradient(0, 0, inner, 0, 0, r); G.addColorStop(0, '#0f1013'); G.addColorStop(0.25, '#2c2f36'); G.addColorStop(0.6, '#24272d'); G.addColorStop(1, '#131418');
      g.fillStyle = G; g.beginPath(); g.arc(0, 0, r - 0.4, 0, Math.PI * 2); g.moveTo(inner - 0.3, 0); g.arc(0, 0, inner - 0.3, 0, Math.PI * 2); g.fill('evenodd');
      for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2, r1 = r - 0.7, r2 = r - Math.min(2.6, wall * 0.42); g.strokeStyle = i % 2 ? '#3a3e47' : '#30333b'; g.lineWidth = Math.PI * r / n * 0.62; g.lineCap = 'butt'; g.beginPath(); g.moveTo(Math.cos(t) * r1, Math.sin(t) * r1); g.lineTo(Math.cos(t) * r2, Math.sin(t) * r2); g.stroke(); }   // side lugs
      g.lineCap = 'round'; ring(g, inner + wall * 0.42, 0.28, '#464b55'); ring(g, inner + 0.35, 0.5, '#08090b');
      for (const q of [0.4, Math.PI + 0.4]) for (let i = 0; i < 5; i++) { const t = q + i * 0.085, m = inner + wall * 0.24; g.strokeStyle = 'rgba(236,239,241,0.75)'; g.lineWidth = wall * 0.16; g.lineCap = 'butt'; g.beginPath(); g.arc(0, 0, m, t, t + (i % 2 ? 0.035 : 0.055)); g.stroke(); }   // the maker's name, too small to read
      g.lineCap = 'round';
      // rim: dark well, coloured band, bright lip
      ring(g, inner - 0.85, 1.9, mix(L.rim, -0.45)); ring(g, inner - 0.7, 1.1, L.rim); ring(g, inner - 0.25, 0.28, mix(L.rim, 0.6)); ring(g, rim + 0.05, 0.3, mix(L.rim, -0.65));
      { const t = -0.35; g.strokeStyle = '#eceff1'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(Math.cos(t) * rim, Math.sin(t) * rim); g.lineTo(Math.cos(t) * (rim - 1.9), Math.sin(t) * (rim - 1.9)); g.stroke(); }   // valve
    });
    const lace = sheet(size, g => spokes(g, L, hubR + 0.7, rim, ns, 1));
    const blur = sheet(size, g => { const G = g.createRadialGradient(0, 0, hubR, 0, 0, rim); G.addColorStop(0, 'rgba(225,233,238,0.55)'); G.addColorStop(0.5, 'rgba(200,210,216,0.26)'); G.addColorStop(1, 'rgba(190,200,206,0.16)'); g.fillStyle = G; g.beginPath(); g.arc(0, 0, rim, 0, 7); g.fill(); for (let i = 1; i < 6; i++) ring(g, hubR + (rim - hubR) * i / 6, 0.25, 'rgba(255,255,255,0.13)'); });
    // the middle: front = wavy brake disc, rear = sprocket with a disc behind it
    const mid = sheet(size, g => {
      const R = r * (front ? 0.4 : 0.36); g.beginPath(); const N = 90;
      if (front) for (let i = 0; i <= N; i++) { const t = i / N * Math.PI * 2, q = R + Math.sin(t * 9) * 0.45; g.lineTo(Math.cos(t) * q, Math.sin(t) * q); }
      else { const T = 26; for (let i = 0; i < T * 4; i++) { const t = i / (T * 4) * Math.PI * 2, q = R + (i % 4 < 2 ? 0.65 : -0.25); g.lineTo(Math.cos(t) * q, Math.sin(t) * q); } }
      g.closePath(); g.moveTo(R * 0.66, 0); g.arc(0, 0, R * 0.66, 0, Math.PI * 2); g.fillStyle = front ? '#b7c1c8' : mix(L.hub, -0.05); g.fill('evenodd'); g.strokeStyle = '#15171c'; g.lineWidth = 0.3; g.stroke();
      for (let i = 0; i < (front ? 12 : 8); i++) { const t = i / (front ? 12 : 8) * Math.PI * 2, q = R * (front ? (i % 2 ? 0.77 : 0.9) : 0.82); g.fillStyle = '#22252b'; g.beginPath(); g.arc(Math.cos(t) * q, Math.sin(t) * q, front ? 0.36 : 0.55, 0, 7); g.fill(); }
      for (let i = 0; i < 5; i++) { const t = i / 5 * Math.PI * 2; g.strokeStyle = front ? '#8d99a1' : mix(L.hub, -0.25); g.lineWidth = 0.9; g.beginPath(); g.moveTo(Math.cos(t) * hubR, Math.sin(t) * hubR); g.lineTo(Math.cos(t + 0.25) * R * 0.7, Math.sin(t + 0.25) * R * 0.7); g.stroke(); }
      disc(g, hubR + 0.35, '#15171c'); disc(g, hubR, L.hub); disc(g, hubR * 0.68, mix(L.hub, -0.35)); for (let i = 0; i < 6; i++) { const t = i / 6 * Math.PI * 2; g.fillStyle = '#eceff1'; g.beginPath(); g.arc(Math.cos(t) * hubR * 0.84, Math.sin(t) * hubR * 0.84, 0.3, 0, 7); g.fill(); }
    });
    const shine = sheet(size, g => {   // from the top left, always
      const arc = (q, w, a, b, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.arc(0, 0, q, a, b); g.stroke(); };
      arc(inner + wall * 0.6, wall * 0.3, -2.7, -1.5, 'rgba(255,255,255,0.07)'); arc(inner + wall * 0.62, wall * 0.12, -2.5, -1.7, 'rgba(255,255,255,0.13)'); arc(inner - 0.7, 0.7, -2.55, -1.75, 'rgba(255,255,255,0.8)'); arc(inner - 0.7, 0.55, 0.6, 1.3, 'rgba(255,255,255,0.32)'); arc(inner + wall * 0.5, wall * 0.9, 0.5, 2.3, 'rgba(0,0,0,0.2)');
      disc(g, 1.15, '#15171c'); disc(g, 0.85, '#cfd8dc'); g.fillStyle = '#fff'; g.beginPath(); g.arc(-0.25, -0.28, 0.28, 0, 7); g.fill();   // axle nut
    });
    // stacked up: from sharp spokes (0) to a shimmer (3), picked by speed
    const stack = l => sheet(size, g => l.forEach(([c, a]) => { g.globalAlpha = a; g.drawImage(c, -size, -size, c.width / Q, c.height / Q); }));
    return { size, spun: [0, 0.35, 0.7, 1].map(b => stack([[blur, b], [lace, 1 - b * 0.8], [mid, 1], [wheel, 1]])), shine };
  }
  function draw(x, y, r, spin, bike, front, speed = 0) {
    const t = ctx.getTransform(), q = Math.hypot(t.a, t.b) > 2.4 ? 6 : 2.5, k = bike.id + '|' + r + (front ? 'f' : 'r') + q; let S = cache.get(k); if (!S) { Q = q; cache.set(k, S = build(bike, r, front)); }
    const z = S.size, put = c => ctx.drawImage(c, -z, -z, z * 2, z * 2);
    ctx.save(); ctx.translate(x, y); ctx.save(); ctx.rotate(spin % (Math.PI * 2));
    put(S.spun[clamp(Math.round((speed - 4) / 2.2), 0, 3)]); ctx.restore(); put(S.shine); ctx.restore();
  }
  return { draw };
})();
