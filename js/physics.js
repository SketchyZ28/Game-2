// =========================================================
// PHYSICS.JS - the dirtbike simulation (ported from the tuned
// Spare Parts Smash coastal-trail ride) + the track builder.
// Bikes change the feel through 1-5 star stats:
//   power (acceleration), speed (top speed), grip (traction on
//   rocks/mud, brakes, keeps the front down), handling (how fast
//   you can rotate in the air), suspension (softer landings).
// =========================================================

// ---- track builder: tracks.js describes a course with these pieces ----
function makeTrackBuilder() {
  const pts = [[-600, 0], [0, 0]], surf = ['road'];
  const M = { checkpoints: [], gaps: [], wind: [], bridges: [], finish: 0, drop: null, start: 120, signs: [] };
  let x = 0, y = 0;
  const push = (nx, ny, t) => { pts.push([nx, ny]); surf.push(t); };
  const B = {
    pts, surf, M,
    get x() { return x; }, get y() { return y; },
    flat(len, t = 'dirt') { const n = Math.max(1, Math.round(len / 40)); for (let i = 1; i <= n; i++) push(x + len * i / n, y, t); x += len; return B; },
    // smooth S-curve up or down (negative dy = uphill, the screen's y points down)
    slope(len, dy, t = 'dirt') { const n = Math.max(2, Math.round(len / 20)), y0 = y; for (let i = 1; i <= n; i++) { const k = i / n; push(x + len * k, y0 + dy * (1 - Math.cos(Math.PI * k)) / 2, t); } x += len; y = y0 + dy; return B; },
    // kicker: gets steeper towards the lip
    ramp(len, dy, t = 'dirt') { const n = Math.max(2, Math.round(len / 20)), y0 = y; for (let i = 1; i <= n; i++) { const k = i / n; push(x + len * k, y0 + dy * k * k, t); } x += len; y = y0 + dy; return B; },
    hills(len, amp, waves, t = 'dirt') { const n = Math.max(2, Math.round(len / 20)), y0 = y; for (let i = 1; i <= n; i++) { const k = i / n; push(x + len * k, y0 - amp * Math.sin(Math.PI * 2 * waves * k), t); } x += len; return B; },
    bumps(len, t = 'rock') { const n = Math.round(len / 34); for (let i = 1; i <= n; i++) push(x + len * i / n, y - (i % 2 ? 7 + (i * 37 % 6) : 0), t); x += len; return B; },
    // a gap with water at the bottom (a waterfall pours into it)
    gap(w, depth, landDy, windy) {
      const top = y, g = { x1: x, x2: x + w, top, land: y + landDy, water: top + depth, windy };
      M.gaps.push(g);
      if (windy) M.wind.push({ x1: x - 260, x2: x + w + 120, top });
      push(x + 2, top + depth, 'cliff'); push(x + w - 2, top + depth, 'water'); push(x + w, y + landDy, 'cliff');
      x += w; y += landDy; return B;
    },
    bridge(len) { M.bridges.push({ x1: x, x2: x + len }); B.hills(len, -14, 0.5, 'bridge'); return B; },
    cp() { M.checkpoints.push({ x: x - 40, y }); return B; },
    sign(text, sub) { M.signs.push({ x, text, sub }); return B; },
    drop(h, t) { M.drop = { x, top: y }; push(x + 2, y + h, 'cliff'); x += 2; y += h; return B; },
    finish(runout = 900, t = 'dirt') { M.finish = x; B.flat(runout, t); M.end = x; return { pts, surf, M }; }
  };
  return B;
}

// ================= PHYSICS =================
function createSim(track, bike) {
  bike = bike || {};
  const st = k => 0.8 + 0.1 * ((bike[k] || 3) - 1);   // 1..5 stars -> 0.8..1.2
  const PWR = st('power'), TOP = 0.92 + 0.04 * ((bike.speed || 3) - 1), GRIP = st('grip'), HAND = st('handling'), SUSP = st('suspension');
  const T = track, segs = [];
  for (let i = 0; i < T.pts.length - 1; i++) {
    const [x1, y1] = T.pts[i], [x2, y2] = T.pts[i + 1];
    segs.push({ x1, y1, x2, y2, t: T.surf[i], minX: Math.min(x1, x2), maxX: Math.max(x1, x2) });
  }
  const BUCKET = 60, grid = new Map();
  segs.forEach((s, i) => { for (let b = Math.floor((s.minX - 30) / BUCKET); b <= Math.floor((s.maxX + 30) / BUCKET); b++) { if (!grid.has(b)) grid.set(b, []); grid.get(b).push(i); } });
  const near = x => grid.get(Math.floor(x / BUCKET)) || [];
  function groundY(x) {
    let best = Infinity;
    for (const i of near(x)) { const s = segs[i]; if (s.x2 - s.x1 < 0.5) continue; if (x >= s.x1 && x <= s.x2) { const k = (x - s.x1) / (s.x2 - s.x1); best = Math.min(best, s.y1 + (s.y2 - s.y1) * k); } }
    return best;
  }
  function closest(px, py) {
    let bd = Infinity, bx = 0, by = 0, bs = null;
    for (const i of near(px)) {
      const s = segs[i], dx = s.x2 - s.x1, dy = s.y2 - s.y1, L = dx * dx + dy * dy;
      let k = L ? ((px - s.x1) * dx + (py - s.y1) * dy) / L : 0; k = Math.max(0, Math.min(1, k));
      const cx = s.x1 + dx * k, cy = s.y1 + dy * k, d = (px - cx) ** 2 + (py - cy) ** 2;
      if (d < bd) { bd = d; bx = cx; by = cy; bs = s; }
    }
    return { d: Math.sqrt(bd), x: bx, y: by, s: bs };
  }

  // per-substep units (2 substeps per 60Hz frame)
  const SUB = 2, G = 0.105 * (track.M.grav || 1), MAXV = 5.4 * TOP, ACC = 0.27 * PWR, WB = bike.wb || 70, WR = bike.wr || 18;
  const SY = 1 + (WB / 70 - 1) * 0.45;   // a longer bike also sits the rider a little higher
  const FADE = 0.75, F0 = 0.05, FB = 0.5, FA = 0.42, FA2 = 0.3, KP = 0.01, KW = 0.09;
  const BS = 0.045, SHIFT = 18, GL = 0.006;   // how far the rider's weight slides fore/aft, and how much direct ground lean torque is left
  const HEAD = { x: -2, y: -62 * SY };   // the rider's weight: a little high, and it slides fore/aft with the lean (the head itself is checked separately)
  const S = {
    T, segs, groundY, closest,
    p: [], kid: false, crashed: 0, crashWhy: '', airF: 0, flipAcc: 0, lastAng: 0, airMax: 0,
    t: 0, started: false, finished: false, faults: 0, flips: 0, bestAir: 0, cpIdx: 0,
    contact: [false, false], normals: [null, null], spin: [0, 0], spinV: [0, 0], wind: 0, inWind: false,
    events: [], speed: 0, gas: 0, lean: 0, body: 0, drive: 0, accS: 0, onSurf: ['dirt', 'dirt']
  };
  function place(x) {
    const yR = groundY(x - WB / 2), yF = groundY(x + WB / 2);
    const a = Math.atan2(yF - yR, WB), c = Math.cos(a), s = Math.sin(a);
    const mx = x, my = (yR + yF) / 2 - WR - 1;
    const loc = [[-WB / 2, 0, WR, 1], [WB / 2, 0, WR, 1], [HEAD.x, HEAD.y, 13, 1.4]];
    S.p = loc.map(([lx, ly, r, m]) => { const wx = mx + lx * c - ly * s, wy = my + lx * s + ly * c; return { x: wx, y: wy, px: wx, py: wy, r, m }; });
    S.sticks = [[0, 1], [0, 2], [1, 2]].map(([a, b]) => [a, b, Math.hypot(S.p[a].x - S.p[b].x, S.p[a].y - S.p[b].y)]);
    S.lastAng = angle(); S.flipAcc = 0; S.airF = 0; S.crashed = 0; S.spinV = [0, 0];
  }
  function angle() { const [R, F] = S.p; return Math.atan2(F.y - R.y, F.x - R.x); }
  function mid() { const [R, F] = S.p; return { x: (R.x + F.x) / 2, y: (R.y + F.y) / 2 }; }
  function windAt(x, t) {
    for (const w of T.M.wind) if (x > w.x1 && x < w.x2) {
      const g = 0.5 + 0.5 * Math.sin(t * 0.021) * Math.sin(t * 0.0073 + 1);
      return -(0.002 + 0.0055 * Math.max(0, g));   // headwind, per substep
    }
    return 0;
  }
  function respawn() {
    const c = T.M.checkpoints[S.cpIdx - 1];
    place(c ? c.x + 30 : T.M.start);
    S.events.push({ k: 'respawn' });
  }
  function crash(why) {
    if (S.crashed) return;
    S.crashed = 1; S.crashWhy = why; S.faults++;
    S.events.push({ k: 'crash', why });
  }

  function substep(inp) {
    const [R, F, H] = S.p;
    const md = mid();
    S.wind = windAt(md.x, S.t); S.inWind = S.wind !== 0;
    // integrate
    for (const q of S.p) {
      const vx = (q.x - q.px) * 0.9995, vy = (q.y - q.py) * 0.9995;
      q.px = q.x; q.py = q.y;
      q.x += vx + S.wind * (q === H ? 1.6 : 1); q.y += vy + G;
    }
    const alive = !S.crashed && !S.finished;
    const gas = alive ? inp.gas : 0, brake = alive ? inp.brake : 0, lean = alive ? inp.lean : 0;
    const air = !S.contact[0] && !S.contact[1];
    // angular control: lean steers how fast the bike rotates
    {
      const cx = (R.x * R.m + F.x * F.m + H.x * H.m) / (R.m + F.m + H.m), cy = (R.y * R.m + F.y * F.m + H.y * H.m) / (R.m + F.m + H.m);
      const ax = F.x - R.x, ay = F.y - R.y, L = Math.hypot(ax, ay);
      const w = (ax * ((F.y - F.py) - (R.y - R.py)) - ay * ((F.x - F.px) - (R.x - R.px))) / (L * L);
      let target = null, gain = 0;
      // body english: on the ground the robot shifts its own weight against a wheelie or a nose-dive, like a real rider
      let body = lean;
      if (!air && alive && !S.kid) {
        const sl = Math.atan2(groundY(md.x + 30) - groundY(md.x - 30), 60);
        if (isFinite(sl)) {
          let err = sl - angle(); while (err > Math.PI) err -= 2 * Math.PI; while (err < -Math.PI) err += 2 * Math.PI;
          const e = Math.abs(err) < 0.2 ? 0 : err - Math.sign(err) * 0.2;
          body = lean + Math.max(-0.3, Math.min(0.3, e * 1.2)) * (1 - Math.abs(lean));   // a subtle helper: holding the front down is your job
        }
      }
      S.body += (body - S.body) * BS;
      if (Math.abs(body) > 0.05) { target = body * (air ? 0.038 * HAND : GL); gain = air ? 0.045 * HAND : 0.026; }
      else if (S.kid && alive) {
        // kid mode: gently line the bike up with the ground below
        const gx = md.x, sl = Math.atan2(groundY(gx + 30) - groundY(gx - 30), 60);
        const want = isFinite(sl) ? sl * (air ? 0.7 : 1) : 0;
        let err = want - angle(); while (err > Math.PI) err -= 2 * Math.PI; while (err < -Math.PI) err += 2 * Math.PI;
        target = Math.max(-0.03, Math.min(0.03, err * 0.06)); gain = air ? 0.06 : 0.02;
      }
      let dw = target !== null ? (target - w) * gain : 0;
      // throttle torque lifts the front end (gravity pulls it back down); a fresh stab of gas pops it; leaning back adds to it
      if (alive && gas && S.contact[0]) {
        const sl = Math.atan2(groundY(md.x + 30) - groundY(md.x - 30), 60), up = isFinite(sl) ? sl - angle() : 0;
        const fade = Math.max(0, Math.min(1, 1 - up / FADE));   // past the balance point the throttle stops lifting it further
        // how high the front wants to ride: gas, how hard you're accelerating, and where your weight is
        const wb = -S.body;   // +1 = weight all the way back, -1 = all the way forward
        const want = Math.max(0, Math.min(1.3, gas * (F0 + FB * wb + S.accS * (FA + FA2 * wb) * PWR / GRIP)));
        if (want > 0.02 || up > 0.02) dw += (-(want - up) * KP - w * KW) * (up > want ? 0.5 : 1);   // (positive w = nose going down)
      }
      // a heavy bike: rotation settles on its own unless you're steering it
      dw -= w * (air ? (Math.abs(lean) < 0.05 ? 0.006 : 0) : (Math.abs(lean) < 0.05 ? 0.03 : 0.02));
      if (S.kid && alive && !air) { const a = angle(), gs = Math.atan2(groundY(md.x + 30) - groundY(md.x - 30), 60); if (Math.abs(a - gs) > 0.9) dw = ((gs - a) * 0.05 - w) * 0.2; }
      S.accS += (Math.min(1, S.drive / ACC) - S.accS) * 0.05; S.drive = 0;
      if (dw) {
        for (const q of S.p) { const rx = q.x - cx, ry = q.y - cy; q.px -= -ry * dw; q.py -= rx * dw; }
      }
    }
    // rigid-ish frame
    {
      const hx = HEAD.x + S.body * SHIFT, hy = HEAD.y + Math.abs(S.body) * 5;   // lean forward/back slides the weight over the bike (and crouches a bit)
      S.sticks[1][2] = Math.hypot(hx + WB / 2, hy); S.sticks[2][2] = Math.hypot(hx - WB / 2, hy);
    }
    for (let it = 0; it < 6; it++) for (const [a, b, len] of S.sticks) {
      const A = S.p[a], B = S.p[b], dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy) || 1e-6;
      const diff = (d - len) / d * (b === 2 ? 0.55 : 1), wa = B.m / (A.m + B.m), wb = A.m / (A.m + B.m);
      A.x += dx * diff * wa; A.y += dy * diff * wa; B.x -= dx * diff * wb; B.y -= dy * diff * wb;
    }
    // wheels vs ground
    for (let i = 0; i < 2; i++) {
      const q = S.p[i], c = closest(q.x, q.y);
      S.contact[i] = false;
      if (c.s && c.d < q.r + 1.5) {
        let nx = (q.x - c.x) / (c.d || 1), ny = (q.y - c.y) / (c.d || 1);
        if (c.d < 1e-3) { nx = 0; ny = -1; }
        if (c.d < q.r) { q.x = c.x + nx * q.r; q.y = c.y + ny * q.r; }
        S.contact[i] = true; S.normals[i] = [nx, ny]; S.onSurf[i] = c.s.t;
        let vx = q.x - q.px, vy = q.y - q.py;
        const vn = vx * nx + vy * ny, tx = -ny, ty = nx;
        let vt = vx * tx + vy * ty;
        const vnOut = vn < 0 ? -vn * Math.max(0.02, 0.12 * (2 - SUSP) - 0.02) : vn;
        if (i === 0 && gas) { if (vt < MAXV) { const v0 = vt; vt = Math.min(MAXV, vt + ACC * gas * (c.s.t === 'rock' ? 0.55 + 0.25 * GRIP : (c.s.t === 'mud' ? 0.4 + 0.3 * GRIP : 1))); S.drive += vt - v0; } }
        if (brake) vt *= 1 - 0.07 * brake * GRIP;
        else if (!(i === 0 && gas)) vt *= c.s.t === 'road' ? 0.9992 : 0.998;
        vx = nx * vnOut + tx * vt; vy = ny * vnOut + ty * vt;
        q.px = q.x - vx; q.py = q.y - vy;
        S.spinV[i] = vt / q.r;
      } else if (i === 0) {
        S.spinV[0] = gas ? Math.min(0.35, S.spinV[0] + 0.02) : S.spinV[0] * 0.99;
      } else S.spinV[1] *= 0.995;
      S.spin[i] += S.spinV[i];
    }
    // head / body hitting the ground = crash
    {
      const c = closest(H.x, H.y);
      if (c.s && c.d < H.r) {
        if (S.kid || !alive) { const nx = (H.x - c.x) / (c.d || 1), ny = (H.y - c.y) / (c.d || 1); H.x = c.x + nx * H.r; H.y = c.y + ny * H.r; H.px = H.x; H.py = H.y; }
        else crash('head');
      }
    }
  }

  function step(inp) {
    S.events.length = 0;
    S.gas = inp.gas; S.lean = inp.lean;
    if (!S.started && (inp.gas || Math.abs(inp.lean) > 0.3)) S.started = true;
    if (S.started && !S.finished) S.t++;
    if (inp.reset && !S.crashed && !S.finished) { S.faults++; respawn(); return S; }
    for (let k = 0; k < SUB; k++) substep(inp);
    const [R, F, H] = S.p, md = mid();
    // the rider's actual head (above the weight point, moving with the body lean) hitting the ground = crash
    if (!S.kid && !S.crashed && !S.finished) {
      const a = angle(), c = Math.cos(a), s = Math.sin(a), lx = 2 + S.body * 14, ly = -58 * SY - 15;
      const hx = md.x + lx * c - ly * s, hy = md.y + lx * s + ly * c, ch = closest(hx, hy);
      if (ch.s && ch.d < 10) crash('head');
    }
    S.speed = Math.hypot(md.x - (R.px + F.px) / 2, md.y - (R.py + F.py) / 2) * SUB;
    // water
    for (const g of T.M.gaps) if (md.x > g.x1 - 20 && md.x < g.x2 + 20 && Math.min(R.y, F.y) > g.water - 70) { crash('water'); break; }
    // air time + flips
    const a = angle(); let da = a - S.lastAng; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI; S.lastAng = a;
    const air = !S.contact[0] && !S.contact[1];
    if (air && !S.crashed) { S.airF++; S.flipAcc += da; }
    else {
      if (S.airF > 0 && !S.crashed) {
        const n = Math.floor((Math.abs(S.flipAcc) + 0.9) / (Math.PI * 2));
        if (n > 0) { S.flips += n; S.events.push({ k: 'flip', n, back: S.flipAcc < 0 }); }
        if (S.airF > 36) { S.bestAir = Math.max(S.bestAir, S.airF); S.events.push({ k: 'air', f: S.airF }); }
      }
      S.airF = 0; S.flipAcc = 0;
    }
    // checkpoints / finish
    const cps = T.M.checkpoints;
    while (S.cpIdx < cps.length && md.x > cps[S.cpIdx].x && !S.crashed) { S.cpIdx++; S.events.push({ k: 'cp', n: S.cpIdx }); }
    if (!S.finished && !S.crashed && md.x > T.M.finish) { S.finished = true; S.events.push({ k: 'finish' }); }
    if (S.crashed) { S.crashed++; if (S.crashed > 80) respawn(); }
    return S;
  }
  S.wb = WB; S.wr = WR; S.place = place; S.step = step; S.angle = angle; S.mid = mid; S.respawn = respawn;
  S.restart = () => { S.t = 0; S.started = false; S.finished = false; S.faults = 0; S.flips = 0; S.bestAir = 0; S.cpIdx = 0; place(T.M.start); };
  place(T.M.start);
  return S;
}

