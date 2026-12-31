// =========================================================
// ARCADE.JS - arcade mode: 26 stages, easy to brutal. Beat a stage and the next one unlocks, and some of them win you a part (PRIZES).
// Kept apart from everything else: RIDE, couch and online still have every track open, and old medals don't count here.
// To change the order, or add a new track to it, edit ORDER.
// =========================================================
const Arcade = (() => {
  const ORDER = ['first', 'palm', 'water', 'terrace', 'rock', 'kelingking', 'charm', 'balance', 'frost', 'moon', 'redline', 'coast', 'shot', 'doubles', 'dark', 'drop', 'rattler', 'furnace', 'skip', 'jet', 'bigair', 'plunge', 'mega', 'tiers', 'widow', 'gauntlet'];
  // [stages beaten, part, how much, name]. The electric bike gets volts and watts instead of the engine parts
  const PRIZES = [[2, 'fork', 1, 'LONG-TRAVEL FORK'], [3, 'filter', 1, 'AIR FILTER (ZIP: 48 V)'], [4, 'arm', 2, '+2 IN SWINGARM'], [5, 'exh', 1, 'RACE EXHAUST (ZIP: 1500 W)'], [6, 'shock', 1, 'LONG-TRAVEL SHOCK'], [8, 'rake', 1, 'ADJUSTABLE RAKE'], [9, 'cam', 1, 'CAM (ZIP: 72 V, 3000 W)'], [10, 'arm', 4, '+4 IN SWINGARM'], [12, 'arm', 6, '+6 IN SWINGARM'], [14, 'turbo', 1, 'TURBO (ZIP: 96 V, 5000 W)'], [18, 'nos', 1, 'NITROUS']];
  const RANK = { BRONZE: 1, SILVER: 2, GOLD: 3 }, COL = ['#5a4a7a', '#d4884a', '#cfd8dc', '#ffd740'], GOALS = ['', 'JUST FINISH', 'SILVER OR BETTER', 'GOLD ONLY'];
  const fresh = () => ({ open: 1, goal: 2, medals: {}, v: 5 });
  let S = Object.assign(fresh(), { v: 1 }, Store.get('arcade', { v: 5 })), on = false, at = 0;
  for (const [v, id] of [[4, 'balance'], [3, 'redline'], [5, 'shot'], [5, 'dark'], [2, 'rattler'], [3, 'furnace'], [5, 'plunge'], [2, 'widow']]) if (S.v < v && S.open > ORDER.indexOf(id)) S.open++;   // stages added in the middle later on: nobody loses one they had opened
  S.open = Math.min(S.open, ORDER.length); if (S.v < 5) { S.v = 5; Store.set('arcade', S); }
  const def = i => TRACKS.find(t => t.id === ORDER[i]), medal = i => S.medals[ORDER[i]] || 0, beaten = i => i < S.open - 1 || (i === S.open - 1 && medal(i) >= S.goal);
  const champ = () => S.open === ORDER.length && beaten(ORDER.length - 1), save = () => Store.set('arcade', S);
  const count = () => S.open - 1 + (champ() ? 1 : 0), prizeAt = i => PRIZES.find(p => p[0] === i + 1);
  // open the next stage for as long as the last open one has a good enough medal
  function settle() { const was = S.open; while (S.open < ORDER.length && medal(S.open - 1) >= S.goal) S.open++; save(); return S.open > was; }
  const load = () => { const i = TRACKS.findIndex(t => t.id === ORDER[at]); if (i !== trackIdx) loadTrack(i); };
  const go = i => { at = (i + ORDER.length) % ORDER.length; load(); };
  const setGoal = d => { S.goal = (S.goal - 1 + d + 3) % 3 + 1; if (settle()) addPop('NEXT STAGE UNLOCKED!', '#76ff03', 90, 0.9); };
  const goalText = d => d.mode === 'stars' && S.goal > 1 ? `TO BEAT IT: ${S.goal === 2 ? Wheelies.SILVER + ' OF THE 7 CHALLENGES' : 'ALL 7 CHALLENGES'}` : S.goal === 1 ? 'TO BEAT IT: REACH THE FINISH' : S.goal === 2 ? `TO BEAT IT: ${fmt(d.silver)} WITH 3 FAULTS OR LESS` : `TO BEAT IT: ${fmt(d.gold)} WITH NO FAULTS`;
  const play = () => { if (at >= S.open) { addPop('LOCKED! BEAT STAGE ' + S.open + ' FIRST', '#ff8a65', 90, 0.9); Sound.blip(160, 0.2, 'sawtooth'); return; } openScreen('rider'); };
  function lock(x, y, k, col) { ctx.strokeStyle = col; ctx.lineWidth = 3 * k; ctx.beginPath(); ctx.arc(x, y - 5 * k, 6 * k, Math.PI, 0); ctx.stroke(); ctx.fillStyle = col; rr(x - 10 * k, y - 5 * k, 20 * k, 15 * k, 3 * k); ctx.fill(); ctx.fillStyle = '#120a00'; ctx.beginPath(); ctx.arc(x, y + 2 * k, 2.4 * k, 0, 7); ctx.fill(); }
  return {
    // (what the prizes so far add up to)
    won() { const w = { fork: 0, shock: 0, arm: 0, rake: 0, filter: 0, exh: 0, cam: 0, turbo: 0, nos: 0 }; for (const [n, k, v] of PRIZES) if (count() >= n) w[k] = Math.max(w[k], v); w.volt = w.filter + w.cam + w.turbo; w.watt = w.exh + w.cam + w.turbo; return w; },
    lock, PRIZES, count, get on() { return on; }, off() { on = false; }, get S() { return S; }, ORDER,
    open() { on = true; go(S.open - 1); openScreen('arcade'); },
    // a replay or run code can swap the track behind our back: put the stage's own track back before riding
    fix() { if (on) load(); },
    screen() {
      let armed = false;
      return { title: 'ARCADE MODE', sub: () => champ() ? '★ CHAMPION! EVERY STAGE BEATEN ★' : 'BEAT A STAGE TO UNLOCK THE NEXT ONE', back: () => openScreen('title'), rows: [
        { carousel: 'arcade', label: () => def(at).name, left: () => go(at - 1), right: () => go(at + 1), ok: play },
        { label: () => at < S.open ? 'PLAY STAGE ' + (at + 1) + ' ➜' : 'STAGE ' + (at + 1) + ' IS LOCKED', ok: play },
        { label: () => 'GOAL: ◀ ' + GOALS[S.goal] + ' ▶', left: () => setGoal(-1), right: () => setGoal(1), ok: () => setGoal(1), halves: true },
        { label: () => armed ? 'SURE? PRESS AGAIN TO LOCK THEM ALL' : 'START OVER', ok: () => { if (!armed) { armed = true; return; } armed = false; S = Object.assign(fresh(), { goal: S.goal }); save(); go(0); addPop('NEW GAME! STAGE 1', '#76ff03', 90, 0.9); } }
      ] };
    },
    card(x, y, w, h) {
      const d = def(at), cx = x + w / 2, shut = at >= S.open, m = medal(at);
      text(`STAGE ${at + 1} OF ${ORDER.length}`, cx, y + 20, 12, '#ff9100');
      text(d.name, cx, y + 48, 26, shut ? '#8a8fa8' : '#ffd740');
      if (shut) { lock(cx, y + h * 0.5 + 6, 1.25, '#8a8fa8'); text('BEAT STAGE ' + S.open + ' TO GET HERE', cx, y + h - 40, 12, '#b0a8c8'); const z = prizeAt(at); if (z && h > 165) text('★ WIN A PART: ' + z[3], cx, y + 72, 12, '#ffd740'); }
      else {
        if (h > 150) text(d.sub, cx, y + 68, 11, '#80deea');
        { const z = prizeAt(at); if (z && h > 165) text(count() >= z[0] ? 'PART WON: ' + z[3] : '★ WIN A PART: ' + z[3], cx, y + 90, 12, count() >= z[0] ? '#76ff03' : '#ffd740'); }
        text(goalText(d), cx, y + h - 62, 12, '#e0e0e0');
        text(m ? ['', 'BRONZE', 'SILVER', 'GOLD'][m] + ' MEDAL' + (beaten(at) ? ' · BEATEN!' : '') : beaten(at) ? 'BEATEN!' : 'NOT BEATEN YET', cx, y + h - 40, 14, m ? COL[m] : '#8a8fa8');
      }
      // the road map: one dot per stage
      const gap = Math.min(28, (w - 120) / ORDER.length), x0 = cx - gap * (ORDER.length - 1) / 2, yy = y + h - 17;
      ctx.lineWidth = 3; ctx.strokeStyle = '#2a2140'; ctx.beginPath(); ctx.moveTo(x0, yy); ctx.lineTo(x0 + gap * (ORDER.length - 1), yy); ctx.stroke();
      ctx.strokeStyle = '#ff9100'; ctx.beginPath(); ctx.moveTo(x0, yy); ctx.lineTo(x0 + gap * (S.open - 1), yy); ctx.stroke();
      ORDER.forEach((_, i) => {
        const px = x0 + i * gap, md = medal(i), r = i === at ? 8 : 5.5;
        ctx.fillStyle = i >= S.open ? '#2a2140' : md ? COL[md] : '#120a1e'; ctx.beginPath(); ctx.arc(px, yy, r, 0, 7); ctx.fill();
        ctx.strokeStyle = i === at ? '#ffffff' : i < S.open ? '#ff9100' : '#5a4a7a'; ctx.lineWidth = 2; ctx.stroke();
      });
    },
    // after a ride: keep the better medal, and see whether it opened the next stage
    result(entry, md) {
      if (!on || trackDef.id !== ORDER[at]) return null;
      const r = md ? RANK[md[0]] : 1, was = champ(), hit = r >= S.goal; S.medals[trackDef.id] = Math.max(medal(at), r);
      const opened = settle(), won = !was && champ(); if (opened || won) [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => Sound.blip(f, 0.16, 'triangle', 0.08), 200 + i * 130));
      const G = Garage.prizes(), mine = G.filter(g => !g.bolts), back = G.reduce((a, g) => a + g.bolts, 0); if (mine.length) addPop('NEW PART: ' + mine[mine.length - 1].p[3], '#ffd740', 150, 1);
      return { hit, won, part: mine.length ? 'NEW PART: ' + mine.map(g => g.p[3]).join(' + ') + '!' : back ? `YOU HAD THAT PART ALREADY: +${back} BOLTS` : '', stage: at + 1, line: won ? '★ YOU BEAT THE WHOLE GAME! ★' : opened ? 'UNLOCKED: ' + def(S.open - 1).name : hit ? 'STAGE BEATEN' : goalText(trackDef) };
    },
    results(R) {
      const more = at + 1 < S.open;
      const next = { label: () => 'NEXT STAGE: ' + def(at + 1).name + ' ➜', ok: () => { go(at + 1); openScreen('rider'); } }, again = { label: R.arc.hit ? 'RIDE AGAIN' : 'TRY AGAIN ➜', ok: () => startRide() };
      return { title: R.arc.won ? 'ARCADE CHAMPION!' : R.arc.hit ? `STAGE ${R.arc.stage} BEATEN!` : 'SO CLOSE!', back: () => openScreen('arcade'), rows: [
        ...(R.arc.hit ? (more ? [next, again] : [again]) : (more ? [again, next] : [again])),
        { label: 'NEXT RIDER', ok: () => openScreen('rider') },
        { label: 'WATCH REPLAY ▶', ok: () => lastRun && startReplay(lastRun, 'YOUR RUN', () => openScreen('results')) },
        { label: 'STAGE MAP', ok: () => openScreen('arcade') }
      ] };
    }
  };
})();
