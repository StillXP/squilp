import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sliderValue } from './dist/index.js';

test('sliderValue keeps a value on a step inside the range', () => {
  assert.equal(sliderValue(21.4, 15, 25, 1), 21);
  assert.equal(sliderValue(12, 0, 30, 5), 10);
  assert.equal(sliderValue(13, 0, 30, 5), 15);
  assert.equal(sliderValue(40, 15, 25, 1), 25);
  assert.equal(sliderValue(-3, 15, 25, 1), 15);
});

test('sliderValue counts steps from min, and keeps the step\'s decimals', () => {
  assert.equal(sliderValue(6, 1, 10, 2), 7);
  assert.equal(sliderValue(0.1 + 0.2, 0, 1, 0.1), 0.3);
});
