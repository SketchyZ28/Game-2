# Throttle Bots

Throttle Bots is a side-view dirtbike trials game starring the Spare Parts Smash robots (placeholders until the kids' characters arrive).

**Play:** https://sketchyz28.github.io/Game-2/ (once GitHub Pages is on)

## Moon Base

Low gravity (40%): you float about four times longer off the same kicker. Long jumps into crater bowls, a rolling crater field and one giant moon jump with room for doubles. Earth hangs in the sky over the moon base.

## Frostbite Pass

Snow grips almost like dirt. The blue ice does not: about a third of the drive and a third of the braking. An icy step on the climb, a sheet-ice downhill and a frozen lake.

## Charm City (Baltimore)

Elevated highway into downtown Baltimore: long straights for wheelies, a broken overpass to jump, an exit ramp into rowhouse streets, and back up the on-ramp. Hold a wheelie past 75° for **12 O'CLOCK**: full gas, lean back, and cover the rear brake to pull it back down when it goes past the balance point. The rider rests a boot on the left-side brake pedal (red when braking).

## Install it as an app
- **iPhone / iPad (Safari):** open the link, tap **Share → Add to Home Screen**.
- **Android (Chrome):** open the link, tap **⋮ → Install app** (or Add to Home screen).
- **Computer (Chrome / Edge):** click the install icon in the address bar.

It opens full-screen like an app and works offline once it's been opened. When online it always loads the newest build.

## Controls (only 5 buttons)
| Action | Controller (default) | Keyboard | Touch |
|---|---|---|---|
| Gas | RT / ZR or A | ↑ / W | ▶ GAS |
| Brake | LT / ZL or B | ↓ / S | ■ BRAKE |

In the air: gas spins the rear wheel up and lifts the nose, letting off (engine braking) or braking drops it, just like a real bike.
| Lean forward / back | Left stick or d-pad | → ← / D A | ↻ ↺ |
| Back to checkpoint | X / Y / bumpers | R | ⟲ CHECKPOINT |
| Pause | Start / + | Esc / P | II |

**iPad / phone tilt:** turn on TILT TO LEAN under **TOUCH & TILT** on the title screen, then tip the top of the device away from you to lean forward, toward you to lean back (or pick STEERING WHEEL style). It centres itself at the start of every ride. With tilt on, the screen shows just big BRAKE (left) and GAS (right) buttons.

Any controller can be set up from **CONTROLLER SETUP**: press the button you want for each action. It's saved per controller.

## Tracks
First Ride (kids) · Palm Valley · Terrace Climb · Rock Garden · Water Skip · Kelingking Cliffs · Coastal Trail · Big Air · Canyon Doubles · Mega Ramp · The Plunge (four giant drops through changing skies, then a portal back to the top; made in the level editor) · Moonshot (from a night on Earth to the moon and back) · Dark Side (the moon with less gravity: ice crater, portal, one giant leap) · The Rattler (whoops and flat landings: likes long travel) · Widowmaker (hill climbs with rock steps: likes a long swingarm) · Jetpack Jungle (secret route) · Flip School (practice, scored on tricks) · Wheelie Park (practice, scored on the longest wheelie)

- **Water:** hit ponds fast and the bike skims across with a wake behind it. Too slow and you sink and get thrown off.
- **Jetpacks:** hidden kickers launch you to a jetpack. Lean back + gas to take off, gas in the air to fly, lean to steer. Fly through rings for fuel; avoid the saw drones.
- **Flips:** hold a lean in the air and the spin builds up. Every landing is graded (PERFECT / NICE / SKETCHY, with how many degrees off). Flip points only count if you land it.
- Every rider's best run rides along as a ghost (GHOSTS option on the bike screen).

- **Portals:** `b.portal(up, far)` in `js/tracks.js`. You come out as fast as you went in. The far end is always further along the track, so checkpoints, ghosts and race places still work.
- **Two worlds on one track:** `b.world(theme, gravity)` at the start and after each portal (Moonshot).
- **Changing skies:** `T.M.skies = [[from x, name], ...]`, with a layer of cloud where they meet.
- **Editor landings:** SLOPE and LENGTH keep the DEPTH; drag the yellow handle and the slope follows.
- **Top parts:** Baja fork and shock, swingarms to +12 in, a big turbo, and 120 V / 8000 W for the Zip. Bought with bolts only.

## Painted ground and views
- `js/paint.js`: real texture on every surface (packed dirt, sand ripples, wood grain, cracked road, rust), layers and buried rocks on the cut side, grass over the edges, rivers under the wooden bridges, waterfalls, wooden signs. Made by the graphics card once per track, then it is only pictures.
- `js/paint-bali.js`: the valley behind the tropical tracks. `js/paint-worlds.js`: the Kelingking cliffs, the snowy pass, the moon, the sunset canyons and Baltimore. Add another place with `Paint.VIEWS.<theme>`.
- Lakes: you can look into them from the side (light, fish, a stony bed), and light moves over the top.
- Dust hangs in the light behind you on dry ground (`js/grit.js`). Rain keeps it down.
- The switch is PAINTED GROUND & VIEWS, next to MUD & SPRAY. Without it, or on a device that can't do it, the old look comes back.
- First Ride, Palm Valley, Water Skip, Terrace Climb, Rock Garden, Frostbite Pass, Coastal Trail, Canyon Doubles and Temple Tiers are about three to four times as long now, so their old times and ghosts are set aside.

## Arcade mode
26 stages from First Ride to The Gauntlet. Beat one and the next unlocks, and some stages win you a part for your bike (`PRIZES` in `js/arcade.js`). GOAL sets what counts: just finish, silver or better (the default), or gold only. RIDE ANY TRACK still has everything open. The order is in `js/arcade.js`.

## Balance Point (wheelie challenges)
Seven tests on one road: hold it 3 seconds, keep the front off the hot strips, rollers, kerbs, a speed camera, past 75° for a second, and over the finish on one wheel. Four is silver, all seven in one ride is gold. Missed one? BACK TO CHECKPOINT puts you in front of it again. Under RIDE it stays locked until somebody holds a 5 second wheelie at Wheelie Park, or arcade mode gets that far (stage 8). The rules are in `js/wheelies.js`, the road is `buildBalance` in `js/tracks.js`.

## Bolts and the garage
Finishing pays bolts: longer tracks pay more, silver ×1.5, gold ×2, plus a bonus the first time you finish a track or reach a new medal, and 10 for every rider you beat on the couch or online. Spend them on parts. In the Workshop every part is free to try; to ride it on the tracks it has to be yours, bought or won in arcade mode. Prices and pay are in `js/garage.js`.

## Drag strip
In the Workshop: an eighth of a mile with lights, splits and a time slip. The screen shows how much time each part saves on top of what's fitted, worked out by a computer rider with the real physics. Your best run with each setup is kept under TIME SLIPS (`js/drag.js`).

## Dashboard
A speedometer with a rev ring, plus gas, brake and lean. SETTINGS > DASHBOARD has MPH or KM/H, a scrolling input trace, and the old SIMPLE boxes.

## Workshop
Chassis parts for every bike: long-travel fork and shock (the Zip MX gets a full-size fork), a +2 / +4 / +6 in swingarm, and rake up to 3° slacker or steeper. The bench shows rake, wheelbase, trail, travel and a 10 ft drop test, stock against yours. On the test track, **T**, **SELECT** or a tap on the label swaps between stock and your parts while you ride, and your other run rides along as a ghost. **MY PARTS** on the bike screen rides them on any track, with their own times and ghosts; in Couch Race the bike button steps through stock and + PARTS. Everything is open there and won one at a time in Arcade. Online is stock only.

## Engine parts
Gas bikes: air filter, race exhaust, cam, turbo (takes about a second to spool), nitrous (3 seconds a run). The Zip MX: battery (36 / 48 / 72 / 96 V) sets top speed, motor (650 to 5000 W) sets pull, and each limits the other; calibrated so 72 V + 5 kW does 56 mph. Nitrous / boost: right bumper, SPACE / N / SHIFT, or the button above GAS. In Couch Race: E, full stop, O. The dyno chart is in the workshop's ENGINE screen. Tracks for it: Redline (top speed) and The Furnace (pull).

## Couch race
1 to 4 players on one screen, with robots for empty seats. Every controller, three sets of keys (WASD+Q, arrows+/, IJKL+U) and the touch screen each get a rider. One camera or split screen. TRACK DEPTH is in SETTINGS.

## Race friends
**RACE FRIENDS** on the title screen: one person hosts and sends the code or link, up to 6 riders join from their own devices, at home or far away. Everyone needs the same build. Riders pass through each other. Devices link straight to each other; where a network blocks that, a relay is needed: put the address that hands out relay passes in `PASS_URL` at the top of `js/race.js`.

## Files
- `js/physics.js` — bike physics + track builder pieces
- `js/tracks.js` — the courses (add new ones here)
- `js/ground.js` — tyre-on-ground sounds, mixed per surface
- `js/wheels.js` — tyres, rims, spokes, discs and sprockets for each bike (colours and knob counts at the top). Outline thickness: `THIN` in `js/core.js`
- `js/riders.js` — riders and bikes (stats 1–5) and how they're drawn
- `js/koon.js` — Captain Koon: his character maker file, fur, tail, jetpack and lantern. `js/kit.js` is the character maker's drawing code, copied from Game-4 (made by its `tools/kit.py`), with `parts` added for the bikes. Copying it again means adding `parts` back
- `js/songs.js` — four songs from Ultimate Random Smashers: No Gravity, No Manners (Moon Base), First Draft Energy (Drop Zone), Have You Tried Turning It Off (The Gauntlet), Too Many Cooks (Skipping Stone, couch lobby)
- `js/shop.js` — the workshop, its parts and the test track
- `js/scenery.js` — background themes and the ground
- `js/depth.js` — the 2.5D look (drawing only; the ground line in the levels is the back edge of the track)
- `js/couch.js` — COUCH RACE: up to 4 on one screen, cups
- `js/robots.js` — how the robots think, their personalities and the three skill levels
- `js/runcode.js` — a ride as a text code (COPY RUN CODE on the results, WATCH A RUN CODE under GHOSTS & REPLAYS)
- `js/race.js` — RACE FRIENDS: lobby, countdown, live riders, results
- `js/input.js` — keyboard, touch, controllers, button setup
- `js/scores.js` — leaderboard rules (the same file goes in every game)
- `js/game.js` — menus, ghosts, leaderboard, HUD, main loop

## Mud, light and things to smash (`js/grit.js`)
Only drawing and sound: the physics, times, ghosts and share codes don't change. Clods and tyre tracks per surface, bikes that get dirty and wash off in water, long shadows from a low sun, reflections on ice and wet ground, a headlight on dark tracks, scenery blur at speed, sparks, roadblocks that burst, lens splats, and a rolling sound for every surface. `S` holds each surface's settings. Players choose in Settings > Mud & Spray.
