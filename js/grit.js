// =========================================================
// GRIT.JS - mud, slush, tyre tracks, long shadows and the sound of the ground.
// Only drawing and sound. The physics, times, ghosts and share codes know nothing about it.
//   Grit.tick()    once a frame for every rider: throws clods, lays tracks, gets the bike dirty (water washes it off)
//   Grit.shadow()  the rider's shadow, stretched along the ground by a low sun
//   Grit.mirror(), headlight(), smear(), drawStacks()  reflections, night riding, motion blur and things to smash
//   Grit.lens()    splats on the camera. Solo and online rides only, and never over the middle of the picture
// =========================================================
const Grit = (() => {
  const NAMES = ['OFF', 'NO LENS SPLATS', 'FULL']; let level = clamp(Store.get('grit', 2), 0, 2) | 0;
  // loose = how much it throws up, grime = how fast a bike gets dirty, c = clod colours, mark = the track it leaves. The sounds are in js/ground.js
  const S = {
    dirt: { loose: 1, grime: 1, c: ['#7a4426', '#5d331b', '#9a5b34'], mark: 'rgba(45,22,8,0.38)', thump: 260 },
    mud: { loose: 1.5, grime: 3, c: ['#4e2f1a', '#3a2212', '#6b4426'], mark: 'rgba(28,14,6,0.55)', thump: 200 },
    grass: { loose: 0.7, grime: 0.5, c: ['#4f8f2f', '#6b4426', '#3f7d22'], mark: 'rgba(50,40,12,0.32)', thump: 260 },
    sand: { loose: 1.3, grime: 0.5, c: ['#e0c38c', '#cda968', '#f3dfb1'], mark: 'rgba(130,90,40,0.36)', thump: 420 },
    snow: { loose: 1.4, grime: 0.9, c: ['#ffffff', '#dfeefb', '#c3dcf2'], mark: 'rgba(95,130,175,0.5)', thump: 520 },
    ice: { loose: 0.35, grime: 0, c: ['#e8f7ff', '#bfe6fb'], mark: 'rgba(255,255,255,0.45)', thump: 620 },
    moon: { loose: 1, grime: 0.6, c: ['#b8b8c0', '#8f8f98', '#d6d6dc'], mark: 'rgba(40,40,50,0.42)', thump: 130 },
    grave: { loose: 0.8, grime: 0.6, c: ['#6a4a80', '#4a3060'], mark: 'rgba(20,8,30,0.4)', thump: 260 },
    terrace: { loose: 1.1, grime: 2, c: ['#6b4a2a', '#8fc8e8', '#5aa03a'], mark: 'rgba(35,40,20,0.35)', thump: 700, wet: 1 },
    road: { loose: 0, grime: 0, c: ['#8d8a80'], mark: 'rgba(10,10,14,0.4)', skid: 1, thump: 180 },
    rock: { loose: 0.25, grime: 0.1, c: ['#8b8d94', '#5d6068'], mark: 'rgba(20,20,26,0.3)', skid: 1, thump: 330 },
    plank: { loose: 0, grime: 0, c: ['#8d6e63'], thump: 150, plank: 1 },
    metal: { loose: 0, grime: 0, c: ['#b0bec5'], thump: 900 }
  }; const NAME = new Map(Object.entries(S).map(([n, k]) => [k, n]));   // surface -> its name, for the sound
  Object.assign(S, { path: S.dirt, cliff: S.rock, boulder: S.rock, hwy: S.road, street: S.road, bridge: S.plank, wood: S.plank, log: S.plank, pipe: S.metal, tire: S.plank, tier: S.rock });
  const kind = t => S[t] || S.dirt, rainy = () => { const w = wx(); return w && w.rain || 0; };
  const surfAt = x => { const P = track.pts; let a = 0, b = P.length - 1; while (b - a > 1) { const m = (a + b) >> 1; P[m][0] <= x ? a = m : b = m; } return track.surf[a]; };
  let R = new Map(), clods = [], splats = [], heard = null, lastTrack = null;
  const fresh = (id) => ({ id, d: 0, col: '#5d331b', tr: [], plank: 0, was: true, px: null });

  // ---- dust: soft clouds that hang in the air behind you and catch the sun. Dry ground only ----
  let dust = []; const DUST = { dirt: ['214,160,112', 1], path: ['220,176,128', 1], sand: ['246,222,174', 1.2], grass: ['196,178,120', 0.45], rock: ['196,190,184', 0.4], snow: ['246,250,255', 1.2], moon: ['190,190,204', 1.1], grave: ['150,120,170', 0.6], mud: ['120,84,60', 0.3] }, ball = {};
  const ballOf = c => ball[c] || (ball[c] = (() => { const q = document.createElement('canvas'), g = q.getContext('2d'); q.width = q.height = 96; for (let i = 0; i < 9; i++) { const a = i * 0.7, r = i ? 17 : 0, x = 48 + Math.cos(a) * r, y = 48 + Math.sin(a) * r * 0.8, R = 24 + seeded(i) * 6, z = g.createRadialGradient(x - 6, y - 9, 2, x, y, R); z.addColorStop(0, `rgba(${c},0.34)`); z.addColorStop(1, `rgba(${c},0)`); g.fillStyle = z; g.fillRect(0, 0, 96, 96); } const z = g.createLinearGradient(0, 10, 0, 90); z.addColorStop(0, 'rgba(255,240,205,.5)'); z.addColorStop(0.6, 'rgba(255,240,205,0)'); g.globalCompositeOperation = 'source-atop'; g.fillStyle = z; g.fillRect(0, 0, 96, 96); return q; })());
  function kick(x, y, s, v, L, big = 1) { const q = DUST[s]; if (!level || !q || rainy() && s !== 'snow') return; if (Math.random() < q[1]) dust.push({ x: x + (Math.random() - 0.5) * 12, y: y - 4, vx: v * 0.16 + (Math.random() - 0.7) * 0.8, vy: -0.25 - Math.random() * 0.55, r: (9 + Math.random() * 9) * big, g: 0.42 + Math.random() * 0.34, l: 74, m: 74, c: theme === THEMES.city && s !== 'grass' ? '196,190,180' : q[0], a: Math.random() * 6, lx: L.x, ly: L.y }); if (dust.length > 130) dust.splice(0, dust.length - 130); }
  function throwClods(x, y, n, k, dir, pow, L) {
    if (!level) return; for (let i = 0; i < n; i++) clods.push({ x: x + (Math.random() - 0.5) * 8, y, vx: dir * (1 + Math.random() * 3.4) * pow, vy: -(1.4 + Math.random() * 4.2) * pow, r: 1.6 + Math.random() * 3.1, a: Math.random() * 6, c: k.c[Math.floor(Math.random() * k.c.length)], l: 70, lx: L.x, ly: L.y });
    if (clods.length > 220) clods.splice(0, clods.length - 220);
  }
  // o: { id, R, F, wr, con: [rear, front], surf, speed, gas, brake, crashed, lane, me (the rider we hear and film) }
  function tick(key, o) {
    if (stackFor !== track) build(); if (lastTrack !== track) { lastTrack = track; R = new Map(); clods = []; splats = []; }
    let q = R.get(key); if (!q || q.id !== o.id) R.set(key, q = fresh(o.id));
    const k = kind(o.surf), gy = o.R.y + o.wr, wet = rainy() && k.loose ? 1 + rainy() : 1, on = o.con[0] && !o.crashed, v = o.speed, L = o.lane;
    if (o.crashed) { if (o.me && k.skid && v > 2 && frame % 3 === 0) sparks(o.R.x, gy - 4, 3, -0.6, L); q.was = true; q.tr.push(null); if (o.me) heard = null; return q; }
    if (on && v > 3.5 && frame % (v > 9 ? 1 : 2) === 0) kick(o.R.x - 12, gy, o.surf, v, L, 0.7 + Math.min(0.7, v / 20));
    if (on && level && k.loose) {
      const spin = o.gas ? v < 2.5 ? 1 : 0.55 : 0.12, much = spin * k.loose * wet * Math.min(1.3, 0.35 + v / 9); if (Math.random() < much) throwClods(o.R.x - 9, gy - 3, much > 0.6 ? 3 : 2, k, -1, 0.6 + Math.min(0.9, v / 12), L);
      if (o.brake > 0.5 && v > 2 && Math.random() < 0.5) throwClods(o.F.x + 8, gy - 3, 1, k, 1, 0.5, L);
      if (k.grime) { q.d = Math.min(1, q.d + 0.0013 * k.grime * wet * Math.min(2, v / 5 + (o.gas ? 0.4 : 0))); q.col = k === S.snow ? '#e8f3fc' : k === S.sand ? '#cda968' : k === S.moon ? '#9c9ca6' : '#55301a'; }
    }
    // landing: a burst from both wheels, a thump that matches the ground, and maybe something on the lens
    const down = o.con[0] || o.con[1]; if (down && !q.was) { const f = Math.min(1, (q.air || 0) / 70); if (f > 0.12) { for (let i = 0; i < 3 + f * 9; i++) kick((i % 2 ? o.R.x : o.F.x) + (Math.random() - 0.5) * 44, gy, o.surf, (Math.random() - 0.5) * 14, L, 1 + f); if (k.loose) for (const [p, d] of [[o.R, -1], [o.F, 1]]) throwClods(p.x, p.y + o.wr - 3, Math.round(3 + f * 9), k, d, 0.5 + f * 0.7, L); if (o.me) { Sound.noise(0.1 + f * 0.12, 0.05 + f * 0.11, k.thump); if (k.skid && f > 0.3) sparks(o.R.x + 20, gy, 10, 0.6, L); if (k.loose > 0.6 && f > 0.4) splat(k.c[1], 1 + Math.round(f * 3 * Math.min(1.4, wet))); } q.d = Math.min(1, q.d + f * 0.1 * k.grime); } }
    for (const b of stacks) if (!b.broke && Math.abs(o.F.x + o.wr - b.x) < 26 + v && o.F.y > b.y - 86 && o.F.y < b.y + 40) burst(b, v, L, o.me);
    q.air = down ? 0 : (q.air || 0) + 1; q.was = down;
    // tracks. Hard ground only marks when the tyre is sliding
    const slide = o.brake > 0.5 && v > 2.5 || o.gas && v < 1.6; if (on && k.mark && (!k.skid || slide)) { const e = q.tr[q.tr.length - 1]; if (!e || Math.abs(e.x - o.R.x) > 7) { if (e && Math.abs(e.x - o.R.x) > 60) q.tr.push(null); q.tr.push({ x: o.R.x, y: gy, m: k.mark, lx: L.x, ly: L.y }); } } else if (q.tr[q.tr.length - 1]) q.tr.push(null);
    if (q.tr.length > 420) q.tr.splice(0, q.tr.length - 420);
    if (o.me) { if (on && k.plank && v > 1) { q.plank += v; if (q.plank > 30) { q.plank = 0; Sound.noise(0.05, Math.min(0.07, 0.025 + v * 0.004), 210); } } if (on && k.wet && o.gas && Math.random() < 0.004 * v) splat('water', 1); heard = on ? [k, v, o.brake > 0.5 ? 1 : 0, frame] : null; }
    return q;
  }
  // a rider we only have a picture of (online friends, replays)
  function watch(key, id, v, bike, L, me) { const q = R.get(key), x = v.R.x, sp = q && q.px != null ? Math.abs(x - q.px) : 0; if (q && q.px != null && sp > 60) q.tr.push(null); const r = tick(key, { id, R: v.R, F: v.F, wr: bike.wr || 18, con: [!v.air, !v.air], surf: surfAt(x), speed: sp / 2, gas: v.gas, brake: 0, crashed: v.crashed, lane: L, me }); r.px = x; return r; }
  const sim = (key, s, bike, L, me) => { const q = tick(key, { id: s, R: s.p[0], F: s.p[1], wr: bike.wr || 18, con: s.contact, surf: s.onSurf[0], speed: s.speed, gas: s.gas, brake: s.brakeIn || 0, crashed: s.crashed, lane: L, me }); return q; };
  function wash(key, x, y, big, me) { const q = R.get(key); if (q) q.d *= big ? 0.12 : 0.45; if (me) splat('water', big ? 7 : 3); }   // a good splash cleans the bike and wets the camera
  function reset() { R = new Map(); clods = []; splats = []; dust = []; heard = null; build(); }

  // ---- things to smash: stacks across the track that burst when you ride through. They weigh nothing, so nobody's time changes ----
  let stacks = [], bits = [], stackFor = null, smashed = 0;
  const LOOKS = { snow: ['#ffffff', '#cfe2f4', '#a9c6e2'], moon: ['#b8b8c0', '#8f8f98', '#74747e'], road: ['#ff5a36', '#ffffff', '#ff5a36'], wood: ['#c98f4e', '#a8703a', '#8a5528'] };
  function build() {
    stackFor = track; stacks = []; bits = []; smashed = 0; if (trackDef.mode || trackDef.id === 'strip' || M.climb || !level) return; let x = M.start + 620, i = 1; const end = M.finish - 350, okS = { dirt: 'wood', path: 'wood', grass: 'wood', sand: 'wood', snow: 'snow', moon: 'moon', road: 'road', street: 'road', hwy: 'road' };
    while (x < end && stacks.length < 8) { const s = okS[surfAt(x)], y = groundY(x); let flat = s && isFinite(y) && surfAt(x - 70) === surfAt(x) && surfAt(x + 70) === surfAt(x); for (const d of [-110, -70, -35, 35, 70, 110]) if (flat && !(Math.abs(groundY(x + d) - y) < (Math.abs(d) < 40 ? 7 : 24))) flat = false; if (flat && M.checkpoints.some(c => Math.abs((c.x ?? c) - x) < 170)) flat = false; if (flat && (M.ponds || []).some(p => x > p.x1 - 90 && x < p.x2 + 90)) flat = false; if (flat && (M.gaps || []).some(g => x > g.x1 - 330 && x < g.x2 + 90)) flat = false; if (flat) { stacks.push({ x, y, s, broke: false }); x += 900 + seeded(i++ * 7) * 900; } else x += 45; }
  }
  function burst(b, v, L, me) {
    b.broke = true; smashed++; const C = LOOKS[b.s]; for (let i = 0; i < 20; i++) { const n = 4 + Math.floor(Math.random() * 3), r = 4 + Math.random() * 8, p = []; for (let k = 0; k < n; k++) { const a = k / n * 6.283 + Math.random() * 0.5; p.push([Math.cos(a) * r, Math.sin(a) * r * (b.s === 'wood' ? 0.5 : 0.9)]); } bits.push({ x: b.x + (Math.random() - 0.5) * 34, y: b.y - 6 - Math.random() * 52, vx: 1 + v * (0.3 + Math.random() * 0.75), vy: -1.5 - Math.random() * (3 + v * 0.45), a: 0, w: (Math.random() - 0.5) * 0.5, p, c: C[i % 3], l: 130, lx: L.x, ly: L.y }); }
    if (bits.length > 80) bits.splice(0, bits.length - 80); puff(b.x + L.x, b.y - 20 + L.y, b.s === 'snow' ? 'rgba(255,255,255,0.7)' : 'rgba(200,175,140,0.5)', 9, 3, 2, 34, 8); if (me) { Sound.noise(0.22, 0.16, b.s === 'snow' ? 600 : 1100); Sound.blip(130, 0.12, 'triangle', 0.09); Haptics.hit('land', 0.4); addPop(['SMASH!', 'CRUNCH!', 'KA-POW!', 'WHO PUT THAT THERE?'][Math.floor(Math.random() * 4)], '#ffd740', 45, 0.9); }
  }
  function drawStacks(L) {
    const vl = cam.x - 80, vr = cam.x + W / SC + 80; ctx.save(); ctx.translate(L.x, L.y); ctx.lineJoin = 'round'; ctx.lineWidth = 2.2; ctx.strokeStyle = '#15171c';
    for (const b of stacks) { if (b.broke || b.x < vl || b.x > vr) continue; const C = LOOKS[b.s], box = (x, y, c) => { ctx.fillStyle = c; rr(b.x + x, b.y - y - 22, 23, 22, b.s === 'wood' ? 2 : 6); ctx.fill(); ctx.stroke(); if (b.s === 'wood') { ctx.save(); ctx.strokeStyle = 'rgba(60,32,12,0.65)'; ctx.beginPath(); ctx.moveTo(b.x + x + 4, b.y - y - 18); ctx.lineTo(b.x + x + 19, b.y - y - 4); ctx.moveTo(b.x + x + 19, b.y - y - 18); ctx.lineTo(b.x + x + 4, b.y - y - 4); ctx.stroke(); ctx.restore(); } };
      if (b.s === 'road') { for (const x of [-18, 14]) { ctx.fillStyle = '#455a64'; ctx.fillRect(b.x + x, b.y - 40, 5, 40); ctx.strokeRect(b.x + x, b.y - 40, 5, 40); } for (const y of [42, 22]) { ctx.save(); rr(b.x - 27, b.y - y, 54, 14, 2); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke(); ctx.clip(); ctx.fillStyle = C[0]; for (let k = -1; k < 5; k++) { ctx.beginPath(); ctx.moveTo(b.x - 27 + k * 16, b.y - y + 14); ctx.lineTo(b.x - 19 + k * 16, b.y - y + 14); ctx.lineTo(b.x - 11 + k * 16, b.y - y); ctx.lineTo(b.x - 19 + k * 16, b.y - y); ctx.fill(); } ctx.restore(); } }
      else { box(-24, 0, C[0]); box(1, 0, C[1]); box(-12, 22, C[0]); if (b.s !== 'wood') box(-11, 42, C[1]); } }
    ctx.restore(); ctx.save(); ctx.lineWidth = 1.6; ctx.strokeStyle = 'rgba(21,23,28,0.8)'; for (const q of bits) { ctx.save(); ctx.globalAlpha = Math.min(1, q.l / 25); ctx.translate(q.x + q.lx, q.y + q.ly); ctx.rotate(q.a); ctx.beginPath(); q.p.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fillStyle = q.c; ctx.fill(); ctx.stroke(); ctx.restore(); } ctx.restore();
  }
  function moveBits() { for (const q of bits) { q.x += q.vx; q.y += q.vy; q.vy += 0.28; q.a += q.w; q.l--; const g = groundY(q.x) - 4; if (q.y > g && q.vy > 0) { q.y = g; q.vy *= -0.38; q.vx *= 0.7; q.w *= 0.6; } } bits = bits.filter(q => q.l > 0); }
  function sparks(x, y, n, dir, L) { if (level) for (let i = 0; i < n; i++) parts.push({ x: x + L.x * 0, y, vx: dir * (2 + Math.random() * 6), vy: -Math.random() * 4.5, life: 16 + Math.random() * 14, max: 28, col: Math.random() < 0.5 ? '#ffe082' : '#ff9100', sz: 1.7, g: 0.2 }); }
  // ---- speed smears the scenery (never the track or the riders) ----
  let camWas = null, rush = 0;
  function smear() {
    const v = camWas == null ? 0 : Math.abs(cam.x - camWas); camWas = cam.x; if (!level || Couch.shot || state !== 'ride' && state !== 'replay' || v > 80) { rush = 0; return; } rush += (clamp((v - 7) / 14, 0, 1) - rush) * 0.12; if (rush < 0.06) return;
    const d = rush * 9 * DPR; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); for (const [k, a] of [[1, 0.42], [2, 0.3], [-1.5, 0.24]]) { ctx.globalAlpha = a; ctx.drawImage(cv, k * d, 0); } ctx.restore();
  }
  // ---- night riding ----
  const night = () => ['storm', 'snownight', 'moon', 'rain', 'synth'].includes(window.SKYFX_THEME());
  function headlight(t) { if (!level || !night()) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(30, -40); ctx.rotate(0.1); const g = ctx.createLinearGradient(0, 0, 300, 0); g.addColorStop(0, 'rgba(255,240,190,0.42)'); g.addColorStop(0.4, 'rgba(255,232,170,0.15)'); g.addColorStop(1, 'rgba(255,225,150,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, -3); ctx.lineTo(300, -52); ctx.lineTo(300, 74); ctx.lineTo(0, 4); ctx.fill(); const h = ctx.createRadialGradient(0, 0, 0, 0, 0, 20); h.addColorStop(0, 'rgba(255,250,225,0.95)'); h.addColorStop(1, 'rgba(255,235,170,0)'); ctx.fillStyle = h; ctx.beginPath(); ctx.arc(0, 0, 20, 0, 7); ctx.fill(); ctx.restore(); }
  // ---- wet ground gives you your reflection back ----
  const shiny = (x) => { const s = surfAt(x); return s === 'ice' ? 0.34 : s === 'terrace' ? 0.24 : rainy() ? ['road', 'hwy', 'street'].includes(s) ? 0.32 : 0.15 : 0; };
  function mirror(v, rider, bike, t, room) {
    if (!level || v.crashed) return; const mx = (v.R.x + v.F.x) / 2, a = shiny(mx); if (!a) return; const gy = groundY(mx), lift = gy - (v.R.y + v.F.y) / 2 - (bike.wr || 18); if (!isFinite(gy) || lift > 60) return; const g1 = groundY(mx - 30), g2 = groundY(mx + 30), sl = isFinite(g1) && isFinite(g2) && Math.abs(g2 - g1) < 90 ? Math.atan2(g2 - g1, 60) : 0;
    ctx.save(); ctx.translate(mx, gy); ctx.rotate(sl); ctx.beginPath(); ctx.rect(-140, 0, 280, Math.max(8, room)); ctx.clip(); ctx.globalAlpha = a * (1 - Math.max(0, lift) / 60); ctx.scale(1, -0.62); ctx.rotate(-sl); ctx.translate(-mx, -gy); drawRig(v, rider, bike, t, { mirror: true }); ctx.restore();
  }

  // ---- the camera gets it too ----
  function splat(c, n) {
    if (level < 2) return; for (let i = 0; i < n; i++) { let x, y, t = 0; do { x = Math.random(); y = Math.random(); } while (++t < 20 && x > 0.14 && x < 0.76 && y > 0.2 && y < 0.86); const water = c === 'water', r = (water ? 5 : 7) + Math.random() * (water ? 9 : 15), b = []; for (let k = 0; k < (water ? 0 : 6); k++) { const a = Math.random() * 6.28, d = r * (0.7 + Math.random() * 0.9); b.push([Math.cos(a) * d, Math.sin(a) * d, r * (0.12 + Math.random() * 0.3)]); } splats.push({ x, y, r, c, b, l: water ? 100 : 170, m: water ? 100 : 170, v: water ? 0.0011 + Math.random() * 0.0016 : 0.0002 }); } if (splats.length > 12) splats.splice(0, splats.length - 12);
  }
  function lens() {
    if (!splats.length || level < 2) return; const s = clamp(H / 560, 0.7, 1.4); ctx.save();
    for (const q of splats) { const a = Math.min(1, q.l / 45), x = q.x * W, y = q.y * H, r = q.r * s; if (q.c === 'water') { ctx.globalAlpha = a * 0.75; const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r); g.addColorStop(0, 'rgba(255,255,255,0.75)'); g.addColorStop(0.45, 'rgba(190,225,250,0.18)'); g.addColorStop(1, 'rgba(225,242,255,0.6)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, r * 0.86, r * 1.12, 0, 0, 7); ctx.fill(); }
      else { ctx.globalAlpha = a * 0.72; ctx.fillStyle = q.c; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.84, q.r, 0, 7); for (const [bx, by, br] of q.b) { ctx.moveTo(x + bx * s + br * s, y + by * s); ctx.arc(x + bx * s, y + by * s, br * s, 0, 7); } ctx.fill(); ctx.globalAlpha = a * 0.25; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(x - r * 0.3, y - r * 0.3, r * 0.34, r * 0.16, -0.6, 0, 7); ctx.fill(); } }
    ctx.restore();
  }
  function update() {   // once a frame
    for (const c of clods) { c.x += c.vx; c.y += c.vy; c.vy += 0.24; c.a += 0.2; c.l--; if (c.vy > 0 && c.y > groundY(c.x) + 2) c.l = Math.min(c.l, 5), c.vx = 0, c.vy = 0; } clods = clods.filter(c => c.l > 0);
    for (const q of dust) { q.x += q.vx; q.y += q.vy; q.vx *= 0.95; q.vy *= 0.97; q.r += q.g; q.l--; } dust = dust.filter(q => q.l > 0);
    moveBits(); for (const q of splats) { q.l--; q.y += q.v; } splats = splats.filter(q => q.l > 0);
    const h = heard && frame - heard[3] < 3 && (state === 'ride' || state === 'couchrun') ? heard : null, k = h && h[0]; Sound.ground(k ? NAME.get(k) : null, k ? h[1] : 0, k && h[2], rainy() ? 1.2 : 1);
  }

  // ---- drawing, inside the world ----
  function tracks() {
    if (!level) return; const vl = cam.x - 60, vr = cam.x + W / SC + 60; ctx.save(); ctx.lineCap = 'butt'; ctx.lineJoin = 'round'; ctx.lineWidth = 5;
    for (const q of R.values()) { let col = null, open = false, l = null; const end = () => { if (open) { ctx.setLineDash([]); ctx.lineWidth = 5; ctx.stroke(); ctx.setLineDash([2.5, 3.5]); ctx.lineWidth = 7; ctx.stroke(); open = false; } };
      for (const p of q.tr) { if (!p || p.x < vl || p.x > vr) { end(); l = null; continue; } if (p.m !== col) { end(); col = p.m; } if (!open) { ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo((l || p).x + p.lx, (l || p).y + p.ly + 1); open = true; } ctx.lineTo(p.x + p.lx, p.y + p.ly + 1); l = p; } end(); }
    ctx.restore();
  }
  function spray() { for (const q of dust) { ctx.globalAlpha = Math.min(1, (q.m - q.l) / 6) * (q.l / q.m) * 0.62; const R = q.r * 1.9; ctx.drawImage(ballOf(q.c), q.x + q.lx - R, q.y + q.ly - R, R * 2, R * 2); } ctx.globalAlpha = 1; for (const c of clods) { ctx.globalAlpha = Math.min(1, c.l / 8); ctx.fillStyle = c.c; ctx.save(); ctx.translate(c.x + c.lx, c.y + c.ly); ctx.rotate(c.a); ctx.fillRect(-c.r, -c.r * 0.7, c.r * 2, c.r * 1.4); ctx.restore(); } ctx.globalAlpha = 1; }
  // how far the light throws a shadow for each foot of height, and how dark it is
  const SUN = { golden: [-1.6, 0.46], sunset: [-1.5, 0.44], morning: [-1.25, 0.36], afterrain: [-1.4, 0.38], rain: [-0.4, 0.16], storm: [-0.4, 0.16], snownight: [-1.2, 0.34], moon: [-1.6, 0.6], snow: [-1.45, 0.42], city: [-1.1, 0.34], cliffs: [-1.0, 0.36], tropic: [-0.95, 0.36] };
  function shadow(v, bike, room) {
    if (!level) return; const [sx, dark] = SUN[window.SKYFX_THEME()] || SUN.tropic, wr = bike.wr || 18, O = v.O || { x: (v.R.x + v.F.x) / 2, y: (v.R.y + v.F.y) / 2 }, g0 = groundY(O.x), lift = g0 - O.y - wr, k = clamp(1 - Math.max(0, lift) / 150, 0, 1); if (!isFinite(g0) || k < 0.05) return;
    const ca = Math.cos(v.a), sa = Math.sin(v.a), W2 = (x, y) => [O.x + x * ca - y * sa, O.y + x * sa + y * ca], fall = Math.min(0.42, Math.max(7, room) / 88);
    const put = ([x, y], first) => { const gx0 = groundY(x), h = Math.max(0, (isFinite(gx0) ? gx0 : g0) - y), X = x + h * sx, gy = groundY(X), Y = (isFinite(gy) && Math.abs(gy - g0) < 130 ? gy : g0) + Math.min(h * fall, Math.max(7, room)); first ? ctx.moveTo(X, Y) : ctx.lineTo(X, Y); };
    const round = (cx, cy, r, n = 12) => { for (let i = 0; i <= n; i++) { const a = i / n * 6.2832; put([cx + Math.cos(a) * r, cy + Math.sin(a) * r], !i); } }, limb = (x1, y1, x2, y2, w) => { const a = Math.atan2(y2 - y1, x2 - x1), p = []; for (let i = 0; i <= 4; i++) { const b = a - 1.5708 + i * 0.7854; p.push(W2(x2 + Math.cos(b) * w, y2 + Math.sin(b) * w)); } for (let i = 0; i <= 4; i++) { const b = a + 1.5708 + i * 0.7854; p.push(W2(x1 + Math.cos(b) * w, y1 + Math.sin(b) * w)); } p.push(p[0]); p.forEach((q, i) => put(q, !i)); };
    ctx.save(); ctx.fillStyle = `rgba(8,4,20,${dark * k})`; ctx.beginPath(); round(v.R.x, v.R.y, wr); round(v.F.x, v.F.y, wr); const b = (v.body || 0) * 9; limb(-26, -26, 18, -32, 7); limb(-6, -12, 6, -14, 9); limb(-50, -36, -24, -30, 3); if (!v.crashed) { limb(-10, -42, 2 + b, -66, 9); limb(2 + b, -62, 17, -46, 3.5); limb(-8, -40, 6, -30, 4.5); limb(6, -30, 0, -14, 4); limb(6 + b, -80, 9 + b, -80, 11); } ctx.fill(); ctx.restore();
  }
  // mud on the bike, drawn in the bike's own space so it stays where it landed
  const SPOTS = []; { const on = [[-48, -36, -26, -30, 3], [-6, -29, 14, -30, 5], [-13, -22, 7, -11, 5], [-30, -8, -8, -13, 3], [30, -24, 48, -19, 2.4], [24, -28, 33, -6, 3], [-28, -20, -6, -26, 2.5]]; for (let i = 0; i < 46; i++) { const [a, b, c, d, w] = on[i % on.length], u = seeded(i + 3); SPOTS.push([a + (c - a) * u, b + (d - b) * u + (seeded(i + 60) - 0.5) * 2 * w, 0.7 + seeded(i + 90) * 2.1, seeded(i + 120) * 3]); } }
  const dirt = key => level ? R.get(key) : null;
  function paint(q) { if (!q || q.d < 0.02) return; const n = Math.ceil(q.d * SPOTS.length); ctx.save(); ctx.fillStyle = q.col; ctx.globalAlpha = 0.86; ctx.beginPath(); for (let i = 0; i < n; i++) { const [x, y, r, a] = SPOTS[i], k = r * (0.7 + q.d * 0.6); ctx.moveTo(x + Math.cos(a) * k * 1.3, y + Math.sin(a) * k * 1.3); ctx.ellipse(x, y, k * 1.3, k * 0.8, a, 0, 6.2832); } ctx.fill(); ctx.restore(); }
  function tyre(P, r, spin, q) { if (!q || q.d < 0.05) return; ctx.save(); ctx.translate(P.x, P.y); ctx.rotate(spin); ctx.strokeStyle = q.col; ctx.globalAlpha = Math.min(0.85, 0.2 + q.d); ctx.lineWidth = 2.6; for (let i = 0; i < 7; i++) { const a = i * 0.9 + seeded(i) * 0.4; ctx.beginPath(); ctx.arc(0, 0, r - 1.6, a, a + 0.2 + q.d * 0.55 * seeded(i + 20)); ctx.stroke(); } ctx.restore(); }
  return { get level() { return level; }, get name() { return NAMES[level]; }, step(d = 1) { level = (level + d + 3) % 3; Store.set('grit', level); if (level < 2) splats = []; }, sim, watch, wash, reset, update, tracks, smear, headlight, mirror, drawStacks, get stacks() { return stacks; }, spray, lens, shadow, dirt, paint, tyre, splat, surfAt, get counts() { return [clods.length, splats.length, [...R.values()].map(q => q.tr.length)]; } };
})();
