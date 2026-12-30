// =========================================================
// SHOP.JS - the WORKSHOP: chassis parts for every bike, and a test track to feel them on, stock against yours.
// MY PARTS can also be ridden on every track and in couch races (all open), and in arcade mode, where each part has to be won first.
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
  const LT = k => cur()[k] ? (k === 'fork' && (B().wb || 70) < 80 ? 'FULL-SIZE' : 'LONG TRAVEL') : 'STOCK', ARMS = [0, 2, 4, 6];
  let all = Store.get('shop', {}), on = false, back = 0, cfg = 'mine', mixed = false, runs = {}, st = null, padWas = false, hit = null, shown = {}, zoneAt = -1;
  const none = () => ({ fork: 0, shock: 0, arm: 0, rake: 0 });
  const parts = id => Object.assign(none(), all[id]), B = () => BIKES[bikeIdx];
  const isStock = p => !p.fork && !p.shock && !p.arm && !p.rake;
  // in arcade mode you only get what you've won
  const allow = () => typeof Arcade !== 'undefined' && Arcade.on ? Arcade.won() : null;
  const cur = (id = B().id) => { const p = parts(id), a = allow(); if (a) { p.fork = a.fork && p.fork; p.shock = a.shock && p.shock; p.arm = Math.min(p.arm, a.arm); p.rake = a.rake ? p.rake : 0; } return p; };
  let use = Store.get('useParts', false);
  const fitted = () => { if (on || !use || Race.riding) return null; const p = cur(); return isStock(p) ? null : p; };   // the parts on the bike for a normal solo ride, or null = stock
  const key = c => B().id + c + JSON.stringify(tuneOf(B().id)) + (c === 'mine' ? JSON.stringify(cur()) : '');
  const set = (k, v) => { const p = parts(B().id); p[k] = v; all[B().id] = p; Store.set('shop', all); };
  // a bike with parts bolted on
  function rig(bike, p) {
    const b = tunedBike(bike); if (isStock(p)) return b;
    const small = (bike.wb || 70) < 80, F0 = small ? 10 : 21, R0 = small ? 9 : 22, F1 = small ? 20 : 27, R1 = small ? 18 : 28, K = small ? 1.05 : 1.25, C = small ? 1.1 : 1.35;   // (the mini gets a full-size bike's fork)
    if (p.fork) b.sus.travelF = F1; if (p.shock) b.sus.travelR = R1;
    b.geo = { arm: p.arm * INCH, rake: p.rake, fork: p.fork ? 0.4 * (F1 - F0) : 0, shock: p.shock ? 0.4 * (R1 - R0) : 0, springF: p.fork ? K : 1, springR: p.shock ? K : 1, dampF: p.fork ? C : 1, dampR: p.shock ? C : 1 };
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
  function begin() { mixed = false; zoneAt = -1; st = { hit: 0, uf: 0, ur: 0, sq: 0, sn: 0, shake: 0, vy: null, avg: 0 }; }
  function watch() {
    if (!st || !sim) return; const q = sim.p[3], u = sim.p[4], vy = (q.y - q.py + u.y - u.py) / 2;   // the frame: what's left after the suspension has done its job
    if (st.vy != null && !sim.crashed && !sim.finished) { const g = (st.vy - vy) / G1; st.avg += (g - st.avg) * 0.5; if (zoneAt === 0) { st.sq += g * g; st.shake = Math.sqrt(st.sq / ++st.sn); } if (sim.started && sim.t > 20) st.hit = Math.max(st.hit, st.avg); } st.vy = sim.crashed ? null : vy;
    if (sim.crashed || sim.finished) return;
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
  const pick = (k, list, d) => { const v = cur()[k], i = list.indexOf(v); set(k, list[(i + d + list.length) % list.length]); };
  const row = (label, fn) => ({ label, left: () => fn(-1), right: () => fn(1), ok: () => fn(1), halves: true });
  // the four part rows, shared by the workshop and the fitting screen. locked = still to be won in arcade
  function partRows() {
    const a = allow(), lock = (name, k) => row(() => name + ': LOCKED · BEAT STAGE ' + Arcade.stageFor(k), () => { addPop('WIN IT IN ARCADE: BEAT STAGE ' + Arcade.stageFor(k), '#ff8a65', 80, 0.8); });
    return [
      a && !a.fork ? lock('FORK', 'fork') : row(() => 'FORK: ◀ ' + LT('fork') + ' ▶', d => pick('fork', [0, 1], d)),
      a && !a.shock ? lock('REAR SHOCK', 'shock') : row(() => 'REAR SHOCK: ◀ ' + LT('shock') + ' ▶', d => pick('shock', [0, 1], d)),
      a && !a.arm ? lock('SWINGARM', 'arm') : row(() => { const v = cur().arm; return 'SWINGARM: ◀ ' + (v ? '+' + (Dash.unit === 'MPH' ? v + ' in' : Math.round(v * 25.4) + ' mm') : 'STOCK') + ' ▶'; }, d => pick('arm', ARMS.filter(v => !a || v <= a.arm), d)),
      a && !a.rake ? lock('RAKE', 'rake') : row(() => { const r = cur().rake; return 'RAKE: ◀ ' + (r ? Math.abs(r).toFixed(1) + '° ' + (r > 0 ? 'SLACKER' : 'STEEPER') : 'STOCK') + ' ▶'; }, d => set('rake', clamp(cur().rake + d * 0.5, -3, 3)))
    ];
  }
  const setUse = v => { use = v; Store.set('useParts', v); };
  return {
    fitted, get use() { return use; }, flipUse() { setUse(!use); }, solo: () => { const p = fitted(); return p ? rig(B(), p) : tunedBike(B()); },
    // the couch: this bike with the parts chosen for it in the workshop, or null if it has none
    forBike: b => { const p = parts(b.id); return isStock(p) ? null : rig(b, p); },
    // a saved run remembers its parts, so it's drawn on the right bike
    rigOf(g) { const b = BIKES.find(q => q.id === g.bike) || BIKES[0]; if (!g.parts) return b; if (!g._rig) Object.defineProperty(g, '_rig', { value: rig(b, Object.assign(none(), g.parts)), enumerable: false }); return g._rig; },
    fit: () => ({ title: Arcade.on ? 'YOUR PARTS' : 'MY PARTS', sub: () => B().name + (Arcade.on ? ' · beat stages to win more' : ' · times on parts are kept apart from stock'), back: () => openScreen('bike'), compact: true, preview: drawBench, rows: [
      row(() => 'RIDE: ◀ ' + (use ? 'MY PARTS' : 'STOCK') + ' ▶', () => setUse(!use)),
      ...partRows().map(r => { const w = f => () => { const was = JSON.stringify(cur()); f(); if (JSON.stringify(cur()) !== was) setUse(true); }; return { ...r, left: w(r.left), right: w(r.right), ok: w(r.ok) }; }),   // bolting something on means you want to ride it
      { label: 'DONE ➜', ok: () => { openScreen('bike'); } }
    ] }),
    get on() { return on; }, bike, rig, begin, watch, get mixed() { return mixed; }, get cfg() { return cfg; }, swap, stance, parts,
    open() { if (!on) back = trackIdx; on = true; TRACKS.length = BASE_TRACKS; TRACKS.push(DEF); loadTrack(BASE_TRACKS); openScreen('shop'); },
    off() { if (!on) return; on = false; TRACKS.length = BASE_TRACKS; loadTrack(back < BASE_TRACKS ? back : 0); },
    screen: () => ({ title: 'WORKSHOP', sub: 'bolt parts on, then feel the difference on the test track', back: () => openScreen('title'), compact: true, preview: drawBench, rows: [
      row(() => 'BIKE: ◀ ' + B().name + ' ▶', d => { bikeIdx = (bikeIdx + d + BIKES.length) % BIKES.length; }),
      ...partRows(),
      { label: 'TEST RIDE ➜', ok: () => ride('mine') }
    ] }),
    pause: () => ({ title: 'PAUSED', sub: 'TEST TRACK · ' + NAME[cfg], back: () => { state = 'ride'; }, rows: [
      { label: 'RESUME', ok: () => { state = 'ride'; } },
      { label: () => 'SWAP TO ' + NAME[other()], ok: () => { state = 'ride'; swap(); } },
      { label: 'RESTART', ok: () => startRide() },
      { label: 'CHANGE PARTS', ok: () => openScreen('shop') },
      { label: 'QUIT TO MENU', ok: () => openScreen('title') }
    ] }),
    // the swap key: T, the SELECT / BACK button, or a tap on the label
    input(inp) {
      const p = Input.pads()[0], b = !!(p && p.buttons[8] && p.buttons[8].pressed), tap = hit && inp.taps.some(t => t.x > hit.x && t.x < hit.x + hit.w && t.y > hit.y && t.y < hit.y + hit.h);
      if (Input.pressed('KeyT') || (b && !padWas) || tap) swap(); padWas = b;
    },
    ghosts() { const g = get(other()); return g && !isStock(cur()) ? [g.ghost] : []; },
    done() {
      if (!mixed) { const k = key(cfg), old = runs[k], r = { t: sim.t, f: sim.faults, ...st, ghost: { v: 2, rider: RIDERS[riderIdx].id, bike: B().id, rig: bike(), tag: NAME[cfg], t: sim.t, f: sim.faults, frames: rec.frames, cpT: rec.cpT } }; if (!old || score(r) <= score(old)) runs[k] = r; }
      openScreen('shopres');
    },
    results: () => ({ title: 'STOCK vs YOURS', sub: mixed ? 'you swapped parts on that run, so it was just for feel: these are your best full runs' : 'best run on each', back: () => openScreen('shop'), preview: drawTable, rows: [
      { label: 'RIDE ' + (other() === 'mine' ? 'WITH YOUR PARTS' : 'IT STOCK') + ' ➜', ok: () => ride(other()) },
      { label: 'SAME AGAIN', ok: () => ride(cfg) },
      { label: 'CHANGE PARTS', ok: () => openScreen('shop') }
    ] }),
    hud(s) {
      const touch = Input.usedTouch, y = 154, r = sim.rake(); ctx.fillStyle = 'rgba(10,6,20,0.8)'; rr(10, y, 250, touch ? 38 : 28, 6); ctx.fill(); ctx.strokeStyle = cfg === 'mine' ? '#76ff03' : '#8a8fa8'; ctx.lineWidth = 1.5; ctx.stroke();
      const ly = y + (touch ? 24 : 19); text(NAME[cfg], 20, ly, 13, cfg === 'mine' ? '#76ff03' : '#e0e0e0', 'left'); text('⇄ ' + (touch ? 'TAP' : 'T'), 112, ly, 11, '#ffd740', 'left'); text('RAKE ' + r.toFixed(1) + '°', 252, ly, 12, '#00e5ff', 'right');
      hit = { x: SAFE.l + 10 * s, y: SAFE.t + y * s, w: 250 * s, h: (touch ? 38 : 28) * s };
    }
  };
  function drawTable(x, y, w, h) {
    const a = get('stock'), m = get('mine'), c1 = x + w * 0.66, c2 = x + w * 0.9, lh = (h - 34) / 6; text('STOCK', c1, y + 22, 13, '#e0e0e0', 'right'); text('YOURS', c2, y + 22, 13, '#76ff03', 'right');
    const n = v => String(v), g = v => v.toFixed(1) + ' G';
    [['TIME', 't', fmt], ['FAULTS', 'f', n], ['HARDEST HIT', 'hit', g], ['WHOOPS SHAKE', 'shake', g], ['FORK TRAVEL USED', 'uf', len, 2], ['SHOCK TRAVEL USED', 'ur', len, 2]].forEach(([nm, k, f, hi], i) => {
      const ly = y + 30 + lh * (i + 0.7), p = a && a[k], q = m && m[k], both = a && m && f(p) !== f(q) && hi !== 2, win = both && q < p;
      text(nm, x + 24, ly, 13, '#80deea', 'left'); text(a ? f(p) : '—', c1, ly, 13, both && !win ? '#ffd740' : '#e0e0e0', 'right'); text(m ? f(q) : '—', c2, ly, 13, win ? '#ffd740' : '#e0e0e0', 'right'); });
  }
})();
