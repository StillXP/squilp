import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import { compile } from 'tailwindcss';
import { colorModes } from './modes.js';

const require = createRequire(import.meta.url);
const read = (path) => readFile(new URL(import.meta.resolve(path)), 'utf8');
const { modes, tokens } = JSON.parse(await read('@squilp/tokens/tokens.json'));
const css = await read('@squilp/tokens/tokens.css');
const entries = Object.entries(tokens);

test('tokens.json lists the color modes, default first', () => {
  assert.deepEqual(modes, colorModes);
});

test('every token with a variable is one that tokens.css sets', () => {
  for (const [name, { cssVariable }] of entries) {
    if (cssVariable) assert.ok(css.includes(`${cssVariable}:`), `${name}: ${cssVariable} is not set`);
  }
});

test('primitives stay out of tokens.json (0041)', () => {
  assert.equal(tokens['color.purple.700'], undefined);
  assert.equal(tokens['radius.md'], undefined);
});

test('a semantic color has a value and an alias chain in every mode', () => {
  const colors = entries.filter(([, token]) => token.type === 'color');
  assert.ok(colors.length > 0);
  for (const [name, token] of colors) {
    assert.deepEqual(Object.keys(token.modes), colorModes, name);
    for (const { value, aliases } of Object.values(token.modes)) {
      // A hex, or rgba for a scrim, which has an alpha (0109).
      assert.match(value, /^(#[0-9a-f]{6}([0-9a-f]{2})?|rgba\(\d+, \d+, \d+, [\d.]+\))$/, name);
      assert.ok(aliases.length > 0, `${name} points at a primitive`);
    }
  }
});

test('a text style names the type scale tokens it sets', () => {
  assert.deepEqual(tokens['text.heading.md'].tailwind, ['text-heading-md']);
  assert.equal(tokens['text.heading.md'].value['font-size'], 'font.size.600');
});

// Every class tokens.json lists must exist once an app loads the theme.
test('every listed Tailwind class exists', async () => {
  const theme = await read('@squilp/tokens/tailwind.css');
  const tailwind = await readFile(require.resolve('tailwindcss/index.css'), 'utf8');
  const empty = (await compile(`${tailwind}\n${theme}`)).build([]);
  for (const [name, token] of entries) {
    for (const listed of token.tailwind) {
      // A breakpoint is a variant: try it on a class that exists.
      const className = listed.endsWith(':') ? `${listed}p-1` : listed;
      // A compiler builds on what it built before, so each class gets a fresh one.
      const built = (await compile(`${tailwind}\n${theme}`)).build([className]);
      assert.notEqual(built, empty, `${name}: ${className} does not exist`);
    }
  }
});
