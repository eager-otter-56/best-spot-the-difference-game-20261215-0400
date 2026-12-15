// Scene 5: Hilltop Observatory — violet dusk (kept bright), a great telescope
// under its dome, moon, ringed planet, comet and a star-chart board.
import {
  box, disc, ellipse, label, line, person, pineTree, poly, ring,
  roundBox, seededRng, signBoard, star, verticalGradient,
} from './paint-kit.js';

export function paintObservatory(ctx, v, t) {
  box(ctx, 0, 0, 600, 600, verticalGradient(ctx, 0, 600, [
    [0, '#3d348b'], [0.42, '#5b4bc4'], [0.72, '#8b5cf6'], [1, '#c65d8f'],
  ]));
  // star field
  const rng = seededRng(2024);
  for (let i = 0; i < 130; i++) {
    const x = rng() * 600;
    const y = rng() * 420;
    const r = 1 + rng() * 2.2;
    disc(ctx, x, y, r, rng() > 0.25 ? 'rgba(255,255,255,0.95)' : '#ffe9a3');
  }
  for (const [x, y] of [[140, 60], [300, 130], [556, 210], [60, 220], [452, 262]]) {
    star(ctx, x, y, 8, '#fff3b0', 4);
  }

  // moon (difference: crescent vs full)
  disc(ctx, 96, 96, 38, '#fff3b0');
  disc(ctx, 82, 84, 7, 'rgba(220,190,120,0.7)');
  disc(ctx, 108, 110, 5.5, 'rgba(220,190,120,0.7)');
  if (v === 0) disc(ctx, 122, 80, 33, '#453b96');

  // comet (difference: tail colour)
  const tail = v === 0 ? '#37e0c8' : '#ff8c42';
  poly(ctx, [[400, 84], [318, 44], [330, 66], [392, 98]], tail);
  poly(ctx, [[400, 84], [336, 96], [392, 98]], 'rgba(255,255,255,0.55)');
  disc(ctx, 404, 86, 13, '#ffffff');
  disc(ctx, 404, 86, 8, '#bfe9ff');

  // ringed planet (difference: the ring)
  disc(ctx, 492, 130, 30, '#ffb703');
  ctx.save();
  ctx.beginPath();
  ctx.arc(492, 130, 30, 0, Math.PI * 2);
  ctx.clip();
  box(ctx, 458, 116, 68, 9, '#ff8c42');
  box(ctx, 458, 134, 68, 8, '#f2708a');
  ctx.restore();
  if (v === 0) {
    ctx.strokeStyle = '#ffe9a3';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.ellipse(492, 130, 52, 15, -0.32, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#ffd23f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(492, 130, 62, 19, -0.32, 0, Math.PI * 2);
    ctx.stroke();
  }
  disc(ctx, 556, 84, 11, '#37e0c8');
  label(ctx, 'SATURN', 492, 188, 14, 'rgba(255,255,255,0.9)');

  // constellation (difference: one star out)
  const cons = [[128, 208], [156, 176], [180, 180], [206, 152], [232, 168], [252, 138]];
  ctx.strokeStyle = 'rgba(255,233,163,0.8)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  cons.forEach(([x, y], i) => { if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); });
  ctx.stroke();
  cons.forEach(([x, y], i) => {
    if (i === 2 && v === 1) { ring(ctx, x, y, 6, 'rgba(255,255,255,0.35)', 2); return; }
    star(ctx, x, y, i === 2 ? 11 : 8, '#ffe9a3', 4);
  });
  label(ctx, 'LYRA', 196, 226, 14, 'rgba(255,233,163,0.95)');

  // satellite (difference: drifts in)
  if (v === 1) {
    roundBox(ctx, 336, 178, 28, 20, 4, '#cfd8dc');
    box(ctx, 302, 180, 30, 16, '#2f7bff');
    box(ctx, 368, 180, 30, 16, '#2f7bff');
    line(ctx, 310, 180, 310, 196, '#bfe9ff', 2);
    line(ctx, 322, 180, 322, 196, '#bfe9ff', 2);
    line(ctx, 378, 180, 378, 196, '#bfe9ff', 2);
    line(ctx, 390, 180, 390, 196, '#bfe9ff', 2);
    disc(ctx, 350, 188, 4, '#e63b3b');
  }

  // hill
  poly(ctx, [[0, 600], [0, 470], [160, 428], [380, 442], [600, 486], [600, 600]], '#2e6b5e');
  poly(ctx, [[0, 600], [0, 528], [240, 500], [600, 540], [600, 600]], '#24584d');
  pineTree(ctx, 36, 520, 1.15, '#175c46');
  pineTree(ctx, 566, 536, 1.05, '#175c46');
  pineTree(ctx, 522, 512, 0.8, '#1e7a5c');

  // owl on a branch (difference: eyes)
  line(ctx, 8, 336, 118, 322, '#5b3a1e', 9);
  ellipse(ctx, 64, 300, 24, 30, '#a9713f');
  ellipse(ctx, 64, 308, 15, 20, '#e8c39a');
  poly(ctx, [[46, 278], [52, 260], [62, 274]], '#a9713f');
  poly(ctx, [[82, 278], [76, 260], [66, 274]], '#a9713f');
  disc(ctx, 55, 292, 9, '#fff8e7');
  disc(ctx, 73, 292, 9, '#fff8e7');
  if (v === 0) {
    line(ctx, 49, 292, 61, 292, '#37474f', 3.5);
    line(ctx, 67, 292, 79, 292, '#37474f', 3.5);
    label(ctx, 'Z z', 102, 262, 18, '#ffe9a3');
  } else {
    disc(ctx, 55, 292, 4.5, '#243b53');
    disc(ctx, 73, 292, 4.5, '#243b53');
  }
  poly(ctx, [[59, 300], [69, 300], [64, 307]], '#ffb703');

  // observatory building + dome
  box(ctx, 176, 392, 248, 140, '#e8e4f5');
  box(ctx, 176, 392, 248, 14, '#b8aee0');
  ctx.fillStyle = '#f4f1ff';
  ctx.beginPath();
  ctx.arc(300, 396, 118, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8b7fd4';
  ctx.lineWidth = 4;
  for (const dx of [-72, -36, 0, 36, 72]) {
    ctx.beginPath();
    ctx.moveTo(300 + dx, 396);
    ctx.quadraticCurveTo(300 + dx * 0.72, 300, 300, 278);
    ctx.stroke();
  }
  // dome slit
  poly(ctx, [[286, 396], [300, 282], [322, 282], [322, 396]], '#3d348b');
  // flag on dome (difference: star vs dots)
  line(ctx, 300, 282, 300, 224, '#e8e4f5', 5);
  poly(ctx, [[300, 226], [346, 238], [300, 254]], '#e63b5f');
  if (v === 0) star(ctx, 316, 240, 9, '#ffffff');
  else { disc(ctx, 312, 236, 4, '#ffffff'); disc(ctx, 324, 244, 4, '#ffffff'); disc(ctx, 312, 248, 3.4, '#ffffff'); }
  disc(ctx, 300, 220, 6, '#ffd23f');

  // telescope through the slit (difference: swung side)
  const dir = v === 0 ? 1 : -1;
  ctx.save();
  ctx.translate(300, 330);
  ctx.rotate(dir * -0.62);
  roundBox(ctx, -16, -118, 32, 128, 10, '#ffd23f');
  box(ctx, -16, -118, 32, 16, '#e63b5f');
  box(ctx, -16, -52, 32, 12, '#0e7c86');
  disc(ctx, 0, -118, 17, '#37474f');
  disc(ctx, 0, -118, 11, '#bfe9ff');
  ctx.restore();
  poly(ctx, [[300, 348], [268, 430], [288, 430], [300, 372], [312, 430], [332, 430]], '#546e7a');
  disc(ctx, 300, 346, 13, '#37474f');

  // building windows (difference: one dark)
  const win = (x, y, lit) => {
    roundBox(ctx, x - 16, y - 19, 32, 38, 6, lit ? '#ffe9a3' : '#33566e');
    line(ctx, x, y - 19, x, y + 19, '#8b7fd4', 3);
  };
  win(210, 392 + 44, v === 0);
  win(262, 436, true);
  win(368, 436, true);
  roundBox(ctx, 282, 462, 38, 70, 8, '#5b4bc4');
  disc(ctx, 312, 498, 4, '#ffd23f');
  label(ctx, 'EST. 1911', 300, 452, 14, '#5b4bc4');

  // star-chart board (difference: label)
  box(ctx, 62, 428, 116, 86, '#243b53');
  ctx.strokeStyle = '#ffd23f';
  ctx.lineWidth = 4;
  ctx.strokeRect(62, 428, 116, 86);
  const rng2 = seededRng(8);
  for (let i = 0; i < 22; i++) disc(ctx, 70 + rng2() * 100, 436 + rng2() * 52, 1.8, '#ffffff');
  ring(ctx, 96, 462, 15, '#37e0c8', 2.5);
  ring(ctx, 140, 452, 10, '#ff8fab', 2.5);
  label(ctx, v === 0 ? 'M42 · ORION' : 'M24 · ORION', 120, 498, 16, '#ffe9a3');
  line(ctx, 78, 514, 70, 548, '#5b3a1e', 6);
  line(ctx, 162, 514, 170, 548, '#5b3a1e', 6);

  // opening sign (difference: the time)
  signBoard(ctx, 470, 470, 176, 54, '#243b53', '#37e0c8', [
    { text: 'STAR PARTY', size: 18, fill: '#bff3ff' },
    { text: v === 0 ? 'OPEN 19:30' : 'OPEN 21:30', size: 23, fill: '#ffd23f' },
  ]);
  line(ctx, 440, 497, 436, 548, '#5b3a1e', 6);
  line(ctx, 500, 497, 504, 548, '#5b3a1e', 6);

  // rocket model (difference: stripe colour)
  ellipse(ctx, 530, 360, 20, 46, '#f4f1ff');
  poly(ctx, [[512, 330], [530, 296], [548, 330]], '#e63b5f');
  box(ctx, 511, 356, 38, 13, v === 0 ? '#e63b5f' : '#37e0c8');
  disc(ctx, 530, 340, 9, '#bfe9ff');
  ctx.strokeStyle = '#8b7fd4';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(530, 340, 9, 0, Math.PI * 2); ctx.stroke();
  poly(ctx, [[512, 392], [494, 428], [514, 424]], '#e63b5f');
  poly(ctx, [[548, 392], [566, 428], [546, 424]], '#e63b5f');
  poly(ctx, [[520, 406], [530, 440], [540, 406]], '#ffb703');
  label(ctx, 'AURORA-1', 530, 452, 13, '#ffffff');

  // astronomer + small telescope + lanterns on the path
  person(ctx, 402, 540, 0.95, '#ffd23f', '#37474f');
  line(ctx, 428, 522, 452, 496, '#cfd8dc', 9);
  line(ctx, 440, 516, 432, 548, '#546e7a', 4);
  line(ctx, 440, 516, 452, 548, '#546e7a', 4);
  for (const [x, y] of [[238, 556], [330, 570], [452, 578]]) {
    disc(ctx, x, y, 13, 'rgba(255,214,120,0.4)');
    ellipse(ctx, x, y, 9, 12, '#ffb703');
    box(ctx, x - 5, y - 15, 10, 5, '#5b3a1e');
  }
  label(ctx, '12 TELESCOPES · CLEAR SKIES', 300, 588, 15, 'rgba(255,255,255,0.92)');
  void t;
}
