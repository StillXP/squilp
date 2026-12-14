import assert from 'node:assert/strict';
import { test } from 'node:test';
import { paginationRange } from './dist/index.js';

test('paginationRange shows every page when there are seven or fewer', () => {
  assert.deepEqual(paginationRange(1, 1), [1]);
  assert.deepEqual(paginationRange(3, 7), [1, 2, 3, 4, 5, 6, 7]);
});

test('paginationRange keeps the first, the last and the pages around the current one', () => {
  assert.deepEqual(paginationRange(1, 20), [1, 2, 3, 4, 5, 'gap', 20]);
  assert.deepEqual(paginationRange(4, 20), [1, 2, 3, 4, 5, 'gap', 20]);
  assert.deepEqual(paginationRange(10, 20), [1, 'gap', 9, 10, 11, 'gap', 20]);
  assert.deepEqual(paginationRange(17, 20), [1, 'gap', 16, 17, 18, 19, 20]);
  assert.deepEqual(paginationRange(20, 20), [1, 'gap', 16, 17, 18, 19, 20]);
});

test('paginationRange never shows more than seven entries, or a page outside the range', () => {
  for (let count = 1; count <= 30; count += 1) {
    for (let value = -2; value <= count + 2; value += 1) {
      const range = paginationRange(value, count);
      assert.ok(range.length <= 7);
      for (const entry of range) if (entry !== 'gap') assert.ok(entry >= 1 && entry <= count);
    }
  }
});
