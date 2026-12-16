import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_FOX_STATE,
  RECRUITER_PITCHES,
  reduceFoxInteraction,
} from './foxInteractions';

test('tickle makes the fox laugh and resets irritation streak', () => {
  const poked = reduceFoxInteraction(INITIAL_FOX_STATE, 'poke');
  assert.equal(poked.mood, 'irritated');
  assert.equal(poked.pokeStreak, 1);

  const laughed = reduceFoxInteraction(poked, 'tickle');
  assert.equal(laughed.mood, 'laughing');
  assert.equal(laughed.pokeStreak, 0);
  assert.equal(laughed.interactionCount, 2);
});

test('repeated pokes escalate irritation up to level 3 and clamp', () => {
  const s1 = reduceFoxInteraction(INITIAL_FOX_STATE, 'poke');
  const s2 = reduceFoxInteraction(s1, 'poke');
  const s3 = reduceFoxInteraction(s2, 'poke');
  const s4 = reduceFoxInteraction(s3, 'poke');

  assert.equal(s1.pokeStreak, 1);
  assert.equal(s2.pokeStreak, 2);
  assert.equal(s3.pokeStreak, 3);
  assert.equal(s4.pokeStreak, 3);
  assert.notEqual(s1.message, s3.message);
});

test('petting increments likes and calms an irritated fox', () => {
  const irritated = reduceFoxInteraction(INITIAL_FOX_STATE, 'poke');
  const loved = reduceFoxInteraction(irritated, 'pet');

  assert.equal(loved.mood, 'loved');
  assert.equal(loved.pokeStreak, 0);
  assert.equal(loved.likes, INITIAL_FOX_STATE.likes + 1);
});

test('pitch cycles cleanly through all recruiter facts', () => {
  let state = INITIAL_FOX_STATE;
  const seen = new Set<string>();
  for (let i = 0; i < RECRUITER_PITCHES.length; i += 1) {
    state = reduceFoxInteraction(state, 'pitch');
    assert.equal(state.mood, 'proud');
    seen.add(state.message);
  }
  assert.equal(seen.size, RECRUITER_PITCHES.length);
  assert.equal(state.pitchIndex, 0);
});

test('treat and trick produce distinct munching and dizzy reactions', () => {
  const munched = reduceFoxInteraction(INITIAL_FOX_STATE, 'treat');
  assert.equal(munched.mood, 'munching');

  const spun = reduceFoxInteraction(munched, 'trick');
  assert.equal(spun.mood, 'dizzy');
  assert.equal(spun.interactionCount, 2);
});
