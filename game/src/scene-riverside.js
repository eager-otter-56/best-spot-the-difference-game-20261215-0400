// Exhibit IV — Riverside Village in Rain, painted: misty hills, wet
// rooftops, arched bridge with umbrellas, reflective river, rain streaks.
import { disc, ellipse, label, line, poly, seededRng } from './paint-kit.js';
import {
  CREAM, INDIGO, OCHRE, PINE, VERMILION, banner, barrel, cat, cloudPuff,
  crate, figure, finish, glow, grassBand, house, lantern, mountains, pine,
  precipitation, shade, sign, sky, stoneLantern, umbrella, water, willow,
} from './scene-kit.js';

function bridgeFigure(ctx, x, deckY, s, kimono, umbrellaColor) {
  figure(ctx, x, deckY, s, kimono, { sash: CREAM });
  umbrella(ctx, x, deckY - 78 * s, 46 * s, umbrellaColor);
}

function duck(ctx, x, y, s = 1) {
  ellipse(ctx, x, y + 13 * s, 38 * s, 7 * s, 'rgba(238,248,255,0.45)');
  const bodyG = ctx.createLinearGradient(x - 24 * s, y - 14 * s, x + 24 * s, y + 14 * s);
  bodyG.addColorStop(0, '#fdf6e2');
  bodyG.addColorStop(1, '#c9b489');
  ctx.fillStyle = bodyG;
  ctx.beginPath();
  ctx.ellipse(x, y, 25 * s, 14.5 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  poly(ctx, [[x - 22 * s, y - 4 * s], [x - 38 * s, y - 17 * s], [x - 15 * s, y - 14 * s]], '#e8d5a8');
  ctx.strokeStyle = 'rgba(150,120,80,0.6)';
  ctx.lineWidth = 2 * s;
  ctx.beginPath();
  ctx.ellipse(x - 4 * s, y - 1 * s, 15 * s, 8 * s, -0.2, 0.2, Math.PI - 0.4);
  ctx.stroke();
  const headG = ctx.createRadialGradient(x + 17 * s, y - 19 * s, 2, x + 20 * s, y - 14 * s, 12 * s);
  headG.addColorStop(0, shade(PINE, 0.4));
  headG.addColorStop(1, shade(PINE, -0.2));
  disc(ctx, x + 20 * s, y - 14 * s, 10.5 * s, headG);
  ellipse(ctx, x + 20 * s, y - 5 * s, 8 * s, 3.4 * s, '#f7ecd2');
  poly(ctx, [[x + 28 * s, y - 15 * s], [x + 44 * s, y - 10 * s], [x + 28 * s, y - 7 * s]], OCHRE);
  disc(ctx, x + 23 * s, y - 17 * s, 2.2 * s, '#23202b');
}

export function paintRiversideVillage(ctx, variant, t, restored) {
  const echo = variant === 1;
  const ch = (i) => echo && !(restored && restored.has(i));
  void t;
  // rain-grey sky, veiled sun, mist clouds
  sky(ctx, [[0, '#546a84'], [0.45, '#8ba0b2'], [0.72, '#bcc4b2'], [1, '#cdd2ba']], 600);
  glow(ctx, 96, 78, 92, '#f2e3c2', 0.5);
  disc(ctx, 96, 78, 29, 'rgba(242,227,194,0.9)');
  cloudPuff(ctx, 250, 92, 1.25, '#dfe4da', '#93a7b5');
  cloudPuff(ctx, 470, 146, 1.0, '#d5dccf', '#8499ab');
  cloudPuff(ctx, 120, 168, 0.8, '#cfd8cc', '#7d92a5');
  // misty forested hills
  mountains(ctx, [[0, 288], [90, 216], [190, 266], [300, 206], [420, 262], [520, 222], [600, 268]],
    368, '#4a6355', '#c9cfc0');
  const rng = seededRng(81);
  for (let i = 0; i < 70; i++) {
    const x = rng() * 600;
    const y = 252 + rng() * 96;
    poly(ctx, [[x, y - 17], [x - 8, y], [x + 8, y]], `rgba(34,60,46,${0.45 + rng() * 0.45})`);
  }
  pine(ctx, 562, 306, 0.74, '#2c4a3a', { seed: 82 });
  pine(ctx, 36, 314, 0.64, '#2c4a3a', { seed: 83 });
  // village houses along the far bank, wet roofs, lit windows
  house(ctx, 118, 310, 130, 134, {
    roof: ch(3) ? PINE : '#3d4a63', wall: '#e8d5a8',
    windows: [2, 1, 2], noren: VERMILION, seed: 84,
  });
  house(ctx, 326, 314, 166, 156, {
    roof: '#5a3a4a', wall: '#f0dfba',
    windows: [3, 2, ch(10) ? 0 : 6], noren: INDIGO, seed: 85, sign: 'INN 旅籠',
  });
  house(ctx, 478, 308, 126, 122, {
    roof: '#3d4a63', wall: '#e3cfa2', windows: [2, 1, 2], noren: PINE, seed: 86,
  });
  // cat on the right porch — only in the echo
  ctx.fillStyle = '#4a3421';
  ctx.fillRect(412, 236, 96, 10);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(412, 236, 96, 3);
  if (ch(7)) cat(ctx, 452, 238, 0.85, '#2e3440');
  else barrel(ctx, 452, 242, 0.70, '#5a3a22');
  // far bank grass strip
  const bank = ctx.createLinearGradient(0, 300, 0, 346);
  bank.addColorStop(0, '#6d8560');
  bank.addColorStop(1, '#475c3e');
  ctx.fillStyle = bank;
  ctx.fillRect(0, 300, 600, 44);
  grassBand(ctx, 304, 340, 87);
  // willow on the left bank — vanished in the echo
  if (!ch(6)) willow(ctx, 74, 478, 1.10);
  else {
    for (const x of [44, 66, 92, 112]) {
      line(ctx, x, 478, x - 6, 422, '#4a7a52', 4);
      ellipse(ctx, x - 6, 414, 6, 15, '#a88a4e');
    }
    const rockG = ctx.createLinearGradient(34, 456, 118, 490);
    rockG.addColorStop(0, '#a8a294');
    rockG.addColorStop(1, '#6e685a');
    ellipse(ctx, 76, 476, 44, 16, rockG);
    ellipse(ctx, 62, 466, 24, 8, 'rgba(255,255,255,0.35)');
  }
  willow(ctx, 554, 334, 0.70, '#3d6b48');
  // river with lantern reflections and rain rings
  water(ctx, 420, 600, '#55748f', '#27435f', { seed: 88, sparkles: 70 });
  for (const baseX of [150, 326, 478]) {
    const rr = seededRng(baseX);
    for (let i = 0; i < 7; i++) {
      const y = 436 + i * 23;
      const w = 14 + rr() * 32;
      ctx.strokeStyle = `rgba(255,205,120,${0.4 + rr() * 0.4})`;
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(baseX - w / 2 + (rr() - 0.5) * 24, y);
      ctx.lineTo(baseX + w / 2 + (rr() - 0.5) * 24, y);
      ctx.stroke();
    }
  }
  const rings = seededRng(89);
  ctx.strokeStyle = 'rgba(230,242,250,0.5)';
  ctx.lineWidth = 1.7;
  for (let i = 0; i < 34; i++) {
    const x = rings() * 600;
    const y = 428 + rings() * 164;
    ctx.beginPath();
    ctx.ellipse(x, y, 4 + rings() * 9, 1.8 + rings() * 3, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // arched bridge: shaded deck, plank lines, supports, vermilion rail
  const deckY = (x) => 356 - Math.sin((x - 40) / 520 * Math.PI) * 44;
  for (const x of [150, 300, 450]) {
    const pg = ctx.createLinearGradient(x - 12, 0, x + 12, 0);
    pg.addColorStop(0, '#3d2a16');
    pg.addColorStop(0.45, '#6b4a2c');
    pg.addColorStop(1, '#33220f');
    ctx.fillStyle = pg;
    ctx.fillRect(x - 12, deckY(x) + 24, 24, 456 - deckY(x));
    ellipse(ctx, x, 458, 30, 6, 'rgba(238,248,255,0.4)');
  }
  const deckG = ctx.createLinearGradient(36, 300, 564, 430);
  deckG.addColorStop(0, '#a06a3a');
  deckG.addColorStop(0.55, '#8a5a34');
  deckG.addColorStop(1, '#5d3c1e');
  ctx.fillStyle = deckG;
  ctx.beginPath();
  ctx.moveTo(34, 394);
  ctx.quadraticCurveTo(300, 266, 566, 394);
  ctx.lineTo(566, 426);
  ctx.quadraticCurveTo(300, 306, 34, 426);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(40,26,12,0.55)';
  ctx.lineWidth = 2.3;
  for (let i = 0; i <= 13; i++) {
    const x = 50 + i * 40;
    line(ctx, x, deckY(x) + 4, x, deckY(x) + 38, 'rgba(40,26,12,0.5)', 2.3);
  }
  ctx.strokeStyle = 'rgba(255,236,200,0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(40, 390);
  ctx.quadraticCurveTo(300, 268, 560, 390);
  ctx.stroke();
  // railing
  ctx.strokeStyle = shade(VERMILION, -0.16);
  ctx.lineWidth = 7.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(44, deckY(44) - 34);
  ctx.quadraticCurveTo(300, deckY(300) - 94, 556, deckY(556) - 34);
  ctx.stroke();
  ctx.strokeStyle = shade(VERMILION, 0.3);
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(44, deckY(44) - 38);
  ctx.quadraticCurveTo(300, deckY(300) - 98, 556, deckY(556) - 38);
  ctx.stroke();
  for (let i = 0; i <= 10; i++) {
    const x = 56 + i * 49;
    line(ctx, x, deckY(x) + 2, x, deckY(x) - 38, shade(VERMILION, -0.1), 6.4);
    disc(ctx, x, deckY(x) - 43, 5.6, OCHRE);
  }
  // figures crossing with umbrellas; one repainted, one extra in the echo
  bridgeFigure(ctx, 238, deckY(238) + 4, 0.92, INDIGO, ch(0) ? OCHRE : VERMILION);
  if (ch(1)) bridgeFigure(ctx, 386, deckY(386) + 4, 0.92, PINE, '#7a3b8f');
  bridgeFigure(ctx, 140, deckY(140) + 4, 0.84, '#7a3b8f', INDIGO);
  bridgeFigure(ctx, 486, deckY(486) + 4, 0.86, VERMILION, PINE);
  // bridge sign at the right end
  line(ctx, 508, 432, 508, 354, '#4a3421', 6);
  sign(ctx, 500, 368, 116, 44, ch(4) ? 'BRIDGE 3' : 'BRIDGE 7', { size: 21 });
  // inn banner on the left bank (flips in the echo)
  banner(ctx, 150, 514, 156, ch(8) ? VERMILION : INDIGO, ch(8) ? -1 : 1, '宿');
  // river boat under the bridge, cover repainted in the echo
  ellipse(ctx, 300, 560, 104, 10, 'rgba(238,248,255,0.35)');
  const hullG = ctx.createLinearGradient(206, 522, 392, 558);
  hullG.addColorStop(0, '#7a5230');
  hullG.addColorStop(1, '#402a12');
  ctx.fillStyle = hullG;
  ctx.beginPath();
  ctx.moveTo(204, 522);
  ctx.lineTo(394, 522);
  ctx.quadraticCurveTo(370, 554, 318, 558);
  ctx.lineTo(246, 556);
  ctx.quadraticCurveTo(216, 546, 204, 522);
  ctx.fill();
  ctx.strokeStyle = 'rgba(24,16,8,0.5)';
  ctx.lineWidth = 2;
  for (const f of [0.4, 0.72]) {
    ctx.beginPath();
    ctx.moveTo(214, 522 + 30 * f);
    ctx.quadraticCurveTo(300, 532 + 26 * f, 384, 522 + 30 * f);
    ctx.stroke();
  }
  line(ctx, 204, 522, 394, 522, OCHRE, 5);
  const cover = ch(2) ? VERMILION : '#c9b083';
  const coverG = ctx.createLinearGradient(238, 458, 364, 522);
  coverG.addColorStop(0, shade(cover, 0.28));
  coverG.addColorStop(0.55, cover);
  coverG.addColorStop(1, shade(cover, -0.3));
  ctx.fillStyle = coverG;
  ctx.beginPath();
  ctx.moveTo(236, 522);
  ctx.quadraticCurveTo(250, 460, 300, 456);
  ctx.quadraticCurveTo(352, 460, 366, 522);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(52,38,20,0.55)';
  ctx.lineWidth = 2.4;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(300 + i * 26, 460);
    ctx.quadraticCurveTo(300 + i * 30, 492, 300 + i * 31, 522);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,246,224,0.4)';
  ctx.beginPath();
  ctx.moveTo(262, 472);
  ctx.quadraticCurveTo(300, 458, 338, 472);
  ctx.stroke();
  figure(ctx, 394, 526, 0.80, PINE, { hat: true });
  line(ctx, 400, 502, 440, 558, '#4a3421', 4.4);
  lantern(ctx, 222, 500, 15, '#f2b134', true, '舟');
  // ducks; one paddles in only in the echo
  duck(ctx, 470, 552);
  if (ch(9)) duck(ctx, 138, 532);
  // near banks with grass, lantern, crates, figures
  const bankShape = (pts) => {
    const g = ctx.createLinearGradient(0, 492, 0, 600);
    g.addColorStop(0, '#5d7a52');
    g.addColorStop(1, '#33482e');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    ctx.fill();
  };
  bankShape([[0, 600], [0, 512], [90, 498], [176, 522], [216, 556], [242, 600]]);
  bankShape([[600, 600], [600, 500], [512, 494], [452, 528], [428, 562], [420, 600]]);
  grassBand(ctx, 502, 592, 90);
  stoneLantern(ctx, 532, 550, 1.02, !ch(5));
  stoneLantern(ctx, 64, 396, 0.82, true);
  crate(ctx, 486, 586, 44, '#7a5230');
  barrel(ctx, 96, 582, 0.95);
  figure(ctx, 176, 578, 0.86, OCHRE, {});
  umbrella(ctx, 176, 512, 42, VERMILION);
  figure(ctx, 446, 364, 0.70, INDIGO, { hat: true });
  label(ctx, '川辺の村', 300, 582, 18, 'rgba(247,236,210,0.9)', 'center', 900);
  precipitation(ctx, 61, 190, 'rain');
  finish(ctx, 404, 'rgba(38,52,64,0.20)');
}
