// Shared flat-illustration brushes for every scene painter.
// All coordinates are panel space: 600 x 600, origin top-left.

/** Deterministic RNG so both panels (and every screenshot) match exactly. */
export function seededRng(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function disc(ctx, x, y, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function ring(ctx, x, y, r, stroke, width) {
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
}

export function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fill();
}

export function box(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

export function roundBox(ctx, x, y, w, h, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

export function line(ctx, x1, y1, x2, y2, stroke, width) {
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

export function poly(ctx, points, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

export function label(ctx, text, x, y, size, fill, align = 'center', weight = 800) {
  ctx.fillStyle = fill;
  ctx.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

/** Museum display lettering: serif face for titles and brass plaques. */
export function displayLabel(ctx, text, x, y, size, fill, align = 'center', weight = 700) {
  ctx.fillStyle = fill;
  ctx.font = `${weight} ${size}px Georgia, "Times New Roman", serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

/** A hanging shop sign: board, border, one or two lines of text. */
export function signBoard(ctx, x, y, w, h, board, edge, lines) {
  roundBox(ctx, x - w / 2, y - h / 2, w, h, 8, board);
  ctx.strokeStyle = edge;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - h / 2, w, h, 8);
  ctx.stroke();
  const step = h / (lines.length + 0.4);
  lines.forEach((ln, i) => {
    label(ctx, ln.text, x, y - h / 2 + step * (i + 0.72), ln.size, ln.fill);
  });
}

/** Round wall clock with hands at hour:minute. */
export function wallClock(ctx, x, y, r, hour, minute, face = '#fff8e7', rim = '#243b53') {
  disc(ctx, x, y, r, rim);
  disc(ctx, x, y, r - 5, face);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    disc(ctx, x + Math.sin(a) * (r - 11), y - Math.cos(a) * (r - 11), 2.2, rim);
  }
  const ha = ((hour % 12) + minute / 60) / 12 * Math.PI * 2;
  const ma = minute / 60 * Math.PI * 2;
  line(ctx, x, y, x + Math.sin(ha) * (r - 16), y - Math.cos(ha) * (r - 16), rim, 5);
  line(ctx, x, y, x + Math.sin(ma) * (r - 9), y - Math.cos(ma) * (r - 9), '#e63b5f', 3.5);
  disc(ctx, x, y, 4, rim);
}

export function star(ctx, x, y, r, fill, points = 5) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

export function cloud(ctx, x, y, s, fill) {
  ellipse(ctx, x, y, 34 * s, 15 * s, fill);
  ellipse(ctx, x - 24 * s, y + 5 * s, 24 * s, 12 * s, fill);
  ellipse(ctx, x + 26 * s, y + 5 * s, 26 * s, 13 * s, fill);
  ellipse(ctx, x + 2 * s, y - 9 * s, 24 * s, 15 * s, fill);
}

/** Simple standing person: head, body, legs. */
export function person(ctx, x, y, s, shirt, pants, skin = '#f2c29b') {
  disc(ctx, x, y - 34 * s, 9 * s, skin);
  roundBox(ctx, x - 10 * s, y - 26 * s, 20 * s, 30 * s, 7 * s, shirt);
  box(ctx, x - 9 * s, y + 2 * s, 7 * s, 22 * s, pants);
  box(ctx, x + 2 * s, y + 2 * s, 7 * s, 22 * s, pants);
}

export function pineTree(ctx, x, y, s, green = '#1e7a4f', trunk = '#6b4226') {
  box(ctx, x - 4 * s, y - 14 * s, 8 * s, 16 * s, trunk);
  poly(ctx, [[x, y - 78 * s], [x - 24 * s, y - 34 * s], [x + 24 * s, y - 34 * s]], green);
  poly(ctx, [[x, y - 58 * s], [x - 28 * s, y - 12 * s], [x + 28 * s, y - 12 * s]], green);
}

export function verticalGradient(ctx, y0, y1, stops) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}
