// Scene catalogue and every hidden difference, in panel coordinates (600 x 600).
// Each exhibit is a floating isometric diorama; differences are placed by grid
// position through the same projection the painters use, so a ring always lands
// on the object that changed. Every change is semantic: a beam switched off, a
// roof repainted, a penguin that was not there before. No one-pixel nudges.
import { project } from './iso-projection.js';

export const PANEL_SIZE = 600;

/** Difference centred on grid (gx, gy) at height z. */
function at(gx, gy, z, r, kind, label) {
  const p = project(gx, gy, z);
  return { x: Math.round(p.x), y: Math.round(p.y), r, kind, label };
}

/** Difference at raw panel pixels (sky and water objects). */
function atPx(x, y, r, kind, label) {
  return { x, y, r, kind, label };
}

export const SCENES = [
  {
    id: 'lighthouse',
    name: 'Lighthouse Island at Dusk',
    short: 'Lighthouse',
    difficulty: 'EASY',
    timeLimit: 150,
    palette: ['#e4572e', '#f2b134', '#2a9d8f'],
    differences: [
      at(2, 2, 5.2, 42, 'state', 'The lighthouse beam went out'),
      at(6.2, 1.6, 1.6, 40, 'recolor', 'The cottage roof was repainted'),
      atPx(108, 448, 42, 'recolor', 'The fishing boat changed its sail'),
      at(7.6, 4.6, 0.9, 40, 'vanish', 'A pine tree vanished from the point'),
      at(1.8, 5.2, 0.8, 40, 'state', 'The boathouse windows went dark'),
      at(5.6, 7.8, 1.8, 42, 'number', 'The pier sign changed its number'),
      atPx(498, 452, 38, 'extra', 'An extra buoy bobbed into view'),
      atPx(118, 104, 38, 'extra', 'An extra gull joined the dusk sky'),
      at(7.4, 7, 0.5, 40, 'recolor', 'The fish crates turned green'),
    ],
  },
  {
    id: 'shrine',
    name: 'Mountain Shrine in Snow',
    short: 'Shrine',
    difficulty: 'EASY+',
    timeLimit: 150,
    palette: ['#c1272d', '#f3e9d2', '#3d6e8f'],
    differences: [
      at(5.2, 7.6, 2.2, 42, 'recolor', 'The torii banner changed colour'),
      at(4.5, 2.6, 1.35, 42, 'extra', 'A bronze bell appeared under the eaves'),
      at(1.6, 4.6, 0.9, 40, 'state', 'A stone lantern went dark'),
      at(7.6, 3.4, 1, 40, 'vanish', 'A snow pine vanished'),
      at(6.8, 7.4, 1.8, 42, 'number', 'The step-count sign changed'),
      at(2.4, 7.6, 0.8, 40, 'recolor', 'The snowman swapped its scarf'),
      at(7.8, 6.2, 1.4, 38, 'extra', 'An extra fox statue appeared'),
      at(6.4, 1.6, 2.2, 40, 'mirror', 'The shrine flag flipped direction'),
      at(1.8, 2.6, 0.2, 40, 'recolor', 'The frozen pond changed colour'),
    ],
  },
  {
    id: 'oasis',
    name: 'Desert Oasis Town',
    short: 'Oasis',
    difficulty: 'MEDIUM',
    timeLimit: 165,
    palette: ['#e0a458', '#2a9d8f', '#c1502e'],
    differences: [
      at(7, 5.2, 1.4, 42, 'recolor', 'A market awning changed colour'),
      at(3, 2.2, 2.8, 40, 'extra', 'A golden finial crowned the dome'),
      at(7.8, 2.4, 1.6, 42, 'vanish', 'A palm tree vanished'),
      at(5.4, 8, 1.8, 42, 'number', 'The water price sign changed'),
      at(4.2, 4.2, 0.7, 40, 'state', 'The well bucket rose up'),
      at(1.6, 5.6, 0.5, 38, 'extra', 'An extra clay jar joined the row'),
      at(6.6, 7.4, 0.9, 42, 'recolor', 'The camel changed its saddle blanket'),
      at(1.4, 3, 2.8, 40, 'mirror', 'The tower flag flipped direction'),
      at(8, 6.8, 0.1, 40, 'recolor', 'The oasis pool changed colour'),
      at(5.2, 2.4, 0.7, 36, 'recolor', 'A townsfolk changed coat colour'),
    ],
  },
  {
    id: 'arctic',
    name: 'Arctic Research Station',
    short: 'Arctic',
    difficulty: 'HARD',
    timeLimit: 180,
    palette: ['#37e0c8', '#e4572e', '#dfe9f5'],
    differences: [
      at(6.8, 2, 2.6, 44, 'mirror', 'The antenna dish swung around'),
      at(3, 3.9, 0.9, 44, 'state', 'The dome windows went dark'),
      at(2, 7.4, 0.5, 40, 'extra', 'An extra penguin waddled in'),
      at(7.4, 6.4, 0.6, 40, 'recolor', 'The supply crates turned orange'),
      at(5, 8, 1.8, 42, 'number', 'The thermometer sign changed'),
      at(4.6, 1.8, 2.4, 40, 'mirror', 'The station flag flipped direction'),
      at(1.8, 4.8, 0.5, 38, 'vanish', 'A fuel barrel vanished'),
      at(8, 4.4, 2.4, 38, 'recolor', 'The radar beacon changed colour'),
      at(6.2, 7.8, 0.5, 40, 'recolor', 'The sled changed colour'),
      atPx(110, 90, 38, 'extra', 'An extra star appeared in the aurora'),
      at(8.2, 8, 0.9, 38, 'extra', 'A seal popped out of the ice hole'),
    ],
  },
  {
    id: 'skygarden',
    name: 'Floating Sky Garden',
    short: 'Sky Garden',
    difficulty: 'EXPERT',
    timeLimit: 195,
    palette: ['#57c47e', '#f2b134', '#7fb5e8'],
    differences: [
      atPx(408, 442, 46, 'state', 'The waterfall dried up'),
      at(2.2, 2.2, 2.4, 46, 'pattern', 'The windmill lost a blade'),
      atPx(112, 118, 42, 'extra', 'An extra balloon drifted in'),
      at(6.4, 2.6, 1.4, 44, 'recolor', 'The greenhouse flowers changed colour'),
      at(5.6, 8.2, 1.8, 42, 'number', 'The garden sign changed its number'),
      at(7.8, 5, 1.2, 42, 'vanish', 'A round tree vanished'),
      at(2.6, 6.6, 1.6, 38, 'mirror', 'The garden flag flipped direction'),
      at(4.5, 4.5, 0.8, 42, 'state', 'The fountain lost its side jets'),
      at(7, 1.4, 2.2, 42, 'clock', 'The clock tower tells a different hour'),
      at(1.8, 4, 1.4, 36, 'extra', 'An extra butterfly appeared'),
      at(6.8, 7.6, 0.9, 38, 'state', 'A bridge lantern went dark'),
      atPx(478, 128, 42, 'pattern', 'A rainbow band faded away'),
    ],
  },
];

export function sceneById(id) {
  return SCENES.find((s) => s.id === id) || SCENES[0];
}

/** Index of the unfound difference at panel point (x, y), or -1. Nearest wins. */
export function differenceAt(scene, found, x, y) {
  let best = -1;
  let bestDist = Infinity;
  scene.differences.forEach((d, i) => {
    if (found.includes(i)) return;
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist <= d.r && dist < bestDist) {
      best = i;
      bestDist = dist;
    }
  });
  return best;
}

/** Pick an unfound difference for a hint. rng() must return [0, 1). */
export function pickHint(scene, found, rng = Math.random) {
  const open = scene.differences.map((_, i) => i).filter((i) => !found.includes(i));
  if (open.length === 0) return -1;
  return open[Math.min(open.length - 1, Math.floor(rng() * open.length))];
}
