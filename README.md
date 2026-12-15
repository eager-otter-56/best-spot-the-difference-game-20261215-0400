# Lantern Echoes

*Two pictures, a handful of quiet changes — click every one you catch.*

A twin-picture treasure hunt that runs in a desktop browser from static
files. Each scene shows an **ORIGINAL** and its **ECHO** side by side. Somewhere
between the two, 9 to 12 things quietly changed: a tower clock tells a
different hour, a fish sign reprices itself, a crate cat wakes up, a ringed
planet loses its ring. Click a change in either picture to ring it with a
numbered badge on both.

## How to play

- **Click** a difference in either panel. Found changes get numbered twin
  rings, a score popup and a sparkle.
- **REMAINING** counts what is still hiding. Find them all before the timer
  bar runs out.
- **Combo**: finds within 7 seconds of each other multiply your points
  (x2, x3, ...). A wrong click costs 5 seconds and breaks the combo.
- **H** or the HINT button pulses one unfound change on both panels
  (3 per scene, -150 points each).
- **M** or the LENS button toggles a 1.9x magnifier that follows the mouse.
- **1-5** jump to a scene, **R** restarts, **Esc** returns to scene select.
- Clearing a scene awards 1-3 stars (time left, mistakes, hints) and unlocks
  the next. The clear screen breaks down base, time, no-mistake and no-hint
  bonuses.

## Scenes

1. **Harbor Evening Market** (EASY, 9 changes) — lantern strings, three
   stalls, a clock tower and a sailboat at sunset.
2. **Great Aquarium Tank** (EASY+, 9 changes) — turtle, jellyfish, coral
   garden and a treasure chest.
3. **Summit Cable-Car Station** (MEDIUM, 10 changes) — gondolas, pine rows,
   a ticket booth and a snowman.
4. **Glasshouse of Orchids** (HARD, 11 changes) — flower shelves, a fountain,
   butterflies and bees.
5. **Hilltop Observatory** (EXPERT, 12 changes) — telescope, moon, comet and
   a star-chart board.

## Run it

Open `game/index.html` through any static file server, e.g.
`python3 -m http.server --directory game`, then visit the page.

Hand-in: `MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/` and
`screenshots/` to `out/` and writes `out/dossier.json`.

Tests: `node tests/logic.test.mjs`.

All art is procedural Canvas 2D drawn by the scene painters in `game/src/`;
sound is small WebAudio blips. No network requests, no external assets.

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/eager-otter-56/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/eager-otter-56/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
