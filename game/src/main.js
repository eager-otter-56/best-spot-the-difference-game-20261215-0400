// Lantern Echoes — bootstrap, main loop, screen flow and screenshot modes.
// ?shot=cover|hint|select|clear renders one deterministic frozen frame.
import { playClear, playClick, playFail, playFound, playHint, playWrong } from './audio.js';
import { SCENES } from './differences.js';
import { clickPanel, createGame, currentScene, startScene, tick, useHint } from './game-state.js';
import {
  bottomButtons, drawBackdrop, drawBottomBar, drawClearOverlay, drawFailOverlay,
  drawFoundRings, drawHintPulse, drawPopups, drawSceneSelect, drawTopHud,
  drawWrongMarks, overlayButtons,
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
let frozen = false;
let frozenTime = 2.4;

function announce(text) {
  if (status) status.textContent = text;
}

function addPopup(x, y, text, color, size = 27) {
  popups.push({ x, y, text, color, size, age: 0 });
}

function beginScene(index) {
  startScene(state, index);
  popups = [];
  wrongMarks = [];
  freshIndex = -1;
  playClick();
  announce(`${currentScene(state).name}: find ${currentScene(state).differences.length} changes.`);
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
    playFound(event.combo);
    addPopup(point.x, point.y - 34,
      event.combo >= 2 ? `+${event.points}  COMBO x${event.combo}` : `+${event.points}`,
      '#ffd23f', event.combo >= 2 ? 30 : 27);
    announce(`Found ${event.order}: ${event.label}.`);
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
  if (state.screen === 'select') {
    SCENES.forEach((scene, i) => {
      const rect = { x: 30 + i * 244, y: 210, w: 244, h: 404 };
      if (hitRect(point, rect) && i < state.unlocked) beginScene(i);
    });
    return;
  }
  for (const b of overlayButtons(state)) {
    if (!hitRect(point, b)) continue;
    if (b.id === 'scenes') { state.screen = 'select'; playClick(); }
    if (b.id === 'next') beginScene(Math.min(SCENES.length - 1, state.sceneIndex + 1));
    if (b.id === 'retry') beginScene(state.sceneIndex);
    return;
  }
  if (state.screen !== 'playing') return;
  for (const b of bottomButtons()) {
    if (!hitRect(point, b)) continue;
    if (b.id === 'hint') doHint();
    if (b.id === 'lens') { lensOn = !lensOn; playClick(); }
    if (b.id === 'restart') beginScene(state.sceneIndex);
    return;
  }
  // scene chips along the bottom
  for (let i = 0; i < SCENES.length; i++) {
    const rect = { x: 24 + i * 162, y: BOTTOM_Y + 10, w: 150, h: 60 };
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
  else if (key === 'r' && state.screen !== 'select') beginScene(state.sceneIndex);
  else if (key === 'escape') state.screen = 'select';
}

bindInput(canvas, {
  onMove: (p) => { mouse = p; },
  onPress,
  onKey,
});

function draw(t) {
  drawBackdrop(ctx);
  if (state.screen === 'select') {
    drawSceneSelect(ctx, state, paintScene, t);
    return;
  }
  const shakeX = shakeAge < 0.32 ? Math.sin(shakeAge * 90) * 7 * (1 - shakeAge / 0.32) : 0;
  renderer.draw(ctx, currentScene(state).id, t, shakeX);
  drawFoundRings(ctx, state, t, freshIndex, freshAge);
  drawHintPulse(ctx, state, t);
  drawWrongMarks(ctx, wrongMarks);
  if (lensOn && state.screen === 'playing') renderer.drawLens(ctx, mouse.x, mouse.y);
  drawTopHud(ctx, state, t);
  drawBottomBar(ctx, state, lensOn);
  drawPopups(ctx, popups);
  if (state.screen === 'cleared') drawClearOverlay(ctx, state, t);
  if (state.screen === 'failed') drawFailOverlay(ctx, state);
}

// ---- deterministic screenshot setups (real game states, frozen clock) ----
function setupShot(name) {
  frozen = true;
  if (name === 'cover') {
    startScene(state, 0);
    state.found = [0, 1, 3, 6];
    state.score = 1450;
    state.combo = 2;
    state.comboTimer = 5;
    state.timeLeft = 96;
    state.hintsLeft = 2;
    state.hintsUsed = 1;
    state.stars = [2, 0, 0, 0, 0];
    state.unlocked = 2;
    freshIndex = 6;
    freshAge = 0.22;
    addPopup(PANEL_LEFT_X + 300, PANEL_Y + 238, '+200  COMBO x2', '#ffd23f', 30);
    popups[0].age = 0.3;
  } else if (name === 'hint') {
    startScene(state, 1);
    state.found = [0, 1, 5];
    state.score = 980;
    state.mistakes = 1;
    state.timeLeft = 17;
    state.hintsLeft = 2;
    state.hintsUsed = 1;
    state.hintIndex = 7;
    state.hintTimer = 3;
    state.stars = [3, 1, 0, 0, 0];
    state.unlocked = 3;
    lensOn = true;
    mouse = { x: PANEL_RIGHT_X + 330, y: PANEL_Y + 300 };
    freshIndex = 5;
    freshAge = 0.3;
  } else if (name === 'select') {
    state.screen = 'select';
    state.stars = [3, 2, 1, 0, 0];
    state.unlocked = 4;
  } else if (name === 'clear') {
    startScene(state, 3);
    state.found = currentScene(state).differences.map((_, i) => i);
    state.mistakes = 0;
    state.hintsUsed = 0;
    state.hintsLeft = 3;
    state.timeLeft = 64;
    state.score = 3850;
    state.lastBreakdown = { base: 2600, timeBonus: 640, cleanBonus: 500, hintBonus: 300, total: 4040, stars: 3 };
    state.score = 4040;
    state.stars = [3, 2, 2, 3, 0];
    state.unlocked = 5;
    state.screen = 'cleared';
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
    draw(now / 1000);
  } else {
    draw(frozenTime);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
