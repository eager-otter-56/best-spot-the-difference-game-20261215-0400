// Scene 4: Glasshouse of Orchids — glass dome arcs, flower shelves, a
// fountain, butterflies and bees among dense potted plants.
import {
  box, disc, ellipse, label, line, poly, roundBox,
  seededRng, signBoard, verticalGradient,
} from './paint-kit.js';

function flower(ctx, x, y, r, petal, centre) {
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ellipse(ctx, x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72, r * 0.55, r * 0.38, petal, a);
  }
  disc(ctx, x, y, r * 0.42, centre);
}

function pottedPlant(ctx, x, y, s, pot, leaf, bloom) {
  poly(ctx, [[x - 20 * s, y], [x + 20 * s, y], [x + 15 * s, y + 30 * s], [x - 15 * s, y + 30 * s]], pot);
  box(ctx, x - 22 * s, y - 7 * s, 44 * s, 9 * s, pot);
  for (let i = -2; i <= 2; i++) {
    ellipse(ctx, x + i * 11 * s, y - 22 * s - (2 - Math.abs(i)) * 7 * s, 9 * s, 17 * s, leaf, i * 0.45);
  }
  if (bloom) flower(ctx, x, y - 44 * s, 11 * s, bloom, '#fff3b0');
}

function bee(ctx, x, y) {
  ellipse(ctx, x, y, 13, 10, '#ffd23f');
  box(ctx, x - 6, y - 10, 5, 20, '#37474f');
  box(ctx, x + 3, y - 10, 5, 20, '#37474f');
  ellipse(ctx, x - 3, y - 14, 9, 6, 'rgba(200,240,255,0.9)', -0.5);
  ellipse(ctx, x + 7, y - 14, 9, 6, 'rgba(200,240,255,0.9)', 0.5);
  disc(ctx, x + 11, y - 2, 2.4, '#243b53');
}

export function paintGreenhouse(ctx, v, t) {
  box(ctx, 0, 0, 600, 600, verticalGradient(ctx, 0, 600, [
    [0, '#c8f7dc'], [0.4, '#8fe3b0'], [0.78, '#4cb877'], [1, '#2e8b57'],
  ]));
  // glass dome arcs
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 5;
  for (const r of [300, 392, 484, 576]) {
    ctx.beginPath();
    ctx.arc(300, 620, r, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
  }
  for (let i = 0; i <= 6; i++) {
    const a = Math.PI * (1.08 + i * 0.14);
    line(ctx, 300 + Math.cos(a) * 250, 620 + Math.sin(a) * 250,
      300 + Math.cos(a) * 590, 620 + Math.sin(a) * 590, 'rgba(255,255,255,0.5)', 4);
  }
  disc(ctx, 516, 70, 30, '#fff3b0');
  disc(ctx, 516, 70, 23, '#ffe066');

  // hanging baskets (difference: one missing at 96,120)
  const basket = (x, y) => {
    line(ctx, x, 0, x, y - 16, '#5b7a4a', 3);
    poly(ctx, [[x - 26, y - 14], [x + 26, y - 14], [x + 16, y + 14], [x - 16, y + 14]], '#a9713f');
    for (let i = -2; i <= 2; i++) {
      ellipse(ctx, x + i * 13, y - 24 - (2 - Math.abs(i)) * 5, 10, 14, '#2fbf71', i * 0.4);
      flower(ctx, x + i * 15, y - 30, 8, i % 2 ? '#ff5d8f' : '#ffb703', '#fff3b0');
    }
  };
  if (v === 0) basket(96, 120);
  else line(ctx, 96, 0, 96, 84, '#5b7a4a', 3); // empty hook
  basket(210, 92);
  basket(392, 84);

  // orchid sign (difference: the number)
  signBoard(ctx, 300, 86, 216, 50, '#14532d', '#ffd23f', [
    { text: v === 0 ? 'ORCHIDS · 45' : 'ORCHIDS · 54', size: 25, fill: '#eaffea' },
  ]);
  label(ctx, 'EST. 1924', 76, 196, 15, 'rgba(20,83,45,0.85)');
  label(ctx, 'HUMIDITY 78%', 508, 196, 15, 'rgba(20,83,45,0.85)');

  // big flower cluster left (difference: colour)
  const cluster = v === 0 ? '#ff5d8f' : '#8b5cf6';
  for (const [dx, dy, r] of [[0, 0, 30], [-38, 22, 22], [38, 24, 23], [-16, -34, 21], [24, -30, 20]]) {
    flower(ctx, 130 + dx, 210 + dy, r, cluster, '#fff3b0');
  }
  for (let i = 0; i < 7; i++) ellipse(ctx, 84 + i * 16, 268, 10, 20, '#1e9e6b', (i - 3) * 0.35);

  // butterfly (difference: wing pattern)
  const wing = v === 0 ? '#ff8c42' : '#ff8c42';
  ellipse(ctx, 428, 132, 26, 17, wing, -0.6);
  ellipse(ctx, 476, 132, 26, 17, wing, 0.6);
  ellipse(ctx, 432, 166, 20, 13, '#ffb703', 0.5);
  ellipse(ctx, 472, 166, 20, 13, '#ffb703', -0.5);
  if (v === 0) {
    disc(ctx, 424, 128, 6, '#5b3a1e'); disc(ctx, 480, 128, 6, '#5b3a1e');
    disc(ctx, 436, 164, 4.5, '#5b3a1e'); disc(ctx, 468, 164, 4.5, '#5b3a1e');
  } else {
    ctx.strokeStyle = '#5b3a1e';
    ctx.lineWidth = 4;
    line(ctx, 410, 118, 446, 146, '#5b3a1e', 4);
    line(ctx, 494, 118, 458, 146, '#5b3a1e', 4);
  }
  ellipse(ctx, 452, 150, 6, 22, '#37474f');
  disc(ctx, 452, 126, 7, '#37474f');
  line(ctx, 448, 120, 436, 104, '#37474f', 3);
  line(ctx, 456, 120, 468, 104, '#37474f', 3);

  // bees (difference: one extra)
  bee(ctx, 262, 196);
  bee(ctx, 522, 268);
  if (v === 1) bee(ctx, 372, 240);

  // flower shelves both sides
  const shelf = (x, y, w) => {
    box(ctx, x, y, w, 10, '#6b4226');
    box(ctx, x + 8, y + 10, 9, 34, '#5b3a1e');
    box(ctx, x + w - 17, y + 10, 9, 34, '#5b3a1e');
  };
  const rng = seededRng(31);
  const blooms = ['#ff5d8f', '#ffb703', '#ff7b54', '#c77dff', '#ff8fab', '#ffd23f'];
  for (const [sx, sy] of [[24, 330], [24, 428], [420, 330], [420, 428]]) {
    shelf(sx, sy, 156);
    for (let i = 0; i < 4; i++) {
      pottedPlant(ctx, sx + 24 + i * 38, sy - 26, 0.72,
        ['#c96f4a', '#0e7c86', '#e63b5f', '#ffb703'][i % 4],
        i % 2 ? '#27b57f' : '#1e9e6b', blooms[Math.floor(rng() * blooms.length)]);
    }
  }
  label(ctx, 'ROSES ¥800', 102, 382, 15, '#14532d');
  label(ctx, 'FERNS ¥450', 498, 382, 15, '#14532d');

  // watering can (difference: colour)
  const can = v === 0 ? '#e63b3b' : '#2f7bff';
  roundBox(ctx, 140, 340, 60, 42, 9, can);
  poly(ctx, [[140, 352], [108, 330], [100, 344], [140, 368]], can);
  disc(ctx, 102, 336, 9, can);
  ctx.strokeStyle = can;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(200, 356, 17, -1.2, 1.2);
  ctx.stroke();
  label(ctx, 'H2O', 170, 361, 16, '#ffffff');

  // thermometer (difference: reading)
  roundBox(ctx, 526, 238, 28, 124, 14, '#fff8e7');
  ctx.strokeStyle = '#14532d';
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.roundRect(526, 238, 28, 124, 14); ctx.stroke();
  for (let i = 0; i < 6; i++) line(ctx, 532, 258 + i * 16, 542, 258 + i * 16, '#14532d', 2.5);
  const level = v === 0 ? 0.45 : 0.85;
  box(ctx, 536, 344 - level * 92, 8, level * 92, '#e63b3b');
  disc(ctx, 540, 348, 11, '#e63b3b');
  label(ctx, v === 0 ? '21°' : '29°', 540, 224, 19, '#14532d');

  // fountain centre (difference: side jets)
  ellipse(ctx, 300, 486, 86, 24, '#7fd1e8');
  ellipse(ctx, 300, 480, 86, 24, '#a8e6f5');
  poly(ctx, [[238, 486], [362, 486], [344, 522], [256, 522]], '#9db8c4');
  box(ctx, 292, 408, 16, 66, '#9db8c4');
  ellipse(ctx, 300, 412, 40, 13, '#a8e6f5');
  disc(ctx, 300, 392, 12, '#ffd23f');
  ctx.strokeStyle = 'rgba(90,200,240,0.95)';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(300, 392); ctx.quadraticCurveTo(300, 356, 300, 404); ctx.stroke();
  if (v === 0) {
    ctx.beginPath(); ctx.moveTo(296, 396); ctx.quadraticCurveTo(238, 372, 232, 472); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(304, 396); ctx.quadraticCurveTo(362, 372, 368, 472); ctx.stroke();
  }
  for (const [dx, dy] of [[-58, -6], [58, -6], [-30, 2], [30, 2]]) {
    disc(ctx, 300 + dx, 478 + dy, 4, '#ffffff');
  }

  // ground path + front pots
  poly(ctx, [[210, 600], [262, 522], [338, 522], [392, 600]], '#e8d8ae');
  for (let y = 540; y < 600; y += 18) line(ctx, 252 - (y - 522) * 0.5, y, 348 + (y - 522) * 0.5, y, 'rgba(160,130,80,0.6)', 3);
  box(ctx, 0, 556, 600, 44, 'rgba(20,90,50,0.35)');

  // cactus (difference: flower)
  roundBox(ctx, 56, 500, 56, 44, 8, '#c96f4a');
  roundBox(ctx, 70, 408, 28, 96, 14, '#1e9e6b');
  roundBox(ctx, 44, 436, 16, 44, 8, '#27b57f');
  roundBox(ctx, 108, 428, 16, 52, 8, '#27b57f');
  for (let i = 0; i < 8; i++) disc(ctx, 78 + (i % 3) * 8, 424 + i * 10, 2, '#eaffea');
  if (v === 1) flower(ctx, 84, 398, 17, '#ff5d8f', '#fff3b0');
  label(ctx, 'CACTUS', 84, 562, 14, '#eaffea');

  // patterned pot (difference: stripes vs dots)
  pottedPlant(ctx, 250, 500, 1.05, '#e63b5f', '#1e9e6b', '#ffd23f');
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(229, 500); ctx.lineTo(271, 500); ctx.lineTo(266, 532); ctx.lineTo(234, 532);
  ctx.closePath();
  ctx.clip();
  if (v === 0) {
    for (let i = 0; i < 4; i++) box(ctx, 226, 504 + i * 8, 48, 4, '#ffffff');
  } else {
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) disc(ctx, 238 + c * 9, 508 + r * 9, 3, '#ffffff');
  }
  ctx.restore();

  // mushroom (difference: size)
  const ms = v === 0 ? 0.75 : 1.35;
  roundBox(ctx, 430 - 11 * ms, 540, 22 * ms, 34 * ms, 8, '#fff3d6');
  ctx.fillStyle = '#e63b3b';
  ctx.beginPath();
  ctx.arc(430, 542, 34 * ms, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  disc(ctx, 430 - 14 * ms, 528, 6 * ms, '#ffffff');
  disc(ctx, 430 + 12 * ms, 520, 7 * ms, '#ffffff');
  disc(ctx, 430 + 2 * ms, 534, 5 * ms, '#ffffff');
  flower(ctx, 512, 552, 16, '#ffb703', '#fff3b0');
  flower(ctx, 556, 566, 13, '#ff5d8f', '#fff3b0');
  pottedPlant(ctx, 356, 548, 0.85, '#0e7c86', '#27b57f', '#ff8fab');
  void t;
}
