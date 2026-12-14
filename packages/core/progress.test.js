import assert from 'node:assert/strict';
import { test } from 'node:test';
import { progressText } from './dist/index.js';

test('progressText writes a whole percentage, kept inside 0 and max', () => {
  assert.equal(progressText(40, 100), '40%');
  assert.equal(progressText(1, 3), '33%');
  assert.equal(progressText(140, 100), '100%');
  assert.equal(progressText(-5, 100), '0%');
  assert.equal(progressText(0, 0), '0%');
});

test('progressText uses formatValue when given', () => {
  assert.equal(progressText(9, 8, (value, max) => `${value} of ${max}`), '8 of 8');
});
