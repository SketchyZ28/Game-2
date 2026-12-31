// =========================================================
// RIDERS.JS - who rides (the Spare Parts Smash robots, as
// placeholders until the kids' characters arrive) and what they
// ride (bikes with different stats), plus how both are drawn.
// To add a rider or bike: add an entry to RIDERS / BIKES. A rider with fur: {...} gets fur, a tail and a jetpack
// instead of robot parts (see koon.js).
// =========================================================

const RIDERS = [
  { id: 'hound', name: 'HOUND', head: 'hound', color: '#00e5ff', accent: '#ffd740', line: 'Loyal, fast and always sniffing out the shortcut.' },
  { id: 'beanie', name: 'BEANIE', head: 'beanie', color: '#ff4081', accent: '#00e5ff', line: 'Pom-pom hat, zero fear. Loves big air.' },
  { id: 'cube', name: 'CUBE', head: 'cube', color: '#00e676', accent: '#ffd740', line: 'Crystal brain. Calm, careful, rarely crashes.' },
  { id: 'visor', name: 'VISOR', head: 'visor', color: '#ffd740', accent: '#ff4081', line: 'Cool shades, cooler wheelies.' },
  { id: 'amelia', name: 'AMELIA', head: 'amelia', color: '#c5e063', accent: '#d9b48a', line: 'Brown tabby with a crooked white blaze. Fearless.' },
  { id: 'tommy', name: 'TOMMY', head: 'tommy', color: '#f2d770', accent: '#cfd8dc', line: 'Big gold eyes. Sees every landing coming.' },
  { id: 'buddy', name: 'BUDDY DUDE', head: 'bunny', color: '#64b5f6', accent: '#1e56c8', line: 'Designed by the kids. Ears back, full send.' },
  { id: 'maniac', name: 'MASKED MANIAC', head: 'maniac', color: '#2ee0d0', accent: '#f2c12e', cape: true, line: 'Flaming blue hair, a cape that never stops flying.' }
];

// stats are 1-5 stars. 3 = normal.
const BIKES = [
  { id: 'scrapper', name: 'SCRAPPER 125', plastic: '#ff6d00', style: 'std', wb: 94, wr: 19, line: 'The all-rounder. A great first bike.', power: 3, speed: 3, grip: 3, handling: 3, suspension: 3 },
  { id: 'rocket', name: 'ROCKET 450', plastic: '#e53935', style: 'rocket', wb: 98, wr: 19, line: 'Huge speed and power. Hard to keep the front down!', power: 5, speed: 5, grip: 2, handling: 2, suspension: 2 },
  { id: 'goat', name: 'MOUNTAIN GOAT', plastic: '#7cb342', style: 'goat', wb: 92, wr: 20, line: 'Fat tyres and grip for days. Climbs anything, slow on the flat.', power: 4, speed: 2, grip: 5, handling: 3, suspension: 4 },
  { id: 'trailking', name: 'TRAIL KING 250', plastic: '#fdd835', style: 'std', wb: 96, wr: 19, line: 'Long-travel suspension soaks up big landings. Smooth and steady.', power: 3, speed: 3, grip: 4, handling: 4, suspension: 5 },
  { id: 'zip', name: 'ZIP MX', plastic: '#29b6f6', style: 'electric', wb: 72, wr: 16, line: 'Little electric mini-bike. Quiet, light and super flippy.', power: 2, speed: 2, grip: 3, handling: 5, suspension: 3 }
];
const STAT_NAMES = [['power', 'POWER'], ['speed', 'TOP SPEED'], ['grip', 'GRIP'], ['handling', 'AIR SPIN'], ['suspension', 'LANDINGS']];

// a "view" of a bike for drawing: works for the live rider and for ghosts
function simView(sim) {
  const [R, F] = sim.p, f = sim.frame(), up = wheelieUp(sim);
  const hold = up > (HAND_EASY ? 0.5 : 1.24) && sim.speed > 1 && !sim.crashed;
  // ~0.4 s held and the hand starts to come off; a quick dip (a bump, a correction) only slows it down, it doesn't start over
  sim.handT = hold ? Math.min(45, (sim.handT || 0) + 1) : Math.max(0, (sim.handT || 0) - (up > 0.2 ? 0.7 : 3));
  return { R: { x: R.x, y: R.y }, F: { x: F.x, y: F.y }, O: { x: f.ox, y: f.oy }, a: sim.angle(), spin: [sim.spin[0], sim.spin[1]], body: sim.body, speed: sim.speed,
    air: !sim.contact[0] && !sim.contact[1], airF: sim.airF, gas: sim.gas && !sim.crashed ? 1 : 0, crashed: !!sim.crashed, comp: sim.comp, jet: sim.jet > 0, jetOn: sim.jetOn,
    brake: sim.brakeIn || 0, boost: sim.boost || 0, nos: sim.nosOn, up, hand: clamp(((sim.handT || 0) - 25) / 12, 0, 1) };
}
// on the 12 o'clock levels (Wheelie Park, Charm City) the hand comes off the bars sooner: a wheelie past ~30 degrees
// held for about 0.4 s. Elsewhere only way up high (~71 degrees).
let HAND_EASY = false;
// how high the front is up in a wheelie (radians above the ground's slope), 0 when not wheelieing
function wheelieUp(sim) {
  if (!sim.contact[0] || sim.contact[1]) return 0;
  const m = sim.mid(), a = sim.groundY(m.x - 30), b = sim.groundY(m.x + 30), sl = isFinite(a) && isFinite(b) ? Math.atan2(b - a, 60) : 0;
  return Math.max(0, sl - sim.angle());
}

// heads: the four from Spare Parts Smash. (x forward, y down, centred on the head)
// ---- the family's riders: Amelia and Tommy (the cats) and Buddy Dude (the kids' bunny) ----
// Front-facing cartoon heads, nudged forward. Ears sweep back with speed and in the air, eyes go wide when it's scary,
// whiskers sway, Buddy's ears bounce.
function drawCritterHead(kind, v, t, scared, hype) {
  const sp = Math.min(1, (v.speed || 0) / 8), back = Math.min(0.9, sp * 0.5 + (v.air ? 0.35 : 0));
  ctx.save(); ctx.translate(2, -1); ctx.scale(1.15, 1.15); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (kind === 'bunny') {
    const BL = '#1e56c8', FACE = '#93c5f3', bob = Math.sin(t * 0.35) * 0.06 * sp + (v.air ? 0 : Math.sin(t * 0.9) * 0.02);
    ctx.lineWidth = 0.65; ctx.strokeStyle = BL; ctx.fillStyle = FACE;
    [[-5.5, -1], [4.5, 1]].forEach(([ex, side], k) => {   // tall rounded ears, swept back by the wind
      ctx.save(); ctx.translate(ex, -7); ctx.rotate(-back * 0.9 - bob * (k ? 1.4 : 1));
      ctx.beginPath(); ctx.moveTo(-3.4, 2); ctx.lineTo(-3.4, -12); ctx.quadraticCurveTo(-3.4, -17, 0, -17); ctx.quadraticCurveTo(3.4, -17, 3.4, -12); ctx.lineTo(3.4, 2); ctx.fill(); ctx.stroke();
      if (k) { ctx.strokeStyle = '#4f8de0'; ctx.lineWidth = 0.55; ctx.beginPath(); ctx.arc(0.6, -11, 1.8, 2.4, 3.6); ctx.stroke(); ctx.beginPath(); ctx.arc(-0.8, -11, 1.8, -0.6, 0.6); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-1.4, -8.6); ctx.quadraticCurveTo(0, -9.4, 1.2, -8.4); ctx.stroke(); }   // the cross mark
      ctx.restore();
    });
    ctx.strokeStyle = BL; ctx.lineWidth = 0.65; ctx.fillStyle = FACE;
    ctx.beginPath(); ctx.moveTo(-10, 2); ctx.quadraticCurveTo(-12, -6, -5, -8.5); ctx.lineTo(5, -8.5); ctx.quadraticCurveTo(12.5, -6, 11.5, 2); ctx.quadraticCurveTo(10, 9, 0.5, 9.5); ctx.quadraticCurveTo(-9, 9, -10, 2); ctx.fill(); ctx.stroke();
    const big = scared ? 1.25 : 1;
    // every few seconds he side-eyes to the left (like in the kids' drawing), holds it, and looks back
    // glide over (~half a second), hold, glide back: the mirror image of where he normally looks
    const cyc = t % 360, gl = scared ? 0 : Math.min(1, Math.max(0, Math.min((cyc - 190) / 28, (318 - cyc) / 28)));
    const look = 1.9 - 3.8 * gl * gl * (3 - 2 * gl);
    [[-4.6, 0], [4.8, 0]].forEach(([ex, ey]) => {   // white eyes, pupils with the deep blue ring, glancing forward
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(ex, ey, 3.6 * big, 2.7 * big, 0, 0, 7); ctx.fill(); ctx.strokeStyle = BL; ctx.lineWidth = 0.55; ctx.stroke();
      ctx.save(); ctx.beginPath(); ctx.ellipse(ex, ey, 3.6 * big, 2.7 * big, 0, 0, 7); ctx.clip();   // the pupil tucks right into the corner of the eye
      ctx.fillStyle = '#1a1a22'; ctx.beginPath(); ctx.arc(ex + look, ey, 2.1 * big, 0, 7); ctx.fill(); ctx.strokeStyle = BL; ctx.lineWidth = 0.55; ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex + look - 0.5, ey - 0.8, 0.55, 0, 7); ctx.fill();
      ctx.restore(); ctx.strokeStyle = BL; ctx.lineWidth = 0.55; ctx.beginPath(); ctx.ellipse(ex, ey, 3.6 * big, 2.7 * big, 0, 0, 7); ctx.stroke();
    });
    ctx.strokeStyle = '#1a1a22'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(-5.6, -4.4); ctx.lineTo(-4.6, -4.2); ctx.moveTo(3.8, -4.8); ctx.lineTo(4.8, -5.3); ctx.stroke();   // little brows
    ctx.strokeStyle = BL; ctx.lineWidth = 0.55; ctx.beginPath(); ctx.moveTo(-1.6, 4.6); ctx.lineTo(-0.6, 4.2); ctx.moveTo(0.6, 6.6); ctx.quadraticCurveTo(2.4, 5.8, 3.4, 3.8); ctx.stroke();   // the smirk
    ctx.restore(); return;
  }
  const cat = kind === 'amelia'
    ? { fur: '#6e5c47', dark: '#3a2e22', line: '#1c1712', inner: '#c98a8a', eye: '#c3dc62', nose: '#9c6262', muzzle: '#b89a78' }
    : { fur: '#8f969d', dark: '#4f565d', line: '#1d2024', inner: '#d39a9e', eye: '#efd977', nose: '#d58a8e', muzzle: '#d9dcdf' };
  ctx.lineWidth = 0.6; ctx.strokeStyle = cat.line;
  [-1, 1].forEach(s => {   // pointed ears, swept back with speed
    ctx.save(); ctx.translate(s * 6.5, -6.5); ctx.rotate(s * 0.15 - back * 0.7);
    ctx.fillStyle = cat.fur; ctx.beginPath(); ctx.moveTo(-4, 2); ctx.lineTo(s * 1.2, -8.5); ctx.lineTo(4, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = cat.inner; ctx.beginPath(); ctx.moveTo(-2.3, 1); ctx.lineTo(s * 1, -5.6); ctx.lineTo(2.3, 1); ctx.closePath(); ctx.fill();
    ctx.restore();
  });
  ctx.fillStyle = cat.fur; ctx.beginPath();   // the face
  ctx.moveTo(-10, -3); ctx.quadraticCurveTo(-10, -9, -3, -9); ctx.lineTo(3, -9); ctx.quadraticCurveTo(10, -9, 10, -3); ctx.lineTo(11, 3); ctx.quadraticCurveTo(8, 10, 0, 10); ctx.quadraticCurveTo(-8, 10, -11, 3); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = cat.dark; ctx.lineWidth = 1.1; for (const sx of [-2.6, 0, 2.6]) { ctx.beginPath(); ctx.moveTo(sx, -8.6); ctx.lineTo(sx * 0.8, -5.6); ctx.stroke(); }   // tabby stripes
  if (kind === 'amelia') {   // her tan nose stripe and the crooked white blaze
    ctx.fillStyle = cat.muzzle; ctx.beginPath(); ctx.moveTo(-1.4, -6); ctx.lineTo(1.4, -6); ctx.lineTo(1.8, 3); ctx.lineTo(-1.8, 3); ctx.fill();
    ctx.fillStyle = '#f2efe8'; ctx.beginPath(); ctx.moveTo(1, 4); ctx.quadraticCurveTo(7, 1, 8, 4); ctx.quadraticCurveTo(5, 7, 3, 9.6); ctx.quadraticCurveTo(0, 7, 1, 4); ctx.fill();
  } else { ctx.fillStyle = cat.muzzle; ctx.beginPath(); ctx.ellipse(-2, 5, 3.6, 2.6, 0, 0, 7); ctx.ellipse(2, 5, 3.6, 2.6, 0, 0, 7); ctx.fill(); }
  const big = kind === 'tommy' ? 1.25 : 1, wide = scared ? 1.25 : 1;
  [-4.6, 4.6].forEach(ex => {
    ctx.fillStyle = cat.eye; ctx.strokeStyle = cat.line; ctx.lineWidth = 0.55;
    ctx.beginPath(); kind === 'tommy' ? ctx.arc(ex, -1, 3.2 * wide, 0, 7) : ctx.ellipse(ex, -1, 3.4 * wide, 2.4 * wide, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#121214'; ctx.beginPath();
    if (kind === 'tommy') ctx.arc(ex + 0.4, -1, 2.2 * wide * (hype ? 0.8 : 1), 0, 7); else ctx.ellipse(ex + 0.3, -1, (scared ? 1.6 : 1) * 0.95, 2.2 * wide, 0, 0, 7);
    ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex + 1.1, -2.1, 0.75 * big, 0, 7); ctx.fill();
  });
  ctx.fillStyle = cat.nose; ctx.beginPath(); ctx.moveTo(-1.6, 2.6); ctx.lineTo(1.6, 2.6); ctx.lineTo(0, 4.4); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = cat.line; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(0, 4.4); ctx.quadraticCurveTo(-1.2, 6, -2.4, 5.2); ctx.moveTo(0, 4.4); ctx.quadraticCurveTo(1.2, 6, 2.4, 5.2); ctx.stroke();
  const sw = Math.sin(t * 0.25) * sp * 1.4 - sp * 1.2;   // whiskers sway and stream back
  ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 0.45;
  for (const s of [-1, 1]) for (const k of [-1, 0, 1]) { ctx.beginPath(); ctx.moveTo(s * 3.5, 4.6 + k * 0.6); ctx.quadraticCurveTo(s * 8, 4 + k * 1.2 + sw * 0.4, s * 13, 3.4 + k * 2 + sw); ctx.stroke(); }
  ctx.restore();
}

// ---- MASKED MANIAC: dark helmet, teal visor, gold crown band, living blue flame hair ----
function drawManiacHead(v, t, scared, hype) {
  const sp = Math.min(1, (v.speed || 0) / 8), back = sp * 0.9 + (v.air ? 0.3 : 0);
  ctx.save(); ctx.translate(1, -1); ctx.scale(1.1, 1.1); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // aura
  const au = ctx.createRadialGradient(0, -6, 4, 0, -6, 26); au.addColorStop(0, 'rgba(90,170,255,0.35)'); au.addColorStop(1, 'rgba(90,170,255,0)');
  ctx.fillStyle = au; ctx.beginPath(); ctx.arc(0, -6, 26 + Math.sin(t * 0.2) * 2, 0, 7); ctx.fill();
  // hair of blue napalm: fat sticky gobs of fire roll up off his head, licking to a point as they burn out. Each colour is a size smaller
  // than the one before it, so it goes from deep blue at the edge to white hot at the root. It streams back with speed
  { const gobs = [], fx = -back * 1.05, fy = -(1 - back * 0.42), fl = Math.hypot(fx, fy), dx = fx / fl, dy = fy / fl;
    for (let i = 0; i < 26; i++) {
      const lane = (i * 5) % 7 - 3, u = (t * (0.016 + (i % 4) * 0.0022) + i * 0.381) % 1, L = (23 + (i % 3) * 5 - Math.abs(lane) * 2.6) * (1 + back * 0.25), sw = Math.sin(t * 0.13 + i * 2.1 + u * 5) * (0.5 + u * 3.6);
      const r = (5.6 - Math.abs(lane) * 0.42) * Math.pow(1 - u, 0.72) * Math.min(1, 0.55 + u * 3);
      gobs.push([lane * 1.75 * (1 + u * 0.25) + fx * L * u - dy * sw, -6.6 + Math.abs(lane) * 0.7 + fy * L * u + dx * sw, r, u, i]);
    }
    const layer = (k, col, most, lift) => {   // one colour: every gob is a drop, round behind and pointed where it's going
      ctx.fillStyle = col; ctx.beginPath();
      for (const [x, y, r0, u, i] of gobs) { if (u > most) continue; const r = r0 * k * (1 - u / most * (most < 1 ? 0.7 : 0)), px = x - dx * r0 * lift, py = y - dy * r0 * lift, tip = r * (1.9 + u * 1.7), b = Math.sin(t * 0.21 + i) * r * 0.5; if (r < 0.25) continue;
        ctx.moveTo(px - dy * r, py + dx * r); ctx.quadraticCurveTo(px - dy * r + dx * r * 1.1, py + dx * r + dy * r * 1.1, px + dx * tip - dy * b, py + dy * tip + dx * b); ctx.quadraticCurveTo(px + dy * r + dx * r * 1.1, py - dx * r + dy * r * 1.1, px + dy * r, py - dx * r); ctx.arc(px, py, r, Math.atan2(-dx, dy), Math.atan2(dx, -dy), true); }
      ctx.fill();
    };
    layer(1.16, '#12349c', 1, 0); layer(0.92, '#2468e4', 1, 0.1); layer(0.66, '#4fb0ff', 0.9, 0.2); layer(0.46, '#c4efff', 0.7, 0.32); layer(0.3, '#ffffff', 0.46, 0.4);
    for (let i = 0; i < 6; i++) { const u = (t * 0.02 + i * 0.29) % 1, L = 26 + (i % 3) * 7, q = Math.sin(t * 0.1 + i * 3) * (3 + u * 5) + (i - 2.5) * 1.8; ctx.fillStyle = u < 0.6 ? '#9adcff' : '#3f8cf0'; ctx.beginPath(); ctx.arc(fx * L * (0.45 + u) - dy * q, -8 + fy * L * (0.45 + u) + dx * q, 0.7 * (1 - u) + 0.15, 0, 7); ctx.fill(); }   // spat-off embers
  }
  // helmet
  const hg = ctx.createRadialGradient(-2, -4, 2, 0, 0, 12); hg.addColorStop(0, '#454a5c'); hg.addColorStop(1, '#22242e');
  ctx.fillStyle = hg; ctx.strokeStyle = '#111'; ctx.lineWidth = 0.65;
  ctx.beginPath(); ctx.moveTo(-9, -6); ctx.quadraticCurveTo(-10, -11, 0, -11); ctx.quadraticCurveTo(10, -11, 9.5, -5); ctx.lineTo(9.5, 4); ctx.lineTo(6, 9); ctx.lineTo(-6, 9); ctx.lineTo(-9.5, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#111'; for (const [dx, dy, rd] of [[-2.2, -7.6, 0.8], [0, -8, 0.8], [2.2, -7.6, 0.8], [-1.2, -6, 0.55], [1.2, -6, 0.55], [0, -4.8, 0.45]]) { ctx.beginPath(); ctx.arc(dx, dy, rd, 0, 7); ctx.fill(); }
  // gold wavy crown band over the top
  ctx.strokeStyle = '#f2c12e'; ctx.lineWidth = 1.3; ctx.beginPath(); for (let k = 0; k <= 12; k++) { const a = Math.PI * (1 + k / 12), x = Math.cos(a) * 9.6, y = -3 + Math.sin(a) * 8.6 + (k % 2 ? -0.7 : 0.4); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
  // a little of it sticks and burns along the rim
  for (let i = 0; i < 3; i++) { const a = Math.PI * [1.2, 1.44, 1.83][i], fx = Math.cos(a) * 9.4, fy = -3.4 + Math.sin(a) * 8.6, h = [3.4, 2.2, 2.8][i] + Math.sin(t * 0.23 + i * 1.9) * 1.5; for (const [k, c] of [[1, '#2468e4'], [0.55, '#9adcff']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(fx - 1.5 * k, fy); ctx.quadraticCurveTo(fx - 1.2 * k - back, fy - h * 0.6 * k, fx - back * 2.4 * k + Math.sin(t * 0.17 + i) * 0.7, fy - h * k * 1.5); ctx.quadraticCurveTo(fx + 1.6 * k, fy - h * 0.5 * k, fx + 1.5 * k, fy); ctx.quadraticCurveTo(fx, fy + 1.1 * k, fx - 1.5 * k, fy); ctx.fill(); } }
  // the teal visor slits (wider and brighter when it's hype or scary)
  const glow = 0.75 + 0.25 * Math.sin(t * 0.15) + (hype || scared ? 0.3 : 0);
  ctx.fillStyle = '#2ee0d0'; ctx.shadowColor = '#2ee0d0'; ctx.shadowBlur = 6 * glow;
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 1.4, -3.2); ctx.lineTo(s * 6, -5.6); ctx.lineTo(s * 5.6, -1.2); ctx.lineTo(s * 3.6, -0.6); ctx.lineTo(s * 3.4, 6.4); ctx.lineTo(s * 1.6, 6.4); ctx.closePath(); ctx.fill(); }
  ctx.shadowBlur = 0; ctx.restore();
}
// his cape: off the shoulders, pointing away from the wind (in the world, so it whips round in flips), fluttering
function drawCape(sh, v, t, a) {
  const sp = Math.min(1, (v.speed || 0) / 7) + (v.air ? 0.25 : 0), wx = -(0.25 + sp * 1.2), wy = 1 - Math.min(0.85, sp * 0.7);
  const wl = Math.hypot(wx, wy), c = Math.cos(-a), s = Math.sin(-a), dx = (wx * c - wy * s) / wl, dy = (wx * s + wy * c) / wl, nx = -dy, ny = dx, L = 46;
  const P = (u, side) => { const fl = Math.sin(t * (0.25 + sp * 0.2) - u * 5 + side) * (1.5 + u * 5 * (0.4 + sp)); const wdt = (5 + u * 12) * side; return [sh[0] + dx * L * u + nx * (wdt + fl), sh[1] + dy * L * u + ny * (wdt + fl)]; };
  const g = ctx.createLinearGradient(sh[0], sh[1], sh[0] + dx * L, sh[1] + dy * L); g.addColorStop(0, '#8a46d0'); g.addColorStop(1, '#341258');
  ctx.fillStyle = g; ctx.strokeStyle = '#120a1c'; ctx.lineWidth = 0.75; ctx.lineJoin = 'round';
  ctx.beginPath(); let p = P(0, -1); ctx.moveTo(p[0], p[1]);
  for (let k = 1; k <= 8; k++) { p = P(k / 8, -1); ctx.lineTo(p[0], p[1]); }
  for (let k = 0; k <= 6; k++) { const u = k / 6, a1 = P(1, -1 + u * 2), j = k % 2 ? 0 : 5; ctx.lineTo(a1[0] - dx * j, a1[1] - dy * j); }   // ragged hem
  for (let k = 8; k >= 0; k--) { p = P(k / 8, 1); ctx.lineTo(p[0], p[1]); }
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(20,8,30,0.5)'; ctx.lineWidth = 0.7; for (const sd of [-0.4, 0.3]) { ctx.beginPath(); const q0 = P(0.35, sd), q1 = P(0.95, sd); ctx.moveTo(q0[0], q0[1]); ctx.lineTo(q1[0], q1[1]); ctx.stroke(); }
}

function drawHead(rider, v, t) {
  const neon = rider.color, metal = '#b0bec5', edge = '#15171c';
  const scared = Math.abs(v.a) > 1.2 && v.air, hype = v.air && v.airF > 30;
  if (rider.head === 'amelia' || rider.head === 'tommy' || rider.head === 'bunny') { drawCritterHead(rider.head, v, t, scared, hype); return; }
  if (rider.head === 'maniac') { drawManiacHead(v, t, scared, hype); return; }
  if (rider.head === 'cube') {
    ctx.fillStyle = metal; ctx.fillRect(-10, -10, 20, 18); ctx.strokeStyle = edge; ctx.lineWidth = 0.75; ctx.strokeRect(-10, -10, 20, 18);
    ctx.fillStyle = '#4fc3f7'; ctx.beginPath(); ctx.moveTo(1, -6); ctx.lineTo(11, -6); ctx.lineTo(11, 1); ctx.lineTo(4, 1); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#80d8ff'; ctx.beginPath(); ctx.moveTo(-3, -10); ctx.lineTo(0, -16); ctx.lineTo(3, -10); ctx.closePath(); ctx.fill();
    ctx.fillStyle = neon; ctx.shadowColor = neon; ctx.shadowBlur = 6;
    if (scared) { ctx.beginPath(); ctx.arc(6.5, -2.5, 2.6, 0, 7); ctx.fill(); } else ctx.fillRect(4.5, hype ? -4 : -3.5, 5, hype ? 2 : 3);
    ctx.shadowBlur = 0;
    return;
  }
  rr(-10, -9, 21, 17, 5); ctx.fillStyle = metal; ctx.fill(); ctx.strokeStyle = edge; ctx.lineWidth = 0.75; ctx.stroke();
  ctx.fillStyle = '#90a4ae'; ctx.fillRect(-10, 2, 21, 3);
  if (rider.head === 'hound') {
    ctx.fillStyle = '#90a4ae'; ctx.strokeStyle = edge; ctx.lineWidth = 0.6;
    const flop = v.air ? -3 : Math.min(4, v.speed * 0.4);   // ears blow back with speed
    [[-8, -8, -11 - flop, -21, -2, -9], [0, -9, 2 - flop, -22, 8, -8]].forEach(([a, b, c, d, e, f]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.lineTo(e, f); ctx.closePath(); ctx.fill(); ctx.stroke(); });
    ctx.fillStyle = '#90a4ae'; ctx.fillRect(10, -2, 6, 6); ctx.fillStyle = edge; ctx.beginPath(); ctx.arc(15, -1, 1.4, 0, 7); ctx.fill();
  } else if (rider.head === 'beanie') {
    ctx.fillStyle = '#ff4081'; ctx.beginPath(); ctx.arc(0, -7, 11, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#ffd740'; ctx.fillRect(-11.5, -9, 23, 4);
    const bob = Math.sin(t * 0.3) * (v.speed > 1 ? 1.5 : 0.3);
    ctx.beginPath(); ctx.arc(-1 - v.speed * 0.3, -20 + bob, 4, 0, 7); ctx.fill();
  } else {
    ctx.strokeStyle = edge; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(-5, -9); ctx.lineTo(-9 - v.speed * 0.5, -17); ctx.stroke();
    ctx.fillStyle = neon; ctx.beginPath(); ctx.arc(-9 - v.speed * 0.5, -17, 2, 0, 7); ctx.fill();
  }
  rr(0, -5, 10, 8, 2); ctx.fillStyle = '#0b1a22'; ctx.fill();
  ctx.fillStyle = neon; ctx.shadowColor = neon; ctx.shadowBlur = 6;
  if (scared) { ctx.beginPath(); ctx.arc(5.5, -1, 3.2, 0, 7); ctx.fill(); ctx.fillStyle = '#0b1a22'; ctx.beginPath(); ctx.arc(5.5, -1, 1.2, 0, 7); ctx.fill(); }
  else if (hype) { ctx.beginPath(); ctx.moveTo(2, 0); ctx.lineTo(5.5, -4); ctx.lineTo(9, 0); ctx.lineWidth = 2; ctx.strokeStyle = neon; ctx.stroke(); }
  else if (v.gas) { rr(2.5, -2.5, 6, 2.8, 1); ctx.fill(); }
  else { rr(2.5, -3.5, 6, 4.2, 1.5); ctx.fill(); }
  ctx.shadowBlur = 0;
  servo(-5, 0, 2.6);
}

// the exhaust: header out of the front of the engine, round and back up to a muffler under the tail.
// Stock is plain on purpose. race = the upgraded pipe: bigger bore, heat-blued titanium, welds, a carbon tip (bike.pipe = 'race')
function drawExhaust(st, race, fire, can) {   // can: just the race muffler, which bolts on outside the side panel
  const pipe = (w, c) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(7, -19); ctx.bezierCurveTo(16, -17, 11, -7.5, 0, -11); ctx.bezierCurveTo(-9, -14, -15, -23, -25, -28.2); ctx.stroke(); };
  const edge = '#15171c', big = st === 'rocket' ? 0.7 : 0; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (can) raceCan(big, edge); else if (!race) {
    pipe(3.2 + 2 * THIN, edge); pipe(3.2, st === 'rocket' ? '#c99a68' : '#87939b');
    capsule(-26, -28.8, -41, -32.2, 4.4 + big, '#8f9ba3'); capsule(-41.6, -32.4, -42.6, -32.6, 3 + big, '#2b3035');
  } else {
    const heat = ctx.createLinearGradient(10, 0, -25, 0); [[0, '#b9853c'], [0.18, '#c79a4e'], [0.36, '#8d5fb0'], [0.55, '#4a74c9'], [0.75, '#7fb0cf'], [1, '#cfd6da']].forEach(([k, c]) => heat.addColorStop(k, c));
    pipe(4.4 + 2 * THIN, edge); pipe(4.4, heat); ctx.save(); ctx.translate(-0.3, -0.9); pipe(0.8, 'rgba(255,255,255,0.45)'); ctx.restore();
    ctx.strokeStyle = 'rgba(30,24,40,0.55)'; ctx.lineWidth = 0.5; for (const [px, py, qx, qy] of [[11.9, -17.5, 9.9, -13.8], [2.6, -12.6, 1.8, -8.2], [-6.6, -15.6, -9, -11.9], [-14.5, -23.4, -17, -20]]) { ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(qx, qy); ctx.stroke(); }   // weld beads
  }
  if (fire && (can || !race && (st === 'rocket' || fire === 2))) { const f = (5 + Math.random() * 7) * (fire === 2 ? 2.6 : 1); for (const [k, w, c] of [[1, 2.4, 'rgba(255,145,0,0.85)'], [0.55, 1.5, race || fire === 2 ? 'rgba(130,200,255,0.95)' : 'rgba(255,235,59,0.9)']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-43.4, -32.8 - w); ctx.quadraticCurveTo(-44 - f * k * 0.5, -33.4 - w, -44 - f * k, -33 - f * 0.22 * k); ctx.quadraticCurveTo(-44 - f * k * 0.5, -32 + w * 0.6, -43, -32.8 + w); ctx.closePath(); ctx.fill(); } }
}

function raceCan(big, edge) {
    ctx.save(); ctx.translate(-20.5, -27); ctx.rotate(Math.atan2(-5, -21)); const L = 23, h = 3.7 + big * 0.6;   // the can lies along +x from here, pointing back (so 'up' is +y)
    const body = [[0, -1.8], [3.4, -h], [L - 3.6, -h], [L - 0.6, -h * 0.62], [L - 0.6, h * 0.62], [L - 3.6, h], [3.4, h], [0, 1.8]], shape = () => { ctx.beginPath(); body.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); };
    const g = ctx.createLinearGradient(0, -h, 0, h); g.addColorStop(0, '#6f7b83'); g.addColorStop(0.45, '#b9c3c9'); g.addColorStop(0.7, '#f2f6f8'); g.addColorStop(1, '#9aa6ad');
    shape(); ctx.fillStyle = g; ctx.fill(); ctx.save(); ctx.clip();
    const tint = ctx.createLinearGradient(0, 0, 8, 0); tint.addColorStop(0, 'rgba(74,116,201,0.75)'); tint.addColorStop(0.45, 'rgba(150,95,180,0.45)'); tint.addColorStop(1, 'rgba(200,150,70,0)'); ctx.fillStyle = tint; ctx.fillRect(0, -h, 8, h * 2);
    ctx.fillStyle = '#1b1d21'; ctx.fillRect(L - 4.4, -h, 5, h * 2); ctx.strokeStyle = '#3b4048'; ctx.lineWidth = 0.45; ctx.beginPath(); for (let k = -h; k < h + 5; k += 1.1) { ctx.moveTo(L - 4.4, k); ctx.lineTo(L, k - 4.4); ctx.moveTo(L - 4.4, k - 4.4); ctx.lineTo(L, k); } ctx.stroke();   // carbon weave
    ctx.strokeStyle = 'rgba(20,24,28,0.5)'; ctx.lineWidth = 0.4; ctx.beginPath(); ctx.moveTo(3, h * 0.36); ctx.lineTo(L - 4.4, h * 0.36); ctx.moveTo(3, -h * 0.36); ctx.lineTo(L - 4.4, -h * 0.36); ctx.stroke(); ctx.restore();   // folds of the six-sided can
    ctx.strokeStyle = edge; ctx.lineWidth = 2 * THIN; shape(); ctx.stroke();
    ctx.fillStyle = '#d32f2f'; rr(6.2, -1.1, 5.4, 2.2, 0.5); ctx.fill(); ctx.fillStyle = '#fff'; for (const k of [7, 8.3, 9.6]) ctx.fillRect(k, -0.45, 0.8, 0.9);   // badge
    ctx.fillStyle = '#3a4046'; for (const k of [3.6, L - 4.9]) for (const s of [-h + 0.9, h - 0.9]) { ctx.beginPath(); ctx.arc(k, s, 0.4, 0, 7); ctx.fill(); }   // rivets
    ctx.fillStyle = '#08090b'; ctx.beginPath(); ctx.ellipse(L - 0.5, 0, 0.9, h * 0.5, 0, 0, 7); ctx.fill(); ctx.restore();
}

// the whole rig: bike + robot. opts: { ghost, tag, groundY }
function drawRig(v, rider, bike, t, opts = {}) { const was = EDGE; EDGE = THIN; try { drawRigIn(v, rider, bike, t, opts); } finally { EDGE = was; } }
function drawRigIn(v, rider, bike, t, opts) {
  const { R, F, a } = v, O = v.O || { x: (R.x + F.x) / 2, y: (R.y + F.y) / 2 }, mx = O.x, my = O.y, L = v.body;
  const plastic = bike.plastic, neon = rider.color, st = bike.style;
  ctx.save(); if (opts.ghost) ctx.globalAlpha = 0.38;
  if (opts.groundY && !opts.ghost && !opts.mirror) Grit.mirror(v, rider, bike, t, Depth.on ? Depth.px - (opts.lane ? opts.lane.y : 0) : 8);
  // shadow on the ground (shrinks as you fly higher)
  if (opts.groundY && !opts.ghost) {
    const gy = opts.groundY(mx); if (isFinite(gy) && gy - my < 600 && gy > my - 10) { const k = Math.max(0.35, 1 - (gy - my) / 500); ctx.save(); ctx.globalAlpha = 0.25 * k + 0.08; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(mx, gy + 2, 52 * k, 7 * k, 0, 0, 7); ctx.fill(); ctx.restore(); }
    Grit.shadow(v, bike, Depth.on ? Depth.px - (opts.lane ? opts.lane.y : 0) : 10);
  }
  const wr = bike.wr || 18, sx = (bike.geo ? bike.wb || 70 : Math.hypot(F.x - R.x, F.y - R.y)) / 70, sy = 1 + (sx - 1) * 0.45;
  Wheels.draw(R.x, R.y, wr, v.spin[0], bike, false, v.speed); Wheels.draw(F.x, F.y, wr, v.spin[1], bike, true, v.speed); if (opts.dirt) { Grit.tyre(R, wr, v.spin[0], opts.dirt); Grit.tyre(F, wr, v.spin[1], opts.dirt); }
  ctx.save(); ctx.translate(mx, my); ctx.rotate(a);
  ctx.save(); ctx.scale(sx, sy);   // the bike frame stretches to the wheelbase
  // where the wheels really are (in this drawing's coordinates): the suspension moves them
  const ca = Math.cos(a), sa = Math.sin(a), loc = P => [((P.x - mx) * ca + (P.y - my) * sa) / sx, (-(P.x - mx) * sa + (P.y - my) * ca) / sy];
  const [arx, ary] = loc(R), [afx, afy] = loc(F);
  // swingarm + rear shock
  // swingarm: pivots on the frame
  capsule(arx, ary, -6, -13, st === 'electric' ? 3.5 : 5.5, '#37474f');
  servo(-6, -13, 3, '#78909c');

  // engine
  const eng = st === 'rocket' ? 1.25 : (st === 'electric' ? 0.7 : 1);
  ctx.save(); ctx.translate(-3, -16); ctx.scale(eng, eng);
  rr(-11, -8, 22, 15, 3); ctx.fillStyle = '#263238'; ctx.fill(); ctx.strokeStyle = '#15171c'; ctx.lineWidth = 2 * THIN; ctx.stroke();
  ctx.fillStyle = '#455a64'; for (let k = 0; k < 4; k++) ctx.fillRect(-8 + k * 5, -6, 3, 11);
  ctx.restore();
  servo(-3, -12, 3.5, '#607d8b');
  // exhaust (electric: a battery box instead)
  if (st !== 'electric') drawExhaust(st, bike.pipe === 'race', v.gas && !opts.ghost && (v.nos ? 2 : 1), false);
  const en = bike.eng;
  if (en && en.turbo) {   // the turbo: a snail on the front of the engine, glowing as it spools
    const hot = clamp(v.boost || 0, 0, 1); ctx.save(); ctx.translate(9.5, -10); ctx.strokeStyle = '#15171c'; ctx.lineWidth = 2 * THIN; ctx.fillStyle = '#aab5bc'; ctx.beginPath(); ctx.arc(0, 0, 5, 0, 7); ctx.fill(); ctx.stroke(); capsule(1, -4.6, -6, -7, 2.6, '#c5ced4');
    ctx.fillStyle = `rgb(${90 + hot * 165},${70 + hot * 50},${60 - hot * 30})`; ctx.beginPath(); ctx.arc(0, 0, 3.4, 0, 7); ctx.fill(); ctx.rotate(t * (0.1 + hot * 0.9)); ctx.strokeStyle = '#2b3036'; ctx.lineWidth = 0.7; for (let k = 0; k < 6; k++) { ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(0.8, 0); ctx.quadraticCurveTo(2.2, 0.4, 3.1, 1.4); ctx.stroke(); } ctx.fillStyle = '#dfe6ea'; ctx.beginPath(); ctx.arc(0, 0, 0.9, 0, 7); ctx.fill(); ctx.restore(); }
  if (st === 'electric') { const V = en ? en.volt || 0 : 0, Wt = en ? en.watt || 0 : 0;
    if (Wt) { ctx.fillStyle = '#c4ccd1'; ctx.strokeStyle = '#15171c'; ctx.lineWidth = 2 * THIN; ctx.beginPath(); ctx.arc(-4, -9.5, 4.6 + Wt * 0.9, 0, 7); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#6d7880'; ctx.lineWidth = 0.7; for (let k = 0; k < 10; k++) { const a = k * 0.628 + t * 0.02 * (v.speed || 0); ctx.beginPath(); ctx.moveTo(-4 + Math.cos(a) * 2.4, -9.5 + Math.sin(a) * 2.4); ctx.lineTo(-4 + Math.cos(a) * (3.8 + Wt * 0.9), -9.5 + Math.sin(a) * (3.8 + Wt * 0.9)); ctx.stroke(); } ctx.fillStyle = '#ff9100'; ctx.beginPath(); ctx.arc(-4, -9.5, 1.5, 0, 7); ctx.fill(); }   // a bigger brushless motor
    rr(-16, -26, 26, 16, 3); ctx.fillStyle = ['#212121', '#17344a', '#123a6b', '#4a1470', '#7a1430'][V]; ctx.fill(); ctx.strokeStyle = '#15171c'; ctx.lineWidth = 2 * THIN; ctx.stroke(); ctx.fillStyle = v.gas ? '#76ff03' : '#33691e'; ctx.fillRect(-12, -21, 4, 6); ctx.fillStyle = '#ffd740'; ctx.beginPath(); ctx.moveTo(2, -24); ctx.lineTo(-2, -17); ctx.lineTo(1, -17); ctx.lineTo(-1, -12); ctx.lineTo(4, -19); ctx.lineTo(1, -19); ctx.closePath(); ctx.fill(); }
  // frame + forks
  const fw = st === 'electric' ? 3 : 4;
  capsule(-8, -14, 20, -32, fw, '#455a64'); capsule(-26, -30, 20, -32, fw, '#455a64'); capsule(-8, -14, -26, -30, fw - 0.5, '#455a64');
  // front fender: bolted up under the lower triple clamp, so it belongs to the frame. The wheel comes up toward it as the fork compresses, it doesn't move
  { ctx.save(); if (bike.geo) { ctx.translate(20, -34); ctx.rotate(Math.atan2(15, 34) - Math.atan2(afx - 20, afy + 34)); ctx.translate(-20, 34); }   // (it turns with the clamps when the rake is changed)
    ctx.fillStyle = plastic; ctx.strokeStyle = '#15171c'; ctx.lineWidth = 2 * THIN; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(12.5, -25.5); ctx.quadraticCurveTo(16.5, -31.5, 23, -32.6); ctx.quadraticCurveTo(35, -33.6, 45.2, -26.9); ctx.quadraticCurveTo(46.4, -25.9, 44.8, -25.8);
    ctx.quadraticCurveTo(35, -29.8, 25, -28.9); ctx.quadraticCurveTo(18.5, -28.2, 15.5, -23.8); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
  // forks: silver tubes fixed to the frame, the yellow legs (holding the axle) slide up over them
  { const fl = bike.geo ? Math.hypot(afx - 20, afy + 34) : Math.hypot(15, 34), fdx = (bike.geo ? afx - 20 : 15) / fl, fdy = (bike.geo ? afy + 34 : 34) / fl;
    const tube = Math.min(30, Math.hypot(afx - 20, afy + 34) - 3); capsule(20, -34, 20 + fdx * tube, -34 + fdy * tube, 5, '#cfd8dc');
    capsule(20 + fdx * 2.6 - fdy * 3.4, -34 + fdy * 2.6 + fdx * 3.4, 20 + fdx * 2.6 + fdy * 3.4, -34 + fdy * 2.6 - fdx * 3.4, 2.6, '#546e7a');   // the lower triple clamp
    // above it: the tubes run on up through the upper clamp, with a cap on top
    { const at = (d, s) => [20 - fdx * d + fdy * s, -34 - fdy * d - fdx * s]; capsule(20, -34, ...at(6.6, 0), 4.2, '#cfd8dc'); capsule(...at(7.4, -0.9), ...at(7.4, 0.9), 1.6, st === 'electric' ? '#4fc3f7' : '#ffb300');
      capsule(...at(5, -3.2), ...at(5, 3.2), 2.6, '#6d7f89'); for (const s of [-3, 3]) { ctx.fillStyle = '#20252a'; ctx.beginPath(); ctx.arc(...at(5, s), 0.7, 0, 7); ctx.fill(); } }
    capsule(afx - fdx * 22, afy - fdy * 22, afx, afy, st === 'goat' ? 8 : 7, st === 'electric' ? '#4fc3f7' : '#ffb300', '#3e2723');
    ctx.fillStyle = '#263238'; ctx.fillRect(afx - fdx * 22 - 3.5, afy - fdy * 22 - 1, 7, 2.5); }   // fork seal
  // rear shock: a coil-over from the frame down to the swingarm. The damper body is a fixed length;
  // the chrome shaft slides out of it, and the coil spring (top collar to the bottom perch) squashes as it compresses.
  { const mt = bike.geo ? 0.38 * 31.8 / Math.hypot(arx + 6, ary + 13) : 0.38, sbx = -6 + (arx + 6) * mt, sby = -13 + (ary + 13) * mt, stx = -11.5, sty = -29;
    const L = Math.hypot(sbx - stx, sby - sty), ux = (sbx - stx) / L, uy = (sby - sty) / L, nx = -uy, ny = ux;
    const P = (u, s) => [stx + ux * u + nx * s, sty + uy * u + ny * s];
    const springCol = st === 'electric' ? '#4fc3f7' : (st === 'rocket' ? '#ff5252' : '#ffb300');
    // lengths are set at normal ride height, so the spring covers the lower 5/8 there and squashes from it
    const Lr = Math.hypot(-6 + (-35 + 6) * 0.38 - stx, -13 + 13 * 0.38 - sty);
    const BODY = Math.min(L - 2.5, Lr * 0.6), R = 2.3, c0 = Lr * 0.375, c1 = L - 1.8, n = 5, pitch = (c1 - c0) / n;
    // piggyback reservoir, tucked behind the shock
    { const [r0x, r0y] = P(1.2, 3.1), [r1x, r1y] = P(c0 - 1, 3.1); capsule(r0x, r0y, r1x, r1y, 1.7, '#455a64'); ctx.fillStyle = '#cfd8dc'; ctx.beginPath(); ctx.arc(r0x, r0y, 1, 0, 7); ctx.fill(); }
    // back half of each coil (dark, behind the body)
    ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(20,20,24,0.9)'; ctx.lineWidth = 1.5;
    for (let k = 0; k < n; k++) { const u = c0 + k * pitch; const [ax, ay] = P(u + pitch * 0.5, R), [bx, by] = P(u + pitch, -R); ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); }
    capsule(...P(BODY - 1, 0), sbx, sby, 1.4, '#e0e6ea');                 // chrome shaft
    capsule(stx, sty, ...P(BODY, 0), 3.4, '#2b3238', '#111');            // damper body
    { const [hx, hy] = P(1.6, 0); ctx.strokeStyle = '#90a4ae'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(hx + nx * 2.2, hy + ny * 2.2); ctx.lineTo(hx - nx * 2.2, hy - ny * 2.2); ctx.stroke(); }
    // spring collars: the threaded preload collar at the top, the perch at the bottom
    for (const [u, w] of [[c0 - 0.6, R + 0.7], [c1 + 0.5, R + 0.4]]) { const [ax, ay] = P(u, w), [bx, by] = P(u, -w); ctx.strokeStyle = '#111'; ctx.lineWidth = 1.4 + 1.2 * THIN; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); ctx.strokeStyle = '#b0bec5'; ctx.lineWidth = 1.4; ctx.stroke(); }
    // front half of each coil (bright, over the body)
    for (let k = 0; k < n; k++) { const u = c0 + k * pitch; const [ax, ay] = P(u, -R), [bx, by] = P(u + pitch * 0.5, R);
      ctx.strokeStyle = '#15171c'; ctx.lineWidth = 1.2 + 0.8 * THIN; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
      ctx.strokeStyle = springCol; ctx.lineWidth = 1.2; ctx.stroke(); }
    servo(stx, sty, 1.8, '#78909c'); servo(sbx, sby, 1.8, '#607d8b'); }   // mounting eyes
  // plastics: tank, rear fender, front fender
  ctx.fillStyle = plastic; ctx.strokeStyle = '#15171c'; ctx.lineWidth = 2 * THIN;
  // radiator + shroud: the finned core peeks out in front, the plastic wraps over it from the tank and points down at the engine
  { const edge = '#15171c';
    if (st !== 'electric') { ctx.save(); ctx.translate(14.2, -21.5); ctx.rotate(-0.36); rr(-3.4, -8, 6.8, 16, 1); ctx.fillStyle = '#7d8a93'; ctx.fill(); ctx.strokeStyle = edge; ctx.lineWidth = 2 * THIN; ctx.stroke();
      ctx.strokeStyle = '#2b3238'; ctx.lineWidth = 0.7; ctx.beginPath(); for (let k = -6; k <= 6; k += 1.7) { ctx.moveTo(-2.4, k); ctx.lineTo(2.4, k); } ctx.stroke(); ctx.restore(); }
    ctx.fillStyle = plastic; ctx.strokeStyle = edge; ctx.lineWidth = 2 * THIN; }
  ctx.beginPath(); ctx.moveTo(-6, -30); ctx.quadraticCurveTo(6, st === 'rocket' ? -45 : -42, 18, -34); ctx.lineTo(12, -24); ctx.lineTo(-6, -24); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-15, -31.4); ctx.lineTo(-26, -30.6); ctx.quadraticCurveTo(-32, -29.8, -36.6, -28.2); ctx.quadraticCurveTo(-37.4, -27.4, -36, -27); ctx.lineTo(-26.6, -23.8); ctx.quadraticCurveTo(-21, -23.6, -18.4, -25.6); ctx.closePath(); ctx.fill(); ctx.stroke();   // side panel
  const tail = () => { ctx.fillStyle = plastic; ctx.strokeStyle = '#15171c'; ctx.lineWidth = 2 * THIN; ctx.beginPath(); ctx.moveTo(-24, -31); ctx.lineTo(-30, -36.6); ctx.quadraticCurveTo(-42, -37.6, -52.6, -40.6); ctx.quadraticCurveTo(-54, -40.6, -53.2, -39.5); ctx.quadraticCurveTo(-44, -35.2, -34, -34); ctx.closePath(); ctx.fill(); ctx.stroke(); };   // slim, sweeping up
  ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.moveTo(-20.4, -29.8); ctx.lineTo(-30.6, -28.6); ctx.lineTo(-26.4, -25.4); ctx.lineTo(-21.4, -25.6); ctx.closePath(); ctx.fill();   // number panel
  if (bike.pipe === 'race' && st !== 'electric') drawExhaust(st, true, v.gas && !opts.ghost && (v.nos ? 2 : 1), true);
  tail();
  if (bike.eng && bike.eng.nos && st !== 'electric') { const y = st === 'goat' ? -45.6 : -40.4; capsule(-35, y + 0.6, -45, y - 1, 4, '#2478e5'); capsule(-46.6, y - 1.3, -47.6, y - 1.5, 1.6, '#cfd8dc'); ctx.fillStyle = '#fff'; ctx.fillRect(-42, y - 1.6, 4, 1.6); }   // the bottle, strapped to the tail
  // racing stripe on the tank in the rider's colour
  ctx.strokeStyle = neon; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-3, -29); ctx.quadraticCurveTo(6, -37, 15, -32); ctx.stroke();
  { const low = st === 'electric' ? -15 : -11, path = p => { ctx.beginPath(); p.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); };   // the shroud, over the tank (the electric's is shorter: it cools the battery)
    ctx.fillStyle = plastic; ctx.strokeStyle = '#15171c'; ctx.lineWidth = 2 * THIN; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(-1, -28.6); ctx.quadraticCurveTo(8, -33.4, 18.8, -33.2); ctx.quadraticCurveTo(20, -29.6, 17.8, -25.6); ctx.lineTo(11.4, low); ctx.quadraticCurveTo(10.4, low + 0.9, 9.6, low - 0.4); ctx.quadraticCurveTo(7.4, -20.5, 3, -24); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(0,0,0,0.16)'; ctx.beginPath(); ctx.moveTo(3.4, -24); ctx.quadraticCurveTo(7.8, -20.5, 10, low - 0.2); ctx.lineTo(10.6, low); ctx.quadraticCurveTo(9.6, -22, 1, -28); ctx.closePath(); ctx.fill();   // shade along the back edge
    ctx.fillStyle = '#14161a'; path([[7.6, -28.6], [15.2, -30.4], [13.8, -26.4], [9.6, -24.8]]); ctx.closePath(); ctx.fill(); path([[10.6, -22.8], [13.6, -23.9], [11.6, low - 4.4], [11, low - 4.6]]); ctx.closePath(); ctx.fill();   // the air ducts
    ctx.lineCap = 'round'; ctx.strokeStyle = '#98a4ac'; ctx.lineWidth = 0.65; for (const [p, q] of [[[9.9, -28.6], [11, -25.9]], [[12.4, -29.2], [12.9, -26.6]]]) { path([p, q]); ctx.stroke(); }   // louvres
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 0.8; path([[17.8, -31.6], [16.8, -26.4], [13.2, low - 5]]); ctx.stroke(); }
  if (st === 'goat') { capsule(-46, -41, -45.4, -39.2, 1.6, '#455a64'); capsule(-33, -41, -33.6, -37.2, 1.6, '#455a64'); ctx.fillStyle = '#5d4037'; ctx.fillRect(-50, -44, 20, 4); ctx.strokeStyle = '#3e2723'; ctx.lineWidth = 1.5 * THIN; ctx.strokeRect(-50, -44, 20, 4); }   // luggage rack
  // seat: climbs onto the tank, dips where you sit, kicks up at the back. Grippy top, smoother sides, a piping line between them
  { const top = () => { ctx.moveTo(-33.5, -35.6); ctx.quadraticCurveTo(-33.2, -37.9, -30, -37.6); ctx.quadraticCurveTo(-20, -35.5, -11, -36.6); ctx.quadraticCurveTo(-4, -37.8, 4.6, -38.7); ctx.quadraticCurveTo(6.2, -38.4, 5, -37.6); };
    ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = '#0c0d10'; ctx.lineWidth = 2 * THIN; ctx.fillStyle = '#1f2126';
    ctx.beginPath(); top(); ctx.quadraticCurveTo(-1.5, -35.6, -5.5, -30.8); ctx.lineTo(-25, -30.8); ctx.quadraticCurveTo(-31, -32, -33.5, -35.6); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.clip(); ctx.fillStyle = '#31343c'; ctx.beginPath(); top(); ctx.quadraticCurveTo(-4, -36.2, -11, -34.6); ctx.quadraticCurveTo(-20, -33.6, -31, -35.2); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = plastic; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(-32, -35.2); ctx.quadraticCurveTo(-20, -33.5, -11, -34.5); ctx.quadraticCurveTo(-4, -36, 3.8, -37.7); ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 0.6; ctx.beginPath(); for (let k = -28; k < 1; k += 3.4) { ctx.moveTo(k, -41); ctx.lineTo(k - 0.8, -34.9); } ctx.stroke(); ctx.restore(); }   // the ribs of the gripper cover
  if (opts.dirt) Grit.paint(opts.dirt);
  if (opts.dirt && !v.crashed) Grit.headlight(t);
  // number plate
  ctx.save(); ctx.translate(26.8, -40.6); ctx.rotate(-0.24); ctx.scale(0.84, 0.84);   // tilted back with the forks
  ctx.fillStyle = '#eceff1'; ctx.strokeStyle = '#15171c'; ctx.lineWidth = 2 * THIN; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-4.4, -5.6); ctx.lineTo(4.6, -5.6); ctx.quadraticCurveTo(5.8, -5.4, 5.6, -4); ctx.lineTo(4.4, 4.4); ctx.quadraticCurveTo(4, 5.8, 2.6, 5.8); ctx.lineTo(-2.8, 5.8); ctx.quadraticCurveTo(-4.4, 5.6, -4.7, 4.2); ctx.lineTo(-5.5, -4); ctx.quadraticCurveTo(-5.6, -5.5, -4.4, -5.6); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#263238'; ctx.font = 'bold 8px monospace'; ctx.textAlign = 'center'; ctx.fillText(rider.name[0], 0, 2.7); ctx.restore();
  // handlebars: a clamp on the upper triple, the bar bending up and back, a crossbar pad, then the grip with its flange and lever
  { const bar = (w, c) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(17, -40.6); ctx.lineTo(19, -44.6); ctx.quadraticCurveTo(19.4, -47.6, 16.6, -48); ctx.lineTo(13.5, -47.7); ctx.stroke(); };
    capsule(16.6, -49, 21.6, -48.2, 0.9, '#b0bec5');   // lever
    bar(2 + 3 * EDGE, '#15171c'); bar(2, st === 'electric' ? '#cfd8dc' : '#dfa437'); capsule(16.7, -41, 17.7, -41.4, 2.2, '#546e7a');
    capsule(18.7, -43.9, 19.1, -45, 2.5, plastic);   // the pad
    capsule(15.6, -48, 10.6, -47, 2.9, '#24272d'); capsule(15.9, -49.4, 15.6, -46.5, 1, '#24272d');
    ctx.strokeStyle = '#3f444d'; ctx.lineWidth = 0.5; ctx.beginPath(); for (let k = 11.2; k < 15; k += 1.1) { ctx.moveTo(k, -48.4 - (k - 11) * 0.2); ctx.lineTo(k, -45.9 - (k - 11) * 0.2); } ctx.stroke(); }
  ctx.restore();
  if (!v.crashed) {
    const crouch = v.air ? 3 : (v.speed > 6 ? 2 : 0);
    let hip = [-13 * sx + L * 12, -38 * sy + crouch + Math.abs(L) * 2], sh = [-2 * sx + L * 21, -58 * sy + Math.abs(L) * 7 + crouch];
    const grip = [15 * sx, -47 * sy], peg = [-5 * sx, -13 * sy];
    // wheelies: the torso stays fairly upright in the WORLD (reclined back a bit) while the bike rises under it,
    // and the hips slide back along the seat the higher the nose goes (like the 12 O'Clock riders)
    const upA = v.up || 0, hi = clamp((upA - 0.9) / 0.4, 0, 1);
    if (upA > 0.15) {
      const hb = clamp((upA - 0.15) / 0.35, 0, 1), slide = clamp((upA - 0.3) / 1.0, 0, 1);
      const hipT = [(-13 - 15 * slide) * sx, (-38 - 2 * slide) * sy];
      const rec = 0.3 + 0.25 * slide, wdx = -Math.sin(rec), wdy = -Math.cos(rec);
      const ca2 = Math.cos(-a), sa2 = Math.sin(-a), bdx = wdx * ca2 - wdy * sa2, bdy = wdx * sa2 + wdy * ca2;
      const shT = [hipT[0] + bdx * 24, hipT[1] + bdy * 24];
      hip = [hip[0] + (hipT[0] - hip[0]) * hb, hip[1] + (hipT[1] - hip[1]) * hb];
      sh = [sh[0] + (shT[0] - sh[0]) * hb, sh[1] + (shT[1] - sh[1]) * hb];
    }
    const BD = Bodies.has(rider), FR = rider.fur, C = FR ? { far: FR.far, near: FR.near, edge: FR.edge, neck: FR.near, boot: FR.paw, glove: FR.paw } : BD ? { ...Bodies.neck(rider), neck: Bodies.neck(rider).near } : { far: '#37474f', near: '#90a4ae', edge: '#15171c', neck: '#546e7a', boot: '#263238', glove: '#263238' }, joint = (x, y, z) => { if (!FR && !BD) servo(x, y, z); };   // robot parts, or fur (Captain Koon)
    // rear brake pedal (left foot, the side we see): the boot always covers it and presses it when you brake
    const brk = clamp(v.brake || 0, 0, 1), pedalPiv = [-3 * sx, -11 * sy], pedalTip = [pedalPiv[0] + 9 * Math.cos(0.15 + brk * 0.45), pedalPiv[1] + 9 * Math.sin(0.15 + brk * 0.45)];
    const nearFoot = [pedalTip[0] - 2, pedalTip[1] - 2];
    const k2 = ik(hip[0], hip[1], peg[0] + 2, peg[1], 16, 17, -1); if (FR) koonLimb('leg', hip, k2, [peg[0] + 1, peg[1] - 3], true, 0); else if (BD) Bodies.limb(rider, true, hip, k2, [peg[0] + 1, peg[1] - 3], false); else { capsule(hip[0], hip[1], k2[0], k2[1], 6, C.far, C.edge); capsule(k2[0], k2[1], peg[0] + 2, peg[1], 5, C.far, C.edge); }
    const shA = BD ? [sh[0] + (hip[0] - sh[0]) * 0.24, sh[1] + (hip[1] - sh[1]) * 0.24] : sh;   // these arms join a little lower than a robot's
    const e2 = ik(shA[0], shA[1], grip[0] - 2, grip[1], 15, 15, 1); if (FR) koonLimb('arm', sh, e2, [grip[0] - 2, grip[1]], true); else if (BD) Bodies.limb(rider, false, shA, e2, [grip[0] - 2, grip[1]], false); else { capsule(sh[0], sh[1], e2[0], e2[1], 5, C.far, C.edge); capsule(e2[0], e2[1], grip[0] - 2, grip[1], 4.5, C.far, C.edge); }
    if (rider.cape && !opts.ghost) drawCape(sh, v, t, a);
    if (FR) { drawKoonTail(hip, v, t, a, FR); const lx = -47 * sx, ly = -37 * sy; if (!opts.ghost) drawKoonLantern(lx, ly, t, -a + Math.min(1.1, (v.speed || 0) * 0.1) + Math.sin(t * 0.17) * 0.16); }
    if (v.jet && !FR) { const bx = (hip[0] + sh[0]) / 2 - 12, by = (hip[1] + sh[1]) / 2; ctx.save(); ctx.translate(bx, by); ctx.rotate(Math.atan2(sh[1] - hip[1], sh[0] - hip[0]) + Math.PI / 2); drawJetpackShape(0, 0, 0.75, v.jetOn, t); ctx.restore(); }
    if (BD) { Bodies.chest(rider, hip, sh, v.speed || 0, t); Bodies.tail(rider, hip, v, t); }
    const tx = sh[0] - hip[0], ty = sh[1] - hip[1], ta = Math.atan2(ty, tx), tl = Math.hypot(tx, ty);
    ctx.save(); ctx.translate(hip[0], hip[1]); ctx.rotate(ta);
    if (FR) {   // the jetpack and his own drawn body
      ctx.save(); ctx.translate(tl * 0.56, -5); ctx.rotate(Math.PI / 2); drawKoonPack(t, v.jet && v.jetOn); ctx.restore();
      koonBody(tl);
    } else if (!BD) {
    rr(-2, -8, tl + 4, 16, 4); ctx.fillStyle = '#78909c'; ctx.fill(); ctx.strokeStyle = '#15171c'; ctx.lineWidth = 2 * THIN; ctx.stroke();
    ctx.fillStyle = '#546e7a'; rr(4, -6, tl - 8, 6, 2); ctx.fill();
    ctx.fillStyle = neon; ctx.fillRect(5, 3.5, tl - 10, 1.6);
    if (rider.cape) {   // Masked Maniac: glowing chest gem and the gold collar spikes
      ctx.fillStyle = '#2ee0d0'; ctx.shadowColor = '#2ee0d0'; ctx.shadowBlur = 5 + Math.sin(t * 0.15) * 2; ctx.beginPath(); ctx.moveTo(tl * 0.62, -4.5); ctx.lineTo(tl * 0.62 + 4, 0); ctx.lineTo(tl * 0.62, 4.5); ctx.lineTo(tl * 0.62 - 4, 0); ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0;
      ctx.fillStyle = '#f2c12e'; ctx.strokeStyle = '#15171c'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(tl - 2, -9); ctx.lineTo(tl + 6, -12); ctx.lineTo(tl + 3, -5); ctx.lineTo(tl + 8, -2); ctx.lineTo(tl + 2, 0); ctx.lineTo(tl + 7, 5); ctx.lineTo(tl - 2, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = '#cfd8dc'; [[4, -4], [tl - 4, -4], [4, 5], [tl - 4, 5]].forEach(([bx, by]) => { ctx.beginPath(); ctx.arc(bx, by, 1.2, 0, 7); ctx.fill(); });
    }
    ctx.restore();
    joint(hip[0], hip[1], 4.5);
    capsule(pedalPiv[0], pedalPiv[1], pedalTip[0], pedalTip[1], 2.5, brk > 0.1 ? '#ff5252' : '#b0bec5');   // brake pedal
    const k1 = ik(hip[0], hip[1], nearFoot[0], nearFoot[1], 16 + hi * 2, 17 + hi * 2, -1);
    if (FR) koonLimb('leg', hip, k1, [nearFoot[0] - 1, nearFoot[1] - 3], false, 0); else if (BD) Bodies.limb(rider, true, hip, k1, [nearFoot[0] - 1, nearFoot[1] - 3], true); else {
    capsule(hip[0], hip[1], k1[0], k1[1], 7, C.near, C.edge); capsule(k1[0], k1[1], nearFoot[0], nearFoot[1], 6, C.near, C.edge);
    capsule(k1[0] - 1, k1[1] + 2, nearFoot[0] - 1, nearFoot[1] - 3, 2.5, '#ffb300', '#3e2723');
    joint(k1[0], k1[1], 3.6);
    ctx.fillStyle = C.boot; rr(nearFoot[0] - 4, nearFoot[1] - 2, 11, 5, 2); ctx.fill(); }   // boot
    const tdx = sh[0] - hip[0], tdy = sh[1] - hip[1], tdl = Math.hypot(tdx, tdy) || 1;
    const hu = clamp(((v.up || 0) - 0.15) / 0.35, 0, 1);   // in a wheelie the head sits on top of the (world-upright) torso
    const hd = [sh[0] + (4 + L * 4) * (1 - hu) + tdx / tdl * 13 * hu, sh[1] - 13 * (1 - hu) + tdy / tdl * 13 * hu];
    if (BD) { const up = Bodies.collar(rider) ? 2 : 0; hd[0] += tdx / tdl * up; hd[1] += tdy / tdl * up; Bodies.neckwear(rider, sh, hd, t); }   // (a touch more neck, so the collar shows)
    else capsule(sh[0], sh[1], hd[0] - 1, hd[1] + 6, 4, C.neck, C.edge);
    ctx.save(); ctx.translate(hd[0], hd[1]); ctx.rotate(L * 0.15 - (v.air ? 0.08 : 0));
    drawHead(rider, v, t);
    ctx.restore();
    // near hand: on the bars, or (way up high, holding steady) off the bars waving, like the riders in the photos
    let hand = grip;
    const off = v.hand != null ? v.hand : (hi > 0.85 && (v.speed || 0) > 1 ? 1 : 0);   // 0 = on the bar, 1 = off and waving
    if (off > 0) {
      // reaching straight down for the road (world-down, a touch behind), arm at full stretch, fingertips sweeping
      const sw = Math.sin(t * 0.09) * 0.18, ww = [-0.22 + sw, 1], wl = Math.hypot(ww[0], ww[1]), reach = 29.5 + Math.sin(t * 0.21) * 0.4;
      const ca2 = Math.cos(-a), sa2 = Math.sin(-a), wx = sh[0] + (ww[0] * ca2 - ww[1] * sa2) / wl * reach, wy = sh[1] + (ww[0] * sa2 + ww[1] * ca2) / wl * reach;
      const e = off * off * (3 - 2 * off);   // ease it off the bar and back
      hand = [grip[0] + (wx - grip[0]) * e, grip[1] + (wy - grip[1]) * e];
    }
    const e1 = ik(shA[0], shA[1], hand[0], hand[1], 15, 15, 1);
    if (FR) koonLimb('arm', sh, e1, hand, false); else if (BD) Bodies.limb(rider, false, shA, e1, hand, true); else {
    joint(sh[0], sh[1], 4.5);
    capsule(sh[0], sh[1], e1[0], e1[1], 6, C.near, C.edge); capsule(e1[0], e1[1], hand[0], hand[1], 5.5, C.near, C.edge);
    capsule(e1[0] + 1, e1[1] + 1.5, hand[0] - 1, hand[1] + 1.5, 1.2, neon, 'rgba(0,0,0,0)');
    joint(e1[0], e1[1], 3.4);
    ctx.fillStyle = off < 0.5 || FR ? C.glove : neon; ctx.beginPath(); ctx.arc(hand[0], hand[1], 3.4, 0, 7); ctx.fill();
    if (off > 0.7) {   // open fingers, stretched toward the ground
      ctx.strokeStyle = neon; ctx.lineWidth = 1.6; ctx.lineCap = 'round'; const dx = hand[0] - e1[0], dy = hand[1] - e1[1], dl = Math.hypot(dx, dy) || 1;
      for (const s of [-0.45, 0, 0.45]) { const c = Math.cos(s), si = Math.sin(s), fx = (dx * c - dy * si) / dl, fy = (dx * si + dy * c) / dl; ctx.beginPath(); ctx.moveTo(hand[0], hand[1]); ctx.lineTo(hand[0] + fx * 5, hand[1] + fy * 5); ctx.stroke(); }
    }
    }
  }
  ctx.restore();
  if (opts.tag && !v.crashed) {
    ctx.font = 'bold 12px monospace'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = '#05030d';
    ctx.strokeText(opts.tag, mx, my - 96); ctx.fillStyle = neon; ctx.fillText(opts.tag, mx, my - 96);
  }
  ctx.restore();
}

// ---- crash debris: the robot comes apart! ----
function makeDebris(sim, rider, why) {
  const Hd = sim.p[2], vx = (Hd.x - Hd.px) * 2, vy = (Hd.y - Hd.py) * 2;
  const d = [
    { kind: 'head', x: Hd.x, y: Hd.y, vx: vx + 1, vy: vy - 5, a: 0, va: 0.3 },
    { kind: 'torso', x: Hd.x - 4, y: Hd.y + 18, vx: vx * 0.7, vy: vy - 3, a: 0, va: -0.12 },
    { kind: 'arm', x: Hd.x + 8, y: Hd.y + 20, vx: vx + 3, vy: vy - 6, a: 0, va: 0.45 },
    { kind: 'leg', x: Hd.x - 2, y: Hd.y + 36, vx: vx * 0.5 - 1, vy: vy - 2, a: 0, va: -0.3 }
  ];
  if (rider.fur) d.splice(0, 4, { kind: 'ball', x: Hd.x - 2, y: Hd.y + 12, vx, vy: vy - 4, a: 0, va: 0.24 }, { kind: 'lantern', x: Hd.x - 30, y: Hd.y + 20, vx: vx * 0.7 - 1, vy: vy - 6, a: 0, va: -0.2 }, { kind: 'pack', x: Hd.x - 12, y: Hd.y + 14, vx: vx * 0.6, vy: vy - 7, a: 0, va: 0.35 });   // he isn't a robot: he curls up and rolls, and his things go flying
  if (Bodies.soft(rider)) d.splice(0, 4, { kind: 'ball', x: Hd.x - 2, y: Hd.y + 12, vx, vy: vy - 4, a: 0, va: 0.24 });   // the cats and Buddy tuck and roll
  for (let k = 0; k < 6; k++) d.push({ kind: 'bolt', x: Hd.x, y: Hd.y + 20, vx: (Math.random() - 0.5) * 8, vy: -Math.random() * 7, a: 0, va: Math.random() });
  for (let k = 0; k < 20; k++) parts.push({ x: Hd.x, y: Hd.y, vx: (Math.random() - 0.5) * 7, vy: -Math.random() * 6, life: 30, max: 30, col: Math.random() < 0.5 ? '#ffd740' : '#ff6d00', sz: 2.5, g: 0.25 });
  if (why === 'water') for (let k = 0; k < 30; k++) parts.push({ x: Hd.x, y: Hd.y, vx: (Math.random() - 0.5) * 6, vy: -Math.random() * 8, life: 45, max: 45, col: 'rgba(200,235,255,0.9)', sz: 4, g: 0.25 });
  return d;
}
function updateDebris(debris, groundY) {
  for (const d of debris) {
    d.vy += 0.3; d.x += d.vx; d.y += d.vy; d.a += d.va;
    const gy = groundY(d.x);
    if (isFinite(gy) && d.y > gy - 4 && d.y < gy + 40) { d.y = gy - 4; d.vy *= -0.4; d.vx *= 0.75; d.va *= 0.7; }
  }
}
function drawDebris(debris, rider) { const was = EDGE; EDGE = THIN; try { drawDebrisIn(debris, rider); } finally { EDGE = was; } }
function drawDebrisIn(debris, rider) {
  const neon = rider.color;
  for (const d of debris) {
    ctx.save(); ctx.translate(d.x, d.y); ctx.rotate(d.a);
    if (d.kind === 'lantern') drawKoonLantern(0, -11, 0, 0);
    else if (d.kind === 'pack') { ctx.translate(6, 0); drawKoonPack(0, false); }
    else if (d.kind === 'ball' && !rider.fur) { ctx.translate(0, -8); Bodies.ball(rider); drawHead(rider, { a: 0, air: false, airF: 0, gas: 0, speed: 0 }, 0); }
    else if (d.kind !== 'head' && d.kind !== 'bolt' && Bodies.has(rider) && !rider.fur && d.kind !== 'ball') Bodies.piece(rider, d.kind, 0);
    else if (d.kind === 'ball') { const F = rider.fur; ctx.translate(0, -8); ctx.fillStyle = F.near; ctx.strokeStyle = F.edge; ctx.lineWidth = 0.75; ctx.beginPath(); ctx.arc(-3, 3, 14, 0, 7); ctx.fill(); ctx.stroke(); ctx.lineCap = 'butt'; for (const [w, c] of [[11, F.edge], [8, F.near]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(-3, 3, 13, 0.5, 3.4); ctx.stroke(); } ctx.strokeStyle = F.stripe; ctx.lineWidth = 8; for (const q of [0.9, 1.6, 2.3]) { ctx.beginPath(); ctx.arc(-3, 3, 13, q, q + 0.32); ctx.stroke(); } ctx.fillStyle = F.paw; for (const [x, y] of [[9, 10], [2, 16]]) { ctx.beginPath(); ctx.arc(x, y, 3.6, 0, 7); ctx.fill(); }
      drawHead(rider, { a: 0, air: false, airF: 0, gas: 0, speed: 0 }, 0); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.8; ctx.lineCap = 'round'; }
    else if (d.kind === 'head') {
      drawHead(rider, { a: 0, air: false, airF: 0, gas: 0, speed: 0 }, 0);
      ctx.strokeStyle = '#ff5252'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(2.5, -3); ctx.lineTo(8, 2); ctx.moveTo(8, -3); ctx.lineTo(2.5, 2); ctx.stroke();   // X_X
    } else if (d.kind === 'torso') { rr(-7, -14, 14, 28, 4); ctx.fillStyle = '#78909c'; ctx.fill(); ctx.strokeStyle = '#15171c'; ctx.lineWidth = 2 * THIN; ctx.stroke(); ctx.fillStyle = neon; ctx.fillRect(3, -10, 1.6, 20); }
    else if (d.kind === 'arm') { capsule(0, -12, 0, 0, 6, '#90a4ae'); capsule(0, 0, 4, 12, 5.5, '#90a4ae'); servo(0, 0, 3.4); servo(0, -12, 4); }
    else if (d.kind === 'leg') { capsule(0, -14, 0, 0, 7, '#90a4ae'); capsule(0, 0, 0, 14, 6, '#90a4ae'); servo(0, 0, 3.6); ctx.fillStyle = '#263238'; rr(-5, 12, 11, 5, 2); ctx.fill(); }
    else { ctx.fillStyle = '#cfd8dc'; ctx.fillRect(-2, -2, 4, 4); }
    ctx.restore();
  }
}
