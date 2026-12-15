// Scene 2: Great Aquarium Tank — bright cyan water, a turtle, jellyfish,
// coral gardens, fish schools and a treasure chest on the sand.
import {
  box, disc, ellipse, label, line, poly, ring, roundBox,
  seededRng, signBoard, star, verticalGradient,
} from './paint-kit.js';

function fish(ctx, x, y, s, body, stripe, flip = 1) {
  ellipse(ctx, x, y, 20 * s, 11 * s, body);
  poly(ctx, [[x - 18 * s * flip, y], [x - 32 * s * flip, y - 11 * s], [x - 32 * s * flip, y + 11 * s]], body);
  if (stripe) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(x, y, 20 * s, 11 * s, 0, 0, Math.PI * 2);
    ctx.clip();
    box(ctx, x - 4 * s, y - 12 * s, 7 * s, 24 * s, stripe);
    box(ctx, x + 9 * s * flip, y - 12 * s, 5 * s, 24 * s, stripe);
    ctx.restore();
  }
  disc(ctx, x + 12 * s * flip, y - 3 * s, 2.6 * s, '#12303f');
  poly(ctx, [[x - 2 * s, y - 9 * s], [x + 6 * s, y - 17 * s], [x + 9 * s, y - 8 * s]], stripe || body);
}

function coral(ctx, x, y, s, color) {
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  const branch = (bx, by, ang, len, w, depth) => {
    const ex = bx + Math.cos(ang) * len;
    const ey = by + Math.sin(ang) * len;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    disc(ctx, ex, ey, w * 0.62, color);
    if (depth > 0) {
      branch(ex, ey, ang - 0.55, len * 0.72, w * 0.72, depth - 1);
      branch(ex, ey, ang + 0.5, len * 0.7, w * 0.72, depth - 1);
    }
  };
  branch(x, y, -Math.PI / 2, 34 * s, 11 * s, 3);
}

function seaweed(ctx, x, y, h, color, sway) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.bezierCurveTo(x + sway, y - h * 0.35, x - sway, y - h * 0.7, x + sway * 0.6, y - h);
  ctx.stroke();
}

export function paintAquariumTank(ctx, v, t) {
  box(ctx, 0, 0, 600, 600, verticalGradient(ctx, 0, 600, [
    [0, '#5fe3f0'], [0.35, '#17b6d9'], [0.75, '#0b7fb8'], [1, '#0a5f96'],
  ]));
  // god rays
  ctx.fillStyle = 'rgba(255,255,255,0.13)';
  for (const [x, w] of [[60, 70], [210, 46], [360, 84], [510, 52]]) {
    poly(ctx, [[x, 0], [x + w, 0], [x + w + 90, 600], [x + 60, 600]], 'rgba(255,255,255,0.10)');
  }
  // tank arch frame hint at top
  ctx.strokeStyle = 'rgba(10,60,90,0.55)';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(300, 640, 560, Math.PI * 1.18, Math.PI * 1.82);
  ctx.stroke();

  // feeding sign (difference: the time)
  signBoard(ctx, 300, 64, 252, 56, '#083b57', '#ffd23f', [
    { text: 'SHARK FEEDING', size: 19, fill: '#bff3ff' },
    { text: v === 0 ? '14:00' : '16:00', size: 27, fill: '#ffd23f' },
  ]);
  label(ctx, 'TANK 7 · 24°C', 92, 112, 16, 'rgba(255,255,255,0.9)');
  label(ctx, 'DEPTH 6 m', 516, 44, 16, 'rgba(255,255,255,0.9)');

  // turtle (difference: shell pattern)
  ellipse(ctx, 150, 170, 58, 40, '#2e9e6b');
  ellipse(ctx, 150, 170, 46, 31, '#57c785');
  if (v === 0) {
    for (const [dx, dy] of [[-26, -12], [0, -18], [26, -12], [-14, 8], [14, 8], [0, 16]]) {
      disc(ctx, 150 + dx, 170 + dy, 9, '#1e7a4f');
    }
  } else {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(150, 170, 46, 31, 0, 0, Math.PI * 2);
    ctx.clip();
    for (let i = -2; i <= 2; i++) box(ctx, 150 + i * 19 - 5, 132, 10, 76, '#1e7a4f');
    ctx.restore();
  }
  disc(ctx, 214, 158, 16, '#57c785');
  disc(ctx, 220, 154, 3.4, '#12303f');
  ellipse(ctx, 104, 208, 20, 10, '#2e9e6b', 0.7);
  ellipse(ctx, 196, 206, 20, 10, '#2e9e6b', -0.7);
  ellipse(ctx, 92, 140, 17, 9, '#2e9e6b', -0.6);

  // jellyfish (difference: colour) + two small ones
  const jelly = (x, y, s, body, tent) => {
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.arc(x, y, 30 * s, Math.PI, 0);
    ctx.quadraticCurveTo(x, y + 16 * s, x - 30 * s, y);
    ctx.fill();
    disc(ctx, x - 11 * s, y - 13 * s, 5 * s, 'rgba(255,255,255,0.65)');
    disc(ctx, x + 12 * s, y - 9 * s, 4 * s, 'rgba(255,255,255,0.65)');
    ctx.strokeStyle = tent;
    ctx.lineWidth = 4 * s;
    ctx.lineCap = 'round';
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(x + i * 11 * s, y + 8 * s);
      ctx.bezierCurveTo(x + i * 11 * s - 8 * s, y + 34 * s, x + i * 11 * s + 8 * s, y + 52 * s, x + i * 11 * s, y + 76 * s);
      ctx.stroke();
    }
  };
  jelly(452, 132, 1.15, v === 0 ? '#ff5d8f' : '#8b5cf6', v === 0 ? '#ffb3c9' : '#c4b5fd');
  jelly(84, 300, 0.62, '#ffd23f', '#ffe9a3');
  jelly(548, 236, 0.55, '#37e0c8', '#a7f3ea');

  // fish schools (seeded, identical in both panels)
  const rng = seededRng(7);
  const schoolCols = [['#ffd23f', '#f2994a'], ['#ff8fab', '#ffffff'], ['#7fd1e8', '#ffffff'], ['#ffa94d', '#e63b3b']];
  for (let i = 0; i < 26; i++) {
    const x = 40 + rng() * 520;
    const y = 120 + rng() * 330;
    if (Math.hypot(x - 330, y - 300) < 70 || Math.hypot(x - 210, y - 392) < 70) continue;
    const [b, s] = schoolCols[i % schoolCols.length];
    fish(ctx, x, y, 0.55 + rng() * 0.4, b, s, rng() > 0.5 ? 1 : -1);
  }
  // clownfish hero (difference: colour)
  fish(ctx, 330, 300, 1.5, v === 0 ? '#ff7b1c' : '#2f7bff', '#ffffff');
  // angelfish (difference: stripes vs spots)
  ellipse(ctx, 210, 392, 30, 36, '#ffe066');
  poly(ctx, [[184, 392], [156, 366], [156, 418]], '#ffd23f');
  if (v === 0) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(210, 392, 30, 36, 0, 0, Math.PI * 2);
    ctx.clip();
    box(ctx, 196, 352, 10, 80, '#243b53');
    box(ctx, 218, 352, 10, 80, '#243b53');
    ctx.restore();
  } else {
    for (const [dx, dy] of [[-14, -16], [8, -22], [-4, 2], [16, 10], [-16, 18], [4, 24]]) {
      disc(ctx, 210 + dx, 392 + dy, 6.5, '#243b53');
    }
  }
  disc(ctx, 228, 380, 3.6, '#12303f');

  // octopus (difference: wink)
  disc(ctx, 520, 318, 34, '#ff6b9d');
  for (let i = 0; i < 5; i++) {
    const x = 492 + i * 14;
    ctx.strokeStyle = '#ff6b9d';
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, 344);
    ctx.quadraticCurveTo(x + (i % 2 ? 12 : -12), 372, x + (i % 2 ? 20 : -20), 386);
    ctx.stroke();
  }
  disc(ctx, 508, 314, 5, '#12303f');
  if (v === 0) disc(ctx, 532, 314, 5, '#12303f');
  else line(ctx, 526, 314, 538, 314, '#12303f', 4);
  ctx.strokeStyle = '#c2437a';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(520, 326, 9, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  disc(ctx, 496, 328, 6, 'rgba(255,160,190,0.8)');
  disc(ctx, 544, 328, 6, 'rgba(255,160,190,0.8)');

  // sand floor
  poly(ctx, [[0, 512], [140, 492], [320, 510], [470, 494], [600, 512], [600, 600], [0, 600]], '#f6d68a');
  const rng2 = seededRng(99);
  for (let i = 0; i < 40; i++) disc(ctx, rng2() * 600, 520 + rng2() * 72, 2.4, 'rgba(190,150,80,0.7)');

  // coral garden (difference: one branch missing at 78,470)
  coral(ctx, 40, 540, 1.1, '#ff6b9d');
  if (v === 0) coral(ctx, 78, 540, 1.25, '#ff8c42');
  else coral(ctx, 78, 540, 0.45, '#ff8c42');
  coral(ctx, 140, 548, 0.9, '#c77dff');
  coral(ctx, 392, 546, 1.05, '#ff6b9d');
  coral(ctx, 566, 548, 0.95, '#ff8c42');
  seaweed(ctx, 180, 556, 120, '#1e9e6b', 14);
  seaweed(ctx, 206, 560, 92, '#27b57f', -12);
  seaweed(ctx, 452, 556, 108, '#1e9e6b', 12);
  seaweed(ctx, 30, 560, 84, '#27b57f', -10);
  // anemone puffs
  for (const [x, y, c] of [[300, 540, '#ff8fab'], [348, 556, '#c77dff'], [112, 566, '#37e0c8']]) {
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI - Math.PI;
      line(ctx, x, y, x + Math.cos(a) * 20, y + Math.sin(a) * 20 - 6, c, 6);
    }
    disc(ctx, x, y, 9, c);
  }

  // starfish (difference: extra one)
  star(ctx, 160, 566, 17, '#ff8c42');
  star(ctx, 420, 574, 14, '#ff5d8f');
  if (v === 1) star(ctx, 238, 548, 18, '#ffd23f');
  else { // shells where the starfish would be
    ellipse(ctx, 228, 552, 13, 9, '#ffe3ec');
    ellipse(ctx, 252, 556, 10, 7, '#fff3d6');
  }
  // crab
  ellipse(ctx, 96, 586, 20, 12, '#e63b3b');
  disc(ctx, 70, 574, 10, '#e63b3b');
  disc(ctx, 122, 574, 10, '#e63b3b');
  disc(ctx, 90, 578, 3, '#12303f');
  disc(ctx, 102, 578, 3, '#12303f');

  // treasure chest (difference: open with gold vs closed)
  box(ctx, 434, 512, 88, 52, '#8a5a33');
  box(ctx, 434, 512, 88, 10, '#6b4226');
  box(ctx, 470, 512, 16, 52, '#ffd23f');
  if (v === 1) {
    ctx.save();
    ctx.translate(434, 512);
    ctx.rotate(-0.85);
    roundBox(ctx, 0, -26, 88, 28, 12, '#a9713f');
    box(ctx, 36, -26, 16, 28, '#ffd23f');
    ctx.restore();
    for (const [dx, dy] of [[-26, -8], [-8, -16], [10, -14], [26, -6], [0, -4]]) {
      disc(ctx, 478 + dx, 512 + dy, 10, '#ffd23f');
      disc(ctx, 478 + dx, 512 + dy, 6, '#ffb703');
    }
    star(ctx, 478, 478, 9, '#fff3b0');
    star(ctx, 446, 492, 7, '#fff3b0');
  } else {
    roundBox(ctx, 434, 486, 88, 30, 13, '#a9713f');
    box(ctx, 470, 486, 16, 30, '#ffd23f');
    disc(ctx, 478, 522, 9, '#ffb703');
    disc(ctx, 478, 522, 4, '#8a5a33');
  }

  // bubbles everywhere
  const rng3 = seededRng(1234);
  for (let i = 0; i < 46; i++) {
    const x = 16 + rng3() * 568;
    const y = 100 + rng3() * 440;
    const r = 3 + rng3() * 7;
    ring(ctx, x, y, r, 'rgba(255,255,255,0.75)', 2);
    disc(ctx, x - r * 0.35, y - r * 0.35, r * 0.28, 'rgba(255,255,255,0.9)');
  }
  void t;
}
