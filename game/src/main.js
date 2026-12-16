// The Painted Atlas — bootstrap, main loop, screen flow and screenshot modes.
// ?shot=cover|hint|select|clear renders one deterministic frozen frame.
import { playClear, playClick, playFail, playFound, playHint, playWrong } from './audio.js';
import { dailyExhibit } from './daily.js';
import { SCENES } from './differences.js';
import { activeIndices, clickPanel, createGame, currentScene, startDaily, startScene, tick, useHint } from './game-state.js';
import {
  bottomButtons, casebookCloseRect, drawBackdrop, drawBottomBar, drawCasebook,
  drawClearOverlay, drawFailOverlay, drawFoundRings, drawHintPulse, drawPopups,
  drawSceneSelect, drawTopHud, drawWrongMarks, overlayButtons, selectButtons,
  selectRects,
} from './hud.js';
import { bindInput, hitRect } from './input.js';
import { BOTTOM_Y, PANEL_LEFT_X, PANEL_RIGHT_X, PANEL_Y, panelAtPoint } from './layout.js';
import { PanelRenderer, paintScene } from './render-panel.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const renderer = new PanelRenderer();
const state = createGame();

let mouse = { x: -999, y: -999 };
let lensOn = false;
let popups = [];
let wrongMarks = [];
let shakeAge = 9;
let freshIndex = -1;
let freshAge = 9;
let restoreAges = {}; // difference index -> seconds since it was found
let frozen = false;
let frozenTime = 2.4;

function announce(text) {
  if (status) status.textContent = text;
}

function addPopup(x, y, text, color, size = 27) {
  popups.push({ x, y, text, color, size, age: 0 });
}

function resetFx() {
  popups = [];
  wrongMarks = [];
  freshIndex = -1;
  restoreAges = {};
}

function beginScene(index) {
  startScene(state, index);
  resetFx();
  playClick();
  announce(`${currentScene(state).name}: find ${currentScene(state).differences.length} changes.`);
}

function beginDaily() {
  const daily = dailyExhibit();
  startDaily(state, daily);
  resetFx();
  playClick();
  announce(`Daily Exhibit ${daily.dateKey}: ${currentScene(state).name}, ` +
    `restore ${daily.active.length} changes.`);
}

function doHint() {
  const idx = useHint(state);
  if (idx >= 0) {
    playHint();
    announce(`Hint: ${currentScene(state).differences[idx].label}.`);
  }
}

function pressPanel(point) {
  const hit = panelAtPoint(point.x, point.y);
  if (!hit) return false;
  const event = clickPanel(state, hit.x, hit.y);
  if (event.type === 'found') {
    freshIndex = event.index;
    freshAge = 0;
    restoreAges[event.index] = 0;
    playFound(event.combo);
    addPopup(point.x, point.y - 34,
      event.combo >= 2 ? `+${event.points}  COMBO x${event.combo}` : `+${event.points}`,
      '#ffd23f', event.combo >= 2 ? 30 : 27);
    announce(`Restored ${event.order}: ${event.label}.`);
    if (state.screen === 'cleared') playClear();
  } else if (event.type === 'wrong') {
    playWrong();
    shakeAge = 0;
    wrongMarks.push({ x: point.x, y: point.y, age: 0 });
    addPopup(point.x, point.y - 34, '-5s', '#ff8fab', 28);
    announce('Not a change. Five seconds lost.');
    if (state.screen === 'failed') playFail();
  }
  return true;
}

function onPress(point) {
  if (frozen) return;
  if (state.screen === 'casebook') {
    if (hitRect(point, casebookCloseRect())) { state.screen = 'select'; playClick(); }
    return;
  }
  if (state.screen === 'select') {
    for (const b of selectButtons()) {
      if (!hitRect(point, b)) continue;
      if (b.id === 'daily') beginDaily();
      if (b.id === 'casebook') { state.screen = 'casebook'; playClick(); }
      return;
    }
    selectRects().forEach((rect, i) => {
      if (hitRect(point, rect) && i < state.unlocked) beginScene(i);
    });
    return;
  }
  for (const b of overlayButtons(state)) {
    if (!hitRect(point, b)) continue;
    if (b.id === 'scenes') { state.screen = 'select'; playClick(); }
    if (b.id === 'next') {
      if (state.mode === 'daily') beginDaily();
      else beginScene(Math.min(SCENES.length - 1, state.sceneIndex + 1));
    }
    if (b.id === 'retry') {
      if (state.mode === 'daily') beginDaily();
      else beginScene(state.sceneIndex);
    }
    return;
  }
  if (state.screen !== 'playing') return;
  for (const b of bottomButtons()) {
    if (!hitRect(point, b)) continue;
    if (b.id === 'hint') doHint();
    if (b.id === 'lens') { lensOn = !lensOn; playClick(); }
    if (b.id === 'restart') {
      if (state.mode === 'daily') beginDaily();
      else beginScene(state.sceneIndex);
    }
    return;
  }
  // scene chips along the bottom
  for (let i = 0; i < SCENES.length; i++) {
    const rect = { x: 24 + i * 162, y: BOTTOM_Y + 12, w: 150, h: 64 };
    if (hitRect(point, rect) && i < state.unlocked && i !== state.sceneIndex) {
      beginScene(i);
      return;
    }
  }
  pressPanel(point);
}

function onKey(key) {
  if (frozen) return;
  if (key >= '1' && key <= '5') {
    const i = Number(key) - 1;
    if (i < state.unlocked) beginScene(i);
  } else if (key === 'h') doHint();
  else if (key === 'm') lensOn = !lensOn;
  else if (key === 'c' && (state.screen === 'select' || state.screen === 'casebook')) {
    state.screen = state.screen === 'casebook' ? 'select' : 'casebook';
    playClick();
  } else if (key === 'd' && state.screen === 'select') beginDaily();
  else if (key === 'r' && state.screen === 'playing') {
    if (state.mode === 'daily') beginDaily();
    else beginScene(state.sceneIndex);
  } else if (key === 'escape') state.screen = 'select';
}

bindInput(canvas, {
  onMove: (p) => { mouse = p; },
  onPress,
  onKey,
});

function draw(t) {
  drawBackdrop(ctx);
  if (state.screen === 'select' || state.screen === 'casebook') {
    drawSceneSelect(ctx, state, paintScene, t);
    if (state.screen === 'casebook') drawCasebook(ctx, state);
    return;
  }
  const shakeX = shakeAge < 0.32 ? Math.sin(shakeAge * 90) * 7 * (1 - shakeAge / 0.32) : 0;
  // found spots restore on the ECHO over ~0.8s, easing out
  const inPlay = new Set(activeIndices(state));
  const alreadyTrue = currentScene(state).differences
    .map((d, index) => ({ index, progress: 1, x: d.x, y: d.y, r: d.r }))
    .filter((spot) => !inPlay.has(spot.index));
  const restoring = alreadyTrue.concat(state.found.map((index) => {
    const d = currentScene(state).differences[index];
    const age = restoreAges[index] === undefined ? 9 : restoreAges[index];
    const f = Math.min(1, age / 0.8);
    return { index, progress: 1 - (1 - f) * (1 - f), x: d.x, y: d.y, r: d.r };
  }));
  renderer.draw(ctx, currentScene(state).id, t, shakeX, restoring);
  drawFoundRings(ctx, state, t, freshIndex, freshAge, restoreAges);
  drawHintPulse(ctx, state, t,
    lensOn && state.screen === 'playing' ? { x: mouse.x, y: mouse.y, r: 94 } : null);
  drawWrongMarks(ctx, wrongMarks);
  if (lensOn && state.screen === 'playing') renderer.drawLens(ctx, mouse.x, mouse.y);
  drawTopHud(ctx, state, t);
  drawBottomBar(ctx, state, lensOn, state.hintIndex >= 0 && state.screen === 'playing');
  drawPopups(ctx, popups);
  if (state.screen === 'cleared') drawClearOverlay(ctx, state, t);
  if (state.screen === 'failed') drawFailOverlay(ctx, state);
}

// ---- deterministic screenshot setups (real game states, frozen clock) ----
function setupShot(name) {
  frozen = true;
  if (name === 'cover') {
    startScene(state, 0);
    state.found = [0, 1, 2, 5];
    state.score = 1450;
    state.combo = 2;
    state.comboTimer = 5;
    state.timeLeft = 96;
    state.hintsLeft = 2;
    state.hintsUsed = 1;
    state.stars = [2, 0, 0, 0, 0];
    state.unlocked = 2;
    freshIndex = 5;
    freshAge = 0.22;
    // newest find is mid-restoration: golden shimmer over the ECHO spot
    // while the three earlier finds already match the ORIGINAL
    restoreAges = { 0: 9, 1: 9, 2: 9, 5: 0.3 };
    addPopup(PANEL_LEFT_X + 330, PANEL_Y + 196, '+200  COMBO x2', '#ffd23f', 30);
    popups[0].age = 0.3;
  } else if (name === 'hint') {
    startScene(state, 3);
    state.found = [0, 1, 3];
    state.score = 980;
    state.mistakes = 1;
    state.timeLeft = 17;
    state.hintsLeft = 2;
    state.hintsUsed = 1;
    state.hintIndex = 2;
    state.hintTimer = 3;
    state.stars = [3, 2, 1, 0, 0];
    state.unlocked = 4;
    lensOn = true;
    // past-view lens centred on the hinted boat: original cover inside the glass
    mouse = { x: PANEL_RIGHT_X + 352, y: PANEL_Y + 468 };
    // all finds settled: dashed translucent rings, gold restored seals
    freshIndex = -1;
    freshAge = 9;
    restoreAges = { 0: 9, 1: 9, 3: 9 };
  } else if (name === 'select') {
    state.screen = 'select';
    state.stars = [3, 2, 1, 0, 0];
    state.unlocked = 4;
  } else if (name === 'casebook') {
    state.screen = 'casebook';
    state.stars = [3, 2, 1, 0, 0];
    state.unlocked = 4;
  } else if (name === 'daily') {
    startDaily(state, dailyExhibit());
    state.found = state.active.slice(0, 2);
    restoreAges = Object.fromEntries(state.found.map((i) => [i, 9]));
  } else if (name === 'clear') {
    startScene(state, 4);
    state.found = currentScene(state).differences.map((_, i) => i);
    state.mistakes = 0;
    state.hintsUsed = 0;
    state.hintsLeft = 3;
    state.timeLeft = 64;
    state.score = 3200;
    state.lastBreakdown = { base: 3200, timeBonus: 640, cleanBonus: 500, hintBonus: 300, total: 4640, stars: 3 };
    state.score = 4640;
    state.stars = [3, 2, 2, 3, 3];
    state.unlocked = 5;
    state.screen = 'cleared';
    restoreAges = Object.fromEntries(state.found.map((i) => [i, 9]));
  }
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) setupShot(shot);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!frozen) {
    const result = tick(state, dt);
    if (result === 'timeout') playFail();
    for (const p of popups) p.age += dt;
    popups = popups.filter((p) => p.age < 1.2);
    for (const m of wrongMarks) m.age += dt;
    wrongMarks = wrongMarks.filter((m) => m.age < 0.95);
    shakeAge += dt;
    freshAge += dt;
    for (const k of Object.keys(restoreAges)) restoreAges[k] += dt;
    draw(now / 1000);
  } else {
    draw(frozenTime);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
