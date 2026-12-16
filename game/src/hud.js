// The cartographer's desk: every HUD element is a physical object on walnut —
// an engraved brass title plate, a perforated found-ticket stamped with wax
// seals, a brass remaining-dial with a needle, a mechanical score counter,
// brass hint keys, a sand hourglass, luggage-tag buttons on a rail, an atlas
// route map for scene select, and a stamped certificate for the clear screen.
// Stage coordinates throughout (1280 x 800); panels are never squeezed.
import { SCENES } from './differences.js';
import { dailyExhibit } from './daily.js';
import { activeCount, currentScene, remainingCount } from './game-state.js';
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
  label(ctx, 'RESTORED', 58, 24, 12, '#7a5c2e', 'center', 900);
  label(ctx, `${state.found.length}/${activeCount(state)}`, 58, 54, 30, INK, 'center', 900);
  // wax stamps: filled red once restored, faint pencil circle while hiding
  const total = activeCount(state);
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
  const total = activeCount(state);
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
function drawKey(ctx, x, y, s, active, color = null) {
  const col = color || (active ? '#a87c10' : 'rgba(122,92,46,0.30)');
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
  const ratio = Math.max(0, Math.min(1, state.timeLeft / (state.timeLimit || scene.timeLimit)));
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
  displayLabel(ctx, 'THE PAINTED ATLAS', 0, 1, 22.5, '#33270a');
  ctx.restore();
  // exhibit tag pinned under the plate
  ctx.save();
  ctx.translate(178, 82);
  ctx.rotate(0.01);
  roundBox(ctx, -152, -13, 304, 26, 4, PARCHMENT);
  disc(ctx, -140, 0, 4.4, WAX_RED);
  label(ctx, state.mode === 'daily' && state.daily
    ? `DAILY EXHIBIT · ${state.daily.dateKey} · ${scene.short}`
    : `Exhibit ${ROMAN[state.sceneIndex]} · ${scene.short} · ${scene.difficulty}`,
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
    drawKey(ctx, x, y, 1.05, true, active ? '#0f8a7a' : null);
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

/**
 * Earned stars are solid gold with a dark rim and a glint; unearned stars
 * are a bare outline, so a player's record never reads as difficulty.
 */
function earnedStar(ctx, x, y, r, earned) {
  if (earned) {
    star(ctx, x, y, r * 1.22, '#7a4a04');
    star(ctx, x, y, r, '#f2b705');
    star(ctx, x - r * 0.28, y - r * 0.3, r * 0.34, '#ffe9a8');
    return;
  }
  ctx.strokeStyle = 'rgba(122,92,46,0.75)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.stroke();
}

export function drawBottomBar(ctx, state, lensOn, hintOn = false) {
  // brass rail the tags hang from
  const rail = ctx.createLinearGradient(0, BOTTOM_Y + 2, 0, BOTTOM_Y + 10);
  rail.addColorStop(0, BRASS_LIGHT);
  rail.addColorStop(1, '#7a5c14');
  roundBox(ctx, 14, BOTTOM_Y + 2, STAGE_W - 28, 7, 3.5, rail);
  for (const sx of [30, 640, 1250]) screw(ctx, sx, BOTTOM_Y + 5.5, 3.2);

  SCENES.forEach((scene, i) => {
    const x = 24 + i * 162;
    const y = BOTTOM_Y + 12;
    const active = i === state.sceneIndex && state.screen !== 'select' && state.mode !== 'daily';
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
        earnedStar(ctx, 50 + s * 19, 50, 8.8, s < state.stars[i]);
      }
      label(ctx, scene.difficulty, 124, 50, 10, '#7a5c2e', 'center', 900);
    }
    done();
  });

  bottomButtons().forEach((b, i) => {
    const on = (b.id === 'lens' && lensOn) || (b.id === 'hint' && hintOn);
    const done = luggageTag(ctx, b.x, b.y, b.w, b.h, (i % 2 === 0 ? 1 : -1) * 0.02,
      on ? '#bfe6dd' : PARCHMENT);
    if (on) {
      // teal glow matching the active hint ring / lens state
      ctx.save();
      ctx.shadowColor = 'rgba(55,224,200,0.95)';
      ctx.shadowBlur = 14;
      ctx.strokeStyle = '#37e0c8';
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.roundRect(3, 3, b.w - 6, b.h - 6, 7);
      ctx.stroke();
      ctx.restore();
    }
    tagIcon(ctx, b.id, 25, 38, on);
    label(ctx, b.text, b.w / 2 + 19, 34, 16, on ? '#0b3d37' : INK, 'center', 900);
    label(ctx, `key ${b.key}`, b.w / 2 + 19, 53, 11.5, on ? '#0f5f56' : '#7a5c2e', 'center', 900);
    done();
  });

  // engraved caption plate bridging the frames, naming ORIGINAL and ECHO
  brassPlate(ctx, STAGE_W / 2 - 356, BOTTOM_Y - 17, 712, 21);
  label(ctx, state.mode === 'daily' && state.daily
    ? `DAILY EXHIBIT ${state.daily.dateKey} — restore today's ${activeCount(state)} changes in the ECHO.`
    : 'Find each change to restore the right ECHO print to the ORIGINAL.',
    STAGE_W / 2, BOTTOM_Y - 6, 13.5, '#33270a', 'center', 800);
}

const FOUND_RED = '#ff2e1f'; // vivid vermilion: pops on dusk, snow and night alike

/** Big numbered wax-seal badge: white halo, dark rim, bold white numeral. */
function foundBadge(ctx, x, y, r, order) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 3;
  disc(ctx, x, y, r + 4.5, '#fffaf0');
  ctx.restore();
  disc(ctx, x, y, r + 4.5, '#fffaf0');
  ring(ctx, x, y, r + 4.5, '#2a0a0e', 3);
  waxSeal(ctx, x, y, r, FOUND_RED, '');
  ring(ctx, x, y, r * 0.78, 'rgba(255,255,255,0.85)', 2.2);
  label(ctx, String(order), x, y + 1.5, r * 1.18, '#ffffff', 'center', 900);
}

/** Small gold wax seal with a check: this ECHO spot has been restored. */
function restoredSeal(ctx, x, y) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 7;
  ctx.shadowOffsetY = 2;
  disc(ctx, x, y, 16.5, '#fffaf0');
  ctx.restore();
  disc(ctx, x, y, 16.5, '#fffaf0');
  ring(ctx, x, y, 16.5, '#5e4a10', 2.6);
  waxSeal(ctx, x, y, 13, '#d9a521', '');
  // bold white check, readable at thumbnail size
  ctx.save();
  ctx.strokeStyle = '#fffaf0';
  ctx.lineWidth = 4.4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 6.5, y + 0.5);
  ctx.lineTo(x - 1.8, y + 5.2);
  ctx.lineTo(x + 7, y - 5.5);
  ctx.stroke();
  ctx.restore();
}

/**
 * Numbered twin rings on both panels. The discovery moment is deliberately
 * loud — a wide solid vermilion band between a white halo and a dark ink
 * edge, with a red glow — then the ring settles: slimmer and translucent,
 * and after ~3s dashed at alpha ~0.55, so settled rings mark the spot
 * without covering differences still hiding nearby. The number badge stays
 * solid outside the ring's upper-right, leaving the difference itself
 * visible inside; on the ECHO a small gold check-seal at the ring's
 * lower-left certifies the spot has been restored to the original.
 */
export function drawFoundRings(ctx, state, t, freshIndex = -1, freshAge = 9, restoreAges = {}) {
  const scene = currentScene(state);
  state.found.forEach((diffIndex, order) => {
    const d = scene.differences[diffIndex];
    const fresh = diffIndex === freshIndex;
    const age = restoreAges[diffIndex] === undefined
      ? (fresh ? freshAge : 9) : restoreAges[diffIndex];
    // 1 at the discovery pop, easing to 0 as the ring settles
    const s = Math.max(0, 1 - age / 1.6);
    const pop = 1 + Math.max(0, 0.35 - age * 0.9);
    const radius = (d.r + 8 * s) * pop;
    const dashed = age >= 3; // settled: dashed, slim, alpha ~0.55
    for (const panelX of [PANEL_LEFT_X, PANEL_RIGHT_X]) {
      const cx = panelX + d.x;
      const cy = PANEL_Y + d.y;
      ctx.save();
      ctx.globalAlpha = 0.55 + 0.45 * s;
      if (dashed) ctx.setLineDash([15, 11]);
      // soft lift inside the ring, then halo / ink edge / vermilion band;
      // settled bands are slim, the discovery pop (s=1) stays wide and loud
      disc(ctx, cx, cy, radius, `rgba(255,244,224,${0.03 + 0.07 * s})`);
      ring(ctx, cx, cy, radius, `rgba(255,46,31,${0.1 + 0.2 * s})`, 6 + 18 * s);
      ring(ctx, cx, cy, radius, '#2a0a0e', 4.5 + 11 * s);
      ring(ctx, cx, cy, radius, '#fffaf0', 3.6 + 8.9 * s);
      ctx.save();
      ctx.shadowColor = 'rgba(255,46,31,0.9)';
      ctx.shadowBlur = 3 + 13 * s;
      ring(ctx, cx, cy, radius, FOUND_RED, 2.8 + 5.7 * s);
      ctx.restore();
      ring(ctx, cx, cy, radius, FOUND_RED, 2.8 + 5.7 * s);
      ctx.restore();
      // badge stays solid even after the ring settles dashed/translucent
      const bx = cx + radius * 0.76;
      const by = cy - radius * 0.76;
      const badgeR = (17 + 4 * s) * (1 + Math.max(0, 0.25 - age * 0.6));
      foundBadge(ctx, bx, by, badgeR, order + 1);
      // gold check-seal once the ECHO spot has finished restoring (~0.8s)
      if (panelX === PANEL_RIGHT_X && age >= 0.8) {
        restoredSeal(ctx, cx - radius * 0.76, cy + radius * 0.76);
      }
    }
    if (fresh && freshAge < 0.7) {
      for (const panelX of [PANEL_LEFT_X, PANEL_RIGHT_X]) {
        const cx = panelX + d.x;
        const cy = PANEL_Y + d.y;
        // expanding echo ring, fading as it grows
        ring(ctx, cx, cy, d.r + 8 + freshAge * 78,
          `rgba(255,46,31,${0.75 * (1 - freshAge / 0.7)})`, 7 * (1 - freshAge / 0.7) + 1.5);
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + freshAge * 3;
          const dist = d.r + 14 + freshAge * 52;
          star(ctx, cx + Math.cos(a) * dist, cy + Math.sin(a) * dist,
            9 * (1 - freshAge), BRASS_LIGHT, 4);
        }
      }
    }
  });
  void t;
}

/**
 * Pulsing hint rings on both panels, key charm at the top. `lens` is the
 * magnifier's {x, y, r} when it is up (else null): the HINT tag is placed
 * where the glass can never cover its text.
 */
export function drawHintPulse(ctx, state, t, lens = null) {
  if (state.hintIndex < 0 || state.screen !== 'playing') return;
  const d = currentScene(state).differences[state.hintIndex];
  const wave = (t * 1.6) % 1;
  for (const panelX of [PANEL_LEFT_X, PANEL_RIGHT_X]) {
    const cx = panelX + d.x;
    const cy = PANEL_Y + d.y;
    ring(ctx, cx, cy, d.r + 4 + wave * 26, `rgba(55,224,200,${0.9 - wave * 0.8})`, 6);
    // dashed teal, so a hint never reads as a solid vermilion found ring
    ctx.save();
    ctx.setLineDash([13, 9]);
    ctx.lineDashOffset = -t * 34;
    ring(ctx, cx, cy, d.r + 2, '#0b3d37', 8.5);
    ring(ctx, cx, cy, d.r + 2, '#37e0c8', 5);
    ctx.restore();
    // labelled tag on the dashed circle, carrying the same key icon and
    // teal glow as the HINT button below, so the linkage needs no guessing
    const tagW = 230;
    const tagH = 30;
    const clampX = (x) => Math.max(panelX + tagW / 2 + 6,
      Math.min(panelX + PANEL - tagW / 2 - 6, x));
    // candidate tag centres, best first: above the ring, below it, beside
    // it, then clear above the lens glass. First spot the lens (plus its
    // PAST VIEW tag above it) cannot cover wins.
    const candidates = [
      { x: clampX(cx), y: Math.max(PANEL_Y + tagH / 2 + 6, cy - d.r - 22) },
      { x: clampX(cx), y: Math.min(PANEL_Y + PANEL - tagH / 2 - 6, cy + d.r + 22) },
      { x: clampX(cx - d.r - tagW / 2 - 16), y: cy },
      { x: clampX(cx + d.r + tagW / 2 + 16), y: cy },
    ];
    if (lens) {
      candidates.push({ x: clampX(cx), y: lens.y - lens.r - tagH / 2 - 58 });
      candidates.push({ x: clampX(cx), y: lens.y + lens.r + tagH / 2 + 46 });
    }
    const clearOfLens = (c) => {
      if (!lens) return true;
      const nx = Math.max(c.x - tagW / 2, Math.min(c.x + tagW / 2, lens.x));
      const ny = Math.max(c.y - tagH / 2, Math.min(c.y + tagH / 2, lens.y));
      if (Math.hypot(nx - lens.x, ny - lens.y) < lens.r + 14) return false;
      // the lens carries its own tag above the glass; keep clear of that too
      return Math.abs(c.y - (lens.y - lens.r - 24)) > tagH + 4
        || Math.abs(c.x - lens.x) > tagW / 2 + 92;
    };
    const spot = candidates.find((c) => c.y >= PANEL_Y + tagH / 2 + 2
      && c.y <= PANEL_Y + PANEL - tagH / 2 - 2 && clearOfLens(c)) || candidates[0];
    const tx = spot.x;
    const ty = spot.y;
    const displaced = Math.abs(ty - (cy - d.r - 22)) > 4 || Math.abs(tx - clampX(cx)) > 4;
    if (displaced) {
      // dotted teal leader from the tag back to the hinted ring
      ctx.save();
      ctx.strokeStyle = 'rgba(55,224,200,0.85)';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.setLineDash([1, 8]);
      ctx.beginPath();
      ctx.moveTo(tx, ty + (ty < cy ? tagH / 2 : -tagH / 2));
      ctx.lineTo(cx, cy + (ty < cy ? -d.r - 4 : d.r + 4));
      ctx.stroke();
      ctx.restore();
    }
    ctx.save();
    ctx.shadowColor = 'rgba(55,224,200,0.9)';
    ctx.shadowBlur = 13;
    roundBox(ctx, tx - tagW / 2, ty - tagH / 2, tagW, tagH, 9, '#0f5f56');
    ctx.restore();
    ctx.strokeStyle = '#37e0c8';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(tx - tagW / 2, ty - tagH / 2, tagW, tagH, 9);
    ctx.stroke();
    const px = Math.max(tx - tagW / 2 + 18, Math.min(tx + tagW / 2 - 18, cx));
    if (ty <= cy) {
      poly(ctx, [[px - 7, ty + tagH / 2 - 1], [px + 7, ty + tagH / 2 - 1], [px, ty + tagH / 2 + 9]], '#0f5f56');
    } else {
      poly(ctx, [[px - 7, ty - tagH / 2 + 1], [px + 7, ty - tagH / 2 + 1], [px, ty - tagH / 2 - 9]], '#0f5f56');
    }
    drawKey(ctx, tx - tagW / 2 + 17, ty, 0.78, true, '#37e0c8');
    label(ctx, 'HINT — look here', tx + 4, ty + 1, 15.5, '#eafffa', 'center', 900);
    // key chip matching the button's "key H"
    roundBox(ctx, tx + tagW / 2 - 30, ty - 10, 20, 20, 4, '#eafffa');
    label(ctx, 'H', tx + tagW / 2 - 20, ty + 1, 14, '#0b3d37', 'center', 900);
  }
  // dotted teal connector from the ECHO hint ring down to the HINT button,
  // so the ring plainly belongs to that button/key
  const hx = PANEL_RIGHT_X + d.x;
  const hy = PANEL_Y + d.y + d.r + 8;
  const btn = bottomButtons()[0];
  ctx.save();
  ctx.strokeStyle = 'rgba(55,224,200,0.75)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.setLineDash([1, 9]);
  ctx.beginPath();
  ctx.moveTo(hx, hy);
  ctx.quadraticCurveTo(hx, BOTTOM_Y - 6, btn.x + btn.w / 2, btn.y - 2);
  ctx.stroke();
  ctx.restore();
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

  displayLabel(ctx, 'THE PAINTED ATLAS', STAGE_W / 2, 76, 52, '#33270a');
  line(ctx, 380, 106, 900, 106, '#8a6d3a', 2.4);
  disc(ctx, 368, 106, 4, '#8a6d3a');
  disc(ctx, 912, 106, 4, '#8a6d3a');
  label(ctx, 'five painted exhibits, each shown twice — find every change to restore the echo',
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
      label(ctx, 'SEALED', p.x, p.y + 38, 17, '#f7e3c8', 'center', 900);
      label(ctx, 'clear previous first', p.x, p.y + 60, 12.5, '#f7e3c8', 'center', 800);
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
    if (locked) {
      label(ctx, 'Clear the previous exhibit first', 0, 82, 13.5, WAX_RED, 'center', 900);
    } else {
      label(ctx, `${scene.differences.length} changes · ${formatTime(scene.timeLimit)}`,
        -34, 82, 14.5, '#7a5c2e', 'center', 800);
      for (let s = 0; s < 3; s++) {
        earnedStar(ctx, 52 + s * 20, 82, 9, s < state.stars[i]);
      }
    }
    ctx.restore();
    void lx;
  });
  drawDailyPlaque(ctx, state);
  drawCasebookTag(ctx, state);
  label(ctx, 'Click an exhibit pin (or press 1-5)',
    STAGE_W / 2, 662, 18, '#5a4626', 'center', 800);
  label(ctx, 'H hint · M lens · wrong click costs 5s',
    STAGE_W / 2, 690, 16.5, '#5a4626', 'center', 700);
}

/** Click targets on the route map besides the exhibit pins. */
export function selectButtons() {
  return [
    { id: 'casebook', x: 44, y: 632, w: 352, h: 92 },
    { id: 'daily', x: 884, y: 632, w: 352, h: 92 },
  ];
}

/** Brass plaque in the map's corner: today's date-seeded exhibit. */
function drawDailyPlaque(ctx, state) {
  const daily = dailyExhibit();
  const scene = SCENES[daily.sceneIndex];
  const b = selectButtons()[1];
  brassPlate(ctx, b.x, b.y, b.w, b.h);
  // calendar leaf pinned to the plaque
  roundBox(ctx, b.x + 22, b.y + 16, 60, 60, 5, '#f7efdb');
  roundBox(ctx, b.x + 22, b.y + 16, 60, 17, 5, WAX_RED);
  label(ctx, daily.dateKey.slice(8), b.x + 52, b.y + 54, 30, INK, 'center', 900);
  label(ctx, daily.dateKey.slice(0, 7), b.x + 52, b.y + 24.5, 11, '#f7e3c8', 'center', 900);
  const done = state.dailyCleared === daily.dateKey;
  label(ctx, done ? 'DAILY EXHIBIT ✓ RESTORED' : 'DAILY EXHIBIT',
    b.x + 98, b.y + 30, 21, '#33270a', 'left', 900);
  label(ctx, `${daily.dateKey} · ${scene.short} · ${daily.active.length} changes`,
    b.x + 98, b.y + 55, 16.5, '#5a4626', 'left', 800);
  label(ctx, 'new page every day · click to play',
    b.x + 98, b.y + 76, 14, '#6e551f', 'left', 700);
}

/** Parchment book tag in the opposite corner: the traveller's casebook. */
function drawCasebookTag(ctx, state) {
  const b = selectButtons()[0];
  const done = luggageTag(ctx, b.x, b.y, b.w, b.h, -0.012, '#f7e7bd', false);
  // little bound journal with a wax seal on its cover
  roundBox(ctx, 26, 18, 52, 58, 4, '#5d3a1e');
  roundBox(ctx, 32, 18, 46, 58, 4, '#7a4a26');
  line(ctx, 40, 24, 40, 70, '#e8c268', 2.4);
  waxSeal(ctx, 58, 47, 14, WAX_RED);
  star(ctx, 58, 47, 6.5, '#f7e3c8');
  const totalStars = state.stars.reduce((a, c) => a + c, 0);
  const cleared = state.stars.filter((v) => v > 0).length;
  label(ctx, 'CASEBOOK', 96, 34, 22, INK, 'left', 900);
  label(ctx, `traveller's journal · ${cleared}/5 · ${totalStars}/15 stars`,
    96, 58, 15, '#5a4626', 'left', 800);
  label(ctx, 'click to read the diary pages', 96, 78, 14.5, '#7a5c2e', 'left', 700);
  done();
}

// ---- clear / fail: stamped certificate and survey notice -------------------

/** Diary fragments unlocked per exhibit, tied to that scene's changes. */
const JOURNAL = {
  harbor: [
    'The beam came back first, sweeping the bay gold. By dusk',
    'the inn roof was vermilion again, and Pier 9 knew its name.',
  ],
  shrine: [
    'Snow, and the banner white once more. The bell that never',
    'hung there is gone; the steps count 124 up to the gate.',
  ],
  festival: [
    'The great lantern burns vermilion, the drum has its crest',
    'back, and above the stalls a cat has quietly come home.',
  ],
  riverside: [
    'Rain on the bridge, umbrellas in their true colours. The',
    'willow leans over the water again; the duck has drifted off.',
  ],
  observatory: [
    'The moon thinned to a crescent, the telescope swung back',
    'to its star, and the cottage cat resumed its roof. ALT 840.',
  ],
};



/** Click target that closes the casebook (matches its tag button). */
export function casebookCloseRect() {
  return { x: STAGE_W / 2 - 110, y: 694, w: 220, h: 52 };
}

/**
 * The casebook: the traveller's journal as a record layer. Every exhibit
 * keeps a page — its stars, its restored count, and the diary fragment
 * clearing it unlocks. Uncleared pages stay sealed under wax.
 */
export function drawCasebook(ctx, state) {
  box(ctx, 0, 0, STAGE_W, 800, 'rgba(16,10,4,0.72)');
  const x = 130;
  const y = 40;
  const w = STAGE_W - 260;
  const h = 720;
  certificateSheet(ctx, x, y, w, h);
  // stitched spine down the left edge
  for (let sy = y + 34; sy < y + h - 24; sy += 34) {
    line(ctx, x + 30, sy, x + 42, sy + 12, 'rgba(122,92,46,0.8)', 2.6);
  }
  displayLabel(ctx, 'CASEBOOK', STAGE_W / 2, y + 52, 40, '#33270a');
  const totalStars = state.stars.reduce((a, c) => a + c, 0);
  const cleared = state.stars.filter((v) => v > 0).length;
  const restoredTotal = SCENES.reduce(
    (a, scene, i) => a + (state.stars[i] > 0 ? scene.differences.length : 0), 0);
  const changesTotal = SCENES.reduce((a, scene) => a + scene.differences.length, 0);
  label(ctx,
    `the traveller's journal · ${cleared}/5 exhibits restored · ` +
    `${restoredTotal}/${changesTotal} changes · ${totalStars}/15 stars`,
    STAGE_W / 2, y + 88, 17, '#5a4626', 'center', 800);
  line(ctx, x + 90, y + 104, x + w - 90, y + 104, '#8a6d3a', 2.2);

  SCENES.forEach((scene, i) => {
    const ry = y + 122 + i * 102;
    const open = state.stars[i] > 0;
    waxSeal(ctx, x + 92, ry + 34, 27, open ? scene.palette[0] : '#8a7a5e', ROMAN[i]);
    label(ctx, `${scene.name}`, x + 140, ry + 16, 20, INK, 'left', 900);
    label(ctx, scene.difficulty, x + 140, ry + 40, 13, '#7a5c2e', 'left', 900);
    for (let st = 0; st < 3; st++) {
      earnedStar(ctx, x + 238 + st * 26, ry + 40, 11, st < state.stars[i]);
    }
    label(ctx, open
      ? `restored ${scene.differences.length}/${scene.differences.length}`
      : `restored 0/${scene.differences.length}`,
      x + w - 70, ry + 16, 16, open ? '#1e7a4f' : '#8a7a5e', 'right', 900);
    if (open) {
      const frag = JOURNAL[scene.id];
      ctx.fillStyle = '#4a3a20';
      ctx.font = 'italic 600 16.5px Georgia, "Times New Roman", serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(frag[0], x + 140, ry + 66);
      ctx.fillText(frag[1], x + 140, ry + 88);
    } else {
      waxSeal(ctx, x + 152, ry + 74, 12, WAX_RED);
      label(ctx, 'Sealed — clear this exhibit to read the page.',
        x + 176, ry + 74, 16, '#8a6d4a', 'left', 800);
    }
    if (i < SCENES.length - 1) {
      ctx.save();
      ctx.setLineDash([4, 6]);
      line(ctx, x + 90, ry + 102, x + w - 90, ry + 102, 'rgba(122,92,46,0.55)', 1.6);
      ctx.restore();
    }
  });

  const close = casebookCloseRect();
  tagButton(ctx, close.x, close.y, close.w, close.h, 'CLOSE · Esc', '#f3c6cd', '#6e1220');
}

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
  const h = 576;
  const x = (STAGE_W - w) / 2;
  const y = 104;
  certificateSheet(ctx, x, y, w, h);
  label(ctx, '· CERTIFICATE OF SURVEY ·', STAGE_W / 2, y + 52, 15, '#8a6d3a', 'center', 900);
  displayLabel(ctx, 'EXHIBIT COMPLETE', STAGE_W / 2, y + 92, 43, WAX_RED);
  label(ctx, state.mode === 'daily' && state.daily
    ? `Daily Exhibit ${state.daily.dateKey} · ${scene.name}` : scene.name,
    STAGE_W / 2, y + 130, 20, '#5a4626', 'center', 800);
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
      const ry = y + 244 + i * 37;
      label(ctx, name, x + 96, ry, 20.5, '#5a4626', 'left', 700);
      // dotted ledger leader
      ctx.fillStyle = 'rgba(122,92,46,0.65)';
      for (let dx = x + 330; dx < x + w - 190; dx += 13) disc(ctx, dx, ry + 5, 1.7, 'rgba(122,92,46,0.65)');
      label(ctx, val > 0 ? `+${val.toLocaleString('en-US')}` : '—', x + w - 96, ry, 20.5,
        val > 0 ? '#1e7a4f' : '#b0a890', 'right', 900);
    });
    line(ctx, x + 88, y + 388, x + w - 88, y + 388, '#8a6d3a', 2.6);
    label(ctx, 'TOTAL', x + 96, y + 418, 25, INK, 'left', 900);
    label(ctx, b.total.toLocaleString('en-US'), x + w - 150, y + 418, 34, WAX_RED, 'right', 900);
  }
  // traveller's journal fragment, pasted under the ledger
  const journal = JOURNAL[scene.id];
  if (journal) {
    const jx = x + 64;
    const jy = y + 436;
    const jw = w - 128;
    roundBox(ctx, jx, jy, jw, 72, 6, '#efe0bd');
    ctx.save();
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = 'rgba(122,92,46,0.75)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(jx + 5, jy + 5, jw - 10, 62, 5);
    ctx.stroke();
    ctx.restore();
    label(ctx, "FROM THE TRAVELLER'S JOURNAL", jx + 28, jy + 16, 11.5, '#8a6d3a', 'left', 900);
    ctx.fillStyle = '#4a3a20';
    ctx.font = 'italic 600 15.5px Georgia, "Times New Roman", serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(journal[0], jx + 28, jy + 36);
    ctx.fillText(journal[1], jx + 28, jy + 55);
  }
  // big wax seal overlapping the certificate corner, ribbon tails beneath
  poly(ctx, [[x + w - 118, y + h - 66], [x + w - 88, y + h - 66], [x + w - 96, y + h + 16], [x + w - 110, y + h - 2]], WAX_RED);
  poly(ctx, [[x + w - 76, y + h - 66], [x + w - 48, y + h - 66], [x + w - 44, y + h + 16], [x + w - 64, y + h - 2]], '#7c1626');
  waxSeal(ctx, x + w - 82, y + h - 78, 46, WAX_RED);
  star(ctx, x + w - 82, y + h - 86, 19, '#f7e3c8');
  label(ctx, ROMAN[state.sceneIndex], x + w - 82, y + h - 58, 17, '#f7e3c8', 'center', 900);
  const hasNext = state.mode !== 'daily' && state.sceneIndex < SCENES.length - 1;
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
  label(ctx, `You found ${state.found.length} of ${activeCount(state)} changes.`,
    STAGE_W / 2, y + 172, 24, INK, 'center', 800);
  label(ctx, `${remainingCount(state)} still hiding in the painting.`,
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
      { id: 'scenes', x: STAGE_W / 2 - 252, y: 104 + 576 - 62, w: 216, h: 56 },
      { id: 'next', x: STAGE_W / 2 - 8, y: 104 + 576 - 62, w: 216, h: 56 },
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
