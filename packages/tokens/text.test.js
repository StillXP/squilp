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
  // Bold at body-md's and caption's sizes (0091).
  'strong.md': [16, 700, 24, 0],
  'strong.sm': [12, 700, 16, 0],
  caption: [12, 400, 16, 0],
  overline: [12, 600, 16, 0.72],
  code: [14, 400, 20, 0],
};

const tailwindCss = read('dist/tailwind.css');
const variable = (name) => css.match(new RegExp(`${name}: ([^;]+);`))?.[1];
const at = (object, path) => path.split('.').reduce((group, key) => group?.[key], object);
const rem = (px) => `${Number((px / 16).toFixed(4))}rem`;

// The properties a text style's Tailwind class sets, and the value each one ends up with.
function utility(name) {
  const block = tailwindCss.match(new RegExp(`@utility text-${name.replace('.', '-')} \\{([^}]+)\\}`))?.[1] ?? '';
  return Object.fromEntries(
    [...block.matchAll(/([\w-]+): var\((--[\w-]+)\);/g)].map(([, property, name]) => [property, { name, value: variable(name) }]),
  );
}

for (const [name, [size, weight, lineHeight, letterSpacing]] of Object.entries(styles)) {
  test(`${name} on the web is ${size}px in rem, on a ${lineHeight}px line`, () => {
    const style = utility(name);
    assert.equal(style['font-size']?.value, rem(size));
    assert.equal(style['font-weight']?.value, String(weight));
    assert.equal(style['line-height']?.value, rem(lineHeight));
    assert.equal(style['letter-spacing']?.value, rem(letterSpacing));
  });

  test(`${name} on the web is built only from the type scale`, () => {
    const style = utility(name);
    assert.deepEqual(Object.keys(style).sort(), ['font-family', 'font-size', 'font-weight', 'letter-spacing', 'line-height']);
    for (const [property, { name: used }] of Object.entries(style)) {
      const scale = property === 'font-family' ? '--squilp-text-family-' : `--squilp-${property}-`;
      assert.ok(used.startsWith(scale), `${property} uses ${used}`);
    }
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

test('each text style property in the source points at its own scale', () => {
  const source = JSON.parse(read('src/text.tokens.json'));
  const scales = {
    'font-family': /^\{text\.family\.[\w-]+\}$/,
    'font-size': /^\{font\.size\.\d+\}$/,
    'font-weight': /^\{font\.weight\.[\w-]+\}$/,
    'line-height': /^\{line-height\.\d+\}$/,
    'letter-spacing': /^\{letter-spacing\.\d+\}$/,
  };
  for (const name of Object.keys(styles)) {
    const style = at(source.text, name);
    for (const [property, pattern] of Object.entries(scales)) {
      assert.match(String(style[property]?.$value), pattern, `${name} ${property}`);
    }
  }
});

test('every line height sits on the 4 px grid', () => {
  for (const [name, [, , lineHeight]] of Object.entries(styles)) assert.equal(lineHeight % 4, 0, name);
});

test('there are no other text styles', () => {
  const built = [...tailwindCss.matchAll(/@utility text-([\w-]+) \{/g)].map(([, name]) => name);
  assert.deepEqual(built.sort(), Object.keys(styles).map((name) => name.replace('.', '-')).sort());
});

test('each platform uses its own fonts', () => {
  assert.equal(utility('body.md')['font-family'].name, '--squilp-text-family-default');
  assert.equal(utility('code')['font-family'].name, '--squilp-text-family-code');
  assert.match(variable('--squilp-text-family-default'), /^Inter, /);
  assert.match(variable('--squilp-text-family-code'), /^'JetBrains Mono', /);
  assert.deepEqual(native.ios.text.family, { default: 'System', code: 'Menlo' });
  assert.deepEqual(native.android.text.family, { default: 'sans-serif', code: 'monospace' });
  assert.equal(native.ios.text.body.md.fontFamily, 'System');
  assert.equal(native.android.text.code.fontFamily, 'monospace');
});

// 9 sizes, 4 weights, 8 line heights and 6 letter spacings, instead of a variable
// for every property of every style (0044).
test('the web has one variable per type value, and none per style', () => {
  const scale = [...css.matchAll(/--squilp-(font-size|font-weight|line-height|letter-spacing)-[\w-]+:/g)];
  assert.equal(scale.length, 27);
  assert.doesNotMatch(css, /--squilp-text-(display|heading|body|label|caption|overline|code)/);
});

test('every type value is used by a text style', () => {
  const used = new Set([...tailwindCss.matchAll(/var\((--squilp-[\w-]+)\)/g)].map(([, name]) => name));
  for (const [, name] of css.matchAll(/(--squilp-(?:font-size|font-weight|line-height|letter-spacing)-[\w-]+):/g)) {
    assert.ok(used.has(name), `${name} is not used by any text style`);
  }
});

test('font families reach apps only through text.family', () => {
  // Families are per-platform primitives (0041); the platform files swap them.
  for (const output of [css, tailwindCss, read('dist/react-native/tokens.js')]) {
    assert.doesNotMatch(output, /"family": \{\s*"inter"|--squilp-font-family|jetbrains-mono/i);
  }
});

// Apps may combine the scale themselves while the system is young (0045).
test('every font size has a default line height from the scale', () => {
  const source = JSON.parse(read('src/font.tokens.json'));
  const sizes = Object.entries(source.font.size).filter(([key]) => !key.startsWith('$'));
  assert.equal(sizes.length, 9);
  for (const [step, token] of sizes) {
    const ref = token.$extensions?.squilp?.lineHeight ?? '';
    const target = ref.match(/^\{line-height\.(\d+)\}$/)?.[1];
    assert.ok(target && source['line-height'][target], `font.size.${step} has no default line height`);
  }
});

test('React Native apps get the type scale as numbers', () => {
  for (const platform of ['ios', 'android']) {
    const theme = native[platform];
    assert.deepEqual(Object.values(theme.font.size), [12, 14, 16, 18, 20, 24, 30, 36, 48]);
    assert.deepEqual(theme.font.weight, { regular: 400, medium: 500, semibold: 600, bold: 700 });
    assert.deepEqual(Object.values(theme.lineHeight), [16, 20, 24, 28, 32, 36, 44, 56]);
    assert.deepEqual(Object.values(theme.letterSpacing), [-0.96, -0.72, -0.6, 0, 0.24, 0.72]);
  }
});

const require = createRequire(import.meta.url);
const tailwind = readFileSync(require.resolve('tailwindcss/index.css'), 'utf8');
const theme = `${tailwind}\n${read('dist/tailwind.css')}`;

test("Tailwind's text-heading-md sets the whole style from the type scale", async () => {
  const { build } = await compile(theme);
  const output = build(['text-heading-md']);
  for (const declaration of [
    'font-family: var(--squilp-text-family-default);',
    'font-size: var(--squilp-font-size-600);',
    'font-weight: var(--squilp-font-weight-semibold);',
    'line-height: var(--squilp-line-height-500);',
    'letter-spacing: var(--squilp-letter-spacing-400);',
  ]) {
    assert.ok(output.includes(declaration), declaration);
  }
});

test('Tailwind apps can combine the type scale', async () => {
  const { build } = await compile(theme);
  const output = build(['text-200', 'leading-300', 'tracking-400', 'font-semibold']);
  // text-200 is 14px on its default 20px line, which leading-300 overrides.
  for (const declaration of [
    'font-size: var(--squilp-font-size-200);',
    'line-height: var(--tw-leading, var(--squilp-line-height-200));',
    'line-height: var(--squilp-line-height-300);',
    'letter-spacing: var(--squilp-letter-spacing-400);',
    'font-weight: var(--squilp-font-weight-semibold);',
  ]) {
    assert.ok(output.includes(declaration), declaration);
  }
});

test('Tailwind sets the page font and has font-code', async () => {
  const { build } = await compile(theme);
  const output = build(['font-code']);
  assert.ok(output.includes('font-family: var(--squilp-text-family-code);'));
  // Preflight's html rule, with Tailwind's own fallback after the Squilp one.
  assert.ok(output.includes('font-family: var(--squilp-text-family-default,'));
});
