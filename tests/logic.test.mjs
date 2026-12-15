// Logic tests for The Miniature Atlas: run with `node tests/logic.test.mjs`.
import assert from 'node:assert/strict';
import { SCENES, differenceAt, pickHint } from '../game/src/differences.js';
import {
  HINT_SCORE_COST, WRONG_CLICK_PENALTY_SECONDS, clickPanel, createGame,
  remainingCount, startScene, tick, useHint,
} from '../game/src/game-state.js';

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

console.log(`\n${passed} tests passed`);
