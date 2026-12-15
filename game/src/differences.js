// Scene catalogue and every hidden difference, in panel coordinates (600 x 600).
// Each exhibit is a painterly illustration; the scene painters draw the
// changed object centred on these coordinates, so a ring always lands on the
// thing that changed. Every change is semantic: a beam switched off, a roof
// repainted, a cat that was not there before. No one-pixel nudges.

export const PANEL_SIZE = 600;

function at(x, y, r, kind, label) {
  return { x, y, r, kind, label };
}

export const SCENES = [
  {
    id: 'harbor',
    name: 'Harbor Town at Dusk',
    short: 'Harbor',
    difficulty: 'EASY',
    timeLimit: 150,
    palette: ['#c73e2e', '#d99a35', '#274b73'],
    differences: [
      at(462, 118, 44, 'state', 'The lighthouse beam went out'),
      at(148, 278, 42, 'recolor', 'The inn roof was repainted'),
      at(168, 452, 44, 'recolor', 'The fishing boat changed its sail'),
      at(318, 92, 36, 'extra', 'An extra gull joined the dusk sky'),
      at(522, 428, 42, 'number', 'The pier sign changed its number'),
      at(302, 348, 40, 'state', 'The boathouse windows went dark'),
      at(408, 516, 38, 'extra', 'An extra buoy bobbed into view'),
      at(516, 530, 40, 'recolor', 'The fish crates turned green'),
      at(362, 238, 38, 'mirror', 'The signal flag flipped direction'),
    ],
  },
  {
    id: 'shrine',
    name: 'Mountain Shrine in Snow',
    short: 'Shrine',
    difficulty: 'EASY+',
    timeLimit: 150,
    palette: ['#c73e2e', '#2e5d4b', '#274b73'],
    differences: [
      at(300, 350, 44, 'recolor', 'The torii banner changed colour'),
      at(176, 208, 42, 'extra', 'A bronze bell appeared under the eaves'),
      at(92, 390, 40, 'state', 'A stone lantern went dark'),
      at(500, 325, 44, 'vanish', 'A snow pine vanished'),
      at(360, 500, 42, 'number', 'The step-count sign changed'),
      at(530, 545, 38, 'recolor', 'The snowman swapped its scarf'),
      at(478, 470, 40, 'extra', 'An extra fox statue appeared'),
      at(486, 130, 38, 'mirror', 'The shrine flag flipped direction'),
      at(120, 540, 42, 'recolor', 'The frozen pond changed colour'),
    ],
  },
  {
    id: 'festival',
    name: 'Night Festival Street',
    short: 'Festival',
    difficulty: 'MEDIUM',
    timeLimit: 165,
    palette: ['#7a3b8f', '#c73e2e', '#d99a35'],
    differences: [
      at(300, 148, 46, 'recolor', 'The great lantern changed colour'),
      at(118, 338, 44, 'recolor', 'A stall awning changed colour'),
      at(484, 430, 42, 'number', 'The price sign changed'),
      at(228, 502, 40, 'extra', 'An extra reveller joined the crowd'),
      at(512, 522, 44, 'pattern', 'The great drum lost its crest'),
      at(92, 202, 38, 'vanish', 'The cat left the stall roof'),
      at(447, 172, 38, 'state', 'A string lantern went dark'),
      at(205, 288, 40, 'mirror', 'The festival banner flipped direction'),
      at(498, 76, 40, 'extra', 'An extra firework burst overhead'),
      at(356, 516, 40, 'recolor', 'The child swapped balloon colour'),
    ],
  },
  {
    id: 'riverside',
    name: 'Riverside Village in Rain',
    short: 'Riverside',
    difficulty: 'HARD',
    timeLimit: 180,
    palette: ['#274b73', '#2e5d4b', '#c73e2e'],
    differences: [
      at(238, 255, 42, 'recolor', 'An umbrella on the bridge changed colour'),
      at(386, 258, 42, 'extra', 'An extra figure crossed the bridge'),
      at(296, 492, 44, 'recolor', 'The river boat changed its cover'),
      at(118, 188, 42, 'recolor', 'A village roof was repainted'),
      at(508, 368, 42, 'number', 'The bridge sign changed its number'),
      at(532, 468, 38, 'state', 'The bank lantern went dark'),
      at(74, 355, 44, 'vanish', 'A willow vanished from the bank'),
      at(452, 208, 38, 'extra', 'A cat appeared on the porch'),
      at(150, 418, 40, 'mirror', 'The inn banner flipped direction'),
      at(138, 532, 38, 'extra', 'A duck paddled into view'),
      at(326, 240, 40, 'state', 'The inn windows went dark'),
    ],
  },
  {
    id: 'observatory',
    name: 'Island Observatory',
    short: 'Observatory',
    difficulty: 'EXPERT',
    timeLimit: 195,
    palette: ['#1b3355', '#c73e2e', '#d99a35'],
    differences: [
      at(486, 104, 46, 'pattern', 'The moon changed its phase'),
      at(304, 238, 46, 'mirror', 'The telescope swung the other way'),
      at(164, 328, 42, 'clock', 'The clock tower tells a different hour'),
      at(428, 478, 42, 'number', 'The altitude sign changed'),
      at(116, 88, 38, 'extra', 'A comet streaked into the sky'),
      at(84, 338, 38, 'extra', 'An owl settled on the pine branch'),
      at(524, 504, 38, 'state', 'A path lantern went dark'),
      at(138, 448, 42, 'recolor', 'The cottage roof was repainted'),
      at(392, 138, 38, 'mirror', 'The observatory flag flipped direction'),
      at(442, 378, 40, 'state', 'The annex windows went dark'),
      at(238, 390, 38, 'vanish', 'The cat left the cottage roof'),
      at(252, 104, 40, 'extra', 'A balloon drifted over the island'),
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
