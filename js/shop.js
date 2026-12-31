// =========================================================
// SHOP.JS - the WORKSHOP: chassis parts for every bike, and a test track to feel them on, stock against yours.
// Everything is free to try here. To ride a part on the real tracks it has to be in the garage: bought with bolts, or won in arcade (garage.js).
// Runs on parts have their own times and ghosts ('~m' on the end of the saved name), so stock records stay stock. Online is stock only.
// What a part does to the bike's shape is in physics.js (bike.geo). The numbers for each part are in rig() below.
// =========================================================
function buildTestTrack() {
  const b = makeTrackBuilder(), ph = [], zone = n => ph.push([b.x, n]);
  b.flat(520, 'road').sign('TEST TRACK', 'STOCK vs YOURS ➜');
  zone('WHOOPS'); b.hills(1040, 15, 10, 'dirt').flat(300, 'dirt'); b.cp();
  zone('SQUARE EDGES'); for (const h of [10, 14, 18]) b.log(h, 'log').flat(230, 'rock'); b.bumps(420, 'rock').flat(200, 'dirt'); b.cp();
  zone('BIG FLAT LANDING'); b.ramp(260, -110, 'dirt').drop(260, 'dirt').flat(1000, 'dirt').slope(420, -150, 'dirt'); b.cp();
  zone('STEEP CLIMB'); b.slope(620, -300, 'dirt').flat(160, 'grass').slope(560, 300, 'grass').flat(160, 'dirt'); b.cp();
  zone('WHEELIE STRAIGHT'); b.flat(1500, 'road');
  const t = b.finish(700, 'road'); t.M.zones = ph; return t;
}
const Shop = (() => {
  const INCH = 1.618;   // px in an inch (a full-size bike's 94 px wheelbase = 58 in)
  const G1 = 0.21;   // how much gravity changes a speed in one frame: a hit is measured in multiples of it
  const DEF = { id: 'bench', name: 'TEST TRACK', sub: 'WORKSHOP', theme: 'tropic', build: buildTestTrack, gold: 0, silver: 0 };
  const LT = k => cur()[k] > 1 ? 'BAJA TRAVEL' : cur()[k] ? (k === 'fork' && (B().wb || 70) < 80 ? 'FULL-SIZE' : 'LONG TRAVEL') : 'STOCK', ARMS = [0, 2, 4, 6, 8, 10, 12];
  let all = Store.get('shop', {}), on = false, back = 0, cfg = 'mine', mixed = false, runs = {}, st = null, strip = false, from = 'shop', armed = '', padWas = false, hit = null, shown = {}, zoneAt = -1;
  const none = () => ({ fork: 0, shock: 0, arm: 0, rake: 0, filter: 0, exh: 0, cam: 0, turbo: 0, volt: 0, watt: 0, nos: 0 }), ENG = ['filter', 'exh', 'cam', 'turbo', 'volt', 'watt', 'nos'];
  const parts = id => Object.assign(none(), all[id]), B = () => BIKES[bikeIdx];
  const noChassis = p => !p.fork && !p.shock && !p.arm && !p.rake, noEngine = p => !ENG.some(k => p[k]), isStock = p => noChassis(p) && noEngine(p);
  // out on the tracks you only get what's yours
  const allow = () => on ? null : Garage.own();
  const cur = (id = B().id) => { const p = parts(id), a = allow(); if (a) { for (const k of ['fork', 'shock', 'filter', 'exh', 'cam', 'turbo', 'nos']) p[k] = Math.min(p[k] || 0, a[k]); p.arm = Math.min(p.arm, a.arm); if (!a.rake) p.rake = 0; p.volt = Math.min(p.volt, a.volt); p.watt = Math.min(p.watt, a.watt); } return p; };
  let use = Store.get('useParts', false);
  const fitted = () => { if (on || !use || Race.riding) return null; const p = cur(); return isStock(p) ? null : p; };   // the parts on the bike for a normal solo ride, or null = stock
  const key = c => B().id + c + JSON.stringify(tuneOf(B().id)) + (c === 'mine' ? JSON.stringify(cur()) : '');
  const set = (k, v) => { const p = parts(B().id); p[k] = v; all[B().id] = p; Store.set('shop', all); };
  // a bike with parts bolted on
  function rig(bike, p) {
    const b = tunedBike(bike); if (!noEngine(p)) { b.eng = { elec: bike.style === 'electric' }; for (const k of ENG) b.eng[k] = p[k] || 0; if (p.exh && !b.eng.elec) b.pipe = 'race'; } if (noChassis(p)) return b;
    const small = (bike.wb || 70) < 80, F0 = small ? 10 : 21, R0 = small ? 9 : 22, F1 = p.fork > 1 ? small ? 27 : 35 : small ? 20 : 27, R1 = p.shock > 1 ? small ? 25 : 36 : small ? 18 : 28, k = v => (small ? 1.05 : 1.25) + (v > 1 ? 0.15 : 0), c = v => (small ? 1.1 : 1.35) + (v > 1 ? 0.15 : 0);   // (the mini gets a full-size bike's fork)
    if (p.fork) b.sus.travelF = F1; if (p.shock) b.sus.travelR = R1;
    b.geo = { arm: p.arm * INCH, rake: p.rake, fork: p.fork ? 0.4 * (F1 - F0) : 0, shock: p.shock ? 0.4 * (R1 - R0) : 0, springF: p.fork ? k(p.fork) : 1, springR: p.shock ? k(p.shock) : 1, dampF: p.fork ? c(p.fork) : 1, dampR: p.shock ? c(p.shock) : 1 };
    return b;
  }
  const bike = (c = cfg) => c === 'stock' ? tunedBike(B()) : rig(B(), cur());
  // let the real physics settle the bike on flat ground, then measure it
  function stance(c) {
    const k = key(c); if (shown[k]) return shown[k]; if (Object.keys(shown).length > 60) shown = {};
    if (!demoTrack) { const b = makeTrackBuilder(); b.flat(1400, 'dirt'); demoTrack = b.finish(400); }
    const s = createSim(demoTrack, bike(c)); s.place(600); for (let i = 0; i < 160; i++) s.step({ gas: 0, brake: 1, lean: 0 });
    const v = simView(s), wb = Math.hypot(v.F.x - v.R.x, v.F.y - v.R.y), rake = s.rake(), r = rake * Math.PI / 180, wr = s.wr / INCH;
    // the drop test: let go from 10 ft up, dead level, and see how hard the frame gets hit
    const d = createSim(demoTrack, bike(c)); d.place(600); for (let i = 0; i < 100; i++) d.step({ gas: 0, brake: 1, lean: 0 }); d.launch(120 * INCH, 3, 0);
    let was = null, g = 0, drop = 0; for (let i = 0; i < 130; i++) { d.step({ gas: 0, brake: 0, lean: 0 }); const y = (d.p[3].y - d.p[3].py + d.p[4].y - d.p[4].py) / 2; if (was != null && i > 1) { g += ((was - y) / G1 - g) * 0.5; drop = Math.max(drop, g); } was = y; }
    const h = s.frame().toW(s.geo.HEADF.x, s.geo.HEADF.y);
    return shown[k] = { v, drop, wb: wb / INCH, rake, trail: (wr * Math.sin(r) - 1) / Math.cos(r), tf: s.geo.TRAVEL_F / INCH, tr: s.geo.TRAVEL_R / INCH, head: h, bike: bike(c), wr: s.wr };
  }
  const len = v => Dash.unit === 'MPH' ? v.toFixed(1) + ' in' : Math.round(v * 25.4) + ' mm', deg = v => v.toFixed(1) + '°';
  function drawBench(x, y, w, h) {
    const a = stance('stock'), m = stance('mine'), wide = w > 430, sc = Math.min(1.45, (h - 34) / 76), cx = x + (wide ? w * 0.29 : w * 0.3), gy = y + h - 22;
    ctx.save(); ctx.beginPath(); ctx.rect(x + 2, y + 2, w - 4, h - 4); ctx.clip();
    ctx.save(); ctx.translate(cx, gy); ctx.scale(sc, sc); ctx.translate(-600, -(a.v.R.y + a.wr));
    ctx.fillStyle = '#3a2f55'; ctx.fillRect(300, a.v.R.y + a.wr, 600, 2);
    const dx = (m.v.F.x + m.v.R.x - a.v.F.x - a.v.R.x) / 2; ctx.translate(-dx, 0);
    const one = (q, o) => drawRig({ ...q.v, spin: [0, 0], crashed: true }, RIDERS[riderIdx], q.bike, frame, o);
    if (!isStock(cur())) { ctx.save(); ctx.translate(dx + (m.head[0] - a.head[0] - dx), 0); one(a, { ghost: true }); ctx.restore(); }
    one(m, {});
    // the rake: the fork's line against straight up, and the wheelbase
    const [hx, hy] = m.head, F = m.v.F, l = Math.hypot(F.x - hx, F.y - hy), ux = (F.x - hx) / l, uy = (F.y - hy) / l, gnd = F.y + m.wr, k = (gnd - hy) / uy;
    ctx.lineWidth = 1.2; ctx.strokeStyle = '#00e5ff'; ctx.beginPath(); ctx.moveTo(hx - ux * 14, hy - uy * 14); ctx.lineTo(hx + ux * k, gnd); ctx.stroke();
    ctx.setLineDash([3, 3]); ctx.strokeStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(hx, hy - 14); ctx.lineTo(hx, gnd); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = '#ffd740'; ctx.beginPath(); ctx.arc(hx, hy, 40, Math.PI / 2 - Math.atan2(ux, uy), Math.PI / 2); ctx.stroke();
    ctx.strokeStyle = '#ffd740'; ctx.beginPath(); ctx.moveTo(m.v.R.x, gnd + 6); ctx.lineTo(F.x, gnd + 6); ctx.moveTo(m.v.R.x, gnd + 3); ctx.lineTo(m.v.R.x, gnd + 9); ctx.moveTo(F.x, gnd + 3); ctx.lineTo(F.x, gnd + 9); ctx.stroke();
    ctx.restore();
    const tx = x + w * (wide ? 0.6 : 0.62), c1 = x + w - 82, c2 = x + w - 14, lh = Math.min(19, (h - 24) / 6); text('STOCK', c1, y + 18, 10, '#8a8fa8', 'right'); text('YOURS', c2, y + 18, 10, '#76ff03', 'right');
    [['RAKE', a.rake, m.rake, deg], ['WHEELBASE', a.wb, m.wb, len], ['TRAIL', a.trail, m.trail, len], ['FORK', a.tf, m.tf, len], ['SHOCK', a.tr, m.tr, len], ['10 FT DROP', a.drop, m.drop, v => v.toFixed(1) + ' G']].forEach(([n, p, q, f], i) => {
      const ly = y + 20 + lh * (i + 1) - 3, ch = f(p) !== f(q); text(n, tx, ly, 11, '#80deea', 'left'); text(f(p), c1, ly, 11, '#8a8fa8', 'right', false); text(f(q), c2, ly, 11, ch ? '#76ff03' : '#e0e0e0', 'right'); });
    ctx.restore();
  }
  // ---- the numbers from a run ----
  function begin() { mixed = false; zoneAt = -1; st = { top: 0, hit: 0, uf: 0, ur: 0, sq: 0, sn: 0, shake: 0, vy: null, avg: 0 }; }
  function watch() {
    if (!st || !sim) return; const q = sim.p[3], u = sim.p[4], vy = (q.y - q.py + u.y - u.py) / 2;   // the frame: what's left after the suspension has done its job
    if (st.vy != null && !sim.crashed && !sim.finished) { const g = (st.vy - vy) / G1; st.avg += (g - st.avg) * 0.5; if (zoneAt === 0) { st.sq += g * g; st.shake = Math.sqrt(st.sq / ++st.sn); } if (sim.started && sim.t > 20) st.hit = Math.max(st.hit, st.avg); } st.vy = sim.crashed ? null : vy;
    if (sim.crashed || sim.finished) return; st.top = Math.max(st.top, sim.speed);
    st.uf = Math.max(st.uf, sim.comp[1] * sim.geo.TRAVEL_F / INCH); st.ur = Math.max(st.ur, sim.comp[0] * sim.geo.TRAVEL_R / INCH);
    const z = (M.zones || []).filter(z => sim.mid().x > z[0]).length - 1; if (z > zoneAt) { zoneAt = z; addPop(M.zones[z][1], '#80deea', 70, 0.9); }
  }
  function swap() {
    if (!sim || sim.crashed || sim.finished) return; if (isStock(cur())) { addPop('NO PARTS FITTED YET', '#ff8a65', 70, 0.8); return; }
    cfg = cfg === 'stock' ? 'mine' : 'stock'; mixed = mixed || sim.started; const o = sim; sim = createSim(track, bike()).takeOver(o); st.vy = null;
    addPop(cfg === 'stock' ? 'STOCK' : 'YOUR PARTS', cfg === 'stock' ? '#e0e0e0' : '#76ff03', 50, 1.1); Sound.blip(cfg === 'stock' ? 440 : 880, 0.09); Haptics.hit('tap');
  }
  const other = () => cfg === 'stock' ? 'mine' : 'stock', NAME = { stock: 'STOCK', mine: 'YOUR PARTS' }, get = c => runs[key(c)];
  const ride = c => { cfg = c; startRide(); };
  // buying: the first press asks, the second pays
  const buyIt = (k, v) => { const c = Garage.cost(k, v), id = k + v; if (armed !== id && Garage.bolts >= c) { armed = id; Sound.blip(620, 0.06); return; } armed = ''; if (Garage.buy(k, v)) { set(k, v); if (!on) setUse(true); const f = focus; openScreen(state); focus = Math.min(f, screen.rows.length - 1); } };
  const buyLabel = (k, v, pre) => armed === k + v ? `PRESS AGAIN: ${Garage.cost(k, v)} BOLTS FOR ${Garage.name(k, v)}` : pre;
  const tag = k => { if (!on || !cur()[k]) return ''; const c = Garage.cost(k, cur()[k]); return c ? ' · ' + c + ' BOLTS' : ' · YOURS'; };
  const lock = (name, k, v = 1) => ({ label: () => buyLabel(k, v, `BUY ${name}: ${Garage.cost(k, v)} BOLTS`), ok: () => buyIt(k, v) });
  // the shop counter on each parts screen. In the workshop: whatever is fitted and isn't yours yet, cheapest first. Out on the tracks: the next step up
  function counter(keys) {
    const next = () => on ? keys.filter(k => cur()[k] && Garage.cost(k, cur()[k])).map(k => [k, cur()[k]]).sort((a, b) => Garage.cost(...a) - Garage.cost(...b))[0] : keys.filter(k => Garage.has(k) && Garage.next(k)).map(k => [k, Garage.next(k)]).sort((a, b) => Garage.cost(...a) - Garage.cost(...b))[0];
    if (!on && !next()) return [];
    return [{ label: () => { const n = next(); return n ? buyLabel(n[0], n[1], `BUY ${Garage.name(...n)}: ${Garage.cost(...n)} BOLTS`) : keys.some(k => cur()[k]) ? 'THESE ARE ALL YOURS ✓' : 'FIT A PART TO SEE ITS PRICE'; }, ok: () => { const n = next(); if (n) buyIt(...n); } }];
  }
  const CH = ['fork', 'shock', 'arm', 'rake'], EK = () => elec() ? ['volt', 'watt', 'nos'] : ['filter', 'exh', 'cam', 'turbo', 'nos'];
  const pick = (k, list, d) => { const v = cur()[k], i = list.indexOf(v); set(k, list[(i + d + list.length) % list.length]); };
  const row = (label, fn) => ({ label, left: () => fn(-1), right: () => fn(1), ok: () => fn(1), halves: true });
  // the four part rows, shared by the workshop and the fitting screen. locked = still to be won in arcade
  const upTo = (k, a) => Garage.P[k].map((_, i) => i).filter(v => !a || v <= a[k]);
  function partRows() {
    const a = allow();
    return [
      a && !a.fork ? lock('FORK', 'fork') : row(() => 'FORK: ◀ ' + LT('fork') + ' ▶' + tag('fork'), d => pick('fork', upTo('fork', a), d)),
      a && !a.shock ? lock('REAR SHOCK', 'shock') : row(() => 'REAR SHOCK: ◀ ' + LT('shock') + ' ▶' + tag('shock'), d => pick('shock', upTo('shock', a), d)),
      a && !a.arm ? lock('SWINGARM', 'arm', 2) : row(() => { const v = cur().arm; return 'SWINGARM: ◀ ' + (v ? '+' + (Dash.unit === 'MPH' ? v + ' in' : Math.round(v * 25.4) + ' mm') : 'STOCK') + ' ▶' + tag('arm'); }, d => pick('arm', ARMS.filter(v => !a || v <= a.arm), d)),
      a && !a.rake ? lock('RAKE', 'rake') : row(() => { const r = cur().rake; return 'RAKE: ◀ ' + (r ? Math.abs(r).toFixed(1) + '° ' + (r > 0 ? 'SLACKER' : 'STEEPER') : 'STOCK') + ' ▶' + tag('rake'); }, d => set('rake', clamp(cur().rake + d * 0.5, -3, 3)))
    ];
  }
  const elec = () => B().style === 'electric', yes = k => cur()[k] ? 'FITTED' : 'STOCK', flick = k => () => set(k, cur()[k] ? 0 : 1);
  const VOLTS = ['36 V (STOCK)', '48 V', '72 V', '96 V', '120 V'], WATTS = ['650 W (STOCK)', '1500 W', '3000 W', '5000 W', '8000 W'];
  function engineRows() {
    const a = allow();
    const one = (name, k) => a && !a[k] ? lock(name, k) : row(() => name + ': ◀ ' + yes(k) + ' ▶' + tag(k), flick(k));
    return elec() ? [
      a && !a.volt ? lock('48 V BATTERY', 'volt') : row(() => 'BATTERY: ◀ ' + VOLTS[cur().volt] + ' ▶' + tag('volt'), d => pick('volt', upTo('volt', a), d)),
      a && !a.watt ? lock('1500 W MOTOR', 'watt') : row(() => 'MOTOR: ◀ ' + WATTS[cur().watt] + ' ▶' + tag('watt'), d => pick('watt', upTo('watt', a), d)),
      one('BOOST BUTTON', 'nos')
    ] : [one('AIR FILTER', 'filter'), one('RACE EXHAUST', 'exh'), one('CAM', 'cam'), a && !a.turbo ? lock('TURBO', 'turbo') : row(() => 'TURBO: ◀ ' + ['NONE', 'FITTED', 'BIG ONE'][cur().turbo] + ' ▶' + tag('turbo'), d => pick('turbo', upTo('turbo', a), d)), one('NITROUS', 'nos')];
  }
  // the dyno: the same numbers the physics uses, drawn as power against speed
  function dyno(c) {
    const k = key(c) + 'dyno'; if (shown[k]) return shown[k]; if (!demoTrack) stance('stock'); const s = createSim(demoTrack, bike(c)), e = s.bike.eng, top = s.topR(1, false), W = s.watts || (elec() ? 650 : 0);
    let peak = 0; for (let r = 0; r <= top; r += 0.01) peak = Math.max(peak, s.hp(r)); const K = W ? W / 1000 / peak : 1, line = nos => { const t = s.topR(1, nos), L = []; for (let i = 0; i <= 40; i++) { const r = t * i / 40; L.push([r * s.topV(0, false) / s.topR(0, false), s.hp(r, 1, nos) * K]); } return L; };
    return shown[k] = { line: line(false), nos: e && e.nos ? line(true) : null, peak: peak * K, top: s.topV(1, false), topN: e && e.nos ? s.topV(1, true) : 0, hill: s.steepest(), starved: W && s.volts && [650, 1500, 3000, 5000, 8000][e.watt || 0] > W ? W : 0 };
  }
  function drawDyno(x, y, w, h) {
    const a = dyno('stock'), m = dyno('mine'), un = elec() ? 'KW' : 'HP', gx = x + 40, gw = w * 0.52 - 40, gy = y + h - 24, gh = h - 44, vx = Math.max(a.top, m.topN || m.top) * 1.05, vy = Math.max(a.peak, m.peak, ...(m.nos || [[0, 0]]).map(p => p[1])) * 1.1;
    ctx.save(); ctx.beginPath(); ctx.rect(x + 2, y + 2, w - 4, h - 4); ctx.clip(); ctx.strokeStyle = '#2a2140'; ctx.lineWidth = 1; ctx.beginPath(); for (let i = 0; i <= 4; i++) { ctx.moveTo(gx, gy - gh * i / 4); ctx.lineTo(gx + gw, gy - gh * i / 4); ctx.moveTo(gx + gw * i / 4, gy); ctx.lineTo(gx + gw * i / 4, gy - gh); } ctx.stroke();
    for (let i = 0; i <= 2; i++) { text(vy < 10 ? (vy * i / 2).toFixed(1) : String(Math.round(vy * i / 2)), gx - 5, gy - gh * i / 2 + 4, 9, '#8a8fa8', 'right', false); text(String(Dash.kmh(vx * i / 2)), gx + gw * i / 2, gy + 11, 9, '#8a8fa8', 'center', false); }
    text(un, gx + 4, gy - gh - 6, 9, '#8a8fa8', 'left'); text(Dash.unit, gx + gw - 4, gy + 20, 9, '#8a8fa8', 'right');
    const plot = (L, col, lw, dash) => { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineJoin = 'round'; if (dash) ctx.setLineDash([4, 4]); ctx.beginPath(); for (const [v, p] of L) ctx.lineTo(gx + gw * v / vx, gy - gh * p / vy); ctx.lineTo(gx + gw * L[L.length - 1][0] / vx, gy); ctx.stroke(); ctx.setLineDash([]); };
    if (m.nos) plot(m.nos, '#40c4ff', 1.5, true); plot(a.line, '#8a8fa8', 2); plot(m.line, '#76ff03', 2.5);
    const tx = x + w * 0.58, c1 = x + w - 82, c2 = x + w - 14, lh = Math.min(20, (h - 26) / 5), hill = v => v > 60 ? '60°+' : Math.round(v) + '°', pw = v => (un === 'KW' ? v.toFixed(1) : Math.round(v)) + ' ' + un, sp = v => v ? Dash.kmh(v) + ' ' + Dash.unit : '—'; text('STOCK', c1, y + 18, 10, '#8a8fa8', 'right'); text('YOURS', c2, y + 18, 10, '#76ff03', 'right');
    [['POWER', a.peak, m.peak, pw], ['TOP SPEED', a.top, m.top, sp], [elec() ? 'ON BOOST' : 'ON NITROUS', 0, m.topN, sp], ['STEEPEST HILL', a.hill, m.hill, hill]].forEach(([n, p, q, f], i) => { const ly = y + 20 + lh * (i + 1) - 2; text(n, tx, ly, 11, '#80deea', 'left'); text(f(p), c1, ly, 11, '#8a8fa8', 'right', false); text(f(q), c2, ly, 11, f(p) !== f(q) ? '#76ff03' : '#e0e0e0', 'right'); });
    const note = m.starved ? 'THE BATTERY CAN ONLY FEED ' + (m.starved / 1000).toFixed(1) + ' KW: ADD VOLTS' : !noEngine(cur()) && cur().arm < 4 && m.hill > 75 ? cur().volt >= 3 && cur().watt >= 3 ? 'IT WILL LOOP OUT LIKE THIS: ADD A SWINGARM' : 'THE FRONT WILL GET LIGHT: A SWINGARM HELPS' : ''; if (note) text(note, tx - 6, y + 20 + lh * 5 - 4, Math.min(10, w * 0.4 / note.length / 0.61), '#ff8a65', 'left'); ctx.restore();
  }
  const home = () => openScreen(on ? from : 'fit'), using = r => { const w = f => () => { const was = JSON.stringify(cur()); f(); if (!on && JSON.stringify(cur()) !== was) setUse(true); }; return { ...r, left: w(r.left), right: w(r.right), ok: w(r.ok) }; };   // bolting something on means you want to ride it
  const sum = () => { const p = cur(), c = [p.fork, p.shock, p.arm, p.rake].filter(Boolean).length, e = ENG.filter(k => p[k]).length; return [c ? c + ' PART' + (c > 1 ? 'S' : '') : 'STOCK', e ? e + ' PART' + (e > 1 ? 'S' : '') : 'STOCK']; };
  const tabs = () => [{ label: () => 'CHASSIS: ' + sum()[0] + '  ➜', ok: () => openScreen('partsC') }, { label: () => (elec() ? 'BATTERY + MOTOR: ' : 'ENGINE: ') + sum()[1] + '  ➜', ok: () => openScreen('partsE') }];
  const go = d => { TRACKS.length = BASE_TRACKS; TRACKS.push(d); loadTrack(BASE_TRACKS); }, bikeRow = () => row(() => 'BIKE: ◀ ' + B().name + ' ▶', d => { bikeIdx = (bikeIdx + d + BIKES.length) % BIKES.length; });
  const setUse = v => { use = v; Store.set('useParts', v); };
  return {
    fitted, get use() { return use; }, flipUse() { setUse(!use); }, solo: () => { const p = fitted(); return p ? rig(B(), p) : tunedBike(B()); },
    // the couch: this bike with the parts chosen for it in the workshop, or null if it has none
    forBike: b => { const p = cur(b.id); return isStock(p) ? null : rig(b, p); },
    // a saved run remembers its parts, so it's drawn on the right bike
    rigOf(g) { const b = BIKES.find(q => q.id === g.bike) || BIKES[0]; if (!g.parts) return b; if (!g._rig) Object.defineProperty(g, '_rig', { value: rig(b, Object.assign(none(), g.parts)), enumerable: false }); return g._rig; },
    fit: () => ({ title: Arcade.on ? 'YOUR PARTS' : 'MY PARTS', sub: () => B().name + (Arcade.on ? ' · buy parts with bolts, or beat stages to win them' : ' · times on parts are kept apart from stock'), back: () => openScreen('bike'), compact: true, preview: drawBench, rows: [
      row(() => 'RIDE: ◀ ' + (use ? 'MY PARTS' : 'STOCK') + ' ▶', () => setUse(!use)),
      ...tabs(),
      { label: 'DONE ➜', ok: () => { openScreen('bike'); } }
    ] }),
    get on() { return on; }, bike, rig, begin() { if (strip) Drag.begin(); else begin(); }, watch() { if (strip) Drag.step(); else watch(); },
    // the drag strip (drag.js) borrows the workshop's bike and parts
    get onStrip() { return on && strip; }, strip() { strip = true; cfg = 'mine'; go(Drag.DEF); }, bench() { strip = false; go(DEF); }, now: () => cur(), none, tabs, bikeRow, fitAll(p) { all[B().id] = Object.assign(none(), p); Store.set('shop', all); }, set from(v) { from = v; },
    get mixed() { return mixed; }, get cfg() { return cfg; }, swap, stance, parts,
    open() { if (!on) back = trackIdx; on = true; strip = false; from = 'shop'; go(DEF); openScreen('shop'); },
    off() { if (!on) return; on = false; strip = false; from = 'shop'; TRACKS.length = BASE_TRACKS; loadTrack(back < BASE_TRACKS ? back : 0); },
    screen: () => ({ title: 'WORKSHOP', sub: 'try anything here for free · buy it to ride it on the tracks', back: () => openScreen('title'), compact: true, preview: drawBench, rows: [
      bikeRow(),
      ...tabs(),
      { label: 'TEST RIDE ➜', ok: () => ride('mine') },
      { label: 'DRAG STRIP ➜', ok: () => Drag.open() }
    ] }),
    chassis: () => ({ title: 'CHASSIS', sub: () => B().name, back: home, compact: true, preview: drawBench, rows: [...partRows().map(using), ...counter(CH), { label: 'DONE ➜', ok: home }] }),
    engine: () => ({ title: elec() ? 'BATTERY + MOTOR' : 'ENGINE', sub: () => B().name + (cur().nos ? ' · ' + (elec() ? 'boost' : 'nitrous') + ': RIGHT BUMPER / SPACE / the button above GAS' : ''), back: home, compact: true, preview: drawDyno, rows: [...engineRows().map(using), ...counter(EK()), { label: 'DONE ➜', ok: home }] }),
    pause: () => strip ? { title: 'PAUSED', sub: 'DRAG STRIP', back: () => { state = 'ride'; }, rows: [{ label: 'RESUME', ok: () => { state = 'ride'; } }, { label: 'BACK TO THE LINE', ok: () => startRide() }, { label: 'CHANGE PARTS', ok: () => openScreen('drag') }, { label: 'QUIT TO MENU', ok: () => openScreen('title') }] } : ({ title: 'PAUSED', sub: 'TEST TRACK · ' + NAME[cfg], back: () => { state = 'ride'; }, rows: [
      { label: 'RESUME', ok: () => { state = 'ride'; } },
      { label: () => 'SWAP TO ' + NAME[other()], ok: () => { state = 'ride'; swap(); } },
      { label: 'RESTART', ok: () => startRide() },
      { label: 'CHANGE PARTS', ok: () => openScreen('shop') },
      { label: 'QUIT TO MENU', ok: () => openScreen('title') }
    ] }),
    // the swap key: T, the SELECT / BACK button, or a tap on the label
    input(inp) {
      if (strip) return;
      const p = Input.pads()[0], b = !!(p && p.buttons[8] && p.buttons[8].pressed), tap = hit && inp.taps.some(t => t.x > hit.x && t.x < hit.x + hit.w && t.y > hit.y && t.y < hit.y + hit.h);
      if (Input.pressed('KeyT') || (b && !padWas) || tap) swap(); padWas = b;
    },
    ghosts() { if (strip) return Drag.ghosts(); const g = get(other()); return g && !isStock(cur()) ? [g.ghost] : []; },
    done() {
      if (strip) { Drag.done(); return; }
      if (!mixed) { const k = key(cfg), old = runs[k], r = { t: sim.t, f: sim.faults, ...st, ghost: { v: 2, rider: RIDERS[riderIdx].id, bike: B().id, rig: bike(), tag: NAME[cfg], t: sim.t, f: sim.faults, frames: rec.frames, cpT: rec.cpT } }; if (!old || score(r) <= score(old)) runs[k] = r; }
      openScreen('shopres');
    },
    results: () => ({ title: 'STOCK vs YOURS', sub: mixed ? 'you swapped parts on that run, so it was just for feel: these are your best full runs' : 'best run on each', back: () => openScreen('shop'), preview: drawTable, rows: [
      { label: 'RIDE ' + (other() === 'mine' ? 'WITH YOUR PARTS' : 'IT STOCK') + ' ➜', ok: () => ride(other()) },
      { label: 'SAME AGAIN', ok: () => ride(cfg) },
      { label: 'CHANGE PARTS', ok: () => openScreen('shop') }
    ] }),
    hud(s) {
      if (strip) { Drag.hud(s); return; }
      const touch = Input.usedTouch, y = 154, r = sim.rake(); ctx.fillStyle = 'rgba(10,6,20,0.8)'; rr(10, y, 250, touch ? 38 : 28, 6); ctx.fill(); ctx.strokeStyle = cfg === 'mine' ? '#76ff03' : '#8a8fa8'; ctx.lineWidth = 1.5; ctx.stroke();
      const ly = y + (touch ? 24 : 19); text(NAME[cfg], 20, ly, 13, cfg === 'mine' ? '#76ff03' : '#e0e0e0', 'left'); text('⇄ ' + (touch ? 'TAP' : 'T'), 112, ly, 11, '#ffd740', 'left'); text('RAKE ' + r.toFixed(1) + '°', 252, ly, 12, '#00e5ff', 'right');
      hit = { x: SAFE.l + 10 * s, y: SAFE.t + y * s, w: 250 * s, h: (touch ? 38 : 28) * s };
    }
  };
  function drawTable(x, y, w, h) {
    const a = get('stock'), m = get('mine'), c1 = x + w * 0.66, c2 = x + w * 0.9, lh = (h - 34) / 7; text('STOCK', c1, y + 22, 13, '#e0e0e0', 'right'); text('YOURS', c2, y + 22, 13, '#76ff03', 'right');
    const n = v => String(v), g = v => v.toFixed(1) + ' G';
    [['TIME', 't', fmt], ['FAULTS', 'f', n], ['TOP SPEED', 'top', v => Dash.kmh(v) + ' ' + Dash.unit, 1], ['HARDEST HIT', 'hit', g], ['WHOOPS SHAKE', 'shake', g], ['FORK TRAVEL USED', 'uf', len, 2], ['SHOCK TRAVEL USED', 'ur', len, 2]].forEach(([nm, k, f, hi], i) => {
      const ly = y + 30 + lh * (i + 0.7), p = a && a[k], q = m && m[k], both = a && m && f(p) !== f(q) && hi !== 2, win = both && (hi === 1 ? q > p : q < p);
      text(nm, x + 24, ly, 13, '#80deea', 'left'); text(a ? f(p) : '—', c1, ly, 13, both && !win ? '#ffd740' : '#e0e0e0', 'right'); text(m ? f(q) : '—', c2, ly, 13, win ? '#ffd740' : '#e0e0e0', 'right'); });
  }
})();
