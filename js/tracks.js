// =========================================================
// TRACKS.JS - the courses. Each one is built from simple pieces
// (see makeTrackBuilder in physics.js) and picks a scenery theme.
//   gold / silver = target times in frames (60 per second)
// To add a track: copy one below, change the pieces, add it to TRACKS.
// =========================================================

function buildPalmValley() {
  // easy starter course: gentle hills, rice-terrace steps, one small waterfall hop
  const b = makeTrackBuilder();
  b.flat(480, 'road').sign('PALM VALLEY', 'START ➜').slope(200, 30, 'dirt');
  b.cp();
  b.hills(700, 26, 2, 'dirt');
  // rice terraces: little steps up the hillside
  for (let i = 0; i < 4; i++) { b.slope(90, -36, 'grass'); b.flat(110, 'terrace'); }
  b.cp();   // top of the terraces: the run down the hill gives speed for the waterfall hop
  b.slope(260, 120, 'dirt').flat(120, 'dirt');
  b.ramp(140, -34, 'dirt').gap(140, 220, 40, false).slope(260, 70, 'dirt').flat(140, 'dirt');
  b.hills(480, 30, 1.5, 'dirt');
  b.cp();
  b.bumps(300).flat(60, 'dirt');
  b.bridge(300).flat(100, 'dirt');
  b.slope(380, -170, 'dirt').flat(120, 'dirt');
  b.cp();
  b.slope(300, 130, 'dirt').hills(400, 22, 2, 'dirt').flat(160, 'sand');
  return b.finish(900, 'sand');
}

function buildCoastalTrail() {
  // the full ride from Spare Parts Smash: off the highway, two waterfalls, a rope bridge, a cliff drop
  const b = makeTrackBuilder();
  b.flat(520, 'road').sign('EXIT 88', 'COASTAL TRAIL ➜').slope(220, 40, 'road');
  b.cp();
  b.hills(760, 34, 2, 'dirt');
  b.slope(420, -170, 'dirt').flat(140, 'dirt');
  b.ramp(170, -50, 'dirt').gap(220, 300, 60, false).slope(340, 120, 'dirt').flat(140, 'dirt');
  b.cp();
  b.bumps(420).flat(60, 'dirt');
  b.bridge(380).flat(100, 'dirt');
  b.cp();
  b.slope(460, -280, 'dirt').flat(90, 'dirt');
  b.cp();
  b.slope(280, 150, 'dirt').flat(110, 'dirt');
  b.ramp(190, -64, 'dirt').gap(235, 360, 120, true).slope(360, 150, 'dirt').flat(160, 'dirt');
  b.cp();
  b.hills(520, 42, 1.5, 'dirt').flat(80, 'dirt');
  b.slope(320, -130, 'dirt').ramp(90, -30, 'dirt');
  b.drop(200);
  b.slope(460, 150, 'grave').flat(260, 'grave');
  return b.finish(900, 'grave');
}

function buildWheeliePark() {
  // practice ground: a long straight for wheelies, gentle rollers, then tabletops of growing size
  const b = makeTrackBuilder();
  b.flat(480, 'road').sign('WHEELIE PARK', 'PRACTICE ➜');
  b.flat(1400, 'dirt');
  b.cp();
  b.hills(1200, 14, 3, 'dirt');          // light rollers: hold a wheelie over them
  b.flat(300, 'dirt');
  b.cp();
  for (const [h, top] of [[30, 220], [45, 300], [60, 380]]) {   // tabletops: small, medium, big
    b.ramp(110 + h, -h, 'dirt').flat(top, 'grass').slope(140 + h, h, 'dirt').flat(260, 'dirt');
  }
  b.cp();
  b.flat(1200, 'dirt');                  // one more long straight to finish on
  return b.finish(900, 'sand');
}

const TRACKS = [
  { id: 'palm', name: 'PALM VALLEY', sub: 'EASY · TROPICAL MORNING', theme: 'tropic', build: buildPalmValley, gold: 900, silver: 1260 },
  { id: 'coast', name: 'COASTAL TRAIL', sub: 'MEDIUM · SUNSET COAST', theme: 'sunset', build: buildCoastalTrail, gold: 1020, silver: 1440 },
  { id: 'wheelie', name: 'WHEELIE PARK', sub: 'PRACTICE · WHEELIES & TABLETOPS', theme: 'tropic', build: buildWheeliePark, gold: 0, silver: 0, mode: 'wheelie' }
];
