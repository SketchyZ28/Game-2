// =========================================================
// TRACKS.JS - the courses. Each one is built from simple pieces
// (see makeTrackBuilder in physics.js) and picks a scenery theme.
//   gold / silver = target times in frames (60 per second)
// To add a track: copy one below, change the pieces, add it to TRACKS.
// rev: bump it whenever a track's shape changes, so old ghosts / times from the old shape are set aside.
// =========================================================

function buildPalmValley() {
  // the whole valley, morning to beach: rollers, rice terraces, three waterfalls (each a bit wider), the hanging bridges, a shallow river and a jungle full of logs
  const b = makeTrackBuilder(), falls = (kick, w, drop, out = 300) => b.ramp(140 + kick, -kick, 'dirt').gap(w, 230, drop, false).slope(out, 80, 'dirt').flat(220, 'dirt');
  const table = (h, top) => b.ramp(110 + h, -h, 'dirt').flat(top, 'grass').slope(150 + h * 2, h, 'dirt').flat(190, 'dirt');
  b.flat(480, 'road').sign('PALM VALLEY', 'START ➜').slope(200, 30, 'dirt');
  b.cp();
  b.hills(900, 26, 2.5, 'dirt').flat(140, 'dirt'); table(34, 200);
  b.sign('RICE TERRACES', 'UP THE STEPS ➜'); for (let i = 0; i < 5; i++) { b.slope(90, -36, 'grass'); b.flat(120, 'terrace'); }
  b.cp();   // top of the terraces: the run down the hill gives speed for the waterfall hop
  b.slope(320, 130, 'dirt').flat(140, 'dirt').sign('FIRST FALLS', 'HOLD THE GAS ➜'); falls(34, 140, 40);
  b.hills(560, 30, 1.5, 'dirt');
  b.cp();
  b.sign('HANGING BRIDGES', "DON'T LOOK DOWN ➜").bumps(300).flat(100, 'dirt').bridge(340).flat(120, 'rock').bridge(420).flat(160, 'dirt').log(10).flat(150, 'dirt').log(12).flat(160, 'dirt');
  b.cp();
  b.slope(460, -190, 'dirt').flat(200, 'grass').sign('MONKEY RUN', 'DOWN THE HILL ➜').slope(520, 190, 'dirt').hills(700, 20, 3.5, 'dirt').flat(140, 'dirt'); table(42, 240); table(48, 260);
  b.cp(12);
  b.slope(360, 130, 'dirt').flat(140, 'dirt').sign('TWIN FALLS', 'ONE... TWO! ➜'); falls(38, 165, 46, 360); b.slope(260, 70, 'dirt').flat(120, 'dirt'); falls(40, 180, 50, 380);
  b.cp();
  b.sign('SHALLOW RIVER', 'KEEP IT FAST ➜').slope(340, 90, 'dirt').flat(120, 'sand').pond(260, 40).flat(260, 'sand').slope(260, -60, 'dirt').flat(160, 'dirt');
  b.cp();
  b.sign('DEEP JUNGLE', 'ROOTS AND LOGS ➜').log(12).flat(130, 'dirt').bumps(260).flat(110, 'dirt').log(14).flat(130, 'dirt').log(14).flat(160, 'dirt');
  for (let i = 0; i < 4; i++) { b.slope(100, -40, 'rock'); b.flat(120, 'grass'); }
  b.cp();
  b.slope(700, 330, 'dirt').flat(160, 'dirt').ramp(170, -52, 'dirt').flat(300, 'grass').slope(420, 120, 'dirt').flat(160, 'dirt');   // the long way down, and a big soft tabletop at the bottom
  b.hills(800, 24, 3, 'dirt').bridge(360).flat(200, 'sand');
  b.cp();
  b.sign('THE BEACH', 'NEARLY THERE ➜').hills(700, 16, 2, 'sand'); table(44, 260); b.slope(300, 90, 'dirt').flat(260, 'sand');
  return b.finish(900, 'sand');
}

function buildCoastalTrail() {
  // the full ride from Spare Parts Smash, and then some: off the highway, canyon waterfalls, rope bridges, whoops, tide pools, and a cliff drop into the dark
  const b = makeTrackBuilder();
  b.flat(520, 'road').sign('EXIT 88', 'COASTAL TRAIL ➜').slope(220, 40, 'road');
  b.cp();
  b.hills(760, 34, 2, 'dirt');
  b.slope(420, -170, 'dirt').flat(160, 'dirt').slope(260, 60, 'dirt').flat(160, 'dirt');   // a little dip before the kicker: that's your run-up
  b.ramp(180, -48, 'dirt').gap(165, 300, 54, false).slope(520, 130, 'dirt').flat(200, 'dirt');
  b.cp();
  b.bumps(420).flat(60, 'dirt');
  b.slope(260, 60, 'dirt').flat(60, 'sand').pond(320, 90).flat(160, 'sand');   // a tide pool
  b.bridge(380).flat(160, 'dirt');
  b.cp();
  b.sign('SNAKE RIDGE', 'UP, DOWN, UP, DOWN ➜').slope(360, -130, 'dirt').slope(320, 90, 'dirt').slope(360, -150, 'dirt').slope(340, 110, 'dirt').slope(380, -150, 'dirt').flat(160, 'rock').slope(620, 290, 'dirt').flat(220, 'dirt');
  b.cp(12);
  b.sign('THE WHOOPS', 'STAND UP, HOLD ON ➜').hills(1100, 17, 7, 'dirt').flat(200, 'dirt').ramp(160, -48, 'dirt').flat(260, 'grass').slope(340, 90, 'dirt').flat(200, 'dirt');
  b.cp();
  b.slope(460, -280, 'dirt').flat(140, 'dirt');
  b.cp();
  b.slope(340, 150, 'dirt').flat(160, 'dirt').sign('WINDY GAP', 'FULL GAS ➜');
  b.ramp(200, -54, 'dirt').gap(200, 360, 80, true).slope(620, 170, 'dirt').flat(260, 'dirt');
  b.cp();
  b.sign('TIDE POOLS', 'KEEP IT FAST ➜').slope(300, 80, 'sand').flat(80, 'sand').pond(360, 90).flat(160, 'rock').pond(300, 90).flat(180, 'sand').slope(300, -70, 'dirt').flat(160, 'dirt').log(14).flat(160, 'dirt').log(16).flat(180, 'dirt');
  b.cp();
  b.sign('ROPE BRIDGES', 'ONE AT A TIME ➜').bridge(420).flat(200, 'rock').bridge(480).flat(220, 'dirt');
  for (let i = 0; i < 3; i++) { b.slope(150, -62, 'rock'); b.flat(140, 'dirt'); }
  b.cp();
  b.slope(640, 300, 'dirt').flat(200, 'dirt').ramp(200, -62, 'dirt').flat(320, 'grass').slope(640, 180, 'dirt').flat(240, 'dirt');   // the big one
  b.hills(900, 42, 2.5, 'dirt').flat(160, 'dirt');
  b.cp();
  b.slope(320, -130, 'dirt').flat(120, 'dirt').ramp(90, -24, 'dirt');
  b.drop(200, null, true);
  b.slope(560, 150, 'grave').flat(260, 'grave').hills(700, 22, 2, 'grave').flat(260, 'grave');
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

function buildFirstRide() {
  // for little kids: about half a minute of rolling ground, hills to fly down, soft tabletops, bridges and steps. No gaps, no water: you can't fall off anything
  const b = makeTrackBuilder(), table = (h, top) => b.ramp(100 + h * 1.6, -h, 'dirt').flat(top, 'grass').slope(170 + h * 2, h, 'dirt').flat(260, 'dirt');
  b.flat(480, 'road').sign('FIRST RIDE', 'GO GO GO ➜').flat(300, 'dirt');
  b.hills(700, 10, 1.5, 'grass').flat(160, 'dirt').slope(260, -40, 'dirt').flat(160, 'dirt').slope(320, 50, 'dirt').flat(160, 'dirt');
  b.cp();
  b.sign('RICE STEPS', 'UP WE GO ➜'); for (let i = 0; i < 4; i++) { b.slope(110, -30, 'grass'); b.flat(150, 'terrace'); }
  b.flat(120, 'grass').slope(760, 190, 'dirt').flat(260, 'dirt');                                  // and all the way back down
  b.cp();
  b.sign('BRIDGE PARK', 'CLONK CLONK ➜'); for (const L of [260, 320, 380]) b.bridge(L).flat(190, 'dirt');
  b.log(8).flat(180, 'dirt').log(8).flat(260, 'dirt');
  b.cp();
  b.sign('LITTLE JUMPS', 'HOP! ➜'); table(18, 170); table(24, 190); table(30, 220);
  b.cp();
  b.sign('ROLLERCOASTER', 'HANDS ON THE BARS ➜').slope(620, -190, 'grass').flat(200, 'grass').slope(820, 270, 'dirt').slope(420, -90, 'dirt').slope(620, 170, 'dirt').flat(320, 'dirt');
  b.cp();
  b.sign('THE CATERPILLAR', 'BUMPA BUMPA ➜').hills(1500, 11, 9, 'dirt').flat(260, 'grass');         // nine little rollers in a row
  b.hills(900, 26, 2, 'grass').flat(200, 'dirt');
  b.cp();
  b.sign('PALM BEACH', 'SPLASHY SAND ➜').slope(420, 90, 'sand').hills(900, 14, 2.5, 'sand').bridge(420).flat(260, 'sand');
  b.cp();
  b.slope(520, -130, 'dirt').flat(220, 'grass').slope(640, 200, 'dirt').flat(300, 'dirt');
  b.sign('THE BIG FINISH', 'ONE MORE JUMP ➜'); b.ramp(160, -40, 'dirt').flat(240, 'grass').slope(300, 60, 'dirt').flat(300, 'dirt');
  return b.finish(900, 'sand');
}

function buildTerraceClimb() {
  // three hillsides, each steeper than the last, with flooded paddies to skim and a wild way down after every one
  const b = makeTrackBuilder(), steps = (n, run, up, t = 'grass', grow = 0) => { for (let i = 0; i < n; i++) { b.slope(run + i * 3, -up - i * grow, t); b.flat(120, 'terrace'); } };
  b.flat(480, 'road').sign('TERRACE CLIMB', 'UP UP UP ➜').slope(240, 30, 'dirt');
  b.cp();
  steps(5, 84, 42); b.slope(160, 40, 'dirt').pond(260, 70).flat(80, 'terrace');   // a flooded paddy: keep your speed up!
  b.cp();
  steps(5, 80, 42, 'grass', 3);
  b.cp();
  b.sign('WAY DOWN ONE', 'LET IT RUN ➜').slope(620, 260, 'dirt').flat(160, 'dirt').ramp(160, -46, 'dirt').flat(240, 'grass').slope(340, 110, 'dirt').flat(160, 'dirt').hills(560, 24, 2, 'dirt').flat(140, 'dirt');
  b.cp();
  b.sign('THE SHRINE PATH', 'STONE STEPS ➜').stairs(7, -12, 46).flat(160, 'rock').bridge(320).flat(140, 'rock').stairs(7, -13, 44).flat(160, 'terrace');
  for (let i = 0; i < 3; i++) { b.slope(70, -48, 'rock'); b.flat(110, 'terrace'); }   // the steep rocky top
  b.cp();
  b.flat(120, 'grass').slope(520, 300, 'dirt').flat(60, 'terrace').pond(360, 90).flat(160, 'grass').slope(360, 130, 'dirt').flat(140, 'dirt');
  b.cp();
  b.sign('THE BIG HILLSIDE', 'DEEP BREATH ➜'); steps(4, 92, 46); b.log(12).flat(120, 'terrace'); steps(4, 84, 48); b.log(14).flat(140, 'terrace'); steps(4, 82, 52);
  b.cp();
  b.flat(200, 'grass').sign('TOP OF THE WORLD', 'NOW ALL THE WAY DOWN ➜').slope(700, 360, 'dirt').flat(240, 'dirt').ramp(220, -48, 'dirt').flat(300, 'grass').slope(760, 190, 'dirt').flat(140, 'terrace').pond(420, 90).flat(160, 'grass');
  b.cp(14);
  b.slope(420, 150, 'dirt').hills(600, 26, 2, 'dirt').flat(160, 'dirt').ramp(150, -44, 'dirt').flat(240, 'grass').slope(300, 90, 'dirt').flat(200, 'sand');
  return b.finish(900, 'sand');
}

function buildRockGarden() {
  // technical and bumpy: rocks, logs, a river crossing, narrow bridges, short steep pinches, a dry river bed and a boulder field
  const b = makeTrackBuilder();
  b.flat(480, 'road').sign('ROCK GARDEN', 'SLOW IS FAST ➜').flat(200, 'dirt');
  b.bumps(360).flat(80, 'dirt').log(14).flat(90, 'dirt').log(18).flat(110, 'dirt');
  b.cp();
  b.slope(150, -55, 'rock').bumps(240).slope(160, 60, 'dirt').log(18).flat(80, 'dirt');
  b.bridge(240).log(12).bridge(220).flat(120, 'dirt');
  b.cp();
  b.slope(300, 110, 'dirt').flat(120, 'dirt').pond(420, 110).flat(80, 'sand');   // the river: hit it fast
  b.bumps(200).slope(90, -60, 'rock').flat(70, 'rock').slope(90, -60, 'rock').flat(120, 'dirt');
  b.cp();
  for (const h of [14, 18, 22, 18]) b.log(h).flat(80, 'dirt');
  b.slope(140, -40, 'rock').bumps(300).slope(260, 120, 'dirt').flat(140, 'dirt');
  b.cp();
  b.sign('BOULDER FIELD', 'ROLL OVER THEM ➜'); for (const r of [18, 24, 20, 28]) b.boulder(r).flat(200, 'dirt');
  b.cp();
  b.sign('DRY RIVER', 'STONES ALL THE WAY ➜').slope(260, 90, 'rock').bumps(620).flat(120, 'sand').bumps(420).slope(200, -70, 'rock').flat(140, 'rock').slope(160, -60, 'rock').flat(160, 'dirt');
  b.cp();
  b.stairs(6, 15, 46, 'rock').flat(160, 'rock').bridge(300).flat(100, 'rock').stairs(5, -13, 48, 'rock').flat(180, 'dirt');
  b.sign('FALLEN TREES', 'LUMBER ➜').logpile(2, 90).flat(240, 'dirt').stump(18).flat(200, 'dirt').logpile(2, 90).flat(260, 'dirt');
  b.cp();
  for (let i = 0; i < 4; i++) { b.slope(104, -58, 'rock'); b.flat(120, 'rock'); }   // the rock stairs
  b.flat(120, 'grass').slope(620, 290, 'dirt').flat(200, 'dirt').ramp(150, -42, 'rock').flat(200, 'rock').slope(280, 80, 'dirt').flat(140, 'dirt');
  b.cp(13);
  b.slope(260, 90, 'dirt').flat(120, 'sand').pond(480, 110).flat(160, 'sand').bumps(260).flat(140, 'dirt').log(16).flat(160, 'dirt').slope(300, 70, 'dirt').flat(160, 'dirt');
  return b.finish(900, 'dirt');
}

function buildWaterSkip() {
  // lakes and lagoons: build speed downhill, then skim! Slow down and you sink. Every lake has a run-up, and every checkpoint sends you off rolling
  const b = makeTrackBuilder();
  b.flat(480, 'road').sign('WATER SKIP', 'DON\'T SLOW DOWN ➜').slope(300, 90, 'dirt').flat(160, 'sand');
  b.pond(420).flat(200, 'sand');
  b.cp(12);
  b.slope(260, -80, 'dirt').flat(80, 'dirt').slope(360, 150, 'dirt').flat(100, 'sand');
  b.pond(700).flat(160, 'sand');
  b.cp(13);
  b.ramp(140, -34, 'sand').gap(120, 240, 44, false).slope(200, 30, 'sand').flat(80, 'sand').pond(520).flat(200, 'sand');   // hop the falls and land straight onto the lake
  b.cp();
  b.slope(240, -70, 'dirt').hills(400, 20, 1, 'grass').slope(400, 170, 'dirt').flat(80, 'sand');
  b.pond(300).flat(140, 'sand').pond(300).flat(140, 'sand').pond(400).flat(260, 'sand');   // three lagoons in a row
  b.cp();
  b.sign('ISLAND HOP', 'BRIDGES AND BEACHES ➜').slope(300, -60, 'sand').bridge(320).flat(160, 'sand').bridge(380).flat(160, 'grass').slope(520, 200, 'dirt').flat(100, 'sand').pond(360).flat(100, 'sand').ramp(110, -34, 'sand').flat(120, 'sand').slope(200, 50, 'sand').flat(140, 'sand');
  b.cp(13);
  b.slope(360, 110, 'sand').flat(80, 'sand').pond(900).flat(220, 'sand');                              // the long lagoon
  b.cp();
  b.sign('PADDY FIELDS', 'STEP, SPLASH ➜'); for (let i = 0; i < 3; i++) { b.slope(100, -40, 'grass'); b.flat(140, 'terrace'); } b.slope(560, 260, 'dirt').flat(100, 'terrace');
  for (let i = 0; i < 3; i++) b.pond(260, 70).flat(70, 'terrace').slope(160, 44, 'terrace').flat(60, 'terrace');   // down the flooded steps: splash, drop, splash
  b.flat(200, 'sand');
  b.cp(14);
  b.slope(320, 90, 'dirt').flat(120, 'sand').ramp(160, -40, 'sand').gap(140, 260, 50, false).slope(260, 40, 'sand').flat(120, 'sand').pond(640).flat(240, 'sand');   // the big falls, straight into the last lake
  b.cp();
  b.slope(300, -70, 'sand').flat(120, 'grass').slope(460, 180, 'dirt').flat(100, 'sand').pond(500).flat(200, 'sand');
  return b.finish(900, 'sand');
}

function buildBigAir() {
  // five huge jumps, each with a lander shaped to the flight, building to the canyon finale where the updraft holds you for 6 seconds
  const b = makeTrackBuilder(), K = BGA.kick;
  const roll = k => Math.round(Math.hypot(k.vx, k.vy, Math.sqrt(2 * 0.42 * k.h)));   // the speed you need rolling into a chained jump's kicker
  const jump = (k, t = 'dirt') => { if (k.inLen) b.slope(k.inLen, k.inDrop, 'dirt'); b.flat(50, 'dirt').ramp(k.len, -k.h, 'dirt'); b.lander(k.vx, k.vy, k.hang, k.clear, k.out, t, 0, 0, k.lift || 0, k.floor || 0); };
  b.flat(480, 'road').sign('BIG AIR', 'SEND IT ➜');
  jump(K[0]); b.flat(160, 'dirt');                                                  // 1: the table
  b.cp(roll(K[1]));
  jump(K[1]); b.flat(40, 'sand').pond(BGA.lake1, 160).flat(160, 'sand');                  // 2: over the lake, the run-out skims across it
  b.cp(24);
  jump(K[2]); b.flat(160, 'dirt');                                                  // 3: the cliff wind: a gusty updraft stretches it out
  b.cp(roll(K[3]));
  jump(K[3], 'sand'); b.flat(30, 'sand').pond(BGA.lake2, 160).flat(160, 'sand');          // 4: the lake fly-in: straight into a splashdown
  b.cp();
  b.flat(140, 'dirt').sign('THE CANYON', '6 SECONDS OF AIR ➜');
  jump(K[4]); b.flat(200, 'dirt');                                                  // 5: the canyon: a giant drop-in and the thermal holds you up
  return b.finish(900, 'dirt');
}
// Big Air's numbers: take-off speeds (px per frame) measured with a test rider, hang time in frames (60 = 1 s), lift = updraft share of gravity
const BGA = { lake1: 800, lake2: 900,
  kick: [
    { inLen: 800, inDrop: 330, len: 220, h: 90, vx: 10.4, vy: -7, hang: 95, clear: 130, out: 950 },
    { inLen: 0, len: 240, h: 105, vx: 22, vy: -18.6, hang: 105, clear: 140, out: 1100 },
    { inLen: 1500, inDrop: 420, len: 240, h: 105, vx: 18.5, vy: -15.4, hang: 160, clear: 160, out: 1300, lift: 0.45, floor: 500 },
    { inLen: 0, len: 240, h: 100, vx: 20.1, vy: -14.9, hang: 100, clear: 140, out: 900 },
    { inLen: 2600, inDrop: 1500, len: 520, h: 170, vx: 25.3, vy: -15, hang: 360, clear: 260, out: 2600, lift: 0.78, floor: 900 }
  ] };

function buildJetpackJungle() {
  // The long way: a tough ground route. The secret: a hidden kicker near the start (and another halfway)
  // launches you to a jetpack, and a sky route of floating platforms skips most of the level.
  const b = makeTrackBuilder();
  b.flat(480, 'road').sign('JETPACK JUNGLE', 'LOOK UP ➜').flat(200, 'dirt');
  b.slope(320, 130, 'dirt').flat(40, 'dirt');
  b.ramp(165, -112, 'dirt');                       // the hidden kicker (looks like a dirt mound)
  const lip1 = { x: b.x, y: b.y };
  b.slope(240, 150, 'dirt').flat(160, 'dirt');
  b.cp();
  b.bumps(300).log(18).flat(80, 'dirt').log(22).flat(120, 'dirt');
  b.slope(140, -70, 'rock').flat(90, 'rock').slope(140, -70, 'rock').flat(160, 'grass');
  b.slope(260, 120, 'dirt').pond(420, 110).flat(120, 'sand');
  b.cp();
  for (let i = 0; i < 4; i++) { b.slope(80, -44, 'grass'); b.flat(110, 'terrace'); }
  b.flat(60, 'terrace').slope(300, 120, 'dirt').flat(40, 'dirt').ramp(120, -110, 'dirt');   // hidden kicker #2
  const lip2 = { x: b.x, y: b.y };
  b.slope(260, 170, 'dirt').flat(140, 'dirt');
  b.cp();
  b.bumps(360).bridge(300).log(16).flat(100, 'dirt');
  b.slope(200, 90, 'dirt').pond(500, 120).flat(140, 'sand');
  b.slope(160, -80, 'rock').bumps(240).slope(160, -60, 'rock').flat(120, 'dirt');
  b.cp();
  b.hills(600, 30, 1.5, 'dirt').log(20).flat(100, 'dirt').bumps(300).slope(300, 120, 'dirt').flat(300, 'dirt');
  const T = b.finish(900, 'sand');

  // ---- the sky route ----
  const top = lip1.y - 430;
  b.jetpack(lip1.x + 150, lip1.y - 80);
  let px = lip1.x + 420, py = top;
  const P = [[420, 0], [360, -60], [520, -120], [380, -40], [520, 20], [420, 60], [560, 130]];
  P.forEach(([len, dy], i) => {
    py = top + dy; b.platform(px, py, len);
    if (i === 2 || i === 4) b.skyCp(px + 40, py);
    const gap = 360 + (i % 3) * 90, gx = px + len + gap / 2;
    if (i < P.length - 1) {
      b.ring(gx, py - 70);
      if (i % 2 === 1) b.hazard(gx + 10, py - 150, 70, 0.035);                  // saw drone above the gap
      if (i === 2 || i === 4) b.hazard(px + len * 0.6, py - 46, 30, 0.05);     // one bobbing over the platform
    }
    px += len + gap;
  });
  b.jetpack(lip2.x + 140, lip2.y - 75);                                         // second chance, halfway
  return T;
}

function buildFlipSchool() {
  // five kickers, each bigger than the last, landing on long downslopes (forgiving). Scored on tricks.
  const b = makeTrackBuilder();
  b.flat(480, 'road').sign('FLIP SCHOOL', 'LEAN TO FLIP ➜').flat(200, 'dirt');
  for (let i = 0; i < 5; i++) {
    const h = 80 + i * 12, cliff = 160 + i * 90;
    b.slope(320, 90, 'dirt').flat(100, 'dirt');
    b.ramp(170 + i * 10, -h, 'dirt').flat(30, 'dirt');      // kicker
    b.drop(cliff).slope(900 + i * 100, 260 + i * 40, 'dirt').flat(260, 'dirt');   // step-down: the ground drops away, land on the long slope
    b.cp();
    if (i < 4) b.slope(900 + i * 80, -(cliff + 240 + i * 40), 'grass').flat(140, 'grass');   // climb back up
  }
  return b.finish(900, 'sand');
}

function buildMegaRamp() {
  // the real thing: a roll-in off a scaffold tower, then giant kickers and quarter pipes, every landing shaped to the flight.
  // Pure gravity - no updrafts here. Chained jumps get rolling restarts so a crash never strands you.
  const b = makeTrackBuilder(), K = MEG.kick;
  const roll = k => Math.round(Math.hypot(k.vx, k.vy, Math.sqrt(2 * 0.42 * k.h)));
  const jump = k => { b.flat(50, 'road').ramp(k.len, -k.h, 'road'); b.lander(k.vx, k.vy, k.hang, k.clear, k.out, 'road'); };
  b.vterm(MEG.vterm);   // the air is thicker here: falling never gets faster than you can follow
  b.flat(400, 'road').sign('MEGA RAMP', 'THE TOWER ➜').flat(140, 'road');
  b.ramp(80, 30, 'road').slope(MEG.rollLen, MEG.rollDrop, 'road').flat(200, 'road');    // the roll-in
  b.sign('THE MEGA GAP', 'SEND IT ➜'); jump(K[0]); b.flat(160, 'road');
  b.cp(roll(K[1])).sign('THE LAUNCHER', 'STEEP ➜'); jump(K[1]); b.flat(160, 'road');
  b.cp(roll(K[2])).sign('THE CAR GAP', '➜'); jump(K[2]); b.flat(160, 'road');
  b.cp(roll(K[3])).sign('THE BIG LAUNCHER', 'EVEN HIGHER ➜'); jump(K[3]); b.flat(160, 'road');
  b.cp(roll(K[5])).sign('THE STAIRWAY', 'FLOAT IT ➜'); jump(K[5]); b.flat(160, 'road');
  b.cp(roll(K[6])).sign('THE CANNON', 'STEEP ➜'); jump(K[6]); b.flat(160, 'road');
  b.cp(roll(K[4])).sign('MEGA GAP II', 'THE BIG ONE ➜'); jump(K[4]); b.flat(200, 'road');
  return b.finish(900, 'road');
}
// Mega Ramp's numbers (take-off speeds in px per frame measured by a test rider; hang in frames). vterm = where the wind starts to hold you
// back: about 32 px per frame flat out, it used to be 42. Hang is chosen so no landing is steeper than about 53 degrees (56 on the last one).
// Change one of these and the rest have to be measured again.
const MEG = { rollLen: 1200, rollDrop: 950, vterm: 26,
  kick: [
    { len: 320, h: 125, vx: 18.2, vy: -13, hang: 85, clear: 160, out: 1260 },
    { len: 260, h: 130, vx: 16.8, vy: -15.1, hang: 86, clear: 170, out: 1170 },
    { len: 280, h: 108, vx: 19.5, vy: -13.4, hang: 90, clear: 150, out: 1170 },
    { len: 270, h: 140, vx: 16.4, vy: -15.4, hang: 85, clear: 170, out: 1260 },
    { len: 400, h: 190, vx: 16.3, vy: -14.6, hang: 89, clear: 180, out: 1620 },
    { len: 320, h: 120, vx: 19.7, vy: -13, hang: 89, clear: 160, out: 1260 },
    { len: 250, h: 132, vx: 16.3, vy: -15.5, hang: 85, clear: 170, out: 1260 }
  ] };

function buildCanyonDoubles() {
  // motocross: doubles, tabletops, a triple, step-ups, whoops and two canyon gaps. Clear the trough and land on the back of the next mound.
  // Come up short and the face of the second mound is soft enough to roll over: you lose speed, not your teeth
  const b = makeTrackBuilder();
  const dbl = (h, trough) => { b.ramp(160, -h, 'dirt').slope(110, h * 0.8, 'dirt').flat(trough, 'dirt').slope(120, -h * 0.8, 'dirt').slope(290, h, 'dirt').flat(220, 'dirt'); }, table = (h, top) => b.ramp(130 + h, -h, 'dirt').flat(top, 'dirt').slope(200 + h * 2, h, 'dirt').flat(220, 'dirt');
  b.flat(480, 'road').sign('CANYON DOUBLES', 'CLEAR THE GAPS ➜').slope(300, 100, 'dirt').flat(160, 'dirt');
  dbl(46, 10); dbl(52, 30);
  b.cp();
  b.slope(260, 80, 'dirt').flat(100, 'dirt'); dbl(56, 30); table(48, 200);
  b.cp();
  // a triple: three mounds, clear the middle one
  b.sign('THE TRIPLE', 'SKIP THE MIDDLE ONE ➜').slope(300, 90, 'dirt').flat(120, 'dirt');
  b.ramp(190, -72, 'dirt').slope(80, 44, 'dirt').slope(80, -44, 'dirt').slope(80, 44, 'dirt').slope(90, -44, 'dirt').slope(330, 72, 'dirt').flat(260, 'dirt');
  b.cp();
  b.sign('STEP-UPS', 'EACH ONE HIGHER ➜'); for (const h of [44, 52, 60]) b.ramp(170, -h, 'dirt').flat(20, 'dirt').slope(90, 16, 'dirt').slope(110, -46, 'dirt').flat(260, 'grass');
  b.cp();
  b.slope(620, 260, 'dirt').flat(200, 'dirt').hills(900, 20, 5, 'dirt').flat(200, 'dirt');   // back down, straight into the whoops
  b.cp(12);
  b.slope(300, 100, 'dirt').flat(140, 'dirt').sign('FIRST CANYON', 'FULL GAS ➜').ramp(190, -62, 'dirt').gap(190, 300, 80, false).slope(560, 170, 'dirt').flat(240, 'dirt');
  b.cp();
  dbl(54, 24); dbl(58, 30); b.slope(300, 90, 'dirt').flat(120, 'dirt'); table(60, 260); dbl(60, 30);
  b.cp();
  b.sign('RHYTHM SECTION', 'ONE, TWO, ONE, TWO ➜'); for (let i = 0; i < 5; i++) b.slope(130, -34 - (i % 2) * 10, 'dirt').slope(150, 34 + (i % 2) * 10, 'dirt'); b.flat(220, 'dirt'); table(54, 240);
  b.cp();
  b.slope(300, -90, 'rock').flat(160, 'rock').slope(300, -80, 'rock').flat(260, 'dirt');
  b.cp();
  b.sign('THE LAST CANYON', 'EVERYTHING YOU HAVE ➜').slope(560, 210, 'dirt').flat(160, 'dirt').ramp(210, -84, 'dirt').gap(205, 320, 100, false).slope(760, 250, 'dirt').flat(260, 'dirt');   // canyon gap to finish
  return b.finish(900, 'dirt');
}

function buildKelingking() {
  // Inspired by Kelingking Beach, Nusa Penida: a long cliff-top path, the steep ridge trail
  // down to the beach (wooden steps, roots, rock, a landslide), then the beach and the shallows.
  const b = makeTrackBuilder();
  // --- the cliff-top path ---
  b.flat(480, 'path').sign('KELINGKING', 'CLIFF TRAIL ➜').flat(200, 'path');
  b.hills(500, 12, 2, 'path').log(10, 'rock').flat(120, 'path').log(12, 'rock').flat(160, 'path');
  b.slope(200, 50, 'path').bridge(260).flat(80, 'path');           // bamboo bridge over a ravine
  b.slope(260, -90, 'path').flat(80, 'path').stairs(5, -14, 40).flat(120, 'path');   // up the steps to the first viewpoint
  b.cp();
  b.hills(460, 16, 1.5, 'path').bumps(200).flat(100, 'path');
  b.ramp(110, -30, 'path').flat(40, 'path').slope(220, 70, 'path').flat(140, 'path');   // little kicker along the cliff
  b.slope(240, -80, 'path').flat(220, 'path');                     // the big viewpoint over the headland
  b.cp(10);
  // --- down the ridge ---
  b.slope(160, 40, 'path').stairs(10, 14, 40);
  b.slope(220, 80, 'path').flat(60, 'path').stairs(8, 18, 44);
  b.slope(140, 50, 'rock').log(14).flat(80, 'path');
  b.stairs(4, -16, 44).flat(60, 'path').stairs(6, 18, 42);          // a short climb, then down again
  b.cp();
  b.ramp(90, -24, 'path').flat(20, 'path').drop(70).slope(160, 60, 'path');   // landslide step-down
  b.stairs(12, 20, 42).slope(180, 70, 'path').flat(60, 'path');
  b.slope(120, -40, 'rock').bumps(200).slope(260, 130, 'path').stairs(8, 22, 40);
  b.log(16).flat(60, 'path').stairs(6, 20, 40).slope(200, 70, 'rock').flat(80, 'path');
  b.cp();
  b.slope(300, 140, 'path').stairs(6, 16, 46).slope(260, 90, 'path').flat(140, 'sand');   // nearly at the beach
  // --- the beach ---
  b.flat(200, 'sand').pond(420, 70).flat(160, 'sand');             // splash through the shallows
  b.cp();
  b.hills(400, 10, 2, 'sand').log(14, 'rock').flat(100, 'sand').bumps(160).flat(160, 'sand');
  b.ramp(120, -36, 'sand').flat(60, 'sand').slope(200, 36, 'sand');   // sand kicker
  b.flat(120, 'sand').pond(520, 70).flat(200, 'sand');             // the long turquoise shallows
  b.cp();
  // on along the shore: rock shelves and tide pools
  b.flat(200, 'sand').sign('TIDE POOLS', 'ALONG THE SHORE ➜').bumps(260, 'rock').flat(100, 'rock').pond(300, 60).flat(90, 'rock');
  b.pond(260, 60).flat(100, 'rock').bumps(220, 'rock').flat(160, 'sand');
  b.cp();
  // up the headland steps, over the natural rock arch, and a jump down off it onto the sand
  b.sign('THE ARCH', 'UP AND OVER ➜').slope(420, -110, 'path').stairs(7, -11, 54).flat(140, 'rock').bridge(380).flat(160, 'rock');
  b.slope(260, 90, 'path').ramp(120, -40, 'rock').flat(30, 'rock').slope(460, 220, 'sand').flat(200, 'sand');
  b.cp();
  // the sprint along the beach to the finish
  b.hills(520, 12, 2, 'sand').ramp(120, -36, 'sand').flat(60, 'sand').slope(200, 36, 'sand').flat(200, 'sand');
  b.pond(460, 70).flat(240, 'sand').log(14, 'rock').flat(400, 'sand');
  return b.finish(900, 'sand');
}

function buildCharmCity() {
  // Baltimore: the elevated highway into downtown (long straights for wheelies, 12 o'clock if you dare),
  // an overpass gap, then down the exit ramp into the rowhouse streets and back up to the highway.
  const b = makeTrackBuilder();
  b.flat(480, 'hwy').sign('I-83 S', 'DOWNTOWN ➜').flat(300, 'hwy');
  b.flat(1500, 'hwy');                                                         // the big straight: wheelie it
  for (let i = 0; i < 3; i++) b.log(4, 'hwy').flat(260, 'hwy');                 // expansion joints
  b.cp();
  b.hills(700, 18, 1, 'hwy').flat(300, 'hwy');                                  // a gentle crest
  b.ramp(140, -40, 'hwy').gap(180, 420, 30, false, true).flat(200, 'hwy');      // the broken overpass: jump it
  b.flat(900, 'hwy');
  b.cp();
  b.slope(420, 170, 'hwy').flat(120, 'street');                                 // exit ramp down to the streets
  b.flat(500, 'street').log(7, 'street').flat(300, 'street').log(7, 'street');  // speed bumps
  b.flat(260, 'street').slope(30, 10, 'street').flat(40, 'street').slope(30, -10, 'street');   // a pothole
  b.flat(600, 'street').stairs(1, -10, 30, 'street').flat(160, 'street').stairs(1, 10, 30, 'street');   // up a curb and off it
  b.flat(900, 'street');                                                        // long block: rowhouses, traffic lights
  b.cp();
  // the park on the hill over the harbor: up the steep lawn and the steps, the view, then a kicker off the crest
  b.flat(200, 'street').sign('FEDERAL HILL', 'HARBOR VIEW ➜').slope(700, -150, 'grass').stairs(5, -11, 64).flat(300, 'grass');
  b.ramp(170, -55, 'grass').slope(700, 300, 'grass').flat(260, 'street');
  b.cp(22);
  // the harbor promenade: brick waterfront, a jump over the water to the pier, then a skim across the harbor
  b.sign('INNER HARBOR', 'WATERFRONT ➜').flat(700, 'street').log(5, 'street').flat(400, 'street');
  b.ramp(150, -46, 'street').gap(240, 320, 24, false, true).flat(380, 'street');
  b.flat(60, 'sand').pond(560, 80).flat(300, 'street');
  // the old waterfront streets: cobblestones and speed bumps
  b.sign('FELLS POINT', 'COBBLESTONES ➜').bumps(560, 'street').flat(240, 'street').log(7, 'street').flat(260, 'street').bumps(420, 'street').flat(400, 'street');
  b.cp();
  b.slope(460, -190, 'hwy').flat(200, 'hwy');                                   // the on-ramp back up
  b.ramp(120, -34, 'hwy').flat(60, 'hwy').slope(200, 34, 'hwy');                // a little hop off the ramp joint
  b.flat(2000, 'hwy');                                                          // last straight: show off to the finish
  return b.finish(900, 'hwy');
}

function buildMoonBase() {
  // low gravity: everything floats. Long kickers into crater bowls, a rolling crater field, and one giant moon jump.
  const b = makeTrackBuilder();
  b.flat(480, 'road').sign('MOON BASE', 'LOW GRAVITY ➜').flat(400, 'moon');
  b.ramp(170, -70, 'moon').slope(900, 300, 'moon').flat(200, 'moon');          // the first float, down into a crater
  b.slope(600, -230, 'moon').ramp(150, -60, 'moon').slope(1000, 330, 'moon').flat(200, 'moon');   // climb out and kick off the rim
  b.cp();
  b.hills(1200, 40, 3, 'moon').flat(120, 'moon').bumps(360, 'rock').flat(200, 'moon');   // the crater field
  b.ramp(190, -95, 'moon').slope(1200, 380, 'moon').flat(300, 'moon');         // the giant moon jump: room for doubles
  b.cp();
  b.slope(500, -180, 'moon').flat(100, 'moon').ramp(140, -50, 'moon').slope(700, 230, 'moon').flat(200, 'moon');
  b.cp();
  b.hills(700, 26, 2, 'moon').ramp(160, -70, 'moon').slope(800, 280, 'moon');
  const tr = b.finish(900, 'moon'); tr.M.grav = 0.4; return tr;
}

// Dark Side's jumps: take-off speeds (px per frame) measured with a full-gas test rider, hang in frames (60 = 1 s)
const DARK = [{ vx: 10.05, vy: -5.85, hang: 130 }, { vx: 10.5, vy: -5.2, hang: 190 }, { vx: 10, vy: -5.5, hang: 270 }, { vx: 16.5, vy: -5.86, hang: 260 }];
function buildDarkSide() {
  // the other side of the moon, with even less gravity: long floats into craters, whoops, ice that never sees the sun, and a portal from the deepest
  // crater up to the highest rim for one giant leap. Ledges and flat landings near the end, so long travel and a long swingarm pay off
  const b = makeTrackBuilder(), J = (n, len, h, clear, out, deg = 0, t = 'moon') => { b.ramp(len, -h, t); const k = DARK[n]; b.lander(k.vx, k.vy, k.hang, clear, out, 'moon', 0, 0, 0, 0, deg); };
  b.grav(0.3).vterm(26);
  b.flat(480, 'road').sign('DARK SIDE', 'LIGHTS ON ➜').flat(360, 'moon').hills(600, 24, 2, 'moon').flat(200, 'moon');
  J(0, 230, 95, 90, 900); b.flat(220, 'moon'); b.cp();                                                                 // over the rim
  b.hills(1500, 24, 9, 'moon').flat(260, 'moon');                                                                       // whoops: in this gravity you skip across the tops
  b.slope(700, -250, 'moon').flat(120, 'rock'); J(1, 240, 100, 110, 1000); b.flat(200, 'moon'); b.cp();
  b.sign('SHADOW CRATER', 'THE ICE IS OLD ➜').flat(120, 'moon').flat(420, 'ice').slope(900, 330, 'ice').flat(360, 'ice').flat(200, 'moon');
  b.slope(1500, 760, 'moon').flat(300, 'moon');                                                                         // down to the very bottom
  b.portal(3000); b.flat(460, 'moon').cp(9).flat(60, 'moon').sign('ONE GIANT LEAP', 'DO NOT LOOK DOWN ➜').flat(120, 'moon');
  b.slope(1300, 620, 'moon').flat(80, 'moon'); J(2, 460, 135, 190, 2600, 54); b.flat(300, 'moon'); b.cp();                       // the leap: about four seconds up there
  b.flat(200, 'moon'); for (const h of [150, 190, 230]) b.drop(h, 'rock').flat(560, 'rock');                             // giant steps down
  b.flat(120, 'moon'); b.cp(); b.bumps(420, 'rock').flat(180, 'moon').slope(620, -230, 'moon').flat(100, 'rock'); J(3, 250, 105, 120, 1100);
  b.flat(200, 'moon').hills(800, 26, 5, 'moon').flat(240, 'moon');
  const T = b.finish(900, 'moon'); T.M.skies = [[-1e9, 'moon'], [T.M.portals[0].x + 1600, 'synth']]; return T;
}
// Moonshot's jumps, measured the same way: two on Earth, two on the moon, one back home
const SHOT = [{ vx: 10.43, vy: -5.55, hang: 80 }, { vx: 17.08, vy: -10.15, hang: 95 }, { vx: 17.03, vy: -11.23, hang: 170 }, { vx: 7.27, vy: -7.21, hang: 230 }, { vx: 13.32, vy: -7.51, hang: 100 }];
function buildMoonshot() {
  // night on Earth with the moon in the sky. Climb the mountain, take the portal, and you're ON the moon with the Earth in the sky and hardly any gravity.
  // Then a second portal drops you back home in time for sunrise
  const b = makeTrackBuilder(), J = (n, len, h, clear, out, t, deg = 0) => { b.ramp(len, -h, t); const k = SHOT[n]; b.lander(k.vx, k.vy, k.hang, clear, out, t, 0, 0, 0, 0, deg); };
  b.world('tropic', 1);
  b.flat(480, 'road').sign('MOONSHOT', 'NEXT STOP: UP THERE ➜').flat(300, 'dirt').hills(700, 20, 3, 'grass').flat(160, 'dirt').slope(900, 240, 'dirt').flat(260, 'dirt');
  J(0, 240, 80, 60, 800, 'dirt'); b.flat(200, 'dirt').cp().flat(160, 'dirt').bridge(420).slope(900, -260, 'grass').flat(160, 'rock').log(16).flat(160, 'rock').slope(1200, 380, 'dirt').flat(300, 'dirt');
  J(1, 260, 90, 70, 1000, 'dirt'); b.flat(200, 'dirt').cp().flat(100, 'dirt').slope(1100, -300, 'dirt').flat(200, 'rock').sign('LAUNCH SITE', 'KEEP GOING ➜').flat(320, 'road');
  b.portal(1500); b.world('moon', 0.35); b.flat(460, 'moon').cp(9).flat(120, 'moon').sign('THE MOON', 'MIND YOUR HEAD ➜').flat(200, 'moon');
  b.slope(1100, 200, 'moon').flat(320, 'moon'); J(2, 260, 90, 90, 1100, 'moon', 50); b.flat(220, 'moon').cp().hills(1300, 30, 5, 'moon').flat(200, 'moon').slope(600, -200, 'moon').flat(120, 'rock').slope(1500, 330, 'moon').flat(420, 'moon');
  J(3, 340, 120, 130, 1600, 'moon', 50); b.flat(240, 'moon').cp().flat(160, 'moon').bumps(360, 'rock').flat(160, 'moon').hills(900, 36, 3, 'moon').sign('EARTH', 'HOME TIME ➜').flat(420, 'moon');
  b.portal(1800); b.world('tropic', 1); b.flat(460, 'dirt').cp(9).flat(200, 'dirt').slope(1000, 300, 'grass').flat(300, 'dirt');
  J(4, 260, 90, 80, 1100, 'dirt'); b.flat(200, 'dirt').cp().flat(200, 'dirt').hills(800, 24, 4, 'grass').flat(160, 'dirt').bridge(420).slope(1000, 380, 'grass').flat(300, 'dirt');
  const T = b.finish(900, 'dirt'), W = T.M.worlds; T.M.skies = [[-1e9, 'snownight'], [W[1].x, 'moon'], [W[2].x, 'morning']]; T.M.bigMoon = true; return T;
}
function buildDropZone() {
  // out the back of the cargo plane: a whole mountain of drops that build speed into huge gaps,
  // each one caught by a long ski-jump lander shaped to the flight (see lander() in physics.js)
  const b = makeTrackBuilder(), J = DZ.jumps;
  b.vterm(DZ.vt).airStart(DZ.plane.oy, DZ.plane.vx, DZ.plane.vy).flat(200, 'snow');   // a little summit under the plane (you respawn up here and get dropped again)
  b.lander(DZ.plane.vx, DZ.plane.vy, DZ.plane.hang, DZ.plane.clear, DZ.plane.out, 'snow', DZ.plane.oy, 80).flat(140, 'snow').sign('DROP ZONE', 'SEND IT ➜').cp(22).flat(60, 'snow');
  J.forEach((j, n) => {
    b.ramp(j.kLen, -j.kH, 'snow');   // each landing's run-out feeds straight into the next kicker: the drops are the speed
    b.lander(j.vx, j.vy, j.hang, j.clear, j.out, 'snow').flat(n === J.length - 1 ? 60 : 160, n === 1 ? 'ice' : 'snow');
    if (n < J.length - 1) b.cp(22);   // rolling restarts: from a standstill you can't make the next jump (riders come through here at about 30)
  });
  return b.finish(900, 'snow');
}
// Drop Zone's numbers: take-off speeds (px per frame) measured with a test rider, hang time in frames (60 = 1 s)
const DZ = { vt: 28,
  plane: { oy: 220, vx: 21, vy: -2, hang: 150, clear: 300, out: 1500 },
  jumps: [
    { kLen: 220, kH: 100, vx: 18.8, vy: -15.1, hang: 105, clear: 180, out: 1100 },
    { kLen: 240, kH: 115, vx: 17.6, vy: -15.8, hang: 112, clear: 190, out: 1200 },
    { kLen: 260, kH: 130, vx: 17.6, vy: -16.3, hang: 120, clear: 210, out: 1300 }
  ] };

function buildSkippingStone() {
  // a sunset run down through the lagoons: huge kickers with shaped landers that run out onto lakes,
  // a cliff jump onto flat water (skip, skip, skim), and the biggest one last
  const b = makeTrackBuilder(), K = SKS.kick;
  b.flat(420, 'road').sign('SKIPPING STONE', 'HIT THE WATER FAST ➜');
  // 1: drop in, kick, land on the shaped sand lander, and the run-out carries you across the first lake
  b.slope(SKS.in1, SKS.dr1, 'dirt').flat(40, 'dirt').ramp(K[0].len, -K[0].h, 'dirt');
  b.lander(K[0].vx, K[0].vy, K[0].hang, K[0].clear, K[0].out, 'sand').flat(40, 'sand').pond(SKS.lake1).flat(160, 'sand');
  b.cp(26);
  // 2: the skip: off a cliff kicker and down flat onto a long lake - come in fast and flat and you bounce like a stone
  b.slope(SKS.in2, SKS.dr2, 'dirt').flat(40, 'dirt').ramp(K[1].len, -K[1].h, 'rock').gap(SKS.gap2, 300, SKS.fall2, false).pond(SKS.lake2).flat(160, 'sand');
  b.cp();
  // 3: the big one: a long drop, the biggest kicker, a long lander onto the lagoon chain
  b.slope(SKS.in3, SKS.dr3, 'dirt').flat(40, 'dirt').ramp(K[2].len, -K[2].h, 'dirt');
  b.lander(K[2].vx, K[2].vy, K[2].hang, K[2].clear, K[2].out, 'sand').flat(40, 'sand').pond(SKS.lake3).flat(50, 'sand').slope(180, 45, 'sand').pond(SKS.lake3b).flat(140, 'sand');   // a dip between the lagoons gives you back your speed
  b.cp();
  // 4: rollers along the clifftops, then a long lagoon to skim
  b.hills(SKS.roll, 24, 3, 'grass').slope(SKS.in4, SKS.dr4, 'dirt').flat(40, 'sand').pond(SKS.lake4).flat(220, 'sand');
  b.cp();
  // 5: THE BIG ONE - a giant drop-in, the mega kicker off the sea cliffs, and the ocean updraft holds you up for five seconds
  b.flat(160, 'dirt').sign('THE BIG ONE', 'RIDE THE SEA WIND ➜').slope(SKS.in5, SKS.dr5, 'dirt').flat(60, 'dirt').ramp(K[3].len, -K[3].h, 'dirt');
  b.lander(K[3].vx, K[3].vy, K[3].hang, K[3].clear, K[3].out, 'sand', 0, 0, K[3].lift, K[3].floor).flat(40, 'sand').pond(SKS.sea).flat(200, 'sand');
  return b.finish(900, 'sand');
}
// Skipping Stone's numbers (take-off speeds in px per frame, measured with a test rider; hang in frames)
const SKS = {
  in1: 800, dr1: 330, in2: 1000, dr2: 170, in3: 1300, dr3: 480,
  lake1: 700, gap2: 300, fall2: 200, lake2: 1700, lake3: 500, lake3b: 340,
  roll: 700, in4: 700, dr4: 260, lake4: 1100, in5: 2600, dr5: 1500, sea: 1800,
  kick: [
    { len: 200, h: 85, vx: 10.2, vy: -7.2, hang: 85, clear: 120, out: 950 },
    { len: 260, h: 35 },
    { len: 240, h: 110, vx: 17.2, vy: -14.9, hang: 92, clear: 140, out: 1450 },
    { len: 520, h: 170, vx: 24.3, vy: -16.1, hang: 300, clear: 260, out: 3200, lift: 0.72, floor: 750 }
  ] };

function buildGauntlet() {
  // THE GAUNTLET: a proper Trials track - throttle control and body lean, not speed.
  // Junkyard -> quarry -> logging road -> construction site, checkpoints close together for retries.
  const b = makeTrackBuilder();
  b.flat(480, 'road').sign('THE GAUNTLET', 'JUNKYARD ➜').flat(160, 'dirt');
  // --- the junkyard ---
  b.tires(1, 1).flat(140, 'dirt').tires(2, 1).flat(150, 'dirt');                                   // warm up: single tires
  b.tires(2, 1).tires(2, 2).tires(2, 3).tires(2, 2).tires(2, 1).flat(180, 'dirt');                // a tire staircase up and down (two tires a step)
  b.cp();
  b.tires(1, 1).car().flat(220, 'dirt').car(true).flat(140, 'dirt');                                  // up onto a wreck, off, over a crushed one
  b.tires(1, 1).tires(1, 2).car().car().flat(160, 'dirt');                                         // two wrecks nose to tail: ride the roofs
  b.cp();
  b.car(true).tires(2, 2).tires(2, 3).flat(220, 'dirt').tires(2, 1).flat(160, 'dirt');             // the crusher pile
  b.cp();
  // --- the quarry ---
  b.flat(120, 'rock').sign('THE QUARRY', 'BOULDERS ➜').boulder(30).flat(70, 'rock').boulder(44).flat(90, 'rock');
  b.boulder(28).boulder(38).boulder(30).flat(140, 'rock');                                         // a boulder field
  b.stairs(4, -17, 110, 'rock').flat(80, 'rock').boulder(46).flat(60, 'rock').slope(360, 150, 'rock').flat(120, 'rock');   // rock step-ups, the big one, down
  b.cp();
  b.bumps(260, 'rock').flat(60, 'rock').boulder(36).flat(40, 'rock').boulder(46).flat(160, 'rock');
  b.cp();
  // --- the logging road ---
  b.flat(120, 'dirt').sign('LOGGING ROAD', 'TIMBER ➜').logpile(2, 90).flat(260, 'dirt').log(18, 'log').flat(120, 'dirt').log(22, 'log').flat(140, 'dirt');
  b.logpile(3, 130).slope(280, 90, 'dirt').flat(160, 'dirt');                                     // up the plank, over the pile, drop onto the slope
  b.log(16, 'log').flat(50, 'dirt').log(20, 'log').flat(50, 'dirt').log(16, 'log').flat(160, 'dirt');   // rolling logs
  b.slope(240, -70, 'dirt').logpile(2, 80).slope(220, 60, 'dirt').flat(200, 'dirt').logpile(3, 120).slope(320, 150, 'dirt').flat(140, 'dirt');
  b.cp();
  // --- the construction site ---
  b.flat(120, 'road').sign('CONSTRUCTION SITE', 'HARD HATS ➜').pipe(16).flat(90, 'road').pipe(18).flat(140, 'road');
  b.beam(300, 44, 110).flat(200, 'road').crate(50, 20).flat(150, 'road');                       // up a plank onto the I-beam, along it, off the end
  b.cp();
  b.slope(170, -40, 'dirt').slope(170, 40, 'dirt').flat(80, 'dirt').pipe(17).flat(130, 'dirt').pipe(17).flat(140, 'dirt');   // a dirt mound, two pipes                // a dirt pile, two pipes side by side
  b.stairs(5, -16, 70, 'road').flat(80, 'road').beam(240, 30, 80).slope(240, 110, 'road').flat(180, 'road');   // the scaffold: up the steps, along a beam, down
  b.crate(50, 20).flat(70, 'road').crate(60, 20).flat(180, 'road');
  b.cp();
  b.tires(1, 1).flat(120, 'road').car(true).flat(160, 'road').pipe(18).flat(120, 'road').boulder(36).flat(220, 'road');   // one of everything to finish
  return b.finish(900, 'road');
}

function buildRattler() {
  // desert whoops and flat landings: everything here is trying to shake the bike to bits. Long travel soaks it up
  const b = makeTrackBuilder(), t = 'sand';
  const ledge = fall => { (b.M.hucks = b.M.hucks || []).push({ x1: b.x, x2: b.x + 90, land: b.y + fall }); return b.drop(fall, 'dirt'); };   // (tells the robots to commit)
  const huck = (len, h, fall, out) => { b.ramp(len, -h, 'dirt'); return ledge(fall).flat(out, 'dirt'); };   // off a ledge, down onto the FLAT: no landing ramp
  b.flat(480, 'road').sign('THE RATTLER', 'HOLD ON TIGHT ➜');
  const whoops = (n, h, dy = 0) => b.hills(n * 128, h, n, t, dy);                                       // n of them, this high
  whoops(8, 9).flat(200, t);
  huck(200, 60, 150, 620); b.cp();
  whoops(10, 11).flat(140, t).bumps(420, 'rock').flat(200, 'dirt');
  huck(240, 80, 230, 760); b.cp();
  for (const h of [9, 11, 13, 15]) whoops(4, h);                                                       // the rattle: every set bigger than the last
  b.flat(260, 'dirt').sign('SNAKE STAIRS', 'STEP DOWN ➜');
  for (let i = 0; i < 4; i++) { b.flat(300, 'rock'); ledge(60 + i * 12); }                           // four ledges, each a bit further down
  b.flat(420, 'rock'); b.cp();
  whoops(12, 12, 240).flat(160, t);                                                                    // whoops downhill, flat out
  b.flat(200, 'dirt').slope(760, -150, 'dirt').flat(160, 'dirt'); huck(280, 100, 320, 1000); b.cp();                     // the big one
  whoops(8, 11).flat(80, t).bumps(340, 'rock').flat(80, t); whoops(10, 13);                            // and the tail end, when you're tired
  return b.finish(900, 'sand');
}
function buildWidowmaker() {
  // hill climbs that keep kicking the front wheel up: rock steps and kickers in the middle of the climb, while you're flat on the gas.
  // Tested with robots: a longer swingarm really does crash less here. (Plain steep hills don't care: those are all about power)
  const b = makeTrackBuilder();
  const steps = (n, run, rise, step) => { for (let i = 0; i < n; i++) b.straight(run, -rise, 'dirt').straight(20, -step, 'rock'); return b; };          // climb, rock step, climb, rock step...
  const kicks = (n, run, rise, h) => { for (let i = 0; i < n; i++) b.straight(run, -rise, 'dirt').ramp(72, -h, 'dirt').flat(270, i % 2 ? 'grass' : 'dirt'); return b; };   // a kicker at the top of each pitch, onto a shelf
  const down = (len, dy, t = 'grass') => b.flat(200, 'grass').slope(len, dy, t).flat(240, 'dirt');
  b.flat(480, 'road').sign('WIDOWMAKER', 'KEEP IT DOWN ➜').slope(200, -30, 'dirt').flat(160, 'dirt');
  steps(4, 170, 62, 18); down(620, 270); b.cp();                                                            // hill one: small steps
  kicks(3, 270, 130, 52); down(700, 380); b.cp();                                                           // hill two: shelves
  steps(7, 160, 72, 26); b.flat(200, 'rock'); down(820, 560, 'dirt'); b.cp();                               // hill three: the staircase
  b.sign('KICKERS', 'LEAN FORWARD ➜').flat(200, 'dirt'); for (let i = 0; i < 4; i++) b.ramp(96, -46, 'dirt').slope(70, 46, 'dirt').flat(360, 'dirt'); b.cp();
  b.sign('THE WIDOWMAKER', 'DO NOT STOP ➜').flat(220, 'dirt'); steps(5, 160, 78, 26); b.flat(240, 'rock'); kicks(3, 280, 155, 60); steps(5, 150, 80, 30); b.flat(360, 'grass');   // the big one, all of it together
  b.cp(); b.slope(1900, 1080, 'grass').flat(240, 'dirt').ramp(220, -80, 'dirt').slope(520, 300, 'dirt').flat(200, 'dirt');                    // and all the way back down in one go
  return b.finish(900, 'dirt');
}
function buildRedline() {
  // a night drag strip through the city: long straights, speed traps, and jumps that go further the faster you hit them
  const b = makeTrackBuilder(), trap = () => { b.sign('SPEED TRAP', 'SMILE ➜'); (b.M.traps = b.M.traps || []).push({ x: b.x, y: b.y }); return b; };
  const table = (gap, h) => b.ramp(150, -h, 'hwy').flat(gap, 'hwy').slope(260, h, 'hwy');                     // clear the top if you're quick enough
  b.flat(480, 'hwy').sign('REDLINE', 'HOLD IT FLAT ➜').flat(2300, 'hwy'); trap().flat(300, 'hwy'); b.cp();
  table(240, 40).flat(1300, 'hwy'); table(360, 46).flat(1500, 'hwy'); b.cp(12);
  b.slope(520, -150, 'hwy').flat(700, 'hwy').ramp(150, -44, 'hwy').gap(150, 420, 80, false, true).flat(1700, 'hwy'); trap().flat(200, 'hwy'); b.cp();   // up onto the flyover, over the missing span
  b.hills(1500, 24, 2, 'hwy').flat(600, 'hwy'); table(460, 52).flat(900, 'hwy').slope(620, 170, 'street').flat(300, 'street'); b.cp(14);
  b.sign('LAST STOPLIGHT', 'FINAL PULL ➜').flat(3700, 'street'); trap().flat(260, 'street');
  return b.finish(1300, 'street');
}
function buildFurnace() {
  // long smooth climbs that only care about one thing: how hard it pulls. No ledges, no tricks. Keep a turbo spooled, save the bottle for the end
  const b = makeTrackBuilder(), climb = (len, deg, t = 'rock') => b.straight(len, -len * Math.tan(deg * Math.PI / 180), t);
  const run = (len, t = 'dirt') => b.flat(len, t), down = (len, dy) => b.flat(180, 'rock').slope(len, dy, 'dirt');
  b.flat(480, 'road').sign('THE FURNACE', 'BRING HORSEPOWER ➜').flat(400, 'dirt');
  climb(620, 26); down(560, 240); run(420); b.cp();                                                    // warm-up
  climb(760, 31); down(700, 390); run(460); b.cp();
  climb(420, 30); run(170, 'rock'); climb(420, 31); run(170, 'rock'); climb(420, 32); down(900, 640); run(480); b.cp();   // three pitches with hardly any run-up: pure pull
  b.sign('THE CHIMNEY', 'DO NOT LIFT ➜').flat(300, 'dirt'); climb(980, 32); down(860, 500); run(520); b.cp();
  b.sign('THE FURNACE', 'EVERYTHING IT HAS ➜').flat(300, 'dirt'); climb(500, 30); run(220, 'rock'); climb(620, 32); run(220, 'rock'); climb(420, 34); b.flat(420, 'rock');
  b.cp(); b.slope(2600, 900, 'dirt').flat(400, 'dirt').hills(900, 14, 2, 'dirt').flat(200, 'dirt');
  return b.finish(900, 'dirt');
}
function buildPlunge() {
  // four giant drops, then a portal in the cliff at the bottom throws you back out at the top to dive again. Made in the level editor (MY LEVEL 2),
  // so the numbers are the editor's. Each drop takes you down through a layer of cloud into different weather (skies, below)
  const b = makeTrackBuilder(), skies = [[-1e9, 'golden']], sky = (n, back) => skies.push([b.pos().x - back, n]);
  const dive = (vx, vy, out, deg) => b.lander(vx, vy, 90, 130, out, 'dirt', 0, 0, 0, 0, deg), two = () => {   // drops two and three: also the second time round
    b.gap(900, 660, 360, false); dive(34.53, 0.1, 3500, 47); b.cp().flat(660, 'dirt').slope(2800, 1120, 'dirt'); b.gap(900, 780, 480, false); dive(33.07, 0.31, 3500, 47);
  };
  b.flat(480, 'road').sign('THE PLUNGE', 'HOLD ON ➜').flat(280, 'dirt').slope(500, 120, 'dirt').ramp(200, -80, 'dirt').hills(1040, 26, 3, 'dirt', -400).flat(400, 'dirt');
  b.gap(340, 560, 260, false); dive(10.72, 0.33, 1450, 73); sky('sunset', 500); b.flat(60, 'dirt').cp(30).flat(340, 'dirt');
  const top = b.pos().y; two(); sky('storm', 2600); b.flat(120, 'dirt');
  b.gap(900, 900, 600, false); dive(33.99, 11.66, 3500, 47); b.flat(420, 'dirt');
  b.portal(b.pos().y - top); sky('snownight', 1400); b.flat(420, 'dirt').cp(34).flat(60, 'dirt');   // (a rolling restart, so you always have the speed for the jump)
  two(); sky('morning', 1500); b.cp().flat(120, 'dirt').bridge(400).flat(80, 'dirt').sign('ROCK BOTTOM', 'MIND THE JUNK ➜').flat(60, 'dirt');
  b.hills(2060, 26, 3, 'dirt', -380).hills(940, 26, 3, 'dirt', -340).bridge(400); b.gap(300, 480, 180, false); b.hills(900, 26, 3, 'dirt', -210).bridge(400);
  for (let i = 0; i < 3; i++) b.flat(60, 'dirt').log(16).flat(60, 'dirt');
  b.flat(60, 'dirt').cp().flat(60, 'dirt').stairs(4, 24, 60).stairs(4, 24, 60).bridge(400);
  b.boulder(24).beam(260, 40, 100).stump(18).boulder(24).car(false).tires(1, 1).logpile(2, 90).stump(18).crate(50, 30).beam(260, 40, 100);
  b.lander(13 * Math.cos(0.5), -13 * Math.sin(0.5), 90, 130, 900, 'dirt').drop(120, 'dirt').gap(330, 610, 310, false);
  const T = b.finish(800, 'dirt'); T.M.skies = skies; return T;
}
function buildFrostbitePass() {
  // over the mountain: snow grips almost like dirt; the blue ice doesn't: no traction to climb, no brakes to stop
  const b = makeTrackBuilder(), table = (h, top) => b.ramp(120 + h, -h, 'snow').flat(top, 'snow').slope(180 + h * 2, h, 'snow').flat(220, 'snow');
  b.flat(480, 'road').sign('FROSTBITE PASS', 'ICE AHEAD ➜').flat(240, 'snow');
  b.slope(300, -90, 'snow').flat(200, 'snow').log(14).flat(200, 'snow');
  b.flat(300, 'ice').flat(200, 'snow');                                       // a frozen puddle: go easy on the gas
  b.cp();
  b.slope(400, -140, 'snow').flat(160, 'ice').slope(300, -100, 'snow').flat(160, 'snow');   // an icy step halfway up the climb: carry your speed
  b.slope(600, 240, 'ice').flat(300, 'ice').ramp(150, -60, 'snow').slope(420, 170, 'snow').flat(200, 'snow');   // sheet ice downhill: the brakes won't save you
  b.cp();
  b.sign('SNOW DRIFTS', 'HOP, HOP ➜').bridge(340).flat(180, 'snow'); table(40, 220); table(52, 250); b.log(12).flat(180, 'snow');   // over the stream and two big drifts
  b.cp();
  b.bumps(300, 'rock').flat(160, 'snow').drop(80).flat(200, 'snow');
  b.sign('FROZEN LAKE', 'DO NOT TOUCH THE BRAKES ➜').ramp(160, -70, 'snow').flat(60, 'snow').slope(260, 90, 'snow').flat(700, 'ice').log(12).flat(200, 'snow');   // jump onto the frozen lake
  b.cp();
  b.sign('THE BIG CLIMB', 'KEEP IT MOVING ➜'); for (let i = 0; i < 4; i++) { b.slope(220, -72, 'snow').flat(120, i % 2 ? 'ice' : 'snow'); }
  b.slope(260, -70, 'rock').flat(240, 'snow');
  b.cp();
  b.sign('THE SKI RUN', 'POINT IT DOWN ➜').slope(900, 420, 'snow').hills(900, 24, 3, 'snow').flat(160, 'snow').ramp(200, -58, 'snow').flat(320, 'snow').slope(560, 170, 'snow').flat(240, 'snow');   // the long way down, rollers and all
  b.cp();
  b.sign('ICE ALLEY', 'SNOW, ICE, SNOW, ICE ➜'); for (const L of [180, 240, 300]) b.flat(L, 'ice').slope(200, -34, 'snow').slope(260, 60, 'snow').flat(90, 'snow');
  b.cp(13);
  b.slope(340, 110, 'snow').flat(160, 'snow').sign('HALF-FROZEN FALLS', 'FULL GAS ➜').ramp(170, -46, 'snow').gap(150, 250, 50, false).slope(420, 110, 'snow').flat(260, 'snow');
  b.cp();
  b.hills(800, 30, 2, 'snow').slope(300, -80, 'snow').flat(120, 'ice').slope(400, 160, 'snow').flat(200, 'snow').bridge(400).flat(200, 'snow');
  b.cp();
  b.sign('LAST ONE DOWN', 'IS A SNOWMAN ➜').slope(700, 260, 'snow').flat(200, 'snow').ramp(190, -56, 'snow').flat(280, 'snow').slope(480, 130, 'snow').flat(300, 'snow');
  return b.finish(900, 'snow');
}

function buildTempleTiers() {
  // two climbs (beta tester idea): jump UP from tier to tier. Miss a jump and you fall: back to the bottom of the climb you're on.
  // Between them there's a courtyard high up on the first temple, and a checkpoint, so you never have to do the first climb twice
  const b = makeTrackBuilder(), climbs = [];
  b.flat(480, 'road').sign('TEMPLE TIERS', 'JUMP UP · DON\'T FALL').flat(200, 'dirt');
  b.hills(600, 20, 1.5, 'dirt').flat(120, 'dirt').stairs(5, -12, 48, 'rock').flat(160, 'rock').pond(240, 60).flat(120, 'rock').slope(320, 90, 'dirt').bridge(320).flat(200, 'dirt');   // the temple garden
  // [gap, rise above the last kicker's lip, length, water?]: water tiers have to be skimmed at speed (slow down and you sink: back to the bottom)
  const climb = (tiers, name, sub) => {
    b.cp().sign(name, sub).flat(460, 'dirt'); const c = { x: b.x - 260, cp: b.M.checkpoints.length - 1, from: b.x - 700 }; b.ramp(140, -60, 'dirt'); let x = b.x + 95, y = b.y - 22, lipY = y; b.drop(60).flat(120, 'dirt');
    tiers.forEach(([gap, rise, len, water], i) => { if (i) { x += gap; y = lipY - rise; } b.tier(x, y, len, 120, 45, 'tier', !!water); lipY = y - 45; x += len; });
    c.to = x + 100; c.y = lipY - 18; climbs.push(c); return c;
  };
  const one = climb([[0, 0, 420], [95, 12, 380], [100, 16, 420, 1], [100, 14, 340], [100, 20, 340], [102, 16, 420, 1]], 'FIRST TEMPLE', 'SIX TIERS ➜');
  b.flat(one.to - b.x, 'pit').drop(one.y - b.y).flat(500, 'rock');                                                                      // the first summit is solid ground again
  b.cp();
  b.sign('THE COURTYARD', 'CATCH YOUR BREATH ➜').bridge(360).flat(160, 'rock').pond(300, 70).flat(180, 'terrace').stairs(6, -12, 48, 'rock').flat(200, 'rock').slope(300, 72, 'grass').hills(600, 18, 2, 'grass').log(12).flat(200, 'dirt');
  const two = climb([[0, 0, 400], [95, 14, 360], [100, 16, 420, 1], [100, 20, 320], [105, 16, 440, 1], [112, 22, 320], [110, 18, 420, 1], [115, 24, 300]], 'SECOND TEMPLE', 'EIGHT TIERS TO THE TOP ➜');
  const sx = two.to, sy = two.y;            // the summit
  b.platform(sx, sy, 1100, 'tier');
  b.flat(sx + 1300 - b.x, 'pit');
  const tr = b.finish(300, 'dirt');
  tr.M.finish = sx + 420; tr.M.finishY = sy; tr.M.climbs = climbs; tr.M.climb = climbs[0]; tr.M.summit = { x: sx, y: sy };
  return tr;
}
function buildBalance() {
  // the wheelie challenge road: seven tests, each with a run-up, a start gate and an end gate. The rules for each are in js/wheelies.js.
  //   k = the test, x1..x2 = where it counts, n = what you have to reach, spots = painted hot strips the front wheel must not touch
  const b = makeTrackBuilder(), list = b.M.chal = [];
  const zone = (k, n, sign, sub, run, lay) => { b.sign(sign, sub).flat(run, 'road'); const z = { k, n, x1: b.x, y: b.y }; lay(z); z.x2 = b.x; list.push(z); b.flat(260, 'road').cp(); };
  b.flat(480, 'road').sign('BALANCE POINT', 'FRONT WHEEL UP ➜').flat(200, 'road').cp();
  zone('hold', 3, 'HOLD IT', '3 SECONDS UP ➜', 260, () => b.flat(3000, 'road'));
  zone('hot', 0, 'HOT ROAD', 'KEEP THE FRONT OFF IT ➜', 420, z => { z.spots = []; for (const w of [260, 380, 520]) { b.flat(120, 'road'); z.spots.push([b.x, b.x + w]); b.flat(w + 420, 'road'); } });
  zone('roll', 0, 'ROLLERS', 'FLAG TO FLAG, ONE WHEEL ➜', 620, () => b.hills(1500, 11, 3, 'dirt'));
  zone('kerb', 0, 'KERB CRAWL', 'UP THE KERBS, ONE WHEEL ➜', 620, () => { for (let i = 0; i < 3; i++) b.stairs(1, -10, 240, 'road'); b.slope(420, 30, 'road'); });
  zone('trap', 36, 'SPEED TRAP', 'ON ONE WHEEL, FAST ➜', 300, z => { b.flat(1500, 'road'); z.trap = b.x; b.flat(60, 'road'); });
  zone('twelve', 1, "12 O'CLOCK", 'PAST 75°, HOLD 1 SECOND ➜', 260, () => b.flat(3600, 'road'));
  b.sign('OVER THE LINE', 'FINISH ON ONE WHEEL ➜').flat(700, 'road'); list.push({ k: 'line', n: 0, x1: b.x - 160, x2: b.x, y: b.y });
  return b.finish(900, 'road');
}

const TRACKS = [
  { id: 'first', name: 'FIRST RIDE', sub: 'SUPER EASY · KIDS · LITTLE JUMPS · THE ROLLERCOASTER', theme: 'tropic', build: buildFirstRide, gold: 1920, silver: 2520, rev: 2 },
  { id: 'palm', name: 'PALM VALLEY', sub: 'EASY · THREE WATERFALLS · HANGING BRIDGES · DEEP JUNGLE', theme: 'tropic', build: buildPalmValley, gold: 2520, silver: 3360, rev: 2 },
  { id: 'terrace', name: 'TERRACE CLIMB', sub: 'MEDIUM · THREE HILLSIDES · FLOODED PADDIES', theme: 'tropic', build: buildTerraceClimb, gold: 2400, silver: 3240, rev: 2 },
  { id: 'rock', name: 'ROCK GARDEN', sub: 'MEDIUM · BOULDERS · DRY RIVER · FALLEN TREES', theme: 'tropic', build: buildRockGarden, gold: 2400, silver: 3360, rev: 2 },
  { id: 'water', name: 'WATER SKIP', sub: 'MEDIUM · SKIM EIGHT LAKES · ISLAND HOP', theme: 'tropic', build: buildWaterSkip, gold: 2220, silver: 3000, rev: 2 },
  { id: 'kelingking', name: 'KELINGKING CLIFFS', sub: 'MEDIUM · DOWN THE RIDGE · TIDE POOLS · THE ARCH', theme: 'cliffs', build: buildKelingking, gold: 2040, silver: 2700, rev: 3 },
  { id: 'charm', name: 'CHARM CITY', sub: 'MEDIUM · HIGHWAY · FEDERAL HILL · THE HARBOR', theme: 'city', build: buildCharmCity, gold: 1830, silver: 2440, rev: 2 },
  { id: 'frost', name: 'FROSTBITE PASS', sub: 'MEDIUM · ICE · THE SKI RUN · HALF-FROZEN FALLS', theme: 'snow', build: buildFrostbitePass, gold: 2460, silver: 3300, rev: 2 },
  { id: 'moon', name: 'MOON BASE', sub: 'MEDIUM · LOW GRAVITY · BIG FLOATS', theme: 'moon', build: buildMoonBase, gold: 1380, silver: 1860 },
  { id: 'dark', name: 'DARK SIDE', sub: 'HARD · THE MOON AGAIN, WITH LESS GRAVITY · ICE CRATER · PORTAL · ONE GIANT LEAP', theme: 'moon', build: buildDarkSide, gold: 2520, silver: 3240 },
  { id: 'shot', name: 'MOONSHOT', sub: 'MEDIUM · RIDE TO THE MOON AND BACK · TWO PORTALS · TWO GRAVITIES', theme: 'tropic', build: buildMoonshot, gold: 2460, silver: 3180 },
  { id: 'drop', name: 'DROP ZONE', sub: 'HARD · OUT THE BACK OF A CARGO PLANE · HUGE AIR', theme: 'snow', build: buildDropZone, gold: 840, silver: 1020 },
  { id: 'skip', name: 'SKIPPING STONE', sub: 'HARD · HUGE JUMPS ONTO LAKES · SKIM, SKIP · 5 SECONDS OF AIR', theme: 'tropic', build: buildSkippingStone, gold: 1400, silver: 1700 },
  { id: 'gauntlet', name: 'THE GAUNTLET', sub: 'HARD · TRIALS · JUNKYARD · QUARRY · LOGS · CONSTRUCTION', theme: 'city', build: buildGauntlet, gold: 3000, silver: 3900 },
  { id: 'tiers', name: 'TEMPLE TIERS', sub: 'HARD · TWO TEMPLES · JUMP UP · SKIM THE WATER TIERS', theme: 'tropic', build: buildTempleTiers, gold: 2280, silver: 3600, rev: 2 },
  { id: 'coast', name: 'COASTAL TRAIL', sub: 'HARD · SNAKE RIDGE · THE WHOOPS · WINDY GAP · CLIFF DROP', theme: 'sunset', build: buildCoastalTrail, gold: 2700, silver: 3600, rev: 3 },
  { id: 'bigair', name: 'BIG AIR', sub: 'HARD · FIVE GIANT JUMPS · 6 SECONDS IN THE CANYON', theme: 'sunset', build: buildBigAir, gold: 1800, silver: 2200 },
  { id: 'doubles', name: 'CANYON DOUBLES', sub: 'HARD · THE TRIPLE · STEP-UPS · RHYTHM SECTION · TWO CANYONS', theme: 'sunset', build: buildCanyonDoubles, gold: 2640, silver: 3600, rev: 2 },
  { id: 'mega', name: 'MEGA RAMP', sub: 'HARD · THE TOWER · QUARTER PIPES · MEGA GAPS', theme: 'sunset', build: buildMegaRamp, gold: 1440, silver: 1800, rev: 3 },
  { id: 'plunge', name: 'THE PLUNGE', sub: 'HARD · GIANT DROPS THROUGH THE CLOUDS · A PORTAL BACK TO THE TOP · JUNK PILE', theme: 'tropic', build: buildPlunge, gold: 3300, silver: 4200 },
  { id: 'rattler', name: 'THE RATTLER', sub: 'HARD · DESERT WHOOPS · LEDGES · FLAT LANDINGS · BRING LONG TRAVEL', theme: 'sunset', build: buildRattler, gold: 1800, silver: 2400 },
  { id: 'widow', name: 'WIDOWMAKER', sub: 'HARD · HILL CLIMBS · ROCK STEPS · BRING A LONG SWINGARM', theme: 'tropic', build: buildWidowmaker, gold: 1920, silver: 2520 },
  { id: 'redline', name: 'REDLINE', sub: 'MEDIUM · NIGHT DRAG STRIP · SPEED TRAPS · ALL ABOUT TOP SPEED', theme: 'city', build: buildRedline, gold: 1800, silver: 2400 },
  { id: 'furnace', name: 'THE FURNACE', sub: 'HARD · LONG STEEP CLIMBS · ALL ABOUT PULLING POWER', theme: 'sunset', build: buildFurnace, gold: 1740, silver: 2400 },
  { id: 'jet', name: 'JETPACK JUNGLE', sub: 'SECRET · FIND THE JETPACK', theme: 'tropic', build: buildJetpackJungle, gold: 1050, silver: 1380 },
  { id: 'flips', name: 'FLIP SCHOOL', sub: 'PRACTICE · FLIPS & LANDINGS', theme: 'tropic', build: buildFlipSchool, gold: 0, silver: 0, mode: 'flips' },
  { id: 'wheelie', name: 'WHEELIE PARK', sub: 'PRACTICE · WHEELIES & TABLETOPS', theme: 'tropic', build: buildWheeliePark, gold: 0, silver: 0, mode: 'wheelie' },
  { id: 'balance', name: 'BALANCE POINT', sub: '7 WHEELIE CHALLENGES · HOT ROAD · ROLLERS · KERBS · 12 O\'CLOCK', theme: 'sunset', build: buildBalance, gold: 0, silver: 0, mode: 'stars' }
];
