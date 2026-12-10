import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { gridColumnsBySizeClass } from './dist/index.js';

test('a number of columns applies to every size class', () => {
  assert.deepEqual(gridColumnsBySizeClass(3), { compact: 3, medium: 3, expanded: 3 });
});

test('no columns means the layout grid', () => {
  assert.equal(gridColumnsBySizeClass(undefined), undefined);
});

test('columns are whole numbers from 1 to 12', () => {
  assert.throws(() => gridColumnsBySizeClass(0), RangeError);
  assert.throws(() => gridColumnsBySizeClass(13), RangeError);
  assert.throws(() => gridColumnsBySizeClass({ compact: 1, medium: 2.5, expanded: 4 }), RangeError);
});

test('12 columns is the expanded layout grid', () => {
  const tokens = JSON.parse(readFileSync(new URL('../tokens/src/layout.tokens.json', import.meta.url), 'utf8'));
  assert.equal(tokens.layout.grid.columns.expanded.$value, 12);
});
