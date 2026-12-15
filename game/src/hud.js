// HUD, scene-select screen, clear/fail overlays, found rings and popups.
// Everything here draws in stage coordinates (1280 x 800).
import { SCENES } from './differences.js';
import { currentScene, remainingCount } from './game-state.js';
import { BOTTOM_Y, PANEL, PANEL_LEFT_X, PANEL_RIGHT_X, PANEL_Y, STAGE_W } from './layout.js';
import { box, disc, label, line, ring, roundBox, star } from './paint-kit.js';

export const INK = '#17324a';
export const CREAM = '#fff8e7';

export function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function drawBackdrop(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, 800);
  g.addColorStop(0, '#0f3a52');
  g.addColorStop(0.55, '#0e5a63');
  g.addColorStop(1, '#0b4453');
  box(ctx, 0, 0, STAGE_W, 800, g);
  // faint confetti dots so the frame itself feels festive
  const cols = ['rgba(255,210,63,0.16)', 'rgba(255,93,143,0.16)', 'rgba(55,224,200,0.16)'];
  for (let i = 0; i < 60; i++) {
    const x = (i * 173) % STAGE_W;
    const y = (i * 97) % 800;
    disc(ctx, x, y, 3.2, cols[i % 3]);
  }
}

function pill(ctx, x, y, w, h, fill) {
  roundBox(ctx, x, y, w, h, h / 2, fill);
}

export function drawTopHud(ctx, state, t) {
  const scene = currentScene(state);
  // title block
  label(ctx, 'LANTERN ECHOES', 28, 30, 27, '#ffd23f', 'left', 900);
  label(ctx, `${state.sceneIndex + 1} · ${scene.name} · ${scene.difficulty}`, 28, 62, 17, '#cdeef5', 'left', 700);

  // FOUND counter
  pill(ctx, 356, 16, 168, 62, 'rgba(255,248,231,0.96)');
  label(ctx, 'FOUND', 440, 34, 15, '#7a6a4a');
  label(ctx, `${state.found.length} / ${scene.differences.length}`, 440, 60, 28, INK, 'center', 900);

  // REMAINING — the biggest number on screen
  const rem = remainingCount(state);
  const pulse = rem <= 2 && state.screen === 'playing' ? 1 + Math.sin(t * 6) * 0.03 : 1;
  ctx.save();
  ctx.translate(640, 47);
  ctx.scale(pulse, pulse);
  pill(ctx, -104, -36, 208, 72, '#e63b5f');
  ctx.strokeStyle = '#ffd23f';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(-104, -36, 208, 72, 36);
  ctx.stroke();
  label(ctx, 'REMAINING', 0, -16, 16, '#ffe3ec');
  label(ctx, String(rem), 0, 14, 40, '#ffffff', 'center', 900);
  ctx.restore();

  // score + combo
  pill(ctx, 756, 16, 196, 62, 'rgba(255,248,231,0.96)');
  label(ctx, 'SCORE', 854, 34, 15, '#7a6a4a');
  label(ctx, state.score.toLocaleString('en-US'), 854, 60, 27, INK, 'center', 900);
  if (state.combo >= 2 && state.screen === 'playing') {
    pill(ctx, 792, 84, 124, 30, '#ff7b1c');
    label(ctx, `COMBO x${state.combo}`, 854, 100, 17, '#ffffff', 'center', 900);
  }

  // mistakes + hints
  label(ctx, `MISS ${state.mistakes}`, 1010, 28, 18, state.mistakes > 0 ? '#ffb3c9' : '#cdeef5', 'center', 800);
  label(ctx, 'HINTS', 1010, 52, 13, '#cdeef5');
  for (let i = 0; i < 3; i++) {
    const x = 978 + i * 32;
    disc(ctx, x, 74, 10, i < state.hintsLeft ? '#ffd23f' : 'rgba(255,255,255,0.25)');
    if (i < state.hintsLeft) label(ctx, '!', x, 75, 14, INK, 'center', 900);
  }

  // timer: segmented bar, green -> amber -> red, with the clock beside it
  const ratio = Math.max(0, state.timeLeft / scene.timeLimit);
  const barX = 1086;
  const barW = 166;
  label(ctx, formatTime(state.timeLeft), barX + barW / 2, 30, 30,
    ratio < 0.18 ? '#ff8fab' : '#ffffff', 'center', 900);
  const segs = 12;
  for (let i = 0; i < segs; i++) {
    const on = ratio * segs > i;
    const col = ratio < 0.18 ? '#e63b5f' : ratio < 0.42 ? '#ffb703' : '#2fbf71';
    roundBox(ctx, barX + i * (barW / segs), 52, barW / segs - 3, 16, 4,
      on ? col : 'rgba(255,255,255,0.18)');
  }
  label(ctx, 'TIME', barX + barW / 2, 82, 13, '#cdeef5');
}

export function bottomButtons() {
  return [
    { id: 'hint', x: 852, y: BOTTOM_Y + 14, w: 128, h: 52, text: 'HINT (H)' },
    { id: 'lens', x: 992, y: BOTTOM_Y + 14, w: 128, h: 52, text: 'LENS (M)' },
    { id: 'restart', x: 1132, y: BOTTOM_Y + 14, w: 124, h: 52, text: 'RESTART' },
  ];
}

export function drawBottomBar(ctx, state, lensOn) {
  // scene chips with stars
  SCENES.forEach((scene, i) => {
    const x = 24 + i * 162;
    const active = i === state.sceneIndex && state.screen !== 'select';
    const locked = i >= state.unlocked;
    roundBox(ctx, x, BOTTOM_Y + 10, 150, 60, 14, active ? '#ffd23f' : 'rgba(255,248,231,0.92)');
    if (active) {
      ctx.strokeStyle = '#e63b5f';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(x, BOTTOM_Y + 10, 150, 60, 14);
      ctx.stroke();
    }
    label(ctx, `${i + 1} ${scene.short.toUpperCase()}`, x + 75, BOTTOM_Y + 30, 14.5, INK, 'center', 900);
    if (locked) {
      label(ctx, 'LOCKED', x + 75, BOTTOM_Y + 54, 14, '#8a7a5a', 'center', 800);
    } else {
      for (let s = 0; s < 3; s++) {
        star(ctx, x + 32 + s * 23, BOTTOM_Y + 54, 10, s < state.stars[i] ? '#ffb703' : 'rgba(23,50,74,0.22)');
      }
      label(ctx, scene.difficulty, x + 116, BOTTOM_Y + 54, 11.5, '#7a6a4a', 'center', 800);
    }
  });
  for (const b of bottomButtons()) {
    const on = b.id === 'lens' && lensOn;
    roundBox(ctx, b.x, b.y, b.w, b.h, 14, on ? '#37e0c8' : '#17324a');
    ctx.strokeStyle = 'rgba(255,248,231,0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(b.x, b.y, b.w, b.h, 14);
    ctx.stroke();
    label(ctx, b.text, b.x + b.w / 2, b.y + b.h / 2 + 1, 18, on ? INK : CREAM, 'center', 900);
  }
}

/** Numbered twin rings on both panels for every found difference. */
export function drawFoundRings(ctx, state, t, freshIndex = -1, freshAge = 9) {
  const scene = currentScene(state);
  state.found.forEach((diffIndex, order) => {
    const d = scene.differences[diffIndex];
    const pop = diffIndex === freshIndex ? 1 + Math.max(0, 0.55 - freshAge * 1.4) : 1;
    for (const panelX of [PANEL_LEFT_X, PANEL_RIGHT_X]) {
      const cx = panelX + d.x;
      const cy = PANEL_Y + d.y;
      ring(ctx, cx, cy, (d.r - 2) * pop, 'rgba(255,255,255,0.95)', 7);
      ring(ctx, cx, cy, (d.r - 2) * pop, '#e63b5f', 4);
      // numbered badge at the ring's top-right
      const bx = cx + (d.r - 2) * 0.72 * pop;
      const by = cy - (d.r - 2) * 0.72 * pop;
      disc(ctx, bx, by, 15, '#ffd23f');
      ring(ctx, bx, by, 15, '#e63b5f', 3);
      label(ctx, String(order + 1), bx, by + 1, 17, INK, 'center', 900);
    }
    // sparkles around a fresh find
    if (diffIndex === freshIndex && freshAge < 0.7) {
      for (const panelX of [PANEL_LEFT_X, PANEL_RIGHT_X]) {
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + freshAge * 3;
          const dist = d.r + 6 + freshAge * 46;
          star(ctx, panelX + d.x + Math.cos(a) * dist, PANEL_Y + d.y + Math.sin(a) * dist,
            8 * (1 - freshAge), '#ffd23f', 4);
        }
      }
    }
  });
  void t;
}

/** Pulsing hint rings on both panels. */
export function drawHintPulse(ctx, state, t) {
  if (state.hintIndex < 0 || state.screen !== 'playing') return;
  const d = currentScene(state).differences[state.hintIndex];
  const wave = (t * 1.6) % 1;
  for (const panelX of [PANEL_LEFT_X, PANEL_RIGHT_X]) {
    const cx = panelX + d.x;
    const cy = PANEL_Y + d.y;
    ring(ctx, cx, cy, d.r + 4 + wave * 26, `rgba(55,224,200,${0.9 - wave * 0.8})`, 6);
    ring(ctx, cx, cy, d.r + 2, '#37e0c8', 4);
    label(ctx, '?', cx, cy - d.r - 18, 26, '#37e0c8', 'center', 900);
  }
}

/** Floating score / penalty popups: {x, y, text, color, age} in stage coords. */
export function drawPopups(ctx, popups) {
  for (const p of popups) {
    const rise = p.age * 44;
    const alpha = Math.max(0, 1 - p.age / 1.15);
    ctx.save();
    ctx.globalAlpha = alpha;
    label(ctx, p.text, p.x + 2, p.y - rise + 2, p.size || 26, 'rgba(23,50,74,0.85)', 'center', 900);
    label(ctx, p.text, p.x, p.y - rise, p.size || 26, p.color, 'center', 900);
    ctx.restore();
  }
}

/** Red X marks for recent wrong clicks: {x, y, age} in stage coords. */
export function drawWrongMarks(ctx, marks) {
  for (const m of marks) {
    const s = 17 * (1 + Math.max(0, 0.4 - m.age));
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - m.age / 0.9);
    line(ctx, m.x - s, m.y - s, m.x + s, m.y + s, '#ffffff', 10);
    line(ctx, m.x - s, m.y + s, m.x + s, m.y - s, '#ffffff', 10);
    line(ctx, m.x - s, m.y - s, m.x + s, m.y + s, '#e63b3b', 6);
    line(ctx, m.x - s, m.y + s, m.x + s, m.y - s, '#e63b3b', 6);
    ctx.restore();
  }
}

export function drawSceneSelect(ctx, state, paintScene, t) {
  label(ctx, 'LANTERN ECHOES', STAGE_W / 2, 74, 58, '#ffd23f', 'center', 900);
  label(ctx, 'two pictures, a handful of quiet changes — click every one you catch',
    STAGE_W / 2, 122, 22, '#cdeef5', 'center', 700);
  const totalStars = state.stars.reduce((a, b) => a + b, 0);
  pill(ctx, STAGE_W / 2 - 130, 142, 260, 40, 'rgba(255,248,231,0.95)');
  star(ctx, STAGE_W / 2 - 92, 162, 13, '#ffb703');
  label(ctx, `${totalStars} / 15 STARS`, STAGE_W / 2 + 14, 163, 21, INK, 'center', 900);

  SCENES.forEach((scene, i) => {
    const w = 232;
    const x = 36 + i * (w + 12);
    const y = 216;
    const locked = i >= state.unlocked;
    roundBox(ctx, x - 6, y - 6, w + 12, 392, 20, 'rgba(255,248,231,0.96)');
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, w, 232, 14);
    ctx.clip();
    ctx.translate(x, y);
    ctx.scale(w / PANEL, w / PANEL);
    paintScene(ctx, scene.id, 0, t);
    ctx.restore();
    if (locked) {
      roundBox(ctx, x, y, w, 232, 14, 'rgba(15,42,64,0.55)');
      label(ctx, 'LOCKED', x + w / 2, y + 116, 30, '#ffffff', 'center', 900);
    }
    label(ctx, `${i + 1}. ${scene.short}`, x + w / 2, y + 262, 21, INK, 'center', 900);
    pill(ctx, x + w / 2 - 62, y + 282, 124, 30, ['#e63b5f', '#f2994a', '#2f7bff', '#ff5d8f', '#5b4bc4'][i]);
    label(ctx, scene.difficulty, x + w / 2, y + 298, 16, '#ffffff', 'center', 900);
    label(ctx, `${scene.differences.length} changes · ${formatTime(scene.timeLimit)}`,
      x + w / 2, y + 334, 16, '#5a6a7a', 'center', 700);
    for (let s = 0; s < 3; s++) {
      star(ctx, x + w / 2 - 30 + s * 30, y + 362, 13,
        s < state.stars[i] ? '#ffb703' : 'rgba(23,50,74,0.2)');
    }
  });
  label(ctx, 'Click a scene (or press 1-5) · H hint · M magnifier lens · wrong clicks cost 5 seconds',
    STAGE_W / 2, 668, 20, '#cdeef5', 'center', 700);
  label(ctx, 'Find them all before the timer runs out. Fast finds build your combo.',
    STAGE_W / 2, 702, 20, '#9fd4de', 'center', 700);
}

export function drawClearOverlay(ctx, state, t) {
  const scene = currentScene(state);
  const b = state.lastBreakdown;
  box(ctx, 0, 0, STAGE_W, 800, 'rgba(11,44,66,0.62)');
  const w = 620;
  const h = 520;
  const x = (STAGE_W - w) / 2;
  const y = 140;
  roundBox(ctx, x, y, w, h, 28, CREAM);
  ctx.strokeStyle = '#ffd23f';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 28);
  ctx.stroke();
  // confetti
  const cols = ['#e63b5f', '#ffb703', '#37e0c8', '#5b4bc4', '#ff7b54'];
  for (let i = 0; i < 42; i++) {
    const cx = x + 24 + ((i * 137) % (w - 48));
    const cy = y + 14 + ((i * 89 + Math.floor(t * 30)) % 30);
    box(ctx, cx, cy, 9, 5, cols[i % cols.length]);
  }
  label(ctx, 'SCENE CLEAR!', STAGE_W / 2, y + 66, 46, '#e63b5f', 'center', 900);
  label(ctx, scene.name, STAGE_W / 2, y + 106, 21, '#5a6a7a', 'center', 800);
  for (let s = 0; s < 3; s++) {
    const bounce = 1 + Math.max(0, Math.sin(t * 4 - s * 0.7)) * 0.08;
    star(ctx, STAGE_W / 2 - 84 + s * 84, y + 168, 40 * bounce,
      s < (b ? b.stars : 0) ? '#ffb703' : 'rgba(23,50,74,0.18)');
    if (s < (b ? b.stars : 0)) star(ctx, STAGE_W / 2 - 84 + s * 84, y + 168, 22 * bounce, '#ffd23f');
  }
  if (b) {
    const rows = [
      ['Finds + combo', b.base],
      ['Time bonus', b.timeBonus],
      ['No-mistake bonus', b.cleanBonus],
      ['No-hint bonus', b.hintBonus],
    ];
    rows.forEach(([name, val], i) => {
      const ry = y + 244 + i * 40;
      label(ctx, name, x + 90, ry, 21, '#5a6a7a', 'left', 700);
      label(ctx, val > 0 ? `+${val.toLocaleString('en-US')}` : '—', x + w - 90, ry, 21,
        val > 0 ? '#1e9e6b' : '#b0a890', 'right', 900);
    });
    line(ctx, x + 80, y + 408, x + w - 80, y + 408, '#e3d5ae', 3);
    label(ctx, 'TOTAL', x + 90, y + 440, 26, INK, 'left', 900);
    label(ctx, b.total.toLocaleString('en-US'), x + w - 90, y + 440, 34, '#e63b5f', 'right', 900);
  }
  const hasNext = state.sceneIndex < SCENES.length - 1;
  roundBox(ctx, STAGE_W / 2 - 230, y + h - 58, 210, 44, 22, '#17324a');
  label(ctx, 'SCENES', STAGE_W / 2 - 125, y + h - 35, 19, CREAM, 'center', 900);
  roundBox(ctx, STAGE_W / 2 + 20, y + h - 58, 210, 44, 22, '#e63b5f');
  label(ctx, hasNext ? 'NEXT SCENE >' : 'PLAY AGAIN', STAGE_W / 2 + 125, y + h - 35, 19, '#ffffff', 'center', 900);
}

export function drawFailOverlay(ctx, state) {
  const scene = currentScene(state);
  box(ctx, 0, 0, STAGE_W, 800, 'rgba(11,44,66,0.62)');
  const w = 560;
  const h = 360;
  const x = (STAGE_W - w) / 2;
  const y = 220;
  roundBox(ctx, x, y, w, h, 28, CREAM);
  label(ctx, "TIME'S UP", STAGE_W / 2, y + 72, 48, '#e63b5f', 'center', 900);
  label(ctx, `${scene.name}`, STAGE_W / 2, y + 120, 21, '#5a6a7a', 'center', 800);
  label(ctx, `You found ${state.found.length} of ${scene.differences.length} changes.`,
    STAGE_W / 2, y + 168, 24, INK, 'center', 800);
  label(ctx, `${remainingCount(state)} still hiding — the lanterns believe in you.`,
    STAGE_W / 2, y + 206, 19, '#5a6a7a', 'center', 700);
  roundBox(ctx, STAGE_W / 2 - 230, y + h - 76, 210, 50, 25, '#17324a');
  label(ctx, 'SCENES', STAGE_W / 2 - 125, y + h - 50, 19, CREAM, 'center', 900);
  roundBox(ctx, STAGE_W / 2 + 20, y + h - 76, 210, 50, 25, '#e63b5f');
  label(ctx, 'TRY AGAIN', STAGE_W / 2 + 125, y + h - 50, 19, '#ffffff', 'center', 900);
}

/** Click targets on the clear/fail overlays. */
export function overlayButtons(state) {
  if (state.screen === 'cleared') {
    return [
      { id: 'scenes', x: STAGE_W / 2 - 230, y: 140 + 520 - 58, w: 210, h: 44 },
      { id: 'next', x: STAGE_W / 2 + 20, y: 140 + 520 - 58, w: 210, h: 44 },
    ];
  }
  if (state.screen === 'failed') {
    return [
      { id: 'scenes', x: STAGE_W / 2 - 230, y: 220 + 360 - 76, w: 210, h: 50 },
      { id: 'retry', x: STAGE_W / 2 + 20, y: 220 + 360 - 76, w: 210, h: 50 },
    ];
  }
  return [];
}
