// Exhibit IV — Arctic Research Station: aurora ribbons over white domes, a
// swinging antenna dish, supply crates, penguins and a seal in the ice hole.
import {
  barrel, box3, crate, cylinder, dome, flagPole, island, lampPost, layered,
  project, scatterGround, shade, signPlaque, tinyFigure,
} from './iso-projection.js';
import { disc, ellipse, line, poly, seededRng, verticalGradient } from './paint-kit.js';

function auroraSky(ctx, variant, t) {
  const sky = verticalGradient(ctx, 0, 600, [
    [0, '#070d24'], [0.55, '#12244a'], [0.82, '#1d3a5e'], [1, '#2c4a6e'],
  ]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 600, 600);
  const rng = seededRng(77);
  for (let i = 0; i < 110; i++) {
    disc(ctx, rng() * 600, rng() * 300, rng() < 0.15 ? 2.2 : 1.3,
      `rgba(255,255,255,${0.3 + rng() * 0.65})`);
  }
  // the extra bright star in the echo
  if (variant === 1) {
    const x = 110;
    const y = 90;
    const g = ctx.createRadialGradient(x, y, 1, x, y, 30);
    g.addColorStop(0, 'rgba(190,255,240,0.9)');
    g.addColorStop(1, 'rgba(190,255,240,0)');
    disc(ctx, x, y, 30, g);
    poly(ctx, [[x, y - 20], [x + 5, y - 5], [x + 20, y], [x + 5, y + 5], [x, y + 20], [x - 5, y + 5], [x - 20, y], [x - 5, y - 5]], '#eafff8');
  }
  // aurora ribbons
  const ribbons = [
    ['rgba(55,224,200,0.34)', 66, 0],
    ['rgba(87,196,126,0.30)', 104, 2.1],
    ['rgba(155,110,240,0.22)', 140, 4.2],
  ];
  for (const [color, baseY, phase] of ribbons) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-20, baseY + 40);
    for (let x = -20; x <= 620; x += 40) {
      const y = baseY + Math.sin(x / 130 + phase + t * 0.25) * 26;
      ctx.lineTo(x, y);
    }
    for (let x = 620; x >= -20; x -= 40) {
      const y = baseY + 58 + Math.sin(x / 130 + phase + t * 0.25) * 26;
      ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
  }
  disc(ctx, 528, 66, 20, '#f3ecd8');
  disc(ctx, 521, 60, 4, '#ddd0ae');
  // distant icebergs
  poly(ctx, [[0, 420], [80, 356], [150, 404], [190, 428], [0, 448]], 'rgba(120,160,200,0.5)');
  poly(ctx, [[600, 404], [512, 340], [440, 398], [600, 436]], 'rgba(100,144,190,0.5)');
}

function researchDome(ctx, variant) {
  const gx = 3;
  const gy = 3;
  cylinder(ctx, gx, gy, 62, 0.7, { top: '#dfe9f5', left: '#eef4fb', right: '#c7d5e6' });
  dome(ctx, gx, gy, 62, '#f4f8fc', 0.7);
  // orange stripe + airlock
  const c = project(gx, gy, 0.7);
  ctx.strokeStyle = '#e4572e';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.ellipse(c.x, c.y - 6, 60, 27, 0, Math.PI * 0.08, Math.PI * 0.92);
  ctx.stroke();
  const door = project(gx + 0.9, gy + 1.15, 0);
  ctx.fillStyle = '#31435e';
  ctx.beginPath();
  ctx.roundRect(door.x - 14, door.y - 44, 28, 44, 12);
  ctx.fill();
  disc(ctx, door.x, door.y - 30, 7, '#ffd76a');
  // window row on the dome skirt — lit in the original, dark in the echo
  const lit = variant === 0;
  for (let i = 0; i < 4; i++) {
    const a = Math.PI * (0.18 + i * 0.21);
    const wx = c.x + Math.cos(a) * 52;
    const wy = c.y + Math.sin(a) * 24 - 16;
    disc(ctx, wx, wy, 9, lit ? '#ffd76a' : '#31435e');
    ctx.strokeStyle = '#8d97a9';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(wx, wy, 9, 0, Math.PI * 2);
    ctx.stroke();
    if (lit) {
      const g = ctx.createRadialGradient(wx, wy, 1, wx, wy, 22);
      g.addColorStop(0, 'rgba(255,205,90,0.5)');
      g.addColorStop(1, 'rgba(255,205,90,0)');
      disc(ctx, wx, wy, 22, g);
    }
  }
  // roof vent
  const vent = project(gx, gy, 2.9);
  cylinder(ctx, gx, gy, 10, 0.4, { top: '#8d97a9', left: '#aab3c2', right: '#727d92' }, 2.75);
  ellipse(ctx, vent.x + 6, vent.y - 16, 10, 6, 'rgba(240,248,255,0.7)');
  ellipse(ctx, vent.x + 16, vent.y - 28, 13, 8, 'rgba(240,248,255,0.45)');
}

function antennaDish(ctx, variant) {
  const gx = 6.8;
  const gy = 2;
  box3(ctx, gx - 0.45, gy - 0.45, 0.9, 0.9, 0.3, { top: '#8d97a9', left: '#727d92', right: '#5d687c' });
  cylinder(ctx, gx, gy, 13, 1.7, { top: '#dfe9f5', left: '#eef4fb', right: '#c7d5e6' }, 0.3);
  const hub = project(gx, gy, 2.25);
  // dish faces left in the original, right in the echo
  const dir = variant === 0 ? -1 : 1;
  const dx = hub.x + 30 * dir;
  const dy = hub.y - 26;
  line(ctx, hub.x, hub.y, dx, dy, '#8d97a9', 7);
  ctx.save();
  ctx.translate(dx, dy);
  ctx.rotate(dir * -0.5);
  ellipse(ctx, 0, 0, 17, 40, '#f4f8fc');
  ellipse(ctx, 4 * dir, 0, 12, 33, '#c7d5e6');
  ellipse(ctx, 7 * dir, 0, 7, 24, '#eef4fb');
  ctx.restore();
  line(ctx, dx, dy, dx + 26 * dir, dy - 12, '#5d687c', 3.5);
  disc(ctx, dx + 28 * dir, dy - 13, 5, '#e4572e');
  disc(ctx, hub.x, hub.y, 9, '#31435e');
}

function penguin(ctx, gx, gy, scale = 1, flip = 1) {
  const p = project(gx, gy);
  ellipse(ctx, p.x, p.y + 2, 15 * scale, 5 * scale, 'rgba(20,40,80,0.35)');
  ellipse(ctx, p.x, p.y - 20 * scale, 14 * scale, 21 * scale, '#26324d');
  ellipse(ctx, p.x + 2 * scale * flip, p.y - 17 * scale, 9 * scale, 16 * scale, '#f4f8fc');
  disc(ctx, p.x + 3 * scale * flip, p.y - 40 * scale, 9.5 * scale, '#26324d');
  ellipse(ctx, p.x + 5 * scale * flip, p.y - 38 * scale, 6 * scale, 7 * scale, '#f4f8fc');
  disc(ctx, p.x + 6 * scale * flip, p.y - 41 * scale, 1.8 * scale, '#101828');
  poly(ctx, [
    [p.x + 10 * scale * flip, p.y - 38 * scale],
    [p.x + 19 * scale * flip, p.y - 35 * scale],
    [p.x + 10 * scale * flip, p.y - 33 * scale],
  ], '#f2994a');
  ellipse(ctx, p.x - 13 * scale, p.y - 22 * scale, 5 * scale, 13 * scale, '#1b2740', 0.4);
  ellipse(ctx, p.x - 6 * scale, p.y + 1, 7 * scale, 3 * scale, '#f2994a');
  ellipse(ctx, p.x + 7 * scale, p.y + 1, 7 * scale, 3 * scale, '#f2994a');
}

function sled(ctx, variant) {
  const p = project(6.2, 7.8);
  ellipse(ctx, p.x, p.y + 6, 54, 12, 'rgba(20,40,80,0.3)');
  ctx.strokeStyle = '#5d687c';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(p.x - 52, p.y + 4);
  ctx.lineTo(p.x + 40, p.y + 4);
  ctx.quadraticCurveTo(p.x + 58, p.y + 2, p.x + 56, p.y - 12);
  ctx.stroke();
  const body = variant === 0 ? '#c1272d' : '#2a9d8f';
  poly(ctx, [[p.x - 44, p.y - 4], [p.x + 38, p.y - 4], [p.x + 30, p.y - 26], [p.x - 34, p.y - 26]], body);
  poly(ctx, [[p.x - 44, p.y - 4], [p.x + 38, p.y - 4], [p.x + 36, p.y - 12], [p.x - 42, p.y - 12]], shade(body, -30));
  ctx.fillStyle = '#26324d';
  ctx.beginPath();
  ctx.roundRect(p.x - 30, p.y - 40, 34, 16, 6);
  ctx.fill();
  // windshield + handlebar
  poly(ctx, [[p.x + 22, p.y - 26], [p.x + 38, p.y - 48], [p.x + 46, p.y - 26]], 'rgba(160,220,245,0.75)');
  line(ctx, p.x + 16, p.y - 26, p.x + 30, p.y - 42, '#26324d', 4);
  disc(ctx, p.x + 42, p.y - 16, 6, '#ffd76a');
}

export function paintArcticStation(ctx, variant, t) {
  auroraSky(ctx, variant, t);
  const path = new Set(['3,4', '4,4', '4,5', '5,5', '5,6', '4,6', '3,5', '5,4', '6,4']);
  island(ctx, {
    topA: '#eef4fb', topB: '#dde9f6', path, pathColor: '#b9cddd',
    sideLeft: '#7fa6c4', sideRight: '#5d84a8',
    strata: ['rgba(255,255,255,0.5)', 'rgba(40,80,130,0.3)', 'rgba(255,255,255,0.35)'],
    depth: 120,
  });
  // ice hole at the front-right corner; a seal pops out in the echo
  const hole = project(8.2, 8);
  ellipse(ctx, hole.x, hole.y, 34, 16, '#1d4e6e');
  ellipse(ctx, hole.x - 8, hole.y - 3, 18, 8, 'rgba(160,220,245,0.6)');
  if (variant === 1) {
    ellipse(ctx, hole.x, hole.y - 16, 15, 20, '#8d97a9');
    disc(ctx, hole.x, hole.y - 38, 12, '#aab3c2');
    ellipse(ctx, hole.x, hole.y - 33, 8, 6, '#dfe9f5');
    disc(ctx, hole.x - 4, hole.y - 41, 2, '#101828');
    disc(ctx, hole.x + 4, hole.y - 41, 2, '#101828');
    disc(ctx, hole.x, hole.y - 35, 2.4, '#31435e');
    ellipse(ctx, hole.x - 16, hole.y - 12, 6, 13, '#727d92', 0.6);
    ellipse(ctx, hole.x + 16, hole.y - 12, 6, 13, '#727d92', -0.6);
  }
  scatterGround(ctx, 43, 30, ['#ffffff', '#c7ddef', '#8fd0e8'], [[3, 3, 1.9], [6.8, 2, 1.2]]);
  const items = [];
  const add = (gx, gy, fn) => items.push([gx + gy, fn]);
  add(3, 3, () => researchDome(ctx, variant));
  add(6.8, 2, () => antennaDish(ctx, variant));
  add(4.6, 1.8, () => flagPole(ctx, 4.6, 1.8, 2.6, '#37e0c8', variant === 0 ? 1 : -1));
  // small hut with warm windows
  add(1.3, 1.6, () => {
    box3(ctx, 0.8, 1.1, 1, 1, 0.8, { top: '#dfe9f5', left: '#e4572e', right: '#c2481f' });
    const w = project(1.3, 2.1, 0.5);
    ctx.fillStyle = '#ffd76a';
    ctx.fillRect(w.x - 10, w.y - 10, 20, 18);
    ctx.strokeStyle = '#7a2c12';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(w.x - 10, w.y - 10, 20, 18);
  });
  // radar mast with beacon (recoloured in the echo)
  add(8, 4.4, () => {
    const p = project(8, 4.4);
    line(ctx, p.x - 14, p.y, p.x, p.y - 74, '#5d687c', 4);
    line(ctx, p.x + 14, p.y, p.x, p.y - 74, '#5d687c', 4);
    line(ctx, p.x - 9, p.y - 30, p.x + 9, p.y - 30, '#5d687c', 3);
    line(ctx, p.x - 24, p.y - 66, p.x + 24, p.y - 66, '#8d97a9', 4);
    const beacon = variant === 0 ? '#e63b3b' : '#37e0c8';
    const g = ctx.createRadialGradient(p.x, p.y - 82, 1, p.x, p.y - 82, 26);
    g.addColorStop(0, beacon);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    disc(ctx, p.x, p.y - 82, 26, g);
    disc(ctx, p.x, p.y - 82, 8, beacon);
    disc(ctx, p.x - 24, p.y - 66, 4, '#dfe9f5');
    disc(ctx, p.x + 24, p.y - 66, 4, '#dfe9f5');
  });
  // supply crates: teal in the original, orange in the echo
  const crateTint = variant === 0 ? '#2a7a8c' : '#e4572e';
  add(7.05, 6.05, () => crate(ctx, 7.05, 6.05, crateTint));
  add(7.65, 6.35, () => crate(ctx, 7.65, 6.35, crateTint));
  add(7.3, 6.2, () => crate(ctx, 7.3, 6.2, crateTint, 0.55));
  add(6.4, 6.8, () => crate(ctx, 6.4, 6.8, '#8d97a9'));
  // fuel barrels; one vanishes in the echo
  add(1.8, 4.8, () => barrel(ctx, 1.8, 4.8, '#c1272d'));
  if (variant === 0) add(2.35, 5.15, () => barrel(ctx, 2.35, 5.15, '#e4572e'));
  add(1.3, 5.5, () => barrel(ctx, 1.3, 5.5, '#31435e'));
  // penguins; an extra one waddles in during the echo
  add(1.4, 7.9, () => penguin(ctx, 1.4, 7.9, 1, 1));
  add(2.7, 8.2, () => penguin(ctx, 2.7, 8.2, 0.8, -1));
  if (variant === 1) add(2, 7.4, () => penguin(ctx, 2, 7.4, 1.05, 1));
  add(8.4, 6.6, () => penguin(ctx, 8.4, 6.6, 0.85, -1));
  add(6.2, 7.8, () => sled(ctx, variant));
  add(5, 8, () => signPlaque(ctx, 5, 8, variant === 0 ? '12 BELOW' : '32 BELOW'));
  add(4.9, 5.6, () => tinyFigure(ctx, 4.9, 5.6, '#e4572e', '#f3e9d2'));
  add(5.7, 4.8, () => tinyFigure(ctx, 5.7, 4.8, '#2a6e8f', '#e4572e'));
  add(3.8, 6.6, () => lampPost(ctx, 3.8, 6.6, true, 0.9));
  add(7.6, 3.4, () => lampPost(ctx, 7.6, 3.4, true, 0.9));
  // ice blocks and spires filling the empty corners
  add(8.3, 1.7, () => box3(ctx, 7.9, 1.3, 0.8, 0.8, 0.55, { top: '#ffffff', left: '#cfe4f4', right: '#a9c8e2' }));
  add(8.6, 2.6, () => box3(ctx, 8.25, 2.25, 0.7, 0.7, 0.4, { top: '#eef6fc', left: '#bcd8ee', right: '#94bce0' }));
  add(0.7, 3.1, () => box3(ctx, 0.35, 2.75, 0.7, 0.7, 0.5, { top: '#ffffff', left: '#cfe4f4', right: '#a9c8e2' }));
  add(5.9, 6.1, () => box3(ctx, 5.6, 5.8, 0.6, 0.6, 0.35, { top: '#eef6fc', left: '#bcd8ee', right: '#94bce0' }));
  layered(items);
}
