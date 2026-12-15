// The cartographer's desk: every HUD element is a physical object on walnut —
// an engraved brass title plate, a perforated found-ticket stamped with wax
// seals, a brass remaining-dial with a needle, a mechanical score counter,
// brass hint keys, a sand hourglass, luggage-tag buttons on a rail, an atlas
// route map for scene select, and a stamped certificate for the clear screen.
// Stage coordinates throughout (1280 x 800); panels are never squeezed.
import { SCENES } from './differences.js';
import { currentScene, remainingCount } from './game-state.js';
import { BOTTOM_Y, PANEL, PANEL_LEFT_X, PANEL_RIGHT_X, PANEL_Y, STAGE_W } from './layout.js';
import { box, disc, displayLabel, ellipse, label, line, poly, ring, roundBox, star } from './paint-kit.js';

export const INK = '#2b2118';
export const CREAM = '#f3e9d2';
export const BRASS = '#c9a227';
export const BRASS_LIGHT = '#e8c268';
const PARCHMENT = '#efe3c2';
const PARCHMENT_DARK = '#d9c491';
const WAX_RED = '#a31f34';
const ROMAN = ['I', 'II', 'III', 'IV', 'V'];

export function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** Deterministic wobble for hand-drawn edges (no RNG state to leak). */
function wob(i, amp = 3) {
  return Math.sin(i * 12.9898) * amp;
}

function screw(ctx, x, y, r = 4) {
  disc(ctx, x, y, r, '#8a6d1f');
  disc(ctx, x - r * 0.3, y - r * 0.3, r * 0.45, BRASS_LIGHT);
  line(ctx, x - r * 0.7, y + r * 0.4, x + r * 0.7, y - r * 0.4, '#5e4a10', 1.6);
}

/** A blob of sealing wax: irregular disc, darker rim, embossed mark. */
function waxSeal(ctx, x, y, r, fill = WAX_RED, mark = '') {
  ctx.fillStyle = fill;
  ctx.beginPath();
  for (let i = 0; i <= 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const rr = r * (1 + Math.sin(i * 7.3 + x) * 0.09);
    const px = x + Math.cos(a) * rr;
    const py = y + Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ring(ctx, x, y, r * 0.72, 'rgba(0,0,0,0.28)', Math.max(1.4, r * 0.1));
  ring(ctx, x, y, r * 0.72, 'rgba(255,255,255,0.20)', 1.2);
  if (mark) label(ctx, mark, x, y + 1, r * 1.05, '#f7e3c8', 'center', 900);
}

/** Parchment sheet with a deckled (torn) edge and soft shadow. */
function parchment(ctx, x, y, w, h, fill = PARCHMENT) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 5;
  ctx.fillStyle = fill;
  ctx.beginPath();
  const step = 46;
  ctx.moveTo(x + wob(1), y);
  for (let px = x; px <= x + w; px += step) ctx.lineTo(px, y + wob(px, 2.4));
  for (let py = y; py <= y + h; py += step) ctx.lineTo(x + w + wob(py + 9, 2.4), py);
  for (let px = x + w; px >= x; px -= step) ctx.lineTo(px, y + h + wob(px + 4, 2.4));
  for (let py = y + h; py >= y; py -= step) ctx.lineTo(x + wob(py + 2, 2.4), py);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // aged blotches
  for (let i = 0; i < 7; i++) {
    ellipse(ctx, x + ((i * 211) % w), y + ((i * 149) % h), 46, 20, 'rgba(180,140,70,0.05)');
  }
}

/** Engraved brass plate with rivets. */
function brassPlate(ctx, x, y, w, h) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#e8c268');
  g.addColorStop(0.45, '#c9a227');
  g.addColorStop(1, '#96741a');
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;
  roundBox(ctx, x, y, w, h, 8, g);
  ctx.restore();
  ctx.strokeStyle = '#6e5510';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x + 3, y + 3, w - 6, h - 6, 6);
  ctx.stroke();
  screw(ctx, x + 13, y + 13);
  screw(ctx, x + w - 13, y + 13);
  screw(ctx, x + 13, y + h - 13);
  screw(ctx, x + w - 13, y + h - 13);
}

export function drawBackdrop(ctx) {
  // walnut desk: horizontal planks with grain
  const g = ctx.createLinearGradient(0, 0, 0, 800);
  g.addColorStop(0, '#3a281a');
  g.addColorStop(0.5, '#2e1f13');
  g.addColorStop(1, '#21160d');
  box(ctx, 0, 0, STAGE_W, 800, g);
  for (let plank = 0; plank < 8; plank++) {
    const y = plank * 100;
    line(ctx, 0, y, STAGE_W, y, 'rgba(0,0,0,0.55)', 3);
    line(ctx, 0, y + 3, STAGE_W, y + 3, 'rgba(255,214,150,0.06)', 2);
    for (let i = 0; i < 9; i++) {
      const gy = y + 14 + ((i * 37 + plank * 23) % 72);
      ctx.strokeStyle = 'rgba(120,78,40,0.35)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      for (let x = 0; x <= STAGE_W; x += 160) {
        ctx.quadraticCurveTo(x + 80, gy + wob(x + plank * 7 + i, 5), x + 160, gy);
      }
      ctx.stroke();
    }
  }
  // faint survey contour lines wandering across the desk blotter
  ctx.strokeStyle = 'rgba(232,194,104,0.10)';
  ctx.lineWidth = 1.6;
  for (let ringI = 1; ringI <= 4; ringI++) {
    ctx.beginPath();
    ctx.ellipse(640, 404, 210 + ringI * 150, 90 + ringI * 78, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // vignette
  const v = ctx.createRadialGradient(640, 400, 420, 640, 400, 900);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,0.5)');
  box(ctx, 0, 0, STAGE_W, 800, v);
}

/** Perforated ticket: FOUND count plus one wax stamp per difference. */
function drawFoundTicket(ctx, state, scene) {
  const x = 348;
  const y = 12;
  const w = 186;
  const h = 80;
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(-0.014);
  ctx.translate(-w / 2, -h / 2);
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 9;
  ctx.shadowOffsetY = 4;
  roundBox(ctx, 0, 0, w, h, 6, PARCHMENT);
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  // perforation holes down the left stub
  for (let i = 0; i < 6; i++) disc(ctx, 12, 9 + i * 13, 3.4, '#2e1f13');
  ctx.setLineDash([4, 4]);
  line(ctx, 24, 5, 24, h - 5, 'rgba(90,64,32,0.55)', 1.6);
  ctx.setLineDash([]);
  label(ctx, 'FOUND', 58, 24, 14, '#7a5c2e', 'center', 900);
  label(ctx, `${state.found.length}/${scene.differences.length}`, 58, 54, 30, INK, 'center', 900);
  // wax stamps: filled red once found, faint pencil circle while hiding
  const total = scene.differences.length;
  const cols = 6;
  for (let i = 0; i < total; i++) {
    const sx = 102 + (i % cols) * 15.4;
    const sy = total > 6 ? 30 + Math.floor(i / cols) * 24 : 42;
    if (i < state.found.length) {
      waxSeal(ctx, sx, sy, 7.1, WAX_RED);
    } else {
      ring(ctx, sx, sy, 6.4, 'rgba(90,64,32,0.45)', 1.6);
    }
  }
  ctx.restore();
}

/** Brass gauge: needle sweeps as differences remain; number stays huge. */
function drawRemainingDial(ctx, state, scene, t) {
  const cx = 640;
  const cy = 54;
  const r = 49;
  const rem = remainingCount(state);
  const total = scene.differences.length;
  const frac = total === 0 ? 0 : rem / total;
  const pulse = rem <= 2 && state.screen === 'playing' ? 1 + Math.sin(t * 6) * 0.035 : 1;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(pulse, pulse);
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 5;
  disc(ctx, 0, 0, r, '#96741a');
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  const rim = ctx.createLinearGradient(-r, -r, r, r);
  rim.addColorStop(0, BRASS_LIGHT);
  rim.addColorStop(0.5, BRASS);
  rim.addColorStop(1, '#7a5c14');
  disc(ctx, 0, 0, r - 3, rim);
  disc(ctx, 0, 0, r - 10, '#f7efdb');
  ring(ctx, 0, 0, r - 10, '#6e5510', 2);
  // tick arc from -225deg (empty) to 45deg (full), red zone at the low end
  const a0 = Math.PI * 0.75;
  const sweep = Math.PI * 1.5;
  for (let i = 0; i <= total; i++) {
    const a = a0 + sweep * (i / total);
    const inner = r - 19;
    const outer = r - 12;
    line(ctx, Math.cos(a) * inner, Math.sin(a) * inner,
      Math.cos(a) * outer, Math.sin(a) * outer,
      i <= 2 ? WAX_RED : '#7a5c2e', i % 3 === 0 ? 3 : 1.8);
  }
  // needle
  const na = a0 + sweep * frac;
  ctx.save();
  ctx.rotate(na);
  poly(ctx, [[-8, 4.5], [r - 14, 0], [-8, -4.5]], WAX_RED);
  ctx.restore();
  // centre boss carrying the number
  disc(ctx, 0, 2, 27, '#fffaf0');
  ring(ctx, 0, 2, 27, '#6e5510', 2.4);
  label(ctx, String(rem), 0, 3, 42, WAX_RED, 'center', 900);
  // crimson ribbon nameplate across the foot of the dial
  poly(ctx, [[-58, 34], [58, 34], [50, 52], [-50, 52]], WAX_RED);
  poly(ctx, [[-58, 34], [-70, 40], [-58, 52]], '#7c1626');
  poly(ctx, [[58, 34], [70, 40], [58, 52]], '#7c1626');
  label(ctx, 'REMAINING', 0, 44, 15, '#ffe9c9', 'center', 900);
  screw(ctx, -r + 8, 0, 3.4);
  screw(ctx, r - 8, 0, 3.4);
  ctx.restore();
}

/** Mechanical counter: score digits on cream wheels in a brass case. */
function drawScoreCounter(ctx, state) {
  const x = 748;
  const y = 14;
  const w = 198;
  const h = 58;
  brassPlate(ctx, x, y, w, h);
  label(ctx, 'SCORE', x + w / 2, y + 13, 12.5, '#4a3808', 'center', 900);
  const text = state.score.toLocaleString('en-US');
  const slotW = 25;
  const startX = x + w / 2 - (text.length * slotW) / 2;
  [...text].forEach((ch, i) => {
    const sx = startX + i * slotW;
    if (ch !== ',') {
      const g = ctx.createLinearGradient(sx, y + 22, sx, y + 52);
      g.addColorStop(0, '#cbbd97');
      g.addColorStop(0.28, '#fffaf0');
      g.addColorStop(0.72, '#fffaf0');
      g.addColorStop(1, '#cbbd97');
      roundBox(ctx, sx + 1.5, y + 22, slotW - 3, 30, 4, g);
      ctx.strokeStyle = 'rgba(90,64,32,0.6)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(sx + 1.5, y + 22, slotW - 3, 30, 4);
      ctx.stroke();
    }
    label(ctx, ch, sx + slotW / 2, y + 38, 26, INK, 'center', 900);
  });
  if (state.combo >= 2 && state.screen === 'playing') {
    // hanging award ribbon
    const cx = x + w / 2;
    poly(ctx, [[cx - 66, 76], [cx + 66, 76], [cx + 58, 100], [cx + 20, 92], [cx, 102], [cx - 20, 92], [cx - 58, 100]], WAX_RED);
    ctx.strokeStyle = BRASS_LIGHT;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(cx - 66, 76);
    ctx.lineTo(cx + 66, 76);
    ctx.stroke();
    label(ctx, `COMBO x${state.combo}`, cx, 87, 16.5, '#ffe9c9', 'center', 900);
  }
}

/** A brass key: hint token. */
function drawKey(ctx, x, y, s, active) {
  const col = active ? '#a87c10' : 'rgba(122,92,46,0.30)';
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.5);
  ring(ctx, 0, -8 * s, 6.4 * s, col, 3.4 * s);
  line(ctx, 0, -2 * s, 0, 13 * s, col, 3.6 * s);
  line(ctx, 0, 8 * s, 6 * s, 8 * s, col, 3.2 * s);
  line(ctx, 0, 13 * s, 7 * s, 13 * s, col, 3.2 * s);
  ctx.restore();
}

/** Pinned field note: mistake tallies and the hint keys on their ring. */
function drawFieldNote(ctx, state) {
  const x = 958;
  const y = 12;
  const w = 108;
  const h = 80;
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(0.02);
  ctx.translate(-w / 2, -h / 2);
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 4;
  roundBox(ctx, 0, 0, w, h, 4, PARCHMENT);
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  disc(ctx, w / 2, 7, 5, WAX_RED); // drawing pin
  disc(ctx, w / 2 - 1.6, 5.4, 1.8, '#ffb3c0');
  label(ctx, 'MISS', 28, 24, 13, '#7a5c2e', 'center', 900);
  label(ctx, String(state.mistakes), 66, 24, 20, state.mistakes > 0 ? WAX_RED : INK, 'center', 900);
  // tally strokes under the count
  const tallies = Math.min(state.mistakes, 10);
  for (let i = 0; i < tallies; i++) {
    const tx = 22 + (i % 5) * 9;
    const ty = 36 + Math.floor(i / 5) * 11;
    if (i % 5 === 4) line(ctx, tx - 34, ty + 4, tx + 2, ty - 5, WAX_RED, 2.4);
    else line(ctx, tx, ty - 5, tx - 2, ty + 5, WAX_RED, 2.4);
  }
  label(ctx, 'HINT KEYS', w / 2, 57, 11.5, '#7a5c2e', 'center', 900);
  for (let i = 0; i < 3; i++) drawKey(ctx, 30 + i * 26, 71, 0.66, i < state.hintsLeft);
  ctx.restore();
}

/** Hourglass: sand drains top to bottom, reddens as time runs low. */
function drawHourglass(ctx, state, scene, t) {
  const cx = 1128;
  const top = 8;
  const h = 86;
  const ratio = Math.max(0, Math.min(1, state.timeLeft / scene.timeLimit));
  const low = ratio < 0.18;
  const sand = low ? '#e63b5f' : ratio < 0.42 ? '#e8862e' : '#e8b64c';
  if (low && state.screen === 'playing') {
    disc(ctx, cx, top + h / 2, 52 + Math.sin(t * 7) * 4, 'rgba(230,59,95,0.16)');
  }
  // brass caps and pillars
  brassPlate(ctx, cx - 30, top, 60, 11);
  brassPlate(ctx, cx - 30, top + h - 11, 60, 11);
  for (const px of [cx - 26, cx + 26]) {
    line(ctx, px, top + 8, px, top + h - 8, BRASS, 5);
    disc(ctx, px, top + h / 2, 4.6, BRASS_LIGHT);
  }
  // glass bulbs
  const neckY = top + h / 2;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - 21, top + 11);
  ctx.quadraticCurveTo(cx - 21, neckY - 14, cx - 3.4, neckY);
  ctx.quadraticCurveTo(cx - 21, neckY + 14, cx - 21, top + h - 11);
  ctx.lineTo(cx + 21, top + h - 11);
  ctx.quadraticCurveTo(cx + 21, neckY + 14, cx + 3.4, neckY);
  ctx.quadraticCurveTo(cx + 21, neckY - 14, cx + 21, top + 11);
  ctx.closePath();
  ctx.clip();
  box(ctx, cx - 22, top + 10, 44, h - 20, 'rgba(200,225,245,0.16)');
  // upper sand: a shrinking mound above the neck
  const upperH = ratio * 30;
  if (upperH > 1) {
    poly(ctx, [[cx - 19, neckY - 2], [cx + 19, neckY - 2],
      [cx + 19 - ratio * 4, neckY - 2 - upperH], [cx - 19 + ratio * 4, neckY - 2 - upperH]], sand);
    ellipse(ctx, cx, neckY - 2 - upperH, 19 - ratio * 4, 4.4, sand);
  }
  // falling stream
  if (ratio > 0.005 && state.screen === 'playing') {
    line(ctx, cx, neckY, cx, neckY + 24, sand, 2.6);
  }
  // lower sand: a growing cone
  const lowerH = (1 - ratio) * 27;
  if (lowerH > 1) {
    poly(ctx, [[cx - 19, top + h - 11], [cx + 19, top + h - 11], [cx, top + h - 11 - lowerH]], sand);
  }
  // glass highlight
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - 15, top + 16);
  ctx.quadraticCurveTo(cx - 16, neckY - 16, cx - 6, neckY - 4);
  ctx.stroke();
  ctx.restore();
  // clock reading on a small tag beside the glass
  label(ctx, formatTime(state.timeLeft), 1216, 40, 31, low ? '#ff8fab' : CREAM, 'center', 900);
  label(ctx, 'TIME', 1216, 68, 13, '#cbbd97', 'center', 900);
}

export function drawTopHud(ctx, state, t) {
  const scene = currentScene(state);
  // engraved title plate, hung slightly crooked
  ctx.save();
  ctx.translate(178, 38);
  ctx.rotate(-0.012);
  brassPlate(ctx, -160, -27, 320, 54);
  displayLabel(ctx, 'THE MINIATURE ATLAS', 0, 1, 22.5, '#33270a');
  ctx.restore();
  // exhibit tag pinned under the plate
  ctx.save();
  ctx.translate(178, 82);
  ctx.rotate(0.01);
  roundBox(ctx, -152, -13, 304, 26, 4, PARCHMENT);
  disc(ctx, -140, 0, 4.4, WAX_RED);
  label(ctx, `Exhibit ${ROMAN[state.sceneIndex]} · ${scene.short} · ${scene.difficulty}`,
    8, 1, 16, INK, 'center', 800);
  ctx.restore();

  drawFoundTicket(ctx, state, scene);
  drawRemainingDial(ctx, state, scene, t);
  drawScoreCounter(ctx, state);
  drawFieldNote(ctx, state);
  drawHourglass(ctx, state, scene, t);
}

export function bottomButtons() {
  return [
    { id: 'hint', x: 852, y: BOTTOM_Y + 12, w: 128, h: 64, text: 'HINT', key: 'H' },
    { id: 'lens', x: 992, y: BOTTOM_Y + 12, w: 128, h: 64, text: 'LENS', key: 'M' },
    { id: 'restart', x: 1132, y: BOTTOM_Y + 12, w: 124, h: 64, text: 'RESTART', key: 'R' },
  ];
}

/** Luggage tag: parchment, punched hole, string to the rail, slight tilt. */
function luggageTag(ctx, x, y, w, h, tilt, fill = PARCHMENT, string = true) {
  ctx.save();
  ctx.translate(x + w / 2, y);
  ctx.rotate(tilt);
  // string up to the brass rail
  if (string) {
  ctx.strokeStyle = 'rgba(220,190,130,0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 9);
  ctx.quadraticCurveTo(-7, -4, 0, BOTTOM_Y + 6 - y);
  ctx.quadraticCurveTo(7, -4, 0, 9);
  ctx.stroke();
  }
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = fill;
  ctx.beginPath();
  const cut = 13;
  ctx.moveTo(-w / 2 + cut, 0);
  ctx.lineTo(w / 2 - cut, 0);
  ctx.lineTo(w / 2, cut);
  ctx.lineTo(w / 2, h - 6);
  ctx.quadraticCurveTo(w / 2, h, w / 2 - 6, h);
  ctx.lineTo(-w / 2 + 6, h);
  ctx.quadraticCurveTo(-w / 2, h, -w / 2, h - 6);
  ctx.lineTo(-w / 2, cut);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = 'rgba(90,64,32,0.65)';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  // punched hole with brass eyelet
  disc(ctx, 0, 10, 6.4, '#2e1f13');
  ring(ctx, 0, 10, 6.4, BRASS, 2.6);
  ctx.restore();
  ctx.save();
  ctx.translate(x + w / 2, y);
  ctx.rotate(tilt);
  ctx.translate(-w / 2, 0);
  return () => ctx.restore();
}

function tagIcon(ctx, id, x, y, active) {
  const col = active ? '#0f5f56' : '#5a4020';
  if (id === 'hint') {
    drawKey(ctx, x, y, 1.05, true);
  } else if (id === 'lens') {
    ring(ctx, x - 3, y - 4, 11, col, 4);
    disc(ctx, x - 3, y - 4, 9, 'rgba(140,210,225,0.45)');
    line(ctx, x + 5, y + 4, x + 15, y + 15, '#7a4a26', 6);
  } else {
    ctx.strokeStyle = col;
    ctx.lineWidth = 4.4;
    ctx.beginPath();
    ctx.arc(x, y, 11, -0.4, Math.PI * 1.45);
    ctx.stroke();
    poly(ctx, [[x + 15, y - 13], [x + 4, y - 14], [x + 11, y - 3]], col);
  }
}

export function drawBottomBar(ctx, state, lensOn) {
  // brass rail the tags hang from
  const rail = ctx.createLinearGradient(0, BOTTOM_Y + 2, 0, BOTTOM_Y + 10);
  rail.addColorStop(0, BRASS_LIGHT);
  rail.addColorStop(1, '#7a5c14');
  roundBox(ctx, 14, BOTTOM_Y + 2, STAGE_W - 28, 7, 3.5, rail);
  for (const sx of [30, 640, 1250]) screw(ctx, sx, BOTTOM_Y + 5.5, 3.2);

  SCENES.forEach((scene, i) => {
    const x = 24 + i * 162;
    const y = BOTTOM_Y + 12;
    const active = i === state.sceneIndex && state.screen !== 'select';
    const locked = i >= state.unlocked;
    const done = luggageTag(ctx, x, y, 150, 64, (i % 2 === 0 ? -1 : 1) * 0.018,
      active ? '#f7e7bd' : PARCHMENT);
    if (active) {
      ctx.strokeStyle = WAX_RED;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(3, 3, 144, 58, 6);
      ctx.stroke();
    }
    waxSeal(ctx, 24, 36, 13, scene.palette[0], ROMAN[i]);
    label(ctx, scene.short.toUpperCase(), 92, 30, 14.5, INK, 'center', 900);
    if (locked) {
      label(ctx, 'SEALED', 92, 50, 12.5, '#8a6d4a', 'center', 900);
    } else {
      for (let s = 0; s < 3; s++) {
        star(ctx, 58 + s * 21, 50, 9.5, s < state.stars[i] ? '#d98e04' : 'rgba(90,64,32,0.28)');
      }
      label(ctx, scene.difficulty, 124, 50, 10.5, '#7a5c2e', 'center', 900);
    }
    done();
  });

  bottomButtons().forEach((b, i) => {
    const on = b.id === 'lens' && lensOn;
    const done = luggageTag(ctx, b.x, b.y, b.w, b.h, (i % 2 === 0 ? 1 : -1) * 0.02,
      on ? '#bfe6dd' : PARCHMENT);
    tagIcon(ctx, b.id, 25, 38, on);
    label(ctx, b.text, b.w / 2 + 19, 34, 16, INK, 'center', 900);
    label(ctx, `key ${b.key}`, b.w / 2 + 19, 53, 11.5, '#7a5c2e', 'center', 800);
    done();
  });
}

/** Numbered twin rings on both panels; badges are little wax seals. */
export function drawFoundRings(ctx, state, t, freshIndex = -1, freshAge = 9) {
  const scene = currentScene(state);
  state.found.forEach((diffIndex, order) => {
    const d = scene.differences[diffIndex];
    const pop = diffIndex === freshIndex ? 1 + Math.max(0, 0.55 - freshAge * 1.4) : 1;
    for (const panelX of [PANEL_LEFT_X, PANEL_RIGHT_X]) {
      const cx = panelX + d.x;
      const cy = PANEL_Y + d.y;
      ring(ctx, cx, cy, (d.r - 2) * pop, 'rgba(255,250,240,0.95)', 7.5);
      ring(ctx, cx, cy, (d.r - 2) * pop, WAX_RED, 4.2);
      const bx = cx + (d.r - 2) * 0.72 * pop;
      const by = cy - (d.r - 2) * 0.72 * pop;
      waxSeal(ctx, bx, by, 15.5, WAX_RED, String(order + 1));
    }
    if (diffIndex === freshIndex && freshAge < 0.7) {
      for (const panelX of [PANEL_LEFT_X, PANEL_RIGHT_X]) {
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + freshAge * 3;
          const dist = d.r + 6 + freshAge * 46;
          star(ctx, panelX + d.x + Math.cos(a) * dist, PANEL_Y + d.y + Math.sin(a) * dist,
            8 * (1 - freshAge), BRASS_LIGHT, 4);
        }
      }
    }
  });
  void t;
}

/** Pulsing hint rings on both panels, key charm at the top. */
export function drawHintPulse(ctx, state, t) {
  if (state.hintIndex < 0 || state.screen !== 'playing') return;
  const d = currentScene(state).differences[state.hintIndex];
  const wave = (t * 1.6) % 1;
  for (const panelX of [PANEL_LEFT_X, PANEL_RIGHT_X]) {
    const cx = panelX + d.x;
    const cy = PANEL_Y + d.y;
    ring(ctx, cx, cy, d.r + 4 + wave * 26, `rgba(55,224,200,${0.9 - wave * 0.8})`, 6);
    ring(ctx, cx, cy, d.r + 2, '#37e0c8', 4);
    disc(ctx, cx, cy - d.r - 16, 13, '#0f5f56');
    ring(ctx, cx, cy - d.r - 16, 13, BRASS_LIGHT, 2.4);
    label(ctx, '?', cx, cy - d.r - 15, 18, '#eafffa', 'center', 900);
  }
}

/** Floating score / penalty popups, stamped in ink. */
export function drawPopups(ctx, popups) {
  for (const p of popups) {
    const rise = p.age * 44;
    const alpha = Math.max(0, 1 - p.age / 1.15);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(p.x, p.y - rise);
    ctx.rotate(-0.03);
    label(ctx, p.text, 2, 2, p.size || 26, 'rgba(20,12,4,0.9)', 'center', 900);
    label(ctx, p.text, 0, 0, p.size || 26, p.color, 'center', 900);
    ctx.restore();
  }
}

/** Red X marks for recent wrong clicks. */
export function drawWrongMarks(ctx, marks) {
  for (const m of marks) {
    const s = 17 * (1 + Math.max(0, 0.4 - m.age));
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - m.age / 0.9);
    line(ctx, m.x - s, m.y - s, m.x + s, m.y + s, '#fffaf0', 10);
    line(ctx, m.x - s, m.y + s, m.x + s, m.y - s, '#fffaf0', 10);
    line(ctx, m.x - s, m.y - s, m.x + s, m.y + s, '#e63b3b', 6);
    line(ctx, m.x - s, m.y + s, m.x + s, m.y - s, '#e63b3b', 6);
    ctx.restore();
  }
}

// ---- scene select: the atlas route map -------------------------------------

const PIN_POS = [
  { x: 178, y: 392 },
  { x: 418, y: 302 },
  { x: 640, y: 432 },
  { x: 862, y: 302 },
  { x: 1102, y: 392 },
];
const PIN_R = 88;

export function selectRects() {
  return PIN_POS.map((p) => ({ x: p.x - 108, y: p.y - 100, w: 216, h: 306 }));
}

function compassRose(ctx, cx, cy, r) {
  ctx.save();
  ctx.globalAlpha = 0.55;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const long = i % 2 === 0;
    const len = long ? r : r * 0.55;
    poly(ctx, [
      [cx + Math.cos(a) * len, cy + Math.sin(a) * len],
      [cx + Math.cos(a + 0.16) * r * 0.18, cy + Math.sin(a + 0.16) * r * 0.18],
      [cx + Math.cos(a - 0.16) * r * 0.18, cy + Math.sin(a - 0.16) * r * 0.18],
    ], long ? '#8a6d3a' : '#b3985e');
  }
  ring(ctx, cx, cy, r * 0.92, '#8a6d3a', 1.6);
  disc(ctx, cx, cy, 5, '#8a6d3a');
  label(ctx, 'N', cx, cy - r - 13, 17, '#6e551f', 'center', 900);
  ctx.restore();
}

export function drawSceneSelect(ctx, state, paintScene, t) {
  parchment(ctx, 34, 26, STAGE_W - 68, 748);
  // survey contours + graticule on the sheet
  ctx.strokeStyle = 'rgba(122,92,46,0.20)';
  ctx.lineWidth = 1.4;
  for (let i = 1; i <= 4; i++) {
    ctx.beginPath();
    ctx.ellipse(640, 430, 180 + i * 140, 80 + i * 66, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(122,92,46,0.13)';
  for (let x = 134; x < STAGE_W - 60; x += 100) line(ctx, x, 40, x, 760, 'rgba(122,92,46,0.13)', 1.2);
  compassRose(ctx, 1158, 128, 46);
  compassRose(ctx, 122, 672, 34);

  displayLabel(ctx, 'THE MINIATURE ATLAS', STAGE_W / 2, 76, 52, '#33270a');
  line(ctx, 380, 106, 900, 106, '#8a6d3a', 2.4);
  disc(ctx, 368, 106, 4, '#8a6d3a');
  disc(ctx, 912, 106, 4, '#8a6d3a');
  label(ctx, 'five floating dioramas, each exhibited twice — click every quiet change you catch',
    STAGE_W / 2, 132, 19.5, '#5a4626', 'center', 700);
  const totalStars = state.stars.reduce((a, b) => a + b, 0);
  waxSeal(ctx, 150, 96, 34, WAX_RED);
  star(ctx, 150, 88, 13, '#f7e3c8');
  label(ctx, `${totalStars}/15`, 150, 110, 15, '#f7e3c8', 'center', 900);
  label(ctx, 'STARS', 150, 146, 12, '#7a5c2e', 'center', 900);

  // dotted expedition route through the exhibit pins
  ctx.strokeStyle = WAX_RED;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.setLineDash([0.1, 14]);
  ctx.beginPath();
  ctx.moveTo(84, 470);
  PIN_POS.forEach((p, i) => {
    const prev = i === 0 ? { x: 84, y: 470 } : PIN_POS[i - 1];
    ctx.quadraticCurveTo((prev.x + p.x) / 2, Math.min(prev.y, p.y) - 66, p.x, p.y);
  });
  ctx.quadraticCurveTo(1150, 330, 1204, 452);
  ctx.stroke();
  ctx.setLineDash([]);
  label(ctx, '✕', 1206, 462, 24, WAX_RED, 'center', 900);

  SCENES.forEach((scene, i) => {
    const p = PIN_POS[i];
    const locked = i >= state.unlocked;
    // porthole thumbnail in a brass ring, pinned to the map
    ctx.save();
    ctx.shadowColor = 'rgba(60,40,10,0.45)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 6;
    disc(ctx, p.x, p.y, PIN_R + 9, '#7a5c14');
    ctx.restore();
    disc(ctx, p.x, p.y, PIN_R + 6, BRASS);
    ctx.save();
    ctx.beginPath();
    ctx.arc(p.x, p.y, PIN_R, 0, Math.PI * 2);
    ctx.clip();
    ctx.translate(p.x - PIN_R, p.y - PIN_R);
    ctx.scale((PIN_R * 2) / PANEL, (PIN_R * 2) / PANEL);
    paintScene(ctx, scene.id, 0, t);
    ctx.restore();
    ring(ctx, p.x, p.y, PIN_R, '#6e5510', 2.4);
    for (let s = 0; s < 6; s++) {
      const a = (s / 6) * Math.PI * 2 + 0.26;
      screw(ctx, p.x + Math.cos(a) * (PIN_R + 3), p.y + Math.sin(a) * (PIN_R + 3), 3.2);
    }
    if (locked) {
      disc(ctx, p.x, p.y, PIN_R, 'rgba(43,33,24,0.52)');
      waxSeal(ctx, p.x, p.y - 8, 30, WAX_RED);
      label(ctx, '?', p.x, p.y - 7, 30, '#f7e3c8', 'center', 900);
      label(ctx, 'SEALED', p.x, p.y + 40, 17, '#f7e3c8', 'center', 900);
    }
    // catalogue label plate under the pin
    const lw = 204;
    const lx = p.x - lw / 2;
    const ly = p.y + PIN_R + 18;
    ctx.save();
    ctx.translate(p.x, ly);
    ctx.rotate((i % 2 === 0 ? -1 : 1) * 0.012);
    ctx.shadowColor = 'rgba(60,40,10,0.4)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 4;
    roundBox(ctx, -lw / 2, 0, lw, 96, 6, '#f7efdb');
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.strokeStyle = 'rgba(122,92,46,0.8)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-lw / 2, 0, lw, 96, 6);
    ctx.stroke();
    disc(ctx, 0, 8, 4.6, WAX_RED);
    displayLabel(ctx, `${ROMAN[i]}. ${scene.short}`, 0, 30, 20.5, INK);
    roundBox(ctx, -56, 44, 112, 24, 6, scene.palette[0]);
    label(ctx, scene.difficulty, 0, 57, 14, '#ffffff', 'center', 900);
    label(ctx, `${scene.differences.length} changes · ${formatTime(scene.timeLimit)}`,
      -34, 82, 14.5, '#7a5c2e', 'center', 800);
    for (let s = 0; s < 3; s++) {
      star(ctx, 52 + s * 20, 82, 9, s < state.stars[i] ? '#d98e04' : 'rgba(90,64,32,0.28)');
    }
    ctx.restore();
    void lx;
  });
  label(ctx, 'Click an exhibit pin (or press 1-5) · H hint key · M magnifier · wrong clicks cost 5 seconds',
    STAGE_W / 2, 726, 19, '#5a4626', 'center', 800);
}

// ---- clear / fail: stamped certificate and survey notice -------------------

function certificateSheet(ctx, x, y, w, h) {
  parchment(ctx, x, y, w, h, '#f7efdb');
  ctx.strokeStyle = '#8a6d3a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x + 16, y + 16, w - 32, h - 32, 8);
  ctx.stroke();
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(x + 24, y + 24, w - 48, h - 48, 6);
  ctx.stroke();
  for (const [cx, cy] of [[x + 16, y + 16], [x + w - 16, y + 16], [x + 16, y + h - 16], [x + w - 16, y + h - 16]]) {
    disc(ctx, cx, cy, 6, '#8a6d3a');
    disc(ctx, cx, cy, 2.6, '#f7efdb');
  }
}

function tagButton(ctx, x, y, w, h, text, fill, textFill) {
  const done = luggageTag(ctx, x, y, w, h, 0, fill, false);
  label(ctx, text, w / 2, h / 2 + 7, 17.5, textFill, 'center', 900);
  done();
}

export function drawClearOverlay(ctx, state, t) {
  const scene = currentScene(state);
  const b = state.lastBreakdown;
  box(ctx, 0, 0, STAGE_W, 800, 'rgba(16,10,4,0.68)');
  const w = 640;
  const h = 536;
  const x = (STAGE_W - w) / 2;
  const y = 132;
  certificateSheet(ctx, x, y, w, h);
  label(ctx, '· CERTIFICATE OF SURVEY ·', STAGE_W / 2, y + 52, 15, '#8a6d3a', 'center', 900);
  displayLabel(ctx, 'EXHIBIT COMPLETE', STAGE_W / 2, y + 92, 43, WAX_RED);
  label(ctx, scene.name, STAGE_W / 2, y + 130, 20, '#5a4626', 'center', 800);
  // gold-foil stars
  for (let s = 0; s < 3; s++) {
    const bounce = 1 + Math.max(0, Math.sin(t * 4 - s * 0.7)) * 0.08;
    const earned = s < (b ? b.stars : 0);
    star(ctx, STAGE_W / 2 - 86 + s * 86, y + 192, 42 * bounce,
      earned ? '#c9860a' : 'rgba(90,64,32,0.18)');
    if (earned) {
      star(ctx, STAGE_W / 2 - 86 + s * 86, y + 192, 30 * bounce, '#e8a81c');
      star(ctx, STAGE_W / 2 - 86 + s * 86 - 6, y + 184, 13 * bounce, BRASS_LIGHT);
    }
  }
  if (b) {
    const rows = [
      ['Finds + combo', b.base],
      ['Time bonus', b.timeBonus],
      ['No-mistake bonus', b.cleanBonus],
      ['No-hint bonus', b.hintBonus],
    ];
    rows.forEach(([name, val], i) => {
      const ry = y + 262 + i * 40;
      label(ctx, name, x + 96, ry, 20.5, '#5a4626', 'left', 700);
      // dotted ledger leader
      ctx.fillStyle = 'rgba(122,92,46,0.65)';
      for (let dx = x + 330; dx < x + w - 190; dx += 13) disc(ctx, dx, ry + 5, 1.7, 'rgba(122,92,46,0.65)');
      label(ctx, val > 0 ? `+${val.toLocaleString('en-US')}` : '—', x + w - 96, ry, 20.5,
        val > 0 ? '#1e7a4f' : '#b0a890', 'right', 900);
    });
    line(ctx, x + 88, y + 424, x + w - 88, y + 424, '#8a6d3a', 2.6);
    label(ctx, 'TOTAL', x + 96, y + 456, 25, INK, 'left', 900);
    label(ctx, b.total.toLocaleString('en-US'), x + w - 150, y + 456, 34, WAX_RED, 'right', 900);
  }
  // big wax seal overlapping the certificate corner, ribbon tails beneath
  poly(ctx, [[x + w - 118, y + h - 66], [x + w - 88, y + h - 66], [x + w - 96, y + h + 16], [x + w - 110, y + h - 2]], WAX_RED);
  poly(ctx, [[x + w - 76, y + h - 66], [x + w - 48, y + h - 66], [x + w - 44, y + h + 16], [x + w - 64, y + h - 2]], '#7c1626');
  waxSeal(ctx, x + w - 82, y + h - 78, 46, WAX_RED);
  star(ctx, x + w - 82, y + h - 86, 19, '#f7e3c8');
  label(ctx, ROMAN[state.sceneIndex], x + w - 82, y + h - 58, 17, '#f7e3c8', 'center', 900);
  const hasNext = state.sceneIndex < SCENES.length - 1;
  tagButton(ctx, STAGE_W / 2 - 252, y + h - 62, 216, 56, 'ATLAS MAP', PARCHMENT, INK);
  tagButton(ctx, STAGE_W / 2 - 8, y + h - 62, 216, 56,
    hasNext ? 'NEXT EXHIBIT >' : 'PLAY AGAIN', '#f3c6cd', '#6e1220');
}

export function drawFailOverlay(ctx, state) {
  const scene = currentScene(state);
  box(ctx, 0, 0, STAGE_W, 800, 'rgba(16,10,4,0.68)');
  const w = 580;
  const h = 376;
  const x = (STAGE_W - w) / 2;
  const y = 212;
  certificateSheet(ctx, x, y, w, h);
  displayLabel(ctx, "TIME'S UP", STAGE_W / 2, y + 76, 47, WAX_RED);
  label(ctx, scene.name, STAGE_W / 2, y + 122, 20, '#5a4626', 'center', 800);
  label(ctx, `You found ${state.found.length} of ${scene.differences.length} changes.`,
    STAGE_W / 2, y + 172, 24, INK, 'center', 800);
  label(ctx, `${remainingCount(state)} still hiding in the miniature.`,
    STAGE_W / 2, y + 210, 19, '#5a4626', 'center', 700);
  // diagonal rubber stamp
  ctx.save();
  ctx.translate(STAGE_W / 2 + 150, y + 258);
  ctx.rotate(-0.16);
  ctx.globalAlpha = 0.82;
  ctx.strokeStyle = WAX_RED;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.roundRect(-148, -24, 296, 48, 8);
  ctx.stroke();
  label(ctx, 'SURVEY INCOMPLETE', 0, 1, 21, WAX_RED, 'center', 900);
  ctx.restore();
  waxSeal(ctx, x + 74, y + h - 66, 34, WAX_RED, '!');
  tagButton(ctx, STAGE_W / 2 - 226, y + h - 70, 212, 56, 'ATLAS MAP', PARCHMENT, INK);
  tagButton(ctx, STAGE_W / 2 + 14, y + h - 70, 212, 56, 'TRY AGAIN', '#f3c6cd', '#6e1220');
}

/** Click targets on the clear/fail overlays (match the tag buttons). */
export function overlayButtons(state) {
  if (state.screen === 'cleared') {
    return [
      { id: 'scenes', x: STAGE_W / 2 - 252, y: 132 + 536 - 62, w: 216, h: 56 },
      { id: 'next', x: STAGE_W / 2 - 8, y: 132 + 536 - 62, w: 216, h: 56 },
    ];
  }
  if (state.screen === 'failed') {
    return [
      { id: 'scenes', x: STAGE_W / 2 - 226, y: 212 + 376 - 70, w: 212, h: 56 },
      { id: 'retry', x: STAGE_W / 2 + 14, y: 212 + 376 - 70, w: 212, h: 56 },
    ];
  }
  return [];
}
