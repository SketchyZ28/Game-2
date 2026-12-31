// =========================================================
// BODIES.JS - real bodies for Amelia, Tommy, Buddy Dude and the Masked Maniac, the same ones as in Ultimate Random Smashers
// (Game-4, js/bodies.js), posed on a bike. The arms, legs and tails between the two marks are copied from there. The bodies are drawn
// here from the side, because on a bike they face forward. The rest puts it where the rider's hips, shoulders, hands and feet are. Their heads are in riders.js. Load after riders.js.
// =========================================================
const Bodies = (() => {
  const LINE = '#15131a', K1 = 0.46, seen = {};
  // the thin outlines from Smashers (its lines.js), for this file only
  const dark = c => typeof c === 'string' && c[0] === '#' && c.length === 7 && (seen[c] ?? (seen[c] = (n => (n >> 16) * 0.2126 + (n >> 8 & 255) * 0.7152 + (n & 255) * 0.0722 < 92)(parseInt(c.slice(1), 16))));
  function ink(mode) { const w = ctx.lineWidth, q = 1 - K1; if (w >= 0.8 && (mode === 'all' || dark(ctx.strokeStyle))) ctx.lineWidth = mode === 'under' ? w - Math.min(w * q * 0.45, q * 3.4) : Math.max(Math.min(w, 0.75), w - Math.min(w * q, q * 5.6)); ctx.stroke(); ctx.lineWidth = w; }
  const trace = pts => { ctx.beginPath(); pts.forEach((p, i) => p.length === 2 ? (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])) : ctx.quadraticCurveTo(p[0], p[1], p[2], p[3])); };
  function shape(pts, fill, lw = 1.6, line = LINE) { trace(pts); ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = line; ctx.lineJoin = 'round'; ink('all'); } }
  const dot = (x, y, r, c, lw = 0) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = c; ctx.fill(); if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = LINE; ink('all'); } };
  const stroke = (pts, c, w) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; trace(pts); ink('under'); };
  const lit = (y0, y1, a, b) => { const g = ctx.createLinearGradient(-8, y0, 8, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
  const hip = { now: true, wag() {}, draw() {} };   // (in Smashers the near leg and the tail are drawn from inside the body. Here limb() and tail() are called in order)

  // ======== copied from Smashers ========
  const FURRY = {   // fur, dark, light, line, how thick, claws
    amelia: { fur: '#7a6650', hi: '#957f64', dark: '#4a3a2b', light: '#cdb492', paw: '#f8f5ee', line: '#1c1712', dark2: '#66543f', w: 0.92 },
    tommy: { fur: '#949ba3', hi: '#b2b9c0', dark: '#616970', light: '#e4e7ea', line: '#1d2024', dark2: '#747b84', w: 1.16 },
    buddy: { fur: '#90c3f2', hi: '#b4dafb', dark: '#4f8de0', light: '#e2f2ff', line: '#1b449e', dark2: '#6ba4e2', w: 1 }
  };
  function hunk(pts, F, fl, inner, open) {   // open: only draw this much of the outline, so fur runs into fur
    shape(pts, fl || F.dark2, 0); if (!fl) { ctx.save(); ctx.beginPath(); pts.forEach((p, i) => p.length === 2 ? (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])) : ctx.quadraticCurveTo(p[0], p[1], p[2], p[3])); ctx.closePath(); ctx.clip(); ctx.save(); ctx.translate(2.6, -0.8); shape(pts, F.fur, 0); ctx.restore(); inner(); ctx.restore(); } if (open) stroke(open, F.line, 1.8); else shape(pts, null, 1.8, F.line);
  }
  const surf = (x, y, r, a = 0, c1 = '#ff5a6e') => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); for (let i = 0; i < 5; i++) { ctx.rotate(1.2566); ctx.beginPath(); ctx.ellipse(0, -r * 0.62, r * 0.42, r * 0.6, 0, 0, 7); ctx.fillStyle = c1; ctx.fill(); } dot(0, 0, r * 0.3, '#ffe14d'); ctx.restore(); };   // a flower for the shirt
  const TEAL = ['#17a398', '#0f7a78', '#4fd0c0'], SHORTS = ['#ff8a3c', '#d9641c', '#fff1d8'];
  const claw = (x, y, L, a, K) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); shape([[-1.5, 0], [-1.3, L * 0.55, 1.5, L], [1.9, L * 0.45, 1.6, 0]], '#fbfdff', 1, K); ctx.restore(); };   // hooked, like the real thing
  function buff(u, l, a2, wr, leg, F, fl, o) {
    const B = F === FURRY.buddy, K = F.line, D = F.dark, H = F.hi, band = (y, x0, x1) => B ? 0 : stroke([[x0, y - 1], [(x0 + x1) / 2 + 2, y + 2.4, x1 + 6.4, y - 0.4]], D, 2.1);
    const wide = (q, k) => q.map(p => p.map((v, i) => i % 2 ? v : v * k)), low = wide(leg ? [[-4.8, -3], [4.8, -3], [6.4, l * 0.35, 3.8, l + 1], [-3.8, l + 1], [-4.4, l * 0.75], [-10, l * 0.36, -4.8, -3]] : [[-4.6, -3], [4.6, -3], [8.6, l * 0.24, 3.7, l + 1], [-3.7, l + 1], [-7.6, l * 0.34, -4.6, -3]], leg ? (B ? 0.92 : 1.1) : B ? 0.74 : 0.8);
    const up = wide(leg ? [[-7.6, -2], [-5, -8.6, 1, -8.6], [8.4, -8.8, 9.4, -2], [10.6, u * 0.5, 5, u - 1], [0, u + 5.4, -4.8, u - 1], [-9.6, u * 0.5, -7.6, -2]] : [[-6.6, -1], [-6.6, -8.4, 0.4, -8.4], [7.6, -8, 6.6, 0.4], [10.6, u * 0.56, 4.6, u - 1], [0, u + 5, -4.6, u - 1], [-8.4, u * 0.52, -6.6, -1]], leg ? (B ? 0.96 : 1.17) : B ? 0.72 : 0.78);
    ctx.save(); ctx.translate(0, u); ctx.rotate(a2); hunk(low, F, fl, () => { band(l * 0.26, -9, -1.6); band(l * 0.58, -7, -1); stroke(leg ? [[-1.6, l * 0.1], [-4.6, l * 0.45, -1.4, l * 0.74]] : [[1.2, l * 0.02], [4.4, l * 0.32, 1.6, l * 0.72]], F.dark2, 1.5); stroke(leg ? [[2.6, l * 0.1], [3.6, l * 0.4, 2.2, l * 0.8]] : [[4.2, l * 0.08], [5.6, l * 0.24, 4, l * 0.5]], H, 1.6); }); ctx.restore();
    hunk(up, F, fl, () => { band(u * 0.34, -10, -2); band(u * 0.66, -9, -2); if (leg) { stroke([[0.6, u * 0.12], [4.6, u * 0.42, 1.4, u * 0.86]], F.dark2, 1.6); stroke([[5, u * 0.08], [7.4, u * 0.36, 4.6, u * 0.66]], H, 1.9); } else { stroke([[-5.4, u * 0.2], [1.2, u * 0.42, 6.2, u * 0.02]], F.dark2, 1.7); stroke([[1, u * 0.4], [6.4, u * 0.56, 2.4, u * 0.9]], F.dark2, 1.5); stroke([[-1.6, -5.4], [3.4, -6.4, 4.6, -2.4]], H, 2); } }, leg && hip.now ? wide([[8.2, -6], [11.2, u * 0.4, 5, u - 1], [0, u + 5.4, -4.8, u - 1], [-8.6, u * 0.62, -7.6, u * 0.3]], 1.17) : null);   // shoulder cap, then the bicep under it
    if (B) {   // sleeve or shorts leg, over the fur
      const C = leg ? SHORTS : TEAL, y1 = leg ? u * 0.74 : u * 0.72, P = leg ? [[-9.6, -7], [-3, -11, 5, -10.4], [9.6, -8, 10.4, -1], [12, y1 * 0.55, 10.4, y1], [0, y1 + 3, -9.4, y1], [-11, y1 * 0.5, -9.6, -7]] : [[-6.4, 0], [-6.6, -8, 0.4, -8.2], [7, -8, 7, 0], [9.4, y1 * 0.6, 8.6, y1], [0, y1 + 2.6, -8, y1], [-8, y1 * 0.5, -6.4, 0]], cut = P.slice(leg ? 2 : 0);
      hunk(P, { ...F, fur: C[0], dark2: C[1] }, fl, () => { if (leg) { shape([[4.4, -12], [8.4, -12], [8, y1 + 4], [3.4, y1 + 4]], C[2], 0); stroke([[5.8, -12], [5.6, y1 + 4]], '#17a398', 1.4); surf(-3.4, y1 * 0.42, 5, 0.4, '#ffd24a'); stroke([[-10, y1 - 2.4], [0, y1 + 0.6, 11, y1 - 2.4]], C[1], 1.2); } else { surf(1.6, y1 * 0.3, 4.6, 0.5); stroke([[-9, y1 - 2.2], [0, y1 + 0.4, 9, y1 - 2.2]], C[2], 1.5); } }, leg && hip.now ? [[9.7, -5], [12, y1 * 0.55, 10.4, y1], [0, y1 + 3, -9.4, y1], [-10.6, y1 * 0.7, -10.2, y1 * 0.4]] : null);
    }
    ctx.translate(0, u); ctx.rotate(a2); if (leg && !fl && !B) { ctx.beginPath(); ctx.arc(1.2, 0.4, 3.4, -1.2, 1.5); ctx.strokeStyle = F.dark2; ctx.lineWidth = 1.5; ink(); } ctx.translate(0, l); ctx.rotate(wr);
    if (leg && B) {   // big rabbit feet: a heel, a long foot, round toes
      hunk([[-6, -5], [0, -7, 5, -4.6], [13, -4.6, 18, -2.6], [23.4, -1, 22.4, 2.6], [21.4, 5, 18, 5], [-5, 5], [-9.6, 4, -8.8, -0.6], [-8, -4, -6, -5]], { ...F, fur: F.fur, dark2: F.dark2 }, fl, () => { shape([[-9, 3], [7, 1.6, 24, 3], [24, 8], [-9, 8]], F.light, 0); }); if (!fl) for (const q of [14.4, 18.4]) stroke([[q, -1.4], [q - 1.2, 1.4, q, 4]], K, 1.4); return;
    }
    // one outline round the whole paw: every piece is drawn fat and dark first, then filled on top, so the lines inside vanish
    const el = (x, y, rx, ry, a, c, g = 0) => { ctx.beginPath(); ctx.ellipse(x, y, rx + g, ry + g, a, 0, 7); ctx.fillStyle = c; ctx.fill(); }, SH = '#b4bac2';
    if (leg) {   // back paw: ankle, long foot, toes, a claw on each
      const toes = [[12.6, -1.9, 3.7, 2.5], [12.8, 2.9, 3.9, 2.3], [14.6, 0.5, 3.9, 2.4]], foot = [[-6.8, -4], [0, -7, 5, -4.6], [10, -4.6, 12.6, -2.4], [13, 5, 6, 5], [-6.4, 5], [-10, 1.6, -6.8, -4]]; for (const [x, y, a] of [[15, -2.4, -1.62], [15.4, 3, -1.36], [17, 0.6, -1.5]]) claw(x, y, 6.6, a, K);
      shape(foot, K, 3, K); for (const [x, y, rx, ry] of toes) el(x, y, rx, ry, 0, K, 0.9); shape(foot, fl || F.light, 0); for (const [x, y, rx, ry] of toes) el(x, y, rx, ry, 0, fl || F.light);
      if (!fl) { stroke([[-6.4, 3.4], [4, 3.4]], SH, 2); for (const y of [-0.8, 1.8]) stroke([[11, y + 0.1], [14.8, y]], K, 1.3); }
    } else if (B) { const r = o.hit ? 7 : 5.8; if (!fl) { ctx.save(); ctx.lineCap = 'butt'; shape([[-3.2, -3.4], [3.2, -3.4], [3.2, -0.2], [-3.2, -0.2]], '#ff5a6e', 1.2, K); ctx.restore(); } dot(0, 3, r, fl || F.dark2, 1.7); if (!fl) dot(0.8, 2.3, r - 1.5, F.fur); ctx.beginPath(); ctx.ellipse(-r * 0.62, 2.4, 2.1, 3.4, 0.5, 0, 7); ctx.fillStyle = fl || F.fur; ctx.fill(); ctx.strokeStyle = K; ctx.lineWidth = 1.4; ink(); if (!fl) for (const q of [-0.6, 2.6]) stroke([[q, r - 0.4], [q + 0.2, r + 2.4]], K, 1.2); }
    else {   // front paw: a pad, a thumb claw, three toes
      const r = o.hit ? 6.8 : 5.7, L = o.hit ? 11 : 6.4, toes = [-1, 1, 0].map(q => [q * r * 0.66, r * 0.6 + 2 + (q ? 0 : 1.4), q * -0.24]); claw(-r * 0.7, 1.4, L * 0.7, 0.75, K); for (const [x, y, a] of toes) claw(x, y + 1.6, L, a, K);
      el(0, 2, r, r, 0, K, 0.9); for (const [x, y, a] of toes) el(x, y, r * 0.42, r * 0.56, a, K, 0.9); el(0, 2, r, r, 0, fl || SH); for (const [x, y, a] of toes) el(x, y, r * 0.42, r * 0.56, a, fl || F.light); if (!fl) { el(0.7, 1.6, r - 1.4, r - 1.2, 0, F.light); for (const q of [-1, 1]) stroke([[q * r * 0.32, r * 0.62 + 1.4], [q * r * 0.36, r * 1.02 + 2.2]], K, 1.3); }
    }
  }
  const MASK9 = {   // armor for the Masked Maniac: shoulder plate, arm guards, and boots worth stomping in
    K: '#0e0f18', P: { fur: '#5a2a92', dark2: '#3a1766', line: '#0e0f18' }, D: { fur: '#343a5a', dark2: '#1e2134', line: '#0e0f18' }, G: '#f2c12e',
    top(leg, u, fl, o) { if (leg || !o.front) return; const M = MASK9; hunk([[-7.4, 2.4], [-8.6, -8.4, 0, -9.4], [8.8, -8.6, 7.8, 2.4], [0, 5.4, -7.4, 2.4]], M.P, fl, () => { stroke([[-3, -6.4], [1, -7.6, 4.6, -5]], '#9a62d8', 1.6); }); stroke([[-7, 2], [0, 5, 7.4, 2]], fl || M.G, 2); },
    low(leg, l, fl, t) { const M = MASK9; if (!leg) { hunk([[-5, l * 0.22], [5, l * 0.22], [6, l * 0.5, 4.6, l * 0.96], [-4.6, l * 0.96], [-6, l * 0.5, -5, l * 0.22]], M.P, fl, () => { stroke([[1.6, l * 0.3], [2.6, l * 0.55, 1.6, l * 0.86]], '#9a62d8', 1.5); }); for (const q of [0.24, 0.94]) stroke([[-5, l * q], [5, l * q]], fl || M.G, 1.8); return; }
      hunk([[-6.4, -1.4], [-4, -6, 1, -6.6], [6.6, -6, 6.8, -0.6], [7, l * 0.5, 5.4, l + 1], [-5.4, l + 1], [-7.6, l * 0.45, -6.4, -1.4]], M.D, fl, () => { shape([[1.4, -7], [7, -4], [6, l + 2], [2.6, l + 2]], '#454c74', 0); });   // tall shaft with a knee point
      shape([[-6.8, -1.6], [0, 1.6, 7, -1.4], [6.8, 2.4], [0, 5.2, -7, 2.2]], fl || M.P.fur, 1.4, M.K); stroke([[-6.4, -1.4], [0, 1.8, 6.6, -1.2]], fl || M.G, 1.5); shape([[-1.6, -6.4], [1.4, -10.4], [4.6, -6.2], [1.6, -2.6]], fl || M.G, 1.3, M.K); if (!fl) { stroke([[-6.6, l * 0.72], [6, l * 0.72]], '#14151f', 3.4); shape([[0.6, l * 0.72 - 2], [4.6, l * 0.72 - 2], [4.6, l * 0.72 + 2], [0.6, l * 0.72 + 2]], M.G, 1, M.K); } },
    boot(fl, t) { const M = MASK9; ctx.translate(0, -2.2); shape([[-7.6, 3.4], [15.4, 3.4], [15, 7], [-8, 7]], fl || '#14151f', 1.6, M.K); if (!fl) { stroke([[-6, 5.3], [13.6, 5.3]], '#2f7fe0', 1.9); stroke([[-4.6, 5.3], [12.4, 5.3]], '#9adcff', 0.8); }   // blue light in the tread
      hunk([[-6.4, -4], [0, -6, 5.4, -4.2], [11, -3.4, 15.8, 3.6], [-7.4, 3.6], [-8.4, 0, -6.4, -4]], M.D, fl, () => { stroke([[-2, -5], [4, 0, 3, 5]], '#14151f', 1.4); stroke([[4, -3], [8.6, -2, 10.6, 0.6]], '#6a73a4', 1.5); });
      shape([[8, -2.4], [13.4, -1.4, 18, 3.8], [8.6, 3.8], [9.6, 0.6, 8, -2.4]], fl || M.G, 1.5, M.K); shape([[-6.6, -3], [-8.4, 0, -7.8, 3.6], [-3.8, 3.6], [-3.6, -1.4]], fl || M.P.fur, 1.4, M.K); shape([[-7.4, -1.6], [-12.6, -3.4], [-7.8, 1.6]], fl || M.G, 1.2, M.K); }   // toe cap, heel guard, spur
  };
  const bar = (pts, c, w, line, e = 3) => { stroke(pts, line, w + e); stroke(pts, c, w); };
  function tail9(c, f, v, t, lean) {
    const F = FURRY[c.hero], fl = null, b = Math.min(1, v.speed / 8), C = fl || F.fur; if (c.hero === 'buddy') { dot(-15 - b * 2, -36 + Math.sin(t * 0.3) * 0.8, 7.4, fl || '#f4faff', 1.7); return; }
    const big = c.hero === 'tommy', s = Math.sin(t * (c.hero === 'amelia' ? 0.11 : 0.06)), W = big ? 10 : 7.4, P = [[big ? -8.6 : -6.4, -36], [-25 - b * 8, -31 - s * 2.4], [-32 - b * 7, -50 - s * 5 + b * 21], [-27 - b * 30 + s * 6 * (1 - b), -75 + b * 41 + s * 5 * b]], q = k => { const u = 1 - k; return [0, 1].map(i => u * u * u * P[0][i] + 3 * u * u * k * P[1][i] + 3 * u * k * k * P[2][i] + k * k * k * P[3][i]); };
    const N = 16, A = [], B2 = [], M = []; for (let i = 0; i <= N; i++) { const k = i / N, [x, y] = q(k), [x2, y2] = q(Math.min(1, k + 0.02)), [x1, y1] = q(Math.max(0, k - 0.02)), d = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / d, ny = (x2 - x1) / d, h = W * 0.5 * (1 + 0.42 * Math.max(0, 1 - k * 3.2)); A.push([x + nx * h, y + ny * h]); B2.push([x - nx * h, y - ny * h]); M.push([x, y, nx, ny, h]); }
    const e = M[N], tip = [[e[0] + e[2] * e[4] - e[3] * -e[4] * 0.9, e[1] + e[3] * e[4] - e[2] * e[4] * 0.9], [e[0] - e[2] * e[4] - e[3] * -e[4] * 0.9, e[1] - e[3] * e[4] - e[2] * e[4] * 0.9]], round = [[tip[0][0], tip[0][1], (tip[0][0] + tip[1][0]) / 2, (tip[0][1] + tip[1][1]) / 2], [tip[1][0], tip[1][1], B2[N][0], B2[N][1]]];
    hunk([...A, ...round, ...[...B2].reverse(), [M[0][0] + W * 0.62, M[0][1] + 1, A[0][0], A[0][1]]], F, fl, () => { for (const i of [5, 7, 9, 11, 13]) { const [x, y, nx, ny, h] = M[i]; stroke([[x + nx * h * 1.1, y + ny * h * 1.1], [x - nx * h * 1.1, y - ny * h * 1.1]], F.dark, 2.6); } stroke([[M[14][0], M[14][1]], [M[N][0], M[N][1]], [(tip[0][0] + tip[1][0]) / 2, (tip[0][1] + tip[1][1]) / 2]], F.dark, W * 1.3); }, [...A.slice(big ? 2 : 1), ...round, ...[...B2.slice(big ? 2 : 1)].reverse()]);   // no outline at the root, so the fur runs on into his back
  }
  function catLimb(c, u, l, a2, wr, isLeg, F, o) {   // Amelia: slim arms and legs, stripes, paws
    const fl = null;
    const B = c.hero === 'buddy', C = fl || F.fur, D = fl || F.dark, W = (isLeg ? 10.4 : 8.6) * F.w, K = F.line, shorts = B && isLeg, stripe = (q, n) => { if (fl || B) return; for (let i = 0; i < n; i++) stroke([[-W * 0.46, q + i * 4.6], [0, q + 1.4 + i * 4.6, W * 0.3, q + i * 4.6]], D, 1.9); };
    if (isLeg && !B) { shape([[-6, -2], [-4, -7.4, 1, -7.2], [6.6, -7, 6.8, -1], [7.2, u * 0.55, W * 0.45, u], [-W * 0.45, u], [-7, u * 0.5, -6, -2]], C, hip.now ? 0 : 1.7, K); if (hip.now) { stroke([[6.3, -4], [7.8, u * 0.5, W * 0.45, u]], K, 1.7); stroke([[-W * 0.45, u], [-6.4, u * 0.7, -6.2, u * 0.34]], K, 1.7); } if (!fl) stroke([[3.6, -5.6], [5.4, 0, 3.6, u * 0.6]], F.hi, 1.6); } else bar([[0, 0], [0, u]], C, W, K); stripe(u * 0.32, 2); if (shorts) { shape([[-W * 0.86, -4], [W * 0.86, -4], [W * 0.95, u * 0.78], [-W * 0.95, u * 0.78]], fl || '#ff8a3c', 1.7, K); if (!fl) { stroke([[-W * 0.8, u * 0.62], [W * 0.8, u * 0.62]], '#fff', 2); dot(-1, u * 0.22, 2.2, '#ffe14d'); } }
    ctx.translate(0, u); ctx.rotate(a2); bar([[0, 0], [0, l - 1]], C, W * 0.84, K); stroke([[0, -2], [0, 2]], C, W * 0.84); stripe(l * 0.2, 2); ctx.translate(0, l); ctx.rotate(wr);
    if (isLeg) { const n = B ? 21 : 13; shape([[-6, -4], [4, -5], [n, -3, n, 2.4], [n, 4.8, n - 3, 4.8], [-6, 4.8], [-9, 1, -6, -4]], fl || (B ? F.fur : F.paw), 1.7, K); if (!fl) { for (const q of [n - 8, n - 4]) stroke([[q, 0.6], [q + 0.8, 4]], K, 1.1); if (B) dot(1, 1.6, 2.6, F.light); } }
    else { const r = (o.hit ? 7.6 : 6.4) * (B ? 0.95 : F.w); dot(0, 2.4, r, fl || (B ? F.fur : F.paw), 1.7); if (!fl) { for (const q of [-2.4, 1.4]) stroke([[q, r - 1.4], [q, r + 1.2]], K, 1); if (!B && o.front && (o.hit || c.id === 'amelia')) for (const q of [-3.6, 0, 3.6]) shape([[q - 1.3, r + 1], [q + 1.3, r + 1], [q + 0.3, r + (o.hit ? 9 : 5)]], '#fff', 0.9, K); } }
  }
  function suitLimb(u, l, a2, wr, isLeg) {   // the Maniac's suit under his armor
    const C = ['#4b2478', '#23263a', '#15161f', '#2c3050', '#23263a', '#121320'], W2 = (isLeg ? 10.5 : 9.5) * 0.95 / 2;
    shape([[-W2, -1], [0, -W2 * 1.2, W2, -1], [W2 * 0.85, u], [-W2 * 0.85, u]], C[isLeg ? 3 : 0]); ctx.translate(0, u); ctx.rotate(a2); shape([[-W2 * 0.85, -1], [W2 * 0.85, -1], [W2 * (isLeg ? 0.8 : 1), l], [-W2 * (isLeg ? 0.8 : 1), l]], C[isLeg ? 4 : 1]); dot(0, 0, W2 * 0.75, C[isLeg ? 3 : 0], 1.2);
    ctx.translate(0, l); ctx.rotate(wr); if (isLeg) shape([[-W2 - 1, -3], [W2 + 0.5, -3], [W2 + 5, 1.5, W2 + 6, 4.6], [-W2 - 1.5, 4.6]], C[5]); else { dot(0, 2, W2 * 1.05 + 0.6, C[2], 1.4); for (const q of [-2.6, 0.4, 3.2]) dot(q, 5, 1, '#f2c12e'); }
  }
  // ======== end of the copied part ========

  const S = 0.68;   // Smashers draws them bigger
  const hero = r => r.head === 'bunny' ? 'buddy' : r.head, has = r => hero(r) === 'maniac' || !!FURRY[hero(r)];
  // one arm or leg from a, bending at b, to c. turn: which way the foot points (0 = along the bike)
  function limb(r, isLeg, a, b, c, near, turn = 0) {
    const h = hero(r), F = FURRY[h], C = { hero: h, id: h }, ang = (p, q) => Math.atan2(p[0] - q[0], q[1] - p[1]), a1 = ang(a, b), a2 = ang(b, c) - a1, u = Math.hypot(b[0] - a[0], b[1] - a[1]) / S, l = Math.hypot(c[0] - b[0], c[1] - b[1]) / S, wr = isLeg ? turn - a1 - a2 : 0, o = { front: near };
    ctx.save(); ctx.translate(a[0], a[1]); ctx.scale(S, S); hip.now = near && isLeg; ctx.lineJoin = 'round'; ctx.rotate(a1);
    if (h === 'maniac') { ctx.save(); suitLimb(u, l, a2, wr, isLeg); ctx.restore(); MASK9.top(isLeg, u, null, o); ctx.translate(0, u); ctx.rotate(a2); MASK9.low(isLeg, l, null, 0); ctx.translate(0, l); ctx.rotate(wr); if (isLeg) MASK9.boot(null, 0); }
    else if (h === 'amelia') catLimb(C, u, l, a2, wr, isLeg, F, o); else buff(u, l, a2, wr, isLeg, F, null, o);
    ctx.restore();
    if (!near) { ctx.save(); ctx.strokeStyle = 'rgba(8,8,20,0.3)'; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = (isLeg ? 8 : 6.4) * (h === 'amelia' ? 0.85 : 1); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.stroke(); ctx.restore(); }   // the far side is in shade
  }
// ---- the body from the side ----
  // In Smashers the chest is turned toward you. On a bike they face forward and only the head looks at you, so here +x is the front:
  // pale fur down the front edge, stripes coming round from the back, and whatever they wear round the neck sits under the chin (neckwear).
  // Hips at 0, shoulders at -34.
  function side(r, speed, t) {
    const h = hero(r), F = FURRY[h], br = Math.sin(t * 0.06) * 0.4, sw = Math.sin(t * 0.09) * 0.8 - Math.min(4, speed * 0.4);
    if (h === 'tommy' || h === 'amelia') {
      const T = h === 'tommy', w = T ? 1 : 0.84, q = p => p.map(a => a.map((v, i) => i % 2 ? v : v * w)), L = T ? '#a4abb4' : '#b59a76';
      const P = T ? [[-8.6, 1], [-12.4, -8, -12.6, -20], [-12.4, -31, -5, -35.6], [5, -36.4], [12.6, -33.6, 14 + br, -26], [14.8 + br, -18.6, 11, -14.4], [9.8, -6, 11, 1], [5, 6.4, -2, 5.6], [-7.8, 4.8, -8.6, 1]] : [[-8.6, 1], [-12.6, -9, -11.8, -20], [-11, -31, -5, -35.6], [5, -36.4], [11.6, -33, 12.4 + br, -25], [12, -14, 12.6 + br, -8], [12.6, -2, 10, 2], [5, 6.4, -2, 5.6], [-7.8, 4.8, -8.6, 1]];
      hunk(q(P), F, null, () => {
        shape(q([[4, -38], [18, -38], [18, 8], [3.4, 8], [6.6, 0, 4.6, -8], [3.4, -15, 5.6, -21], [7, -28, 4, -38]]), F.light, 0);   // the pale front
        // stripes like a rainbow (Sketchy's drawing): arcs one inside the other, following the curve of the back, open toward the front
        const Z = T ? '#474e56' : '#3b2d20'; stroke(q([[-3.2, -5], [-9.6, -8.6, -8.3, -16.2], [-6.8, -24, 1.8, -27]]), Z, 2.5); stroke(q([[1, -8.4], [-3.8, -11.2, -3, -16.2], [-2, -20.8, 4, -21.8]]), Z, 2.3);
        if (T) { stroke(q([[4.6, -17.6], [8.6, -13.8, 14, -17]]), L, 1.7); for (const y of [-10.4, -6, -1.6]) stroke(q([[6, y], [8.4, y + 1.5, 12, y - 0.2]]), L, 1.4); stroke(q([[7, -30], [11, -29.4, 12.2, -25]]), '#ffffff', 1.6); }
        else for (const [a, b] of [[8, -28], [10.6, -22], [8, -16], [10.4, -10], [8, -4]]) stroke(q([[a - 1.6, b], [a, b + 3], [a + 1.6, b - 0.2]]), '#ead8bc', 1.4);   // fluff
      }); return;
    }
    if (h === 'buddy') {
      const K = F.line, T0 = { ...F, fur: TEAL[0], dark2: TEAL[1] };
      hunk([[-9, 0], [-12, -14, -10.6, -25], [-9, -33, -4, -36], [5, -36.4], [11, -32, 11.4, -24], [11, -14, 12.4, -7], [12, 0, 9, 3], [0, 5, -9, 0]], F, null, () => { shape([[4, -38], [16, -38], [16, 8], [4, 8]], F.light, 0); stroke([[7, -17], [9.6, -14.8, 13, -17]], '#b9d8f2', 1.6); stroke([[8.4, -9.4], [10, -8.6, 12, -9.6]], '#b9d8f2', 1.4); });
      hunk([[-10.4, -5], [11.8, -5], [12.6, 1, 10.6, 6], [0, 9, -9.6, 6], [-12, 1, -10.4, -5]], { ...F, fur: SHORTS[0], dark2: SHORTS[1] }, null, () => {}); hunk([[-10.8, -7.4], [0, -5.4, 12.2, -7.6], [12.4, -3], [0, -0.8, -11, -2.8]], { ...F, fur: SHORTS[2], dark2: '#dcc6a0' }, null, () => {});
      for (const [a, b] of [[7.4, 5.2], [9.4, 3.4]]) { stroke([[9, -4.2], [a + sw * 0.3, 0, a + sw * 0.6, b]], K, 2.6); stroke([[9, -4.2], [a + sw * 0.3, 0, a + sw * 0.6, b]], '#fff', 1.3); }   // drawstring
      // the shirt: closed over his back, hanging open down the front, the tail of it blowing back
      hunk([[-5, -36.6], [-11.6, -33, -12, -25], [-14 + sw * 0.6, -12, -14.4 + sw, 1.4], [-5 + sw * 0.6, 4.4, 5 + sw * 0.3, 1], [7.6, -10, 6.2, -20], [6, -30, 8.4, -36]], T0, null, () => { surf(-6.6, -27, 5.4, 0.2); surf(1.6, -17, 4.8, 0.8, '#ffd24a'); surf(-8 + sw * 0.5, -10.6, 5.6, 0.9, '#fff1d8'); surf(1.4 + sw * 0.4, -4.6, 4, 0.3); stroke([[-15 + sw, -0.8], [-5 + sw * 0.6, 2.2, 5 + sw * 0.3, -1.2]], TEAL[2], 1.3); stroke([[7.2, -34], [4.8, -28, 5.2, -20], [6.4, -10, 3.9, 0]], TEAL[2], 1.2); });
      return;
    }
    const K = '#0e0f18', G = '#f2c12e';   // the Maniac: slim suit, mantle over the shoulder, a strap across the ribs, sash
    hunk([[-8.6, 1], [-11.4, -12, -10.6, -26], [-9, -33, -4, -35.6], [5, -36], [11.4, -33, 12, -26], [12, -16, 10, -9], [9.6, -3, 9.6, 1]], { fur: '#343a5a', dark2: '#1c1e2e', line: K }, null, () => { shape([[8, -36], [15, -36], [15, 3], [7.4, 3], [9.4, -14, 8, -36]], '#454c74', 0); stroke([[3, -13], [6.4, -11.4, 10, -13.4]], '#14151f', 1.4); stroke([[3.4, -8], [6.4, -6.6, 9.4, -8.2]], '#14151f', 1.3); });
    stroke([[-11, -13], [0, -11, 11.4, -20]], '#120f1c', 3.8); stroke([[-11, -13], [0, -11, 11.4, -20]], '#7a42b0', 1.6);
    hunk([[-4, -36.4], [-11.6, -33, -12.4, -25], [-8.4, -20.4], [-5, -23.4], [-1, -17], [3.4, -22.4], [7.4, -18.6], [13, -25.6], [12.6, -33, 6, -36.6]], { fur: '#5a2a92', dark2: '#3a1766', line: K }, null, () => {}); stroke([[-11.8, -25.2], [-8.4, -21.6], [-5, -24.6], [-1, -18.4], [3.4, -23.6], [7.4, -19.8], [12.4, -26]], G, 1.5);
    dot(10.4, -26.4, 3.9, '#14171d'); dot(10.4, -26.4, 2.7, r.color); dot(9.6, -27.4, 0.9, '#ffffff');   // the gem, on his chest
    shape([[-8.8, -2], [9.8, -2], [11, 7], [2, 5], [-9.4 + sw * 0.4, 9]], '#5a2a92', 1.4, K); shape([[4.6, -4], [11, -4], [11, 3], [4.6, 3]], G, 1.3, K);
  }
  const chestOf = (r, a, b, speed, t) => { ctx.save(); ctx.translate(a[0], a[1]); ctx.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2); ctx.scale(S, Math.hypot(b[0] - a[0], b[1] - a[1]) / 34); ctx.lineJoin = 'round'; hip.now = true; side(r, Math.min(8, speed), t); ctx.restore(); };
  // round the neck, just under the chin. a = shoulders, b = middle of the head. Drawn before the head, so the chin sits over it
  function neckwear(r, a, b, t) {
    const h = hero(r), F = FURRY[h], ang = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2; ctx.save(); ctx.translate(a[0], a[1]); ctx.rotate(ang); ctx.scale(S, S); ctx.lineJoin = 'round'; const sg = Math.sin(t * 0.13) * 0.7;
    if (h === 'maniac') { shape([[-5, -10], [5, -10], [6, 3], [-6, 3]], '#1b1f26', 1.4, '#0e0f18'); for (const [q, a2, n] of [[-6.4, -0.5, 7], [6.6, 0.5, 7.4], [-2.4, -0.18, 8.4], [2.4, 0.18, 8.4]]) { ctx.save(); ctx.translate(q, 1.4); ctx.rotate(a2); shape([[-2.7, 0], [0, -n], [2.7, 0]], '#f2c12e', 1.1, '#0e0f18'); ctx.restore(); } shape([[-9.4, -0.4], [0, 3.4, 9.6, -0.6], [10, 3], [0, 7, -9.8, 3.2]], '#5a2a92', 1.3, '#0e0f18'); stroke([[-9, 0.6], [0, 4.2, 9.2, 0.4]], '#f2c12e', 1.2); ctx.restore(); return; }
    // the neck itself, wide enough to join the head to the shoulders
    shape([[-7, -9], [7, -9], [7.6, 0, 9, 4], [0, 7, -8.6, 4], [-7.4, 0, -7, -9]], F.fur, 0); stroke([[-7, -9], [-7.4, -1, -8.8, 3.6]], F.line, 1.7); stroke([[7, -9], [7.4, -1, 9.2, 3.4]], F.line, 1.7);
    if (h === 'buddy') { stroke([[-7, -1], [1, 4.6, 7.8, -0.6]], F.line, 2.6); stroke([[-7, -1], [1, 4.6, 7.8, -0.6]], '#e8cf9a', 1.3); shape([[5, 1.6], [8.6, 0.6], [8.2 + sg, 7.4]], '#ffffff', 1.2, F.line);   // shark tooth
      shape([[-8, -2.4], [-3, 1], [-5.4, 8], [-11.6, 5.6], [-10.4, 1]], TEAL[2], 1.4, F.line); shape([[8.4, -2], [6, 2.4], [8.6, 9.4], [12.4, 5.4], [11.4, 0.6]], TEAL[2], 1.4, F.line); }
    else { const T = h === 'tommy', C = T ? '#3a6ad0' : '#d8384a', H = T ? '#7fa4f2' : '#f27d88';   // collar, and the tag at the front
      shape([[-8, -4.4], [0.4, 0, 8.2, -5], [8.8, -0.6], [0.6, 4.6, -8.6, 0]], C, 1.4, F.line); stroke([[-6.4, -3], [0.6, 0.8, 6.8, -3.4]], H, 1.1); dot(7 + sg * 0.5, 4.2, 3.9, '#14171d'); dot(7 + sg * 0.5, 4.2, 2.8, '#ffd24a'); dot(6.1 + sg * 0.5, 3.2, 0.9, '#fff7d6'); }
    ctx.restore();
  }
  const tail = (r, a, v, t) => { if (!FURRY[hero(r)]) return; ctx.save(); ctx.translate(a[0], a[1]); ctx.scale(S, S); ctx.translate(0, 34); ctx.lineJoin = 'round'; tail9({ hero: hero(r) }, null, { speed: v.speed || 0 }, t, 0); ctx.restore(); };
  const neck = r => (F => F ? { near: F.fur, edge: F.line } : { near: '#1b1f26', edge: '#0e0f18' })(FURRY[hero(r)]);
  // curled up, for a crash: a ball of fur with paws, tail tucked round
  function ball(r) { const F = FURRY[hero(r)], B = hero(r) === 'buddy'; ctx.save(); ctx.translate(-3, 3); dot(0, 0, 14.5, F.line); dot(0, 0, 13.6, F.dark2); dot(1.6, -1, 12, F.fur); if (B) { ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 13.6, 0, 7); ctx.clip(); shape([[-15, -2], [0, 3, 15, -4], [15, 15], [-15, 15]], '#17a398', 1.4, F.line); surf(-5, 6, 4.6, 0.3); surf(5, 9, 4, 0.8, '#fff1d8'); ctx.restore(); } else for (const q of [2.2, 2.8, 3.4, 4]) stroke([[Math.cos(q) * 13, Math.sin(q) * 13], [Math.cos(q) * 7.5, Math.sin(q) * 7.5]], F.dark, 2.4);
    for (const [x, y] of [[11, 7], [4, 12.6]]) dot(x, y, 3.8, F.paw || F.light, 1.4); ctx.restore(); }
  // the Maniac comes apart like the robots do, but in his own colours
  function piece(r, kind, t) { if (kind === 'torso') chestOf(r, [0, 12], [0, -12], 0, t); else limb(r, kind === 'leg', [0, -14], [0, 0], [kind === 'leg' ? 0 : 4, 13], true); }
  return { has, limb, chest: chestOf, tail, neck, ball, piece, neckwear, collar: r => ['tommy', 'amelia'].includes(hero(r)), soft: r => !!FURRY[hero(r)], S };
})();
