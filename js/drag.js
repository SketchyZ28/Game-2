// =========================================================
// DRAG.JS - the drag strip in the WORKSHOP: an eighth of a mile, a set of lights and a time slip.
// Any part can be fitted here for free. The table on the DRAG STRIP screen is worked out by a computer rider making the same run
// with and without each part, with the game's real physics. Your own runs are kept as time slips, the best one for each setup.
// =========================================================
const Drag = (() => {
  const FT = 0.3048 / PX_TO_M, D60 = 60 * FT, D330 = 330 * FT, D660 = 660 * FT, GREEN = 140, mph = v => v * 6 * 0.6214;
  const DEF = { id: 'strip', name: 'DRAG STRIP', sub: 'WORKSHOP', theme: 'city', build, gold: 0, silver: 0, wx: { sky: 'synth', tint: 'rgba(12,8,56,0.42)' } };
  function build() { const b = makeTrackBuilder(); b.flat(120 + D60, 'hwy').sign('60 FEET', 'THE LAUNCH').flat(D330 - D60, 'hwy').sign('330 FEET', 'HALF WAY').flat(D660 - D330, 'hwy').sign('1/8 MILE', '660 FEET'); return b.finish(2200, 'hwy'); }
  let f = 0, run = null, x0 = 0, was = 0, res = null, ghost0 = {}, bests = {}, cache = {}, queue = [];
  let slips = Store.get('slips', {});
  const B = () => BIKES[bikeIdx], key = p => JSON.stringify(p), trk = () => DEF.built || (DEF.built = build());
  // a beam was crossed: how far through this frame, so times are good to a hundredth
  const cross = (r, x, prev, t) => { for (const [n, d] of [['a', D60], ['b', D330], ['c', D660]]) if (r[n] == null && x >= d) r[n] = (t - 1 + (d - prev) / Math.max(0.01, x - prev)) / 60; };
  // ---- the computer rider: flat out, front wheel kept low ----
  function simulate(p, frames) {
    const s = createSim(trk(), Shop.rig(B(), p)), r = {}, a = s.mid().x; let prev = 0;
    for (let k = 0; k < 1500 && r.c == null && !s.crashed; k++) { const u = -s.angle(); s.step({ gas: 1, brake: 0, lean: u > 0.12 ? 1 : u > 0.05 ? 0.5 : 0, nos: 1 }); if (frames && s.t % 2 === 0) frames.push(...sampleRun(s)); const x = s.mid().x - a; cross(r, x, prev, s.t); prev = x; }
    r.v = mph(s.speed); r.t = s.t; return r;
  }
  const id = p => B().id + key(tuneOf(B().id)) + key(p);
  const est = p => { const k = id(p); if (cache[k]) return cache[k]; if (!queue.some(q => q.k === k)) queue.push({ k, p, b: bikeIdx }); return null; };
  const think = () => { queue = queue.filter(q => q.b === bikeIdx); const q = queue.shift(); if (q) cache[q.k] = simulate(q.p); };   // one a frame, so the menu never stutters
  const label = p => { const e = B().style === 'electric', a = []; if (e) { if (p.volt) a.push(['', '48V', '72V', '96V', '120V'][p.volt]); if (p.watt) a.push(['', '1500W', '3000W', '5000W', '8000W'][p.watt]); if (p.nos) a.push('BOOST'); } else for (const [k, n] of [['filter', 'FILTER'], ['exh', 'EXHAUST'], ['cam', 'CAM'], ['turbo', 'TURBO'], ['nos', 'NOS']]) if (p[k]) a.push(p[k] > 1 ? 'BIG ' + n : n); if (p.arm) a.push('+' + p.arm + 'ARM'); if (p.fork) a.push(p.fork > 1 ? 'BAJA FORK' : 'FORK'); if (p.shock) a.push(p.shock > 1 ? 'BAJA SHOCK' : 'SHOCK'); if (p.rake) a.push('RAKE'); return a.length ? a.join(' ') : 'STOCK'; };
  const sec = v => v == null ? '...' : v.toFixed(2) + 's', spd = v => Math.round(Dash.unit === 'MPH' ? v : v * 1.609) + ' ' + Dash.unit;
  const fitText = (s, x, y, size, max, col, al, bold) => text(s, x, y, Math.min(size, max / s.length / 0.61), col, al, bold);
  function table(x, y, w, h) {   // what each part is worth, on top of what's fitted now
    think(); const p = Shop.now(), none = Shop.none(), me = est(p), st = est(none), e = B().style === 'electric';
    text('YOUR SETUP', x + 16, y + 20, 10, '#8a8fa8', 'left'); text(me ? sec(me.c) : '...', x + 16, y + 48, 26, '#76ff03', 'left'); text(me ? 'AT ' + spd(me.v) : '', x + 16, y + 65, 11, '#76ff03', 'left');
    text('STOCK', x + 16, y + 85, 10, '#8a8fa8', 'left'); text(st ? sec(st.c) + ' · ' + spd(st.v) : '...', x + 16, y + 100, 12, '#e0e0e0', 'left');
    if (h > 125 && me && st && st.c - me.c > 0.005) text((st.c - me.c).toFixed(2) + 's QUICKER', x + 16, y + 120, 12, '#ffd740', 'left');
    const list = []; const lev = (k, top, stepBy, nm) => { if (p[k]) list.push([nm(p[k]), { ...p, [k]: 0 }, 1]); if (p[k] < top) list.push([nm(p[k] + stepBy), { ...p, [k]: p[k] + stepBy }, 0]); };
    if (e) { lev('volt', 4, 1, v => ['', '48 V', '72 V', '96 V', '120 V'][v]); lev('watt', 4, 1, v => ['', '1500 W', '3000 W', '5000 W', '8000 W'][v]); lev('nos', 1, 1, () => 'BOOST'); } else for (const [k, n] of [['filter', 'AIR FILTER'], ['exh', 'EXHAUST'], ['cam', 'CAM'], ['turbo', 'TURBO'], ['nos', 'NITROUS']]) lev(k, k === 'turbo' ? 2 : 1, 1, v => v > 1 ? 'BIG TURBO' : n);
    lev('arm', 12, 2, v => '+' + v + ' SWINGARM'); const rows = list.slice(0, 7), tx = x + w * 0.4, lh = Math.min(20, (h - 24) / rows.length);
    text('PART', tx, y + 16, 9, '#8a8fa8', 'left'); text('TIME IT SAVES', x + w - 14, y + 16, 9, '#8a8fa8', 'right');
    rows.forEach(([n, q, on], i) => { const o = est(q), ly = y + 18 + lh * (i + 0.8), d = me && o ? on ? o.c - me.c : me.c - o.c : null; text((on ? '✓ ' : '+ ') + n, tx, ly, Math.min(12, lh * 0.72), on ? '#76ff03' : '#b0b6cc', 'left'); text(d == null ? '...' : Math.abs(d) < 0.015 ? 'NOTHING HERE' : (d > 0 ? '−' : '+') + Math.abs(d).toFixed(2) + 's', x + w - 14, ly, Math.min(12, lh * 0.72), d != null && d > 0.015 ? on ? '#76ff03' : '#ffd740' : '#8a8fa8', 'right'); });
  }
  // ---- your own runs ----
  function begin() { f = 0; run = { rt: null, foul: false }; x0 = sim.mid().x; was = 0; popups = []; addPop('HOLD GAS WHEN IT GOES GREEN', '#ffffff', 130, 0.8); }
  function step() {
    f++; if (f === 50 || f === 80 || f === 110) Sound.blip(440, 0.1); if (f === GREEN) { Sound.blip(880, 0.3); Haptics.hit('tap'); }
    if (sim.started && run.rt == null) { run.rt = (f - GREEN) / 60; run.foul = f < GREEN; if (run.foul) { addPop('RED LIGHT! TOO SOON', '#ff5252', 90, 1.1); Sound.blip(160, 0.4, 'sawtooth'); } else if (run.rt < 0.25) addPop('WHAT A LAUNCH!', '#76ff03', 70, 1); }
    const x = sim.mid().x - x0; if (sim.started && !sim.crashed) { cross(run, x, was, sim.t); if (run.c != null && run.v == null) { run.v = mph(sim.speed); addPop(sec(run.c) + ' AT ' + spd(run.v), '#ffd740', 120, 1.3); } } was = x;
  }
  function done() {
    if (run.c == null) { run.c = sim.t / 60; run.v = mph(sim.speed); } const p = Shop.now(), k = key(p), L = (slips[B().id] || []).slice(), i = L.findIndex(q => key(q.p) === k), old = i >= 0 ? L[i] : null, stock = L.find(q => label(q.p) === 'STOCK'), top = L.slice().sort((a, b) => a.c - b.c)[0];
    const me = { p, a: run.a, b: run.b, c: run.c, v: run.v, rt: run.rt }; res = { me, old, top, stock: stock || null, foul: run.foul, better: !old || me.c < old.c };
    if (res.better) { if (i >= 0) L.splice(i, 1); L.push(me); L.sort((a, b) => a.c - b.c); while (L.length > 14) L.splice(label(L[L.length - 1].p) === 'STOCK' ? L.length - 2 : L.length - 1, 1); slips[B().id] = L; Store.set('slips', slips); }
    const g = bests[B().id]; if (!g || run.c < g.c) bests[B().id] = { c: run.c, v: 2, rider: RIDERS[riderIdx].id, bike: B().id, rig: Shop.bike(), tag: 'YOUR BEST', t: sim.t, f: 0, frames: rec.frames, cpT: [] };
    openScreen('dragres');
  }
  // you always race the stock bike, plus your own best run since the game was opened
  function ghosts() { const k = id(Shop.none()); if (!ghost0[k]) { const frames = [], r = simulate(Shop.none(), frames); ghost0[k] = { v: 2, rider: RIDERS[riderIdx].id, bike: B().id, rig: tunedBike(B()), tag: 'STOCK', t: r.t, f: 0, frames, cpT: [] }; } ghost0[k].rider = RIDERS[riderIdx].id; return [ghost0[k], ...(bests[B().id] ? [bests[B().id]] : [])]; }
  function slip(x, y, w, h) {
    const R = res, st = R.stock || simStock(), cols = [['THIS RUN', R.me, '#76ff03'], [R.old ? 'BEST LIKE THIS' : '', R.old, '#e0e0e0'], ['STOCK', st, '#8a8fa8']], lh = (h - 30) / 5, cx = i => x + w * [0.52, 0.76, 0.96][i];
    cols.forEach(([n, , c], i) => text(n, cx(i), y + 19, 10, c, 'right'));
    [['REACTION', 'rt', v => (v < 0 ? '−' : '') + Math.abs(v).toFixed(3)], ['60 FEET', 'a', sec], ['330 FEET', 'b', sec], ['1/8 MILE', 'c', sec], ['SPEED', 'v', spd]].forEach(([n, k, fn], r) => { const ly = y + 26 + lh * (r + 0.7), z = k === 'c' ? 16 : 12; text(n, x + 16, ly, k === 'c' ? 14 : 12, k === 'c' ? '#ffd740' : '#80deea', 'left'); cols.forEach(([, o, c], i) => { if (o) text(o[k] == null ? '—' : fn(o[k]), cx(i), ly, z, k === 'rt' && i === 0 && R.foul ? '#ff5252' : c, 'right'); }); });
  }
  const simStock = () => { const k = id(Shop.none()); return cache[k] || (cache[k] = simulate(Shop.none())); };
  function board(x, y, w, h) {
    const L = slips[B().id] || [], n = Math.max(3, Math.floor((h - 26) / 19)), st = (L.find(q => label(q.p) === 'STOCK') || simStock()).c; if (!L.length) { text('NO RUNS ON THIS BIKE YET', x + w / 2, y + h / 2 + 4, 14, '#8a8fa8'); return; }
    text('SETUP', x + 16, y + 16, 9, '#8a8fa8', 'left'); text('TIME', x + w * 0.7, y + 16, 9, '#8a8fa8', 'right'); text('SPEED', x + w * 0.84, y + 16, 9, '#8a8fa8', 'right'); text('VS STOCK', x + w - 12, y + 16, 9, '#8a8fa8', 'right');
    L.slice(0, n).forEach((q, i) => { const ly = y + 34 + i * 19, d = q.c - st; fitText(`${i + 1}. ${label(q.p)}`, x + 16, ly, 12, w * 0.5, i ? '#e0e0e0' : '#ffd740', 'left'); text(sec(q.c), x + w * 0.7, ly, 12, '#76ff03', 'right'); text(spd(q.v), x + w * 0.84, ly, 11, '#b0bec5', 'right', false); text(Math.abs(d) < 0.005 ? '—' : (d < 0 ? '−' : '+') + Math.abs(d).toFixed(2), x + w - 12, ly, 12, d < 0 ? '#76ff03' : '#ff8a65', 'right'); });
  }
  function hud(s) {   // the lights, then the clock as you go through each beam
    const w = (W - SAFE.l - SAFE.r) / s, x = w / 2; if (f < GREEN + 70) { ctx.fillStyle = 'rgba(10,6,20,0.88)'; rr(x - 86, 76, 172, 44, 10); ctx.fill(); [[50, '#ffab00'], [80, '#ffab00'], [110, '#ffab00'], [GREEN, '#76ff03']].forEach(([t, c], i) => { const on = i === 3 ? f >= t && !run.foul : f >= t && f < GREEN; ctx.fillStyle = i === 3 && run.foul ? '#ff1744' : on ? c : '#2a2140'; ctx.beginPath(); ctx.arc(x - 60 + i * 40, 98, 14, 0, 7); ctx.fill(); }); }
    ctx.fillStyle = 'rgba(10,6,20,0.8)'; rr(10, 154, 250, 28, 6); ctx.fill(); [['60FT', run.a], ['330FT', run.b], ['1/8', run.c]].forEach(([n, v], i) => text(n + ' ' + (v == null ? '--' : v.toFixed(2)), [18, 98, 184][i], 173, 11, v == null ? '#8a8fa8' : '#ffd740', 'left'));
  }
  Object.assign(SCREENS, {
    drag: () => { Shop.from = 'drag'; return { title: 'DRAG STRIP', sub: '1/8 mile · see what every part is worth · all parts free to try here', back: () => { Shop.from = 'shop'; Shop.bench(); openScreen('shop'); }, compact: true, preview: table, rows: [Shop.bikeRow(), ...Shop.tabs(), { label: 'MAKE A RUN ➜', ok: () => startRide() }, { label: 'TIME SLIPS', ok: () => openScreen('slips') }] }; },
    dragres: () => ({ title: 'TIME SLIP', sub: () => { const st = (res.stock || simStock()).c, d = st - res.me.c; return label(res.me.p) + (label(res.me.p) === 'STOCK' ? '' : ` · ${Math.abs(d).toFixed(2)}s ${d >= 0 ? 'QUICKER' : 'SLOWER'} THAN STOCK`) + (res.old && res.better ? ' · NEW BEST!' : ''); }, back: () => openScreen('drag'), compact: true, preview: slip, rows: [{ label: 'RUN IT AGAIN ➜', ok: () => startRide() }, { label: 'CHANGE PARTS', ok: () => openScreen('drag') }, { label: 'TIME SLIPS', ok: () => openScreen('slips') }] }),
    slips: () => ({ title: 'TIME SLIPS', sub: () => B().name + ' · your best run with each setup', back: () => openScreen('drag'), compact: true, preview: board, rows: [Shop.bikeRow(), { label: 'FIT THE QUICKEST SETUP', ok: () => { const q = (slips[B().id] || [])[0]; if (q) { Shop.fitAll(q.p); addPop('FITTED: ' + label(q.p), '#76ff03', 100, 0.8); } } }, { label: 'BACK TO THE STRIP', ok: () => openScreen('drag') }] })
  });
  return { DEF, begin, step, done, ghosts, hud, simulate, label, open() { Shop.strip(); openScreen('drag'); } };
})();
