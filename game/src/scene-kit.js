// Painterly scene brushes: layered light, material texture and atmospheric
// depth for the five exhibits. Everything is procedural Canvas 2D; coordinates
// are panel space (600 x 600). Deterministic seeds keep both panels identical
// except for the deliberate differences.
import { disc, ellipse, label, line, poly, seededRng } from './paint-kit.js';

export const INK = '#23202b';
export const CREAM = '#f7ecd2';
export const VERMILION = '#c73e2e';
export const INDIGO = '#274b73';
export const PINE = '#2e5d4b';
export const OCHRE = '#d99a35';

/** Lighten (amt > 0) or darken (amt < 0) a #rrggbb colour. */
export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const t = amt < 0 ? 0 : 255;
  const p = Math.abs(amt);
  const r = Math.round(((n >> 16) & 255) + (t - ((n >> 16) & 255)) * p);
  const g = Math.round(((n >> 8) & 255) + (t - ((n >> 8) & 255)) * p);
  const b = Math.round((n & 255) + (t - (n & 255)) * p);
  return `rgb(${r},${g},${b})`;
}

function rgba(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

/** Vertical gradient sky filling the panel down to y1. */
export function sky(ctx, stops, y1 = 600) {
  const g = ctx.createLinearGradient(0, 0, 0, y1);
  for (const [at, c] of stops) g.addColorStop(at, c);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 600, y1);
}

/** Soft radial glow (sun, moon, lamp spill). */
export function glow(ctx, x, y, r, color, alpha = 0.55) {
  const g = ctx.createRadialGradient(x, y, 2, x, y, r);
  g.addColorStop(0, rgba(color, alpha));
  g.addColorStop(0.55, rgba(color, alpha * 0.35));
  g.addColorStop(1, rgba(color, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

/** Sun or moon disc with a lit limb and halo. */
export function celestial(ctx, x, y, r, color) {
  glow(ctx, x, y, r * 3.4, color, 0.5);
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.2, x, y, r);
  g.addColorStop(0, shade(color, 0.45));
  g.addColorStop(0.75, color);
  g.addColorStop(1, shade(color, -0.14));
  disc(ctx, x, y, r, g);
}

/** Puffy cloud: shaded base, lit crown, soft clustered lobes. */
export function cloudPuff(ctx, x, y, s, lit, shadow) {
  const lobes = [[-46, 8, 34, 15], [-18, -4, 38, 20], [16, -8, 42, 22], [48, 6, 32, 14], [0, 10, 52, 15]];
  for (const [dx, dy, rx, ry] of lobes) ellipse(ctx, x + dx * s, y + (dy + 7) * s, rx * s, ry * s, shadow);
  for (const [dx, dy, rx, ry] of lobes) ellipse(ctx, x + dx * s, y + dy * s, rx * s, ry * s, lit);
  ellipse(ctx, x - 6 * s, y - 14 * s, 30 * s, 12 * s, shade(lit.startsWith('#') ? lit : '#ffffff', 0.12));
}

/** Hazy mountain silhouette with a lit slope and optional snow caps. */
export function mountains(ctx, points, baseY, color, haze, snowCaps = []) {
  const g = ctx.createLinearGradient(0, Math.min(...points.map((p) => p[1])), 0, baseY);
  g.addColorStop(0, shade(color, 0.16));
  g.addColorStop(1, shade(color, -0.18));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(points[0][0], baseY);
  for (const [x, y] of points) ctx.lineTo(x, y);
  ctx.lineTo(points[points.length - 1][0], baseY);
  ctx.closePath();
  ctx.fill();
  // sunlit faces on the right of each peak
  ctx.fillStyle = 'rgba(255,236,200,0.13)';
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i];
    const [nx, ny] = points[i + 1];
    if (ny > y) poly(ctx, [[x, y], [nx, ny], [x + (nx - x) * 0.35, baseY], [x, baseY]], 'rgba(255,236,200,0.10)');
  }
  for (const [x, y] of snowCaps) {
    poly(ctx, [[x - 36, y + 34], [x, y - 3], [x + 36, y + 34], [x + 15, y + 22], [x, y + 36], [x - 17, y + 20]],
      '#f8f3e4');
    poly(ctx, [[x, y - 3], [x + 36, y + 34], [x + 15, y + 22], [x, y + 36]], 'rgba(168,192,220,0.55)');
  }
  if (haze) {
    const hg = ctx.createLinearGradient(0, baseY - 130, 0, baseY);
    hg.addColorStop(0, rgba(haze, 0));
    hg.addColorStop(1, rgba(haze, 0.5));
    ctx.fillStyle = hg;
    ctx.fillRect(0, baseY - 130, 600, 130);
  }
}

/** Water: gradient body, horizontal sparkle, optional light path reflection. */
export function water(ctx, y0, y1, top, bottom, opts = {}) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, y0, 600, y1 - y0);
  const rng = seededRng(opts.seed || 7);
  ctx.lineCap = 'round';
  for (let i = 0; i < (opts.sparkles ?? 90); i++) {
    const y = y0 + 6 + rng() * (y1 - y0 - 12);
    const depth = (y - y0) / (y1 - y0);
    const w = 8 + rng() * (14 + depth * 46);
    const x = rng() * 600;
    ctx.strokeStyle = `rgba(220,238,255,${0.10 + rng() * 0.22})`;
    ctx.lineWidth = 1.6 + depth * 2;
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y);
    ctx.lineTo(x + w / 2, y);
    ctx.stroke();
  }
  if (opts.reflectX != null) {
    for (let i = 0; i < 16; i++) {
      const y = y0 + 10 + i * ((y1 - y0 - 18) / 16);
      const w = 14 + rng() * (30 + i * 4);
      ctx.strokeStyle = rgba(opts.reflectColor || '#f2c14e', 0.34 + rng() * 0.4);
      ctx.lineWidth = 2.6 + i * 0.14;
      ctx.beginPath();
      ctx.moveTo(opts.reflectX - w / 2 + (rng() - 0.5) * 34, y);
      ctx.lineTo(opts.reflectX + w / 2 + (rng() - 0.5) * 34, y);
      ctx.stroke();
    }
  }
}

/** Contact shadow ellipse under an object. */
export function groundShadow(ctx, x, y, rx, alpha = 0.28) {
  ellipse(ctx, x, y, rx, rx * 0.24, `rgba(18,16,28,${alpha})`);
}

/** Tiled hip roof with rows, ridge caps and a shaded underside. */
export function tiledRoof(ctx, cx, eaveY, halfW, rise, color, opts = {}) {
  const ridgeHalf = halfW * (opts.ridgeRatio ?? 0.42);
  const topY = eaveY - rise;
  const path = (c) => {
    c.moveTo(cx - halfW, eaveY);
    c.quadraticCurveTo(cx - halfW * 0.72, eaveY - rise * 0.62, cx - ridgeHalf, topY);
    c.lineTo(cx + ridgeHalf, topY);
    c.quadraticCurveTo(cx + halfW * 0.72, eaveY - rise * 0.62, cx + halfW, eaveY);
    c.quadraticCurveTo(cx, eaveY + rise * 0.16, cx - halfW, eaveY);
    c.closePath();
  };
  const g = ctx.createLinearGradient(cx - halfW, topY, cx + halfW, eaveY);
  g.addColorStop(0, shade(color, 0.20));
  g.addColorStop(0.5, color);
  g.addColorStop(1, shade(color, -0.30));
  ctx.fillStyle = g;
  ctx.beginPath();
  path(ctx);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  path(ctx);
  ctx.clip();
  // tile rows following the slope
  const rows = Math.max(3, Math.round(rise / 13));
  for (let i = 1; i <= rows; i++) {
    const f = i / (rows + 0.6);
    const y = topY + f * (eaveY - topY);
    const w = ridgeHalf + (halfW - ridgeHalf) * Math.pow(f, 0.8);
    ctx.strokeStyle = `rgba(20,16,24,${0.30 - f * 0.08})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(cx - w, y);
    ctx.quadraticCurveTo(cx, y + rise * 0.13 * f, cx + w, y);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,240,210,0.16)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(cx - w, y + 3);
    ctx.quadraticCurveTo(cx, y + 3 + rise * 0.13 * f, cx + w, y + 3);
    ctx.stroke();
  }
  // vertical tile channels
  const rng = seededRng(opts.seed || 3);
  ctx.strokeStyle = 'rgba(20,16,24,0.16)';
  ctx.lineWidth = 1.6;
  for (let x = cx - halfW + 8; x < cx + halfW; x += 15) {
    ctx.beginPath();
    ctx.moveTo(cx + (x - cx) * 0.45, topY + 2);
    ctx.quadraticCurveTo(x, eaveY - rise * 0.3, x + (rng() - 0.5) * 3, eaveY + 4);
    ctx.stroke();
  }
  if (opts.snow) {
    ctx.fillStyle = 'rgba(248,243,228,0.92)';
    ctx.beginPath();
    ctx.moveTo(cx - ridgeHalf - 14, topY + 12);
    ctx.quadraticCurveTo(cx, topY - 8, cx + ridgeHalf + 14, topY + 12);
    ctx.quadraticCurveTo(cx, topY + 26, cx - ridgeHalf - 14, topY + 12);
    ctx.fill();
  }
  ctx.restore();
  // ridge beam with end caps, eave shadow line
  ctx.strokeStyle = shade(color, -0.38);
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - ridgeHalf - 4, topY + 1);
  ctx.lineTo(cx + ridgeHalf + 4, topY + 1);
  ctx.stroke();
  ctx.strokeStyle = shade(color, 0.28);
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(cx - ridgeHalf - 4, topY - 2);
  ctx.lineTo(cx + ridgeHalf + 4, topY - 2);
  ctx.stroke();
  disc(ctx, cx - ridgeHalf - 6, topY, 5, shade(color, -0.3));
  disc(ctx, cx + ridgeHalf + 6, topY, 5, shade(color, -0.3));
}

/** Glowing (or dark) lattice window with frame, mullions and light spill. */
export function windowPane(ctx, x, y, w, h, lit, warm = '#ffd98a') {
  if (lit) glow(ctx, x + w / 2, y + h / 2, w * 1.5, warm, 0.34);
  ctx.fillStyle = '#3a2a1c';
  ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
  if (lit) {
    const g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, shade(warm, 0.34));
    g.addColorStop(1, shade(warm, -0.22));
    ctx.fillStyle = g;
  } else {
    const g = ctx.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, '#46586e');
    g.addColorStop(0.5, '#2c3a4e');
    g.addColorStop(1, '#1e2a3a');
    ctx.fillStyle = g;
  }
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(58,42,28,0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2);
  ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
  if (!lit) {
    ctx.strokeStyle = 'rgba(200,222,244,0.35)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 3, y + h - 4);
    ctx.lineTo(x + w * 0.55, y + 3);
    ctx.stroke();
  }
}

/**
 * Detailed house: plaster walls with timber frame, tiled roof, lit windows,
 * door and noren curtain. (cx, baseY) is the centre of the ground line;
 * w/h describe the wall block, the roof rises above it.
 */
export function house(ctx, cx, baseY, w, h, opts = {}) {
  const roof = opts.roof || '#3d4a63';
  const wall = opts.wall || '#e8d5a8';
  const x0 = cx - w / 2;
  const topY = baseY - h;
  groundShadow(ctx, cx + 6, baseY + 4, w * 0.56, 0.3);
  // wall block with warm light from the left, cool shade right
  const wg = ctx.createLinearGradient(x0, topY, x0 + w, baseY);
  wg.addColorStop(0, shade(wall, 0.10));
  wg.addColorStop(0.55, wall);
  wg.addColorStop(1, shade(wall, -0.26));
  ctx.fillStyle = wg;
  ctx.fillRect(x0, topY, w, h);
  // plaster speckle
  const rng = seededRng(opts.seed || 11);
  ctx.fillStyle = 'rgba(120,96,64,0.13)';
  for (let i = 0; i < w * h / 260; i++) {
    ctx.fillRect(x0 + rng() * w, topY + rng() * h, 2.4, 1.6);
  }
  // timber frame
  ctx.fillStyle = '#4a3421';
  ctx.fillRect(x0, topY, 7, h);
  ctx.fillRect(x0 + w - 7, topY, 7, h);
  ctx.fillRect(x0, topY + h * 0.46, w, 6);
  ctx.fillRect(x0, baseY - 8, w, 8);
  for (let i = 1; i < 4; i++) ctx.fillRect(x0 + (w / 4) * i - 3, topY, 6, h * 0.46);
  // windows: [cols, rows, litCount]
  const [cols, rows, litCount] = opts.windows || [2, 1, 2];
  const winW = Math.min(30, (w - 36) / cols - 12);
  const winH = Math.min(38, h * 0.30);
  let idx = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const wx = x0 + 18 + c * ((w - 36 - winW) / Math.max(1, cols - 1 || 1));
      const wy = topY + 16 + r * (winH + 20);
      if (cols === 1) windowPane(ctx, cx - winW / 2, wy, winW, winH, idx < litCount);
      else windowPane(ctx, wx, wy, winW, winH, idx < litCount);
      idx++;
    }
  }
  // door with noren curtain
  const doorW = Math.min(44, w * 0.3);
  const doorH = Math.min(66, h * 0.52);
  const dx = cx - doorW / 2;
  const dy = baseY - doorH;
  ctx.fillStyle = '#2e2015';
  ctx.fillRect(dx - 3, dy - 3, doorW + 6, doorH + 3);
  const dg = ctx.createLinearGradient(dx, dy, dx, baseY);
  dg.addColorStop(0, '#6b4a2c');
  dg.addColorStop(1, '#453016');
  ctx.fillStyle = dg;
  ctx.fillRect(dx, dy, doorW, doorH);
  ctx.strokeStyle = 'rgba(20,14,8,0.5)';
  ctx.lineWidth = 1.8;
  for (let i = 1; i < 4; i++) line(ctx, dx + (doorW / 4) * i, dy, dx + (doorW / 4) * i, baseY, 'rgba(20,14,8,0.5)', 1.8);
  if (opts.noren) {
    const nw = doorW + 14;
    const nx = cx - nw / 2;
    const nh = doorH * 0.42;
    for (let i = 0; i < 3; i++) {
      const px = nx + (nw / 3) * i;
      const pg = ctx.createLinearGradient(px, dy, px + nw / 3, dy);
      pg.addColorStop(0, shade(opts.noren, -0.24));
      pg.addColorStop(0.5, shade(opts.noren, 0.14));
      pg.addColorStop(1, shade(opts.noren, -0.24));
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.moveTo(px, dy - 4);
      ctx.lineTo(px + nw / 3 - 2, dy - 4);
      ctx.lineTo(px + nw / 3 - 2, dy + nh);
      ctx.quadraticCurveTo(px + nw / 6, dy + nh + 7, px, dy + nh);
      ctx.closePath();
      ctx.fill();
    }
    disc(ctx, cx, dy + nh * 0.44, 8, 'rgba(247,236,210,0.92)');
  }
  // eave shadow then roof
  ctx.fillStyle = 'rgba(24,18,26,0.34)';
  ctx.fillRect(x0 - 6, topY - 4, w + 12, 14);
  tiledRoof(ctx, cx, topY - 2, w * 0.62, h * 0.52, roof, { snow: opts.snow, seed: opts.seed });
  if (opts.sign) sign(ctx, cx, topY - h * 0.30, Math.min(w * 0.72, 118), 30, opts.sign, { size: 18 });
}

/** Wooden sign board with grain, frame and nails. */
export function sign(ctx, x, y, w, h, text, opts = {}) {
  groundShadow(ctx, x, y + h / 2 + 3, w * 0.4, 0.18);
  const g = ctx.createLinearGradient(x, y - h / 2, x, y + h / 2);
  g.addColorStop(0, shade(opts.board || '#f3e6c4', 0.08));
  g.addColorStop(1, shade(opts.board || '#f3e6c4', -0.16));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - h / 2, w, h, 5);
  ctx.fill();
  ctx.strokeStyle = opts.edge || '#4a3421';
  ctx.lineWidth = 3.4;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(120,90,55,0.30)';
  ctx.lineWidth = 1.4;
  for (let i = 1; i < 3; i++) {
    const gy = y - h / 2 + (h / 3) * i;
    ctx.beginPath();
    ctx.moveTo(x - w / 2 + 6, gy);
    ctx.quadraticCurveTo(x, gy + 3, x + w / 2 - 6, gy);
    ctx.stroke();
  }
  disc(ctx, x - w / 2 + 8, y - h / 2 + 8, 2.4, '#6e5510');
  disc(ctx, x + w / 2 - 8, y - h / 2 + 8, 2.4, '#6e5510');
  label(ctx, text, x, y + 1, opts.size || 22, opts.ink || INK, 'center', 900);
}

/** Paper lantern: radial-lit sphere, ribs, caps, glow and tassel. */
export function lantern(ctx, x, y, r, color, lit = true, glyph = null) {
  if (lit) glow(ctx, x, y, r * 3.1, color === VERMILION ? '#ff9a5c' : '#ffc46b', 0.42);
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.34, r * 0.16, x, y, r * 1.06);
  if (lit) {
    g.addColorStop(0, shade(color, 0.55));
    g.addColorStop(0.55, shade(color, 0.16));
    g.addColorStop(1, shade(color, -0.30));
  } else {
    g.addColorStop(0, shade(color, -0.34));
    g.addColorStop(1, shade(color, -0.58));
  }
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(x, y, r * 0.92, r, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(x, y, r * 0.92, r, 0, 0, Math.PI * 2);
  ctx.clip();
  ctx.strokeStyle = 'rgba(60,30,16,0.34)';
  ctx.lineWidth = Math.max(1.2, r * 0.07);
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.ellipse(x + i * r * 0.30, y, r * 0.34, r, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = '#3a2a1c';
  ctx.fillRect(x - r * 0.34, y - r - 4, r * 0.68, 6);
  ctx.fillRect(x - r * 0.34, y + r - 2, r * 0.68, 6);
  line(ctx, x, y + r + 4, x, y + r + r * 0.5, VERMILION, Math.max(2, r * 0.12));
  if (glyph) label(ctx, glyph, x, y + 1, r * 0.94, lit ? 'rgba(35,32,43,0.88)' : 'rgba(247,236,210,0.5)', 'center', 900);
}

/** String of lanterns sagging between two points; darkIndex goes unlit. */
export function lanternString(ctx, x0, y0, x1, y1, sag, count, darkIndex = -1, seed = 5) {
  const colors = ['#f2b134', VERMILION, '#f2b8c6', '#7fb5c9', '#a8c686'];
  ctx.strokeStyle = 'rgba(30,26,36,0.8)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + sag, x1, y1);
  ctx.stroke();
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * ((x0 + x1) / 2) + t * t * x1;
    const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (Math.max(y0, y1) + sag) + t * t * y1;
    line(ctx, x, y, x, y + 7, 'rgba(30,26,36,0.8)', 2);
    lantern(ctx, x, y + 22, 15, colors[(i + seed) % colors.length], i !== darkIndex);
  }
}

/** Nobori banner with cloth folds; dir flips which side the cloth flies. */
export function banner(ctx, x, baseY, h, color, dir = 1, glyph = null) {
  groundShadow(ctx, x + dir * 16, baseY + 3, 26, 0.22);
  line(ctx, x, baseY, x, baseY - h, '#4a3421', 5);
  line(ctx, x, baseY - h, x + dir * 40, baseY - h, '#4a3421', 4);
  disc(ctx, x, baseY - h - 4, 5, OCHRE);
  const bw = 38;
  const bh = h - 26;
  const bx = dir > 0 ? x + 2 : x - 2 - bw;
  const by = baseY - h + 4;
  for (let i = 0; i < 4; i++) {
    const px = bx + (bw / 4) * i;
    const g = ctx.createLinearGradient(px, by, px + bw / 4, by);
    g.addColorStop(0, shade(color, -0.26));
    g.addColorStop(0.5, shade(color, 0.15));
    g.addColorStop(1, shade(color, -0.26));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(px, by);
    ctx.lineTo(px + bw / 4, by);
    ctx.lineTo(px + bw / 4, by + bh);
    ctx.quadraticCurveTo(px + bw / 8, by + bh + 8, px, by + bh);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(35,32,43,0.4)';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(bx, by, bw, bh);
  if (glyph) {
    label(ctx, glyph, bx + bw / 2, by + bh * 0.30, 30, CREAM, 'center', 900);
    disc(ctx, bx + bw / 2, by + bh * 0.62, 11, 'rgba(247,236,210,0.9)');
    label(ctx, glyph, bx + bw / 2, by + bh * 0.62 + 1, 15, color, 'center', 900);
  }
}

/** Shaded figure in kimono: hair, face, sleeves, obi, fold lines. Feet at y. */
export function figure(ctx, x, y, s, kimono, opts = {}) {
  groundShadow(ctx, x + 3 * s, y + 3 * s, 20 * s, 0.30);
  const skin = opts.skin || '#f0c096';
  // kimono body, lit left / shaded right, flared hem
  const g = ctx.createLinearGradient(x - 17 * s, y - 62 * s, x + 17 * s, y);
  g.addColorStop(0, shade(kimono, 0.20));
  g.addColorStop(0.55, kimono);
  g.addColorStop(1, shade(kimono, -0.32));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x - 11 * s, y - 62 * s);
  ctx.quadraticCurveTo(x - 19 * s, y - 30 * s, x - 17 * s, y - 2 * s);
  ctx.lineTo(x + 17 * s, y - 2 * s);
  ctx.quadraticCurveTo(x + 19 * s, y - 30 * s, x + 11 * s, y - 62 * s);
  ctx.quadraticCurveTo(x, y - 68 * s, x - 11 * s, y - 62 * s);
  ctx.fill();
  // sleeves
  for (const d of [-1, 1]) {
    const sg = ctx.createLinearGradient(x + d * 10 * s, y - 58 * s, x + d * 26 * s, y - 26 * s);
    sg.addColorStop(0, shade(kimono, 0.08));
    sg.addColorStop(1, shade(kimono, -0.30));
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.moveTo(x + d * 10 * s, y - 60 * s);
    ctx.lineTo(x + d * 25 * s, y - 44 * s);
    ctx.lineTo(x + d * 21 * s, y - 22 * s);
    ctx.lineTo(x + d * 12 * s, y - 34 * s);
    ctx.closePath();
    ctx.fill();
    disc(ctx, x + d * 22 * s, y - 24 * s, 4.4 * s, skin);
  }
  // collar V and fold lines
  poly(ctx, [[x - 8 * s, y - 64 * s], [x + 8 * s, y - 64 * s], [x, y - 48 * s]], shade(kimono, -0.34));
  poly(ctx, [[x - 5 * s, y - 64 * s], [x + 5 * s, y - 64 * s], [x, y - 52 * s]], CREAM);
  ctx.strokeStyle = 'rgba(20,16,26,0.28)';
  ctx.lineWidth = 1.7 * s;
  for (const dx of [-8, 0, 8]) {
    ctx.beginPath();
    ctx.moveTo(x + dx * s, y - 36 * s);
    ctx.quadraticCurveTo(x + (dx + 2) * s, y - 18 * s, x + (dx + 3) * s, y - 4 * s);
    ctx.stroke();
  }
  // obi sash
  const sash = opts.sash || CREAM;
  const og = ctx.createLinearGradient(x - 16 * s, y - 42 * s, x + 16 * s, y - 42 * s);
  og.addColorStop(0, shade(sash, 0.14));
  og.addColorStop(1, shade(sash, -0.28));
  ctx.fillStyle = og;
  ctx.fillRect(x - 15.5 * s, y - 43 * s, 31 * s, 10 * s);
  disc(ctx, x, y - 38 * s, 4 * s, shade(sash, -0.36));
  // head: face shading, hair cap and bun
  const hg = ctx.createRadialGradient(x - 4 * s, y - 80 * s, 3 * s, x, y - 74 * s, 13 * s);
  hg.addColorStop(0, shade(skin, 0.22));
  hg.addColorStop(1, shade(skin, -0.18));
  disc(ctx, x, y - 74 * s, 11.5 * s, hg);
  ctx.fillStyle = opts.hair || '#241d20';
  ctx.beginPath();
  ctx.arc(x, y - 76 * s, 11.8 * s, Math.PI * 1.02, Math.PI * 1.98);
  ctx.quadraticCurveTo(x, y - 84 * s, x - 11.8 * s, y - 76 * s);
  ctx.fill();
  disc(ctx, x, y - 88 * s, 5.4 * s, opts.hair || '#241d20');
  if (opts.hat) {
    const hatG = ctx.createLinearGradient(x - 26 * s, y - 84 * s, x + 26 * s, y - 84 * s);
    hatG.addColorStop(0, '#d9b96a');
    hatG.addColorStop(1, '#a8843c');
    ellipse(ctx, x, y - 83 * s, 27 * s, 7 * s, hatG);
    poly(ctx, [[x - 13 * s, y - 84 * s], [x, y - 96 * s], [x + 13 * s, y - 84 * s]], '#c9a854');
    ctx.strokeStyle = 'rgba(90,64,24,0.55)';
    ctx.lineWidth = 1.4 * s;
    for (const f of [0.45, 0.72]) {
      ctx.beginPath();
      ctx.ellipse(x, y - 83 * s, 27 * s * f, 7 * s * f, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  // feet
  ellipse(ctx, x - 8 * s, y - 1 * s, 7 * s, 3 * s, '#3a2a1c');
  ellipse(ctx, x + 9 * s, y - 1 * s, 7 * s, 3 * s, '#3a2a1c');
}

/** Sitting cat silhouette with shaded flank, ears and curled tail. */
export function cat(ctx, x, y, s, color = '#23202b') {
  const g = ctx.createLinearGradient(x - 18 * s, y - 40 * s, x + 18 * s, y);
  g.addColorStop(0, shade(color, 0.34));
  g.addColorStop(1, shade(color, -0.16));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(x, y - 16 * s, 17 * s, 19 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  disc(ctx, x + 4 * s, y - 40 * s, 11 * s, g);
  poly(ctx, [[x - 5 * s, y - 47 * s], [x - 3 * s, y - 60 * s], [x + 4 * s, y - 50 * s]], shade(color, 0.18));
  poly(ctx, [[x + 8 * s, y - 50 * s], [x + 14 * s, y - 60 * s], [x + 15 * s, y - 46 * s]], shade(color, 0.18));
  ctx.strokeStyle = shade(color, 0.22);
  ctx.lineWidth = 6 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 15 * s, y - 6 * s);
  ctx.quadraticCurveTo(x - 32 * s, y - 4 * s, x - 28 * s, y - 26 * s);
  ctx.stroke();
  disc(ctx, x + 1 * s, y - 41 * s, 1.8 * s, '#ffd98a');
  disc(ctx, x + 9 * s, y - 41 * s, 1.8 * s, '#ffd98a');
}

/** Gull / bird with shaded wings. */
export function bird(ctx, x, y, s, color = INK) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 3.2 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 17 * s, y + 3 * s);
  ctx.quadraticCurveTo(x - 8 * s, y - 8 * s, x, y);
  ctx.quadraticCurveTo(x + 8 * s, y - 8 * s, x + 17 * s, y + 3 * s);
  ctx.stroke();
  ellipse(ctx, x, y + 2 * s, 6 * s, 3.4 * s, color);
}

/** Pine: gnarled trunk and layered needle pads with lit tops. */
export function pine(ctx, x, y, s, green = PINE, opts = {}) {
  groundShadow(ctx, x + 8 * s, y + 3 * s, 34 * s, 0.26);
  ctx.strokeStyle = '#4a3421';
  ctx.lineCap = 'round';
  ctx.lineWidth = 9 * s;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x - 8 * s, y - 52 * s, x + 4 * s, y - 96 * s);
  ctx.stroke();
  ctx.lineWidth = 5 * s;
  for (const [dx, dy, ex, ey] of [[-2, -58, -42, -76], [2, -76, 40, -92], [0, -40, -34, -50], [3, -92, 26, -116]]) {
    ctx.beginPath();
    ctx.moveTo(x + dx * s, y + dy * s);
    ctx.quadraticCurveTo(x + (dx + ex) / 2 * s, y + (dy + ey) / 2 * s - 8 * s, x + ex * s, y + ey * s);
    ctx.stroke();
  }
  const pads = [[-46, -82, 40, 15], [44, -98, 42, 16], [-38, -56, 34, 13], [6, -126, 44, 17], [30, -70, 30, 12]];
  const rng = seededRng(opts.seed || 9);
  for (const [dx, dy, rx, ry] of pads) {
    for (let i = 0; i < 16; i++) {
      const a = rng() * Math.PI * 2;
      const rr = Math.sqrt(rng());
      const px = x + (dx + Math.cos(a) * rx * rr) * s;
      const py = y + (dy + Math.sin(a) * ry * rr) * s;
      const lit = py < y + dy * s;
      disc(ctx, px, py, (7 + rng() * 8) * s, shade(green, lit ? 0.16 + rng() * 0.2 : -0.18 - rng() * 0.16));
    }
    if (opts.snow) ellipse(ctx, x + dx * s, y + (dy - ry * 0.72) * s, rx * 0.72 * s, ry * 0.42 * s, 'rgba(248,243,228,0.92)');
  }
}

/** Round leafy tree: clustered foliage masses, lit crown, shaded underside. */
export function leafyTree(ctx, x, y, s, green = '#3d6b48', opts = {}) {
  groundShadow(ctx, x + 8 * s, y + 3 * s, 36 * s, 0.26);
  ctx.strokeStyle = '#4a3421';
  ctx.lineCap = 'round';
  ctx.lineWidth = 10 * s;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x - 4 * s, y - 44 * s, x + 2 * s, y - 78 * s);
  ctx.stroke();
  ctx.lineWidth = 5.4 * s;
  for (const [ex, ey] of [[-38, -104], [36, -110], [0, -128]]) {
    ctx.beginPath();
    ctx.moveTo(x, y - 66 * s);
    ctx.quadraticCurveTo(x + ex * 0.5 * s, y - 92 * s, x + ex * s, y + ey * s);
    ctx.stroke();
  }
  const rng = seededRng(opts.seed || 13);
  const blobs = [[-40, -112, 34], [38, -118, 36], [0, -142, 42], [-14, -102, 30], [22, -96, 28]];
  for (const [dx, dy, r] of blobs) {
    for (let i = 0; i < 22; i++) {
      const a = rng() * Math.PI * 2;
      const rr = Math.sqrt(rng());
      const px = x + (dx + Math.cos(a) * r * rr) * s;
      const py = y + (dy + Math.sin(a) * r * 0.78 * rr) * s;
      const litF = 0.5 - (py - (y + dy * s)) / (r * s);
      disc(ctx, px, py, (6 + rng() * 9) * s,
        shade(green, -0.30 + litF * 0.55 + rng() * 0.14));
    }
  }
  if (opts.blossom) {
    for (let i = 0; i < 26; i++) {
      const a = rng() * Math.PI * 2;
      const rr = 0.55 + rng() * 0.5;
      disc(ctx, x + Math.cos(a) * 52 * rr * s, y + (-118 + Math.sin(a) * 40 * rr) * s,
        (2.6 + rng() * 2.6) * s, 'rgba(246,196,210,0.9)');
    }
  }
}

/** Weeping willow: trunk, hanging strand curtain with light variation. */
export function willow(ctx, x, y, s, green = '#4a7a52') {
  groundShadow(ctx, x + 8 * s, y + 3 * s, 42 * s, 0.26);
  ctx.strokeStyle = '#4a3421';
  ctx.lineCap = 'round';
  ctx.lineWidth = 13 * s;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x - 10 * s, y - 60 * s, x + 2 * s, y - 108 * s);
  ctx.stroke();
  const rng = seededRng(21);
  for (let i = 0; i < 46; i++) {
    const fx = x + (rng() - 0.5) * 118 * s;
    const topY = y - (118 - Math.abs(fx - x) / s * 0.42) * s;
    const len = (66 + rng() * 58) * s;
    ctx.strokeStyle = shade(green, -0.26 + rng() * 0.5);
    ctx.lineWidth = (2 + rng() * 2.2) * s;
    ctx.beginPath();
    ctx.moveTo(fx, topY);
    ctx.quadraticCurveTo(fx + (fx - x) * 0.16, topY + len * 0.55, fx + (fx - x) * 0.30, topY + len);
    ctx.stroke();
  }
  const rng2 = seededRng(22);
  for (let i = 0; i < 20; i++) {
    const a = rng2() * Math.PI * 2;
    disc(ctx, x + Math.cos(a) * 44 * s, y - 122 * s + Math.sin(a) * 17 * s,
      (7 + rng2() * 8) * s, shade(green, 0.06 + rng2() * 0.26));
  }
}

/** Fishing boat: shaded hull planks, mast, rigging, seamed sail. */
export function boat(ctx, x, y, s, sailColor, dir = 1, hull = '#5a3a22') {
  ellipse(ctx, x, y + 26 * s, 62 * s, 9 * s, 'rgba(220,238,255,0.30)');
  // sail behind mast
  const sg = ctx.createLinearGradient(x, y - 118 * s, x + dir * 58 * s, y - 20 * s);
  sg.addColorStop(0, shade(sailColor, 0.26));
  sg.addColorStop(1, shade(sailColor, -0.24));
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.moveTo(x, y - 118 * s);
  ctx.quadraticCurveTo(x + dir * 62 * s, y - 84 * s, x + dir * 54 * s, y - 26 * s);
  ctx.lineTo(x, y - 26 * s);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,44,28,0.4)';
  ctx.lineWidth = 1.8 * s;
  for (let i = 1; i < 4; i++) {
    const f = i / 4;
    ctx.beginPath();
    ctx.moveTo(x, y - (118 - 92 * f) * s);
    ctx.quadraticCurveTo(x + dir * 58 * s * (1 - f * 0.4), y - (96 - 70 * f) * s,
      x + dir * (54 - 40 * f) * s, y - 26 * s);
    ctx.stroke();
  }
  // small fore sail
  const fg = ctx.createLinearGradient(x, y - 104 * s, x - dir * 40 * s, y - 26 * s);
  fg.addColorStop(0, '#f6ecd4');
  fg.addColorStop(1, '#cbb489');
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.moveTo(x, y - 104 * s);
  ctx.quadraticCurveTo(x - dir * 42 * s, y - 70 * s, x - dir * 38 * s, y - 26 * s);
  ctx.lineTo(x, y - 26 * s);
  ctx.closePath();
  ctx.fill();
  // mast and rigging
  line(ctx, x, y - 124 * s, x, y - 8 * s, '#4a3421', 5 * s);
  disc(ctx, x, y - 126 * s, 4.4 * s, OCHRE);
  ctx.strokeStyle = 'rgba(35,32,43,0.65)';
  ctx.lineWidth = 1.7 * s;
  for (const [ex, ey] of [[58, -22], [-44, -22], [30, -118]]) {
    ctx.beginPath();
    ctx.moveTo(x, y - 120 * s);
    ctx.lineTo(x + dir * ex * s, y + ey * s);
    ctx.stroke();
  }
  // hull with plank shading
  const hg = ctx.createLinearGradient(x - 64 * s, y - 22 * s, x + 64 * s, y + 24 * s);
  hg.addColorStop(0, shade(hull, 0.24));
  hg.addColorStop(0.55, hull);
  hg.addColorStop(1, shade(hull, -0.34));
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.moveTo(x - 66 * s, y - 22 * s);
  ctx.quadraticCurveTo(x - 52 * s, y + 18 * s, x - 18 * s, y + 24 * s);
  ctx.lineTo(x + 34 * s, y + 24 * s);
  ctx.quadraticCurveTo(x + 60 * s, y + 14 * s, x + 68 * s, y - 26 * s);
  ctx.quadraticCurveTo(x, y - 12 * s, x - 66 * s, y - 22 * s);
  ctx.fill();
  ctx.strokeStyle = 'rgba(20,14,8,0.45)';
  ctx.lineWidth = 2 * s;
  for (const f of [0.32, 0.58, 0.82]) {
    ctx.beginPath();
    ctx.moveTo(x - (66 - 14 * f) * s, y + (-22 + 44 * f) * s);
    ctx.quadraticCurveTo(x, y + (-8 + 40 * f) * s, x + (68 - 16 * f) * s, y + (-24 + 46 * f) * s);
    ctx.stroke();
  }
  ctx.strokeStyle = OCHRE;
  ctx.lineWidth = 4.4 * s;
  ctx.beginPath();
  ctx.moveTo(x - 66 * s, y - 22 * s);
  ctx.quadraticCurveTo(x, y - 12 * s, x + 68 * s, y - 26 * s);
  ctx.stroke();
}

/** Wooden crate with planks, frame battens and grain. (x, y) bottom centre. */
export function crate(ctx, x, y, size, color = '#a87c48') {
  groundShadow(ctx, x + 4, y + 3, size * 0.52, 0.3);
  const g = ctx.createLinearGradient(x - size / 2, y - size, x + size / 2, y);
  g.addColorStop(0, shade(color, 0.18));
  g.addColorStop(1, shade(color, -0.26));
  ctx.fillStyle = g;
  ctx.fillRect(x - size / 2, y - size, size, size);
  ctx.strokeStyle = 'rgba(52,36,18,0.55)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 3; i++) line(ctx, x - size / 2, y - size + (size / 3) * i, x + size / 2, y - size + (size / 3) * i, 'rgba(52,36,18,0.45)', 2);
  ctx.strokeStyle = shade(color, -0.4);
  ctx.lineWidth = 5;
  ctx.strokeRect(x - size / 2 + 2.5, y - size + 2.5, size - 5, size - 5);
  line(ctx, x - size / 2 + 4, y - size + 4, x + size / 2 - 4, y - 4, 'rgba(52,36,18,0.4)', 4);
}

/** Barrel with staves, hoops and a lit rim. (x, y) bottom centre. */
export function barrel(ctx, x, y, s, color = '#7a5230') {
  groundShadow(ctx, x + 4 * s, y + 3 * s, 26 * s, 0.3);
  const g = ctx.createLinearGradient(x - 24 * s, y, x + 24 * s, y);
  g.addColorStop(0, shade(color, -0.3));
  g.addColorStop(0.35, shade(color, 0.22));
  g.addColorStop(1, shade(color, -0.38));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x - 20 * s, y - 52 * s);
  ctx.quadraticCurveTo(x - 27 * s, y - 26 * s, x - 20 * s, y);
  ctx.lineTo(x + 20 * s, y);
  ctx.quadraticCurveTo(x + 27 * s, y - 26 * s, x + 20 * s, y - 52 * s);
  ctx.quadraticCurveTo(x, y - 59 * s, x - 20 * s, y - 52 * s);
  ctx.fill();
  ellipse(ctx, x, y - 53 * s, 20 * s, 6 * s, shade(color, 0.30));
  ctx.strokeStyle = 'rgba(40,26,14,0.5)';
  ctx.lineWidth = 1.8 * s;
  for (const dx of [-13, -6, 0, 6, 13]) {
    ctx.beginPath();
    ctx.moveTo(x + dx * s, y - 52 * s);
    ctx.quadraticCurveTo(x + dx * 1.3 * s, y - 26 * s, x + dx * s, y - 1 * s);
    ctx.stroke();
  }
  ctx.strokeStyle = '#3c3f47';
  ctx.lineWidth = 4.4 * s;
  for (const hy of [-44, -12]) {
    ctx.beginPath();
    ctx.ellipse(x, y + hy * s, 24.5 * s, 6.4 * s, 0, 0.12, Math.PI - 0.12);
    ctx.stroke();
  }
}

/** Stone lantern with carved tiers; lit chamber glows. (x, y) ground line. */
export function stoneLantern(ctx, x, y, s, lit = true) {
  groundShadow(ctx, x + 4 * s, y + 3 * s, 26 * s, 0.3);
  const stone = (a) => shade('#9a9484', a);
  const tier = (w, ty, h, a = 0) => {
    const g = ctx.createLinearGradient(x - w * s, ty * s + y, x + w * s, ty * s + y);
    g.addColorStop(0, stone(a + 0.16));
    g.addColorStop(1, stone(a - 0.26));
    ctx.fillStyle = g;
    ctx.fillRect(x - w * s, y + ty * s, w * 2 * s, h * s);
  };
  tier(21, -12, 12, -0.05);
  tier(9, -46, 34, 0);
  tier(19, -54, 9, 0.05);
  // light chamber
  if (lit) glow(ctx, x, y - 72 * s, 52 * s, '#ffc46b', 0.5);
  tier(16, -88, 34, 0.02);
  const winG = lit
    ? (() => { const g = ctx.createRadialGradient(x, y - 71 * s, 3, x, y - 71 * s, 17 * s); g.addColorStop(0, '#fff3cf'); g.addColorStop(1, '#f2a93b'); return g; })()
    : '#2c3442';
  ctx.fillStyle = winG;
  ctx.fillRect(x - 9 * s, y - 82 * s, 18 * s, 22 * s);
  ctx.strokeStyle = 'rgba(40,36,30,0.7)';
  ctx.lineWidth = 2 * s;
  ctx.strokeRect(x - 9 * s, y - 82 * s, 18 * s, 22 * s);
  line(ctx, x, y - 82 * s, x, y - 60 * s, 'rgba(40,36,30,0.7)', 2 * s);
  // cap roof and jewel
  const capG = ctx.createLinearGradient(x - 30 * s, y - 108 * s, x + 30 * s, y - 88 * s);
  capG.addColorStop(0, stone(0.2));
  capG.addColorStop(1, stone(-0.3));
  ctx.fillStyle = capG;
  ctx.beginPath();
  ctx.moveTo(x - 32 * s, y - 86 * s);
  ctx.quadraticCurveTo(x, y - 116 * s, x + 32 * s, y - 86 * s);
  ctx.quadraticCurveTo(x, y - 78 * s, x - 32 * s, y - 86 * s);
  ctx.fill();
  disc(ctx, x, y - 112 * s, 7 * s, stone(0.1));
  ellipse(ctx, x, y - 104 * s, 20 * s, 5 * s, 'rgba(248,243,228,0.85)');
}

/** Paper umbrella with shaded segments and ribs. Centre of canopy (x, y). */
export function umbrella(ctx, x, y, r, color) {
  line(ctx, x, y, x + 3, y + r * 1.15, '#4a3421', 3.4);
  for (let i = 0; i < 8; i++) {
    const a0 = Math.PI + (i / 8) * Math.PI;
    const a1 = Math.PI + ((i + 1) / 8) * Math.PI;
    const litF = 1 - Math.abs(i - 2.5) / 5;
    ctx.fillStyle = shade(color, -0.30 + litF * 0.48);
    ctx.beginPath();
    ctx.moveTo(x, y - r * 0.34);
    ctx.quadraticCurveTo(x + Math.cos(a0) * r * 0.62, y + Math.sin(a0) * r * 0.30 - r * 0.10,
      x + Math.cos(a0) * r, y + Math.sin(a0) * r * 0.34);
    ctx.quadraticCurveTo(x + Math.cos((a0 + a1) / 2) * r * 1.02, y + Math.sin((a0 + a1) / 2) * r * 0.36 + r * 0.05,
      x + Math.cos(a1) * r, y + Math.sin(a1) * r * 0.34);
    ctx.quadraticCurveTo(x + Math.cos(a1) * r * 0.62, y + Math.sin(a1) * r * 0.30 - r * 0.10,
      x, y - r * 0.34);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(60,40,20,0.45)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI + (i / 8) * Math.PI;
    ctx.beginPath();
    ctx.moveTo(x, y - r * 0.34);
    ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.34);
    ctx.stroke();
  }
  disc(ctx, x, y - r * 0.38, 3.4, '#4a3421');
}

/** Market stall: posts, folded awning, counter with goods, curtain, lanterns. */
export function stall(ctx, cx, baseY, w, awning, opts = {}) {
  const x0 = cx - w / 2;
  const topY = baseY - w * 0.92;
  groundShadow(ctx, cx + 6, baseY + 4, w * 0.54, 0.32);
  // warm interior glow behind the counter
  const ig = ctx.createLinearGradient(x0, topY + 40, x0, baseY);
  ig.addColorStop(0, '#5a3a26');
  ig.addColorStop(1, '#38241a');
  ctx.fillStyle = ig;
  ctx.fillRect(x0 + 8, topY + 44, w - 16, baseY - topY - 44);
  glow(ctx, cx, baseY - w * 0.34, w * 0.52, '#ffb45c', 0.30);
  // posts
  ctx.fillStyle = '#4a3421';
  ctx.fillRect(x0 + 2, topY + 30, 9, baseY - topY - 30);
  ctx.fillRect(x0 + w - 11, topY + 30, 9, baseY - topY - 30);
  // hanging curtain strips
  const curtain = opts.curtain || INDIGO;
  for (let i = 0; i < 5; i++) {
    const px = x0 + 14 + i * ((w - 28) / 5);
    const pw = (w - 28) / 5 - 3;
    const g = ctx.createLinearGradient(px, topY + 46, px + pw, topY + 46);
    g.addColorStop(0, shade(curtain, -0.26));
    g.addColorStop(0.5, shade(curtain, 0.16));
    g.addColorStop(1, shade(curtain, -0.26));
    ctx.fillStyle = g;
    ctx.fillRect(px, topY + 46, pw, 40);
  }
  if (opts.glyph) label(ctx, opts.glyph, cx, topY + 67, 30, CREAM, 'center', 900);
  // goods on the counter: fruit piles, jars, skewers
  const rng = seededRng(opts.seed || 4);
  const counterY = baseY - 52;
  for (let pile = 0; pile < 3; pile++) {
    const px = x0 + 30 + pile * (w / 3.1);
    const fruit = ['#e8873a', '#c73e2e', '#a8c686'][pile % 3];
    for (let i = 0; i < 9; i++) {
      const fx = px + (rng() - 0.5) * 40;
      const fy = counterY - 6 - rng() * 17;
      const fg = ctx.createRadialGradient(fx - 3, fy - 3, 1.5, fx, fy, 8);
      fg.addColorStop(0, shade(fruit, 0.4));
      fg.addColorStop(1, shade(fruit, -0.24));
      disc(ctx, fx, fy, 7.4, fg);
    }
    ctx.fillStyle = '#6b4a2c';
    ctx.fillRect(px - 26, counterY - 4, 52, 8);
  }
  for (let i = 0; i < 4; i++) {
    const jx = x0 + w - 30 - i * 21;
    const jg = ctx.createLinearGradient(jx - 8, counterY - 30, jx + 8, counterY);
    jg.addColorStop(0, '#b8ccd4');
    jg.addColorStop(0.5, '#7d97a5');
    jg.addColorStop(1, '#4a5d68');
    ctx.fillStyle = jg;
    ctx.beginPath();
    ctx.roundRect(jx - 8, counterY - 30, 16, 28, 5);
    ctx.fill();
    ctx.fillStyle = '#8a4a2a';
    ctx.fillRect(jx - 6, counterY - 35, 12, 7);
  }
  // counter front with planks
  const cg = ctx.createLinearGradient(x0, counterY, x0 + w, baseY);
  cg.addColorStop(0, '#7a5230');
  cg.addColorStop(1, '#4e3319');
  ctx.fillStyle = cg;
  ctx.fillRect(x0 + 4, counterY, w - 8, baseY - counterY);
  ctx.strokeStyle = 'rgba(30,20,10,0.5)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 6; i++) line(ctx, x0 + 4 + ((w - 8) / 6) * i, counterY, x0 + 4 + ((w - 8) / 6) * i, baseY, 'rgba(30,20,10,0.45)', 2);
  ctx.fillStyle = '#8a5f36';
  ctx.fillRect(x0, counterY - 6, w, 9);
  // folded awning with stripes and scalloped edge
  const awY = topY + 44;
  for (let i = 0; i < 7; i++) {
    const px = x0 - 10 + i * ((w + 20) / 7);
    const pw = (w + 20) / 7;
    const base = i % 2 ? shade(awning, 0.30) : awning;
    const g = ctx.createLinearGradient(px, topY, px + pw, awY);
    g.addColorStop(0, shade(base, 0.22));
    g.addColorStop(1, shade(base, -0.26));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(cx + (px - cx) * 0.82, topY);
    ctx.lineTo(cx + (px + pw - cx) * 0.82, topY);
    ctx.lineTo(px + pw, awY);
    ctx.quadraticCurveTo(px + pw / 2, awY + 13, px, awY);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(40,24,14,0.5)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x0 - 10, awY);
  ctx.lineTo(x0 + w + 10, awY);
  ctx.stroke();
  lantern(ctx, x0 + 22, topY + 78, 14, '#f2b134', true);
  lantern(ctx, x0 + w - 22, topY + 78, 14, VERMILION, true);
}

/** Rocky outcrop with shaded facets and grass tufts on top. */
export function rocks(ctx, points, baseY, color = '#5d6470', seed = 6) {
  const g = ctx.createLinearGradient(0, Math.min(...points.map((p) => p[1])), 0, baseY);
  g.addColorStop(0, shade(color, 0.18));
  g.addColorStop(1, shade(color, -0.34));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(points[0][0], baseY);
  for (const [x, y] of points) ctx.lineTo(x, y);
  ctx.lineTo(points[points.length - 1][0], baseY);
  ctx.closePath();
  ctx.fill();
  const rng = seededRng(seed);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(points[0][0], baseY);
  for (const [x, y] of points) ctx.lineTo(x, y);
  ctx.lineTo(points[points.length - 1][0], baseY);
  ctx.closePath();
  ctx.clip();
  for (let i = 0; i < 26; i++) {
    const x = rng() * 600;
    const y = Math.min(...points.map((p) => p[1])) + rng() * (baseY - Math.min(...points.map((p) => p[1])));
    poly(ctx, [[x, y], [x + 26 + rng() * 40, y + 8], [x + 10, y + 26 + rng() * 22]],
      rng() > 0.5 ? 'rgba(255,240,214,0.10)' : 'rgba(16,18,28,0.16)');
  }
  ctx.restore();
}

/** Grass tufts and tiny flowers scattered in a band. */
export function grassBand(ctx, y0, y1, seed, colors = ['#5d8a52', '#7aa85e', '#476b40']) {
  const rng = seededRng(seed);
  ctx.lineCap = 'round';
  for (let i = 0; i < 130; i++) {
    const x = rng() * 600;
    const y = y0 + rng() * (y1 - y0);
    const h = 7 + rng() * 13;
    ctx.strokeStyle = colors[Math.floor(rng() * colors.length)];
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + (rng() - 0.5) * 8, y - h * 0.6, x + (rng() - 0.5) * 13, y - h);
    ctx.stroke();
    if (rng() > 0.86) disc(ctx, x, y - h, 2.6, ['#f2b8c6', '#ffd23f', '#f7ecd2'][Math.floor(rng() * 3)]);
  }
}

/** Falling snow / rain / stars, deterministic. */
export function precipitation(ctx, seed, count, kind) {
  const rng = seededRng(seed);
  if (kind === 'snow') {
    for (let i = 0; i < count; i++) {
      disc(ctx, rng() * 600, rng() * 600, 1.4 + rng() * 2.8, `rgba(255,252,244,${0.5 + rng() * 0.5})`);
    }
  } else if (kind === 'rain') {
    ctx.strokeStyle = 'rgba(214,230,244,0.5)';
    ctx.lineWidth = 1.7;
    ctx.lineCap = 'round';
    for (let i = 0; i < count; i++) {
      const x = rng() * 620;
      const y = rng() * 600;
      const len = 13 + rng() * 17;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - len * 0.22, y + len);
      ctx.stroke();
    }
  } else {
    for (let i = 0; i < count; i++) {
      const x = rng() * 600;
      const y = rng() * 330;
      const r = 0.8 + rng() * 1.9;
      disc(ctx, x, y, r, `rgba(247,240,214,${0.45 + rng() * 0.55})`);
      if (rng() > 0.9) {
        line(ctx, x - r * 3.4, y, x + r * 3.4, y, 'rgba(247,240,214,0.5)', 1.2);
        line(ctx, x, y - r * 3.4, x, y + r * 3.4, 'rgba(247,240,214,0.5)', 1.2);
      }
    }
  }
}

/** Painterly finish: fine grain, warm vignette, soft top light. */
export function finish(ctx, seed, tint = 'rgba(58,36,18,0.16)') {
  const rng = seededRng(seed);
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(255,246,224,0.05)' : 'rgba(24,18,28,0.05)';
    ctx.fillRect(rng() * 600, rng() * 600, 1.7, 1.7);
  }
  const v = ctx.createRadialGradient(300, 290, 240, 300, 300, 470);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, tint);
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, 600, 600);
}
