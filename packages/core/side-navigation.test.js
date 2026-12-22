import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sideNavigationPath } from './dist/index.js';

const items = [
  { key: 'home', label: 'Tournament home' },
  {
    key: 'events',
    label: 'Events',
    items: [
      { key: 'mens-open', label: 'Men’s Open', items: [{ key: 'mens-pools', label: 'Pools' }] },
      { key: 'womens-open', label: 'Women’s Open' },
    ],
  },
];

test('sideNavigationPath gives the places above the current one, outermost first', () => {
  assert.deepEqual(sideNavigationPath(items, 'mens-pools'), ['events', 'mens-open']);
  assert.deepEqual(sideNavigationPath(items, 'womens-open'), ['events']);
});

test('sideNavigationPath is empty for a main place, an unknown key and no value', () => {
  assert.deepEqual(sideNavigationPath(items, 'home'), []);
  assert.deepEqual(sideNavigationPath(items, 'elsewhere'), []);
  assert.deepEqual(sideNavigationPath(items, undefined), []);
});
