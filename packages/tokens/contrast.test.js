import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { buildTokens } from './build.js';
import { contrast, contrastProblems, contrastResults } from './contrast.js';
import { colorModes } from './modes.js';

const here = fileURLToPath(new URL('.', import.meta.url));
const json = (path) => JSON.parse(readFileSync(join(here, path), 'utf8'));

test('contrast follows the WCAG formula', () => {
  assert.equal(contrast('#ffffff', '#000000'), 21);
  assert.equal(contrast('#000000', '#ffffff'), 21);
  assert.equal(contrast('#777777', '#777777'), 1);
  assert.equal(contrast('#767676', '#ffffff').toFixed(2), '4.54');
});

test('every listed pair in the real tokens reaches its target or has an exception', () => {
  const modes = Object.fromEntries(colorModes.map((mode) => [mode, json(`src/color-mode/${mode}.tokens.json`)]));
  const pairs = json('contrast-pairs.json');
  assert.deepEqual(contrastProblems(json('src/color.tokens.json'), modes, pairs), []);
  assert.equal(contrastResults(json('src/color.tokens.json'), modes, pairs).length, 279);
});

const shared = {
  color: {
    $type: 'color',
    gray: { 0: { $value: { hex: '#ffffff' } }, 4: { $value: { hex: '#949494' } }, 9: { $value: { hex: '#111111' } } },
  },
};
const mode = (text = 'gray.9') => ({
  color: {
    $type: 'color',
    background: { page: { $value: '{color.gray.0}' } },
    text: { default: { $value: `{color.${text}}` } },
    border: { default: { $value: '{color.gray.4}' } },
  },
});
const pairs = (changes = {}) => ({
  targets: { text: { light: 4.5 } },
  pairs: [{ kind: 'text', foreground: 'text.default', background: 'background.page' }],
  decorative: { 'border.default': 'Only divides areas.' },
  ...changes,
});
const problems = (pairChanges, text) => contrastProblems(shared, { light: mode(text) }, pairs(pairChanges));
const exception = (reason = 'A reason.') => [{ mode: 'light', foreground: 'text.default', background: 'background.page', reason }];

test('accepts pairs that reach their target', () => {
  assert.deepEqual(problems(), []);
});

test('accepts a pair below its target that has an exception with a reason', () => {
  assert.deepEqual(problems({ exceptions: exception() }, 'gray.4'), []);
});

for (const [title, pairChanges, text, reason] of [
  ['a pair below its target', {}, 'gray.4', /^light: text\.default on background\.page is \d\.\d\d:1, below 4\.5:1$/],
  ['an exception without a reason', { exceptions: exception('') }, 'gray.4', /below 4\.5:1/],
  ['an exception for a pair that now passes', { exceptions: exception() }, undefined, /now reaches 4\.5:1\. Remove its exception/],
  ['an exception for a pair that is not listed', { exceptions: [{ ...exception()[0], background: 'background.raised' }] }, undefined, /is not a listed pair/],
  ['a role that does not exist', { pairs: [{ kind: 'text', foreground: 'text.default', background: 'background.raised' }] }, undefined, /does not exist/],
  ['a kind with no target', { pairs: [{ kind: 'non-text', foreground: 'text.default', background: 'background.page' }] }, undefined, /"non-text" has no target/],
  ['a text or border role in no pair', { decorative: {} }, undefined, /^border\.default is not in any contrast pair/],
  ['a decorative role without a reason', { decorative: { 'border.default': '' } }, undefined, /needs a reason/],
  ['a decorative role that is in a pair', { decorative: { 'border.default': 'x', 'text.default': 'x' } }, undefined, /is in a pair, so it is not decorative/],
]) {
  test(`rejects ${title}`, () => {
    const found = problems(pairChanges, text);
    assert.ok(found.some((problem) => reason.test(problem)), `found: ${found.join('; ') || 'nothing'}`);
  });
}

test('the build stops when a color change breaks a pair', async () => {
  const root = mkdtempSync(join(tmpdir(), 'squilp-contrast-'));
  try {
    cpSync(join(here, 'src'), join(root, 'src'), { recursive: true });
    cpSync(join(here, 'contrast-pairs.json'), join(root, 'contrast-pairs.json'));
    const file = join(root, 'src', 'color-mode', 'light.tokens.json');
    const light = JSON.parse(readFileSync(file, 'utf8'));
    light.color.text.muted.$value = '{color.neutral.300}';
    writeFileSync(file, JSON.stringify(light));
    await assert.rejects(buildTokens(join(root, 'src'), join(root, 'dist')), /light: text\.muted on background\.page is/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
