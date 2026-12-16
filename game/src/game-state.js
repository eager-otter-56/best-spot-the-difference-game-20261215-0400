// Pure game rules: scoring, combo, hints, timer, stars and progression.
// No DOM here, so tests/logic.test.mjs can drive the whole loop in Node.
import { SCENES, differenceAt, pickHint } from './differences.js';

export const WRONG_CLICK_PENALTY_SECONDS = 5;
export const HINT_SCORE_COST = 150;
export const HINTS_PER_SCENE = 3;
export const COMBO_WINDOW_SECONDS = 7;

export function createGame() {
  return {
    screen: 'select', // 'select' | 'playing' | 'cleared' | 'failed' | 'casebook'
    sceneIndex: 0,
    mode: 'exhibit', // 'exhibit' | 'daily'
    active: null, // difference indexes in play; null = the whole exhibit
    daily: null, // { dateKey } while a Daily Exhibit is on the desk
    dailyCleared: null, // dateKey of the last Daily Exhibit restored
    timeLimit: 0,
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

export function activeIndices(state) {
  return state.active || currentScene(state).differences.map((_, i) => i);
}

export function activeCount(state) {
  return activeIndices(state).length;
}

export function remainingCount(state) {
  return activeCount(state) - state.found.length;
}

/** Difference indexes that must not hit: found, plus any not in play. */
function excluded(state) {
  const active = new Set(activeIndices(state));
  const out = [...state.found];
  currentScene(state).differences.forEach((_, i) => {
    if (!active.has(i)) out.push(i);
  });
  return out;
}

export function startScene(state, index) {
  state.sceneIndex = Math.max(0, Math.min(SCENES.length - 1, index));
  state.mode = 'exhibit';
  state.active = null;
  state.daily = null;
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
  state.timeLimit = currentScene(state).timeLimit;
  state.timeLeft = state.timeLimit;
  state.elapsed = 0;
  state.lastBreakdown = null;
  return state;
}

/**
 * Start today's Daily Exhibit (see daily.js): one exhibit, a seeded
 * subset of its changes in play, the rest already true to the original.
 */
export function startDaily(state, daily) {
  startScene(state, daily.sceneIndex);
  state.mode = 'daily';
  state.active = [...daily.active];
  state.daily = { dateKey: daily.dateKey };
  state.timeLimit = daily.timeLimit;
  state.timeLeft = daily.timeLimit;
  return state;
}

/**
 * Judge a click at panel coordinates (either panel; coordinates are the same).
 * Returns an event describing what happened, for sound and popups.
 */
export function clickPanel(state, x, y) {
  if (state.screen !== 'playing') return { type: 'ignored' };
  const scene = currentScene(state);
  const hit = differenceAt(scene, excluded(state), x, y);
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
  if (state.found.length === activeCount(state)) finishScene(state);
  return event;
}

/** Spend a hint: pulse one unfound difference. Returns its index or -1. */
export function useHint(state, rng = Math.random) {
  if (state.screen !== 'playing' || state.hintsLeft <= 0) return -1;
  const idx = pickHint(currentScene(state), excluded(state), rng);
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
  const timeRatio = state.timeLeft / (state.timeLimit || scene.timeLimit);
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
  if (state.mode === 'daily') {
    // the daily page is its own record; it neither earns exhibit stars
    // nor unlocks the route ahead
    state.dailyCleared = state.daily ? state.daily.dateKey : null;
  } else {
    state.stars[state.sceneIndex] = Math.max(state.stars[state.sceneIndex], stars);
    state.unlocked = Math.max(state.unlocked, Math.min(SCENES.length, state.sceneIndex + 2));
  }
  state.screen = 'cleared';
}
