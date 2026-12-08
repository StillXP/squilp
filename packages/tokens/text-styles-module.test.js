import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const read = (path) => readFile(new URL(import.meta.resolve(path)), 'utf8');
const rules = (css, prefix) =>
  new Map([...css.matchAll(new RegExp(`^${prefix}([\\w-]+) \\{\\n([^}]*)\\}`, 'gm'))].map(([, name, body]) => [name, body.trim()]));

const module = rules(await read('@squilp/tokens/text-styles.module.css'), '\\.');
const tailwind = rules(await read('@squilp/tokens/tailwind.css'), '@utility text-');

test('the text styles module has one class per text style (0066)', () => {
  assert.equal(module.size, 15);
  assert.deepEqual([...module.keys()], [...tailwind.keys()]);
});

test('each class sets what its Tailwind class sets', () => {
  for (const [name, body] of module) assert.equal(body, tailwind.get(name), name);
});

test('each class only uses variables that tokens.css sets', async () => {
  const tokens = await read('@squilp/tokens/tokens.css');
  for (const [name, body] of module) {
    for (const [, variable] of body.matchAll(/var\((--[\w-]+)\)/g)) assert.ok(tokens.includes(`${variable}:`), `${name}: ${variable}`);
  }
});
