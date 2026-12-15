// Exhibit II — Mountain Shrine in Snow: vermilion torii, a snow-capped hall,
// stone lanterns along the steps, fox statues and a frozen pond.
import {
  box3, cylinder, flagPole, island, isoPine, lampPost, layered, prismRoof,
  project, scatterGround, shade, signPlaque, tinyFigure,
} from './iso-projection.js';
import { disc, ellipse, line, poly, seededRng, verticalGradient } from './paint-kit.js';

function winterSky(ctx, t) {
  const sky = verticalGradient(ctx, 0, 600, [
    [0, '#101c3a'], [0.5, '#2c4470'], [0.78, '#7d9bb8'], [1, '#42506e'],
  ]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 600, 600);
  // far snowy ridges
  poly(ctx, [[0, 360], [90, 268], [170, 336], [240, 300], [330, 372], [0, 410]], 'rgba(70,96,138,0.8)');
  poly(ctx, [[600, 340], [500, 252], [420, 330], [360, 368], [600, 404]], 'rgba(58,82,122,0.85)');
  poly(ctx, [[90, 268], [66, 298], [114, 298]], '#eef4fb');
  poly(ctx, [[500, 252], [472, 286], [528, 286]], '#eef4fb');
  // falling snow, frozen in place by the shot clock
  const rng = seededRng(123);
  for (let i = 0; i < 130; i++) {
    const x = (rng() * 600 + t * 9) % 600;
    const y = (rng() * 600 + t * 16) % 600;
    disc(ctx, x, y, 1.4 + rng() * 2.2, `rgba(255,255,255,${0.35 + rng() * 0.55})`);
  }
  disc(ctx, 84, 76, 22, '#f3ecd8');
  disc(ctx, 76, 70, 4, '#ddd0ae');
}

function shrineHall(ctx, variant) {
  const gx = 3.6;
  const gy = 1.1;
  // stone podium + steps
  box3(ctx, gx - 0.3, gy - 0.3, 2.4, 2.1, 0.32, { top: '#9aa3b2', left: '#7d8698', right: '#646e82' });
  box3(ctx, gx, gy, 1.8, 1.5, 1.15, { top: '#e8dcc0', left: '#f3e9d2', right: '#d5c49c' }, 0.32);
  // dark timber pillars on the front face
  for (const f of [0.08, 0.38, 0.68, 0.94]) {
    const a = project(gx + 1.8 * f, gy + 1.5, 0.32);
    const b = project(gx + 1.8 * f, gy + 1.5, 1.47);
    line(ctx, a.x, a.y, b.x, b.y, '#4a2c1a', 7);
  }
  // glowing doorway
  const door = project(gx + 0.9, gy + 1.5, 0.32);
  ctx.fillStyle = '#ffd76a';
  ctx.fillRect(door.x - 15, door.y - 46, 30, 46);
  ctx.strokeStyle = '#4a2c1a';
  ctx.lineWidth = 3;
  ctx.strokeRect(door.x - 15, door.y - 46, 30, 46);
  line(ctx, door.x, door.y - 46, door.x, door.y, '#4a2c1a', 3);
  // wide snow roof
  prismRoof(ctx, gx - 0.25, gy - 0.25, 2.3, 2.0, 1.47, 0.85, {
    front: '#5d6d84', back: '#49566b', gable: '#e8dcc0', ridge: '#eef4fb',
  });
  const ridgeA = project(gx - 0.25, gy + 0.75, 2.32);
  const ridgeB = project(gx + 2.05, gy + 0.75, 2.32);
  line(ctx, ridgeA.x, ridgeA.y - 3, ridgeB.x, ridgeB.y - 3, '#ffffff', 7);
  // bronze bell under the eaves — only in the echo
  if (variant === 1) {
    const bell = project(4.5, 2.75, 1.55);
    line(ctx, bell.x, bell.y - 26, bell.x, bell.y - 8, '#4a2c1a', 4);
    poly(ctx, [[bell.x - 15, bell.y + 16], [bell.x - 10, bell.y - 10], [bell.x + 10, bell.y - 10], [bell.x + 15, bell.y + 16]], '#b8862e');
    ellipse(ctx, bell.x, bell.y + 16, 15, 5, '#8a6420');
    disc(ctx, bell.x - 5, bell.y - 2, 4, '#e8c268');
  }
  // hanging paper lanterns
  for (const f of [0.18, 0.82]) {
    const a = project(gx + 1.8 * f, gy + 1.62, 1.42);
    line(ctx, a.x, a.y, a.x, a.y + 10, '#4a2c1a', 2.5);
    ellipse(ctx, a.x, a.y + 22, 10, 13, '#e4572e');
    ellipse(ctx, a.x, a.y + 22, 5, 13, '#f2994a');
  }
}

function torii(ctx, variant) {
  const gx = 5.2;
  const gy = 7.6;
  const base = project(gx, gy);
  const vermilion = '#c1272d';
  const dark = '#9c1e24';
  for (const dx of [-46, 46]) {
    ctx.fillStyle = dx < 0 ? vermilion : dark;
    ctx.beginPath();
    ctx.roundRect(base.x + dx - 8, base.y - 118, 16, 118, 6);
    ctx.fill();
    ellipse(ctx, base.x + dx, base.y, 15, 6, '#7d8698');
  }
  // double lintel, slightly upswept
  poly(ctx, [[base.x - 78, base.y - 132], [base.x + 78, base.y - 132], [base.x + 70, base.y - 112], [base.x - 70, base.y - 112]], vermilion);
  poly(ctx, [[base.x - 78, base.y - 132], [base.x - 92, base.y - 142], [base.x - 70, base.y - 112]], dark);
  poly(ctx, [[base.x + 78, base.y - 132], [base.x + 92, base.y - 142], [base.x + 70, base.y - 112]], dark);
  ctx.fillStyle = dark;
  ctx.fillRect(base.x - 62, base.y - 96, 124, 13);
  ctx.fillStyle = vermilion;
  ctx.fillRect(base.x - 6, base.y - 112, 12, 30);
  // snow on the lintel
  poly(ctx, [[base.x - 78, base.y - 132], [base.x + 78, base.y - 132], [base.x + 74, base.y - 125], [base.x - 74, base.y - 125]], '#ffffff');
  // hanging banner between the pillars
  const banner = variant === 0 ? '#f3e9d2' : '#2a6e8f';
  ctx.fillStyle = banner;
  ctx.fillRect(base.x - 17, base.y - 83, 34, 52);
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 3;
  ctx.strokeRect(base.x - 17, base.y - 83, 34, 52);
  disc(ctx, base.x, base.y - 62, 10, variant === 0 ? '#c1272d' : '#f3e9d2');
  poly(ctx, [[base.x - 17, base.y - 31], [base.x, base.y - 20], [base.x + 17, base.y - 31]], banner);
}

function stoneLantern(ctx, gx, gy, lit) {
  const p = project(gx, gy);
  ellipse(ctx, p.x, p.y + 2, 15, 6, 'rgba(20,30,60,0.3)');
  box3(ctx, gx - 0.22, gy - 0.22, 0.44, 0.44, 0.16, { top: '#aab3c2', left: '#8d97a9', right: '#727d92' });
  cylinder(ctx, gx, gy, 7, 0.62, { top: '#aab3c2', left: '#98a2b4', right: '#7d8698' }, 0.16);
  box3(ctx, gx - 0.3, gy - 0.3, 0.6, 0.6, 0.42, {
    top: '#aab3c2',
    left: lit ? '#ffd76a' : '#5d687c',
    right: lit ? '#f2b134' : '#4a5468',
  }, 0.78);
  if (lit) {
    const g = ctx.createRadialGradient(p.x, p.y - 30, 2, p.x, p.y - 30, 34);
    g.addColorStop(0, 'rgba(255,205,90,0.55)');
    g.addColorStop(1, 'rgba(255,205,90,0)');
    disc(ctx, p.x, p.y - 30, 34, g);
  }
  const cap = project(gx, gy, 1.2);
  poly(ctx, [[cap.x - 24, cap.y + 4], [cap.x, cap.y - 18], [cap.x + 24, cap.y + 4]], '#8d97a9');
  poly(ctx, [[cap.x - 24, cap.y + 4], [cap.x, cap.y - 18], [cap.x + 24, cap.y + 4], [cap.x + 16, cap.y + 4], [cap.x, cap.y - 10], [cap.x - 16, cap.y + 4]], '#ffffff');
  disc(ctx, cap.x, cap.y - 21, 5, '#727d92');
}

function foxStatue(ctx, gx, gy) {
  const p = project(gx, gy);
  box3(ctx, gx - 0.3, gy - 0.3, 0.6, 0.6, 0.3, { top: '#aab3c2', left: '#8d97a9', right: '#727d92' });
  const y = p.y - 12;
  ellipse(ctx, p.x, y - 12, 15, 17, '#b9c2d0');
  disc(ctx, p.x, y - 36, 11, '#c7d0dd');
  poly(ctx, [[p.x - 11, y - 42], [p.x - 14, y - 58], [p.x - 3, y - 47]], '#c7d0dd');
  poly(ctx, [[p.x + 11, y - 42], [p.x + 14, y - 58], [p.x + 3, y - 47]], '#c7d0dd');
  poly(ctx, [[p.x - 5, y - 30], [p.x + 5, y - 30], [p.x, y - 20]], '#eef4fb');
  disc(ctx, p.x - 4, y - 38, 2, '#26324d');
  disc(ctx, p.x + 4, y - 38, 2, '#26324d');
  // red bib
  poly(ctx, [[p.x - 10, y - 26], [p.x + 10, y - 26], [p.x, y - 6]], '#c1272d');
  ellipse(ctx, p.x + 16, y - 8, 8, 14, '#aab3c2', 0.5);
}

function snowman(ctx, variant) {
  const p = project(2.4, 7.6);
  ellipse(ctx, p.x, p.y + 2, 24, 8, 'rgba(20,30,60,0.28)');
  disc(ctx, p.x, p.y - 18, 21, '#f4f8fc');
  disc(ctx, p.x, p.y - 48, 15, '#ffffff');
  disc(ctx, p.x - 5, p.y - 52, 2.4, '#26324d');
  disc(ctx, p.x + 5, p.y - 52, 2.4, '#26324d');
  poly(ctx, [[p.x, p.y - 48], [p.x + 17, p.y - 44], [p.x, p.y - 42]], '#f2994a');
  const scarf = variant === 0 ? '#c1272d' : '#2a9d8f';
  ellipse(ctx, p.x, p.y - 36, 15, 6, scarf);
  ctx.fillStyle = shade(scarf, -24);
  ctx.fillRect(p.x + 6, p.y - 36, 10, 22);
  line(ctx, p.x - 18, p.y - 26, p.x - 38, p.y - 44, '#6e4a26', 4);
  line(ctx, p.x + 18, p.y - 26, p.x + 38, p.y - 38, '#6e4a26', 4);
  disc(ctx, p.x, p.y - 22, 3, '#26324d');
  disc(ctx, p.x, p.y - 13, 3, '#26324d');
}

export function paintMountainShrine(ctx, variant, t) {
  winterSky(ctx, t);
  const path = new Set(['4,3', '4,4', '4,5', '4,6', '5,6', '5,7', '4,7', '3,5', '5,4', '5,5']);
  island(ctx, {
    topA: '#eef4fb', topB: '#dde8f4', path, pathColor: '#b9c2d0',
    sideLeft: '#5d6d84', sideRight: '#47566b',
    strata: ['rgba(255,255,255,0.35)', 'rgba(0,0,0,0.18)', 'rgba(255,255,255,0.22)'],
    depth: 118,
  });
  // frozen pond, front-left of the hall
  const pond = project(1.8, 2.6);
  ellipse(ctx, pond.x, pond.y, 52, 25, variant === 0 ? '#8fd0e8' : '#3d6e8f');
  ellipse(ctx, pond.x - 12, pond.y - 5, 30, 13, 'rgba(255,255,255,0.5)');
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(pond.x - 34, pond.y + 6);
  ctx.lineTo(pond.x - 8, pond.y - 2);
  ctx.lineTo(pond.x + 22, pond.y + 8);
  ctx.stroke();
  scatterGround(ctx, 21, 30, ['#ffffff', '#c7d8ea', '#e4572e'], [[4.5, 2, 1.8], [5.2, 7.6, 1.4]]);
  const items = [];
  const add = (gx, gy, fn) => items.push([gx + gy, fn]);
  add(4.5, 2, () => shrineHall(ctx, variant));
  add(6.4, 1.6, () => flagPole(ctx, 6.4, 1.6, 2.6, '#c1272d', variant === 0 ? 1 : -1));
  add(5.2, 7.6, () => torii(ctx, variant));
  // snow pines; one vanishes in the echo
  const pine = (gx, gy, s) => add(gx, gy, () => isoPine(ctx, gx, gy, s, ['#24503e', '#2e6b4a'], '#ffffff'));
  pine(0.8, 1, 1.05);
  pine(2.2, 0.7, 0.85);
  pine(7.4, 0.9, 1.1);
  pine(8.4, 2.2, 0.9);
  if (variant === 0) pine(7.6, 3.4, 1.0);
  pine(0.7, 6.4, 0.9);
  pine(8.5, 5, 0.8);
  pine(3.2, 8.3, 0.75);
  // stone lanterns flanking the path; the left one goes dark in the echo
  add(1.6, 4.6, () => stoneLantern(ctx, 1.6, 4.6, variant === 0));
  add(6.6, 4.2, () => stoneLantern(ctx, 6.6, 4.2, true));
  add(3.4, 6.2, () => stoneLantern(ctx, 3.4, 6.2, true));
  add(7.2, 5.8, () => stoneLantern(ctx, 7.2, 5.8, true));
  // fox statues: one always, its mate appears in the echo
  add(3.9, 7.9, () => foxStatue(ctx, 3.9, 7.9));
  if (variant === 1) add(7.8, 6.2, () => foxStatue(ctx, 7.8, 6.2));
  add(2.4, 7.6, () => snowman(ctx, variant));
  add(6.8, 7.4, () => signPlaque(ctx, 6.8, 7.4, variant === 0 ? '124 STEPS' : '98 STEPS'));
  add(4.8, 5.2, () => tinyFigure(ctx, 4.8, 5.2, '#c1272d', '#f3e9d2'));
  add(5.6, 4.4, () => tinyFigure(ctx, 5.6, 4.4, '#2c4470', '#e4572e'));
  add(2.8, 3.6, () => lampPost(ctx, 2.8, 3.6, true, 0.9));
  layered(items);
}
