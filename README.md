# The Painted Atlas

*Five painted exhibits, each shown twice — find every change to restore the echo.*

A cartographer's desk of painterly illustrations that runs in a desktop
browser from static files. Each exhibit is a procedurally painted scene —
layered atmospheric depth, directional light, tiled roofs, wood grain,
reflective water and glowing lanterns — shown as an **ORIGINAL** and
its **ECHO** in brass vitrines side by side. Somewhere between the two, 9 to
12 things quietly changed: a lighthouse beam goes out, a torii banner is
repainted, a cat leaves a rooftop, the moon changes its phase. Click a
change in either exhibit to ring it with a numbered badge on both — and
watch that spot on the ECHO fade back to its original form in a wash of
gold. Progress is visible in the painting itself: the beam relights, the
roof regains its colour, the cat comes home.

The desk itself is part of the game: REMAINING is a brass gauge dial, found
changes are wax-seal stamps on a perforated ticket, time falls through an
hourglass, scenes are pins on a parchment route map, and clearing an exhibit
earns a stamped certificate of survey.

## How to play

- **Click** a difference in either panel. Found changes get numbered twin
  rings, a score popup, and the ECHO spot restores to the original.
- **REMAINING** counts what is still hiding. Find them all before the
  hourglass runs out.
- **Combo**: finds within 7 seconds of each other multiply your points
  (x2, x3, ...). A wrong click costs 5 seconds and breaks the combo.
- **H** or the HINT tag pulses one unfound change on both panels
  (3 per exhibit, -150 points each).
- **M** or the LENS tag toggles a 1.9x past-view lens that follows the
  mouse: over the ECHO it reveals the ORIGINAL painting beneath.
- **1-5** jump to an exhibit, **R** restarts, **Esc** returns to the route map.
- Clearing an exhibit awards 1-3 stars (time left, mistakes, hints) and
  unlocks the next. The certificate breaks down base, time, no-mistake and
  no-hint bonuses, and pastes in a fragment from the traveller's journal.
- **Daily Exhibit**: the brass plaque on the route map opens a date-seeded
  page — one exhibit, seven of its changes chosen by the calendar, a new
  page every day. The **Casebook** keeps the record: stars, restored
  counts and the diary fragment each cleared exhibit unlocks.

## Exhibits

1. **Harbor Town at Dusk** (EASY, 9 changes) — striped lighthouse, inn and
   boathouse, fishing boats and a sun path on the water under a dusk sky.
2. **Mountain Shrine in Snow** (EASY+, 9 changes) — vermilion torii, stone
   lanterns, fox statues, a snowman and a frozen pond.
3. **Night Festival Street** (MEDIUM, 10 changes) — lantern strings, food
   stalls, a great drum, fireworks and a crowd in festival dress.
4. **Riverside Village in Rain** (HARD, 11 changes) — arched bridge with
   umbrellas, willows, a covered river boat and lantern reflections.
5. **Island Observatory** (EXPERT, 12 changes) — dome and telescope, clock
   tower, comet, owl and a moon that will not keep its phase.

## Run it

Open `game/index.html` through any static file server, e.g.
`python3 -m http.server --directory game`, then visit the page.

Hand-in: `MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/` and
`screenshots/` to `out/` and writes `out/dossier.json`.

Tests: `node tests/logic.test.mjs`.

All art is procedural Canvas 2D: shared painterly brushes in
`game/src/scene-kit.js` (shading, textures, houses, figures, lanterns,
boats, water, foliage) with one `scene-*.js` painter per exhibit.
Sound is small WebAudio blips. No network requests, no external assets.

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/eager-otter-56/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/eager-otter-56/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
