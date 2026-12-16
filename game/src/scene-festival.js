// Exhibit III — Night Festival Street, painted: warm lantern light on
// awnings and crowd, fireworks, great drum, festival stalls.
import { disc, ellipse, label, line, poly, seededRng } from './paint-kit.js';
import {
  CREAM, INDIGO, OCHRE, PINE, VERMILION, banner, barrel, cat, crate, figure,
  finish, glow, lantern, lanternString, precipitation, shade, sign, sky, stall,
} from './scene-kit.js';

function firework(ctx, x, y, r, color) {
  glow(ctx, x, y, r * 1.7, color, 0.30);
  ctx.lineCap = 'round';
  const rng = seededRng(Math.round(x + y));
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2 + rng() * 0.12;
    const len = r * (0.72 + rng() * 0.4);
    ctx.strokeStyle = shade(color, rng() * 0.3);
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * r * 0.24, y + Math.sin(a) * r * 0.24);
    ctx.quadraticCurveTo(x + Math.cos(a) * len * 0.7, y + Math.sin(a) * len * 0.7 + 3,
      x + Math.cos(a) * len, y + Math.sin(a) * len + 7);
    ctx.stroke();
    disc(ctx, x + Math.cos(a) * len, y + Math.sin(a) * len + 7, 2.8, shade(color, 0.35));
  }
  disc(ctx, x, y, 5, CREAM);
}

export function paintFestivalStreet(ctx, variant, t, restored) {
  const echo = variant === 1;
  const ch = (i) => echo && !(restored && restored.has(i));
  void t;
  // festival-night sky with stars, moon and fireworks
  sky(ctx, [[0, '#101736'], [0.45, '#272550'], [0.72, '#4c2f58'], [1, '#6d3a54']], 600);
  precipitation(ctx, 77, 110, 'stars');
  glow(ctx, 556, 150, 66, '#f2e3c2', 0.4);
  disc(ctx, 556, 150, 24, '#f2e3c2');
  disc(ctx, 545, 142, 21, '#2c2a55');
  firework(ctx, 148, 72, 36, '#f2b8c6');
  firework(ctx, 330, 52, 25, '#7fb5c9');
  if (ch(8)) firework(ctx, 498, 76, 40, '#ffd23f');
  // rooftops behind the street: tiled silhouettes, lit windows
  const roofBand = ctx.createLinearGradient(0, 150, 0, 300);
  roofBand.addColorStop(0, '#232c4e');
  roofBand.addColorStop(1, '#171f38');
  ctx.fillStyle = roofBand;
  ctx.fillRect(0, 196, 600, 96);
  for (const [x, w, h, seed] of [[30, 150, 74, 71], [170, 130, 56, 72], [310, 150, 66, 73], [460, 140, 58, 74]]) {
    const rg = ctx.createLinearGradient(x, 206 - h, x + w, 206);
    rg.addColorStop(0, '#33406a');
    rg.addColorStop(1, '#1d2748');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(x - 14, 208);
    ctx.quadraticCurveTo(x + w / 2, 196 - h, x + w + 14, 208);
    ctx.quadraticCurveTo(x + w / 2, 218, x - 14, 208);
    ctx.fill();
    ctx.strokeStyle = 'rgba(140,165,215,0.35)';
    ctx.lineWidth = 2;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(x - 8 + i * 4, 208 - i * (h / 4.4));
      ctx.quadraticCurveTo(x + w / 2, 200 - h + i * (h / 3.4), x + w + 8 - i * 4, 208 - i * (h / 4.4));
      ctx.stroke();
    }
    const wrng = seededRng(seed);
    for (let i = 0; i < 4; i++) {
      const wx = x + 14 + i * (w / 4);
      glow(ctx, wx + 8, 232, 26, '#ffd98a', 0.4);
      ctx.fillStyle = wrng() > 0.22 ? '#ffd98a' : '#3c4a68';
      ctx.fillRect(wx, 222, 16, 20);
      ctx.strokeStyle = 'rgba(20,18,30,0.8)';
      ctx.lineWidth = 1.8;
      ctx.strokeRect(wx, 222, 16, 20);
      line(ctx, wx + 8, 222, wx + 8, 242, 'rgba(20,18,30,0.8)', 1.8);
    }
  }
  // the cat on the left rooftop — gone in the echo
  if (!ch(5)) cat(ctx, 92, 234, 0.95, '#141824');
  // street ground: worn stone with warm light pools
  const ground = ctx.createLinearGradient(0, 452, 0, 600);
  ground.addColorStop(0, '#4a3a52');
  ground.addColorStop(1, '#2c2338');
  ctx.fillStyle = ground;
  ctx.fillRect(0, 452, 600, 148);
  const rng = seededRng(31);
  for (let i = 0; i < 46; i++) {
    ellipse(ctx, rng() * 600, 458 + rng() * 138, 13 + rng() * 26, 4 + rng() * 4,
      `rgba(255,196,107,${0.05 + rng() * 0.13})`);
  }
  ctx.strokeStyle = 'rgba(247,236,210,0.16)';
  ctx.lineWidth = 2;
  for (const y of [494, 534, 574]) line(ctx, 0, y, 600, y - 8, 'rgba(247,236,210,0.16)', 2);
  for (let i = 0; i < 12; i++) line(ctx, i * 54, 600, i * 54 + 30, 452, 'rgba(247,236,210,0.08)', 2);
  // stalls left, centre and right
  stall(ctx, 118, 478, 196, ch(1) ? PINE : VERMILION, { glyph: '食', seed: 3 });
  stall(ctx, 482, 478, 196, INDIGO, { glyph: '的', seed: 9, curtain: '#7a3b8f' });
  stall(ctx, 300, 452, 150, '#7a3b8f', { glyph: '飴', seed: 5, curtain: PINE });
  // price signs on the counters
  sign(ctx, 484, 430, 98, 44, ch(2) ? '¥850' : '¥350', { size: 28 });
  sign(ctx, 118, 430, 86, 40, '焼そば', { size: 22 });
  // nobori banners between the stalls (left one flips in the echo)
  banner(ctx, 188, 456, 252, ch(7) ? INDIGO : VERMILION, ch(7) ? -1 : 1, '祭');
  banner(ctx, 404, 450, 226, OCHRE, 1, '市');
  // lantern strings across the street; one goes dark in the echo
  lanternString(ctx, 6, 128, 300, 96, 64, 7, -1, 1);
  lanternString(ctx, 300, 96, 594, 132, 64, 7, ch(6) ? 3 : -1, 3);
  lanternString(ctx, 30, 238, 570, 230, 52, 9, -1, 2);
  // the great lantern over the street centre (repainted in the echo)
  line(ctx, 300, 36, 300, 100, '#2c2a33', 4);
  lantern(ctx, 300, 148, 47, ch(0) ? '#7fb5c9' : VERMILION, true, '祭');
  line(ctx, 300, 198, 300, 226, VERMILION, 4);
  poly(ctx, [[291, 226], [309, 226], [300, 250]], OCHRE);
  // crowd in festival dress
  const crowd = [
    [64, 550, 0.92, INDIGO], [128, 568, 1, VERMILION], [186, 542, 0.88, PINE],
    [286, 558, 0.96, '#7a3b8f'], [402, 550, 0.92, OCHRE], [452, 574, 1, INDIGO],
    [96, 514, 0.78, '#c96a4a'], [330, 514, 0.80, PINE], [428, 516, 0.78, VERMILION],
  ];
  for (const [x, y, s, c] of crowd) figure(ctx, x, y, s, c, { sash: CREAM });
  // the extra reveller who joins in the echo
  if (ch(3)) figure(ctx, 228, 540, 0.95, '#e07b2e', { sash: INDIGO });
  else crate(ctx, 228, 540, 44, '#7a5230');
  // child with a balloon (colour swapped in the echo)
  figure(ctx, 356, 590, 0.82, VERMILION, { sash: OCHRE });
  ctx.strokeStyle = 'rgba(247,236,210,0.75)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(368, 550);
  ctx.quadraticCurveTo(360, 534, 356, 542);
  ctx.stroke();
  const balloon = ch(9) ? '#7fb5c9' : '#f2b8c6';
  const bg = ctx.createRadialGradient(348, 502, 4, 356, 514, 30);
  bg.addColorStop(0, shade(balloon, 0.5));
  bg.addColorStop(1, shade(balloon, -0.24));
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.ellipse(356, 514, 21, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ellipse(ctx, 348, 503, 6, 10, 'rgba(255,255,255,0.65)');
  poly(ctx, [[351, 539], [361, 539], [356, 547]], shade(balloon, -0.3));
  // great taiko drum, lower right (crest lost in the echo)
  const standG = ctx.createLinearGradient(472, 540, 552, 586);
  standG.addColorStop(0, '#5d3f22');
  standG.addColorStop(1, '#38260f');
  ctx.fillStyle = standG;
  ctx.beginPath();
  ctx.moveTo(470, 586);
  ctx.lineTo(492, 540);
  ctx.lineTo(532, 540);
  ctx.lineTo(554, 586);
  ctx.lineTo(536, 586);
  ctx.lineTo(522, 556);
  ctx.lineTo(502, 556);
  ctx.lineTo(488, 586);
  ctx.closePath();
  ctx.fill();
  const shellG = ctx.createRadialGradient(492, 500, 10, 512, 522, 52);
  shellG.addColorStop(0, '#b06a38');
  shellG.addColorStop(1, '#6d3a1a');
  disc(ctx, 512, 522, 48, shellG);
  const skinG = ctx.createRadialGradient(496, 504, 6, 512, 522, 40);
  skinG.addColorStop(0, '#faf0d4');
  skinG.addColorStop(1, '#d9c08e');
  disc(ctx, 512, 522, 38, skinG);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    disc(ctx, 512 + Math.cos(a) * 43, 522 + Math.sin(a) * 43, 3.4, '#2c2a33');
  }
  if (!ch(4)) {
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 - Math.PI / 2;
      disc(ctx, 512 + Math.cos(a) * 15, 522 + Math.sin(a) * 15, 11.5, VERMILION);
      disc(ctx, 512 + Math.cos(a + 0.72) * 19.5, 522 + Math.sin(a + 0.72) * 19.5, 5.6, '#f0dfba');
    }
    disc(ctx, 512, 522, 6, VERMILION);
  }
  figure(ctx, 448, 588, 0.90, CREAM, { sash: VERMILION, hat: true });
  line(ctx, 462, 540, 488, 504, '#d9b96a', 5.4);
  disc(ctx, 489, 502, 4.6, '#e8d5a8');
  // masks on the left stall, crates, barrels, lanterns
  for (let i = 0; i < 4; i++) {
    const mx = 52 + i * 34;
    const mg = ctx.createRadialGradient(mx - 5, 348, 3, mx, 356, 16);
    const base = ['#f7ecd2', VERMILION, '#7fb5c9', '#f2b8c6'][i];
    mg.addColorStop(0, shade(base, 0.36));
    mg.addColorStop(1, shade(base, -0.26));
    disc(ctx, mx, 356, 14.5, mg);
    disc(ctx, mx - 5, 353, 2.4, '#2c2a33');
    disc(ctx, mx + 5, 353, 2.4, '#2c2a33');
    ctx.strokeStyle = '#2c2a33';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(mx, 357, 6.4, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }
  barrel(ctx, 36, 586, 1);
  crate(ctx, 566, 454, 42, '#7a5230');
  lantern(ctx, 566, 402, 17, '#f2b134', true, '酒');
  lantern(ctx, 34, 402, 17, VERMILION, true, '祭');
  label(ctx, '夏祭り', 300, 432, 19, 'rgba(247,236,210,0.92)', 'center', 900);
  finish(ctx, 303, 'rgba(26,16,44,0.24)');
}
