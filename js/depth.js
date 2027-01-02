// =========================================================
// DEPTH.JS - the 2.5D look: the track has a real width and riders have lanes.
// Only the drawing changes. The physics, levels, share codes, times and ghosts know nothing about it:
// the real ground line is the BACK edge of the track, and the width comes toward you from there.
// =========================================================
const Depth = (() => {
  const DEPTHS = [0, 36, 60, 90], NAMES = ['FLAT', 'LOW', 'MEDIUM', 'HIGH'], SKEW = 0.34; let di = clamp(Store.get('depth', 3), 0, 3) | 0;
  const D = () => DEPTHS[di], lane = u => ({ x: D() * SKEW * u, y: D() * u });
  const step = (d = 1) => { di = (di + d + DEPTHS.length) % DEPTHS.length; Store.set('depth', di); };
  const TOPS = { tire: '#2b2b31', metal: '#737a86', boulder: '#8b8d94', wood: '#8d6e63', pipe: '#b0aaa0', log: '#8d6e63' };
  function quad(x1, y1, x2, y2, a = 0, b = 1) { const d = D(), k = d * SKEW; ctx.beginPath(); ctx.moveTo(x1 + k * a, y1 + d * a); ctx.lineTo(x2 + k * a, y2 + d * a); ctx.lineTo(x2 + k * b, y2 + d * b); ctx.lineTo(x1 + k * b, y1 + d * b); ctx.closePath(); }
  function chequer(x) { for (let r = 0; r < 8; r++) for (let c = 0; c < 2; c++) { ctx.fillStyle = (r + c) % 2 ? '#ffffff' : '#111111'; const a = x + c * 9; quad(a, groundY(a), a + 9, groundY(a + 9), r / 8, (r + 1) / 8); ctx.fill(); } }
  function deck(t, lanes = 4) {   // the top of the track, from the back edge (the real ground line) to the front edge
    const Q = track.pts, d = D(), k = d * SKEW, vl = cam.x - 120, vr = cam.x + W / SC + 120, n = Math.max(2, lanes);
    for (let i = 0; i < Q.length - 1; i++) {
      const [x1, y1] = Q[i], [x2, y2] = Q[i + 1]; if (x2 < vl || x1 > vr) continue; const ty = track.surf[i]; if (ty === 'pit' || ty === 'water' || (x2 - x1) * d - (y2 - y1) * k <= 0) continue;   // (faces turned away from us are skipped)
      const col = ty === 'cliff' ? theme.body[0] : TOPS[ty] || (theme.surf[ty] || theme.surf.dirt).top, up = (y1 - y2) / (Math.hypot(x2 - x1, y2 - y1) || 1);
      quad(x1, y1, x2, y2); ctx.fillStyle = ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.fill(); ctx.stroke();
      ctx.fillStyle = up > 0 ? `rgba(255,255,255,${up * 0.2})` : `rgba(0,0,0,${-up * 0.32})`; ctx.fill();   // climbs catch the light, drops fall into shade
      if (!Paint.on && ty !== 'cliff' && !TOPS[ty] && ty !== 'pond') { ctx.strokeStyle = 'rgba(0,0,0,0.16)'; ctx.lineWidth = 2; if (Math.floor(x1 / 70) % 2 === 0) for (let l = 1; l < n; l++) { const u = l / n; ctx.beginPath(); ctx.moveTo(x1 + k * u, y1 + d * u); ctx.lineTo(x2 + k * u, y2 + d * u); ctx.stroke(); } }
    }
    Paint.deck(vl, vr, d, k); if (Paint.on) for (const q of Paint.rivers()) if (q.x2 > vl && q.x1 < vr) Paint.pondTop(q, t, vl, vr, d, k);
    for (const p of M.ponds) { if (p.sky || p.x2 < vl || p.x1 > vr) continue; if (Paint.pondTop(p, t, vl, vr, d, k)) continue; const [c1, c2, gl] = pondColors(); quad(p.x1, p.y, p.x2, p.y); const g = ctx.createLinearGradient(0, p.y, 0, p.y + d); g.addColorStop(0, c2); g.addColorStop(0.35, c1); g.addColorStop(1, c1); ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = gl; ctx.lineWidth = 1.5; for (let q = 0; q < (p.x2 - p.x1) / 34; q++) { const u = (q * 0.37) % 1, x = p.x1 + ((q * 61 + t * 0.5) % (p.x2 - p.x1 - 22)); ctx.beginPath(); ctx.moveTo(x + k * u, p.y + d * u); ctx.lineTo(x + k * u + 20, p.y + d * u); ctx.stroke(); } }
    if (M.finishY == null) chequer(M.finish); if (!M.airStart) chequer(M.start + 70);
    ctx.save(); ctx.translate(k, d); drawPonds(t); drawTerrain(t); drawProps(t); ctx.restore();   // the front side
    if (M.tiers) for (const e of M.extraSegs || []) if (e.x2 > vl && e.x1 < vr && (e.x2 - e.x1) * d - (e.y2 - e.y1) * k > 0) { quad(e.x1, e.y1, e.x2, e.y2); ctx.fillStyle = Paint.on ? '#6d8f45' : '#6f9a4a'; ctx.fill(); Paint.fill(3, 260, 1, d, k); }   // Temple Tiers: the tops of the stone ledges
    if (M.tiers && Paint.on) for (const q of M.tiers) if (q.water && q.x2 > vl && q.x1 < vr) Paint.pondTop({ x1: q.x1 + 12, x2: q.f, y: q.y }, t, vl, vr, d, k);
  }
  function front(t) {   // over the riders
    const d = D(), k = d * SKEW; ctx.save(); ctx.translate(k, d); drawPondFront(t); ctx.restore(); if (!d) return;
    const fx = M.finish, fy = M.finishY != null ? M.finishY : groundY(fx); if (fx > cam.x - 200 && fx < cam.x + W / SC + 100) { ctx.fillStyle = '#37474f'; ctx.strokeStyle = '#37474f'; ctx.lineWidth = 7; for (const o of [0, 100]) { ctx.fillRect(fx + o - 4 + k, fy - 150 + d, 8, 150); ctx.beginPath(); ctx.moveTo(fx + o, fy - 147); ctx.lineTo(fx + o + k, fy - 147 + d); ctx.stroke(); } }
  }
  return { get on() { return di > 0; }, get px() { return D(); }, get name() { return NAMES[di]; }, get level() { return di; }, lane, step, deck, front,
    ME: 0.62,   // riding alone you're in front, in full view, with room beside you for your shadow; ghosts line up behind you
    ghostLane: (i, n) => lane(0.03 + 0.48 * (i + 0.5) / Math.max(1, n)) };
})();
