// Logic tests for The Woodblock Atlas: run with `node tests/logic.test.mjs`.
import assert from 'node:assert/strict';
import { DAILY_CHANGE_COUNT, dailyExhibit, dailySeed } from '../game/src/daily.js';
import { SCENES, differenceAt, pickHint } from '../game/src/differences.js';
import {
  HINT_SCORE_COST, WRONG_CLICK_PENALTY_SECONDS, activeCount, clickPanel,
  createGame, remainingCount, startDaily, startScene, tick, useHint,
} from '../game/src/game-state.js';
import { paintFestivalStreet } from '../game/src/scene-festival.js';
import { paintHarborTown } from '../game/src/scene-harbor.js';
import { paintIslandObservatory } from '../game/src/scene-observatory.js';
import { paintRiversideVillage } from '../game/src/scene-riverside.js';
import { paintMountainShrine } from '../game/src/scene-shrine.js';

let passed = 0;
function check(name, fn) {
  fn();
  passed++;
  console.log(`ok ${passed} - ${name}`);
}

check('five scenes with rising difference counts 9..12', () => {
  assert.equal(SCENES.length, 5);
  assert.deepEqual(SCENES.map((s) => s.differences.length), [9, 9, 10, 11, 12]);
});

check('every difference sits inside the 600x600 panel with a fair radius', () => {
  for (const scene of SCENES) {
    for (const d of scene.differences) {
      assert.ok(d.x >= 30 && d.x <= 570, `${scene.id} x ${d.x}`);
      assert.ok(d.y >= 30 && d.y <= 570, `${scene.id} y ${d.y}`);
      assert.ok(d.r >= 34 && d.r <= 56, `${scene.id} r ${d.r}`);
      assert.ok(d.label.length > 8);
    }
  }
});

check('hit-testing finds each difference at its centre, both panels share coords', () => {
  for (const scene of SCENES) {
    scene.differences.forEach((d, i) => {
      assert.equal(differenceAt(scene, [], d.x, d.y), i, `${scene.id} #${i}`);
    });
  }
});

check('found differences no longer hit', () => {
  const scene = SCENES[0];
  const d = scene.differences[0];
  assert.equal(differenceAt(scene, [0], d.x, d.y), -1);
});

check('clicking every difference clears the scene and unlocks the next', () => {
  const state = createGame();
  startScene(state, 0);
  for (const d of SCENES[0].differences) {
    const ev = clickPanel(state, d.x, d.y);
    assert.equal(ev.type, 'found');
  }
  assert.equal(state.screen, 'cleared');
  assert.equal(remainingCount(state), 0);
  assert.ok(state.unlocked >= 2);
  assert.ok(state.lastBreakdown.total > state.lastBreakdown.base);
  assert.ok(state.stars[0] >= 1);
});

check('wrong click costs time, counts a mistake and breaks combo', () => {
  const state = createGame();
  startScene(state, 0);
  const d = SCENES[0].differences[0];
  clickPanel(state, d.x, d.y);
  assert.equal(state.combo, 1);
  const before = state.timeLeft;
  const ev = clickPanel(state, 300, 580);
  assert.equal(ev.type, 'wrong');
  assert.equal(state.mistakes, 1);
  assert.equal(state.combo, 0);
  assert.equal(state.timeLeft, before - WRONG_CLICK_PENALTY_SECONDS);
});

check('rapid finds build combo and multiply points', () => {
  const state = createGame();
  startScene(state, 1);
  const [a, b] = SCENES[1].differences;
  assert.equal(clickPanel(state, a.x, a.y).points, 100);
  const second = clickPanel(state, b.x, b.y);
  assert.equal(second.combo, 2);
  assert.equal(second.points, 200);
});

check('hint picks an unfound difference, costs score, and runs out', () => {
  const state = createGame();
  startScene(state, 2);
  state.score = 1000;
  const first = SCENES[2].differences[0];
  clickPanel(state, first.x, first.y);
  const scoreBefore = state.score;
  const idx = useHint(state, () => 0);
  assert.ok(idx > 0, 'hint must skip the found difference');
  assert.equal(state.hintIndex, idx);
  assert.equal(state.score, scoreBefore - HINT_SCORE_COST);
  assert.equal(useHint(state, () => 0.5) >= 0, true);
  assert.equal(useHint(state, () => 0.99) >= 0, true);
  assert.equal(useHint(state), -1, 'fourth hint must be refused');
});

check('pickHint returns -1 when everything is found', () => {
  const scene = SCENES[4];
  assert.equal(pickHint(scene, scene.differences.map((_, i) => i)), -1);
});

check('timer expiry fails the scene', () => {
  const state = createGame();
  startScene(state, 0);
  state.timeLeft = 0.05;
  assert.equal(tick(state, 0.1), 'timeout');
  assert.equal(state.screen, 'failed');
});

check('combo decays after the window', () => {
  const state = createGame();
  startScene(state, 0);
  const d = SCENES[0].differences[0];
  clickPanel(state, d.x, d.y);
  tick(state, 8);
  assert.equal(state.combo, 0);
});

// Restoration: painting the ECHO with every difference restored must issue
// exactly the ORIGINAL's drawing calls; restoring one spot moves only it.
function paintLog(painter, variant, restored) {
  const log = [];
  const gradient = () => ({ addColorStop: (...a) => log.push(['stop', ...a]) });
  const ctx = new Proxy({}, {
    get: (target, key) => {
      if (String(key).startsWith('create')) {
        return (...a) => { log.push([key, ...a]); return gradient(); };
      }
      return (...a) => log.push([key, ...a]);
    },
    set: (target, key, value) => { log.push(['set', key, String(value)]); return true; },
  });
  painter(ctx, variant, 0, restored);
  return JSON.stringify(log);
}

check('restoring every difference repaints the echo as the original', () => {
  const painters = [paintHarborTown, paintMountainShrine, paintFestivalStreet,
    paintRiversideVillage, paintIslandObservatory];
  painters.forEach((painter, i) => {
    const all = new Set(SCENES[i].differences.map((_, d) => d));
    assert.equal(paintLog(painter, 1, all), paintLog(painter, 0), SCENES[i].id);
    assert.notEqual(paintLog(painter, 1), paintLog(painter, 0), SCENES[i].id);
    const one = paintLog(painter, 1, new Set([0]));
    assert.notEqual(one, paintLog(painter, 1), `${SCENES[i].id} one restored`);
    assert.notEqual(one, paintLog(painter, 0), `${SCENES[i].id} one restored != original`);
  });
});

check('daily exhibit is date-seeded: same day, same page', () => {
  const a = dailyExhibit('2026-12-16');
  const b = dailyExhibit('2026-12-16');
  assert.deepEqual(a, b);
  assert.equal(a.active.length, DAILY_CHANGE_COUNT);
  assert.equal(new Set(a.active).size, DAILY_CHANGE_COUNT);
  for (const i of a.active) {
    assert.ok(i >= 0 && i < SCENES[a.sceneIndex].differences.length);
  }
  assert.notEqual(dailySeed('2026-12-16'), dailySeed('2026-12-17'));
  const pages = new Set();
  for (let d = 1; d <= 28; d++) {
    const page = dailyExhibit(`2026-12-${String(d).padStart(2, '0')}`);
    pages.add(`${page.sceneIndex}:${page.active.join(',')}`);
  }
  assert.ok(pages.size > 20, 'the month must not repeat one page');
});

check('daily subset plays end to end and keeps its own record', () => {
  const daily = dailyExhibit('2026-12-16');
  const state = createGame();
  startDaily(state, daily);
  assert.equal(state.mode, 'daily');
  assert.equal(activeCount(state), DAILY_CHANGE_COUNT);
  assert.equal(remainingCount(state), DAILY_CHANGE_COUNT);
  assert.equal(state.timeLeft, daily.timeLimit);
  const hint = useHint(state, () => 0);
  assert.ok(daily.active.includes(hint), 'hint must stay inside the subset');
  for (const i of daily.active) {
    const d = SCENES[daily.sceneIndex].differences[i];
    assert.equal(clickPanel(state, d.x, d.y).type, 'found');
  }
  assert.equal(state.screen, 'cleared');
  assert.equal(remainingCount(state), 0);
  assert.equal(state.dailyCleared, '2026-12-16');
  assert.deepEqual(state.stars, [0, 0, 0, 0, 0], 'daily earns no exhibit stars');
  assert.equal(state.unlocked, 1, 'daily unlocks nothing on the route');
  startScene(state, 0);
  assert.equal(state.mode, 'exhibit');
  assert.equal(activeCount(state), SCENES[0].differences.length);
});

console.log(`\n${passed} tests passed`);
