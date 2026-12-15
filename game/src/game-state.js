// Pure game rules: scoring, combo, hints, timer, stars and progression.
// No DOM here, so tests/logic.test.mjs can drive the whole loop in Node.
import { SCENES, differenceAt, pickHint } from './differences.js';

export const WRONG_CLICK_PENALTY_SECONDS = 5;
export const HINT_SCORE_COST = 150;
export const HINTS_PER_SCENE = 3;
export const COMBO_WINDOW_SECONDS = 7;

export function createGame() {
  return {
    screen: 'select', // 'select' | 'playing' | 'cleared' | 'failed'
    sceneIndex: 0,
    found: [], // difference indexes, in the order they were found
    score: 0,
    combo: 0,
    comboTimer: 0,
    mistakes: 0,
    hintsLeft: HINTS_PER_SCENE,
    hintsUsed: 0,
    hintIndex: -1,
    hintTimer: 0,
    timeLeft: 0,
    elapsed: 0,
    stars: SCENES.map(() => 0),
    unlocked: 1,
    lastBreakdown: null,
  };
}

export function currentScene(state) {
  return SCENES[state.sceneIndex];
}

export function remainingCount(state) {
  return currentScene(state).differences.length - state.found.length;
}

export function startScene(state, index) {
  state.sceneIndex = Math.max(0, Math.min(SCENES.length - 1, index));
  state.screen = 'playing';
  state.found = [];
  state.score = 0;
  state.combo = 0;
  state.comboTimer = 0;
  state.mistakes = 0;
  state.hintsLeft = HINTS_PER_SCENE;
  state.hintsUsed = 0;
  state.hintIndex = -1;
  state.hintTimer = 0;
  state.timeLeft = currentScene(state).timeLimit;
  state.elapsed = 0;
  state.lastBreakdown = null;
  return state;
}

/**
 * Judge a click at panel coordinates (either panel; coordinates are the same).
 * Returns an event describing what happened, for sound and popups.
 */
export function clickPanel(state, x, y) {
  if (state.screen !== 'playing') return { type: 'ignored' };
  const scene = currentScene(state);
  const hit = differenceAt(scene, state.found, x, y);
  if (hit === -1) {
    state.mistakes += 1;
    state.combo = 0;
    state.comboTimer = 0;
    state.timeLeft = Math.max(0, state.timeLeft - WRONG_CLICK_PENALTY_SECONDS);
    if (state.timeLeft <= 0) state.screen = 'failed';
    return { type: 'wrong', x, y, penalty: WRONG_CLICK_PENALTY_SECONDS };
  }
  state.found.push(hit);
  state.combo = state.comboTimer > 0 ? state.combo + 1 : 1;
  state.comboTimer = COMBO_WINDOW_SECONDS;
  const points = 100 * state.combo;
  state.score += points;
  if (state.hintIndex === hit) {
    state.hintIndex = -1;
    state.hintTimer = 0;
  }
  const event = {
    type: 'found', index: hit, points, combo: state.combo,
    label: scene.differences[hit].label,
    order: state.found.length,
  };
  if (state.found.length === scene.differences.length) finishScene(state);
  return event;
}

/** Spend a hint: pulse one unfound difference. Returns its index or -1. */
export function useHint(state, rng = Math.random) {
  if (state.screen !== 'playing' || state.hintsLeft <= 0) return -1;
  const idx = pickHint(currentScene(state), state.found, rng);
  if (idx === -1) return -1;
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - HINT_SCORE_COST);
  state.hintIndex = idx;
  state.hintTimer = 3.2;
  return idx;
}

/** Advance timers by dt seconds. Returns 'timeout' when the clock runs out. */
export function tick(state, dt) {
  if (state.screen !== 'playing') return null;
  state.elapsed += dt;
  if (state.comboTimer > 0) {
    state.comboTimer -= dt;
    if (state.comboTimer <= 0) state.combo = 0;
  }
  if (state.hintTimer > 0) {
    state.hintTimer -= dt;
    if (state.hintTimer <= 0) state.hintIndex = -1;
  }
  state.timeLeft -= dt;
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    state.screen = 'failed';
    return 'timeout';
  }
  return null;
}

export function starRating(state) {
  const scene = currentScene(state);
  const timeRatio = state.timeLeft / scene.timeLimit;
  let stars = 1;
  if (timeRatio > 0.22 && state.mistakes <= 3) stars = 2;
  if (timeRatio > 0.42 && state.mistakes === 0 && state.hintsUsed === 0) stars = 3;
  return stars;
}

function finishScene(state) {
  const timeBonus = Math.round(state.timeLeft) * 10;
  const cleanBonus = state.mistakes === 0 ? 500 : 0;
  const hintBonus = state.hintsUsed === 0 ? 300 : 0;
  const base = state.score;
  state.score = base + timeBonus + cleanBonus + hintBonus;
  const stars = starRating(state);
  state.lastBreakdown = { base, timeBonus, cleanBonus, hintBonus, total: state.score, stars };
  state.stars[state.sceneIndex] = Math.max(state.stars[state.sceneIndex], stars);
  state.unlocked = Math.max(state.unlocked, Math.min(SCENES.length, state.sceneIndex + 2));
  state.screen = 'cleared';
}
