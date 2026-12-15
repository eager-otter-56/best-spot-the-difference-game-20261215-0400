// Scene 3: Summit Cable-Car Station — alpine sky, three gondolas on the wire,
// a station house, ticket booth, pine rows and skiers in the snow.
import {
  box, cloud, disc, ellipse, label, line, person, pineTree, poly,
  roundBox, seededRng, signBoard, verticalGradient, wallClock,
} from './paint-kit.js';

function gondola(ctx, x, y, body) {
  line(ctx, x, y - 52, x, y - 22, '#37474f', 5);
  roundBox(ctx, x - 34, y - 24, 68, 58, 12, body);
  roundBox(ctx, x - 27, y - 16, 54, 26, 7, '#bfe9ff');
  line(ctx, x, y - 16, x, y + 10, '#37474f', 3);
  disc(ctx, x - 13, y - 2, 6, '#f2c29b');
  disc(ctx, x + 13, y - 2, 6, '#c98a5e');
  box(ctx, x - 34, y + 20, 68, 8, 'rgba(0,0,0,0.18)');
  label(ctx, '3', x, y + 24, 15, '#ffffff');
}

export function paintCableCarStation(ctx, v, t) {
  box(ctx, 0, 0, 600, 600, verticalGradient(ctx, 0, 600, [
    [0, '#7fd1ff'], [0.45, '#bfe9ff'], [0.75, '#e8f7ff'], [1, '#ffffff'],
  ]));
  disc(ctx, 540, 66, 34, '#fff3b0');
  disc(ctx, 540, 66, 26, '#ffe066');
  cloud(ctx, 120, 58, 0.95, '#ffffff');
  cloud(ctx, 330, 44, 0.75, '#ffffff');
  cloud(ctx, 452, 112, 0.65, 'rgba(255,255,255,0.9)');

  // birds (difference: one extra)
  const bird = (x, y, s) => {
    ctx.strokeStyle = '#37474f';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x - 8 * s, y, 8 * s, Math.PI * 1.15, Math.PI * 1.95); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + 8 * s, y, 8 * s, Math.PI * 1.05, Math.PI * 1.85); ctx.stroke();
  };
  bird(196, 96, 0.9); bird(262, 70, 0.75); bird(420, 66, 0.85);
  if (v === 1) bird(84, 84, 1.05);

  // mountain ranges with snow caps
  poly(ctx, [[-20, 420], [110, 190], [240, 420]], '#7aa7c7');
  poly(ctx, [[110, 190], [78, 248], [98, 240], [112, 258], [128, 238], [144, 250]], '#ffffff');
  poly(ctx, [[150, 420], [330, 150], [510, 420]], '#5b8db8');
  poly(ctx, [[330, 150], [282, 224], [308, 212], [330, 238], [354, 210], [380, 226]], '#ffffff');
  poly(ctx, [[400, 420], [540, 230], [640, 420]], '#7aa7c7');
  poly(ctx, [[540, 230], [512, 276], [532, 268], [544, 284], [558, 266], [572, 278]], '#ffffff');
  label(ctx, 'MT. AURORA 3,102 m', 330, 262, 15, 'rgba(255,255,255,0.95)');

  // cable wires + gondolas (difference: first gondola colour)
  line(ctx, -10, 128, 610, 300, '#37474f', 3.5);
  line(ctx, -10, 142, 610, 314, '#37474f', 3.5);
  gondola(ctx, 150, 196, v === 0 ? '#e63b3b' : '#ffb703');
  gondola(ctx, 330, 246, '#0e7c86');
  gondola(ctx, 500, 292, '#5b4bc4');
  // support tower
  line(ctx, 240, 470, 262, 196, '#546e7a', 8);
  line(ctx, 288, 470, 262, 196, '#546e7a', 8);
  line(ctx, 232, 196, 294, 196, '#546e7a', 8);
  disc(ctx, 246, 196, 7, '#37474f');
  disc(ctx, 280, 196, 7, '#37474f');

  // snow ground
  poly(ctx, [[0, 448], [180, 428], [380, 446], [600, 430], [600, 600], [0, 600]], '#ffffff');
  poly(ctx, [[0, 520], [220, 498], [440, 520], [600, 504], [600, 600], [0, 600]], '#e3f2fd');
  const rng = seededRng(55);
  for (let i = 0; i < 30; i++) disc(ctx, rng() * 600, 470 + rng() * 120, 2.6, 'rgba(160,200,230,0.8)');

  // pine rows (difference: one pine missing at 248,452)
  const pines = [
    [36, 470, 1.1], [84, 452, 0.9], [300, 462, 1.0], [348, 448, 0.85],
    [566, 452, 1.05], [524, 470, 0.8], [160, 486, 0.75], [452, 486, 0.7],
  ];
  for (const [x, y, s] of pines) {
    pineTree(ctx, x, y, s);
    poly(ctx, [[x, y - 78 * s], [x - 11 * s, y - 58 * s], [x + 11 * s, y - 58 * s]], '#ffffff');
  }
  if (v === 0) {
    pineTree(ctx, 248, 492, 1.15);
    poly(ctx, [[248, 402], [235, 426], [261, 426]], '#ffffff');
  } else {
    ellipse(ctx, 248, 486, 30, 10, '#e3f2fd'); // empty snow mound
    disc(ctx, 248, 478, 7, '#ffffff');
  }

  // station house right
  box(ctx, 372, 430, 208, 130, '#a9713f');
  box(ctx, 372, 430, 208, 14, '#8a5a33');
  poly(ctx, [[356, 436], [476, 376], [596, 436]], '#e63b3b');
  poly(ctx, [[356, 436], [476, 376], [596, 436], [580, 436], [476, 388], [372, 436]], '#ffffff');
  signBoard(ctx, 470, 412, 196, 44, '#243b53', '#ffd23f', [
    { text: v === 0 ? 'SUMMIT 2,840 m' : 'SUMMIT 2,480 m', size: 22, fill: '#ffd23f' },
  ]);
  // flag on the roof pole (difference: direction)
  line(ctx, 392, 392, 392, 322, '#37474f', 5);
  if (v === 0) poly(ctx, [[392, 324], [436, 336], [392, 352]], '#ffb703');
  else poly(ctx, [[392, 324], [348, 336], [392, 352]], '#ffb703');
  disc(ctx, 392, 320, 6, '#e63b3b');
  // station clock (difference: the hour)
  wallClock(ctx, 545, 462, 24, v === 0 ? 10 : 2, v === 0 ? 10 : 50);
  // windows (difference: one goes dark)
  const win = (x, y, lit) => {
    roundBox(ctx, x - 17, y - 20, 34, 40, 5, lit ? '#ffe9a3' : '#33566e');
    line(ctx, x, y - 20, x, y + 20, '#6b4226', 3);
    line(ctx, x - 17, y, x + 17, y, '#6b4226', 3);
  };
  win(404, 502, true);
  win(430, 502, v === 0);
  // door + platform
  roundBox(ctx, 478, 486, 42, 74, 8, '#5b3a1e');
  disc(ctx, 510, 524, 4, '#ffd23f');
  label(ctx, 'STATION', 499, 470, 14, '#fff3d6');
  box(ctx, 356, 556, 228, 12, '#8a5a33');

  // ticket booth left (difference: the price)
  box(ctx, 44, 478, 132, 92, '#0e7c86');
  poly(ctx, [[34, 482], [110, 436], [186, 482]], '#e63b5f');
  poly(ctx, [[34, 482], [110, 436], [186, 482], [172, 482], [110, 448], [48, 482]], '#ffffff');
  signBoard(ctx, 110, 462, 128, 42, '#fff3d6', '#0e7c86', [
    { text: v === 0 ? 'TICKET $12' : 'TICKET $21', size: 21, fill: '#0e5a63' },
  ]);
  roundBox(ctx, 72, 500, 76, 44, 6, '#bfe9ff');
  disc(ctx, 110, 518, 11, '#f2c29b');
  roundBox(ctx, 96, 528, 28, 18, 6, '#e63b5f');
  label(ctx, 'OPEN 8-17', 110, 562, 14, '#ffffff');

  // skier (difference: jacket colour)
  const jacket = v === 0 ? '#e63b3b' : '#2f7bff';
  person(ctx, 190, 545, 1.0, jacket, '#243b53');
  disc(ctx, 190, 505, 11, '#ffd23f');
  line(ctx, 172, 574, 214, 566, '#e63b5f', 5);
  line(ctx, 172, 582, 214, 574, '#e63b5f', 5);
  line(ctx, 178, 528, 162, 562, '#37474f', 3.5);
  line(ctx, 202, 528, 220, 560, '#37474f', 3.5);
  person(ctx, 262, 556, 0.9, '#2fbf71', '#37474f');
  person(ctx, 540, 556, 0.92, '#ff7b54', '#5b4bc4');

  // snowman (difference: carrot nose)
  disc(ctx, 308, 560, 24, '#ffffff');
  disc(ctx, 308, 522, 17, '#ffffff');
  ctx.strokeStyle = 'rgba(160,200,230,0.9)';
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(308, 560, 24, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(308, 522, 17, 0, Math.PI * 2); ctx.stroke();
  disc(ctx, 302, 518, 2.8, '#243b53');
  disc(ctx, 314, 518, 2.8, '#243b53');
  if (v === 0) poly(ctx, [[308, 522], [334, 527], [308, 530]], '#ff7b1c');
  box(ctx, 290, 534, 36, 9, '#e63b5f');
  box(ctx, 318, 540, 10, 26, '#e63b5f');
  disc(ctx, 308, 552, 3.4, '#243b53');
  disc(ctx, 308, 566, 3.4, '#243b53');
  line(ctx, 288, 548, 262, 530, '#6b4226', 4);
  line(ctx, 328, 548, 354, 534, '#6b4226', 4);

  // lamps, bench, route sign with numbers
  for (const x of [210, 352]) {
    line(ctx, x, 576, x, 508, '#37474f', 5);
    disc(ctx, x, 500, 10, '#ffe9a3');
    ringLamp(ctx, x, 500);
  }
  box(ctx, 120, 580, 84, 9, '#8a5a33');
  box(ctx, 128, 589, 9, 12, '#6b4226');
  box(ctx, 188, 589, 9, 12, '#6b4226');
  signBoard(ctx, 448, 584, 150, 30, '#243b53', '#ffffff', [
    { text: 'LIFT 3 · -4°C', size: 17, fill: '#bfe9ff' },
  ]);
  void t;
}

function ringLamp(ctx, x, y) {
  ctx.strokeStyle = '#37474f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, 12, 0, Math.PI * 2);
  ctx.stroke();
}
