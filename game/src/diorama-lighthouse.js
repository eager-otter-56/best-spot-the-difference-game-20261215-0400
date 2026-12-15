// Exhibit I — Lighthouse Island at Dusk: a striped tower on a grassy rock,
// keeper's cottage, boathouse, dock crates and a fishing boat on evening seas.
import {
  barrel, box3, crate, cylinder, cylinderBand, island, isoPine,
  lampPost, layered, prismRoof, project, scatterGround, shade, signPlaque,
  tinyFigure,
} from './iso-projection.js';
import { disc, ellipse, line, poly, seededRng, verticalGradient } from './paint-kit.js';

function skyAndSea(ctx, variant, t) {
  const sky = verticalGradient(ctx, 0, 600, [
    [0, '#141f42'], [0.42, '#4a3062'], [0.68, '#b5536b'], [0.82, '#e8845c'], [1, '#2a4a6e'],
  ]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 600, 600);
  const rng = seededRng(41);
  for (let i = 0; i < 70; i++) {
    const x = rng() * 600;
    const y = rng() * 210;
    disc(ctx, x, y, rng() < 0.2 ? 2.2 : 1.3, `rgba(255,246,216,${0.35 + rng() * 0.6})`);
  }
  // moon with halo
  const halo = ctx.createRadialGradient(512, 74, 4, 512, 74, 58);
  halo.addColorStop(0, 'rgba(255,240,200,0.5)');
  halo.addColorStop(1, 'rgba(255,240,200,0)');
  disc(ctx, 512, 74, 58, halo);
  disc(ctx, 512, 74, 24, '#f7ead0');
  disc(ctx, 502, 66, 5, '#e3d3ae');
  disc(ctx, 520, 84, 4, '#e3d3ae');
  // distant headland silhouettes
  poly(ctx, [[0, 392], [70, 356], [150, 384], [210, 402], [0, 420]], 'rgba(24,32,64,0.75)');
  poly(ctx, [[600, 378], [520, 344], [448, 376], [410, 398], [600, 416]], 'rgba(24,32,64,0.75)');
  // sea
  const sea = verticalGradient(ctx, 400, 600, [[0, '#31577e'], [1, '#16283f']]);
  ctx.fillStyle = sea;
  ctx.fillRect(0, 404, 600, 196);
  ctx.strokeStyle = 'rgba(190,225,245,0.5)';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  const wrng = seededRng(97);
  for (let i = 0; i < 46; i++) {
    const x = wrng() * 600;
    const y = 418 + wrng() * 168;
    const w = 12 + wrng() * 22;
    const bob = Math.sin(t * 1.6 + i) * 1.6;
    ctx.beginPath();
    ctx.arc(x, y + bob, w / 2, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
  }
  // gulls: two always, a third joins in the echo
  const gull = (x, y, s) => {
    ctx.strokeStyle = '#f3e9d2';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x - 11 * s, y, 11 * s, Math.PI * 1.15, Math.PI * 1.95);
    ctx.arc(x + 11 * s, y, 11 * s, Math.PI * 1.05, Math.PI * 1.85);
    ctx.stroke();
  };
  gull(196, 128, 1);
  gull(420, 96, 0.8);
  if (variant === 1) gull(118, 104, 1.15);
}

function lighthouse(ctx, variant, t) {
  const gx = 2;
  const gy = 2;
  // rocky plinth
  box3(ctx, gx - 0.75, gy - 0.75, 1.5, 1.5, 0.35, { top: '#8d94a6', left: '#6b7288', right: '#565e73' });
  cylinder(ctx, gx, gy, 34, 4.1, { top: '#f3e9d2', left: '#f7efdb', right: '#d9cdb2' }, 0.35);
  cylinderBand(ctx, gx, gy, 34.5, 1.15, 0.72, '#c1272d');
  cylinderBand(ctx, gx, gy, 34.5, 2.6, 0.72, '#c1272d');
  // gallery + lamp room
  cylinder(ctx, gx, gy, 40, 0.22, { top: '#3a4358', left: '#2b3448', right: '#202838' }, 4.45);
  const lampOn = variant === 0;
  cylinder(ctx, gx, gy, 24, 0.85, {
    top: lampOn ? '#ffe9a8' : '#7d8aa0',
    left: lampOn ? '#ffd76a' : '#66738a',
    right: lampOn ? '#f2b134' : '#4e5a6e',
  }, 4.67);
  const cap = project(gx, gy, 5.52);
  poly(ctx, [[cap.x - 32, cap.y + 6], [cap.x, cap.y - 30], [cap.x + 32, cap.y + 6]], '#8c1f28');
  disc(ctx, cap.x, cap.y - 32, 5, '#c9a227');
  // door + slit windows
  const door = project(gx + 0.55, gy + 0.75, 0);
  ctx.fillStyle = '#4a2c1a';
  ctx.beginPath();
  ctx.roundRect(door.x - 8, door.y - 34, 16, 34, 7);
  ctx.fill();
  for (const z of [1.9, 3.35]) {
    const w = project(gx + 0.62, gy + 0.62, z);
    disc(ctx, w.x, w.y, 6, '#ffd76a');
  }
  if (lampOn) {
    const lamp = project(gx, gy, 5.1);
    const sway = Math.sin(t * 0.7) * 26;
    const beam = ctx.createLinearGradient(lamp.x, lamp.y, lamp.x + 330, lamp.y + 60 + sway);
    beam.addColorStop(0, 'rgba(255,231,160,0.75)');
    beam.addColorStop(1, 'rgba(255,231,160,0)');
    poly(ctx, [[lamp.x + 14, lamp.y - 10], [lamp.x + 340, lamp.y + 6 + sway], [lamp.x + 340, lamp.y + 104 + sway], [lamp.x + 14, lamp.y + 12]], beam);
    const glow = ctx.createRadialGradient(lamp.x, lamp.y, 2, lamp.x, lamp.y, 54);
    glow.addColorStop(0, 'rgba(255,220,120,0.85)');
    glow.addColorStop(1, 'rgba(255,220,120,0)');
    disc(ctx, lamp.x, lamp.y, 54, glow);
  }
}

function cottage(ctx, variant) {
  const gx = 5.4;
  const gy = 0.9;
  box3(ctx, gx, gy, 1.6, 1.4, 1.05, { top: '#e8dcc0', left: '#f3e9d2', right: '#d9c9a4' });
  const roof = variant === 0
    ? { front: '#c1502e', back: '#a03e22', gable: '#e8dcc0', ridge: '#8c3520' }
    : { front: '#1f7a8c', back: '#176272', gable: '#e8dcc0', ridge: '#12505e' };
  prismRoof(ctx, gx, gy, 1.6, 1.4, 1.05, 0.72, roof);
  // chimney with smoke curls
  box3(ctx, gx + 1.15, gy + 0.25, 0.32, 0.32, 0.75, { top: '#9a8f7d', left: '#857a66', right: '#6e6452' }, 1.35);
  const chim = project(gx + 1.31, gy + 0.41, 2.15);
  ellipse(ctx, chim.x + 4, chim.y - 12, 9, 6, 'rgba(243,233,210,0.75)');
  ellipse(ctx, chim.x + 13, chim.y - 26, 12, 8, 'rgba(243,233,210,0.55)');
  // warm windows on both visible faces
  for (const f of [0.25, 0.62]) {
    const a = project(gx + 1.6 * f, gy + 1.4, 0.62);
    ctx.fillStyle = '#ffd76a';
    ctx.fillRect(a.x - 8, a.y - 11, 16, 20);
    ctx.strokeStyle = '#6e4a26';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(a.x - 8, a.y - 11, 16, 20);
  }
  const side = project(gx + 1.6, gy + 0.7, 0.62);
  ctx.fillStyle = '#ffd76a';
  ctx.fillRect(side.x - 7, side.y - 11, 14, 20);
  ctx.strokeStyle = '#6e4a26';
  ctx.strokeRect(side.x - 7, side.y - 11, 14, 20);
}

function boathouse(ctx, variant) {
  const gx = 1.1;
  const gy = 4.6;
  box3(ctx, gx, gy, 1.4, 1.2, 0.85, { top: '#7d5a38', left: '#96683f', right: '#75502e' });
  prismRoof(ctx, gx, gy, 1.4, 1.2, 0.85, 0.55, { front: '#4e5a6e', back: '#3d4759', gable: '#8a6238', ridge: '#2f3847' });
  const lit = variant === 0;
  for (const f of [0.28, 0.66]) {
    const a = project(gx + 1.4 * f, gy + 1.2, 0.5);
    ctx.fillStyle = lit ? '#ffd76a' : '#26324d';
    ctx.fillRect(a.x - 9, a.y - 12, 18, 22);
    ctx.strokeStyle = '#4a3620';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(a.x - 9, a.y - 12, 18, 22);
    if (lit) {
      const g = ctx.createRadialGradient(a.x, a.y, 2, a.x, a.y, 30);
      g.addColorStop(0, 'rgba(255,205,90,0.5)');
      g.addColorStop(1, 'rgba(255,205,90,0)');
      disc(ctx, a.x, a.y, 30, g);
    }
  }
}

function boat(ctx, variant, t) {
  const bob = Math.sin(t * 1.8) * 3;
  const x = 108;
  const y = 462 + bob;
  ellipse(ctx, x, y + 22, 58, 10, 'rgba(10,20,40,0.35)');
  // hull
  poly(ctx, [[x - 52, y], [x + 52, y], [x + 34, y + 24], [x - 34, y + 24]], '#8c4a26');
  poly(ctx, [[x - 52, y], [x + 52, y], [x + 46, y + 8], [x - 46, y + 8]], '#c1272d');
  line(ctx, x, y, x, y - 78, '#5d3d24', 5);
  const sail = variant === 0 ? '#f7efdb' : '#f2994a';
  poly(ctx, [[x + 4, y - 76], [x + 4, y - 8], [x + 44, y - 8]], sail);
  poly(ctx, [[x - 4, y - 68], [x - 4, y - 8], [x - 36, y - 8]], shade(sail, -26));
  if (variant === 0) {
    poly(ctx, [[x + 4, y - 44], [x + 4, y - 30], [x + 27, y - 30]], '#c1272d');
  } else {
    disc(ctx, x + 17, y - 34, 8, '#26324d');
  }
  poly(ctx, [[x, y - 78], [x + 22, y - 72], [x, y - 64]], '#f2b134');
  disc(ctx, x - 18, y - 12, 7, '#f2c29b');
  ctx.fillStyle = '#2a6e8f';
  ctx.beginPath();
  ctx.roundRect(x - 25, y - 6, 14, 14, 5);
  ctx.fill();
}

function buoy(ctx, x, y, t) {
  const bob = Math.sin(t * 2.2 + x) * 3;
  ellipse(ctx, x, y + 16 + bob, 26, 6, 'rgba(10,20,40,0.35)');
  poly(ctx, [[x - 15, y + 12 + bob], [x + 15, y + 12 + bob], [x + 8, y - 14 + bob], [x - 8, y - 14 + bob]], '#e4572e');
  ctx.fillStyle = '#f7efdb';
  ctx.fillRect(x - 12, y - 2 + bob, 24, 7);
  disc(ctx, x, y - 20 + bob, 6, '#ffd76a');
}

export function paintLighthouseIsland(ctx, variant, t) {
  skyAndSea(ctx, variant, t);
  const path = new Set(['3,3', '4,4', '4,5', '5,5', '5,6', '6,6', '6,7', '3,4', '2,4', '5,3', '5,2']);
  island(ctx, {
    topA: '#3f7d5c', topB: '#356e50', path, pathColor: '#cbb27d',
    sideLeft: '#5d4a3a', sideRight: '#4a3a2e',
    strata: ['rgba(0,0,0,0.16)', 'rgba(255,220,170,0.14)', 'rgba(0,0,0,0.2)'],
    depth: 122,
  });
  scatterGround(ctx, 7, 42, ['#57c47e', '#f2b134', '#e8e2d0', '#2e6b4a'], [[2, 2, 1.4], [6.2, 1.6, 1.4], [1.8, 5.2, 1.3]]);
  const items = [];
  const add = (gx, gy, fn) => items.push([gx + gy, fn]);
  add(2, 2, () => lighthouse(ctx, variant, t));
  add(6.2, 1.6, () => cottage(ctx, variant));
  add(1.8, 5.2, () => boathouse(ctx, variant));
  // pines around the rim; the point pine vanishes in the echo
  add(0.7, 1.2, () => isoPine(ctx, 0.7, 1.2, 0.95));
  add(3.4, 0.7, () => isoPine(ctx, 3.4, 0.7, 0.8));
  add(8.2, 1.4, () => isoPine(ctx, 8.2, 1.4, 1.0));
  add(0.8, 3.4, () => isoPine(ctx, 0.8, 3.4, 0.85));
  if (variant === 0) add(7.6, 4.6, () => isoPine(ctx, 7.6, 4.6, 1.05));
  else add(7.6, 4.6, () => {
    const p = project(7.6, 4.6);
    ellipse(ctx, p.x, p.y, 14, 6, '#8a6238');
    disc(ctx, p.x, p.y - 4, 8, '#c9a86a');
  });
  add(8.4, 3.2, () => isoPine(ctx, 8.4, 3.2, 0.75));
  add(3.6, 6.8, () => isoPine(ctx, 3.6, 6.8, 0.8));
  // lamps, figures, barrels, fence posts
  add(3.6, 3.8, () => lampPost(ctx, 3.6, 3.8, true));
  add(6.8, 5.8, () => lampPost(ctx, 6.8, 5.8, true));
  add(4.6, 4.6, () => tinyFigure(ctx, 4.6, 4.6, '#e4572e'));
  add(5.8, 3.4, () => tinyFigure(ctx, 5.8, 3.4, '#2a9d8f', '#c1272d'));
  add(3.1, 5.9, () => barrel(ctx, 3.1, 5.9));
  add(3.55, 6.25, () => barrel(ctx, 3.55, 6.25, '#75502e'));
  add(8.3, 5.6, () => barrel(ctx, 8.3, 5.6));
  for (let i = 0; i < 5; i++) {
    const gx = 1.2 + i * 0.55;
    add(gx, 8.45, () => {
      const p = project(gx, 8.45);
      line(ctx, p.x, p.y, p.x, p.y - 22, '#6e4a26', 4);
    });
  }
  // dock crates: brown in the original, green in the echo
  const crateTint = variant === 0 ? '#b07a3f' : '#3f9e57';
  add(7.05, 6.75, () => crate(ctx, 7.05, 6.75, crateTint));
  add(7.65, 7.05, () => crate(ctx, 7.65, 7.05, crateTint));
  add(7.3, 6.9, () => crate(ctx, 7.3, 6.9, crateTint, 0.55));
  add(6.5, 7.5, () => crate(ctx, 6.5, 7.5, '#96683f'));
  // pier sign
  add(5.6, 7.8, () => signPlaque(ctx, 5.6, 7.8, variant === 0 ? 'PIER 9' : 'PIER 4'));
  layered(items);
  boat(ctx, variant, t);
  buoy(ctx, 512, 512, t);
  if (variant === 1) buoy(ctx, 498, 452, t);
}
