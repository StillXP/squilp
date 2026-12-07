import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { sizeClassFor, sizeClasses, sizeClassStarts } from './dist/index.js';

test('the three size classes, smallest first', () => {
  assert.deepEqual(sizeClasses, ['compact', 'medium', 'expanded']);
});

for (const [width, expected] of [
  [0, 'compact'],
  [375, 'compact'],
  [639.5, 'compact'],
  [640, 'medium'],
  [768, 'medium'],
  [1023, 'medium'],
  [1024, 'expanded'],
  [1920, 'expanded'],
]) {
  test(`${width} px is ${expected}`, () => {
    assert.equal(sizeClassFor(width), expected);
  });
}

for (const width of [-1, Number.NaN, Number.POSITIVE_INFINITY]) {
  test(`rejects a width of ${width}`, () => {
    assert.throws(() => sizeClassFor(width), RangeError);
  });
}

// Read from the token source, so core needs no dependency on the tokens package.
test('the starts match the size-class tokens', () => {
  const tokens = JSON.parse(readFileSync(new URL('../tokens/src/layout.tokens.json', import.meta.url), 'utf8'));
  const breakpoint = (ref) => tokens.breakpoint[ref.match(/^\{breakpoint\.(.+)\}$/)[1]].$value.value;
  assert.deepEqual(sizeClassStarts, {
    medium: breakpoint(tokens['size-class'].medium.$value),
    expanded: breakpoint(tokens['size-class'].expanded.$value),
  });
});
