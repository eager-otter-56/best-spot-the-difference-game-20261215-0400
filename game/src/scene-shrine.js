// Exhibit II — Mountain Shrine in Snow, painted: blue-shadowed snow,
// vermilion torii with wood grain, stone lanterns, fox statues.
import { disc, ellipse, label, line, poly, seededRng } from './paint-kit.js';
import {
  CREAM, INDIGO, OCHRE, PINE, VERMILION, banner, barrel, cat, celestial,
  cloudPuff, figure, finish, glow, house, lantern, mountains, pine, shade,
  sign, sky, stoneLantern, precipitation,
} from './scene-kit.js';

function foxStatue(ctx, x, y, s, bib = VERMILION) {
  const stoneG = ctx.createLinearGradient(x - 24 * s, y - 100 * s, x + 24 * s, y);
  stoneG.addColorStop(0, '#c4beb0');
  stoneG.addColorStop(0.55, '#a8a294');
  stoneG.addColorStop(1, '#7d7768');
  ellipse(ctx, x + 4 * s, y + 3 * s, 30 * s, 7 * s, 'rgba(90,110,150,0.35)');
  ctx.fillStyle = shade('#8d8574', -0.08);
  ctx.fillRect(x - 26 * s, y - 15 * s, 52 * s, 15 * s);
  ellipse(ctx, x, y - 16 * s, 27 * s, 6 * s, '#f8f3e4');
  ctx.fillStyle = stoneG;
  ctx.beginPath();
  ctx.ellipse(x, y - 40 * s, 19 * s, 27 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  disc(ctx, x, y - 76 * s, 15 * s, stoneG);
  poly(ctx, [[x - 13 * s, y - 84 * s], [x - 10 * s, y - 104 * s], [x - 2 * s, y - 88 * s]], stoneG);
  poly(ctx, [[x + 13 * s, y - 84 * s], [x + 10 * s, y - 104 * s], [x + 2 * s, y - 88 * s]], stoneG);
  poly(ctx, [[x - 6 * s, y - 68 * s], [x + 6 * s, y - 68 * s], [x, y - 55 * s]], '#8d8574');
  disc(ctx, x - 6 * s, y - 78 * s, 2.4 * s, '#2c2a33');
  disc(ctx, x + 6 * s, y - 78 * s, 2.4 * s, '#2c2a33');
  ellipse(ctx, x, y - 90 * s, 13 * s, 5 * s, 'rgba(248,243,228,0.9)');
  // curled tail behind
  ctx.strokeStyle = '#98927f';
  ctx.lineWidth = 11 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 16 * s, y - 20 * s);
  ctx.quadraticCurveTo(x + 38 * s, y - 36 * s, x + 29 * s, y - 64 * s);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(248,243,228,0.85)';
  ctx.lineWidth = 5 * s;
  ctx.beginPath();
  ctx.moveTo(x + 33 * s, y - 48 * s);
  ctx.quadraticCurveTo(x + 34 * s, y - 58 * s, x + 29 * s, y - 64 * s);
  ctx.stroke();
  // red votive bib with fold shading
  const bibG = ctx.createLinearGradient(x - 14 * s, y - 60 * s, x + 14 * s, y - 60 * s);
  bibG.addColorStop(0, shade(bib, -0.26));
  bibG.addColorStop(0.5, shade(bib, 0.18));
  bibG.addColorStop(1, shade(bib, -0.3));
  poly(ctx, [[x - 14 * s, y - 60 * s], [x + 14 * s, y - 60 * s], [x, y - 34 * s]], bibG);
  disc(ctx, x, y - 52 * s, 3.4 * s, OCHRE);
}

export function paintMountainShrine(ctx, variant, t, restored) {
  const echo = variant === 1;
  const ch = (i) => echo && !(restored && restored.has(i));
  void t;
  // pale winter sky, veiled sun, soft clouds
  sky(ctx, [[0, '#93aec9'], [0.42, '#ccd6d2'], [0.68, '#efe0bd'], [1, '#f3e5c3']], 600);
  celestial(ctx, 512, 74, 32, '#f2e3c2');
  cloudPuff(ctx, 130, 86, 1.05, '#f4ecd8', '#b9c4cf');
  cloudPuff(ctx, 380, 130, 0.85, '#e9e2cf', '#a9b8c6');
  // snow mountains with aerial haze, then forested foothills
  mountains(ctx, [[0, 302], [80, 196], [160, 264], [250, 180], [340, 260], [440, 200], [530, 270], [600, 228]],
    436, '#7d97b5', '#dfe4da', [[80, 196], [250, 180], [440, 200]]);
  mountains(ctx, [[0, 384], [120, 324], [260, 368], [420, 328], [600, 380]], 474, '#5d7a68', '#e8e2cc');
  const rng = seededRng(61);
  for (let i = 0; i < 60; i++) {
    const x = rng() * 600;
    const y = 336 + rng() * 104;
    poly(ctx, [[x, y - 15], [x - 7, y], [x + 7, y]], `rgba(38,66,52,${0.5 + rng() * 0.4})`);
  }
  // shrine hall behind the torii, snow on its roof
  house(ctx, 238, 322, 252, 168, {
    roof: '#3d4a63', wall: '#e8d5a8', windows: [4, 1, 4], noren: VERMILION, seed: 62, snow: true,
  });
  // bronze bell under the left eave — only in the echo
  if (ch(1)) {
    line(ctx, 176, 176, 176, 196, '#4a3421', 4);
    const bellG = ctx.createLinearGradient(156, 196, 196, 228);
    bellG.addColorStop(0, '#d9a84e');
    bellG.addColorStop(0.5, '#b8862e');
    bellG.addColorStop(1, '#7d5a1c');
    ctx.fillStyle = bellG;
    ctx.beginPath();
    ctx.moveTo(157, 228);
    ctx.quadraticCurveTo(154, 196, 176, 191);
    ctx.quadraticCurveTo(198, 196, 195, 228);
    ctx.quadraticCurveTo(176, 235, 157, 228);
    ctx.fill();
    ctx.strokeStyle = 'rgba(90,64,20,0.7)';
    ctx.lineWidth = 2.4;
    for (const y of [206, 218]) {
      ctx.beginPath();
      ctx.moveTo(158, y);
      ctx.quadraticCurveTo(176, y + 5, 194, y);
      ctx.stroke();
    }
    disc(ctx, 176, 212, 6, '#8a6d1f');
    ellipse(ctx, 176, 196, 15, 4.4, 'rgba(248,243,228,0.9)');
  }
  // shrine flag on the right (flips in the echo)
  line(ctx, 478, 322, 478, 102, '#4a3421', 5);
  disc(ctx, 478, 98, 6, OCHRE);
  const dir = ch(7) ? -1 : 1;
  const flagG = ctx.createLinearGradient(478, 110, 478 + dir * 54, 144);
  flagG.addColorStop(0, shade(VERMILION, 0.2));
  flagG.addColorStop(1, shade(VERMILION, -0.28));
  ctx.fillStyle = flagG;
  ctx.beginPath();
  ctx.moveTo(478, 108);
  ctx.quadraticCurveTo(478 + dir * 34, 114, 478 + dir * 54, 126);
  ctx.quadraticCurveTo(478 + dir * 32, 132, 478, 144);
  ctx.closePath();
  ctx.fill();
  disc(ctx, 478 + dir * 20, 126, 8, CREAM);
  banner(ctx, 112, 404, 148, CREAM, 1, '神');
  banner(ctx, 408, 400, 136, VERMILION, 1, '社');
  // snow ground with blue shadow drifts and sparkle
  const snowG = ctx.createLinearGradient(0, 430, 0, 600);
  snowG.addColorStop(0, '#f6f0dd');
  snowG.addColorStop(1, '#d9dfec');
  ctx.fillStyle = snowG;
  ctx.fillRect(0, 430, 600, 170);
  for (const [y, a] of [[462, 0.30], [502, 0.36], [546, 0.4], [582, 0.44]]) {
    ctx.strokeStyle = `rgba(125,151,191,${a})`;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-10, y);
    ctx.quadraticCurveTo(300, y - 18, 610, y);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-10, y - 5);
    ctx.quadraticCurveTo(300, y - 23, 610, y - 5);
    ctx.stroke();
  }
  const spark = seededRng(63);
  for (let i = 0; i < 70; i++) disc(ctx, spark() * 600, 436 + spark() * 158, 1.5, 'rgba(255,255,255,0.9)');
  // pines; the great right pine vanishes in the echo
  pine(ctx, 52, 456, 0.92, PINE, { snow: true, seed: 64 });
  if (!ch(3)) pine(ctx, 478, 444, 1.14, PINE, { snow: true, seed: 65 });
  else pine(ctx, 556, 456, 0.68, PINE, { snow: true, seed: 66 });
  pine(ctx, 150, 360, 0.58, '#274b3a', { snow: true, seed: 67 });
  // the great torii: vermilion lacquer with grain and snow on top
  const tx = 300;
  const ty = 528;
  const lacquer = (x0, x1) => {
    const g = ctx.createLinearGradient(x0, 0, x1, 0);
    g.addColorStop(0, shade(VERMILION, -0.34));
    g.addColorStop(0.36, shade(VERMILION, 0.20));
    g.addColorStop(1, shade(VERMILION, -0.42));
    return g;
  };
  for (const px of [tx - 104, tx + 104]) {
    ellipse(ctx, px + 10, ty + 6, 36, 8, 'rgba(90,110,150,0.35)');
    ctx.fillStyle = lacquer(px - 15, px + 15);
    ctx.fillRect(px - 15, 250, 30, ty - 250);
    ctx.strokeStyle = 'rgba(90,26,18,0.4)';
    ctx.lineWidth = 1.8;
    for (const dx of [-8, 0, 8]) line(ctx, px + dx, 258, px + dx, ty - 20, 'rgba(90,26,18,0.35)', 1.8);
    ctx.fillStyle = '#8d8574';
    ctx.fillRect(px - 23, ty - 17, 46, 17);
    ellipse(ctx, px, ty - 17, 31, 8, '#f8f3e4');
  }
  ctx.fillStyle = lacquer(tx - 170, tx + 170);
  ctx.beginPath();
  ctx.moveTo(tx - 170, 224);
  ctx.quadraticCurveTo(tx, 254, tx + 170, 224);
  ctx.lineTo(tx + 160, 258);
  ctx.quadraticCurveTo(tx, 284, tx - 160, 258);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(248,243,228,0.95)';
  ctx.beginPath();
  ctx.moveTo(tx - 170, 224);
  ctx.quadraticCurveTo(tx, 254, tx + 170, 224);
  ctx.lineTo(tx + 152, 237);
  ctx.quadraticCurveTo(tx, 263, tx - 152, 237);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = lacquer(tx - 140, tx + 140);
  ctx.fillRect(tx - 140, 292, 280, 23);
  ellipse(ctx, tx, 293, 140, 6, 'rgba(248,243,228,0.9)');
  ctx.fillStyle = '#2c2a33';
  ctx.fillRect(tx - 17, 256, 34, 38);
  label(ctx, '山', tx, 276, 23, CREAM, 'center', 900);
  // hanging banner between the pillars (repainted in the echo)
  line(ctx, tx - 36, 314, tx + 36, 314, '#4a3421', 4);
  const bannerColor = ch(0) ? INDIGO : '#f7ecd2';
  for (let i = 0; i < 3; i++) {
    const px = tx - 31 + i * 21;
    const g = ctx.createLinearGradient(px, 314, px + 21, 314);
    g.addColorStop(0, shade(bannerColor, -0.24));
    g.addColorStop(0.5, shade(bannerColor, 0.14));
    g.addColorStop(1, shade(bannerColor, -0.24));
    ctx.fillStyle = g;
    ctx.fillRect(px, 314, 20, 76);
  }
  disc(ctx, tx, 344, 17, ch(0) ? CREAM : VERMILION);
  label(ctx, '祭', tx, 345, 21, ch(0) ? INDIGO : CREAM, 'center', 900);
  line(ctx, tx - 20, 372, tx + 20, 372, ch(0) ? CREAM : VERMILION, 4);
  // stone steps up the middle, snow on each tread
  for (let i = 0; i < 4; i++) {
    const w = 150 + i * 34;
    const y = 528 + i * 19;
    const g = ctx.createLinearGradient(tx - w / 2, y, tx + w / 2, y + 17);
    g.addColorStop(0, i % 2 ? '#b3ac9c' : '#a29b88');
    g.addColorStop(1, i % 2 ? '#857f6e' : '#79735f');
    ctx.fillStyle = g;
    ctx.fillRect(tx - w / 2, y, w, 17);
    ctx.fillStyle = 'rgba(248,243,228,0.9)';
    ctx.fillRect(tx - w / 2, y, w, 5.4);
    ctx.strokeStyle = 'rgba(70,66,56,0.5)';
    ctx.lineWidth = 1.8;
    for (let sIdx = 1; sIdx < 5; sIdx++) {
      line(ctx, tx - w / 2 + (w / 5) * sIdx, y + 5, tx - w / 2 + (w / 5) * sIdx, y + 17, 'rgba(70,66,56,0.45)', 1.8);
    }
  }
  // step-count sign beside the steps
  line(ctx, 360, 550, 360, 494, '#4a3421', 6);
  sign(ctx, 360, 500, 124, 44, ch(4) ? '98 STEPS' : '124 STEPS', { size: 21 });
  // stone lanterns; the left one is dark in the echo
  stoneLantern(ctx, 92, 474, 1.04, !ch(2));
  stoneLantern(ctx, 508, 474, 1.04, true);
  // fox statues; the echo gains the right-hand one
  foxStatue(ctx, 158, 530, 0.92);
  if (ch(6)) foxStatue(ctx, 478, 530, 0.92);
  else barrel(ctx, 478, 530, 1.02, '#7a5230');
  // frozen pond, lower left (changes colour in the echo)
  const pondG = ctx.createRadialGradient(96, 534, 10, 120, 548, 92);
  if (ch(8)) { pondG.addColorStop(0, '#a8d2e2'); pondG.addColorStop(1, '#5d97b5'); }
  else { pondG.addColorStop(0, '#eef4f2'); pondG.addColorStop(1, '#b9cdd9'); }
  ellipse(ctx, 120, 550, 88, 35, pondG);
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 2.2;
  for (const [x, y, w] of [[72, 542, 54], [116, 558, 68], [94, 530, 40]]) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + w, y - 5);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(90,130,165,0.55)';
  for (const [x, y] of [[86, 556], [140, 538]]) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 26, y + 8);
    ctx.lineTo(x + 44, y + 2);
    ctx.stroke();
  }
  for (const x of [46, 60, 190]) {
    line(ctx, x, 550, x - 4, 508, '#7a6a3a', 3.4);
    ellipse(ctx, x - 4, 502, 5, 13, '#a88a4e');
  }
  // snowman with a swapped scarf
  ellipse(ctx, 536, 594, 34, 8, 'rgba(90,110,150,0.35)');
  const snowBall = (x, y, r) => {
    const g = ctx.createRadialGradient(x - r * 0.36, y - r * 0.4, r * 0.2, x, y, r);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(1, '#c3cfe2');
    disc(ctx, x, y, r, g);
  };
  snowBall(530, 568, 27);
  snowBall(530, 529, 20);
  disc(ctx, 524, 525, 2.6, '#2c2a33');
  disc(ctx, 536, 525, 2.6, '#2c2a33');
  poly(ctx, [[530, 531], [550, 535], [530, 538]], '#e07b2e');
  ellipse(ctx, 530, 543, 15, 4.6, 'rgba(150,170,205,0.6)');
  const scarf = ch(5) ? PINE : VERMILION;
  ctx.fillStyle = shade(scarf, -0.08);
  ctx.beginPath();
  ctx.roundRect(511, 543, 38, 11, 5);
  ctx.fill();
  ctx.fillStyle = shade(scarf, -0.2);
  ctx.fillRect(541, 550, 11, 27);
  line(ctx, 541, 570, 552, 570, shade(scarf, 0.3), 2.4);
  line(ctx, 508, 558, 478, 538, '#4a3421', 4);
  line(ctx, 552, 558, 581, 542, '#4a3421', 4);
  disc(ctx, 530, 562, 3, '#2c2a33');
  disc(ctx, 530, 576, 3, '#2c2a33');
  // worshippers, ema rack, barrels, hanging lanterns, cat
  figure(ctx, 252, 564, 0.86, INDIGO, {});
  figure(ctx, 336, 570, 0.72, VERMILION, {});
  figure(ctx, 196, 474, 0.70, PINE, { hat: true });
  ctx.fillStyle = '#6b4a2c';
  ctx.fillRect(34, 328, 70, 62);
  ctx.fillStyle = '#54381e';
  ctx.fillRect(34, 328, 70, 8);
  for (let i = 0; i < 6; i++) {
    const ex = 48 + (i % 3) * 21;
    const ey = 346 + Math.floor(i / 3) * 27;
    ctx.fillStyle = '#e8d5a8';
    ctx.beginPath();
    ctx.moveTo(ex - 8, ey - 6);
    ctx.lineTo(ex, ey - 12);
    ctx.lineTo(ex + 8, ey - 6);
    ctx.lineTo(ex + 8, ey + 10);
    ctx.lineTo(ex - 8, ey + 10);
    ctx.closePath();
    ctx.fill();
    disc(ctx, ex, ey + 1, 4, VERMILION);
  }
  barrel(ctx, 420, 456, 0.9);
  lantern(ctx, 238, 350, 16, '#f2b134', true, '神');
  lantern(ctx, 366, 350, 16, '#f2b134', true, '社');
  cat(ctx, 96, 334, 0.8, '#3a3f4a');
  precipitation(ctx, 55, 170, 'snow');
  finish(ctx, 202, 'rgba(70,86,120,0.18)');
}
