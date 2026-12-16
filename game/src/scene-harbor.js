// Exhibit I — Harbor Town at Dusk, painted: gold sky, hazed headland,
// tiled roofs, lighthouse beam, reflective sea, working pier.
import { disc, ellipse, label, line, poly, seededRng } from './paint-kit.js';
import {
  CREAM, INDIGO, OCHRE, PINE, VERMILION, banner, barrel, bird, boat,
  celestial, cloudPuff, crate, figure, finish, glow, grassBand, house,
  lantern, mountains, pine, rocks, shade, sign, sky, water,
} from './scene-kit.js';

export function paintHarborTown(ctx, variant, t, restored) {
  const echo = variant === 1;
  const ch = (i) => echo && !(restored && restored.has(i));
  void t;
  // dusk sky, low sun with halo, layered clouds
  sky(ctx, [[0, '#2e3d66'], [0.30, '#6d4a68'], [0.50, '#c96a4a'], [0.66, '#eda55e'], [0.72, '#f6c67c']], 600);
  celestial(ctx, 252, 272, 46, '#f6c453');
  cloudPuff(ctx, 128, 84, 1.15, '#8a6a86', '#57476e');
  cloudPuff(ctx, 420, 60, 0.95, '#7a5f80', '#4c3f63');
  cloudPuff(ctx, 330, 150, 0.8, '#e8a37e', '#a86a72');
  cloudPuff(ctx, 96, 196, 0.7, '#d98d72', '#8a5a68');
  // gulls; the echo gains one more over the bay
  bird(ctx, 150, 118, 1, '#2c2a3e');
  bird(ctx, 208, 96, 0.8, '#2c2a3e');
  bird(ctx, 392, 70, 0.9, '#2c2a3e');
  bird(ctx, 96, 150, 0.7, '#3c3654');
  if (ch(3)) bird(ctx, 318, 92, 1.2, '#23202f');
  // hazed far headland, then the town shore
  mountains(ctx, [[0, 336], [90, 284], [190, 320], [300, 290], [410, 336]], 428, '#4a5878', '#c98a6a');
  const shore = ctx.createLinearGradient(0, 396, 0, 436);
  shore.addColorStop(0, '#6d5638');
  shore.addColorStop(1, '#453420');
  ctx.fillStyle = shore;
  ctx.fillRect(0, 396, 430, 40);
  // town houses along the shore
  house(ctx, 56, 412, 92, 104, { roof: '#3d4a63', wall: '#e3cfa2', windows: [2, 1, 2], noren: VERMILION, seed: 31 });
  house(ctx, 148, 416, 146, 150, {
    roof: ch(1) ? PINE : VERMILION, wall: '#f0dfba',
    windows: [3, 2, 5], noren: INDIGO, seed: 32, sign: 'INN 宿',
  });
  house(ctx, 302, 412, 128, 110, {
    roof: '#3d4a63', wall: '#e8d5a8',
    windows: [3, 1, ch(5) ? 0 : 3], noren: PINE, seed: 33,
  });
  house(ctx, 392, 408, 80, 86, { roof: '#7a3b2e', wall: '#e3cfa2', windows: [2, 1, 1], seed: 34 });
  // signal flag on the shore pole (flips in the echo)
  line(ctx, 362, 410, 362, 214, '#4a3421', 5);
  disc(ctx, 362, 210, 6, OCHRE);
  const dir = ch(8) ? -1 : 1;
  const flagG = ctx.createLinearGradient(362, 220, 362 + dir * 48, 248);
  flagG.addColorStop(0, shade(OCHRE, 0.2));
  flagG.addColorStop(1, shade(OCHRE, -0.26));
  ctx.fillStyle = flagG;
  ctx.beginPath();
  ctx.moveTo(362, 218);
  ctx.quadraticCurveTo(362 + dir * 30, 224, 362 + dir * 50, 234);
  ctx.quadraticCurveTo(362 + dir * 28, 240, 362, 250);
  ctx.closePath();
  ctx.fill();
  disc(ctx, 362 + dir * 19, 234, 7.5, VERMILION);
  banner(ctx, 84, 434, 124, INDIGO, 1, '港');
  banner(ctx, 238, 436, 114, VERMILION, 1, '魚');
  // rocky headland with pines
  rocks(ctx, [[392, 452], [424, 366], [456, 334], [518, 334], [562, 382], [600, 428]], 474, '#55604e', 41);
  grassBand(ctx, 336, 380, 42);
  pine(ctx, 420, 398, 0.66, '#2c4a3a', { seed: 43 });
  pine(ctx, 550, 404, 0.76, '#274b3a', { seed: 44 });
  // lighthouse beam first, so the tower stands over it; out in the echo
  if (!ch(0)) {
    const beam = ctx.createLinearGradient(462, 118, 96, 216);
    beam.addColorStop(0, 'rgba(255,230,150,0.80)');
    beam.addColorStop(1, 'rgba(255,230,150,0)');
    poly(ctx, [[454, 102], [92, 164], [108, 258], [454, 136]], beam);
    const beam2 = ctx.createLinearGradient(470, 118, 600, 84);
    beam2.addColorStop(0, 'rgba(255,230,150,0.5)');
    beam2.addColorStop(1, 'rgba(255,230,150,0)');
    poly(ctx, [[470, 104], [600, 66], [600, 118], [470, 134]], beam2);
  }
  // striped tower with cylindrical shading
  const tower = (c) => {
    c.moveTo(434, 340);
    c.lineTo(445, 142);
    c.lineTo(479, 142);
    c.lineTo(490, 340);
    c.closePath();
  };
  const tg = ctx.createLinearGradient(434, 0, 490, 0);
  tg.addColorStop(0, '#cbb489');
  tg.addColorStop(0.38, '#f8efdb');
  tg.addColorStop(1, '#a68d64');
  ctx.fillStyle = tg;
  ctx.beginPath();
  tower(ctx);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  tower(ctx);
  ctx.clip();
  for (const y of [170, 226, 282]) {
    const bg = ctx.createLinearGradient(434, 0, 490, 0);
    bg.addColorStop(0, shade(VERMILION, -0.3));
    bg.addColorStop(0.38, shade(VERMILION, 0.18));
    bg.addColorStop(1, shade(VERMILION, -0.42));
    ctx.fillStyle = bg;
    ctx.fillRect(430, y, 66, 30);
  }
  ctx.strokeStyle = 'rgba(70,52,34,0.35)';
  ctx.lineWidth = 2;
  for (const y of [198, 254, 310]) line(ctx, 438, y, 486, y, 'rgba(70,52,34,0.35)', 2);
  ctx.restore();
  // door and lit window
  ctx.fillStyle = '#3a2a1c';
  ctx.beginPath();
  ctx.roundRect(450, 294, 24, 46, [11, 11, 0, 0]);
  ctx.fill();
  disc(ctx, 468, 318, 2.6, OCHRE);
  if (!ch(0)) glow(ctx, 462, 262, 30, '#ffd98a', 0.55);
  disc(ctx, 462, 262, 9, ch(0) ? '#3a4656' : '#ffe2a0');
  ctx.strokeStyle = '#3a2a1c';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(462, 262, 9, 0, Math.PI * 2);
  ctx.stroke();
  // lamp room: glass, mullions, gallery rail, cap
  if (!ch(0)) glow(ctx, 462, 119, 74, '#ffe08a', 0.6);
  const lampG = ctx.createRadialGradient(462, 119, 3, 462, 119, 30);
  if (ch(0)) { lampG.addColorStop(0, '#54626f'); lampG.addColorStop(1, '#2e3a48'); }
  else { lampG.addColorStop(0, '#fff6d8'); lampG.addColorStop(0.6, '#ffe08a'); lampG.addColorStop(1, '#f2a93b'); }
  ctx.fillStyle = lampG;
  ctx.fillRect(440, 96, 44, 46);
  ctx.strokeStyle = '#2e2a33';
  ctx.lineWidth = 3;
  ctx.strokeRect(440, 96, 44, 46);
  line(ctx, 462, 96, 462, 142, '#2e2a33', 2.6);
  line(ctx, 440, 119, 484, 119, '#2e2a33', 2.6);
  ctx.fillStyle = '#2e2a33';
  ctx.fillRect(432, 140, 60, 7);
  for (let i = 0; i < 7; i++) line(ctx, 436 + i * 9, 140, 436 + i * 9, 128, 'rgba(46,42,51,0.8)', 2);
  const capG = ctx.createLinearGradient(428, 66, 496, 98);
  capG.addColorStop(0, '#4c586e');
  capG.addColorStop(1, '#232c3e');
  ctx.fillStyle = capG;
  ctx.beginPath();
  ctx.moveTo(428, 98);
  ctx.quadraticCurveTo(462, 62, 496, 98);
  ctx.quadraticCurveTo(462, 86, 428, 98);
  ctx.fill();
  disc(ctx, 462, 62, 6, VERMILION);
  // sea with sun path and sparkle
  water(ctx, 424, 600, '#3d5a82', '#1a2c4c', { seed: 51, reflectX: 252, reflectColor: '#f6c453', sparkles: 110 });
  ellipse(ctx, 252, 428, 190, 7, 'rgba(246,197,124,0.35)');
  // foreground wave foam and boats
  const rng = seededRng(52);
  for (let i = 0; i < 22; i++) {
    const x = 6 + rng() * 190;
    const y = 462 + rng() * 60;
    ellipse(ctx, x, y, 12 + rng() * 22, 4 + rng() * 4, `rgba(238,248,255,${0.24 + rng() * 0.4})`);
  }
  boat(ctx, 150, 512, 1.04, ch(2) ? PINE : VERMILION, 1);
  figure(ctx, 126, 504, 0.60, INDIGO, { hat: true });
  boat(ctx, 318, 554, 0.60, CREAM, -1, '#4a3220');
  boat(ctx, 66, 470, 0.44, '#e8d5a8', 1, '#3d4a63');
  // buoys; the echo gains one
  const buoy = (x, y) => {
    ellipse(ctx, x, y + 18, 27, 7, 'rgba(238,248,255,0.5)');
    const bg = ctx.createLinearGradient(x - 16, y, x + 16, y);
    bg.addColorStop(0, shade(VERMILION, -0.34));
    bg.addColorStop(0.4, shade(VERMILION, 0.2));
    bg.addColorStop(1, shade(VERMILION, -0.42));
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(x - 16, y + 14);
    ctx.lineTo(x - 8, y - 16);
    ctx.lineTo(x + 8, y - 16);
    ctx.lineTo(x + 16, y + 14);
    ctx.quadraticCurveTo(x, y + 20, x - 16, y + 14);
    ctx.fill();
    ctx.fillStyle = CREAM;
    ctx.fillRect(x - 12.5, y - 2, 25, 7);
    disc(ctx, x, y - 22, 6.5, OCHRE);
    glow(ctx, x, y - 22, 22, '#ffc46b', 0.5);
  };
  buoy(282, 488);
  if (ch(6)) buoy(408, 516);
  // pier deck with planks, posts and rope
  const pier = ctx.createLinearGradient(372, 452, 600, 600);
  pier.addColorStop(0, '#7d5a36');
  pier.addColorStop(1, '#4a3319');
  ctx.fillStyle = pier;
  ctx.beginPath();
  ctx.moveTo(368, 600);
  ctx.lineTo(600, 600);
  ctx.lineTo(600, 452);
  ctx.lineTo(448, 488);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(30,20,10,0.5)';
  ctx.lineWidth = 2.2;
  for (let i = 0; i < 7; i++) line(ctx, 412 + i * 32, 600, 482 + i * 20, 472, 'rgba(30,20,10,0.45)', 2.2);
  for (let i = 0; i < 4; i++) line(ctx, 430 + i * 6, 512 + i * 26, 600, 486 + i * 30, 'rgba(30,20,10,0.35)', 2);
  for (const [px, py] of [[452, 492], [540, 468], [592, 458]]) {
    ctx.fillStyle = '#3a2a1c';
    ctx.fillRect(px - 5, py - 26, 10, 34);
    ellipse(ctx, px, py - 27, 7, 3.4, '#6b4a2c');
  }
  ctx.strokeStyle = 'rgba(217,185,106,0.85)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(452, 474);
  ctx.quadraticCurveTo(496, 492, 540, 452);
  ctx.quadraticCurveTo(568, 462, 592, 444);
  ctx.stroke();
  // pier sign, lantern, crates, barrels, figures
  line(ctx, 522, 488, 522, 404, '#4a3421', 6);
  sign(ctx, 522, 428, 98, 46, ch(4) ? 'PIER 4' : 'PIER 9', { size: 26 });
  lantern(ctx, 466, 452, 17, '#f2b134', true, '港');
  const crateColor = ch(7) ? PINE : '#b98a4e';
  crate(ctx, 500, 568, 52, crateColor);
  crate(ctx, 548, 568, 52, crateColor);
  crate(ctx, 524, 518, 46, crateColor);
  barrel(ctx, 452, 580, 0.95);
  barrel(ctx, 410, 588, 0.8, '#5a3a22');
  figure(ctx, 470, 544, 0.78, VERMILION, {});
  figure(ctx, 96, 434, 0.72, PINE, { hat: true });
  figure(ctx, 210, 438, 0.72, '#7a3b8f', {});
  figure(ctx, 330, 434, 0.70, OCHRE, { hat: true });
  // shore lanterns on poles, nets and drying fish racks
  line(ctx, 40, 434, 40, 356, '#4a3421', 4.4);
  lantern(ctx, 40, 372, 15, '#f2b134', true);
  line(ctx, 262, 436, 262, 362, '#4a3421', 4.4);
  lantern(ctx, 262, 380, 15, VERMILION, true);
  ctx.strokeStyle = 'rgba(40,34,30,0.65)';
  ctx.lineWidth = 1.8;
  for (let i = 0; i < 5; i++) line(ctx, 24 + i * 13, 396, 24 + i * 13, 430, 'rgba(40,34,30,0.55)', 1.6);
  for (let i = 0; i < 4; i++) line(ctx, 20, 400 + i * 9, 80, 400 + i * 9, 'rgba(40,34,30,0.45)', 1.4);
  label(ctx, '港町', 300, 584, 17, 'rgba(247,236,210,0.85)', 'center', 900);
  finish(ctx, 101, 'rgba(46,26,34,0.20)');
}
