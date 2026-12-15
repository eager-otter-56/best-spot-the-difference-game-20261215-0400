// Exhibit III — Desert Oasis Town: adobe domes, palm shade, a market stall,
// a well, clay jars and a camel resting by the pool.
import {
  barrel, box3, crate, cylinder, dome, flagPole, island, isoPalm, lampPost,
  layered, project, scatterGround, shade, signPlaque, tinyFigure,
} from './iso-projection.js';
import { disc, ellipse, line, poly, seededRng, verticalGradient } from './paint-kit.js';

function desertSky(ctx) {
  const sky = verticalGradient(ctx, 0, 600, [
    [0, '#2c3e70'], [0.45, '#c96f4a'], [0.72, '#f2b134'], [1, '#8a5a30'],
  ]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 600, 600);
  // low sun + halo
  const halo = ctx.createRadialGradient(96, 128, 6, 96, 128, 110);
  halo.addColorStop(0, 'rgba(255,214,120,0.75)');
  halo.addColorStop(1, 'rgba(255,214,120,0)');
  disc(ctx, 96, 128, 110, halo);
  disc(ctx, 96, 128, 40, '#ffd76a');
  disc(ctx, 96, 128, 33, '#ffe9a8');
  // dune ridges
  poly(ctx, [[0, 392], [130, 330], [280, 386], [400, 348], [600, 402], [600, 600], [0, 600]], 'rgba(160,96,48,0.55)');
  poly(ctx, [[0, 448], [180, 396], [360, 446], [600, 420], [600, 600], [0, 600]], 'rgba(122,72,36,0.6)');
  const rng = seededRng(55);
  for (let i = 0; i < 26; i++) {
    disc(ctx, rng() * 600, rng() * 150, 1.5, `rgba(255,246,216,${0.3 + rng() * 0.5})`);
  }
}

function adobeHouse(ctx, gx, gy, w, d, h, tint, domeTint) {
  box3(ctx, gx, gy, w, d, h, { top: shade(tint, 18), left: tint, right: shade(tint, -34) });
  dome(ctx, gx + w / 2, gy + d / 2, w * 26, domeTint, h);
  // arched door + windows on the front face
  const door = project(gx + w / 2, gy + d, 0);
  ctx.fillStyle = '#4a2c1a';
  ctx.beginPath();
  ctx.moveTo(door.x - 11, door.y);
  ctx.lineTo(door.x - 11, door.y - 30);
  ctx.arc(door.x, door.y - 30, 11, Math.PI, 0);
  ctx.lineTo(door.x + 11, door.y);
  ctx.closePath();
  ctx.fill();
  for (const f of [0.18, 0.82]) {
    const a = project(gx + w * f, gy + d, h * 0.62);
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath();
    ctx.moveTo(a.x - 7, a.y + 9);
    ctx.lineTo(a.x - 7, a.y - 6);
    ctx.arc(a.x, a.y - 6, 7, Math.PI, 0);
    ctx.lineTo(a.x + 7, a.y + 9);
    ctx.closePath();
    ctx.fill();
  }
}

function marketStall(ctx, variant) {
  const gx = 6.3;
  const gy = 4.5;
  box3(ctx, gx, gy, 1.4, 1.1, 0.62, { top: '#a9743f', left: '#96683f', right: '#75502e' });
  // goods: fruit pyramids on the counter
  const counter = project(gx + 0.7, gy + 0.55, 0.62);
  const fruits = ['#e4572e', '#f2b134', '#c1272d', '#57c47e'];
  fruits.forEach((c, i) => {
    const fx = counter.x - 34 + i * 22;
    disc(ctx, fx, counter.y - 4, 8, c);
    disc(ctx, fx + 9, counter.y - 4, 8, shade(c, -20));
    disc(ctx, fx + 4, counter.y - 14, 8, shade(c, 16));
  });
  // posts + striped awning (recoloured in the echo)
  for (const [px, py] of [[gx, gy + 1.1], [gx + 1.4, gy + 1.1], [gx, gy], [gx + 1.4, gy]]) {
    const a = project(px, py, 0);
    const b = project(px, py, 1.55);
    line(ctx, a.x, a.y, b.x, b.y, '#6e4a26', 5);
  }
  const awnA = variant === 0 ? '#c1272d' : '#2a9d8f';
  const awnB = '#f3e9d2';
  const strips = 6;
  for (let i = 0; i < strips; i++) {
    const x0 = gx - 0.18 + (1.76 / strips) * i;
    const x1 = gx - 0.18 + (1.76 / strips) * (i + 1);
    const p = (x, y, z) => {
      const q = project(x, y, z);
      return [q.x, q.y];
    };
    poly(ctx, [p(x0, gy - 0.18, 1.78), p(x1, gy - 0.18, 1.78), p(x1, gy + 1.32, 1.42), p(x0, gy + 1.32, 1.42)],
      i % 2 === 0 ? awnA : awnB);
  }
  tinyFigure(ctx, gx + 0.7, gy + 1.55, '#7b4b94', '#f3e9d2');
}

function well(ctx, variant) {
  const gx = 4.2;
  const gy = 4.2;
  cylinder(ctx, gx, gy, 30, 0.55, { top: '#9aa3b2', left: '#b9c2d0', right: '#8d97a9' });
  const mouth = project(gx, gy, 0.55);
  ellipse(ctx, mouth.x, mouth.y, 24, 11, '#1d4e5e');
  ellipse(ctx, mouth.x - 6, mouth.y - 2, 12, 5, 'rgba(140,220,240,0.65)');
  for (const dx of [-30, 30]) {
    line(ctx, mouth.x + dx, mouth.y + 8, mouth.x + dx, mouth.y - 58, '#6e4a26', 6);
  }
  poly(ctx, [[mouth.x - 44, mouth.y - 56], [mouth.x, mouth.y - 84], [mouth.x + 44, mouth.y - 56]], '#c1502e');
  poly(ctx, [[mouth.x - 44, mouth.y - 56], [mouth.x, mouth.y - 84], [mouth.x, mouth.y - 56]], '#a03e22');
  // bucket hangs low in the original, hauled up in the echo
  const bucketY = variant === 0 ? mouth.y - 18 : mouth.y - 46;
  line(ctx, mouth.x, mouth.y - 62, mouth.x, bucketY - 8, '#e8e2d0', 2.5);
  poly(ctx, [[mouth.x - 11, bucketY - 8], [mouth.x + 11, bucketY - 8], [mouth.x + 8, bucketY + 10], [mouth.x - 8, bucketY + 10]], '#96683f');
  ellipse(ctx, mouth.x, bucketY - 8, 11, 4, '#3d8fa8');
}

function clayJar(ctx, gx, gy, tint, scale = 1) {
  const p = project(gx, gy);
  ellipse(ctx, p.x, p.y + 2, 14 * scale, 5 * scale, 'rgba(60,36,16,0.35)');
  ellipse(ctx, p.x, p.y - 16 * scale, 14 * scale, 17 * scale, tint);
  ellipse(ctx, p.x - 4 * scale, p.y - 22 * scale, 6 * scale, 9 * scale, shade(tint, 30));
  ctx.fillStyle = shade(tint, -26);
  ctx.fillRect(p.x - 6 * scale, p.y - 38 * scale, 12 * scale, 8 * scale);
  ellipse(ctx, p.x, p.y - 38 * scale, 8 * scale, 3.4 * scale, shade(tint, 18));
}

function camel(ctx, variant) {
  const p = project(6.6, 7.4);
  ellipse(ctx, p.x, p.y + 4, 52, 13, 'rgba(60,36,16,0.35)');
  const hide = '#c98d4e';
  const dark = '#a9743f';
  // legs folded under a resting body
  ellipse(ctx, p.x, p.y - 22, 46, 24, hide);
  ellipse(ctx, p.x - 26, p.y - 6, 20, 9, dark);
  ellipse(ctx, p.x + 28, p.y - 6, 20, 9, dark);
  // hump + saddle blanket (recoloured in the echo)
  ellipse(ctx, p.x - 2, p.y - 44, 22, 17, hide);
  const blanket = variant === 0 ? '#c1272d' : '#2a6e8f';
  poly(ctx, [[p.x - 26, p.y - 40], [p.x + 22, p.y - 40], [p.x + 16, p.y - 14], [p.x - 20, p.y - 14]], blanket);
  poly(ctx, [[p.x - 26, p.y - 40], [p.x + 22, p.y - 40], [p.x + 20, p.y - 32], [p.x - 24, p.y - 32]], '#f2b134');
  // long neck + head
  ctx.strokeStyle = hide;
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(p.x + 34, p.y - 30);
  ctx.quadraticCurveTo(p.x + 52, p.y - 58, p.x + 48, p.y - 82);
  ctx.stroke();
  ellipse(ctx, p.x + 56, p.y - 86, 15, 9, hide, 0.35);
  disc(ctx, p.x + 52, p.y - 90, 2.6, '#26324d');
  poly(ctx, [[p.x + 42, p.y - 94], [p.x + 40, p.y - 106], [p.x + 50, p.y - 97]], dark);
  // tail
  ctx.strokeStyle = dark;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(p.x - 44, p.y - 30);
  ctx.quadraticCurveTo(p.x - 56, p.y - 16, p.x - 52, p.y - 2);
  ctx.stroke();
}

export function paintOasisTown(ctx, variant, t) {
  desertSky(ctx);
  void t;
  const path = new Set(['4,3', '4,4', '5,4', '5,5', '5,6', '4,6', '3,5', '6,5', '4,5']);
  island(ctx, {
    topA: '#e8c078', topB: '#deb26a', path, pathColor: '#c99a52',
    sideLeft: '#a9743f', sideRight: '#8a5a30',
    strata: ['rgba(255,230,180,0.3)', 'rgba(90,50,20,0.25)', 'rgba(255,230,180,0.18)'],
    depth: 116,
  });
  // oasis pool at the front-right rim (recoloured in the echo)
  const pool = project(8, 6.8);
  ellipse(ctx, pool.x, pool.y, 56, 27, variant === 0 ? '#2a9db8' : '#57c47e');
  ellipse(ctx, pool.x - 14, pool.y - 6, 32, 14, 'rgba(255,255,255,0.45)');
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(pool.x + 12, pool.y + 4, 20, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
  scatterGround(ctx, 31, 34, ['#c99a52', '#f3e9d2', '#57c47e'], [[4.2, 4.2, 1.2], [8, 6.8, 1.3]]);
  const items = [];
  const add = (gx, gy, fn) => items.push([gx + gy, fn]);
  // main domed house; a golden finial appears in the echo
  add(3, 2.2, () => {
    adobeHouse(ctx, 2.2, 1.4, 1.6, 1.6, 1.15, '#e8c9a0', '#f3e2c2');
    if (variant === 1) {
      const top = project(3, 2.2, 2.35);
      line(ctx, top.x, top.y, top.x, top.y - 26, '#c9a227', 4);
      disc(ctx, top.x, top.y - 34, 10, '#f2b134');
      disc(ctx, top.x - 3, top.y - 38, 3.5, '#ffe9a8');
    }
  });
  add(5.6, 1.2, () => adobeHouse(ctx, 5, 0.6, 1.2, 1.2, 0.95, '#dfba8a', '#e8c9a0'));
  add(1.6, 3.4, () => adobeHouse(ctx, 1, 2.8, 1.2, 1.2, 0.85, '#e2c193', '#f0dcba'));
  // watch tower with the flipping flag
  add(1.4, 3, () => {
    cylinder(ctx, 1.4, 3, 22, 2.2, { top: '#e8c9a0', left: '#dfba8a', right: '#c49a62' });
    cylinder(ctx, 1.4, 3, 27, 0.24, { top: '#c1502e', left: '#a03e22', right: '#8c3520' }, 2.2);
    flagPole(ctx, 1.4, 3, 1.5, '#2a9d8f', variant === 0 ? 1 : -1, 2.44);
  });
  add(7, 5.2, () => marketStall(ctx, variant));
  add(4.2, 4.2, () => well(ctx, variant));
  add(6.6, 7.4, () => camel(ctx, variant));
  // palms; the tall one vanishes in the echo
  add(8.3, 1.2, () => isoPalm(ctx, 8.3, 1.2, 0.95, -1));
  if (variant === 0) add(7.8, 2.4, () => isoPalm(ctx, 7.8, 2.4, 1.1, 1));
  add(0.9, 5.2, () => isoPalm(ctx, 0.9, 5.2, 0.9, 1));
  add(3.4, 7.6, () => isoPalm(ctx, 3.4, 7.6, 0.85, -1));
  add(8.5, 4.2, () => isoPalm(ctx, 8.5, 4.2, 0.8, -1));
  // clay jars; an extra one joins in the echo
  add(1.6, 5.6, () => clayJar(ctx, 1.6, 5.6, '#b45a32'));
  add(2.15, 5.95, () => clayJar(ctx, 2.15, 5.95, '#c96f4a', 0.8));
  if (variant === 1) add(1.15, 6.15, () => clayJar(ctx, 1.15, 6.15, '#2a7a8c', 0.95));
  add(5.4, 8, () => signPlaque(ctx, 5.4, 8, variant === 0 ? 'WATER 5' : 'WATER 9'));
  // townsfolk; one changes coat in the echo
  add(5.2, 2.4, () => tinyFigure(ctx, 5.2, 2.4, variant === 0 ? '#c1272d' : '#2a9d8f', '#f3e9d2'));
  add(3.6, 5.8, () => tinyFigure(ctx, 3.6, 5.8, '#2a6e8f'));
  add(6.1, 6.3, () => tinyFigure(ctx, 6.1, 6.3, '#e0a458', '#c1272d'));
  add(2.9, 4.4, () => lampPost(ctx, 2.9, 4.4, true, 0.9));
  add(7.9, 7.9, () => barrel(ctx, 7.9, 7.9, '#96683f'));
  add(0.8, 7.4, () => crate(ctx, 0.8, 7.4, '#b07a3f'));
  layered(items);
}
