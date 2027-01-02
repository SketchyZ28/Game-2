// =========================================================
// PAINT.JS - real texture on the ground, and painted places behind it.
// Everything is made by the graphics card ONCE, the first time a track needs it. After that they are pictures, so riding costs almost nothing.
//   Paint.deck()    the top of the track: packed dirt with stones in it, sand ripples, wood grain, cracked road...
//   Paint.face()    the cut side of the ground: topsoil, layers, buried rocks
//   Paint.fringe()  grass growing over the edges
//   Paint.VIEWS     theme -> how to paint what is behind the track (js/paint-bali.js has the first one)
// Only drawing. The physics, times, ghosts and share codes know nothing about it. If the phone can't do it, the old look comes back.
// =========================================================
const Paint = (() => {
  // surface -> [texture, how strong, how big (world px across)]
  const KIND = { dirt: [0, 1, 300], path: [0, 0.9, 300], mud: [0, 1, 360], grave: [0, 0.9, 320], grass: [3, 0.9, 260], terrace: [3, 0.7, 260], sand: [2, 0.9, 340], rock: [1, 1, 320], cliff: [1, 0.9, 340], boulder: [1, 0.8, 200], moon: [6, 1, 380], snow: [6, 0.8, 380], ice: [7, 0.8, 420], road: [5, 1, 300], hwy: [5, 1, 300], street: [5, 1, 300], bridge: [4, 1, 220], wood: [4, 0.9, 200], log: [4, 1, 160], metal: [8, 1, 260], pipe: [8, 1, 220] };
  const NOISE = `
precision highp float; uniform float K;
float h(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float n(vec2 p, vec2 f){ p *= f; vec2 i = floor(p), q = fract(p); q = q*q*(3.0-2.0*q); return mix(mix(h(mod(i, f)), h(mod(i+vec2(1,0), f)), q.x), mix(h(mod(i+vec2(0,1), f)), h(mod(i+vec2(1,1), f)), q.x), q.y); }
float fbm(vec2 p, vec2 f){ float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * n(p, f); f *= 2.0; a *= 0.5; } return s; }
vec3 vor(vec2 p, vec2 f){ p *= f; vec2 i = floor(p), q = fract(p); float a = 9.0, b = 9.0, id = 0.0; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y), c = mod(i + g, f); float d = length(g + 0.15 + 0.7 * vec2(h(c), h(c + 71.0)) - q); if (d < a) { b = a; a = d; id = h(c + 19.0); } else if (d < b) b = d; } return vec3(a, b, id); }
`;
  // a height map for each kind of ground. It is lit from the top left afterwards
  const TILE = NOISE + `
float stones(vec2 p, vec2 f, float few, float big){ vec3 v = vor(p, f); return v.z > few ? sqrt(max(0.0, big - v.x * v.x)) : 0.0; }
float hgt(vec2 p){
  vec2 w = vec2(fbm(p, vec2(5.0)), fbm(p + 0.37, vec2(5.0))) * 0.09;
  if (K < 0.5) { float r = sin(6.2832 * (p.y * 4.0 + 0.5 * fbm(p, vec2(3.0, 2.0)))); return fbm(p, vec2(8.0, 9.0)) * 0.8 + n(p, vec2(110.0)) * 0.13 + r * 0.16 + stones(p + w * 0.3, vec2(15.0), 0.78, 0.1) * 1.1 + stones(p, vec2(34.0), 0.62, 0.1) * 0.55; }
  if (K < 1.5) { vec3 v = vor(p + w, vec2(5.0)); return fbm(p, vec2(6.0)) * 0.9 + n(p, vec2(80.0)) * 0.12 + smoothstep(0.0, 0.08, v.y - v.x) * 0.3 + v.z * 0.25; }
  if (K < 2.5) { float r = sin(6.2832 * (p.x * 13.0 + 2.2 * fbm(p, vec2(3.0, 4.0)))); return r * 0.2 + fbm(p, vec2(5.0)) * 0.4 + n(p, vec2(150.0)) * 0.2; }
  if (K < 3.5) { float a = n(p + vec2(0.0, 0.0), vec2(95.0, 26.0)), b = n(p + 0.31, vec2(70.0, 19.0)); return max(a, b * 0.95) * 0.9 + fbm(p, vec2(5.0)) * 0.6; }
  if (K < 4.5) { float pl = fract(p.x * 10.0), g = n(p + w * 0.25, vec2(70.0, 5.0)); return fbm(vec2(p.x + h(vec2(floor(p.x * 10.0), 3.0)), p.y), vec2(60.0, 4.0)) * 0.5 + g * 0.2 + smoothstep(0.0, 0.07, pl) * smoothstep(1.0, 0.93, pl) * 0.4; }
  if (K < 5.5) { vec3 v = vor(p + w * 1.3, vec2(3.0)); return n(p, vec2(120.0)) * 0.3 + n(p + 0.4, vec2(64.0)) * 0.18 + smoothstep(0.0, 0.022, v.y - v.x) * 0.24 + fbm(p, vec2(4.0)) * 0.3; }
  if (K < 6.5) { vec3 v = vor(p, vec2(6.0)); return fbm(p, vec2(6.0)) * 0.8 + n(p, vec2(100.0)) * 0.1 - sqrt(max(0.0, 0.1 - v.x * v.x)) * step(0.6, v.z) * 0.9; }
  if (K < 7.5) { vec3 v = vor(p + w, vec2(4.0)), u = vor(p + w * 1.6 + 0.3, vec2(9.0)); return smoothstep(0.0, 0.03, v.y - v.x) * 0.5 + smoothstep(0.0, 0.02, u.y - u.x) * 0.14 + fbm(p, vec2(3.0)) * 0.4; }
  if (K < 8.5) { float r = smoothstep(0.46, 0.62, fbm(p, vec2(4.0))); return n(p, vec2(5.0, 190.0)) * 0.1 + r * (fbm(p, vec2(26.0)) * 0.9 - 0.25) + fbm(p, vec2(3.0)) * 0.2; }
  float la = p.y * 7.0 + 0.55 * fbm(p, vec2(3.0, 2.0)), li = floor(la); return fbm(p, vec2(7.0, 9.0)) * 0.7 + h(vec2(mod(li, 7.0), 5.0)) * 0.34 + smoothstep(0.0, 0.1, fract(la)) * 0.16 + stones(p + w * 0.5, vec2(6.0), 0.84, 0.12) * 1.1 + stones(p, vec2(21.0), 0.78, 0.1) * 0.7 + n(p, vec2(120.0)) * 0.1;
}
void main(){ vec2 p = gl_FragCoord.xy / 512.0; p.y = 1.0 - p.y; float e = 1.0 / 512.0, a = hgt(p), l = (hgt(p + vec2(e * 1.5, 0.0)) - a) + (hgt(p + vec2(0.0, e * 1.5)) - a); float lit = clamp(l * (K > 8.5 ? 3.4 : K > 1.5 && K < 2.5 ? 2.6 : 3.6), -1.0, 1.0), big = (fbm(p, vec2(3.0)) - 0.48) * 0.9; float v = lit * 0.62 + big * 0.5; vec3 c = v > 0.0 ? vec3(1.0, 0.94, 0.82) : vec3(0.07, 0.03, 0.03); float al = min(0.62, abs(v) * (v > 0.0 ? 0.7 : 1.15));
  if (K > 7.5 && K < 8.5) { float r = smoothstep(0.44, 0.58, fbm(p, vec2(4.0))); c = mix(c, mix(vec3(0.44, 0.17, 0.06), vec3(0.74, 0.36, 0.13), fbm(p, vec2(22.0))) * (0.8 + lit * 0.5), r); al = mix(al, 0.88, r); }   // rust
  if (K < 0.5) { vec3 s = vor(p + vec2(fbm(p, vec2(5.0)), fbm(p + 0.37, vec2(5.0))) * 0.027, vec2(15.0)); if (s.z > 0.78 && s.x < 0.3) { c = mix(c, vec3(0.72, 0.66, 0.6) * (0.75 + lit * 0.6), 0.6); al = max(al, 0.55); } }
  if (K > 8.5) { vec3 s = vor(p + vec2(fbm(p, vec2(5.0)), fbm(p + 0.37, vec2(5.0))) * 0.045, vec2(6.0)); if (s.z > 0.84 && s.x < 0.33) { c = mix(c, mix(vec3(0.52, 0.46, 0.42), vec3(0.74, 0.66, 0.56), h(vec2(s.z, 2.0))) * (0.7 + lit * 0.7), 0.75); al = max(al, 0.72 * smoothstep(0.34, 0.3, s.x)); } }
  gl_FragColor = vec4(c * al, al); }`;
  const VS = 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }';
  let ok = true, want = Store.get('paint', 1), gl = null, cv0 = null; const tiles = {}, pats = {}, views = {}, VIEWS = {};
  function card() {   // one hidden canvas on the graphics card, for making the pictures
    if (gl && !gl.isContextLost()) return gl; cv0 = document.createElement('canvas'); gl = cv0.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true }); if (!gl) { ok = false; return null; }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); return gl;
  }
  function prog(fs) { const g = card(); if (!g) return null; const mk = (t, s) => { const q = g.createShader(t); g.shaderSource(q, s); g.compileShader(q); if (!g.getShaderParameter(q, g.COMPILE_STATUS)) { console.warn(g.getShaderInfoLog(q)); return null; } return q; }, a = mk(g.VERTEX_SHADER, VS), b = mk(g.FRAGMENT_SHADER, fs); if (!a || !b) return null; const P = g.createProgram(); g.attachShader(P, a); g.attachShader(P, b); g.bindAttribLocation(P, 0, 'p'); g.linkProgram(P); if (!g.getProgramParameter(P, g.LINK_STATUS)) return null; g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); return P; }
  let tileP = null, tileGl = null;
  function tile(k) {
    if (tiles[k]) return tiles[k]; if (!ok) return null; const g = card(); if (!g) return null; if (tileGl !== g) { tileP = prog(TILE); tileGl = g; } if (!tileP) { ok = false; return null; }
    cv0.width = cv0.height = 512; g.viewport(0, 0, 512, 512); g.useProgram(tileP); g.uniform1f(g.getUniformLocation(tileP, 'K'), k); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); const c = document.createElement('canvas'); c.width = c.height = 512; c.getContext('2d').drawImage(cv0, 0, 0); return tiles[k] = c;
  }
  const pat = (k, m) => { const t = tile(k); if (!t) return null; const p = pats[k] || (pats[k] = ctx.createPattern(t, 'repeat')); p.setTransform(m); return p; };
  const on = () => ok && !!want;
  // ---- the top of the track ----
  function deck(vl, vr, d, k) {
    if (!on() || !d) return; const Q = track.pts, f = 0.62; let i = 0; while (i < Q.length - 2 && Q[i + 1][0] < vl) i++;
    while (i < Q.length - 1 && Q[i][0] <= vr) {
      const ty = track.surf[i], q = KIND[ty]; if (!q || ty === 'cliff') { i++; continue; } let j = i; while (j < Q.length - 1 && track.surf[j] === ty && Q[j][0] <= vr) j++;
      const s = q[2] / 512, P = pat(q[0], new DOMMatrix([s, 0, k / d * s * f, s * f, 0, 0])); if (!P) return; ctx.beginPath(); for (let a = i; a <= j; a++) ctx.lineTo(Q[a][0], Q[a][1]); for (let a = j; a >= i; a--) ctx.lineTo(Q[a][0] + k, Q[a][1] + d); ctx.closePath(); ctx.globalAlpha = q[1]; ctx.fillStyle = P; ctx.fill();
      if (ty !== 'bridge' && ty !== 'ice') {   // two worn lines where everybody rides, and soft dark edges
        ctx.globalAlpha = ty === 'snow' || ty === 'sand' ? 0.45 : 1; for (const [u, w, c] of [[0.3, 0.13, 'rgba(0,0,0,0.07)'], [0.64, 0.15, 'rgba(0,0,0,0.09)'], [0.02, 0.06, 'rgba(0,0,0,0.13)'], [0.95, 0.07, 'rgba(0,0,0,0.1)']]) { ctx.strokeStyle = c; ctx.lineWidth = d * w; ctx.lineJoin = 'round'; ctx.lineCap = 'butt'; ctx.beginPath(); for (let a = i; a <= j; a++) ctx.lineTo(Q[a][0] + k * u, Q[a][1] + d * u); ctx.stroke(); } }
      ctx.globalAlpha = 1; i = Math.max(j, i + 1);
    }
  }
  // ---- the cut side. Called with the ground's outline as the clip ----
  const SOIL = { tropic: 'rgba(46,22,8,0.5)', cliffs: 'rgba(50,34,20,0.4)', sunset: 'rgba(50,16,30,0.4)', snow: 'rgba(236,246,255,0.85)', moon: 'rgba(200,200,214,0.28)', city: 'rgba(24,24,28,0.5)' };
  function face(vl, vr) {
    if (!on()) return false; const s = 420 / 512, P = pat(9, new DOMMatrix([s, 0, 0, s, 0, 0])); if (!P) return false; const Q = track.pts, top = cam.y - 60, H9 = H / SC + 240; ctx.fillStyle = P; ctx.fillRect(vl, top, vr - vl, H9);
    const id = Object.keys(SOIL).find(t => THEMES[t] === theme), line = w => { ctx.lineWidth = w; ctx.stroke(); }; ctx.lineJoin = 'round'; ctx.beginPath(); let st = false; for (const [x, y] of Q) { if (x < vl - 60 || x > vr + 60) continue; st ? ctx.lineTo(x, y) : ctx.moveTo(x, y); st = true; } ctx.strokeStyle = SOIL[id] || SOIL.tropic; line(44); ctx.strokeStyle = 'rgba(0,0,0,0.12)'; line(70); line(104); return true;
  }
  // ---- grass over the edges: one strip of blades, cut up and laid along the ground ----
  const GREEN = { tropic: [['#1f4d18', '#3f8a2a', '#7cc142', '#c8ec7a'], 1, ['#ff4f7a', '#ffd23a', '#ffffff', '#ff8a2a']], cliffs: [['#2a5a22', '#5a9a34', '#9acb52', '#e0f08a'], 0.9, ['#ffffff', '#ffd23a']], sunset: [['#4a2a14', '#8a5a24', '#c8923a', '#ffd98a'], 0.8, ['#ffb04a']] };
  const SHAG = { dirt: 1, grass: 1.35, terrace: 1.2, path: 0.9, rock: 0.4, sand: 0.35, bridge: 0, road: 0.3 };
  function strip(id) {
    if (views['f' + id]) return views['f' + id]; const [C, , F] = GREEN[id], c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 1024; c.height = 96; g.lineCap = 'round'; for (let r = 0; r < 4; r++) for (let i = 0; i < 190; i++) { const q = i + r * 300, x = seeded(q) * 1024, h = (20 + seeded(q + 7) * 40) * (1 - r * 0.13) * (0.6 + 0.7 * Math.abs(Math.sin(x * 0.0123 * 2) )), b = (seeded(q + 11) - 0.5) * 30; for (const X of [x, x - 1024, x + 1024]) { if (X < -40 || X > 1064) continue; g.strokeStyle = C[r === 3 ? 3 : Math.min(2, r)]; g.lineWidth = r === 3 ? 1.6 : 3.4 - r * 0.5; g.beginPath(); g.moveTo(X, 86); g.quadraticCurveTo(X + b * 0.3, 86 - h * 0.6, X + b, 86 - h); g.stroke(); } }
    for (let i = 0; i < 15; i++) { const x = 30 + seeded(i + 900) * 964, y = 32 + seeded(i + 930) * 26; g.strokeStyle = C[1]; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 86); g.lineTo(x, y); g.stroke(); for (let k = 0; k < 5; k++) { g.fillStyle = F[i % F.length]; g.beginPath(); g.arc(x + Math.cos(k * 1.257) * 4, y + Math.sin(k * 1.257) * 4, 3.4, 0, 7); g.fill(); } g.fillStyle = '#ffe98a'; g.beginPath(); g.arc(x, y, 2.4, 0, 7); g.fill(); } return views['f' + id] = c;
  }
  function fringe(vl, vr, t) {
    if (!on()) return; const id = Object.keys(GREEN).find(k => THEMES[k] === theme); if (!id) return; const c = strip(id), z = GREEN[id][1], Q = track.pts;
    for (let i = 0; i < Q.length - 1; i++) { const [x1, y1] = Q[i], [x2, y2] = Q[i + 1]; if (x2 < vl || x1 > vr) continue; const k = SHAG[track.surf[i]], w = x2 - x1; if (!k || w < 3) continue; const hh = 27 * k * z, u = ((x1 * 2) % 1024 + 1024) % 1024, sw = Math.min(w * 2, 1024 - u); ctx.save(); ctx.transform(1, (y2 - y1) / w, Math.sin(t * 0.03 + x1 * 0.01) * 0.1, 1, x1, y1); ctx.drawImage(c, u, 0, sw, 96, 0, -hh * 0.86, sw / 2 + 0.6, hh); if (sw < w * 2 - 1) ctx.drawImage(c, 0, 0, w * 2 - sw, 96, sw / 2, -hh * 0.86, w - sw / 2 + 0.6, hh); ctx.restore(); }
  }
  // ---- a waterfall: mossy rock on both sides, long threads of water, and spray at the bottom ----
  let fallTile = null;
  function water9() {   // one tall picture of falling water. It scrolls at three speeds
    if (fallTile) return fallTile; const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 256; c.height = 512; g.lineCap = 'round'; for (let i = 0; i < 260; i++) { const x = seeded(i) * 256, y = seeded(i + 300) * 512, l = 40 + seeded(i + 600) * 190, a = 0.05 + seeded(i + 900) * 0.2; for (const Y of [y, y - 512]) { const q = g.createLinearGradient(0, Y, 0, Y + l); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(0.7, `rgba(255,255,255,${a * 1.6})`); q.addColorStop(1, 'rgba(255,255,255,0)'); g.strokeStyle = q; g.lineWidth = 1.5 + seeded(i + 1200) * 5; g.beginPath(); g.moveTo(x, Y); g.lineTo(x + 3, Y + l); g.stroke(); } } return fallTile = c;
  }
  function falls(gp, t) {
    if (!on() || gp.road) return false; const x1 = gp.x1, x2 = gp.x2, top = gp.top - 140, bot = gp.water, a = x1 + 20, b = x2 - 20, w = b - a; ctx.save(); ctx.lineJoin = ctx.lineCap = 'round';
    const rock = (P, c) => { ctx.beginPath(); P.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); const p = pat(1, new DOMMatrix([0.5, 0, 0, 0.5, x1, top])); if (p) { ctx.fillStyle = p; ctx.fill(); } ctx.strokeStyle = 'rgba(14,24,20,.85)'; ctx.lineWidth = 3; ctx.stroke(); };
    rock([[x1 - 6, bot], [x1 - 6, top + 60], [x1 + 14, top + 16], [x2 - 14, top + 12], [x2 + 6, top + 62], [x2 + 6, bot]], '#2c4440');
    const g = ctx.createLinearGradient(0, top, 0, bot); g.addColorStop(0, '#d8f6ff'); g.addColorStop(0.12, '#86d4f4'); g.addColorStop(0.6, '#4aa8dc'); g.addColorStop(1, '#b8ecff'); ctx.save(); ctx.beginPath(); ctx.moveTo(a + 8, top + 10); ctx.quadraticCurveTo((a + b) / 2, top - 2, b - 8, top + 10); ctx.lineTo(b + 4, bot); ctx.lineTo(a - 4, bot); ctx.closePath(); ctx.clip(); ctx.fillStyle = g; ctx.fillRect(a - 10, top - 10, w + 20, bot - top + 20); const T = water9(); for (const [sp, k, al] of [[3.4, 0.9, 0.8], [5.2, 0.62, 1], [7.4, 1.4, 0.7]]) { ctx.globalAlpha = al; const hh = 512 * k, ww = 256 * k; for (let y = top - hh + (t * sp) % hh; y < bot; y += hh) for (let x = a - 8 - (sp * 13) % 60; x < b + 8; x += ww) ctx.drawImage(T, x, y, ww, hh); } ctx.globalAlpha = 1; for (const [x, s] of [[a - 4, 1], [b + 4, -1]]) { const z = ctx.createLinearGradient(x, 0, x + s * 24, 0); z.addColorStop(0, 'rgba(10,50,80,.5)'); z.addColorStop(1, 'rgba(10,50,80,0)'); ctx.fillStyle = z; ctx.fillRect(Math.min(x, x + s * 24), top, 24, bot - top); } ctx.restore();
    rock([[x1 - 40, bot], [x1 - 44, gp.top + 20], [x1 - 30, top + 34], [x1 - 6, top + 6], [x1 + 18, top + 2], [x1 + 27, top + 24], [x1 + 17, top + 90], [x1 + 25, gp.top + 60], [x1 + 12, bot]], '#5a6a62'); rock([[x2 + 40, bot], [x2 + 46, gp.land + 10], [x2 + 32, top + 40], [x2 + 8, top + 4], [x2 - 18, top], [x2 - 27, top + 26], [x2 - 16, top + 100], [x2 - 24, gp.top + 70], [x2 - 12, bot]], '#66766a');
    for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, x = s < 0 ? x1 - 34 + seeded(i) * 54 : x2 - 18 + seeded(i) * 54, y = top + 2 + (i % 3) * 7, l = 24 + seeded(i + 5) * 62, q = Math.sin(t * 0.025 + i) * 4; ctx.strokeStyle = ['#3f8a3a', '#5fae4a', '#2a6a34'][i % 3]; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 4, y + l * 0.5, x + q, y + l); ctx.stroke(); } for (let i = 0; i < 15; i++) { const x = x1 - 38 + i * (x2 - x1 + 76) / 14; if (x > a + 6 && x < b - 6) continue; ctx.fillStyle = i % 2 ? '#5fae4a' : '#3f8a3a'; ctx.beginPath(); ctx.ellipse(x, top + 9 + (i % 2) * 5, 15, 9, 0, 0, 7); ctx.fill(); }
    const p = ctx.createLinearGradient(0, bot - 34, 0, bot + 30); p.addColorStop(0, '#8ae0f4'); p.addColorStop(1, '#1f6a9a'); ctx.fillStyle = p; ctx.fillRect(x1, bot - 30, x2 - x1, 60); ctx.globalAlpha = 0.16; ['#ff1744', '#ffd740', '#76ff03', '#00e5ff', '#d500f9'].forEach((c, i) => { ctx.strokeStyle = c; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc((x1 + x2) / 2, bot + 30, (x2 - x1) * 0.5 + i * 6, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke(); }); ctx.globalAlpha = 1;
    for (let i = 0; i < 16; i++) { const u = (t * 0.011 + i * 0.37) % 1, x = a + ((i * 0.618) % 1) * w + Math.sin(i + t * 0.02) * 8, R = 15 + u * 34, z = ctx.createRadialGradient(x, bot - 20 - u * 52, 0, x, bot - 20 - u * 52, R); z.addColorStop(0, `rgba(255,255,255,${0.5 * (1 - u)})`); z.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = z; ctx.fillRect(x - R, bot - 20 - u * 52 - R, R * 2, R * 2); } ctx.restore(); return true;
  }
  // ---- a carved wooden signpost for the jungle ----
  function sign(x, y, a, b) {
    if (!on() || ![THEMES.tropic, THEMES.cliffs].includes(theme)) return false; ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round'; const K = '#2a160c', T = Math.max(a.length * 11.5, b.length * 7.6) + 34, w = Math.max(130, T), P = pat(4, new DOMMatrix([0, 0.5, -0.7, 0, 0, -130])), box = (X, Y, ww, hh, c) => { ctx.fillStyle = c; ctx.strokeStyle = K; ctx.lineWidth = 3.4; rr(X, Y, ww, hh, 5); ctx.fill(); if (P) { ctx.fillStyle = P; ctx.fill(); } ctx.stroke(); }; ctx.scale(1.18, 1.18); for (const X of [-w * 0.34, w * 0.34]) box(X - 6, -172, 12, 200, '#8a5a34'); ctx.translate(0, -52); ctx.save(); ctx.rotate(-0.012); box(-w / 2, -150, w, 34, '#c08a52'); ctx.restore(); ctx.save(); ctx.rotate(0.014); box(-w * 0.44, -113, w * 0.88, 24, '#a87442'); ctx.restore(); ctx.textAlign = 'center'; ctx.font = 'bold 19px monospace'; ctx.fillStyle = 'rgba(255,236,190,.55)'; ctx.fillText(a, 0, -125.5); ctx.fillStyle = K; ctx.fillText(a, 0, -127); ctx.font = 'bold 12.5px monospace'; ctx.fillStyle = '#fff3d0'; ctx.fillText(b, 0, -96.5); ctx.fillStyle = '#5fae4a'; for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.ellipse(-w / 2 + 4 + i * 8, -150 + Math.sin(i * 2) * 3, 7, 3.6, i, 0, 7); ctx.fill(); } for (const [X, c] of [[-w / 2 + 12, '#ff4f7a'], [-w / 2 + 34, '#ffffff']]) for (let i = 0; i < 5; i++) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(X + Math.cos(i * 1.257) * 4, -152 + Math.sin(i * 1.257) * 4, 3.4, 0, 7); ctx.fill(); } ctx.restore(); return true;
  }
  // ---- what you see down under a bridge: wet rock, hanging vines, a stream with light on it ----
  function ravine(b, y0, t) {
    if (!on()) return; const x1 = b.x1 + 10, x2 = b.x2 - 10, w = x2 - x1, bot = y0 + 430, g = ctx.createLinearGradient(0, y0, 0, bot); g.addColorStop(0, '#16241e'); g.addColorStop(0.55, '#2a4a44'); g.addColorStop(1, '#1a3a44'); ctx.save(); ctx.beginPath(); ctx.moveTo(x1, y0 - 20); ctx.lineTo(x2, y0 - 20); ctx.lineTo(x2 - 24, bot); ctx.lineTo(x1 + 24, bot); ctx.clip(); ctx.fillStyle = g; ctx.fillRect(x1, y0 - 20, w, 460); const P = pat(1, new DOMMatrix([0.7, 0, 0, 0.9, x1, y0])); if (P) { ctx.globalAlpha = 0.8; ctx.fillStyle = P; ctx.fillRect(x1, y0 - 20, w, 460); ctx.globalAlpha = 1; }
    const s = ctx.createRadialGradient(x1 + w * 0.5, y0 + 90, 10, x1 + w * 0.5, y0 + 150, w * 0.5); s.addColorStop(0, 'rgba(190,240,220,.3)'); s.addColorStop(1, 'rgba(190,240,220,0)'); ctx.fillStyle = s; ctx.fillRect(x1, y0 - 20, w, 460); ctx.lineCap = 'round'; for (let i = 0; i < w / 26; i++) { const x = x1 + 8 + i * 26 + seeded(i + b.x1) * 12, l = 26 + seeded(i * 3 + b.x1) * 74, q = Math.sin(t * 0.02 + i) * 4; ctx.strokeStyle = i % 2 ? '#3f8a3a' : '#2a6a34'; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(x, y0 - 6); ctx.quadraticCurveTo(x + 3, y0 + l * 0.5, x + q, y0 + l); ctx.stroke(); ctx.fillStyle = '#5fae4a'; for (let k = 1; k < 5; k++) { ctx.beginPath(); ctx.ellipse(x + q * k / 5 + (k % 2 ? 5 : -5), y0 + l * k / 5, 5.4, 2.8, k % 2 ? 0.6 : -0.6, 0, 7); ctx.fill(); } } ctx.restore();
  }
  // ---- painted places ----
  function view(id) {
    if (views[id]) return views[id]; const V = VIEWS[id]; if (!V || !ok) return null; const g = card(); if (!g) return null; const P = prog(NOISE.replace('uniform float K;', 'uniform vec2 R; uniform float B;') + V.scene); if (!P) return null; const w = V.w || 2560, h = V.h || 640, n = 8, out = document.createElement('canvas'), o = out.getContext('2d'); out.width = w; out.height = h; cv0.width = w / n; cv0.height = h; g.viewport(0, 0, w / n, h); g.useProgram(P); g.uniform2f(g.getUniformLocation(P, 'R'), w, h); const B = g.getUniformLocation(P, 'B'); for (let i = 0; i < n; i++) { g.uniform1f(B, i * w / n); g.clear(g.COLOR_BUFFER_BIT); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); o.drawImage(cv0, i * w / n, 0); }   // in slices, so a slow phone never gets one huge job
    const M = { far: out }; if (V.near) V.near(M); for (const k of Object.keys(views)) if (k[0] !== 'f' && k !== id) { for (const q of Object.values(views[k])) if (q && q.getContext) q.width = q.height = 1; delete views[k]; } return views[id] = M;   // one place in memory at a time
  }
  const slide = (c, y, h, sp, off = 0) => { const w = Math.round(c.width * h / c.height); let x = -Math.round(((cam.x * sp * SC + off) % w + w) % w); for (; x < W; x += w) ctx.drawImage(c, x, y, w + 0.5, h); };
  return { KIND, VIEWS, deck, face, fringe, ravine, falls, sign, tile, pat, view, slide, get on() { return on(); }, get ok() { return ok; }, toggle() { want = want ? 0 : 1; Store.set('paint', want); } };
})();
