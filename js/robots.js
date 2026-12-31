// =========================================================
// ROBOTS.JS - the computer riders.
// A robot rides with the same buttons and the same physics as you: no extra power, no rubber band.
// Several times a second it tries a handful of moves in a private copy of the physics, looks a second or so ahead,
// and picks the one it likes best. What it LIKES is its personality, how well it looks ahead is the difficulty.
// That means it can ride any track, including the ones made in the level editor.
// =========================================================
const Robots = (() => {
  // every rider has a character:  wheelie = likes the front wheel up, flip = likes to spin in big air, care = how much it fears a crash,
  // pace = how hard it pushes, wild = how often it does something silly
  const STYLE = {
    hound:  { name: 'THE RACER',        wheelie: 0,    flip: 0,    care: 1.0, pace: 1.0,  wild: 0.02 },
    beanie: { name: 'THE FLIPPER',      wheelie: 0.1,  flip: 1.0,  care: 0.7, pace: 0.97, wild: 0.05 },
    cube:   { name: 'THE CAREFUL ONE',  wheelie: 0,    flip: 0,    care: 1.8, pace: 0.9,  wild: 0 },
    visor:  { name: 'THE SHOW-OFF',     wheelie: 0.6,  flip: 0.4,  care: 0.8, pace: 0.96, wild: 0.04 },
    amelia: { name: 'THE FEARLESS CAT', wheelie: 0.1,  flip: 0.2,  care: 0.6, pace: 1.0,  wild: 0.05 },
    tommy:  { name: 'THE SMOOTH ONE',   wheelie: 0,    flip: 0,    care: 1.4, pace: 0.97, wild: 0 },
    buddy:  { name: "THE 12 O'CLOCK KID", wheelie: 1.0, flip: 0.2, care: 0.7, pace: 0.96, wild: 0.04 },   // modelled on Sketchy's Charm City run
    maniac: { name: 'THE MANIAC',       wheelie: 0.4,  flip: 0.7,  care: 0.4, pace: 1.0,  wild: 0.12 },
    koon:   { name: 'THE GETAWAY RIDER', wheelie: 0.2, flip: 0.45, care: 0.9, pace: 1.0,  wild: 0.03 }
  };
  const LEVELS = [
    { name: 'EASY',   gas: 0.62, look: 45, think: 14, oops: 0.10, top: 9, tests: 4 },
    { name: 'MEDIUM', gas: 0.85, look: 60, think: 12, oops: 0.03, top: 14, tests: 5 },
    { name: 'HARD',   gas: 1,    look: 75, think: 10, oops: 0,    top: 99, tests: 6 }
  ];
  let level = clamp(Store.get('robotLevel', 1), 0, 2) | 0;
  const KEYS = ['crashed', 'crashWhy', 'airF', 'flipAcc', 'lastAng', 't', 'started', 'finished', 'faults', 'flips', 'bestAir', 'cpIdx', 'wind', 'inWind', 'inLift', 'speed', 'gas', 'lean', 'body', 'drive', 'accS', 'bottomed', 'rev', 'leanHold', 'leanDir', 'pull', 'wet', 'sunkF', 'jet', 'jetOn', 'jetOnPrev', 'jetA', 'zapCd', 'lastCp', 'skyIdx', 'splashF', 'sinkEv', 'skipCd', 'skips', 'sinkSky', 'kid', 'boost', 'nos', 'nosOn'];
  function copy(a, b) {   // a -> b: everything the physics remembers
    for (const k of KEYS) b[k] = a[k];
    if (b.p.length !== a.p.length) b.p = a.p.map(q => ({ ...q })); else for (let i = 0; i < a.p.length; i++) Object.assign(b.p[i], a.p[i]);
    for (let i = 0; i < 3; i++) b.sticks[i][2] = a.sticks[i][2];
    for (const k of ['contact', 'spin', 'spinV', 'comp', 'skim', 'onSurf', 'normals']) { b[k][0] = a[k][0]; b[k][1] = a[k][1]; }
    b.ringsGot = new Set(a.ringsGot);
  }
  const slope = (g, x) => { const s = Math.atan2(g(x + 30) - g(x - 30), 60); return isFinite(s) ? s : 0.1; };
  const wrap = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
  // instinct: line the bike up with where it will land. Used after the first move of every plan (and it's all the old robots had)
  function instinct(s, gas, out) {
    const R = s.p[0], m = s.mid(), vx = R.x - R.px, vy = R.y - R.py, air = s.airF > 3; let look = 8;
    if (air) { look = 6; let y = m.y, v = vy * 2; for (let k = 0; k < 60; k += 4) { y += v * 4; v += 0.105 * 4 * 4 * (s.g || s.T.M.grav || 1) / 4 * 4 / 4; look = k + 4; if (y > s.groundY(m.x + vx * 2 * look) - 24) break; } }
    const err = wrap(slope(s.groundY, m.x + 30 + vx * 2 * look * (air ? 1 : 0.5)) - s.angle());
    out.gas = err > 0.55 ? 0 : gas; out.brake = err > 1 ? 0.6 : 0; out.lean = clamp(err * 1.5, -1, 1); return out;
  }
  // GAPS (Sketchy's idea): see one coming early, sit up, and commit. No holding back on the run-up or over it, whatever the difficulty,
  // and look far enough ahead to know whether this jump makes it to the other side
  function gapAhead(s) { const m = s.mid(), v = Math.max(3, s.speed); for (const L of [s.T.M.gaps, s.T.M.hucks || []]) for (const g of L) if (m.x < g.x2 + 30 && g.x1 - m.x < 700 + v * 45) return g; return null; }   // (hucks: big ledges with no water under them, but just as bad to roll off slowly)
  // the first moves worth trying: [gas, brake, lean]  (null = just follow instinct)
  const MOVES = [null, [1, 0, 0], [1, 0, 1], [1, 0, -1], [0, 0, 1], [0, 0, -1], [0, 1, 0.5], [0.45, 0, 0], [1, 0, 0.5], [0, 1, -0.6], [0.45, 0, 0.7]];
  function make(riderId, bike, lv = level) {
    const st = STYLE[riderId] || STYLE.hound, L = LEVELS[lv], cap = L.gas * (lv === 2 ? 1 : 0.94 + 0.06 * st.pace) * (lv < 2 ? 1 : st.pace);
    return { st, L, cap, bike, shadow: null, plan: null, hold: 0, tried: null, i: 0, best: null, bestV: -1e9, x: -1e9, fails: {}, from2: {}, tow: false, cpV: {}, down: false, focus: false, push: false, stuck: 0, oops: 0, out: { gas: 0, brake: 0, lean: 0, reset: false }, tmp: {}, phase: Math.floor(Math.random() * 9) };
  }
  function control(mv, s, b, out) { const cap = b.gap || b.push ? 1 : b.cap; if (!mv) return instinct(s, cap, out); out.gas = mv[0] * cap; out.brake = mv[1]; out.lean = mv[2]; return out; }
  function rate(b, mv, from) {   // how good does this move turn out to be?
    const g = b.shadow, st = b.st, gap = b.gap, n = gap ? Math.max(b.L.look, 95) : b.focus ? 95 : b.L.look, top = gap ? 99 : b.L.top, first = b.L.think + 6; copy(from, g); const x0 = g.mid().x, y0 = g.mid().y; let fun = 0, k = 0, worst = 0, lip = 0;
    for (; k < n; k++) {
      const c = k < first ? control(mv, g, b, b.tmp) : instinct(g, gap || b.push ? 1 : b.cap, b.tmp); if (g.speed > top) c.gas = Math.min(c.gas, 0.1); g.step(c); if (gap && !lip && x0 < gap.x1 && g.mid().x >= gap.x1 - 40) lip = Math.max(0.1, (g.p[0].x - g.p[0].px) * 2) * (Math.abs(g.angle()) < 0.9 ? 1 : 0.5); if (g.crashed || g.finished) break;
      if (st.wheelie && g.contact[0] && !g.contact[1]) { const up = -wrap(g.angle() - slope(g.groundY, g.mid().x)); if (up > 0.3 && up < 1.5) fun += st.wheelie * 1.5; }
      if (g.contact[0] && !g.contact[1]) worst = Math.max(worst, -wrap(g.angle() - slope(g.groundY, g.mid().x)));
    }
    if (g.finished) return 5000 - k * 10;
    const m = g.mid(), vx = (g.p[0].x - g.p[0].px) * 2; let v = (m.x - x0) + vx * 22 + (y0 - m.y) * 0.25;
    if (g.crashed && gap && x0 < gap.x1) return -900 * st.care + lip * 80 + (m.x - x0) * 0.4;   // falling short: the fix is more speed at the lip, never braking to fall in later
    if (g.crashed) return -1500 * st.care + k * 12 + (m.x - x0) * 0.4;
    if (worst > 1.25) v -= (worst - 1.25) * 700 * st.care * (st.wheelie > 0.9 ? 0.35 : 1);
    const lie = Math.abs(wrap(g.angle() - slope(g.groundY, m.x + vx * 6))); if (g.airF > 2) { if (lie > 0.5) v -= (lie - 0.5) * 160 * st.care; } else if (lie > 0.9) v -= 220 * st.care;
    if (st.flip && from.airF > 0 && g.flips > from.flips) v += 420 * st.flip; else if (st.flip && from.airF > 2) v += Math.min(6, Math.abs(g.flipAcc) - Math.abs(from.flipAcc)) * 30 * st.flip;
    if (gap && x0 < gap.x1) { v += vx * 45 + lip * 25; if (g.airF > 0 && m.x > gap.x1 && m.x < gap.x2) { const t = (gap.x2 - m.x) / Math.max(1, vx), y = m.y + (g.p[0].y - g.p[0].py) * 2 * t + 0.21 * t * t * (g.g || g.T.M.grav || 1); if (y > gap.land - 50) v -= 500 * st.care + Math.min(500, y - gap.land + 50); } }   // still over the hole: will this arc reach the far side?
    if (g.wet) v -= 60;
    return v + fun;
  }
  // which moves to test this time: instinct, whatever is working now, and a few others in turn (all of them take turns, so nothing is forgotten)
  // (bogged down: only full-gas moves. Given the choice, 'a little gas now, commit later' always scores a touch better, so it would dither there forever)
  function pickMoves(b) { if (b.push) { b.queue = [0, 1, 2, 3, 8]; return; } const q = [0]; if (b.plan) q.push(b.plan); const n = b.focus ? MOVES.length - 1 : b.gap ? b.L.tests + 1 : b.L.tests; while (q.length < n) { b.turn = (b.turn || 0) % (MOVES.length - 1) + 1; if (!q.includes(b.turn)) q.push(b.turn); } b.queue = q; }
  // five goes from the same checkpoint and it's still not getting through: the tow truck takes it to the next one (the race adds the seconds)
  function tow(b, s) {
    const cps = s.T.M.checkpoints, x = s.mid().x, i = cps.findIndex((c, k) => k >= s.cpIdx && c.x > x + 60), c = cps[i]; b.tow = false;
    if (c) { s.place(c.x + 30); s.lastCp = c; s.cpIdx = i + 1; s.launch(0, Math.max(12, c.v || 0)); } else { s.place(s.T.M.finish - 260); s.launch(0, 8); }
    b.from = null; b.plan = null; b.x = s.mid().x; b.stuck = 0; b.from2 = {};
  }
  // called once per step. The thinking is spread out: a couple of moves are tried each step, so four robots never cause a hitch
  function ride(b, s) {
    const o = b.out; o.reset = false; if (!b.shadow) b.shadow = createSim(s.T, b.bike);
    const x = s.mid().x; if (x > b.x + 20) { b.x = x; b.stuck = 0; } else if (!s.crashed) b.stuck++;
    if (b.stuck > 300) { o.reset = true; b.stuck = 0; b.fails[Math.round(x / 700)] = 2; b.down = true; b.x = x - 400; b.plan = null; return o; }
    if (s.crashed === 1 || s.crashed === 2) { if (!b.down) { b.down = true; const k = Math.round(x / 700); b.fails[k] = (b.fails[k] || 0) + 1; } }
    else if (!s.crashed && b.down) {   // back at the checkpoint: start fresh. After two failed tries from here it gets a rolling start, at the speed it came through with the first time
      b.down = false; b.x = x; b.stuck = 0; b.plan = null; b.from = null; const c = s.cpIdx; b.from2[c] = (b.from2[c] || 0) + 1; b.tow = b.from2[c] >= 5; if (!b.tow && b.from2[c] > 2 && b.cpV[c] > 4) s.launch(0, Math.min(24, b.cpV[c]));
    }
    if (b.cpV[s.cpIdx] === undefined && !s.crashed) b.cpV[s.cpIdx] = s.speed;
    const near = Math.round(x / 700); b.focus = (b.fails[near] || 0) + (b.fails[near + 1] || 0) >= 2;   // crashed here twice already: slow down and think
    b.push = s.speed < 4 && (b.stuck > 45 || b.push && s.contact[0]);   // bogged down on a climb: everything it's got
    if (s.crashed || s.finished) { b.plan = null; b.i = 0; b.bestV = -1e9; b.from = null; o.gas = 0; o.lean = 0; o.brake = 0; return o; }
    if (b.oops > 0) { b.oops--; return o; }
    if (!b.from) { b.from = b.from0 || (b.from0 = createSim(s.T, b.bike)); copy(s, b.from); b.gap = gapAhead(s); pickMoves(b); b.i = 0; b.bestV = -1e9; b.best = null; b.age = 0; }
    const Q = b.queue, per = Math.max(1, Math.ceil(Q.length / b.L.think)); for (let k = 0; k < per && b.i < Q.length; k++, b.i++) { const v = rate(b, MOVES[Q[b.i]], b.from); if (v > b.bestV) { b.bestV = v; b.best = Q[b.i]; } }
    if (++b.age >= b.L.think && b.i >= b.queue.length) {
      b.plan = b.best; b.from = null;
      if (Math.random() < (b.L.oops + b.st.wild) * 0.25 && !b.gap && !b.focus) { b.oops = 8 + Math.floor(Math.random() * 14); o.gas = Math.random() < 0.7 ? b.cap : 0; o.brake = 0; o.lean = Math.random() < 0.6 ? -0.9 : 0.8; return o; }   // everybody gets it wrong sometimes
    }
    control(b.plan == null ? null : MOVES[b.plan], s, b, o); if (!b.gap && s.speed > b.L.top) o.gas = Math.min(o.gas, 0.1);
    return o;
  }
  return { STYLE, LEVELS, make, ride, tow, copy, instinct, MOVES, get level() { return level; }, get levelName() { return LEVELS[level].name; }, step(d = 1) { level = (level + d + 3) % 3; Store.set('robotLevel', level); } };
})();
