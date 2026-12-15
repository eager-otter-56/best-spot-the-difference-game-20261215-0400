// Scene 1: Harbor Evening Market — sunset sky, lantern strings, three stalls,
// a clock tower, a sailboat and a dock full of crates. Variant 1 flips the
// nine differences listed in differences.js.
import {
  box, cloud, disc, ellipse, label, line, person, poly, ring,
  roundBox, seededRng, signBoard, star, verticalGradient, wallClock,
} from './paint-kit.js';

function lantern(ctx, x, y, r, body, glow) {
  if (glow) disc(ctx, x, y, r + 9, 'rgba(255,214,120,0.35)');
  ellipse(ctx, x, y, r * 0.82, r, body);
  box(ctx, x - r * 0.4, y - r - 4, r * 0.8, 6, '#5b3a1e');
  box(ctx, x - r * 0.4, y + r - 2, r * 0.8, 6, '#5b3a1e');
  ctx.strokeStyle = 'rgba(90,40,20,0.45)';
  ctx.lineWidth = 2;
  for (const k of [-0.45, 0, 0.45]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(r * 0.82 * (1 - Math.abs(k))), r, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  line(ctx, x, y + r + 4, x, y + r + 14, '#e63b5f', 3);
}

function stall(ctx, x, w, awningA, awningB, signLines, goods) {
  // counter and posts
  box(ctx, x, 392, w, 84, '#8a5a33');
  box(ctx, x, 392, w, 14, '#a9713f');
  box(ctx, x + 6, 306, 10, 170, '#6b4226');
  box(ctx, x + w - 16, 306, 10, 170, '#6b4226');
  // striped awning with scalloped edge
  for (let i = 0; i < 8; i++) {
    const sx = x - 6 + (i * (w + 12)) / 8;
    poly(ctx, [[sx, 318], [sx + (w + 12) / 8, 318], [sx + (w + 12) / 8 - 8, 292], [sx + 8, 292]],
      i % 2 ? awningA : awningB);
    disc(ctx, sx + (w + 12) / 16, 320, (w + 12) / 16, i % 2 ? awningA : awningB);
  }
  signBoard(ctx, x + w / 2, 352, w - 34, 52, '#fff3d6', '#8a5a33', signLines);
  goods(ctx, x, w);
}

function crate(ctx, x, y, w, h, fruit) {
  box(ctx, x, y, w, h, '#b07a45');
  box(ctx, x, y, w, 8, '#8a5a33');
  box(ctx, x, y + h - 8, w, 8, '#8a5a33');
  const rng = seededRng(x * 7 + y);
  for (let i = 0; i < 8; i++) {
    const fx = x + 13 + (i % 4) * ((w - 26) / 3) + rng() * 3;
    const fy = y - 3 - Math.floor(i / 4) * 15;
    disc(ctx, fx, fy, 11.5, fruit);
    disc(ctx, fx - 4, fy - 4, 3.5, 'rgba(255,255,255,0.55)');
  }
}

function barrel(ctx, x, y) {
  roundBox(ctx, x - 22, y - 34, 44, 68, 12, '#9c6b3f');
  box(ctx, x - 22, y - 18, 44, 7, '#5b3a1e');
  box(ctx, x - 22, y + 12, 44, 7, '#5b3a1e');
  ellipse(ctx, x, y - 34, 22, 7, '#c08b52');
}

export function paintHarborMarket(ctx, v, t) {
  // sunset sky and sea band
  box(ctx, 0, 0, 600, 600, verticalGradient(ctx, 0, 600, [
    [0, '#ffd98a'], [0.32, '#ff9a5c'], [0.55, '#f2708a'], [0.72, '#c65d8f'], [1, '#7c4a72'],
  ]));
  disc(ctx, 500, 92, 42, '#fff3b0');
  disc(ctx, 500, 92, 34, '#ffe066');
  cloud(ctx, 96, 66, 1, 'rgba(255,240,220,0.9)');
  cloud(ctx, 408, 52, 0.8, 'rgba(255,230,210,0.85)');
  cloud(ctx, 196, 128, 0.7, 'rgba(255,220,200,0.7)');

  // gulls (difference: one extra gull in variant 1)
  const gull = (x, y, s) => {
    ctx.strokeStyle = '#37474f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x - 9 * s, y, 9 * s, Math.PI * 1.15, Math.PI * 1.95);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + 9 * s, y, 9 * s, Math.PI * 1.05, Math.PI * 1.85);
    ctx.stroke();
  };
  gull(70, 116, 1); gull(238, 58, 0.8); gull(356, 104, 0.9); gull(560, 160, 0.75);
  if (v === 1) gull(168, 84, 1.1);

  // distant headland + lighthouse
  poly(ctx, [[0, 300], [120, 238], [210, 300]], '#8e5578');
  box(ctx, 52, 196, 20, 52, '#fff3d6');
  box(ctx, 52, 210, 20, 10, '#e63b5f');
  box(ctx, 52, 228, 20, 10, '#e63b5f');
  poly(ctx, [[48, 196], [62, 178], [76, 196]], '#37474f');
  disc(ctx, 62, 190, 5, '#ffe066');

  // sailboat right (difference: star emblem vs moon)
  poly(ctx, [[486, 292], [580, 292], [562, 316], [500, 316]], '#5b3a1e');
  line(ctx, 522, 292, 522, 168, '#5b3a1e', 5);
  poly(ctx, [[528, 176], [528, 284], [578, 284]], '#fff8e7');
  poly(ctx, [[516, 196], [516, 284], [478, 284]], '#ffe3ec');
  if (v === 0) star(ctx, 522, 222, 17, '#ffb703');
  else {
    disc(ctx, 522, 222, 15, '#5b4bc4');
    disc(ctx, 530, 216, 12, '#fff8e7');
  }
  poly(ctx, [[522, 168], [548, 176], [522, 186]], '#e63b5f');

  // clock tower centre (difference: the hour)
  box(ctx, 272, 96, 56, 196, '#a9713f');
  box(ctx, 264, 88, 72, 16, '#8a5a33');
  poly(ctx, [[258, 92], [300, 44], [342, 92]], '#0e7c86');
  disc(ctx, 300, 40, 7, '#ffb703');
  wallClock(ctx, 300, 118, 30, v === 0 ? 4 : 6, v === 0 ? 0 : 30);
  roundBox(ctx, 286, 176, 28, 44, 12, '#5b3a1e');
  disc(ctx, 300, 196, 9, '#ffe066');
  label(ctx, 'PIER 9', 300, 248, 17, '#fff3d6');
  box(ctx, 282, 258, 36, 34, '#8a5a33');

  // lantern strings (difference: the big lantern at 118,196)
  const rng = seededRng(42);
  for (const [yBase, sag, count, r] of [[150, 34, 9, 15], [216, 26, 11, 12]]) {
    ctx.strokeStyle = 'rgba(60,35,60,0.8)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let x = -10; x <= 610; x += 10) {
      const y = yBase + Math.sin((x / 600) * Math.PI) * sag;
      if (x === -10) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    const cols = ['#e63b5f', '#ffb703', '#ff7b54', '#ff5d8f', '#ffd23f'];
    for (let i = 0; i < count; i++) {
      const x = 34 + i * ((600 - 68) / (count - 1));
      const y = yBase + Math.sin((x / 600) * Math.PI) * sag + r + 6;
      if (Math.abs(x - 118) < 30 && yBase === 150) continue; // the big one sits here
      lantern(ctx, x, y, r, cols[(i + Math.floor(rng() * 2)) % cols.length], true);
    }
  }
  lantern(ctx, 118, 196, 25, v === 0 ? '#e63b3b' : '#12b5a5', true);
  label(ctx, v === 0 ? '祭' : '祭', 118, 196, 22, '#fff3d6');

  // three stalls
  stall(ctx, 18, 176, '#e63b5f', '#fff3d6', [
    { text: 'FRESH FISH', size: 19, fill: '#37474f' },
    { text: v === 0 ? '¥350' : '¥850', size: 26, fill: '#e63b5f' },
  ], (c, x) => {
    for (let i = 0; i < 4; i++) { // hanging fish
      const fx = x + 30 + i * 40;
      ellipse(c, fx, 428, 16, 8, '#7fd1e8');
      poly(c, [[fx - 14, 428], [fx - 26, 418], [fx - 26, 438]], '#3fa7c4');
      disc(c, fx + 9, 425, 2.6, '#243b53');
    }
    label(c, '3 FOR 900', x + 88, 462, 15, '#fff3d6');
  });
  stall(ctx, 212, 176, v === 0 ? '#0e7c86' : '#ffb703', '#fff3d6', [
    { text: 'LANTERNS', size: 20, fill: '#37474f' },
    { text: '2 FOR ¥500', size: 21, fill: '#0e7c86' },
  ], (c, x) => {
    const cols = ['#e63b5f', '#ffb703', '#12b5a5', '#ff7b54'];
    for (let i = 0; i < 4; i++) lantern(c, x + 28 + i * 40, 434, 15, cols[i], false);
    label(c, 'HAND MADE', x + 88, 464, 15, '#fff3d6');
  });
  stall(ctx, 406, 176, '#ff7b54', '#fff3d6', [
    { text: 'HOT TEA', size: 20, fill: '#37474f' },
    { text: '¥200', size: 26, fill: '#e63b5f' },
  ], (c, x) => {
    for (let i = 0; i < 4; i++) { // teapots
      const px = x + 30 + i * 40;
      ellipse(c, px, 436, 15, 12, ['#0e7c86', '#e63b5f', '#ffb703', '#5b4bc4'][i]);
      disc(c, px, 422, 4, '#37474f');
      line(c, px + 13, 432, px + 22, 424, '#37474f', 4);
    }
    label(c, 'SWEET · HOT', x + 88, 464, 15, '#fff3d6');
  });

  // dock planks
  box(ctx, 0, 476, 600, 124, '#7a4e2c');
  for (let y = 492; y < 600; y += 22) line(ctx, 0, y, 600, y, 'rgba(60,35,18,0.55)', 3);
  for (let x = 30; x < 600; x += 74) line(ctx, x, 476, x - 14, 600, 'rgba(60,35,18,0.35)', 3);

  // barrels (difference: one missing)
  barrel(ctx, 52, 530);
  barrel(ctx, 196, 536);
  if (v === 0) barrel(ctx, 128, 528);
  else { // rope coil where the barrel was
    ring(ctx, 128, 552, 20, '#d9b380', 7);
    ring(ctx, 128, 552, 11, '#c49a5e', 6);
  }

  // apple crate centre (difference: red vs green)
  crate(ctx, 252, 528, 96, 52, v === 0 ? '#e63b3b' : '#7ac74f');
  label(ctx, v === 0 ? 'APPLE ¥120' : 'APPLE ¥120', 300, 592, 15, '#fff3d6');
  crate(ctx, 368, 540, 74, 42, '#ffb703');
  crate(ctx, 28, 556, 70, 38, '#ff7b54');

  // market crowd
  person(ctx, 232, 512, 0.95, '#0e7c86', '#37474f');
  person(ctx, 404, 520, 0.9, '#e63b5f', '#243b53');
  person(ctx, 548, 528, 0.95, '#ffb703', '#5b4bc4');
  disc(ctx, 232, 472, 13, '#ffd23f'); // straw hat
  ellipse(ctx, 232, 476, 19, 5, '#ffd23f');

  // bunting across the dock front
  const flagCols = ['#e63b5f', '#ffb703', '#12b5a5', '#ff7b54', '#5b4bc4'];
  for (let i = 0; i < 14; i++) {
    const x = 12 + i * 43;
    const y = 484 + Math.sin(i * 1.7) * 3;
    poly(ctx, [[x, y], [x + 26, y], [x + 13, y + 22]], flagCols[i % flagCols.length]);
  }
  // cat on a crate (difference: asleep vs awake)
  box(ctx, 440, 512, 76, 62, '#b07a45');
  box(ctx, 440, 512, 76, 9, '#8a5a33');
  ellipse(ctx, 478, 500, 30, 17, '#f2994a');
  disc(ctx, 456, 486, 15, '#f2994a');
  poly(ctx, [[445, 478], [448, 462], [458, 474]], '#f2994a');
  poly(ctx, [[462, 474], [472, 462], [474, 478]], '#f2994a');
  ctx.strokeStyle = '#d97b2f';
  ctx.lineWidth = 4;
  for (const dx of [-8, 4, 16]) { ctx.beginPath(); ctx.arc(478 + dx, 498, 9, 0.3, 2.4); ctx.stroke(); }
  if (v === 0) {
    line(ctx, 448, 486, 456, 486, '#37474f', 3);
    line(ctx, 462, 486, 470, 486, '#37474f', 3);
    label(ctx, 'Z z', 438, 452, 20, '#fff3d6');
  } else {
    disc(ctx, 452, 486, 3.4, '#243b53');
    disc(ctx, 466, 486, 3.4, '#243b53');
    line(ctx, 456, 494, 462, 494, '#b3541e', 2.5);
  }
  ctx.strokeStyle = '#f2994a';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(512, 496, 16, -0.6, 1.8);
  ctx.stroke();

  void t;
}
