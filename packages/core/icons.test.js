import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { buildIcons } from './icons/build.js';
import { iconNames, icons, iconViewBox } from './dist/index.js';

const { icons: map } = JSON.parse(readFileSync(new URL('icons/map.json', import.meta.url), 'utf8'));

test('every name in the map is exported, in order', () => {
  assert.deepEqual(iconNames, Object.keys(map));
  assert.equal(iconNames.length, 29);
});

test('each icon has a meaning, its Material symbol and two paths on the view box', () => {
  assert.equal(iconViewBox, '0 -960 960 960');
  for (const name of iconNames) {
    const { symbol, description, path, filled } = icons[name];
    assert.equal(symbol, map[name].symbol, name);
    assert.ok(description.endsWith('.'), name);
    // A path starts with a move, absolute (M) or relative (m).
    assert.match(path, /^[Mm][-\d]/, name);
    assert.match(filled, /^[Mm][-\d]/, name);
  }
});

test('names say what the icon means, not what it shows', () => {
  assert.equal(icons.remove.symbol, 'delete');
  assert.equal(icons.success.symbol, 'check_circle');
  assert.equal(icons.expand.symbol, 'keyboard_arrow_down');
});

test('the built icons match the map and the Material Symbols package', async () => {
  const built = await buildIcons();
  assert.deepEqual(
    built.map(({ name, path, filled }) => [name, path, filled]),
    iconNames.map((name) => [name, icons[name].path, icons[name].filled]),
  );
});
