// =========================================================
// RUNCODE.JS - a whole ride as a short text code.
// The physics have no luck in them, so the same buttons at the same moments always give the same ride.
// A code holds the track, bike, tuning and every button change. Opening one rides it again for real:
// a code that has been fiddled with simply doesn't reach the finish in the time it claims.
// =========================================================
const RunCode = (() => {
  const Q = 50;   // gas, brake and lean are stored in steps of 1/50 (and the game rides with exactly those steps)
  const round = r => ({ gas: Math.round((+r.gas || 0) * Q) / Q, brake: Math.round((+r.brake || 0) * Q) / Q, lean: Math.round((+r.lean || 0) * Q) / Q, reset: !!r.reset });
  let log = null;
  const start = () => { log = { n: 0, ev: [], last: '' }; };
  function add(r) { if (!log) return; const a = [Math.round(r.gas * Q), Math.round(r.brake * Q), Math.round(r.lean * Q) + Q, r.reset ? 1 : 0], k = a.join(); if (k !== log.last || r.reset) { log.ev.push([log.n, ...a]); log.last = r.reset ? '' : k; } log.n++; }
  const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8000) s += String.fromCharCode(...u.subarray(i, i + 8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const zip = async (u, S) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new S('deflate-raw'))).arrayBuffer());
  async function make(info) {   // info: { track, rev, rider, bike, tune, kid, t, f, phys, name, air }
    const by = []; let at = 0; for (const [n, g, b, l, c] of info.ev) { let d = n - at; at = n; while (d > 127) { by.push(d & 127 | 128); d >>= 7; } by.push(d, g | (c ? 64 : 0), b, l); }
    const head = new TextEncoder().encode(JSON.stringify({ ...info, ev: undefined })), u = new Uint8Array(2 + head.length + by.length); u[0] = head.length >> 8; u[1] = head.length & 255; u.set(head, 2); u.set(by, 2 + head.length);
    try { if (window.CompressionStream) return 'TBR1z' + b64(await zip(u, CompressionStream)); } catch (e) {} return 'TBR1-' + b64(u);
  }
  async function open(code) {
    try {
      const m = String(code).replace(/\s+/g, '').match(/^TBR1([z-])([\w-]+)$/); if (!m || m[2].length > 200000) return null; let u = un64(m[2]); if (m[1] === 'z') u = await zip(u, DecompressionStream);
      const h = u[0] << 8 | u[1], o = JSON.parse(new TextDecoder().decode(u.subarray(2, 2 + h))), ev = []; let i = 2 + h, at = 0;
      while (i < u.length) { let d = 0, s = 0, b; do { b = u[i++]; d |= (b & 127) << s; s += 7; } while (b & 128); at += d; ev.push([at, u[i] & 63, u[i + 1], u[i + 2], u[i] & 64 ? 1 : 0]); i += 3; }
      o.ev = ev; return TRACKS.some(t => t.id === o.track) && BIKES.some(b => b.id === o.bike) && RIDERS.some(r => r.id === o.rider) ? o : null;
    } catch (e) { return null; }
  }
  // ride it again: returns a recording just like a ghost, or null if it doesn't get to the finish
  function ride(o) {
    const d = TRACKS.find(t => t.id === o.track); if ((d.rev || 1) !== (o.rev || 1) || o.phys !== PHYS) return null;
    const T = d.built || (d.built = d.build()), tn = {}; for (const k of ['springF', 'dampF', 'springR', 'dampR']) tn[k] = clamp(Math.round(+(o.tune || {})[k] || 5), 1, 9);
    const b = BIKES.find(q => q.id === o.bike), s = createSim(T, { ...b, sus: { ...(b.sus || {}), ...tn } }); s.kid = !!o.kid; if (T.M.airStart) s.launch(T.M.airStart.dy, T.M.airStart.vx, T.M.airStart.vy);
    const fr = [], cp = []; let k = 0, cur = { gas: 0, brake: 0, lean: 0, reset: false };
    for (let n = 0; n < 60 * 600 && !s.finished; n++) { cur.reset = false; while (k < o.ev.length && o.ev[k][0] === n) { const e = o.ev[k++]; cur = { gas: e[1] / Q, brake: e[2] / Q, lean: (e[3] - Q) / Q, reset: !!e[4] }; } s.step(cur); if (s.started && !s.finished && s.t % 2 === 0) fr.push(...sampleRun(s)); for (const e of s.events) if (e.k === 'cp' && e.n !== 'SKY') cp[e.n - 1] = s.t; if (k >= o.ev.length && n > (o.ev.length ? o.ev[o.ev.length - 1][0] : 0) + 60 * 60) break; }
    return s.finished ? { v: 2, rev: d.rev || 1, rider: o.rider, bike: o.bike, t: s.t, f: s.faults, frames: fr, cpT: cp } : null;
  }
  return { round, start, add, make, open, ride, get log() { return log; } };
})();
