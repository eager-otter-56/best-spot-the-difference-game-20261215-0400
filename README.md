# The Miniature Atlas

*Five floating dioramas, each exhibited twice — click every quiet change.*

A museum of miniature worlds that runs in a desktop browser from static
files. Each exhibit is a floating isometric diorama island — a cutaway cube
of rock, snow, sand, ice or turf with a tiny world on top — shown as an
**ORIGINAL** and its **ECHO** in brass vitrines side by side. Somewhere
between the two, 9 to 12 things quietly changed: a lighthouse beam goes out,
a torii banner is repainted, a penguin waddles in, a waterfall dries up.
Click a change in either exhibit to ring it with a numbered badge on both.

## How to play

- **Click** a difference in either panel. Found changes get numbered twin
  rings, a score popup and a sparkle.
- **REMAINING** counts what is still hiding. Find them all before the timer
  bar runs out.
- **Combo**: finds within 7 seconds of each other multiply your points
  (x2, x3, ...). A wrong click costs 5 seconds and breaks the combo.
- **H** or the HINT button pulses one unfound change on both panels
  (3 per exhibit, -150 points each).
- **M** or the LENS button toggles a 1.9x magnifier that follows the mouse.
- **1-5** jump to an exhibit, **R** restarts, **Esc** returns to the catalogue.
- Clearing an exhibit awards 1-3 stars (time left, mistakes, hints) and
  unlocks the next. The clear card breaks down base, time, no-mistake and
  no-hint bonuses.

## Exhibits

1. **Lighthouse Island at Dusk** (EASY, 9 changes) — striped tower, keeper's
   cottage, boathouse, dock crates and a fishing boat on evening seas.
2. **Mountain Shrine in Snow** (EASY+, 9 changes) — vermilion torii, stone
   lanterns, fox statues, a snowman and a frozen pond.
3. **Desert Oasis Town** (MEDIUM, 10 changes) — adobe domes, palm shade, a
   market stall, a well, clay jars and a resting camel.
4. **Arctic Research Station** (HARD, 11 changes) — aurora ribbons, white
   domes, a swinging antenna dish, penguins and a seal in the ice hole.
5. **Floating Sky Garden** (EXPERT, 12 changes) — windmill, glasshouse dome,
   clock tower, fountain and a waterfall spilling into cloud.

## Run it

Open `game/index.html` through any static file server, e.g.
`python3 -m http.server --directory game`, then visit the page.

Hand-in: `MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/` and
`screenshots/` to `out/` and writes `out/dossier.json`.

Tests: `node tests/logic.test.mjs`.

All art is procedural Canvas 2D: a true 2:1 isometric projection
(`game/src/iso-projection.js`) with three-shaded boxes, prism roofs, cones
and domes, painted by one `diorama-*.js` file per exhibit. Sound is small
WebAudio blips. No network requests, no external assets.

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/eager-otter-56/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/eager-otter-56/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
