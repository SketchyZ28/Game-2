// =========================================================
// GARAGE.JS - BOLTS: what you earn for finishing, and the parts you spend them on.
// Everything can be fitted and tried for free in the WORKSHOP. To ride a part on the real tracks (RIDE, arcade, couch) it has to be yours:
// bought with bolts, or won in arcade mode. One garage per device, shared by everyone who plays on it. Parts fit every bike.
// Prices are in P, and what a ride pays is in earn().
// =========================================================
const Garage = (() => {
  // the total price of each level: going from +2 to +4 costs the difference
  const P = { fork: [0, 300, 1100], shock: [0, 300, 1100], arm: [0, 0, 200, 0, 400, 0, 600, 0, 900, 0, 1300, 0, 1800], rake: [0, 200], filter: [0, 150], exh: [0, 250], cam: [0, 500], turbo: [0, 1000, 2800], nos: [0, 1200], volt: [0, 250, 700, 1500, 3000], watt: [0, 250, 700, 1500, 3000] };
  const FIRST = [0, 50, 50, 100];   // the first time you finish a track, get silver, get gold
  const NAMES = { fork: 'FORK', shock: 'SHOCK', arm: 'SWINGARM', rake: 'RAKE KIT', filter: 'AIR FILTER', exh: 'EXHAUST', cam: 'CAM', turbo: 'TURBO', nos: 'NITROUS', volt: 'BATTERY', watt: 'MOTOR' };
  let G = Object.assign({ bolts: 0, own: {}, best: {}, prizes: [], v: 0 }, Store.get('garage', {})), last = null;
  const save = () => Store.set('garage', G), lvl = (k, v) => k === 'rake' ? (v ? 1 : 0) : v || 0, has = k => G.own[k] || 0;
  const own = () => { const o = {}; for (const k in P) o[k] = has(k); return o; };
  const cost = (k, v) => Math.max(0, P[k][lvl(k, v)] - P[k][has(k)]);
  const name = (k, v) => k === 'arm' ? '+' + v + ' IN SWINGARM' : k === 'volt' ? ['', '48 V', '72 V', '96 V', '120 V'][v] + ' BATTERY' : k === 'watt' ? ['', '1500 W', '3000 W', '5000 W', '8000 W'][v] + ' MOTOR' : k === 'nos' && BIKES[bikeIdx].style === 'electric' ? 'BOOST BUTTON' : v === 2 && ['fork', 'shock'].includes(k) ? 'BAJA ' + NAMES[k] : v === 2 && k === 'turbo' ? 'BIG TURBO' : NAMES[k];
  const next = k => { for (let v = has(k) + 1; v < P[k].length; v++) if (P[k][v]) return v; return 0; };   // the next level you could buy, or 0
  function buy(k, v) {
    const c = cost(k, v); if (G.bolts < c) { addPop(`${c - G.bolts} MORE BOLTS TO GO`, '#ff8a65', 100, 0.9); Sound.blip(160, 0.2, 'sawtooth'); return false; }
    G.bolts -= c; G.own[k] = Math.max(has(k), lvl(k, v)); save(); addPop(name(k, v) + ' IS YOURS!', '#76ff03', 120, 1); [523, 659, 784].forEach((f, i) => setTimeout(() => Sound.blip(f, 0.14, 'triangle', 0.08), i * 100)); Haptics.hit('big'); return true;
  }
  // ---- earning ----
  const tier = (d, e) => d.mode === 'stars' ? (e.stars >= 7 ? 3 : e.stars >= Wheelies.SILVER ? 2 : 1) : e.f === 0 && e.t <= d.gold ? 3 : e.t <= d.silver && e.f <= 3 ? 2 : 1;
  const real = d => !d.custom && (d.gold > 0 || d.mode === 'stars');
  // e = the finished ride, beat = how many riders finished behind you. Longer tracks pay more, silver pays half as much again, gold double
  function earn(d, e, beat = 0) {
    const why = []; let n = 0; const add = (v, w) => { if (v > 0) { n += v; why.push(w + ' +' + v); } };
    if (!real(d)) add(d.mode === 'flips' ? clamp(Math.round((e.pts || 0) / 40), 5, 30) : d.mode === 'wheelie' ? clamp(Math.round((e.wh || 0) * 2), 5, 30) : Math.min(20, Math.round(e.t / 120)), d.mode ? 'PRACTICE' : 'FINISH');
    else {
      const t = tier(d, e), was = G.best[d.id] || 0; add(Math.round((d.mode === 'stars' ? 40 : clamp(d.silver / 60, 8, 70)) * [0, 1, 1.5, 2][t]), ['', 'FINISH', 'SILVER', 'GOLD'][t]);
      let f = 0; for (let i = was + 1; i <= t; i++) f += FIRST[i]; add(f, was ? 'NEW MEDAL' : 'FIRST TIME'); G.best[d.id] = Math.max(was, t);
    }
    add(beat * 10, beat === 1 ? 'BEAT A RIVAL' : `BEAT ${beat} RIVALS`);
    G.bolts += n; save(); return last = { n: (last ? last.n : 0) + n, why };
  }
  // arcade prizes go in the garage for good. Already bought it? Half its price back in bolts. Each prize only pays out once, even after START OVER
  function prizes() {
    const out = []; for (const p of Arcade.PRIZES) {
      const [n, k, v] = p; if (Arcade.count() < n || G.prizes.includes(n)) continue; G.prizes.push(n);
      const step = { filter: [['volt', 1]], exh: [['watt', 1]], cam: [['volt', 2], ['watt', 2]], turbo: [['volt', 3], ['watt', 3]] }[k] || [], all = [[k, v], ...step];
      if (all.every(([a, b]) => has(a) >= b)) { const b = Math.round((P[k][v] - (k === 'arm' ? P.arm[v - 2] : 0)) / 2); G.bolts += b; out.push({ p, bolts: b }); } else { for (const [a, b] of all) G.own[a] = Math.max(has(a), b); out.push({ p, bolts: 0 }); }
    }
    if (out.length) save(); return out;
  }
  // the first time this runs: pay for the medals already on the boards, and bring in the parts already won
  function welcome() {
    if (G.v >= 1) return; G.v = 1; prizes(); let n = 0;
    for (const d of TRACKS.slice(0, BASE_TRACKS)) if (real(d)) { const t = Math.max(0, ...[...board(d.id, false), ...board(d.id, true)].map(e => tier(d, e))); for (let i = 1; i <= t; i++) n += FIRST[i]; if (t) G.best[d.id] = t; }
    G.bolts += n; save(); if (n) { addPop(`${n} BOLTS FOR THE MEDALS YOU ALREADY HAVE`, '#ffd740', 260, 0.85); addPop('SPEND THEM IN THE WORKSHOP', '#ffffff', 260, 0.7); }
  }
  // ---- drawing ----
  function icon(x, y, r) { ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } ctx.closePath(); ctx.fillStyle = '#ffd740'; ctx.fill(); ctx.strokeStyle = '#8a5a00'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.fillStyle = '#5a3a00'; ctx.beginPath(); ctx.arc(x, y, r * 0.42, 0, 7); ctx.fill(); }
  const SHOW = ['title', 'shop', 'fit', 'partsC', 'partsE', 'drag', 'dragres', 'slips', 'results', 'raceres', 'couchend', 'couchcup', 'track', 'bike', 'arcade'], PAID = ['results', 'raceres', 'couchend', 'couchcup'];
  function badge(w) {   // how many bolts, top right of the menus
    if (!SHOW.includes(state)) return; const s = G.bolts.toLocaleString('en-US'), tw = s.length * 10.5 + 42; ctx.fillStyle = 'rgba(10,6,20,0.88)'; rr(w - tw - 10, 12, tw, 28, 14); ctx.fill(); ctx.strokeStyle = '#ffd740'; ctx.lineWidth = 1.5; ctx.stroke(); icon(w - tw + 7, 26, 9); text(s, w - 22, 32, 17, '#ffd740', 'right');
  }
  const paid = () => last && PAID.includes(state) ? `+${last.n} BOLTS` + (last.why.length ? ' · ' + last.why.join(' · ') : '') : '';
  return { P, own, has, next, cost, name, buy, earn, prizes, welcome, badge, paid, icon, clear() { last = null; }, get bolts() { return G.bolts; }, get last() { return last; } };
})();
