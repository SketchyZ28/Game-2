// FOUR SONGS FROM ULTIMATE RANDOM SMASHERS (copied from Game-4 js/songs.js; First Draft Energy is No Gravity's boss version, the other boss versions stayed there).
// Which track plays which one is in Sound.music, js/audio.js.
// Tunes are written in steps of the scale, so a boss can play its land's tune in a darker scale without a second copy.
//   5.4 = fifth note of the scale for four 16ths, 1' = an octave up, 7, = an octave down, - = rest. One | per bar, eight bars a part.
// ch: the chord under each bar, by scale step ('5+' = the bright, pushy kind). steps: 16 a bar, or 12 for waltzes and shanties.
// say: the cheeky line in the music room. sass: bars where the wah horn talks back.
const SCALES = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], mixo: [0, 2, 4, 5, 7, 9, 10], evil: [0, 1, 3, 5, 7, 8, 10] };
const TUNES = [
  { id: 'robots', name: 'Have You Tried Turning It Off', say: 'Beep. Boop. Attitude.', key: 57, scale: 'minor', bpm: 126, lead: 'bleep', alt: 'saw', comp: 'arp', drums: 'club', spice: 'bots', sass: [5], bbpm: 150, blead: 'bleep',
    a: ['1 1 3 7 1 1 6 7', "1.1 -.1 1.2 3.2 1.2 5.2 1.2 4.2 3.2|1.1 -.1 1.2 3.2 5.2 1'.4 5.4|3.2 5.2 7.4 5.2 7.2 3'.4|2'.2 7.2 4.4 7.8|1.1 -.1 1.2 3.2 1.2 5.2 1.2 4.2 3.2|1.2 3.2 5.2 1'.2 3'.8|3'.2 1'.2 6.4 1'.4 3'.4|2'.6 1'.2 7.8"],
    b: ['6 7 3 1 6 7 1 1', "3'.4 3'.2 2'.2 1'.4 6.4|2'.4 2'.2 1'.2 7.4 4.4|5.2 7.2 3'.4 7.8|1'.8 5.8|3'.4 3'.2 2'.2 1'.4 3'.4|4'.4 3'.2 2'.2 7.8|1'.2 5.2 1'.2 3'.2 5'.4 3'.4|1'.12 -.4"] },
  { id: 'edge', name: 'No Gravity, No Manners', say: 'In space, nobody can hear you showing off.', boss: 'First Draft Energy', bsay: 'He is unfinished, he is upset, and he has a point.', key: 60, scale: 'minor', bpm: 122, lead: 'spook', alt: 'saw', comp: 'arp', drums: 'drive', sass: [], bbpm: 146, blead: 'saw',
    a: ['1 6 3 7 1 6 4 5+', "5.6 3.2 5.4 1'.4|1'.6 6.2 3'.8|7.4 5.4 3'.8|2'.12 -.4|5.6 3.2 5.4 1'.4|3'.6 2'.2 1'.4 6.4|4.4 6.4 1'.8|7.8 2'.8"],
    b: ['6 7 1 3 6 7 1 1', "3'.4 3'.2 4'.2 3'.4 1'.4|2'.4 2'.2 3'.2 2'.4 7.4|1'.4 3'.4 5'.8|5'.4 3'.4 7.8|3'.4 3'.2 4'.2 3'.4 6'.4|4'.6 3'.2 2'.8|5'.4 3'.4 1'.8|1'.12 -.4"] },
  { id: 'cook', name: 'Too Many Cooks', say: 'Order up. Eyebrows down.', key: 58, scale: 'mixo', bpm: 126, swing: 0.16, lead: 'marimba', alt: 'wah', comp: 'oom', drums: 'swing', spice: 'pots', sass: [1, 3, 7], bbpm: 154, blead: 'horns',
    a: ['1 1 4 1 2 5 1 5', "5.2 6.2 1'.2 5.2 -.2 3.2 5.4|5.2 3.2 2.2 1.2 3.8|6.2 1'.2 4.2 6.2 -.2 1'.2 6.4|5.2 3.2 5.2 1'.10|4.2 4.2 6.2 4.2 2.4 4.4|2.2 4.2 5.2 7.2 2'.8|1'.4 5.2 3.2 5.4 3.4|2.8 -.8"],
    b: ['4 4 1 6 2 5 1 5', "4.2 6.2 1'.2 4'.2 3'.2 1'.2 6.4|1'.2 1'.2 6.2 4.2 6.8|3.2 5.2 1'.2 3'.2 2'.2 1'.2 5.4|1'.2 1'.2 6.2 3.2 6.8|4.2 6.2 2'.2 4'.2 2'.4 6.4|7.2 2'.2 5'.4 4'.2 2'.2 7.4|1'.4 3'.2 5'.2 1'.8|2'.4 7.4 5.8"] }
];
// ---- drums: one letter per 16th. k kick, s snare, h hat, x extra (shaker, tom, block). x plays even when nobody is fighting ----
const BEATS = {
  soft: { k: 'k.......k.......', s: '........s.......', h: '..h...h...h...h.', x: 'x...x...x...x...' }, skip: { k: 'k.....k.k.......', s: '....s.......s..s', h: 'h.h.h.h.h.h.h.h.', x: 'x..xx...x..xx...' },
  tribal: { k: 'k..k..k.k..k....', s: '....s.......s...', h: '..h...h...h...h.', x: 't..t..T.t..tT.T.' }, rock: { k: 'k..k....k.kk....', s: '....s.......s...', h: 'h.h.h.h.h.h.h.h.', x: 't.......t.....T.' },
  pop: { k: 'k...k...k...k...', s: '....s.......s..s', h: '..h...h...h...h.', x: 'x.xxx.xxx.xxx.xx' }, club: { k: 'k...k...k...k...', s: '....s.......s...', h: '..H...H...H...H.', x: 'x..x..x...x..x..' },
  march: { k: 'k.......k.......', s: '....s.ss....ssss', h: 'h...h...h...h...', x: 't...x...t...x...' }, hush: { k: 'k...............', s: '........s.......', h: '....h.......h...', x: 'x.......x.......' },
  drive: { k: 'k...k...k...k...', s: '....s.......s...', h: 'h.hhh.hhh.hhh.hh', x: '..x...x...x...x.' }, swing: { k: 'k.....k.k..k....', s: '....s..s....s...', h: 'h...h.hhh...h.hh', x: 'b.....b...b.....' },
  waltz: { k: 'k...........', s: '....s...s...', h: '....h...h...', x: 'x...x...x...' }, shanty: { k: 'k.....k.....', s: '......s...s.', h: 'h...h.h...h.', x: 't...x.T...x.' },
  boss: { k: 'k.k...k.k.k...kk', s: '....s.......s..s', h: 'h.h.h.h.h.h.h.H.', x: 't.....T.........' }, boss12: { k: 'k.k...k.k...', s: '......s.....', h: 'h.h.h.h.h.h.', x: 't...t...T.T.' }
};

window.Soundtrack = (() => {
  const { SONGS } = window.MusicSongs;
  const deg = (sc, d) => { const q = d - 1, o = Math.floor(q / 7); return sc[q - o * 7] + o * 12; };
  const parse = (str, steps, id) => str.split('|').map((b, i) => { let s = 0; const out = []; for (const e of b.trim().split(/\s+/)) { const m = /^(-|\d)([',]?)\.(\d+)$/.exec(e); if (!m) throw new Error(id + ' bar ' + i + ': ' + e); if (m[1] !== '-') out.push([s, +m[1] + (m[2] === "'" ? 7 : m[2] ? -7 : 0), +m[3]]); s += +m[3]; } if (s !== steps) throw new Error(id + ' bar ' + i + ' is ' + s + ' long'); return out; });
  // a bar's chord: bass note, and three upper notes near the middle of the keyboard
  function chordOf(T, sc, sym) {
    const d = +sym[0], hot = sym[1] === '+', n = [0, 2, 4].map(k => T.key % 12 + deg(sc, d + k)); if (hot) n[1] = n[0] + 4;
    const fold = (m, lo) => { while (m >= lo + 12) m -= 12; while (m < lo) m += 12; return m; }; const root = fold(n[0], 33);
    return { root, five: ((n[2] - n[0]) % 12 + 12) % 12, up: n.map(m => fold(m, 57)).sort((a, b) => a - b), hot, lead: hot ? fold(n[1], 0) : -1, flat: hot ? fold(n[0] + 3, 0) : -1 };
  }
  // ---- the extra band members ----
  const BAND = {
    simple(E, t, f, dur, v, waves, o = {}) {   // a few plain waves through one volume curve
      const g = E.ctx.createGain(), end = E.env(g, t, v, o.atk || 0.005, o.hold ?? dur * 0.8, o.rel || 0.12); let into = g;
      if (o.cut) { const lp = E.filt('lowpass', o.cut, o.q || 0.8); lp.connect(g); into = lp; if (o.wah) { lp.frequency.setValueAtTime(o.cut * 0.35, t); lp.frequency.linearRampToValueAtTime(o.cut * 1.6, t + dur * 0.35); lp.frequency.linearRampToValueAtTime(o.cut * 0.3, t + dur); } }
      const vib = o.vib && dur > 0.18 ? E.osc('sine', o.rate || 5.4, t, end) : null, vg = vib && E.ctx.createGain(); if (vib) { vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(o.vib, t + Math.min(0.35, dur * 0.7)); vib.connect(vg); }
      for (const [type, mult, amp, dt] of waves) { const s = E.osc(type, f * mult, t, end, dt); if (o.from) { s.frequency.setValueAtTime(f * mult * o.from, t); s.frequency.exponentialRampToValueAtTime(f * mult, t + (o.slide || 0.07)); } if (o.fall) { s.frequency.setValueAtTime(f * mult, t + dur * 0.55); s.frequency.exponentialRampToValueAtTime(f * mult * o.fall, t + dur); } if (vg) vg.connect(s.detune); if (amp === 1) s.connect(into); else { const a = E.ctx.createGain(); a.gain.value = amp; s.connect(a); a.connect(into); } }
      E.route(g, { pan: o.pan || 0, rev: o.rev ?? 0.3, dly: o.dly || 0 });
    },
    flute: (E, t, m, d, v) => BAND.simple(E, t, E.mtof(m), d, 0.1 * v, [['triangle', 1, 1], ['sine', 2, 0.22]], { atk: 0.03, vib: 16, rel: 0.16, rev: 0.45, dly: 0.2 }),
    whistle: (E, t, m, d, v) => BAND.simple(E, t, E.mtof(m), d, 0.085 * v, [['sine', 1, 1], ['triangle', 1, 0.35]], { atk: 0.015, vib: 22, from: 0.94, rel: 0.1, rev: 0.35, dly: 0.2 }),
    pizz: (E, t, m, d, v) => BAND.simple(E, t, E.mtof(m), 0.05, 0.12 * v, [['triangle', 1, 1], ['sawtooth', 1, 0.25]], { hold: 0.01, rel: 0.22, cut: 2200, rev: 0.3 }),
    marimba: (E, t, m, d, v) => BAND.simple(E, t, E.mtof(m), 0.05, 0.13 * v, [['sine', 1, 1], ['sine', 3.93, 0.28]], { hold: 0.01, rel: 0.3, atk: 0.002, rev: 0.3, pan: -0.12 }),
    toy: (E, t, m, d, v) => BAND.simple(E, t, E.mtof(m), d, 0.05 * v, [['square', 1, 0.7], ['triangle', 2, 0.6]], { cut: 3200, vib: 12, rel: 0.1, rev: 0.22, dly: 0.25 }),
    bleep: (E, t, m, d, v) => BAND.simple(E, t, E.mtof(m), Math.min(d, 0.2), 0.05 * v, [['square', 1, 1], ['square', 2, 0.25, 6]], { cut: 2600, q: 5, rel: 0.09, rev: 0.15, dly: 0.35 }),
    harpsi: (E, t, m, d, v) => BAND.simple(E, t, E.mtof(m), 0.05, 0.055 * v, [['sawtooth', 1, 1], ['square', 2, 0.35]], { hold: 0.01, rel: 0.42, atk: 0.002, cut: 4200, rev: 0.3, pan: 0.1 }),
    squeeze: (E, t, m, d, v) => BAND.simple(E, t, E.mtof(m), d, 0.034 * v, [['sawtooth', 1, 1, -9], ['square', 1, 0.7, 9], ['sawtooth', 2, 0.3]], { atk: 0.03, cut: 2300, rel: 0.09, rev: 0.28, vib: 8 }),
    spook: (E, t, m, d, v) => BAND.simple(E, t, E.mtof(m), d, 0.085 * v, [['sine', 1, 1], ['triangle', 1, 0.4]], { atk: 0.05, vib: 34, rate: 6.1, from: 0.88, slide: 0.13, rel: 0.2, rev: 0.55, dly: 0.3 }),
    wah: (E, t, m, d, v) => BAND.simple(E, t, E.mtof(m), d, 0.085 * v, [['sawtooth', 1, 1], ['square', 1, 0.4, 5]], { atk: 0.02, cut: 1500, q: 4, wah: 1, rel: 0.08, rev: 0.25, pan: 0.25 }),
    droop: (E, t, m, d, v) => BAND.simple(E, t, E.mtof(m), d, 0.085 * v, [['sawtooth', 1, 1], ['square', 1, 0.4, 5]], { atk: 0.02, cut: 1500, q: 4, wah: 1, fall: 0.8, vib: 30, rel: 0.1, rev: 0.3, pan: 0.25 }),
    box: (E, t, m, d, v) => E.bell(t, m + 12, Math.min(d, 0.3), 0.8 * v, { rev: 0.45, dly: 0.2 }),
    horns: (E, t, m, d, v) => E.brass(t, m, d, 1.25 * v, { rev: 0.3 }), strings: (E, t, m, d, v) => E.strings(t, m, d, 1.7 * v, { atk: 0.04, rel: 0.25 }), saw: (E, t, m, d, v) => E.lead(t, m, d, 0.85 * v, { wave: 'sawtooth', cut: 2300, glide: d > 0.25 }),
    block: (E, t, v, f = 1100) => BAND.simple(E, t, f, 0.02, 0.09 * v, [['sine', 1, 1], ['square', 1.5, 0.12]], { hold: 0.005, rel: 0.05, rev: 0.2, pan: -0.3 }),
    cowbell: (E, t, v) => BAND.simple(E, t, 560, 0.03, 0.04 * v, [['square', 1, 1], ['square', 1.48, 0.8]], { hold: 0.01, rel: 0.12, cut: 3600, rev: 0.12, pan: 0.3 })
  };
  const low = m => { while (m > 88) m -= 12; return m; };

  function build(T, bad) {
    const steps = T.steps || 16, sc = SCALES[bad ? T.scale === 'major' || T.scale === 'mixo' ? 'minor' : T.id === 'ruins' ? 'evil' : T.scale : T.scale], up = T.up || 0;
    const part = (p, second) => ({ two: second ? parse(second, steps, T.id) : null, ch: p[0].split(' ').map(s => chordOf(T, sc, bad && s === '5' ? '5+' : s)), mel: parse(p[1], steps, T.id) }), A = part(T.a, T.ans), B = part(T.b, T.bns);
    // where each bar comes from. The land: intro, tune, chorus, tune again on another instrument, a breather, chorus. The boss: entrance, chorus, riff, tune, chorus up a key
    const plan = [], add = (sec, P, from, n, o) => { for (let i = 0; i < n; i++) plan.push({ sec, P, i: from + i, last: i === n - 1, first: i === 0, ...o }); };
    if (bad) { add('in', A, 0, 2); add('b', B, 0, 8); add('riff', A, 0, 4, { taunt: 1 }); add('a', A, 0, 8); add('riff', A, 4, 4, { taunt: 1 }); add('b', B, 0, 8, { key: 2 }); }
    else { add('in', A, 0, 2); add('a', A, 0, 8); add('b', B, 0, 8); add('a', A, 0, 8, { alt: 1 }); add('rest', B, 0, 4); add('b', B, 0, 8, { both: 1 }); }
    const song = {
      id: T.id + (bad ? '-boss' : ''), title: bad ? T.boss : T.name, say: bad ? T.bsay : T.say, tune: T.id, bad, steps, bpm: bad ? T.bbpm : T.bpm, swing: bad ? 0 : T.swing || 0, bars: plan.length, loop: [2, plan.length], hot: 2, plan, tonic: T.key, gain: bad ? 0.88 : { theater: 1.35, lake: 1.25, castle: 1.12, map: 1.1, ember: 0.88 }[T.id] || 1,
      play(bar, at, E) {
        const X = window.Soundtrack, me = X.at && performance.now() - X.at < 400 ? X : {}, on = me.band ?? 7, duet = !bad && (me.at ? me.duet : X.sung && X.sung(T.id)); if (me.hush) return;   // a land can wake the band one at a time (band: 1 drums, 2 bass, 4 tune), or ask for quiet
        if (on < 7) { const E0 = E, no = () => {}; E = Object.create(E0); if (!(on & 1)) for (const k of ['kick', 'snare', 'hat', 'tom', 'crash', 'shaker', 'clank']) E[k] = no; if (!(on & 2)) E.bass = no; }
        const p = plan[bar], c = p.P.ch[p.i], k = p.key || 0, st = 60 / song.bpm / 4, mel = p.P.mel[p.i], fight = bad || window.Soundtrack.heat > 0, q = steps / 4, lite = E.lite;
        const line = (who, list, v, oct = 0) => { for (const [s, d, l] of list) { let m = T.key + up + deg(sc, d) + k + oct; if (c.hot && m % 12 === (c.flat + k) % 12) m++; BAND[who](E, at(s), low(m), l * st * 0.93, v); } };
        const chord = (s, l, who, v) => c.up.forEach(n => BAND[who](E, at(s), n + k, l * st, v)), bass = (s, n, l, v, kind) => E.bass(at(s), c.root + k + n, l * st * 0.88, v, { kind });
        // ---- chords and bass ----
        if (bad) {
          const R = p.sec === 'riff' ? [0, 0, 12, 0, 0, 1, 12, 0] : [0, 0, 12, 0, 0, 0, c.five, 12], n = steps / 2; for (let i = 0; i < n; i++) bass(i * 2, p.sec === 'riff' && R[i % 8] === 1 ? 1 : R[i % 8], 2, i % 4 ? 0.62 : 0.85, 'growl');
          if (p.sec === 'b') { c.up.forEach(m => E.strings(at(0), m + k, steps * st * 0.95, 0.85, { pan: -0.35 })); if (!lite) [0, 6].forEach(s => c.up.slice(-2).forEach(m => E.brass(at(s), m + k, st * 1.6, 0.7, { pan: 0.35 }))); }
          if (p.sec === 'riff' || p.sec === 'in') [0, 3, 6].forEach(s => c.up.forEach(m => E.brass(at(s), m + k, st * (s === 6 ? 3 : 1.5), 0.85)));
          if (p.sec === 'a') c.up.forEach(m => E.pad(at(0), m, steps * st * 0.9, 0.7, { atk: 0.05, cut: 1100 }));
        } else {
          const calm = p.sec === 'in' || p.sec === 'rest', X = T.comp, full = p.sec === 'b';
          if (X === 'oom' || X === 'bounce') { bass(0, 0, 3, 0.8, 'finger'); bass(8, c.five, 3, 0.7, 'finger'); if (!calm && p.last) [10, 12, 14].forEach((s, i) => bass(s, [c.five, 9, 11][i] - (sc[6] === 10 && i === 2 ? 1 : 0), 2, 0.6, 'finger')); [4, 12].forEach(s => chord(s, 1.5, X === 'oom' ? 'pizz' : 'toy', X === 'oom' ? 0.6 : 0.42)); if (X === 'bounce' && full) [6, 14].forEach(s => chord(s, 1, 'toy', 0.3)); }
          if (X === 'arp' || X === 'marimba' || X === 'harpsi' || X === 'slow') {
            const w = X === 'marimba' ? 'marimba' : X === 'harpsi' ? 'harpsi' : X === 'slow' ? 'box' : T.id === 'map' ? 'pizz' : 'pluck', by = X === 'slow' ? 4 : 2, seq = [c.up[0], c.up[1], c.up[2], c.up[1] + 12, c.up[2], c.up[1], c.up[2], c.up[1]];
            for (let i = 0; i < steps / by; i++) { const n = seq[i % 8] - (X === 'slow' ? 12 : 0); if (w === 'pluck') E.pluck(at(i * by), n, st * 1.5, 0.55, { pan: i % 2 ? 0.3 : -0.3 }); else BAND[w](E, at(i * by), n, st * 2, X === 'slow' ? 0.32 : 0.45); }
            if (T.drums === 'club' || T.drums === 'drive') for (let i = 0; i < 8; i++) bass(i * 2, i % 2 ? 12 : 0, 1.6, calm ? 0.4 : 0.6, 'pulse'); else if (X === 'slow') bass(0, 0, 14, 0.5, 'finger'); else { bass(0, 0, 5, 0.75, 'finger'); bass(6, c.five, 2, 0.5, 'finger'); bass(8, 0, 4, 0.7, 'finger'); if (!calm) bass(12, c.five, 3, 0.55, 'finger'); }
          }
          if (X === 'chug') { [0, 2, 3, 4, 6, 8, 10, 11, 12, 14].forEach(s => bass(s, s === 14 ? c.five : 0, s % 2 ? 1 : 1.4, s % 4 ? 0.5 : 0.8, 'growl')); if (full) [0, 6, 8].forEach(s => c.up.slice(0, 2).forEach(m => E.brass(at(s), m, st * 2, 0.6, { pan: 0.3 }))); }
          if (X === 'waltz') { bass(0, 0, 3, 0.7, 'finger'); [4, 8].forEach(s => chord(s, 2, 'pizz', 0.5)); }
          if (X === 'shanty') { bass(0, 0, 4, 0.8, 'finger'); bass(6, c.five, 4, 0.7, 'finger'); [4, 10].forEach(s => chord(s, 1.6, 'squeeze', 0.42)); }
          if (full || calm || X === 'slow' || X === 'arp') if (!lite || !fight || full) c.up.forEach(m => E[full ? 'strings' : 'pad'](at(0), m, steps * st * 0.92, full ? 0.62 : 0.75, { pan: -0.3 }));
        }
        // ---- the tune ----
        if (p.sec === 'a' || p.sec === 'b') { const who = bad ? T.blead : p.alt ? T.alt : T.lead; if (on & 4) { line(who, mel, bad ? 0.95 : 1); if (duet && p.P.two) line(T.alt, p.P.two, 1.15); } if (p.both && !lite) line(T.alt, mel.filter(e => e[2] >= 4), 0.4, T.alt === 'horns' || T.alt === 'saw' ? -12 : 0); }
        // ---- the horn that talks back: it fills the gap at the end of a line, and in a boss fight it laughs ----
        if (!bad && p.sec === 'a' && T.sass.includes(p.i) && !(duet && p.P.two) && on & 4) { const h = c.up[1], s = steps - 6; BAND.wah(E, at(s), h, st * 1.6, 0.8); BAND.wah(E, at(s + 2), h, st * 1.2, 0.65); BAND.droop(E, at(s + 3), h - 1, st * 3, 0.95); }
        if (p.taunt) { const h = c.up[2] + k; if (p.i % 2) [0, 1, 2].forEach(i => BAND.wah(E, at(steps - 8 + i * 2), h - i, st * 1.6, 0.9)); if (p.i % 2) BAND.droop(E, at(steps - 2), h - 3, st * 3, 1.1); }
        if (!bad && p.sec === 'rest') { if (p.i % 2) { BAND.wah(E, at(steps - 4), c.up[0], st * 1.5, 0.7); BAND.droop(E, at(steps - 2), c.up[0], st * 2.4, 0.85); } else if (T.sass.length) BAND[T.lead](E, at(0), low(T.key + up + deg(sc, 5)), st * 3, 0.7); }
        // ---- drums ----
        const D = BEATS[bad ? steps === 12 ? 'boss12' : 'boss' : T.drums], calm = p.sec === 'in' || p.sec === 'rest', fill = p.last && !calm && T.drums !== 'hush';
        for (let s = 0; s < steps; s++) {
          if (fill && fight && s >= steps - 4) { E.tom(at(s), 55 - (s - steps + 4) * 3, 0.65); continue; }
          if (D.k[s] === 'k' && (!calm || s === 0) && (fight || s % 8 === 0 || p.sec === 'b')) E.kick(at(s), bad ? 0.95 : fight ? 0.8 : 0.55);
          if (D.s[s] === 's' && !calm && (fight || p.sec === 'b')) E.snare(at(s), (s % 4 ? 0.3 : 0.75) * (fight ? 1 : 0.55), bad ? { gated: 1 } : {});
          if (D.h[s] !== '.' && (fight || p.sec === 'b')) E.hat(at(s), s % 4 ? 0.4 : 0.65, D.h[s] === 'H');
          const x = D.x[s]; if (x === 'x') E.shaker(at(s), 1); if (x === 't') E.tom(at(s), 43, 0.4); if (x === 'T') E.tom(at(s), 50, 0.45); if (x === 'b') BAND.cowbell(E, at(s), 1);
        }
        if (fight && !bad && T.sass.length > 1 && p.sec === 'b') for (let s = 0; s < steps; s += 4) BAND.cowbell(E, at(s), 0.6);
        if (p.first && p.sec !== 'rest') E.crash(at(0), bad ? 1 : fight ? 0.6 : 0.3); if (bad && bar === 1) E.riser(at(0), st * steps, 1);
        // ---- what each land adds ----
        const sp = T.spice; if (sp === 'pencil') [2, 3, 5, 10, 11, 13].forEach(s => E.shaker(at(s), p.i % 2 ? 0.9 : 0.5)); if (sp === 'anvil' && (p.i % 2 || bad)) [4, 12].forEach(s => E.clank(at(s), c.root + 24 + k, 0.9)); if (sp === 'clock') [0, 4, 8].forEach(s => BAND.block(E, at(s), 0.7, s ? 900 : 1300)); if (sp === 'pots') [3, 6, 11].forEach((s, i) => E.clank(at(s), c.up[i] + 12 + k, p.i % 2 ? 0.55 : 0.3)); if (sp === 'bots' && p.i % 4 === 3) [8, 9, 10, 12, 13].forEach((s, i) => BAND.bleep(E, at(s), c.up[i % 3] + 24, st * 0.8, 0.45));
      }
    };
    return song;
  }
  const list = []; for (const T of TUNES) { list.push(build(T, false)); if (T.boss) list.push(build(T, true)); } SONGS.push(...list); list.heat = 1; list.BAND = BAND; return list;
})();
