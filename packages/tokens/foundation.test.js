import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import { compile } from 'tailwindcss';
import native from './dist/react-native/tokens.js';

// Spacing, sizing, radius, border widths, elevation, motion and layering (0047).
const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const css = read('dist/css/tokens.css');
const root = css.slice(css.indexOf(':root {'), css.indexOf('}', css.indexOf(':root {')));
const variable = (name) => root.match(new RegExp(`--squilp-${name}: ([^;]+);`))?.[1];
const both = (check) => ['ios', 'android'].forEach((platform) => check(native[platform], platform));

test("spacing is Lock In's 4 px grid, numbered in 4 px steps", () => {
  const scale = { 1: 4, 2: 8, 3: 12, 4: 16, 6: 24, 8: 32, 12: 48, 16: 64, 24: 96, 32: 128 };
  for (const [step, px] of Object.entries(scale)) {
    assert.equal(variable(`space-${step}`), `${px / 16}rem`, `space.${step}`);
    both((tokens) => assert.equal(tokens.space[step], px));
  }
});

test('purpose spacing points at the scale', () => {
  assert.equal(variable('space-inset-md'), '1rem');
  assert.equal(variable('space-stack-xl'), '2rem');
  assert.equal(variable('space-inline-md'), '0.75rem');
  both((tokens) => assert.deepEqual(tokens.space.inline, { xs: 4, sm: 8, md: 12, lg: 16 }));
});

test('control and icon sizes are rem on the web and numbers on React Native', () => {
  assert.equal(variable('size-control-md'), '2.5rem');
  assert.equal(variable('size-icon-xl'), '2rem');
  both((tokens) => assert.deepEqual(tokens.size.control, { sm: 32, md: 40, lg: 48 }));
});

test('the minimum target is 24 on the web, 44 on iOS and 48 on Android', () => {
  assert.equal(variable('size-target-min'), '1.5rem');
  assert.equal(native.ios.size.target.min, 44);
  assert.equal(native.android.size.target.min, 48);
});

test('only the minimum target that applies is built', () => {
  assert.doesNotMatch(css, /size-target-(web|ios|android)/);
  both((tokens) => assert.deepEqual(Object.keys(tokens.size.target), ['min']));
});

test('radius and border widths stay px on the web', () => {
  assert.equal(variable('radius-control'), '8px');
  assert.equal(variable('radius-container'), '12px');
  assert.equal(variable('radius-pill'), '9999px');
  assert.equal(variable('border-width-thick'), '2px');
  both((tokens) => assert.deepEqual(tokens.radius, { control: 8, container: 12, pill: 9999 }));
});

test('the radius scale is not built, so rounded-lg keeps out of the way', () => {
  assert.doesNotMatch(css, /--squilp-radius-(none|sm|md|lg|xl|full):/);
});

test('elevation is one box-shadow on every platform', () => {
  const shadows = {
    raised: '0px 1px 2px 0px rgba(0, 0, 0, 0.08)',
    overlay: '0px 12px 24px -4px rgba(0, 0, 0, 0.16)',
    modal: '0px 24px 48px -8px rgba(0, 0, 0, 0.24)',
  };
  for (const [level, shadow] of Object.entries(shadows)) {
    assert.equal(variable(`elevation-${level}`), shadow);
    both((tokens) => assert.equal(tokens.elevation[level], shadow));
  }
});

test('durations are seconds in CSS and ms on React Native', () => {
  assert.equal(variable('motion-duration-fast'), '0.12s');
  assert.equal(variable('motion-easing-enter'), 'cubic-bezier(0, 0, 0, 1)');
  both((tokens) => {
    assert.deepEqual(tokens.motion.duration, { instant: 0, fast: 120, normal: 200, slow: 320 });
    assert.deepEqual(tokens.motion.easing.standard, [0.2, 0, 0, 1]);
  });
});

test('every duration drops to 0 when the device asks for reduced motion', () => {
  const block = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)'));
  assert.ok(block.length < css.length, 'the reduced motion block is missing');
  for (const name of ['instant', 'fast', 'normal', 'slow']) {
    assert.match(block, new RegExp(`--squilp-motion-duration-${name}: 0s;`));
  }
});

test('sticky headers sit below dropdowns, and tooltips on top', () => {
  const order = ['base', 'sticky', 'dropdown', 'overlay', 'modal', 'toast', 'tooltip'];
  const values = order.map((layer) => Number(variable(`layer-${layer}`)));
  assert.deepEqual([...values].sort((a, b) => a - b), values);
  both((tokens) => assert.deepEqual(Object.keys(tokens.layer), order));
});

const require = createRequire(import.meta.url);
const tailwind = readFileSync(require.resolve('tailwindcss/index.css'), 'utf8');

for (const [className, declaration] of [
  ['p-4', 'padding: var(--squilp-space-4);'],
  ['p-inset-md', 'padding: var(--squilp-space-inset-md);'],
  ['gap-stack-lg', 'gap: var(--squilp-space-stack-lg);'],
  ['h-control-md', 'height: var(--squilp-size-control-md);'],
  ['size-icon-md', 'width: var(--squilp-size-icon-md);'],
  ['min-h-target-min', 'min-height: var(--squilp-size-target-min);'],
  ['rounded-control', 'border-radius: var(--squilp-radius-control);'],
  ['border-thick', 'border-width: var(--squilp-border-width-thick);'],
  ['border-strong', 'border-color: var(--squilp-color-border-strong);'],
  ['shadow-overlay', '--tw-shadow: var(--squilp-elevation-overlay);'],
  ['duration-fast', 'transition-duration: var(--squilp-motion-duration-fast);'],
  ['ease-enter', 'transition-timing-function: var(--squilp-motion-easing-enter);'],
  ['z-modal', 'z-index: var(--squilp-layer-modal);'],
]) {
  test(`Tailwind's ${className} uses the Squilp variable`, async () => {
    const { build } = await compile(`${tailwind}\n${read('dist/tailwind.css')}`);
    const output = build([className]);
    assert.ok(output.includes(declaration), output.slice(output.lastIndexOf(`.${className}`)));
  });
}
