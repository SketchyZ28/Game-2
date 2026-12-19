# Game-2 — Trials game (working title)

A side-view dirtbike trials game starring the Spare Parts Smash robots (placeholders until the kids' characters arrive).

**Play:** https://sketchyz28.github.io/Game-2/ (once GitHub Pages is on)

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

## Modes
- **Palm Valley**, **Coastal Trail**: race the clock. Every rider's best run rides along as a ghost (GHOSTS option on the bike screen).
- **Wheelie Park**: practice ground with long straights, rollers and three tabletops. Scored on the longest wheelie.

## Files
- `js/physics.js` — bike physics + track builder pieces
- `js/tracks.js` — the courses (add new ones here)
- `js/riders.js` — riders and bikes (stats 1–5) and how they're drawn
- `js/scenery.js` — background themes and the ground
- `js/input.js` — keyboard, touch, controllers, button setup
- `js/game.js` — menus, ghosts, leaderboard, HUD, main loop
