// Scene catalogue and every hidden difference, in panel coordinates (600 x 600).
// A difference is a semantic change between the left picture (variant 0) and the
// right picture (variant 1): a clock showing another hour, a sign with another
// price, a cat awake instead of asleep. Nothing here is a one-pixel nudge.

export const PANEL_SIZE = 600;

function diff(x, y, r, kind, label) {
  return { x, y, r, kind, label };
}

export const SCENES = [
  {
    id: 'harbor',
    name: 'Harbor Evening Market',
    short: 'Harbor Market',
    difficulty: 'EASY',
    timeLimit: 150,
    palette: ['#ff9a3d', '#e63b5f', '#0e7c86'],
    differences: [
      diff(300, 118, 40, 'clock', 'The tower clock tells a different hour'),
      diff(118, 196, 38, 'recolor', 'One big lantern changed colour'),
      diff(105, 352, 46, 'number', 'The fish price sign changed'),
      diff(478, 492, 42, 'animal', 'The crate cat woke up'),
      diff(522, 222, 42, 'emblem', 'The sail emblem swapped star for moon'),
      diff(128, 528, 40, 'vanish', 'A barrel went missing'),
      diff(300, 318, 48, 'pattern', 'The middle awning changed its stripes'),
      diff(168, 84, 36, 'extra', 'An extra gull joined the sky'),
      diff(300, 530, 44, 'recolor', 'The crate of apples turned green'),
    ],
  },
  {
    id: 'aquarium',
    name: 'Great Aquarium Tank',
    short: 'Aquarium',
    difficulty: 'EASY+',
    timeLimit: 150,
    palette: ['#12b5cb', '#ffd23f', '#ff5d8f'],
    differences: [
      diff(150, 170, 52, 'pattern', 'The turtle shell pattern changed'),
      diff(452, 132, 44, 'recolor', 'The jellyfish changed colour'),
      diff(478, 512, 48, 'state', 'The treasure chest opened'),
      diff(300, 64, 52, 'number', 'The feeding-time sign changed'),
      diff(238, 548, 38, 'extra', 'An extra starfish appeared'),
      diff(330, 300, 42, 'recolor', 'The clownfish changed colour'),
      diff(78, 470, 42, 'vanish', 'A coral branch vanished'),
      diff(520, 330, 46, 'animal', 'The octopus started winking'),
      diff(210, 392, 42, 'pattern', 'The angelfish swapped stripes for spots'),
    ],
  },
  {
    id: 'cablecar',
    name: 'Summit Cable-Car Station',
    short: 'Cable Car',
    difficulty: 'MEDIUM',
    timeLimit: 165,
    palette: ['#3fa7ff', '#ffffff', '#e63b3b'],
    differences: [
      diff(150, 196, 46, 'recolor', 'A gondola changed colour'),
      diff(470, 412, 52, 'number', 'The summit altitude sign changed'),
      diff(545, 462, 38, 'clock', 'The station clock tells a different hour'),
      diff(110, 462, 48, 'number', 'The ticket price changed'),
      diff(248, 452, 42, 'vanish', 'A pine tree vanished'),
      diff(392, 352, 38, 'mirror', 'The station flag flipped direction'),
      diff(190, 545, 40, 'recolor', 'The skier changed jacket colour'),
      diff(84, 84, 36, 'extra', 'An extra bird joined the sky'),
      diff(430, 502, 38, 'state', 'A station window went dark'),
      diff(308, 540, 40, 'state', 'The snowman lost its carrot nose'),
    ],
  },
  {
    id: 'greenhouse',
    name: 'Glasshouse of Orchids',
    short: 'Greenhouse',
    difficulty: 'HARD',
    timeLimit: 180,
    palette: ['#2fbf71', '#ff5d8f', '#ffb703'],
    differences: [
      diff(130, 210, 46, 'recolor', 'The big flower cluster changed colour'),
      diff(452, 150, 42, 'pattern', 'The butterfly wing pattern changed'),
      diff(300, 86, 52, 'number', 'The orchid sign changed'),
      diff(84, 470, 42, 'state', 'The cactus grew a flower'),
      diff(250, 520, 42, 'pattern', 'A plant pot swapped stripes for dots'),
      diff(372, 240, 36, 'extra', 'An extra bee appeared'),
      diff(300, 430, 48, 'state', 'The fountain lost its side jets'),
      diff(540, 300, 40, 'number', 'The thermometer reading changed'),
      diff(96, 120, 42, 'vanish', 'A hanging basket vanished'),
      diff(430, 540, 40, 'resize', 'The mushroom grew bigger'),
      diff(170, 360, 40, 'recolor', 'The watering can changed colour'),
    ],
  },
  {
    id: 'observatory',
    name: 'Hilltop Observatory',
    short: 'Observatory',
    difficulty: 'EXPERT',
    timeLimit: 195,
    palette: ['#5b4bc4', '#ffd23f', '#37e0c8'],
    differences: [
      diff(96, 96, 46, 'state', 'The moon filled out'),
      diff(300, 300, 54, 'mirror', 'The telescope swung to the other side'),
      diff(470, 470, 52, 'number', 'The opening-time sign changed'),
      diff(492, 130, 46, 'vanish', 'The ringed planet lost its ring'),
      diff(180, 180, 44, 'vanish', 'A constellation star went out'),
      diff(400, 84, 44, 'recolor', 'The comet tail changed colour'),
      diff(120, 470, 48, 'number', 'The star chart label changed'),
      diff(210, 436, 38, 'state', 'A dome window went dark'),
      diff(530, 360, 42, 'pattern', 'The rocket stripe changed colour'),
      diff(64, 300, 40, 'animal', 'The owl opened its eyes'),
      diff(316, 240, 38, 'pattern', 'The dome flag swapped star for dots'),
      diff(350, 190, 40, 'extra', 'A satellite drifted into view'),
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
