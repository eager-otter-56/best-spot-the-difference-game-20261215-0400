// Isometric miniature-diorama toolkit: true 2:1 projection, three-shaded
// boxes, prism roofs, cones, domes and floating cutaway islands.
// Grid space: x runs down-right, y runs down-left, z is up. One grid unit is
// 54 x 27 px on the ground; one height unit is 27 px.
import { disc, ellipse, label, line, poly, seededRng } from './paint-kit.js';

export const TILE_W = 54;
export const TILE_H = 27;
export const ORIGIN_X = 300;
export const ORIGIN_Y = 158;
export const GRID = 9;

/** Project grid (gx, gy, z) to panel pixels. */
export function project(gx, gy, z = 0) {
  return {
    x: ORIGIN_X + (gx - gy) * (TILE_W / 2),
    y: ORIGIN_Y + (gx + gy) * (TILE_H / 2) - z * TILE_H,
  };
}

function pts(list) {
  return list.map(([gx, gy, z]) => {
    const p = project(gx, gy, z || 0);
    return [p.x, p.y];
  });
}

/** One diamond ground tile with its top corner at grid (gx, gy). */
export function diamondTile(ctx, gx, gy, fill, z = 0) {
  poly(ctx, pts([[gx, gy, z], [gx + 1, gy, z], [gx + 1, gy + 1, z], [gx, gy + 1, z]]), fill);
}

/** Soft contact shadow centred on a grid point. */
export function groundShadow(ctx, gx, gy, rx) {
  const p = project(gx, gy);
  ellipse(ctx, p.x, p.y + 3, rx, rx * 0.42, 'rgba(10,16,34,0.28)');
}

/**
 * A box from footprint (gx, gy) spanning w x d tiles, h height units tall,
 * sitting on base height z0. palette = { top, left, right }.
 */
export function box3(ctx, gx, gy, w, d, h, palette, z0 = 0) {
  const z1 = z0 + h;
  // front-left face (the gy + d edge)
  poly(ctx, pts([[gx, gy + d, z1], [gx + w, gy + d, z1], [gx + w, gy + d, z0], [gx, gy + d, z0]]), palette.left);
  // front-right face (the gx + w edge)
  poly(ctx, pts([[gx + w, gy, z1], [gx + w, gy + d, z1], [gx + w, gy + d, z0], [gx + w, gy, z0]]), palette.right);
  // top
  poly(ctx, pts([[gx, gy, z1], [gx + w, gy, z1], [gx + w, gy + d, z1], [gx, gy + d, z1]]), palette.top);
}

/** Gabled prism roof over a w x d footprint at height z0, ridge along x. */
export function prismRoof(ctx, gx, gy, w, d, z0, rise, palette) {
  const e = 0.16; // eave overhang
  const midY = gy + d / 2;
  const zTop = z0 + rise;
  // back slope (barely visible sliver behind the ridge)
  poly(ctx, pts([[gx - e, gy - e, z0], [gx + w + e, gy - e, z0], [gx + w + e, midY, zTop], [gx - e, midY, zTop]]), palette.back);
  // front slope
  poly(ctx, pts([[gx - e, gy + d + e, z0], [gx + w + e, gy + d + e, z0], [gx + w + e, midY, zTop], [gx - e, midY, zTop]]), palette.front);
  // gable ends
  poly(ctx, pts([[gx - e, gy - e, z0], [gx - e, gy + d + e, z0], [gx - e, midY, zTop]]), palette.gable);
  poly(ctx, pts([[gx + w + e, gy - e, z0], [gx + w + e, gy + d + e, z0], [gx + w + e, midY, zTop]]), palette.gable);
  const a = project(gx - e, midY, zTop);
  const b = project(gx + w + e, midY, zTop);
  line(ctx, a.x, a.y, b.x, b.y, palette.ridge || palette.front, 3);
}

/** Vertical cylinder standing on grid (gx, gy): lighthouse, tower, silo. */
export function cylinder(ctx, gx, gy, radius, h, palette, z0 = 0) {
  const base = project(gx, gy, z0);
  const top = project(gx, gy, z0 + h);
  const ry = radius * 0.46;
  // body: two half-tones for a round read
  ctx.fillStyle = palette.left;
  ctx.beginPath();
  ctx.moveTo(base.x - radius, base.y);
  ctx.lineTo(top.x - radius, top.y);
  ctx.lineTo(top.x, top.y);
  ctx.lineTo(base.x, base.y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = palette.right;
  ctx.beginPath();
  ctx.moveTo(base.x, base.y);
  ctx.lineTo(top.x, top.y);
  ctx.lineTo(top.x + radius, top.y);
  ctx.lineTo(base.x + radius, base.y);
  ctx.closePath();
  ctx.fill();
  ellipse(ctx, base.x, base.y, radius, ry, palette.right);
  ellipse(ctx, top.x, top.y, radius, ry, palette.top);
}

/** Striped band wrapped on a cylinder at height z (lighthouse stripes). */
export function cylinderBand(ctx, gx, gy, radius, z, thickness, fill) {
  const a = project(gx, gy, z);
  const b = project(gx, gy, z + thickness);
  const ry = radius * 0.46;
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(a.x - radius, a.y);
  ctx.lineTo(b.x - radius, b.y);
  ctx.ellipse(b.x, b.y, radius, ry, 0, Math.PI, 0, true);
  ctx.lineTo(a.x + radius, a.y);
  ctx.ellipse(a.x, a.y, radius, ry, 0, 0, Math.PI, false);
  ctx.closePath();
  ctx.fill();
}

/** Hemisphere dome on a grid point (observatory, adobe, greenhouse). */
export function dome(ctx, gx, gy, radius, fill, z0 = 0, highlight = 'rgba(255,255,255,0.35)') {
  const c = project(gx, gy, z0);
  ellipse(ctx, c.x, c.y, radius, radius * 0.46, fill);
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(c.x, c.y, radius, radius * 0.92, 0, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ellipse(ctx, c.x - radius * 0.34, c.y - radius * 0.52, radius * 0.3, radius * 0.2, highlight, -0.5);
}

/** Cone (pine silhouette, volcano, tent) on a grid point. */
export function cone(ctx, gx, gy, radius, h, palette, z0 = 0) {
  const base = project(gx, gy, z0);
  const apex = project(gx, gy, z0 + h);
  poly(ctx, [[base.x - radius, base.y], [apex.x, apex.y], [base.x, base.y]], palette.left);
  poly(ctx, [[base.x, base.y], [apex.x, apex.y], [base.x + radius, base.y]], palette.right);
  ellipse(ctx, base.x, base.y, radius, radius * 0.4, palette.right);
}

/** Layered pine: trunk plus three shrinking cones. Snow caps optional. */
export function isoPine(ctx, gx, gy, scale = 1, greens = ['#1d6b4a', '#27855c'], snow = null) {
  groundShadow(ctx, gx, gy, 20 * scale);
  const base = project(gx, gy);
  ctx.fillStyle = '#5d3d24';
  ctx.fillRect(base.x - 3 * scale, base.y - 12 * scale, 6 * scale, 13 * scale);
  const tiers = [[26, 0.95], [20, 1.45], [13, 1.9]];
  tiers.forEach(([r, z], i) => {
    cone(ctx, gx, gy, r * scale, 0.85 * scale, { left: greens[0], right: greens[1] }, z * scale - 0.45 * scale);
    if (snow && i === 2) {
      const tip = project(gx, gy, (z + 0.4) * scale);
      poly(ctx, [[tip.x - 7 * scale, tip.y + 8 * scale], [tip.x, tip.y - 4 * scale], [tip.x + 7 * scale, tip.y + 8 * scale]], snow);
    }
  });
}

/** Round-canopy tree: trunk plus clustered spheres. */
export function isoRoundTree(ctx, gx, gy, scale = 1, greens = ['#2e8b57', '#3fae6a', '#57c47e']) {
  groundShadow(ctx, gx, gy, 22 * scale);
  const base = project(gx, gy);
  ctx.strokeStyle = '#5d3d24';
  ctx.lineWidth = 6 * scale;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(base.x, base.y);
  ctx.lineTo(base.x, base.y - 34 * scale);
  ctx.stroke();
  const cy = base.y - 52 * scale;
  disc(ctx, base.x - 17 * scale, cy + 8 * scale, 19 * scale, greens[0]);
  disc(ctx, base.x + 17 * scale, cy + 8 * scale, 19 * scale, greens[0]);
  disc(ctx, base.x, cy - 8 * scale, 24 * scale, greens[1]);
  disc(ctx, base.x - 9 * scale, cy - 16 * scale, 13 * scale, greens[2]);
}

/** Palm: curved trunk with frond arcs. */
export function isoPalm(ctx, gx, gy, scale = 1, lean = 1) {
  groundShadow(ctx, gx, gy, 18 * scale);
  const base = project(gx, gy);
  const topX = base.x + 14 * scale * lean;
  const topY = base.y - 72 * scale;
  ctx.strokeStyle = '#8a6238';
  ctx.lineWidth = 7 * scale;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(base.x, base.y);
  ctx.quadraticCurveTo(base.x + 2 * scale, base.y - 40 * scale, topX, topY);
  ctx.stroke();
  ctx.strokeStyle = '#2e9e5b';
  ctx.lineWidth = 5 * scale;
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + 0.4;
    const ex = topX + Math.cos(a) * 34 * scale;
    const ey = topY + Math.sin(a) * 12 * scale + 14 * scale;
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.quadraticCurveTo(topX + Math.cos(a) * 24 * scale, topY - 14 * scale, ex, ey);
    ctx.stroke();
  }
  disc(ctx, topX - 5 * scale, topY + 6 * scale, 5 * scale, '#6b4226');
  disc(ctx, topX + 6 * scale, topY + 7 * scale, 5 * scale, '#6b4226');
}

/** Tiny standing figure with a coloured coat and hat. */
export function tinyFigure(ctx, gx, gy, coat, hat = '#f3e9d2', scale = 1) {
  const p = project(gx, gy);
  ellipse(ctx, p.x, p.y + 2, 9 * scale, 4 * scale, 'rgba(10,16,34,0.3)');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.roundRect(p.x - 6 * scale, p.y - 24 * scale, 12 * scale, 20 * scale, 5 * scale);
  ctx.fill();
  disc(ctx, p.x, p.y - 30 * scale, 6.5 * scale, '#f2c29b');
  ellipse(ctx, p.x, p.y - 35 * scale, 9 * scale, 3.4 * scale, hat);
  disc(ctx, p.x, p.y - 38 * scale, 5.5 * scale, hat);
}

/** Lamp post with a warm glowing head. */
export function lampPost(ctx, gx, gy, lit = true, scale = 1) {
  const p = project(gx, gy);
  if (lit) {
    const g = ctx.createRadialGradient(p.x, p.y - 46 * scale, 2, p.x, p.y - 46 * scale, 30 * scale);
    g.addColorStop(0, 'rgba(255,205,90,0.55)');
    g.addColorStop(1, 'rgba(255,205,90,0)');
    disc(ctx, p.x, p.y - 46 * scale, 30 * scale, g);
  }
  line(ctx, p.x, p.y, p.x, p.y - 42 * scale, '#2b3448', 4 * scale);
  disc(ctx, p.x, p.y - 47 * scale, 7 * scale, lit ? '#ffd76a' : '#5a6a82');
  poly(ctx, [[p.x - 9 * scale, p.y - 52 * scale], [p.x, p.y - 62 * scale], [p.x + 9 * scale, p.y - 52 * scale]], '#2b3448');
}

/** Wooden crate with cross brace, footprint 0.55 tile. */
export function crate(ctx, gx, gy, tint = '#b07a3f', z0 = 0) {
  box3(ctx, gx, gy, 0.55, 0.55, 0.55, { top: tint, left: shade(tint, -28), right: shade(tint, -48) }, z0);
  const a = project(gx, gy + 0.55, z0 + 0.55);
  const b = project(gx + 0.55, gy + 0.55, z0);
  line(ctx, a.x, a.y, b.x, b.y, shade(tint, -70), 3);
}

/** Barrel with two hoops. */
export function barrel(ctx, gx, gy, tint = '#8a5a30') {
  cylinder(ctx, gx, gy, 13, 0.62, { top: shade(tint, 24), left: tint, right: shade(tint, -30) });
  cylinderBand(ctx, gx, gy, 13.5, 0.14, 0.07, '#3a3f4a');
  cylinderBand(ctx, gx, gy, 13.5, 0.44, 0.07, '#3a3f4a');
}

/** Flag on a pole; dir = +1 flies right, -1 flies left. */
export function flagPole(ctx, gx, gy, h, color, dir = 1, z0 = 0) {
  const base = project(gx, gy, z0);
  const top = project(gx, gy, z0 + h);
  line(ctx, base.x, base.y, top.x, top.y, '#e8e2d0', 3.5);
  disc(ctx, top.x, top.y - 3, 4, '#c9a227');
  poly(ctx, [
    [top.x, top.y + 2],
    [top.x + 34 * dir, top.y + 9],
    [top.x, top.y + 19],
  ], color);
}

/** Small museum-style sign plaque on two posts, with one line of text. */
export function signPlaque(ctx, gx, gy, text, board = '#f3e9d2', ink = '#26324d', w = 92) {
  const p = project(gx, gy);
  groundShadow(ctx, gx, gy, w * 0.32);
  ctx.strokeStyle = '#4a3620';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(p.x - w * 0.32, p.y);
  ctx.lineTo(p.x - w * 0.32, p.y - 34);
  ctx.moveTo(p.x + w * 0.32, p.y);
  ctx.lineTo(p.x + w * 0.32, p.y - 34);
  ctx.stroke();
  ctx.fillStyle = board;
  ctx.beginPath();
  ctx.roundRect(p.x - w / 2, p.y - 72, w, 42, 6);
  ctx.fill();
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(p.x - w / 2, p.y - 72, w, 42, 6);
  ctx.stroke();
  label(ctx, text, p.x, p.y - 50, text.length > 7 ? 19 : 23, ink, 'center', 900);
}

/** Scatter deterministic pebbles/flowers/tufts over the island top. */
export function scatterGround(ctx, seed, count, colors, avoid = []) {
  const rng = seededRng(seed);
  for (let i = 0; i < count; i++) {
    const gx = 0.4 + rng() * (GRID - 0.8);
    const gy = 0.4 + rng() * (GRID - 0.8);
    if (avoid.some(([ax, ay, ar]) => Math.hypot(gx - ax, gy - ay) < ar)) continue;
    const p = project(gx, gy);
    const c = colors[Math.floor(rng() * colors.length)];
    if (rng() < 0.45) {
      disc(ctx, p.x, p.y - 3, 3.4, c);
      disc(ctx, p.x, p.y - 3, 1.5, '#fff6d8');
    } else {
      ellipse(ctx, p.x, p.y, 6 + rng() * 6, 3 + rng() * 2.5, c);
    }
  }
}

/**
 * The floating island itself: checker-diamond top, two cutaway side faces
 * with strata bands, tapering to a rocky point. pathTiles = Set of "x,y".
 */
export function island(ctx, opts) {
  const {
    topA, topB, path = null, pathColor = '#d9c49a',
    sideLeft, sideRight, strata = [], depth = 118,
  } = opts;
  const cornerL = project(0, GRID);
  const cornerB = project(GRID, GRID);
  const cornerR = project(GRID, 0);
  const tip = { x: cornerB.x, y: cornerB.y + depth };
  const dropL = { x: cornerL.x, y: cornerL.y + depth * 0.52 };
  const dropR = { x: cornerR.x, y: cornerR.y + depth * 0.52 };
  // side faces
  poly(ctx, [[cornerL.x, cornerL.y], [cornerB.x, cornerB.y], [tip.x, tip.y], [dropL.x, dropL.y]], sideLeft);
  poly(ctx, [[cornerB.x, cornerB.y], [cornerR.x, cornerR.y], [dropR.x, dropR.y], [tip.x, tip.y]], sideRight);
  // strata bands following the taper
  strata.forEach((color, i) => {
    const f0 = 0.16 + i * 0.2;
    const f1 = f0 + 0.09;
    const mix = (a, b, f) => [a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f];
    poly(ctx, [mix(cornerL, dropL, f0), mix(cornerB, tip, f0), mix(cornerB, tip, f1), mix(cornerL, dropL, f1)], color);
    poly(ctx, [mix(cornerB, tip, f0), mix(cornerR, dropR, f0), mix(cornerR, dropR, f1), mix(cornerB, tip, f1)], color);
  });
  // top tiles
  for (let gy = 0; gy < GRID; gy++) {
    for (let gx = 0; gx < GRID; gx++) {
      const isPath = path && path.has(`${gx},${gy}`);
      diamondTile(ctx, gx, gy, isPath ? pathColor : ((gx + gy) % 2 === 0 ? topA : topB));
    }
  }
  // rim light on the two front edges
  line(ctx, cornerL.x, cornerL.y, cornerB.x, cornerB.y, 'rgba(255,240,200,0.5)', 3);
  line(ctx, cornerB.x, cornerB.y, cornerR.x, cornerR.y, 'rgba(255,240,200,0.35)', 3);
}

/** Collect draw calls with a depth key, then paint back-to-front. */
export function layered(items) {
  items.sort((a, b) => a[0] - b[0]);
  for (const [, fn] of items) fn();
}

/** Shade a #rrggbb colour by delta (-255..255). */
export function shade(hex, delta) {
  const n = parseInt(hex.slice(1), 16);
  const clamp = (v) => Math.max(0, Math.min(255, v));
  const r = clamp((n >> 16) + delta);
  const g = clamp(((n >> 8) & 0xff) + delta);
  const b = clamp((n & 0xff) + delta);
  return `rgb(${r},${g},${b})`;
}
