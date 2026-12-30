// =========================================================
// DASH.JS - the dashboard at the bottom of the screen while you ride: a round speedometer with a rev ring,
// GAS and BRAKE bars, a lean bar, and (optional) a scrolling trace of the last few seconds of gas and brake.
// It only looks at the ride, it never changes it. SIMPLE = the old small boxes.
// =========================================================
const Dash = (() => {
  const NAMES = ['SIMPLE', 'DIALS', 'DIALS + INPUT TRACE'], N = 150, A0 = Math.PI * 0.75, SWEEP = Math.PI * 1.5;
  let mode = clamp(Store.get('dash', 1), 0, 2), mph = Store.get('mph', /^en-(US|GB)/.test(navigator.language || ''));
  let P = { gas: 0, brake: 0, lean: 0 }, hist = [], needle = 0;
  const max = () => mph ? 120 : 200, speed = v => v * 6 * (mph ? 0.6214 : 1);
  const step = d => { mode = (mode + d + 3) % 3; Store.set('dash', mode); }, units = () => { mph = !mph; Store.set('mph', mph); };
  function bar(x, y, w, h, v, col, name) {
    ctx.fillStyle = '#2a2140'; rr(x, y, w, h, 4); ctx.fill();
    if (v > 0.01) { ctx.save(); rr(x, y, w, h, 4); ctx.clip(); ctx.fillStyle = col; ctx.fillRect(x, y + h * (1 - v), w, h * v); ctx.restore(); }
    text(name, x + w / 2, y + h + 11, 9, v > 0.01 ? col : '#8a8fa8');
  }
  return {
    get name() { return NAMES[mode]; }, get unit() { return mph ? 'MPH' : 'KM/H'; }, step, units,
    kmh: v => Math.round(speed(v)),
    // a tall, narrow phone screen has no room for it between the touch buttons
    get on() { return mode > 0 && W >= 560; },
    reset() { hist = []; needle = 0; P = { gas: 0, brake: 0, lean: 0 }; },
    feed(p) { P = p; hist.push([p.gas, p.brake]); if (hist.length > N) hist.shift(); },
    // turbo boost and what's left in the bottle: only on bikes that have them
    engine(w, h) {
      const e = sim.bike.eng; if (!e || !(e.turbo || e.nos)) return; const rows = []; if (e.turbo) rows.push(['BOOST', sim.boost, sim.boost > 0.85 ? '#ff9100' : '#ffd740', (sim.boost * 14).toFixed(0) + ' PSI']); if (e.nos) rows.push([e.elec ? 'BOOST' : 'NOS', sim.nos / sim.NOS_MAX, sim.nosOn ? '#ffffff' : '#40c4ff', sim.nos ? (sim.nos / 60).toFixed(1) + 's' : 'EMPTY']);
      const touch = Input.usedTouch || Input.tilt.on, X = this.on ? w / 2 + 106 : 10, Y = this.on ? h - (touch ? 70 : 34) - 40 : 126 + (Shop.on ? 66 : 28), W2 = 104; ctx.fillStyle = 'rgba(10,6,20,0.72)'; rr(X, Y, W2, rows.length * 27 + 8, 8); ctx.fill();
      rows.forEach(([n, v, col, t], i) => { const y = Y + 14 + i * 27; text(n, X + 8, y, 9, '#8a8fa8', 'left'); text(t, X + W2 - 8, y, 9, col, 'right'); ctx.fillStyle = '#2a2140'; rr(X + 8, y + 4, W2 - 16, 7, 3); ctx.fill(); if (v > 0.02) { ctx.fillStyle = col; rr(X + 8, y + 4, Math.max(6, (W2 - 16) * clamp(v, 0, 1)), 7, 3); ctx.fill(); } });
    },
    draw(w, h) {   // w, h: the screen in HUD units
      const trace = mode === 2, R = 46, cx = w / 2, touch = Input.usedTouch || Input.tilt.on, cy = h - R - (touch ? 70 : 34), v = speed(sim.speed), rev = clamp(sim.rev, 0, 1);
      needle += (v - needle) * 0.25;
      ctx.fillStyle = 'rgba(10,6,20,0.62)'; rr(cx - 98, cy - 40, 196, 92, 14); ctx.fill();
      ctx.beginPath(); ctx.arc(cx, cy, R + 6, 0, 7); ctx.fillStyle = 'rgba(10,6,20,0.85)'; ctx.fill();
      // rev ring
      ctx.lineCap = 'butt'; ctx.lineWidth = 5; ctx.strokeStyle = '#2a2140'; ctx.beginPath(); ctx.arc(cx, cy, R + 1, A0, A0 + SWEEP); ctx.stroke();
      ctx.strokeStyle = rev > 0.97 ? '#ff5252' : rev > 0.75 ? '#ffd740' : '#40c4ff'; if (rev > 0.01) { ctx.beginPath(); ctx.arc(cx, cy, R + 1, A0, A0 + SWEEP * rev); ctx.stroke(); }
      // ticks, numbers, needle
      const n = mph ? 6 : 5, big = max() / n;
      for (let i = 0; i <= n * 2; i++) { const a = A0 + SWEEP * i / (n * 2), c = Math.cos(a), s = Math.sin(a), r0 = i % 2 ? R - 8 : R - 11; ctx.strokeStyle = i % 2 ? '#8a8fa8' : '#e0e0e0'; ctx.lineWidth = i % 2 ? 1 : 2; ctx.beginPath(); ctx.moveTo(cx + c * r0, cy + s * r0); ctx.lineTo(cx + c * (R - 5), cy + s * (R - 5)); ctx.stroke(); if (!(i % 2)) text(String(Math.round(big * i / 2)), cx + c * (R - 19), cy + s * (R - 19) + 3, 8, '#b0a8c8'); }
      const a = A0 + SWEEP * clamp(needle / max(), 0, 1.02); ctx.lineCap = 'round'; ctx.strokeStyle = '#ff9100'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - Math.cos(a) * 7, cy - Math.sin(a) * 7); ctx.lineTo(cx + Math.cos(a) * (R - 9), cy + Math.sin(a) * (R - 9)); ctx.stroke();
      ctx.fillStyle = '#ffd740'; ctx.beginPath(); ctx.arc(cx, cy, 4, 0, 7); ctx.fill();
      text(String(Math.round(v)), cx, cy + 34, 17, '#ffffff'); text(mph ? 'MPH' : 'KM/H', cx, cy + 43, 7, '#80deea');
      // what your hands are doing
      bar(cx - 84, cy - 30, 16, 48, clamp(P.brake, 0, 1), '#ff5252', 'BRAKE'); bar(cx + 68, cy - 30, 16, 48, clamp(P.gas, 0, 1), '#76ff03', 'GAS');
      const ly = cy + 41, L = clamp(P.lean, -1, 1);
      for (const [q, x1, x2, nm] of [[-L, cx - 56, cx - 92, 'BACK'], [L, cx + 56, cx + 92, 'FWD']]) { ctx.fillStyle = '#2a2140'; ctx.fillRect(Math.min(x1, x2), ly - 3, 36, 5); if (q > 0.03) { ctx.fillStyle = '#ffd740'; const l = 36 * q; ctx.fillRect(x2 > x1 ? x1 : x1 - l, ly - 3, l, 5); } text(nm, (x1 + x2) / 2, ly + 9, 7, q > 0.03 ? '#ffd740' : '#8a8fa8'); }
      if (trace) {
        const tw = 150, th = 40, tx = cx - 110 - tw, ty = cy + 47 - th; ctx.fillStyle = 'rgba(10,6,20,0.62)'; rr(tx - 6, ty - 5, tw + 12, th + 10, 6); ctx.fill();
        for (const [k, col] of [[1, '#ff5252'], [0, '#76ff03']]) { ctx.strokeStyle = col; ctx.lineWidth = 1.8; ctx.lineJoin = 'round'; ctx.beginPath(); hist.forEach((q, i) => { const X = tx + tw - (hist.length - 1 - i) * tw / N, Y = ty + th - q[k] * th; i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.stroke(); }
      }
      ctx.lineCap = 'butt'; ctx.lineJoin = 'miter';
    }
  };
})();
