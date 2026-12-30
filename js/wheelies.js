// =========================================================
// WHEELIES.JS - the seven challenges on BALANCE POINT, and how the track gets unlocked.
// The track itself is buildBalance in tracks.js: M.chal holds each test (which one, where it counts, what to reach).
// Missed one? BACK TO CHECKPOINT puts you in front of it again, even just after it. Once ticked it stays ticked for that ride.
// RIDE keeps the track locked until somebody holds a 5 second wheelie at WHEELIE PARK, or arcade mode gets that far.
// =========================================================
const Wheelies = (() => {
  const SILVER = 4, NEED = 5, ID = 'balance';
  const mph = v => v * 6 * 0.6214, limit = z => Dash.unit === 'MPH' ? z.n + ' MPH' : Math.round(z.n * 1.609) + ' KM/H';
  const INFO = {
    hold:   ['HOLD IT',       z => `HOLD A WHEELIE FOR ${z.n} SECONDS`],
    hot:    ['HOT ROAD',      () => 'KEEP THE FRONT WHEEL OFF THE HOT STRIPS'],
    roll:   ['ROLLERS',       () => 'FRONT WHEEL UP FROM GATE TO GATE'],
    kerb:   ['KERB CRAWL',    () => 'UP THE KERBS, FRONT WHEEL NEVER DOWN'],
    trap:   ['SPEED TRAP',    z => 'WHEELIE PAST THE CAMERA AT ' + limit(z)],
    twelve: ["12 O'CLOCK",    z => `STAY PAST 75° FOR ${z.n} SECOND. BRAKE BRINGS IT BACK`],
    line:   ['OVER THE LINE', () => 'CROSS THE FINISH ON THE BACK WHEEL']
  };
  let st = [], run = 0, hi = 0, grace = 0, flashF = 0, shown = -1;
  const list = () => (M && M.chal) || [], on = () => trackDef.mode === 'stars', count = () => st.filter(s => s.done).length;
  // ---- the lock ----
  const held = () => Math.max(Store.get('wh_wheelie', 0), Store.get('wh_wheelie~m', 0));
  const open = () => { if (Store.get('balance_open', false)) return true; const ok = held() >= NEED || Arcade.S.open > Arcade.ORDER.indexOf(ID); if (ok) Store.set('balance_open', true); return ok; };
  const locked = d => d.id === ID && !Arcade.on && !open();
  function begin() { st = list().map(() => ({ s: 'wait', done: false })); run = hi = grace = 0; shown = -1; flashF = 0; }
  const best = () => Store.get('balance_best', []);
  function win(z, i) {
    st[i].done = true; st[i].s = 'done'; flashF = 60; const b = best(); if (!b.includes(z.k)) Store.set('balance_best', [...b, z.k]);
    const all = count() === st.length; addPop(all ? 'ALL SEVEN! WHEELIE MASTER!' : `★ ${INFO[z.k][0]} DONE!`, all ? '#ffd740' : '#76ff03', 130, all ? 1.2 : 1.1); Haptics.hit('big');
    [784, 988, 1175].forEach((f, k) => setTimeout(() => Sound.blip(f, 0.12, 'triangle', 0.08), k * 90));
  }
  function miss(z, i, why) { st[i].s = 'miss'; addPop(why || 'FRONT WHEEL DOWN!', '#ff8a65', 90, 0.9); addPop('CHECKPOINT = TRY AGAIN', '#ffffff', 90, 0.7); Sound.blip(180, 0.18, 'sawtooth', 0.06); }
  // the test you're on now: the first one whose end you haven't passed
  const nowAt = () => { const x = sim.p[1].x; let i = list().findIndex(z => x < z.x2 + 30); return i < 0 ? list().length - 1 : i; };
  // called once per step, right after the physics
  function step() {
    if (!on() || !st.length) return; if (flashF) flashF--;
    const L = list(), [R, F] = sim.p, ang = sim.crashed ? 0 : wheelieUp(sim), moving = sim.speed > 1.5, up = ang > 0.12 && moving;
    if (sim.events.some(e => e.k === 'finish')) { const i = L.findIndex(z => z.k === 'line'); if (up && !st[i].done) win(L[i], i); else if (!st[i].done) st[i].s = 'miss'; return; }
    if (sim.finished) return;
    if (up) { run++; grace = 10; } else if (sim.contact[1] || sim.crashed || !moving || --grace <= 0) run = 0; else run++;   // little hops off the back wheel don't end it
    hi = up && ang > 1.31 ? hi + 1 : 0;
    L.forEach((z, i) => {
      const s = st[i]; if (s.done || z.k === 'line') return;
      if (F.x < z.x1) { s.s = 'wait'; s.from = run; return; }        // in front of it (again)
      if (s.s === 'wait') { s.s = 'live'; run = Math.min(run, 1); if ((z.k === 'roll' || z.k === 'kerb') && !up && !sim.crashed && sim.contact[1]) return miss(z, i, 'FRONT WHEEL UP BEFORE THE GATE!'); }
      if (s.s !== 'live') return;
      if (sim.crashed) { s.s = 'miss'; return; }
      const past = F.x > z.x2;
      if (z.k === 'hold') { if (run >= z.n * 60) win(z, i); else if (past) miss(z, i, 'SO CLOSE!'); }
      else if (z.k === 'twelve') { if (hi >= z.n * 60) win(z, i); else if (past) miss(z, i, 'NOT HIGH ENOUGH!'); }
      else if (z.k === 'trap') { if (F.x >= z.trap) { const v = mph(sim.speed); if (up && v >= z.n) win(z, i); else miss(z, i, up ? `TOO SLOW: ${Dash.kmh(sim.speed)} ${Dash.unit}` : 'FRONT WHEEL WAS DOWN!'); Sound.blip(1400, 0.07); flashF = 60; } }
      else if (z.k === 'hot') { if (sim.contact[1] && z.spots.some(([a, b]) => F.x > a && F.x < b)) { miss(z, i, 'OW! HOT HOT HOT!'); for (let k = 0; k < 14; k++) parts.push({ x: F.x, y: F.y + 14, vx: (Math.random() - 0.3) * 5, vy: -1 - Math.random() * 4, life: 34, max: 34, col: k % 2 ? '#ff9100' : '#ff3d00', sz: 3, g: 0.12 }); } else if (past) win(z, i); }
      else { if (sim.contact[1]) miss(z, i); else if (past) win(z, i); }
    });
    // rode past the next checkpoint without getting it: until the next test starts, BACK TO CHECKPOINT still means the one you missed
    const i = L.findLastIndex(z => F.x > z.x2), c = M.checkpoints[sim.cpIdx - 1];
    if (c && !sim.crashed) sim.lastCp = i >= 0 && !st[i].done && F.x < L[Math.min(i + 1, L.length - 1)].x1 ? M.checkpoints[i] : c;
  }
  // ---- drawing ----
  const arch = (x, y, col) => { const h = 128; ctx.fillStyle = '#263238'; ctx.fillRect(x - 3, y - h, 6, h); ctx.fillStyle = col; for (let k = 0; k < 4; k++) if (k % 2 === 0) ctx.fillRect(x - 3, y - h + 20 + k * 22, 6, 22); ctx.beginPath(); ctx.moveTo(x, y - h); ctx.lineTo(x + 34, y - h + 11); ctx.lineTo(x, y - h + 22); ctx.fill(); };
  function draw(t) {   // on the road, under the riders
    if (!on()) return; const vl = cam.x - 300, vr = cam.x + W / SC + 300, d0 = Depth.lane(0), d1 = Depth.lane(1), live = state !== 'replay' && st.length;
    list().forEach((z, i) => {
      if (z.x2 < vl || z.x1 > vr || z.k === 'line') return; const s = live ? st[i] : { s: 'wait' }, col = s.done ? '#76ff03' : s.s === 'miss' ? '#8a8fa8' : '#ffd740';
      for (const [a, b] of z.spots || []) {
        const y = groundY(a), g = 0.65 + 0.25 * Math.sin(t * 0.09 + a), h = Depth.on ? d1.y : 9, k = Depth.on ? d1.x : 0;
        ctx.fillStyle = `rgba(255,61,0,${g})`; ctx.beginPath(); ctx.moveTo(a, y); ctx.lineTo(b, y); ctx.lineTo(b + k, y + h); ctx.lineTo(a + k, y + h); ctx.closePath(); ctx.fill();
        ctx.save(); ctx.clip(); ctx.fillStyle = `rgba(255,202,40,${g * 0.75})`; for (let x = a - 40; x < b + 40; x += 52) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 20, y); ctx.lineTo(x + 20 + k + h * 0.4, y + h); ctx.lineTo(x + k + h * 0.4, y + h); ctx.fill(); } ctx.restore();
        ctx.strokeStyle = 'rgba(255,171,64,0.45)'; ctx.lineWidth = 2; for (let x = a + 20; x < b; x += 46) { ctx.beginPath(); for (let q = 0; q <= 5; q++) ctx.lineTo(x + Math.sin(t * 0.08 + q + x) * 4, y - 4 - q * 7); ctx.stroke(); }
      }
      arch(z.x1, groundY(z.x1), col);
      if (z.trap) { const y = groundY(z.trap); ctx.fillStyle = '#37474f'; ctx.fillRect(z.trap - 3, y - 170, 6, 170); ctx.fillStyle = '#eceff1'; rr(z.trap - 26, y - 196, 48, 30, 5); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(z.trap - 14, y - 181, 9, 0, 7); ctx.fill(); ctx.fillStyle = '#4fc3f7'; ctx.beginPath(); ctx.arc(z.trap - 14, y - 181, 4, 0, 7); ctx.fill(); if (live && flashF > 48 && s.s !== 'wait') { ctx.fillStyle = `rgba(255,255,255,${(flashF - 48) / 14})`; ctx.beginPath(); ctx.arc(z.trap - 14, y - 181, 70, 0, 7); ctx.fill(); } }
      else arch(z.x2, groundY(z.x2 - 2), col);
    });
  }
  const starRow = (x, y, done, now, r = 9, gap = 24) => done.forEach((d, i) => {
    ctx.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? r * 0.45 : r; ctx.lineTo(x + i * gap + Math.cos(a) * q, y + Math.sin(a) * q); } ctx.closePath();
    ctx.fillStyle = d ? '#ffd740' : '#2a2140'; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = i === now ? '#ffffff' : d ? '#ff9100' : '#5a4a7a'; ctx.stroke();
  });
  function hud(y) {   // the box under the wheelie meter
    if (!on() || !st.length) return; const i = nowAt(), z = list()[i], s = st[i], k = z.k;
    ctx.fillStyle = 'rgba(10,6,20,0.78)'; rr(10, y, 330, 70, 6); ctx.fill(); starRow(26, y + 16, st.map(q => q.done), i);
    text(`${INFO[k][0]}`, 332, y + 21, 13, s.done ? '#76ff03' : s.s === 'miss' ? '#ff8a65' : '#ffd740', 'right');
    text(s.done ? 'DONE!' : s.s === 'miss' && k !== 'line' ? 'MISSED IT: CHECKPOINT TO TRY AGAIN' : INFO[k][1](z), 18, y + 42, 11, s.done ? '#76ff03' : '#e0e0e0', 'left');
    const live = s.s === 'live', v = s.done ? 1 : !live ? 0 : k === 'hold' ? run / (z.n * 60) : k === 'twelve' ? hi / (z.n * 60) : clamp((sim.p[1].x - z.x1) / ((z.trap || z.x2) - z.x1), 0, 1);
    ctx.fillStyle = '#2a2140'; ctx.fillRect(18, y + 52, 314, 8); ctx.fillStyle = s.done ? '#76ff03' : k === 'hold' || k === 'twelve' ? '#ffd740' : '#40c4ff'; ctx.fillRect(18, y + 52, 314 * clamp(v, 0, 1), 8);
  }
  return {
    ID, NEED, SILVER, open, locked, held, begin, step, draw, hud, count, best, starRow, get total() { return 7; }, get done() { return st.map(s => s.done); }, get at() { return nowAt(); },
    medal: n => n >= 7 ? ['GOLD', '#ffd740'] : n >= SILVER ? ['SILVER', '#cfd8dc'] : ['BRONZE', '#d4884a'],
    intro() { if (on()) addPop('7 CHALLENGES. MISS ONE? CHECKPOINT!', '#80deea', 150, 0.75); }
  };
})();
