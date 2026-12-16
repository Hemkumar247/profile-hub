import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_SPRING_STATE,
  applyFoxImpulse,
  computeIdleAlivePose,
  detectSwipeSpin,
  stepFoxSpring,
} from './foxPhysics';

test('computeIdleAlivePose returns organic motion and respects reducedMotion', () => {
  const reduced = computeIdleAlivePose(1.5, true);
  assert.equal(reduced.y, 0);
  assert.equal(reduced.rotZ, 0);
  assert.equal(reduced.scaleX, 1);
  assert.equal(reduced.scaleY, 1);
  assert.equal(reduced.isBlinking, false);

  const alive = computeIdleAlivePose(0.75, false);
  assert.ok(Math.abs(alive.y) > 0.5);
  assert.ok(Math.abs(alive.rotZ) > 0.2);

  const blinking = computeIdleAlivePose(3.74, false);
  assert.equal(blinking.isBlinking, true);
});

test('applyFoxImpulse injects elastic velocities and settles smoothly via stepFoxSpring', () => {
  let state = applyFoxImpulse(INITIAL_SPRING_STATE, 'poke', 1);
  assert.ok(state.vx < -100);
  assert.ok(state.vRotZ < -80);

  // Advance 2.5 seconds of 60fps frames -> must settle near rest
  for (let i = 0; i < 150; i += 1) {
    state = stepFoxSpring(state, 1 / 60);
  }
  assert.ok(Math.abs(state.x) < 1);
  assert.ok(Math.abs(state.rotZ) < 1);
  assert.ok(Math.abs(state.scaleX - 1) < 0.02);
});

test('trick impulse advances spinTarget by 360 degrees and normalizes once settled', () => {
  let state = applyFoxImpulse(INITIAL_SPRING_STATE, 'trick', 1);
  assert.equal(state.spinTarget, 360);

  for (let i = 0; i < 240; i += 1) {
    state = stepFoxSpring(state, 1 / 60);
  }
  assert.equal(state.spinTarget, 0);
  assert.equal(state.rotY, 0);
});

test('detectSwipeSpin identifies horizontal flicks and ignores slow or vertical drags', () => {
  assert.equal(detectSwipeSpin(85, 10, 200), 1);
  assert.equal(detectSwipeSpin(-92, -14, 180), -1);
  assert.equal(detectSwipeSpin(24, 2, 120), 0);
  assert.equal(detectSwipeSpin(40, 120, 150), 0);
  assert.equal(detectSwipeSpin(110, 5, 700), 0);
});
