// Exhibit V — Island Observatory, painted: starry indigo sky, moonlit
// dome and brass telescope, clock tower, cottage, reflective sea.
import { disc, ellipse, label, line, poly, seededRng, wallClock } from './paint-kit.js';
import {
  CREAM, INDIGO, OCHRE, PINE, VERMILION, barrel, cat, cloudPuff, crate,
  figure, finish, glow, grassBand, house, lantern, pine, precipitation,
  shade, sign, sky, stoneLantern, water,
} from './scene-kit.js';

function owl(ctx, x, y, s) {
  const bodyG = ctx.createLinearGradient(x - 18 * s, y - 30 * s, x + 18 * s, y + 24 * s);
  bodyG.addColorStop(0, '#9a6c3e');
  bodyG.addColorStop(1, '#54381e');
  ctx.fillStyle = bodyG;
  ctx.beginPath();
  ctx.ellipse(x, y, 17.5 * s, 22.5 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(240,223,186,0.85)';
  ctx.beginPath();
  ctx.ellipse(x, y + 9 * s, 11 * s, 13 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  poly(ctx, [[x - 14 * s, y - 16 * s], [x - 12 * s, y - 31 * s], [x - 3 * s, y - 20 * s]], '#7a5230');
  poly(ctx, [[x + 14 * s, y - 16 * s], [x + 12 * s, y - 31 * s], [x + 3 * s, y - 20 * s]], '#7a5230');
  for (const d of [-1, 1]) {
    disc(ctx, x + d * 7 * s, y - 8 * s, 7.4 * s, '#f7ecd2');
    disc(ctx, x + d * 7 * s, y - 8 * s, 3.6 * s, '#23202b');
    disc(ctx, x + d * 7 * s - 1.4 * s, y - 10 * s, 1.4 * s, '#ffffff');
  }
  poly(ctx, [[x - 4 * s, y], [x + 4 * s, y], [x, y + 7 * s]], OCHRE);
  ctx.strokeStyle = 'rgba(90,64,36,0.65)';
  ctx.lineWidth = 2 * s;
  for (const dy of [8, 15]) {
    ctx.beginPath();
    ctx.arc(x, y + dy * s, 9 * s, 0.25, Math.PI - 0.25);
    ctx.stroke();
  }
  line(ctx, x - 14 * s, y + 24 * s, x + 14 * s, y + 24 * s, '#4a3421', 4 * s);
}

export function paintIslandObservatory(ctx, variant, t, restored) {
  const echo = variant === 1;
  const ch = (i) => echo && !(restored && restored.has(i));
  void t;
  // deep indigo night, stars, drifting cloud
  sky(ctx, [[0, '#0d1734'], [0.45, '#1d3056'], [0.72, '#33497a'], [1, '#46598a']], 600);
  precipitation(ctx, 99, 170, 'stars');
  cloudPuff(ctx, 140, 182, 0.95, '#3d4f7d', '#27365c');
  cloudPuff(ctx, 430, 222, 0.85, '#374a78', '#233257');
  // moon: crescent in the original, full in the echo
  glow(ctx, 486, 104, 104, '#f2e3c2', 0.5);
  const moonG = ctx.createRadialGradient(470, 88, 8, 486, 104, 44);
  moonG.addColorStop(0, '#fdf6dd');
  moonG.addColorStop(0.75, '#f2e3c2');
  moonG.addColorStop(1, '#d9c294');
  disc(ctx, 486, 104, 42, moonG);
  if (!ch(0)) {
    disc(ctx, 463, 91, 37, '#16264a');
    ctx.strokeStyle = 'rgba(242,227,194,0.9)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(463, 91, 37, -0.9, 1.15);
    ctx.stroke();
  } else {
    for (const [x, y, r] of [[472, 92, 8], [498, 118, 6], [486, 84, 5], [506, 96, 4]]) {
      disc(ctx, x, y, r, 'rgba(190,168,128,0.75)');
      ctx.strokeStyle = 'rgba(160,138,100,0.6)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(x, y, r, Math.PI * 0.9, Math.PI * 1.9);
      ctx.stroke();
    }
  }
  // comet streaking in — only in the echo
  if (ch(4)) {
    glow(ctx, 116, 88, 44, '#cfe4ff', 0.55);
    ctx.lineCap = 'round';
    for (const [w, off, a] of [[6, 0, 0.85], [3.4, 10, 0.55], [2.2, -10, 0.45]]) {
      ctx.strokeStyle = `rgba(220,236,255,${a})`;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(116, 88 + off * 0.4);
      ctx.quadraticCurveTo(84, 106 + off * 0.8, 48, 130 + off);
      ctx.stroke();
    }
    disc(ctx, 116, 88, 9, '#fdf6dd');
  }
  // small balloon drifting over — only in the echo
  if (ch(11)) {
    const bg = ctx.createRadialGradient(240, 82, 6, 252, 100, 38);
    bg.addColorStop(0, shade(VERMILION, 0.42));
    bg.addColorStop(1, shade(VERMILION, -0.3));
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.ellipse(252, 100, 27, 33, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(252, 100, 27, 33, 0, 0, Math.PI * 2);
    ctx.clip();
    for (const [gx, gw] of [[238, 10], [256, 10]]) {
      const gg = ctx.createLinearGradient(gx, 66, gx + gw, 66);
      gg.addColorStop(0, shade(OCHRE, -0.24));
      gg.addColorStop(0.5, shade(OCHRE, 0.24));
      gg.addColorStop(1, shade(OCHRE, -0.24));
      ctx.fillStyle = gg;
      ctx.fillRect(gx, 64, gw, 74);
    }
    ellipse(ctx, 240, 84, 7, 13, 'rgba(255,255,255,0.5)');
    ctx.restore();
    line(ctx, 238, 128, 244, 146, '#2c2a33', 2.4);
    line(ctx, 266, 128, 260, 146, '#2c2a33', 2.4);
    ctx.fillStyle = '#7a5230';
    ctx.fillRect(241, 146, 22, 16);
    ctx.strokeStyle = 'rgba(52,36,18,0.6)';
    ctx.lineWidth = 1.8;
    for (let i = 1; i < 3; i++) line(ctx, 241 + i * 7.3, 146, 241 + i * 7.3, 162, 'rgba(52,36,18,0.6)', 1.8);
  }
  // distant island silhouettes and moonlit sea
  for (const pts of [[[0, 472], [70, 428], [150, 460], [232, 438], [232, 520], [0, 520]],
                     [[398, 454], [480, 420], [560, 452], [600, 438], [600, 520], [398, 520]]]) {
    const g = ctx.createLinearGradient(0, 420, 0, 520);
    g.addColorStop(0, '#2c4066');
    g.addColorStop(1, '#1a2a4a');
    poly(ctx, pts, g);
  }
  water(ctx, 498, 600, '#2c4c78', '#14264a', { seed: 17, reflectX: 486, reflectColor: '#f2e3c2', sparkles: 60 });
  // the island hill: moonlit grass, shaded flanks, path
  const hill = ctx.createLinearGradient(30, 400, 574, 600);
  hill.addColorStop(0, '#3d6b4e');
  hill.addColorStop(0.55, '#2c4f3c');
  hill.addColorStop(1, '#1c3529');
  ctx.fillStyle = hill;
  ctx.beginPath();
  ctx.moveTo(28, 600);
  ctx.quadraticCurveTo(68, 452, 190, 420);
  ctx.quadraticCurveTo(320, 392, 440, 420);
  ctx.quadraticCurveTo(542, 448, 576, 600);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(168,198,134,0.30)';
  ctx.lineWidth = 2.4;
  for (const y of [472, 514, 558]) {
    ctx.beginPath();
    ctx.moveTo(70, y);
    ctx.quadraticCurveTo(300, y - 34, 540, y);
    ctx.stroke();
  }
  grassBand(ctx, 430, 592, 91, ['#4a7a52', '#5d8a52', '#33543c']);
  // winding gravel path
  ctx.strokeStyle = '#c9b083';
  ctx.lineWidth = 18;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(330, 600);
  ctx.quadraticCurveTo(412, 542, 374, 494);
  ctx.quadraticCurveTo(342, 454, 318, 438);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(120,96,58,0.7)';
  ctx.lineWidth = 2;
  ctx.setLineDash([2, 11]);
  ctx.beginPath();
  ctx.moveTo(330, 600);
  ctx.quadraticCurveTo(412, 542, 374, 494);
  ctx.quadraticCurveTo(342, 454, 318, 438);
  ctx.stroke();
  ctx.setLineDash([]);
  const pebbles = seededRng(92);
  for (let i = 0; i < 26; i++) {
    const f = pebbles();
    const x = 330 + Math.sin(f * 5.2) * 44 + (pebbles() - 0.5) * 13;
    const y = 600 - f * 164;
    ellipse(ctx, x, y, 3 + pebbles() * 3, 2, 'rgba(90,74,50,0.55)');
  }
  // pines around the hill; the owl settles on the left one in the echo
  pine(ctx, 58, 516, 1.22, '#1e4034', { seed: 93 });
  pine(ctx, 548, 504, 1.02, '#1e4034', { seed: 94 });
  pine(ctx, 492, 450, 0.70, '#274b3a', { seed: 95 });
  if (ch(5)) owl(ctx, 84, 340, 1);
  // clock tower, left: stone shading, spire, glowing clock face
  const towerG = ctx.createLinearGradient(128, 286, 200, 442);
  towerG.addColorStop(0, '#eeddba');
  towerG.addColorStop(1, '#b39a6e');
  ctx.fillStyle = towerG;
  ctx.fillRect(128, 286, 72, 156);
  ctx.strokeStyle = 'rgba(110,88,54,0.4)';
  ctx.lineWidth = 1.8;
  for (const y of [322, 362, 402]) line(ctx, 128, y, 200, y, 'rgba(110,88,54,0.4)', 1.8);
  for (let i = 0; i < 8; i++) {
    const bx = 134 + (i % 4) * 18;
    const by = 292 + Math.floor(i / 4) * 76;
    line(ctx, bx, by, bx, by + 28, 'rgba(110,88,54,0.3)', 1.6);
  }
  const spireG = ctx.createLinearGradient(116, 238, 212, 290);
  spireG.addColorStop(0, '#54688a');
  spireG.addColorStop(1, '#2c3a54');
  ctx.fillStyle = spireG;
  ctx.beginPath();
  ctx.moveTo(114, 292);
  ctx.quadraticCurveTo(164, 250, 164, 236);
  ctx.quadraticCurveTo(164, 250, 214, 292);
  ctx.quadraticCurveTo(164, 280, 114, 292);
  ctx.fill();
  disc(ctx, 164, 232, 7, VERMILION);
  glow(ctx, 164, 330, 56, '#ffd98a', 0.42);
  wallClock(ctx, 164, 330, 34, ch(2) ? 9 : 7, ch(2) ? 40 : 5);
  ctx.fillStyle = '#3a2a1c';
  ctx.beginPath();
  ctx.roundRect(150, 392, 28, 50, [13, 13, 0, 0]);
  ctx.fill();
  disc(ctx, 171, 418, 2.6, OCHRE);
  label(ctx, '時計', 164, 268, 17, CREAM, 'center', 900);
  // cottage foreground left, roof repainted in the echo; cat on its roof
  house(ctx, 138, 556, 152, 122, {
    roof: ch(7) ? PINE : VERMILION, wall: '#f0dfba',
    windows: [2, 1, 2], noren: INDIGO, seed: 96,
  });
  ctx.fillStyle = '#4a3421';
  ctx.fillRect(194, 418, 90, 12);
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fillRect(194, 418, 90, 3.4);
  if (!ch(10)) cat(ctx, 238, 420, 0.92, '#141824');
  else lantern(ctx, 238, 396, 16, '#f2b134', true, '星');
  // observatory drum tower with stone courses and lit portholes
  const drumG = ctx.createLinearGradient(238, 318, 370, 440);
  drumG.addColorStop(0, '#eeddba');
  drumG.addColorStop(1, '#ac9264');
  ctx.fillStyle = drumG;
  ctx.fillRect(238, 318, 132, 122);
  ctx.strokeStyle = 'rgba(110,88,54,0.42)';
  ctx.lineWidth = 2;
  for (const y of [350, 382, 414]) line(ctx, 238, y, 370, y, 'rgba(110,88,54,0.42)', 2);
  for (let i = 0; i < 6; i++) line(ctx, 254 + i * 20, 318, 254 + i * 20, 440, 'rgba(110,88,54,0.22)', 1.6);
  ctx.fillStyle = '#3a2a1c';
  ctx.beginPath();
  ctx.roundRect(288, 386, 32, 54, [15, 15, 0, 0]);
  ctx.fill();
  disc(ctx, 313, 414, 2.8, OCHRE);
  for (const px of [262, 346]) {
    glow(ctx, px, 352, 30, '#ffd98a', 0.5);
    disc(ctx, px, 352, 11.5, '#ffe2a0');
    ctx.strokeStyle = '#4a3421';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(px, 352, 11.5, 0, Math.PI * 2);
    ctx.stroke();
    line(ctx, px - 11, 352, px + 11, 352, '#4a3421', 2);
    line(ctx, px, 341, px, 363, '#4a3421', 2);
  }
  // copper dome with panel seams and moonlit rim
  const domeG = ctx.createLinearGradient(228, 218, 380, 322);
  domeG.addColorStop(0, '#a8bfd4');
  domeG.addColorStop(0.45, '#7d97b5');
  domeG.addColorStop(1, '#46597a');
  ctx.fillStyle = domeG;
  ctx.beginPath();
  ctx.moveTo(226, 324);
  ctx.quadraticCurveTo(230, 224, 304, 216);
  ctx.quadraticCurveTo(378, 224, 382, 324);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(30,42,66,0.55)';
  ctx.lineWidth = 2.4;
  for (const k of [-0.62, -0.32, 0, 0.32, 0.62]) {
    ctx.beginPath();
    ctx.moveTo(304 + k * 78, 324);
    ctx.quadraticCurveTo(304 + k * 54, 252, 304 + k * 20, 222);
    ctx.stroke();
  }
  for (const f of [0.34, 0.62]) {
    ctx.beginPath();
    ctx.moveTo(304 - 76 * (1 - f * 0.4), 324 - 100 * f);
    ctx.quadraticCurveTo(304, 306 - 100 * f, 304 + 76 * (1 - f * 0.4), 324 - 100 * f);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(230,242,255,0.65)';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(382, 324);
  ctx.quadraticCurveTo(378, 224, 304, 216);
  ctx.stroke();
  // dome slit + brass telescope swung either way
  const aim = ch(1) ? 1 : -1;
  ctx.fillStyle = '#0e1830';
  ctx.beginPath();
  ctx.moveTo(304 + aim * 6, 324);
  ctx.quadraticCurveTo(304 + aim * 26, 258, 304 + aim * 44, 224);
  ctx.lineTo(304 + aim * 67, 236);
  ctx.quadraticCurveTo(304 + aim * 45, 280, 304 + aim * 35, 324);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.translate(304, 272);
  ctx.rotate(aim * -0.72);
  const tubeG = ctx.createLinearGradient(-14, 0, 14, 0);
  tubeG.addColorStop(0, '#8a6d1f');
  tubeG.addColorStop(0.42, '#e8c268');
  tubeG.addColorStop(1, '#7d5f18');
  ctx.fillStyle = tubeG;
  ctx.fillRect(-13, -104, 26, 104);
  const bellG = ctx.createLinearGradient(-18, 0, 18, 0);
  bellG.addColorStop(0, shade(VERMILION, -0.3));
  bellG.addColorStop(0.42, shade(VERMILION, 0.22));
  bellG.addColorStop(1, shade(VERMILION, -0.4));
  ctx.fillStyle = bellG;
  ctx.fillRect(-18, -120, 36, 20);
  line(ctx, -13, -70, 13, -70, '#6e5510', 3.4);
  line(ctx, -13, -38, 13, -38, '#6e5510', 3.4);
  const lensG = ctx.createRadialGradient(-3, -112, 1.5, 0, -110, 9);
  lensG.addColorStop(0, '#dff2ff');
  lensG.addColorStop(1, '#4a7a9e');
  disc(ctx, 0, -110, 8.4, lensG);
  ctx.restore();
  disc(ctx, 304, 272, 13.5, '#2c2a33');
  disc(ctx, 304, 272, 6.4, OCHRE);
  // flag over the dome (flips in the echo)
  line(ctx, 392, 228, 392, 114, '#4a3421', 5);
  disc(ctx, 392, 110, 6, OCHRE);
  const fdir = ch(8) ? -1 : 1;
  const flagG = ctx.createLinearGradient(392, 122, 392 + fdir * 52, 154);
  flagG.addColorStop(0, shade(VERMILION, 0.2));
  flagG.addColorStop(1, shade(VERMILION, -0.28));
  ctx.fillStyle = flagG;
  ctx.beginPath();
  ctx.moveTo(392, 120);
  ctx.quadraticCurveTo(392 + fdir * 34, 126, 392 + fdir * 52, 138);
  ctx.quadraticCurveTo(392 + fdir * 32, 144, 392, 156);
  ctx.closePath();
  ctx.fill();
  disc(ctx, 392 + fdir * 19, 138, 8, CREAM);
  // annex with windows that go dark in the echo
  house(ctx, 442, 450, 142, 122, {
    roof: '#3d4a63', wall: '#e8d5a8',
    windows: [3, 1, ch(9) ? 0 : 3], noren: PINE, seed: 97,
  });
  // altitude sign by the path
  line(ctx, 428, 542, 428, 472, '#4a3421', 6);
  sign(ctx, 428, 478, 114, 44, ch(3) ? 'ALT 480' : 'ALT 840', { size: 24 });
  // path lanterns; the lower right one is dark in the echo
  stoneLantern(ctx, 524, 584, 1.0, !ch(6));
  stoneLantern(ctx, 356, 524, 0.78, true);
  lantern(ctx, 252, 470, 15, '#f2b134', true, '星');
  // astronomer, child with a small telescope, crates, fence
  figure(ctx, 404, 474, 0.86, INDIGO, { sash: OCHRE });
  figure(ctx, 292, 474, 0.72, VERMILION, {});
  line(ctx, 300, 440, 332, 408, OCHRE, 6.4);
  disc(ctx, 334, 406, 5, '#7fb5c9');
  line(ctx, 312, 454, 306, 480, '#2c2a33', 4);
  line(ctx, 312, 454, 325, 480, '#2c2a33', 4);
  crate(ctx, 486, 474, 42, '#7a5230');
  barrel(ctx, 220, 564, 0.95);
  ctx.strokeStyle = '#4a3421';
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const x = 92 + i * 34;
    line(ctx, x, 490 - i * 4, x, 454 - i * 4, '#4a3421', 5.4);
    disc(ctx, x, 452 - i * 4, 3.6, '#6b4a2c');
  }
  line(ctx, 88, 470, 266, 450, '#5d4023', 4.4);
  label(ctx, '天文台', 304, 466, 18, 'rgba(247,236,210,0.92)', 'center', 900);
  finish(ctx, 505, 'rgba(16,22,48,0.26)');
}
