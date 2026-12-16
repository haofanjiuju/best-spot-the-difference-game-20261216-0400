// Logic tests for The Glasshouse Twins: run with `node tests/logic.test.mjs`.
// Covers per-scene difference counts and placement, click hit-testing,
// hint selection, the win condition, scoring and star grading.

import assert from 'node:assert/strict';
import { SCENES, PANEL_W, PANEL_H } from '../game/src/scenes.js';
import {
  hitTest, foundCount, remainingCount, isComplete, pickHint,
  starsFor, pointsForFind,
} from '../game/src/differences.js';

let passed = 0;
function check(name, fn) {
  fn();
  passed += 1;
  console.log(`ok ${passed} - ${name}`);
}

check('six scenes, each with 7-10 differences', () => {
  assert.equal(SCENES.length, 6);
  for (const scene of SCENES) {
    assert.ok(scene.diffs.length >= 7 && scene.diffs.length <= 10,
      `${scene.id} has ${scene.diffs.length} diffs`);
  }
});

check('difference ids are unique inside each scene', () => {
  for (const scene of SCENES) {
    const ids = new Set(scene.diffs.map((d) => d.id));
    assert.equal(ids.size, scene.diffs.length, scene.id);
  }
});

check('every difference sits inside the panel with a fair ring', () => {
  for (const scene of SCENES) {
    for (const d of scene.diffs) {
      assert.ok(d.x > 0 && d.x < PANEL_W, `${scene.id}/${d.id} x=${d.x}`);
      assert.ok(d.y > 0 && d.y < PANEL_H, `${scene.id}/${d.id} y=${d.y}`);
      assert.ok(d.r >= 36 && d.r <= 70, `${scene.id}/${d.id} r=${d.r}`);
      assert.ok(d.label.length > 8, `${scene.id}/${d.id} needs a label`);
    }
  }
});

check('clicking a difference centre finds exactly that difference', () => {
  for (const scene of SCENES) {
    for (const d of scene.diffs) {
      const hit = hitTest(scene, d.x, d.y, new Set());
      assert.equal(hit.id, d.id, `${scene.id} centre click`);
    }
  }
});

check('a click far from every difference misses', () => {
  const scene = SCENES[0];
  assert.equal(hitTest(scene, 312, 330, new Set()), null);
});

check('already-found differences no longer register', () => {
  const scene = SCENES[0];
  const first = scene.diffs[0];
  assert.equal(hitTest(scene, first.x, first.y, new Set([first.id])), null);
});

check('counts and the win condition track the found set', () => {
  const scene = SCENES[5];
  const found = new Set();
  assert.equal(remainingCount(scene, found), scene.diffs.length);
  assert.equal(isComplete(scene, found), false);
  for (const d of scene.diffs) found.add(d.id);
  assert.equal(foundCount(scene, found), scene.diffs.length);
  assert.equal(remainingCount(scene, found), 0);
  assert.equal(isComplete(scene, found), true);
});

check('hints always point at a difference still hiding', () => {
  const scene = SCENES[2];
  const found = new Set(scene.diffs.slice(0, 5).map((d) => d.id));
  for (let i = 0; i < 50; i++) {
    const hint = pickHint(scene, found, Math.random);
    assert.ok(hint && !found.has(hint.id));
  }
  const all = new Set(scene.diffs.map((d) => d.id));
  assert.equal(pickHint(scene, all, Math.random), null);
});

check('combo finds pay more, and the last differences pay a bonus', () => {
  assert.ok(pointsForFind(3, 6) > pointsForFind(1, 6));
  assert.ok(pointsForFind(1, 1) > pointsForFind(1, 6));
  assert.equal(pointsForFind(1, 6), 125);
});

check('star grading rewards a clean hunt and docks a sloppy one', () => {
  assert.equal(starsFor({ mistakes: 0, hintsUsed: 0, secondsLeft: 60, timed: true }), 3);
  assert.equal(starsFor({ mistakes: 4, hintsUsed: 0, secondsLeft: 60, timed: true }), 2);
  assert.equal(starsFor({ mistakes: 9, hintsUsed: 3, secondsLeft: 60, timed: true }), 1);
  assert.equal(starsFor({ mistakes: 0, hintsUsed: 0, secondsLeft: 0, timed: true }), 1);
  assert.equal(starsFor({ mistakes: 0, hintsUsed: 1, secondsLeft: 0, timed: false }), 3);
});

console.log(`\n${passed} tests passed`);
