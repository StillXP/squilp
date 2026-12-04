import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import { compile } from 'tailwindcss';
import native from './dist/react-native/tokens.js';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const css = read('dist/css/tokens.css');

// Lock In's styles (audit, Rework), with line heights rounded to the 4 px grid
// and letter spacing in px (decision record 0043).
const styles = {
  display: [48, 700, 56, -0.96],
  'heading.xl': [36, 700, 44, -0.72],
  'heading.lg': [30, 600, 36, -0.6],
  'heading.md': [24, 600, 32, 0],
  'heading.sm': [20, 600, 28, 0],
  'heading.xs': [18, 600, 24, 0],
  'body.lg': [18, 400, 32, 0],
  'body.md': [16, 400, 24, 0],
  'body.sm': [14, 400, 20, 0],
  'label.lg': [16, 500, 20, 0],
  'label.md': [14, 500, 20, 0],
  'label.sm': [12, 500, 16, 0.24],
  caption: [12, 400, 16, 0],
  overline: [12, 600, 16, 0.72],
  code: [14, 400, 20, 0],
};

const variable = (name) => css.match(new RegExp(`${name}: ([^;]+);`))?.[1];
const at = (object, path) => path.split('.').reduce((group, key) => group?.[key], object);

for (const [name, [size, weight, lineHeight, letterSpacing]] of Object.entries(styles)) {
  const prefix = `--squilp-text-${name.replace('.', '-')}`;

  test(`${name} on the web is ${size}px in rem, on a ${lineHeight}px line`, () => {
    assert.equal(variable(`${prefix}-font-size`), `${size / 16}rem`);
    assert.equal(variable(`${prefix}-font-weight`), String(weight));
    assert.equal(Math.round(size * Number(variable(`${prefix}-line-height`))), lineHeight);
    assert.equal(variable(`${prefix}-letter-spacing`), `${Number((letterSpacing / 16).toFixed(4))}rem`);
  });

  test(`${name} on React Native has the same numbers on both platforms`, () => {
    for (const platform of ['ios', 'android']) {
      const style = at(native[platform].text, name);
      assert.deepEqual(
        { fontSize: style.fontSize, fontWeight: style.fontWeight, lineHeight: style.lineHeight, letterSpacing: style.letterSpacing },
        { fontSize: size, fontWeight: weight, lineHeight, letterSpacing },
        `${platform} ${name}`,
      );
    }
  });
}

test('every line height sits on the 4 px grid', () => {
  for (const [name, [, , lineHeight]] of Object.entries(styles)) assert.equal(lineHeight % 4, 0, name);
});

test('there are no other text styles', () => {
  const built = [...css.matchAll(/--squilp-text-([\w-]+)-font-size:/g)].map(([, name]) => name);
  assert.deepEqual(built.sort(), Object.keys(styles).map((name) => name.replace('.', '-')).sort());
});

test('each platform uses its own fonts', () => {
  assert.match(variable('--squilp-text-body-md-font-family'), /^Inter, /);
  assert.match(variable('--squilp-text-code-font-family'), /^'JetBrains Mono', /);
  assert.deepEqual(native.ios.text.family, { default: 'System', code: 'Menlo' });
  assert.deepEqual(native.android.text.family, { default: 'sans-serif', code: 'monospace' });
  assert.equal(native.ios.text.body.md.fontFamily, 'System');
  assert.equal(native.android.text.code.fontFamily, 'monospace');
});

test('font primitives are not built', () => {
  for (const output of [css, read('dist/tailwind.css'), read('dist/react-native/tokens.js')]) {
    assert.doesNotMatch(output, /font-size-\d|font-weight-(regular|bold)|"font"|jetbrains-mono/i);
  }
});

const require = createRequire(import.meta.url);
const tailwind = readFileSync(require.resolve('tailwindcss/index.css'), 'utf8');
const theme = `${tailwind}\n${read('dist/tailwind.css')}`;

test("Tailwind's text-heading-md sets the whole style", async () => {
  const { build } = await compile(theme);
  const output = build(['text-heading-md']);
  for (const property of ['font-family', 'font-size', 'font-weight', 'line-height', 'letter-spacing']) {
    assert.ok(output.includes(`${property}: var(--squilp-text-heading-md-${property});`), property);
  }
});

test('Tailwind sets the page font and has font-code', async () => {
  const { build } = await compile(theme);
  const output = build(['font-code']);
  assert.ok(output.includes('font-family: var(--squilp-text-family-code);'));
  // Preflight's html rule, with Tailwind's own fallback after the Squilp one.
  assert.ok(output.includes('font-family: var(--squilp-text-family-default,'));
});
