// Exhibit V — Floating Sky Garden: a windmill, glasshouse dome, clock tower,
// fountain and a waterfall spilling off the island's edge into cloud.
import {
  box3, crate, cylinder, dome, flagPole, island, isoPalm, isoRoundTree,
  lampPost, layered, prismRoof, project, scatterGround, shade, signPlaque,
  tinyFigure,
} from './iso-projection.js';
import { cloud, disc, ellipse, line, poly, seededRng, verticalGradient } from './paint-kit.js';

function skyBackdrop(ctx, variant, t) {
  const sky = verticalGradient(ctx, 0, 600, [
    [0, '#1d3a6e'], [0.45, '#4a7ab8'], [0.75, '#9fc8e8'], [1, '#d8ecf8'],
  ]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 600, 600);
  const rng = seededRng(61);
  for (let i = 0; i < 40; i++) {
    disc(ctx, rng() * 600, rng() * 170, 1.4, `rgba(255,255,255,${0.3 + rng() * 0.5})`);
  }
  // rainbow arcs top-right; one band fades in the echo
  const bands = ['#e4572e', '#f2994a', '#f2b134', '#57c47e', '#4a7ab8'];
  bands.forEach((color, i) => {
    if (variant === 1 && i === 2) return;
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.75;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(478, 238, 118 - i * 10, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
    ctx.globalAlpha = 1;
  });
  // drifting cloud banks below and beside the island
  cloud(ctx, 84, 512, 1.5, 'rgba(255,255,255,0.92)');
  cloud(ctx, 210, 556, 1.8, 'rgba(255,255,255,0.95)');
  cloud(ctx, 420, 562, 2.0, 'rgba(255,255,255,0.95)');
  cloud(ctx, 540, 506, 1.4, 'rgba(255,255,255,0.9)');
  cloud(ctx, 66, 300, 0.9, 'rgba(255,255,255,0.55)');
  cloud(ctx, 548, 316, 1.0, 'rgba(255,255,255,0.55)');
  cloud(ctx, 300 + Math.sin(t * 0.3) * 8, 584, 1.6, 'rgba(255,255,255,0.9)');
  // tiny satellite islets
  const islet = (x, y, s) => {
    poly(ctx, [[x - 34 * s, y], [x + 34 * s, y], [x, y + 30 * s]], '#6e5a44');
    ellipse(ctx, x, y, 34 * s, 12 * s, '#57c47e');
    disc(ctx, x - 8 * s, y - 14 * s, 11 * s, '#3fae6a');
    disc(ctx, x + 10 * s, y - 10 * s, 8 * s, '#2e8b57');
  };
  islet(72, 408, 0.9);
  islet(536, 420, 0.75);
}

function balloon(ctx, x, y, scale, tint, t) {
  const bob = Math.sin(t * 1.1 + x) * 4;
  const cy = y + bob;
  ellipse(ctx, x, cy, 30 * scale, 36 * scale, tint);
  ellipse(ctx, x, cy, 15 * scale, 36 * scale, shade(tint, 34));
  ellipse(ctx, x - 11 * scale, cy - 14 * scale, 8 * scale, 13 * scale, 'rgba(255,255,255,0.5)', -0.4);
  poly(ctx, [[x - 10 * scale, cy + 32 * scale], [x + 10 * scale, cy + 32 * scale], [x + 6 * scale, cy + 44 * scale], [x - 6 * scale, cy + 44 * scale]], shade(tint, -36));
  line(ctx, x - 8 * scale, cy + 42 * scale, x - 9 * scale, cy + 56 * scale, '#6e4a26', 2.5);
  line(ctx, x + 8 * scale, cy + 42 * scale, x + 9 * scale, cy + 56 * scale, '#6e4a26', 2.5);
  ctx.fillStyle = '#96683f';
  ctx.fillRect(x - 11 * scale, cy + 56 * scale, 22 * scale, 15 * scale);
  disc(ctx, x, cy + 52 * scale, 5 * scale, '#f2c29b');
}

function windmill(ctx, variant, t) {
  const gx = 2.2;
  const gy = 2.2;
  cylinder(ctx, gx, gy, 34, 2.5, { top: '#e8dcc0', left: '#f3e9d2', right: '#d5c49c' });
  cylinder(ctx, gx, gy, 38, 0.24, { top: '#8c5a2e', left: '#75502e', right: '#5d3d24' }, 2.5);
  const cap = project(gx, gy, 2.74);
  poly(ctx, [[cap.x - 36, cap.y + 4], [cap.x, cap.y - 34], [cap.x + 36, cap.y + 4]], '#c1502e');
  const door = project(gx + 0.7, gy + 0.85, 0);
  ctx.fillStyle = '#4a2c1a';
  ctx.beginPath();
  ctx.roundRect(door.x - 10, door.y - 36, 20, 36, 9);
  ctx.fill();
  const win = project(gx + 0.62, gy + 0.62, 1.7);
  disc(ctx, win.x, win.y, 8, '#ffd76a');
  // sails: four blades in the original, three in the echo
  const hub = { x: cap.x + 6, y: cap.y + 26 };
  const blades = variant === 0 ? 4 : 3;
  const spin = 0.6 + Math.sin(t * 0.8) * 0.05;
  for (let i = 0; i < blades; i++) {
    const a = spin + (i / blades) * Math.PI * 2;
    const ex = hub.x + Math.cos(a) * 74;
    const ey = hub.y + Math.sin(a) * 74;
    line(ctx, hub.x, hub.y, ex, ey, '#6e4a26', 6);
    const px = Math.cos(a + Math.PI / 2) * 17;
    const py = Math.sin(a + Math.PI / 2) * 17;
    poly(ctx, [
      [hub.x + Math.cos(a) * 26, hub.y + Math.sin(a) * 26],
      [ex, ey],
      [ex + px, ey + py],
      [hub.x + Math.cos(a) * 26 + px, hub.y + Math.sin(a) * 26 + py],
    ], 'rgba(247,239,219,0.94)');
    line(ctx, ex, ey, ex + px, ey + py, '#c9a86a', 3);
  }
  disc(ctx, hub.x, hub.y, 10, '#8c5a2e');
  disc(ctx, hub.x, hub.y, 5, '#c9a227');
}

function greenhouse(ctx, variant) {
  const gx = 6.4;
  const gy = 2.6;
  cylinder(ctx, gx, gy, 56, 0.5, { top: '#cfe8d8', left: '#e4f2e8', right: '#b5d8c2' });
  // flower beds inside, seen through the glass (recoloured in the echo)
  const c = project(gx, gy, 0.5);
  const bloom = variant === 0 ? '#e63b5f' : '#7b4b94';
  const rng = seededRng(19);
  for (let i = 0; i < 26; i++) {
    const a = rng() * Math.PI * 2;
    const rr = rng() * 40;
    const fx = c.x + Math.cos(a) * rr;
    const fy = c.y + Math.sin(a) * rr * 0.42 - 12 - rng() * 22;
    disc(ctx, fx, fy, 6.5, i % 3 === 0 ? '#f2b134' : bloom);
    disc(ctx, fx, fy, 2.4, '#fff6d8');
  }
  ellipse(ctx, c.x, c.y - 26, 30, 24, '#3fae6a');
  ellipse(ctx, c.x - 16, c.y - 36, 18, 15, '#57c47e');
  // glass dome with ribs
  dome(ctx, gx, gy, 56, 'rgba(170,225,245,0.38)', 0.5, 'rgba(255,255,255,0.65)');
  ctx.strokeStyle = 'rgba(240,250,255,0.85)';
  ctx.lineWidth = 3;
  for (const f of [-0.66, -0.33, 0, 0.33, 0.66]) {
    ctx.beginPath();
    ctx.ellipse(c.x + f * 56, c.y, 56 * Math.sqrt(1 - f * f), 52, 0, Math.PI, 0);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.ellipse(c.x, c.y - 26, 47, 20, 0, Math.PI, 0);
  ctx.stroke();
  disc(ctx, c.x, c.y - 56, 6, '#c9a227');
}

function clockTower(ctx, variant) {
  const gx = 7;
  const gy = 1.4;
  box3(ctx, gx - 0.45, gy - 0.45, 0.9, 0.9, 2.5, { top: '#e8dcc0', left: '#f3e9d2', right: '#d5c49c' });
  prismRoof(ctx, gx - 0.45, gy - 0.45, 0.9, 0.9, 2.5, 0.7, {
    front: '#2a6e8f', back: '#1f5670', gable: '#e8dcc0', ridge: '#17445a',
  });
  const face = project(gx + 0.45, gy + 0.45, 2.05);
  disc(ctx, face.x, face.y, 24, '#26324d');
  disc(ctx, face.x, face.y, 20, '#f7efdb');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    disc(ctx, face.x + Math.sin(a) * 15.5, face.y - Math.cos(a) * 15.5, 1.8, '#26324d');
  }
  const hour = variant === 0 ? 10 : 4;
  const ha = ((hour % 12) / 12) * Math.PI * 2;
  line(ctx, face.x, face.y, face.x + Math.sin(ha) * 11, face.y - Math.cos(ha) * 11, '#26324d', 4.5);
  line(ctx, face.x, face.y, face.x, face.y - 16, '#c1272d', 3);
  disc(ctx, face.x, face.y, 3.5, '#26324d');
  const door = project(gx + 0.45, gy + 0.45, 0);
  ctx.fillStyle = '#4a2c1a';
  ctx.beginPath();
  ctx.roundRect(door.x - 9, door.y - 34, 18, 34, 8);
  ctx.fill();
}

function fountain(ctx, variant, t) {
  const gx = 4.5;
  const gy = 4.5;
  cylinder(ctx, gx, gy, 42, 0.42, { top: '#b9c2d0', left: '#d5dde8', right: '#98a2b4' });
  const basin = project(gx, gy, 0.42);
  ellipse(ctx, basin.x, basin.y, 37, 17, '#3d9ec4');
  ellipse(ctx, basin.x - 10, basin.y - 3, 20, 8, 'rgba(255,255,255,0.55)');
  cylinder(ctx, gx, gy, 9, 0.95, { top: '#d5dde8', left: '#e8eef5', right: '#b9c2d0' }, 0.42);
  const top = project(gx, gy, 1.45);
  ellipse(ctx, top.x, top.y, 17, 8, '#b9c2d0');
  ellipse(ctx, top.x, top.y - 2, 14, 6, '#3d9ec4');
  // central jet always; side jets only in the original
  ctx.strokeStyle = 'rgba(190,235,250,0.95)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  const arc = (x0, y0, cx, cy, x1, y1) => {
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cx, cy, x1, y1);
    ctx.stroke();
  };
  arc(top.x, top.y - 4, top.x - 8, top.y - 44, top.x - 24, basin.y - 2);
  arc(top.x, top.y - 4, top.x + 8, top.y - 44, top.x + 24, basin.y - 2);
  if (variant === 0) {
    arc(top.x - 12, top.y + 2, top.x - 40, top.y - 16, basin.x - 34, basin.y + 2);
    arc(top.x + 12, top.y + 2, top.x + 40, top.y - 16, basin.x + 34, basin.y + 2);
  }
  const splash = Math.sin(t * 6) * 2;
  ellipse(ctx, basin.x - 24, basin.y - 1 + splash, 9, 3.5, 'rgba(255,255,255,0.8)');
  ellipse(ctx, basin.x + 24, basin.y - 1 - splash, 9, 3.5, 'rgba(255,255,255,0.8)');
}

function waterfall(ctx, variant, t) {
  // stream from the island's right rim down into cloud — dry in the echo
  const lip = project(9, 5.4);
  const pond = project(8.2, 5.2);
  ellipse(ctx, pond.x, pond.y, 34, 16, '#3d9ec4');
  ellipse(ctx, pond.x - 8, pond.y - 3, 18, 8, 'rgba(255,255,255,0.55)');
  if (variant === 1) {
    // dry rock channel
    poly(ctx, [[lip.x - 16, lip.y - 4], [lip.x + 14, lip.y + 8], [lip.x + 2, lip.y + 130], [lip.x - 22, lip.y + 96]], '#8a7a5f');
    return;
  }
  const wob = Math.sin(t * 3) * 3;
  const grad = ctx.createLinearGradient(lip.x, lip.y, lip.x, lip.y + 180);
  grad.addColorStop(0, 'rgba(190,235,250,0.95)');
  grad.addColorStop(1, 'rgba(190,235,250,0.15)');
  poly(ctx, [
    [lip.x - 17, lip.y - 2], [lip.x + 15, lip.y + 9],
    [lip.x + 4 + wob, lip.y + 178], [lip.x - 24 + wob, lip.y + 140],
  ], grad);
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 3;
  for (const off of [-9, 0, 8]) {
    ctx.beginPath();
    ctx.moveTo(lip.x + off, lip.y + 6);
    ctx.quadraticCurveTo(lip.x + off - 4 + wob, lip.y + 80, lip.x + off - 8 + wob, lip.y + 150);
    ctx.stroke();
  }
  cloud(ctx, lip.x - 6, lip.y + 168, 0.85, 'rgba(255,255,255,0.9)');
}

function butterfly(ctx, x, y, tint, t) {
  const flap = 0.55 + Math.abs(Math.sin(t * 9 + x)) * 0.45;
  ellipse(ctx, x - 11 * flap, y - 4, 11 * flap, 8, tint, -0.5);
  ellipse(ctx, x + 11 * flap, y - 4, 11 * flap, 8, tint, 0.5);
  ellipse(ctx, x - 8 * flap, y + 6, 8 * flap, 6, shade(tint, -30), 0.5);
  ellipse(ctx, x + 8 * flap, y + 6, 8 * flap, 6, shade(tint, -30), -0.5);
  ellipse(ctx, x, y, 3, 9, '#26324d');
}

export function paintSkyGarden(ctx, variant, t) {
  skyBackdrop(ctx, variant, t);
  const path = new Set(['3,3', '3,4', '4,4', '4,5', '5,5', '5,6', '5,7', '4,6', '6,4', '6,5', '7,5']);
  island(ctx, {
    topA: '#57b96e', topB: '#4aa862', path, pathColor: '#e3d3a8',
    sideLeft: '#7a5c3e', sideRight: '#5f472e',
    strata: ['rgba(255,230,180,0.28)', 'rgba(60,40,20,0.3)', 'rgba(255,230,180,0.16)'],
    depth: 124,
  });
  scatterGround(ctx, 83, 52, ['#e63b5f', '#f2b134', '#ffffff', '#7b4b94'], [[4.5, 4.5, 1.3], [6.4, 2.6, 1.6], [2.2, 2.2, 1.3]]);
  const items = [];
  const add = (gx, gy, fn) => items.push([gx + gy, fn]);
  add(2.2, 2.2, () => windmill(ctx, variant, t));
  add(6.4, 2.6, () => greenhouse(ctx, variant));
  add(7, 1.4, () => clockTower(ctx, variant));
  add(4.5, 4.5, () => fountain(ctx, variant, t));
  // trees; the round one by the falls vanishes in the echo
  add(0.9, 4.6, () => isoRoundTree(ctx, 0.9, 4.6, 0.95));
  add(4.9, 0.9, () => isoRoundTree(ctx, 4.9, 0.9, 0.85, ['#2e8b57', '#57c47e', '#8fd86a']));
  if (variant === 0) add(7.8, 5, () => isoRoundTree(ctx, 7.8, 5, 1.0));
  add(1.2, 7.6, () => isoPalm(ctx, 1.2, 7.6, 0.85, 1));
  add(8.5, 3.4, () => isoRoundTree(ctx, 8.5, 3.4, 0.8));
  add(3.4, 8.4, () => isoRoundTree(ctx, 3.4, 8.4, 0.75, ['#2e8b57', '#3fae6a', '#f2b134']));
  add(2.6, 6.6, () => flagPole(ctx, 2.6, 6.6, 2, '#e63b5f', variant === 0 ? 1 : -1));
  add(5.6, 8.2, () => signPlaque(ctx, 5.6, 8.2, variant === 0 ? 'GARDEN 7' : 'GARDEN 3'));
  // bridge lanterns; the right one goes dark in the echo
  add(6.1, 7.1, () => lampPost(ctx, 6.1, 7.1, true, 0.95));
  add(6.8, 7.6, () => lampPost(ctx, 6.8, 7.6, variant === 0, 0.95));
  add(3.9, 5.9, () => tinyFigure(ctx, 3.9, 5.9, '#e63b5f', '#f3e9d2'));
  add(5.3, 3.9, () => tinyFigure(ctx, 5.3, 3.9, '#2a6e8f', '#f2b134'));
  add(8.3, 7.4, () => crate(ctx, 8.3, 7.4, '#b07a3f'));
  add(0.7, 2.8, () => crate(ctx, 0.7, 2.8, '#96683f'));
  layered(items);
  waterfall(ctx, variant, t);
  // balloons: one always, a second drifts in during the echo
  balloon(ctx, 500, 268, 0.8, '#e63b5f', t);
  if (variant === 1) balloon(ctx, 112, 118, 0.95, '#2a9db8', t);
  // butterflies; an extra one appears in the echo
  const bf = project(3.4, 5.6, 1.5);
  butterfly(ctx, bf.x, bf.y, '#f2994a', t);
  if (variant === 1) {
    const bf2 = project(1.8, 4, 1.4);
    butterfly(ctx, bf2.x, bf2.y, '#7b4b94', t + 2);
  }
}
