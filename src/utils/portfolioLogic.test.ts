import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeFoxGaze,
  computeAppleRevealMetrics,
  filterProjects,
  validateContactForm,
} from './portfolioLogic';
import { PORTFOLIO_CONFIG } from '../data/portfolioConfig';

test('computeFoxGaze returns zeroed neutral pose at anchor center', () => {
  const gaze = computeFoxGaze(500, 400, 500, 400);
  assert.equal(gaze.pupilX, 0);
  assert.equal(gaze.pupilY, 0);
  assert.equal(gaze.headRotateDeg, 0);
  assert.equal(gaze.tailWagDeg, 0);
});

test('computeFoxGaze tracks direction accurately and clamps far coordinates', () => {
  const rightDown = computeFoxGaze(1600, 1200, 600, 400);
  assert.ok(rightDown.pupilX > 0 && rightDown.pupilX <= 10.5);
  assert.ok(rightDown.pupilY > 0 && rightDown.pupilY <= 8.2);
  assert.ok(rightDown.headRotateDeg > 0);
  assert.ok(rightDown.tailWagDeg < 0);

  const leftUp = computeFoxGaze(-400, -300, 600, 400);
  assert.ok(leftUp.pupilX < 0 && leftUp.pupilX >= -10.5);
  assert.ok(leftUp.pupilY < 0 && leftUp.pupilY >= -8.2);
});

test('computeFoxGaze respects reducedMotion flag', () => {
  const gaze = computeFoxGaze(1400, 900, 200, 200, 420, true);
  assert.equal(gaze.pupilX, 0);
  assert.equal(gaze.headRotateDeg, 0);
});

test('computeAppleRevealMetrics expands smoothly and transitions chapters across 0..1', () => {
  const start = computeAppleRevealMetrics(0, 3);
  assert.equal(start.frameScale, 0.86);
  assert.equal(start.borderRadiusPx, 36);
  assert.equal(start.activeChapterIndex, 0);

  const mid = computeAppleRevealMetrics(0.55, 3);
  assert.equal(mid.frameScale, 1);
  assert.equal(mid.borderRadiusPx, 22);
  assert.equal(mid.activeChapterIndex, 1);

  const end = computeAppleRevealMetrics(1.4, 3);
  assert.equal(end.progress, 1);
  assert.equal(end.activeChapterIndex, 2);
  assert.ok(end.parallaxOffsetY < start.parallaxOffsetY);
});

test('filterProjects returns all items for All and filters specific categories', () => {
  const all = filterProjects(PORTFOLIO_CONFIG.projects, 'All');
  assert.equal(all.length, PORTFOLIO_CONFIG.projects.length);

  const fullStack = filterProjects(PORTFOLIO_CONFIG.projects, 'Full-Stack Web');
  assert.ok(fullStack.length >= 1);
  assert.ok(fullStack.every((p) => p.category === 'Full-Stack Web'));
});

test('validateContactForm rejects empty or invalid inputs and accepts complete entries', () => {
  const emptyResult = validateContactForm({ name: '', email: '', message: '' });
  assert.equal(emptyResult.valid, false);
  assert.ok(emptyResult.errors.name);
  assert.ok(emptyResult.errors.email);
  assert.ok(emptyResult.errors.message);

  const badEmail = validateContactForm({
    name: 'Sam',
    email: 'not-an-email',
    message: 'Looking forward to collaborating soon.',
  });
  assert.equal(badEmail.valid, false);
  assert.equal(badEmail.errors.name, undefined);
  assert.ok(badEmail.errors.email);

  const valid = validateContactForm({
    name: 'Sam Taylor',
    email: 'sam@studio.io',
    message: 'Would love to talk about a summer product design internship.',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});
