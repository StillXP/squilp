import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import { compile } from 'tailwindcss';
import native from './dist/react-native/tokens.js';

// Breakpoints, size classes and the column grid (0048).
const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const css = read('dist/css/tokens.css');
const variable = (name) => css.match(new RegExp(`--squilp-${name}: ([^;]+);`))?.[1];
const both = (check) => ['ios', 'android'].forEach((platform) => check(native[platform]));

const breakpoints = { sm: 640, md: 768, lg: 1024, xl: 1280, '2xl': 1536 };

test("breakpoints are Tailwind's defaults, in rem on the web", () => {
  for (const [name, px] of Object.entries(breakpoints)) {
    assert.equal(variable(`breakpoint-${name}`), `${px / 16}rem`);
    both((tokens) => assert.equal(tokens.breakpoint[name], px));
  }
});

test('medium starts at sm and expanded at lg', () => {
  assert.equal(variable('size-class-medium'), '40rem');
  assert.equal(variable('size-class-expanded'), '64rem');
  both((tokens) => assert.deepEqual(tokens.sizeClass, { medium: 640, expanded: 1024 }));
});

test('the grid has 4, 8 and 12 columns', () => {
  both((tokens) =>
    assert.deepEqual(tokens.layout.grid, {
      columns: { compact: 4, medium: 8, expanded: 12 },
      gutter: { compact: 16, medium: 24, expanded: 24 },
      margin: { compact: 16, medium: 24, expanded: 32 },
    }),
  );
  assert.equal(variable('layout-grid-margin-expanded'), '2rem');
  assert.equal(variable('layout-width-content'), '80rem');
});

test('forms and the sidebar have their own widths', () => {
  assert.equal(variable('layout-width-form'), '40rem');
  assert.equal(variable('layout-width-sidebar'), '16rem');
});

const require = createRequire(import.meta.url);
const tailwind = readFileSync(require.resolve('tailwindcss/index.css'), 'utf8');
const theme = `${tailwind}\n${read('dist/tailwind.css')}`;

test("Tailwind's breakpoints hold values, because media queries cannot read variables", () => {
  for (const [name, px] of Object.entries(breakpoints)) {
    assert.match(read('dist/tailwind.css'), new RegExp(`--breakpoint-${name}: ${px / 16}rem;`));
  }
});

for (const [className, query] of [
  ['sm:p-4', '@media (width >= 40rem)'],
  ['md:p-4', '@media (width >= 48rem)'],
  ['lg:p-4', '@media (width >= 64rem)'],
  ['2xl:p-4', '@media (width >= 96rem)'],
  ['max-md:p-4', '@media (width < 48rem)'],
]) {
  test(`Tailwind's ${className} works again`, async () => {
    const { build } = await compile(theme);
    assert.ok(build([className]).includes(query));
  });
}

test("Tailwind's max-w-content caps page content, and forms and the sidebar have classes too", async () => {
  const { build } = await compile(theme);
  assert.ok(build(['max-w-content']).includes('max-width: var(--squilp-layout-width-content);'));
  assert.ok(build(['max-w-form']).includes('max-width: var(--squilp-layout-width-form);'));
  assert.ok(build(['w-sidebar']).includes('width: var(--squilp-layout-width-sidebar);'));
});

test('size classes are not Tailwind variants', async () => {
  const { build } = await compile(theme);
  assert.doesNotMatch(build(['medium:p-4', 'expanded:p-4']), /\.(medium|expanded)\\:p-4/);
});
